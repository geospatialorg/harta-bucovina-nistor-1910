#!/usr/bin/env python3
"""
Master enrichment & cloud-native vector rebuild for the 8-census longitudinal edition
(1869 · 1880 · 1890 · 1900 · 1910 · 1919 · 1930 · 1941) of Ion I. Nistor's Ethnographic Map of Bukovina:
  1. Enriches `data/bukovina-localities-enriched.parquet` (SNAPPY) & `.geojson` across all 8 censuses.
  2. Dissolves Voronoi commune basins into:
     - 8 pre-1893 Căpitănii (`bukovina_districts_pre1893`) & 16 Judecătorii (`district_pre1893`, `subdistrict_pre1893`)
     - 5 interwar Județe (`bukovina_districts_interwar`) & 16 Plăși (`district_interwar`, `subdistrict_interwar`)
  3. Rebuilds `public/data/bukovina-1910.pmtiles`, `public/data/localities.parquet`, `districts.parquet`,
     `districts-pre1893.parquet`, `districts-interwar.parquet`, `borders.parquet` (all SNAPPY),
     `public/data/historical-series.json`, EPSG:4326 `.gpkg` archives, and CC BY 4.0 CSVs.
"""

import csv
import json
import os
import re
import shutil
import subprocess
import geopandas as gpd
import pandas as pd
from shapely.geometry import LineString
from shapely.ops import linemerge, unary_union, voronoi_diagram

from build_1910_census import HUTSUL_LOCALITIES
from build_longitudinal_1869_1910 import match_year_to_1910, sint
from build_longitudinal_1869_1941 import (
    COUNTY_NAME_TO_CODE,
    INTERWAR_COUNTY_NAMES,
    MAP_1930,
    MAP_1941,
    MERGED_META_1930,
    MERGED_STATUS_1941,
    URBAN_GEO_PLASA_1930,
    compute_1930_eth_and_lang,
    get_1919_houses,
    match_1919_to_1910,
    prepare_1930_and_1941,
)
from extract_boundaries import chaikin_smooth_coords
from multilingual_toponyms import FROZEN_TOPONYMS_JSON, compute_locality_multilingual_names, localize_river_row
from update_all_datasets_1869_1910 import DIST_1890_TO_CODE, PRE1893_DIST_NAMES, dominant_group_from_dict

SCRATCH = "/Users/vasilecraciunescu/.gemini/antigravity/brain/c8d666d7-12a7-4192-b21c-c5937c036ec7/scratch"


def extract_smooth_lines(polys_3857, exclude_buf_3857):
    bound = unary_union([g.boundary for g in polys_3857]).difference(exclude_buf_3857)
    merged = linemerge(bound)
    segs = list(merged.geoms) if hasattr(merged, "geoms") else ([merged] if not merged.is_empty else [])
    smooth = [
        LineString(chaikin_smooth_coords(list(s.simplify(450).coords), iterations=2, closed=False))
        for s in segs if s.length > 1500
    ]
    return bound, gpd.GeoSeries(smooth, crs="EPSG:3857").to_crs("EPSG:4326")


def main():
    # First run 8-census longitudinal CSV builder so `data/bukovina-longitudinal-1869-1941.csv` is fresh
    import build_longitudinal_1869_1941
    build_longitudinal_1869_1941.main()

    with open("data/bukovina-1910.csv", encoding="utf-8") as f:
        r1910 = list(csv.DictReader(f))
    with open("data/bukovina-1869.csv", encoding="utf-8") as f:
        r1869 = list(csv.DictReader(f))
    with open("data/bukovina-1880.csv", encoding="utf-8") as f:
        r1880 = list(csv.DictReader(f))
    with open("data/bukovina-1890.csv", encoding="utf-8") as f:
        r1890 = list(csv.DictReader(f))
    with open("data/bukovina-1919.csv", encoding="utf-8") as f:
        r1919 = list(csv.DictReader(f))
    with open("data/bukovina-1930.csv", encoding="utf-8") as f:
        r1930 = list(csv.DictReader(f))
    with open("data/bukovina-1941.csv", encoding="utf-8") as f:
        r1941 = list(csv.DictReader(f))

    res69, un69, _, _ = match_year_to_1910(1869, r1869, r1910)
    res80, un80, _, _ = match_year_to_1910(1880, r1880, r1910)
    res90, un90, _, _ = match_year_to_1910(1890, r1890, r1910)
    res19 = match_1919_to_1910(r1919, r1910)
    idx30, idx41 = prepare_1930_and_1941(r1930, r1941)

    gdf = gpd.read_parquet("data/bukovina-localities-enriched.parquet")
    assert len(gdf) == 341

    cz69_parent = next(r for r in r1869 if r["district"].startswith("Stadt") and r["level"] == "gemeinde")
    cz80_parent = next(r for r in r1880 if r["district"].startswith("Stadt") and r["level"] == "gemeinde")
    cz90_parent = next(r for r in r1890 if r["district"].startswith("Stadt") and r["level"] == "gemeinde")

    # Cernăuți 1919 metro (city + 5 suburbs = 91,852)
    cz19_metro = sum(
        sum(sint(x["total"]) for x in res19[r["id"]]["rows"])
        for r in r1910 if r["district_code"] == "cernauti_urban"
    )
    assert cz19_metro == 91852, f"Unexpected 1919 Cernăuți metro sum: {cz19_metro}"

    # Cernăuți 1930 & 1941 municipality (112,427 & 78,825)
    cz30_mun_row = idx30[("Cernăuți", "Municipiul Cernăuți")]
    cz30_parsed = compute_1930_eth_and_lang([cz30_mun_row])
    cz30_metro = cz30_parsed["total"]
    assert cz30_metro == 112427
    cz41_mun_row = idx41[("Cernăuți", "Cernăuți (capitala)")]
    cz41_metro = sint(cz41_mun_row["pop_1941"])
    assert cz41_metro == 78825

    cz_urb_df = gdf[gdf["district_code"] == "cernauti_urban"]
    cz_metro_lang1910 = {
        c: int(cz_urb_df[c].sum())
        for c in [
            "lang1910_romanian", "lang1910_ruthenian", "lang1910_german",
            "lang1910_polish", "lang1910_bms", "lang1910_magyar", "lang1910_other",
        ]
    }

    # Pre-1893 Cernăuți metro dicts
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
        "lang_romanian": cz90_rom, "lang_ruthenian": cz90_rut, "lang_german": cz90_ger_l,
        "lang_polish": cz90_pol, "lang_magyar": cz90_mag, "lang_bms": 0,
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
        "lang_romanian": cz80_rom, "lang_ruthenian": cz80_rut,
        "lang_german": cz80_ger_l, "lang_other": cz80_oth_l,
    }
    cz_metro_rel1880 = {
        "rel_orthodox": sint(cz80_parent["rel_orthodox"]),
        "rel_catholic_all": sint(cz80_parent["rel_catholic"]),
        "rel_jewish": cz80_evr,
        "rel_other_est": sint(cz80_parent["rel_other"]),
    }

    records_extra = []
    geo_plasa_by_id = {}

    for _, row in gdf.iterrows():
        lid = row["id"]
        dcode = row["district_code"]
        nr = int(row["nr"])
        is_hutsul = (dcode, nr) in HUTSUL_LOCALITIES
        is_cz0 = (lid == "cernauti_urban_00")

        v90 = res90[lid]["rows"]
        v80 = res80[lid]["rows"]
        v69 = res69[lid]["rows"]
        v19 = res19[lid]["rows"]

        if dcode == "cernauti_urban":
            dist_pre = "cernauti_urban"
            court_pre = "Czernowitz (Stadt)"
        else:
            raw_d90 = v90[0]["district"]
            dist_pre = DIST_1890_TO_CODE[raw_d90]
            court_pre = v90[0]["court"] or raw_d90

        # 1890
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
            l_oth_only90 = max(0, sum(sint(x["lang_other"]) for x in v90) - pol90 - mag90)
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
            has_eth90 = 1 if is_cz0 else 0
            rom90 = rut90 = hut90 = evr90 = ger90 = pol90 = mag90 = lip90 = oth90 = 0
            rut_raw90 = ger_l90 = l_oth_only90 = orth90 = cath90 = gk90 = evang90 = rel_oth90 = 0
            dom90 = "evrei" if is_cz0 else "suburb_agg"

        # 1880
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
            has_eth80 = 1 if is_cz0 else 0
            rom80 = rut80 = hut80 = evr80 = ger80 = oth_eth80 = 0
            rut_raw80 = ger_l80 = l_oth80 = orth80 = cath80 = rel_oth80 = 0

        # 1869
        st69 = res69[lid]["status"]
        has69 = 1 if len(v69) > 0 else 0
        h69 = sum(sint(x["houses"]) for x in v69) if has69 else 0
        m69 = sum(sint(x["male"]) for x in v69) if has69 else 0
        f69 = sum(sint(x["female"]) for x in v69) if has69 else 0
        t69 = sum(sint(x["total"]) for x in v69) if has69 else 0

        # 1919
        st19 = res19[lid]["status"]
        has19 = 1 if len(v19) > 0 else 0
        h19 = sum(get_1919_houses(x) for x in v19) if has19 else 0
        hh19 = sum(sint(x["households"]) for x in v19) if has19 else 0
        m19 = sum(sint(x["male"]) for x in v19) if has19 else 0
        f19 = sum(sint(x["female"]) for x in v19) if has19 else 0
        t19 = sum(sint(x["total"]) for x in v19) if has19 else 0

        # 1930
        if lid in MAP_1930:
            p0 = MAP_1930[lid][0]
            rows30 = [idx30[p] for p in MAP_1930[lid]]
            st30 = "split_post_1910" if len(rows30) > 1 else "exact_1to1"
            has30 = 1
            has_eth30 = 1
            c_interwar = COUNTY_NAME_TO_CODE[rows30[0]["county"]]
            plasa_ui = rows30[0]["plasa"].replace("Plasa ", "").strip() if rows30[0]["plasa"] else ""
            geo_plasa = plasa_ui or URBAN_GEO_PLASA_1930[p0]
            nm30 = " + ".join(re.sub(r"^(Orașul|Municipiul|Suburbana)\s+", "", x["name_ro"]) for x in rows30)
            p30 = compute_1930_eth_and_lang(rows30)
            t30 = p30["total"]
            eth30 = p30["eth"]
            lng30 = p30["lang"]
        else:
            c_interwar, geo_plasa, st30, nm30 = MERGED_META_1930[lid]
            plasa_ui = ""
            has30 = 0
            has_eth30 = 0
            t30 = 0
            eth30 = {k: 0 for k in ("romani", "ruteni", "hutani", "evrei", "germani", "poloni", "rusi", "maghiari", "romi", "altii")}
            lng30 = {k: 0 for k in ("lang1930_romanian", "lang1930_ruthenian", "lang1930_yiddish", "lang1930_german", "lang1930_polish", "lang1930_russian", "lang1930_magyar", "lang1930_other")}

        geo_plasa_by_id[lid] = f"{c_interwar}::{geo_plasa}"

        # 1941
        if lid in MAP_1941:
            rows41 = [idx41[p] for p in MAP_1941[lid]]
            st41 = "split_post_1910" if len(rows41) > 1 else "exact_1to1"
            has41 = 1
            h41 = sum(sint(x["buildings_1941"]) for x in rows41)
            t41 = sum(sint(x["pop_1941"]) for x in rows41)
            rep40 = 1 if any(str(x.get("has_asterisk", "0")).strip() == "1" for x in rows41) else 0
        else:
            st41 = MERGED_STATUS_1941[lid]
            has41 = 0
            h41 = 0
            t41 = 0
            rep40 = 0

        records_extra.append({
            "district_pre1893": dist_pre,
            "court_pre1893": court_pre,
            "county_interwar": c_interwar,
            "plasa_1930": plasa_ui,
            "name_1930_ro": nm30,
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

            "status_1919": st19,
            "has_1919": has19,
            "houses_1919": h19,
            "households_1919": hh19,
            "male_1919": m19,
            "female_1919": f19,
            "total_1919": t19,
            "cernauti_metro_1919": cz19_metro if is_cz0 else None,

            "status_1930": st30,
            "has_1930": has30,
            "has_eth_1930": has_eth30,
            "total_1930": t30,
            "romani_1930": eth30["romani"],
            "ruteni_1930": eth30["ruteni"],
            "hutani_1930": eth30["hutani"],
            "evrei_1930": eth30["evrei"],
            "germani_1930": eth30["germani"],
            "poloni_1930": eth30["poloni"],
            "rusi_1930": eth30["rusi"],
            "maghiari_1930": eth30["maghiari"],
            "romi_1930": eth30["romi"],
            "altii_1930": eth30["altii"],
            "lang1930_romanian": lng30["lang1930_romanian"],
            "lang1930_ruthenian": lng30["lang1930_ruthenian"],
            "lang1930_yiddish": lng30["lang1930_yiddish"],
            "lang1930_german": lng30["lang1930_german"],
            "lang1930_polish": lng30["lang1930_polish"],
            "lang1930_russian": lng30["lang1930_russian"],
            "lang1930_magyar": lng30["lang1930_magyar"],
            "lang1930_other": lng30["lang1930_other"],
            "cernauti_metro_1930": cz30_metro if is_cz0 else None,
            "cernauti_metro_breakdown_1930": json.dumps(cz30_parsed["eth"], ensure_ascii=False) if is_cz0 else None,
            "cernauti_metro_lang1930": json.dumps(cz30_parsed["lang"], ensure_ascii=False) if is_cz0 else None,

            "status_1941": st41,
            "has_1941": has41,
            "houses_1941": h41,
            "total_1941": t41,
            "repatriation_1940_flag": rep40,
            "cernauti_metro_1941": cz41_metro if is_cz0 else None,
        })

    extra_df = pd.DataFrame(records_extra, index=gdf.index)
    overlap = [c for c in extra_df.columns if c in gdf.columns]
    if overlap:
        gdf = gdf.drop(columns=overlap)
    geom_col = gdf["geometry"]
    gdf_no_geom = pd.concat([gdf.drop(columns=["geometry"]), extra_df], axis=1)

    # Populate verified 7-language locality toponyms & established exonyms (341/341 per language)
    topo_by_id = compute_locality_multilingual_names(gdf_no_geom, prefer_frozen=False)
    with open(FROZEN_TOPONYMS_JSON, "w", encoding="utf-8") as f:
        json.dump(topo_by_id, f, ensure_ascii=False, indent=2)
    gdf_no_geom["name_en"] = gdf_no_geom["id"].map(lambda lid: topo_by_id[lid]["name_en"])
    gdf_no_geom["name_pl"] = gdf_no_geom["id"].map(lambda lid: topo_by_id[lid]["name_pl"])
    gdf_no_geom["name_hu"] = gdf_no_geom["id"].map(lambda lid: topo_by_id[lid]["name_hu"])
    gdf_no_geom["name_modern_uk"] = gdf_no_geom["id"].map(lambda lid: topo_by_id[lid]["name_uk"])
    gdf_no_geom["name_modern_he"] = gdf_no_geom["id"].map(lambda lid: topo_by_id[lid]["name_he"])

    gdf_out = gpd.GeoDataFrame(gdf_no_geom, geometry=geom_col, crs="EPSG:4326")

    gdf_out.to_parquet("data/bukovina-localities-enriched.parquet", compression="snappy")
    gdf_out.to_file("data/bukovina-localities-enriched.geojson", driver="GeoJSON")
    print(f"Saved enriched 8-census localities: {len(gdf_out)} rows, {len(gdf_out.columns)} cols ({os.path.getsize('data/bukovina-localities-enriched.parquet')/1024:.1f} KB)")

    # 2. Dissolve Voronoi basins for BOTH pre-1893 (8 Căpitănii) AND interwar (5 Județe & 16 Plăși)!
    gdf_buk_4326 = gpd.read_file("data/vector/bukovina-outline-1910.geojson")
    buk_3857 = gdf_buk_4326.to_crs("EPSG:3857").geometry.iloc[0]
    gdf_locs_3857 = gdf_out.to_crs("EPSG:3857")

    pts_union = unary_union(list(gdf_locs_3857.geometry))
    vd = voronoi_diagram(pts_union, envelope=buk_3857.buffer(20000))

    pre_dist_cells = {}
    pre_sub_cells = {}
    iw_dist_cells = {}
    iw_sub_cells = {}

    for cell in vd.geoms:
        clipped = cell.intersection(buk_3857)
        if clipped.is_empty:
            continue
        idx_loc = gdf_locs_3857.geometry.distance(cell.representative_point()).idxmin()
        rloc = gdf_locs_3857.iloc[idx_loc]
        lid = rloc["id"]

        # Pre-1893
        dp = rloc["district_pre1893"]
        dkey_pre = "cernauti" if dp in ("cernauti_urban", "cernauti_rural") else dp
        pre_dist_cells.setdefault(dkey_pre, []).append(clipped)
        ckey_pre = f"{dkey_pre}::{rloc['court_pre1893'] if dp != 'cernauti_urban' else 'Czernowitz'}"
        pre_sub_cells.setdefault(ckey_pre, []).append(clipped)

        # Interwar (1930–1941)
        dkey_iw = rloc["county_interwar"]
        iw_dist_cells.setdefault(dkey_iw, []).append(clipped)
        iw_sub_cells.setdefault(geo_plasa_by_id[lid], []).append(clipped)

    # 2a. Pre-1893 District Polygons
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
        s69, s80, s90 = d69_by_name[n69], d80_by_name[n80], d90_by_name[n90]
        tot69 = sint(s69["total"]) + (sint(cz69_parent["total"]) if dkey == "cernauti" else 0)
        tot80 = sint(s80["total"]) + (sint(cz80_parent["total"]) if dkey == "cernauti" else 0)
        tot90 = sint(s90["total"]) + (sint(cz90_parent["total"]) if dkey == "cernauti" else 0)
        rom80 = sint(s80["lang_romanian"]) + (sint(cz80_parent["lang_romanian"]) if dkey == "cernauti" else 0)
        rut80 = sint(s80["lang_ruthenian"]) + (sint(cz80_parent["lang_ruthenian"]) if dkey == "cernauti" else 0)
        evr80 = sint(s80["rel_jewish"]) + (sint(cz80_parent["rel_jewish"]) if dkey == "cernauti" else 0)
        sub_df = gdf_out[gdf_out["district_pre1893"].isin(["cernauti_urban", "cernauti_rural"] if dkey == "cernauti" else [dkey])]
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
            "romani_1890": int(sub_df["romani_1890"].sum()) + (cz90_rom if dkey == "cernauti" else 0),
            "ruteni_1890": int(sub_df["ruteni_1890"].sum()) + (cz90_rut if dkey == "cernauti" else 0),
            "hutani_1890": int(sub_df["hutani_1890"].sum()),
            "evrei_1890": int(sub_df["evrei_1890"].sum()) + (cz90_evr if dkey == "cernauti" else 0),
            "germani_1890": int(sub_df["germani_1890"].sum()) + (cz90_ger_eth if dkey == "cernauti" else 0),
            "poloni_1890": int(sub_df["poloni_1890"].sum()) + (cz90_pol if dkey == "cernauti" else 0),
            "maghiari_1890": int(sub_df["maghiari_1890"].sum()) + (cz90_mag if dkey == "cernauti" else 0),
            "lipoveni_1890": int(sub_df["lipoveni_1890"].sum()) + (cz90_lip if dkey == "cernauti" else 0),
            "geometry": u,
        })

    gdf_pre_dists_3857 = gpd.GeoDataFrame(pre_dist_rows, crs="EPSG:3857")
    gdf_pre_dists_4326 = gdf_pre_dists_3857.to_crs("EPSG:4326")
    gdf_pre_dists_4326.to_file("data/vector/bukovina-districts-pre1893.geojson", driver="GeoJSON")
    gdf_pre_dists_4326.to_parquet("data/vector/bukovina-districts-pre1893.parquet", compression="snappy")

    # 2b. Interwar County Polygons (5 Județe: official county totals + Duchy-territory sums)
    sum30_by_code = {COUNTY_NAME_TO_CODE[r["county"]]: r for r in r1930 if r["level"] == "sum_county"}
    sum41_by_code = {COUNTY_NAME_TO_CODE[r["county"]]: r for r in r1941 if r["level"] == "sum_county"}
    # Compute Lipovan-reunited rusi_1930 across all official unit rows of each county!
    unit30_by_code = {}
    for _, rc in idx30.items():
        unit30_by_code.setdefault(COUNTY_NAME_TO_CODE[rc["county"]], []).append(rc)

    iw_dist_rows = []
    for dkey, cells in iw_dist_cells.items():
        u = unary_union(cells)
        s30 = sum30_by_code[dkey]
        s41 = sum41_by_code[dkey]
        c30_parsed = compute_1930_eth_and_lang(unit30_by_code[dkey])
        assert c30_parsed["total"] == sint(s30["total"]), f"County {dkey} mismatch: {c30_parsed['total']} vs {s30['total']}"
        sub_df = gdf_out[gdf_out["county_interwar"] == dkey]
        nro, nde = INTERWAR_COUNTY_NAMES[dkey]
        iw_dist_rows.append({
            "district_key": dkey,
            "name_ro": nro,
            "name_de": nde,
            "localities_count": int(len(sub_df)),
            "total_1930": sint(s30["total"]),
            "total_1941": sint(s41["pop_1941"]),
            "houses_1941": sint(s41["buildings_1941"]),
            "duchy_1930": int(sub_df["total_1930"].sum()),
            "duchy_1941": int(sub_df["total_1941"].sum()),
            "romani_1930": c30_parsed["eth"]["romani"],
            "ruteni_1930": c30_parsed["eth"]["ruteni"],
            "hutani_1930": c30_parsed["eth"]["hutani"],
            "evrei_1930": c30_parsed["eth"]["evrei"],
            "germani_1930": c30_parsed["eth"]["germani"],
            "poloni_1930": c30_parsed["eth"]["poloni"],
            "rusi_1930": c30_parsed["eth"]["rusi"],
            "maghiari_1930": c30_parsed["eth"]["maghiari"],
            "romi_1930": c30_parsed["eth"]["romi"],
            "altii_1930": c30_parsed["eth"]["altii"],
            "geometry": u,
        })

    gdf_iw_dists_3857 = gpd.GeoDataFrame(iw_dist_rows, crs="EPSG:3857")
    gdf_iw_dists_4326 = gdf_iw_dists_3857.to_crs("EPSG:4326")
    gdf_iw_dists_4326.to_file("data/vector/bukovina-districts-interwar.geojson", driver="GeoJSON")
    gdf_iw_dists_4326.to_parquet("data/vector/bukovina-districts-interwar.parquet", compression="snappy")
    print(f"Built {len(gdf_iw_dists_4326)} interwar Județe polygons (1930={gdf_iw_dists_4326['total_1930'].sum():,}, 1941={gdf_iw_dists_4326['total_1941'].sum():,})")

    # 2c. Internal boundary lines (pre1893 + interwar)
    ext_buf = buk_3857.exterior.buffer(350.0)
    pre_dist_bound_3857, pre_internal_dist_4326 = extract_smooth_lines(list(gdf_pre_dists_3857.geometry), ext_buf)
    _, pre_internal_sub_4326 = extract_smooth_lines(
        [unary_union(c) for c in pre_sub_cells.values()],
        ext_buf.union(pre_dist_bound_3857.buffer(350.0)),
    )

    iw_dist_bound_3857, iw_internal_dist_4326 = extract_smooth_lines(list(gdf_iw_dists_3857.geometry), ext_buf)
    _, iw_internal_sub_4326 = extract_smooth_lines(
        [unary_union(c) for c in iw_sub_cells.values()],
        ext_buf.union(iw_dist_bound_3857.buffer(350.0)),
    )

    gdf_borders_base = gpd.read_file("data/vector/bukovina-borders-1910.geojson")
    gdf_borders_base = gdf_borders_base[~gdf_borders_base["border_class"].isin([
        "district_pre1893", "subdistrict_pre1893", "district_interwar", "subdistrict_interwar",
    ])]
    extra_border_rows = []
    for g_line in pre_internal_dist_4326:
        extra_border_rows.append({"border_class": "district_pre1893", "name_ro": "Hotarul Capitănatelor (1869–1890)", "name_de": "Grenze der Bezirke (1869–1890)", "geometry": g_line})
    for g_line in pre_internal_sub_4326:
        extra_border_rows.append({"border_class": "subdistrict_pre1893", "name_ro": "Hotarul Judecătoriilor (1869–1890)", "name_de": "Grenze der Gerichtsbezirke (1869–1890)", "geometry": g_line})
    for g_line in iw_internal_dist_4326:
        extra_border_rows.append({"border_class": "district_interwar", "name_ro": "Hotarul Județelor (1925–1941)", "name_de": "Grenze der Kreise (1925–1941)", "geometry": g_line})
    for g_line in iw_internal_sub_4326:
        extra_border_rows.append({"border_class": "subdistrict_interwar", "name_ro": "Hotarul Plășilor (1930–1941)", "name_de": "Grenze der Stuhlbezirke / Plăși (1930–1941)", "geometry": g_line})

    gdf_borders_merged = gpd.GeoDataFrame(
        list(gdf_borders_base.to_dict("records")) + extra_border_rows, crs="EPSG:4326"
    )
    gdf_borders_merged.to_file("data/vector/bukovina-borders-1910.geojson", driver="GeoJSON")
    gdf_borders_merged.to_parquet("data/vector/bukovina-borders-1910.parquet", compression="snappy")
    print(f"Updated borders dataset: {len(gdf_borders_merged)} features (incl. pre-1893 & interwar regimes)")

    # 3. Rebuild PMTiles & public/data exports
    from build_vector_tiles_and_parquet import (
        build_graticule_gdf,
        build_neatline_polygon,
        build_neighbor_labels_gdf,
        build_railways_and_ext_borders,
        build_rivers_gdf,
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
    river_loc_tuples = [
        localize_river_row(r_ro, r_de)
        for r_ro, r_de in zip(gdf_rivers["name_ro"], gdf_rivers["name_de"])
    ]
    gdf_rivers["name_ro"] = [t[0] for t in river_loc_tuples]
    gdf_rivers["name_de"] = [t[1] for t in river_loc_tuples]
    gdf_rivers["name_en"] = [t[2] for t in river_loc_tuples]
    gdf_rivers["name_pl"] = [t[3] for t in river_loc_tuples]
    gdf_rivers["name_uk"] = [t[4] for t in river_loc_tuples]
    gdf_rivers["name_hu"] = [t[5] for t in river_loc_tuples]
    gdf_rivers["name_he"] = [t[6] for t in river_loc_tuples]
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
        "bukovina_districts_interwar": gdf_iw_dists_4326,
        "borders": gdf_borders_pm,
        "graticule": gdf_graticule,
        "rivers": gdf_rivers,
        "railways": gdf_rail,
        "neighbor_labels": gdf_neighbors,
        "localities": gdf_out,
    }
    relief_gpkg = "data/vector/bukovina-relief.gpkg"
    if os.path.exists(relief_gpkg):
        for rlayer in ("hypsometry", "contours", "peaks"):
            layers[rlayer] = gpd.read_file(relief_gpkg, layer=rlayer)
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
        "-dsco", "NAME=Bukovina 1869-1941 Historical & Ethnographic Vector Layers",
        "-dsco", "DESCRIPTION=Ion I. Nistor 1910 + 1869, 1880, 1890, 1900, 1919, 1930, 1941 Censuses",
        pmtiles_path, gpkg_path,
    ], check=True)
    print(f"Generated {pmtiles_path} ({os.path.getsize(pmtiles_path)/1024:.1f} KB)")

    # Ensure districts.parquet is SNAPPY too
    gdf_dists_1910.to_parquet("data/vector/bukovina-districts-1910.parquet", compression="snappy")

    shutil.copyfile("data/bukovina-localities-enriched.parquet", "public/data/localities.parquet")
    shutil.copyfile("data/vector/bukovina-districts-1910.parquet", "public/data/districts.parquet")
    shutil.copyfile("data/vector/bukovina-districts-pre1893.parquet", "public/data/districts-pre1893.parquet")
    shutil.copyfile("data/vector/bukovina-districts-interwar.parquet", "public/data/districts-interwar.parquet")
    shutil.copyfile("data/vector/bukovina-borders-1910.parquet", "public/data/borders.parquet")

    shutil.copyfile("data/bukovina-1941.csv", "public/data/bukovina-1941-recensamant.csv")
    shutil.copyfile("data/bukovina-1930.csv", "public/data/bukovina-1930-recensamant.csv")
    shutil.copyfile("data/bukovina-1919.csv", "public/data/bukovina-1919-recensamant.csv")
    shutil.copyfile("data/bukovina-1910.csv", "public/data/bukovina-1910-recensamant.csv")
    shutil.copyfile("data/bukovina-1900.csv", "public/data/bukovina-1900-recensamant.csv")
    shutil.copyfile("data/bukovina-1890.csv", "public/data/bukovina-1890-recensamant.csv")
    shutil.copyfile("data/bukovina-1880.csv", "public/data/bukovina-1880-recensamant.csv")
    shutil.copyfile("data/bukovina-1869.csv", "public/data/bukovina-1869-recensamant.csv")
    shutil.copyfile("data/bukovina-longitudinal-1869-1941.csv", "public/data/bukovina-1869-1941-longitudinal.csv")
    shutil.copyfile("data/bukovina-localities-enriched.geojson", "public/data/bukovina-localities-enriched.geojson")

    drop_json = [c for c in gdf_out.columns if c == "geometry" or c.startswith("cernauti_metro_")]
    gdf_out.drop(columns=drop_json).to_csv("public/data/bukovina-1900-1910-unificat.csv", index=False, encoding="utf-8-sig")

    gpkg_exports = {
        "public/data/bukovina-localities-1900-1910.gpkg": [("localities", gdf_out)],
        "public/data/bukovina-rivers-railways-osm.gpkg": [
            ("rivers", gdf_rivers),
            ("railways", gdf_rail),
        ],
        "public/data/bukovina-districts-1910.gpkg": [
            ("bukovina_districts_1910", gdf_dists_1910),
            ("bukovina_districts_pre1893", gdf_pre_dists_4326),
            ("bukovina_districts_interwar", gdf_iw_dists_4326),
        ],
        "public/data/bukovina-borders-1910.gpkg": [("borders", gdf_borders_pm)],
        "public/data/bukovina-1900-1910-complet.gpkg": [
            ("localities", gdf_out),
            ("bukovina_districts", gdf_dists_1910),
            ("bukovina_districts_pre1893", gdf_pre_dists_4326),
            ("bukovina_districts_interwar", gdf_iw_dists_4326),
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

    # 4. Save 8-census `historical-series.json`
    land80 = next(r for r in r1880 if r["level"] == "sum_land")
    land90 = next(r for r in r1890 if r["level"] == "sum_land")
    all30_parsed = compute_1930_eth_and_lang(list(idx30.values()))
    assert all30_parsed["total"] == 853009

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
                "altii_pol_mag": sint(land80["lang_other"]) + (
                    sint(land80["total"]) - (
                        sint(land80["lang_german"]) + sint(land80["lang_ruthenian"])
                        + sint(land80["lang_romanian"]) + sint(land80["lang_other"])
                    )
                ),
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
            {
                "year": 1919,
                "total": 811721,
                "houses": 159489,
                "households": 178971,
                "cernauti_metro": cz19_metro,
                "has_ethnic": False,
            },
            {
                "year": 1930,
                "total": 853009,
                "duchy_total": int(gdf_out["total_1930"].sum()),
                "houses": None,
                "cernauti_metro": cz30_metro,
                "has_ethnic": True,
                **all30_parsed["eth"],
                **all30_parsed["lang"],
            },
            {
                "year": 1941,
                "total": 794858,
                "duchy_total": int(gdf_out["total_1941"].sum()),
                "houses": 203572,
                "cernauti_metro": cz41_metro,
                "has_ethnic": False,
            },
        ],
        "districts_pre1893": [
            {k: v for k, v in rec.items() if k != "geometry"}
            for rec in pre_dist_rows
        ],
        "districts_interwar": [
            {k: v for k, v in rec.items() if k != "geometry"}
            for rec in iw_dist_rows
        ],
    }
    with open("public/data/historical-series.json", "w", encoding="utf-8") as f:
        json.dump(hist_series, f, indent=2, ensure_ascii=False)
    print("Saved 8-census public/data/historical-series.json!")


if __name__ == "__main__":
    main()
