#!/usr/bin/env python3
"""build-climate-zones.py — dev-time generator for data/climate.json.

Assigns each destination in destinations.csv a Koppen-Geiger climate zone
(via the kgcpy package, which bundles the Beck et al. classification map)
and derives a set of "best months to visit" from the zone's seasonality,
shifted for the southern hemisphere.

The app treats these months as zone-based estimates. Running
tools/build-climate-data.js (requires open network access to open-meteo.com)
later enriches the same file with real monthly temperature/precipitation
normals, which take precedence.

Usage:
    pip install kgcpy
    python3 tools/build-climate-zones.py
"""

import csv
import json
import os
import sys

from kgcpy import lookupCZ

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")

# Best months per Koppen class, expressed for the NORTHERN hemisphere
# (1 = January). Southern-hemisphere destinations are shifted by 6 months.
# Derived from each class's defining temperature/precipitation seasonality:
# dry season for monsoon/savanna climates, shoulder seasons for hot summers,
# summer for cool climates.
BEST_MONTHS_NH = {
    "Af": list(range(1, 13)),          # equatorial rainforest: no real off-season
    "Am": [12, 1, 2, 3, 4],            # tropical monsoon: dry season
    "Aw": [11, 12, 1, 2, 3, 4],        # tropical savanna: dry season
    "As": [11, 12, 1, 2, 3, 4],
    "BWh": [10, 11, 12, 1, 2, 3],      # hot desert: avoid scorching summer
    "BWk": [4, 5, 9, 10],              # cold desert: spring/fall
    "BSh": [10, 11, 12, 1, 2, 3],
    "BSk": [4, 5, 6, 9, 10],
    "Csa": [4, 5, 6, 9, 10],           # hot-summer Mediterranean: shoulders
    "Csb": [5, 6, 7, 8, 9],
    "Csc": [6, 7, 8],
    "Cwa": [10, 11, 12, 1, 2, 3],      # dry-winter subtropical
    "Cwb": [10, 11, 12, 1, 2, 3],
    "Cwc": [4, 5, 9, 10],
    "Cfa": [4, 5, 10, 11],             # humid subtropical: spring/fall
    "Cfb": [5, 6, 7, 8, 9],            # oceanic: summer
    "Cfc": [6, 7, 8],
    "Dsa": [5, 6, 9],
    "Dsb": [5, 6, 9],
    "Dsc": [6, 7, 8],
    "Dsd": [6, 7, 8],
    "Dwa": [4, 5, 9, 10],
    "Dwb": [5, 6, 9],
    "Dwc": [6, 7, 8],
    "Dwd": [6, 7, 8],
    "Dfa": [5, 6, 9, 10],
    "Dfb": [6, 7, 8, 9],
    "Dfc": [6, 7, 8],
    "Dfd": [6, 7, 8],
    "ET": [7, 8],                      # tundra: high summer
    "EF": [6, 7],                      # ice cap: warmest months
}

# Coarse fallback classes for destinations where even the nearby-land search
# finds only ocean pixels (small atolls). Chosen by absolute latitude.
LATITUDE_FALLBACK = [
    (15, "Am"),
    (30, "Aw"),
    (45, "Cfa"),
    (60, "Cfb"),
    (91, "ET"),
]


def shift_south(months):
    return sorted(((m + 5) % 12) + 1 for m in months)


def find_zone(lat, lng):
    """Koppen class at (lat, lng); searches nearby cells when the exact
    pixel is ocean (islands, coastal coords). Returns (zone, approx)."""
    for radius in (0, 0.2, 0.5, 1.0, 1.5, 2.0):
        offsets = (
            [(0.0, 0.0)]
            if radius == 0
            else [
                (dy * radius, dx * radius)
                for dy in (-1, 0, 1)
                for dx in (-1, 0, 1)
                if (dy, dx) != (0, 0)
            ]
        )
        for dy, dx in offsets:
            try:
                zone = lookupCZ(lat + dy, lng + dx)
            except Exception:
                continue
            if zone and zone != "Ocean" and zone in BEST_MONTHS_NH:
                return zone, radius > 0.5
    for max_abs_lat, zone in LATITUDE_FALLBACK:
        if abs(lat) < max_abs_lat:
            return zone, True
    return None, True


def main():
    csv_path = os.path.join(ROOT, "destinations.csv")
    out_path = os.path.join(ROOT, "data", "climate.json")

    out = {}
    missing = []
    with open(csv_path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            name = (row.get("name") or "").strip()
            dtype = (row.get("type") or "").strip()
            try:
                lat = float(row.get("latitude"))
                lng = float(row.get("longitude"))
            except (TypeError, ValueError):
                continue
            if not name or not dtype:
                continue
            key = f"{name.lower()}_{dtype}"
            zone, approx = find_zone(lat, lng)
            if zone is None:
                missing.append(name)
                continue
            best = BEST_MONTHS_NH[zone]
            if lat < 0:
                best = shift_south(best)
            entry = {"zone": zone, "best": sorted(best)}
            if approx:
                entry["approx"] = True
            out[key] = entry

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    # Merge: keep richer entries (with real normals from build-climate-data.js)
    if os.path.exists(out_path):
        with open(out_path, encoding="utf-8") as f:
            existing = json.load(f)
        for key, entry in existing.items():
            if "t" in entry:
                out[key] = entry
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(out, f, separators=(",", ":"), ensure_ascii=False)

    print(f"Wrote {out_path}: {len(out)} destinations", file=sys.stderr)
    if missing:
        print(f"WARNING: no zone found for: {', '.join(missing)}", file=sys.stderr)


if __name__ == "__main__":
    main()
