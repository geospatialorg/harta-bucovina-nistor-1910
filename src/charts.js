/**
 * Interactive uPlot charts for locality mouseover hovercards, detail inspectors,
 * and province-wide 1900 <-> 1910 demographic comparisons.
 */

import uPlot from 'uplot';
import 'uplot/dist/uPlot.min.css';
import { ETHNIC_GROUPS } from './config.js';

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
  const plugin = createGroupedBarsPlugin({
    seriesColors: ['#9ca3af', '#c2410c'],
  });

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
      {
        size: 44,
        font: '10px "IBM Plex Mono", monospace',
        stroke: '#574c42',
        grid: { stroke: 'rgba(120, 108, 95, 0.16)', width: 1 },
        values: (u, vals) => vals.map((v) => (v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : String(Math.round(v)))),
      },
    ],
    series: [
      { label: lang === 'de' ? 'Gruppe' : 'Grup', value: (u, v) => (v != null && activeGroups[v] ? activeGroups[v][lang] : '—') },
      {
        label: '1900',
        fill: 'rgba(120, 113, 108, 0.55)',
        stroke: '#57534e',
        width: 1,
        value: (u, v) => (v == null ? '—' : v.toLocaleString('ro-RO')),
      },
      {
        label: '1910',
        fill: 'rgba(223, 86, 67, 0.85)',
        stroke: '#991b1b',
        width: 1,
        value: (u, v) => (v == null ? '—' : v.toLocaleString('ro-RO')),
      },
    ],
    plugins: [plugin],
  };

  return new uPlot(opts, [xVals, y1900, y1910], container);
}

/**
 * Renders the 1910 Ethnographic (Nistor/Torouțiu) vs Official Austrian Umgangssprache uPlot chart
 * highlighting how Jews, Lipovans, and Hutsuls were reclassified by Viennese census methodology.
 */
export function renderMethodologyChart(container, loc, { lang = 'ro', width = 360, height = 175 } = {}) {
  container.innerHTML = '';
  const cats = [
    { ro: 'Români', de: 'Rumänen', eth: loc.romani_1910, umg: loc.lang1910_romanian },
    { ro: 'Ruteni', de: 'Ruthenen', eth: loc.ruteni_1910, umg: loc.lang1910_ruthenian },
    { ro: 'Huțani', de: 'Huzulen', eth: loc.hutani_1910, umg: 0 },
    { ro: 'Evrei', de: 'Juden', eth: loc.evrei_1910, umg: 0 },
    { ro: 'Nemți', de: 'Deutsche', eth: loc.germani_1910, umg: loc.lang1910_german },
    { ro: 'Poloni', de: 'Polen', eth: loc.poloni_1910, umg: loc.lang1910_polish },
    { ro: 'Maghiari', de: 'Ungarn', eth: loc.maghiari_1910, umg: loc.lang1910_magyar },
    { ro: 'Lipoveni', de: 'Lippow.', eth: loc.lipoveni_1910, umg: 0 },
  ].filter((c) => c.eth > 0 || c.umg > 0);

  if (cats.length === 0) return null;

  const xVals = cats.map((_, i) => i);
  const yEth = cats.map((c) => c.eth);
  const yUmg = cats.map((c) => c.umg);
  const labels = cats.map((c) => c[lang]);
  const maxVal = Math.max(...yEth, ...yUmg, 10);

  const plugin = createGroupedBarsPlugin({
    seriesColors: ['#df5643', '#2563eb'],
  });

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
      {
        size: 46,
        font: '10px "IBM Plex Mono", monospace',
        stroke: '#574c42',
        grid: { stroke: 'rgba(120, 108, 95, 0.16)', width: 1 },
        values: (u, vals) => vals.map((v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v)))),
      },
    ],
    series: [
      { label: lang === 'de' ? 'Kategorie' : 'Categorie', value: (u, v) => (v != null && cats[v] ? cats[v][lang] : '—') },
      {
        label: lang === 'de' ? 'Ethnographisch (Nistor)' : 'Etnografic (Nistor)',
        fill: 'rgba(223, 86, 67, 0.85)',
        stroke: '#991b1b',
        width: 1,
        value: (u, v) => (v == null ? '—' : v.toLocaleString('ro-RO')),
      },
      {
        label: lang === 'de' ? 'Umgangssprache (Wien)' : 'Umgangssprache (Viena)',
        fill: 'rgba(59, 130, 246, 0.72)',
        stroke: '#1d4ed8',
        width: 1,
        value: (u, v) => (v == null ? '—' : v.toLocaleString('ro-RO')),
      },
    ],
    plugins: [plugin],
  };

  return new uPlot(opts, [xVals, yEth, yUmg], container);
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
  const labels = sorted.map((d) => {
    const raw = (lang === 'de' ? d.name_de : d.name_ro).replace(/\s*\([^)]*\)/g, '');
    return raw.length > 10 ? `${raw.slice(0, 9)}.` : raw;
  });

  const maxVal = Math.max(...y1910, 1000);
  const plugin = createGroupedBarsPlugin({
    seriesColors: ['#78716c', '#b91c1c'],
  });

  const opts = {
    width,
    height,
    padding: [10, 16, 4, 8],
    legend: { show: true, live: true },
    cursor: { drag: { x: false, y: false } },
    scales: {
      x: { time: false, min: -0.6, max: sorted.length - 0.4 },
      y: { min: 0, max: maxVal * 1.12 },
    },
    axes: [
      makeCategoryXAxis(xVals, labels),
      {
        size: 52,
        font: '11px "IBM Plex Mono", monospace',
        stroke: '#44403c',
        grid: { stroke: 'rgba(120, 108, 95, 0.18)', width: 1 },
        values: (u, vals) => vals.map((v) => `${Math.round(v / 1000)}k`),
      },
    ],
    series: [
      { label: lang === 'de' ? 'Bezirk' : 'Căpitănie', value: (u, v) => (v != null && sorted[v] ? sorted[v][lang === 'de' ? 'name_de' : 'name_ro'] : '—') },
      {
        label: lang === 'de' ? 'Volkszählung 1900' : 'Recensământ 1900',
        fill: 'rgba(120, 113, 108, 0.62)',
        stroke: '#44403c',
        width: 1,
        value: (u, v) => (v == null ? '—' : v.toLocaleString('ro-RO')),
      },
      {
        label: lang === 'de' ? 'Volkszählung 1910' : 'Recensământ 1910',
        fill: 'rgba(223, 86, 67, 0.88)',
        stroke: '#991b1b',
        width: 1,
        value: (u, v) => (v == null ? '—' : v.toLocaleString('ro-RO')),
      },
    ],
    plugins: [plugin],
  };

  return new uPlot(opts, [xVals, y1900, y1910], container);
}
