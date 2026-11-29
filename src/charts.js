/**
 * Interactive uPlot charts for locality mouseover hovercards, detail inspectors,
 * and province-wide 1900 <-> 1910 demographic comparisons (RO / DE / EN).
 */

import uPlot from 'uplot';
import 'uplot/dist/uPlot.min.css';
import { ETHNIC_GROUPS, CONFESSION_1900_GROUPS, formatNum } from './config.js';

function createGroupedBarsPlugin({ seriesColors }) {
  return {
    opts: (u, opts) => {
      const count = seriesColors.length;
      const widthFrac = count === 2 ? 0.36 : 0.56;
      opts.series.forEach((s, idx) => {
        if (idx === 0) return;
        const offset = count === 2 ? (idx === 1 ? -0.2 : 0.2) : 0;
        const customBar = uPlot.paths.bars({
          size: [widthFrac, 36],
          align: 0,
          disp: {
            x0: {
              unit: 1,
              values: (uInst) => uInst.data[0].map((v) => v + offset - widthFrac / 2),
            },
            size: {
              unit: 1,
              values: (uInst) => uInst.data[0].map(() => widthFrac),
            },
          },
        });
        s.paths = customBar;
        s.points = { show: false };
      });
    },
  };
}

function makeCategoryXAxis(xVals, labels) {
  return {
    show: true,
    grid: { show: false },
    ticks: { show: false },
    gap: 4,
    size: 24,
    font: '600 10.5px "Public Sans", system-ui, sans-serif',
    stroke: '#3b332b',
    splits: () => xVals,
    values: (u, splits) => splits.map((v) => labels[Math.round(v)] ?? ''),
  };
}

function makeNumericYAxis(size = 44) {
  return {
    size,
    font: '10px "IBM Plex Mono", monospace',
    stroke: '#574c42',
    grid: { stroke: 'rgba(120, 108, 95, 0.16)', width: 1 },
    values: (u, vals) => vals.map((v) => (v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : String(Math.round(v)))),
  };
}

/**
 * Renders a compact, interactive 1900 vs 1910 uPlot bar chart inside the hovercard or inspector.
 */
export function renderLocalityComparisonChart(container, loc, { lang = 'ro', width = 316, height = 152, expandSuburbs = false } = {}) {
  container.innerHTML = '';
  const useMetro = !expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_breakdown_1910;
  const b1910 = useMetro ? loc.cernauti_metro_breakdown_1910 : null;
  const b1900 = (!expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_breakdown_1900)
    ? loc.cernauti_metro_breakdown_1900
    : null;

  const activeGroups = ETHNIC_GROUPS.map((g) => {
    const v10 = b1910 ? (b1910[g.key] || 0) : (loc[`${g.key}_1910`] || 0);
    const v00 = b1900 ? (b1900[g.key] || 0) : (loc[`${g.key}_1900`] || 0);
    return { ...g, v10, v00, maxV: Math.max(v10, v00) };
  })
    .filter((g) => g.maxV > 0)
    .sort((a, b) => b.v10 - a.v10)
    .slice(0, 6);

  if (activeGroups.length === 0) return null;

  const xVals = activeGroups.map((_, i) => i);
  const y1900 = activeGroups.map((g) => g.v00);
  const y1910 = activeGroups.map((g) => g.v10);
  const shortLabels = activeGroups.map((g) => {
    const nm = g[lang] || g.ro;
    return nm.length > 8 ? `${nm.slice(0, 7)}.` : nm;
  });

  const maxVal = Math.max(...y1900, ...y1910, 10);
  const plugin = createGroupedBarsPlugin({ seriesColors: ['#9ca3af', '#c2410c'] });
  const grpLbl = lang === 'de' ? 'Gruppe' : (lang === 'en' ? 'Group' : 'Grup');

  const opts = {
    width,
    height,
    padding: [8, 10, 4, 4],
    legend: { show: true, live: true },
    cursor: { drag: { x: false, y: false } },
    scales: {
      x: { time: false, min: -0.6, max: activeGroups.length - 0.4 },
      y: { min: 0, max: maxVal * 1.14 },
    },
    axes: [
      makeCategoryXAxis(xVals, shortLabels),
      makeNumericYAxis(44),
    ],
    series: [
      { label: grpLbl, value: (u, v) => (v != null && activeGroups[v] ? (activeGroups[v][lang] || activeGroups[v].ro) : '—') },
      {
        label: '1900',
        fill: 'rgba(120, 113, 108, 0.55)',
        stroke: '#57534e',
        width: 1,
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
      {
        label: '1910',
        fill: 'rgba(223, 86, 67, 0.85)',
        stroke: '#991b1b',
        width: 1,
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
    ],
    plugins: [plugin],
  };

  return new uPlot(opts, [xVals, y1900, y1910], container);
}

/**
 * Renders the 1900 Official Austrian Umgangssprache (Gemeindelexikon) vs 1900 Ethnographic chart.
 */
export function renderMethodologyChart(container, loc, { lang = 'ro', width = 360, height = 175, expandSuburbs = true } = {}) {
  container.innerHTML = '';
  const useMetro = !expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_lang1900;
  const mEth = useMetro ? loc.cernauti_metro_breakdown_1900 : null;
  const mLng = useMetro ? loc.cernauti_metro_lang1900 : null;

  const cats = [
    { ro: 'Română',   de: 'Rumän.',  en: 'Roman.',  eth: mEth ? mEth.romani : loc.romani_1900,     umg: mLng ? mLng.lang1900_romanian : loc.lang1900_romanian },
    { ro: 'Ruteană',  de: 'Ruthen.', en: 'Ruthen.', eth: mEth ? mEth.ruteni : loc.ruteni_1900,     umg: mLng ? mLng.lang1900_ruthenian : loc.lang1900_ruthenian },
    { ro: 'Huțani',   de: 'Huzulen', en: 'Hutsuls', eth: mEth ? mEth.hutani : loc.hutani_1900,     umg: 0 },
    { ro: 'Evrei',    de: 'Juden',   en: 'Jews',    eth: mEth ? mEth.evrei : loc.evrei_1900,       umg: 0 },
    { ro: 'Germană',  de: 'Deutsch', en: 'German',  eth: mEth ? mEth.germani : loc.germani_1900,   umg: mLng ? mLng.lang1900_german : loc.lang1900_german },
    { ro: 'Polonă',   de: 'Poln.',   en: 'Polish',  eth: mEth ? mEth.poloni : loc.poloni_1900,     umg: mLng ? mLng.lang1900_polish : loc.lang1900_polish },
    { ro: 'Maghiară', de: 'Magyar.', en: 'Hung.',   eth: mEth ? mEth.maghiari : loc.maghiari_1900, umg: mLng ? mLng.lang1900_magyar : loc.lang1900_magyar },
    { ro: 'Lipov.',   de: 'Lippow.', en: 'Lipov.',  eth: mEth ? mEth.lipoveni : loc.lipoveni_1900, umg: 0 },
  ].filter((c) => c.eth > 0 || c.umg > 0);

  if (cats.length === 0) return null;

  const xVals = cats.map((_, i) => i);
  const yUmg = cats.map((c) => c.umg);
  const yEth = cats.map((c) => c.eth);
  const labels = cats.map((c) => {
    const nm = c[lang] || c.ro;
    return nm.length > 8 ? `${nm.slice(0, 7)}.` : nm;
  });
  const maxVal = Math.max(...yEth, ...yUmg, 10);

  const plugin = createGroupedBarsPlugin({ seriesColors: ['#2563eb', '#df5643'] });
  const catLbl = lang === 'de' ? 'Kategorie' : (lang === 'en' ? 'Category' : 'Categorie');
  const s1Lbl = lang === 'de' ? 'Umgangssprache (1900)' : (lang === 'en' ? 'Official Lang. (1900)' : 'Limba oficială (1900)');
  const s2Lbl = lang === 'de' ? 'Ethnographisch (1900)' : (lang === 'en' ? 'Ethnographic (1900)' : 'Etnografic (1900)');

  const opts = {
    width,
    height,
    padding: [8, 10, 4, 4],
    legend: { show: true, live: true },
    cursor: { drag: { x: false, y: false } },
    scales: {
      x: { time: false, min: -0.6, max: cats.length - 0.4 },
      y: { min: 0, max: maxVal * 1.15 },
    },
    axes: [
      makeCategoryXAxis(xVals, labels),
      makeNumericYAxis(46),
    ],
    series: [
      { label: catLbl, value: (u, v) => (v != null && cats[v] ? (cats[v][lang] || cats[v].ro) : '—') },
      {
        label: s1Lbl,
        fill: 'rgba(59, 130, 246, 0.78)',
        stroke: '#1d4ed8',
        width: 1,
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
      {
        label: s2Lbl,
        fill: 'rgba(223, 86, 67, 0.85)',
        stroke: '#991b1b',
        width: 1,
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
    ],
    plugins: [plugin],
  };

  return new uPlot(opts, [xVals, yUmg, yEth], container);
}

/**
 * Renders the 1900 Confessional Breakdown uPlot bar chart (colored per confession!).
 */
export function renderConfession1900Chart(container, loc, { lang = 'ro', width = 316, height = 152, expandSuburbs = false } = {}) {
  container.innerHTML = '';
  const useMetro = !expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_rel1900;
  const mRel = useMetro ? loc.cernauti_metro_rel1900 : null;

  const shortMap = {
    rel1900_orthodox: { ro: 'Ortodocși', de: 'Orthod.', en: 'Orthodox' },
    rel1900_greek_catholic: { ro: 'Gr.-Cat.', de: 'Gr.-Kath.', en: 'Gr.-Cath.' },
    evrei_1900: { ro: 'Mozaici', de: 'Israelit.', en: 'Jewish' },
    rel1900_rom_cath_only: { ro: 'Rom.-Cat.', de: 'Röm.-K.', en: 'Rom.-Cath.' },
    rel1900_other_est: { ro: 'Evang./Lip.', de: 'Ev./Lip.', en: 'Luth./Lip.' },
  };

  const items = CONFESSION_1900_GROUPS.map((g) => ({
    ...g,
    short: shortMap[g.key] ? (shortMap[g.key][lang] || shortMap[g.key].ro) : (g[lang] || g.ro).slice(0, 8),
    val: mRel ? (mRel[g.key] || 0) : (loc[g.key] || 0),
  })).filter((x) => x.val > 0);

  if (items.length === 0) return null;

  const xVals = items.map((_, i) => i);
  const yVals = items.map((x) => x.val);
  const labels = items.map((x) => x.short);
  const maxVal = Math.max(...yVals, 10);

  const coloredBarsPlugin = {
    hooks: {
      drawSeries: [
        (u, sidx) => {
          if (sidx !== 1) return;
          const { ctx } = u;
          const yZero = u.valToPos(0, 'y', true);
          const barW = Math.min(44 * devicePixelRatio, (u.bbox.width / Math.max(2, items.length)) * 0.56);
          ctx.save();
          for (let i = 0; i < items.length; i++) {
            const xCenter = u.valToPos(i, 'x', true);
            const yTop = u.valToPos(items[i].val, 'y', true);
            const bh = Math.max(2, yZero - yTop);
            ctx.fillStyle = items[i].color;
            ctx.strokeStyle = '#231c18';
            ctx.lineWidth = 1.1 * devicePixelRatio;
            ctx.beginPath();
            ctx.rect(xCenter - barW / 2, yTop, barW, bh);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        },
      ],
    },
  };

  const confLbl = lang === 'de' ? 'Konfession' : (lang === 'en' ? 'Confession' : 'Confesiune');
  const adhLbl = lang === 'de' ? 'Gläubige (1900)' : (lang === 'en' ? 'Adherents (1900)' : 'Credincioși (1900)');

  const opts = {
    width,
    height,
    padding: [8, 10, 4, 4],
    legend: { show: true, live: true },
    cursor: { drag: { x: false, y: false } },
    scales: {
      x: { time: false, min: -0.6, max: items.length - 0.4 },
      y: { min: 0, max: maxVal * 1.15 },
    },
    axes: [
      makeCategoryXAxis(xVals, labels),
      makeNumericYAxis(44),
    ],
    series: [
      { label: confLbl, value: (u, v) => (v != null && items[v] ? (items[v][lang] || items[v].ro) : '—') },
      {
        label: adhLbl,
        stroke: '#231c18',
        fill: 'rgba(223, 86, 67, 0.85)',
        width: 0,
        paths: () => null,
        points: { show: false },
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
    ],
    plugins: [coloredBarsPlugin],
  };

  return new uPlot(opts, [xVals, yVals], container);
}

/**
 * Renders the province-wide 1900 vs 1910 comparison chart across all 11 historical districts.
 */
export function renderDistrictOverviewChart(container, districts, { lang = 'ro', width = 760, height = 240 } = {}) {
  container.innerHTML = '';
  const sorted = [...districts].sort((a, b) => b.total_1910 - a.total_1910);
  const xVals = sorted.map((_, i) => i);
  const y1900 = sorted.map((d) => d.total_1900);
  const y1910 = sorted.map((d) => d.total_1910);
  const maxChars = width < 440 ? 4 : (width < 640 ? 6 : 10);
  const nameKey = lang === 'de' ? 'name_de' : (lang === 'en' ? 'name_en' : 'name_ro');
  const labels = sorted.map((d) => {
    const raw = (d[nameKey] || d.name_ro).replace(/\s*\([^)]*\)/g, '');
    return raw.length > maxChars ? `${raw.slice(0, maxChars - 1)}.` : raw;
  });

  const maxVal = Math.max(...y1910, 1000);
  const plugin = createGroupedBarsPlugin({ seriesColors: ['#78716c', '#b91c1c'] });
  const xAxis = makeCategoryXAxis(xVals, labels);
  if (width < 480) {
    xAxis.font = '600 9px "Public Sans", system-ui, sans-serif';
  }

  const distLbl = lang === 'de' ? 'Bezirk' : (lang === 'en' ? 'District' : 'Căpitănie');
  const c1900Lbl = lang === 'de' ? 'Volkszählung 1900' : (lang === 'en' ? '1900 Census' : 'Recensământ 1900');
  const c1910Lbl = lang === 'de' ? 'Volkszählung 1910' : (lang === 'en' ? '1910 Census' : 'Recensământ 1910');

  const opts = {
    width,
    height,
    padding: [10, width < 480 ? 8 : 16, 4, 4],
    legend: { show: true, live: true },
    cursor: { drag: { x: false, y: false } },
    scales: {
      x: { time: false, min: -0.6, max: sorted.length - 0.4 },
      y: { min: 0, max: maxVal * 1.12 },
    },
    axes: [
      xAxis,
      {
        size: width < 480 ? 40 : 52,
        font: width < 480 ? '9.5px "IBM Plex Mono", monospace' : '11px "IBM Plex Mono", monospace',
        stroke: '#44403c',
        grid: { stroke: 'rgba(120, 108, 95, 0.18)', width: 1 },
        values: (u, vals) => vals.map((v) => `${Math.round(v / 1000)}k`),
      },
    ],
    series: [
      { label: distLbl, value: (u, v) => (v != null && sorted[v] ? (sorted[v][nameKey] || sorted[v].name_ro) : '—') },
      {
        label: c1900Lbl,
        fill: 'rgba(120, 113, 108, 0.62)',
        stroke: '#44403c',
        width: 1,
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
      {
        label: c1910Lbl,
        fill: 'rgba(223, 86, 67, 0.88)',
        stroke: '#991b1b',
        width: 1,
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
    ],
    plugins: [plugin],
  };

  return new uPlot(opts, [xVals, y1900, y1910], container);
}
