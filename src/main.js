/**
 * Main Application Entry — Harta Etnografică Interactivă a Bucovinei (Ion I. Nistor, 1910 & 1900)
 * Tech stack: MapLibre GL JS + PMTiles + GeoParquet (hyparquet) + uPlot + Vector SVG Cartography.
 */

import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import * as pmtiles from 'pmtiles';

import './style.css';
import {
  SUPPORTED_LANGS,
  LOCALE_BY_LANG,
  formatNum,
  ETHNIC_GROUPS,
  UMGANGSSPRACHE_1900_GROUPS,
  CONFESSION_1900_GROUPS,
  VIEW_MODES,
  I18N,
} from './config.js';
import { loadAppDatasets, buildLocalitiesGeoJSON } from './data-loader.js';
import { syncAllPieSprites } from './pie-sprites.js';
import { ClassicCartographicFrame } from './classic-frame.js';
import {
  renderLocalityComparisonChart,
  renderMethodologyChart,
  renderConfession1900Chart,
  renderDistrictOverviewChart,
} from './charts.js';
import {
  STUDY_HTML_BY_LANG,
  DATA_HTML_BY_LANG,
  IMPLEMENTATION_HTML_BY_LANG,
} from './study-content.js';

// Register PMTiles protocol and lazy local RTL text plugin (for Hebrew WebGL labels) globally for MapLibre GL JS
const pmtilesProtocol = new pmtiles.Protocol();
maplibregl.addProtocol('pmtiles', pmtilesProtocol.tile);
if (maplibregl.getRTLTextPluginStatus() === 'unavailable') {
  maplibregl.setRTLTextPlugin(new URL('./mapbox-gl-rtl-text.js', window.location.href).href, true);
}

const BUKOVINA_BOUNDS = [
  [24.84, 47.18],
  [26.52, 48.71],
];

function detectInitialLanguage() {
  try {
    let qLang = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
    if (qLang === 'ua') qLang = 'uk';
    if (qLang === 'iw') qLang = 'he';
    if (qLang && SUPPORTED_LANGS.includes(qLang)) return qLang;
  } catch {
    // ignore URL errors
  }
  try {
    let saved = localStorage.getItem('bukovina1910_lang')?.toLowerCase();
    if (saved === 'ua') saved = 'uk';
    if (saved === 'iw') saved = 'he';
    if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'ro';
}

const state = {
  mapMode: 'classic',               // 'classic' | 'modern'
  lang: detectInitialLanguage(),    // 'ro' | 'de' | 'en' | 'pl' | 'uk'
  viewMode: 'nistor_1910',          // see VIEW_MODES
  selectedEthnics: new Set(),       // multi-select ethnic/group filter!
  modernLegendCollapsed: false,
  rasterOverlay: 'none',            // 'none' | 'ro' | 'de'
  rasterOpacity: 0.78,
  showDistrictChoro: false,
  showModernBorder: false,
  showRailways: false,
  expandSuburbs: false,
  showPies: true,
  showLabels: true,
  showCartouches: true,
  showAdminBorders: true,
  showRivers: true,
  tableCensusYear: '1910',          // '1910' | '1900'
  selectedLocalityId: null,
  hoveredLocalityId: null,
};

let map = null;
let classicFrame = null;
let localities = [];
let localitiesById = new Map();
let districts = [];
let positronLayerIds = [];
let hoverChartInst = null;
let inspDecadeChart = null;
let inspMethodChart = null;
let overviewChartInst = null;
let modalInitialized = false;

const isMobileLayout = () => window.innerWidth < 768;
const isSheetLayout = () => window.innerWidth < 900;
const isTouchOrCompact = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900;

const getLocDistrict = (loc, lang = state.lang) => (
  ({ ro: loc.district_ro, de: loc.district_de, en: loc.district_en, pl: loc.district_pl, uk: loc.district_uk, hu: loc.district_hu, he: loc.district_he })[lang] || loc.district_ro
);
const getLocAdmin = (loc, lang = state.lang) => (
  ({ ro: loc.admin_today_ro, de: loc.admin_today_de, en: loc.admin_today_en, pl: loc.admin_today_pl, uk: loc.admin_today_uk, hu: loc.admin_today_hu, he: loc.admin_today_he })[lang] || loc.admin_today_ro
);
const getLocHistory = (loc, lang = state.lang) => (
  ({ ro: loc.history_ro, de: loc.history_de, en: loc.history_en, pl: loc.history_pl, uk: loc.history_uk, hu: loc.history_hu, he: loc.history_he })[lang] || loc.history_ro
);
const SZEKELY_VILLAGES_HU = {
  siret_16: { hu: 'Hadikfalva', wiki_hu: 'https://hu.wikipedia.org/wiki/Hadikfalva' },
  radauti_01: { hu: 'Andrásfalva', wiki_hu: 'https://hu.wikipedia.org/wiki/Andr%C3%A1sfalva' },
  siret_36: { hu: 'Istensegíts', wiki_hu: 'https://hu.wikipedia.org/wiki/Istenseg%C3%ADts' },
  suceava_13: { hu: 'Fogadjisten', wiki_hu: 'https://hu.wikipedia.org/wiki/Fogadjisten' },
  gura_humorului_18: { hu: 'Józseffalva', wiki_hu: 'https://hu.wikipedia.org/wiki/J%C3%B3zseffalva_(Suceava_megye)' },
};

const HEBREW_LOCALITY_NAMES = {
  cernauti_urban_00: 'צ׳רנוביץ',
  cernauti_rural_33: 'סדיגורה',
  vijnita_00: 'ויז׳ניץ',
  cernauti_rural_02: 'בויאן',
  radauti_00: 'רדאוץ',
  suceava_00: 'סוצ׳אווה',
  siret_00: 'סירט',
  storojinet_00: 'סטורוז׳ינץ',
  cotman_00: 'קוצמן',
  vascauti_00: 'ושקאוץ על הצ׳רמוש',
  zastavna_00: 'זסטבנה',
  gura_humorului_00: 'גורה הומורה',
  campulung_00: 'קימפולונג מולדובנסק',
  campulung_27: 'ואטרה דורניי',
  radauti_20: 'סלטין',
  gura_humorului_27: 'סולקה',
  vijnita_23: 'פוטילה',
};

const getHebrewName = (loc) => HEBREW_LOCALITY_NAMES[loc.id] || loc.name_modern_he || '';

const cleanModernRoName = (loc) => {
  const mod = (loc.name_modern_ro || '').trim();
  if (!mod) return '';
  const esc = (loc.name_1910_ro || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return esc ? mod.replace(new RegExp(`\\s*\\(${esc}\\)`, 'i'), '').trim() : mod;
};

const getLocWikiUrl = (loc, lang = state.lang) => {
  if (lang === 'hu' && !loc.wikipedia_url_hu && SZEKELY_VILLAGES_HU[loc.id]) {
    return SZEKELY_VILLAGES_HU[loc.id].wiki_hu;
  }
  return ({ ro: loc.wikipedia_url, de: loc.wikipedia_url_de, en: loc.wikipedia_url_en, pl: loc.wikipedia_url_pl, uk: loc.wikipedia_url_uk, hu: loc.wikipedia_url_hu, he: loc.wikipedia_url_he })[lang] || loc.wikipedia_url;
};
const getVmDesc = (vm, lang = state.lang) => (
  ({ ro: vm.desc_ro, de: vm.desc_de, en: vm.desc_en, pl: vm.desc_pl, uk: vm.desc_uk, hu: vm.desc_hu, he: vm.desc_he })[lang] || vm.desc_ro
);
const getNeighborField = (lang = state.lang) => (
  ({ ro: 'label_ro', de: 'label_de', en: 'label_en', pl: 'label_pl', uk: 'label_uk', hu: 'label_hu', he: 'label_he' })[lang] || 'label_ro'
);

function syncInitialLoaderTexts() {
  const t = I18N[state.lang];
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'he' ? 'rtl' : 'ltr';
  document.title = t.pageTitle;
  const eye = document.getElementById('app-loader-eyebrow');
  const ttl = document.getElementById('app-loader-title');
  const retry = document.getElementById('app-loader-retry');
  if (eye) eye.textContent = t.loaderEyebrow;
  if (ttl) ttl.textContent = t.loaderTitle;
  if (retry) retry.textContent = t.loaderRetry;
}

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function setLoaderStep(message) {
  const stepEl = document.getElementById('app-loader-step');
  if (stepEl && message) stepEl.textContent = message;
}

async function dismissAppLoader() {
  const appEl = document.getElementById('app');
  if (appEl) appEl.setAttribute('aria-busy', 'false');
  const loader = document.getElementById('app-loader');
  if (!loader || loader.hidden) return;

  if (canTransitionDisplay()) {
    loader.hidden = true;
  } else {
    loader.setAttribute('data-closing', '');
  }

  const animations = loader.getAnimations();
  if (animations.length > 0) {
    await Promise.race([
      Promise.allSettled(animations.map((a) => a.finished)),
      new Promise((r) => setTimeout(r, 600)),
    ]);
  }

  if (loader.hasAttribute('data-closing')) {
    loader.removeAttribute('data-closing');
    loader.hidden = true;
  }
}

function showAppLoaderError() {
  const t = I18N[state.lang];
  const stepEl = document.getElementById('app-loader-step');
  const retryBtn = document.getElementById('app-loader-retry');
  if (stepEl) {
    stepEl.textContent = t.loaderError;
  }
  if (retryBtn) {
    retryBtn.textContent = t.loaderRetry;
    retryBtn.hidden = false;
    retryBtn.onclick = () => window.location.reload();
  }
}

function getResponsiveBoundsPadding() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (h < 500 && w >= 768) {
    return { top: 54, bottom: 48, left: 36, right: 36 };
  }
  if (w < 768) {
    return { top: 82, bottom: 92, left: 28, right: 28 };
  }
  if (w < 1080) {
    return { top: 76, bottom: 76, left: 46, right: 46 };
  }
  return { top: 65, bottom: 65, left: 65, right: 65 };
}

/**
 * Progressive enhancement & fallbacks required by `modern-web-guidance`:
 *  - `light-dismiss-a-dialog`: coordinate check for browsers lacking `HTMLDialogElement.prototype.closedBy`
 *  - `dialog` / `sortable-table`: click listeners when `HTMLButtonElement.prototype.commandForElement` is absent
 */
function installModernWebFallbacks() {
  const dialog = document.getElementById('explorer-dialog');
  if (dialog) {
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );
        if (!isDialogContent) dialog.close();
      });
    }
  }

  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    for (const btnId of ['btn-open-explorer', 'mob-btn-details']) {
      const openBtn = document.getElementById(btnId);
      if (openBtn && dialog) {
        openBtn.addEventListener('click', () => dialog.showModal());
      }
    }
  }
}

async function fetchBasePositronStyle() {
  try {
    const resp = await fetch('https://tiles.openfreemap.org/styles/positron');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return await resp.json();
  } catch (err) {
    console.warn('Positron remote style fallback:', err);
    return {
      version: 8,
      glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
      sources: {},
      layers: [{ id: 'fallback-bg', type: 'background', paint: { 'background-color': '#f2efe9' } }],
    };
  }
}

function getPrimaryFontStack(styleObj) {
  for (const lyr of styleObj.layers || []) {
    const tf = lyr.layout && lyr.layout['text-font'];
    if (Array.isArray(tf) && tf.length > 0 && typeof tf[0] === 'string') {
      return tf;
    }
  }
  return ['Noto Sans Regular'];
}

async function initApp() {
  syncInitialLoaderTexts();
  installModernWebFallbacks();

  setLoaderStep(I18N[state.lang].loaderStepParquet);
  const datasets = await loadAppDatasets();
  localities = datasets.localities;
  districts = datasets.districts;
  localitiesById = new Map(localities.map((l) => [l.id, l]));

  setLoaderStep(I18N[state.lang].loaderStepEngine);
  const positronStyle = await fetchBasePositronStyle();
  positronLayerIds = (positronStyle.layers || []).map((l) => l.id);
  const baseFont = getPrimaryFontStack(positronStyle);

  const pmtilesUrl = new URL('./data/bukovina-1910.pmtiles', window.location.href).href;

  map = new maplibregl.Map({
    container: 'map',
    style: positronStyle,
    bounds: BUKOVINA_BOUNDS,
    fitBoundsOptions: { padding: getResponsiveBoundsPadding() },
    maxZoom: 15.5,
    minZoom: 6,
    attributionControl: false,
  });

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), 'bottom-right');
  map.addControl(
    new maplibregl.AttributionControl({
      compact: true,
      customAttribution: 'Ion I. Nistor (1910) · I. E. Torouțiu (1916) · European Peoples Atlas · OpenFreeMap · OpenStreetMap · geo-spatial.org',
    }),
    'bottom-left'
  );

  await new Promise((resolve) => map.once('load', resolve));
  setLoaderStep(I18N[state.lang].loaderStepDraw);

  const collapseCompactAttribution = () => {
    if (window.innerWidth < 1080) {
      const attribEl = document.querySelector('.maplibregl-ctrl-attrib');
      if (attribEl) {
        attribEl.classList.remove('maplibregl-compact-show');
        attribEl.removeAttribute('open');
      }
    }
  };
  collapseCompactAttribution();
  window.addEventListener('resize', collapseCompactAttribution);

  // 1. Add PMTiles Historical & OSM Vector Source + Georeferenced Static Raster Tile Sources + Localities Source
  map.addSource('bukovina-pmtiles', {
    type: 'vector',
    url: `pmtiles://${pmtilesUrl}`,
  });

  const roTilesBase = new URL('./tiles/nistor-ro/', window.location.href).href;
  const deTilesBase = new URL('./tiles/nistor-de/', window.location.href).href;

  map.addSource('nistor-raster-ro', {
    type: 'raster',
    tiles: [`${roTilesBase}{z}/{x}/{y}.webp`],
    tileSize: 256,
    minzoom: 7,
    maxzoom: 12,
  });

  map.addSource('nistor-raster-de', {
    type: 'raster',
    tiles: [`${deTilesBase}{z}/{x}/{y}.webp`],
    tileSize: 256,
    minzoom: 7,
    maxzoom: 12,
  });

  syncAllPieSprites(map, localities, {
    mode: state.viewMode,
    highlightGroups: state.selectedEthnics,
    expandSuburbs: state.expandSuburbs,
    classicStyle: state.mapMode === 'classic',
  });

  map.addSource('localities-live', {
    type: 'geojson',
    data: buildLocalitiesGeoJSON(localities, { expandSuburbs: state.expandSuburbs, lang: state.lang }),
  });

  // 2. Add Classic Paper & Thematic Vector Layers
  map.addLayer({
    id: 'classic-paper-bg',
    type: 'background',
    paint: {
      'background-color': '#f5f0e2',
    },
  });

  map.addLayer({
    id: 'classic-bukovina-fill',
    type: 'fill',
    source: 'bukovina-pmtiles',
    'source-layer': 'bukovina_outline',
    paint: {
      'fill-color': '#faf6eb',
      'fill-opacity': 0.9,
    },
  });

  map.addLayer({
    id: 'districts-choropleth',
    type: 'fill',
    source: 'bukovina-pmtiles',
    'source-layer': 'bukovina_districts',
    layout: { visibility: 'none' },
    paint: {
      'fill-color': [
        'case',
        ['>', ['get', 'romani_1910'], ['+', ['get', 'ruteni_1910'], ['get', 'hutani_1910']]],
        [
          'interpolate', ['linear'],
          ['/', ['get', 'romani_1910'], ['max', 1, ['get', 'total_1910']]],
          0.35, '#f9d5ce',
          0.75, '#df5643',
        ],
        ['>', ['get', 'hutani_1910'], ['get', 'ruteni_1910']],
        '#d7de65',
        [
          'interpolate', ['linear'],
          ['/', ['get', 'ruteni_1910'], ['max', 1, ['get', 'total_1910']]],
          0.35, '#d5e5c8',
          0.88, '#6b9c4a',
        ],
      ],
      'fill-opacity': 0.34,
    },
  });

  map.addLayer({
    id: 'raster-nistor-ro-layer',
    type: 'raster',
    source: 'nistor-raster-ro',
    layout: { visibility: 'none' },
    paint: { 'raster-opacity': state.rasterOpacity, 'raster-resampling': 'linear' },
  });

  map.addLayer({
    id: 'raster-nistor-de-layer',
    type: 'raster',
    source: 'nistor-raster-de',
    layout: { visibility: 'none' },
    paint: { 'raster-opacity': state.rasterOpacity, 'raster-resampling': 'linear' },
  });

  map.addLayer({
    id: 'classic-bukovina-halo',
    type: 'fill',
    source: 'bukovina-pmtiles',
    'source-layer': 'bukovina_halo',
    paint: {
      'fill-color': '#ec996b',
      'fill-opacity': 0.68,
    },
  });

  map.addLayer({
    id: 'classic-graticule',
    type: 'line',
    source: 'bukovina-pmtiles',
    'source-layer': 'graticule',
    paint: {
      'line-color': '#3b332c',
      'line-width': 0.55,
      'line-opacity': 0.62,
    },
  });

  map.addLayer({
    id: 'classic-rivers-line',
    type: 'line',
    source: 'bukovina-pmtiles',
    'source-layer': 'rivers',
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': '#322b26',
      'line-width': [
        'interpolate', ['linear'], ['zoom'],
        7, ['match', ['get', 'tier'], 1, 1.35, 2, 0.72, 0.42],
        11, ['match', ['get', 'tier'], 1, 2.5, 2, 1.25, 0.75],
      ],
      'line-opacity': ['match', ['get', 'tier'], 1, 0.88, 2, 0.75, 0.55],
    },
  });

  map.addLayer({
    id: 'classic-rivers-label',
    type: 'symbol',
    source: 'bukovina-pmtiles',
    'source-layer': 'rivers',
    minzoom: 7.5,
    layout: {
      'symbol-placement': 'line',
      'symbol-spacing': 260,
      'text-field': ['get', state.lang === 'de' ? 'name_de' : 'name_ro'],
      'text-font': baseFont,
      'text-size': ['match', ['get', 'tier'], 1, 10.5, 2, 9.2, 8.2],
      'text-max-angle': 35,
      'text-offset': [0, -0.55],
    },
    paint: {
      'text-color': '#362e28',
      'text-halo-color': 'rgba(248, 244, 234, 0.9)',
      'text-halo-width': 1.3,
    },
  });

  map.addLayer({
    id: 'osm-railways',
    type: 'line',
    source: 'bukovina-pmtiles',
    'source-layer': 'railways',
    layout: { visibility: 'none' },
    paint: {
      'line-color': '#44403c',
      'line-width': ['match', ['get', 'usage'], 'main', 1.6, 1.0],
      'line-dasharray': [3, 2],
      'line-opacity': 0.75,
    },
  });

  map.addLayer({
    id: 'borders-modern-glow',
    type: 'line',
    source: 'bukovina-pmtiles',
    'source-layer': 'borders',
    filter: ['in', ['get', 'border_class'], ['literal', ['imperial', 'crownland']]],
    layout: { visibility: 'none', 'line-join': 'round', 'line-cap': 'round' },
    paint: {
      'line-color': '#ec996b',
      'line-width': 5.5,
      'line-opacity': 0.52,
    },
  });

  map.addLayer({
    id: 'borders-subdistrict',
    type: 'line',
    source: 'bukovina-pmtiles',
    'source-layer': 'borders',
    filter: ['==', ['get', 'border_class'], 'subdistrict'],
    paint: {
      'line-color': '#2c2520',
      'line-width': 0.85,
      'line-dasharray': [4, 3],
      'line-opacity': 0.72,
    },
  });

  map.addLayer({
    id: 'borders-district',
    type: 'line',
    source: 'bukovina-pmtiles',
    'source-layer': 'borders',
    filter: ['==', ['get', 'border_class'], 'district'],
    paint: {
      'line-color': '#231c18',
      'line-width': 1.15,
      'line-dasharray': [7, 2.5, 1.5, 2.5],
      'line-opacity': 0.85,
    },
  });

  map.addLayer({
    id: 'borders-outer-base',
    type: 'line',
    source: 'bukovina-pmtiles',
    'source-layer': 'borders',
    filter: ['in', ['get', 'border_class'], ['literal', ['imperial', 'crownland', 'imperial_ext']]],
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: {
      'line-color': '#201915',
      'line-width': ['match', ['get', 'border_class'], 'imperial', 2.0, 'crownland', 1.6, 1.2],
    },
  });

  map.addLayer({
    id: 'borders-outer-ticks',
    type: 'line',
    source: 'bukovina-pmtiles',
    'source-layer': 'borders',
    filter: ['in', ['get', 'border_class'], ['literal', ['imperial', 'crownland']]],
    paint: {
      'line-color': '#201915',
      'line-width': ['match', ['get', 'border_class'], 'imperial', 5.2, 4.0],
      'line-dasharray': ['match', ['get', 'border_class'], 'imperial', ['literal', [0.35, 2.2]], ['literal', [0.3, 2.8]]],
    },
  });

  map.addLayer({
    id: 'border-modern-ro-ua',
    type: 'line',
    source: 'bukovina-pmtiles',
    'source-layer': 'borders',
    filter: ['==', ['get', 'border_class'], 'modern_ro_ua'],
    layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': '#dc2626',
      'line-width': 3.0,
      'line-dasharray': [3, 1.5],
    },
  });

  // Neighboring Territory Inscriptions (Classic Mode: RO / DE / EN / PL / UK / HU / HE)
  map.addSource('neighbor-labels-pts', {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', geometry: { type: 'Point', coordinates: [25.19, 48.35] }, properties: { label_ro: 'G  A  L  I  Ț  I  A', label_de: 'G  A  L  I  Z  I  E  N', label_en: 'G  A  L  I  C  I  A', label_pl: 'G  A  L  I  C  J  A', label_uk: 'Г  А  Л  И  Ч  И  Н  А', label_hu: 'G  A  L  Í  C  I  A', label_he: 'ג ל י צ י ה', angle: -34 } },
        { type: 'Feature', geometry: { type: 'Point', coordinates: [26.25, 48.35] }, properties: { label_ro: 'B A S A R A B I A', label_de: 'B E S S A R A B I E N', label_en: 'B E S S A R A B I A', label_pl: 'B E S A R A B I A', label_uk: 'Б Е С С А Р А Б І Я', label_hu: 'B E S S Z A R Á B I A', label_he: 'ב ס ר ב י ה', angle: 36 } },
        { type: 'Feature', geometry: { type: 'Point', coordinates: [26.30, 47.92] }, properties: { label_ro: 'R  O  M  Â  N  I  A', label_de: 'R  U  M  Ä  N  I  E  N', label_en: 'R  O  M  A  N  I  A', label_pl: 'R  U  M  U  N  I  A', label_uk: 'Р  У  М  У  Н  І  Я', label_hu: 'R  O  M  Á  N  I  A', label_he: 'ר ו מ נ י ה', angle: 55 } },
        { type: 'Feature', geometry: { type: 'Point', coordinates: [25.48, 47.27] }, properties: { label_ro: 'R  O  M  Â  N  I  A', label_de: 'R  U  M  Ä  N  I  E  N', label_en: 'R  O  M  A  N  I  A', label_pl: 'R  U  M  U  N  I  A', label_uk: 'Р  У  М  У  Н  І  Я', label_hu: 'R  O  M  Á  N  I  A', label_he: 'ר ו מ נ י ה', angle: -24 } },
        { type: 'Feature', geometry: { type: 'Point', coordinates: [24.97, 47.46] }, properties: { label_ro: 'U  N  G  A  R  I  A', label_de: 'S I E B E N B Ü R G E N', label_en: 'H  U  N  G  A  R  Y', label_pl: 'W  Ę  G  R  Y', label_uk: 'У  Г  О  Р  Щ  И  Н  А', label_hu: 'M A G Y A R O R S Z Á G', label_he: 'ה ו נ ג ר י ה', angle: -86 } },
      ],
    },
  });

  map.addLayer({
    id: 'classic-neighbor-labels',
    type: 'symbol',
    source: 'neighbor-labels-pts',
    layout: {
      'symbol-placement': 'point',
      'text-field': ['get', getNeighborField(state.lang)],
      'text-font': baseFont,
      'text-size': ['interpolate', ['linear'], ['zoom'], 6.8, 12, 8.5, 15.5, 10.5, 18.5],
      'text-rotate': ['get', 'angle'],
      'text-rotation-alignment': 'map',
      'text-allow-overlap': true,
      'text-ignore-placement': true,
    },
    paint: {
      'text-color': '#2b231e',
      'text-halo-color': 'rgba(245, 240, 226, 0.88)',
      'text-halo-width': 1.6,
    },
  });

  // 3. Locality Labels & Nistor Proportional Pie-Chart Diagrams!
  map.addLayer({
    id: 'localities-pies',
    type: 'symbol',
    source: 'localities-live',
    layout: {
      'icon-image': ['get', 'sprite_id'],
      'icon-size': [
        'interpolate', ['linear'], ['zoom'],
        6.8, 0.55,
        8.2, 0.86,
        9.5, 1.08,
        11.5, 1.32,
        13.5, 1.55,
      ],
      'icon-allow-overlap': true,
      'icon-ignore-placement': true,
      'symbol-sort-key': ['get', 'sort_key'],
    },
  });

  map.addLayer({
    id: 'localities-labels',
    type: 'symbol',
    source: 'localities-live',
    layout: {
      'text-field': ['get', 'label'],
      'text-font': baseFont,
      'text-size': [
        'interpolate', ['linear'], ['zoom'],
        7.5, ['match', ['get', 'cap_rank'], 2, 11.5, 1, 9.6, 8.0],
        10.5, ['match', ['get', 'cap_rank'], 2, 14.0, 1, 11.8, 10.2],
        12.5, ['match', ['get', 'cap_rank'], 2, 15.5, 1, 13.0, 11.8],
      ],
      'text-variable-anchor': ['top', 'bottom', 'left', 'right', 'top-right', 'bottom-right', 'top-left', 'bottom-left'],
      'text-radial-offset': [
        'match', ['get', 'cap_rank'],
        2, 1.35,
        1, 1.05,
        0.78,
      ],
      'text-padding': 1,
      'symbol-sort-key': ['get', 'sort_key'],
      'text-optional': true,
    },
    paint: {
      'text-color': ['match', ['get', 'cap_rank'], 2, '#140f0c', '#2b231d'],
      'text-halo-color': 'rgba(250, 246, 236, 0.92)',
      'text-halo-width': ['match', ['get', 'cap_rank'], 2, 1.9, 1.35],
    },
  });

  // Selected/Hovered locality highlight ring
  map.addSource('selected-point', {
    type: 'geojson',
    data: { type: 'FeatureCollection', features: [] },
  });
  map.addLayer({
    id: 'selected-point-ring',
    type: 'circle',
    source: 'selected-point',
    paint: {
      'circle-radius': 18,
      'circle-color': 'transparent',
      'circle-stroke-color': '#b83728',
      'circle-stroke-width': 2.8,
    },
  });

  // 4. Initialize Classic Vector SVG Frame
  classicFrame = new ClassicCartographicFrame({
    map,
    container: document.getElementById('classic-overlay'),
    onToggleEthnicGroup: (key) => toggleEthnicFilter(key),
  });
  classicFrame.setLanguage(state.lang);
  classicFrame.setCartouchesVisible(state.showCartouches);

  // 5. Wire UI Controls, Hovercards, Click Inspector, Explorer Modal & Sortable Table
  initExplorerModal();
  initControlsUI();
  initMapInteractions();

  applyMapMode();
  classicFrame.updateNeatlineAndScale();

  await Promise.race([
    new Promise((resolve) => map.once('idle', resolve)),
    new Promise((resolve) => setTimeout(resolve, 900)),
  ]);
  await dismissAppLoader();
}

function setVis(layerId, visible) {
  if (map && map.getLayer(layerId)) {
    map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
  }
}

function syncLayerVisibilities() {
  const isClassic = state.mapMode === 'classic';

  for (const id of positronLayerIds) {
    if (!map.getLayer(id)) continue;
    if (isClassic) {
      map.setLayoutProperty(id, 'visibility', 'none');
      continue;
    }
    const lid = id.toLowerCase();
    let showPosLayer = true;
    if (!state.showRivers && lid.includes('water')) showPosLayer = false;
    if (!state.showAdminBorders && (lid.includes('boundary') || lid.includes('admin'))) showPosLayer = false;
    if (!state.showLabels && (lid.includes('label') || lid.includes('place') || lid.includes('country') || lid.includes('state'))) showPosLayer = false;
    map.setLayoutProperty(id, 'visibility', showPosLayer ? 'visible' : 'none');
  }

  setVis('classic-paper-bg', isClassic);
  setVis('classic-bukovina-fill', isClassic);
  setVis('classic-graticule', isClassic);

  setVis('classic-rivers-line', isClassic && state.showRivers);
  setVis('classic-rivers-label', isClassic && state.showRivers && state.showLabels);

  setVis('classic-bukovina-halo', isClassic && state.showAdminBorders);
  setVis('borders-modern-glow', !isClassic && state.showAdminBorders);
  setVis('borders-subdistrict', state.showAdminBorders);
  setVis('borders-district', state.showAdminBorders);
  setVis('borders-outer-base', state.showAdminBorders);
  setVis('borders-outer-ticks', state.showAdminBorders);

  setVis('districts-choropleth', state.showDistrictChoro);
  setVis('border-modern-ro-ua', state.showModernBorder);
  setVis('osm-railways', state.showRailways);

  setVis('localities-pies', state.showPies);
  setVis('localities-labels', state.showLabels);
  setVis('classic-neighbor-labels', isClassic && state.showLabels);
}

function applyMapMode() {
  const isClassic = state.mapMode === 'classic';
  const appEl = document.getElementById('app');
  appEl.classList.toggle('is-classic-mode', isClassic);

  document.getElementById('btn-mode-classic').classList.toggle('is-active', isClassic);
  document.getElementById('btn-mode-classic').setAttribute('aria-pressed', String(isClassic));
  document.getElementById('btn-mode-modern').classList.toggle('is-active', !isClassic);
  document.getElementById('btn-mode-modern').setAttribute('aria-pressed', String(!isClassic));

  const mobModeBtn = document.getElementById('mobile-btn-mode');
  const mobModeLbl = document.getElementById('mobile-lbl-mode');
  if (mobModeBtn && mobModeLbl) {
    const t = I18N[state.lang];
    mobModeBtn.classList.toggle('is-classic', isClassic);
    mobModeLbl.textContent = isClassic ? t.mobModeClassicShort : t.mobModeModernShort;
  }

  syncLayerVisibilities();
  classicFrame.setVisible(isClassic);
  renderModernLegend();
  renderMobileLegendSheet();
  refreshSpritesAndSource();
}

function syncLangButtons(lang) {
  const deskLangSel = document.getElementById('desktop-select-lang');
  if (deskLangSel) {
    deskLangSel.value = lang;
  }
  const mobLangSel = document.getElementById('mobile-select-lang');
  if (mobLangSel) {
    mobLangSel.value = lang;
  }
}

function setLanguage(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) return;
  state.lang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  document.title = I18N[lang].pageTitle;

  try {
    localStorage.setItem('bukovina1910_lang', lang);
  } catch {
    // ignore storage errors
  }
  try {
    const url = new URL(window.location.href);
    if (lang === 'ro') url.searchParams.delete('lang');
    else url.searchParams.set('lang', lang);
    window.history.replaceState(null, '', url);
  } catch {
    // ignore history errors
  }

  syncLangButtons(lang);
  hideHoverCard();

  if (map) {
    if (map.getLayer('classic-neighbor-labels')) {
      map.setLayoutProperty('classic-neighbor-labels', 'text-field', ['get', getNeighborField(lang)]);
    }
    if (map.getLayer('classic-rivers-label')) {
      map.setLayoutProperty('classic-rivers-label', 'text-field', ['get', lang === 'de' ? 'name_de' : 'name_ro']);
    }
  }

  if (classicFrame) classicFrame.setLanguage(lang);
  updateUITexts();
  if (map) refreshGeoJSONLabelsOnly();

  if (state.selectedLocalityId && !document.getElementById('locality-inspector').hidden) {
    const wasExp = document.getElementById('locality-inspector').classList.contains('is-expanded');
    openLocalityInspector(localitiesById.get(state.selectedLocalityId), { keepExpanded: wasExp });
  }
}

function updateUITexts() {
  const t = I18N[state.lang];
  document.title = t.pageTitle;
  syncLangButtons(state.lang);

  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined && val !== null) el.textContent = val;
  };

  // Top bar (Desktop & Tablet)
  setTxt('btn-mode-classic', t.modeClassic);
  setTxt('btn-mode-modern', t.modeModern);
  const modeGrp = document.getElementById('dock-mode-group');
  if (modeGrp) {
    const modeAriaByLang = {
      ro: 'Mod de afișare',
      de: 'Anzeigemodus',
      en: 'Display mode',
      pl: 'Tryb wyświetlania',
      uk: 'Режим відображення',
      hu: 'Megjelenítési mód',
      he: 'מצב תצוגה',
    };
    modeGrp.setAttribute('aria-label', modeAriaByLang[state.lang] || 'Display mode');
  }
  const deskLangLbl = document.getElementById('lbl-desktop-lang');
  if (deskLangLbl && t.ariaLangGroup) {
    deskLangLbl.textContent = t.ariaLangGroup;
  }
  const deskLangSel = document.getElementById('desktop-select-lang');
  if (deskLangSel) {
    const titleByLang = {
      ro: t.langBtnTitleRo,
      de: t.langBtnTitleDe,
      en: t.langBtnTitleEn,
      pl: t.langBtnTitlePl,
      uk: t.langBtnTitleUk,
      hu: t.langBtnTitleHu,
      he: t.langBtnTitleHe,
    };
    deskLangSel.title = titleByLang[state.lang] || t.ariaLangGroup;
  }

  const drawerToggleBtn = document.getElementById('btn-toggle-drawer');
  if (drawerToggleBtn) {
    const sp = drawerToggleBtn.querySelector('span');
    if (sp) sp.textContent = t.layersSearchBtn;
    drawerToggleBtn.title = t.layersSearchTitle;
  }
  const openExpBtn = document.getElementById('btn-open-explorer');
  if (openExpBtn) {
    const sp = openExpBtn.querySelector('span');
    if (sp) sp.textContent = t.openExplorerBtn;
  }
  const fitBtn = document.getElementById('btn-fit-bounds');
  if (fitBtn) {
    const sp = fitBtn.querySelector('span');
    if (sp) sp.textContent = t.fitBukovina;
    fitBtn.title = t.fitBukovinaTitle;
  }

  // Thematic View Mode Selectors (Desktop Customizable Select & Mobile Native Select)
  const deskViewLbl = document.getElementById('lbl-desktop-view');
  if (deskViewLbl && t.ariaViewSelect) {
    deskViewLbl.textContent = t.ariaViewSelect;
  }
  const compareWordByLang = {
    ro: 'Comparație',
    de: 'Vergleich',
    en: 'Comparison',
    pl: 'Porównanie',
    uk: 'Порівняння',
    hu: 'Összehasonlítás',
    he: 'השוואה',
  };
  const deskOptionsHtml = `<button><selectedcontent></selectedcontent></button>` + VIEW_MODES.map((m) => {
    const full = m[state.lang] || m.ro;
    const isRtl = state.lang === 'he';
    if (m.id === 'compare_1900_1910') {
      const cmpWord = compareWordByLang[state.lang] || 'Comparație';
      return `<option value="${m.id}"><span class="vm-opt-tag">1900↔1910</span><span class="visually-hidden"> · </span><span class="vm-opt-lbl vm-opt-only-open"${isRtl ? ' dir="rtl" lang="he"' : ''}>${cmpWord}</span></option>`;
    }
    const spaceIdx = full.indexOf(' ');
    const yrTag = spaceIdx > 0 ? full.slice(0, spaceIdx) : '';
    const restLbl = spaceIdx > 0 ? full.slice(spaceIdx + 1) : full;
    return `<option value="${m.id}"><span class="vm-opt-tag">${yrTag}</span><span class="visually-hidden"> </span><span class="vm-opt-lbl"${isRtl ? ' dir="rtl" lang="he"' : ''}>${restLbl}</span></option>`;
  }).join('');

  const mobOptionsHtml = VIEW_MODES.map((m) => `<option value="${m.id}">${m[state.lang]}</option>`).join('');
  const sel = document.getElementById('select-view-mode');
  const prevVal = state.viewMode;
  if (sel) {
    sel.innerHTML = deskOptionsHtml;
    sel.value = prevVal;
  }
  const mobSel = document.getElementById('mobile-select-view-mode');
  if (mobSel) {
    mobSel.innerHTML = mobOptionsHtml;
    mobSel.value = prevVal;
  }

  const mobModeBtn = document.getElementById('mobile-btn-mode');
  const mobModeLbl = document.getElementById('mobile-lbl-mode');
  if (mobModeBtn && t.ariaModeGroup) {
    mobModeBtn.setAttribute('aria-label', `${t.ariaModeGroup}: ${state.mapMode === 'classic' ? t.modeClassic : t.modeModern}`);
  }
  if (mobModeLbl) {
    mobModeLbl.textContent = state.mapMode === 'classic' ? t.mobModeClassicShort : t.mobModeModernShort;
  }

  // Update mobile quick-jump city chips in active language
  document.querySelectorAll('#mobile-quick-cities .mob-city-chip').forEach((btn) => {
    const loc = localitiesById.get(btn.dataset.id);
    const lblSp = btn.querySelectorAll('span')[1];
    if (!loc || !lblSp) return;
    let nm = cleanModernRoName(loc) || loc.name_1910_ro;
    if (state.lang === 'he' && getHebrewName(loc)) nm = getHebrewName(loc);
    else if (state.lang === 'uk' && loc.name_modern_uk) nm = loc.name_modern_uk;
    else if (state.lang === 'de' && loc.name_1910_de) nm = loc.name_1910_de;
    lblSp.textContent = nm;
  });

  // Mobile Bottom Bar & Mobile Sheets
  setTxt('mob-lbl-search', t.mobNavSearch);
  setTxt('mob-lbl-legend', t.mobNavLegend);
  setTxt('mob-lbl-layers', t.mobNavLayers);
  setTxt('mob-lbl-details', t.mobNavDetails);
  setTxt('mob-search-title', t.mobSearchTitle);
  setTxt('mob-search-sub', t.mobSearchSub);
  setTxt('mob-quick-label', t.mobQuickCities);
  setTxt('mob-legend-title', t.modLegHeader);
  setTxt('lbl-mob-fit', t.mobFitBukovina);

  const mobSearchIn = document.getElementById('mobile-locality-search');
  if (mobSearchIn) mobSearchIn.placeholder = t.searchPlaceholder;

  for (const closeBtnId of ['btn-close-drawer', 'btn-close-inspector', 'btn-close-mob-search', 'btn-close-mob-legend', 'modal-close-btn']) {
    const cb = document.getElementById(closeBtnId);
    if (cb) cb.setAttribute('aria-label', t.closePanelAria);
  }

  const setAria = (selOrId, val) => {
    const el = document.getElementById(selOrId) || document.querySelector(selOrId);
    if (el && val) el.setAttribute('aria-label', val);
  };
  setAria('map', t.ariaMapCanvas);
  setAria('.top-control-dock', t.ariaTopDock);
  setAria('mobile-top-bar', t.ariaMobTopBar);
  setAria('mobile-bottom-bar', t.ariaMobBotBar);
  setAria('dock-lang-group', t.ariaLangGroup);
  setAria('mobile-select-lang', t.ariaLangGroup);
  setAria('select-view-mode', t.ariaViewSelect);
  setAria('mobile-select-view-mode', t.ariaViewSelect);
  setAria('control-drawer', t.ariaDrawer);
  setAria('modern-legend-panel', t.ariaModernLegend);
  setAria('app-loader-progress', t.ariaLoaderProgress);

  const inspEl = document.getElementById('locality-inspector');
  const inspExpLbl = document.getElementById('lbl-insp-expand');
  if (inspEl && inspExpLbl) {
    inspExpLbl.textContent = inspEl.classList.contains('is-expanded') ? t.mobInspCollapse : t.mobInspExpand;
  }

  // Control Drawer
  setTxt('drawer-title', t.drawerTitle);
  setTxt('lbl-search', t.searchLabel);
  const deskSearchIn = document.getElementById('locality-search');
  if (deskSearchIn) deskSearchIn.placeholder = t.searchPlaceholder;

  setTxt('lbl-raster', t.rasterOverlayLabel);
  setTxt('lbl-opacity-txt', t.opacityLabel);

  const rSel = document.getElementById('select-raster-overlay');
  if (rSel && rSel.options.length === 3) {
    rSel.options[0].textContent = t.rasterNone;
    rSel.options[1].textContent = t.rasterRo;
    rSel.options[2].textContent = t.rasterDe;
  }

  setTxt('lbl-interactive-legend', t.filterGroupsLabel);
  setTxt('btn-reset-ethnic', t.resetBtnShort);
  setTxt('lbl-district-choro', t.districtChoroLabel);
  setTxt('lbl-modern-border', t.modernBorderToggle);
  setTxt('lbl-railways', t.railwaysToggle);
  setTxt('lbl-suburbs', t.suburbsToggle);
  setTxt('lbl-pies', t.piesToggle);
  setTxt('lbl-labels', t.labelsToggle);
  setTxt('lbl-cartouches', t.cartouchesToggle);
  setTxt('lbl-admin-borders', t.adminBordersToggle);
  setTxt('lbl-rivers', t.riversToggle);

  // Hovercard & Inspector Disclaimers
  setTxt('hc-footer', t.clickForMore);
  setTxt('hc-disclaimer', t.autoDescDisclaimerShort);
  setTxt('insp-disclaimer', t.autoDescDisclaimerFull);

  // Explorer Modal Header & Tabs
  setTxt('modal-eyebrow', t.modalEyebrow);
  setTxt('explorer-dialog-title', t.modalTitle);
  setTxt('modal-close-btn', t.modalCloseBtn);
  setTxt('tab-btn-compare', t.tabCompare);
  setTxt('tab-btn-table', t.tabTable);
  setTxt('tab-btn-study', t.tabStudy);
  setTxt('tab-btn-data', t.tabData);
  setTxt('tab-btn-impl', t.tabImpl);

  if (modalInitialized) {
    renderCompareDashboard();
    syncSortableTableLanguage();
    renderModalArticles();
  }

  if (classicFrame) classicFrame.setViewMode(state.viewMode);
  syncEthnicFilterUI();
  renderDrawerEthnicGrid();
  renderModernLegend();
  renderMobileLegendSheet();
}

function getActivePaletteForMode(mode) {
  if (mode === 'umgangssprache_1900') return UMGANGSSPRACHE_1900_GROUPS;
  if (mode === 'confession_1900') return CONFESSION_1900_GROUPS;
  return ETHNIC_GROUPS.filter((g) => !g.hideInClassicLegend);
}

function refreshGeoJSONLabelsOnly() {
  const src = map.getSource('localities-live');
  if (src) {
    src.setData(buildLocalitiesGeoJSON(localities, {
      expandSuburbs: state.expandSuburbs,
      lang: state.lang,
    }));
  }
}

function refreshSpritesAndSource() {
  syncAllPieSprites(map, localities, {
    mode: state.viewMode,
    highlightGroups: state.selectedEthnics,
    expandSuburbs: state.expandSuburbs,
    classicStyle: state.mapMode === 'classic',
  });
  refreshGeoJSONLabelsOnly();
  map.triggerRepaint();
}

function syncEthnicFilterUI() {
  const t = I18N[state.lang];
  if (classicFrame) classicFrame.setSelectedEthnics(state.selectedEthnics);
  const pill = document.getElementById('active-filter-pill');
  const pillTxt = document.getElementById('active-filter-text');
  const resetBtn = document.getElementById('btn-reset-ethnic');
  const palette = getActivePaletteForMode(state.viewMode);
  const byKey = Object.fromEntries([...ETHNIC_GROUPS, ...UMGANGSSPRACHE_1900_GROUPS, ...CONFESSION_1900_GROUPS].map((g) => [g.key, g]));

  if (state.selectedEthnics.size > 0) {
    const names = [...state.selectedEthnics]
      .map((k) => (byKey[k] ? byKey[k][state.lang] : k))
      .join(' + ');
    pill.hidden = false;
    resetBtn.hidden = false;
    pillTxt.textContent = `${t.filterPillPrefix} (${state.selectedEthnics.size}): ${names}`;
  } else {
    pill.hidden = true;
    resetBtn.hidden = true;
  }

  if (palette.length > 0 && state.selectedEthnics.size >= palette.length && palette.every((g) => state.selectedEthnics.has(g.key))) {
    state.selectedEthnics.clear();
    pill.hidden = true;
    resetBtn.hidden = true;
    if (classicFrame) classicFrame.setSelectedEthnics(state.selectedEthnics);
  }

  const mobBadge = document.getElementById('mob-legend-badge');
  const mobReset = document.getElementById('btn-mob-legend-reset');
  if (mobBadge) {
    mobBadge.hidden = state.selectedEthnics.size === 0;
    mobBadge.textContent = String(state.selectedEthnics.size);
  }
  if (mobReset) {
    mobReset.hidden = state.selectedEthnics.size === 0;
    mobReset.textContent = t.resetBtnShort;
  }
}

function toggleEthnicFilter(groupKey) {
  if (!groupKey) {
    state.selectedEthnics.clear();
  } else if (state.selectedEthnics.has(groupKey)) {
    state.selectedEthnics.delete(groupKey);
  } else {
    state.selectedEthnics.add(groupKey);
  }
  syncEthnicFilterUI();
  renderDrawerEthnicGrid();
  renderModernLegend();
  renderMobileLegendSheet();
  refreshSpritesAndSource();
}

function clearEthnicFilters() {
  state.selectedEthnics.clear();
  syncEthnicFilterUI();
  renderDrawerEthnicGrid();
  renderModernLegend();
  renderMobileLegendSheet();
  refreshSpritesAndSource();
}

function renderDrawerEthnicGrid() {
  const grid = document.getElementById('drawer-ethnic-grid');
  if (!grid) return;
  const palette = getActivePaletteForMode(state.viewMode);
  grid.innerHTML = palette.map((g) => {
    const sel = state.selectedEthnics.has(g.key);
    return `
      <button type="button" class="drawer-eth-btn ${sel ? 'is-selected' : ''}" aria-pressed="${sel}" data-key="${g.key}">
        <span class="eth-dot" style="background:${g.color}"></span>
        <span>${g[state.lang]}</span>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('.drawer-eth-btn').forEach((btn) => {
    btn.addEventListener('click', () => toggleEthnicFilter(btn.dataset.key));
  });
}

function renderModernLegend() {
  const panel = document.getElementById('modern-legend-panel');
  if (!panel) return;
  if (state.mapMode === 'classic' || !state.showCartouches) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;

  const t = I18N[state.lang];
  const palette = getActivePaletteForMode(state.viewMode);
  const hasFilter = state.selectedEthnics.size > 0;

  let specialModeHtml = '';
  if (state.viewMode === 'compare_1900_1910') {
    specialModeHtml = `
      <div class="mleg-special-box">
        <div class="mleg-subnote">${t.modLegCompareNote}</div>
        <div class="mleg-growth-row">
          <span><i style="border-color:#15803d"></i> ≥+15%</span>
          <span><i style="border-color:#65a30d"></i> +5..15%</span>
          <span><i style="border-color:#a8a29e"></i> ±5%</span>
          <span><i style="border-color:#dc2626"></i> ≤−3%</span>
        </div>
      </div>
    `;
  }

  panel.classList.toggle('is-collapsed', state.modernLegendCollapsed);
  panel.innerHTML = `
    <div class="mleg-head">
      <strong class="mleg-title">${t.modLegHeader}</strong>
      <div class="mleg-head-actions">
        ${hasFilter ? `<button type="button" class="mleg-reset-btn" id="mleg-reset-btn">${t.resetBtnShort}</button>` : ''}
        <button type="button" class="mleg-toggle-btn" id="mleg-toggle-btn" aria-expanded="${!state.modernLegendCollapsed}">
          ${state.modernLegendCollapsed ? t.modLegToggleShow : t.modLegToggleHide}
        </button>
      </div>
    </div>

    ${state.modernLegendCollapsed ? '' : `
      <div class="mleg-body">
        <div class="mleg-section">
          <div class="mleg-sec-lbl">${t.modLegColors}</div>
          ${specialModeHtml}
          <div class="mleg-colors-grid">
            ${palette.map((g) => {
              const isSel = state.selectedEthnics.has(g.key);
              const isDim = hasFilter && !isSel;
              return `
                <button type="button" class="mleg-color-chip ${isSel ? 'is-selected' : ''} ${isDim ? 'is-dimmed' : ''}" aria-pressed="${isSel}" data-key="${g.key}">
                  <span class="eth-dot" style="background:${g.color}"></span>
                  <span>${g[state.lang]}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="mleg-section">
          <div class="mleg-sec-lbl">${t.modLegSymbols}</div>
          <div class="mleg-sym-grid">
            <span class="mleg-sym-item">
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.2" fill="none" stroke="#231c18" stroke-width="1.1"/><circle cx="10" cy="10" r="6" fill="none" stroke="#231c18" stroke-width="1.1"/></svg>
              <span>${t.legTown} (≥10k / 85k)</span>
            </span>
            <span class="mleg-sym-item">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.6" fill="none" stroke="#231c18" stroke-width="1.6"/></svg>
              <span>${t.legMarket}</span>
            </span>
            <span class="mleg-sym-item">
              <svg width="38" height="16" viewBox="0 0 38 16" aria-hidden="true">
                <circle cx="7" cy="8" r="6" fill="none" stroke="#231c18" stroke-width="1"/>
                <circle cx="19" cy="8" r="4.5" fill="none" stroke="#231c18" stroke-width="1"/>
                <circle cx="29" cy="8" r="3.2" fill="none" stroke="#231c18" stroke-width="1"/>
                <circle cx="35.5" cy="8" r="2" fill="none" stroke="#231c18" stroke-width="1"/>
              </svg>
              <span>${t.modLegVillageRange}</span>
            </span>
          </div>
        </div>

        <div class="mleg-section">
          <div class="mleg-sec-lbl">${t.modLegBorders}</div>
          <div class="mleg-borders-grid">
            <span class="mleg-bitem">
              <svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true"><line x1="1" y1="5" x2="31" y2="5" stroke="#ec996b" stroke-width="4" opacity="0.65"/><line x1="1" y1="5" x2="31" y2="5" stroke="#231c18" stroke-width="1.5"/><path d="M6,2 v6 M16,2 v6 M26,2 v6" stroke="#231c18" stroke-width="1.1"/></svg>
              <span>${t.legBukovina} (1910)</span>
            </span>
            <span class="mleg-bitem">
              <svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true"><line x1="1" y1="5" x2="31" y2="5" stroke="#231c18" stroke-width="1.2" stroke-dasharray="7,2.5,1.5,2.5"/></svg>
              <span>${t.legDistrict}</span>
            </span>
            <span class="mleg-bitem">
              <svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true"><line x1="1" y1="5" x2="31" y2="5" stroke="#231c18" stroke-width="1" stroke-dasharray="4,3"/></svg>
              <span>${t.legSubdistrict}</span>
            </span>
            <span class="mleg-bitem">
              <svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true"><line x1="1" y1="5" x2="31" y2="5" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="4,2"/></svg>
              <span>${t.modLegBorderToday}</span>
            </span>
          </div>
        </div>
      </div>
    `}
  `;

  const toggleBtn = panel.querySelector('#mleg-toggle-btn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      state.modernLegendCollapsed = !state.modernLegendCollapsed;
      renderModernLegend();
    });
  }
  const resetBtn = panel.querySelector('#mleg-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => clearEthnicFilters());
  }
  panel.querySelectorAll('.mleg-color-chip').forEach((chip) => {
    chip.addEventListener('click', () => toggleEthnicFilter(chip.dataset.key));
  });
}

function closeMobileSheets({ except = null } = {}) {
  const searchSheet = document.getElementById('mobile-search-sheet');
  const legendSheet = document.getElementById('mobile-legend-sheet');
  const drawer = document.getElementById('control-drawer');
  const insp = document.getElementById('locality-inspector');

  if (searchSheet && except !== 'search') searchSheet.hidden = true;
  if (legendSheet && except !== 'legend') legendSheet.hidden = true;
  if (drawer && except !== 'layers' && isSheetLayout()) {
    drawer.hidden = true;
    document.getElementById('btn-toggle-drawer')?.setAttribute('aria-expanded', 'false');
  }
  if (insp && except !== 'inspector' && isSheetLayout()) {
    insp.hidden = true;
    insp.classList.remove('is-expanded');
    state.selectedLocalityId = null;
    if (map && map.getSource('selected-point')) {
      map.getSource('selected-point').setData({ type: 'FeatureCollection', features: [] });
    }
  }
  syncMobileBottomNavState();
}

function syncMobileBottomNavState() {
  const sOpen = !document.getElementById('mobile-search-sheet')?.hidden;
  const lOpen = !document.getElementById('mobile-legend-sheet')?.hidden;
  const dOpen = !document.getElementById('control-drawer')?.hidden;

  const btnS = document.getElementById('mob-btn-search');
  const btnL = document.getElementById('mob-btn-legend');
  const btnD = document.getElementById('mob-btn-layers');
  if (btnS) {
    btnS.classList.toggle('is-active', Boolean(sOpen));
    btnS.setAttribute('aria-expanded', String(Boolean(sOpen)));
  }
  if (btnL) {
    btnL.classList.toggle('is-active', Boolean(lOpen));
    btnL.setAttribute('aria-expanded', String(Boolean(lOpen)));
  }
  if (btnD) {
    btnD.classList.toggle('is-active', Boolean(dOpen));
    btnD.setAttribute('aria-expanded', String(Boolean(dOpen)));
  }
}

function renderMobileLegendSheet() {
  const body = document.getElementById('mobile-legend-body');
  const subEl = document.getElementById('mob-legend-subtitle');
  if (!body) return;

  const t = I18N[state.lang];
  const vm = VIEW_MODES.find((m) => m.id === state.viewMode) || VIEW_MODES[0];
  const scaleByLang = {
    ro: 'Scara 1:300.000',
    de: 'Maßstab 1:350.000',
    en: 'Scale 1:300,000',
    pl: 'Skala 1:300 000',
    uk: 'Масштаб 1:300 000',
    hu: 'Méretarány 1:300 000',
    he: 'קנה מידה 1:300,000',
  };
  const scaleLabel = scaleByLang[state.lang] || scaleByLang.ro;
  if (subEl) {
    subEl.textContent = `${vm[state.lang]} · ${scaleLabel}`;
  }

  const palette = getActivePaletteForMode(state.viewMode);
  const hasFilter = state.selectedEthnics.size > 0;
  const coatSrc = state.lang === 'de' ? './assets/stema-de.svg' : './assets/stema-ro.svg';
  const bannerTitleByLang = {
    ro: 'HARTA ETNOGRAFICĂ A BUCOVINEI (I. Nistor · 1910)',
    de: 'ETHNOGRAPHISCHE LANDKARTE DER BUKOWINA (I. Nistor)',
    en: 'ETHNOGRAPHIC MAP OF BUKOVINA (I. Nistor · 1910)',
    pl: 'MAPA ETNOGRAFICZNA BUKOWINY (I. Nistor · 1910)',
    uk: 'ЕТНОГРАФІЧНА КАРТА БУКОВИНИ (І. Ністор · 1910)',
    hu: 'BUKOVINA NÉPRAJZI TÉRKÉPE (I. Nistor · 1910)',
    he: 'המפה האתנוגרפית של בוקובינה (י׳ ניסטור · 1910)',
  };
  const bannerTitle = bannerTitleByLang[state.lang] || bannerTitleByLang.ro;

  let specialModeHtml = '';
  if (state.viewMode === 'compare_1900_1910') {
    specialModeHtml = `
      <div class="mleg-special-box">
        <div class="mleg-subnote">${t.modLegCompareNote}</div>
        <div class="mleg-growth-row">
          <span><i style="border-color:#15803d"></i> ≥+15%</span>
          <span><i style="border-color:#65a30d"></i> +5..15%</span>
          <span><i style="border-color:#a8a29e"></i> ±5%</span>
          <span><i style="border-color:#dc2626"></i> ≤−3%</span>
        </div>
      </div>
    `;
  }

  body.innerHTML = `
    <div class="mob-cartouche-banner">
      <img src="${coatSrc}" width="44" height="54" alt="" aria-hidden="true" />
      <div>
        <strong>${bannerTitle}</strong>
        <p>${getVmDesc(vm, state.lang)}</p>
      </div>
    </div>

    <div class="mleg-section">
      <div class="mleg-sec-lbl">${t.filterGroupsLabel} (${t.modLegColors})</div>
      ${specialModeHtml}
      <div class="mob-legend-colors-grid">
        ${palette.map((g) => {
          const isSel = state.selectedEthnics.has(g.key);
          const isDim = hasFilter && !isSel;
          return `
            <button type="button" class="mleg-color-chip mob-color-chip ${isSel ? 'is-selected' : ''} ${isDim ? 'is-dimmed' : ''}" aria-pressed="${isSel}" data-key="${g.key}">
              <span class="eth-dot" style="background:${g.color};width:13px;height:13px"></span>
              <span>${g[state.lang]}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>

    <div class="mleg-section">
      <div class="mleg-sec-lbl">${t.modLegSymbols}</div>
      <div class="mleg-sym-grid">
        <span class="mleg-sym-item">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.2" fill="none" stroke="#231c18" stroke-width="1.1"/><circle cx="10" cy="10" r="6" fill="none" stroke="#231c18" stroke-width="1.1"/></svg>
          <span>${t.legTown} (≥10k / 85k)</span>
        </span>
        <span class="mleg-sym-item">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.6" fill="none" stroke="#231c18" stroke-width="1.6"/></svg>
          <span>${t.legMarket}</span>
        </span>
        <span class="mleg-sym-item">
          <svg width="38" height="16" viewBox="0 0 38 16" aria-hidden="true">
            <circle cx="7" cy="8" r="6" fill="none" stroke="#231c18" stroke-width="1"/>
            <circle cx="19" cy="8" r="4.5" fill="none" stroke="#231c18" stroke-width="1"/>
            <circle cx="29" cy="8" r="3.2" fill="none" stroke="#231c18" stroke-width="1"/>
            <circle cx="35.5" cy="8" r="2" fill="none" stroke="#231c18" stroke-width="1"/>
          </svg>
          <span>${t.modLegVillageRange}</span>
        </span>
      </div>
    </div>

    <div class="mleg-section">
      <div class="mleg-sec-lbl">${t.modLegBorders}</div>
      <div class="mleg-borders-grid">
        <span class="mleg-bitem">
          <svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true"><line x1="1" y1="5" x2="31" y2="5" stroke="#ec996b" stroke-width="4" opacity="0.65"/><line x1="1" y1="5" x2="31" y2="5" stroke="#231c18" stroke-width="1.5"/><path d="M6,2 v6 M16,2 v6 M26,2 v6" stroke="#231c18" stroke-width="1.1"/></svg>
          <span>${t.legBukovina}</span>
        </span>
        <span class="mleg-bitem">
          <svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true"><line x1="1" y1="5" x2="31" y2="5" stroke="#231c18" stroke-width="1.2" stroke-dasharray="7,2.5,1.5,2.5"/></svg>
          <span>${t.legDistrict}</span>
        </span>
        <span class="mleg-bitem">
          <svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true"><line x1="1" y1="5" x2="31" y2="5" stroke="#231c18" stroke-width="1" stroke-dasharray="4,3"/></svg>
          <span>${t.legSubdistrict}</span>
        </span>
        <span class="mleg-bitem">
          <svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true"><line x1="1" y1="5" x2="31" y2="5" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="4,2"/></svg>
          <span>${t.modLegBorderToday}</span>
        </span>
      </div>
    </div>
  `;

  body.querySelectorAll('.mob-color-chip').forEach((chip) => {
    chip.addEventListener('click', () => toggleEthnicFilter(chip.dataset.key));
  });
}

function applyViewModeSelection(nextMode) {
  state.viewMode = nextMode;
  state.selectedEthnics.clear();
  updateUITexts();
  refreshSpritesAndSource();
  if (state.selectedLocalityId && !document.getElementById('locality-inspector').hidden) {
    const wasExp = document.getElementById('locality-inspector').classList.contains('is-expanded');
    openLocalityInspector(localitiesById.get(state.selectedLocalityId), { keepExpanded: wasExp });
  }
}

function initControlsUI() {
  updateUITexts();

  document.getElementById('btn-mode-classic').addEventListener('click', () => {
    state.mapMode = 'classic';
    applyMapMode();
  });

  document.getElementById('btn-mode-modern').addEventListener('click', () => {
    state.mapMode = 'modern';
    applyMapMode();
  });

  document.getElementById('desktop-select-lang')?.addEventListener('change', (e) => {
    setLanguage(e.target.value);
  });
  document.getElementById('mobile-select-lang')?.addEventListener('change', (e) => {
    setLanguage(e.target.value);
  });

  document.getElementById('select-view-mode').addEventListener('change', (e) => {
    applyViewModeSelection(e.target.value);
  });

  // Mobile Top Bar controls
  document.getElementById('mobile-select-view-mode')?.addEventListener('change', (e) => {
    applyViewModeSelection(e.target.value);
  });

  document.getElementById('mobile-btn-mode')?.addEventListener('click', () => {
    state.mapMode = state.mapMode === 'classic' ? 'modern' : 'classic';
    applyMapMode();
  });

  const fitMapToBukovina = () => {
    map.fitBounds(BUKOVINA_BOUNDS, { padding: getResponsiveBoundsPadding(), duration: 750 });
  };
  document.getElementById('btn-fit-bounds').addEventListener('click', fitMapToBukovina);
  document.getElementById('mob-btn-fit-bounds')?.addEventListener('click', () => {
    closeMobileSheets();
    fitMapToBukovina();
  });

  // Side / Bottom Layers drawer open/close
  const drawer = document.getElementById('control-drawer');
  const toggleDrawerBtn = document.getElementById('btn-toggle-drawer');
  const setDrawerOpen = (open) => {
    if (open && isSheetLayout()) {
      closeMobileSheets({ except: 'layers' });
    }
    drawer.hidden = !open;
    toggleDrawerBtn.setAttribute('aria-expanded', String(open));
    syncMobileBottomNavState();
  };
  toggleDrawerBtn.addEventListener('click', () => setDrawerOpen(drawer.hidden));
  document.getElementById('btn-close-drawer').addEventListener('click', () => setDrawerOpen(false));

  // Mobile Bottom Bar Navigation (Search, Legend, Layers, Details)
  const mobSearchSheet = document.getElementById('mobile-search-sheet');
  const mobLegendSheet = document.getElementById('mobile-legend-sheet');

  document.getElementById('mob-btn-search')?.addEventListener('click', () => {
    const willOpen = mobSearchSheet.hidden;
    closeMobileSheets({ except: willOpen ? 'search' : null });
    mobSearchSheet.hidden = !willOpen;
    syncMobileBottomNavState();
    if (willOpen) {
      setTimeout(() => document.getElementById('mobile-locality-search')?.focus(), 40);
    }
  });
  document.getElementById('btn-close-mob-search')?.addEventListener('click', () => {
    mobSearchSheet.hidden = true;
    syncMobileBottomNavState();
  });

  document.getElementById('mob-btn-legend')?.addEventListener('click', () => {
    const willOpen = mobLegendSheet.hidden;
    closeMobileSheets({ except: willOpen ? 'legend' : null });
    mobLegendSheet.hidden = !willOpen;
    if (willOpen) renderMobileLegendSheet();
    syncMobileBottomNavState();
  });
  document.getElementById('btn-close-mob-legend')?.addEventListener('click', () => {
    mobLegendSheet.hidden = true;
    syncMobileBottomNavState();
  });
  document.getElementById('btn-mob-legend-reset')?.addEventListener('click', () => clearEthnicFilters());

  document.getElementById('mob-btn-layers')?.addEventListener('click', () => {
    setDrawerOpen(drawer.hidden);
  });
  document.getElementById('mob-btn-details')?.addEventListener('click', () => {
    closeMobileSheets();
  });

  // Populate Mobile Quick-Jump Cities
  const quickCitiesBox = document.getElementById('mobile-quick-cities');
  if (quickCitiesBox) {
    const featuredNames = [
      'Cernăuți', 'Suceava', 'Rădăuți', 'Câmpulung', 'Dorna-Vatra',
      'Gura-Humorului', 'Siret', 'Storojineț', 'Vijnița', 'Sadagura',
      'Putna', 'Fântâna-Albă',
    ];
    const featuredLocs = featuredNames
      .map((nm) => localities.find((l) => l.name_1910_ro.toLowerCase() === nm.toLowerCase() || l.name_modern_ro.toLowerCase() === nm.toLowerCase()))
      .filter(Boolean);
    quickCitiesBox.innerHTML = featuredLocs.map((l) => `
      <button type="button" class="mob-city-chip" data-id="${l.id}">
        <span>${l.country_today === 'RO' ? '🇷🇴' : '🇺🇦'}</span>
        <span>${l.name_modern_ro || l.name_1910_ro}</span>
      </button>
    `).join('');
    quickCitiesBox.querySelectorAll('.mob-city-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const loc = localitiesById.get(btn.dataset.id);
        if (loc) flyToAndSelectLocality(loc);
      });
    });
  }

  // Mobile Inspector Peek <-> Expand toggle
  const toggleInspectorExpanded = () => {
    const insp = document.getElementById('locality-inspector');
    const expBtn = document.getElementById('btn-insp-expand');
    const expLbl = document.getElementById('lbl-insp-expand');
    if (!insp) return;
    const expanded = !insp.classList.contains('is-expanded');
    insp.classList.toggle('is-expanded', expanded);
    if (expBtn) expBtn.setAttribute('aria-expanded', String(expanded));
    if (expLbl) {
      const t = I18N[state.lang];
      expLbl.textContent = expanded ? t.mobInspCollapse : t.mobInspExpand;
    }
  };
  document.getElementById('btn-insp-expand')?.addEventListener('click', toggleInspectorExpanded);
  document.getElementById('insp-sheet-grabber')?.addEventListener('click', toggleInspectorExpanded);

  // Clear ethnic filter buttons
  document.getElementById('btn-clear-ethnic-filter').addEventListener('click', () => clearEthnicFilters());
  document.getElementById('btn-reset-ethnic').addEventListener('click', () => clearEthnicFilters());

  // Georeferenced Raster Overlay Selector & Opacity
  const rasterSel = document.getElementById('select-raster-overlay');
  const opRow = document.getElementById('raster-opacity-row');
  const opInput = document.getElementById('input-raster-opacity');
  const opVal = document.getElementById('val-opacity');

  rasterSel.addEventListener('change', () => {
    state.rasterOverlay = rasterSel.value;
    opRow.hidden = state.rasterOverlay === 'none';
    map.setLayoutProperty('raster-nistor-ro-layer', 'visibility', state.rasterOverlay === 'ro' ? 'visible' : 'none');
    map.setLayoutProperty('raster-nistor-de-layer', 'visibility', state.rasterOverlay === 'de' ? 'visible' : 'none');
  });

  opInput.addEventListener('input', () => {
    state.rasterOpacity = Number(opInput.value) / 100;
    opVal.textContent = `${opInput.value}%`;
    map.setPaintProperty('raster-nistor-ro-layer', 'raster-opacity', state.rasterOpacity);
    map.setPaintProperty('raster-nistor-de-layer', 'raster-opacity', state.rasterOpacity);
  });

  // Switch controls
  document.getElementById('sw-district-choro').addEventListener('change', (e) => {
    state.showDistrictChoro = e.target.checked;
    syncLayerVisibilities();
  });

  document.getElementById('sw-modern-border').addEventListener('change', (e) => {
    state.showModernBorder = e.target.checked;
    syncLayerVisibilities();
  });

  document.getElementById('sw-railways').addEventListener('change', (e) => {
    state.showRailways = e.target.checked;
    syncLayerVisibilities();
  });

  document.getElementById('sw-suburbs').addEventListener('change', (e) => {
    state.expandSuburbs = e.target.checked;
    refreshSpritesAndSource();
  });

  document.getElementById('sw-pies').addEventListener('change', (e) => {
    state.showPies = e.target.checked;
    syncLayerVisibilities();
    if (!state.showPies && !state.showLabels) hideHoverCard();
  });

  document.getElementById('sw-labels').addEventListener('change', (e) => {
    state.showLabels = e.target.checked;
    syncLayerVisibilities();
    if (!state.showPies && !state.showLabels) hideHoverCard();
  });

  document.getElementById('sw-cartouches')?.addEventListener('change', (e) => {
    state.showCartouches = e.target.checked;
    if (classicFrame) classicFrame.setCartouchesVisible(state.showCartouches);
    renderModernLegend();
  });

  document.getElementById('sw-admin-borders').addEventListener('change', (e) => {
    state.showAdminBorders = e.target.checked;
    syncLayerVisibilities();
  });

  document.getElementById('sw-rivers').addEventListener('change', (e) => {
    state.showRivers = e.target.checked;
    syncLayerVisibilities();
  });

  // Shared Search Autocomplete Binder (Desktop Drawer + Mobile Search Sheet)
  const normStr = (s) => (s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const bindSearchInput = (inputEl, listEl) => {
    if (!inputEl || !listEl) return;
    inputEl.addEventListener('input', () => {
      const q = normStr(inputEl.value.trim());
      if (q.length < 2) {
        listEl.hidden = true;
        return;
      }
      const hits = localities.filter((l) => {
        const hay = normStr(`${l.name_1910_ro} ${l.name_1910_de} ${l.name_modern_ro} ${l.name_modern_uk} ${getHebrewName(l)} ${l.name_1900_trilingual} ${SZEKELY_VILLAGES_HU[l.id]?.hu || ''}`);
        return hay.includes(q);
      }).slice(0, 12);

      if (hits.length === 0) {
        listEl.hidden = true;
        return;
      }
      listEl.hidden = false;
      listEl.innerHTML = hits.map((l) => {
        const heNm = getHebrewName(l);
        let dispPrimary = l.name_1910_ro;
        if (state.lang === 'hu' && SZEKELY_VILLAGES_HU[l.id]) dispPrimary = SZEKELY_VILLAGES_HU[l.id].hu;
        else if (state.lang === 'he' && heNm) dispPrimary = heNm;
        const modClean = cleanModernRoName(l);
        return `
        <li>
          <button type="button" data-id="${l.id}">
            <span><strong>${dispPrimary}</strong> <small>(${l.country_today === 'RO' ? '🇷🇴' : '🇺🇦'} ${modClean || l.name_modern_ro})</small></span>
            <span style="font-family:var(--font-mono);font-size:0.74rem">${formatNum(l.total_1910, state.lang)}</span>
          </button>
        </li>
      `;
      }).join('');

      listEl.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => {
          const loc = localitiesById.get(b.dataset.id);
          listEl.hidden = true;
          inputEl.value = loc.name_1910_ro;
          inputEl.blur();
          flyToAndSelectLocality(loc);
        });
      });
    });
  };

  bindSearchInput(document.getElementById('locality-search'), document.getElementById('search-results'));
  bindSearchInput(document.getElementById('mobile-locality-search'), document.getElementById('mobile-search-results'));

  document.getElementById('btn-close-inspector').addEventListener('click', () => {
    const insp = document.getElementById('locality-inspector');
    insp.hidden = true;
    insp.classList.remove('is-expanded');
    state.selectedLocalityId = null;
    map.getSource('selected-point').setData({ type: 'FeatureCollection', features: [] });
  });
}

function positionHoverCard(clientX, clientY) {
  const card = document.getElementById('hover-card');
  const pad = 16;
  const cw = 344;
  const ch = card.offsetHeight || 310;
  let x = clientX + 18;
  let y = clientY - 24;
  if (x + cw + pad > window.innerWidth) x = clientX - cw - 18;
  if (x < pad) x = pad;
  if (y + ch + pad > window.innerHeight) y = window.innerHeight - ch - pad;
  if (y < pad) y = pad;
  card.style.left = `${x}px`;
  card.style.top = `${y}px`;
}

function showHoverCard(loc, pointEvt) {
  const card = document.getElementById('hover-card');
  const t = I18N[state.lang];
  const isRo = loc.country_today === 'RO';
  const cBadge = document.getElementById('hc-country-badge');
  cBadge.className = `country-badge ${isRo ? 'is-ro' : 'is-ua'}`;
  cBadge.textContent = isRo ? t.hcRoToday : t.hcUaToday;

  document.getElementById('hc-district-badge').textContent = getLocDistrict(loc);

  const isMetroCz = !state.expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_1910;
  const p1910 = isMetroCz ? loc.cernauti_metro_1910 : loc.total_1910;
  const p1900 = isMetroCz ? loc.cernauti_metro_1900 : loc.total_1900;
  const pct = p1900 > 0 ? (((p1910 - p1900) / p1900) * 100).toFixed(1) : '0.0';

  const heNm = getHebrewName(loc);
  const hcTitleEl = document.getElementById('hc-title');
  if (isMetroCz) {
    hcTitleEl.textContent = t.cernautiWithSuburbs;
  } else if (state.lang === 'he' && heNm) {
    const bdi = document.createElement('bdi');
    bdi.dir = 'ltr';
    bdi.textContent = `(${loc.name_1910_ro})`;
    hcTitleEl.replaceChildren(document.createTextNode(`${heNm} `), bdi);
  } else {
    hcTitleEl.textContent = loc.name_1910_ro;
  }

  const subParts = [];
  if (loc.name_1910_de && loc.name_1910_de !== loc.name_1910_ro) subParts.push(`DE: ${loc.name_1910_de}`);
  if (loc.name_modern_uk) subParts.push(`UA: ${loc.name_modern_uk}`);
  subParts.push(getLocAdmin(loc));
  document.getElementById('hc-subtitle').textContent = subParts.join(' · ');

  const is1900Focus = state.viewMode === 'nistor_1900' || state.viewMode === 'umgangssprache_1900' || state.viewMode === 'confession_1900';
  const popLblEl = card.querySelector('.hc-pop-lbl');
  if (popLblEl) popLblEl.textContent = is1900Focus ? '1900' : '1910';
  const activePop = is1900Focus ? p1900 : p1910;
  document.getElementById('hc-pop-1910').textContent = formatNum(activePop, state.lang);

  const deltaEl = document.getElementById('hc-pop-delta');
  const numPct = Number(pct);
  deltaEl.className = `hc-pop-delta ${numPct >= 0 ? 'is-pos' : 'is-neg'}`;
  deltaEl.textContent = is1900Focus
    ? `1910: ${formatNum(p1910, state.lang)} (${numPct >= 0 ? '+' : ''}${pct}%)`
    : `${numPct >= 0 ? '+' : ''}${pct}% vs 1900`;

  let pills = [];
  let chartTitle = t.chartEthCompare;

  if (state.viewMode === 'umgangssprache_1900') {
    const srcLng = isMetroCz ? loc.cernauti_metro_lang1900 : null;
    pills = UMGANGSSPRACHE_1900_GROUPS.map((g) => ({
      ...g,
      val: srcLng ? (srcLng[g.key] || 0) : (loc[g.key] || 0),
    })).filter((x) => x.val > 0).sort((a, b) => b.val - a.val);
    chartTitle = t.chartLang1900;
  } else if (state.viewMode === 'confession_1900') {
    const srcRel = isMetroCz ? loc.cernauti_metro_rel1900 : null;
    pills = CONFESSION_1900_GROUPS.map((g) => ({
      ...g,
      val: srcRel ? (srcRel[g.key] || 0) : (loc[g.key] || 0),
    })).filter((x) => x.val > 0).sort((a, b) => b.val - a.val);
    chartTitle = t.chartConf1900;
  } else if (state.viewMode === 'nistor_1900') {
    const b00 = isMetroCz ? loc.cernauti_metro_breakdown_1900 : null;
    pills = ETHNIC_GROUPS.map((g) => ({
      ...g,
      val: b00 ? (b00[g.key] || 0) : (loc[`${g.key}_1900`] || 0),
    })).filter((x) => x.val > 0).sort((a, b) => b.val - a.val);
  } else {
    const b10 = isMetroCz ? loc.cernauti_metro_breakdown_1910 : null;
    pills = ETHNIC_GROUPS.map((g) => ({
      ...g,
      val: b10 ? (b10[g.key] || 0) : (loc[`${g.key}_1910`] || 0),
    })).filter((x) => x.val > 0).sort((a, b) => b.val - a.val);
  }

  document.getElementById('hc-chart-title').textContent = chartTitle;
  document.getElementById('hc-breakdown-pills').innerHTML = pills.map((p) => {
    const share = ((p.val / Math.max(1, activePop)) * 100).toFixed(1);
    return `<span class="hc-pill"><span class="eth-dot" style="background:${p.color};width:8px;height:8px"></span>${p[state.lang]}: <strong>${formatNum(p.val, state.lang)}</strong> (${share}%)</span>`;
  }).join('');

  document.getElementById('hc-history').textContent = getLocHistory(loc);

  card.hidden = false;
  const hoverKey = `${loc.id}:${state.viewMode}:${state.lang}:${state.expandSuburbs}`;
  if (state.hoveredLocalityId !== hoverKey) {
    state.hoveredLocalityId = hoverKey;
    if (hoverChartInst) {
      hoverChartInst.destroy();
      hoverChartInst = null;
    }
    const hcBox = document.getElementById('hc-uplot');
    if (state.viewMode === 'umgangssprache_1900') {
      hoverChartInst = renderMethodologyChart(hcBox, loc, {
        lang: state.lang,
        width: 316,
        height: 142,
        expandSuburbs: state.expandSuburbs,
      });
    } else if (state.viewMode === 'confession_1900') {
      hoverChartInst = renderConfession1900Chart(hcBox, loc, {
        lang: state.lang,
        width: 316,
        height: 142,
        expandSuburbs: state.expandSuburbs,
      });
    } else {
      hoverChartInst = renderLocalityComparisonChart(hcBox, loc, {
        lang: state.lang,
        width: 316,
        height: 138,
        expandSuburbs: state.expandSuburbs,
      });
    }
  }
  positionHoverCard(pointEvt.originalEvent.clientX, pointEvt.originalEvent.clientY);
}

function hideHoverCard() {
  const card = document.getElementById('hover-card');
  if (card) card.hidden = true;
  state.hoveredLocalityId = null;
}

function flyToAndSelectLocality(loc) {
  if (!loc) return;
  if (isSheetLayout()) {
    closeMobileSheets({ except: 'inspector' });
  }
  if (loc.status === 'suburbie' && !state.expandSuburbs) {
    state.expandSuburbs = true;
    document.getElementById('sw-suburbs').checked = true;
    refreshSpritesAndSource();
  }
  const yOffset = isSheetLayout() ? -Math.round(window.innerHeight * 0.13) : 0;
  map.flyTo({
    center: [loc.lon, loc.lat],
    zoom: Math.max(map.getZoom(), isMobileLayout() ? 10.2 : 10.8),
    offset: [0, yOffset],
    duration: 700,
  });
  openLocalityInspector(loc);
}

function openLocalityInspector(loc, { keepExpanded = false } = {}) {
  if (!loc) return;
  if (isSheetLayout()) {
    closeMobileSheets({ except: 'inspector' });
  }
  state.selectedLocalityId = loc.id;
  map.getSource('selected-point').setData({
    type: 'FeatureCollection',
    features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [loc.lon, loc.lat] }, properties: {} }],
  });

  const insp = document.getElementById('locality-inspector');
  const t = I18N[state.lang];
  if (!keepExpanded) {
    insp.classList.remove('is-expanded');
  }
  insp.hidden = false;

  const expBtn = document.getElementById('btn-insp-expand');
  const expLbl = document.getElementById('lbl-insp-expand');
  const isExp = insp.classList.contains('is-expanded');
  if (expBtn) expBtn.setAttribute('aria-expanded', String(isExp));
  if (expLbl) expLbl.textContent = isExp ? t.mobInspCollapse : t.mobInspExpand;

  const isRo = loc.country_today === 'RO';
  const cBadge = document.getElementById('insp-country-badge');
  cBadge.className = `country-badge ${isRo ? 'is-ro' : 'is-ua'}`;
  cBadge.textContent = isRo ? t.inspRoToday : t.inspUaToday;
  document.getElementById('insp-district-badge').textContent = `${t.districtPrefix}: ${getLocDistrict(loc)}`;

  const heNameInsp = getHebrewName(loc);
  let inspPrimary = loc.name_1910_ro;
  if (state.lang === 'hu' && SZEKELY_VILLAGES_HU[loc.id]) inspPrimary = SZEKELY_VILLAGES_HU[loc.id].hu;
  else if (state.lang === 'he' && heNameInsp) inspPrimary = heNameInsp;
  const inspModern = cleanModernRoName(loc);
  const inspSubName = (state.lang === 'he' && heNameInsp) ? loc.name_1910_ro : inspModern;
  const inspTitleEl = document.getElementById('insp-title');
  if (inspSubName && inspSubName !== inspPrimary) {
    const bdi = document.createElement('bdi');
    bdi.dir = 'ltr';
    bdi.textContent = `(${inspSubName})`;
    inspTitleEl.replaceChildren(document.createTextNode(`${inspPrimary} `), bdi);
  } else {
    inspTitleEl.textContent = inspPrimary;
  }
  document.getElementById('insp-names').textContent = [
    loc.name_1910_de ? `DE: ${loc.name_1910_de}` : '',
    loc.name_modern_uk ? `UA: ${loc.name_modern_uk}` : '',
    getLocAdmin(loc),
  ].filter(Boolean).join(' · ');

  const diffSign = loc.pop_diff_1900_1910 >= 0 ? '+' : '';

  // Populate Mobile Peek Summary Bar
  const is1900Focus = state.viewMode === 'nistor_1900' || state.viewMode === 'umgangssprache_1900' || state.viewMode === 'confession_1900';
  const peekBasePop = is1900Focus ? loc.total_1900 : loc.total_1910;
  const peekSummaryEl = document.getElementById('insp-peek-summary');
  const peekPillsEl = document.getElementById('insp-mobile-pills');
  if (peekSummaryEl) {
    peekSummaryEl.innerHTML = `
      <span><strong>${is1900Focus ? '1900' : '1910'}:</strong> ${formatNum(peekBasePop, state.lang)} ${t.locShort}</span>
      <span class="${loc.pop_diff_1900_1910 >= 0 ? 'is-pos' : 'is-neg'}">${diffSign}${loc.pop_pct_change_1900_1910}% (1900→1910)</span>
    `;
  }
  if (peekPillsEl) {
    let peekItems = [];
    if (state.viewMode === 'umgangssprache_1900') {
      peekItems = UMGANGSSPRACHE_1900_GROUPS.map((g) => ({ ...g, val: loc[g.key] || 0 }));
    } else if (state.viewMode === 'confession_1900') {
      peekItems = CONFESSION_1900_GROUPS.map((g) => ({ ...g, val: loc[g.key] || 0 }));
    } else if (state.viewMode === 'nistor_1900') {
      peekItems = ETHNIC_GROUPS.map((g) => ({ ...g, val: loc[`${g.key}_1900`] || 0 }));
    } else {
      peekItems = ETHNIC_GROUPS.map((g) => ({ ...g, val: loc[`${g.key}_1910`] || 0 }));
    }
    const topPeek = peekItems.filter((x) => x.val > 0).sort((a, b) => b.val - a.val).slice(0, 4);
    peekPillsEl.innerHTML = topPeek.map((p) => {
      const sh = ((p.val / Math.max(1, peekBasePop)) * 100).toFixed(1);
      return `<span class="hc-pill"><span class="eth-dot" style="background:${p.color};width:8px;height:8px"></span>${p[state.lang]}: <strong>${sh}%</strong></span>`;
    }).join('');
  }

  document.getElementById('insp-metrics').innerHTML = `
    <div class="insp-metric-card"><span>${t.pop1910}</span><strong>${formatNum(loc.total_1910, state.lang)}</strong></div>
    <div class="insp-metric-card"><span>${t.pop1900}</span><strong>${formatNum(loc.total_1900, state.lang)}</strong></div>
    <div class="insp-metric-card"><span>${t.deltaDecade}</span><strong>${diffSign}${loc.pop_pct_change_1900_1910}% (${diffSign}${formatNum(loc.pop_diff_1900_1910, state.lang)})</strong></div>
    <div class="insp-metric-card"><span>${t.areaHa}</span><strong>${loc.area_ha ? `${formatNum(loc.area_ha, state.lang)} ha` : '—'}</strong></div>
    <div class="insp-metric-card"><span>${t.density}</span><strong>${loc.density_1910_km2 ? `${formatNum(loc.density_1910_km2, state.lang)} ${t.densityUnit}` : '—'}</strong></div>
    <div class="insp-metric-card"><span>${t.houses1900}</span><strong>${loc.houses_1900 ? formatNum(loc.houses_1900, state.lang) : '—'}</strong></div>
  `;

  document.getElementById('insp-history').textContent = getLocHistory(loc);
  const links = [];
  const wikiUrl = getLocWikiUrl(loc);
  if (wikiUrl) {
    links.push(`<a href="${wikiUrl}" target="_blank" rel="noopener noreferrer">${t.wikiLinkLabel}</a>`);
  }
  if (loc.wikidata_id) {
    links.push(`<a href="https://www.wikidata.org/wiki/${loc.wikidata_id}" target="_blank" rel="noopener noreferrer">Wikidata (${loc.wikidata_id}) ↗</a>`);
  }
  links.push(`<a href="https://www.openstreetmap.org/?mlat=${loc.lat}&mlon=${loc.lon}#map=13/${loc.lat}/${loc.lon}" target="_blank" rel="noopener noreferrer">OpenStreetMap ↗</a>`);
  document.getElementById('insp-links').innerHTML = links.join('');

  if (inspDecadeChart) inspDecadeChart.destroy();
  if (inspMethodChart) inspMethodChart.destroy();

  const secTitle1 = document.getElementById('insp-sec-title-1');
  const secTitle2 = document.getElementById('insp-sec-title-2');
  const chartW = Math.max(252, Math.min(356, (insp.clientWidth || Math.min(window.innerWidth - 16, 392)) - 30));

  if (state.viewMode === 'confession_1900') {
    secTitle1.textContent = t.chartConf1900;
    secTitle2.textContent = t.inspSecEthEvolution;
    inspDecadeChart = renderConfession1900Chart(document.getElementById('insp-chart-decade'), loc, {
      lang: state.lang,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
    inspMethodChart = renderLocalityComparisonChart(document.getElementById('insp-chart-method'), loc, {
      lang: state.lang,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
  } else if (state.viewMode === 'umgangssprache_1900') {
    secTitle1.textContent = t.chartLang1900;
    secTitle2.textContent = t.inspSecEthEvolution;
    inspDecadeChart = renderMethodologyChart(document.getElementById('insp-chart-decade'), loc, {
      lang: state.lang,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
    inspMethodChart = renderLocalityComparisonChart(document.getElementById('insp-chart-method'), loc, {
      lang: state.lang,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
  } else {
    secTitle1.textContent = t.inspSecEthEvolution;
    secTitle2.textContent = t.chartLang1900;
    inspDecadeChart = renderLocalityComparisonChart(document.getElementById('insp-chart-decade'), loc, {
      lang: state.lang,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
    inspMethodChart = renderMethodologyChart(document.getElementById('insp-chart-method'), loc, {
      lang: state.lang,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
  }

  // Detailed numeric table inside inspector (adapts to Confession / Language / Ethnographic mode!)
  if (state.viewMode === 'confession_1900') {
    const confRows = CONFESSION_1900_GROUPS.map((g) => {
      const v = loc[g.key] || 0;
      if (v === 0) return '';
      const pct = ((v / Math.max(1, loc.total_1900)) * 100).toFixed(1);
      return `
        <tr>
          <td><span class="eth-dot" style="display:inline-block;background:${g.color};width:9px;height:9px;margin-right:5px"></span>${g[state.lang]}</td>
          <td><strong>${formatNum(v, state.lang)}</strong></td>
          <td>${pct}%</td>
        </tr>
      `;
    }).join('');
    document.getElementById('insp-breakdown-table').innerHTML = `
      <table class="insp-mini-table">
        <thead>
          <tr><th>${t.tblColConf1900}</th><th>${t.tblColBelievers}</th><th>${t.tblColShare1900}</th></tr>
        </thead>
        <tbody>${confRows}</tbody>
      </table>
    `;
  } else if (state.viewMode === 'umgangssprache_1900') {
    const lngRows = UMGANGSSPRACHE_1900_GROUPS.map((g) => {
      const v = loc[g.key] || 0;
      if (v === 0) return '';
      const pct = ((v / Math.max(1, loc.total_1900)) * 100).toFixed(1);
      return `
        <tr>
          <td><span class="eth-dot" style="display:inline-block;background:${g.color};width:9px;height:9px;margin-right:5px"></span>${g[state.lang]}</td>
          <td><strong>${formatNum(v, state.lang)}</strong></td>
          <td>${pct}%</td>
        </tr>
      `;
    }).join('');
    document.getElementById('insp-breakdown-table').innerHTML = `
      <table class="insp-mini-table">
        <thead>
          <tr><th>${t.tblColLang1900}</th><th>${t.tblColSpeakers}</th><th>${t.tblColShare1900}</th></tr>
        </thead>
        <tbody>${lngRows}</tbody>
      </table>
    `;
  } else {
    const rowsHtml = ETHNIC_GROUPS.map((g) => {
      const v00 = loc[`${g.key}_1900`] || 0;
      const v10 = loc[`${g.key}_1910`] || 0;
      if (v00 === 0 && v10 === 0) return '';
      const d = v10 - v00;
      const pct = ((v10 / Math.max(1, loc.total_1910)) * 100).toFixed(1);
      return `
        <tr>
          <td><span class="eth-dot" style="display:inline-block;background:${g.color};width:9px;height:9px;margin-right:5px"></span>${g[state.lang]}</td>
          <td>${formatNum(v00, state.lang)}</td>
          <td><strong>${formatNum(v10, state.lang)}</strong></td>
          <td>${pct}%</td>
          <td style="color:${d >= 0 ? '#15803d' : '#b91c1c'}">${d >= 0 ? '+' : ''}${formatNum(d, state.lang)}</td>
        </tr>
      `;
    }).join('');

    document.getElementById('insp-breakdown-table').innerHTML = `
      <table class="insp-mini-table">
        <thead>
          <tr><th>${t.tblColEthnic}</th><th>1900</th><th>1910</th><th>${t.tblColShare1910}</th><th>Δ</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;
  }
}

function initMapInteractions() {
  const getActiveHitLayers = () => {
    const layers = [];
    if (state.showPies && map.getLayer('localities-pies')) layers.push('localities-pies');
    if (state.showLabels && map.getLayer('localities-labels')) layers.push('localities-labels');
    return layers;
  };

  map.on('mousemove', (e) => {
    if (isTouchOrCompact()) {
      hideHoverCard();
      return;
    }
    const hitLayers = getActiveHitLayers();
    if (hitLayers.length === 0) {
      map.getCanvas().style.cursor = '';
      hideHoverCard();
      return;
    }
    const feats = map.queryRenderedFeatures(e.point, { layers: hitLayers });
    if (feats.length > 0) {
      map.getCanvas().style.cursor = 'pointer';
      const id = feats[0].properties.id;
      const loc = localitiesById.get(id);
      if (loc) showHoverCard(loc, e);
    } else {
      map.getCanvas().style.cursor = '';
      hideHoverCard();
    }
  });

  map.getCanvas().addEventListener('mouseleave', () => hideHoverCard());

  map.on('click', (e) => {
    const hitLayers = getActiveHitLayers();
    if (hitLayers.length === 0) {
      if (isSheetLayout()) closeMobileSheets();
      return;
    }
    const queryTarget = isTouchOrCompact()
      ? [[e.point.x - 11, e.point.y - 11], [e.point.x + 11, e.point.y + 11]]
      : e.point;
    const feats = map.queryRenderedFeatures(queryTarget, { layers: hitLayers });
    if (feats.length > 0) {
      const loc = localitiesById.get(feats[0].properties.id);
      if (loc) {
        hideHoverCard();
        openLocalityInspector(loc);
        if (isSheetLayout() && e.point.y > window.innerHeight * 0.56) {
          map.easeTo({
            center: [loc.lon, loc.lat],
            offset: [0, -Math.round(window.innerHeight * 0.13)],
            duration: 380,
          });
        }
      }
    } else if (isSheetLayout()) {
      closeMobileSheets();
    }
  });
}

function mountOrResizeOverviewChart() {
  const dialog = document.getElementById('explorer-dialog');
  if (!dialog || !dialog.open) return;
  const comparePanel = document.getElementById('panel-compare');
  if (comparePanel && comparePanel.hasAttribute('hidden')) return;
  const chartBox = document.getElementById('overview-districts-chart');
  if (chartBox && chartBox.clientWidth > 0) {
    if (overviewChartInst) {
      overviewChartInst.destroy();
      overviewChartInst = null;
    }
    overviewChartInst = renderDistrictOverviewChart(chartBox, districts, {
      lang: state.lang,
      width: Math.min(960, Math.max(256, chartBox.clientWidth - 12)),
      height: window.innerWidth < 600 ? 205 : 235,
    });
  }
}

function renderCompareDashboard() {
  const dash = document.getElementById('compare-dashboard-content');
  if (!dash || localities.length === 0) return;

  const t = I18N[state.lang];
  const tot1910 = localities.reduce((s, l) => s + l.total_1910, 0);
  const tot1900 = localities.reduce((s, l) => s + l.total_1900, 0);
  const roPop1910 = localities.filter((l) => l.country_today === 'RO').reduce((s, l) => s + l.total_1910, 0);
  const uaPop1910 = tot1910 - roPop1910;

  if (overviewChartInst) {
    overviewChartInst.destroy();
    overviewChartInst = null;
  }

  dash.innerHTML = `
    <div class="compare-grid">
      <div class="stat-card">
        <div class="stat-card-lbl">${t.dashCard1Lbl}</div>
        <div class="stat-card-val">${formatNum(tot1910, state.lang)}</div>
        <div class="stat-card-sub">${t.dashCard1Sub}</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-lbl">${t.dashCard2Lbl}</div>
        <div class="stat-card-val">${formatNum(tot1900, state.lang)}</div>
        <div class="stat-card-sub">${t.dashCard2SubPrefix} +${formatNum(tot1910 - tot1900, state.lang)} (+${(((tot1910 - tot1900) / tot1900) * 100).toFixed(1)}%)</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-lbl">${t.dashCard3Lbl}</div>
        <div class="stat-card-val">${formatNum(roPop1910, state.lang)}</div>
        <div class="stat-card-sub">${((roPop1910 / tot1910) * 100).toFixed(1)}% ${t.dashCard3SubSuffix}</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-lbl">${t.dashCard4Lbl}</div>
        <div class="stat-card-val">${formatNum(uaPop1910, state.lang)}</div>
        <div class="stat-card-sub">${((uaPop1910 / tot1910) * 100).toFixed(1)}% ${t.dashCard4SubSuffix}</div>
      </div>
    </div>

    <div class="chart-card">
      <h2>${t.dashDistChartTitle}</h2>
      <div id="overview-districts-chart"></div>
    </div>

    <div class="chart-card">
      <h2>${t.dashEthTableTitle}</h2>
      <table class="insp-mini-table" style="font-size:0.83rem">
        <thead>
          <tr>
            <th>${t.dashColGroup}</th>
            <th>${t.dashCol1900}</th>
            <th>${t.dashCol1910}</th>
            <th>${t.dashColDiff}</th>
            <th>${t.dashColRate}</th>
            <th>${t.dashColShare}</th>
          </tr>
        </thead>
        <tbody>
          ${ETHNIC_GROUPS.map((g) => {
            const s00 = localities.reduce((a, l) => a + (l[`${g.key}_1900`] || 0), 0);
            const s10 = localities.reduce((a, l) => a + (l[`${g.key}_1910`] || 0), 0);
            const diff = s10 - s00;
            const rate = s00 > 0 ? (((s10 - s00) / s00) * 100).toFixed(1) : '—';
            const share = ((s10 / tot1910) * 100).toFixed(2);
            return `
              <tr>
                <td><span class="eth-dot" style="display:inline-block;background:${g.color};margin-right:6px"></span><strong>${g[state.lang]}</strong></td>
                <td style="font-family:var(--font-mono)">${formatNum(s00, state.lang)}</td>
                <td style="font-family:var(--font-mono)"><strong>${formatNum(s10, state.lang)}</strong></td>
                <td style="font-family:var(--font-mono);color:${diff >= 0 ? '#15803d' : '#b91c1c'}">${diff >= 0 ? '+' : ''}${formatNum(diff, state.lang)}</td>
                <td style="font-family:var(--font-mono)">${s00 > 0 ? `${diff >= 0 ? '+' : ''}${rate}%` : '—'}</td>
                <td style="font-family:var(--font-mono)">${share}%</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;

  mountOrResizeOverviewChart();
}

function renderModalArticles() {
  const studyBox = document.getElementById('study-article-container');
  const dataBox = document.getElementById('data-article-container');
  const implBox = document.getElementById('impl-article-container');
  if (studyBox) studyBox.innerHTML = STUDY_HTML_BY_LANG[state.lang] || STUDY_HTML_BY_LANG.ro;
  if (dataBox) dataBox.innerHTML = DATA_HTML_BY_LANG[state.lang] || DATA_HTML_BY_LANG.ro;
  if (implBox) implBox.innerHTML = IMPLEMENTATION_HTML_BY_LANG[state.lang] || IMPLEMENTATION_HTML_BY_LANG.ro;
}

function reorderSortableRows(container, orderedRows) {
  const canMoveBefore = typeof container.moveBefore === 'function';
  for (const row of orderedRows) {
    if (canMoveBefore) container.moveBefore(row, null);
    else container.appendChild(row);
  }
}

function updateSortableTableFooter() {
  const tbody = document.getElementById('loc-table-body');
  const tfoot = document.getElementById('loc-table-foot');
  if (!tbody || !tfoot) return;

  const t = I18N[state.lang];
  const yr = state.tableCensusYear;
  const is1900 = yr === '1900';

  let visCount = 0;
  let sum1910 = 0;
  let sum1900 = 0;
  let sumRom = 0;
  let sumRut = 0;
  let sumHut = 0;
  let sumEvr = 0;
  let sumGer = 0;
  let sumPol = 0;
  let sumMagLip = 0;

  for (const row of tbody.rows) {
    if (row.hidden) continue;
    const loc = localitiesById.get(row.dataset.id);
    if (!loc) continue;
    visCount++;
    sum1910 += loc.total_1910;
    sum1900 += loc.total_1900;
    sumRom += is1900 ? loc.romani_1900 : loc.romani_1910;
    sumRut += is1900 ? loc.ruteni_1900 : loc.ruteni_1910;
    sumHut += is1900 ? loc.hutani_1900 : loc.hutani_1910;
    sumEvr += is1900 ? loc.evrei_1900 : loc.evrei_1910;
    sumGer += is1900 ? loc.germani_1900 : loc.germani_1910;
    sumPol += is1900 ? loc.poloni_1900 : loc.poloni_1910;
    sumMagLip += is1900 ? (loc.maghiari_1900 + loc.lipoveni_1900) : (loc.maghiari_1910 + loc.lipoveni_1910);
  }

  const pct = sum1900 > 0 ? Number((((sum1910 - sum1900) / sum1900) * 100).toFixed(1)) : 0;

  tfoot.innerHTML = `
    <tr>
      <th scope="row">${t.tblTotalLabel} (${yr} · ${visCount})</th>
      <td>—</td>
      <td>—</td>
      <td style="font-family:var(--font-mono)">${formatNum(sum1910, state.lang)}</td>
      <td style="font-family:var(--font-mono)">${formatNum(sum1900, state.lang)}</td>
      <td style="font-family:var(--font-mono);color:${pct >= 0 ? '#15803d' : '#b91c1c'}">${sum1900 > 0 ? `${pct >= 0 ? '+' : ''}${pct}%` : '—'}</td>
      <td style="font-family:var(--font-mono)">${formatNum(sumRom, state.lang)}</td>
      <td style="font-family:var(--font-mono)">${formatNum(sumRut, state.lang)}</td>
      <td style="font-family:var(--font-mono)">${formatNum(sumHut, state.lang)}</td>
      <td style="font-family:var(--font-mono)">${formatNum(sumEvr, state.lang)}</td>
      <td style="font-family:var(--font-mono)">${formatNum(sumGer, state.lang)}</td>
      <td style="font-family:var(--font-mono)">${formatNum(sumPol, state.lang)}</td>
      <td style="font-family:var(--font-mono)">${formatNum(sumMagLip, state.lang)}</td>
    </tr>
  `;
}

function syncSortableTableLanguage({ resort = false } = {}) {
  const table = document.getElementById('loc-table');
  const tbody = document.getElementById('loc-table-body');
  const statusEl = document.getElementById('table-sort-status');
  const distSelect = document.getElementById('table-filter-district');
  const countrySelect = document.getElementById('table-filter-country');
  const filterInput = document.getElementById('table-filter-input');
  const countBadge = document.getElementById('table-count-badge');
  const captionEl = document.getElementById('loc-table-caption');
  const censusGrp = document.getElementById('table-census-group');
  const btn1910 = document.getElementById('btn-tbl-1910');
  const btn1900 = document.getElementById('btn-tbl-1900');
  if (!table || !tbody || localities.length === 0) return;

  const t = I18N[state.lang];
  const yr = state.tableCensusYear;
  const is1900 = yr === '1900';

  if (censusGrp && t.tblSwitchAria) censusGrp.setAttribute('aria-label', t.tblSwitchAria);
  if (btn1910) {
    btn1910.textContent = t.tblSwitch1910;
    btn1910.classList.toggle('is-active', !is1900);
    btn1910.setAttribute('aria-pressed', String(!is1900));
  }
  if (btn1900) {
    btn1900.textContent = t.tblSwitch1900;
    btn1900.classList.toggle('is-active', is1900);
    btn1900.setAttribute('aria-pressed', String(is1900));
  }

  if (filterInput) {
    filterInput.placeholder = t.tblSearchPlaceholder;
    if (t.tblFilterInputAria) filterInput.setAttribute('aria-label', t.tblFilterInputAria);
  }
  if (distSelect && t.tblFilterDistrictAria) distSelect.setAttribute('aria-label', t.tblFilterDistrictAria);
  if (countrySelect && t.tblFilterCountryAria) countrySelect.setAttribute('aria-label', t.tblFilterCountryAria);
  if (captionEl) captionEl.textContent = t.tblCaption;

  // Update district dropdown preserving active selection
  if (distSelect) {
    const prevDist = distSelect.value || 'all';
    const seenD = new Set();
    const distPairs = [];
    for (const l of localities) {
      if (!seenD.has(l.district_code)) {
        seenD.add(l.district_code);
        distPairs.push([l.district_code, getLocDistrict(l, state.lang)]);
      }
    }
    distSelect.innerHTML = `<option value="all">${t.tblAllDistricts}</option>` +
      distPairs.map(([c, n]) => `<option value="${c}">${n}</option>`).join('');
    distSelect.value = prevDist;
  }

  // Update country dropdown preserving active selection
  if (countrySelect && countrySelect.options.length === 3) {
    countrySelect.options[0].textContent = t.tblAllCountries;
    countrySelect.options[1].textContent = t.tblCountryRoOpt;
    countrySelect.options[2].textContent = t.tblCountryUaOpt;
  }

  // Highlight active census population header (Pop. 1910 vs Pop. 1900)
  const headCells = table.tHead.rows[0].cells;
  if (headCells[3]) headCells[3].classList.toggle('is-active-census-col', !is1900);
  if (headCells[4]) headCells[4].classList.toggle('is-active-census-col', is1900);

  // Update 13 sortable column headers & mobile stacked-card CSS variables (--label-2 .. --label-13)
  const thKeys = [
    'thLocality', 'thDistrict', 'thCountry', 'thPop1910', 'thPop1900', 'thDelta',
    'thRomani', 'thRuteni', 'thHutani', 'thEvrei', 'thGermani', 'thPoloni', 'thMagLip',
  ];
  thKeys.forEach((key, idx) => {
    const colNum = idx + 1;
    const span = document.getElementById(`th-lbl-${colNum}`);
    if (span) span.textContent = t[key];
    if (colNum >= 2) {
      const mobileLbl = colNum >= 7 ? `${t[key]} (${yr})` : t[key];
      table.style.setProperty(`--label-${colNum}`, JSON.stringify(mobileLbl));
    }
  });

  // Update existing <tr> cells in-place without rebuilding tbody (preserves sort order, focus & state!)
  let visCount = 0;
  for (const row of tbody.rows) {
    if (!row.hidden) visCount++;
    const loc = localitiesById.get(row.dataset.id);
    if (!loc) continue;
    const distName = getLocDistrict(loc, state.lang);
    const rom = is1900 ? loc.romani_1900 : loc.romani_1910;
    const rut = is1900 ? loc.ruteni_1900 : loc.ruteni_1910;
    const hut = is1900 ? loc.hutani_1900 : loc.hutani_1910;
    const evr = is1900 ? loc.evrei_1900 : loc.evrei_1910;
    const ger = is1900 ? loc.germani_1900 : loc.germani_1910;
    const pol = is1900 ? loc.poloni_1900 : loc.poloni_1910;
    const magLip = is1900 ? (loc.maghiari_1900 + loc.lipoveni_1900) : (loc.maghiari_1910 + loc.lipoveni_1910);

    row.cells[1].dataset.value = distName;
    row.cells[1].textContent = distName;
    row.cells[3].textContent = formatNum(loc.total_1910, state.lang);
    row.cells[4].textContent = formatNum(loc.total_1900, state.lang);
    row.cells[3].classList.toggle('is-active-census-col', !is1900);
    row.cells[4].classList.toggle('is-active-census-col', is1900);

    const ethVals = [rom, rut, hut, evr, ger, pol, magLip];
    for (let i = 0; i < ethVals.length; i++) {
      const c = row.cells[6 + i];
      c.dataset.value = String(ethVals[i]);
      c.textContent = formatNum(ethVals[i], state.lang);
    }
  }

  if (resort) {
    let activeTh = table.tHead.rows[0].querySelector('th[aria-sort]');
    if (activeTh) {
      const dir = activeTh.getAttribute('aria-sort');
      if (is1900 && activeTh.cellIndex === 3 && headCells[4]) {
        activeTh.removeAttribute('aria-sort');
        headCells[4].setAttribute('aria-sort', dir);
        activeTh = headCells[4];
      } else if (!is1900 && activeTh.cellIndex === 4 && headCells[3]) {
        activeTh.removeAttribute('aria-sort');
        headCells[3].setAttribute('aria-sort', dir);
        activeTh = headCells[3];
      }

      const colIdx = activeTh.cellIndex;
      const isNum = activeTh.dataset.type === 'number';
      const factor = dir === 'ascending' ? 1 : -1;
      const collator = new Intl.Collator(LOCALE_BY_LANG[state.lang] || 'ro-RO', { numeric: true, sensitivity: 'base' });
      const rowsWithKey = [...tbody.rows].map((row) => {
        const raw = row.cells[colIdx].dataset.value ?? row.cells[colIdx].textContent.trim();
        return { row, key: isNum ? Number(raw) : raw };
      });
      rowsWithKey.sort((a, b) => (
        factor * (isNum ? (a.key - b.key) : collator.compare(a.key, b.key))
      ));
      reorderSortableRows(tbody, rowsWithKey.map((x) => x.row));
      if (statusEl) {
        const colLabel = activeTh.querySelector('.th-lbl')?.textContent.trim() || activeTh.textContent.trim();
        statusEl.textContent = `${yr} · ${t.sortStatusWord} ${colLabel}, ${dir === 'ascending' ? t.sortAscWord : t.sortDescWord}, ${visCount} ${t.tblCountSuffix}`;
      }
    }
  }

  if (countBadge) {
    countBadge.textContent = `${visCount} ${t.tblCountSuffix}`;
  }
  updateSortableTableFooter();
}

function initExplorerModal() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((t) => document.getElementById(t.id.replace('tab-btn-', 'panel-')));

  const activateTab = (selectedTab) => {
    tabs.forEach((tab, idx) => {
      const isSel = tab === selectedTab;
      tab.setAttribute('aria-selected', String(isSel));
      tab.toggleAttribute('focusgroupstart', isSel);
      const panel = panels[idx];
      if (isSel) {
        panel.removeAttribute('hidden');
        panel.setAttribute('tabindex', '0');
      } else {
        panel.setAttribute('hidden', 'until-found');
        panel.removeAttribute('tabindex');
      }
    });
    selectedTab.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' });

    if (selectedTab.id === 'tab-btn-compare' && !overviewChartInst) {
      mountOrResizeOverviewChart();
    }
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('focus', () => activateTab(tab));
    if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const isRtl = document.documentElement.dir === 'rtl';
          const step = (e.key === 'ArrowRight' ? 1 : -1) * (isRtl ? -1 : 1);
          const nextIdx = (idx + step + tabs.length) % tabs.length;
          tabs[nextIdx].focus();
        }
      });
    }
    panels[idx].addEventListener('beforematch', () => activateTab(tab));
  });

  const dialog = document.getElementById('explorer-dialog');
  const observer = new MutationObserver(() => {
    if (dialog.open && !overviewChartInst) {
      mountOrResizeOverviewChart();
    }
  });
  observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
  window.addEventListener('resize', () => {
    if (dialog.open) mountOrResizeOverviewChart();
  });

  renderCompareDashboard();
  populateSortableTable();
  renderModalArticles();
  modalInitialized = true;
}

function populateSortableTable() {
  const tbody = document.getElementById('loc-table-body');
  const table = document.getElementById('loc-table');
  const statusEl = document.getElementById('table-sort-status');
  const distSelect = document.getElementById('table-filter-district');
  const countrySelect = document.getElementById('table-filter-country');
  const filterInput = document.getElementById('table-filter-input');
  const countBadge = document.getElementById('table-count-badge');

  const sortedInit = [...localities].sort((a, b) => b.total_1910 - a.total_1910);

  const frag = document.createDocumentFragment();
  for (const l of sortedInit) {
    const tr = document.createElement('tr');
    tr.dataset.id = l.id;
    tr.dataset.district = l.district_code;
    tr.dataset.country = l.country_today;
    tr.dataset.search = `${l.name_1910_ro} ${l.name_1910_de} ${l.name_modern_ro} ${l.name_modern_uk} ${getHebrewName(l)} ${SZEKELY_VILLAGES_HU[l.id]?.hu || ''} ${l.district_ro} ${l.district_de} ${l.district_en} ${l.district_pl} ${l.district_uk} ${l.district_hu} ${l.district_he}`.toLowerCase();

    const magLip = l.maghiari_1910 + l.lipoveni_1910;
    const pct = l.pop_pct_change_1900_1910;
    const distName = getLocDistrict(l, state.lang);
    const modClean = cleanModernRoName(l);

    tr.innerHTML = `
      <th scope="row" data-value="${l.name_1910_ro}">${l.name_1910_ro}${modClean && modClean !== l.name_1910_ro ? ` <small style="color:#6b5e51">(${modClean})</small>` : ''}</th>
      <td data-value="${distName}">${distName}</td>
      <td data-value="${l.country_today}">${l.country_today === 'RO' ? '🇷🇴 RO' : '🇺🇦 UA'}</td>
      <td data-value="${l.total_1910}" style="font-family:var(--font-mono)">${formatNum(l.total_1910, state.lang)}</td>
      <td data-value="${l.total_1900}" style="font-family:var(--font-mono)">${formatNum(l.total_1900, state.lang)}</td>
      <td data-value="${pct}" style="font-family:var(--font-mono);color:${pct >= 0 ? '#15803d' : '#b91c1c'}">${pct >= 0 ? '+' : ''}${pct}%</td>
      <td data-value="${l.romani_1910}" style="font-family:var(--font-mono)">${formatNum(l.romani_1910, state.lang)}</td>
      <td data-value="${l.ruteni_1910}" style="font-family:var(--font-mono)">${formatNum(l.ruteni_1910, state.lang)}</td>
      <td data-value="${l.hutani_1910}" style="font-family:var(--font-mono)">${formatNum(l.hutani_1910, state.lang)}</td>
      <td data-value="${l.evrei_1910}" style="font-family:var(--font-mono)">${formatNum(l.evrei_1910, state.lang)}</td>
      <td data-value="${l.germani_1910}" style="font-family:var(--font-mono)">${formatNum(l.germani_1910, state.lang)}</td>
      <td data-value="${l.poloni_1910}" style="font-family:var(--font-mono)">${formatNum(l.poloni_1910, state.lang)}</td>
      <td data-value="${magLip}" style="font-family:var(--font-mono)">${formatNum(magLip, state.lang)}</td>
    `;
    tr.addEventListener('click', () => {
      document.getElementById('explorer-dialog').close();
      flyToAndSelectLocality(l);
    });
    frag.appendChild(tr);
  }
  tbody.appendChild(frag);
  syncSortableTableLanguage();

  const btn1910 = document.getElementById('btn-tbl-1910');
  const btn1900 = document.getElementById('btn-tbl-1900');
  const setTableCensusYear = (yr) => {
    if (yr !== '1910' && yr !== '1900') return;
    if (state.tableCensusYear === yr) return;
    state.tableCensusYear = yr;
    syncSortableTableLanguage({ resort: true });
  };
  if (btn1910) btn1910.addEventListener('click', () => setTableCensusYear('1910'));
  if (btn1900) btn1900.addEventListener('click', () => setTableCensusYear('1900'));

  const sortBy = (button) => {
    const t = I18N[state.lang];
    const collator = new Intl.Collator(LOCALE_BY_LANG[state.lang] || 'ro-RO', { numeric: true, sensitivity: 'base' });
    const th = button.closest('th');
    const direction = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
    for (const header of table.tHead.rows[0].cells) header.removeAttribute('aria-sort');
    th.setAttribute('aria-sort', direction);

    const colIdx = th.cellIndex;
    const isNum = th.dataset.type === 'number';
    const factor = direction === 'ascending' ? 1 : -1;

    const rowsWithKey = [...tbody.rows].map((row) => {
      const raw = row.cells[colIdx].dataset.value ?? row.cells[colIdx].textContent.trim();
      return { row, key: isNum ? Number(raw) : raw };
    });

    rowsWithKey.sort((a, b) => (
      factor * (isNum ? (a.key - b.key) : collator.compare(a.key, b.key))
    ));

    reorderSortableRows(tbody, rowsWithKey.map((x) => x.row));
    const colLabel = button.querySelector('.th-lbl')?.textContent.trim() || button.textContent.trim();
    statusEl.textContent = `${t.sortStatusWord} ${colLabel}, ${direction === 'ascending' ? t.sortAscWord : t.sortDescWord}, ${rowsWithKey.length} ${t.tblCountSuffix}`;
  };

  table.addEventListener('command', (event) => {
    if (event.command === '--sort') sortBy(event.source);
  });

  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    for (const button of table.tHead.querySelectorAll('button[command="--sort"]')) {
      button.addEventListener('click', () => sortBy(button));
    }
  }

  const applyTableFilter = () => {
    const t = I18N[state.lang];
    const q = filterInput.value.trim().toLowerCase();
    const dVal = distSelect.value;
    const cVal = countrySelect.value;
    let vis = 0;
    for (const row of tbody.rows) {
      const okQ = !q || row.dataset.search.includes(q);
      const okD = dVal === 'all' || row.dataset.district === dVal;
      const okC = cVal === 'all' || row.dataset.country === cVal;
      const show = okQ && okD && okC;
      row.hidden = !show;
      if (show) vis++;
    }
    countBadge.textContent = `${vis} ${t.tblCountSuffix}`;
    updateSortableTableFooter();
  };

  filterInput.addEventListener('input', applyTableFilter);
  distSelect.addEventListener('change', applyTableFilter);
  countrySelect.addEventListener('change', applyTableFilter);
}

initApp().catch((err) => {
  console.error('Initialization error:', err);
  showAppLoaderError();
});
