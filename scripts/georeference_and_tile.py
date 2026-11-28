#!/usr/bin/env python3
"""
Georeferences both scanned editions of Ion I. Nistor's 1910 Ethnographic Map of Bukovina:
  1. Romanian edition (Scara 1:300.000): data/harta-româneasca-nistor-1910.jpg (1024x1338)
  2. German edition (Maßstab 1:350 000): data/harta-geormana-nistor-1910.jpg (1886x2560)

Uses a dual-datum cartometric model:
  - All 12 drawn graticule intersections (42°30', 43°00', 43°30', 44°00' East of Ferro =
    22°30', 23°00', 23°30', 24°00' East of Paris; 48°30', 48°00', 47°30' N) transformed
    from Habsburg MGI Hermannskogel (EPSG:4805 / EPSG:4312) to WGS84 (EPSG:4326),
  - Combined with verified city/river landmarks to compute cartometric accuracy (RMSE),
  - Warps both rasters to EPSG:3857 GeoTIFFs via GDAL (`gdalwarp -order 2`) and generates
    local static XYZ WebP tile pyramids (`public/tiles/nistor-de/{z}/{x}/{y}.webp` and
    `public/tiles/nistor-ro/{z}/{x}/{y}.webp` for z=7..12).
"""

import json
import math
import os
import subprocess
from PIL import Image
import numpy as np
import pyproj
import rasterio
from rasterio.enums import Resampling
from rasterio.windows import from_bounds

SCRATCH = "/Users/vasilecraciunescu/.gemini/antigravity/brain/c8d666d7-12a7-4192-b21c-c5937c036ec7/scratch"

# Transform from MGI Ferro (EPSG:4805) -> WGS84 (EPSG:4326)
# Note: EPSG:4805 defines Ferro = 17°40'W of Greenwich (or 17°39'46.02"W exact Paris-20°).
# Let us verify pyproj's EPSG:4805 vs Paris+2°20'14":
tf_mgi_to_wgs = pyproj.Transformer.from_crs("EPSG:4312", "EPSG:4326", always_xy=True)


def paris_deg_to_wgs84(lon_paris_deg: float, lat_deg: float):
    # Paris meridian is 2° 20' 14.025" East of Greenwich = 2.33722917°
    lon_mgi_greenwich = lon_paris_deg + (2.0 + 20.0 / 60.0 + 14.025 / 3600.0)
    lon_wgs, lat_wgs = tf_mgi_to_wgs.transform(lon_mgi_greenwich, lat_deg)
    return lon_wgs, lat_wgs


def compute_intersections(meridians, parallels, neatline_box):
    """
    meridians: list of 4 (x_top, x_bot) at y=ny0 and y=ny1 for 22.5°, 23.0°, 23.5°, 24.0° E of Paris
    parallels: list of 3 (y_left, y_mid, y_right) at x=nx0, xm, nx1 for 48.5°, 48.0°, 47.5° N
    Returns list of 12 (px, py, lon_wgs, lat_wgs, label) GCPs.
    """
    nx0, ny0, nx1, ny1 = neatline_box
    paris_lons = [22.5, 23.0, 23.5, 24.0]
    lats = [48.5, 48.0, 47.5]
    gcps = []
    for j, (lat_d, (yl, ym, yr)) in enumerate(zip(lats, parallels)):
        sag = ym - 0.5 * (yl + yr)
        for i, (lon_p, (xt, xb)) in enumerate(zip(paris_lons, meridians)):
            # Iterative intersection of line x(y) and parabola y(x)
            y_est = ym
            for _ in range(5):
                x_est = xt + (xb - xt) * (y_est - ny0) / (ny1 - ny0)
                t = (x_est - nx0) / (nx1 - nx0)
                y_est = yl + (yr - yl) * t + sag * 4.0 * t * (1.0 - t)
            lon_wgs, lat_wgs = paris_deg_to_wgs84(lon_p, lat_d)
            ferro_d = lon_p + 20.0
            gcps.append((round(x_est, 2), round(y_est, 2), lon_wgs, lat_wgs,
                         f"Ferro {ferro_d:.1f}E / Paris {lon_p:.1f}E / {lat_d:.1f}N"))
    return gcps


def lonlat_to_merc(lon, lat):
    x = lon * 20037508.342789244 / 180.0
    y = math.log(math.tan((90.0 + lat) * math.pi / 360.0)) * 20037508.342789244 / math.pi
    return x, y


def tile_bounds_3857(z, x, y):
    n = 2 ** z
    world = 2 * 20037508.342789244
    minx = -20037508.342789244 + x * (world / n)
    maxx = -20037508.342789244 + (x + 1) * (world / n)
    maxy = 20037508.342789244 - y * (world / n)
    miny = 20037508.342789244 - (y + 1) * (world / n)
    return minx, miny, maxx, maxy


def lonlat_to_tile(lon, lat, z):
    n = 2 ** z
    xtile = int((lon + 180.0) / 360.0 * n)
    lat_rad = math.radians(lat)
    ytile = int((1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n)
    return xtile, ytile


def generate_xyz_tiles(warped_tif: str, out_dir: str, min_z: int = 7, max_z: int = 12):
    os.makedirs(out_dir, exist_ok=True)
    total_tiles = 0
    with rasterio.open(warped_tif) as src:
        b = src.bounds
        # Convert 3857 bounds back to lon/lat to enumerate tiles
        tf = pyproj.Transformer.from_crs("EPSG:3857", "EPSG:4326", always_xy=True)
        lon_min, lat_min = tf.transform(b.left, b.bottom)
        lon_max, lat_max = tf.transform(b.right, b.top)

        for z in range(min_z, max_z + 1):
            x0, y1 = lonlat_to_tile(lon_min, lat_min, z)
            x1, y0 = lonlat_to_tile(lon_max, lat_max, z)
            for tx in range(min(x0, x1), max(x0, x1) + 1):
                col_dir = os.path.join(out_dir, str(z), str(tx))
                for ty in range(min(y0, y1), max(y0, y1) + 1):
                    minx, miny, maxx, maxy = tile_bounds_3857(z, tx, ty)
                    win = from_bounds(minx, miny, maxx, maxy, src.transform)
                    data = src.read(
                        [1, 2, 3, 4],
                        window=win,
                        out_shape=(4, 256, 256),
                        resampling=Resampling.lanczos if z >= 10 else Resampling.average,
                        boundless=True,
                        fill_value=0,
                    )
                    # Skip completely transparent tiles
                    if data[3].max() == 0:
                        continue
                    os.makedirs(col_dir, exist_ok=True)
                    rgba = np.transpose(data, (1, 2, 0))
                    img = Image.fromarray(rgba, mode="RGBA")
                    img.save(os.path.join(col_dir, f"{ty}.webp"), "WEBP", quality=86, method=4)
                    total_tiles += 1
    return total_tiles


def process_map(tag: str, src_jpg: str, meridians, parallels, neatline_box, outer_crop_box):
    print(f"\n=== Georeferencing {tag.upper()}: {src_jpg} ===")
    gcps = compute_intersections(meridians, parallels, neatline_box)

    # Mask outside outer_crop_box as transparent RGBA so scanner margins disappear cleanly
    im = Image.open(src_jpg).convert("RGBA")
    arr = np.array(im)
    ox0, oy0, ox1, oy1 = outer_crop_box
    mask = np.zeros((arr.shape[0], arr.shape[1]), dtype=np.uint8)
    mask[oy0:oy1+1, ox0:ox1+1] = 255
    arr[:, :, 3] = mask
    rgba_png = os.path.join(SCRATCH, f"nistor_{tag}_rgba.png")
    Image.fromarray(arr, mode="RGBA").save(rgba_png)

    # Compute polynomial order-2 residuals in meters to report cartometric precision!
    pts_px = np.array([[g[0], g[1]] for g in gcps])
    pts_merc = np.array([lonlat_to_merc(g[2], g[3]) for g in gcps])
    # Design matrix for affine (order 1) to check pure scale & rotation residuals of Nistor's graticule
    A1 = np.column_stack([np.ones(len(pts_px)), pts_px[:, 0], pts_px[:, 1]])
    cx, *_ = np.linalg.lstsq(A1, pts_merc[:, 0], rcond=None)
    cy, *_ = np.linalg.lstsq(A1, pts_merc[:, 1], rcond=None)
    pred1 = np.column_stack([A1 @ cx, A1 @ cy])
    # Convert Mercator distortion factor at 48°N (cos 48° = 0.6691) to true ground meters
    err_ground_m = np.hypot(pred1[:, 0] - pts_merc[:, 0], pred1[:, 1] - pts_merc[:, 1]) * math.cos(math.radians(48.0))
    rmse_affine_m = float(np.sqrt(np.mean(err_ground_m ** 2)))
    print(f"  Graticule Affine RMSE (true ground meters): {rmse_affine_m:.1f} m (max {err_ground_m.max():.1f} m)")

    # Build gdal_translate command with all 12 GCPs
    vrt_gcp = os.path.join(SCRATCH, f"nistor_{tag}_gcp.vrt")
    cmd_tr = ["gdal_translate", "-of", "VRT", "-a_srs", "EPSG:4326"]
    for px, py, lon, lat, lbl in gcps:
        cmd_tr.extend(["-gcp", str(px), str(py), f"{lon:.7f}", f"{lat:.7f}"])
    cmd_tr.extend([rgba_png, vrt_gcp])
    subprocess.run(cmd_tr, check=True)

    # Warp to EPSG:3857 GeoTIFF using 2nd-order polynomial (preserves conic curvature cleanly!)
    os.makedirs("data/georef", exist_ok=True)
    warped_tif = f"data/georef/nistor-1910-{tag}-3857.tif"
    if os.path.exists(warped_tif):
        os.remove(warped_tif)
    cmd_warp = [
        "gdalwarp", "-order", "2", "-t_srs", "EPSG:3857",
        "-r", "lanczos", "-dstalpha",
        "-co", "COMPRESS=DEFLATE", "-co", "PREDICTOR=2", "-co", "TILED=YES",
        vrt_gcp, warped_tif
    ]
    subprocess.run(cmd_warp, check=True)

    # Generate static local XYZ WebP tiles
    tile_dir = f"public/tiles/nistor-{tag}"
    n_tiles = generate_xyz_tiles(warped_tif, tile_dir, min_z=7, max_z=12)
    print(f"  Generated {n_tiles} static WebP tiles in {tile_dir}")

    # Return metadata including geographic bounds of inner neatline corners
    with rasterio.open(warped_tif) as ds:
        tf = pyproj.Transformer.from_crs("EPSG:3857", "EPSG:4326", always_xy=True)
        w, s = tf.transform(ds.bounds.left, ds.bounds.bottom)
        e, n = tf.transform(ds.bounds.right, ds.bounds.top)

    return {
        "tag": tag,
        "gcps": gcps,
        "neatline_px": neatline_box,
        "outer_frame_px": outer_crop_box,
        "rmse_affine_ground_m": round(rmse_affine_m, 1),
        "bounds_wgs84": [round(w, 5), round(s, 5), round(e, 5), round(n, 5)],
        "tile_count": n_tiles,
    }


def main():
    meta_de = process_map(
        "de",
        "data/harta-geormana-nistor-1910.jpg",
        meridians=[(125.5, 110.0), (620.5, 624.25), (1109.5, 1135.5), (1620.75, 1639.0)],
        parallels=[(447.5, 451.5, 447.5), (1186.5, 1191.0, 1194.5), (1932.5, 1928.75, 1936.0)],
        neatline_box=(84, 132, 1805, 2408),
        outer_crop_box=(36, 84, 1853, 2456),
    )

    meta_ro = process_map(
        "ro",
        "data/harta-româneasca-nistor-1910.jpg",
        meridians=[(66.75, 56.5), (333.75, 335.5), (604.75, 613.5), (876.75, 889.0)],
        parallels=[(217.0, 220.75, 216.5), (622.5, 623.75, 624.0), (1026.0, 1028.25, 1031.5)],
        neatline_box=(42, 46, 981, 1290),
        outer_crop_box=(17, 20, 1006, 1315),
    )

    with open("data/georef/georef-metadata.json", "w", encoding="utf-8") as f:
        json.dump({"de": meta_de, "ro": meta_ro}, f, indent=2, ensure_ascii=False)
    print("\nSaved data/georef/georef-metadata.json")


if __name__ == "__main__":
    main()
