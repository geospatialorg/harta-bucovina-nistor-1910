#!/usr/bin/env python3
"""
Master enrichment & cloud-native vector rebuild for the 5-census longitudinal edition
(1869 · 1880 · 1890 · 1900 · 1910) of Ion I. Nistor's Ethnographic Map of Bukovina:
  1. Enriches `data/bukovina-localities-enriched.parquet` & `.geojson` with all verified
     1869, 1880, and 1890 locality series, Cernăuți metropolitan aggregates, and exact
     pre-1893 political (`district_pre1893`) & judicial (`court_pre1893`) memberships.
  2. Dissolves Voronoi commune basins into the exact 8 pre-1893 Căpitănii (`bukovina_districts_pre1893`)
     and 16 pre-1893 Judecătorii (`district_pre1893` & `subdistrict_pre1893` lines in `borders`),
     attaching exact 1869, 1880 (from p. 26 Landes-Summarium), and 1890 district totals.
  3. Rebuilds `public/data/bukovina-1910.pmtiles`, `public/data/localities.parquet`,
     `public/data/districts.parquet`, `public/data/districts-pre1893.parquet`,
     `public/data/historical-series.json`, all EPSG:4326 `.gpkg` files, and open-data CSVs.
"""

import csv
import json
import os
import shutil
import subprocess
import geopandas as gpd
import pandas as pd
from shapely.geometry import LineString
from shapely.ops import linemerge, unary_union, voronoi_diagram

from build_1910_census import HUTSUL_LOCALITIES
from build_longitudinal_1869_1910 import match_year_to_1910, sint
from extract_boundaries import chaikin_smooth_coords

SCRATCH = "/Users/vasilecraciunescu/.gemini/antigravity/brain/c8d666d7-12a7-4192-b21c-c5937c036ec7/scratch"

DIST_1890_TO_CODE = {
    "Stadt mit eigenem Statut: Czernowitz": "cernauti_urban",
    "Czernowitz": "cernauti_rural",
    "Kimpolung": "campulung",
    "Kotzman": "cotman",
    "Radautz": "radauti",
    "Sereth": "siret",
    "Storożynetz": "storojinet",
    "Suczawa": "suceava",
    "Wiżnitz": "vijnita",
}

PRE1893_DIST_NAMES = {
    "cernauti": ("Cernăuți (oraș + căpitănie)", "Czernowitz (Stadt & Bezirk)"),
    "campulung": ("Câmpulung", "Kimpolung"),
    "cotman": ("Coțmani (incl. Zastavna)", "Kotzman (inkl. Zastawna)"),
    "radauti": ("Rădăuți (incl. Solca)", "Radautz (inkl. Solka)"),
    "siret": ("Siret", "Sereth"),
    "storojinet": ("Storojineț (incl. Stănești)", "Storożynetz (inkl. Stanestie)"),
    "suceava": ("Suceava (incl. Gura Humorului)", "Suczawa (inkl. Gurahumora)"),
    "vijnita": ("Vijnița (incl. Vășcăuți)", "Wiżnitz (inkl. Waschkoutz)"),
}


def dominant_group_from_dict(d, total):
    if not total or total <= 0:
        return ("none", 0.0)
    best_k, best_v = max(d.items(), key=lambda kv: kv[1])
    if best_v <= 0:
        return ("none", 0.0)
    return (best_k, round((best_v / total) * 100.0, 1))


def main():
    with open("data/bukovina-1910.csv", encoding="utf-8") as f:
        r1910 = list(csv.DictReader(f))
    with open("data/bukovina-1869.csv", encoding="utf-8") as f:
        r1869 = list(csv.DictReader(f))
    with open("data/bukovina-1880.csv", encoding="utf-8") as f:
        r1880 = list(csv.DictReader(f))
    with open("data/bukovina-1890.csv", encoding="utf-8") as f:
        r1890 = list(csv.DictReader(f))

    res69, un69, _, _ = match_year_to_1910(1869, r1869, r1910)
    res80, un80, _, _ = match_year_to_1910(1880, r1880, r1910)
    res90, un90, _, _ = match_year_to_1910(1890, r1890, r1910)
    assert len(un69) == 0 and len(un80) == 0 and len(un90) == 0, "Unexpected unused Gemeinden!"

    gdf = gpd.read_parquet("data/bukovina-localities-enriched.parquet")
    assert len(gdf) == 341

    # Czernowitz parent city rows in 1869, 1880, 1890
    cz69_parent = next(r for r in r1869 if r["district"].startswith("Stadt") and r["level"] == "gemeinde")
    cz80_parent = next(r for r in r1880 if r["district"].startswith("Stadt") and r["level"] == "gemeinde")
    cz90_parent = next(r for r in r1890 if r["district"].startswith("Stadt") and r["level"] == "gemeinde")

    # Compute Cernăuți 1910 spoken-language metro dict too!
    cz_urb_df = gdf[gdf["district_code"] == "cernauti_urban"]
    cz_metro_lang1910 = {
        c: int(cz_urb_df[c].sum())
        for c in [
            "lang1910_romanian", "lang1910_ruthenian", "lang1910_german",
            "lang1910_polish", "lang1910_bms", "lang1910_magyar", "lang1910_other",
        ]
    }

    # Cernăuți 1890 metro dicts (54,171 total)
    cz90_tot = sint(cz90_parent["total"])
    cz90_evr = sint(cz90_parent["rel_jewish"])
    cz90_ger_l = sint(cz90_parent["lang_german"])
    cz90_ger_eth = max(0, cz90_ger_l - cz90_evr)
    cz90_rom = sint(cz90_parent["lang_romanian"])
    cz90_rut = sint(cz90_parent["lang_ruthenian"])
    cz90_pol = sint(cz90_parent["fn_polish"])
    cz90_mag = sint(cz90_parent["fn_magyar"])
    cz90_lip = sint(cz90_parent["fn_lipovan"])
    cz90_oth_eth = max(0, cz90_tot - (cz90_rom + cz90_rut + cz90_evr + cz90_ger_eth + cz90_pol + cz90_mag + cz90_lip))
    cz_metro_eth1890 = {
        "romani": cz90_rom, "ruteni": cz90_rut, "hutani": 0, "evrei": cz90_evr,
        "germani": cz90_ger_eth, "poloni": cz90_pol, "maghiari": cz90_mag,
        "lipoveni": cz90_lip, "altii": cz90_oth_eth,
    }
    cz_metro_lang1890 = {
        "lang_romanian": cz90_rom,
        "lang_ruthenian": cz90_rut,
        "lang_german": cz90_ger_l,
        "lang_polish": cz90_pol,
        "lang_magyar": cz90_mag,
        "lang_bms": 0,
        "lang_other": max(0, sint(cz90_parent["lang_other"]) - cz90_pol - cz90_mag),
    }
    cz90_cath = sint(cz90_parent["rel_catholic"])
    cz90_gk = sint(cz90_parent["fn_greek_catholic"])
    cz_metro_rel1890 = {
        "rel_orthodox": sint(cz90_parent["rel_orthodox"]),
        "rel_greek_catholic": cz90_gk,
        "rel_jewish": cz90_evr,
        "rel_rom_cath_only": max(0, cz90_cath - cz90_gk),
        "rel_other_est": sint(cz90_parent["rel_other"]),
    }

    # Cernăuți 1880 metro dicts (45,600 total)
    cz80_tot = sint(cz80_parent["total"])
    cz80_evr = sint(cz80_parent["rel_jewish"])
    cz80_ger_l = sint(cz80_parent["lang_german"])
    cz80_ger_eth = max(0, cz80_ger_l - cz80_evr)
    cz80_rom = sint(cz80_parent["lang_romanian"])
    cz80_rut = sint(cz80_parent["lang_ruthenian"])
    cz80_oth_l = sint(cz80_parent["lang_other"])
    cz_metro_eth1880 = {
        "romani": cz80_rom, "ruteni": cz80_rut, "hutani": 0, "evrei": cz80_evr,
        "germani": cz80_ger_eth, "altii": max(0, cz80_tot - (cz80_rom + cz80_rut + cz80_evr + cz80_ger_eth)),
    }
    cz_metro_lang1880 = {
        "lang_romanian": cz80_rom,
        "lang_ruthenian": cz80_rut,
        "lang_german": cz80_ger_l,
        "lang_other": cz80_oth_l,
    }
    cz_metro_rel1880 = {
        "rel_orthodox": sint(cz80_parent["rel_orthodox"]),
        "rel_catholic_all": sint(cz80_parent["rel_catholic"]),
        "rel_jewish": cz80_evr,
        "rel_other_est": sint(cz80_parent["rel_other"]),
    }

    new_cols = {}
    records_extra = []

    for _, row in gdf.iterrows():
        lid = row["id"]
        dcode = row["district_code"]
        nr = int(row["nr"])
        is_hutsul = (dcode, nr) in HUTSUL_LOCALITIES

        v90 = res90[lid]["rows"]
        v80 = res80[lid]["rows"]
        v69 = res69[lid]["rows"]

        # Exact pre-1893 district & court from 1890 census!
        if dcode == "cernauti_urban":
            dist_pre = "cernauti_urban"
            court_pre = "Czernowitz (Stadt)"
        else:
            raw_d90 = v90[0]["district"]
            dist_pre = DIST_1890_TO_CODE[raw_d90]
            court_pre = v90[0]["court"] or raw_d90

        # --- 1890 ---
        st90 = res90[lid]["status"]
        h90 = sum(sint(x["houses"]) for x in v90)
        m90 = sum(sint(x["male"]) for x in v90)
        f90 = sum(sint(x["female"]) for x in v90)
        t90 = sum(sint(x["total"]) for x in v90)

        if dcode != "cernauti_urban":
            has_eth90 = 1
            rom90 = sum(sint(x["lang_romanian"]) for x in v90)
            rut_raw90 = sum(sint(x["lang_ruthenian"]) for x in v90)
            lip90 = sum(sint(x["fn_lipovan"]) for x in v90)
            rut_net90 = max(0, rut_raw90 - lip90)
            hut90 = rut_net90 if is_hutsul else 0
            rut90 = 0 if is_hutsul else rut_net90
            evr90 = sum(sint(x["rel_jewish"]) for x in v90)
            ger_l90 = sum(sint(x["lang_german"]) for x in v90)
            ger90 = max(0, ger_l90 - evr90)
            pol90 = sum(sint(x["fn_polish"]) for x in v90)
            mag90 = sum(sint(x["fn_magyar"]) for x in v90)
            oth90 = max(0, t90 - (rom90 + rut90 + hut90 + evr90 + ger90 + pol90 + mag90 + lip90))
            l_oth_raw90 = sum(sint(x["lang_other"]) for x in v90)
            l_oth_only90 = max(0, l_oth_raw90 - pol90 - mag90)
            orth90 = sum(sint(x["rel_orthodox"]) for x in v90)
            cath90 = sum(sint(x["rel_catholic"]) for x in v90)
            gk90 = sum(sint(x["fn_greek_catholic"]) for x in v90)
            evang90 = sum(sint(x["fn_evangelical"]) for x in v90)
            rel_oth90 = sum(sint(x["rel_other"]) for x in v90)
            dom90, _ = dominant_group_from_dict({
                "romani": rom90, "ruteni": rut90, "hutani": hut90, "evrei": evr90,
                "germani": ger90, "poloni": pol90, "maghiari": mag90, "lipoveni": lip90,
            }, t90)
        else:
            # Cernăuți urban rows: houses/male/female/total are per suburb; ethnic/lang/conf at city level on metro!
            has_eth90 = 1 if lid == "cernauti_urban_00" else 0
            rom90 = rut90 = hut90 = evr90 = ger90 = pol90 = mag90 = lip90 = oth90 = 0
            rut_raw90 = ger_l90 = l_oth_only90 = orth90 = cath90 = gk90 = evang90 = rel_oth90 = 0
            dom90 = "evrei" if lid == "cernauti_urban_00" else "suburb_agg"

        # --- 1880 ---
        st80 = res80[lid]["status"]
        has80 = 1 if len(v80) > 0 else 0
        h80 = sum(sint(x["houses"]) for x in v80) if has80 else 0
        m80 = sum(sint(x["male"]) for x in v80) if has80 else 0
        f80 = sum(sint(x["female"]) for x in v80) if has80 else 0
        t80 = sum(sint(x["total"]) for x in v80) if has80 else 0

        if has80 and dcode != "cernauti_urban" and st80 != "partial_1880_orphan_ortschaften":
            has_eth80 = 1
            rom80 = sum(sint(x["lang_romanian"]) for x in v80)
            rut_raw80 = sum(sint(x["lang_ruthenian"]) for x in v80)
            hut80 = rut_raw80 if is_hutsul else 0
            rut80 = 0 if is_hutsul else rut_raw80
            evr80 = sum(sint(x["rel_jewish"]) for x in v80)
            ger_l80 = sum(sint(x["lang_german"]) for x in v80)
            ger80 = max(0, ger_l80 - evr80)
            l_oth80 = sum(sint(x["lang_other"]) for x in v80)
            oth_eth80 = max(0, t80 - (rom80 + rut80 + hut80 + evr80 + ger80))
            orth80 = sum(sint(x["rel_orthodox"]) for x in v80)
            cath80 = sum(sint(x["rel_catholic"]) for x in v80)
            rel_oth80 = sum(sint(x["rel_other"]) for x in v80)
        else:
            has_eth80 = 1 if lid == "cernauti_urban_00" else 0
            rom80 = rut80 = hut80 = evr80 = ger80 = oth_eth80 = 0
            rut_raw80 = ger_l80 = l_oth80 = orth80 = cath80 = rel_oth80 = 0

        # --- 1869 ---
        st69 = res69[lid]["status"]
        has69 = 1 if len(v69) > 0 else 0
        h69 = sum(sint(x["houses"]) for x in v69) if has69 else 0
        m69 = sum(sint(x["male"]) for x in v69) if has69 else 0
        f69 = sum(sint(x["female"]) for x in v69) if has69 else 0
        t69 = sum(sint(x["total"]) for x in v69) if has69 else 0

        is_cz0 = (lid == "cernauti_urban_00")
        records_extra.append({
            "district_pre1893": dist_pre,
            "court_pre1893": court_pre,
            "cernauti_metro_lang1910": json.dumps(cz_metro_lang1910, ensure_ascii=False) if is_cz0 else None,

            "status_1890": st90,
            "has_eth_1890": has_eth90,
            "houses_1890": h90,
            "male_1890": m90,
            "female_1890": f90,
            "total_1890": t90,
            "romani_1890": rom90,
            "ruteni_1890": rut90,
            "hutani_1890": hut90,
            "evrei_1890": evr90,
            "germani_1890": ger90,
            "poloni_1890": pol90,
            "maghiari_1890": mag90,
            "lipoveni_1890": lip90,
            "altii_1890": oth90,
            "dominant_1890": dom90,
            "lang1890_romanian": rom90,
            "lang1890_ruthenian": rut_raw90,
            "lang1890_german": ger_l90,
            "lang1890_polish": pol90,
            "lang1890_magyar": mag90,
            "lang1890_other": l_oth_only90,
            "rel1890_orthodox": orth90,
            "rel1890_catholic_all": cath90,
            "rel1890_greek_catholic": gk90,
            "rel1890_evangelical": evang90,
            "rel1890_other_col": rel_oth90,
            "cernauti_metro_1890": cz90_tot if is_cz0 else None,
            "cernauti_metro_breakdown_1890": json.dumps(cz_metro_eth1890, ensure_ascii=False) if is_cz0 else None,
            "cernauti_metro_lang1890": json.dumps(cz_metro_lang1890, ensure_ascii=False) if is_cz0 else None,
            "cernauti_metro_rel1890": json.dumps(cz_metro_rel1890, ensure_ascii=False) if is_cz0 else None,

            "status_1880": st80,
            "has_1880": has80,
            "has_eth_1880": has_eth80,
            "houses_1880": h80,
            "male_1880": m80,
            "female_1880": f80,
            "total_1880": t80,
            "romani_1880": rom80,
            "ruteni_1880": rut80,
            "hutani_1880": hut80,
            "evrei_1880": evr80,
            "germani_1880": ger80,
            "altii_1880": oth_eth80,
            "lang1880_romanian": rom80,
            "lang1880_ruthenian": rut_raw80,
            "lang1880_german": ger_l80,
            "lang1880_other": l_oth80,
            "rel1880_orthodox": orth80,
            "rel1880_catholic_all": cath80,
            "rel1880_other_col": rel_oth80,
            "cernauti_metro_1880": cz80_tot if is_cz0 else None,
            "cernauti_metro_breakdown_1880": json.dumps(cz_metro_eth1880, ensure_ascii=False) if is_cz0 else None,
            "cernauti_metro_lang1880": json.dumps(cz_metro_lang1880, ensure_ascii=False) if is_cz0 else None,
            "cernauti_metro_rel1880": json.dumps(cz_metro_rel1880, ensure_ascii=False) if is_cz0 else None,

            "status_1869": st69,
            "has_1869": has69,
            "houses_1869": h69,
            "male_1869": m69,
            "female_1869": f69,
            "total_1869": t69,
            "cernauti_metro_1869": sint(cz69_parent["total"]) if is_cz0 else None,
        })

    extra_df = pd.DataFrame(records_extra, index=gdf.index)
    # Drop any previously added columns if re-running idempotently
    overlap = [c for c in extra_df.columns if c in gdf.columns]
    if overlap:
        gdf = gdf.drop(columns=overlap)
    # Insert extra_df before geometry
    geom_col = gdf["geometry"]
    gdf_no_geom = pd.concat([gdf.drop(columns=["geometry"]), extra_df], axis=1)
    gdf_out = gpd.GeoDataFrame(gdf_no_geom, geometry=geom_col, crs="EPSG:4326")

    gdf_out.to_parquet("data/bukovina-localities-enriched.parquet", compression="snappy")
    gdf_out.to_file("data/bukovina-localities-enriched.geojson", driver="GeoJSON")
    print(f"Saved enriched localities: {len(gdf_out)} rows, {len(gdf_out.columns)} cols ({os.path.getsize('data/bukovina-localities-enriched.parquet')/1024:.1f} KB)")

    # 2. Build pre-1893 Căpitănii (8 polygons) & Judecătorii (16 subdistricts) inside Bukovina outline!
    gdf_buk_4326 = gpd.read_file("data/vector/bukovina-outline-1910.geojson")
    buk_3857 = gdf_buk_4326.to_crs("EPSG:3857").geometry.iloc[0]
    gdf_locs_3857 = gdf_out.to_crs("EPSG:3857")

    pts_union = unary_union(list(gdf_locs_3857.geometry))
    vd = voronoi_diagram(pts_union, envelope=buk_3857.buffer(20000))

    pre_dist_cells = {}
    pre_sub_cells = {}
    for cell in vd.geoms:
        clipped = cell.intersection(buk_3857)
        if clipped.is_empty:
            continue
        idx_loc = gdf_locs_3857.geometry.distance(cell.representative_point()).idxmin()
        rloc = gdf_locs_3857.iloc[idx_loc]
        dp = rloc["district_pre1893"]
        dkey = "cernauti" if dp in ("cernauti_urban", "cernauti_rural") else dp
        pre_dist_cells.setdefault(dkey, []).append(clipped)
        ckey = f"{dkey}::{rloc['court_pre1893'] if dp != 'cernauti_urban' else 'Czernowitz'}"
        pre_sub_cells.setdefault(ckey, []).append(clipped)

    # Exact 1869, 1880, 1890 district totals from official Summarium rows!
    d69_by_name = {r["district"]: r for r in r1869 if r["level"] == "sum_district"}
    d80_by_name = {r["district"]: r for r in r1880 if r["level"] == "sum_district"}
    d90_by_name = {r["district"]: r for r in r1890 if r["level"] == "sum_district"}

    CODE_TO_HIST_NAMES = {
        "cernauti": ("Czernowitz", "Czernowitz", "Czernowitz"),
        "campulung": ("Kimpolung", "Kimpolung", "Kimpolung"),
        "cotman": ("Kotzmann", "Kotzmann", "Kotzman"),
        "radauti": ("Radautz", "Radautz", "Radautz"),
        "siret": ("Sereth", "Sereth", "Sereth"),
        "storojinet": ("Storożynetz", "Storożynetz", "Storożynetz"),
        "suceava": ("Suczawa", "Suczawa", "Suczawa"),
        "vijnita": ("Wiżnitz", "Wiżnitz", "Wiżnitz"),
    }

    pre_dist_rows = []
    for dkey, cells in pre_dist_cells.items():
        u = unary_union(cells)
        n69, n80, n90 = CODE_TO_HIST_NAMES[dkey]
        s69 = d69_by_name[n69]
        s80 = d80_by_name[n80]
        s90 = d90_by_name[n90]

        tot69 = sint(s69["total"]) + (sint(cz69_parent["total"]) if dkey == "cernauti" else 0)
        tot80 = sint(s80["total"]) + (sint(cz80_parent["total"]) if dkey == "cernauti" else 0)
        tot90 = sint(s90["total"]) + (sint(cz90_parent["total"]) if dkey == "cernauti" else 0)

        rom80 = sint(s80["lang_romanian"]) + (sint(cz80_parent["lang_romanian"]) if dkey == "cernauti" else 0)
        rut80 = sint(s80["lang_ruthenian"]) + (sint(cz80_parent["lang_ruthenian"]) if dkey == "cernauti" else 0)
        evr80 = sint(s80["rel_jewish"]) + (sint(cz80_parent["rel_jewish"]) if dkey == "cernauti" else 0)

        sub_df = gdf_out[gdf_out["district_pre1893"].isin(["cernauti_urban", "cernauti_rural"] if dkey == "cernauti" else [dkey])]
        rom90 = int(sub_df["romani_1890"].sum()) + (cz90_rom if dkey == "cernauti" else 0)
        rut90 = int(sub_df["ruteni_1890"].sum()) + (cz90_rut if dkey == "cernauti" else 0)
        hut90 = int(sub_df["hutani_1890"].sum())
        evr90 = int(sub_df["evrei_1890"].sum()) + (cz90_evr if dkey == "cernauti" else 0)
        ger90 = int(sub_df["germani_1890"].sum()) + (cz90_ger_eth if dkey == "cernauti" else 0)
        pol90 = int(sub_df["poloni_1890"].sum()) + (cz90_pol if dkey == "cernauti" else 0)
        mag90 = int(sub_df["maghiari_1890"].sum()) + (cz90_mag if dkey == "cernauti" else 0)
        lip90 = int(sub_df["lipoveni_1890"].sum()) + (cz90_lip if dkey == "cernauti" else 0)

        nro, nde = PRE1893_DIST_NAMES[dkey]
        pre_dist_rows.append({
            "district_key": dkey,
            "name_ro": nro,
            "name_de": nde,
            "localities_count": int(len(sub_df)),
            "total_1869": tot69,
            "total_1880": tot80,
            "total_1890": tot90,
            "romani_1880": rom80,
            "ruteni_1880": rut80,
            "evrei_1880": evr80,
            "romani_1890": rom90,
            "ruteni_1890": rut90,
            "hutani_1890": hut90,
            "evrei_1890": evr90,
            "germani_1890": ger90,
            "poloni_1890": pol90,
            "maghiari_1890": mag90,
            "lipoveni_1890": lip90,
            "geometry": u,
        })

    gdf_pre_dists_3857 = gpd.GeoDataFrame(pre_dist_rows, crs="EPSG:3857")
    gdf_pre_dists_4326 = gdf_pre_dists_3857.to_crs("EPSG:4326")
    gdf_pre_dists_4326.to_file("data/vector/bukovina-districts-pre1893.geojson", driver="GeoJSON")
    gdf_pre_dists_4326.to_parquet("data/vector/bukovina-districts-pre1893.parquet", compression="snappy")
    print(f"Built {len(gdf_pre_dists_4326)} pre-1893 Căpitănii polygons (sum 1869={gdf_pre_dists_4326['total_1869'].sum():,}, 1880={gdf_pre_dists_4326['total_1880'].sum():,}, 1890={gdf_pre_dists_4326['total_1890'].sum():,})")

    # Extract internal pre-1893 district & subdistrict boundary lines
    ext_buf = buk_3857.exterior.buffer(350.0)
    pre_dist_bound_3857 = unary_union([g.boundary for g in gdf_pre_dists_3857.geometry]).difference(ext_buf)
    pre_dist_lines = linemerge(pre_dist_bound_3857)
    pd_segs = list(pre_dist_lines.geoms) if hasattr(pre_dist_lines, "geoms") else [pre_dist_lines]
    pd_smooth = [
        LineString(chaikin_smooth_coords(list(s.simplify(450).coords), iterations=2, closed=False))
        for s in pd_segs if s.length > 1500
    ]
    pre_internal_dist_4326 = gpd.GeoSeries(pd_smooth, crs="EPSG:3857").to_crs("EPSG:4326")

    pre_sub_polys = [unary_union(cells) for cells in pre_sub_cells.values()]
    pre_sub_bound_3857 = unary_union([g.boundary for g in pre_sub_polys]).difference(ext_buf).difference(pre_dist_bound_3857.buffer(350.0))
    pre_sub_lines = linemerge(pre_sub_bound_3857)
    ps_segs = list(pre_sub_lines.geoms) if hasattr(pre_sub_lines, "geoms") else ([pre_sub_lines] if not pre_sub_lines.is_empty else [])
    ps_smooth = [
        LineString(chaikin_smooth_coords(list(s.simplify(450).coords), iterations=2, closed=False))
        for s in ps_segs if s.length > 1500
    ]
    pre_internal_sub_4326 = gpd.GeoSeries(ps_smooth, crs="EPSG:3857").to_crs("EPSG:4326")

    # Append pre-1893 border lines to bukovina-borders-1910.geojson (dropping old pre1893 rows if re-running)
    gdf_borders_base = gpd.read_file("data/vector/bukovina-borders-1910.geojson")
    gdf_borders_base = gdf_borders_base[~gdf_borders_base["border_class"].isin(["district_pre1893", "subdistrict_pre1893"])]
    extra_border_rows = []
    for g_line in pre_internal_dist_4326:
        extra_border_rows.append({"border_class": "district_pre1893", "name_ro": "Hotarul Capitănatelor (1869–1890)", "name_de": "Grenze der Bezirke (1869–1890)", "geometry": g_line})
    for g_line in pre_internal_sub_4326:
        extra_border_rows.append({"border_class": "subdistrict_pre1893", "name_ro": "Hotarul Judecătoriilor (1869–1890)", "name_de": "Grenze der Gerichtsbezirke (1869–1890)", "geometry": g_line})

    gdf_borders_merged = gpd.GeoDataFrame(
        list(gdf_borders_base.to_dict("records")) + extra_border_rows, crs="EPSG:4326"
    )
    gdf_borders_merged.to_file("data/vector/bukovina-borders-1910.geojson", driver="GeoJSON")
    gdf_borders_merged.to_parquet("data/vector/bukovina-borders-1910.parquet", compression="snappy")
    print(f"Updated borders dataset: {len(gdf_borders_merged)} features (added {len(extra_border_rows)} pre-1893 boundary segments)")

    # 3. Rebuild PMTiles & public/data exports via build_vector_tiles_and_parquet + pre1893 layer!
    from build_vector_tiles_and_parquet import (
        build_neatline_polygon,
        build_graticule_gdf,
        build_rivers_gdf,
        build_railways_and_ext_borders,
        build_neighbor_labels_gdf,
    )

    os.makedirs("public/data", exist_ok=True)
    neatline_poly = build_neatline_polygon()
    gdf_neatline = gpd.GeoDataFrame([{"id": "neatline", "geometry": neatline_poly}], crs="EPSG:4326")
    halo_3857 = buk_3857.buffer(2900.0).difference(buk_3857)
    gdf_halo = gpd.GeoDataFrame([{"id": "bukovina_halo", "geometry": halo_3857}], crs="EPSG:3857").to_crs("EPSG:4326")
    gdf_halo["geometry"] = gdf_halo.geometry.intersection(neatline_poly)

    gdf_dists_1910 = gpd.read_file("data/vector/bukovina-districts-1910.geojson")
    gdf_graticule = build_graticule_gdf()
    gdf_rivers = build_rivers_gdf(neatline_poly)
    gdf_rail, ext_stubs = build_railways_and_ext_borders(neatline_poly, gdf_buk_4326.geometry.iloc[0])
    gdf_borders_pm = gpd.GeoDataFrame(
        list(gdf_borders_merged.to_dict("records")) + ext_stubs, crs="EPSG:4326"
    )
    gdf_neighbors = build_neighbor_labels_gdf()

    gpkg_path = os.path.join(SCRATCH, "bukovina_1910_all.gpkg")
    if os.path.exists(gpkg_path):
        os.remove(gpkg_path)

    layers = {
        "neatline": gdf_neatline,
        "bukovina_outline": gdf_buk_4326,
        "bukovina_halo": gdf_halo,
        "bukovina_districts": gdf_dists_1910,
        "bukovina_districts_pre1893": gdf_pre_dists_4326,
        "borders": gdf_borders_pm,
        "graticule": gdf_graticule,
        "rivers": gdf_rivers,
        "railways": gdf_rail,
        "neighbor_labels": gdf_neighbors,
        "localities": gdf_out,
    }
    for lname, g_layer in layers.items():
        g_layer.to_file(gpkg_path, layer=lname, driver="GPKG")
        print(f"  PMTiles source layer '{lname}': {len(g_layer)} features")

    pmtiles_path = "public/data/bukovina-1910.pmtiles"
    if os.path.exists(pmtiles_path):
        os.remove(pmtiles_path)
    subprocess.run([
        "ogr2ogr", "-f", "PMTiles",
        "-dsco", "MINZOOM=5",
        "-dsco", "MAXZOOM=13",
        "-dsco", "NAME=Bukovina 1869-1910 Historical & Ethnographic Vector Layers",
        "-dsco", "DESCRIPTION=Ion I. Nistor 1910 + 1869, 1880, 1890, 1900 Austrian Censuses",
        pmtiles_path, gpkg_path,
    ], check=True)
    print(f"Generated {pmtiles_path} ({os.path.getsize(pmtiles_path)/1024:.1f} KB)")

    # Copy Parquet, CSV, GeoJSON, and GPKG to public/data/
    shutil.copyfile("data/bukovina-localities-enriched.parquet", "public/data/localities.parquet")
    shutil.copyfile("data/vector/bukovina-districts-1910.parquet", "public/data/districts.parquet")
    shutil.copyfile("data/vector/bukovina-districts-pre1893.parquet", "public/data/districts-pre1893.parquet")
    shutil.copyfile("data/vector/bukovina-borders-1910.parquet", "public/data/borders.parquet")
    shutil.copyfile("data/bukovina-1910.csv", "public/data/bukovina-1910-recensamant.csv")
    shutil.copyfile("data/bukovina-1900.csv", "public/data/bukovina-1900-recensamant.csv")
    shutil.copyfile("data/bukovina-1890.csv", "public/data/bukovina-1890-recensamant.csv")
    shutil.copyfile("data/bukovina-1880.csv", "public/data/bukovina-1880-recensamant.csv")
    shutil.copyfile("data/bukovina-1869.csv", "public/data/bukovina-1869-recensamant.csv")
    shutil.copyfile("data/bukovina-longitudinal-1869-1910.csv", "public/data/bukovina-1869-1910-longitudinal.csv")
    shutil.copyfile("data/bukovina-localities-enriched.geojson", "public/data/bukovina-localities-enriched.geojson")

    drop_json = [c for c in gdf_out.columns if c == "geometry" or c.startswith("cernauti_metro_")]
    gdf_out.drop(columns=drop_json).to_csv("public/data/bukovina-1900-1910-unificat.csv", index=False, encoding="utf-8-sig")

    # Update EPSG:4326 GeoPackages
    gpkg_exports = {
        "public/data/bukovina-localities-1900-1910.gpkg": [("localities", gdf_out)],
        "public/data/bukovina-districts-1910.gpkg": [
            ("bukovina_districts_1910", gdf_dists_1910),
            ("bukovina_districts_pre1893", gdf_pre_dists_4326),
        ],
        "public/data/bukovina-borders-1910.gpkg": [("borders", gdf_borders_pm)],
        "public/data/bukovina-1900-1910-complet.gpkg": [
            ("localities", gdf_out),
            ("bukovina_districts", gdf_dists_1910),
            ("bukovina_districts_pre1893", gdf_pre_dists_4326),
            ("bukovina_outline", gdf_buk_4326),
            ("borders", gdf_borders_pm),
            ("rivers", gdf_rivers),
            ("railways", gdf_rail),
            ("graticule", gdf_graticule),
        ],
    }
    for out_gpkg, llist in gpkg_exports.items():
        if os.path.exists(out_gpkg):
            os.remove(out_gpkg)
        for lname, g_4326 in llist:
            g_4326.to_crs("EPSG:4326").to_file(out_gpkg, layer=lname, driver="GPKG")

    # Save verified Crownland & Pre-1893 District Series JSON for instant UI charts
    land80 = next(r for r in r1880 if r["level"] == "sum_land")
    land90 = next(r for r in r1890 if r["level"] == "sum_land")
    hist_series = {
        "crownland": [
            {
                "year": 1869,
                "total": 511965,
                "houses": 97889,
                "cernauti_metro": sint(cz69_parent["total"]),
                "has_ethnic": False,
            },
            {
                "year": 1880,
                "total": sint(land80["total"]),
                "houses": sint(land80["houses"]),
                "cernauti_metro": sint(cz80_parent["total"]),
                "has_ethnic": True,
                "partial_localities_note": True,
                "romani": sint(land80["lang_romanian"]),
                "ruteni_all": sint(land80["lang_ruthenian"]),
                "evrei": sint(land80["rel_jewish"]),
                "germani": sint(land80["lang_german"]) - sint(land80["rel_jewish"]),
                "altii_pol_mag": sint(land80["lang_other"]) + (sint(land80["total"]) - (sint(land80["lang_german"]) + sint(land80["lang_ruthenian"]) + sint(land80["lang_romanian"]) + sint(land80["lang_other"]))),
            },
            {
                "year": 1890,
                "total": sint(land90["total"]),
                "houses": sint(land90["houses"]),
                "cernauti_metro": sint(cz90_parent["total"]),
                "has_ethnic": True,
                "romani": int(gdf_out["romani_1890"].sum()) + cz90_rom,
                "ruteni": int(gdf_out["ruteni_1890"].sum()) + cz90_rut,
                "hutani": int(gdf_out["hutani_1890"].sum()),
                "evrei": int(gdf_out["evrei_1890"].sum()) + cz90_evr,
                "germani": int(gdf_out["germani_1890"].sum()) + cz90_ger_eth,
                "poloni": int(gdf_out["poloni_1890"].sum()) + cz90_pol,
                "maghiari": int(gdf_out["maghiari_1890"].sum()) + cz90_mag,
                "lipoveni": int(gdf_out["lipoveni_1890"].sum()) + cz90_lip,
            },
            {
                "year": 1900,
                "total": int(gdf_out["total_1900"].sum()),
                "houses": int(gdf_out["houses_1900"].sum()),
                "cernauti_metro": int(gdf_out[gdf_out["district_code"] == "cernauti_urban"]["total_1900"].sum()),
                "has_ethnic": True,
                "romani": int(gdf_out["romani_1900"].sum()),
                "ruteni": int(gdf_out["ruteni_1900"].sum()),
                "hutani": int(gdf_out["hutani_1900"].sum()),
                "evrei": int(gdf_out["evrei_1900"].sum()),
                "germani": int(gdf_out["germani_1900"].sum()),
                "poloni": int(gdf_out["poloni_1900"].sum()),
                "maghiari": int(gdf_out["maghiari_1900"].sum()),
                "lipoveni": int(gdf_out["lipoveni_1900"].sum()),
            },
            {
                "year": 1910,
                "total": int(gdf_out["total_1910"].sum()),
                "houses": None,
                "cernauti_metro": int(gdf_out[gdf_out["district_code"] == "cernauti_urban"]["total_1910"].sum()),
                "has_ethnic": True,
                "romani": int(gdf_out["romani_1910"].sum()),
                "ruteni": int(gdf_out["ruteni_1910"].sum()),
                "hutani": int(gdf_out["hutani_1910"].sum()),
                "evrei": int(gdf_out["evrei_1910"].sum()),
                "germani": int(gdf_out["germani_1910"].sum()),
                "poloni": int(gdf_out["poloni_1910"].sum()),
                "maghiari": int(gdf_out["maghiari_1910"].sum()),
                "lipoveni": int(gdf_out["lipoveni_1910"].sum()),
            },
        ],
        "districts_pre1893": [
            {k: v for k, v in rec.items() if k != "geometry"}
            for rec in pre_dist_rows
        ],
    }
    with open("public/data/historical-series.json", "w", encoding="utf-8") as f:
        json.dump(hist_series, f, indent=2, ensure_ascii=False)
    print("Saved public/data/historical-series.json!")


if __name__ == "__main__":
    main()
