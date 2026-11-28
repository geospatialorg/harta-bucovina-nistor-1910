/**
 * Generates crisp 2x-supersampled lithographic proportional pie-chart sprites
 * matching Ion I. Nistor's 1910 Ethnographic Map of Bukovina across all analytical modes.
 */

import {
  ETHNIC_GROUPS,
  UMGANGSSPRACHE_1900_GROUPS,
  CONFESSION_1900_GROUPS,
} from './config.js';

function getRadiusAndRing(loc, effPop) {
  if (loc.id === 'cernauti_urban_00' && effPop > 65000) {
    return { r: 21, ring: 'cernauti' };
  }
  if (loc.status === 'oras_statutar' || loc.status === 'oras') {
    return { r: effPop >= 10000 ? 15.5 : 13.0, ring: 'oras' };
  }
  if (loc.status === 'targ') {
    return { r: effPop >= 5000 ? 11.2 : 9.8, ring: 'targ' };
  }
  if (effPop >= 5000) return { r: 10.4, ring: 'sat' };
  if (effPop >= 2500) return { r: 8.3, ring: 'sat' };
  if (effPop >= 1000) return { r: 6.5, ring: 'sat' };
  return { r: 4.9, ring: 'sat' };
}

function getSlicesForLocality(loc, mode, expandSuburbs) {
  const useMetro = !expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_breakdown_1910;

  if (mode === 'nistor_1910' || mode === 'country_today') {
    const src = useMetro ? loc.cernauti_metro_breakdown_1910 : null;
    return ETHNIC_GROUPS.map((g) => ({
      key: g.key,
      val: src ? (src[g.key] || 0) : (loc[`${g.key}_1910`] || 0),
      color: g.color,
    })).filter((s) => s.val > 0);
  }

  if (mode === 'nistor_1900') {
    const src = (!expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_breakdown_1900)
      ? loc.cernauti_metro_breakdown_1900
      : null;
    return ETHNIC_GROUPS.map((g) => ({
      key: g.key,
      val: src ? (src[g.key] || 0) : (loc[`${g.key}_1900`] || 0),
      color: g.color,
    })).filter((s) => s.val > 0);
  }

  if (mode === 'umgangssprache_1900') {
    const src = (!expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_lang1900)
      ? loc.cernauti_metro_lang1900
      : null;
    return UMGANGSSPRACHE_1900_GROUPS.map((g) => ({
      key: g.key,
      val: src ? (src[g.key] || 0) : (loc[g.key] || 0),
      color: g.color,
    })).filter((s) => s.val > 0);
  }

  if (mode === 'confession_1900') {
    const src = (!expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_rel1900)
      ? loc.cernauti_metro_rel1900
      : null;
    return CONFESSION_1900_GROUPS.map((g) => ({
      key: g.key,
      val: src ? (src[g.key] || 0) : (loc[g.key] || 0),
      color: g.color,
    })).filter((s) => s.val > 0);
  }

  return [];
}

function drawPie(ctx, cx, cy, rOuter, rInner, slices, highlightGroups = null) {
  const hasFilter = highlightGroups && highlightGroups.size > 0;
  const total = slices.reduce((acc, s) => acc + s.val, 0);
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
    ctx.fillStyle = '#d6cfc2';
    ctx.fill();
    return;
  }

  let angle = -Math.PI / 2;
  const boundaries = [];

  for (const s of slices) {
    const sweep = (s.val / total) * Math.PI * 2;
    const nextAngle = angle + sweep;

    ctx.beginPath();
    if (rInner > 0) {
      ctx.arc(cx, cy, rOuter, angle, nextAngle, false);
      ctx.arc(cx, cy, rInner, nextAngle, angle, true);
      ctx.closePath();
    } else {
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rOuter, angle, nextAngle, false);
      ctx.closePath();
    }

    const dimmed = hasFilter && !highlightGroups.has(s.key);
    ctx.fillStyle = s.color;
    ctx.globalAlpha = dimmed ? 0.18 : 1.0;
    ctx.fill();
    ctx.globalAlpha = 1.0;

    if (slices.length > 1 && sweep > 0.04) {
      boundaries.push(angle);
    }
    angle = nextAngle;
  }

  // Lithographic radial divider lines between sectors
  if (boundaries.length > 1) {
    ctx.strokeStyle = '#241c18';
    ctx.lineWidth = 0.85;
    for (const a of boundaries) {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rInner, cy + Math.sin(a) * rInner);
      ctx.lineTo(cx + Math.cos(a) * rOuter, cy + Math.sin(a) * rOuter);
      ctx.stroke();
    }
  }
}

export function renderLocalitySprite(loc, {
  mode = 'nistor_1910',
  highlightGroups = null,
  expandSuburbs = false,
  classicStyle = true,
} = {}) {
  const dpr = 2;
  const hasFilter = highlightGroups && highlightGroups.size > 0;
  const effPop1910 = (!expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_1910)
    ? loc.cernauti_metro_1910
    : loc.total_1910;
  const effPop1900 = (!expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_1900)
    ? loc.cernauti_metro_1900
    : loc.total_1900;

  const activePop = (mode === 'nistor_1900' || mode === 'umgangssprache_1900' || mode === 'confession_1900')
    ? (effPop1900 || effPop1910)
    : effPop1910;
  const { r, ring } = getRadiusAndRing(loc, activePop);

  const extraMargin = ring === 'cernauti' ? 7 : (ring === 'oras' ? 5.5 : (ring === 'targ' ? 4.5 : 4.0));
  const half = Math.ceil(r + extraMargin);
  const sizeCss = half * 2;
  const pxSize = sizeCss * dpr;

  const canvas = document.createElement('canvas');
  canvas.width = pxSize;
  canvas.height = pxSize;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const cx = half;
  const cy = half;

  // Check if whole symbol should be dimmed when filtering by one or more ethnic groups
  let hasHighlighted = true;
  if (hasFilter) {
    const testSlices = (mode === 'compare_1900_1910' || mode === 'country_today')
      ? getSlicesForLocality(loc, 'nistor_1910', expandSuburbs)
      : getSlicesForLocality(loc, mode, expandSuburbs);
    hasHighlighted = testSlices.some((s) => highlightGroups.has(s.key) && s.val > 0);
  }
  if (!hasHighlighted) {
    ctx.globalAlpha = 0.25;
  }

  // Subtle drop halo in modern mode for readability over Positron labels/roads
  if (!classicStyle) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + (ring === 'sat' ? 1.5 : 3.6), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fill();
  }

  if (mode === 'compare_1900_1910') {
    // Growth/decline outer indicator halo
    const pct = loc.pop_pct_change_1900_1910 || 0;
    let growthColor = '#a8a29e';
    if (pct >= 15) growthColor = '#15803d';
    else if (pct >= 5) growthColor = '#65a30d';
    else if (pct <= -3) growthColor = '#dc2626';

    ctx.beginPath();
    ctx.arc(cx, cy, r + 2.4, 0, Math.PI * 2);
    ctx.strokeStyle = growthColor;
    ctx.lineWidth = 2.1;
    ctx.stroke();

    const slices1910 = getSlicesForLocality(loc, 'nistor_1910', expandSuburbs);
    const slices1900 = getSlicesForLocality(loc, 'nistor_1900', expandSuburbs);
    const rMid = r * 0.57;
    drawPie(ctx, cx, cy, r, rMid, slices1910, highlightGroups);
    drawPie(ctx, cx, cy, rMid - 0.6, 0, slices1900, highlightGroups);

    ctx.beginPath();
    ctx.arc(cx, cy, rMid, 0, Math.PI * 2);
    ctx.strokeStyle = '#1f1815';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  } else if (mode === 'country_today') {
    const stateColor = loc.country_today === 'RO' ? '#1d4ed8' : '#0284c7';
    const stateAccent = loc.country_today === 'RO' ? '#dc2626' : '#eab308';
    // Outer modern country ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = stateColor;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
    ctx.fillStyle = stateAccent;
    ctx.fill();

    const slices = getSlicesForLocality(loc, 'nistor_1910', expandSuburbs);
    drawPie(ctx, cx, cy, r * 0.74, 0, slices, highlightGroups);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.74, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  } else {
    const slices = getSlicesForLocality(loc, mode, expandSuburbs);
    drawPie(ctx, cx, cy, r, 0, slices, highlightGroups);
  }

  // Nistor's administrative rings (Stadt / Markt / Dorf)
  ctx.strokeStyle = '#221a16';
  ctx.lineWidth = ring === 'targ' ? 1.5 : 1.05;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  if (ring === 'cernauti' || ring === 'oras') {
    const rRing = r + (ring === 'cernauti' ? 3.4 : 2.7);
    // Fill cream paper gap between inner pie and outer city ring in Classic Mode
    ctx.beginPath();
    ctx.arc(cx, cy, rRing, 0, Math.PI * 2, false);
    ctx.arc(cx, cy, r + 0.5, 0, Math.PI * 2, true);
    ctx.fillStyle = classicStyle ? 'rgba(246, 241, 229, 0.92)' : 'rgba(255, 255, 255, 0.92)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, rRing, 0, Math.PI * 2);
    ctx.strokeStyle = '#221a16';
    ctx.lineWidth = ring === 'cernauti' ? 1.5 : 1.15;
    ctx.stroke();
  } else if (ring === 'targ') {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 1.8, 0, Math.PI * 2);
    ctx.strokeStyle = '#221a16';
    ctx.lineWidth = 0.75;
    ctx.stroke();
  }

  const imgData = ctx.getImageData(0, 0, pxSize, pxSize);
  return { width: pxSize, height: pxSize, data: imgData.data };
}

const spriteDimensions = new Map();

export function syncAllPieSprites(map, localities, options) {
  for (const loc of localities) {
    const id = `pie_${loc.id}`;
    const sprite = renderLocalitySprite(loc, options);
    const prev = spriteDimensions.get(id);
    if (map.hasImage(id) && prev && prev.w === sprite.width && prev.h === sprite.height) {
      map.updateImage(id, sprite);
    } else {
      if (map.hasImage(id)) {
        map.removeImage(id);
      }
      map.addImage(id, sprite, { pixelRatio: 2 });
      spriteDimensions.set(id, { w: sprite.width, h: sprite.height });
    }
  }
}
