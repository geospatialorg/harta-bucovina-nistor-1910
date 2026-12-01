/**
 * Interactive uPlot charts for locality mouseover hovercards, detail inspectors,
 * and province-wide 1869 <-> 1910 longitudinal demographic comparisons across 7 languages.
 */

import uPlot from 'uplot';
import 'uplot/dist/uPlot.min.css';
import {
  ETHNIC_GROUPS,
  ETHNIC_1880_GROUPS,
  ETHNIC_1930_GROUPS,
  CONFESSION_GROUPS,
  CONFESSION_1880_GROUPS,
  formatNum,
} from './config.js';
import { getEffectivePopForYear, getSlicesForYearAndTheme } from './pie-sprites.js';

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
 * Renders a compact, interactive 8-census longitudinal trajectory chart
 * (1869 -> 1880 -> 1890 -> 1900 -> 1910 -> 1919 -> 1930 -> 1941)
 * for any locality inside the hovercard or inspector!
 */
export function renderLocalityLongitudinalChart(container, loc, { lang = 'ro', width = 340, height = 148, expandSuburbs = false } = {}) {
  container.innerHTML = '';
  const years = ['1869', '1880', '1890', '1900', '1910', '1919', '1930', '1941'];
  const xVals = years.map((_, i) => i);
  const shortYrLabels = width < 320 ? ["'69", "'80", "'90", "'00", "'10", "'19", "'30", "'41"] : years;
  const isMetroCz = !expandSuburbs && loc.id === 'cernauti_urban_00';

  const yPop = years.map((yr) => {
    if (yr === '1880' && !loc.has_1880 && !isMetroCz) return null;
    if (yr === '1869' && !loc.has_1869 && !isMetroCz) return null;
    if (yr === '1919' && !loc.has_1919 && !isMetroCz) return null;
    if (yr === '1930' && !loc.has_1930 && !isMetroCz) return null;
    if (yr === '1941' && !loc.has_1941 && !isMetroCz) return null;
    const v = getEffectivePopForYear(loc, yr, expandSuburbs);
    return v > 0 ? v : null;
  });

  const validVals = yPop.filter((v) => v != null);
  if (validVals.length === 0) return null;
  const maxVal = Math.max(...validVals, 10);
  const minVal = Math.min(...validVals);

  const yrWord = ({ ro: 'Recensământ', de: 'Zählung', en: 'Census', pl: 'Spis', uk: 'Перепис', hu: 'Népszáml.', he: 'מפקד' })[lang] || 'Recensământ';
  const popWord = ({ ro: 'Populație', de: 'Bevölkerung', en: 'Population', pl: 'Ludność', uk: 'Населення', hu: 'Népesség', he: 'אוכלוסייה' })[lang] || 'Populație';

  const xAxis = makeCategoryXAxis(xVals, shortYrLabels);
  xAxis.font = '600 9.5px "Public Sans", system-ui, sans-serif';

  const opts = {
    width,
    height,
    padding: [10, 10, 4, 4],
    legend: { show: true, live: true },
    cursor: { drag: { x: false, y: false } },
    scales: {
      x: { time: false, min: -0.3, max: years.length - 0.7 },
      y: { min: Math.max(0, Math.floor(minVal * 0.72)), max: maxVal * 1.14 },
    },
    axes: [
      xAxis,
      makeNumericYAxis(46),
    ],
    series: [
      { label: yrWord, value: (u, v) => (v != null && years[v] ? years[v] : '—') },
      {
        label: popWord,
        stroke: '#b83728',
        fill: 'rgba(184, 55, 40, 0.14)',
        width: 2.2,
        spanGaps: true,
        points: { show: true, size: 6.5, fill: '#df5643', stroke: '#231c18', width: 1.2 },
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
    ],
  };

  return new uPlot(opts, [xVals, yPop], container);
}

/**
 * Renders a compact, interactive baseYear vs 1910 uPlot bar chart inside the hovercard or inspector.
 */
export function renderLocalityComparisonChart(container, loc, { lang = 'ro', baseYear = '1900', width = 316, height = 152, expandSuburbs = false } = {}) {
  container.innerHTML = '';
  const byr = ['1890', '1880', '1930'].includes(String(baseYear)) ? String(baseYear) : '1900';
  const isMetroCz = !expandSuburbs && loc.id === 'cernauti_urban_00';
  if ((byr === '1880' && !loc.has_eth_1880 && !isMetroCz) || (byr === '1930' && !loc.has_eth_1930 && !isMetroCz)) {
    return renderLocalityLongitudinalChart(container, loc, { lang, width, height, expandSuburbs });
  }

  const slices10 = Object.fromEntries(getSlicesForYearAndTheme(loc, '1910', 'ethnographic', expandSuburbs).map((s) => [s.key, s.val]));
  const slicesBase = Object.fromEntries(getSlicesForYearAndTheme(loc, byr, 'ethnographic', expandSuburbs).map((s) => [s.key, s.val]));
  const palette = byr === '1880' ? ETHNIC_1880_GROUPS : (byr === '1930' ? ETHNIC_1930_GROUPS : ETHNIC_GROUPS);

  const activeGroups = palette.map((g) => {
    let v10 = slices10[g.key] || 0;
    if (byr === '1880' && g.key === 'altii') {
      v10 = (slices10.poloni || 0) + (slices10.maghiari || 0) + (slices10.lipoveni || 0) + (slices10.altii || 0);
    } else if (byr === '1930' && g.key === 'rusi') {
      v10 = slices10.lipoveni || 0;
    } else if (byr === '1930' && g.key === 'romi') {
      v10 = 0;
    }
    const vBase = slicesBase[g.key] || 0;
    return { ...g, v10, vBase, maxV: Math.max(v10, vBase) };
  })
    .filter((g) => g.maxV > 0)
    .sort((a, b) => b.maxV - a.maxV)
    .slice(0, 6);

  if (activeGroups.length === 0) return null;

  const isPost1910 = Number(byr) > 1910;
  const xVals = activeGroups.map((_, i) => i);
  const yLeft = activeGroups.map((g) => (isPost1910 ? g.v10 : g.vBase));
  const yRight = activeGroups.map((g) => (isPost1910 ? g.vBase : g.v10));
  const lblLeft = isPost1910 ? '1910' : byr;
  const lblRight = isPost1910 ? byr : '1910';

  const shortLabels = activeGroups.map((g) => {
    const nm = (g[lang] || g.ro).replace(/\s*\([^)]*\)/g, '');
    return nm.length > 8 ? `${nm.slice(0, 7)}.` : nm;
  });

  const maxVal = Math.max(...yLeft, ...yRight, 10);
  const plugin = createGroupedBarsPlugin({ seriesColors: ['#9ca3af', '#c2410c'] });
  const grpLblMap = { ro: 'Grup', de: 'Gruppe', en: 'Group', pl: 'Grupa', uk: 'Група', hu: 'Csoport', he: 'קבוצה' };
  const grpLbl = grpLblMap[lang] || 'Grup';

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
        label: lblLeft,
        fill: 'rgba(120, 113, 108, 0.55)',
        stroke: '#57534e',
        width: 1,
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
      {
        label: lblRight,
        fill: 'rgba(223, 86, 67, 0.85)',
        stroke: '#991b1b',
        width: 1,
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
    ],
    plugins: [plugin],
  };

  return new uPlot(opts, [xVals, yLeft, yRight], container);
}

/**
 * Renders the Spoken Language / Mother Tongue vs Ethnographic chart for 1930, 1910, 1900, 1890, or 1880.
 */
export function renderMethodologyChart(container, loc, { lang = 'ro', year = '1900', width = 360, height = 175, expandSuburbs = true } = {}) {
  container.innerHTML = '';
  const yr = ['1930', '1910', '1900', '1890', '1880'].includes(String(year)) ? String(year) : '1900';
  const ethMap = Object.fromEntries(getSlicesForYearAndTheme(loc, yr, 'ethnographic', expandSuburbs).map((s) => [s.key, s.val]));
  const umgMap = Object.fromEntries(getSlicesForYearAndTheme(loc, yr, 'umgangssprache', expandSuburbs).map((s) => [s.key, s.val]));

  const cats = yr === '1930'
    ? [
        { ro: 'Română',   de: 'Rumän.',  en: 'Roman.',  pl: 'Rumuń.',  uk: 'Румун.',  hu: 'Román',   he: 'רומנית',  eth: ethMap.romani || 0,   umg: umgMap.romanian || 0 },
        { ro: 'Ucr./Rut.', de: 'Ukr./R.', en: 'Ukr./R.', pl: 'Ukr./R.', uk: 'Україн.', hu: 'Ukr./R.', he: 'אוקר׳',   eth: (ethMap.ruteni || 0) + (ethMap.hutani || 0), umg: umgMap.ruthenian || 0 },
        { ro: 'Idiș/Evr.', de: 'Jidd./J.', en: 'Yid./J.', pl: 'Jid./Ż.', uk: 'Їдиш/Є.', hu: 'Jid./Zs.', he: 'יידיש/י׳', eth: ethMap.evrei || 0, umg: umgMap.yiddish || 0 },
        { ro: 'Germană',  de: 'Deutsch', en: 'German',  pl: 'Niem.',   uk: 'Нім.',    hu: 'Német',   he: 'גרמנית',  eth: ethMap.germani || 0,  umg: umgMap.german || 0 },
        { ro: 'Polonă',   de: 'Poln.',   en: 'Polish',  pl: 'Polska',  uk: 'Польс.',  hu: 'Lengyel', he: 'פולנית',  eth: ethMap.poloni || 0,   umg: umgMap.polish || 0 },
        { ro: 'Rusă/Lip.', de: 'Russ.',  en: 'Russian', pl: 'Ros.',    uk: 'Рос.',    hu: 'Orosz',   he: 'רוסית',   eth: ethMap.rusi || 0,     umg: umgMap.russian || 0 },
        { ro: 'Ungară',   de: 'Ungar.',  en: 'Hung.',   pl: 'Węgier.', uk: 'Угор.',   hu: 'Magyar',  he: 'הונגרית', eth: ethMap.maghiari || 0, umg: umgMap.magyar || 0 },
        { ro: 'Romi/Alț.', de: 'Roma/A.', en: 'Roma/O.', pl: 'Rom./In.', uk: 'Роми/І.', hu: 'Roma/E.', he: 'רומה/אח׳', eth: (ethMap.romi || 0) + (ethMap.altii || 0), umg: umgMap.other || 0 },
      ].filter((c) => c.eth > 0 || c.umg > 0)
    : [
        { ro: 'Română',   de: 'Rumän.',  en: 'Roman.',  pl: 'Rumuń.',  uk: 'Румун.',  hu: 'Román',   he: 'רומנית',  eth: ethMap.romani || 0,   umg: umgMap.romanian || 0 },
        { ro: 'Ruteană',  de: 'Ruthen.', en: 'Ruthen.', pl: 'Rusiń.',  uk: 'Русин.',  hu: 'Rutén',   he: 'רותנית',  eth: ethMap.ruteni || 0,   umg: umgMap.ruthenian || 0 },
        { ro: 'Huțani',   de: 'Huzulen', en: 'Hutsuls', pl: 'Huculi',  uk: 'Гуцули',  hu: 'Huculok', he: 'הוצולים', eth: ethMap.hutani || 0,   umg: 0 },
        { ro: 'Evrei',    de: 'Juden',   en: 'Jews',    pl: 'Żydzi',   uk: 'Євреї',   hu: 'Zsidók',  he: 'יהודים',  eth: ethMap.evrei || 0,    umg: 0 },
        { ro: 'Germană',  de: 'Deutsch', en: 'German',  pl: 'Niem.',   uk: 'Нім.',    hu: 'Német',   he: 'גרמנית',  eth: ethMap.germani || 0,  umg: umgMap.german || 0 },
        { ro: 'Polonă',   de: 'Poln.',   en: 'Polish',  pl: 'Polska',  uk: 'Польс.',  hu: 'Lengyel', he: 'פולנית',  eth: ethMap.poloni || 0,   umg: umgMap.polish || (yr === '1880' ? (umgMap.other || 0) : 0) },
        { ro: 'Maghiară', de: 'Magyar.', en: 'Hung.',   pl: 'Węgier.', uk: 'Угор.',   hu: 'Magyar',  he: 'הונגרית', eth: ethMap.maghiari || 0, umg: umgMap.magyar || 0 },
        { ro: 'Lipov.',   de: 'Lippow.', en: 'Lipov.',  pl: 'Lipow.',  uk: 'Липов.',  hu: 'Lipován', he: 'ליפובנים', eth: ethMap.lipoveni || 0, umg: 0 },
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
  const catLbl = ({ ro: 'Categorie', de: 'Kategorie', en: 'Category', pl: 'Kategoria', uk: 'Категорія', hu: 'Kategória', he: 'קטגוריה' })[lang] || 'Categorie';
  const s1Lbl = yr === '1930'
    ? (({
        ro: 'Limba maternă (1930)',
        de: 'Muttersprache (1930)',
        en: 'Mother Tongue (1930)',
        pl: 'Język ojczysty (1930)',
        uk: 'Рідна мова (1930)',
        hu: 'Anyanyelv (1930)',
        he: 'שפת אם (1930)',
      })[lang] || 'Limba maternă (1930)')
    : (({
        ro: `Limba vorbită (${yr})`,
        de: `Umgangssprache (${yr})`,
        en: `Spoken Lang. (${yr})`,
        pl: `Język potoczny (${yr})`,
        uk: `Розмовна мова (${yr})`,
        hu: `Társalgási nyelv (${yr})`,
        he: `שפת הדיבור (${yr})`,
      })[lang] || `Limba vorbită (${yr})`);
  const s2Lbl = yr === '1930'
    ? (({
        ro: 'Neam declarat (1930)',
        de: 'Volkszugeh. (1930)',
        en: 'Ethnicity (1930)',
        pl: 'Narodowość (1930)',
        uk: 'Національність (1930)',
        hu: 'Nemzetiség (1930)',
        he: 'לאום (1930)',
      })[lang] || 'Neam declarat (1930)')
    : (({
        ro: `Etnografic (${yr})`,
        de: `Ethnographisch (${yr})`,
        en: `Ethnographic (${yr})`,
        pl: `Etnograficznie (${yr})`,
        uk: `Етнографічно (${yr})`,
        hu: `Néprajzi (${yr})`,
        he: `אתנוגרפי (${yr})`,
      })[lang] || `Etnografic (${yr})`);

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
 * Renders the Confessional Breakdown uPlot bar chart for 1900, 1890, or 1880.
 */
export function renderConfession1900Chart(container, loc, { lang = 'ro', year = '1900', width = 316, height = 152, expandSuburbs = false } = {}) {
  container.innerHTML = '';
  const yr = ['1900', '1890', '1880'].includes(String(year)) ? String(year) : '1900';
  const sliceMap = Object.fromEntries(getSlicesForYearAndTheme(loc, yr, 'confession', expandSuburbs).map((s) => [s.key, s.val]));
  const palette = yr === '1880' ? CONFESSION_1880_GROUPS : CONFESSION_GROUPS;

  const shortMap = {
    orthodox: { ro: 'Ortodocși', de: 'Orthod.', en: 'Orthodox', pl: 'Prawosł.', uk: 'Правосл.', hu: 'Ortodox', he: 'אורתוד׳' },
    greek_catholic: { ro: 'Gr.-Cat.', de: 'Gr.-Kath.', en: 'Gr.-Cath.', pl: 'Gr.-kat.', uk: 'Гр.-кат.', hu: 'Gör.-kat.', he: 'יוו׳־קת׳' },
    catholic_all: { ro: 'Catolici', de: 'Kathol.', en: 'Catholics', pl: 'Katolicy', uk: 'Католики', hu: 'Katolik.', he: 'קתולים' },
    jewish: { ro: 'Mozaici', de: 'Israelit.', en: 'Jewish', pl: 'Mojżesz.', uk: 'Іудеї', hu: 'Izraelita', he: 'יהודים' },
    rom_cath_only: { ro: 'Rom.-Cat.', de: 'Röm.-K.', en: 'Rom.-Cath.', pl: 'Rzym.-kat.', uk: 'Рим.-кат.', hu: 'Róm.-kat.', he: 'רומ׳־קת׳' },
    other_est: { ro: 'Evang./Lip.', de: 'Ev./Lip.', en: 'Luth./Lip.', pl: 'Ewang./Lip.', uk: 'Єванг./Лип.', hu: 'Ev./Lip.', he: 'אוונ׳/ליפ׳' },
  };

  const items = palette.map((g) => ({
    ...g,
    short: shortMap[g.key] ? (shortMap[g.key][lang] || shortMap[g.key].ro) : (g[lang] || g.ro).slice(0, 8),
    val: sliceMap[g.key] || 0,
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

  const confLbl = ({ ro: 'Confesiune', de: 'Konfession', en: 'Confession', pl: 'Wyznanie', uk: 'Конфесія', hu: 'Felekezet', he: 'דת / עדה' })[lang] || 'Confesiune';
  const adhLbl = ({
    ro: `Credincioși (${yr})`,
    de: `Gläubige (${yr})`,
    en: `Adherents (${yr})`,
    pl: `Wierni (${yr})`,
    uk: `Віряни (${yr})`,
    hu: `Hívek (${yr})`,
    he: `מאמינים (${yr})`,
  })[lang] || `Credincioși (${yr})`;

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
 * Renders the province-wide 5-census demographic evolution chart (1869..1910) for the Duchy of Bukovina.
 */
export function renderCrownlandEvolutionChart(container, crownlandSeries, { lang = 'ro', width = 760, height = 220 } = {}) {
  container.innerHTML = '';
  if (!Array.isArray(crownlandSeries) || crownlandSeries.length === 0) return null;

  const xVals = crownlandSeries.map((_, i) => i);
  const labels = crownlandSeries.map((c) => String(c.year));
  const yTotal = crownlandSeries.map((c) => c.total);
  const yCz = crownlandSeries.map((c) => c.cernauti_metro);
  const maxVal = Math.max(...yTotal, 100000);

  const yrLbl = ({ ro: 'Recensământ', de: 'Volkszählung', en: 'Census', pl: 'Spis', uk: 'Перепис', hu: 'Népszámlálás', he: 'מפקד' })[lang] || 'Recensământ';
  const bukLbl = ({ ro: 'Ducatul Bucovinei', de: 'Herzogtum Bukowina', en: 'Duchy of Bukovina', pl: 'Księstwo Bukowiny', uk: 'Герцогство Буковина', hu: 'Bukovina Hercegség', he: 'דוכסות בוקובינה' })[lang] || 'Ducatul Bucovinei';
  const czLbl = ({ ro: 'Cernăuți (cu suburbii)', de: 'Czernowitz (mit Vorst.)', en: 'Czernowitz (with suburbs)', pl: 'Czerniowce (z przedm.)', uk: 'Чернівці (з передм.)', hu: 'Csernovic (elővárosokkal)', he: 'צ׳רנוביץ (עם פרברים)' })[lang] || 'Cernăuți';

  const barPath = uPlot.paths.bars({ size: [0.42, 54], align: 0 });

  const opts = {
    width,
    height,
    padding: [10, width < 480 ? 8 : 16, 4, 4],
    legend: { show: true, live: true },
    cursor: { drag: { x: false, y: false } },
    scales: {
      x: { time: false, min: -0.5, max: crownlandSeries.length - 0.5 },
      y: { min: 0, max: maxVal * 1.12 },
    },
    axes: [
      makeCategoryXAxis(xVals, labels),
      {
        size: width < 480 ? 42 : 54,
        font: width < 480 ? '9.5px "IBM Plex Mono", monospace' : '11px "IBM Plex Mono", monospace',
        stroke: '#44403c',
        grid: { stroke: 'rgba(120, 108, 95, 0.18)', width: 1 },
        values: (u, vals) => vals.map((v) => `${Math.round(v / 1000)}k`),
      },
    ],
    series: [
      { label: yrLbl, value: (u, v) => (v != null && labels[v] ? labels[v] : '—') },
      {
        label: bukLbl,
        fill: 'rgba(223, 86, 67, 0.84)',
        stroke: '#7a2218',
        width: 1.2,
        paths: barPath,
        points: { show: false },
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
      {
        label: czLbl,
        stroke: '#1e3a8a',
        fill: 'rgba(30, 58, 138, 0.12)',
        width: 2.4,
        points: { show: true, size: 7.5, fill: '#2563eb', stroke: '#ffffff', width: 1.4 },
        value: (u, v) => (v == null ? '—' : formatNum(v, lang)),
      },
    ],
  };

  return new uPlot(opts, [xVals, yTotal, yCz], container);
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
  const nameKey = ({ ro: 'name_ro', de: 'name_de', en: 'name_en', pl: 'name_pl', uk: 'name_uk', hu: 'name_hu', he: 'name_he' })[lang] || 'name_ro';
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

  const distLbl = ({ ro: 'Căpitănie', de: 'Bezirk', en: 'District', pl: 'Powiat', uk: 'Повіт', hu: 'Járás', he: 'נפה' })[lang] || 'Căpitănie';
  const c1900Lbl = ({
    ro: 'Recensământ 1900',
    de: 'Volkszählung 1900',
    en: '1900 Census',
    pl: 'Spis 1900',
    uk: 'Перепис 1900',
    hu: '1900. évi népszámlálás',
    he: 'מפקד 1900',
  })[lang] || 'Recensământ 1900';
  const c1910Lbl = ({
    ro: 'Recensământ 1910',
    de: 'Volkszählung 1910',
    en: '1910 Census',
    pl: 'Spis 1910',
    uk: 'Перепис 1910',
    hu: '1910. évi népszámlálás',
    he: 'מפקד 1910',
  })[lang] || 'Recensământ 1910';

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
