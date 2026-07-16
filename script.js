// ===== TALC Tourism Analyzer - Main JavaScript =====

// Stage colors matching CSS
const stageColors = {
    exploration: '#3498db',
    involvement: '#f1c40f',
    development: '#2ecc71',
    consolidation: '#e74c3c',
    stagnation: '#9b59b6',
    decline: '#7f8c8d',
    rejuvenation: '#e67e22'
};

// Stage descriptions for modal
const stageDescriptions = {
    exploration: 'This destination is in the Exploration stage - characterized by small numbers of adventurous tourists, minimal infrastructure, and high authenticity. Visitors typically have significant contact with local communities.',
    involvement: 'This destination is in the Involvement stage - local residents are beginning to provide facilities for tourists, a tourism season may be emerging, and the community is recognizing tourism\'s economic potential.',
    development: 'This destination is in the Development stage - experiencing rapid growth with large numbers of tourists during peak periods, significant external investment, and major changes to the area\'s character.',
    consolidation: 'This destination is in the Consolidation stage - tourism is a major part of the local economy, growth rates are declining but total numbers remain high, and major franchises and chains are present.',
    stagnation: 'This destination is in the Stagnation stage - peak visitor numbers have been reached, the destination may no longer be fashionable, and environmental, social, and economic problems may be evident.',
    decline: 'This destination is in the Decline stage - visitors are being lost to newer destinations, tourist facilities may be converted for other uses, and the area may be exiting tourism altogether.',
    rejuvenation: 'This destination is in the Rejuvenation stage - through significant changes, new attractions, or repositioning, the destination is experiencing renewed growth and sustainable development.'
};

// Stage characteristics for enhanced modal
const stageCharacteristics = {
    exploration: {
        indicators: ['Few tourists', 'No dedicated infrastructure', 'High authenticity', 'Local culture intact'],
        travelerTips: 'Expect basic facilities and limited tourist services. Ideal for adventurous travelers seeking authentic experiences.',
        infrastructure: 'Minimal',
        crowding: 'Very Low',
        authenticity: 'Very High',
        priceLevel: 'Variable'
    },
    involvement: {
        indicators: ['Growing awareness', 'Local entrepreneurs emerging', 'Basic facilities', 'Tourism season forming'],
        travelerTips: 'Good balance of authenticity and basic comfort. Local guides and family-run accommodations offer genuine experiences.',
        infrastructure: 'Basic',
        crowding: 'Low',
        authenticity: 'High',
        priceLevel: 'Budget-Moderate'
    },
    development: {
        indicators: ['Rapid growth', 'External investment', 'New hotels/resorts', 'Infrastructure expansion'],
        travelerTips: 'Visit soon to experience the destination before mass tourism fully develops. Good value with improving infrastructure.',
        infrastructure: 'Developing',
        crowding: 'Moderate',
        authenticity: 'Moderate',
        priceLevel: 'Moderate'
    },
    consolidation: {
        indicators: ['Tourism-dependent economy', 'International chains', 'Well-developed infrastructure', 'Slowing growth'],
        travelerTips: 'Established destination with reliable services. May feel touristy in popular areas. Look for local neighborhoods.',
        infrastructure: 'Well-Developed',
        crowding: 'High',
        authenticity: 'Low-Moderate',
        priceLevel: 'Moderate-High'
    },
    stagnation: {
        indicators: ['Peak capacity reached', 'Environmental strain', 'Social tensions', 'Outdated facilities'],
        travelerTips: 'May feel overcrowded. Consider shoulder seasons or lesser-known areas within the destination.',
        infrastructure: 'Mature/Aging',
        crowding: 'Very High',
        authenticity: 'Low',
        priceLevel: 'High'
    },
    decline: {
        indicators: ['Falling visitor numbers', 'Facility closures', 'Economic challenges', 'Reputation issues'],
        travelerTips: 'Can offer good value and fewer crowds. Some facilities may be closed or poorly maintained.',
        infrastructure: 'Declining',
        crowding: 'Decreasing',
        authenticity: 'Variable',
        priceLevel: 'Lower'
    },
    rejuvenation: {
        indicators: ['New attractions', 'Rebranding efforts', 'Sustainable initiatives', 'Renewed investment'],
        travelerTips: 'Exciting time to visit as destination reinvents itself. Often good value with new experiences emerging.',
        infrastructure: 'Improving',
        crowding: 'Moderate',
        authenticity: 'Rebuilding',
        priceLevel: 'Variable'
    }
};

// Map destinations to related case studies
const destinationCaseStudies = {
    'albania': 'albania',
    'tirana': 'albania',
    'sarande': 'albania',
    'ksamil': 'albania',
    'berat': 'albania',
    'gjirokaster': 'albania',
    'venice': 'venice',
    'iceland': 'iceland',
    'reykjavik': 'iceland',
    'blue lagoon': 'iceland',
    'maldives': 'maldives',
    'male': 'maldives',
    'maafushi': 'maldives',
    'belize': 'belize',
    'ambergris caye': 'belize',
    'caye caulker': 'belize',
    'hopkins': 'belize',
    'placencia': 'belize',
    'rwanda': 'rwanda',
    'kigali': 'rwanda',
    'volcanoes national park': 'rwanda'
};

// ===== TRAVEL PLANNING DATA =====

// Flight datasets generated by tools/build-flight-data.js from OpenFlights
// (null until loaded — everything degrades to distance-only estimates)
let AIRPORTS = null;        // Map iata -> { iata, name, city, country, lat, lng, degree }
let AIRPORTS_LIST = null;   // same airports as an array, sorted by degree desc
let ROUTES = null;          // { "BOS": ["LHR", ...] } nonstop adjacency
let DEST_AIRPORTS = null;   // { "rome_location": { iata, name, km, far? } }
let CLIMATE = null;         // { "rome_location": { zone, best[], t?, p? } } (build-climate-zones.py / build-climate-data.js)
const countryChildIatas = new Map(); // lowercase country name -> Set of child location airport codes

// Fallback departure hubs used until data/airports.json loads
const FALLBACK_DEPARTURES = [
    { code: 'BOS', name: 'Boston', lat: 42.3656, lng: -71.0096 },
    { code: 'JFK', name: 'New York', lat: 40.6413, lng: -73.7781 },
    { code: 'IAD', name: 'Washington DC', lat: 38.9531, lng: -77.4565 },
    { code: 'ATL', name: 'Atlanta', lat: 33.6407, lng: -84.4277 },
    { code: 'MIA', name: 'Miami', lat: 25.7959, lng: -80.2870 },
    { code: 'ORD', name: 'Chicago', lat: 41.9742, lng: -87.9073 },
    { code: 'DFW', name: 'Dallas', lat: 32.8998, lng: -97.0403 },
    { code: 'DEN', name: 'Denver', lat: 39.8561, lng: -104.6737 },
    { code: 'SEA', name: 'Seattle', lat: 47.4502, lng: -122.3088 },
    { code: 'LAX', name: 'Los Angeles', lat: 33.9416, lng: -118.4085 },
    { code: 'SFO', name: 'San Francisco', lat: 37.6213, lng: -122.3790 }
];

let departureCity = FALLBACK_DEPARTURES[0]; // Boston by default

// Traveler-facing framing for each TALC stage
const stageTravelFraming = {
    exploration: '🧭 Untouched — for pioneers',
    involvement: '🌱 Go now, before the crowds',
    development: '📈 Rising star — improving fast',
    consolidation: '🏖️ Established favorite — easy & reliable',
    stagnation: '🏙️ Peak crowds — go off-season',
    decline: '🕰️ Faded classic — bargains & nostalgia',
    rejuvenation: '✨ Comeback story — reinvented'
};

// Great-circle distance in km
function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = deg => deg * Math.PI / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Rough flight time from distance: taxi/climb overhead + ~750 km/h average
function estimateFlightHoursValue(km) {
    return 0.5 + km / 750;
}

function formatFlightTime(km) {
    const hours = estimateFlightHoursValue(km);
    if (hours >= 12) return '12h+ flight (likely 1+ stops)';
    const rounded = Math.round(hours * 2) / 2;
    return `~${rounded % 1 === 0 ? rounded : rounded.toFixed(1)}h flight`;
}

// Does this destination have nonstop service (per OpenFlights route data)
// from the current departure airport?
function hasNonstop(dest) {
    if (!ROUTES) return false;
    const fromHere = ROUTES[departureCity.code];
    if (!fromHere) return false;
    const airport = dest.airport;
    if (airport && !airport.far && fromHere.includes(airport.iata)) return true;
    // A country counts as nonstop-reachable if any of its tracked locations is
    if (dest.type === 'country') {
        const children = countryChildIatas.get(dest.name);
        if (children) return fromHere.some(iata => children.has(iata));
    }
    return false;
}

// One-click flight search links from the current departure airport.
// Falls back to a place-name Google search when no airport is mapped.
function buildFlightLinks(dest) {
    const from = departureCity.code;
    const airport = dest.airport;
    if (airport) {
        return {
            google: `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights from ${from} to ${airport.iata}`)}`,
            skyscanner: `https://www.skyscanner.com/transport/flights/${from.toLowerCase()}/${airport.iata.toLowerCase()}/`,
            kayak: `https://www.kayak.com/flights/${from}-${airport.iata}`
        };
    }
    return {
        google: `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights from ${from} to ${dest.displayName || dest.name}`)}`
    };
}

// Distance/flight summary for a destination from the current departure city
function getTravelInfo(dest) {
    const km = haversineKm(departureCity.lat, departureCity.lng, dest.latitude, dest.longitude);
    return {
        km: km,
        kmLabel: `${Math.round(km).toLocaleString('en-US')} km`,
        timeLabel: formatFlightTime(km),
        nonstop: hasNonstop(dest),
        airport: dest.airport || null,
        links: buildFlightLinks(dest)
    };
}

// HTML fragment describing travel from the current departure city
function getTravelInfoHTML(dest) {
    const travel = getTravelInfo(dest);
    const nonstopBadge = travel.nonstop ? ` <span class="nonstop-badge">✈️ Nonstop from ${escapeHTML(departureCity.code)}</span>` : '';
    return `${travel.timeLabel} · ${travel.kmLabel} from ${escapeHTML(departureCity.name)}${nonstopBadge}`;
}

// Full "Getting there" modal block: travel summary, nearest airport, flight links
function gettingThereHTML(dest) {
    const travel = getTravelInfo(dest);
    let airportLine = '';
    if (travel.airport) {
        const ap = travel.airport;
        if (ap.far) {
            airportLine = `<p class="airport-line">Nearest airport with scheduled service is <strong>${escapeHTML(ap.iata)}</strong> (${escapeHTML(ap.name)}), ~${ap.km.toLocaleString('en-US')} km away — expect significant overland or sea travel.</p>`;
        } else {
            airportLine = `<p class="airport-line">Fly into <strong>${escapeHTML(ap.iata)}</strong> — ${escapeHTML(ap.name)}, ~${ap.km.toLocaleString('en-US')} km away.</p>`;
        }
    }
    const links = travel.links;
    const linkButtons = [
        `<a class="flight-link" href="${links.google}" target="_blank" rel="noopener">Google Flights</a>`,
        links.skyscanner ? `<a class="flight-link" href="${links.skyscanner}" target="_blank" rel="noopener">Skyscanner</a>` : '',
        links.kayak ? `<a class="flight-link" href="${links.kayak}" target="_blank" rel="noopener">Kayak</a>` : ''
    ].filter(Boolean).join('');
    return `
        <div class="modal-getting-there">
            <strong>Getting there:</strong> ${getTravelInfoHTML(dest)}
            ${airportLine}
            <div class="flight-links">${linkButtons}</div>
        </div>
    `;
}

// Display label for the departure input, e.g. "Boston (BOS)"
function departureLabel() {
    return `${departureCity.name} (${departureCity.code})`;
}

// Resolve an IATA code against the loaded airport list (fallback hubs pre-load)
function resolveDeparture(code) {
    if (AIRPORTS && AIRPORTS.has(code)) {
        const ap = AIRPORTS.get(code);
        return { code: ap.iata, name: ap.city || ap.name, lat: ap.lat, lng: ap.lng };
    }
    return FALLBACK_DEPARTURES.find(c => c.code === code) || null;
}

function setDepartureCity(code) {
    departureCity = resolveDeparture(code) || FALLBACK_DEPARTURES[0];
    try { localStorage.setItem('talcDepartureCity', departureCity.code); } catch (e) { /* private mode */ }
}

function loadDepartureCity() {
    let stored = null;
    try { stored = localStorage.getItem('talcDepartureCity'); } catch (e) { /* private mode */ }
    if (stored) {
        departureCity = resolveDeparture(stored) || departureCity;
    }
}

// ===== CLIMATE / BEST TIME TO VISIT =====

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Friendly names for Köppen–Geiger climate zones
const KOPPEN_LABELS = {
    Af: 'Tropical rainforest', Am: 'Tropical monsoon', Aw: 'Tropical savanna', As: 'Tropical savanna',
    BWh: 'Hot desert', BWk: 'Cold desert', BSh: 'Hot semi-arid', BSk: 'Cold semi-arid',
    Csa: 'Hot-summer Mediterranean', Csb: 'Warm-summer Mediterranean', Csc: 'Cold-summer Mediterranean',
    Cwa: 'Dry-winter subtropical', Cwb: 'Subtropical highland', Cwc: 'Cold subtropical highland',
    Cfa: 'Humid subtropical', Cfb: 'Oceanic', Cfc: 'Subpolar oceanic',
    Dsa: 'Continental, dry summer', Dsb: 'Continental, dry summer', Dsc: 'Subarctic, dry summer', Dsd: 'Subarctic, dry summer',
    Dwa: 'Continental, dry winter', Dwb: 'Continental, dry winter', Dwc: 'Subarctic, dry winter', Dwd: 'Subarctic, dry winter',
    Dfa: 'Hot-summer continental', Dfb: 'Warm-summer continental', Dfc: 'Subarctic', Dfd: 'Subarctic',
    ET: 'Tundra', EF: 'Ice cap'
};

// Comfort band shared with tools/build-climate-data.js
const CLIMATE_IDEAL_T_MIN = 16, CLIMATE_IDEAL_T_MAX = 29, CLIMATE_HEAVY_RAIN_MM_DAY = 8;

// "Apr–Jun, Sep–Oct" from [4,5,6,9,10]; handles Dec→Jan wraparound
function formatMonthRanges(best) {
    if (!best || best.length === 0) return '';
    if (best.length === 12) return 'Year-round';
    const set = new Set(best);
    const ranges = [];
    for (let m = 1; m <= 12; m++) {
        const prev = m === 1 ? 12 : m - 1;
        if (set.has(m) && !set.has(prev)) {
            let end = m;
            while (set.has(end === 12 ? 1 : end + 1) && end - m < 11) end = end === 12 ? 1 : end + 1;
            ranges.push(m === end ? MONTH_ABBR[m - 1] : `${MONTH_ABBR[m - 1]}–${MONTH_ABBR[end - 1]}`);
        }
    }
    return ranges.join(', ');
}

// "Best time to visit" modal section. Renders a 12-month strip from whatever
// data is available: measured normals (t/p) when present, otherwise the
// Köppen-zone estimate produced by tools/build-climate-zones.py.
function climateSectionHTML(dest) {
    const climate = dest.climate;
    if (!climate || !climate.best) return '';
    const measured = Array.isArray(climate.t);
    const bestSet = new Set(climate.best);
    const cells = MONTH_ABBR.map((abbr, i) => {
        const m = i + 1;
        let detail = '';
        if (measured && climate.t[i] !== null) {
            const rain = climate.p && climate.p[i] !== null ? ` · ${climate.p[i]} mm rain` : '';
            detail = ` title="Avg high ${climate.t[i]}°C${rain}"`;
        }
        const temp = measured && climate.t[i] !== null ? `<span class="month-temp">${climate.t[i]}°</span>` : '';
        return `<div class="month-cell${bestSet.has(m) ? ' best' : ''}"${detail}><span class="month-abbr">${abbr}</span>${temp}</div>`;
    }).join('');
    const zoneLabel = climate.zone ? `${KOPPEN_LABELS[climate.zone] || climate.zone} climate` : '';
    const sourceNote = measured
        ? 'Based on recent weather history for this location.'
        : `Estimate based on the ${zoneLabel ? zoneLabel.toLowerCase() : 'local climate'}${climate.approx ? ' of the surrounding region' : ''} — loading exact figures…`;
    return `
        <div class="modal-climate" data-climate-key="${escapeHTML(visitedId(dest.displayName, dest.type))}">
            <h4>Best Time to Visit</h4>
            <p class="climate-summary">Best months: <strong>${formatMonthRanges(climate.best)}</strong>${zoneLabel ? ` · ${zoneLabel}` : ''}</p>
            <div class="month-strip">${cells}</div>
            <p class="climate-note">${sourceNote}</p>
        </div>
    `;
}

// Upgrade a zone-based estimate to measured monthly normals by fetching two
// years of daily history from Open-Meteo (free, no key) in the browser.
// Results are cached in localStorage so each destination is fetched once.
function upgradeClimate(dest) {
    if (!dest.climate || Array.isArray(dest.climate.t)) return;
    const id = visitedId(dest.displayName, dest.type);

    const apply = data => {
        Object.assign(dest.climate, data);
        // Re-render the section if this destination's modal is still open
        const section = document.querySelector(`.modal-climate[data-climate-key="${CSS.escape(id)}"]`);
        if (section) {
            const wrapper = document.createElement('div');
            wrapper.innerHTML = climateSectionHTML(dest);
            section.replaceWith(wrapper.firstElementChild);
        }
    };

    let cache = {};
    try { cache = JSON.parse(localStorage.getItem('talcClimateCache') || '{}'); } catch (e) { /* corrupt */ }
    if (cache[id] && Array.isArray(cache[id].t)) {
        apply(cache[id]);
        return;
    }

    const url = 'https://archive-api.open-meteo.com/v1/archive' +
        `?latitude=${dest.latitude}&longitude=${dest.longitude}` +
        '&start_date=2023-01-01&end_date=2024-12-31' +
        '&daily=temperature_2m_max,precipitation_sum&timezone=UTC';
    fetch(url)
        .then(r => (r.ok ? r.json() : null))
        .then(json => {
            if (!json || !json.daily) return;
            const { time, temperature_2m_max: tmax, precipitation_sum: prcp } = json.daily;
            const tSum = new Array(12).fill(0), tN = new Array(12).fill(0);
            const pSum = new Array(12).fill(0), pN = new Array(12).fill(0);
            for (let i = 0; i < time.length; i++) {
                const m = parseInt(time[i].slice(5, 7), 10) - 1;
                if (typeof tmax[i] === 'number') { tSum[m] += tmax[i]; tN[m]++; }
                if (typeof prcp[i] === 'number') { pSum[m] += prcp[i]; pN[m]++; }
            }
            const t = tSum.map((s, m) => (tN[m] ? Math.round(s / tN[m]) : null));
            const p = pSum.map((s, m) => (pN[m] ? Math.round((s / pN[m]) * 30.4) : null));
            const best = [];
            for (let m = 0; m < 12; m++) {
                if (t[m] === null) continue;
                const rainPerDay = p[m] === null ? 0 : p[m] / 30.4;
                if (t[m] >= CLIMATE_IDEAL_T_MIN && t[m] <= CLIMATE_IDEAL_T_MAX && rainPerDay < CLIMATE_HEAVY_RAIN_MM_DAY) best.push(m + 1);
            }
            const data = { t, p, best: best.length ? best : dest.climate.best };
            delete dest.climate.approx;
            apply(data);
            try {
                cache[id] = data;
                localStorage.setItem('talcClimateCache', JSON.stringify(cache));
            } catch (e) { /* storage full / private mode */ }
        })
        .catch(() => { /* offline or blocked — the zone estimate stays */ });
}

// ===== WORLD REGIONS =====

const REGION_COUNTRIES = {
    "europe": ["albania", "andorra", "armenia", "austria", "azerbaijan", "belarus", "belgium", "bosnia and herzegovina", "bulgaria", "croatia", "cyprus", "czech republic", "denmark", "estonia", "faroe islands", "finland", "france", "georgia", "germany", "greece", "hungary", "iceland", "ireland", "italy", "jersey", "kosovo", "latvia", "liechtenstein", "lithuania", "luxembourg", "malta", "moldova", "monaco", "montenegro", "netherlands", "north macedonia", "norway", "poland", "portugal", "romania", "russia", "san marino", "serbia", "slovakia", "slovenia", "spain", "sweden", "switzerland", "uk", "ukraine", "united kingdom", "vatican city"],
    "asia": ["afghanistan", "bangladesh", "bhutan", "brunei", "cambodia", "china", "hong kong", "india", "indonesia", "japan", "kazakhstan", "kyrgyzstan", "laos", "macau", "malaysia", "maldives", "mongolia", "myanmar", "nepal", "north korea", "pakistan", "philippines", "singapore", "south korea", "sri lanka", "taiwan", "tajikistan", "thailand", "timor-leste", "turkmenistan", "uzbekistan", "vietnam"],
    "middle east": ["bahrain", "iran", "iraq", "israel", "jordan", "kuwait", "lebanon", "oman", "palestine", "qatar", "saudi arabia", "syria", "turkey", "uae", "united arab emirates", "yemen"],
    "africa": ["algeria", "angola", "benin", "botswana", "burkina faso", "burundi", "cameroon", "cape verde", "central african republic", "chad", "comoros", "djibouti", "dr congo", "egypt", "equatorial guinea", "eritrea", "eswatini", "ethiopia", "gabon", "gambia", "ghana", "guinea", "guinea-bissau", "ivory coast", "kenya", "lesotho", "liberia", "libya", "madagascar", "malawi", "mali", "mauritania", "mauritius", "morocco", "mozambique", "namibia", "niger", "nigeria", "republic of congo", "rwanda", "saint helena", "senegal", "seychelles", "sierra leone", "somalia", "south africa", "south sudan", "sudan", "são tomé and príncipe", "tanzania", "togo", "tristan da cunha", "tunisia", "uganda", "zambia", "zimbabwe"],
    "north america": ["canada", "greenland", "mexico", "puerto rico", "united states", "usa"],
    "central america": ["belize", "costa rica", "el salvador", "guatemala", "honduras", "nicaragua", "panama"],
    "south america": ["argentina", "bolivia", "brazil", "chile", "colombia", "ecuador", "falkland islands", "guyana", "paraguay", "peru", "suriname", "uruguay", "venezuela"],
    "oceania": ["american samoa", "australia", "cook islands", "fiji", "french polynesia", "kiribati", "marshall islands", "micronesia", "nauru", "new caledonia", "new zealand", "niue", "palau", "papua new guinea", "pitcairn islands", "samoa", "solomon islands", "tokelau", "tonga", "tuvalu", "vanuatu"],
    "caribbean": ["anguilla", "antigua", "antigua and barbuda", "aruba", "bahamas", "barbados", "bermuda", "bonaire", "british virgin islands", "cayman islands", "cuba", "curaçao", "dominica", "dominican republic", "grenada", "haiti", "jamaica", "montserrat", "sint maarten", "st. kitts and nevis", "st. lucia", "st. vincent and the grenadines", "trinidad and tobago", "turks and caicos", "united states virgin islands", "us virgin islands"],
    "polar": ["antarctica", "french southern territories", "southern indian ocean"],
    "other": ["multiple countries"]
};

const COUNTRY_TO_REGION = new Map();
Object.entries(REGION_COUNTRIES).forEach(([region, countries]) =>
    countries.forEach(c => COUNTRY_TO_REGION.set(c, region)));

function getRegionForCountry(country) {
    const lc = (country || '').toLowerCase().trim();
    if (COUNTRY_TO_REGION.has(lc)) return COUNTRY_TO_REGION.get(lc);
    // Border areas like "Argentina/Chile" get the first country's region
    const first = lc.split('/')[0].trim();
    return COUNTRY_TO_REGION.get(first) || 'other';
}

function regionDisplayName(region) {
    return region.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

// Global variables
let map;
let allMarkers = [];
let allDestinations = [];
let addedDestinations = new Set();
let stageDistributionChart = null;
let regionalDistributionChart = null;
let currentYear = 2024;
let watchList = [];

// Escape a string for safe interpolation into HTML (text or attribute context)
function escapeHTML(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Debounce utility
function debounce(fn, delay) {
    let timer;
    return function(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

// Year to column mapping for historical data
const yearToColumn = {
    1980: 'stage_1980',
    1990: 'stage_1990',
    2000: 'stage_2000',
    2010: 'stage_2010',
    2020: 'stage_2020',
    2024: 'phase' // Current stage
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    initTripFinder();
    loadDestinations();
    initHeroChart();
    initTALCCurve();
    loadWatchList();
});

// Initialize Leaflet map
function initMap() {
    map = L.map('map').setView([20, 0], 2);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18
    }).addTo(map);

    // Fill in the travel line when a popup opens, so it always
    // reflects the currently selected departure city
    map.on('popupopen', function(e) {
        const el = e.popup.getElement().querySelector('.popup-travel');
        if (!el) return;
        const dest = allDestinations[parseInt(el.dataset.destIndex, 10)];
        if (!dest) return;
        const travel = getTravelInfo(dest);
        el.textContent = `${travel.timeLabel} from ${departureCity.name}${travel.nonstop ? ' · Nonstop available' : ''}`;
        const visitedEl = e.popup.getElement().querySelector('.popup-visited');
        if (visitedEl) {
            visitedEl.textContent = visitedBtnLabel(dest.visited);
            visitedEl.classList.toggle('active', !!dest.visited);
        }
    });
}

// Create circle markers with stage-specific colors
// Countries get larger markers with a border ring
function createMarker(lat, lng, phase, type) {
    const color = stageColors[phase.toLowerCase()] || '#95a5a6';
    const isCountry = type === 'country';

    if (isCountry) {
        // Country marker: larger with double ring
        return L.circleMarker([lat, lng], {
            radius: 12,
            fillColor: color,
            color: '#fff',
            weight: 3,
            opacity: 1,
            fillOpacity: 0.9,
            className: 'country-marker'
        });
    } else {
        // Location marker: smaller standard circle
        return L.circleMarker([lat, lng], {
            radius: 7,
            fillColor: color,
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        });
    }
}

// Map status overlay (loading / error states)
function showMapStatus(message, isError) {
    const mapEl = document.getElementById('map');
    if (!mapEl) return;
    let overlay = document.getElementById('mapStatusOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'mapStatusOverlay';
        mapEl.appendChild(overlay);
    }
    overlay.className = isError ? 'map-status map-error' : 'map-status map-loading';
    overlay.textContent = message;
}

function hideMapStatus() {
    const overlay = document.getElementById('mapStatusOverlay');
    if (overlay) overlay.remove();
}

// Load and parse destinations from CSV, plus the generated flight/climate
// datasets. The JSON files are optional — if any is missing the app falls
// back to distance-only estimates with no nonstop/climate info.
function loadDestinations() {
    showMapStatus('Loading destinations…', false);
    const optionalJSON = url => fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);

    Promise.all([
        fetch('destinations.csv').then(response => {
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} while fetching destinations.csv`);
            }
            return response.text();
        }),
        optionalJSON('data/airports.json'),
        optionalJSON('data/routes.json'),
        optionalJSON('data/dest-airports.json'),
        optionalJSON('data/climate.json')
    ])
        .then(([csvText, airports, routes, destAirports, climate]) => {
            if (airports) {
                AIRPORTS_LIST = airports.map(a => ({
                    iata: a[0], name: a[1], city: a[2], country: a[3], lat: a[4], lng: a[5], degree: a[6]
                }));
                AIRPORTS = new Map(AIRPORTS_LIST.map(a => [a.iata, a]));
            }
            ROUTES = routes;
            DEST_AIRPORTS = destAirports;
            CLIMATE = climate;

            // Re-resolve the stored departure against the full airport list
            loadDepartureCity();
            const departureInput = document.getElementById('departureInput');
            if (departureInput) departureInput.value = departureLabel();

            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: function(results) {
                    processDestinations(results.data);
                    hideMapStatus();
                }
            });
        })
        .catch(error => {
            console.error('Error loading destinations:', error);
            showMapStatus('Could not load destination data. Please refresh the page to try again.', true);
        });
}

// Process and display destinations
function processDestinations(data) {
    // First pass: collect all country entries for parent lookup
    const countryData = {};
    data.forEach(dest => {
        if (dest.type === 'country') {
            countryData[dest.name] = dest;
        }
    });

    data.forEach(dest => {
        if (!dest.name || !dest.latitude || !dest.longitude || !dest.phase) return;

        const uniqueKey = dest.name.toLowerCase().trim() + '_' + (dest.type || 'location');

        if (addedDestinations.has(uniqueKey)) return;
        addedDestinations.add(uniqueKey);

        const lat = parseFloat(dest.latitude);
        const lng = parseFloat(dest.longitude);
        const phase = dest.phase.trim();
        const country = dest.country || 'Unknown';
        const type = dest.type || 'location';
        const parent = dest.parent || '';
        const justification = dest.justification || '';

        if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) return;

        const marker = createMarker(lat, lng, phase, type);

        const destData = {
            marker: marker,
            destIndex: allDestinations.length,
            name: dest.name.toLowerCase(),
            displayName: dest.name,
            phase: phase.toLowerCase(),
            displayPhase: phase,
            country: country.toLowerCase(),
            displayCountry: country,
            latitude: lat,
            longitude: lng,
            type: type,
            parent: parent.toLowerCase(),
            displayParent: parent,
            justification: justification,
            // Historical stage data
            stage_1980: (dest.stage_1980 || '').toLowerCase().trim(),
            stage_1990: (dest.stage_1990 || '').toLowerCase().trim(),
            stage_2000: (dest.stage_2000 || '').toLowerCase().trim(),
            stage_2010: (dest.stage_2010 || '').toLowerCase().trim(),
            stage_2020: (dest.stage_2020 || '').toLowerCase().trim(),
            hasHistoricalData: !!(dest.stage_1980 || dest.stage_1990 || dest.stage_2000 || dest.stage_2010 || dest.stage_2020),
            airport: DEST_AIRPORTS ? DEST_AIRPORTS[uniqueKey] || null : null,
            climate: CLIMATE ? CLIMATE[uniqueKey] || null : null,
            region: getRegionForCountry(country)
        };

        // Index child location airports under their country for nonstop checks
        if (destData.airport && destData.type === 'location') {
            for (const countryName of [destData.country, destData.parent]) {
                if (!countryName) continue;
                if (!countryChildIatas.has(countryName)) countryChildIatas.set(countryName, new Set());
                countryChildIatas.get(countryName).add(destData.airport.iata);
            }
        }

        // Build popup content
        const typeLabel = type === 'country' ? '(Country)' : '';
        const parentInfo = parent ? `<p class="popup-parent">Part of: <strong>${escapeHTML(parent)}</strong></p>` : '';

        // For countries, show how many locations are within
        let locationCount = '';
        if (type === 'country') {
            const childCount = data.filter(d => d.parent === dest.name).length;
            if (childCount > 0) {
                locationCount = `<p class="popup-locations">${childCount} locations tracked</p>`;
            }
        }

        const popupEl = document.createElement('div');
        popupEl.className = 'popup-content';
        popupEl.innerHTML = `
            <h3>${escapeHTML(dest.name)} ${typeLabel}</h3>
            <p class="popup-country">${escapeHTML(country)}</p>
            ${parentInfo}
            <span class="popup-phase ${phase.toLowerCase()}">${escapeHTML(phase)} Stage</span>
            <p class="popup-framing">${stageTravelFraming[phase.toLowerCase()] || ''}</p>
            <p class="popup-travel" data-dest-index="${destData.destIndex}"></p>
            ${locationCount}
            <p class="popup-details">View Details</p>
            <p class="popup-visited"></p>
        `;
        popupEl.querySelector('.popup-details').addEventListener('click', function() {
            showDestinationDetails(destData);
        });
        popupEl.querySelector('.popup-visited').addEventListener('click', function() {
            toggleVisited(destData);
            this.textContent = visitedBtnLabel(destData.visited);
            this.classList.toggle('active', !!destData.visited);
        });

        marker.bindPopup(popupEl);
        marker.addTo(map);

        // For country markers, add click to zoom
        if (type === 'country') {
            marker.on('click', function(e) {
                map.setView([lat, lng], 7);
            });
        }

        allMarkers.push(destData);
        allDestinations.push(destData);
    });

    updateStats();
    initCharts();
    generateInsights();
    loadVisitedList();
    renderTripFinder();
    renderTripBuilder();
    importSharedTripFromHash();
}

// Unified filter function
function applyFilters() {
    const searchInput = document.getElementById('searchInput').value.toLowerCase();
    const selectedPhase = document.getElementById('phaseFilter').value.toLowerCase();
    const selectedType = document.getElementById('typeFilter').value.toLowerCase();
    let visibleCount = 0;

    allMarkers.forEach(dest => {
        const matchesSearch = dest.name.includes(searchInput) ||
                              dest.country.includes(searchInput) ||
                              dest.parent.includes(searchInput);
        const matchesPhase = selectedPhase === 'all' || dest.phase === selectedPhase;
        const matchesType = selectedType === 'all' || dest.type === selectedType;

        if (matchesSearch && matchesPhase && matchesType) {
            if (!map.hasLayer(dest.marker)) {
                dest.marker.addTo(map);
            }
            visibleCount++;
        } else if (map.hasLayer(dest.marker)) {
            map.removeLayer(dest.marker);
        }
    });

    document.getElementById('visibleDestinations').textContent = visibleCount;
}

// Search destinations (calls unified filter)
function searchDestinations() {
    applyFilters();
}

// ===== AUTOCOMPLETE FUNCTIONALITY =====

// Debounced handlers: map filtering is heavier, autocomplete stays snappier
const debouncedApplyFilters = debounce(applyFilters, 250);
const debouncedAutocomplete = debounce(updateAutocomplete, 150);

// Handle search input with autocomplete
function handleSearchInput() {
    debouncedApplyFilters();
    debouncedAutocomplete();
}

// Build and show the autocomplete dropdown
function updateAutocomplete() {
    const input = document.getElementById('searchInput');
    const dropdown = document.getElementById('autocompleteDropdown');
    const query = input.value.toLowerCase().trim();

    // Show autocomplete if there's input
    if (query.length < 2) {
        dropdown.classList.add('hidden');
        return;
    }

    // Find matching destinations
    const matches = allDestinations
        .filter(d =>
            d.name.includes(query) ||
            d.displayName.toLowerCase().includes(query) ||
            d.country.includes(query) ||
            d.displayCountry.toLowerCase().includes(query)
        )
        .slice(0, 8); // Limit to 8 suggestions

    if (matches.length === 0) {
        dropdown.classList.add('hidden');
        return;
    }

    // Build dropdown HTML
    dropdown.innerHTML = matches.map(d => `
        <div class="autocomplete-item" data-dest-index="${d.destIndex}">
            <span class="autocomplete-name">${highlightMatch(d.displayName, query)}</span>
            <span class="autocomplete-country">${escapeHTML(d.displayCountry)}</span>
            <span class="autocomplete-phase ${d.phase}">${escapeHTML(d.displayPhase)}</span>
            <button class="autocomplete-visited-btn ${d.visited ? 'active' : ''}" title="${d.visited ? "I've been here" : 'Mark as visited'}">&#10003;</button>
        </div>
    `).join('');

    dropdown.classList.remove('hidden');
}

// Highlight matching text in autocomplete (HTML- and regex-safe)
function highlightMatch(text, query) {
    const safeText = escapeHTML(text);
    const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${safeQuery})`, 'gi');
    return safeText.replace(regex, '<strong>$1</strong>');
}

// Select autocomplete suggestion
function selectAutocomplete(dest) {
    const dropdown = document.getElementById('autocompleteDropdown');
    const input = document.getElementById('searchInput');

    input.value = dest.displayName;
    dropdown.classList.add('hidden');

    // Zoom to destination and open popup; bring the map on screen
    // (on mobile it sits below the search controls)
    map.setView([dest.latitude, dest.longitude], 10);
    dest.marker.openPopup();
    document.getElementById('map').scrollIntoView({ behavior: 'smooth', block: 'center' });

    applyFilters();
}

// Delegated click handler for autocomplete items
document.addEventListener('DOMContentLoaded', function() {
    const dropdown = document.getElementById('autocompleteDropdown');
    if (dropdown) {
        dropdown.addEventListener('click', function(e) {
            const item = e.target.closest('.autocomplete-item');
            if (!item) return;
            const dest = allDestinations[parseInt(item.dataset.destIndex, 10)];
            if (!dest) return;
            const visitedBtn = e.target.closest('.autocomplete-visited-btn');
            if (visitedBtn) {
                // Mark without zooming or closing the dropdown, so several
                // places can be marked mid-search
                toggleVisited(dest);
                visitedBtn.classList.toggle('active', !!dest.visited);
                visitedBtn.title = dest.visited ? "I've been here" : 'Mark as visited';
                return;
            }
            selectAutocomplete(dest);
        });
    }
});

// Close autocomplete when clicking outside
document.addEventListener('click', function(e) {
    const dropdown = document.getElementById('autocompleteDropdown');
    const searchWrapper = document.querySelector('.search-wrapper');

    if (dropdown && searchWrapper && !searchWrapper.contains(e.target)) {
        dropdown.classList.add('hidden');
    }
});

// Handle keyboard navigation in autocomplete
document.addEventListener('keydown', function(e) {
    const dropdown = document.getElementById('autocompleteDropdown');
    if (!dropdown || dropdown.classList.contains('hidden')) return;

    const items = dropdown.querySelectorAll('.autocomplete-item');
    const active = dropdown.querySelector('.autocomplete-item.active');
    let index = Array.from(items).indexOf(active);

    if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (active) active.classList.remove('active');
        index = (index + 1) % items.length;
        items[index].classList.add('active');
        items[index].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (active) active.classList.remove('active');
        index = index <= 0 ? items.length - 1 : index - 1;
        items[index].classList.add('active');
        items[index].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && active) {
        e.preventDefault();
        active.click();
    } else if (e.key === 'Escape') {
        dropdown.classList.add('hidden');
    }
});

// Filter by phase (calls unified filter)
function filterByPhase() {
    applyFilters();
}

// Quick filter from legend click
function quickFilter(phase) {
    document.getElementById('phaseFilter').value = phase;
    document.getElementById('searchInput').value = '';
    applyFilters();
}

// Reset all filters
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('phaseFilter').value = 'all';
    document.getElementById('typeFilter').value = 'all';

    allMarkers.forEach(dest => {
        if (!map.hasLayer(dest.marker)) {
            dest.marker.addTo(map);
        }
    });

    document.getElementById('visibleDestinations').textContent = allMarkers.length;
    map.setView([20, 0], 2);
}

// Update statistics
function updateStats() {
    const totalDestinations = allMarkers.length;
    const countries = new Set(allMarkers.map(d => d.country));
    const countryEntries = allMarkers.filter(d => d.type === 'country').length;

    document.getElementById('totalDestinations').textContent = totalDestinations;
    document.getElementById('visibleDestinations').textContent = totalDestinations;
    document.getElementById('countriesCount').textContent = countries.size;
}

// Show destination details in modal
// Accepts a destination object from allDestinations (or a compatible object)
function showDestinationDetails(dest) {
    const modal = document.getElementById('destinationModal');
    const modalBody = document.getElementById('modalBody');
    const name = dest.displayName;
    const country = dest.displayCountry;
    const phase = dest.displayPhase;
    const lat = dest.latitude;
    const lng = dest.longitude;
    const type = dest.type;
    const parent = dest.displayParent || '';
    const justification = dest.justification || '';
    const phaseLower = phase.toLowerCase();
    const description = stageDescriptions[phaseLower] || 'Information not available for this stage.';

    const typeLabel = type === 'country' ? '<span class="type-badge country">Country-Level</span>' : '<span class="type-badge location">Location</span>';
    const parentInfo = parent ? `<p class="modal-parent">Part of: <strong>${escapeHTML(parent)}</strong></p>` : '';

    // Check if in watch list
    const inWatchList = isInWatchList(name, type);
    const watchBtnClass = inWatchList ? 'active' : '';
    const watchBtnText = inWatchList ? 'Remove from Watch List' : 'Add to Watch List';

    // Build justification section if available
    const justificationSection = justification ? `
        <div class="modal-justification">
            <h4>Why ${escapeHTML(phase)} Stage?</h4>
            <p>${escapeHTML(justification)}</p>
        </div>
    ` : '';

    // Find child locations if this is a country
    let childLocations = '';
    if (type === 'country') {
        const children = allDestinations.filter(d => d.parent.toLowerCase() === name.toLowerCase());
        if (children.length > 0) {
            childLocations = `
                <div class="modal-children">
                    <h4>Locations in ${escapeHTML(name)}:</h4>
                    <ul>
                        ${children.map(c => `
                            <li class="clickable-location" data-dest-index="${c.destIndex}">
                                <span class="child-name">${escapeHTML(c.displayName)}</span>
                                <span class="child-phase ${c.phase}">${escapeHTML(c.displayPhase)}</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }
    }

    // Get similar destinations
    const similarSection = getSimilarDestinationsHTML(name, phase, country, type);

    // Get stage characteristics
    const characteristics = stageCharacteristics[phaseLower] || {};

    // Build characteristics section
    const characteristicsSection = characteristics.indicators ? `
        <div class="modal-characteristics">
            <h4>Stage Characteristics</h4>
            <div class="characteristics-grid">
                <div class="characteristic-item">
                    <span class="char-label">Infrastructure</span>
                    <span class="char-value">${characteristics.infrastructure || 'N/A'}</span>
                </div>
                <div class="characteristic-item">
                    <span class="char-label">Crowding Level</span>
                    <span class="char-value">${characteristics.crowding || 'N/A'}</span>
                </div>
                <div class="characteristic-item">
                    <span class="char-label">Authenticity</span>
                    <span class="char-value">${characteristics.authenticity || 'N/A'}</span>
                </div>
                <div class="characteristic-item">
                    <span class="char-label">Price Level</span>
                    <span class="char-value">${characteristics.priceLevel || 'N/A'}</span>
                </div>
            </div>
            <div class="stage-indicators">
                <strong>Key Indicators:</strong>
                <ul>
                    ${characteristics.indicators.map(ind => `<li>${ind}</li>`).join('')}
                </ul>
            </div>
        </div>
    ` : '';

    // Build traveler tips section
    const travelerTipsSection = characteristics.travelerTips ? `
        <div class="modal-traveler-tips">
            <h4>For Travelers</h4>
            <p>${characteristics.travelerTips}</p>
        </div>
    ` : '';

    // Check for related case study
    const relatedCaseStudy = destinationCaseStudies[name.toLowerCase()];
    const caseStudySection = relatedCaseStudy ? `
        <div class="modal-case-study-link">
            <button class="modal-case-study-btn">
                📖 Read ${escapeHTML(caseStudies[relatedCaseStudy]?.title || 'Case Study')}
            </button>
        </div>
    ` : '';

    const visitedNow = isVisited(name, type);

    modalBody.innerHTML = `
        <div class="modal-header">
            <h2>${escapeHTML(name)}</h2>
            <button class="watch-list-star ${watchBtnClass}" title="${watchBtnText}">
                &#9733;
            </button>
            <button class="visited-toggle ${visitedNow ? 'active' : ''}" title="${visitedNow ? "I've been here" : 'Mark as visited'}">
                &#10003;
            </button>
            <button class="trip-add-btn ${isInActiveTrip(dest) ? 'active' : ''}" title="${isInActiveTrip(dest) ? 'In your trip' : 'Add to trip'}">
                &#43;
            </button>
            <p class="country">${escapeHTML(country)}</p>
            ${typeLabel}
            ${parentInfo}
        </div>
        <div class="modal-stage">
            <span class="stage-badge ${phaseLower}">${escapeHTML(phase)} Stage</span>
            <p class="modal-framing">${stageTravelFraming[phaseLower] || ''}</p>
            <p>${description}</p>
        </div>
        ${characteristicsSection}
        ${travelerTipsSection}
        ${justificationSection}
        ${caseStudySection}
        ${childLocations}
        ${similarSection}
        ${climateSectionHTML(dest)}
        ${gettingThereHTML(dest)}
        <div class="modal-coordinates">
            <strong>Coordinates:</strong> ${lat.toFixed(4)}, ${lng.toFixed(4)}
        </div>
    `;

    // Wire up interactive elements (no inline handlers)
    modalBody.querySelector('.watch-list-star').addEventListener('click', function() {
        addToWatchList(name, country, phase, lat, lng, type);
        this.classList.toggle('active');
        this.title = this.classList.contains('active') ? 'Remove from Watch List' : 'Add to Watch List';
    });

    modalBody.querySelector('.visited-toggle').addEventListener('click', function() {
        toggleVisited(dest);
        this.classList.toggle('active');
        this.title = this.classList.contains('active') ? "I've been here" : 'Mark as visited';
    });

    modalBody.querySelector('.trip-add-btn').addEventListener('click', function() {
        if (addToTrip(dest)) {
            this.classList.add('active');
            this.title = 'In your trip';
        }
    });

    if (relatedCaseStudy) {
        modalBody.querySelector('.modal-case-study-btn').addEventListener('click', function() {
            closeModal();
            setTimeout(() => openCaseStudy(relatedCaseStudy), 300);
        });
    }

    modalBody.querySelectorAll('[data-dest-index]').forEach(el => {
        el.addEventListener('click', function() {
            const target = allDestinations[parseInt(this.dataset.destIndex, 10)];
            if (target) showDestinationDetails(target);
        });
    });

    modal.classList.add('active');

    // Swap the zone-based seasonality estimate for measured normals
    upgradeClimate(dest);
}

// Close modal
function closeModal() {
    document.getElementById('destinationModal').classList.remove('active');
}

// Close modal on outside click
document.addEventListener('click', function(e) {
    const modal = document.getElementById('destinationModal');
    if (e.target === modal) {
        closeModal();
    }
});

// Close modals on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
        closeQuizModal();
    }
});

// Initialize Hero Chart (small TALC curve preview)
function initHeroChart() {
    const ctx = document.getElementById('heroChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Exploration', 'Involvement', 'Development', 'Consolidation', 'Stagnation', '', ''],
            datasets: [
                {
                    label: 'Rejuvenation',
                    data: [null, null, null, null, 95, 110, 130],
                    borderColor: stageColors.rejuvenation,
                    borderWidth: 3,
                    borderDash: [5, 5],
                    fill: false,
                    tension: 0.4,
                    pointRadius: 0
                },
                {
                    label: 'Decline',
                    data: [null, null, null, null, 95, 70, 40],
                    borderColor: stageColors.decline,
                    borderWidth: 3,
                    borderDash: [5, 5],
                    fill: false,
                    tension: 0.4,
                    pointRadius: 0
                },
                {
                    label: 'TALC Curve',
                    data: [10, 25, 55, 85, 95, null, null],
                    borderColor: '#fff',
                    borderWidth: 4,
                    fill: false,
                    tension: 0.4,
                    pointBackgroundColor: [
                        stageColors.exploration,
                        stageColors.involvement,
                        stageColors.development,
                        stageColors.consolidation,
                        stageColors.stagnation
                    ],
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    display: false
                },
                y: {
                    display: false,
                    min: 0,
                    max: 150
                }
            }
        }
    });
}

// Initialize main TALC Curve visualization
function initTALCCurve() {
    const ctx = document.getElementById('talcCurve');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Exploration', 'Involvement', 'Development', 'Consolidation', 'Stagnation', 'Post-Stagnation', 'Future'],
            datasets: [
                {
                    label: 'Rejuvenation Path',
                    data: [null, null, null, null, 95, 110, 130],
                    borderColor: stageColors.rejuvenation,
                    backgroundColor: 'rgba(230, 126, 34, 0.1)',
                    borderWidth: 3,
                    borderDash: [8, 4],
                    fill: false,
                    tension: 0.4,
                    pointRadius: 6,
                    pointBackgroundColor: stageColors.rejuvenation
                },
                {
                    label: 'Decline Path',
                    data: [null, null, null, null, 95, 70, 40],
                    borderColor: stageColors.decline,
                    backgroundColor: 'rgba(127, 140, 141, 0.1)',
                    borderWidth: 3,
                    borderDash: [8, 4],
                    fill: false,
                    tension: 0.4,
                    pointRadius: 6,
                    pointBackgroundColor: stageColors.decline
                },
                {
                    label: 'Tourism Development Curve',
                    data: [10, 25, 55, 85, 95, null, null],
                    borderColor: '#2c3e50',
                    backgroundColor: 'rgba(44, 62, 80, 0.1)',
                    borderWidth: 4,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: [
                        stageColors.exploration,
                        stageColors.involvement,
                        stageColors.development,
                        stageColors.consolidation,
                        stageColors.stagnation
                    ],
                    pointBorderColor: '#fff',
                    pointBorderWidth: 3,
                    pointRadius: 10,
                    pointHoverRadius: 14
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const labels = {
                                0: 'Few tourists, minimal infrastructure',
                                1: 'Local involvement begins',
                                2: 'Rapid growth and investment',
                                3: 'Tourism dominates economy',
                                4: 'Peak capacity reached'
                            };
                            if (context.datasetIndex === 2 && labels[context.dataIndex]) {
                                return labels[context.dataIndex];
                            }
                            return context.dataset.label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        }
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Number of Tourists',
                        font: {
                            size: 12,
                            weight: 'bold'
                        }
                    },
                    min: 0,
                    max: 150,
                    ticks: {
                        display: false
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

// Initialize analysis charts
function initCharts() {
    initStageDistributionChart();
    initRegionalDistributionChart();
}

// Stage distribution pie/doughnut chart
function initStageDistributionChart() {
    const ctx = document.getElementById('stageDistribution');
    if (!ctx) return;

    const stageCounts = {};
    Object.keys(stageColors).forEach(stage => {
        stageCounts[stage] = 0;
    });

    allDestinations.forEach(dest => {
        const phase = dest.phase.toLowerCase();
        if (stageCounts.hasOwnProperty(phase)) {
            stageCounts[phase]++;
        }
    });

    const labels = Object.keys(stageCounts).map(s => s.charAt(0).toUpperCase() + s.slice(1));
    const data = Object.values(stageCounts);
    const colors = Object.keys(stageCounts).map(s => stageColors[s]);

    if (stageDistributionChart) {
        stageDistributionChart.data.labels = labels;
        stageDistributionChart.data.datasets[0].data = data;
        stageDistributionChart.data.datasets[0].backgroundColor = colors;
        stageDistributionChart.update();
        return;
    }

    stageDistributionChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderColor: '#fff',
                borderWidth: 3,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        usePointStyle: true,
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.raw / total) * 100).toFixed(1);
                            return `${context.label}: ${context.raw} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Regional distribution bar chart
function initRegionalDistributionChart() {
    const ctx = document.getElementById('regionalDistribution');
    if (!ctx) return;

    // Count destinations per region (assigned in processDestinations)
    const regionCounts = {};
    allDestinations.forEach(dest => {
        regionCounts[dest.region] = (regionCounts[dest.region] || 0) + 1;
    });

    // Filter out regions with 0 destinations and sort
    const sortedRegions = Object.entries(regionCounts)
        .filter(([_, count]) => count > 0)
        .sort((a, b) => b[1] - a[1]);

    const labels = sortedRegions.map(([region]) => regionDisplayName(region));
    const data = sortedRegions.map(([_, count]) => count);

    const barColors = [
        '#3498db', '#e74c3c', '#2ecc71', '#f1c40f',
        '#9b59b6', '#e67e22', '#1abc9c', '#34495e', '#95a5a6', '#16a085'
    ];

    if (regionalDistributionChart) {
        regionalDistributionChart.data.labels = labels;
        regionalDistributionChart.data.datasets[0].data = data;
        regionalDistributionChart.data.datasets[0].backgroundColor = barColors.slice(0, labels.length);
        regionalDistributionChart.data.datasets[0].borderColor = barColors.slice(0, labels.length);
        regionalDistributionChart.update();
        return;
    }

    regionalDistributionChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Destinations',
                data: data,
                backgroundColor: barColors.slice(0, labels.length),
                borderColor: barColors.slice(0, labels.length).map(c => c),
                borderWidth: 1,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        stepSize: 50
                    }
                }
            }
        }
    });
}

// Generate insights based on data
function generateInsights() {
    const insightsGrid = document.getElementById('insightsGrid');
    if (!insightsGrid) return;

    // Calculate insights
    const stageCounts = {};
    Object.keys(stageColors).forEach(stage => {
        stageCounts[stage] = 0;
    });
    allDestinations.forEach(dest => {
        const phase = dest.phase.toLowerCase();
        if (stageCounts.hasOwnProperty(phase)) {
            stageCounts[phase]++;
        }
    });

    // Find dominant stage
    const dominantStage = Object.entries(stageCounts).reduce((a, b) => a[1] > b[1] ? a : b);

    // Calculate early stage percentage (exploration + involvement)
    const earlyStage = (stageCounts.exploration + stageCounts.involvement);
    const earlyStagePercent = ((earlyStage / allDestinations.length) * 100).toFixed(1);

    // Calculate mature stage percentage (consolidation + stagnation)
    const matureStage = (stageCounts.consolidation + stageCounts.stagnation);
    const matureStagePercent = ((matureStage / allDestinations.length) * 100).toFixed(1);

    // Country vs location count
    const countryCount = allDestinations.filter(d => d.type === 'country').length;
    const locationCount = allDestinations.filter(d => d.type === 'location').length;

    const insights = [
        {
            title: 'Dominant Stage',
            value: dominantStage[0].charAt(0).toUpperCase() + dominantStage[0].slice(1),
            description: `${dominantStage[1]} destinations are in this stage`
        },
        {
            title: 'Emerging Destinations',
            value: `${earlyStagePercent}%`,
            description: 'In Exploration or Involvement stages'
        },
        {
            title: 'Mature Markets',
            value: `${matureStagePercent}%`,
            description: 'In Consolidation or Stagnation stages'
        },
        {
            title: 'Data Coverage',
            value: `${countryCount} countries`,
            description: `${locationCount} specific locations tracked`
        }
    ];

    insightsGrid.innerHTML = insights.map(insight => `
        <div class="insight-card">
            <h4>${insight.title}</h4>
            <p><span class="highlight">${insight.value}</span></p>
            <p>${insight.description}</p>
        </div>
    `).join('');
}

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Add scroll-based header shadow
window.addEventListener('scroll', function() {
    const header = document.querySelector('.main-header');
    if (window.scrollY > 50) {
        header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
    } else {
        header.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
    }
});

// ===== TIME SLIDER FUNCTIONALITY =====

// Update time slider and refresh markers
function updateTimeSlider(year) {
    currentYear = parseInt(year);
    document.getElementById('selectedYear').textContent = year === '2024' ? 'Now' : year;

    // Update label highlighting
    document.querySelectorAll('.time-slider-labels span').forEach(label => {
        const labelYear = parseInt(label.dataset.year);
        label.classList.toggle('active', labelYear === currentYear || (currentYear === 2024 && label.dataset.year === '2024'));
    });

    // Update all markers based on the selected year
    updateMarkersForYear(currentYear);
}

// Update markers to show historical stage for the selected year
function updateMarkersForYear(year) {
    allMarkers.forEach(dest => {
        let stageForYear;

        if (year === 2024) {
            stageForYear = dest.phase;
        } else {
            // Get the stage for the selected year
            const columnName = yearToColumn[year];
            stageForYear = dest[columnName];

            // If no historical data, fall back to earliest available or hide
            if (!stageForYear && dest.hasHistoricalData) {
                // Find the closest available year
                const years = [1980, 1990, 2000, 2010, 2020];
                for (let i = years.indexOf(year); i < years.length; i++) {
                    const col = yearToColumn[years[i]];
                    if (dest[col]) {
                        stageForYear = dest[col];
                        break;
                    }
                }
            }

            // If still no stage, use current or mark as not existing
            if (!stageForYear) {
                stageForYear = dest.phase; // Default to current
            }
        }

        // Update marker color based on the stage for this year
        const color = stageColors[stageForYear] || '#95a5a6';
        dest.marker.setStyle({
            fillColor: color
        });

        // Store current displayed stage for filtering
        dest.currentDisplayPhase = stageForYear;
    });

    // Re-apply filters with new stage data
    applyFilters();
}

// ===== WATCH LIST FUNCTIONALITY =====

// Load watch list from localStorage
function loadWatchList() {
    const stored = localStorage.getItem('talcWatchList');
    if (stored) {
        watchList = JSON.parse(stored);
    }
    updateWatchListUI();
}

// Save watch list to localStorage
function saveWatchList() {
    localStorage.setItem('talcWatchList', JSON.stringify(watchList));
    updateWatchListUI();
}

// Toggle watch list panel visibility
function toggleWatchList() {
    const panel = document.getElementById('watchListPanel');
    panel.classList.toggle('hidden');
}

// Add destination to watch list
function addToWatchList(name, country, phase, lat, lng, type) {
    const id = `${name.toLowerCase()}_${type}`;

    // Check if already in watch list
    if (watchList.find(item => item.id === id)) {
        removeFromWatchList(id);
        return;
    }

    watchList.push({
        id: id,
        name: name,
        country: country,
        phase: phase,
        latitude: lat,
        longitude: lng,
        type: type,
        addedAt: new Date().toISOString()
    });

    saveWatchList();
}

// Remove destination from watch list
function removeFromWatchList(id) {
    watchList = watchList.filter(item => item.id !== id);
    saveWatchList();
}

// Clear entire watch list
function clearWatchList() {
    if (confirm('Are you sure you want to clear your entire watch list?')) {
        watchList = [];
        saveWatchList();
    }
}

// Check if destination is in watch list
function isInWatchList(name, type) {
    const id = `${name.toLowerCase()}_${type}`;
    return watchList.find(item => item.id === id);
}

// Update watch list UI
function updateWatchListUI() {
    const countEl = document.getElementById('watchListCount');
    const contentEl = document.getElementById('watchListContent');

    countEl.textContent = watchList.length;

    if (watchList.length === 0) {
        contentEl.innerHTML = '<p class="watch-list-empty">No destinations in your watch list yet. Click the star icon on any destination to add it.</p>';
        return;
    }

    contentEl.innerHTML = watchList.map(item => `
        <div class="watch-list-item">
            <div class="watch-item-info" data-lat="${Number(item.latitude)}" data-lng="${Number(item.longitude)}" data-name="${escapeHTML(item.name)}">
                <span class="watch-item-name">${escapeHTML(item.name)}</span>
                <span class="watch-item-country">${escapeHTML(item.country)}</span>
                <span class="watch-item-phase ${item.phase.toLowerCase()}">${escapeHTML(item.phase)}</span>
            </div>
            <button class="watch-item-remove" data-id="${escapeHTML(item.id)}" title="Remove from watch list">
                &times;
            </button>
        </div>
    `).join('');
}

// Delegated click handler for watch list items
document.addEventListener('DOMContentLoaded', function() {
    const contentEl = document.getElementById('watchListContent');
    if (contentEl) {
        contentEl.addEventListener('click', function(e) {
            const removeBtn = e.target.closest('.watch-item-remove');
            if (removeBtn) {
                removeFromWatchList(removeBtn.dataset.id);
                return;
            }
            const info = e.target.closest('.watch-item-info');
            if (info) {
                zoomToDestination(parseFloat(info.dataset.lat), parseFloat(info.dataset.lng), info.dataset.name);
            }
        });
    }
});

// Zoom to destination on map
function zoomToDestination(lat, lng, name) {
    map.setView([lat, lng], 10);

    // Find and open the popup for this destination
    allMarkers.forEach(dest => {
        if (dest.displayName === name) {
            dest.marker.openPopup();
        }
    });

    // Close watch list panel
    document.getElementById('watchListPanel').classList.add('hidden');
}

// ===== BEEN THERE (VISITED) FUNCTIONALITY =====

let visitedList = [];

function visitedId(name, type) {
    return `${name.toLowerCase()}_${type}`;
}

function loadVisitedList() {
    try {
        const stored = localStorage.getItem('talcVisitedList');
        if (stored) visitedList = JSON.parse(stored);
    } catch (e) { /* private mode / corrupt data */ }
    syncVisitedFlags();
}

function saveVisitedList() {
    try { localStorage.setItem('talcVisitedList', JSON.stringify(visitedList)); } catch (e) { /* private mode */ }
}

function isVisited(name, type) {
    const id = visitedId(name, type);
    return visitedList.some(item => item.id === id);
}

// Mirror the visited list onto allDestinations entries and restyle markers
function syncVisitedFlags() {
    if (allDestinations.length === 0) return;
    const ids = new Set(visitedList.map(item => item.id));
    allDestinations.forEach(dest => {
        const visited = ids.has(visitedId(dest.displayName, dest.type));
        if (visited !== !!dest.visited) {
            dest.visited = visited;
            applyVisitedStyle(dest);
        }
    });
}

// Dim + dash visited markers; restore createMarker() defaults on unmark
function applyVisitedStyle(dest) {
    if (!dest.marker) return;
    if (dest.visited) {
        dest.marker.setStyle({ fillOpacity: 0.35, weight: 3, dashArray: '3,3' });
    } else if (dest.type === 'country') {
        dest.marker.setStyle({ fillOpacity: 0.9, weight: 3, dashArray: null });
    } else {
        dest.marker.setStyle({ fillOpacity: 0.8, weight: 2, dashArray: null });
    }
}

// Toggle visited state for a destination object from allDestinations
function toggleVisited(dest) {
    const id = visitedId(dest.displayName, dest.type);
    if (visitedList.some(item => item.id === id)) {
        visitedList = visitedList.filter(item => item.id !== id);
    } else {
        visitedList.push({
            id: id,
            name: dest.displayName,
            country: dest.displayCountry,
            phase: dest.displayPhase,
            type: dest.type,
            latitude: dest.latitude,
            longitude: dest.longitude
        });
    }
    saveVisitedList();
    syncVisitedFlags();
    renderTripFinder();
}

// Label for a been-here toggle in its current state
function visitedBtnLabel(visited) {
    return visited ? '✓ Been here' : 'Been here?';
}

// ===== TRIP BUILDER (ITINERARY) FUNCTIONALITY =====

let trips = [];
let activeTripId = null;
let tripRouteLayer = null; // lazy L.layerGroup for the itinerary route

function loadTrips() {
    try {
        const stored = localStorage.getItem('talcTrips');
        if (stored) trips = JSON.parse(stored);
        activeTripId = localStorage.getItem('talcActiveTripId');
    } catch (e) { /* private mode / corrupt data */ }
    if (!trips.find(t => t.id === activeTripId)) activeTripId = trips[0]?.id || null;
    renderTripBuilder();
}

function saveTrips() {
    try {
        localStorage.setItem('talcTrips', JSON.stringify(trips));
        if (activeTripId) localStorage.setItem('talcActiveTripId', activeTripId);
    } catch (e) { /* private mode */ }
    renderTripBuilder();
}

function getActiveTrip() {
    return trips.find(t => t.id === activeTripId) || null;
}

function createTrip(name) {
    const trip = {
        id: `trip_${Date.now()}_${Math.floor(Math.random() * 1e4)}`,
        name: name || `Trip ${trips.length + 1}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        stops: []
    };
    trips.push(trip);
    activeTripId = trip.id;
    return trip;
}

// Rough starting point: countries take longer than single spots, and
// early-stage places need extra travel/logistics time
function defaultNights(dest) {
    let nights = dest.type === 'country' ? 5 : 3;
    if (dest.phase === 'exploration' || dest.phase === 'involvement') nights += 1;
    return nights;
}

// Add a destination (from allDestinations) to the active trip,
// creating a first trip automatically when none exists
function addToTrip(dest) {
    let trip = getActiveTrip();
    if (!trip) trip = createTrip('My Trip');
    const id = visitedId(dest.displayName, dest.type);
    if (trip.stops.some(s => s.id === id)) return false;
    trip.stops.push({
        id: id,
        name: dest.displayName,
        country: dest.displayCountry,
        phase: dest.displayPhase,
        type: dest.type,
        lat: dest.latitude,
        lng: dest.longitude,
        nights: defaultNights(dest)
    });
    trip.updatedAt = new Date().toISOString();
    saveTrips();
    return true;
}

function isInActiveTrip(dest) {
    const trip = getActiveTrip();
    if (!trip) return false;
    return trip.stops.some(s => s.id === visitedId(dest.displayName, dest.type));
}

// Add every watch-list destination to the active trip
function addWatchListToTrip() {
    if (watchList.length === 0) return;
    let trip = getActiveTrip();
    if (!trip) trip = createTrip('My Trip');
    let added = 0;
    watchList.forEach(item => {
        if (trip.stops.some(s => s.id === item.id)) return;
        const dest = allDestinations.find(d => visitedId(d.displayName, d.type) === item.id);
        trip.stops.push({
            id: item.id,
            name: item.name,
            country: item.country,
            phase: item.phase,
            type: item.type,
            lat: Number(item.latitude),
            lng: Number(item.longitude),
            nights: dest ? defaultNights(dest) : 3
        });
        added++;
    });
    if (added > 0) {
        trip.updatedAt = new Date().toISOString();
        saveTrips();
    }
    document.getElementById('trip-builder').scrollIntoView({ behavior: 'smooth' });
}

function renderTripBuilder() {
    const select = document.getElementById('tripSelect');
    const stopsEl = document.getElementById('tripStops');
    const totalsEl = document.getElementById('tripTotals');
    if (!select || !stopsEl) return;

    select.innerHTML = trips.length === 0
        ? '<option value="">No trips yet</option>'
        : trips.map(t => `<option value="${escapeHTML(t.id)}">${escapeHTML(t.name)} (${t.stops.length} stop${t.stops.length === 1 ? '' : 's'})</option>`).join('');
    if (activeTripId) select.value = activeTripId;

    const trip = getActiveTrip();
    if (!trip || trip.stops.length === 0) {
        stopsEl.innerHTML = `<p class="trip-stops-empty">${trip
            ? 'No stops yet — add destinations with the "+ Trip" button on trip cards, in the destination details, or from your watch list.'
            : 'Create a trip, then add destinations with the "+ Trip" button anywhere in the app.'}</p>`;
        totalsEl.innerHTML = '';
        return;
    }

    stopsEl.innerHTML = trip.stops.map((stop, i) => `
        <div class="trip-stop" data-stop-index="${i}">
            <span class="trip-stop-num">${i + 1}</span>
            <div class="trip-stop-info">
                <span class="trip-stop-name">${escapeHTML(stop.name)}</span>
                <span class="trip-stop-country">${escapeHTML(stop.country)}</span>
                <span class="trip-stop-phase ${escapeHTML((stop.phase || '').toLowerCase())}">${escapeHTML(stop.phase || '')}</span>
            </div>
            <label class="trip-stop-nights">Nights
                <input type="number" class="stop-nights-input" value="${Number(stop.nights) || 3}" min="1" max="60">
            </label>
            <div class="trip-stop-controls">
                <button class="stop-up" title="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
                <button class="stop-down" title="Move down" ${i === trip.stops.length - 1 ? 'disabled' : ''}>↓</button>
                <button class="stop-remove" title="Remove stop">&times;</button>
            </div>
        </div>
    `).join('');

    // Totals: nights plus rough air distance/time along the route,
    // starting from the current departure city
    let totalKm = 0;
    let prev = { lat: departureCity.lat, lng: departureCity.lng };
    trip.stops.forEach(stop => {
        totalKm += haversineKm(prev.lat, prev.lng, stop.lat, stop.lng);
        prev = stop;
    });
    const totalNights = trip.stops.reduce((sum, s) => sum + (Number(s.nights) || 0), 0);
    const flightHours = Math.round(trip.stops.length * 0.5 + totalKm / 750);
    totalsEl.innerHTML = `
        <span><strong>${trip.stops.length}</strong> stop${trip.stops.length === 1 ? '' : 's'}</span>
        <span><strong>${totalNights}</strong> night${totalNights === 1 ? '' : 's'}</span>
        <span><strong>${Math.round(totalKm).toLocaleString('en-US')}</strong> km from ${escapeHTML(departureCity.name)}</span>
        <span>~<strong>${flightHours}</strong>h total in the air</span>
    `;
}

// Draw the active trip as a dashed route on the main map
function showTripRoute() {
    const trip = getActiveTrip();
    if (!trip || trip.stops.length === 0 || !map) return;
    if (!tripRouteLayer) tripRouteLayer = L.layerGroup().addTo(map);
    tripRouteLayer.clearLayers();

    const points = [[departureCity.lat, departureCity.lng], ...trip.stops.map(s => [s.lat, s.lng])];
    tripRouteLayer.addLayer(L.polyline(points, {
        color: '#e67e22', weight: 3, dashArray: '8,6', opacity: 0.85
    }));
    tripRouteLayer.addLayer(L.circleMarker(points[0], {
        radius: 6, fillColor: '#2c3e50', color: '#fff', weight: 2, fillOpacity: 1
    }).bindTooltip(`Home: ${departureCity.name}`));
    trip.stops.forEach((stop, i) => {
        tripRouteLayer.addLayer(L.marker([stop.lat, stop.lng], {
            icon: L.divIcon({
                className: 'trip-route-num',
                html: `<span>${i + 1}</span>`,
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            })
        }).bindTooltip(`${i + 1}. ${stop.name} — ${stop.nights} night${stop.nights === 1 ? '' : 's'}`));
    });

    document.getElementById('map-section').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => map.fitBounds(L.latLngBounds(points).pad(0.2)), 400);
}

// UTF-8-safe base64url helpers for share links
function encodeTripHash(trip) {
    const payload = JSON.stringify({ n: trip.name, s: trip.stops.map(s => [s.id, s.nights]) });
    return btoa(unescape(encodeURIComponent(payload)))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeTripHash(hash) {
    const b64 = hash.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(b64))));
}

function copyTripShareLink() {
    const trip = getActiveTrip();
    if (!trip || trip.stops.length === 0) return;
    const url = `${location.origin}${location.pathname}#trip=${encodeTripHash(trip)}`;
    const done = () => {
        const btn = document.getElementById('tripShareBtn');
        if (!btn) return;
        const original = btn.textContent;
        btn.textContent = '✓ Link copied';
        setTimeout(() => { btn.textContent = original; }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(() => prompt('Copy this link:', url));
    } else {
        prompt('Copy this link:', url);
    }
}

function downloadTripJSON() {
    const trip = getActiveTrip();
    if (!trip) return;
    const blob = new Blob([JSON.stringify(trip, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${trip.name.replace(/[^\w-]+/g, '_').toLowerCase() || 'trip'}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
}

// If the page was opened via a share link, offer to import the trip.
// Runs after the CSV loads so stop ids can be resolved to live destinations.
function importSharedTripFromHash() {
    if (!location.hash.startsWith('#trip=')) return;
    let payload = null;
    try { payload = decodeTripHash(location.hash.slice(6)); } catch (e) { return; }
    if (!payload || !Array.isArray(payload.s) || payload.s.length === 0) return;

    const byId = new Map(allDestinations.map(d => [visitedId(d.displayName, d.type), d]));
    const stops = [];
    let skipped = 0;
    payload.s.forEach(([id, nights]) => {
        const dest = byId.get(String(id));
        if (!dest) { skipped++; return; }
        stops.push({
            id: String(id),
            name: dest.displayName,
            country: dest.displayCountry,
            phase: dest.displayPhase,
            type: dest.type,
            lat: dest.latitude,
            lng: dest.longitude,
            nights: Math.max(1, Math.min(60, parseInt(nights, 10) || 3))
        });
    });
    if (stops.length === 0) return;

    const name = String(payload.n || 'Shared trip').slice(0, 60);
    const note = skipped > 0 ? ` (${skipped} unknown stop${skipped === 1 ? '' : 's'} skipped)` : '';
    if (!confirm(`Import shared trip "${name}" with ${stops.length} stop${stops.length === 1 ? '' : 's'}${note}?`)) return;

    const trip = createTrip(name);
    trip.stops = stops;
    saveTrips();
    history.replaceState(null, '', location.pathname + location.search);
    document.getElementById('trip-builder').scrollIntoView({ behavior: 'smooth' });
}

// Wire up trip builder controls
document.addEventListener('DOMContentLoaded', function() {
    const select = document.getElementById('tripSelect');
    const stopsEl = document.getElementById('tripStops');
    if (!select || !stopsEl) return;

    loadTrips();

    select.addEventListener('change', function() {
        activeTripId = this.value || null;
        try { if (activeTripId) localStorage.setItem('talcActiveTripId', activeTripId); } catch (e) { /* private mode */ }
        renderTripBuilder();
    });
    document.getElementById('tripNewBtn').addEventListener('click', function() {
        const name = prompt('Name your trip:', `Trip ${trips.length + 1}`);
        if (name === null) return;
        createTrip(name.trim().slice(0, 60) || undefined);
        saveTrips();
    });
    document.getElementById('tripRenameBtn').addEventListener('click', function() {
        const trip = getActiveTrip();
        if (!trip) return;
        const name = prompt('Rename trip:', trip.name);
        if (name === null || !name.trim()) return;
        trip.name = name.trim().slice(0, 60);
        trip.updatedAt = new Date().toISOString();
        saveTrips();
    });
    document.getElementById('tripDeleteBtn').addEventListener('click', function() {
        const trip = getActiveTrip();
        if (!trip) return;
        if (!confirm(`Delete trip "${trip.name}"?`)) return;
        trips = trips.filter(t => t.id !== trip.id);
        activeTripId = trips[0]?.id || null;
        saveTrips();
    });
    document.getElementById('tripShowRouteBtn').addEventListener('click', showTripRoute);
    document.getElementById('tripShareBtn').addEventListener('click', copyTripShareLink);
    document.getElementById('tripDownloadBtn').addEventListener('click', downloadTripJSON);

    // Stop rows: reorder / remove / open details / edit nights
    stopsEl.addEventListener('click', function(e) {
        const row = e.target.closest('.trip-stop');
        const trip = getActiveTrip();
        if (!row || !trip) return;
        const i = parseInt(row.dataset.stopIndex, 10);
        if (e.target.closest('.stop-up') && i > 0) {
            [trip.stops[i - 1], trip.stops[i]] = [trip.stops[i], trip.stops[i - 1]];
            saveTrips();
        } else if (e.target.closest('.stop-down') && i < trip.stops.length - 1) {
            [trip.stops[i + 1], trip.stops[i]] = [trip.stops[i], trip.stops[i + 1]];
            saveTrips();
        } else if (e.target.closest('.stop-remove')) {
            trip.stops.splice(i, 1);
            saveTrips();
        } else if (e.target.closest('.trip-stop-info')) {
            const dest = allDestinations.find(d => visitedId(d.displayName, d.type) === trip.stops[i].id);
            if (dest) showDestinationDetails(dest);
        }
    });
    stopsEl.addEventListener('change', function(e) {
        const input = e.target.closest('.stop-nights-input');
        const row = e.target.closest('.trip-stop');
        const trip = getActiveTrip();
        if (!input || !row || !trip) return;
        const i = parseInt(row.dataset.stopIndex, 10);
        trip.stops[i].nights = Math.max(1, Math.min(60, parseInt(input.value, 10) || 1));
        trip.updatedAt = new Date().toISOString();
        saveTrips();
    });
});

// ===== EXPLORE SIMILAR FUNCTIONALITY =====

const STAGE_ORDER = ['exploration', 'involvement', 'development', 'consolidation', 'stagnation', 'decline', 'rejuvenation'];

// How similar is destination d to a reference {phase, country, type} (lowercase)?
// Same stage = 3, same country = 2, same type = 1, adjacent stage = 1
function similarityScore(d, ref) {
    let score = 0;
    if (d.phase === ref.phase) score += 3;
    if (d.country === ref.country) score += 2;
    if (d.type === ref.type) score += 1;
    if (Math.abs(STAGE_ORDER.indexOf(ref.phase) - STAGE_ORDER.indexOf(d.phase)) === 1) score += 1;
    return score;
}

// Find similar destinations based on stage, region, or type
function findSimilarDestinations(name, phase, country, type, limit = 5) {
    const ref = { phase: phase.toLowerCase(), country: country.toLowerCase(), type: type };

    const scored = allDestinations
        .filter(d => d.displayName !== name) // Exclude current destination
        .map(d => ({ ...d, similarityScore: similarityScore(d, ref) }))
        .filter(d => d.similarityScore > 0)
        .sort((a, b) => b.similarityScore - a.similarityScore)
        .slice(0, limit);

    return scored;
}

// Generate HTML for similar destinations
function getSimilarDestinationsHTML(name, phase, country, type) {
    const similar = findSimilarDestinations(name, phase, country, type);

    if (similar.length === 0) {
        return '';
    }

    return `
        <div class="modal-similar">
            <h4>Explore Similar Destinations</h4>
            <div class="similar-destinations-list">
                ${similar.map(d => `
                    <div class="similar-item" data-dest-index="${d.destIndex}">
                        <span class="similar-name">${escapeHTML(d.displayName)}</span>
                        <span class="similar-country">${escapeHTML(d.displayCountry)}</span>
                        <span class="similar-phase ${d.phase}">${escapeHTML(d.displayPhase)}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// ===== TRIP FINDER FUNCTIONALITY =====

// Travel style -> TALC stages
const TRAVEL_STYLES = {
    all: null, // no stage filter
    early: ['exploration', 'involvement'],
    rising: ['development'],
    established: ['consolidation'],
    comeback: ['rejuvenation']
};

const TRIP_FINDER_LIMIT = 12;

// Currently selected travel month (1-12) or null for "Anytime";
// set by renderTripFinder, read by tripCardHTML for the month badge
let tripFinderMonth = null;

// Find departure airport candidates for the autocomplete.
// Empty query shows the biggest hubs; results ranked by route count.
function searchDepartureAirports(query) {
    if (!AIRPORTS_LIST) {
        const q = query.toLowerCase();
        return FALLBACK_DEPARTURES
            .filter(c => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().startsWith(q))
            .map(c => ({ iata: c.code, name: `${c.name} Area Airport`, city: c.name, country: 'United States', degree: 0 }));
    }
    const q = query.toLowerCase().trim();
    // Only airports with real outbound service make sense as departures
    const candidates = AIRPORTS_LIST.filter(a => a.degree >= (q.length >= 3 ? 1 : 10));
    if (!q) return candidates.slice(0, 8);
    const matches = candidates.filter(a =>
        a.iata.toLowerCase().startsWith(q) ||
        (a.city && a.city.toLowerCase().includes(q)) ||
        a.name.toLowerCase().includes(q)
    );
    // Exact IATA match first, then biggest airports (list is degree-sorted)
    matches.sort((a, b) => (b.iata.toLowerCase() === q) - (a.iata.toLowerCase() === q));
    return matches.slice(0, 8);
}

function renderDepartureDropdown(query) {
    const dropdown = document.getElementById('departureDropdown');
    if (!dropdown) return;
    const matches = searchDepartureAirports(query);
    if (matches.length === 0) {
        dropdown.classList.add('hidden');
        return;
    }
    dropdown.innerHTML = matches.map(a => `
        <div class="autocomplete-item departure-item" data-iata="${escapeHTML(a.iata)}">
            <span class="autocomplete-name">${escapeHTML(a.city || a.name)} <strong>(${escapeHTML(a.iata)})</strong></span>
            <span class="autocomplete-country">${escapeHTML(a.country || '')}</span>
        </div>
    `).join('');
    dropdown.classList.remove('hidden');
}

// Populate controls and wire events
function initTripFinder() {
    const departureInput = document.getElementById('departureInput');
    const departureDropdown = document.getElementById('departureDropdown');
    const flightTimeSelect = document.getElementById('flightTimeSelect');
    const travelStyleSelect = document.getElementById('travelStyleSelect');
    const resultsEl = document.getElementById('tripFinderResults');
    if (!departureInput || !resultsEl) return;

    loadDepartureCity();
    departureInput.value = departureLabel();

    const debouncedDepartureDropdown = debounce(() => renderDepartureDropdown(departureInput.value), 150);
    departureInput.addEventListener('focus', function() {
        this.select();
        renderDepartureDropdown('');
    });
    departureInput.addEventListener('input', debouncedDepartureDropdown);
    departureInput.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') departureDropdown.classList.add('hidden');
        if (e.key === 'Enter') {
            const first = departureDropdown.querySelector('.departure-item');
            if (first && !departureDropdown.classList.contains('hidden')) first.click();
        }
    });
    // Restore the confirmed value if the user clicks away mid-edit
    departureInput.addEventListener('blur', function() {
        setTimeout(() => { departureInput.value = departureLabel(); }, 200);
    });
    departureDropdown.addEventListener('mousedown', function(e) {
        const item = e.target.closest('.departure-item');
        if (!item) return;
        e.preventDefault(); // keep focus so blur doesn't race the selection
        setDepartureCity(item.dataset.iata);
        departureInput.value = departureLabel();
        departureDropdown.classList.add('hidden');
        departureInput.blur();
        renderTripFinder();
        renderTripBuilder(); // totals show distance from the departure city
    });
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.departure-wrapper')) departureDropdown.classList.add('hidden');
    });

    flightTimeSelect.addEventListener('change', renderTripFinder);
    travelStyleSelect.addEventListener('change', renderTripFinder);
    const travelMonthSelect = document.getElementById('travelMonthSelect');
    if (travelMonthSelect) travelMonthSelect.addEventListener('change', renderTripFinder);
    const regionSelect = document.getElementById('regionSelect');
    if (regionSelect) regionSelect.addEventListener('change', renderTripFinder);

    const surpriseBtn = document.getElementById('surpriseMeBtn');
    if (surpriseBtn) surpriseBtn.addEventListener('click', surpriseMe);
    const quizBtn = document.getElementById('quizOpenBtn');
    if (quizBtn) quizBtn.addEventListener('click', openQuizModal);

    // Delegated clicks: card opens details, map button jumps to the map,
    // visited button toggles been-there (same handler serves both card strips)
    function handleTripCardClick(e) {
        const card = e.target.closest('.trip-card');
        if (!card) return;
        const dest = allDestinations[parseInt(card.dataset.destIndex, 10)];
        if (!dest) return;
        if (e.target.closest('.trip-card-flights-link')) {
            return; // let the link open in a new tab without opening the modal
        }
        if (e.target.closest('.trip-card-trip-btn')) {
            addToTrip(dest);
            e.target.closest('.trip-card-trip-btn').textContent = '✓ In trip';
            return;
        }
        if (e.target.closest('.trip-card-visited-btn')) {
            toggleVisited(dest); // re-renders the trip finder
        } else if (e.target.closest('.trip-card-map-btn')) {
            showTripDestinationOnMap(dest);
        } else {
            showDestinationDetails(dest);
        }
    }
    resultsEl.addEventListener('click', handleTripCardClick);
    const personalizedEl = document.getElementById('tripFinderPersonalized');
    if (personalizedEl) personalizedEl.addEventListener('click', handleTripCardClick);
    const quizMatchesEl = document.getElementById('quizMatches');
    if (quizMatchesEl) quizMatchesEl.addEventListener('click', function(e) {
        if (e.target.closest('.quiz-retake-btn')) return; // has its own handler
        handleTripCardClick(e);
    });

    loadQuizPrefs();
}

// Scroll to the map and open the destination's popup
function showTripDestinationOnMap(dest) {
    document.getElementById('map-section').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
        map.setView([dest.latitude, dest.longitude], 8);
        dest.marker.openPopup();
    }, 500);
}

// Shared card renderer for regular and personalized results
function tripCardHTML(dest, travel, because) {
    return `
        <div class="trip-card" data-dest-index="${dest.destIndex}">
            <div class="trip-card-top">
                <h3>${escapeHTML(dest.displayName)}</h3>
                ${travel.nonstop ? `<span class="nonstop-badge">✈️ Nonstop from ${escapeHTML(departureCity.code)}</span>` : ''}
            </div>
            <p class="trip-card-country">${escapeHTML(dest.displayCountry)}</p>
            <span class="trip-card-stage ${dest.phase}">${escapeHTML(dest.displayPhase)}</span>
            ${tripFinderMonth ? `<span class="trip-card-month">☀️ Great in ${MONTH_NAMES[tripFinderMonth - 1]}</span>` : ''}
            ${because ? `<p class="trip-card-because">Similar to ${escapeHTML(because)}</p>` : ''}
            <p class="trip-card-framing">${stageTravelFraming[dest.phase] || ''}</p>
            <p class="trip-card-travel">${travel.timeLabel} · ${travel.kmLabel} from ${escapeHTML(departureCity.name)}</p>
            <div class="trip-card-actions">
                <button class="trip-card-map-btn">See on map</button>
                <button class="trip-card-visited-btn">${visitedBtnLabel(dest.visited)}</button>
                <button class="trip-card-trip-btn" title="Add to trip">${isInActiveTrip(dest) ? '✓ In trip' : '+ Trip'}</button>
                <a class="trip-card-flights-link" href="${travel.links.google}" target="_blank" rel="noopener">Find flights ↗</a>
            </div>
        </div>
    `;
}

// Score unvisited candidates against everywhere the user has been.
// Uses the best single match (one strong resemblance beats many weak ones)
// and remembers which visited place drove the score.
function getPersonalizedSuggestions(candidates, limit = 6) {
    const refs = visitedList.map(item => ({
        phase: (item.phase || '').toLowerCase(),
        country: (item.country || '').toLowerCase(),
        type: item.type,
        name: item.name
    }));
    if (refs.length === 0) return [];

    return candidates
        .map(c => {
            let best = 0, because = '';
            refs.forEach(ref => {
                if (c.dest.displayName === ref.name) return;
                const score = similarityScore(c.dest, ref);
                if (score > best) { best = score; because = ref.name; }
            });
            return { ...c, score: best, because: because };
        })
        .filter(c => c.score >= 3)
        .sort((a, b) => (b.score - a.score) || (a.travel.km - b.travel.km))
        .slice(0, limit);
}

// Unvisited destinations matching the current Trip Finder filters
// (style, region, month, flight time), each paired with travel info
function getTripFinderCandidates() {
    const timeValue = document.getElementById('flightTimeSelect').value;
    const styleValue = document.getElementById('travelStyleSelect').value;
    const stages = TRAVEL_STYLES[styleValue];
    const regionValue = document.getElementById('regionSelect')?.value || 'all';
    const monthValue = document.getElementById('travelMonthSelect')?.value || 'all';
    tripFinderMonth = monthValue === 'all' ? null : parseInt(monthValue, 10);

    let noClimateCount = 0;
    const candidates = allDestinations
        .filter(d => !d.visited)
        .filter(d => !stages || stages.includes(d.phase))
        .filter(d => regionValue === 'all' || d.region === regionValue)
        .filter(d => {
            if (!tripFinderMonth) return true;
            // A month filter means "known to be good then" — destinations
            // without climate data are excluded and counted for the summary
            if (!d.climate || !d.climate.best) { noClimateCount++; return false; }
            return d.climate.best.includes(tripFinderMonth);
        })
        .map(d => ({ dest: d, travel: getTravelInfo(d) }))
        .filter(({ travel }) => {
            const hours = estimateFlightHoursValue(travel.km);
            if (timeValue === 'all') return true;
            if (timeValue === 'far') return hours >= 9;
            return hours <= parseFloat(timeValue);
        });
    return { candidates, noClimateCount };
}

// Compute, rank, and render trip suggestions
function renderTripFinder() {
    const resultsEl = document.getElementById('tripFinderResults');
    const summaryEl = document.getElementById('tripFinderSummary');
    const personalizedEl = document.getElementById('tripFinderPersonalized');
    if (!resultsEl || allDestinations.length === 0) return;

    const { candidates, noClimateCount } = getTripFinderCandidates();

    // Nonstops first, then shortest flight first
    candidates.sort((a, b) =>
        (b.travel.nonstop - a.travel.nonstop) || (a.travel.km - b.travel.km)
    );

    // Personalized strip: because-you've-been-to suggestions
    let personalized = [];
    if (personalizedEl) {
        if (visitedList.length === 0) {
            personalizedEl.innerHTML = '<p class="trip-finder-hint">Tip: mark places you\'ve been (✓) on any destination and we\'ll suggest similar spots here.</p>';
        } else {
            personalized = getPersonalizedSuggestions(candidates);
            personalizedEl.innerHTML = personalized.length === 0 ? '' : `
                <h3 class="personalized-heading">For you — because of where you've been</h3>
                <div class="trip-finder-results">${personalized.map(p => tripCardHTML(p.dest, p.travel, p.because)).join('')}</div>
            `;
        }
    }

    // Regular results, minus anything already shown in the personalized strip
    const personalIds = new Set(personalized.map(p => p.dest.destIndex));
    const shown = candidates.filter(c => !personalIds.has(c.dest.destIndex)).slice(0, TRIP_FINDER_LIMIT);

    if (shown.length === 0) {
        summaryEl.textContent = '';
        resultsEl.innerHTML = '<p class="trip-finder-empty">No destinations match — try a longer flight range or a different travel style.</p>';
        return;
    }

    const noClimateNote = tripFinderMonth && noClimateCount > 0
        ? ` · ${noClimateCount} without seasonality data hidden`
        : '';
    summaryEl.textContent = `${candidates.length} destination${candidates.length === 1 ? '' : 's'} match from ${departureCity.name} — showing the ${shown.length} closest${noClimateNote}`;

    resultsEl.innerHTML = shown.map(({ dest, travel }) => tripCardHTML(dest, travel)).join('');

    // Profile matches re-rank whenever departure/filters change
    renderQuizMatches();
}

// ===== SURPRISE ME + TRAVEL PROFILE QUIZ =====

// Open a random destination that matches the current Trip Finder filters,
// weighted toward places with a nonstop flight
function surpriseMe() {
    const { candidates } = getTripFinderCandidates();
    if (candidates.length === 0) return;
    const pool = [];
    candidates.forEach(c => {
        pool.push(c.dest);
        if (c.travel.nonstop) pool.push(c.dest); // 2× weight
    });
    showDestinationDetails(pool[Math.floor(Math.random() * pool.length)]);
}

// How each TALC stage scores (1-5) on the dimensions the quiz asks about
const STAGE_SCORES = {
    exploration: { crowds: 1, authenticity: 5, comfort: 1 },
    involvement: { crowds: 2, authenticity: 5, comfort: 2 },
    development: { crowds: 3, authenticity: 3, comfort: 4 },
    consolidation: { crowds: 4, authenticity: 2, comfort: 5 },
    stagnation: { crowds: 5, authenticity: 1, comfort: 5 },
    decline: { crowds: 2, authenticity: 2, comfort: 3 },
    rejuvenation: { crowds: 3, authenticity: 3, comfort: 4 }
};

const QUIZ_QUESTIONS = [
    {
        key: 'crowds',
        label: 'How do you feel about crowds?',
        options: [
            { value: 1, label: 'I want places to myself' },
            { value: 2, label: 'A few fellow travelers are fine' },
            { value: 3, label: 'Some buzz is good' },
            { value: 5, label: 'I love lively hotspots' }
        ]
    },
    {
        key: 'comfort',
        label: 'Comfort or adventure?',
        options: [
            { value: 1, label: 'I’ll rough it happily' },
            { value: 2, label: 'Basic guesthouses are fine' },
            { value: 4, label: 'Comfortable hotels, please' },
            { value: 5, label: 'Full resort comfort' }
        ]
    },
    {
        key: 'authenticity',
        label: 'How local do you want it?',
        options: [
            { value: 5, label: 'Untouched local culture' },
            { value: 4, label: 'Mostly local, some tourism' },
            { value: 2, label: 'Tourist-friendly is fine' },
            { value: 1, label: 'Built for visitors works for me' }
        ]
    },
    {
        key: 'maxHours',
        label: 'How far will you fly?',
        options: [
            { value: 3, label: 'Short hops (~3h)' },
            { value: 6, label: 'Medium (~6h)' },
            { value: 9, label: 'Long haul (~9h)' },
            { value: 99, label: 'Anywhere on Earth' }
        ]
    },
    {
        key: 'weather',
        label: 'What weather are you after?',
        options: [
            { value: 'warm', label: 'Warm & sunny' },
            { value: 'cool', label: 'Cool & crisp' },
            { value: 'any', label: 'No preference' }
        ]
    }
];

let quizPrefs = null;

function loadQuizPrefs() {
    try {
        const stored = localStorage.getItem('talcQuizPrefs');
        if (stored) quizPrefs = JSON.parse(stored);
    } catch (e) { /* private mode / corrupt data */ }
}

// Rough warm/cool signal from the Köppen zone's first letter(s)
function zoneWarmth(zone) {
    if (!zone) return 'mild';
    if (zone[0] === 'A' || zone === 'BWh' || zone === 'BSh') return 'warm';
    if (zone[0] === 'D' || zone[0] === 'E' || zone === 'Cfc') return 'cool';
    return 'mild';
}

// Score every unvisited destination against the saved quiz answers.
// Returns the top matches with a human-readable "because" line.
function getQuizMatches(limit = 6) {
    if (!quizPrefs) return [];
    const visitedRefs = visitedList.map(item => ({
        phase: (item.phase || '').toLowerCase(),
        country: (item.country || '').toLowerCase(),
        type: item.type,
        name: item.name
    }));

    return allDestinations
        .filter(d => !d.visited)
        .map(dest => {
            const stage = STAGE_SCORES[dest.phase] || STAGE_SCORES.development;
            const travel = getTravelInfo(dest);
            const hours = estimateFlightHoursValue(travel.km);
            const reasons = [];

            // Stage fit: 0 (opposite tastes) .. 12 (exact match)
            let score = 12 - Math.abs(quizPrefs.crowds - stage.crowds)
                           - Math.abs(quizPrefs.comfort - stage.comfort)
                           - Math.abs(quizPrefs.authenticity - stage.authenticity);
            if (Math.abs(quizPrefs.crowds - stage.crowds) <= 1) {
                reasons.push(quizPrefs.crowds <= 2 ? 'low crowds' : 'the buzz you like');
            }

            // Flight-time fit
            if (hours <= quizPrefs.maxHours) {
                score += 4;
                reasons.push(`${travel.timeLabel.replace(' flight', '')} away`);
            } else if (hours <= quizPrefs.maxHours + 3) {
                score += 1;
            } else {
                score -= 4;
            }
            if (travel.nonstop) {
                score += 2;
                reasons.push('nonstop flight');
            }

            // Weather fit
            if (quizPrefs.weather !== 'any' && dest.climate) {
                const warmth = zoneWarmth(dest.climate.zone);
                if (warmth === quizPrefs.weather) {
                    score += 3;
                    reasons.push(quizPrefs.weather === 'warm' ? 'warm weather' : 'cool weather');
                } else if (warmth !== 'mild') {
                    score -= 2;
                }
            }

            // Nudge toward places similar to where they've already been
            let similar = 0;
            visitedRefs.forEach(ref => {
                if (dest.displayName === ref.name) return;
                similar = Math.max(similar, similarityScore(dest, ref));
            });
            score += similar * 0.5;

            return { dest, travel, score, because: reasons.slice(0, 3).join(' · ') };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
}

function renderQuizMatches() {
    const el = document.getElementById('quizMatches');
    if (!el) return;
    if (!quizPrefs || allDestinations.length === 0) {
        el.innerHTML = '';
        return;
    }
    const matches = getQuizMatches();
    if (matches.length === 0) {
        el.innerHTML = '';
        return;
    }
    el.innerHTML = `
        <h3 class="personalized-heading">Your matches — from your travel profile
            <button class="quiz-retake-btn" onclick="openQuizModal()">Retake quiz</button>
        </h3>
        <div class="trip-finder-results">${matches.map(m => `
            <div class="trip-card" data-dest-index="${m.dest.destIndex}">
                <div class="trip-card-top">
                    <h3>${escapeHTML(m.dest.displayName)}</h3>
                    ${m.travel.nonstop ? `<span class="nonstop-badge">✈️ Nonstop from ${escapeHTML(departureCity.code)}</span>` : ''}
                </div>
                <p class="trip-card-country">${escapeHTML(m.dest.displayCountry)}</p>
                <span class="trip-card-stage ${m.dest.phase}">${escapeHTML(m.dest.displayPhase)}</span>
                ${m.because ? `<p class="trip-card-because">Matches your profile: ${escapeHTML(m.because)}</p>` : ''}
                <p class="trip-card-travel">${m.travel.timeLabel} · ${m.travel.kmLabel} from ${escapeHTML(departureCity.name)}</p>
                <div class="trip-card-actions">
                    <button class="trip-card-map-btn">See on map</button>
                    <button class="trip-card-trip-btn" title="Add to trip">${isInActiveTrip(m.dest) ? '✓ In trip' : '+ Trip'}</button>
                    <a class="trip-card-flights-link" href="${m.travel.links.google}" target="_blank" rel="noopener">Find flights ↗</a>
                </div>
            </div>
        `).join('')}</div>
    `;
}

function openQuizModal() {
    const modal = document.getElementById('quizModal');
    const body = document.getElementById('quizBody');
    if (!modal || !body) return;
    body.innerHTML = `
        <h2>Build your travel profile</h2>
        <p class="quiz-intro">Five quick questions — we'll score all ${allDestinations.length || '800+'} destinations against your answers.</p>
        ${QUIZ_QUESTIONS.map(q => `
            <div class="quiz-question" data-key="${q.key}">
                <h4>${q.label}</h4>
                <div class="quiz-options">
                    ${q.options.map(o => `
                        <button class="quiz-option${quizPrefs && String(quizPrefs[q.key]) === String(o.value) ? ' selected' : ''}" data-value="${o.value}">${o.label}</button>
                    `).join('')}
                </div>
            </div>
        `).join('')}
        <button id="quizSubmitBtn" class="quiz-submit-btn">Show my matches</button>
        <p id="quizError" class="quiz-error hidden">Please answer every question.</p>
    `;

    body.querySelectorAll('.quiz-option').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.quiz-options').querySelectorAll('.quiz-option').forEach(b => b.classList.remove('selected'));
            this.classList.add('selected');
        });
    });
    body.querySelector('#quizSubmitBtn').addEventListener('click', function() {
        const answers = {};
        let complete = true;
        body.querySelectorAll('.quiz-question').forEach(qEl => {
            const selected = qEl.querySelector('.quiz-option.selected');
            if (!selected) { complete = false; return; }
            const raw = selected.dataset.value;
            answers[qEl.dataset.key] = isNaN(parseFloat(raw)) ? raw : parseFloat(raw);
        });
        if (!complete) {
            body.querySelector('#quizError').classList.remove('hidden');
            return;
        }
        quizPrefs = answers;
        try { localStorage.setItem('talcQuizPrefs', JSON.stringify(quizPrefs)); } catch (e) { /* private mode */ }
        closeQuizModal();
        renderQuizMatches();
        document.getElementById('quizMatches').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    modal.classList.add('active');
}

function closeQuizModal() {
    document.getElementById('quizModal').classList.remove('active');
}

// Close quiz modal on outside click (Escape is handled with the other modals)
document.addEventListener('click', function(e) {
    const modal = document.getElementById('quizModal');
    if (e.target === modal) closeQuizModal();
});

// ===== CASE STUDIES FUNCTIONALITY =====

const caseStudies = {
    albania: {
        title: "Albania's Tourism Boom",
        subtitle: "From Hidden Gem to Europe's Hottest Destination",
        stage: "Development",
        timeline: [
            { year: "Pre-2000", stage: "Exploration", description: "Post-communist Albania largely closed to tourism. Few adventurous travelers visited." },
            { year: "2000-2010", stage: "Exploration", description: "Gradual opening. Backpackers discover Albanian Riviera. Infrastructure minimal." },
            { year: "2010-2019", stage: "Involvement", description: "Local entrepreneurs build guesthouses. Saranda and Ksamil gain attention. Tourism season emerges." },
            { year: "2019-2024", stage: "Development", description: "Explosive growth. 11.7M visitors in 2024, 80% increase vs 2019. International attention soars." }
        ],
        content: `
            <h3>The Transformation</h3>
            <p>Albania's tourism story is one of Europe's most remarkable recent transformations. Once virtually closed to outside visitors during its communist era, the country has emerged as the continent's fastest-growing destination.</p>

            <h3>Key Development Indicators</h3>
            <ul>
                <li><strong>11.7 million visitors</strong> in 2024 - a number that seems impossible for a country of just 2.8 million people</li>
                <li><strong>€2.3 billion</strong> in tourism revenue</li>
                <li><strong>80% growth</strong> compared to pre-pandemic 2019 levels</li>
                <li>New <strong>Llogara Tunnel</strong> dramatically improved access to the Albanian Riviera</li>
            </ul>

            <h3>TALC Analysis</h3>
            <p>Albania demonstrates classic Development stage characteristics: rapid external investment, infrastructure expansion, and a fundamental shift from local to international tourism. The Albanian Riviera, once known only to a handful of backpackers, now features international hotel brands and direct flights from across Europe.</p>

            <h3>Challenges Ahead</h3>
            <p>Albania's rapid growth brings risks. Saranda already shows signs of overdevelopment, while pristine areas like Theth face pressure to develop. The country stands at a crossroads: will it follow the path of Croatia (successful but expensive) or risk the overtourism of Venice?</p>

            <h3>Lessons for TALC Theory</h3>
            <p>Albania shows how social media and low-cost carriers can accelerate the TALC progression dramatically. What took decades in traditional destinations is happening in years.</p>
        `,
        mapCoords: [41.1533, 20.1683]
    },
    venice: {
        title: "Venice's Overtourism Crisis",
        subtitle: "When Tourism Destroys What It Loves",
        stage: "Decline",
        timeline: [
            { year: "1950s-1970s", stage: "Consolidation", description: "Venice established as premier cultural destination. Mass tourism begins." },
            { year: "1980s-2000s", stage: "Stagnation", description: "Tourism dominates economy. Local population begins decline. Day-trippers increase." },
            { year: "2000s-2020", stage: "Decline", description: "Population drops below 55,000. Cruise ships bring 30,000 daily visitors. UNESCO threatens delisting." },
            { year: "2020-Present", stage: "Attempted Rejuvenation", description: "Entry fees introduced. Cruise ships partially banned. Population continues falling." }
        ],
        content: `
            <h3>A City Transformed</h3>
            <p>Venice represents perhaps the most dramatic cautionary tale in tourism development. A city that inspired generations of artists and travelers has been fundamentally altered by the industry it helped create.</p>

            <h3>The Numbers Tell the Story</h3>
            <ul>
                <li><strong>Population collapse:</strong> From 175,000 in 1951 to under 50,000 today</li>
                <li><strong>30+ million annual visitors</strong> in a city built for a fraction of that</li>
                <li><strong>70% of housing</strong> converted to tourist accommodation</li>
                <li>Local shops replaced by <strong>souvenir stores and fast food</strong></li>
            </ul>

            <h3>TALC Analysis</h3>
            <p>Venice exemplifies the Decline stage where tourism has fundamentally degraded the destination's appeal and livability. The authentic Venetian experience that attracted visitors no longer exists - the city has become a stage set populated primarily by tourists.</p>

            <h3>Attempted Interventions</h3>
            <p>Venice has tried various measures: entry fees for day-trippers (€5), cruise ship restrictions, and penalties for anti-social behavior. But these address symptoms, not causes. The economic incentives still favor tourism over residents.</p>

            <h3>Lessons for TALC Theory</h3>
            <p>Venice shows that Decline doesn't mean fewer tourists - it means the death of what made the destination special. Butler's original theory focused on visitor numbers, but Venice proves that qualitative decline can occur even with high visitation.</p>
        `,
        mapCoords: [45.4408, 12.3155]
    },
    iceland: {
        title: "Iceland's Sustainable Approach",
        subtitle: "Managing Growth Before It's Too Late",
        stage: "Development",
        timeline: [
            { year: "1990s", stage: "Exploration", description: "Iceland known mainly to nature enthusiasts and adventure travelers." },
            { year: "2000-2010", stage: "Involvement", description: "Icelandair's stopover program introduces casual travelers. Infrastructure develops." },
            { year: "2010-2016", stage: "Development", description: "Post-financial crisis push into tourism. Visitor numbers explode from 500K to 1.8M." },
            { year: "2016-Present", stage: "Development with Pressures", description: "2.3M visitors annually. Government implements management measures." }
        ],
        content: `
            <h3>Managing Success</h3>
            <p>Iceland's tourism story is unique: a country that recognized the risks of rapid development and acted before reaching Consolidation's problems. With 2.3 million annual visitors for a population of 375,000, Iceland has perhaps the highest tourist-to-resident ratio of any country.</p>

            <h3>Proactive Management</h3>
            <ul>
                <li><strong>Surge pricing</strong> at popular attractions during peak times</li>
                <li><strong>Conservation fees</strong> to fund environmental protection</li>
                <li><strong>Visitor caps</strong> at fragile natural sites</li>
                <li><strong>Infrastructure investment</strong> in dispersed attractions</li>
            </ul>

            <h3>TALC Analysis</h3>
            <p>Iceland sits firmly in Development but shows awareness of Consolidation risks. The government's explicit goal is sustainable tourism, not maximum tourism. This represents a deliberate choice to manage TALC progression rather than let market forces dictate outcomes.</p>

            <h3>Regional Variation</h3>
            <p>Within Iceland, different regions show different stages: Reykjavik approaches Consolidation with overtourism pressures, while the Westfjords remain in Exploration with minimal infrastructure.</p>

            <h3>Lessons for TALC Theory</h3>
            <p>Iceland demonstrates that TALC progression isn't inevitable - policy choices matter. However, it also shows the difficulty of balancing economic benefits with preservation, especially for a small economy dependent on tourism revenue.</p>
        `,
        mapCoords: [64.9631, -19.0208]
    },
    maldives: {
        title: "Maldives: Luxury at Scale",
        subtitle: "High-Value Tourism Meets Environmental Limits",
        stage: "Consolidation",
        timeline: [
            { year: "1970s-1980s", stage: "Exploration", description: "First resorts open. Exclusive, expensive destination for wealthy travelers." },
            { year: "1990s", stage: "Involvement", description: "More resorts developed. 'One island, one resort' model established." },
            { year: "2000-2009", stage: "Development", description: "International chains enter. Tourism infrastructure expands." },
            { year: "2009-Present", stage: "Consolidation", description: "Guesthouse tourism liberalized. 2.25M visitors annually across 183 resorts." }
        ],
        content: `
            <h3>Paradise Scaled</h3>
            <p>The Maldives presents a fascinating TALC case: a destination that reached Consolidation while maintaining its luxury positioning. With 2.25 million tourists in 2025 and 183 resorts offering 45,289 beds, the Maldives has achieved scale while preserving its premium brand.</p>

            <h3>The Model</h3>
            <ul>
                <li><strong>"One island, one resort"</strong> model maintains exclusivity</li>
                <li><strong>Guesthouse liberalization (2009)</strong> opened local islands to budget travelers</li>
                <li>Tourism contributes <strong>~30% of GDP</strong></li>
                <li>Environmental carrying capacity increasingly stressed</li>
            </ul>

            <h3>TALC Analysis</h3>
            <p>The Maldives shows Consolidation characteristics: major chains dominate, growth rates have slowed, and environmental limits are evident. Yet unlike many Consolidation destinations, it hasn't experienced quality decline - the "one island, one resort" model prevents the kind of overdevelopment seen in beach destinations elsewhere.</p>

            <h3>Climate Threat</h3>
            <p>The elephant in the room: the Maldives averages just 1.5 meters above sea level. Climate change poses an existential threat that no amount of tourism management can address. This adds urgency to maximizing tourism benefits while the destination still exists.</p>

            <h3>Lessons for TALC Theory</h3>
            <p>The Maldives demonstrates that Consolidation doesn't necessarily mean decline in quality - it depends on the development model. The challenge is maintaining high-value tourism while expanding access.</p>
        `,
        mapCoords: [3.2028, 73.2207]
    },
    belize: {
        title: "Belize's Diverse Journey",
        subtitle: "One Country, Multiple TALC Stages",
        stage: "Development",
        timeline: [
            { year: "1970s-1990s", stage: "Exploration", description: "Early ecotourism pioneers discover Belize. Diving and Mayan ruins attract adventurers." },
            { year: "1990s-2010", stage: "Involvement", description: "Ambergris Caye develops. Local operators establish tour businesses." },
            { year: "2010-2020", stage: "Development", description: "International investment accelerates. Cruise tourism grows." },
            { year: "2020-Present", stage: "Mixed Stages", description: "Ambergris approaches Consolidation while Toledo remains Exploration." }
        ],
        content: `
            <h3>A Country of Contrasts</h3>
            <p>Belize offers a unique perspective on TALC theory: a single small country where different regions exist at dramatically different stages of the tourism lifecycle. This makes it an invaluable case study for understanding how development spreads and varies.</p>

            <h3>Regional Stages</h3>
            <ul>
                <li><strong>Ambergris Caye:</strong> Consolidation - 70+ hotels, mostly foreign-owned, infrastructure strain</li>
                <li><strong>Caye Caulker:</strong> Development - rapid growth while maintaining character</li>
                <li><strong>Placencia:</strong> Development - major resort investment zone</li>
                <li><strong>Hopkins:</strong> Involvement - community-based Garifuna tourism</li>
                <li><strong>Toledo District:</strong> Exploration - pristine, minimal infrastructure</li>
            </ul>

            <h3>TALC Analysis</h3>
            <p>Belize demonstrates that TALC stages can coexist within short distances. The $250M airport expansion and 46% GDP contribution from tourism indicate national-level Development, but the country contains the full spectrum from Exploration to approaching Consolidation.</p>

            <h3>Challenges</h3>
            <p>The contrast creates challenges: successful areas like Ambergris Caye face water and sanitation problems affecting the reef, while remote areas lack basic tourism infrastructure. Managing this uneven development is Belize's central tourism challenge.</p>

            <h3>Lessons for TALC Theory</h3>
            <p>Belize shows that TALC analysis must consider sub-national variations. Country-level assessments can mask important regional differences that affect both policy and investment decisions.</p>
        `,
        mapCoords: [17.1899, -88.4976]
    },
    rwanda: {
        title: "Rwanda's High-Value Model",
        subtitle: "$1,500 Gorilla Permits and Conservation Success",
        stage: "Development",
        timeline: [
            { year: "Pre-1994", stage: "Exploration", description: "Early gorilla tourism established by Dian Fossey's work." },
            { year: "1994-2000", stage: "Collapse", description: "Genocide devastates country and tourism industry." },
            { year: "2000-2010", stage: "Rebuilding", description: "Deliberate high-value tourism strategy developed." },
            { year: "2010-Present", stage: "Development", description: "Tourism becomes 2nd largest forex earner. Conservation success story." }
        ],
        content: `
            <h3>A Different Model</h3>
            <p>Rwanda represents a deliberate choice to pursue "high value, low volume" tourism from the start. Rather than maximizing visitor numbers, Rwanda has focused on maximizing revenue per visitor while minimizing environmental and social impact.</p>

            <h3>The Strategy</h3>
            <ul>
                <li><strong>$1,500 gorilla trekking permits</strong> - among world's highest wildlife fees</li>
                <li><strong>Limited daily permits</strong> - only 96 people can visit gorillas per day</li>
                <li><strong>Revenue sharing</strong> - 10% of park fees go directly to local communities</li>
                <li><strong>Conservation success</strong> - mountain gorilla population has grown from 620 to over 1,000</li>
            </ul>

            <h3>TALC Analysis</h3>
            <p>Rwanda challenges traditional TALC thinking by showing that Development doesn't require mass tourism. The country has deliberately constrained supply to maintain premium positioning and environmental integrity.</p>

            <h3>Beyond Gorillas</h3>
            <p>Rwanda is diversifying: conference tourism in Kigali, chimp trekking in Nyungwe, and even positioning as a luxury African destination. Each segment follows the same high-value philosophy.</p>

            <h3>Lessons for TALC Theory</h3>
            <p>Rwanda demonstrates that Development stage can be managed to prevent progression toward Consolidation's problems. By controlling supply and maintaining high prices, Rwanda has created sustainable Development that could theoretically continue indefinitely.</p>
        `,
        mapCoords: [1.9403, 29.8739]
    }
};

// Open case study modal
function openCaseStudy(studyId) {
    const study = caseStudies[studyId];
    if (!study) return;

    const modal = document.getElementById('caseStudyModal');
    const body = document.getElementById('caseStudyBody');

    const timelineHTML = study.timeline.map(t => `
        <div class="timeline-item">
            <div class="timeline-marker ${t.stage.toLowerCase()}"></div>
            <div class="timeline-content">
                <span class="timeline-year">${t.year}</span>
                <span class="timeline-stage ${t.stage.toLowerCase()}">${t.stage}</span>
                <p>${t.description}</p>
            </div>
        </div>
    `).join('');

    body.innerHTML = `
        <div class="case-study-header">
            <h2>${study.title}</h2>
            <p class="case-study-subtitle">${study.subtitle}</p>
            <span class="case-study-stage-badge ${study.stage.toLowerCase()}">${study.stage} Stage</span>
        </div>

        <div class="case-study-timeline">
            <h3>TALC Timeline</h3>
            <div class="timeline">
                ${timelineHTML}
            </div>
        </div>

        <div class="case-study-body">
            ${study.content}
        </div>

        <div class="case-study-actions">
            <button class="btn-view-map">
                View on Map
            </button>
        </div>
    `;

    body.querySelector('.btn-view-map').addEventListener('click', function() {
        viewOnMap(study.mapCoords[0], study.mapCoords[1], studyId);
    });

    modal.classList.add('active');
}

// Close case study modal
function closeCaseStudyModal() {
    document.getElementById('caseStudyModal').classList.remove('active');
}

// View destination on map from case study
function viewOnMap(lat, lng, studyId) {
    closeCaseStudyModal();

    // Scroll to map
    document.getElementById('map-section').scrollIntoView({ behavior: 'smooth' });

    // After scroll, zoom to location
    setTimeout(() => {
        map.setView([lat, lng], 6);
    }, 500);
}

// Close case study modal on outside click
document.addEventListener('click', function(e) {
    const caseModal = document.getElementById('caseStudyModal');
    if (e.target === caseModal) {
        closeCaseStudyModal();
    }
});
