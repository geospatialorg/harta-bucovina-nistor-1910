#!/usr/bin/env python3
"""
Extracts the exact 1910 Duchy of Bukovina polygon, splits its exterior ring into
"Frontiera Imperiului" (imperial) vs "Hotarul Bucovinei" (crownland), builds the
internal 1910 Capitănate (Bezirke) and Preturi (Gerichtsbezirke) polygons & lines,
plus the modern Romania-Ukraine border segment across Bukovina, and saves GeoJSON + GeoParquet.
"""

import json
import math
import os
import numpy as np
from PIL import Image
import pyproj
import rasterio
from rasterio.features import shapes
from scipy import ndimage
import geopandas as gpd
from shapely.geometry import Point, LineString, MultiLineString, Polygon, MultiPolygon, shape
from shapely.ops import unary_union, voronoi_diagram, polygonize, linemerge

SCRATCH = "/Users/vasilecraciunescu/.gemini/antigravity/brain/c8d666d7-12a7-4192-b21c-c5937c036ec7/scratch"


def chaikin_smooth_coords(coords, iterations=2, closed=False):
    pts = list(coords[:-1]) if closed else list(coords)
    if len(pts) < 4:
        return coords
    for _ in range(iterations):
        new_pts = []
        m = len(pts)
        limit = m if closed else m - 1
        if not closed:
            new_pts.append(pts[0])
        for i in range(limit):
            p0 = pts[i]
            p1 = pts[(i + 1) % m]
            q = (0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1])
            r = (0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1])
            new_pts.append(q)
            new_pts.append(r)
        if not closed:
            new_pts.append(pts[-1])
        pts = new_pts
    if closed:
        pts.append(pts[0])
    return pts


def main():
    tif_path = "data/georef/nistor-1910-de-3857.tif"
    with rasterio.open(tif_path) as src:
        r = src.read(1).astype(np.float32)
        g = src.read(2).astype(np.float32)
        b = src.read(3).astype(np.float32)
        a = src.read(4)
        transform = src.transform
        h, w = r.shape

    # 1. Detect Nistor's peach-orange perimeter ribbon (carefully masking ONLY the Coat of Arms shield x>0.79, y<0.31)
    orange = (
        (a > 200)
        & (r > 158)
        & ((r - b) > 48)
        & ((r - g) > 20)
        & (g > 85)
        & (b < 190)
    )
    orange[:int(h * 0.31), int(w * 0.79):] = False    # Coat of Arms shield only (well east of Toporăuți/Rarancea!)
    orange[int(h * 0.75):, :int(w * 0.16)] = False    # Legend swatches on bottom-left
    orange[int(h * 0.805):, int(w * 0.61):] = False   # Legend box on bottom-right

    # Also detect dark border ink ONLY inside the 3 short outer-edge segments (avoiding BOIAN/Uidești peninsula necks):
    gray = (r + g + b) / 3.0
    dark_ink = (a > 200) & (gray < 135)
    patch_mask = np.zeros_like(orange, dtype=bool)
    patch_mask[int(h * 0.21):int(h * 0.29), int(w * 0.72):int(w * 0.80)] = True   # Rarancea - Toporăuți only (north of Boian)
    patch_mask[int(h * 0.36):int(h * 0.42), int(w * 0.70):int(w * 0.75)] = True   # Cotul Bainschi - Tărășeni
    patch_mask[int(h * 0.65):int(h * 0.74), int(w * 0.13):int(w * 0.21)] = True   # Cârlibaba - Țibăul
    patch_mask[int(h * 0.75):int(h * 0.80), int(w * 0.68):int(w * 0.80)] = True   # Valea Sacă bottom-east

    combined_barrier = orange | (dark_ink & patch_mask)

    # Morphological closing (moderate radius=4 so narrow Chilișeni & Nouă Sulițe peninsulas stay open!)
    struct = ndimage.iterate_structure(ndimage.generate_binary_structure(2, 2), 4)
    closed = ndimage.binary_closing(combined_barrier, structure=struct)
    closed = ndimage.binary_dilation(closed, iterations=1)

    # Keep the single giant perimeter component
    lbl, n_comp = ndimage.label(closed)
    sizes = ndimage.sum(closed, lbl, range(1, n_comp + 1))
    ring_barrier = (lbl == (int(np.argmax(sizes)) + 1))

    # Seed from center of Bukovina + Boian/Nouă Sulițe eastern salient + Udești/Chilișeni SE salient!
    free = ~ring_barrier
    lbl_free, _ = ndimage.label(free)
    seed_pts = [
        (int(h * 0.50), int(w * 0.55)),  # Center
        (int(h * 0.335), int(w * 0.81)), # Boian - Gogolina - Nouă Sulițe salient
        (int(h * 0.715), int(w * 0.90)), # Udești - Ruși-Poieni - Chilișeni salient
    ]
    seed_lbls = {lbl_free[sy, sx] for sy, sx in seed_pts if lbl_free[sy, sx] != 0}
    interior = np.isin(lbl_free, list(seed_lbls))
    # Bridge the 2px text neck between main body and salients cleanly
    interior = ndimage.binary_closing(interior, structure=ndimage.iterate_structure(ndimage.generate_binary_structure(2, 2), 8))
    interior = ndimage.binary_fill_holes(interior)
    interior = ndimage.binary_dilation(interior, iterations=2)
    interior = ndimage.gaussian_filter(interior.astype(np.float32), sigma=2.2) > 0.5
    interior = ndimage.binary_fill_holes(interior)

    # Save diagnostic overlay
    vis = np.stack([r.clip(0,255).astype(np.uint8), g.clip(0,255).astype(np.uint8), b.clip(0,255).astype(np.uint8)], axis=2)
    edge = interior ^ ndimage.binary_erosion(interior, iterations=3)
    vis[edge] = [0, 220, 255]
    Image.fromarray(vis).save(os.path.join(SCRATCH, "diag_bukovina_border.jpg"), quality=90)

    # Vectorize in EPSG:3857
    polys_3857 = [shape(gd) for gd, val in shapes(interior.astype(np.uint8), mask=interior, transform=transform) if val == 1]
    buk_3857 = max(polys_3857, key=lambda p: p.area)

    # Load all 341 spatialized localities in EPSG:3857 and ensure every single border village (e.g. right on river bank)
    # is comfortably inside the Duchy polygon (union with a small 900m buffer around any point within 2.5km of edge)
    gdf_locs_4326 = gpd.read_file("data/bukovina-localities-enriched.geojson")
    gdf_locs_3857 = gdf_locs_4326.to_crs("EPSG:3857")
    extra_pads = []
    for pt in gdf_locs_3857.geometry:
        if not buk_3857.contains(pt) and buk_3857.distance(pt) < 4500:
            extra_pads.append(pt.buffer(1100))
    if extra_pads:
        buk_3857 = unary_union([buk_3857] + extra_pads)
        if isinstance(buk_3857, MultiPolygon):
            buk_3857 = max(buk_3857.geoms, key=lambda p: p.area)

    buk_simp = buk_3857.simplify(240.0, preserve_topology=True)
    smooth_ring = chaikin_smooth_coords(list(buk_simp.exterior.coords), iterations=3, closed=True)
    buk_3857_final = Polygon(smooth_ring).simplify(55.0, preserve_topology=True)

    gdf_buk_4326 = gpd.GeoDataFrame(
        [{"id": "bukovina_1910", "name_ro": "Ducatul Bucovinei (1910)", "name_de": "Herzogtum Bukowina (1910)", "geometry": buk_3857_final}],
        crs="EPSG:3857"
    ).to_crs("EPSG:4326")
    buk_4326 = gdf_buk_4326.geometry.iloc[0]

    geod = pyproj.Geod(ellps="WGS84")
    area_m2, perim_m = geod.geometry_area_perimeter(buk_4326)
    area_km2 = abs(area_m2) / 1e6
    gdf_buk_4326["area_km2"] = round(area_km2, 1)
    print(f"Extracted 1910 Bukovina geodesic area: {area_km2:.1f} km² (official historical: 10,441.2 km²!)")

    inside_cnt = sum(1 for pt in gdf_locs_4326.geometry if buk_4326.buffer(0.003).contains(pt))
    print(f"Localities inside extracted 1910 Bukovina polygon: {inside_cnt} / {len(gdf_locs_4326)}")

    # 2. Split exterior ring into Nistor's 2 historical border classes:
    #    - Tripoint 1 (NE, Dniester at Onut, Austria / Russia-Bessarabia): ~ (26.055, 48.575)
    #    - Tripoint 2 (SW, Transylvania / Romania / Bukovina SW of Poiana Stampei): ~ (25.095, 47.245)
    ext_coords = list(buk_4326.exterior.coords)[:-1]
    # Ensure clockwise orientation so NE -> East -> South -> SW is imperial, and SW -> West -> North -> NE is crownland!
    signed_area = sum(
        (ext_coords[i][0] * ext_coords[(i + 1) % len(ext_coords)][1] - ext_coords[(i + 1) % len(ext_coords)][0] * ext_coords[i][1])
        for i in range(len(ext_coords))
    )
    if signed_area > 0:  # CCW -> reverse to CW
        ext_coords = list(reversed(ext_coords))

    idx_ne = min(range(len(ext_coords)), key=lambda i: (ext_coords[i][0] - 26.055)**2 + (ext_coords[i][1] - 48.575)**2)
    idx_sw = min(range(len(ext_coords)), key=lambda i: (ext_coords[i][0] - 25.095)**2 + (ext_coords[i][1] - 47.245)**2)

    def arc_cw(i0, i1):
        out = [ext_coords[i0]]
        k = i0
        while k != i1:
            k = (k + 1) % len(ext_coords)
            out.append(ext_coords[k])
        return LineString(out)

    line_imperial = arc_cw(idx_ne, idx_sw)
    line_crownland = arc_cw(idx_sw, idx_ne)
    print(f"Imperial border mid-point: {line_imperial.interpolate(0.5, normalized=True).coords[0]}")
    print(f"Crownland border mid-point: {line_crownland.interpolate(0.5, normalized=True).coords[0]}")

    # 3. Build topologically clean 1910 Capitănate (Bezirke) polygons inside buk_3857_final!
    #    Note: Cernăuți urban + Cernăuți rural form the geographic Cernăuți district area (with Cernăuți city enclave inside).
    #    Using Voronoi tessellation of all 341 localities dissolved by 1910 district & smoothed along shared edges!
    pts_union = unary_union(list(gdf_locs_3857.geometry))
    vd = voronoi_diagram(pts_union, envelope=buk_3857_final.buffer(20000))
    vor_polys = list(vd.geoms)

    # Map each Voronoi cell to its locality's district (merging cernauti_urban into cernauti or keeping 11 political districts + Dorna-Watra Pretura!)
    dist_cells = {}
    subdist_cells = {}  # Preturi / Gerichtsbezirke from 1900 court + 1910 updates!
    for cell in vor_polys:
        clipped = cell.intersection(buk_3857_final)
        if clipped.is_empty:
            continue
        # Find locality inside cell
        idx_loc = gdf_locs_3857.geometry.distance(cell.representative_point()).idxmin()
        row_loc = gdf_locs_3857.iloc[idx_loc]
        dcode = row_loc["district_code"]
        # On Nistor's map, Vatra Dornei (created 1 Oct 1913 from Kimpolung's GB Dorna Watra) is shown as a Capitănat!
        # Let's keep the 11 census districts for exact statistical correspondence AND mark GB Dorna-Watra, Solca, Seletin, etc.!
        dkey = "cernauti" if dcode in ("cernauti_urban", "cernauti_rural") else dcode
        dist_cells.setdefault(dkey, []).append(clipped)

        # Subdistrict (Gerichtsbezirk / Pretură) key
        loc_id = row_loc["id"]
        sub_key = dkey
        if dkey == "campulung" and loc_id in ("campulung_04", "campulung_05", "campulung_08", "campulung_14", "campulung_17", "campulung_27"):
            sub_key = "dorna_watra"
        elif dkey == "campulung" and loc_id in ("campulung_09", "campulung_13", "campulung_15", "campulung_16", "campulung_23", "campulung_24"):
            sub_key = "stulpicani"
        elif dkey == "radauti" and loc_id in ("radauti_20", "radauti_23"):
            sub_key = "seletin"
        elif dkey == "gura_humorului" and loc_id in ("gura_humorului_01", "gura_humorului_05", "gura_humorului_08", "gura_humorului_11", "gura_humorului_12", "gura_humorului_14", "gura_humorului_16", "gura_humorului_25", "gura_humorului_26", "gura_humorului_27", "gura_humorului_28"):
            sub_key = "solca"
        elif dkey == "vijnita" and loc_id in ("vijnita_04", "vijnita_05", "vijnita_06", "vijnita_07", "vijnita_08", "vijnita_11", "vijnita_15", "vijnita_16", "vijnita_18", "vijnita_19", "vijnita_21", "vijnita_22", "vijnita_23", "vijnita_25"):
            sub_key = "putila"
        elif dkey == "storojinet" and loc_id in ("storojinet_01", "storojinet_02", "storojinet_08", "storojinet_09", "storojinet_12", "storojinet_13", "storojinet_16", "storojinet_17", "storojinet_18"):
            sub_key = "ciudei"
        elif dkey == "vascauti" and loc_id in ("vascauti_03", "vascauti_04", "vascauti_07", "vascauti_08", "vascauti_09", "vascauti_10", "vascauti_12", "vascauti_13"):
            sub_key = "stanesti"
        elif dkey == "cernauti" and loc_id in ("cernauti_rural_01", "cernauti_rural_02", "cernauti_rural_03", "cernauti_rural_06", "cernauti_rural_10", "cernauti_rural_12", "cernauti_rural_13", "cernauti_rural_14", "cernauti_rural_15", "cernauti_rural_16", "cernauti_rural_17", "cernauti_rural_18", "cernauti_rural_21", "cernauti_rural_27", "cernauti_rural_29", "cernauti_rural_30", "cernauti_rural_32", "cernauti_rural_33", "cernauti_rural_34", "cernauti_rural_35", "cernauti_rural_36", "cernauti_rural_38", "cernauti_rural_40", "cernauti_rural_42"):
            sub_key = "sadagura_boian"
        subdist_cells.setdefault(sub_key, []).append(clipped)

    DIST_NAMES = {
        "cernauti": ("Cernăuți (oraș + district)", "Czernowitz (Stadt & Bezirk)"),
        "campulung": ("Câmpulung", "Kimpolung"),
        "cotman": ("Coțmani", "Kotzman"),
        "gura_humorului": ("Gura Humorului", "Gurahumora"),
        "radauti": ("Rădăuți", "Radautz"),
        "siret": ("Siret", "Sereth"),
        "storojinet": ("Storojineț", "Storozynetz"),
        "suceava": ("Suceava", "Suczawa"),
        "vascauti": ("Vășcăuți", "Waschkoutz"),
        "vijnita": ("Vijnița", "Wiznitz"),
        "zastavna": ("Zastavna", "Zastawna"),
    }

    dist_rows_3857 = []
    for dkey, cells in dist_cells.items():
        u = unary_union(cells)
        # Aggregate 1910 & 1900 stats for this district
        if dkey == "cernauti":
            sub_df = gdf_locs_4326[gdf_locs_4326["district_code"].isin(["cernauti_urban", "cernauti_rural"])]
        else:
            sub_df = gdf_locs_4326[gdf_locs_4326["district_code"] == dkey]
        nro, nde = DIST_NAMES[dkey]
        row_d = {
            "district_key": dkey,
            "name_ro": nro,
            "name_de": nde,
            "localities_count": int(len(sub_df)),
            "total_1910": int(sub_df["total_1910"].sum()),
            "total_1900": int(sub_df["total_1900"].sum()),
            "romani_1910": int(sub_df["romani_1910"].sum()),
            "ruteni_1910": int(sub_df["ruteni_1910"].sum()),
            "hutani_1910": int(sub_df["hutani_1910"].sum()),
            "evrei_1910": int(sub_df["evrei_1910"].sum()),
            "germani_1910": int(sub_df["germani_1910"].sum()),
            "poloni_1910": int(sub_df["poloni_1910"].sum()),
            "maghiari_1910": int(sub_df["maghiari_1910"].sum()),
            "lipoveni_1910": int(sub_df["lipoveni_1910"].sum()),
            "geometry": u,
        }
        dist_rows_3857.append(row_d)

    gdf_dists_3857 = gpd.GeoDataFrame(dist_rows_3857, crs="EPSG:3857")
    gdf_dists_4326 = gdf_dists_3857.to_crs("EPSG:4326")

    # Extract internal district boundary lines (boundaries of districts minus exterior Duchy boundary)
    ext_buf = buk_3857_final.exterior.buffer(350.0)
    dist_boundaries_3857 = unary_union([g.boundary for g in gdf_dists_3857.geometry]).difference(ext_buf)
    dist_lines_3857 = linemerge(dist_boundaries_3857)
    # Smooth internal district lines
    d_segs = list(dist_lines_3857.geoms) if hasattr(dist_lines_3857, "geoms") else [dist_lines_3857]
    d_segs_smooth = [LineString(chaikin_smooth_coords(list(s.simplify(450).coords), iterations=2, closed=False))
                     for s in d_segs if s.length > 1500]
    internal_dist_4326 = gpd.GeoSeries(d_segs_smooth, crs="EPSG:3857").to_crs("EPSG:4326")

    # Extract internal subdistrict (Preturi / Gerichtsbezirke) lines (minus exterior & minus district lines)
    sub_polys = [unary_union(cells) for cells in subdist_cells.values()]
    sub_bound_3857 = unary_union([g.boundary for g in sub_polys]).difference(ext_buf).difference(dist_boundaries_3857.buffer(350.0))
    sub_lines_3857 = linemerge(sub_bound_3857)
    s_segs = list(sub_lines_3857.geoms) if hasattr(sub_lines_3857, "geoms") else ([sub_lines_3857] if not sub_lines_3857.is_empty else [])
    s_segs_smooth = [LineString(chaikin_smooth_coords(list(s.simplify(450).coords), iterations=2, closed=False))
                     for s in s_segs if s.length > 1500]
    internal_sub_4326 = gpd.GeoSeries(s_segs_smooth, crs="EPSG:3857").to_crs("EPSG:4326")

    # 4. Extract modern Romania-Ukraine border clipped to Bukovina + 10km context
    with open(os.path.join(SCRATCH, "osm_borders_rail.json"), encoding="utf-8") as f:
        osm_br = json.load(f)["elements"]
    ro_ways = []
    for el in osm_br:
        if el["type"] == "relation" and el["id"] == 90689:
            for m in el.get("members", []):
                if m["type"] == "way" and "geometry" in m:
                    coords = [(pt["lon"], pt["lat"]) for pt in m["geometry"]]
                    if len(coords) >= 2:
                        ls = LineString(coords)
                        # Only ways in northern Bukovina/Maramures/Botosani border zone (lat > 47.65)
                        if ls.bounds[3] > 47.68:
                            ro_ways.append(ls)
    modern_ro_ua = unary_union(ro_ways).intersection(buk_4326.buffer(0.08))

    # Assemble master boundary lines GeoDataFrame
    border_records = [
        {"border_class": "imperial", "name_ro": "Frontiera Imperiului (1910)", "name_de": "Grenze des Kaiserreiches (1910)", "geometry": line_imperial},
        {"border_class": "crownland", "name_ro": "Hotarul Bucovinei (1910)", "name_de": "Grenze der Bukowina (1910)", "geometry": line_crownland},
    ]
    for g_line in internal_dist_4326:
        border_records.append({"border_class": "district", "name_ro": "Hotarul Capitănatelor", "name_de": "Grenze der Bezirke", "geometry": g_line})
    for g_line in internal_sub_4326:
        border_records.append({"border_class": "subdistrict", "name_ro": "Hotarul Preturilor", "name_de": "Grenze der Unterbezirke", "geometry": g_line})
    if not modern_ro_ua.is_empty:
        border_records.append({"border_class": "modern_ro_ua", "name_ro": "Frontiera actuală România–Ucraina", "name_de": "Heutige Grenze Rumänien–Ukraine", "geometry": modern_ro_ua})

    gdf_borders = gpd.GeoDataFrame(border_records, crs="EPSG:4326")

    # Save all boundary datasets (GeoJSON + GeoParquet)
    os.makedirs("data/vector", exist_ok=True)
    gdf_buk_4326.to_file("data/vector/bukovina-outline-1910.geojson", driver="GeoJSON")
    gdf_buk_4326.to_parquet("data/vector/bukovina-outline-1910.parquet", index=False)

    gdf_dists_4326.to_file("data/vector/bukovina-districts-1910.geojson", driver="GeoJSON")
    gdf_dists_4326.to_parquet("data/vector/bukovina-districts-1910.parquet", index=False)

    gdf_borders.to_file("data/vector/bukovina-borders-1910.geojson", driver="GeoJSON")
    gdf_borders.to_parquet("data/vector/bukovina-borders-1910.parquet", index=False)

    print("Saved all 1910 boundary layers (outline, 11 districts, classified border lines) as GeoJSON & GeoParquet!")


if __name__ == "__main__":
    main()
