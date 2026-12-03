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
  ETHNIC_1880_GROUPS,
  ETHNIC_1930_GROUPS,
  MOTHER_TONGUE_1930_GROUPS,
  UMGANGSSPRACHE_GROUPS,
  UMGANGSSPRACHE_1880_GROUPS,
  CONFESSION_GROUPS,
  CONFESSION_1880_GROUPS,
  POPULATION_TIER_GROUPS,
  CENSUS_YEARS,
  MAP_THEMES,
  MULTI_YEAR_UI,
  getAdminRegimeForYear,
  getActiveModeDescription,
  I18N,
} from './config.js';
import { loadAppDatasets, buildLocalitiesGeoJSON } from './data-loader.js';
import {
  getEffectivePopForYear,
  getSlicesForYearAndTheme,
  syncAllPieSprites,
} from './pie-sprites.js';
import { ClassicCartographicFrame } from './classic-frame.js';
import {
  renderLocalityLongitudinalChart,
  renderLocalityComparisonChart,
  renderMethodologyChart,
  renderConfession1900Chart,
  renderCrownlandEvolutionChart,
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
  lang: detectInitialLanguage(),    // 'ro' | 'de' | 'en' | 'pl' | 'uk' | 'hu' | 'he'
  censusYear: '1910',               // '1910' | '1900' | '1890' | '1880' | '1869'
  theme: 'ethnographic',            // 'ethnographic' | 'umgangssprache' | 'confession' | 'population' | 'comparison'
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
  showRelief2D: false,              // user toggle for vintage relief in 2D view
  relief3DOverride: null,           // null = auto-enabled in 3D; boolean if toggled while in 3D
  tableCensusYear: '1910',          // '1941' | '1930' | '1919' | '1910' | '1900' | '1890' | '1880' | '1869'
  tableCompareYear: 'none',         // 'none' | '1941' | '1930' | '1919' | '1910' | '1900' | '1890' | '1880' | '1869'
  tourActive: false,
  tourAutoPlay: false,
  tourIndex: 0,
  tourList: [],
  selectedLocalityId: null,
  hoveredLocalityId: null,
};

let tourAutoTimer = null;
let tourMoveEndHandler = null;
let tourStepSeq = 0;
let preTourCamera = null;
let terrainMeshActive = false;
let lastHillshadeExag = -1;

const getPeakLabelField = (lang = state.lang) => (
  ({
    ro: 'label_ro',
    de: 'label_de',
    en: 'label_en',
    pl: 'label_pl',
    uk: 'label_uk',
    hu: 'label_hu',
    he: 'label_he',
  })[lang] || 'label_ro'
);

let map = null;
let classicFrame = null;
let localities = [];
let localitiesById = new Map();
let districts = [];
let districtsPre1893 = [];
let districtsInterwar = [];
let historicalSeries = null;
let positronLayerIds = [];
let hoverChartInst = null;
let inspLongChart = null;
let inspDecadeChart = null;
let inspMethodChart = null;
let crownlandChartInst = null;
let overviewChartInst = null;
let modalInitialized = false;

const isMobileLayout = () => window.innerWidth < 768;
const isSheetLayout = () => window.innerWidth < 900;
const isTouchOrCompact = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900;

const PRE1893_DISTRICT_LABELS = {
  cernauti_urban: {
    ro: 'Cernăuți (oraș cu statut propriu)',
    de: 'Stadt Czernowitz',
    en: 'Czernowitz (Autonomous City)',
    pl: 'Czerniowce (miasto stat.)',
    uk: 'Чернівці (місто з власним стат.)',
    hu: 'Csernovic (törvényhatósági város)',
    he: 'צ׳רנוביץ (עיר אוטונומית)',
  },
  cernauti_rural: {
    ro: 'Cernăuți (căpitănie)',
    de: 'Czernowitz (Landbezirk)',
    en: 'Czernowitz (Rural District)',
    pl: 'Czerniowce (powiat)',
    uk: 'Чернівці (повіт)',
    hu: 'Csernovic (vidéki járás)',
    he: 'צ׳רנוביץ (נפה כפרית)',
  },
  campulung: {
    ro: 'Câmpulung (incl. Dorna)',
    de: 'Kimpolung (inkl. Dorna)',
    en: 'Kimpolung (incl. Dorna)',
    pl: 'Kimpulung (z Dorną)',
    uk: 'Кимполунг (з Дорною)',
    hu: 'Moldvahosszúmező (Dornával)',
    he: 'קימפולונג (כולל דורנה)',
  },
  cotman: {
    ro: 'Coțmani (incl. Zastavna)',
    de: 'Kotzman (inkl. Zastawna)',
    en: 'Kotzman (incl. Zastawna)',
    pl: 'Kocmań (z Zastawną)',
    uk: 'Кіцмань (із Заставною)',
    hu: 'Kocmán (Zasztavnával)',
    he: 'קוצמן (כולל זסטבנה)',
  },
  radauti: {
    ro: 'Rădăuți (incl. Solca)',
    de: 'Radautz (inkl. Solka)',
    en: 'Radautz (incl. Solca)',
    pl: 'Radowce (z Solką)',
    uk: 'Радівці (із Солкою)',
    hu: 'Radóc (Szolkával)',
    he: 'רדאוץ (כולל סולקה)',
  },
  siret: {
    ro: 'Siret',
    de: 'Sereth',
    en: 'Sereth',
    pl: 'Seret',
    uk: 'Сірет',
    hu: 'Szeretvásár',
    he: 'סירט',
  },
  storojinet: {
    ro: 'Storojineț (incl. Stănești)',
    de: 'Storożynetz (inkl. Stanestie)',
    en: 'Storożynetz (incl. Stanestie)',
    pl: 'Storożyniec (ze Stanești)',
    uk: 'Сторожинець (зі Станівцями)',
    hu: 'Sztorozsinec (Sztanesztyével)',
    he: 'סטורוז׳ינץ (כולל סטנשטי)',
  },
  suceava: {
    ro: 'Suceava (incl. Gura Humorului)',
    de: 'Suczawa (inkl. Gurahumora)',
    en: 'Suczawa (incl. Gurahumora)',
    pl: 'Suczawa (z Gurahumorą)',
    uk: 'Сучава (з Ґура-Гуморою)',
    hu: 'Szucsáva (Gurahumorával)',
    he: 'סוצ׳אווה (כולל גורה הומורה)',
  },
  vijnita: {
    ro: 'Vijnița (incl. Vășcăuți)',
    de: 'Wiżnitz (inkl. Waschkoutz)',
    en: 'Wiżnitz (incl. Waschkoutz)',
    pl: 'Wyżnica (z Waszkowcami)',
    uk: 'Вижниця (із Вашківцями)',
    hu: 'Vizsnica (Vaskóccal)',
    he: 'ויז׳ניץ (כולל ושקאוץ)',
  },
};

const INTERWAR_COUNTY_LABELS = {
  cernauti: {
    ro: 'Jud. Cernăuți',
    de: 'Kreis Czernowitz',
    en: 'Cernăuți County',
    pl: 'Okręg Czerniowce',
    uk: 'Чернівецький повіт',
    hu: 'Csernovic megye',
    he: 'מחוז צ׳רנוביץ',
  },
  campulung: {
    ro: 'Jud. Câmpulung',
    de: 'Kreis Kimpolung',
    en: 'Câmpulung County',
    pl: 'Okręg Kimpulung',
    uk: 'Кимполунзький повіт',
    hu: 'Moldvahosszúmező megye',
    he: 'מחוז קימפולונג',
  },
  radauti: {
    ro: 'Jud. Rădăuți',
    de: 'Kreis Radautz',
    en: 'Rădăuți County',
    pl: 'Okręg Radowce',
    uk: 'Радівецький повіт',
    hu: 'Radóc megye',
    he: 'מחוז רדאוץ',
  },
  storojinet: {
    ro: 'Jud. Storojineț',
    de: 'Kreis Storożynetz',
    en: 'Storojineț County',
    pl: 'Okręg Storożyniec',
    uk: 'Сторожинецький повіт',
    hu: 'Sztorozsinec megye',
    he: 'מחוז סטורוז׳ינץ',
  },
  suceava: {
    ro: 'Jud. Suceava',
    de: 'Kreis Suczawa',
    en: 'Suceava County',
    pl: 'Okręg Suczawa',
    uk: 'Сучавський повіт',
    hu: 'Szucsáva megye',
    he: 'מחוז סוצ׳אווה',
  },
};

const getLocDistrict = (loc, lang = state.lang, censusYear = state.censusYear) => {
  const regime = getAdminRegimeForYear(censusYear);
  if (regime === 'pre1893' && loc.district_pre1893 && PRE1893_DISTRICT_LABELS[loc.district_pre1893]) {
    const mapLbl = PRE1893_DISTRICT_LABELS[loc.district_pre1893];
    return mapLbl[lang] || mapLbl.ro;
  }
  if (regime === 'interwar' && loc.county_interwar && INTERWAR_COUNTY_LABELS[loc.county_interwar]) {
    const mapLbl = INTERWAR_COUNTY_LABELS[loc.county_interwar];
    return mapLbl[lang] || mapLbl.ro;
  }
  return ({ ro: loc.district_ro, de: loc.district_de, en: loc.district_en, pl: loc.district_pl, uk: loc.district_uk, hu: loc.district_hu, he: loc.district_he })[lang] || loc.district_ro;
};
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
const getNeighborField = (lang = state.lang) => (
  ({ ro: 'label_ro', de: 'label_de', en: 'label_en', pl: 'label_pl', uk: 'label_uk', hu: 'label_hu', he: 'label_he' })[lang] || 'label_ro'
);

const getRiverNameField = (lang = state.lang) => (
  ({ ro: 'name_ro', de: 'name_de', en: 'name_en', pl: 'name_pl', uk: 'name_uk', hu: 'name_hu', he: 'name_he' })[lang] || 'name_ro'
);

const getLocalizedLocalityName = (loc, lang = state.lang) => {
  if (!loc) return '';
  if (lang === 'de') return loc.name_1910_de || loc.name_1910_ro;
  if (lang === 'en') return loc.name_en || loc.name_1910_ro;
  if (lang === 'pl') return loc.name_pl || loc.name_1910_ro;
  if (lang === 'uk') return loc.name_modern_uk || loc.name_1910_ro;
  if (lang === 'hu') return loc.name_hu || SZEKELY_VILLAGES_HU[loc.id]?.hu || loc.name_1910_ro;
  if (lang === 'he') return loc.name_modern_he || getHebrewName(loc) || loc.name_1910_ro;
  return loc.name_1910_ro;
};

function syncPositronLanguageLabels(lang = state.lang) {
  if (!map) return;
  const fallbackField = (lang === 'uk' || lang === 'he') ? 'name' : 'name:latin';
  for (const id of positronLayerIds) {
    if (!map.getLayer(id)) continue;
    const lid = id.toLowerCase();
    if (!(lid.includes('place') || lid.includes('country') || lid.includes('state') || lid.includes('water_name') || lid.includes('waterway'))) {
      continue;
    }
    try {
      const curField = map.getLayoutProperty(id, 'text-field');
      if (curField !== undefined) {
        map.setLayoutProperty(id, 'text-field', [
          'coalesce',
          ['get', `name:${lang}`],
          ['get', fallbackField],
          ['get', 'name'],
        ]);
      }
    } catch {
      // ignore non-symbol layers
    }
  }
}

function getLocalityHistoricalNote(loc, yr = state.censusYear, lang = state.lang, expandSuburbs = state.expandSuburbs) {
  const mu = MULTI_YEAR_UI[lang] || MULTI_YEAR_UI.ro;
  const isMetroCz = !expandSuburbs && loc.id === 'cernauti_urban_00';
  if (yr === '1880' && !loc.has_1880 && !isMetroCz) {
    return mu.missing1880Note;
  }
  if ((yr === '1880' || yr === '1869') && loc.id === 'cernauti_urban_03') {
    return mu.mergedSuburbNote(yr);
  }
  if (yr === '1869' && !loc.has_1869 && !isMetroCz) {
    return loc.status_1869 && loc.status_1869.includes('split')
      ? mu.preSplit1869Note
      : mu.createdAfter1869Note;
  }
  if ((yr === '1930' && !loc.has_1930 && !isMetroCz) || (yr === '1941' && !loc.has_1941 && !isMetroCz)) {
    return mu.mergedCernautiNote(yr);
  }
  if (yr === '1941' && loc.repatriation_1940_flag) {
    return mu.note1941Wartime;
  }
  return '';
}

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
  districtsPre1893 = datasets.districtsPre1893 || [];
  districtsInterwar = datasets.districtsInterwar || [];
  historicalSeries = datasets.historicalSeries || null;
  localitiesById = new Map(localities.map((l) => [l.id, l]));

  setLoaderStep(I18N[state.lang].loaderStepEngine);
  const positronStyle = await fetchBasePositronStyle();
  positronLayerIds = (positronStyle.layers || []).map((l) => l.id);
  const baseFont = getPrimaryFontStack(positronStyle);

  const pmtilesUrl = new URL('./data/bukovina-1910.pmtiles', window.location.href).href;
  const terrainPmtilesUrl = new URL('./data/bukovina-terrain.pmtiles', window.location.href).href;

  map = new maplibregl.Map({
    container: 'map',
    style: positronStyle,
    bounds: BUKOVINA_BOUNDS,
    fitBoundsOptions: { padding: getResponsiveBoundsPadding() },
    maxZoom: 15.5,
    minZoom: 6,
    maxPitch: 65,
    attributionControl: false,
  });

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
  map.addControl(
    new maplibregl.AttributionControl({
      compact: true,
      customAttribution: 'Ion I. Nistor (1910) · I. E. Torouțiu (1916) · European Peoples Atlas · Copernicus DEM · OpenFreeMap · OpenStreetMap · geo-spatial.org',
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

  // 1. Add PMTiles Historical & OSM Vector Source + Static Copernicus DEM PMTiles + Georeferenced Raster Sources
  map.addSource('bukovina-pmtiles', {
    type: 'vector',
    url: `pmtiles://${pmtilesUrl}`,
  });

  map.addSource('bukovina-dem', {
    type: 'raster-dem',
    tiles: [`pmtiles://${terrainPmtilesUrl}/{z}/{x}/{y}`],
    encoding: 'terrarium',
    tileSize: 512,
    minzoom: 5,
    maxzoom: 10,
    bounds: [24.38, 46.94, 26.78, 48.92],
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
    censusYear: state.censusYear,
    theme: state.theme,
    highlightGroups: state.selectedEthnics,
    expandSuburbs: state.expandSuburbs,
    classicStyle: state.mapMode === 'classic',
  });

  map.addSource('localities-live', {
    type: 'geojson',
    data: buildLocalitiesGeoJSON(localities, {
      expandSuburbs: state.expandSuburbs,
      lang: state.lang,
      censusYear: state.censusYear,
    }),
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

  // 2b. Vintage 1910 Topographic Relief Stack (Hypsometry + Sepia Combined Hillshade + Copperplate Contours)
  map.addLayer({
    id: 'relief-hypsometry',
    type: 'fill',
    source: 'bukovina-pmtiles',
    'source-layer': 'hypsometry',
    layout: { visibility: 'none' },
    paint: {
      'fill-color': [
        'match', ['get', 'band'],
        1, '#eadbc0',
        2, '#dfc8a3',
        3, '#d3b386',
        4, '#c59d6b',
        5, '#b88954',
        '#eadbc0',
      ],
      'fill-opacity': 0.055,
    },
  });

  map.addLayer({
    id: 'relief-hillshade',
    type: 'hillshade',
    source: 'bukovina-dem',
    layout: { visibility: 'none' },
    paint: {
      'hillshade-method': 'combined',
      'hillshade-illumination-direction': 315,
      'hillshade-illumination-altitude': 38,
      'hillshade-illumination-anchor': 'map',
      'hillshade-shadow-color': '#5c432c',
      'hillshade-highlight-color': '#fffdf8',
      'hillshade-accent-color': '#8c6b48',
      'hillshade-exaggeration': 0.36,
    },
  });

  map.addLayer({
    id: 'relief-contours',
    type: 'line',
    source: 'bukovina-pmtiles',
    'source-layer': 'contours',
    minzoom: 7.4,
    layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': ['match', ['get', 'tier'], 1, '#6e5237', 2, '#7d6043', '#8b6e50'],
      'line-width': [
        'interpolate', ['linear'], ['zoom'],
        7.4, ['match', ['get', 'tier'], 1, 0.65, 2, 0.35, 0.0],
        9.5, ['match', ['get', 'tier'], 1, 0.95, 2, 0.52, 0.32],
        12.0, ['match', ['get', 'tier'], 1, 1.25, 2, 0.72, 0.48],
      ],
      'line-opacity': [
        'interpolate', ['linear'], ['zoom'],
        7.4, ['match', ['get', 'tier'], 1, 0.28, 2, 0.0, 0.0],
        8.5, ['match', ['get', 'tier'], 1, 0.36, 2, 0.18, 0.0],
        10.0, ['match', ['get', 'tier'], 1, 0.44, 2, 0.25, 0.15],
        12.0, ['match', ['get', 'tier'], 1, 0.50, 2, 0.30, 0.20],
      ],
    },
  });

  map.addLayer({
    id: 'relief-contour-labels',
    type: 'symbol',
    source: 'bukovina-pmtiles',
    'source-layer': 'contours',
    filter: ['==', ['get', 'tier'], 1],
    minzoom: 8.8,
    layout: {
      visibility: 'none',
      'symbol-placement': 'line',
      'symbol-spacing': 420,
      'text-field': ['get', 'label'],
      'text-font': baseFont,
      'text-size': 8.4,
      'text-max-angle': 30,
    },
    paint: {
      'text-color': '#6b5035',
      'text-halo-color': 'rgba(248, 243, 231, 0.88)',
      'text-halo-width': 1.2,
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
    id: 'districts-choropleth-pre1893',
    type: 'fill',
    source: 'bukovina-pmtiles',
    'source-layer': 'bukovina_districts_pre1893',
    layout: { visibility: 'none' },
    paint: {
      'fill-color': [
        'case',
        ['>', ['get', 'romani_1890'], ['+', ['get', 'ruteni_1890'], ['get', 'hutani_1890']]],
        [
          'interpolate', ['linear'],
          ['/', ['get', 'romani_1890'], ['max', 1, ['get', 'total_1890']]],
          0.35, '#f9d5ce',
          0.75, '#df5643',
        ],
        ['>', ['get', 'hutani_1890'], ['get', 'ruteni_1890']],
        '#d7de65',
        [
          'interpolate', ['linear'],
          ['/', ['get', 'ruteni_1890'], ['max', 1, ['get', 'total_1890']]],
          0.35, '#d5e5c8',
          0.88, '#6b9c4a',
        ],
      ],
      'fill-opacity': 0.34,
    },
  });

  map.addLayer({
    id: 'districts-choropleth-interwar',
    type: 'fill',
    source: 'bukovina-pmtiles',
    'source-layer': 'bukovina_districts_interwar',
    layout: { visibility: 'none' },
    paint: {
      'fill-color': [
        'case',
        ['>', ['get', 'romani_1930'], ['+', ['get', 'ruteni_1930'], ['get', 'hutani_1930']]],
        [
          'interpolate', ['linear'],
          ['/', ['get', 'romani_1930'], ['max', 1, ['get', 'total_1930']]],
          0.35, '#f9d5ce',
          0.80, '#df5643',
        ],
        [
          'interpolate', ['linear'],
          ['/', ['+', ['get', 'ruteni_1930'], ['get', 'hutani_1930']], ['max', 1, ['get', 'total_1930']]],
          0.35, '#d5e5c8',
          0.75, '#6b9c4a',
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
      'text-field': ['get', getRiverNameField(state.lang)],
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

  // 2c. Historical Carpathian & Bukovina Peaks and Passes (7 languages, optional placement below locality pies)
  map.addLayer({
    id: 'relief-peaks',
    type: 'symbol',
    source: 'bukovina-pmtiles',
    'source-layer': 'peaks',
    minzoom: 7.4,
    layout: {
      visibility: 'none',
      'text-field': ['get', getPeakLabelField(state.lang)],
      'text-font': baseFont,
      'text-size': [
        'interpolate', ['linear'], ['zoom'],
        7.5, ['match', ['get', 'rank'], 1, 8.8, 0.0],
        8.8, ['match', ['get', 'rank'], 1, 9.6, 8.5],
        11.5, ['match', ['get', 'rank'], 1, 11.2, 9.8],
      ],
      'text-line-height': 1.15,
      'text-padding': 4,
      'text-optional': true,
      'symbol-sort-key': ['match', ['get', 'rank'], 1, 10, 20],
    },
    paint: {
      'text-color': '#4d3622',
      'text-halo-color': 'rgba(250, 246, 236, 0.90)',
      'text-halo-width': 1.35,
      'text-opacity': [
        'step', ['zoom'],
        ['match', ['get', 'rank'], 1, 0.88, 0.0],
        8.7, 0.92,
      ],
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

  // Selected/Hovered locality highlight ring + 3D ground-plane target halo
  map.addSource('selected-point', {
    type: 'geojson',
    data: { type: 'FeatureCollection', features: [] },
  });
  map.addLayer({
    id: 'selected-point-ground',
    type: 'circle',
    source: 'selected-point',
    paint: {
      'circle-radius': 28,
      'circle-color': 'rgba(184, 55, 40, 0.14)',
      'circle-stroke-color': 'rgba(184, 55, 40, 0.55)',
      'circle-stroke-width': 1.8,
      'circle-pitch-alignment': 'map',
    },
  }, 'localities-pies');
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

  map.on('pitch', () => syncReliefAndTerrain({ allowTerrainDisable: false }));
  map.on('moveend', () => syncReliefAndTerrain({ allowTerrainDisable: true }));

  applyMapMode();
  syncPositronLanguageLabels(state.lang);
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

function syncSkyStyle() {
  if (!map || typeof map.setSky !== 'function') return;
  if (state.mapMode === 'classic') {
    map.setSky({
      'sky-color': '#ebe1ca',
      'horizon-color': '#f5efe0',
      'fog-color': '#f5f0e2',
      'sky-horizon-blend': 0.55,
      'horizon-fog-blend': 0.65,
      'fog-ground-blend': 0.62,
      'atmosphere-blend': 0.0,
    });
  } else {
    map.setSky({
      'sky-color': '#dfe8f0',
      'horizon-color': '#f2f1ed',
      'fog-color': '#f2efe9',
      'sky-horizon-blend': 0.50,
      'horizon-fog-blend': 0.60,
      'fog-ground-blend': 0.58,
      'atmosphere-blend': 0.0,
    });
  }
}

function syncReliefAndTerrain({ allowTerrainDisable = false } = {}) {
  if (!map) return;
  const pitch = map.getPitch();
  const is3D = state.tourActive || pitch > 2.5;
  if (!is3D && pitch <= 1.0) {
    state.relief3DOverride = null;
  }

  const showRelief = is3D ? (state.relief3DOverride ?? true) : state.showRelief2D;
  const isClassic = state.mapMode === 'classic';

  const swRelief = document.getElementById('sw-relief');
  if (swRelief && swRelief.checked !== showRelief) {
    swRelief.checked = showRelief;
  }

  setVis('relief-hypsometry', showRelief && isClassic);
  setVis('relief-hillshade', showRelief);
  setVis('relief-contours', showRelief);
  setVis('relief-contour-labels', showRelief && state.showLabels);
  setVis('relief-peaks', showRelief && state.showLabels);

  if (map.getLayer('classic-bukovina-halo')) {
    map.setPaintProperty('classic-bukovina-halo', 'fill-opacity', showRelief ? 0.46 : 0.68);
  }

  if (showRelief && map.getLayer('relief-hillshade')) {
    const baseExag = isClassic ? 0.34 : 0.26;
    const pitchBoost = Math.min(1, pitch / 56) * (isClassic ? 0.18 : 0.14);
    const targetExag = Number((baseExag + pitchBoost).toFixed(2));
    if (Math.abs(targetExag - lastHillshadeExag) >= 0.025) {
      map.setPaintProperty('relief-hillshade', 'hillshade-exaggeration', targetExag);
      lastHillshadeExag = targetExag;
    }
  }

  const wantTerrain = is3D && showRelief;
  if (wantTerrain && !terrainMeshActive && map.getSource('bukovina-dem')) {
    map.setTerrain({ source: 'bukovina-dem', exaggeration: 1.55 });
    terrainMeshActive = true;
    if (classicFrame && classicFrame.visible) classicFrame.updateNeatlineAndScale();
  } else if (!wantTerrain && terrainMeshActive && (allowTerrainDisable || !map.isMoving())) {
    map.setTerrain(null);
    terrainMeshActive = false;
    if (classicFrame && classicFrame.visible) classicFrame.updateNeatlineAndScale();
  }
}

function syncLayerVisibilities() {
  const isClassic = state.mapMode === 'classic';
  const regime = getAdminRegimeForYear(state.censusYear);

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

  const distBorderClass = regime === 'pre1893' ? 'district_pre1893' : (regime === 'interwar' ? 'district_interwar' : 'district');
  const subBorderClass = regime === 'pre1893' ? 'subdistrict_pre1893' : (regime === 'interwar' ? 'subdistrict_interwar' : 'subdistrict');
  if (map.getLayer('borders-district')) {
    map.setFilter('borders-district', ['==', ['get', 'border_class'], distBorderClass]);
  }
  if (map.getLayer('borders-subdistrict')) {
    map.setFilter('borders-subdistrict', ['==', ['get', 'border_class'], subBorderClass]);
  }

  setVis('classic-bukovina-halo', isClassic && state.showAdminBorders);
  setVis('borders-modern-glow', !isClassic && state.showAdminBorders);
  setVis('borders-subdistrict', state.showAdminBorders);
  setVis('borders-district', state.showAdminBorders);
  setVis('borders-outer-base', state.showAdminBorders);
  setVis('borders-outer-ticks', state.showAdminBorders);

  setVis('districts-choropleth', state.showDistrictChoro && regime === '1910');
  setVis('districts-choropleth-pre1893', state.showDistrictChoro && regime === 'pre1893');
  setVis('districts-choropleth-interwar', state.showDistrictChoro && regime === 'interwar');
  setVis('border-modern-ro-ua', state.showModernBorder);
  setVis('osm-railways', state.showRailways);

  setVis('localities-pies', state.showPies);
  setVis('localities-labels', state.showLabels);
  setVis('classic-neighbor-labels', isClassic && state.showLabels);
  syncReliefAndTerrain();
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

  lastHillshadeExag = -1;
  syncSkyStyle();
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
      map.setLayoutProperty('classic-rivers-label', 'text-field', ['get', getRiverNameField(lang)]);
    }
    if (map.getLayer('relief-peaks')) {
      map.setLayoutProperty('relief-peaks', 'text-field', ['get', getPeakLabelField(lang)]);
    }
    syncPositronLanguageLabels(lang);
  }

  if (classicFrame) classicFrame.setLanguage(lang);
  updateUITexts();
  if (map) refreshGeoJSONLabelsOnly();

  if (state.selectedLocalityId && !document.getElementById('locality-inspector').hidden) {
    const wasExp = document.getElementById('locality-inspector').classList.contains('is-expanded');
    openLocalityInspector(localitiesById.get(state.selectedLocalityId), { keepExpanded: wasExp });
  }
}

function updateUITexts({ resortTable = false } = {}) {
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

  // Option B Dual Selectors: Census Year (#select-census-year, year-only!) + Theme (#select-view-mode)
  const mu = MULTI_YEAR_UI[state.lang] || MULTI_YEAR_UI.ro;
  const isRtl = state.lang === 'he';
  const regime = getAdminRegimeForYear(state.censusYear);

  setTxt('lbl-virtual-tour', mu.tourBtn);
  setTxt('mob-lbl-tour', mu.tourMobShort || mu.tourBtn);
  const tourBtn = document.getElementById('btn-virtual-tour');
  if (tourBtn && mu.tourBtnTitle) tourBtn.title = mu.tourBtnTitle;
  const tourBar = document.getElementById('virtual-tour-bar');
  if (tourBar && mu.tourAriaRegion) tourBar.setAttribute('aria-label', mu.tourAriaRegion);
  setTxt('lbl-tour-prev', mu.tourPrevBtn);
  const prevBtnEl = document.getElementById('btn-tour-prev');
  if (prevBtnEl && mu.tourPrevBtn) prevBtnEl.setAttribute('aria-label', mu.tourPrevBtn);
  setTxt('lbl-tour-next', mu.tourNextBtn);
  const exitBtnEl = document.getElementById('btn-tour-exit');
  if (exitBtnEl && mu.tourExitTitle) {
    exitBtnEl.title = mu.tourExitTitle;
    exitBtnEl.setAttribute('aria-label', mu.tourExitTitle);
  }
  syncVirtualTourUI();

  const deskYearLbl = document.getElementById('lbl-desktop-year');
  if (deskYearLbl) deskYearLbl.textContent = mu.ariaYearSelect;
  const deskViewLbl = document.getElementById('lbl-desktop-view');
  if (deskViewLbl) deskViewLbl.textContent = mu.ariaThemeSelect || t.ariaViewSelect;

  const yearOptionsOnlyHtml = CENSUS_YEARS.map((y) => `<option value="${y.id}">${y.id}</option>`).join('');
  const deskYearHtml = `<button><selectedcontent></selectedcontent></button>${yearOptionsOnlyHtml}`;
  const mobYearHtml = yearOptionsOnlyHtml;

  const yearSel = document.getElementById('select-census-year');
  if (yearSel) {
    yearSel.innerHTML = deskYearHtml;
    yearSel.value = state.censusYear;
    yearSel.title = mu.ariaYearSelect;
  }
  const mobYearSel = document.getElementById('mobile-select-census-year');
  if (mobYearSel) {
    mobYearSel.innerHTML = mobYearHtml;
    mobYearSel.value = state.censusYear;
  }

  const yrObj = CENSUS_YEARS.find((y) => y.id === state.censusYear) || CENSUS_YEARS[0];
  const getThemeLabel = (m) => {
    if (m.id === 'umgangssprache' && state.censusYear === '1930') return mu.lang1930Lbl;
    if (m.id === 'comparison' && state.censusYear === '1910' && m.alt1910) {
      return m.alt1910[state.lang] || m.alt1910.ro;
    }
    return m[state.lang] || m.ro;
  };
  const getUnavailReason = (yr) => {
    if (yr === '1869') return mu.unavail1869;
    if (yr === '1919') return mu.unavail1919;
    if (yr === '1930') return mu.unavail1930Conf;
    if (yr === '1941') return mu.unavail1941;
    return mu.unavail1910;
  };

  const unavailTxt = getUnavailReason(state.censusYear);
  const deskOptionsHtml = `<button><selectedcontent></selectedcontent></button>` + MAP_THEMES.map((m) => {
    const enabled = yrObj.themes.includes(m.id);
    const lbl = getThemeLabel(m);
    const dirAttr = isRtl ? ' dir="rtl" lang="he"' : '';
    const disAttr = enabled ? '' : ` disabled title="${unavailTxt}"`;
    return `<option value="${m.id}"${disAttr}${dirAttr}>${lbl}</option>`;
  }).join('');

  const mobOptionsHtml = MAP_THEMES.map((m) => {
    const enabled = yrObj.themes.includes(m.id);
    const lbl = getThemeLabel(m);
    return `<option value="${m.id}"${enabled ? '' : ' disabled'}>${lbl}</option>`;
  }).join('');

  const sel = document.getElementById('select-view-mode');
  if (sel) {
    sel.innerHTML = deskOptionsHtml;
    sel.value = state.theme;
    sel.title = mu.ariaThemeSelect || t.ariaViewSelect;
  }
  const mobSel = document.getElementById('mobile-select-view-mode');
  if (mobSel) {
    mobSel.innerHTML = mobOptionsHtml;
    mobSel.value = state.theme;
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
  setAria('select-census-year', mu.ariaYearSelect);
  setAria('mobile-select-census-year', mu.ariaYearSelect);
  setAria('select-view-mode', mu.ariaThemeSelect || t.ariaViewSelect);
  setAria('mobile-select-view-mode', mu.ariaThemeSelect || t.ariaViewSelect);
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
  setTxt('lbl-district-choro', regime === 'pre1893' ? mu.districtChoroPre1893 : (regime === 'interwar' ? mu.districtChoroInterwar : mu.districtChoro1910));
  setTxt('lbl-modern-border', t.modernBorderToggle);
  setTxt('lbl-railways', t.railwaysToggle);
  setTxt('lbl-suburbs', t.suburbsToggle);
  setTxt('lbl-pies', t.piesToggle);
  setTxt('lbl-labels', t.labelsToggle);
  setTxt('lbl-cartouches', t.cartouchesToggle);
  setTxt('lbl-admin-borders', regime === 'pre1893' ? mu.adminBordersPre1893 : (regime === 'interwar' ? mu.adminBordersInterwar : mu.adminBorders1910));
  setTxt('lbl-rivers', t.riversToggle);
  setTxt('lbl-relief', t.reliefToggle);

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
    syncSortableTableLanguage({ resort: resortTable });
    renderModalArticles();
  }

  if (classicFrame) classicFrame.setYearAndTheme(state.censusYear, state.theme);
  syncEthnicFilterUI();
  renderDrawerEthnicGrid();
  renderModernLegend();
  renderMobileLegendSheet();
}

function getActivePaletteForState(censusYear = state.censusYear, theme = state.theme) {
  const yr = String(censusYear);
  const isPopOnlyYr = yr === '1869' || yr === '1919' || yr === '1941';
  if (theme === 'population' || (isPopOnlyYr && theme !== 'comparison')) {
    return POPULATION_TIER_GROUPS;
  }
  if (theme === 'umgangssprache') {
    if (yr === '1930') return MOTHER_TONGUE_1930_GROUPS;
    if (yr === '1880') return UMGANGSSPRACHE_1880_GROUPS;
    if (yr === '1890') return UMGANGSSPRACHE_GROUPS.filter((g) => g.key !== 'bms');
    return UMGANGSSPRACHE_GROUPS;
  }
  if (theme === 'confession') {
    return yr === '1880' ? CONFESSION_1880_GROUPS : CONFESSION_GROUPS;
  }
  if (theme === 'ethnographic') {
    if (yr === '1930') return ETHNIC_1930_GROUPS;
    if (yr === '1880') return ETHNIC_1880_GROUPS;
  }
  return ETHNIC_GROUPS.filter((g) => !g.hideInClassicLegend);
}

function refreshGeoJSONLabelsOnly() {
  const src = map.getSource('localities-live');
  if (src) {
    src.setData(buildLocalitiesGeoJSON(localities, {
      expandSuburbs: state.expandSuburbs,
      lang: state.lang,
      censusYear: state.censusYear,
    }));
  }
}

function refreshSpritesAndSource() {
  syncAllPieSprites(map, localities, {
    censusYear: state.censusYear,
    theme: state.theme,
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
  const palette = getActivePaletteForState();
  const byKey = Object.fromEntries(palette.map((g) => [g.key, g]));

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
  const palette = getActivePaletteForState();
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
  const mu = MULTI_YEAR_UI[state.lang] || MULTI_YEAR_UI.ro;
  const palette = getActivePaletteForState();
  const hasFilter = state.selectedEthnics.size > 0;
  const baseCmpYr = state.censusYear === '1910' ? '1900' : state.censusYear;

  let specialModeHtml = '';
  if (state.theme === 'comparison') {
    specialModeHtml = `
      <div class="mleg-special-box">
        <div class="mleg-subnote">${mu.compareRingNote(baseCmpYr)}</div>
        <div class="mleg-growth-row">
          <span><i style="border-color:#15803d"></i> ≥+15%</span>
          <span><i style="border-color:#65a30d"></i> +5..15%</span>
          <span><i style="border-color:#a8a29e"></i> ±5%</span>
          <span><i style="border-color:#dc2626"></i> ≤−3%</span>
        </div>
      </div>
    `;
  } else if (state.censusYear === '1880') {
    specialModeHtml = `
      <div class="mleg-special-box" title="${mu.missing1880Note}">
        <div class="mleg-subnote">⊘ ${mu.missing1880Legend}</div>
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
  const btnT = document.getElementById('mob-btn-tour');
  const btnD = document.getElementById('mob-btn-layers');
  if (btnS) {
    btnS.classList.toggle('is-active', Boolean(sOpen));
    btnS.setAttribute('aria-expanded', String(Boolean(sOpen)));
  }
  if (btnL) {
    btnL.classList.toggle('is-active', Boolean(lOpen));
    btnL.setAttribute('aria-expanded', String(Boolean(lOpen)));
  }
  if (btnT) {
    btnT.classList.toggle('is-active', Boolean(state.tourActive));
    btnT.setAttribute('aria-pressed', String(Boolean(state.tourActive)));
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
  const mu = MULTI_YEAR_UI[state.lang] || MULTI_YEAR_UI.ro;
  const thmObj = MAP_THEMES.find((m) => m.id === state.theme) || MAP_THEMES[0];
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
    subEl.textContent = `${state.censusYear} · ${thmObj[state.lang] || thmObj.ro} · ${scaleLabel}`;
  }

  const palette = getActivePaletteForState();
  const hasFilter = state.selectedEthnics.size > 0;
  const coatSrc = state.lang === 'de' ? './assets/stema-de.svg' : './assets/stema-ro.svg';
  const bannerTitleByLang = {
    ro: `HARTA ETNOGRAFICĂ A BUCOVINEI (${state.censusYear})`,
    de: `ETHNOGRAPHISCHE LANDKARTE DER BUKOWINA (${state.censusYear})`,
    en: `ETHNOGRAPHIC MAP OF BUKOVINA (${state.censusYear})`,
    pl: `MAPA ETNOGRAFICZNA BUKOWINY (${state.censusYear})`,
    uk: `ЕТНОГРАФІЧНА КАРТА БУКОВИНИ (${state.censusYear})`,
    hu: `BUKOVINA NÉPRAJZI TÉRKÉPE (${state.censusYear})`,
    he: `המפה האתנוגרפית של בוקובינה (${state.censusYear})`,
  };
  const bannerTitle = bannerTitleByLang[state.lang] || bannerTitleByLang.ro;
  const baseCmpYr = state.censusYear === '1910' ? '1900' : state.censusYear;

  let specialModeHtml = '';
  if (state.theme === 'comparison') {
    specialModeHtml = `
      <div class="mleg-special-box">
        <div class="mleg-subnote">${mu.compareRingNote(baseCmpYr)}</div>
        <div class="mleg-growth-row">
          <span><i style="border-color:#15803d"></i> ≥+15%</span>
          <span><i style="border-color:#65a30d"></i> +5..15%</span>
          <span><i style="border-color:#a8a29e"></i> ±5%</span>
          <span><i style="border-color:#dc2626"></i> ≤−3%</span>
        </div>
      </div>
    `;
  } else if (state.censusYear === '1880') {
    specialModeHtml = `
      <div class="mleg-special-box">
        <div class="mleg-subnote">⊘ ${mu.missing1880Legend}</div>
        <div style="font-size:0.68rem;color:var(--ink-muted)">${mu.missing1880Note}</div>
      </div>
    `;
  }

  body.innerHTML = `
    <div class="mob-cartouche-banner">
      <img src="${coatSrc}" width="44" height="54" alt="" aria-hidden="true" />
      <div>
        <strong>${bannerTitle}</strong>
        <p>${getActiveModeDescription(state.censusYear, state.theme, state.lang)}</p>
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

function clearTourAutoTimer() {
  if (tourAutoTimer !== null) {
    clearTimeout(tourAutoTimer);
    tourAutoTimer = null;
  }
  if (tourMoveEndHandler && map) {
    map.off('moveend', tourMoveEndHandler);
    tourMoveEndHandler = null;
  }
}

function getLocalityTourDisplayName(loc) {
  return getLocalizedLocalityName(loc, state.lang);
}

function buildTourLocalityList(yr = state.censusYear) {
  const collator = new Intl.Collator(LOCALE_BY_LANG[state.lang] || 'ro-RO', { sensitivity: 'base' });
  const visibleLocs = localities.filter((l) => state.expandSuburbs || l.status !== 'suburbie');
  return visibleLocs.sort((a, b) => {
    const popA = getEffectivePopForYear(a, yr, state.expandSuburbs) || 0;
    const popB = getEffectivePopForYear(b, yr, state.expandSuburbs) || 0;
    if (popB !== popA) return popB - popA;
    if (b.total_1910 !== a.total_1910) return b.total_1910 - a.total_1910;
    return collator.compare(a.name_1910_ro, b.name_1910_ro);
  });
}

function syncVirtualTourUI() {
  const tourBar = document.getElementById('virtual-tour-bar');
  const deskBtn = document.getElementById('btn-virtual-tour');
  const mobBtn = document.getElementById('mob-btn-tour');
  const mu = MULTI_YEAR_UI[state.lang] || MULTI_YEAR_UI.ro;
  const t = I18N[state.lang];

  if (deskBtn) {
    deskBtn.classList.toggle('is-active', state.tourActive);
    deskBtn.setAttribute('aria-pressed', String(state.tourActive));
  }
  if (mobBtn) {
    mobBtn.classList.toggle('is-active', state.tourActive);
    mobBtn.setAttribute('aria-pressed', String(state.tourActive));
  }
  if (!tourBar) return;

  tourBar.hidden = !state.tourActive;
  if (!state.tourActive || state.tourList.length === 0) return;

  const total = state.tourList.length;
  const idx = Math.max(0, Math.min(total - 1, state.tourIndex));
  const loc = state.tourList[idx];
  const nextIdx = (idx + 1) % total;
  const nextLoc = state.tourList[nextIdx];
  const yr = state.censusYear;
  const pop = getEffectivePopForYear(loc, yr, true) || 0;

  const rankEl = document.getElementById('vt-rank-badge');
  const nameEl = document.getElementById('vt-loc-name');
  const popEl = document.getElementById('vt-loc-pop');
  const prevBtn = document.getElementById('btn-tour-prev');
  const playBtn = document.getElementById('btn-tour-play');
  const playIco = document.getElementById('ico-tour-play');
  const playLbl = document.getElementById('lbl-tour-play');
  const nextBtn = document.getElementById('btn-tour-next');

  if (rankEl) rankEl.textContent = `#${idx + 1} / ${total}`;
  if (nameEl) nameEl.textContent = getLocalityTourDisplayName(loc);
  if (popEl) {
    popEl.textContent = pop > 0
      ? `${yr}: ${formatNum(pop, state.lang)} ${t.locShort}`
      : `${yr}: —`;
  }
  if (prevBtn) prevBtn.disabled = idx === 0;
  if (playBtn) playBtn.classList.toggle('is-playing', state.tourAutoPlay);
  if (playIco) playIco.textContent = state.tourAutoPlay ? '⏸' : '▶';
  if (playLbl) playLbl.textContent = state.tourAutoPlay ? mu.tourPause : mu.tourAutoPlay;
  if (nextBtn && nextLoc) {
    nextBtn.title = `#${nextIdx + 1}: ${getLocalityTourDisplayName(nextLoc)}`;
  }
}

function scheduleNextTourAutoStep(expectedSeq = tourStepSeq, delayMs = 3600) {
  clearTourAutoTimer();
  if (!state.tourActive || !state.tourAutoPlay || expectedSeq !== tourStepSeq) return;
  tourAutoTimer = setTimeout(() => {
    tourAutoTimer = null;
    if (!state.tourActive || !state.tourAutoPlay || expectedSeq !== tourStepSeq) return;
    navigateToTourIndex((state.tourIndex + 1) % state.tourList.length);
  }, delayMs);
}

function armTourAutoAfterFlight(expectedSeq, fallbackFlightMs) {
  clearTourAutoTimer();
  if (!state.tourActive || !state.tourAutoPlay || expectedSeq !== tourStepSeq) return;
  if (!map || !map.isMoving()) {
    scheduleNextTourAutoStep(expectedSeq);
    return;
  }
  tourMoveEndHandler = () => {
    if (tourMoveEndHandler && map) {
      map.off('moveend', tourMoveEndHandler);
      tourMoveEndHandler = null;
    }
    if (expectedSeq !== tourStepSeq || !state.tourActive || !state.tourAutoPlay) return;
    scheduleNextTourAutoStep(expectedSeq);
  };
  map.on('moveend', tourMoveEndHandler);
  // Watchdog fallback in case WebGL drops `moveend` (e.g. backgrounded tab or zero-delta frame)
  tourAutoTimer = setTimeout(() => {
    tourAutoTimer = null;
    if (expectedSeq !== tourStepSeq || !state.tourActive || !state.tourAutoPlay) return;
    scheduleNextTourAutoStep(expectedSeq);
  }, fallbackFlightMs + 450);
}

function computeApproxDistKm(lng1, lat1, lng2, lat2) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * 111.32;
  const dLng = (lng2 - lng1) * 111.32 * Math.cos(((lat1 + lat2) * 0.5) * rad);
  return Math.hypot(dLat, dLng);
}

function getTourCameraOffset() {
  if (window.innerWidth >= 900) {
    return [-196, 14];
  }
  return [0, -Math.round(window.innerHeight * 0.12)];
}

function navigateToTourIndex(nextIndex, { initial = false } = {}) {
  if (!state.tourActive || state.tourList.length === 0) return;
  const seq = ++tourStepSeq;
  clearTourAutoTimer();

  const total = state.tourList.length;
  const idx = ((nextIndex % total) + total) % total;
  state.tourIndex = idx;
  const loc = state.tourList[idx];
  if (!loc) return;

  hideHoverCard();
  const drawer = document.getElementById('control-drawer');
  if (drawer && !drawer.hidden) {
    drawer.hidden = true;
    document.getElementById('btn-toggle-drawer')?.setAttribute('aria-expanded', 'false');
  }

  const wasExp = document.getElementById('locality-inspector')?.classList.contains('is-expanded');
  openLocalityInspector(loc, { keepExpanded: Boolean(wasExp) });
  syncVirtualTourUI();

  const pop = getEffectivePopForYear(loc, state.censusYear, state.expandSuburbs) || 0;
  let targetZoom = isMobileLayout() ? 12.0 : 12.5;
  if (pop >= 40000) targetZoom = isMobileLayout() ? 11.3 : 11.85;
  else if (pop >= 8000) targetZoom = isMobileLayout() ? 11.65 : 12.2;

  const offset = getTourCameraOffset();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    map.jumpTo({
      center: [loc.lon, loc.lat],
      zoom: targetZoom,
      pitch: 56,
      bearing: 0,
      offset,
    });
    if (state.tourAutoPlay) {
      scheduleNextTourAutoStep(seq);
    }
  } else {
    const cur = map.getCenter();
    const distKm = computeApproxDistKm(cur.lng, cur.lat, loc.lon, loc.lat);
    // Explicit smooth duration (never use MapLibre `maxDuration`, which resets duration to 0 when exceeded!)
    const flightMs = initial
      ? 1650
      : Math.round(Math.min(2500, Math.max(950, 900 + distKm * 18)));

    map.flyTo({
      center: [loc.lon, loc.lat],
      zoom: targetZoom,
      pitch: 56,
      bearing: 0,
      offset,
      duration: flightMs,
      curve: 1.32,
      essential: true,
    });
    if (state.tourAutoPlay) {
      armTourAutoAfterFlight(seq, flightMs);
    }
  }
}

function startVirtualTour() {
  if (!map || localities.length === 0) return;
  const dialog = document.getElementById('explorer-dialog');
  if (dialog && dialog.open) dialog.close();
  if (isSheetLayout()) closeMobileSheets();

  preTourCamera = {
    center: map.getCenter(),
    zoom: map.getZoom(),
    pitch: map.getPitch(),
    bearing: map.getBearing(),
  };
  state.tourActive = true;
  state.tourAutoPlay = false;
  state.tourList = buildTourLocalityList(state.censusYear);
  state.tourIndex = 0;
  syncReliefAndTerrain();
  syncMobileBottomNavState();
  navigateToTourIndex(0, { initial: true });
}

function stopVirtualTour({ resetBounds = false } = {}) {
  if (!state.tourActive) return;
  ++tourStepSeq;
  clearTourAutoTimer();
  state.tourActive = false;
  state.tourAutoPlay = false;
  syncVirtualTourUI();
  syncMobileBottomNavState();

  if (!map) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (resetBounds) {
    map.fitBounds(BUKOVINA_BOUNDS, {
      padding: getResponsiveBoundsPadding(),
      pitch: 0,
      bearing: 0,
      duration: reduceMotion ? 0 : 750,
    });
  } else {
    map.easeTo({
      pitch: preTourCamera ? preTourCamera.pitch : 0,
      bearing: preTourCamera ? preTourCamera.bearing : 0,
      duration: reduceMotion ? 0 : 650,
      essential: true,
    });
  }
}

function toggleVirtualTour() {
  if (state.tourActive) stopVirtualTour();
  else startVirtualTour();
}

function applyCensusYearSelection(nextYear) {
  const yrObj = CENSUS_YEARS.find((y) => y.id === String(nextYear));
  if (!yrObj) return;
  state.censusYear = yrObj.id;
  state.tableCensusYear = yrObj.id;
  if (state.tableCompareYear === yrObj.id) state.tableCompareYear = 'none';

  if (!yrObj.themes.includes(state.theme)) {
    state.theme = yrObj.themes[0];
    state.selectedEthnics.clear();
  } else {
    const validKeys = new Set(getActivePaletteForState(state.censusYear, state.theme).map((g) => g.key));
    for (const k of [...state.selectedEthnics]) {
      if (!validKeys.has(k)) state.selectedEthnics.delete(k);
    }
  }

  hideHoverCard();
  syncLayerVisibilities();
  updateUITexts({ resortTable: true });
  refreshSpritesAndSource();

  if (state.tourActive) {
    state.tourList = buildTourLocalityList(state.censusYear);
    state.tourIndex = 0;
    navigateToTourIndex(0);
    return;
  }

  if (state.selectedLocalityId && !document.getElementById('locality-inspector').hidden) {
    const wasExp = document.getElementById('locality-inspector').classList.contains('is-expanded');
    openLocalityInspector(localitiesById.get(state.selectedLocalityId), { keepExpanded: wasExp });
  }
}

function applyThemeSelection(nextTheme) {
  const yrObj = CENSUS_YEARS.find((y) => y.id === state.censusYear) || CENSUS_YEARS[0];
  if (!yrObj.themes.includes(nextTheme)) return;
  state.theme = nextTheme;
  state.selectedEthnics.clear();
  hideHoverCard();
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

  document.getElementById('select-census-year')?.addEventListener('change', (e) => {
    applyCensusYearSelection(e.target.value);
  });
  document.getElementById('mobile-select-census-year')?.addEventListener('change', (e) => {
    applyCensusYearSelection(e.target.value);
  });

  document.getElementById('select-view-mode').addEventListener('change', (e) => {
    applyThemeSelection(e.target.value);
  });

  // Mobile Top Bar controls
  document.getElementById('mobile-select-view-mode')?.addEventListener('change', (e) => {
    applyThemeSelection(e.target.value);
  });

  document.getElementById('mobile-btn-mode')?.addEventListener('click', () => {
    state.mapMode = state.mapMode === 'classic' ? 'modern' : 'classic';
    applyMapMode();
  });

  const fitMapToBukovina = () => {
    if (state.tourActive) {
      stopVirtualTour({ resetBounds: true });
      return;
    }
    map.fitBounds(BUKOVINA_BOUNDS, { padding: getResponsiveBoundsPadding(), pitch: 0, bearing: 0, duration: 750 });
  };
  document.getElementById('btn-fit-bounds').addEventListener('click', fitMapToBukovina);
  document.getElementById('mob-btn-fit-bounds')?.addEventListener('click', () => {
    closeMobileSheets();
    fitMapToBukovina();
  });

  // 3D Virtual Tour controls (Desktop Dock + Mobile Bottom Bar + Floating HUD + Keyboard)
  document.getElementById('btn-virtual-tour')?.addEventListener('click', toggleVirtualTour);
  document.getElementById('mob-btn-tour')?.addEventListener('click', toggleVirtualTour);
  document.getElementById('btn-tour-prev')?.addEventListener('click', () => {
    if (state.tourActive && state.tourIndex > 0) {
      navigateToTourIndex(state.tourIndex - 1);
    }
  });
  document.getElementById('btn-tour-next')?.addEventListener('click', () => {
    if (state.tourActive && state.tourList.length > 0) {
      navigateToTourIndex((state.tourIndex + 1) % state.tourList.length);
    }
  });
  document.getElementById('btn-tour-play')?.addEventListener('click', () => {
    if (!state.tourActive) return;
    state.tourAutoPlay = !state.tourAutoPlay;
    syncVirtualTourUI();
    if (state.tourAutoPlay) {
      if (map && map.isMoving()) {
        armTourAutoAfterFlight(tourStepSeq, 2200);
      } else {
        scheduleNextTourAutoStep(tourStepSeq, 2200);
      }
    } else {
      clearTourAutoTimer();
    }
  });
  document.getElementById('btn-tour-exit')?.addEventListener('click', () => stopVirtualTour());

  window.addEventListener('keydown', (e) => {
    if (!state.tourActive) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    const dialog = document.getElementById('explorer-dialog');
    if (dialog && dialog.open) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      stopVirtualTour();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      navigateToTourIndex((state.tourIndex + 1) % state.tourList.length);
    } else if (e.key === 'ArrowLeft' && state.tourIndex > 0) {
      e.preventDefault();
      navigateToTourIndex(state.tourIndex - 1);
    }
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
    if (state.tourActive) {
      const curId = state.tourList[state.tourIndex]?.id;
      state.tourList = buildTourLocalityList(state.censusYear);
      const foundIdx = curId ? state.tourList.findIndex((l) => l.id === curId) : -1;
      state.tourIndex = foundIdx >= 0 ? foundIdx : 0;
      syncVirtualTourUI();
    }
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

  document.getElementById('sw-relief')?.addEventListener('change', (e) => {
    const is3D = state.tourActive || (map && map.getPitch() > 2.5);
    if (is3D) {
      state.relief3DOverride = e.target.checked;
    } else {
      state.showRelief2D = e.target.checked;
    }
    syncReliefAndTerrain({ allowTerrainDisable: true });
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
        const hay = normStr(`${l.name_1910_ro} ${l.name_1910_de} ${l.name_en || ''} ${l.name_pl || ''} ${l.name_hu || ''} ${l.name_1930_ro || ''} ${l.name_modern_ro} ${l.name_modern_uk} ${l.name_modern_he || ''} ${getHebrewName(l)} ${l.name_1900_trilingual} ${SZEKELY_VILLAGES_HU[l.id]?.hu || ''}`);
        return hay.includes(q);
      }).slice(0, 12);

      if (hits.length === 0) {
        listEl.hidden = true;
        return;
      }
      listEl.hidden = false;
      listEl.innerHTML = hits.map((l) => {
        const dispPrimary = getLocalizedLocalityName(l, state.lang);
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
  const mu = MULTI_YEAR_UI[state.lang] || MULTI_YEAR_UI.ro;
  const yr = state.censusYear;
  const thm = state.theme;

  const isRo = loc.country_today === 'RO';
  const cBadge = document.getElementById('hc-country-badge');
  cBadge.className = `country-badge ${isRo ? 'is-ro' : 'is-ua'}`;
  cBadge.textContent = isRo ? t.hcRoToday : t.hcUaToday;

  document.getElementById('hc-district-badge').textContent = getLocDistrict(loc, state.lang, yr);

  const isMetroCz = !state.expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_1910;
  const p1910 = getEffectivePopForYear(loc, '1910', state.expandSuburbs);
  const p1900 = getEffectivePopForYear(loc, '1900', state.expandSuburbs);
  const pYr = getEffectivePopForYear(loc, yr, state.expandSuburbs);
  const isMissingYr = (yr === '1880' && !loc.has_1880 && !isMetroCz)
    || (yr === '1869' && !loc.has_1869 && !isMetroCz)
    || (yr === '1930' && !loc.has_1930 && !isMetroCz)
    || (yr === '1941' && !loc.has_1941 && !isMetroCz);
  const isPopOnlyYr = yr === '1869' || yr === '1919' || yr === '1941';

  const hcPrimary = getLocalizedLocalityName(loc, state.lang);
  const clean1910 = loc.name_1910_ro.replace(/\s*\([^)]*\)/g, '').trim();
  const hcTitleEl = document.getElementById('hc-title');
  if (isMetroCz) {
    hcTitleEl.textContent = t.cernautiWithSuburbs;
  } else if (state.lang !== 'ro' && hcPrimary !== clean1910 && hcPrimary !== loc.name_1910_ro) {
    const bdi = document.createElement('bdi');
    bdi.dir = 'ltr';
    bdi.textContent = `(${loc.name_1910_ro})`;
    hcTitleEl.replaceChildren(document.createTextNode(`${hcPrimary} `), bdi);
  } else {
    hcTitleEl.textContent = hcPrimary;
  }

  const subParts = [];
  if (loc.name_1910_de && loc.name_1910_de !== loc.name_1910_ro) subParts.push(`DE: ${loc.name_1910_de}`);
  if (loc.name_modern_uk) subParts.push(`UA: ${loc.name_modern_uk}`);
  subParts.push(getLocAdmin(loc));
  document.getElementById('hc-subtitle').textContent = subParts.join(' · ');

  const popLblEl = card.querySelector('.hc-pop-lbl');
  if (popLblEl) popLblEl.textContent = yr;
  document.getElementById('hc-pop-1910').textContent = isMissingYr ? '—' : formatNum(pYr, state.lang);

  const deltaEl = document.getElementById('hc-pop-delta');
  if (yr === '1910') {
    const pct00 = p1900 > 0 ? (((p1910 - p1900) / p1900) * 100).toFixed(1) : '0.0';
    const nPct = Number(pct00);
    deltaEl.className = `hc-pop-delta ${nPct >= 0 ? 'is-pos' : 'is-neg'}`;
    deltaEl.textContent = `${nPct >= 0 ? '+' : ''}${pct00}% vs 1900`;
  } else if (isMissingYr || pYr <= 0) {
    deltaEl.className = 'hc-pop-delta';
    deltaEl.textContent = `1910: ${formatNum(p1910, state.lang)}`;
  } else if (Number(yr) > 1910) {
    const pctPost = p1910 > 0 ? (((pYr - p1910) / p1910) * 100).toFixed(1) : '0.0';
    const nPct = Number(pctPost);
    deltaEl.className = `hc-pop-delta ${nPct >= 0 ? 'is-pos' : 'is-neg'}`;
    deltaEl.textContent = `1910: ${formatNum(p1910, state.lang)} (${nPct >= 0 ? '+' : ''}${pctPost}%)`;
  } else {
    const pctYr = (((p1910 - pYr) / pYr) * 100).toFixed(1);
    const nPct = Number(pctYr);
    deltaEl.className = `hc-pop-delta ${nPct >= 0 ? 'is-pos' : 'is-neg'}`;
    deltaEl.textContent = `1910: ${formatNum(p1910, state.lang)} (${nPct >= 0 ? '+' : ''}${pctYr}%)`;
  }

  const hcNoteEl = document.getElementById('hc-status-note');
  const noteTxt = getLocalityHistoricalNote(loc, yr, state.lang, state.expandSuburbs);
  if (hcNoteEl) {
    hcNoteEl.hidden = !noteTxt;
    hcNoteEl.textContent = noteTxt;
  }

  const pillsBox = document.getElementById('hc-breakdown-pills');
  let chartTitle = t.chartEthCompare;

  if (isMissingYr) {
    pillsBox.innerHTML = '';
    chartTitle = mu.inspLongChartTitle;
  } else if (thm === 'population' || isPopOnlyYr) {
    const housesVal = loc[`houses_${yr}`] || 0;
    const hhVal = yr === '1919' ? (loc.households_1919 || 0) : 0;
    const maleVal = loc[`male_${yr}`] || 0;
    const femVal = loc[`female_${yr}`] || 0;
    const demoPills = [];
    if (housesVal > 0) demoPills.push(`<span class="hc-pill">${mu.housesLbl(yr)}: <strong>${formatNum(housesVal, state.lang)}</strong></span>`);
    if (hhVal > 0) demoPills.push(`<span class="hc-pill">${mu.householdsLbl('1919')}: <strong>${formatNum(hhVal, state.lang)}</strong></span>`);
    if (maleVal > 0) demoPills.push(`<span class="hc-pill">${mu.maleLbl}: <strong>${formatNum(maleVal, state.lang)}</strong></span>`);
    if (femVal > 0) demoPills.push(`<span class="hc-pill">${mu.femaleLbl}: <strong>${formatNum(femVal, state.lang)}</strong></span>`);
    if (yr === '1941' && loc.total_1930 > 0) {
      demoPills.push(`<span class="hc-pill">1930: <strong>${formatNum(loc.total_1930, state.lang)}</strong></span>`);
    }
    if (demoPills.length === 0 && loc.density_1910_km2) {
      demoPills.push(`<span class="hc-pill">${t.density}: <strong>${formatNum(loc.density_1910_km2, state.lang)} ${t.densityUnit}</strong></span>`);
    }
    pillsBox.innerHTML = demoPills.join('');
    chartTitle = mu.inspLongChartTitle;
  } else {
    const sliceTheme = thm === 'comparison' ? 'ethnographic' : thm;
    const sliceYr = (yr === '1910' && thm === 'comparison') ? '1910' : yr;
    const sliceDenom = getEffectivePopForYear(loc, sliceYr, state.expandSuburbs) || 1;
    const palette = getActivePaletteForState(sliceYr, sliceTheme);
    const byKey = Object.fromEntries(palette.map((g) => [g.key, g]));
    const slices = getSlicesForYearAndTheme(loc, sliceYr, sliceTheme, state.expandSuburbs)
      .map((s) => ({ ...s, meta: byKey[s.key] || ETHNIC_GROUPS.find((g) => g.key === s.key) }))
      .filter((s) => s.val > 0 && s.meta)
      .sort((a, b) => b.val - a.val);

    pillsBox.innerHTML = slices.map((s) => {
      const share = ((s.val / Math.max(1, sliceDenom)) * 100).toFixed(1);
      return `<span class="hc-pill"><span class="eth-dot" style="background:${s.color};width:8px;height:8px"></span>${s.meta[state.lang] || s.meta.ro}: <strong>${formatNum(s.val, state.lang)}</strong> (${share}%)</span>`;
    }).join('');

    if (thm === 'umgangssprache') {
      chartTitle = yr === '1900' ? t.chartLang1900 : mu.classicColorLangYr(yr);
    } else if (thm === 'confession') {
      chartTitle = yr === '1900' ? t.chartConf1900 : mu.classicColorConfYr(yr);
    } else {
      const baseYr = yr === '1910' ? '1900' : yr;
      chartTitle = baseYr === '1900' ? t.chartEthCompare : mu.cmpWith1910(baseYr);
    }
  }

  document.getElementById('hc-chart-title').textContent = chartTitle;
  document.getElementById('hc-history').textContent = getLocHistory(loc);

  card.hidden = false;
  const hoverKey = `${loc.id}:${yr}:${thm}:${state.lang}:${state.expandSuburbs}`;
  if (state.hoveredLocalityId !== hoverKey) {
    state.hoveredLocalityId = hoverKey;
    if (hoverChartInst) {
      hoverChartInst.destroy();
      hoverChartInst = null;
    }
    const hcBox = document.getElementById('hc-uplot');
    if (isMissingYr || isPopOnlyYr || thm === 'population' || (thm === 'comparison' && isPopOnlyYr)) {
      hoverChartInst = renderLocalityLongitudinalChart(hcBox, loc, {
        lang: state.lang,
        width: 316,
        height: 142,
        expandSuburbs: state.expandSuburbs,
      });
    } else if (thm === 'umgangssprache') {
      hoverChartInst = renderMethodologyChart(hcBox, loc, {
        lang: state.lang,
        year: yr,
        width: 316,
        height: 142,
        expandSuburbs: state.expandSuburbs,
      });
    } else if (thm === 'confession') {
      hoverChartInst = renderConfession1900Chart(hcBox, loc, {
        lang: state.lang,
        year: yr,
        width: 316,
        height: 142,
        expandSuburbs: state.expandSuburbs,
      });
    } else {
      hoverChartInst = renderLocalityComparisonChart(hcBox, loc, {
        lang: state.lang,
        baseYear: yr === '1910' ? '1900' : yr,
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
  const mu = MULTI_YEAR_UI[state.lang] || MULTI_YEAR_UI.ro;
  const yr = state.censusYear;
  const thm = state.theme;
  const regime = getAdminRegimeForYear(yr);
  const isPopOnlyYr = yr === '1869' || yr === '1919' || yr === '1941';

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
  const distTxt = getLocDistrict(loc, state.lang, yr);
  const subUnitSuffix = regime === 'pre1893' && loc.court_pre1893
    ? ` · Jud. ${loc.court_pre1893}`
    : (regime === 'interwar' && loc.plasa_1930 ? ` · Plasa ${loc.plasa_1930}` : '');
  document.getElementById('insp-district-badge').textContent = `${t.districtPrefix}: ${distTxt}${subUnitSuffix}`;

  const inspPrimary = getLocalizedLocalityName(loc, state.lang);
  const inspModern = cleanModernRoName(loc);
  const clean1910Insp = loc.name_1910_ro.replace(/\s*\([^)]*\)/g, '').trim();
  const inspSubName = state.lang === 'ro' ? inspModern : (inspPrimary !== clean1910Insp && inspPrimary !== loc.name_1910_ro ? loc.name_1910_ro : inspModern);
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

  const inspNoteEl = document.getElementById('insp-status-note');
  const noteTxt = getLocalityHistoricalNote(loc, yr, state.lang, true);
  if (inspNoteEl) {
    inspNoteEl.hidden = !noteTxt;
    inspNoteEl.textContent = noteTxt;
  }

  const p1910 = loc.total_1910;
  const pYr = getEffectivePopForYear(loc, yr, true);
  const isMissingYr = (yr === '1880' && !loc.has_1880)
    || (yr === '1869' && !loc.has_1869)
    || (yr === '1930' && !loc.has_1930)
    || (yr === '1941' && !loc.has_1941);
  const diffSign = loc.pop_diff_1900_1910 >= 0 ? '+' : '';

  // Populate Mobile Peek Summary Bar
  const peekSummaryEl = document.getElementById('insp-peek-summary');
  const peekPillsEl = document.getElementById('insp-mobile-pills');
  if (peekSummaryEl) {
    if (yr === '1910' || yr === '1900') {
      const peekPop = yr === '1900' ? loc.total_1900 : loc.total_1910;
      peekSummaryEl.innerHTML = `
        <span><strong>${yr}:</strong> ${formatNum(peekPop, state.lang)} ${t.locShort}</span>
        <span class="${loc.pop_diff_1900_1910 >= 0 ? 'is-pos' : 'is-neg'}">${diffSign}${loc.pop_pct_change_1900_1910}% (1900→1910)</span>
      `;
    } else if (isMissingYr || pYr <= 0) {
      peekSummaryEl.innerHTML = `
        <span><strong>${yr}:</strong> —</span>
        <span>1910: ${formatNum(p1910, state.lang)} ${t.locShort}</span>
      `;
    } else {
      const isPost = Number(yr) > 1910;
      const pct = isPost
        ? (p1910 > 0 ? (((pYr - p1910) / p1910) * 100).toFixed(1) : '0.0')
        : (((p1910 - pYr) / pYr) * 100).toFixed(1);
      const sgn = Number(pct) >= 0 ? '+' : '';
      const spanLbl = isPost ? `1910→${yr}` : `${yr}→1910`;
      peekSummaryEl.innerHTML = `
        <span><strong>${yr}:</strong> ${formatNum(pYr, state.lang)} ${t.locShort}</span>
        <span class="${Number(pct) >= 0 ? 'is-pos' : 'is-neg'}">${sgn}${pct}% (${spanLbl})</span>
      `;
    }
  }
  if (peekPillsEl) {
    if (isMissingYr || isPopOnlyYr || thm === 'population') {
      const hs = loc[`houses_${yr}`] || 0;
      peekPillsEl.innerHTML = hs > 0
        ? `<span class="hc-pill">${mu.housesLbl(yr)}: <strong>${formatNum(hs, state.lang)}</strong></span>`
        : '';
    } else {
      const sliceThm = thm === 'comparison' ? 'ethnographic' : thm;
      const palette = getActivePaletteForState(yr, sliceThm);
      const byKey = Object.fromEntries(palette.map((g) => [g.key, g]));
      const topPeek = getSlicesForYearAndTheme(loc, yr, sliceThm, true)
        .map((s) => ({ ...s, meta: byKey[s.key] }))
        .filter((s) => s.val > 0 && s.meta)
        .sort((a, b) => b.val - a.val)
        .slice(0, 4);
      const denom = Math.max(1, pYr || p1910);
      peekPillsEl.innerHTML = topPeek.map((p) => {
        const sh = ((p.val / denom) * 100).toFixed(1);
        return `<span class="hc-pill"><span class="eth-dot" style="background:${p.color};width:8px;height:8px"></span>${p.meta[state.lang] || p.meta.ro}: <strong>${sh}%</strong></span>`;
      }).join('');
    }
  }

  if (yr === '1910' || yr === '1900') {
    const p30 = loc.has_1930 && loc.total_1930 > 0 ? formatNum(loc.total_1930, state.lang) : '—';
    const p41 = loc.has_1941 && loc.total_1941 > 0 ? formatNum(loc.total_1941, state.lang) : '—';
    document.getElementById('insp-metrics').innerHTML = `
      <div class="insp-metric-card"><span>${t.pop1910}</span><strong>${formatNum(loc.total_1910, state.lang)}</strong></div>
      <div class="insp-metric-card"><span>${t.pop1900}</span><strong>${formatNum(loc.total_1900, state.lang)}</strong></div>
      <div class="insp-metric-card"><span>${t.deltaDecade}</span><strong>${diffSign}${loc.pop_pct_change_1900_1910}% (${diffSign}${formatNum(loc.pop_diff_1900_1910, state.lang)})</strong></div>
      <div class="insp-metric-card"><span>1930 / 1941</span><strong>${p30} / ${p41}</strong></div>
      <div class="insp-metric-card"><span>${t.density}</span><strong>${loc.density_1910_km2 ? `${formatNum(loc.density_1910_km2, state.lang)} ${t.densityUnit}` : '—'}</strong></div>
      <div class="insp-metric-card"><span>${t.houses1900}</span><strong>${loc.houses_1900 ? formatNum(loc.houses_1900, state.lang) : '—'}</strong></div>
    `;
  } else {
    const isPost = Number(yr) > 1910;
    const diffYr = (!isMissingYr && pYr > 0) ? (isPost ? (pYr - p1910) : (p1910 - pYr)) : null;
    const pctYr = diffYr !== null
      ? (isPost ? (p1910 > 0 ? (((pYr - p1910) / p1910) * 100).toFixed(1) : null) : (((p1910 - pYr) / pYr) * 100).toFixed(1))
      : null;
    const sgnYr = diffYr !== null && diffYr >= 0 ? '+' : '';
    const spanLbl = isPost ? `Δ 1910→${yr}` : `Δ ${yr}→1910`;
    const hsYr = loc[`houses_${yr}`] || 0;
    const mYr = loc[`male_${yr}`] || 0;
    const fYr = loc[`female_${yr}`] || 0;
    const fifthCard = yr === '1919' && loc.households_1919 > 0
      ? `<div class="insp-metric-card"><span>${mu.householdsLbl('1919')}</span><strong>${formatNum(loc.households_1919, state.lang)}</strong></div>`
      : (yr === '1941' && loc.total_1930 > 0
        ? `<div class="insp-metric-card"><span>${mu.popLbl('1930')}</span><strong>${formatNum(loc.total_1930, state.lang)}</strong></div>`
        : `<div class="insp-metric-card"><span>${mu.maleLbl} / ${mu.femaleLbl}</span><strong>${mYr > 0 || fYr > 0 ? `${formatNum(mYr, state.lang)} / ${formatNum(fYr, state.lang)}` : '—'}</strong></div>`);
    document.getElementById('insp-metrics').innerHTML = `
      <div class="insp-metric-card"><span>${mu.popLbl(yr)}</span><strong>${isMissingYr ? '—' : formatNum(pYr, state.lang)}</strong></div>
      <div class="insp-metric-card"><span>${t.pop1910}</span><strong>${formatNum(p1910, state.lang)}</strong></div>
      <div class="insp-metric-card"><span>${spanLbl}</span><strong>${pctYr !== null ? `${sgnYr}${pctYr}% (${sgnYr}${formatNum(diffYr, state.lang)})` : '—'}</strong></div>
      <div class="insp-metric-card"><span>${mu.housesLbl(yr)}</span><strong>${hsYr > 0 ? formatNum(hsYr, state.lang) : '—'}</strong></div>
      ${fifthCard}
      <div class="insp-metric-card"><span>${t.areaHa}</span><strong>${loc.area_ha ? `${formatNum(loc.area_ha, state.lang)} ha` : '—'}</strong></div>
    `;
  }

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

  if (inspLongChart) { inspLongChart.destroy(); inspLongChart = null; }
  if (inspDecadeChart) { inspDecadeChart.destroy(); inspDecadeChart = null; }
  if (inspMethodChart) { inspMethodChart.destroy(); inspMethodChart = null; }

  const secTitle0 = document.getElementById('insp-sec-title-0');
  const secTitle1 = document.getElementById('insp-sec-title-1');
  const secTitle2 = document.getElementById('insp-sec-title-2');
  const chartW = Math.max(252, Math.min(356, (insp.clientWidth || Math.min(window.innerWidth - 16, 392)) - 30));

  if (secTitle0) secTitle0.textContent = mu.inspLongChartTitle;
  inspLongChart = renderLocalityLongitudinalChart(document.getElementById('insp-chart-longitudinal'), loc, {
    lang: state.lang,
    width: chartW,
    height: 146,
    expandSuburbs: true,
  });

  const chartYr = (isPopOnlyYr || isMissingYr) ? (loc.has_1930 ? '1930' : '1900') : yr;
  const baseCmpYr = chartYr === '1910' ? '1900' : chartYr;

  if (thm === 'confession' && ['1900', '1890', '1880'].includes(chartYr)) {
    secTitle1.textContent = chartYr === '1900' ? t.chartConf1900 : mu.classicColorConfYr(chartYr);
    secTitle2.textContent = baseCmpYr === '1900' ? t.inspSecEthEvolution : mu.cmpWith1910(baseCmpYr);
    inspDecadeChart = renderConfession1900Chart(document.getElementById('insp-chart-decade'), loc, {
      lang: state.lang,
      year: chartYr,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
    inspMethodChart = renderLocalityComparisonChart(document.getElementById('insp-chart-method'), loc, {
      lang: state.lang,
      baseYear: baseCmpYr,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
  } else if (thm === 'umgangssprache' && ['1930', '1910', '1900', '1890', '1880'].includes(chartYr)) {
    secTitle1.textContent = chartYr === '1900' ? t.chartLang1900 : mu.classicColorLangYr(chartYr);
    secTitle2.textContent = baseCmpYr === '1900' ? t.inspSecEthEvolution : mu.cmpWith1910(baseCmpYr);
    inspDecadeChart = renderMethodologyChart(document.getElementById('insp-chart-decade'), loc, {
      lang: state.lang,
      year: chartYr,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
    inspMethodChart = renderLocalityComparisonChart(document.getElementById('insp-chart-method'), loc, {
      lang: state.lang,
      baseYear: baseCmpYr,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
  } else {
    secTitle1.textContent = baseCmpYr === '1900' ? t.inspSecEthEvolution : mu.cmpWith1910(baseCmpYr);
    secTitle2.textContent = chartYr === '1900' ? t.chartLang1900 : mu.classicColorLangYr(chartYr);
    inspDecadeChart = renderLocalityComparisonChart(document.getElementById('insp-chart-decade'), loc, {
      lang: state.lang,
      baseYear: baseCmpYr,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
    inspMethodChart = renderMethodologyChart(document.getElementById('insp-chart-method'), loc, {
      lang: state.lang,
      year: chartYr,
      width: chartW,
      height: 156,
      expandSuburbs: true,
    });
  }

  // Detailed numeric table inside inspector (adapts to Confession / Language / 8-Census Summary / 1930 Neam / Ethnographic!)
  if (isPopOnlyYr || thm === 'population' || isMissingYr) {
    const censusRows = ['1869', '1880', '1890', '1900', '1910', '1919', '1930', '1941'].map((cy) => {
      const miss = (cy === '1880' && !loc.has_1880)
        || (cy === '1869' && !loc.has_1869)
        || (cy === '1930' && !loc.has_1930)
        || (cy === '1941' && !loc.has_1941);
      const tot = miss ? null : getEffectivePopForYear(loc, cy, true);
      const hs = miss ? null : (loc[`houses_${cy}`] || null);
      const m = miss ? null : (loc[`male_${cy}`] || null);
      const f = miss ? null : (loc[`female_${cy}`] || null);
      return `
        <tr${cy === yr ? ' style="background:rgba(184,55,40,0.07);font-weight:700"' : ''}>
          <td><strong>${cy}</strong></td>
          <td style="font-family:var(--font-mono)">${hs ? formatNum(hs, state.lang) : '—'}</td>
          <td style="font-family:var(--font-mono)">${m ? formatNum(m, state.lang) : '—'}</td>
          <td style="font-family:var(--font-mono)">${f ? formatNum(f, state.lang) : '—'}</td>
          <td style="font-family:var(--font-mono)"><strong>${tot ? formatNum(tot, state.lang) : '—'}</strong></td>
        </tr>
      `;
    }).join('');
    const yrColHdr = ({ ro: 'An', de: 'Jahr', en: 'Year', pl: 'Rok', uk: 'Рік', hu: 'Év', he: 'שנה' })[state.lang] || 'An';
    const hsColHdr = ({ ro: 'Clăd./Case', de: 'Geb./Häus.', en: 'Bldgs/Hs.', pl: 'Bud./Domy', uk: 'Буд.', hu: 'Ép./Ház', he: 'מבנים/בתים' })[state.lang] || 'Case';
    const totColHdr = ({ ro: 'Populație', de: 'Bevölk.', en: 'Pop.', pl: 'Ludność', uk: 'Насел.', hu: 'Népesség', he: 'אוכ׳' })[state.lang] || 'Total';
    document.getElementById('insp-breakdown-table').innerHTML = `
      <table class="insp-mini-table">
        <thead>
          <tr><th>${yrColHdr}</th><th>${hsColHdr}</th><th>${mu.maleLbl}</th><th>${mu.femaleLbl}</th><th>${totColHdr}</th></tr>
        </thead>
        <tbody>${censusRows}</tbody>
      </table>
    `;
  } else if (thm === 'confession') {
    const palette = getActivePaletteForState(yr, 'confession');
    const byKey = Object.fromEntries(palette.map((g) => [g.key, g]));
    const denom = Math.max(1, pYr || 1);
    const confRows = getSlicesForYearAndTheme(loc, yr, 'confession', true)
      .filter((s) => s.val > 0 && byKey[s.key])
      .map((s) => {
        const g = byKey[s.key];
        const pct = ((s.val / denom) * 100).toFixed(1);
        return `
          <tr>
            <td><span class="eth-dot" style="display:inline-block;background:${g.color};width:9px;height:9px;margin-right:5px"></span>${g[state.lang] || g.ro}</td>
            <td><strong>${formatNum(s.val, state.lang)}</strong></td>
            <td>${pct}%</td>
          </tr>
        `;
      }).join('');
    document.getElementById('insp-breakdown-table').innerHTML = `
      <table class="insp-mini-table">
        <thead>
          <tr><th>${yr === '1900' ? t.tblColConf1900 : `${t.modLegColors} (${yr})`}</th><th>${t.tblColBelievers}</th><th>% (${yr})</th></tr>
        </thead>
        <tbody>${confRows}</tbody>
      </table>
    `;
  } else if (thm === 'umgangssprache') {
    const palette = getActivePaletteForState(yr, 'umgangssprache');
    const byKey = Object.fromEntries(palette.map((g) => [g.key, g]));
    const denom = Math.max(1, pYr || 1);
    const lngRows = getSlicesForYearAndTheme(loc, yr, 'umgangssprache', true)
      .filter((s) => s.val > 0 && byKey[s.key])
      .map((s) => {
        const g = byKey[s.key];
        const pct = ((s.val / denom) * 100).toFixed(1);
        return `
          <tr>
            <td><span class="eth-dot" style="display:inline-block;background:${g.color};width:9px;height:9px;margin-right:5px"></span>${g[state.lang] || g.ro}</td>
            <td><strong>${formatNum(s.val, state.lang)}</strong></td>
            <td>${pct}%</td>
          </tr>
        `;
      }).join('');
    const lngColTitle = yr === '1930' ? `${mu.lang1930Lbl} (1930)` : (yr === '1900' ? t.tblColLang1900 : `${t.modLegColors} (${yr})`);
    document.getElementById('insp-breakdown-table').innerHTML = `
      <table class="insp-mini-table">
        <thead>
          <tr><th>${lngColTitle}</th><th>${t.tblColSpeakers}</th><th>% (${yr})</th></tr>
        </thead>
        <tbody>${lngRows}</tbody>
      </table>
    `;
  } else if (yr === '1930') {
    const denom30 = Math.max(1, pYr || 1);
    const rows30 = ETHNIC_1930_GROUPS.map((g) => {
      const v30 = loc[`${g.key}_1930`] || 0;
      const v10 = g.key === 'rusi' ? (loc.lipoveni_1910 || 0) : (g.key === 'romi' ? 0 : (loc[`${g.key}_1910`] || 0));
      if (v30 === 0 && v10 === 0) return '';
      const d = v30 - v10;
      const pct = ((v30 / denom30) * 100).toFixed(1);
      return `
        <tr>
          <td><span class="eth-dot" style="display:inline-block;background:${g.color};width:9px;height:9px;margin-right:5px"></span>${g[state.lang] || g.ro}</td>
          <td>${v10 > 0 || g.key !== 'romi' ? formatNum(v10, state.lang) : '—'}</td>
          <td><strong>${formatNum(v30, state.lang)}</strong></td>
          <td>${pct}%</td>
          <td style="color:${d >= 0 ? '#15803d' : '#b91c1c'}">${g.key === 'romi' ? '—' : `${d >= 0 ? '+' : ''}${formatNum(d, state.lang)}`}</td>
        </tr>
      `;
    }).join('');
    document.getElementById('insp-breakdown-table').innerHTML = `
      <table class="insp-mini-table">
        <thead>
          <tr><th>${mu.eth1930Lbl}</th><th>1910</th><th>1930</th><th>% (1930)</th><th>Δ</th></tr>
        </thead>
        <tbody>${rows30}</tbody>
      </table>
    `;
  } else {
    const baseTblYr = (yr === '1890' || yr === '1880') ? yr : '1900';
    const pal = baseTblYr === '1880' ? ETHNIC_1880_GROUPS : ETHNIC_GROUPS;
    const rowsHtml = pal.map((g) => {
      const vBase = loc[`${g.key}_${baseTblYr}`] || 0;
      const v10 = baseTblYr === '1880' && g.key === 'altii'
        ? ((loc.poloni_1910 || 0) + (loc.maghiari_1910 || 0) + (loc.lipoveni_1910 || 0) + (loc.altii_1910 || 0))
        : (loc[`${g.key}_1910`] || 0);
      if (vBase === 0 && v10 === 0) return '';
      const d = v10 - vBase;
      const pct = ((v10 / Math.max(1, loc.total_1910)) * 100).toFixed(1);
      return `
        <tr>
          <td><span class="eth-dot" style="display:inline-block;background:${g.color};width:9px;height:9px;margin-right:5px"></span>${g[state.lang] || g.ro}</td>
          <td>${formatNum(vBase, state.lang)}</td>
          <td><strong>${formatNum(v10, state.lang)}</strong></td>
          <td>${pct}%</td>
          <td style="color:${d >= 0 ? '#15803d' : '#b91c1c'}">${d >= 0 ? '+' : ''}${formatNum(d, state.lang)}</td>
        </tr>
      `;
    }).join('');

    document.getElementById('insp-breakdown-table').innerHTML = `
      <table class="insp-mini-table">
        <thead>
          <tr><th>${t.tblColEthnic}</th><th>${baseTblYr}</th><th>1910</th><th>${t.tblColShare1910}</th><th>Δ</th></tr>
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
        if (state.tourActive) {
          const hitIdx = state.tourList.findIndex((l) => l.id === loc.id);
          if (hitIdx >= 0) {
            navigateToTourIndex(hitIdx);
            return;
          }
        }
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

  const crownBox = document.getElementById('overview-crownland-chart');
  if (crownBox && crownBox.clientWidth > 0 && historicalSeries?.crownland) {
    if (crownlandChartInst) {
      crownlandChartInst.destroy();
      crownlandChartInst = null;
    }
    crownlandChartInst = renderCrownlandEvolutionChart(crownBox, historicalSeries.crownland, {
      lang: state.lang,
      width: Math.min(960, Math.max(256, crownBox.clientWidth - 12)),
      height: window.innerWidth < 600 ? 195 : 220,
    });
  }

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
  const mu = MULTI_YEAR_UI[state.lang] || MULTI_YEAR_UI.ro;
  const tot1910 = localities.reduce((s, l) => s + l.total_1910, 0);
  const tot1900 = localities.reduce((s, l) => s + l.total_1900, 0);
  const tot1869 = historicalSeries?.crownland?.find((c) => c.year === 1869)?.total
    || localities.reduce((s, l) => s + (l.total_1869 || 0), 0);
  const roPop1910 = localities.filter((l) => l.country_today === 'RO').reduce((s, l) => s + l.total_1910, 0);
  const uaPop1910 = tot1910 - roPop1910;

  if (crownlandChartInst) {
    crownlandChartInst.destroy();
    crownlandChartInst = null;
  }
  if (overviewChartInst) {
    overviewChartInst.destroy();
    overviewChartInst = null;
  }

  const c1880 = historicalSeries?.crownland?.find((c) => c.year === 1880) || null;
  const c1930 = historicalSeries?.crownland?.find((c) => c.year === 1930) || null;
  const c1941 = historicalSeries?.crownland?.find((c) => c.year === 1941) || null;
  const tot1930 = c1930?.total || localities.reduce((s, l) => s + (l.total_1930 || 0), 0);
  const tot1941 = c1941?.total || localities.reduce((s, l) => s + (l.total_1941 || 0), 0);
  const nameKeyDist = ({ ro: 'name_ro', de: 'name_de', en: 'name_en', pl: 'name_pl', uk: 'name_uk', hu: 'name_hu', he: 'name_he' })[state.lang] || 'name_ro';
  const sortedPre1893 = [...districtsPre1893].sort((a, b) => b.total_1890 - a.total_1890);
  const sortedInterwar = [...districtsInterwar].sort((a, b) => b.total_1930 - a.total_1930);

  dash.innerHTML = `
    <div class="compare-grid">
      <div class="stat-card">
        <div class="stat-card-lbl">${t.dashCard1Lbl}</div>
        <div class="stat-card-val">${formatNum(tot1910, state.lang)}</div>
        <div class="stat-card-sub">${t.dashCard1Sub}</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-lbl">${mu.dashCard1930Lbl}</div>
        <div class="stat-card-val">${formatNum(tot1930, state.lang)}</div>
        <div class="stat-card-sub">${mu.dashCard1930Sub}</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-lbl">${mu.dashCard1941Lbl}</div>
        <div class="stat-card-val">${formatNum(tot1941, state.lang)}</div>
        <div class="stat-card-sub">${mu.dashCard1941Sub}</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-lbl">${mu.dashCard1869Lbl}</div>
        <div class="stat-card-val">${formatNum(tot1869, state.lang)}</div>
        <div class="stat-card-sub">${mu.dashCard1869Sub}</div>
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
      <h2>${mu.dashLongChartTitle}</h2>
      <div id="overview-crownland-chart"></div>
    </div>

    <div class="chart-card">
      <h2>${t.dashDistChartTitle}</h2>
      <div id="overview-districts-chart"></div>
    </div>

    <div class="chart-card">
      <h2>${mu.dashEthMultiTitle}</h2>
      <table class="insp-mini-table" style="font-size:0.82rem">
        <thead>
          <tr>
            <th>${t.dashColGroup}</th>
            <th>1880*</th>
            <th>1890</th>
            <th>1900</th>
            <th>1910</th>
            <th>1930**</th>
            <th>${t.dashColShare}</th>
          </tr>
        </thead>
        <tbody>
          ${ETHNIC_GROUPS.map((g) => {
            const s90 = localities.reduce((a, l) => a + (l[`${g.key}_1890`] || 0), 0);
            const s00 = localities.reduce((a, l) => a + (l[`${g.key}_1900`] || 0), 0);
            const s10 = localities.reduce((a, l) => a + (l[`${g.key}_1910`] || 0), 0);
            let txt80 = '—';
            if (c1880) {
              if (g.key === 'romani') txt80 = formatNum(c1880.romani, state.lang);
              else if (g.key === 'ruteni') txt80 = `${formatNum(c1880.ruteni_all, state.lang)}*`;
              else if (g.key === 'evrei') txt80 = formatNum(c1880.evrei, state.lang);
              else if (g.key === 'germani') txt80 = formatNum(c1880.germani, state.lang);
              else if (g.key === 'poloni') txt80 = `${formatNum(c1880.altii_pol_mag, state.lang)}*`;
            }
            let txt30 = '—';
            if (c1930) {
              if (g.key === 'lipoveni') txt30 = `${formatNum(c1930.rusi, state.lang)}**`;
              else if (g.key === 'altii') txt30 = `${formatNum((c1930.romi || 0) + (c1930.altii || 0), state.lang)}**`;
              else if (c1930[g.key] !== undefined) txt30 = formatNum(c1930[g.key], state.lang);
            }
            const share = ((s10 / tot1910) * 100).toFixed(2);
            return `
              <tr>
                <td><span class="eth-dot" style="display:inline-block;background:${g.color};margin-right:6px"></span><strong>${g[state.lang]}</strong></td>
                <td style="font-family:var(--font-mono)">${txt80}</td>
                <td style="font-family:var(--font-mono)">${formatNum(s90, state.lang)}</td>
                <td style="font-family:var(--font-mono)">${formatNum(s00, state.lang)}</td>
                <td style="font-family:var(--font-mono)"><strong>${formatNum(s10, state.lang)}</strong></td>
                <td style="font-family:var(--font-mono)">${txt30}</td>
                <td style="font-family:var(--font-mono)">${share}%</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
      <p style="margin:8px 0 0;font-size:0.74rem;color:var(--ink-muted)">* 1880 (<em>Landes-Summarium</em>, p. 26): rutenii și huțanii apar cumulați (239.690), iar polonii, maghiarii și cehii/armenii la „Alte limbi” (33.156).<br/>** 1930 (<em>Vol. II Partea 1</em>, 5 județe = ${formatNum(tot1930, state.lang)} loc.): neam liber declarat; rubrica „Ruși” (${c1930 ? formatNum(c1930.rusi, state.lang) : '—'}) include lipovenii, romii (${c1930 ? formatNum(c1930.romi, state.lang) : '—'}) sunt recenzați distinct, iar huțanii reflectă doar autodeclararea.</p>
    </div>

    ${sortedInterwar.length > 0 ? `
      <div class="chart-card">
        <h2>${mu.dashInterwarDistTitle}</h2>
        <table class="insp-mini-table" style="font-size:0.82rem">
          <thead>
            <tr>
              <th>${t.thDistrict} (1925–1941)</th>
              <th>1930</th>
              <th>1941</th>
              <th>${mu.thHousesYr('1941')}</th>
              <th>Δ 1930→1941</th>
            </tr>
          </thead>
          <tbody>
            ${sortedInterwar.map((d) => {
              const diff = d.total_1941 - d.total_1930;
              const pct = d.total_1930 > 0 ? (((d.total_1941 - d.total_1930) / d.total_1930) * 100).toFixed(1) : '0.0';
              return `
                <tr>
                  <td><strong>${d[nameKeyDist] || d.name_ro}</strong></td>
                  <td style="font-family:var(--font-mono)">${formatNum(d.total_1930, state.lang)}</td>
                  <td style="font-family:var(--font-mono)"><strong>${formatNum(d.total_1941, state.lang)}</strong></td>
                  <td style="font-family:var(--font-mono)">${formatNum(d.houses_1941, state.lang)}</td>
                  <td style="font-family:var(--font-mono);color:${diff >= 0 ? '#15803d' : '#b91c1c'}">${diff >= 0 ? '+' : ''}${pct}% (${diff >= 0 ? '+' : ''}${formatNum(diff, state.lang)})</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    ` : ''}

    ${sortedPre1893.length > 0 ? `
      <div class="chart-card">
        <h2>${mu.dashPre1893DistTitle}</h2>
        <table class="insp-mini-table" style="font-size:0.82rem">
          <thead>
            <tr>
              <th>${t.thDistrict} (pre-1893)</th>
              <th>1869</th>
              <th>1880</th>
              <th>1890</th>
              <th>Δ 1869→1890</th>
            </tr>
          </thead>
          <tbody>
            ${sortedPre1893.map((d) => {
              const diff = d.total_1890 - d.total_1869;
              const pct = d.total_1869 > 0 ? (((d.total_1890 - d.total_1869) / d.total_1869) * 100).toFixed(1) : '0.0';
              return `
                <tr>
                  <td><strong>${d[nameKeyDist] || d.name_ro}</strong></td>
                  <td style="font-family:var(--font-mono)">${formatNum(d.total_1869, state.lang)}</td>
                  <td style="font-family:var(--font-mono)">${formatNum(d.total_1880, state.lang)}</td>
                  <td style="font-family:var(--font-mono)"><strong>${formatNum(d.total_1890, state.lang)}</strong></td>
                  <td style="font-family:var(--font-mono);color:${diff >= 0 ? '#15803d' : '#b91c1c'}">${diff >= 0 ? '+' : ''}${pct}% (${diff >= 0 ? '+' : ''}${formatNum(diff, state.lang)})</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    ` : ''}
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

const MAX_TABLE_COLS = 19;

function getLocalityPopForYear(loc, yr) {
  switch (String(yr)) {
    case '1941': return loc.has_1941 ? loc.total_1941 : null;
    case '1930': return loc.has_1930 ? loc.total_1930 : null;
    case '1919': return loc.has_1919 ? loc.total_1919 : null;
    case '1910': return loc.total_1910;
    case '1900': return loc.total_1900;
    case '1890': return loc.total_1890;
    case '1880': return loc.has_1880 ? loc.total_1880 : null;
    case '1869': return loc.has_1869 ? loc.total_1869 : null;
    default: return null;
  }
}

function buildTableColumnsSchema(yr, cmpYr, lang) {
  const t = I18N[lang] || I18N.ro;
  const mu = MULTI_YEAR_UI[lang] || MULTI_YEAR_UI.ro;
  const regime = getAdminRegimeForYear(yr);
  const adminLbl = regime === 'interwar'
    ? mu.thCountyInterwar
    : (yr === '1919' ? mu.thDistrict1919 : t.thDistrict);
  const popLbl = yr === '1910' ? t.thPop1910 : (yr === '1900' ? t.thPop1900 : mu.thPopYr(yr));

  const cols = [
    { key: 'locality', type: 'text', label: t.thLocality },
    { key: 'district', type: 'text', label: adminLbl },
    { key: 'country', type: 'text', label: t.thCountry },
    {
      key: 'pop',
      type: 'number',
      label: popLbl,
      isPrimaryPop: true,
      get: (l) => getLocalityPopForYear(l, yr),
    },
  ];

  const hasCmp = Boolean(cmpYr && cmpYr !== 'none' && cmpYr !== yr && CENSUS_YEARS.some((y) => y.id === cmpYr));
  if (hasCmp) {
    const olderYr = Number(yr) < Number(cmpYr) ? yr : cmpYr;
    const newerYr = Number(yr) < Number(cmpYr) ? cmpYr : yr;
    const cmpPopLbl = cmpYr === '1910' ? t.thPop1910 : (cmpYr === '1900' ? t.thPop1900 : mu.thPopYr(cmpYr));
    cols.push(
      {
        key: 'cmp_pop',
        type: 'number',
        label: cmpPopLbl,
        isCompareCol: true,
        get: (l) => getLocalityPopForYear(l, cmpYr),
      },
      {
        key: 'cmp_diff',
        type: 'number',
        label: mu.thDeltaAbs(olderYr, newerYr),
        isCompareCol: true,
        isSignedDiff: true,
        olderYr,
        newerYr,
        get: (l) => {
          const pOld = getLocalityPopForYear(l, olderYr);
          const pNew = getLocalityPopForYear(l, newerYr);
          return pOld !== null && pNew !== null ? (pNew - pOld) : null;
        },
      },
      {
        key: 'cmp_pct',
        type: 'number',
        label: mu.thDeltaPct(olderYr, newerYr),
        isCompareCol: true,
        isSignedPct: true,
        olderYr,
        newerYr,
        get: (l) => {
          const pOld = getLocalityPopForYear(l, olderYr);
          const pNew = getLocalityPopForYear(l, newerYr);
          return pOld !== null && pOld > 0 && pNew !== null
            ? Number((((pNew - pOld) / pOld) * 100).toFixed(1))
            : null;
        },
      },
    );
  }

  let extra = [];
  if (yr === '1941') {
    extra = [
      { key: 'houses', type: 'number', label: mu.thBuildingsLbl, get: (l) => (l.has_1941 ? l.houses_1941 : null) },
    ];
  } else if (yr === '1930') {
    extra = [
      { key: 'romani', type: 'number', label: t.thRomani, get: (l) => (l.has_eth_1930 ? l.romani_1930 : null) },
      { key: 'ruteni', type: 'number', label: t.thRuteni, get: (l) => (l.has_eth_1930 ? l.ruteni_1930 : null) },
      { key: 'hutani', type: 'number', label: t.thHutani, get: (l) => (l.has_eth_1930 ? l.hutani_1930 : null) },
      { key: 'evrei', type: 'number', label: t.thEvrei, get: (l) => (l.has_eth_1930 ? l.evrei_1930 : null) },
      { key: 'germani', type: 'number', label: t.thGermani, get: (l) => (l.has_eth_1930 ? l.germani_1930 : null) },
      { key: 'poloni', type: 'number', label: t.thPoloni, get: (l) => (l.has_eth_1930 ? l.poloni_1930 : null) },
      { key: 'rusi', type: 'number', label: mu.thRusi1930, get: (l) => (l.has_eth_1930 ? l.rusi_1930 : null) },
      { key: 'maghiari', type: 'number', label: mu.thMaghiari, get: (l) => (l.has_eth_1930 ? l.maghiari_1930 : null) },
      { key: 'romi', type: 'number', label: mu.thRomi1930, get: (l) => (l.has_eth_1930 ? l.romi_1930 : null) },
      { key: 'altii', type: 'number', label: mu.thAltii, get: (l) => (l.has_eth_1930 ? l.altii_1930 : null) },
    ];
  } else if (yr === '1919') {
    extra = [
      { key: 'houses', type: 'number', label: mu.thBuildingsLbl, get: (l) => (l.has_1919 ? l.houses_1919 : null) },
      { key: 'households', type: 'number', label: mu.thHouseholdsShort, get: (l) => (l.has_1919 ? l.households_1919 : null) },
      { key: 'male', type: 'number', label: mu.maleLbl, get: (l) => (l.has_1919 ? l.male_1919 : null) },
      { key: 'female', type: 'number', label: mu.femaleLbl, get: (l) => (l.has_1919 ? l.female_1919 : null) },
    ];
  } else if (yr === '1910') {
    extra = [
      { key: 'romani', type: 'number', label: t.thRomani, get: (l) => l.romani_1910 },
      { key: 'ruteni', type: 'number', label: t.thRuteni, get: (l) => l.ruteni_1910 },
      { key: 'hutani', type: 'number', label: t.thHutani, get: (l) => l.hutani_1910 },
      { key: 'evrei', type: 'number', label: t.thEvrei, get: (l) => l.evrei_1910 },
      { key: 'germani', type: 'number', label: t.thGermani, get: (l) => l.germani_1910 },
      { key: 'poloni', type: 'number', label: t.thPoloni, get: (l) => l.poloni_1910 },
      { key: 'maghiari', type: 'number', label: mu.thMaghiari, get: (l) => l.maghiari_1910 },
      { key: 'lipoveni', type: 'number', label: mu.thLipoveni, get: (l) => l.lipoveni_1910 },
      { key: 'altii', type: 'number', label: mu.thAltii, get: (l) => l.altii_1910 },
    ];
  } else if (yr === '1900') {
    extra = [
      { key: 'houses', type: 'number', label: mu.thHousesShort, get: (l) => l.houses_1900 },
      { key: 'romani', type: 'number', label: t.thRomani, get: (l) => l.romani_1900 },
      { key: 'ruteni', type: 'number', label: t.thRuteni, get: (l) => l.ruteni_1900 },
      { key: 'hutani', type: 'number', label: t.thHutani, get: (l) => l.hutani_1900 },
      { key: 'evrei', type: 'number', label: t.thEvrei, get: (l) => l.evrei_1900 },
      { key: 'germani', type: 'number', label: t.thGermani, get: (l) => l.germani_1900 },
      { key: 'poloni', type: 'number', label: t.thPoloni, get: (l) => l.poloni_1900 },
      { key: 'maghiari', type: 'number', label: mu.thMaghiari, get: (l) => l.maghiari_1900 },
      { key: 'lipoveni', type: 'number', label: mu.thLipoveni, get: (l) => l.lipoveni_1900 },
      { key: 'altii', type: 'number', label: mu.thAltii, get: (l) => l.altii_1900 },
    ];
  } else if (yr === '1890') {
    extra = [
      { key: 'houses', type: 'number', label: mu.thHousesShort, get: (l) => l.houses_1890 },
      { key: 'male', type: 'number', label: mu.maleLbl, get: (l) => l.male_1890 },
      { key: 'female', type: 'number', label: mu.femaleLbl, get: (l) => l.female_1890 },
      { key: 'romani', type: 'number', label: t.thRomani, get: (l) => (l.has_eth_1890 ? l.romani_1890 : null) },
      { key: 'ruteni', type: 'number', label: t.thRuteni, get: (l) => (l.has_eth_1890 ? l.ruteni_1890 : null) },
      { key: 'hutani', type: 'number', label: t.thHutani, get: (l) => (l.has_eth_1890 ? l.hutani_1890 : null) },
      { key: 'evrei', type: 'number', label: t.thEvrei, get: (l) => (l.has_eth_1890 ? l.evrei_1890 : null) },
      { key: 'germani', type: 'number', label: t.thGermani, get: (l) => (l.has_eth_1890 ? l.germani_1890 : null) },
      { key: 'poloni', type: 'number', label: t.thPoloni, get: (l) => (l.has_eth_1890 ? l.poloni_1890 : null) },
      { key: 'maghiari', type: 'number', label: mu.thMaghiari, get: (l) => (l.has_eth_1890 ? l.maghiari_1890 : null) },
      { key: 'lipoveni', type: 'number', label: mu.thLipoveni, get: (l) => (l.has_eth_1890 ? l.lipoveni_1890 : null) },
      { key: 'altii', type: 'number', label: mu.thAltii, get: (l) => (l.has_eth_1890 ? l.altii_1890 : null) },
    ];
  } else if (yr === '1880') {
    extra = [
      { key: 'houses', type: 'number', label: mu.thHousesShort, get: (l) => (l.has_1880 ? l.houses_1880 : null) },
      { key: 'male', type: 'number', label: mu.maleLbl, get: (l) => (l.has_1880 ? l.male_1880 : null) },
      { key: 'female', type: 'number', label: mu.femaleLbl, get: (l) => (l.has_1880 ? l.female_1880 : null) },
      { key: 'romani', type: 'number', label: t.thRomani, get: (l) => (l.has_eth_1880 ? l.romani_1880 : null) },
      { key: 'ruteni', type: 'number', label: t.thRuteni, get: (l) => (l.has_eth_1880 ? l.ruteni_1880 : null) },
      { key: 'hutani', type: 'number', label: t.thHutani, get: (l) => (l.has_eth_1880 ? l.hutani_1880 : null) },
      { key: 'evrei', type: 'number', label: t.thEvrei, get: (l) => (l.has_eth_1880 ? l.evrei_1880 : null) },
      { key: 'germani', type: 'number', label: t.thGermani, get: (l) => (l.has_eth_1880 ? l.germani_1880 : null) },
      { key: 'altii_1880', type: 'number', label: mu.thOther1880, get: (l) => (l.has_eth_1880 ? l.altii_1880 : null) },
    ];
  } else if (yr === '1869') {
    extra = [
      { key: 'houses', type: 'number', label: mu.thHousesShort, get: (l) => (l.has_1869 ? l.houses_1869 : null) },
      { key: 'male', type: 'number', label: mu.maleLbl, get: (l) => (l.has_1869 ? l.male_1869 : null) },
      { key: 'female', type: 'number', label: mu.femaleLbl, get: (l) => (l.has_1869 ? l.female_1869 : null) },
    ];
  }

  return [...cols, ...extra];
}

function applySortableTableFilter() {
  const tbody = document.getElementById('loc-table-body');
  const distSelect = document.getElementById('table-filter-district');
  const countrySelect = document.getElementById('table-filter-country');
  const filterInput = document.getElementById('table-filter-input');
  if (!tbody || !distSelect || !countrySelect || !filterInput) return;

  const regime = getAdminRegimeForYear(state.tableCensusYear);
  const q = filterInput.value.trim().toLowerCase();
  const dVal = distSelect.value;
  const cVal = countrySelect.value;
  for (const row of tbody.rows) {
    const okQ = !q || row.dataset.search.includes(q);
    const rowDist = regime === 'pre1893'
      ? row.dataset.districtPre1893
      : (regime === 'interwar' ? row.dataset.countyInterwar : row.dataset.district);
    const okD = dVal === 'all' || rowDist === dVal;
    const okC = cVal === 'all' || row.dataset.country === cVal;
    row.hidden = !(okQ && okD && okC);
  }
  updateSortableTableFooter();
}

function updateSortableTableFooter() {
  const tbody = document.getElementById('loc-table-body');
  const tfoot = document.getElementById('loc-table-foot');
  if (!tbody || !tfoot) return;

  const t = I18N[state.lang];
  const yr = state.tableCensusYear;
  const cmpYr = state.tableCompareYear;
  const cols = buildTableColumnsSchema(yr, cmpYr, state.lang);
  const numCols = cols.slice(3);
  const colSums = numCols.map(() => 0);
  const colHasAny = numCols.map(() => false);
  let cmpOlderSum = 0;
  let cmpNewerSum = 0;
  let cmpMatchedCount = 0;
  const cmpColSample = numCols.find((c) => c.isSignedDiff || c.isSignedPct);

  for (const row of tbody.rows) {
    if (row.hidden) continue;
    const loc = localitiesById.get(row.dataset.id);
    if (!loc) continue;

    if (cmpColSample) {
      const pOld = getLocalityPopForYear(loc, cmpColSample.olderYr);
      const pNew = getLocalityPopForYear(loc, cmpColSample.newerYr);
      if (pOld !== null && pOld > 0 && pNew !== null) {
        cmpOlderSum += pOld;
        cmpNewerSum += pNew;
        cmpMatchedCount++;
      }
    }

    for (let i = 0; i < numCols.length; i++) {
      const col = numCols[i];
      if (col.isSignedDiff || col.isSignedPct) continue;
      const v = col.get(loc);
      if (v !== null && v !== undefined) {
        colSums[i] += v;
        colHasAny[i] = true;
      }
    }
  }

  const footCellsHtml = numCols.map((col, i) => {
    if (col.isSignedDiff) {
      if (cmpMatchedCount === 0) return '<td style="font-family:var(--font-mono)">—</td>';
      const diff = cmpNewerSum - cmpOlderSum;
      const clr = diff >= 0 ? '#15803d' : '#b91c1c';
      return `<td style="font-family:var(--font-mono);color:${clr}">${diff > 0 ? '+' : ''}${formatNum(diff, state.lang)}</td>`;
    }
    if (col.isSignedPct) {
      if (cmpMatchedCount === 0 || cmpOlderSum <= 0) return '<td style="font-family:var(--font-mono)">—</td>';
      const pct = Number((((cmpNewerSum - cmpOlderSum) / cmpOlderSum) * 100).toFixed(1));
      const clr = pct >= 0 ? '#15803d' : '#b91c1c';
      return `<td style="font-family:var(--font-mono);color:${clr}">${pct > 0 ? '+' : ''}${pct}%</td>`;
    }
    return `<td style="font-family:var(--font-mono)">${colHasAny[i] ? formatNum(colSums[i], state.lang) : '—'}</td>`;
  }).join('');

  tfoot.innerHTML = `
    <tr>
      <th scope="row">${t.tblTotalLabel} (${yr})</th>
      <td>—</td>
      <td>—</td>
      ${footCellsHtml}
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
  const captionEl = document.getElementById('loc-table-caption');
  const tblYearLbl = document.getElementById('lbl-table-year');
  const tblYearSel = document.getElementById('table-select-census-year');
  const tblCmpLbl = document.getElementById('lbl-table-compare');
  const tblCmpSel = document.getElementById('table-select-compare-year');
  const noteEl = document.getElementById('table-methodology-note');
  if (!table || !tbody || localities.length === 0) return;

  const t = I18N[state.lang];
  const mu = MULTI_YEAR_UI[state.lang] || MULTI_YEAR_UI.ro;
  const yr = state.tableCensusYear;
  if (state.tableCompareYear === yr) state.tableCompareYear = 'none';
  const cmpYr = state.tableCompareYear;
  const regime = getAdminRegimeForYear(yr);

  const tblYearAria = t.tblSwitchAria || mu.ariaYearSelect;
  if (tblYearLbl && tblYearAria) tblYearLbl.textContent = tblYearAria;
  if (tblYearSel) {
    if (tblYearSel.options.length !== CENSUS_YEARS.length) {
      const yearOptionsOnlyHtml = CENSUS_YEARS.map((y) => `<option value="${y.id}">${y.id}</option>`).join('');
      tblYearSel.innerHTML = `<button><selectedcontent></selectedcontent></button>${yearOptionsOnlyHtml}`;
    }
    tblYearSel.value = yr;
    if (tblYearAria) tblYearSel.title = tblYearAria;
  }

  if (tblCmpLbl && mu.tblCompareAria) tblCmpLbl.textContent = mu.tblCompareAria;
  if (tblCmpSel) {
    const cmpOptionsHtml = [
      `<option value="none">${mu.tblCompareNone}</option>`,
      ...CENSUS_YEARS.map((y) => `<option value="${y.id}"${y.id === yr ? ' disabled' : ''}>${mu.tblCompareOpt(y.id)}</option>`),
    ].join('');
    tblCmpSel.innerHTML = `<button><selectedcontent></selectedcontent></button>${cmpOptionsHtml}`;
    tblCmpSel.value = cmpYr && cmpYr !== yr ? cmpYr : 'none';
    if (mu.tblCompareAria) tblCmpSel.title = mu.tblCompareAria;
  }

  if (noteEl) {
    noteEl.replaceChildren();
    const genSpan = document.createElement('span');
    genSpan.textContent = mu.tblGeneralDataNote;
    const scopeSpan = document.createElement('span');
    scopeSpan.className = 'table-methodology-scope';
    scopeSpan.textContent = mu.tblYearScopeNote?.[yr] || '';
    noteEl.append(genSpan, scopeSpan);
  }

  if (filterInput) {
    filterInput.placeholder = t.tblSearchPlaceholder;
    if (t.tblFilterInputAria) filterInput.setAttribute('aria-label', t.tblFilterInputAria);
  }
  if (distSelect && t.tblFilterDistrictAria) distSelect.setAttribute('aria-label', t.tblFilterDistrictAria);
  if (countrySelect && t.tblFilterCountryAria) countrySelect.setAttribute('aria-label', t.tblFilterCountryAria);
  if (captionEl) captionEl.textContent = t.tblCaption;

  // Update district dropdown (switches dynamically across pre-1893 9 units, 1900–1919 12 units, and 1930–1941 5 counties!)
  let filterResetNeeded = false;
  if (distSelect) {
    const prevDist = distSelect.value || 'all';
    const seenD = new Set();
    const distPairs = [];
    for (const l of localities) {
      const code = regime === 'pre1893'
        ? (l.district_pre1893 || l.district_code)
        : (regime === 'interwar' ? (l.county_interwar || l.district_code) : l.district_code);
      if (!seenD.has(code)) {
        seenD.add(code);
        distPairs.push([code, getLocDistrict(l, state.lang, yr)]);
      }
    }
    const allLbl = regime === 'pre1893'
      ? mu.tblAllDistrictsPre1893
      : (regime === 'interwar' ? mu.tblAllDistrictsInterwar : (yr === '1919' ? mu.tblAllDistricts1919 : t.tblAllDistricts));
    distSelect.innerHTML = `<option value="all">${allLbl}</option>` +
      distPairs.map(([c, n]) => `<option value="${c}">${n}</option>`).join('');
    if (prevDist === 'all' || seenD.has(prevDist)) {
      distSelect.value = prevDist;
    } else {
      distSelect.value = 'all';
      filterResetNeeded = true;
    }
  }

  // Update country dropdown preserving active selection
  if (countrySelect && countrySelect.options.length === 3) {
    countrySelect.options[0].textContent = t.tblAllCountries;
    countrySelect.options[1].textContent = t.tblCountryRoOpt;
    countrySelect.options[2].textContent = t.tblCountryUaOpt;
  }

  // Preserve previously sorted column key before reconfiguring dynamic header pool
  const headCells = table.tHead.rows[0].cells;
  const prevSortedTh = table.tHead.rows[0].querySelector('th[aria-sort]');
  const prevSortKey = prevSortedTh?.dataset.colKey || 'pop';
  const prevSortDir = prevSortedTh?.getAttribute('aria-sort') || 'descending';
  for (const h of headCells) h.removeAttribute('aria-sort');

  const cols = buildTableColumnsSchema(yr, cmpYr, state.lang);
  let restoredSortTh = null;

  for (let idx = 0; idx < MAX_TABLE_COLS; idx++) {
    const th = headCells[idx];
    if (!th) continue;
    const col = cols[idx];
    if (!col) {
      th.hidden = true;
      th.dataset.colKey = '';
      continue;
    }
    th.hidden = false;
    th.dataset.type = col.type;
    th.dataset.colKey = col.key;
    th.classList.toggle('is-active-census-col', Boolean(col.isPrimaryPop));
    th.classList.toggle('is-compare-census-col', Boolean(col.isCompareCol));

    const btn = th.querySelector('button');
    if (btn && mu.thSortAriaDesc) btn.setAttribute('aria-description', mu.thSortAriaDesc);
    const span = document.getElementById(`th-lbl-${idx + 1}`);
    if (span) span.textContent = col.label;
    if (idx >= 1) {
      table.style.setProperty(`--label-${idx + 1}`, JSON.stringify(col.label));
    }
    if (col.key === prevSortKey) {
      restoredSortTh = th;
    }
  }

  let sortFellBack = false;
  if (!restoredSortTh) {
    restoredSortTh = headCells[3] || headCells[0];
    sortFellBack = true;
  }
  if (restoredSortTh) {
    restoredSortTh.setAttribute('aria-sort', sortFellBack ? 'descending' : prevSortDir);
  }

  if (filterResetNeeded) {
    applySortableTableFilter();
  }

  // Update existing <tr> cells in-place without rebuilding tbody (preserves row identity, focus & state!)
  let visCount = 0;
  for (const row of tbody.rows) {
    if (!row.hidden) visCount++;
    const loc = localitiesById.get(row.dataset.id);
    if (!loc) continue;
    const primaryTblName = getLocalizedLocalityName(loc, state.lang);
    const modClean = cleanModernRoName(loc);
    const clean1910Tbl = loc.name_1910_ro.replace(/\s*\([^)]*\)/g, '').trim();
    const subTblName = state.lang === 'ro'
      ? (modClean && modClean !== loc.name_1910_ro ? modClean : '')
      : (primaryTblName !== clean1910Tbl && primaryTblName !== loc.name_1910_ro ? loc.name_1910_ro : '');
    row.cells[0].dataset.value = primaryTblName;
    if (subTblName) {
      const sm = document.createElement('small');
      sm.style.color = '#6b5e51';
      sm.dir = 'ltr';
      sm.textContent = `(${subTblName})`;
      row.cells[0].replaceChildren(document.createTextNode(`${primaryTblName} `), sm);
    } else {
      row.cells[0].textContent = primaryTblName;
    }

    const distName = getLocDistrict(loc, state.lang, yr);
    row.cells[1].dataset.value = distName;
    row.cells[1].textContent = distName;

    for (let idx = 3; idx < MAX_TABLE_COLS; idx++) {
      const c = row.cells[idx];
      if (!c) continue;
      const col = cols[idx];
      if (!col) {
        c.hidden = true;
        c.classList.remove('is-active-census-col', 'is-compare-census-col');
        continue;
      }
      c.hidden = false;
      c.classList.toggle('is-active-census-col', Boolean(col.isPrimaryPop));
      c.classList.toggle('is-compare-census-col', Boolean(col.isCompareCol));

      const v = col.get(loc);
      if (col.isSignedDiff) {
        if (v === null) {
          c.dataset.value = '-9999999';
          c.style.color = 'var(--ink-muted)';
          c.textContent = '—';
        } else {
          c.dataset.value = String(v);
          c.style.color = v >= 0 ? '#15803d' : '#b91c1c';
          c.textContent = `${v > 0 ? '+' : ''}${formatNum(v, state.lang)}`;
        }
      } else if (col.isSignedPct) {
        if (v === null) {
          c.dataset.value = '-99999';
          c.style.color = 'var(--ink-muted)';
          c.textContent = '—';
        } else {
          c.dataset.value = String(v);
          c.style.color = v >= 0 ? '#15803d' : '#b91c1c';
          c.textContent = `${v > 0 ? '+' : ''}${v}%`;
        }
      } else {
        c.style.color = '';
        if (v === null || v === undefined) {
          c.dataset.value = '-1';
          c.textContent = '—';
        } else {
          c.dataset.value = String(v);
          c.textContent = formatNum(v, state.lang);
        }
      }
    }
  }

  if (resort || sortFellBack) {
    const activeTh = table.tHead.rows[0].querySelector('th[aria-sort]');
    if (activeTh && !activeTh.hidden) {
      const dir = activeTh.getAttribute('aria-sort');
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

  applySortableTableFilter();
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

    if (selectedTab.id === 'tab-btn-compare' && (!overviewChartInst || !crownlandChartInst)) {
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
    if (dialog.open && (!overviewChartInst || !crownlandChartInst)) {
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

  const sortedInit = [...localities].sort((a, b) => b.total_1910 - a.total_1910);

  const frag = document.createDocumentFragment();
  const extraTdPoolHtml = Array.from({ length: MAX_TABLE_COLS - 3 }, () => '<td style="font-family:var(--font-mono)" hidden></td>').join('');
  for (const l of sortedInit) {
    const tr = document.createElement('tr');
    tr.dataset.id = l.id;
    tr.dataset.district = l.district_code;
    tr.dataset.districtPre1893 = l.district_pre1893 || l.district_code;
    tr.dataset.countyInterwar = l.county_interwar || l.district_code;
    tr.dataset.country = l.country_today;
    const preLbls = PRE1893_DISTRICT_LABELS[l.district_pre1893] ? Object.values(PRE1893_DISTRICT_LABELS[l.district_pre1893]).join(' ') : '';
    const interwarLbls = INTERWAR_COUNTY_LABELS[l.county_interwar] ? Object.values(INTERWAR_COUNTY_LABELS[l.county_interwar]).join(' ') : '';
    tr.dataset.search = `${l.name_1910_ro} ${l.name_1910_de} ${l.name_en || ''} ${l.name_pl || ''} ${l.name_hu || ''} ${l.name_1930_ro || ''} ${l.name_modern_ro} ${l.name_modern_uk} ${l.name_modern_he || ''} ${getHebrewName(l)} ${SZEKELY_VILLAGES_HU[l.id]?.hu || ''} ${l.district_ro} ${l.district_de} ${l.district_en} ${l.district_pl} ${l.district_uk} ${l.district_hu} ${l.district_he} ${preLbls} ${interwarLbls} ${l.court_pre1893 || ''} ${l.plasa_1930 || ''}`.toLowerCase();

    const distName = getLocDistrict(l, state.lang, state.tableCensusYear);
    const modClean = cleanModernRoName(l);

    tr.innerHTML = `
      <th scope="row" data-value="${l.name_1910_ro}">${l.name_1910_ro}${modClean && modClean !== l.name_1910_ro ? ` <small style="color:#6b5e51">(${modClean})</small>` : ''}</th>
      <td data-value="${distName}">${distName}</td>
      <td data-value="${l.country_today}">${l.country_today === 'RO' ? '🇷🇴 RO' : '🇺🇦 UA'}</td>
      ${extraTdPoolHtml}
    `;
    tr.addEventListener('click', () => {
      document.getElementById('explorer-dialog').close();
      flyToAndSelectLocality(l);
    });
    frag.appendChild(tr);
  }
  tbody.appendChild(frag);
  syncSortableTableLanguage({ resort: true });

  const setTableCensusYear = (yr) => {
    if (!CENSUS_YEARS.some((y) => y.id === yr)) return;
    if (state.tableCensusYear === yr) return;
    state.tableCensusYear = yr;
    if (state.tableCompareYear === yr) state.tableCompareYear = 'none';
    syncSortableTableLanguage({ resort: true });
  };
  const tblYearSel = document.getElementById('table-select-census-year');
  if (tblYearSel) {
    tblYearSel.addEventListener('change', (e) => setTableCensusYear(e.target.value));
  }

  const tblCmpSel = document.getElementById('table-select-compare-year');
  if (tblCmpSel) {
    tblCmpSel.addEventListener('change', (e) => {
      const nextCmp = e.target.value;
      if (nextCmp !== 'none' && (!CENSUS_YEARS.some((y) => y.id === nextCmp) || nextCmp === state.tableCensusYear)) return;
      if (state.tableCompareYear === nextCmp) return;
      state.tableCompareYear = nextCmp;
      syncSortableTableLanguage({ resort: true });
    });
  }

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

  filterInput.addEventListener('input', applySortableTableFilter);
  distSelect.addEventListener('change', applySortableTableFilter);
  countrySelect.addEventListener('change', applySortableTableFilter);
}

initApp().catch((err) => {
  console.error('Initialization error:', err);
  showAppLoaderError();
});
