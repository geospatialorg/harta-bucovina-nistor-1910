#!/usr/bin/env python3
"""
Generates the high-resolution (2x supersampled -> 1200x630) map-based Open Graph / Twitter
social preview image (`public/og-preview.jpg`, `public/og-preview.png`) and `public/apple-touch-icon.png`
for Ion I. Nistor's 1910 Ethnographic Map of Bukovina interactive edition (`bucovina-1910.geo-spatial.org`).
"""

import json
import math
import os
import geopandas as gpd
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from shapely.geometry import LineString, MultiLineString, Polygon, MultiPolygon

ETHNIC_COLORS = [
    ("romani_1910", "Români", (223, 86, 67)),
    ("ruteni_1910", "Ruteni", (107, 156, 74)),
    ("hutani_1910", "Huțani", (199, 207, 43)),
    ("evrei_1910", "Evrei", (235, 211, 52)),
    ("germani_1910", "Nemți", (105, 174, 184)),
    ("poloni_1910", "Poloni", (114, 106, 91)),
    ("maghiari_1910", "Maghiari", (76, 36, 40)),
    ("lipoveni_1910", "Lipoveni", (220, 154, 38)),
]


def load_font(paths, size):
    for p in paths:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                continue
    return ImageFont.load_default()


def extract_coat_of_arms_rgba(target_height=156):
    """Extracts a crisp, clean RGBA cutout of Bukovina's Coat of Arms from the German plate."""
    im = Image.open("data/harta-geormana-nistor-1910.jpg").convert("RGB")
    crop = im.crop((1415, 210, 1760, 585))
    cw, ch = crop.size
    up = crop.resize((cw * 2, ch * 2), Image.Resampling.BICUBIC)
    arr = np.array(up).astype(np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    is_blue = (b - r > 35) & (b > 110)
    is_red = (r - b > 75) & (r - g > 65) & (r > 145)
    is_yellow = (r > 185) & (g > 165) & (b < 115) & ((r + g) / 2.0 - b > 85)
    is_dark = (r < 105) & (g < 95) & (b < 95)

    seed = ndimage.binary_closing(is_blue | is_red | is_yellow | is_dark, iterations=5)
    filled = ndimage.binary_fill_holes(seed)
    lbl, n = ndimage.label(filled)
    sizes = ndimage.sum(filled, lbl, range(1, n + 1))
    mask = lbl == (int(np.argmax(sizes)) + 1)

    ys, xs = np.where(mask)
    y0, y1 = int(ys.min()), int(ys.max())
    x0, x1 = int(xs.min()), int(xs.max())
    x_mid = int(round(0.5 * (x0 + x1)))

    is_white = mask & (~is_blue) & (~is_red) & (~is_yellow) & (~is_dark)
    is_yellow_c = ndimage.binary_opening(ndimage.binary_closing(mask & is_yellow, iterations=2), iterations=1)
    is_dark_c = mask & is_dark
    edge = mask & (~ndimage.binary_erosion(mask, iterations=4))

    out = np.zeros((up.height, up.width, 4), dtype=np.uint8)
    left = mask.copy()
    left[:, x_mid:] = False
    right = mask.copy()
    right[:, :x_mid] = False

    out[left] = [29, 116, 184, 255]
    out[right] = [220, 55, 36, 255]
    out[is_white] = [248, 245, 236, 255]
    out[is_yellow_c] = [244, 220, 36, 255]
    out[is_dark_c] = [42, 30, 26, 255]
    out[edge] = [35, 25, 22, 255]

    pad = 8
    shield_img = Image.fromarray(out[max(0, y0 - pad):min(up.height, y1 + pad), max(0, x0 - pad):min(up.width, x1 + pad)], "RGBA")
    aspect = shield_img.width / shield_img.height
    tw = int(round(target_height * aspect))
    return shield_img.resize((tw, target_height), Image.Resampling.LANCZOS)


def generate_apple_touch_icon(shield_rgba):
    """Creates a clean 180x180 Apple Touch Icon on warm cream parchment."""
    icon = Image.new("RGBA", (180, 180), (246, 241, 227, 255))
    draw = ImageDraw.Draw(icon)
    draw.rounded_rectangle([6, 6, 173, 173], radius=32, fill=(250, 246, 235, 255), outline=(35, 28, 24, 65), width=3)
    sh_h = 142
    sh_w = int(round(sh_h * (shield_rgba.width / shield_rgba.height)))
    sh_resized = shield_rgba.resize((sh_w, sh_h), Image.Resampling.LANCZOS)
    icon.alpha_composite(sh_resized, ((180 - sh_w) // 2, (180 - sh_h) // 2))
    icon.convert("RGB").save("public/apple-touch-icon.png", "PNG", optimize=True)


def main():
    # Render at 2x supersampling (2400 x 1260) -> downsample to 1200 x 630
    S = 2
    W, H = 1200 * S, 630 * S

    img = Image.new("RGBA", (W, H), (246, 241, 227, 255))
    draw = ImageDraw.Draw(img, "RGBA")

    # Fonts (macOS system TrueType fonts with complete Romanian diacritics support)
    f_serif_b_title = load_font(["/System/Library/Fonts/Supplemental/Georgia Bold.ttf"], 43 * S)
    f_serif_i_sub = load_font(["/System/Library/Fonts/Supplemental/Georgia Italic.ttf"], 20 * S)
    f_serif_deg = load_font(["/System/Library/Fonts/Supplemental/Georgia Bold.ttf"], 10 * S)
    f_serif_cap = load_font(["/System/Library/Fonts/Supplemental/Georgia Bold Italic.ttf", "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"], 11 * S)
    f_serif_nbr = load_font(["/System/Library/Fonts/Supplemental/Georgia.ttf"], 12 * S)
    f_sans_eyebrow = load_font(["/System/Library/Fonts/Supplemental/Arial Bold.ttf"], 11 * S)
    f_sans_body = load_font(["/System/Library/Fonts/Supplemental/Arial.ttf"], 15 * S)
    f_sans_leg = load_font(["/System/Library/Fonts/Supplemental/Arial Bold.ttf"], 13 * S)
    f_sans_url = load_font(["/System/Library/Fonts/Supplemental/Arial Bold.ttf"], 13 * S)
    f_sans_chip = load_font(["/System/Library/Fonts/Supplemental/Arial Bold.ttf"], 10 * S)

    ink = (35, 28, 24, 255)
    cream_inner = (250, 247, 238, 255)

    # Outer & Inner Neatline Coordinates (generous 21px margin band for Ferro/Paris degree labels!)
    ox0, oy0 = 12 * S, 12 * S
    ox1, oy1 = W - 12 * S, H - 12 * S
    ix0, iy0 = 40 * S, 39 * S
    ix1, iy1 = W - 40 * S, H - 39 * S

    # Fill inner canvas
    draw.rectangle([ix0, iy0, ix1, iy1], fill=(244, 239, 225, 255))

    # Map area occupies right side: x in [532*S .. ix1], y in [iy0 .. iy1]
    map_x0 = 532 * S
    map_x1 = ix1
    map_y0 = iy0
    map_y1 = iy1

    # Geographic bounds of Bukovina for crisp framing
    lon_min, lon_max = 24.84, 26.58
    lat_min, lat_max = 47.19, 48.70
    cos_lat = math.cos(math.radians(47.95))

    avail_w = (map_x1 - map_x0) - 36 * S
    avail_h = (map_y1 - map_y0) - 32 * S
    geo_w = (lon_max - lon_min) * cos_lat
    geo_h = lat_max - lat_min
    scale = min(avail_w / geo_w, avail_h / geo_h)

    cx_geo = 0.5 * (lon_min + lon_max)
    cy_geo = 0.5 * (lat_min + lat_max)
    cx_px = 0.5 * (map_x0 + map_x1) + 6 * S
    cy_px = 0.5 * (map_y0 + map_y1)

    def proj(lon, lat):
        px = cx_px + (lon - cx_geo) * cos_lat * scale
        py = cy_px - (lat - cy_geo) * scale
        return (px, py)

    # Load spatial layers from GPKG & GeoJSON
    gpkg = "public/data/bukovina-1900-1910-complet.gpkg"
    gdf_outline = gpd.read_file(gpkg, layer="bukovina_outline")
    gdf_borders = gpd.read_file(gpkg, layer="borders")
    gdf_rivers = gpd.read_file(gpkg, layer="rivers")
    with open("public/data/bukovina-localities-enriched.geojson", "r", encoding="utf-8") as f:
        loc_fc = json.load(f)

    # 1. Subtle graticule lines across map zone
    PARIS_OFFSET = 2 + 20 / 60 + 14.025 / 3600 - 0.0055
    for p_lon in [22.5, 23.0, 23.5, 24.0]:
        w_lon = p_lon + PARIS_OFFSET
        p_top = proj(w_lon, 48.85)
        p_bot = proj(w_lon, 47.05)
        if map_x0 <= p_top[0] <= map_x1:
            draw.line([p_top, p_bot], fill=(65, 55, 46, 68), width=1 * S)
    for g_lat in [47.5, 48.0, 48.5]:
        p_l = (map_x0, proj(cx_geo, g_lat)[1])
        p_r = (map_x1, proj(cx_geo, g_lat)[1])
        if map_y0 <= p_l[1] <= map_y1:
            draw.line([p_l, p_r], fill=(65, 55, 46, 68), width=1 * S)

    # 2. Draw Nistor's Peach-Orange Territorial Halo + Bright Cream Bukovina Interior
    def draw_poly_geom(geom, fill_col=None, outline_col=None, width_px=1):
        polys = [geom] if isinstance(geom, Polygon) else list(geom.geoms)
        for poly in polys:
            pts = [proj(x, y) for x, y in poly.exterior.coords]
            if fill_col:
                draw.polygon(pts, fill=fill_col)
            if outline_col and len(pts) >= 2:
                draw.line(pts, fill=outline_col, width=width_px, joint="curve")

    for _, row in gdf_outline.iterrows():
        # Outer peach halo via buffered outline in degree space (~0.024 deg)
        halo_geom = row.geometry.buffer(0.024)
        draw_poly_geom(halo_geom, fill_col=(236, 153, 107, 155))
        draw_poly_geom(row.geometry, fill_col=(251, 248, 239, 255))

    # 3. Draw OSM Hydrography (tapering sepia-ink rivers)
    for _, row in gdf_rivers.iterrows():
        geom = row.geometry
        if geom is None or geom.is_empty:
            continue
        tier = int(row.get("tier", 3) or 3)
        w_riv = (3 if tier == 1 else (2 if tier == 2 else 1)) * S
        alpha_riv = 205 if tier == 1 else (165 if tier == 2 else 115)
        lines = [geom] if isinstance(geom, LineString) else list(geom.geoms)
        for ln in lines:
            pts = [proj(x, y) for x, y in ln.coords]
            # Clip points roughly to map pane
            if any(p[0] >= map_x0 - 20 * S for p in pts):
                draw.line(pts, fill=(52, 43, 37, alpha_riv), width=w_riv, joint="curve")

    # 4. Draw 1910 District & Crownland Borders
    for _, row in gdf_borders.iterrows():
        bcls = row.get("border_class", "")
        if bcls == "modern_ro_ua":
            continue
        geom = row.geometry
        if geom is None or geom.is_empty:
            continue
        lines = [geom] if isinstance(geom, LineString) else list(geom.geoms)
        for ln in lines:
            pts = [proj(x, y) for x, y in ln.coords]
            if bcls in ("imperial", "crownland"):
                draw.line(pts, fill=(32, 25, 21, 245), width=3 * S, joint="curve")
            elif bcls == "district":
                draw.line(pts, fill=(40, 32, 27, 175), width=2 * S)

    # 5. Neighboring Territory Labels (positioned cleanly outside Bukovina's halo)
    neighbors = [
        (25.02, 48.36, "G A L I Ț I A"),
        (26.44, 48.35, "B A S A R A B I A"),
        (26.43, 47.76, "R O M Â N I A"),
        (24.99, 47.34, "U N G A R I A"),
    ]
    for nlon, nlat, ntxt in neighbors:
        nx, ny = proj(nlon, nlat)
        if map_x0 + 20 * S < nx < map_x1 - 20 * S and map_y0 + 16 * S < ny < map_y1 - 16 * S:
            draw.text((nx, ny), ntxt, font=f_serif_nbr, fill=(55, 44, 37, 185), anchor="mm")

    # 6. Draw all 336 Nistor Proportional Pie-Chart Diagrams (combining Cernăuți + suburbs as on Nistor's plate)
    feats = []
    for ft in loc_fc["features"]:
        pr = ft["properties"]
        if pr.get("status") == "suburbie":
            continue
        lon, lat = ft["geometry"]["coordinates"]
        feats.append((lon, lat, pr))

    # Sort largest first or smallest first? Draw medium/small first and major towns on top so Cernăuți/Suceava/Rădăuți shine!
    feats.sort(key=lambda x: x[2].get("total_1910", 0))

    def radius_for_pop(pop, is_cz=False):
        if is_cz or pop >= 50000:
            return 20.5 * S
        if pop >= 10000:
            return 13.5 * S
        if pop >= 5000:
            return 9.6 * S
        if pop >= 2500:
            return 7.4 * S
        if pop >= 1000:
            return 5.6 * S
        return 4.1 * S

    capital_labels = []
    for lon, lat, pr in feats:
        px, py = proj(lon, lat)
        if not (map_x0 + 8 * S <= px <= map_x1 - 8 * S and map_y0 + 8 * S <= py <= map_y1 - 8 * S):
            continue
        is_cz = pr.get("id") == "cernauti_urban_00"
        if is_cz and pr.get("cernauti_metro_breakdown_1910"):
            bd = pr["cernauti_metro_breakdown_1910"]
            if isinstance(bd, str):
                bd = json.loads(bd)
            vals = [(col, bd.get(k.replace("_1910", ""), 0)) for k, _, col in ETHNIC_COLORS]
            pop = pr.get("cernauti_metro_1910", pr.get("total_1910", 85458))
        else:
            vals = [(col, pr.get(k, 0) or 0) for k, _, col in ETHNIC_COLORS]
            pop = pr.get("total_1910", 0) or 0

        tot = sum(v for _, v in vals)
        if tot <= 0:
            continue

        r = radius_for_pop(pop, is_cz=is_cz)
        is_town = is_cz or pop >= 10000 or pr.get("status") == "oras"
        if is_town:
            r_out = r + 2.8 * S
            draw.ellipse([px - r_out, py - r_out, px + r_out, py + r_out], fill=(250, 246, 235, 245), outline=ink, width=int(1.4 * S))

        bbox = [px - r, py - r, px + r, py + r]
        ang = -90.0
        for col, v in vals:
            if v <= 0:
                continue
            sweep = (v / tot) * 360.0
            draw.pieslice(bbox, start=ang, end=ang + sweep, fill=col + (255,), outline=(35, 28, 24, 210), width=max(1, int(0.9 * S)))
            ang += sweep
        draw.ellipse(bbox, fill=None, outline=ink, width=int(1.4 * S))

        key_cities = {
            "Cernăuți": ("CERNĂUȚI", 0, 1),
            "Cernăuți (oraș)": ("CERNĂUȚI", 0, 1),
            "Suceava": ("SUCEAVA", 16, 1),
            "Rădăuți": ("RĂDĂUȚI", -18, 1),
            "Câmpulung": ("CÂMPULUNG", 0, 1),
            "Siret": ("SIRET", 18, 0),
            "Storojineț": ("STOROJINEȚ", -22, 1),
            "Vijnița": ("VIJNIȚA", -20, -1),
            "Zastavna": ("ZASTAVNA", 0, -1),
            "Dorna-Vatra": ("VATRA DORNEI", 0, 1),
        }
        nm_raw = pr.get("name_1910_ro", "")
        if nm_raw in key_cities:
            lbl_txt, dx_off, dy_dir = key_cities[nm_raw]
            capital_labels.append((px + dx_off * S, py, r + (3 * S if is_town else 1 * S), lbl_txt, dy_dir))

    # Draw crisp haloed labels for key cities & capitals
    for px, py, rad, nm, dy_dir in capital_labels:
        if dy_dir == 0:
            ly = py
            lx = px + rad + 20 * S
        elif dy_dir < 0:
            lx = px
            ly = py - rad - 9 * S
        else:
            lx = px
            ly = py + rad + 10 * S
        for dx_h in (-2 * S, 0, 2 * S):
            for dy_h in (-2 * S, 0, 2 * S):
                if dx_h or dy_h:
                    draw.text((lx + dx_h, ly + dy_h), nm, font=f_serif_cap, fill=(250, 247, 238, 242), anchor="mm")
        draw.text((lx, ly), nm, font=f_serif_cap, fill=(24, 18, 15, 255), anchor="mm")

    # 7. Left Editorial Cartouche Panel (clean lithographic parchment panel with soft shadow/border)
    card_x0, card_y0 = ix0 + 16 * S, iy0 + 14 * S
    card_x1, card_y1 = 524 * S, iy1 - 14 * S
    draw.rounded_rectangle([card_x0, card_y0, card_x1, card_y1], radius=10 * S, fill=(251, 248, 240, 248), outline=(35, 28, 24, 60), width=int(1.5 * S))

    pad_x = card_x0 + 24 * S
    cur_y = card_y0 + 22 * S

    # Coat of Arms + Eyebrow
    shield_rgba = extract_coat_of_arms_rgba(target_height=84 * S)
    generate_apple_touch_icon(shield_rgba)
    img.alpha_composite(shield_rgba, (pad_x, cur_y))

    eb_x = pad_x + shield_rgba.width + 16 * S
    draw.rounded_rectangle([eb_x, cur_y + 2 * S, eb_x + 258 * S, cur_y + 26 * S], radius=12 * S, fill=(176, 48, 34, 255))
    draw.text((eb_x + 129 * S, cur_y + 14 * S), "ZIUA BUCOVINEI · GEO-SPATIAL.ORG", font=f_sans_eyebrow, fill=(255, 252, 246, 255), anchor="mm")
    draw.text((eb_x, cur_y + 46 * S), "Recensămintele din 1900 & 1910", font=f_sans_leg, fill=(62, 51, 43, 255), anchor="lm")
    draw.text((eb_x, cur_y + 68 * S), "Scara originală 1 : 300.000 · 341 localități", font=f_sans_body, fill=(94, 80, 68, 255), anchor="lm")

    cur_y += 102 * S

    # Main Title
    draw.text((pad_x, cur_y), "Harta Etnografică", font=f_serif_b_title, fill=ink)
    cur_y += 49 * S
    draw.text((pad_x, cur_y), "a Bucovinei (1910)", font=f_serif_b_title, fill=ink)
    cur_y += 52 * S
    draw.text((pad_x, cur_y), "după istoricul Ion I. Nistor — Ediție Interactivă", font=f_serif_i_sub, fill=(142, 42, 30, 255))
    cur_y += 34 * S

    # Divider rule
    draw.line([(pad_x, cur_y), (card_x1 - 26 * S, cur_y)], fill=(35, 28, 24, 55), width=int(1.5 * S))
    cur_y += 16 * S

    # Concise description lines
    desc_lines = [
        "Reconstituire cartografică 100% vectorială cu diagrame",
        "etnografice, lingvistice și confesionale interactive,",
        "hărți originale georeferențiate, studiu istoric și date deschise.",
    ]
    for dl in desc_lines:
        draw.text((pad_x, cur_y), dl, font=f_sans_body, fill=(58, 49, 41, 255))
        cur_y += 22 * S

    cur_y += 12 * S

    # 8-Color Nistor Key (2 rows x 4 columns)
    col_w = (card_x1 - card_x0 - 52 * S) // 4
    for idx, (_, label_ro, rgb) in enumerate(ETHNIC_COLORS):
        r_i = idx // 4
        c_i = idx % 4
        gx = pad_x + c_i * col_w
        gy = cur_y + r_i * (28 * S)
        cr = 7 * S
        draw.ellipse([gx, gy, gx + 2 * cr, gy + 2 * cr], fill=rgb + (255,), outline=ink, width=int(1.3 * S))
        draw.text((gx + 2 * cr + 6 * S, gy + cr), label_ro, font=f_sans_leg, fill=ink, anchor="lm")

    # Footer bar at bottom of card
    fy = card_y1 - 32 * S
    draw.line([(pad_x, fy - 14 * S), (card_x1 - 26 * S, fy - 14 * S)], fill=(35, 28, 24, 45), width=1 * S)
    draw.text((pad_x, fy + 2 * S), "bucovina-1910.geo-spatial.org", font=f_sans_url, fill=(168, 44, 30, 255), anchor="lm")

    chips = ["MapLibre GL", "PMTiles", "GPKG"]
    cx_chip = card_x1 - 26 * S
    for ch_txt in reversed(chips):
        bbox_t = draw.textbbox((0, 0), ch_txt, font=f_sans_chip)
        tw = (bbox_t[2] - bbox_t[0]) + 14 * S
        draw.rounded_rectangle([cx_chip - tw, fy - 9 * S, cx_chip, fy + 13 * S], radius=6 * S, fill=(238, 231, 214, 255), outline=(35, 28, 24, 55), width=1 * S)
        draw.text((cx_chip - tw // 2, fy + 2 * S), ch_txt, font=f_sans_chip, fill=(52, 44, 37, 255), anchor="mm")
        cx_chip -= tw + 6 * S

    # 8. Authentic Outer Lithographic Double Frame + 5-arcminute Alternating Ladder Border
    # Cream margin mask outside [ix0, iy0, ix1, iy1]
    draw.rectangle([0, 0, W, iy0], fill=cream_inner)
    draw.rectangle([0, iy1, W, H], fill=cream_inner)
    draw.rectangle([0, 0, ix0, H], fill=cream_inner)
    draw.rectangle([ix1, 0, W, H], fill=cream_inner)

    lad = 5 * S
    # Alternating black/white segments around all 4 edges
    seg_px = 28 * S
    for i, x in enumerate(range(ix0, ix1, seg_px)):
        x_end = min(ix1, x + seg_px)
        if i % 2 == 1:
            draw.rectangle([x, iy0 - lad, x_end, iy0], fill=ink)
            draw.rectangle([x, iy1, x_end, iy1 + lad], fill=ink)
    for i, y in enumerate(range(iy0, iy1, seg_px)):
        y_end = min(iy1, y + seg_px)
        if i % 2 == 1:
            draw.rectangle([ix0 - lad, y, ix0, y_end], fill=ink)
            draw.rectangle([ix1, y, ix1 + lad, y_end], fill=ink)

    draw.rectangle([ox0, oy0, ox1, oy1], outline=ink, width=int(2.6 * S))
    draw.rectangle([ox0 + 4 * S, oy0 + 4 * S, ox1 - 4 * S, oy1 - 4 * S], outline=ink, width=1 * S)
    draw.rectangle([ix0 - lad, iy0 - lad, ix1 + lad, iy1 + lad], outline=ink, width=int(1.2 * S))
    draw.rectangle([ix0, iy0, ix1, iy1], outline=ink, width=int(1.2 * S))

    # Ferro (top) & Paris (bottom) degree inscriptions centered inside margin band!
    top_mid_y = int(0.5 * ((oy0 + 4 * S) + (iy0 - lad)))
    bot_mid_y = int(0.5 * ((iy1 + lad) + (oy1 - 4 * S)))
    for p_lon, ferro_lbl, paris_lbl in [
        (23.0, "43° la est de Ferro", "23° la Est de Paris"),
        (23.5, "30′", "30′"),
        (24.0, "44°", "24°"),
    ]:
        tx, _ = proj(p_lon + PARIS_OFFSET, 48.0)
        if map_x0 + 20 * S < tx < ix1 - 30 * S:
            draw.line([(tx, oy0 + 4 * S), (tx, iy0 - lad)], fill=ink, width=1 * S)
            draw.text((tx + 5 * S, top_mid_y), ferro_lbl, font=f_serif_deg, fill=ink, anchor="lm")
            draw.line([(tx, iy1 + lad), (tx, oy1 - 4 * S)], fill=ink, width=1 * S)
            draw.text((tx + 5 * S, bot_mid_y), paris_lbl, font=f_serif_deg, fill=ink, anchor="lm")

    for g_lat, lat_lbl in [(48.5, "30′"), (48.0, "48°"), (47.5, "30′")]:
        _, ty = proj(cx_geo, g_lat)
        if iy0 + 20 * S < ty < iy1 - 20 * S:
            draw.line([(ix1 + lad, ty), (ox1 - 4 * S, ty)], fill=ink, width=1 * S)
            draw.text((int(0.5 * ((ix1 + lad) + (ox1 - 4 * S))), ty - 8 * S), lat_lbl, font=f_serif_deg, fill=ink, anchor="mm")

    # Downsample 2x -> 1200x630 with Lanczos anti-aliasing
    final_rgb = img.resize((1200, 630), Image.Resampling.LANCZOS).convert("RGB")
    final_rgb.save("public/og-preview.jpg", "JPEG", quality=92, subsampling=0, optimize=True)
    final_rgb.save("public/og-preview.png", "PNG", optimize=True)

    jpg_kb = os.path.getsize("public/og-preview.jpg") / 1024
    png_kb = os.path.getsize("public/og-preview.png") / 1024
    print(f"Generated public/og-preview.jpg ({jpg_kb:.1f} KB), public/og-preview.png ({png_kb:.1f} KB), and public/apple-touch-icon.png")


if __name__ == "__main__":
    main()
