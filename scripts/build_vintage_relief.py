#!/usr/bin/env python3
"""
Builds the 100% static Vintage 3D & 2D Cartographic Relief stack for Ion I. Nistor's 1910 Bukovina Map:
  1. Downloads public Copernicus DEM GLO-30 (30m COG GeoTIFFs) over [24°E..27°E, 46°N..50°N] (cached in scratch).
  2. Builds seamless Web Mercator (EPSG:3857) Terrarium RGB lossless WebP elevation tiles (z5..z12, 256x256 px)
     with gentle canopy-speckle smoothing, 0.25 m vertical quantization, and smooth edge padding (zero cliff edges),
     packaged into a single static archive `public/data/bukovina-terrain.pmtiles`.
  3. Generates generalized historical topographic vector layers:
       - `hypsometry`: cumulative Chaikin-smoothed elevation bands (>=300, >=550, >=850, >=1200, >=1550 m)
       - `contours`: generalized 100 m / 200 m / 500 m contour lines (>=300 m)
       - `peaks`: 20 historical Bukovina & Carpathian peaks and passes localized in 7 languages (RO/DE/EN/PL/UK/HU/HE)
     Saves `data/vector/bukovina-relief.gpkg` and updates `public/data/bukovina-1910.pmtiles`.
"""

import io
import json
import math
import os
import shutil
import subprocess
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import geopandas as gpd
import numpy as np
import rasterio
import rasterio.features
from PIL import Image
from rasterio.transform import from_bounds
from rasterio.warp import Resampling, reproject
from scipy.ndimage import distance_transform_edt, gaussian_filter
from shapely.geometry import LineString, MultiLineString, MultiPolygon, Point, Polygon, box

from pmtiles.tile import Compression, TileType, zxy_to_tileid
from pmtiles.writer import Writer

SCRATCH = "/Users/vasilecraciunescu/.gemini/antigravity/brain/c8d666d7-12a7-4192-b21c-c5937c036ec7/scratch"
DEM_CACHE_DIR = os.path.join(SCRATCH, "copernicus_dem")

# Full DEM & tile coverage bbox (generous 30-45 km horizon margin around Bukovina [24.84..26.52, 47.18..48.71])
BBOX_LON_MIN = 24.38
BBOX_LAT_MIN = 46.94
BBOX_LON_MAX = 26.78
BBOX_LAT_MAX = 48.92
TILE_SIZE = 512

WEB_MERCATOR_HALF_WORLD = 20037508.342789244


def lonlat_to_mercator(lon: float, lat: float) -> tuple[float, float]:
    x = lon * WEB_MERCATOR_HALF_WORLD / 180.0
    y = math.log(math.tan((90.0 + lat) * math.pi / 360.0)) / (math.pi / 180.0)
    y = y * WEB_MERCATOR_HALF_WORLD / 180.0
    return x, y


def lonlat_to_tile_xy(lon: float, lat: float, z: int) -> tuple[int, int]:
    n = 1 << z
    xtile = int((lon + 180.0) / 360.0 * n)
    lat_rad = math.radians(lat)
    ytile = int((1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n)
    xtile = max(0, min(n - 1, xtile))
    ytile = max(0, min(n - 1, ytile))
    return xtile, ytile


def tile_bounds_mercator(z: int, x: int, y: int) -> tuple[float, float, float, float]:
    n = 1 << z
    tile_span = (2.0 * WEB_MERCATOR_HALF_WORLD) / n
    minx = -WEB_MERCATOR_HALF_WORLD + x * tile_span
    maxx = minx + tile_span
    maxy = WEB_MERCATOR_HALF_WORLD - y * tile_span
    miny = maxy - tile_span
    return minx, miny, maxx, maxy


def download_copernicus_tiles() -> list[str]:
    os.makedirs(DEM_CACHE_DIR, exist_ok=True)
    # Cover [24..27 E] x [46..50 N] -> 3 x 4 = 12 1x1 deg Copernicus GLO-30 tiles
    jobs = []
    for lat_deg in (46, 47, 48, 49):
        for lon_deg in (24, 25, 26):
            tile_name = f"Copernicus_DSM_COG_10_N{lat_deg:02d}_00_E{lon_deg:03d}_00_DEM"
            url = f"https://copernicus-dem-30m.s3.amazonaws.com/{tile_name}/{tile_name}.tif"
            local_path = os.path.join(DEM_CACHE_DIR, f"{tile_name}.tif")
            jobs.append((url, local_path, tile_name))

    def fetch_one(item):
        url, local_path, tile_name = item
        if os.path.exists(local_path) and os.path.getsize(local_path) > 100_000:
            return local_path
        tmp_path = local_path + ".part"
        req = urllib.request.Request(url, headers={"User-Agent": "bukovina-1910-relief-builder/1.0"})
        with urllib.request.urlopen(req, timeout=90) as resp, open(tmp_path, "wb") as out:
            shutil.copyfileobj(resp, out)
        os.replace(tmp_path, local_path)
        print(f"  Downloaded {tile_name}.tif ({os.path.getsize(local_path) / (1024 * 1024):.1f} MB)")
        return local_path

    print("Step 1/4: Fetching Copernicus DEM GLO-30 tiles...")
    with ThreadPoolExecutor(max_workers=6) as pool:
        paths = list(pool.map(fetch_one, jobs))
    return paths


def build_master_mercator_dem(tif_paths: list[str]) -> str:
    vrt_path = os.path.join(DEM_CACHE_DIR, "copernicus_mosaic.vrt")
    master_3857 = os.path.join(DEM_CACHE_DIR, "bukovina_master_3857.tif")
    if os.path.exists(master_3857) and os.path.getsize(master_3857) > 5_000_000:
        print(f"  Reusing cached master Web Mercator DEM: {master_3857}")
        return master_3857

    subprocess.run(["/opt/anaconda3/bin/gdalbuildvrt", "-overwrite", vrt_path, *tif_paths], check=True)

    # Warp to EPSG:3857 over full [24.0..27.0, 46.5..49.3] at ~25m Web Mercator grid
    minx, miny = lonlat_to_mercator(24.01, 46.55)
    maxx, maxy = lonlat_to_mercator(26.99, 49.30)
    # Align resolution to z12 pixel size: 2 * 20037508.342789244 / (256 * 4096) = 38.21851414258813 m
    z12_px = (2.0 * WEB_MERCATOR_HALF_WORLD) / (256 * (1 << 12))
    minx_aligned = -WEB_MERCATOR_HALF_WORLD + math.floor((minx + WEB_MERCATOR_HALF_WORLD) / z12_px) * z12_px
    maxx_aligned = -WEB_MERCATOR_HALF_WORLD + math.ceil((maxx + WEB_MERCATOR_HALF_WORLD) / z12_px) * z12_px
    miny_aligned = -WEB_MERCATOR_HALF_WORLD + math.floor((miny + WEB_MERCATOR_HALF_WORLD) / z12_px) * z12_px
    maxy_aligned = -WEB_MERCATOR_HALF_WORLD + math.ceil((maxy + WEB_MERCATOR_HALF_WORLD) / z12_px) * z12_px

    subprocess.run([
        "/opt/anaconda3/bin/gdalwarp",
        "-overwrite",
        "-t_srs", "EPSG:3857",
        "-te", str(minx_aligned), str(miny_aligned), str(maxx_aligned), str(maxy_aligned),
        "-tr", str(z12_px), str(z12_px),
        "-r", "cubicspline",
        "-dstnodata", "-9999",
        "-co", "COMPRESS=DEFLATE",
        vrt_path,
        master_3857,
    ], check=True)
    print(f"  Built aligned z12 Web Mercator DEM: {master_3857}")
    return master_3857


def encode_terrarium_webp_lossless(elev_tile: np.ndarray, step_m: float = 0.5) -> bytes:
    """Encodes a 512x512 float32 elevation array into lossless WebP Terrarium RGB."""
    h = np.clip(elev_tile, -500.0, 5000.0)
    inv_step = round(1.0 / step_m)
    h_q = np.round(h * inv_step) / float(inv_step)
    val = h_q + 32768.0
    r = np.floor(val / 256.0).astype(np.uint8)
    rem = val - r.astype(np.float64) * 256.0
    g = np.floor(rem).astype(np.uint8)
    b = np.round((rem - g.astype(np.float64)) * 256.0).clip(0, 255).astype(np.uint8)
    rgb = np.dstack((r, g, b))
    buf = io.BytesIO()
    Image.fromarray(rgb, mode="RGB").save(buf, format="WEBP", lossless=True, quality=85, method=4)
    return buf.getvalue()


def build_terrain_pmtiles(master_3857_path: str, out_pmtiles_path: str, force: bool = False):
    if not force and os.path.exists(out_pmtiles_path) and os.path.getsize(out_pmtiles_path) > 5_000_000:
        print(f"Step 2/4: Reusing existing {out_pmtiles_path} ({os.path.getsize(out_pmtiles_path) / (1024 * 1024):.2f} MB)")
        return
    print("Step 2/4: Generating 512x512 Terrarium lossless WebP pyramid (z5..z10, ~50 m native res)...")
    with rasterio.open(master_3857_path) as src:
        raw = src.read(1).astype(np.float32)
        src_transform = src.transform
        src_crs = src.crs

    # Fill any tiny nodata pixels using nearest-neighbor EDT so there are zero spikes/pits
    invalid = (raw < -500.0) | ~np.isfinite(raw)
    if np.any(invalid):
        _, inds = distance_transform_edt(invalid, return_indices=True)
        raw = raw[tuple(inds)]

    # Gentle cartographic canopy denoising (sigma = 1.0 px ~ 38 m) to remove forest clearcut micro-speckle
    # while keeping river incisions, terraces, and Carpathian ridges crisp!
    dem_clean = gaussian_filter(raw, sigma=1.0).astype(np.float32)

    min_zoom = 5
    max_zoom = 10
    tile_records: list[tuple[int, bytes]] = []
    zoom_counts = {}

    for z in range(min_zoom, max_zoom + 1):
        x0, y0 = lonlat_to_tile_xy(BBOX_LON_MIN, BBOX_LAT_MAX, z)  # NW corner
        x1, y1 = lonlat_to_tile_xy(BBOX_LON_MAX, BBOX_LAT_MIN, z)  # SE corner

        # Build ONE continuous Web Mercator grid covering all tiles [x0..x1, y0..y1] at zoom z
        # so adjacent tiles share exact continuous pixel values & hillshade slopes (ZERO tile seams!)
        grid_minx, _, _, grid_maxy = tile_bounds_mercator(z, x0, y0)
        _, grid_miny, grid_maxx, _ = tile_bounds_mercator(z, x1, y1)
        nx_tiles = x1 - x0 + 1
        ny_tiles = y1 - y0 + 1
        grid_w = nx_tiles * TILE_SIZE
        grid_h = ny_tiles * TILE_SIZE
        dst_transform = from_bounds(grid_minx, grid_miny, grid_maxx, grid_maxy, grid_w, grid_h)

        dst_grid = np.full((grid_h, grid_w), np.nan, dtype=np.float32)
        reproject(
            source=dem_clean,
            destination=dst_grid,
            src_transform=src_transform,
            src_crs=src_crs,
            dst_transform=dst_transform,
            dst_crs=src_crs,
            src_nodata=np.nan,
            dst_nodata=np.nan,
            resampling=Resampling.average,
        )

        # Extrapolate smoothly outside [24..27, 46.55..49.30] on coarse zoom tiles (z5..z9) so there is NEVER a cliff wall!
        nan_mask = ~np.isfinite(dst_grid)
        if np.any(nan_mask):
            dist_px, inds = distance_transform_edt(nan_mask, return_indices=True)
            filled = dst_grid[tuple(inds)]
            # Gently relax distant extrapolated outer edges toward 240 m plain height over ~60 pixels
            blend = np.clip(dist_px / 60.0, 0.0, 1.0).astype(np.float32)
            filled = filled * (1.0 - 0.65 * blend) + 240.0 * (0.65 * blend)
            # Smooth just the extrapolated collar so transitions are invisible
            filled_smooth = gaussian_filter(filled, sigma=2.5)
            dst_grid[nan_mask] = filled_smooth[nan_mask]

        # Encode all 512x512 tiles for zoom z in parallel
        slices = []
        for ty in range(ny_tiles):
            for tx in range(nx_tiles):
                gx = x0 + tx
                gy = y0 + ty
                sub = dst_grid[ty * TILE_SIZE : (ty + 1) * TILE_SIZE, tx * TILE_SIZE : (tx + 1) * TILE_SIZE]
                slices.append((z, gx, gy, sub))

        def encode_item(item):
            zz, gx, gy, sub = item
            tid = zxy_to_tileid(zz, gx, gy)
            # 0.5 m vertical step up to z9 (regional overview plains), 1.0 m step at z10 (~50m ground spacing)
            step = 1.0 if zz >= 10 else 0.5
            return (tid, encode_terrarium_webp_lossless(sub, step_m=step))

        with ThreadPoolExecutor(max_workers=8) as pool:
            encoded = list(pool.map(encode_item, slices))
        tile_records.extend(encoded)
        zoom_counts[z] = len(encoded)
        total_kb = sum(len(b) for _, b in encoded) / 1024.0
        print(f"  z{z:02d}: {len(encoded):4d} tiles ({total_kb:7.1f} KB, avg {total_kb / max(1, len(encoded)):.2f} KB/tile)")

    # Sort strictly by Hilbert PMTiles tile_id before writing clustered archive
    tile_records.sort(key=lambda r: r[0])

    os.makedirs(os.path.dirname(out_pmtiles_path), exist_ok=True)
    tmp_pm = out_pmtiles_path + ".tmp"
    with open(tmp_pm, "wb") as f:
        writer = Writer(f)
        for tid, data in tile_records:
            writer.write_tile(tid, data)
        header = {
            "version": 3,
            "tile_compression": Compression.NONE,
            "tile_type": TileType.WEBP,
            "min_lon_e7": int(BBOX_LON_MIN * 1e7),
            "min_lat_e7": int(BBOX_LAT_MIN * 1e7),
            "max_lon_e7": int(BBOX_LON_MAX * 1e7),
            "max_lat_e7": int(BBOX_LAT_MAX * 1e7),
            "center_zoom": 9,
            "center_lon_e7": int(25.68 * 1e7),
            "center_lat_e7": int(47.95 * 1e7),
        }
        metadata = {
            "name": "Bukovina 1910 Copernicus GLO-30 Terrarium DEM",
            "description": "Lossless WebP Terrarium RGB elevation tiles (z5-z12) derived from Copernicus DEM GLO-30",
            "attribution": "Copernicus DEM GLO-30 (ESA)",
            "format": "webp",
            "encoding": "terrarium",
        }
        writer.finalize(header, metadata)
    os.replace(tmp_pm, out_pmtiles_path)
    size_mb = os.path.getsize(out_pmtiles_path) / (1024 * 1024)
    print(f"  Wrote {out_pmtiles_path} ({len(tile_records)} tiles, {size_mb:.2f} MB)")


def chaikin_smooth_coords(coords: list[tuple[float, float]], iterations: int = 2, closed: bool = False) -> list[tuple[float, float]]:
    pts = list(coords)
    if closed and len(pts) > 3 and pts[0] == pts[-1]:
        pts = pts[:-1]
    if len(pts) < 4:
        return coords
    for _ in range(iterations):
        new_pts = []
        n = len(pts)
        limit = n if closed else n - 1
        if not closed:
            new_pts.append(pts[0])
        for i in range(limit):
            p0 = pts[i]
            p1 = pts[(i + 1) % n]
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


def smooth_polygon(geom, simplify_m: float = 65.0, min_hole_area_m2: float = 1_500_000.0):
    g = geom.simplify(simplify_m, preserve_topology=True)
    if g.is_empty:
        return g

    def proc_single(poly: Polygon) -> Polygon:
        ext = chaikin_smooth_coords(list(poly.exterior.coords), iterations=2, closed=True)
        holes = []
        for interior in poly.interiors:
            if Polygon(interior).area >= min_hole_area_m2:
                holes.append(chaikin_smooth_coords(list(interior.coords), iterations=2, closed=True))
        p = Polygon(ext, holes)
        return p.buffer(0) if not p.is_valid else p

    if isinstance(g, Polygon):
        return proc_single(g)
    if isinstance(g, MultiPolygon):
        parts = [proc_single(p) for p in g.geoms if p.area >= 1_200_000.0]
        return MultiPolygon([p for p in parts if not p.is_empty]) if parts else Polygon()
    return g


def build_vector_relief_layers(master_3857_path: str):
    print("Step 3/4: Generating vintage vector hypsometry, contours, and 7-language historical peaks...")
    with rasterio.open(master_3857_path) as src:
        raw = src.read(1).astype(np.float32)
        transform = src.transform
        src_crs = src.crs
        px_size = abs(transform.a)

    invalid = (raw < -500.0) | ~np.isfinite(raw)
    if np.any(invalid):
        _, inds = distance_transform_edt(invalid, return_indices=True)
        raw = raw[tuple(inds)]

    clip_box_4326 = box(24.18, 46.75, 26.92, 49.10)

    # 1. Hypsometric cumulative elevation bands (generalized sigma ~ 260 m for sweeping lithographic forms)
    dem_hypso = gaussian_filter(raw, sigma=260.0 / px_size).astype(np.float32)
    hypso_thresholds = [
        (1, 300),
        (2, 550),
        (3, 850),
        (4, 1200),
        (5, 1550),
    ]
    hypso_rows = []
    for band_idx, elev_min in hypso_thresholds:
        mask = dem_hypso >= float(elev_min)
        polys = []
        for geom_dict, val in rasterio.features.shapes(mask.astype(np.uint8), mask=mask, transform=transform):
            if val != 1:
                continue
            poly = Polygon(geom_dict["coordinates"][0], geom_dict["coordinates"][1:])
            if poly.area >= 1_500_000.0:  # >= 1.5 km^2 in EPSG:3857
                sp = smooth_polygon(poly, simplify_m=75.0, min_hole_area_m2=2_000_000.0)
                if not sp.is_empty:
                    polys.append(sp)
        if polys:
            gdf_band = gpd.GeoDataFrame(
                [{"band": band_idx, "elev_min": elev_min, "geometry": p} for p in polys],
                crs="EPSG:3857",
            ).dissolve(by=["band", "elev_min"], as_index=False).to_crs("EPSG:4326")
            gdf_band["geometry"] = gdf_band.geometry.intersection(clip_box_4326)
            for _, row in gdf_band.iterrows():
                if not row.geometry.is_empty:
                    hypso_rows.append({"band": int(row["band"]), "elev_min": int(row["elev_min"]), "geometry": row.geometry})
    gdf_hypsometry = gpd.GeoDataFrame(hypso_rows, crs="EPSG:4326")
    print(f"  Built hypsometry layer: {len(gdf_hypsometry)} generalized multi-polygons across 5 elevation bands")

    # 2. Generalized Topographic Contours (sigma ~ 145 m -> copperplate-smooth curves, 100 m interval >= 300 m)
    dem_contour = gaussian_filter(raw, sigma=145.0 / px_size).astype(np.float32)
    contour_tif = os.path.join(DEM_CACHE_DIR, "bukovina_contour_smooth_3857.tif")
    contour_raw_gpkg = os.path.join(DEM_CACHE_DIR, "contours_raw_3857.gpkg")
    if os.path.exists(contour_raw_gpkg):
        os.remove(contour_raw_gpkg)

    with rasterio.open(
        contour_tif,
        "w",
        driver="GTiff",
        height=dem_contour.shape[0],
        width=dem_contour.shape[1],
        count=1,
        dtype="float32",
        crs=src_crs,
        transform=transform,
    ) as dst:
        dst.write(dem_contour, 1)

    subprocess.run([
        "/opt/anaconda3/bin/gdal_contour",
        "-a", "elev",
        "-i", "100",
        "-f", "GPKG",
        contour_tif,
        contour_raw_gpkg,
    ], check=True)

    gdf_c = gpd.read_file(contour_raw_gpkg).set_crs("EPSG:3857", allow_override=True)
    gdf_c["elev"] = gdf_c["elev"].round().astype(int)
    gdf_c = gdf_c[gdf_c["elev"] >= 300].copy()
    gdf_c["len_m"] = gdf_c.geometry.length

    def classify_tier(e: int) -> int:
        if e % 500 == 0:
            return 1  # Index contours: 500, 1000, 1500, 2000 m
        if e % 200 == 0:
            return 2  # Standard contours: 400, 600, 800, 1200, 1400, 1600, 1800, 2200 m
        return 3      # Detail contours: 300, 700, 900, 1100, 1300, 1700, 1900, 2100 m

    gdf_c["tier"] = gdf_c["elev"].map(classify_tier)
    # Remove tiny hilltop micro-rings so ridges stay clean and readable
    gdf_c = gdf_c[
        ((gdf_c["tier"] == 1) & (gdf_c["len_m"] >= 1600.0))
        | ((gdf_c["tier"] == 2) & (gdf_c["len_m"] >= 2600.0))
        | ((gdf_c["tier"] == 3) & (gdf_c["len_m"] >= 3400.0))
    ].copy()
    gdf_c["geometry"] = gdf_c.geometry.simplify(22.0, preserve_topology=True)
    gdf_c = gdf_c[~gdf_c.geometry.is_empty].to_crs("EPSG:4326")
    gdf_c["geometry"] = gdf_c.geometry.intersection(clip_box_4326)
    gdf_c = gdf_c[~gdf_c.geometry.is_empty].copy()
    gdf_c["label"] = gdf_c["elev"].astype(str) + " m"
    gdf_contours = gdf_c[["elev", "tier", "label", "geometry"]].reset_index(drop=True)
    print(f"  Built contours layer: {len(gdf_contours)} lines (tiers 1/2/3)")

    # 3. Historical Carpathian & Bukovina Peaks + Passes (7 languages + spot heights)
    # Refine peak coordinates against exact local maximum in Copernicus 30m DEM within 1.5 km!
    peaks_spec = [
        {
            "id": "giumalau", "kind": "peak", "rank": 1, "elev_m": 1857, "lon": 25.4810, "lat": 47.4368,
            "name_ro": "Vf. Giumalău", "name_de": "Dschumalau", "name_en": "Giumalău",
            "name_pl": "Dżumałau", "name_uk": "Джумалеу", "name_hu": "Gyumaló", "name_he": "ג׳ומלאו",
        },
        {
            "id": "rarau", "kind": "peak", "rank": 1, "elev_m": 1651, "lon": 25.5742, "lat": 47.4519,
            "name_ro": "Vf. Rarău", "name_de": "Rarau", "name_en": "Rarău",
            "name_pl": "Rarău", "name_uk": "Рареу", "name_hu": "Ráró", "name_he": "רראו",
        },
        {
            "id": "ousorul", "kind": "peak", "rank": 1, "elev_m": 1639, "lon": 25.2722, "lat": 47.3863,
            "name_ro": "Vf. Oușorul", "name_de": "Ouschorul", "name_en": "Oușorul",
            "name_pl": "Ouszorul", "name_uk": "Оушорул", "name_hu": "Ousorul", "name_he": "אוושורול",
        },
        {
            "id": "lucina", "kind": "peak", "rank": 1, "elev_m": 1588, "lon": 25.1825, "lat": 47.6512,
            "name_ro": "Vf. Lucina", "name_de": "Lutschina", "name_en": "Lucina",
            "name_pl": "Łuczyna", "name_uk": "Лучина", "name_hu": "Lucsina", "name_he": "לוצ׳ינה",
        },
        {
            "id": "iarovita", "kind": "peak", "rank": 1, "elev_m": 1574, "lon": 25.0352, "lat": 47.7944,
            "name_ro": "Vf. Iarovița", "name_de": "Jarowitza", "name_en": "Iarovița",
            "name_pl": "Jarowica", "name_uk": "Яровиця", "name_hu": "Jarovica", "name_he": "ירוביצה",
        },
        {
            "id": "tomnatic", "kind": "peak", "rank": 1, "elev_m": 1565, "lon": 25.0338, "lat": 47.7242,
            "name_ro": "Vf. Tomnatic", "name_de": "Tomnatik", "name_en": "Tomnatic",
            "name_pl": "Tomnatyk", "name_uk": "Томнатик", "name_hu": "Tomnatik", "name_he": "טומנטיק",
        },
        {
            "id": "suhard_omul", "kind": "peak", "rank": 1, "elev_m": 1932, "lon": 25.0725, "lat": 47.5150,
            "name_ro": "Vf. Omul (Suhard)", "name_de": "Omul (Suhard)", "name_en": "Omul (Suhard)",
            "name_pl": "Omul (Suhard)", "name_uk": "Омул (Сухард)", "name_hu": "Omul-csúcs", "name_he": "אומול (סוהרד)",
        },
        {
            "id": "pietrosul_bistritei", "kind": "peak", "rank": 2, "elev_m": 1791, "lon": 25.4480, "lat": 47.3762,
            "name_ro": "Pietrosul Bistriței", "name_de": "Pietrosul Bistritzei", "name_en": "Pietrosul Bistriței",
            "name_pl": "Pietrosul Bystrzycki", "name_uk": "Пʼєтросул-Бістріцей", "name_hu": "Besztercei-Pietrosz", "name_he": "פייטרוסול ביסטריציי",
        },
        {
            "id": "pietrosul_calimani", "kind": "peak", "rank": 1, "elev_m": 2100, "lon": 25.1872, "lat": 47.1222,
            "name_ro": "Pietrosul Călimanilor", "name_de": "Pietrosul (Kelemen)", "name_en": "Pietrosul Călimanilor",
            "name_pl": "Pietrosul Călimanilor", "name_uk": "Пʼєтросул-Келіманілор", "name_hu": "Kelemen-Pietrosz", "name_he": "פייטרוסול קלימנילור",
        },
        {
            "id": "dadu", "kind": "peak", "rank": 2, "elev_m": 1668, "lon": 25.0910, "lat": 47.5960,
            "name_ro": "Vf. Dadu", "name_de": "Dadu", "name_en": "Dadu",
            "name_pl": "Dadu", "name_uk": "Даду", "name_hu": "Dadu-csúcs", "name_he": "דאדו",
        },
        {
            "id": "feredeu_veju", "kind": "peak", "rank": 1, "elev_m": 1494, "lon": 25.3740, "lat": 47.6240,
            "name_ro": "Obcina Feredeului", "name_de": "Feredeu-Rücken", "name_en": "Feredeu Ridge",
            "name_pl": "Obczyna Feredeu", "name_uk": "Обчина-Фередеу", "name_hu": "Feredeu-gerinc", "name_he": "רכס פרדאו",
        },
        {
            "id": "lungul", "kind": "peak", "rank": 2, "elev_m": 1382, "lon": 25.1970, "lat": 47.9050,
            "name_ro": "Vf. Lungul", "name_de": "Lungul", "name_en": "Lungul",
            "name_pl": "Łungul", "name_uk": "Лунгул", "name_hu": "Lungul", "name_he": "לונגול",
        },
        {
            "id": "obcina_mare", "kind": "peak", "rank": 1, "elev_m": 1224, "lon": 25.5680, "lat": 47.7120,
            "name_ro": "Obcina Mare", "name_de": "Obtschina Mare", "name_en": "Obcina Mare",
            "name_pl": "Obczyna Wielka", "name_uk": "Обчина-Маре", "name_hu": "Nagy-Obcsina", "name_he": "אובצ׳ינה מארה",
        },
        {
            "id": "meghera", "kind": "peak", "rank": 2, "elev_m": 1313, "lon": 25.3440, "lat": 48.0390,
            "name_ro": "Vf. Meghera", "name_de": "Megjera", "name_en": "Meghera",
            "name_pl": "Megera", "name_uk": "Меґера", "name_hu": "Megyera", "name_he": "מגרה",
        },
        {
            "id": "tetina", "kind": "peak", "rank": 1, "elev_m": 538, "lon": 25.8450, "lat": 48.2930,
            "name_ro": "Dl. Țețina", "name_de": "Cecina-Berg", "name_en": "Țețina Hill",
            "name_pl": "Góra Cecina", "name_uk": "Гора Цецино", "name_hu": "Cecina-hegy", "name_he": "הר צצינה",
        },
        {
            "id": "berda", "kind": "peak", "rank": 2, "elev_m": 515, "lon": 25.9630, "lat": 48.4540,
            "name_ro": "Dl. Berda", "name_de": "Berda", "name_en": "Berda Hill",
            "name_pl": "Wzgórze Berda", "name_uk": "Гора Берда", "name_hu": "Berda-hegy", "name_he": "הר ברדה",
        },
        {
            "id": "pas_tihuta", "kind": "pass", "rank": 1, "elev_m": 1201, "lon": 25.0132, "lat": 47.2620,
            "name_ro": "Pasul Tihuța", "name_de": "Borgo-Pass", "name_en": "Tihuța (Borgo) Pass",
            "name_pl": "Przełęcz Tihuța", "name_uk": "Перевал Тіхуца", "name_hu": "Borgói-hágó", "name_he": "מעבר בורגו",
        },
        {
            "id": "pas_mestecanis", "kind": "pass", "rank": 1, "elev_m": 1096, "lon": 25.3412, "lat": 47.4660,
            "name_ro": "Pasul Mestecăniș", "name_de": "Mestekaneschty-Pass", "name_en": "Mestecăniș Pass",
            "name_pl": "Przełęcz Mestecăniș", "name_uk": "Перевал Местеканіш", "name_hu": "Mesztekanesti-hágó", "name_he": "מעבר מסטקניש",
        },
        {
            "id": "pas_ciumarna", "kind": "pass", "rank": 2, "elev_m": 1100, "lon": 25.6220, "lat": 47.7210,
            "name_ro": "Pasul Ciumârna", "name_de": "Tschumirna-Pass", "name_en": "Ciumârna Pass",
            "name_pl": "Przełęcz Ciumârna", "name_uk": "Перевал Чомирна", "name_hu": "Csomirna-hágó", "name_he": "מעבר צ׳ומירנה",
        },
        {
            "id": "pas_surdin", "kind": "pass", "rank": 2, "elev_m": 1211, "lon": 25.2390, "lat": 47.8280,
            "name_ro": "Pasul Șurdin", "name_de": "Schurdin-Pass", "name_en": "Șurdin Pass",
            "name_pl": "Przełęcz Szurdyn", "name_uk": "Перевал Шурдин", "name_hu": "Surdin-hágó", "name_he": "מעבר שורדין",
        },
    ]

    # Snap peak coordinates to exact DEM summit within ~1.4 km radius so 3D symbol sits right on the ridge crest!
    inv_transform = ~transform
    peak_rows = []
    for p in peaks_spec:
        lon, lat = p["lon"], p["lat"]
        if p["kind"] == "peak":
            mx, my = lonlat_to_mercator(lon, lat)
            col_f, row_f = inv_transform * (mx, my)
            c0, r0 = int(round(col_f)), int(round(row_f))
            rad = int(round(1400.0 / px_size))
            r_min = max(0, r0 - rad)
            r_max = min(raw.shape[0], r0 + rad + 1)
            c_min = max(0, c0 - rad)
            c_max = min(raw.shape[1], c0 + rad + 1)
            patch = raw[r_min:r_max, c_min:c_max]
            if patch.size > 0:
                idx = int(np.argmax(patch))
                dr, dc = divmod(idx, patch.shape[1])
                best_r, best_c = r_min + dr, c_min + dc
                bx, by = transform * (best_c + 0.5, best_r + 0.5)
                # Mercator back to WGS84
                lon = bx * 180.0 / WEB_MERCATOR_HALF_WORLD
                lat = math.degrees(2.0 * math.atan(math.exp((by / WEB_MERCATOR_HALF_WORLD) * math.pi)) - math.pi / 2.0)

        sym = "▲" if p["kind"] == "peak" else "⛉"
        row = dict(p)
        for lang_key in ("ro", "de", "en", "pl", "uk", "hu", "he"):
            nm = p[f"name_{lang_key}"]
            row[f"label_{lang_key}"] = f"{sym} {nm}\n{p['elev_m']} m"
        del row["lon"]
        del row["lat"]
        row["geometry"] = Point(round(lon, 5), round(lat, 5))
        peak_rows.append(row)

    gdf_peaks = gpd.GeoDataFrame(peak_rows, crs="EPSG:4326")
    print(f"  Built peaks layer: {len(gdf_peaks)} peaks & passes")

    # Persist relief GPKG in data/vector/ so future dataset updates can include it without re-contouring
    relief_gpkg = "data/vector/bukovina-relief.gpkg"
    os.makedirs(os.path.dirname(relief_gpkg), exist_ok=True)
    if os.path.exists(relief_gpkg):
        os.remove(relief_gpkg)
    gdf_hypsometry.to_file(relief_gpkg, layer="hypsometry", driver="GPKG")
    gdf_contours.to_file(relief_gpkg, layer="contours", driver="GPKG")
    gdf_peaks.to_file(relief_gpkg, layer="peaks", driver="GPKG")
    print(f"  Saved {relief_gpkg}")

    # Append/replace the 3 relief layers inside SCRATCH/bukovina_1910_all.gpkg and rebuild public/data/bukovina-1910.pmtiles
    print("Step 4/4: Rebuilding public/data/bukovina-1910.pmtiles with relief layers...")
    all_gpkg = os.path.join(SCRATCH, "bukovina_1910_all.gpkg")
    if not os.path.exists(all_gpkg):
        raise FileNotFoundError(f"Expected {all_gpkg} to exist; run update_all_datasets_1869_1941.py first.")

    gdf_hypsometry.to_file(all_gpkg, layer="hypsometry", driver="GPKG")
    gdf_contours.to_file(all_gpkg, layer="contours", driver="GPKG")
    gdf_peaks.to_file(all_gpkg, layer="peaks", driver="GPKG")

    pmtiles_path = "public/data/bukovina-1910.pmtiles"
    tmp_vec_pm = pmtiles_path + ".tmp.pmtiles"
    if os.path.exists(tmp_vec_pm):
        os.remove(tmp_vec_pm)
    subprocess.run([
        "/opt/anaconda3/bin/ogr2ogr",
        "-f", "PMTiles",
        "-dsco", "MINZOOM=5",
        "-dsco", "MAXZOOM=13",
        "-dsco", "NAME=Bukovina 1869-1941 Historical, Ethnographic & Topographic Vector Layers",
        "-dsco", "DESCRIPTION=Ion I. Nistor 1910 + 1869-1941 Censuses + Copernicus GLO-30 Vintage Relief",
        tmp_vec_pm,
        all_gpkg,
    ], check=True)
    os.replace(tmp_vec_pm, pmtiles_path)
    print(f"  Updated {pmtiles_path} ({os.path.getsize(pmtiles_path) / (1024 * 1024):.2f} MB)")


def main():
    tif_paths = download_copernicus_tiles()
    master_3857 = build_master_mercator_dem(tif_paths)
    build_terrain_pmtiles(master_3857, "public/data/bukovina-terrain.pmtiles")
    build_vector_relief_layers(master_3857)


if __name__ == "__main__":
    main()
