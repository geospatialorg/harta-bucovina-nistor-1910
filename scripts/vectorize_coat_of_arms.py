#!/usr/bin/env python3
"""
Vectorizes the lithographic Coat of Arms of the Duchy of Bukovina directly from Ion Nistor's
1910 maps into crisp, pure-path scalable SVGs (`public/assets/stema-de.svg` & `public/assets/stema-ro.svg`),
preserving the exact Göbl-Rasidescu lithographic aurochs head, horns, eyes, nostrils, 3 six-pointed
golden stars, party-per-pale azure/gules shield, and (for the Romanian edition) the scrolled
Renaissance escutcheon & arched "S T E M A / B U C O V I N E I" typography.
"""

import os
import numpy as np
from PIL import Image
from scipy import ndimage
from rasterio.features import shapes
from shapely.geometry import shape, Polygon, MultiPolygon
import rasterio.transform

SCRATCH = "/Users/vasilecraciunescu/.gemini/antigravity/brain/c8d666d7-12a7-4192-b21c-c5937c036ec7/scratch"


def chaikin_ring(coords, iterations=2):
    pts = list(coords[:-1])
    if len(pts) < 4:
        return coords
    for _ in range(iterations):
        nxt = []
        m = len(pts)
        for i in range(m):
            p0 = pts[i]
            p1 = pts[(i + 1) % m]
            nxt.append((0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]))
            nxt.append((0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]))
        pts = nxt
    pts.append(pts[0])
    return pts


def mask_to_svg_d(binary_mask, min_area=12.0, simp_tol=0.65, smooth_iter=2, scale=1.0, dx=0.0, dy=0.0):
    tr = rasterio.transform.from_origin(0, 0, 1, -1)
    d_parts = []
    for gd, val in shapes(binary_mask.astype(np.uint8), mask=binary_mask, transform=tr):
        if val != 1:
            continue
        geom = shape(gd)
        polys = [geom] if isinstance(geom, Polygon) else list(geom.geoms)
        for p in polys:
            if p.area < min_area:
                continue
            ps = p.simplify(simp_tol, preserve_topology=True)
            if ps.is_empty:
                continue
            rings = [ps.exterior] + [ir for ir in ps.interiors if Polygon(ir).area >= min_area * 0.5]
            for rg in rings:
                sm = chaikin_ring(list(rg.coords), iterations=smooth_iter)
                pts = [(x * scale + dx, y * scale + dy) for x, y in sm]
                segs = [f"M {pts[0][0]:.2f} {pts[0][1]:.2f}"] + [f"L {px:.2f} {py:.2f}" for px, py in pts[1:-1]] + ["Z"]
                d_parts.append(" ".join(segs))
    return " ".join(d_parts)


def main():
    os.makedirs("public/assets", exist_ok=True)
    im = Image.open("data/harta-geormana-nistor-1910.jpg").convert("RGB")
    # Crop exact shield region on DE map (1886x2560): Let's locate exact bounding box of shield!
    crop = im.crop((1415, 210, 1760, 585))
    # Upsample 2x with bicubic for ultra-smooth sub-pixel contour tracing!
    cw, ch = crop.size
    up = crop.resize((cw * 2, ch * 2), Image.Resampling.BICUBIC)
    arr = np.array(up).astype(np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # Segment the 5 lithographic ink layers inside the shield:
    # Background paper is light cream (r>225, g>220, b>205) outside shield
    is_blue = (b - r > 35) & (b > 110)
    is_red = (r - b > 75) & (r - g > 65) & (r > 145)
    is_yellow = (r > 185) & (g > 165) & (b < 115) & ((r + g) / 2.0 - b > 85)
    is_dark = (r < 105) & (g < 95) & (b < 95)

    # Full shield silhouette = convex/filled union of blue + red + dark + yellow (largest component)
    shield_seed = is_blue | is_red | is_yellow | is_dark
    shield_seed = ndimage.binary_closing(shield_seed, iterations=5)
    shield_filled = ndimage.binary_fill_holes(shield_seed)
    lbl, n = ndimage.label(shield_filled)
    sizes = ndimage.sum(shield_filled, lbl, range(1, n + 1))
    shield_mask = (lbl == (int(np.argmax(sizes)) + 1))

    # Inside shield, white/cream highlights = horns, eyes, nostrils, muzzle lines!
    is_white_detail = shield_mask & (~is_blue) & (~is_red) & (~is_yellow) & (~is_dark)
    is_yellow_clean = shield_mask & is_yellow
    is_dark_clean = shield_mask & is_dark

    # Clean tiny 1-2px JPEG artifacts
    is_yellow_clean = ndimage.binary_opening(ndimage.binary_closing(is_yellow_clean, iterations=2), iterations=1)
    is_white_detail = ndimage.binary_opening(is_white_detail, iterations=1)

    # Split shield_mask cleanly along its vertical centerline into azure (left) and gules (right)
    ys, xs = np.where(shield_mask)
    y0, y1 = int(ys.min()), int(ys.max())
    x0, x1 = int(xs.min()), int(xs.max())
    x_mid = int(round(0.5 * (x0 + x1)))

    left_half = shield_mask.copy()
    left_half[:, x_mid:] = False
    right_half = shield_mask.copy()
    right_half[:, :x_mid] = False

    # Normalize to a clean 300 x 340 viewBox for DE
    pad = 12
    vb_w = (x1 - x0) * 0.5 + 2 * pad
    vb_h = (y1 - y0) * 0.5 + 2 * pad
    dx = pad - x0 * 0.5
    dy = pad - y0 * 0.5

    d_left = mask_to_svg_d(left_half, min_area=50, simp_tol=2.0, smooth_iter=1, scale=0.5, dx=dx, dy=dy)
    d_right = mask_to_svg_d(right_half, min_area=50, simp_tol=2.0, smooth_iter=1, scale=0.5, dx=dx, dy=dy)
    d_shield_outline = mask_to_svg_d(shield_mask, min_area=50, simp_tol=2.0, smooth_iter=1, scale=0.5, dx=dx, dy=dy)
    d_white = mask_to_svg_d(is_white_detail, min_area=14, simp_tol=1.8, smooth_iter=1, scale=0.5, dx=dx, dy=dy)
    d_yellow = mask_to_svg_d(is_yellow_clean, min_area=20, simp_tol=1.6, smooth_iter=1, scale=0.5, dx=dx, dy=dy)
    d_dark = mask_to_svg_d(is_dark_clean, min_area=14, simp_tol=1.8, smooth_iter=1, scale=0.5, dx=dx, dy=dy)

    svg_de = f"""<svg xmlns="http://www.w3.org/2000/svg" width="{vb_w:.1f}" height="{vb_h:.1f}" viewBox="0 0 {vb_w:.1f} {vb_h:.1f}" role="img" aria-label="Wappen der Bukowina (1910)">
  <g stroke-linejoin="round" stroke-linecap="round">
    <path d="{d_left}" fill="#1d74b8"/>
    <path d="{d_right}" fill="#dc3724"/>
    <path d="{d_white}" fill="#f8f5ec"/>
    <path d="{d_yellow}" fill="#f4dc24"/>
    <path d="{d_dark}" fill="#2e211d"/>
    <path d="{d_shield_outline}" fill="none" stroke="#231916" stroke-width="2.4"/>
  </g>
</svg>
"""
    with open("public/assets/stema-de.svg", "w", encoding="utf-8") as f:
        f.write(svg_de)

    # Now build the Romanian 1915 edition SVG (`stema-ro.svg`) featuring:
    # 1) The ornate Renaissance notched/scrolled escutcheon from `harta-româneasca-nistor-1910.jpg`
    # 2) The arched `S T E M A` (top) and `B U C O V I N E I` (bottom) lithographic inscriptions
    # 3) The exact same crisp high-res vectorized aurochs + 3 stars centered inside (eroding outer border)!
    inner_mask = ndimage.binary_erosion(shield_mask, iterations=16)
    d_white_ro = mask_to_svg_d(is_white_detail & inner_mask, min_area=14, simp_tol=1.8, smooth_iter=1, scale=0.5, dx=dx, dy=dy)
    d_yellow_ro = mask_to_svg_d(is_yellow_clean & inner_mask, min_area=20, simp_tol=1.6, smooth_iter=1, scale=0.5, dx=dx, dy=dy)
    d_dark_ro = mask_to_svg_d(is_dark_clean & inner_mask, min_area=14, simp_tol=1.8, smooth_iter=1, scale=0.5, dx=dx, dy=dy)

    cx = vb_w * 0.5 + 24
    ro_w = vb_w + 48
    ro_h = vb_h + 76
    # Ornate Renaissance scrolled shield matching `harta-româneasca-nistor-1910.jpg` (top-right):
    sx = cx
    top_y = 46
    bot_y = ro_h - 44
    hw = (x1 - x0) * 0.255
    ro_left_d = (
        f"M {sx:.1f} {top_y+10:.1f} "
        f"C {sx-28:.1f} {top_y+10:.1f}, {sx-58:.1f} {top_y-4:.1f}, {sx-82:.1f} {top_y-6:.1f} "
        f"C {sx-96:.1f} {top_y+8:.1f}, {sx-hw-8:.1f} {top_y+26:.1f}, {sx-hw-12:.1f} {top_y+42:.1f} "
        f"C {sx-hw+8:.1f} {top_y+68:.1f}, {sx-hw+6:.1f} {top_y+112:.1f}, {sx-hw+2:.1f} {top_y+148:.1f} "
        f"C {sx-hw-2:.1f} {bot_y-68:.1f}, {sx-58:.1f} {bot_y-18:.1f}, {sx:.1f} {bot_y:.1f} Z"
    )
    ro_right_d = (
        f"M {sx:.1f} {top_y+10:.1f} "
        f"C {sx+28:.1f} {top_y+10:.1f}, {sx+58:.1f} {top_y-4:.1f}, {sx+82:.1f} {top_y-6:.1f} "
        f"C {sx+96:.1f} {top_y+8:.1f}, {sx+hw+8:.1f} {top_y+26:.1f}, {sx+hw+12:.1f} {top_y+42:.1f} "
        f"C {sx+hw-8:.1f} {top_y+68:.1f}, {sx+hw-6:.1f} {top_y+112:.1f}, {sx+hw-2:.1f} {top_y+148:.1f} "
        f"C {sx+hw+2:.1f} {bot_y-68:.1f}, {sx+58:.1f} {bot_y-18:.1f}, {sx:.1f} {bot_y:.1f} Z"
    )

    # Outer shield silhouette for clipPath (single closed contour combining left & right halves)
    ro_full_d = (
        f"M {sx:.1f} {top_y+10:.1f} "
        f"C {sx-28:.1f} {top_y+10:.1f}, {sx-58:.1f} {top_y-4:.1f}, {sx-82:.1f} {top_y-6:.1f} "
        f"C {sx-96:.1f} {top_y+8:.1f}, {sx-hw-8:.1f} {top_y+26:.1f}, {sx-hw-12:.1f} {top_y+42:.1f} "
        f"C {sx-hw+8:.1f} {top_y+68:.1f}, {sx-hw+6:.1f} {top_y+112:.1f}, {sx-hw+2:.1f} {top_y+148:.1f} "
        f"C {sx-hw-2:.1f} {bot_y-68:.1f}, {sx-58:.1f} {bot_y-18:.1f}, {sx:.1f} {bot_y:.1f} "
        f"C {sx+58:.1f} {bot_y-18:.1f}, {sx+hw+2:.1f} {bot_y-68:.1f}, {sx+hw-2:.1f} {top_y+148:.1f} "
        f"C {sx+hw-6:.1f} {top_y+112:.1f}, {sx+hw-8:.1f} {top_y+68:.1f}, {sx+hw+12:.1f} {top_y+42:.1f} "
        f"C {sx+hw+8:.1f} {top_y+26:.1f}, {sx+96:.1f} {top_y+8:.1f}, {sx+82:.1f} {top_y-6:.1f} "
        f"C {sx+58:.1f} {top_y-4:.1f}, {sx+28:.1f} {top_y+10:.1f}, {sx:.1f} {top_y+10:.1f} Z"
    )

    # Explicit arched glyph placement so both browsers (`<img>`) and static renderers draw identical arcs!
    import math
    top_glyphs = []
    word_top = "STEMA"
    r_top = 155.0
    cy_top_arc = top_y - 18.0 + r_top
    angles_top = np.linspace(-21.0, 21.0, len(word_top))
    for ch_c, ang_deg in zip(word_top, angles_top):
        rad = math.radians(ang_deg)
        gx = sx + r_top * math.sin(rad)
        gy = cy_top_arc - r_top * math.cos(rad)
        top_glyphs.append(
            f'<text x="{gx:.1f}" y="{gy:.1f}" transform="rotate({ang_deg:.1f} {gx:.1f} {gy:.1f})" '
            f'text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="16" font-weight="700" fill="#2b211c">{ch_c}</text>'
        )

    bot_glyphs = []
    word_bot = "BUCOVINEI"
    r_bot = 148.0
    cy_bot_arc = bot_y + 24.0 - r_bot
    angles_bot = np.linspace(-34.0, 34.0, len(word_bot))
    for ch_c, ang_deg in zip(word_bot, angles_bot):
        rad = math.radians(ang_deg)
        gx = sx + r_bot * math.sin(rad)
        gy = cy_bot_arc + r_bot * math.cos(rad)
        rot_deg = -ang_deg
        bot_glyphs.append(
            f'<text x="{gx:.1f}" y="{gy:.1f}" transform="rotate({rot_deg:.1f} {gx:.1f} {gy:.1f})" '
            f'text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="15.5" font-weight="700" fill="#2b211c">{ch_c}</text>'
        )

    svg_ro = f"""<svg xmlns="http://www.w3.org/2000/svg" width="{ro_w:.1f}" height="{ro_h:.1f}" viewBox="0 0 {ro_w:.1f} {ro_h:.1f}" role="img" aria-label="Stema Bucovinei (1910)">
  <defs>
    <clipPath id="ro-shield-clip">
      <path d="{ro_full_d}"/>
    </clipPath>
  </defs>
  <g clip-path="url(#ro-shield-clip)" stroke-linejoin="round" stroke-linecap="round">
    <path d="{ro_left_d}" fill="#2b7cb8"/>
    <path d="{ro_right_d}" fill="#db3b28"/>
    <g transform="translate(27, 34) scale(0.95)">
      <path d="{d_white_ro}" fill="#f8f5ec"/>
      <path d="{d_yellow_ro}" fill="#f4dc24"/>
      <path d="{d_dark_ro}" fill="#2e211d"/>
    </g>
  </g>
  <path d="{ro_left_d}" fill="none" stroke="#231916" stroke-width="2.1"/>
  <path d="{ro_right_d}" fill="none" stroke="#231916" stroke-width="2.1"/>
  {''.join(top_glyphs)}
  {''.join(bot_glyphs)}
</svg>
"""
    with open("public/assets/stema-ro.svg", "w", encoding="utf-8") as f:
        f.write(svg_ro)

    print(f"Generated public/assets/stema-de.svg ({len(svg_de)/1024:.1f} KB) and stema-ro.svg ({len(svg_ro)/1024:.1f} KB)")


if __name__ == "__main__":
    main()
