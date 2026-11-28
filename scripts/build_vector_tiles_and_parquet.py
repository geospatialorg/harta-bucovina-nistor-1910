#!/usr/bin/env python3
"""
Builds the complete cloud-native vector data stack (`PMTiles` + `GeoParquet`) for both
Modern Mode and Ion Nistor Classic Vector Mode:
  - Processes OpenStreetMap hydrography (`osm_rivers.json`), merging geometries by river,
    assigning historical Romanian/German river names as on Nistor's 1910 map, and ranking tiers;
  - Processes OpenStreetMap historical/main railways (`osm_borders_rail.json`) and exterior
    neighboring crownland/country boundary stubs (Galicia-Bessarabia, Bessarabia-Romania,
    Transylvania-Romania);
  - Generates the exact vector Ferro/Paris graticule (`42°30'..44°00' Ferro` / `22°30'..24°00' Paris`,
    `47°30'..48°30' N`) and neatline frame polygon;
  - Generates curved neighbor territory label paths (`GALIȚIA / GALIZIEN`, `BASARABIA / BESSARABIEN`,
    `ROMÂNIA / RUMÄNIEN`, `UNGARIA / SIEBENBÜRGEN`);
  - Generates the outer lithographic peach-orange territorial halo polygon around 1910 Bukovina;
  - Exports multi-layer `public/data/bukovina-1910.pmtiles` via GDAL 3.11 `ogr2ogr` AND
    `public/data/localities.parquet` + `public/data/districts.parquet` (GeoParquet 1.1).
"""

import json
import math
import os
import shutil
import subprocess
import numpy as np
import pyproj
import geopandas as gpd
from shapely.geometry import Point, LineString, MultiLineString, Polygon, box
from shapely.ops import unary_union, linemerge

SCRATCH = "/Users/vasilecraciunescu/.gemini/antigravity/brain/c8d666d7-12a7-4192-b21c-c5937c036ec7/scratch"

# Historical Nistor map neatline bounds in Ferro/Paris degrees:
# Looking at calib_de.jpg:
#   Meridians 22.5, 23.0, 23.5, 24.0 Paris are spaced ~501 px apart inside neatline x=[84..1805] (width 1721 px):
#     Left neatline (x=84)  is ~41.5 px west of 22°30' Paris -> 22.5 - (41.5/501)*0.5 = 22.4585° E of Paris!
#     Right neatline (x=1805) is ~184 px east of 24°00' Paris -> 24.0 + (184/501)*0.5 = 24.1836° E of Paris!
#   Parallels 48.5, 48.0, 47.5 N are spaced ~742 px apart inside neatline y=[132..2408] (height 2276 px):
#     Top neatline (y=132) is ~316 px north of 48°30' N -> 48.5 + (316/742)*0.5 = 48.713° N!
#     Bottom neatline (y=2408) is ~476 px south of 47°30' N -> 47.5 - (476/742)*0.5 = 47.179° N!
PARIS_LON_MIN = 22.4585
PARIS_LON_MAX = 24.1836
LAT_MIN = 47.1790
LAT_MAX = 48.7130

tf_mgi_to_wgs = pyproj.Transformer.from_crs("EPSG:4312", "EPSG:4326", always_xy=True)


def paris_to_wgs(lon_p, lat_mgi):
    lon_mgi = lon_p + (2.0 + 20.0 / 60.0 + 14.025 / 3600.0)
    return tf_mgi_to_wgs.transform(lon_mgi, lat_mgi)


# Historical river names mapping (matching Ion Nistor's exact Romanian/German map labels!)
RIVER_HISTORICAL_MAP = {
    "дністер": ("Nistrul", "Dniester", 1),
    "nistru": ("Nistrul", "Dniester", 1),
    "прут": ("Prutul", "Pruth", 1),
    "prut": ("Prutul", "Pruth", 1),
    "черемош": ("Ceremușul", "Czeremosch", 1),
    "білий черемош": ("Ceremușul Alb", "Weißer Czeremosch", 1),
    "чорний черемош": ("Ceremușul Negru", "Schwarzer Czeremosch", 1),
    "путила": ("Putila", "Putilla", 2),
    "путилка": ("Putila", "Putilla", 2),
    "серет": ("Siretul mare", "Großer Sereth", 1),
    "siret": ("Siretul", "Sereth", 1),
    "малий серет": ("Siretul mic", "Kleiner Sereth", 2),
    "миходерка": ("Mihodra", "Mihodra", 2),
    "миходра": ("Mihodra", "Mihodra", 2),
    "сучава": ("Suceava", "Suczawa", 1),
    "suceava": ("Suceava", "Suczawa", 1),
    "sucevița": ("Sucevița", "Suczawitza", 2),
    "solca": ("Solca", "Solka", 2),
    "soloneț": ("Solonețul", "Solonetz", 2),
    "moldova": ("Moldova", "Moldawa", 1),
    "moldovița": ("Moldovița", "Moldawitza", 2),
    "humor": ("Homorul", "Humora", 2),
    "humorul": ("Homorul", "Humora", 2),
    "voroneț": ("Voronețul", "Woronetz", 3),
    "bistrița": ("Bistrița Aurie", "Goldene Bistritz", 1),
    "bistrița aurie": ("Bistrița Aurie", "Goldene Bistritz", 1),
    "dorna": ("Dorna", "Dorna", 2),
    "neagra șarului": ("Neagra", "Neagra", 2),
    "neagra": ("Neagra", "Neagra", 2),
    "neagra broștenilor": ("Neagra", "Neagra", 2),
    "negrișoara": ("Negrișoara", "Negrischoara", 2),
    "coșna": ("Coșna", "Koschna", 2),
    "teșna": ("Teșna", "Teschna", 2),
    "cârlibaba": ("Cârlibaba", "Kirlibaba", 2),
    "țibău": ("Țibăul", "Tzibau", 2),
    "pârcălab": ("Pârcălabul", "Pirkalab", 3),
    "брусниця": ("Brusnița", "Brusnitza", 2),
    "совиця": ("Sovita", "Sowitza", 2),
    "шубранець": ("Șubranețul", "Schubranetz", 2),
    "гуків": ("Hucău", "Hukau", 2),
    "дереглуй": ("Derehlui", "Derehlui", 2),
    "коровія": ("Corovia", "Korowia", 3),
    "гільче": ("Hlibocioc", "Hliboczek", 3),
    "hatna": ("Hatna", "Hatna", 2),
    "dragomirna": ("Dragomirna", "Dragomirna", 2),
    "șomuzul mare": ("Șomușul mare", "Großer Schomusch", 2),
    "șomuz": ("Șomușul mare", "Schomusch", 2),
    "saca": ("Saca", "Saka", 3),
    "ostra": ("Ostra", "Ostra", 2),
    "putna": ("Putna", "Putna", 2),
    "argel": ("Argel", "Argel", 3),
    "brodina": ("Brodina", "Brodina", 2),
    "putnișoara": ("Putnișoara", "Putnischoara", 3),
    "suha": ("Suha", "Suha", 2),
}


def build_neatline_polygon():
    # Sample 40 points along each edge in (Paris lon, MGI lat) -> WGS84 so conic curvature is exact!
    top = [paris_to_wgs(lp, LAT_MAX) for lp in np.linspace(PARIS_LON_MIN, PARIS_LON_MAX, 40)]
    right = [paris_to_wgs(PARIS_LON_MAX, lt) for lt in np.linspace(LAT_MAX, LAT_MIN, 40)[1:]]
    bot = [paris_to_wgs(lp, LAT_MIN) for lp in np.linspace(PARIS_LON_MAX, PARIS_LON_MIN, 40)[1:]]
    left = [paris_to_wgs(PARIS_LON_MIN, lt) for lt in np.linspace(LAT_MIN, LAT_MAX, 40)[1:]]
    return Polygon(top + right + bot + left)


def build_graticule_gdf():
    rows = []
    # 4 meridians: 22°30', 23°00', 23°30', 24°00' E of Paris (= 42°30', 43°00', 43°30', 44°00' E of Ferro)
    meridians = [
        (22.5, "30′", "30′", "42°30′ E Ferro", "22°30′ E Paris"),
        (23.0, "43°", "23°", "43°00′ E Ferro", "23°00′ E Paris"),
        (23.5, "30′", "30′", "43°30′ E Ferro", "23°30′ E Paris"),
        (24.0, "44°", "24°", "44°00′ E Ferro", "24°00′ E Paris"),
    ]
    for lp, lbl_top, lbl_bot, full_ferro, full_paris in meridians:
        pts = [paris_to_wgs(lp, lt) for lt in np.linspace(LAT_MIN, LAT_MAX, 50)]
        rows.append({
            "kind": "meridian",
            "label_top": lbl_top,
            "label_bot": lbl_bot,
            "desc": f"{full_ferro} / {full_paris}",
            "geometry": LineString(pts),
        })

    # 3 parallels: 48°30', 48°00', 47°30' N
    parallels = [
        (48.5, "30′", "48°30′ N"),
        (48.0, "48°", "48°00′ N"),
        (47.5, "30′", "47°30′ N"),
    ]
    for lt, lbl, desc in parallels:
        pts = [paris_to_wgs(lp, lt) for lp in np.linspace(PARIS_LON_MIN, PARIS_LON_MAX, 50)]
        rows.append({
            "kind": "parallel",
            "label_top": lbl,
            "label_bot": lbl,
            "desc": desc,
            "geometry": LineString(pts),
        })
    return gpd.GeoDataFrame(rows, crs="EPSG:4326")


def build_rivers_gdf(neatline_poly):
    with open(os.path.join(SCRATCH, "osm_rivers.json"), encoding="utf-8") as f:
        elems = json.load(f)["elements"]

    grouped = {}
    unnamed_rivers = []
    for el in elems:
        if el.get("type") != "way" or "geometry" not in el:
            continue
        coords = [(pt["lon"], pt["lat"]) for pt in el["geometry"]]
        if len(coords) < 2:
            continue
        tags = el.get("tags", {})
        wtype = tags.get("waterway", "stream")
        raw_ro = tags.get("name:ro", "").strip()
        raw_nm = tags.get("name", "").strip()
        raw_de = tags.get("name:de", "").strip()

        key_lookup = (raw_ro or raw_nm).lower()
        mapped = None
        for k, val in RIVER_HISTORICAL_MAP.items():
            if key_lookup == k:
                mapped = val
                break
        if mapped:
            nro, nde, tier = mapped
        elif wtype == "river":
            nro = raw_ro or raw_nm
            nde = raw_de or nro
            tier = 2 if nro else 3
        else:
            # For streams not on Nistor's historical list, keep only if they have a Romanian name or length
            if not raw_ro and not raw_de:
                continue
            nro = raw_ro or raw_nm
            nde = raw_de or nro
            tier = 3

        ls = LineString(coords)
        if not nro:
            unnamed_rivers.append(ls)
        else:
            grouped.setdefault((nro, nde, tier), []).append(ls)

    out_rows = []
    for (nro, nde, tier), segs in grouped.items():
        u = unary_union(segs)
        merged = (linemerge(u) if u.geom_type == "MultiLineString" else u).intersection(neatline_poly)
        if merged.is_empty:
            continue
        # Simplify slightly according to tier so vector rendering is crisp & smooth like lithography
        tol = 0.0006 if tier == 1 else (0.0009 if tier == 2 else 0.0012)
        simp = merged.simplify(tol, preserve_topology=True)
        # Filter tiny fragments < 3 km for tier 3
        if tier == 3 and simp.length < 0.035:
            continue
        out_rows.append({
            "name_ro": nro,
            "name_de": nde,
            # Notice on Nistor's German map, river labels remained in Romanian on the lithographic stone!
            "name_nistor_plate": nro,
            "tier": int(tier),
            "geometry": simp,
        })

    print(f"Built {len(out_rows)} merged river features")
    return gpd.GeoDataFrame(out_rows, crs="EPSG:4326")


def build_railways_and_ext_borders(neatline_poly, buk_poly):
    with open(os.path.join(SCRATCH, "osm_borders_rail.json"), encoding="utf-8") as f:
        elems = json.load(f)["elements"]

    rail_segs = []
    ro_way_ids = set()
    ua_ways = {}
    for el in elems:
        if el["type"] == "way" and "geometry" in el:
            coords = [(pt["lon"], pt["lat"]) for pt in el["geometry"]]
            if len(coords) >= 2:
                rail_segs.append((el.get("tags", {}).get("usage", "branch"), LineString(coords)))
        elif el["type"] == "relation" and el["id"] == 90689:
            for m in el.get("members", []):
                if m["type"] == "way":
                    ro_way_ids.add(m["ref"])
        elif el["type"] == "relation" and el["id"] == 60199:
            for m in el.get("members", []):
                if m["type"] == "way" and "geometry" in m:
                    coords = [(pt["lon"], pt["lat"]) for pt in m["geometry"]]
                    if len(coords) >= 2:
                        ua_ways[m["ref"]] = LineString(coords)

    modern_ro_ua_geom = Polygon()
    ro_ua_cache = os.path.join(SCRATCH, "osm_ro_ua_border.json")
    if os.path.exists(ro_ua_cache):
        with open(ro_ua_cache, encoding="utf-8") as fr:
            b_elems = json.load(fr).get("elements", [])
        b_ways = []
        for bel in b_elems:
            if bel.get("type") == "way" and "geometry" in bel:
                pts = [(p["lon"], p["lat"]) for p in bel["geometry"]]
                if len(pts) >= 2:
                    b_ways.append(LineString(pts))
        if b_ways:
            u_mod = unary_union(b_ways)
            # Clip to Bukovina + small 2km buffer so we show the modern RO-UA state frontier dividing historical Bukovina!
            buk_buf = buk_poly.buffer(0.025)
            modern_ro_ua_geom = (linemerge(u_mod) if u_mod.geom_type == "MultiLineString" else u_mod).intersection(buk_buf).simplify(0.0003, preserve_topology=True)
            print(f"Built modern_ro_ua border geometry: empty={modern_ro_ua_geom.is_empty}, type={modern_ro_ua_geom.geom_type}")

    rail_rows = []
    for usage in ("main", "branch"):
        segs = [g for u, g in rail_segs if u == usage]
        if segs:
            u = unary_union(segs)
            merged = (linemerge(u) if u.geom_type == "MultiLineString" else u).intersection(neatline_poly)
            if not merged.is_empty:
                rail_rows.append({"usage": usage, "geometry": merged.simplify(0.0006, preserve_topology=True)})
    gdf_rail = gpd.GeoDataFrame(rail_rows, crs="EPSG:4326")

    # Exterior historical border stubs shown on Nistor's map outside Bukovina:
    # 1) Galicia - Bessarabia along Dniester east of Onut: from (26.055, 48.575) along Dniester to right neatline
    # 2) Bessarabia - Romania along Prut SE of Nouă Sulițe: from (26.265, 48.215) SE along Prut to right neatline
    # 3) Transylvania (Hungary) - Romania south of Dorna / Neagra: from (25.095, 47.245) south to bottom neatline
    stub_gal_bes = LineString([(26.052, 48.573), (26.12, 48.555), (26.20, 48.535), (26.30, 48.528), (26.44, 48.535), (26.55, 48.545)]).intersection(neatline_poly).difference(buk_poly)
    stub_bes_rom = LineString([(26.265, 48.215), (26.33, 48.205), (26.40, 48.195), (26.49, 48.180), (26.56, 48.165)]).intersection(neatline_poly).difference(buk_poly)
    stub_trs_rom = LineString([(25.095, 47.248), (25.135, 47.215), (25.170, 47.185), (25.195, 47.160)]).intersection(neatline_poly).difference(buk_poly)

    ext_stubs = [
        {"border_class": "imperial_ext", "name_ro": "Frontiera Imperiului (ext.)", "name_de": "Grenze des Kaiserreiches", "geometry": stub_gal_bes},
        {"border_class": "imperial_ext", "name_ro": "Frontiera Prutului (ext.)", "name_de": "Grenze Bessarabien–Rumänien", "geometry": stub_bes_rom},
        {"border_class": "imperial_ext", "name_ro": "Frontiera Carpaților (ext.)", "name_de": "Grenze Siebenbürgen–Rumänien", "geometry": stub_trs_rom},
        {"border_class": "modern_ro_ua", "name_ro": "Frontiera actuală România–Ucraina", "name_de": "Heutige Staatsgrenze Rumänien–Ukraine", "geometry": modern_ro_ua_geom},
    ]
    return gdf_rail, [s for s in ext_stubs if not s["geometry"].is_empty]


def build_neighbor_labels_gdf():
    """Curved wide-spaced baseline paths matching Nistor's exact neighbor inscriptions in RO and DE."""
    arcs = [
        {
            "id": "galitia",
            "label_ro": "G   A   L   I   Ț   I   A",
            "label_de": "G   A   L   I   Z   I   E   N",
            "geometry": LineString([(24.99, 48.12), (25.15, 48.28), (25.36, 48.42), (25.55, 48.50)]),
        },
        {
            "id": "basarabia",
            "label_ro": "B  A  S  A  R  A  B  I  A",
            "label_de": "B  E  S  S  A  R  A  B  I  E  N",
            "geometry": LineString([(26.07, 48.47), (26.18, 48.37), (26.31, 48.27), (26.43, 48.20)]),
        },
        {
            "id": "romania_east",
            "label_ro": "R    O    M    Â    N    I    A",
            "label_de": "R    U    M    Ä    N    I    E    N",
            "geometry": LineString([(26.13, 48.11), (26.21, 47.98), (26.31, 47.85), (26.42, 47.72)]),
        },
        {
            "id": "romania_south",
            "label_ro": "R  O  M  Â  N  I  A",
            "label_de": "R  U  M  Ä  N  I  E  N",
            "geometry": LineString([(25.33, 47.23), (25.46, 47.29), (25.60, 47.36)]),
        },
        {
            "id": "ungaria_transilvania",
            "label_ro": "U   N   G   A   R   I   A",
            "label_de": "S  I  E  B  E  N  B  Ü  R  G  E  N",
            "geometry": LineString([(25.04, 47.27), (25.04, 47.43), (25.04, 47.60)]),
        },
    ]
    return gpd.GeoDataFrame(arcs, crs="EPSG:4326")


def main():
    os.makedirs("public/data", exist_ok=True)
    neatline_poly = build_neatline_polygon()
    gdf_neatline = gpd.GeoDataFrame([{"id": "neatline", "geometry": neatline_poly}], crs="EPSG:4326")

    # Mask outside Bukovina (inside neatline) for subtle paper contrast if needed, plus the peach-orange outer border ribbon!
    gdf_buk = gpd.read_file("data/vector/bukovina-outline-1910.geojson")
    buk_4326 = gdf_buk.geometry.iloc[0]
    buk_3857 = gdf_buk.to_crs("EPSG:3857").geometry.iloc[0]
    halo_3857 = buk_3857.buffer(2900.0).difference(buk_3857)
    gdf_halo = gpd.GeoDataFrame(
        [{"id": "bukovina_halo", "geometry": halo_3857}], crs="EPSG:3857"
    ).to_crs("EPSG:4326")
    gdf_halo["geometry"] = gdf_halo.geometry.intersection(neatline_poly)

    gdf_dists = gpd.read_file("data/vector/bukovina-districts-1910.geojson")
    gdf_borders = gpd.read_file("data/vector/bukovina-borders-1910.geojson")

    gdf_graticule = build_graticule_gdf()
    gdf_rivers = build_rivers_gdf(neatline_poly)
    gdf_rail, ext_stubs = build_railways_and_ext_borders(neatline_poly, buk_4326)
    if ext_stubs:
        gdf_borders = gpd.GeoDataFrame(
            list(gdf_borders.to_dict("records")) + ext_stubs, crs="EPSG:4326"
        )
    gdf_neighbors = build_neighbor_labels_gdf()
    gdf_locs = gpd.read_file("data/bukovina-localities-enriched.geojson")
    # Convert any dict/json columns on gdf_locs to string cleanly
    for col in gdf_locs.columns:
        if col != "geometry" and gdf_locs[col].dtype == object:
            gdf_locs[col] = gdf_locs[col].apply(lambda v: json.dumps(v, ensure_ascii=False) if isinstance(v, (dict, list)) else v)

    # Write temporary multi-layer GeoPackage for GDAL -> PMTiles conversion
    gpkg_path = os.path.join(SCRATCH, "bukovina_1910_all.gpkg")
    if os.path.exists(gpkg_path):
        os.remove(gpkg_path)

    layers = {
        "neatline": gdf_neatline,
        "bukovina_outline": gdf_buk,
        "bukovina_halo": gdf_halo,
        "bukovina_districts": gdf_dists,
        "borders": gdf_borders,
        "graticule": gdf_graticule,
        "rivers": gdf_rivers,
        "railways": gdf_rail,
        "neighbor_labels": gdf_neighbors,
        "localities": gdf_locs,
    }
    for lname, gdf in layers.items():
        gdf.to_file(gpkg_path, layer=lname, driver="GPKG")
        print(f"  Added layer '{lname}': {len(gdf)} features")

    pmtiles_path = "public/data/bukovina-1910.pmtiles"
    if os.path.exists(pmtiles_path):
        os.remove(pmtiles_path)

    cmd = [
        "ogr2ogr", "-f", "PMTiles",
        "-dsco", "MINZOOM=5",
        "-dsco", "MAXZOOM=13",
        "-dsco", "NAME=Bukovina 1910 Historical & Ethnographic Vector Layers",
        "-dsco", "DESCRIPTION=Ion I. Nistor 1910 & 1900 Census + OSM Historical Base Layers",
        pmtiles_path, gpkg_path
    ]
    subprocess.run(cmd, check=True)
    print(f"\nGenerated multi-layer PMTiles: {pmtiles_path} ({os.path.getsize(pmtiles_path)/1024:.1f} KB)")

    # Copy GeoParquet & CSV/GeoJSON files to public/data/
    shutil.copyfile("data/bukovina-localities-enriched.parquet", "public/data/localities.parquet")
    shutil.copyfile("data/vector/bukovina-districts-1910.parquet", "public/data/districts.parquet")
    shutil.copyfile("data/vector/bukovina-borders-1910.parquet", "public/data/borders.parquet")
    shutil.copyfile("data/bukovina-1910.csv", "public/data/bukovina-1910-recensamant.csv")
    shutil.copyfile("data/bukovina-1900.csv", "public/data/bukovina-1900-recensamant.csv")
    shutil.copyfile("data/bukovina-localities-enriched.geojson", "public/data/bukovina-localities-enriched.geojson")

    import pandas as pd
    df_p = pd.read_parquet("data/bukovina-localities-enriched.parquet")
    drop_json = [c for c in df_p.columns if c == "geometry" or c.startswith("cernauti_metro_")]
    df_p.drop(columns=drop_json).to_csv("public/data/bukovina-1900-1910-unificat.csv", index=False, encoding="utf-8-sig")

    # Export all geospatial datasets as EPSG:4326 GeoPackages (.gpkg) in public/data/!
    gpkg_exports = {
        "public/data/bukovina-localities-1900-1910.gpkg": [("localities", gdf_locs.to_crs("EPSG:4326"))],
        "public/data/bukovina-districts-1910.gpkg": [("bukovina_districts", gdf_dists.to_crs("EPSG:4326"))],
        "public/data/bukovina-borders-1910.gpkg": [("borders", gdf_borders.to_crs("EPSG:4326"))],
        "public/data/bukovina-outline-1910.gpkg": [("bukovina_outline", gdf_buk.to_crs("EPSG:4326"))],
        "public/data/bukovina-rivers-railways-osm.gpkg": [
            ("rivers", gdf_rivers.to_crs("EPSG:4326")),
            ("railways", gdf_rail.to_crs("EPSG:4326")),
        ],
        "public/data/bukovina-1900-1910-complet.gpkg": [
            ("localities", gdf_locs.to_crs("EPSG:4326")),
            ("bukovina_districts", gdf_dists.to_crs("EPSG:4326")),
            ("bukovina_outline", gdf_buk.to_crs("EPSG:4326")),
            ("borders", gdf_borders.to_crs("EPSG:4326")),
            ("rivers", gdf_rivers.to_crs("EPSG:4326")),
            ("railways", gdf_rail.to_crs("EPSG:4326")),
            ("graticule", gdf_graticule.to_crs("EPSG:4326")),
        ],
    }
    for out_gpkg, llist in gpkg_exports.items():
        if os.path.exists(out_gpkg):
            os.remove(out_gpkg)
        for lname, g_4326 in llist:
            g_4326.to_file(out_gpkg, layer=lname, driver="GPKG")
        print(f"  Exported EPSG:4326 GeoPackage: {out_gpkg} ({os.path.getsize(out_gpkg)/1024:.1f} KB)")
    # Also save neatline & georef metadata JSON for classic frame positioning
    with open("data/georef/georef-metadata.json", encoding="utf-8") as f:
        georef_meta = json.load(f)
    frame_meta = {
        "neatline_corners_wgs84": {
            "nw": list(paris_to_wgs(PARIS_LON_MIN, LAT_MAX)),
            "ne": list(paris_to_wgs(PARIS_LON_MAX, LAT_MAX)),
            "se": list(paris_to_wgs(PARIS_LON_MAX, LAT_MIN)),
            "sw": list(paris_to_wgs(PARIS_LON_MIN, LAT_MIN)),
        },
        "meridians_paris": [
            {"paris": 22.5, "ferro": 42.5, "top_lbl": "30′", "bot_lbl": "30′", "top_wgs": list(paris_to_wgs(22.5, LAT_MAX)), "bot_wgs": list(paris_to_wgs(22.5, LAT_MIN))},
            {"paris": 23.0, "ferro": 43.0, "top_lbl": "43°", "bot_lbl": "23°", "top_wgs": list(paris_to_wgs(23.0, LAT_MAX)), "bot_wgs": list(paris_to_wgs(23.0, LAT_MIN))},
            {"paris": 23.5, "ferro": 43.5, "top_lbl": "30′", "bot_lbl": "30′", "top_wgs": list(paris_to_wgs(23.5, LAT_MAX)), "bot_wgs": list(paris_to_wgs(23.5, LAT_MIN))},
            {"paris": 24.0, "ferro": 44.0, "top_lbl": "44°", "bot_lbl": "24°", "top_wgs": list(paris_to_wgs(24.0, LAT_MAX)), "bot_wgs": list(paris_to_wgs(24.0, LAT_MIN))},
        ],
        "parallels": [
            {"lat": 48.5, "lbl": "30′", "left_wgs": list(paris_to_wgs(PARIS_LON_MIN, 48.5)), "right_wgs": list(paris_to_wgs(PARIS_LON_MAX, 48.5))},
            {"lat": 48.0, "lbl": "48°", "left_wgs": list(paris_to_wgs(PARIS_LON_MIN, 48.0)), "right_wgs": list(paris_to_wgs(PARIS_LON_MAX, 48.0))},
            {"lat": 47.5, "lbl": "30′", "left_wgs": list(paris_to_wgs(PARIS_LON_MIN, 47.5)), "right_wgs": list(paris_to_wgs(PARIS_LON_MAX, 47.5))},
        ],
        "georef": georef_meta,
    }
    with open("public/data/frame-metadata.json", "w", encoding="utf-8") as f:
        json.dump(frame_meta, f, indent=2, ensure_ascii=False)
    print("Saved public/data/localities.parquet, districts.parquet, borders.parquet, and frame-metadata.json!")


if __name__ == "__main__":
    main()
