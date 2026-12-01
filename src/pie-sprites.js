/**
 * Generates crisp 2x-supersampled lithographic proportional pie-chart sprites
 * matching Ion I. Nistor's 1910 Ethnographic Map of Bukovina across all 5 censuses
 * (1869, 1880, 1890, 1900, 1910) and analytical themes.
 */

import {
  ETHNIC_GROUPS,
  ETHNIC_1880_GROUPS,
  ETHNIC_1930_GROUPS,
  MOTHER_TONGUE_1930_GROUPS,
  UMGANGSSPRACHE_GROUPS,
  UMGANGSSPRACHE_1880_GROUPS,
  CONFESSION_GROUPS,
  CONFESSION_1880_GROUPS,
  POPULATION_TIER_GROUPS,
} from './config.js';

function getRadiusAndRing(loc, effPop) {
  if (loc.id === 'cernauti_urban_00' && effPop > 50000) {
    return { r: effPop >= 75000 ? 21 : 19, ring: 'cernauti' };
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

export function getEffectivePopForYear(loc, censusYear = '1910', expandSuburbs = false) {
  const yr = String(censusYear);
  const isMetro = !expandSuburbs && loc.id === 'cernauti_urban_00';
  if (yr === '1941') return isMetro && loc.cernauti_metro_1941 ? loc.cernauti_metro_1941 : loc.total_1941;
  if (yr === '1930') return isMetro && loc.cernauti_metro_1930 ? loc.cernauti_metro_1930 : loc.total_1930;
  if (yr === '1919') return isMetro && loc.cernauti_metro_1919 ? loc.cernauti_metro_1919 : loc.total_1919;
  if (yr === '1910') return isMetro && loc.cernauti_metro_1910 ? loc.cernauti_metro_1910 : loc.total_1910;
  if (yr === '1900') return isMetro && loc.cernauti_metro_1900 ? loc.cernauti_metro_1900 : loc.total_1900;
  if (yr === '1890') return isMetro && loc.cernauti_metro_1890 ? loc.cernauti_metro_1890 : loc.total_1890;
  if (yr === '1880') return isMetro && loc.cernauti_metro_1880 ? loc.cernauti_metro_1880 : loc.total_1880;
  if (yr === '1869') return isMetro && loc.cernauti_metro_1869 ? loc.cernauti_metro_1869 : loc.total_1869;
  return loc.total_1910;
}

export function getPopulationTierForVal(pop) {
  for (const t of POPULATION_TIER_GROUPS) {
    if (pop >= t.min && pop <= t.max) return t;
  }
  return POPULATION_TIER_GROUPS[POPULATION_TIER_GROUPS.length - 1];
}

export function getSlicesForYearAndTheme(loc, censusYear = '1910', theme = 'ethnographic', expandSuburbs = false) {
  const yr = String(censusYear);
  const isMetroCz = !expandSuburbs && loc.id === 'cernauti_urban_00';
  const isExpandedCzSuburbNoEth = expandSuburbs && loc.district_code === 'cernauti_urban' && (yr === '1890' || yr === '1880' || yr === '1930');

  if (theme === 'population' || yr === '1869' || yr === '1919' || yr === '1941' || (isExpandedCzSuburbNoEth && loc.id !== 'cernauti_urban_00' && !loc[`has_eth_${yr}`])) {
    const pop = getEffectivePopForYear(loc, yr, expandSuburbs);
    if (pop <= 0) return [];
    const tier = getPopulationTierForVal(pop);
    return [{ key: tier.key, val: pop, color: tier.color }];
  }

  if (theme === 'ethnographic') {
    if (yr === '1930') {
      const src = (loc.id === 'cernauti_urban_00' && (isMetroCz || !loc.has_eth_1930) && loc.cernauti_metro_breakdown_1930)
        ? loc.cernauti_metro_breakdown_1930
        : null;
      return ETHNIC_1930_GROUPS.map((g) => ({
        key: g.key,
        val: src ? (src[g.key] || 0) : (loc[`${g.key}_1930`] || 0),
        color: g.color,
      })).filter((s) => s.val > 0);
    }
    if (yr === '1880') {
      const src = (loc.id === 'cernauti_urban_00' && loc.cernauti_metro_breakdown_1880)
        ? loc.cernauti_metro_breakdown_1880
        : null;
      return ETHNIC_1880_GROUPS.map((g) => ({
        key: g.key,
        val: src ? (src[g.key] || 0) : (loc[`${g.key}_1880`] || 0),
        color: g.color,
      })).filter((s) => s.val > 0);
    }
    const metroField = `cernauti_metro_breakdown_${yr}`;
    const src = (loc.id === 'cernauti_urban_00' && (isMetroCz || yr === '1890') && loc[metroField])
      ? loc[metroField]
      : null;
    return ETHNIC_GROUPS.map((g) => ({
      key: g.key,
      val: src ? (src[g.key] || 0) : (loc[`${g.key}_${yr}`] || 0),
      color: g.color,
    })).filter((s) => s.val > 0);
  }

  if (theme === 'umgangssprache') {
    if (yr === '1930') {
      const src = (loc.id === 'cernauti_urban_00' && (isMetroCz || !loc.has_eth_1930) && loc.cernauti_metro_lang1930)
        ? loc.cernauti_metro_lang1930
        : null;
      return MOTHER_TONGUE_1930_GROUPS.map((g) => ({
        key: g.key,
        val: src ? (src[`lang1930_${g.key}`] ?? src[g.key] ?? 0) : (loc[`lang1930_${g.key}`] || 0),
        color: g.color,
      })).filter((s) => s.val > 0);
    }
    if (yr === '1880') {
      const src = (loc.id === 'cernauti_urban_00' && loc.cernauti_metro_lang1880)
        ? loc.cernauti_metro_lang1880
        : null;
      return UMGANGSSPRACHE_1880_GROUPS.map((g) => ({
        key: g.key,
        val: src ? (src[`lang_${g.key}`] || 0) : (loc[`lang1880_${g.key}`] || 0),
        color: g.color,
      })).filter((s) => s.val > 0);
    }
    const metroField = `cernauti_metro_lang${yr}`;
    const src = (loc.id === 'cernauti_urban_00' && (isMetroCz || yr === '1890') && loc[metroField])
      ? loc[metroField]
      : null;
    return UMGANGSSPRACHE_GROUPS.map((g) => {
      let val = 0;
      if (src) {
        val = src[`lang${yr}_${g.key}`] ?? src[`lang_${g.key}`] ?? 0;
      } else {
        val = loc[`lang${yr}_${g.key}`] || 0;
      }
      return { key: g.key, val, color: g.color };
    }).filter((s) => s.val > 0);
  }

  if (theme === 'confession') {
    if (yr === '1880') {
      const src = (loc.id === 'cernauti_urban_00' && loc.cernauti_metro_rel1880)
        ? loc.cernauti_metro_rel1880
        : null;
      return CONFESSION_1880_GROUPS.map((g) => {
        let val = 0;
        if (src) {
          if (g.key === 'orthodox') val = src.rel_orthodox || 0;
          else if (g.key === 'catholic_all') val = src.rel_catholic_all || 0;
          else if (g.key === 'jewish') val = src.rel_jewish || 0;
          else val = src.rel_other_est || 0;
        } else {
          if (g.key === 'orthodox') val = loc.rel1880_orthodox || 0;
          else if (g.key === 'catholic_all') val = loc.rel1880_catholic_all || 0;
          else if (g.key === 'jewish') val = loc.evrei_1880 || 0;
          else val = loc.rel1880_other_col || 0;
        }
        return { key: g.key, val, color: g.color };
      }).filter((s) => s.val > 0);
    }

    const metroField = `cernauti_metro_rel${yr}`;
    const src = (loc.id === 'cernauti_urban_00' && (isMetroCz || yr === '1890') && loc[metroField])
      ? loc[metroField]
      : null;
    return CONFESSION_GROUPS.map((g) => {
      let val = 0;
      if (src) {
        if (g.key === 'orthodox') val = src[`rel${yr}_orthodox`] ?? src.rel_orthodox ?? 0;
        else if (g.key === 'greek_catholic') val = src[`rel${yr}_greek_catholic`] ?? src.rel_greek_catholic ?? 0;
        else if (g.key === 'jewish') val = src[`evrei_${yr}`] ?? src.rel_jewish ?? 0;
        else if (g.key === 'rom_cath_only') val = src[`rel${yr}_rom_cath_only`] ?? src.rel_rom_cath_only ?? 0;
        else val = src[`rel${yr}_other_est`] ?? src.rel_other_est ?? 0;
      } else {
        if (g.key === 'orthodox') val = loc[`rel${yr}_orthodox`] || 0;
        else if (g.key === 'greek_catholic') val = loc[`rel${yr}_greek_catholic`] || 0;
        else if (g.key === 'jewish') val = loc[`evrei_${yr}`] || 0;
        else if (g.key === 'rom_cath_only') val = loc[`rel${yr}_rom_cath_only`] || 0;
        else val = loc[`rel${yr}_other_est`] || 0;
      }
      return { key: g.key, val, color: g.color };
    }).filter((s) => s.val > 0);
  }

  return [];
}

function drawHatchedMissingCircle(ctx, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(234, 227, 212, 0.85)';
  ctx.fill();
  ctx.clip();

  ctx.strokeStyle = 'rgba(107, 94, 81, 0.52)';
  ctx.lineWidth = 0.9;
  for (let d = -r * 2; d <= r * 2; d += 3.2) {
    ctx.beginPath();
    ctx.moveTo(cx + d - r, cy - r);
    ctx.lineTo(cx + d + r, cy + r);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.setLineDash([2.2, 2.0]);
  ctx.strokeStyle = '#5c5046';
  ctx.lineWidth = 1.05;
  ctx.stroke();
  ctx.restore();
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
  censusYear = '1910',
  theme = 'ethnographic',
  highlightGroups = null,
  expandSuburbs = false,
  classicStyle = true,
} = {}) {
  const dpr = 2;
  const yr = String(censusYear);
  const hasFilter = highlightGroups && highlightGroups.size > 0;

  // Handle 1880 scan gap (pp. 17-24), 1869 pre-split/post-1869 localities, or Cernăuți suburbs merged into municipality in 1930/1941
  const isMetroCz = !expandSuburbs && loc.id === 'cernauti_urban_00';
  const isMissing1880 = yr === '1880' && !loc.has_1880 && !isMetroCz;
  const isUnborn1869 = yr === '1869' && !loc.has_1869 && !isMetroCz;
  const isMergedPost1918 = (yr === '1930' && !loc.has_1930 && !isMetroCz) || (yr === '1941' && !loc.has_1941 && !isMetroCz);

  if (isMissing1880 || isUnborn1869 || isMergedPost1918) {
    const rMiss = isMissing1880 ? 4.8 : 3.8;
    const halfM = Math.ceil(rMiss + 3.5);
    const sizeM = halfM * 2;
    const pxM = sizeM * dpr;
    const cM = document.createElement('canvas');
    cM.width = pxM;
    cM.height = pxM;
    const ctxM = cM.getContext('2d');
    ctxM.scale(dpr, dpr);
    if (hasFilter) ctxM.globalAlpha = 0.25;
    drawHatchedMissingCircle(ctxM, halfM, halfM, rMiss);
    const imgM = ctxM.getImageData(0, 0, pxM, pxM);
    return { width: pxM, height: pxM, data: imgM.data };
  }

  const pop1910 = getEffectivePopForYear(loc, '1910', expandSuburbs);
  const popYr = getEffectivePopForYear(loc, yr, expandSuburbs);
  const activePop = theme === 'comparison' ? Math.max(pop1910, popYr || 0) : (popYr || pop1910);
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

  const isPopOnlyYr = yr === '1869' || yr === '1919' || yr === '1941';
  let hasHighlighted = true;
  if (hasFilter) {
    const testSlices = theme === 'comparison'
      ? getSlicesForYearAndTheme(loc, yr === '1930' ? '1930' : '1910', isPopOnlyYr ? 'population' : 'ethnographic', expandSuburbs)
      : getSlicesForYearAndTheme(loc, yr, theme, expandSuburbs);
    hasHighlighted = testSlices.some((s) => highlightGroups.has(s.key) && s.val > 0);
  }
  if (!hasHighlighted) {
    ctx.globalAlpha = 0.25;
  }

  if (!classicStyle) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + (ring === 'sat' ? 1.5 : 3.6), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fill();
  }

  if (theme === 'comparison') {
    const baseYr = yr === '1910' ? '1900' : yr;
    const basePop = getEffectivePopForYear(loc, baseYr, expandSuburbs);
    // Direction of change: chronological (earlier -> later)!
    const isPost1910 = Number(baseYr) > 1910;
    const pct = isPost1910
      ? (pop1910 > 0 ? ((basePop - pop1910) / pop1910) * 100 : 0)
      : (basePop > 0 ? ((pop1910 - basePop) / basePop) * 100 : 0);
    const spanDecades = Math.max(0.8, Math.abs(1910 - Number(baseYr)) / 10);
    let growthColor = '#a8a29e';
    if (pct >= 15 * spanDecades) growthColor = '#15803d';
    else if (pct >= 5 * spanDecades) growthColor = '#65a30d';
    else if (pct <= -3) growthColor = '#dc2626';

    ctx.beginPath();
    ctx.arc(cx, cy, r + 2.4, 0, Math.PI * 2);
    ctx.strokeStyle = growthColor;
    ctx.lineWidth = 2.1;
    ctx.stroke();

    const slices1910 = getSlicesForYearAndTheme(loc, '1910', 'ethnographic', expandSuburbs);
    const baseIsPop = baseYr === '1869' || baseYr === '1919' || baseYr === '1941';
    const slicesBase = baseIsPop
      ? getSlicesForYearAndTheme(loc, baseYr, 'population', expandSuburbs)
      : getSlicesForYearAndTheme(loc, baseYr, 'ethnographic', expandSuburbs);
    const rMid = r * 0.57;
    drawPie(ctx, cx, cy, r, rMid, slices1910, highlightGroups);
    drawPie(ctx, cx, cy, rMid - 0.6, 0, slicesBase, baseIsPop ? null : highlightGroups);

    ctx.beginPath();
    ctx.arc(cx, cy, rMid, 0, Math.PI * 2);
    ctx.strokeStyle = '#1f1815';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  } else {
    const slices = getSlicesForYearAndTheme(loc, yr, theme, expandSuburbs);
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
