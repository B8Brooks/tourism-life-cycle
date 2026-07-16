#!/usr/bin/env node
/**
 * build-climate-data.js — enrich data/climate.json with real monthly climate
 * normals from the Open-Meteo archive API (free, no API key).
 *
 * For every destination in destinations.csv it fetches 5 years of daily
 * max-temperature and precipitation, aggregates to 12 monthly normals, and
 * scores each month for travel comfort. Existing zone info (from
 * build-climate-zones.py) is preserved; the measured `best` months replace
 * the zone-based estimate and the `approx` flag is dropped.
 *
 * NOTE: needs direct network access to archive-api.open-meteo.com — run it
 * from a normal machine, not a restricted sandbox. ~810 requests at 2/s
 * take roughly 7-10 minutes; progress is checkpointed to
 * tools/.climate-checkpoint.json so an interrupted run resumes.
 *
 * Usage: node tools/build-climate-data.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT_PATH = path.join(ROOT, 'data', 'climate.json');
const CHECKPOINT_PATH = path.join(__dirname, '.climate-checkpoint.json');
const START_DATE = '2019-01-01';
const END_DATE = '2023-12-31';
const THROTTLE_MS = 500;
const MAX_RETRIES = 4;

// Comfort scoring: months are "best" when the average daily high sits in a
// pleasant band and rain is not extreme.
const IDEAL_T_MIN = 16, IDEAL_T_MAX = 29;
const HEAVY_RAIN_MM_PER_DAY = 8;

function parseCSVLine(line) {
    const fields = [];
    let cur = '', inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (inQuotes) {
            if (ch === '"') {
                if (line[i + 1] === '"') { cur += '"'; i++; } else inQuotes = false;
            } else cur += ch;
        } else if (ch === '"') inQuotes = true;
        else if (ch === ',') { fields.push(cur); cur = ''; }
        else cur += ch;
    }
    fields.push(cur);
    return fields;
}

function readDestinations() {
    const text = fs.readFileSync(path.join(ROOT, 'destinations.csv'), 'utf8');
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    const header = parseCSVLine(lines[0]);
    return lines.slice(1).map(line => {
        const v = parseCSVLine(line);
        const row = {};
        header.forEach((h, i) => { row[h] = v[i] ?? ''; });
        return row;
    }).filter(r => r.name && r.type && isFinite(parseFloat(r.latitude)));
}

function sleep(ms) { return new Promise(res => setTimeout(res, ms)); }

async function fetchNormals(lat, lng) {
    const url = 'https://archive-api.open-meteo.com/v1/archive' +
        `?latitude=${lat}&longitude=${lng}&start_date=${START_DATE}&end_date=${END_DATE}` +
        '&daily=temperature_2m_max,precipitation_sum&timezone=UTC';
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
            const res = await fetch(url);
            if (res.status === 429) throw new Error('rate limited');
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            const { time, temperature_2m_max: tmax, precipitation_sum: prcp } = json.daily;
            const tSum = new Array(12).fill(0), tN = new Array(12).fill(0);
            const pSum = new Array(12).fill(0), pN = new Array(12).fill(0);
            for (let i = 0; i < time.length; i++) {
                const m = parseInt(time[i].slice(5, 7), 10) - 1;
                if (typeof tmax[i] === 'number') { tSum[m] += tmax[i]; tN[m]++; }
                if (typeof prcp[i] === 'number') { pSum[m] += prcp[i]; pN[m]++; }
            }
            const t = tSum.map((s, m) => tN[m] ? Math.round(s / tN[m]) : null);
            // mm per month (average daily mm × ~30.4 days)
            const p = pSum.map((s, m) => pN[m] ? Math.round((s / pN[m]) * 30.4) : null);
            return { t, p };
        } catch (err) {
            if (attempt === MAX_RETRIES) throw err;
            await sleep(2000 * 2 ** attempt);
        }
    }
}

function bestMonths(t, p) {
    const best = [];
    for (let m = 0; m < 12; m++) {
        if (t[m] === null) continue;
        const rainPerDay = p[m] === null ? 0 : p[m] / 30.4;
        if (t[m] >= IDEAL_T_MIN && t[m] <= IDEAL_T_MAX && rainPerDay < HEAVY_RAIN_MM_PER_DAY) {
            best.push(m + 1);
        }
    }
    if (best.length) return best;
    // Nowhere-pleasant fallback: the 3 months closest to the ideal band
    return t.map((v, m) => ({ m: m + 1, d: v === null ? Infinity : Math.abs(v - (IDEAL_T_MIN + IDEAL_T_MAX) / 2) }))
        .sort((a, b) => a.d - b.d).slice(0, 3).map(x => x.m).sort((a, b) => a - b);
}

async function main() {
    const destinations = readDestinations();
    const climate = fs.existsSync(OUT_PATH) ? JSON.parse(fs.readFileSync(OUT_PATH, 'utf8')) : {};
    const checkpoint = fs.existsSync(CHECKPOINT_PATH) ? JSON.parse(fs.readFileSync(CHECKPOINT_PATH, 'utf8')) : {};

    let done = 0, failed = 0;
    for (const row of destinations) {
        const key = `${row.name.trim().toLowerCase()}_${row.type.trim()}`;
        if (checkpoint[key] === 'ok' || (climate[key] && climate[key].t)) { done++; continue; }
        try {
            const { t, p } = await fetchNormals(parseFloat(row.latitude), parseFloat(row.longitude));
            const entry = climate[key] || {};
            entry.t = t;
            entry.p = p;
            entry.best = bestMonths(t, p);
            delete entry.approx;
            climate[key] = entry;
            checkpoint[key] = 'ok';
            done++;
        } catch (err) {
            process.stderr.write(`FAILED ${key}: ${err.message}\n`);
            failed++;
        }
        if (done % 25 === 0) {
            fs.writeFileSync(OUT_PATH, JSON.stringify(climate));
            fs.writeFileSync(CHECKPOINT_PATH, JSON.stringify(checkpoint));
            process.stderr.write(`Progress: ${done}/${destinations.length}\n`);
        }
        await sleep(THROTTLE_MS);
    }

    fs.writeFileSync(OUT_PATH, JSON.stringify(climate));
    fs.writeFileSync(CHECKPOINT_PATH, JSON.stringify(checkpoint));
    process.stderr.write(`Done: ${done} ok, ${failed} failed. Wrote ${OUT_PATH}\n`);
}

main().catch(err => { process.stderr.write(`ERROR: ${err.message}\n`); process.exit(1); });
