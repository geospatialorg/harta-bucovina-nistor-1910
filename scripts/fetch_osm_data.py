#!/usr/bin/env python3
"""
Downloads OpenStreetMap vector context & settlement data for historical Bukovina
and neighboring borderlands (47.12..48.75 N, 24.80..26.65 E) via Overpass API:
  1. Settlements (place=city|town|village|hamlet|suburb|quarter|neighbourhood|locality)
  2. Hydrography (waterway=river, plus named streams shown on Nistor's 1910 map)
  3. Administrative boundaries (admin_level=2 international RO/UA/MD border, admin_level=4 counties/oblasts)
  4. Railways (historical & main rail lines)
"""

import json
import os
import time
import urllib.parse
import urllib.request

SCRATCH = "/Users/vasilecraciunescu/.gemini/antigravity/brain/c8d666d7-12a7-4192-b21c-c5937c036ec7/scratch"
os.makedirs(SCRATCH, exist_ok=True)

ENDPOINTS = [
    "https://overpass.private.coffee/api/interpreter",
    "https://lz4.overpass-api.de/api/interpreter",
    "https://overpass-api.de/api/interpreter",
]

HEADERS = {
    "User-Agent": "Bukovina1910CartographicProject/1.0 (geo-spatial.org; educational historical research)",
    "Accept": "application/json",
}


def run_overpass(query: str, out_file: str):
    if os.path.exists(out_file) and os.path.getsize(out_file) > 5000:
        with open(out_file, encoding="utf-8") as f:
            d = json.load(f)
            print(f"Cached {out_file}: {len(d.get('elements', []))} elements")
            return d

    body = urllib.parse.urlencode({"data": query}).encode("utf-8")
    for ep in ENDPOINTS:
        try:
            print(f"Querying {ep} -> {os.path.basename(out_file)} ...")
            req = urllib.request.Request(ep, data=body, headers=HEADERS, method="POST")
            with urllib.request.urlopen(req, timeout=90) as resp:
                raw = resp.read().decode("utf-8")
                d = json.loads(raw)
                elems = d.get("elements", [])
                if elems:
                    with open(out_file, "w", encoding="utf-8") as f:
                        f.write(raw)
                    print(f"  OK: {len(elems)} elements ({len(raw)/1024:.1f} KB)")
                    return d
        except Exception as e:
            print(f"  Error on {ep}: {e}")
            time.sleep(1)
    raise RuntimeError(f"All Overpass endpoints failed for {out_file}")


def main():
    # 1. Places across Bukovina + border strip
    q_places = """[out:json][timeout:90];
(
  node["place"~"^(city|town|village|hamlet|suburb|quarter|neighbourhood|locality)$"](47.15,24.85,48.75,26.62);
  way["place"~"^(city|town|village|hamlet|suburb|quarter)$"](47.15,24.85,48.75,26.62);
  relation["place"~"^(city|town|village|hamlet|suburb)$"](47.15,24.85,48.75,26.62);
);
out center tags;"""
    run_overpass(q_places, os.path.join(SCRATCH, "osm_places.json"))

    # 2. Rivers and named streams across Bukovina + surroundings (for Nistor classic map!)
    q_rivers = """[out:json][timeout:120];
(
  way["waterway"="river"](47.10,24.75,48.80,26.75);
  way["waterway"="stream"]["name"](47.15,24.85,48.72,26.60);
);
out geom tags;"""
    run_overpass(q_rivers, os.path.join(SCRATCH, "osm_rivers.json"))

    # 3. International & regional borders (admin_level=2 and 4) + railways
    q_borders = """[out:json][timeout:120];
(
  relation["boundary"="administrative"]["admin_level"="2"](47.05,24.70,48.85,26.80);
  relation["boundary"="administrative"]["admin_level"="4"](47.15,24.85,48.75,26.62);
  way["railway"="rail"]["usage"~"^(main|branch)$"](47.10,24.75,48.80,26.75);
);
out geom tags;"""
    run_overpass(q_borders, os.path.join(SCRATCH, "osm_borders_rail.json"))


if __name__ == "__main__":
    main()
