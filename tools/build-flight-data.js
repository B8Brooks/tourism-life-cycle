#!/usr/bin/env node
/**
 * build-flight-data.js — dev-time generator for the app's flight datasets.
 *
 * Reads the OpenFlights airports/routes datasets and destinations.csv, and emits:
 *   data/airports.json       compact rows [iata, name, city, country, lat, lng, degree]
 *   data/routes.json         { "BOS": ["LHR", ...] } nonstop adjacency, trimmed to
 *                            airports that serve a destination in destinations.csv
 *   data/dest-airports.json  { "rome_location": { iata, name, km, far? }, ... }
 *
 * Usage:
 *   node tools/build-flight-data.js [--airports path/to/airports.dat] [--routes path/to/routes.dat]
 *
 * Without --airports/--routes the files are fetched from the OpenFlights GitHub repo.
 * Re-run whenever destinations.csv changes. No npm dependencies (Node 18+).
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OPENFLIGHTS_BASE = 'https://raw.githubusercontent.com/jpatokal/openflights/master/data';

// Airports whose nearest option is further than this get flagged `far` —
// the app treats them as "overland travel required" and hides nonstop badges.
const FAR_KM = 300;
// A bigger airport wins over the strictly nearest one when it is within
// max(DEGREE_PREFERENCE_KM, factor × nearest distance) — maps Rome to FCO
// rather than Ciampino, and London to Heathrow rather than City.
const DEGREE_PREFERENCE_KM = 80;
const DEGREE_PREFERENCE_FACTOR = 1.3;

// destinations.csv country → OpenFlights country, where the names differ.
const COUNTRY_ALIASES = {
    'USA': 'United States',
    'UK': 'United Kingdom',
    'DR Congo': 'Congo (Kinshasa)',
    'Republic of Congo': 'Congo (Brazzaville)',
    'Myanmar': 'Burma',
    'Timor-Leste': 'East Timor',
    'St. Kitts and Nevis': 'Saint Kitts and Nevis',
    'St. Vincent and the Grenadines': 'Saint Vincent and the Grenadines',
    'São Tomé and Príncipe': 'Sao Tome and Principe',
    'US Virgin Islands': 'Virgin Islands'
};

function parseArgs() {
    const args = { airports: null, routes: null };
    const argv = process.argv.slice(2);
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === '--airports') args.airports = argv[++i];
        else if (argv[i] === '--routes') args.routes = argv[++i];
    }
    return args;
}

async function loadText(localPath, url) {
    if (localPath) return fs.readFileSync(localPath, 'utf8');
    process.stderr.write(`Fetching ${url}\n`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.text();
}

// Minimal RFC-4180-ish CSV line parser (handles quoted fields with commas and "" escapes).
function parseCSVLine(line) {
    const fields = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (inQuotes) {
            if (ch === '"') {
                if (line[i + 1] === '"') { cur += '"'; i++; }
                else inQuotes = false;
            } else cur += ch;
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === ',') {
            fields.push(cur);
            cur = '';
        } else {
            cur += ch;
        }
    }
    fields.push(cur);
    return fields;
}

function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
    const header = parseCSVLine(lines[0]);
    return lines.slice(1).map(line => {
        const values = parseCSVLine(line);
        const row = {};
        header.forEach((h, i) => { row[h] = values[i] ?? ''; });
        return row;
    });
}

function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = deg => deg * Math.PI / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function main() {
    const args = parseArgs();
    const [airportsText, routesText] = await Promise.all([
        loadText(args.airports, `${OPENFLIGHTS_BASE}/airports.dat`),
        loadText(args.routes, `${OPENFLIGHTS_BASE}/routes.dat`)
    ]);

    // --- Airports: keep rows with a real 3-letter IATA code ---
    // airports.dat columns: id, name, city, country, IATA, ICAO, lat, lng, alt, ...
    const airports = new Map(); // iata -> { iata, name, city, country, lat, lng }
    for (const line of airportsText.split(/\r?\n/)) {
        if (!line.trim()) continue;
        const f = parseCSVLine(line);
        const iata = f[4];
        if (!/^[A-Z0-9]{3}$/.test(iata) || iata === '\\N') continue;
        const lat = parseFloat(f[6]);
        const lng = parseFloat(f[7]);
        if (!isFinite(lat) || !isFinite(lng)) continue;
        airports.set(iata, {
            iata,
            name: f[1],
            city: f[2],
            country: f[3],
            lat: Math.round(lat * 1000) / 1000,
            lng: Math.round(lng * 1000) / 1000
        });
    }

    // --- Routes: nonstop adjacency between known airports ---
    // routes.dat columns: airline, airlineId, src, srcId, dst, dstId, codeshare, stops, equipment
    const adjacency = new Map(); // iata -> Set(iata)
    const served = new Set();    // airports that appear on any nonstop route
    for (const line of routesText.split(/\r?\n/)) {
        if (!line.trim()) continue;
        const f = line.split(',');
        const src = f[2], dst = f[4], stops = f[7];
        if (stops !== '0') continue;
        if (!airports.has(src) || !airports.has(dst)) continue;
        if (!adjacency.has(src)) adjacency.set(src, new Set());
        adjacency.get(src).add(dst);
        served.add(src);
        served.add(dst);
    }

    const degree = iata => (adjacency.get(iata) ? adjacency.get(iata).size : 0);
    const servedAirports = [...served].map(iata => airports.get(iata));
    process.stderr.write(`Airports with IATA: ${airports.size}; with scheduled service: ${servedAirports.length}\n`);

    // --- Destinations: map each row to its best airport ---
    const csvText = fs.readFileSync(path.join(ROOT, 'destinations.csv'), 'utf8');
    const destinations = parseCSV(csvText);

    // Highest-degree airport per OpenFlights country (for country-type rows)
    const bestByCountry = new Map();
    for (const ap of servedAirports) {
        const cur = bestByCountry.get(ap.country);
        if (!cur || degree(ap.iata) > degree(cur.iata)) bestByCountry.set(ap.country, ap);
    }

    const destAirports = {};
    const unmatchedCountries = new Set();
    for (const row of destinations) {
        const name = (row.name || '').trim();
        const type = (row.type || '').trim();
        const lat = parseFloat(row.latitude);
        const lng = parseFloat(row.longitude);
        if (!name || !type || !isFinite(lat) || !isFinite(lng)) continue;
        const key = `${name.toLowerCase()}_${type}`;

        let chosen = null;
        let chosenKm = null;
        if (type === 'country') {
            const ofCountry = COUNTRY_ALIASES[row.country] || row.country;
            chosen = bestByCountry.get(ofCountry) || null;
            if (!chosen) unmatchedCountries.add(row.country);
            if (chosen) chosenKm = haversineKm(lat, lng, chosen.lat, chosen.lng);
        }
        if (!chosen) {
            // Nearest served airport, preferring bigger airports at similar distance
            let nearest = null, nearestKm = Infinity;
            for (const ap of servedAirports) {
                const km = haversineKm(lat, lng, ap.lat, ap.lng);
                if (km < nearestKm) { nearest = ap; nearestKm = km; }
            }
            if (!nearest) continue;
            chosen = nearest;
            chosenKm = nearestKm;
            const limit = Math.max(DEGREE_PREFERENCE_KM, nearestKm * DEGREE_PREFERENCE_FACTOR);
            for (const ap of servedAirports) {
                const km = haversineKm(lat, lng, ap.lat, ap.lng);
                if (km <= limit && degree(ap.iata) > degree(chosen.iata)) {
                    chosen = ap;
                    chosenKm = km;
                }
            }
        }

        const entry = {
            iata: chosen.iata,
            name: chosen.name,
            km: Math.round(chosenKm)
        };
        if (type === 'location' && chosenKm > FAR_KM) entry.far = true;
        destAirports[key] = entry;
    }
    if (unmatchedCountries.size) {
        process.stderr.write(`WARNING: no airport match for countries (add aliases): ${[...unmatchedCountries].join(', ')}\n`);
    }

    // --- Trim routes.json to destinations the app can actually land at ---
    const destinationIatas = new Set(Object.values(destAirports).map(e => e.iata));
    const routesOut = {};
    for (const [src, dsts] of adjacency) {
        const kept = [...dsts].filter(d => destinationIatas.has(d)).sort();
        if (kept.length) routesOut[src] = kept;
    }

    // --- Emit ---
    const dataDir = path.join(ROOT, 'data');
    fs.mkdirSync(dataDir, { recursive: true });

    const airportsOut = servedAirports
        .map(ap => [ap.iata, ap.name, ap.city, ap.country, ap.lat, ap.lng, degree(ap.iata)])
        .sort((a, b) => b[6] - a[6]);
    fs.writeFileSync(path.join(dataDir, 'airports.json'), JSON.stringify(airportsOut));
    fs.writeFileSync(path.join(dataDir, 'routes.json'), JSON.stringify(routesOut));
    fs.writeFileSync(path.join(dataDir, 'dest-airports.json'), JSON.stringify(destAirports));

    const sizeKB = f => Math.round(fs.statSync(path.join(dataDir, f)).size / 1024);
    process.stderr.write(`Wrote data/airports.json (${sizeKB('airports.json')} KB, ${airportsOut.length} airports)\n`);
    process.stderr.write(`Wrote data/routes.json (${sizeKB('routes.json')} KB, ${Object.keys(routesOut).length} origins)\n`);
    process.stderr.write(`Wrote data/dest-airports.json (${sizeKB('dest-airports.json')} KB, ${Object.keys(destAirports).length} destinations)\n`);
}

main().catch(err => {
    process.stderr.write(`ERROR: ${err.message}\n`);
    process.exit(1);
});
