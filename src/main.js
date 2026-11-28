/**
 * Main Application Entry — Harta Etnografică Interactivă a Bucovinei (Ion I. Nistor, 1910 & 1900)
 * Tech stack: MapLibre GL JS + PMTiles + GeoParquet (hyparquet) + uPlot + Vector SVG Cartography.
 */

import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import * as pmtiles from 'pmtiles';

import './style.css';
import {
  ETHNIC_GROUPS,
  ETHNIC_BY_KEY,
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
import { STUDY_HTML, DATA_HTML, IMPLEMENTATION_HTML } from './study-content.js';

// Register PMTiles protocol globally for MapLibre GL JS
const pmtilesProtocol = new pmtiles.Protocol();
maplibregl.addProtocol('pmtiles', pmtilesProtocol.tile);

const BUKOVINA_BOUNDS = [
  [24.84, 47.18],
  [26.52, 48.71],
];

const state = {
  mapMode: 'classic',         // 'classic' | 'modern'
  lang: 'ro',                 // 'ro' | 'de'
  viewMode: 'nistor_1910',    // see VIEW_MODES
  selectedEthnics: new Set(), // multi-select ethnic/group filter!
  modernLegendCollapsed: false,
  rasterOverlay: 'none',      // 'none' | 'ro' | 'de'
  rasterOpacity: 0.78,
  showDistrictChoro: false,
  showModernBorder: false,
  showRailways: false,
  expandSuburbs: false,
  showPies: true,
  showLabels: true,
  showAdminBorders: true,
  showRivers: true,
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

const isMobileLayout = () => window.innerWidth < 768;
const isSheetLayout = () => window.innerWidth < 900;
const isTouchOrCompact = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900;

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
  const stepEl = document.getElementById('app-loader-step');
  const retryBtn = document.getElementById('app-loader-retry');
  if (stepEl) {
    stepEl.textContent = 'Eroare la încărcarea datelor cartografice. Verificați conexiunea și reîncercați.';
  }
  if (retryBtn) {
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
  // Detect available font stack from OpenFreeMap glyphs so text layers always render cleanly
  for (const lyr of styleObj.layers || []) {
    const tf = lyr.layout && lyr.layout['text-font'];
    if (Array.isArray(tf) && tf.length > 0 && typeof tf[0] === 'string') {
      return tf;
    }
  }
  return ['Noto Sans Regular'];
}

async function initApp() {
  installModernWebFallbacks();

  setLoaderStep('Se încarcă recensămintele din 1900 și 1910 (GeoParquet · 341 localități)…');
  const datasets = await loadAppDatasets();
  localities = datasets.localities;
  districts = datasets.districts;
  localitiesById = new Map(localities.map((l) => [l.id, l]));

  setLoaderStep('Se inițializează motorul vectorial MapLibre GL și arhiva PMTiles…');
  const positronStyle = await fetchBasePositronStyle();
  positronLayerIds = (positronStyle.layers || []).map((l) => l.id);
  const baseFont = getPrimaryFontStack(positronStyle);

  // Build PMTiles absolute URL (pmtiles protocol requires full URL or relative path resolved against origin)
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
  setLoaderStep('Se desenează cele 341 de diagrame etnografice și straturile istorice…');

  // Collapse MapLibre's compact attribution pill by default on mobile & tablet so it stays a neat `ⓘ` button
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

  // Register all 341 initial lithographic pie-diagram sprites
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
  // Warm lithographic paper background (Classic Mode only)
  map.addLayer({
    id: 'classic-paper-bg',
    type: 'background',
    paint: {
      'background-color': '#f5f0e2',
    },
  });

  // Subtle brighter cream inside the Duchy of Bukovina (Classic Mode)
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

  // District Choropleth Layer (optional toggle in both Classic & Modern modes)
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

  // Georeferenced Historical Scan Layers (Local Static WebP Tiles!)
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

  // Nistor's Lithographic Peach-Orange Territorial Halo Band around Bukovina (Classic Mode)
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

  // Vector Ferro/Paris Graticule Hairlines (Classic Mode)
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

  // Vector OSM Hydrography (Classic Mode — lithographic sepia-black rivers tapering by tier)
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

  // Vector OSM River Labels (Classic Mode — curved along watercourses just like Nistor's plate)
  map.addLayer({
    id: 'classic-rivers-label',
    type: 'symbol',
    source: 'bukovina-pmtiles',
    'source-layer': 'rivers',
    minzoom: 7.5,
    layout: {
      'symbol-placement': 'line',
      'symbol-spacing': 260,
      'text-field': ['get', 'name_ro'],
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

  // Optional OSM Historical Railways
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

  // Historical Borders (4 Nistor classes: Imperial, Bukovina Crownland, District, Subdistrict)
  // Soft subtle halo in Modern Mode so Bukovina's 1910 outline stands out clearly over Positron!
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

  // Cross-ticks along Imperial & Crownland borders matching Nistor's lithographic border symbol!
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

  // Modern Romania - Ukraine Border Layer (toggleable!)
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

  // Neighboring Territory Inscriptions (Classic Mode: GALIȚIA / GALIZIEN, BASARABIA, ROMÂNIA, UNGARIA / SIEBENBÜRGEN)
  map.addSource('neighbor-labels-pts', {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', geometry: { type: 'Point', coordinates: [25.19, 48.35] }, properties: { label_ro: 'G  A  L  I  Ț  I  A', label_de: 'G  A  L  I  Z  I  E  N', angle: -34 } },
        { type: 'Feature', geometry: { type: 'Point', coordinates: [26.25, 48.35] }, properties: { label_ro: 'B A S A R A B I A', label_de: 'B E S S A R A B I E N', angle: 36 } },
        { type: 'Feature', geometry: { type: 'Point', coordinates: [26.30, 47.92] }, properties: { label_ro: 'R  O  M  Â  N  I  A', label_de: 'R  U  M  Ä  N  I  E  N', angle: 55 } },
        { type: 'Feature', geometry: { type: 'Point', coordinates: [25.48, 47.27] }, properties: { label_ro: 'R  O  M  Â  N  I  A', label_de: 'R  U  M  Ä  N  I  E  N', angle: -24 } },
        { type: 'Feature', geometry: { type: 'Point', coordinates: [24.97, 47.46] }, properties: { label_ro: 'U  N  G  A  R  I  A', label_de: 'S I E B E N B Ü R G E N', angle: -86 } },
      ],
    },
  });

  map.addLayer({
    id: 'classic-neighbor-labels',
    type: 'symbol',
    source: 'neighbor-labels-pts',
    layout: {
      'symbol-placement': 'point',
      'text-field': ['get', 'label_ro'],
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
  //Pie Diagrams Layer (all 341/336 localities visible simultaneously, just like Nistor's map!)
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

  // Locality Labels Layer (prioritizing district & subdistrict capitals at overview zooms, revealing all villages seamlessly)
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

  // 5. Wire UI Controls, Hovercards, Click Inspector, Explorer Modal & Sortable Table
  initControlsUI();
  initMapInteractions();
  initExplorerModal();

  // Apply initial state (Classic Mode, Romanian)
  applyMapMode();
  classicFrame.updateNeatlineAndScale();

  // Wait briefly for initial PMTiles vector tiles & sprites to render, then smoothly dismiss loader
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

  // 1. Positron basemap layers (respecting rivers, borders, and place/country label toggles in Modern Mode too!)
  for (const id of positronLayerIds) {
    if (!map.getLayer(id)) continue;
    if (isClassic) {
      map.setLayoutProperty(id, 'visibility', 'none');
      continue;
    }
    const lid = id.toLowerCase();
    let showPosLayer = true;
    if (!state.showRivers && (lid.includes('water'))) showPosLayer = false;
    if (!state.showAdminBorders && (lid.includes('boundary') || lid.includes('admin'))) showPosLayer = false;
    if (!state.showLabels && (lid.includes('label') || lid.includes('place') || lid.includes('country') || lid.includes('state'))) showPosLayer = false;
    map.setLayoutProperty(id, 'visibility', showPosLayer ? 'visible' : 'none');
  }

  // 2. Classic paper & graticule
  setVis('classic-paper-bg', isClassic);
  setVis('classic-bukovina-fill', isClassic);
  setVis('classic-graticule', isClassic);

  // 3. Hydrography (lines + curved river labels)
  setVis('classic-rivers-line', isClassic && state.showRivers);
  setVis('classic-rivers-label', isClassic && state.showRivers && state.showLabels);

  // 4. Historical 1910 Administrative Borders & Territorial Halo
  setVis('classic-bukovina-halo', isClassic && state.showAdminBorders);
  setVis('borders-modern-glow', !isClassic && state.showAdminBorders);
  setVis('borders-subdistrict', state.showAdminBorders);
  setVis('borders-district', state.showAdminBorders);
  setVis('borders-outer-base', state.showAdminBorders);
  setVis('borders-outer-ticks', state.showAdminBorders);

  // 5. Optional Thematic Overlays
  setVis('districts-choropleth', state.showDistrictChoro);
  setVis('border-modern-ro-ua', state.showModernBorder);
  setVis('osm-railways', state.showRailways);

  // 6. Pie Circles + Locality & Neighbor Country Labels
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

function setLanguage(lang) {
  state.lang = lang;
  document.documentElement.lang = lang;
  document.getElementById('btn-lang-ro').classList.toggle('is-active', lang === 'ro');
  document.getElementById('btn-lang-ro').setAttribute('aria-pressed', String(lang === 'ro'));
  document.getElementById('btn-lang-de').classList.toggle('is-active', lang === 'de');
  document.getElementById('btn-lang-de').setAttribute('aria-pressed', String(lang === 'de'));

  const mobLangLbl = document.getElementById('mobile-lbl-lang');
  if (mobLangLbl) mobLangLbl.textContent = lang.toUpperCase();

  // Update Neighbor Territory inscriptions language on map
  if (map.getLayer('classic-neighbor-labels')) {
    map.setLayoutProperty('classic-neighbor-labels', 'text-field', ['get', lang === 'de' ? 'label_de' : 'label_ro']);
  }
  if (map.getLayer('classic-rivers-label')) {
    map.setLayoutProperty('classic-rivers-label', 'text-field', ['get', lang === 'de' ? 'name_de' : 'name_ro']);
  }

  classicFrame.setLanguage(lang);
  updateUITexts();
  refreshGeoJSONLabelsOnly();
  if (state.selectedLocalityId && !document.getElementById('locality-inspector').hidden) {
    const wasExp = document.getElementById('locality-inspector').classList.contains('is-expanded');
    openLocalityInspector(localitiesById.get(state.selectedLocalityId), { keepExpanded: wasExp });
  }
}

function updateUITexts() {
  const t = I18N[state.lang];
  document.getElementById('btn-mode-classic').textContent = t.modeClassic;
  document.getElementById('btn-mode-modern').textContent = t.modeModern;
  document.getElementById('btn-fit-bounds').querySelector('span').textContent = t.fitBukovina;
  document.getElementById('btn-open-explorer').querySelector('span').textContent = t.openExplorerBtn;

  const optionsHtml = VIEW_MODES.map((m) => `<option value="${m.id}">${m[state.lang]}</option>`).join('');
  const sel = document.getElementById('select-view-mode');
  const prevVal = state.viewMode;
  sel.innerHTML = optionsHtml;
  sel.value = prevVal;

  const mobSel = document.getElementById('mobile-select-view-mode');
  if (mobSel) {
    mobSel.innerHTML = optionsHtml;
    mobSel.value = prevVal;
  }

  const mobModeLbl = document.getElementById('mobile-lbl-mode');
  if (mobModeLbl) {
    mobModeLbl.textContent = state.mapMode === 'classic' ? t.mobModeClassicShort : t.mobModeModernShort;
  }
  const mobLangLbl = document.getElementById('mobile-lbl-lang');
  if (mobLangLbl) mobLangLbl.textContent = state.lang.toUpperCase();

  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el && val) el.textContent = val;
  };
  setTxt('mob-lbl-search', t.mobNavSearch);
  setTxt('mob-lbl-legend', t.mobNavLegend);
  setTxt('mob-lbl-layers', t.mobNavLayers);
  setTxt('mob-lbl-details', t.mobNavDetails);
  setTxt('mob-search-title', t.mobSearchTitle);
  setTxt('mob-quick-label', t.mobQuickCities);
  setTxt('mob-legend-title', t.modLegHeader);
  setTxt('lbl-mob-fit', t.mobFitBukovina);

  const mobSearchIn = document.getElementById('mobile-locality-search');
  if (mobSearchIn) mobSearchIn.placeholder = t.searchPlaceholder;

  const inspEl = document.getElementById('locality-inspector');
  const inspExpLbl = document.getElementById('lbl-insp-expand');
  if (inspEl && inspExpLbl) {
    inspExpLbl.textContent = inspEl.classList.contains('is-expanded') ? t.mobInspCollapse : t.mobInspExpand;
  }

  const vm = VIEW_MODES.find((m) => m.id === state.viewMode) || VIEW_MODES[0];
  document.getElementById('view-mode-desc').textContent = state.lang === 'de' ? vm.desc_de : vm.desc_ro;
  document.getElementById('locality-search').placeholder = t.searchPlaceholder;
  document.getElementById('lbl-raster').textContent = t.rasterOverlayLabel;
  const rSel = document.getElementById('select-raster-overlay');
  if (rSel && rSel.options.length === 3) {
    rSel.options[0].textContent = t.rasterNone;
    rSel.options[1].textContent = t.rasterRo;
    rSel.options[2].textContent = t.rasterDe;
  }
  document.getElementById('lbl-interactive-legend').textContent = t.filterGroupsLabel;
  document.getElementById('lbl-district-choro').textContent = t.districtChoroLabel;
  document.getElementById('lbl-modern-border').textContent = t.modernBorderToggle;
  document.getElementById('lbl-railways').textContent = t.railwaysToggle;
  document.getElementById('lbl-suburbs').textContent = t.suburbsToggle;
  document.getElementById('lbl-pies').textContent = t.piesToggle;
  document.getElementById('lbl-labels').textContent = t.labelsToggle;
  document.getElementById('lbl-admin-borders').textContent = t.adminBordersToggle;
  document.getElementById('lbl-rivers').textContent = t.riversToggle;
  document.getElementById('hc-footer').textContent = t.clickForMore;
  setTxt('hc-disclaimer', t.autoDescDisclaimerShort);
  setTxt('insp-disclaimer', t.autoDescDisclaimerFull);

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
    pillTxt.textContent = `${state.lang === 'de' ? 'Filter' : 'Filtru'} (${state.selectedEthnics.size}): ${names}`;
  } else {
    pill.hidden = true;
    resetBtn.hidden = true;
  }

  // If user selected all items in current palette, clear back to "all"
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
    mobReset.textContent = state.lang === 'de' ? 'Alle' : 'Reset';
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
  if (state.mapMode === 'classic') {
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
        <div class="mleg-subnote">${state.lang === 'de' ? 'Innenkreis = 1900 · Außenring = 1910' : 'Cerc interior = 1900 · Inel exterior = 1910'}</div>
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
        ${hasFilter ? `<button type="button" class="mleg-reset-btn" id="mleg-reset-btn">${state.lang === 'de' ? 'Alle' : 'Reset'}</button>` : ''}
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
              <span>${state.lang === 'de' ? 'Dorf (>5k..&lt;1k)' : 'Sat (>5k..&lt;1k)'}</span>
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
              <span>${state.lang === 'de' ? 'Grenze RO–UA heute' : 'Frontiera RO–UA azi'}</span>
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
  if (subEl) {
    subEl.textContent = `${vm[state.lang]} · ${state.lang === 'de' ? 'Maßstab 1:350.000' : 'Scara 1:300.000'}`;
  }

  const palette = getActivePaletteForMode(state.viewMode);
  const hasFilter = state.selectedEthnics.size > 0;
  const coatSrc = state.lang === 'de' ? './assets/stema-de.svg' : './assets/stema-ro.svg';

  let specialModeHtml = '';
  if (state.viewMode === 'compare_1900_1910') {
    specialModeHtml = `
      <div class="mleg-special-box">
        <div class="mleg-subnote">${state.lang === 'de' ? 'Innenkreis = 1900 · Außenring = 1910' : 'Cerc interior = 1900 · Inel exterior = 1910'}</div>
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
        <strong>${state.lang === 'de' ? 'ETHNOGRAPHISCHE LANDKARTE DER BUKOWINA (I. Nistor)' : 'HARTA ETNOGRAFICĂ A BUCOVINEI (I. Nistor · 1910)'}</strong>
        <p>${state.lang === 'de' ? vm.desc_de : vm.desc_ro}</p>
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
          <span>${state.lang === 'de' ? 'Dorf (>5k..&lt;1k)' : 'Sat (>5k..&lt;1k)'}</span>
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
          <span>${state.lang === 'de' ? 'Grenze RO–UA heute' : 'Frontiera RO–UA azi'}</span>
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

  document.getElementById('btn-lang-ro').addEventListener('click', () => setLanguage('ro'));
  document.getElementById('btn-lang-de').addEventListener('click', () => setLanguage('de'));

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

  document.getElementById('mobile-btn-lang')?.addEventListener('click', () => {
    setLanguage(state.lang === 'ro' ? 'de' : 'ro');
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
        const hay = normStr(`${l.name_1910_ro} ${l.name_1910_de} ${l.name_modern_ro} ${l.name_modern_uk} ${l.name_1900_trilingual}`);
        return hay.includes(q);
      }).slice(0, 12);

      if (hits.length === 0) {
        listEl.hidden = true;
        return;
      }
      listEl.hidden = false;
      listEl.innerHTML = hits.map((l) => `
        <li>
          <button type="button" data-id="${l.id}">
            <span><strong>${l.name_1910_ro}</strong> <small>(${l.country_today === 'RO' ? '🇷🇴' : '🇺🇦'} ${l.name_modern_ro})</small></span>
            <span style="font-family:var(--font-mono);font-size:0.74rem">${l.total_1910.toLocaleString('ro-RO')}</span>
          </button>
        </li>
      `).join('');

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
  const isRo = loc.country_today === 'RO';
  const cBadge = document.getElementById('hc-country-badge');
  cBadge.className = `country-badge ${isRo ? 'is-ro' : 'is-ua'}`;
  cBadge.textContent = isRo
    ? (state.lang === 'de' ? '🇷🇴 Heute Rumänien' : '🇷🇴 Azi în România')
    : (state.lang === 'de' ? '🇺🇦 Heute Ukraine' : '🇺🇦 Azi în Ucraina');

  document.getElementById('hc-district-badge').textContent = state.lang === 'de' ? loc.district_de : loc.district_ro;

  const isMetroCz = !state.expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_1910;
  const p1910 = isMetroCz ? loc.cernauti_metro_1910 : loc.total_1910;
  const p1900 = isMetroCz ? loc.cernauti_metro_1900 : loc.total_1900;
  const pct = p1900 > 0 ? (((p1910 - p1900) / p1900) * 100).toFixed(1) : '0.0';

  document.getElementById('hc-title').textContent = isMetroCz
    ? (state.lang === 'de' ? 'Czernowitz (mit Vororten)' : 'Cernăuți (cu suburbiile)')
    : loc.name_1910_ro;

  const subParts = [];
  if (loc.name_1910_de && loc.name_1910_de !== loc.name_1910_ro) subParts.push(`DE: ${loc.name_1910_de}`);
  if (loc.name_modern_uk) subParts.push(`UA: ${loc.name_modern_uk}`);
  subParts.push(state.lang === 'de' ? loc.admin_today_de : loc.admin_today_ro);
  document.getElementById('hc-subtitle').textContent = subParts.join(' · ');

  const is1900Focus = state.viewMode === 'nistor_1900' || state.viewMode === 'umgangssprache_1900' || state.viewMode === 'confession_1900';
  const popLblEl = card.querySelector('.hc-pop-lbl');
  if (popLblEl) popLblEl.textContent = is1900Focus ? '1900' : '1910';
  const activePop = is1900Focus ? p1900 : p1910;
  document.getElementById('hc-pop-1910').textContent = activePop.toLocaleString('ro-RO');

  const deltaEl = document.getElementById('hc-pop-delta');
  const numPct = Number(pct);
  deltaEl.className = `hc-pop-delta ${numPct >= 0 ? 'is-pos' : 'is-neg'}`;
  deltaEl.textContent = is1900Focus
    ? `1910: ${p1910.toLocaleString('ro-RO')} (${numPct >= 0 ? '+' : ''}${pct}%)`
    : `${numPct >= 0 ? '+' : ''}${pct}% vs 1900`;

  // Dynamic pills & dynamic chart title according to active thematic map!
  let pills = [];
  let chartTitle = state.lang === 'de' ? 'Ethnischer Vergleich 1900 vs. 1910' : 'Comparație etnică 1900 vs. 1910';

  if (state.viewMode === 'umgangssprache_1900') {
    const srcLng = isMetroCz ? loc.cernauti_metro_lang1900 : null;
    pills = UMGANGSSPRACHE_1900_GROUPS.map((g) => ({
      ...g,
      val: srcLng ? (srcLng[g.key] || 0) : (loc[g.key] || 0),
    })).filter((x) => x.val > 0).sort((a, b) => b.val - a.val);
    chartTitle = state.lang === 'de'
      ? '1900: Umgangssprache (Wien) vs. Ethnographisch'
      : '1900: Limba oficială (Viena) vs. Etnografic';
  } else if (state.viewMode === 'confession_1900') {
    const srcRel = isMetroCz ? loc.cernauti_metro_rel1900 : null;
    pills = CONFESSION_1900_GROUPS.map((g) => ({
      ...g,
      val: srcRel ? (srcRel[g.key] || 0) : (loc[g.key] || 0),
    })).filter((x) => x.val > 0).sort((a, b) => b.val - a.val);
    chartTitle = state.lang === 'de'
      ? 'Konfessionelle Gliederung (1900)'
      : 'Structura confesională (1900)';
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
    return `<span class="hc-pill"><span class="eth-dot" style="background:${p.color};width:8px;height:8px"></span>${p[state.lang]}: <strong>${p.val.toLocaleString('ro-RO')}</strong> (${share}%)</span>`;
  }).join('');

  document.getElementById('hc-history').textContent = loc.history_ro;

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
  card.hidden = true;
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
  cBadge.textContent = isRo
    ? (state.lang === 'de' ? '🇷🇴 Heute Rumänien' : '🇷🇴 România astăzi')
    : (state.lang === 'de' ? '🇺🇦 Heute Ukraine' : '🇺🇦 Ucraina astăzi');
  document.getElementById('insp-district-badge').textContent = `${state.lang === 'de' ? 'Bezirk' : 'Căpitănia'}: ${state.lang === 'de' ? loc.district_de : loc.district_ro}`;

  document.getElementById('insp-title').textContent = `${loc.name_1910_ro}${loc.name_modern_ro && loc.name_modern_ro !== loc.name_1910_ro ? ` (${loc.name_modern_ro})` : ''}`;
  document.getElementById('insp-names').textContent = [
    loc.name_1910_de ? `DE: ${loc.name_1910_de}` : '',
    loc.name_modern_uk ? `UA: ${loc.name_modern_uk}` : '',
    state.lang === 'de' ? loc.admin_today_de : loc.admin_today_ro,
  ].filter(Boolean).join(' · ');

  const diffSign = loc.pop_diff_1900_1910 >= 0 ? '+' : '';

  // Populate Mobile Peek Summary Bar (key population + top 4 colored pills)
  const is1900Focus = state.viewMode === 'nistor_1900' || state.viewMode === 'umgangssprache_1900' || state.viewMode === 'confession_1900';
  const peekBasePop = is1900Focus ? loc.total_1900 : loc.total_1910;
  const peekSummaryEl = document.getElementById('insp-peek-summary');
  const peekPillsEl = document.getElementById('insp-mobile-pills');
  if (peekSummaryEl) {
    peekSummaryEl.innerHTML = `
      <span><strong>${is1900Focus ? '1900' : '1910'}:</strong> ${peekBasePop.toLocaleString('ro-RO')} loc.</span>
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
    <div class="insp-metric-card"><span>${t.pop1910}</span><strong>${loc.total_1910.toLocaleString('ro-RO')}</strong></div>
    <div class="insp-metric-card"><span>${t.pop1900}</span><strong>${loc.total_1900.toLocaleString('ro-RO')}</strong></div>
    <div class="insp-metric-card"><span>${t.deltaDecade}</span><strong>${diffSign}${loc.pop_pct_change_1900_1910}% (${diffSign}${loc.pop_diff_1900_1910})</strong></div>
    <div class="insp-metric-card"><span>${t.areaHa}</span><strong>${loc.area_ha ? `${loc.area_ha.toLocaleString('ro-RO')} ha` : '—'}</strong></div>
    <div class="insp-metric-card"><span>${t.density}</span><strong>${loc.density_1910_km2 ? `${loc.density_1910_km2} loc/km²` : '—'}</strong></div>
    <div class="insp-metric-card"><span>${t.houses1900}</span><strong>${loc.houses_1900 ? loc.houses_1900.toLocaleString('ro-RO') : '—'}</strong></div>
  `;

  document.getElementById('insp-history').textContent = loc.history_ro;
  const links = [];
  if (loc.wikipedia_url) {
    links.push(`<a href="${loc.wikipedia_url}" target="_blank" rel="noopener noreferrer">Articol Wikipedia ↗</a>`);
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
    secTitle1.textContent = state.lang === 'de' ? 'Konfessionelle Gliederung (1900)' : 'Structura confesională la 1900';
    secTitle2.textContent = state.lang === 'de' ? 'Ethnische Entwicklung: 1900 vs. 1910' : 'Evoluția pe grupuri etnice: 1900 vs. 1910';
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
    secTitle1.textContent = state.lang === 'de' ? '1900: Umgangssprache (Wien) vs. Ethnographisch' : '1900: Limba oficială (Viena) vs. Etnografic';
    secTitle2.textContent = state.lang === 'de' ? 'Ethnische Entwicklung: 1900 vs. 1910' : 'Evoluția pe grupuri etnice: 1900 vs. 1910';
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
    secTitle1.textContent = state.lang === 'de' ? 'Ethnische Entwicklung: 1900 vs. 1910' : 'Evoluția pe grupuri etnice: 1900 vs. 1910';
    secTitle2.textContent = state.lang === 'de' ? '1900: Umgangssprache (Wien) vs. Ethnographisch' : '1900: Limba oficială (Viena) vs. Etnografic';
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
          <td><strong>${v.toLocaleString('ro-RO')}</strong></td>
          <td>${pct}%</td>
        </tr>
      `;
    }).join('');
    document.getElementById('insp-breakdown-table').innerHTML = `
      <table class="insp-mini-table">
        <thead>
          <tr><th>Confesiune (1900)</th><th>Credincioși</th><th>% (1900)</th></tr>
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
          <td><strong>${v.toLocaleString('ro-RO')}</strong></td>
          <td>${pct}%</td>
        </tr>
      `;
    }).join('');
    document.getElementById('insp-breakdown-table').innerHTML = `
      <table class="insp-mini-table">
        <thead>
          <tr><th>Limba de conversație (1900)</th><th>Vorbitori</th><th>% (1900)</th></tr>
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
          <td>${v00.toLocaleString('ro-RO')}</td>
          <td><strong>${v10.toLocaleString('ro-RO')}</strong></td>
          <td>${pct}%</td>
          <td style="color:${d >= 0 ? '#15803d' : '#b91c1c'}">${d >= 0 ? '+' : ''}${d.toLocaleString('ro-RO')}</td>
        </tr>
      `;
    }).join('');

    document.getElementById('insp-breakdown-table').innerHTML = `
      <table class="insp-mini-table">
        <thead>
          <tr><th>Grup etnografic</th><th>1900</th><th>1910</th><th>% (1910)</th><th>Δ</th></tr>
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

function initExplorerModal() {
  // 1. Wire accessible Tabs (`tabs` guide: selection follows focus + hidden="until-found" + beforematch sync)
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
      const chartBox = document.getElementById('overview-districts-chart');
      if (chartBox && chartBox.clientWidth > 0) {
        overviewChartInst = renderDistrictOverviewChart(chartBox, districts, {
          lang: state.lang,
          width: Math.min(920, Math.max(264, chartBox.clientWidth - 12)),
          height: window.innerWidth < 600 ? 210 : 240,
        });
      }
    }
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('focus', () => activateTab(tab));
    // Fallback arrow-key roving navigation where native `focusgroup` is not yet enabled
    if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
          tabs[nextIdx].focus();
        }
      });
    }
    panels[idx].addEventListener('beforematch', () => activateTab(tab));
  });

  // Render Tab 1: Comparative 1900 <-> 1910 Dashboard
  const dash = document.getElementById('compare-dashboard-content');
  const tot1910 = localities.reduce((s, l) => s + l.total_1910, 0);
  const tot1900 = localities.reduce((s, l) => s + l.total_1900, 0);
  const roPop1910 = localities.filter((l) => l.country_today === 'RO').reduce((s, l) => s + l.total_1910, 0);
  const uaPop1910 = tot1910 - roPop1910;

  dash.innerHTML = `
    <div class="compare-grid">
      <div class="stat-card">
        <div class="stat-card-lbl">Populația civilă (31 dec. 1910)</div>
        <div class="stat-card-val">${tot1910.toLocaleString('ro-RO')}</div>
        <div class="stat-card-sub">800.098 total cu garnizoana militară și cetățenii străini</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-lbl">Populația civilă (31 dec. 1900)</div>
        <div class="stat-card-val">${tot1900.toLocaleString('ro-RO')}</div>
        <div class="stat-card-sub">730.195 cu garnizoana · Spor civil +${(tot1910 - tot1900).toLocaleString('ro-RO')} (+${(((tot1910 - tot1900) / tot1900) * 100).toFixed(1)}%)</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-lbl">Partea din România de azi (149 loc.)</div>
        <div class="stat-card-val">${roPop1910.toLocaleString('ro-RO')}</div>
        <div class="stat-card-sub">${((roPop1910 / tot1910) * 100).toFixed(1)}% din populația Bucovinei la 1910</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-lbl">Partea din Ucraina de azi (192 loc.)</div>
        <div class="stat-card-val">${uaPop1910.toLocaleString('ro-RO')}</div>
        <div class="stat-card-sub">${((uaPop1910 / tot1910) * 100).toFixed(1)}% din populația Bucovinei la 1910</div>
      </div>
    </div>

    <div class="chart-card">
      <h2>Evoluția demografică pe cele 11 căpitănii istorice (1900 vs. 1910)</h2>
      <div id="overview-districts-chart"></div>
    </div>

    <div class="chart-card">
      <h2>Dinamica pe grupuri etnice între recensămintele din 1900 și 1910</h2>
      <table class="insp-mini-table" style="font-size:0.83rem">
        <thead>
          <tr>
            <th>Grup etnografic (cheia Nistor)</th>
            <th>Recensământ 1900</th>
            <th>Recensământ 1910</th>
            <th>Evoluție absolută</th>
            <th>Ritm 1900→1910</th>
            <th>Pondere 1910</th>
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
                <td><span class="eth-dot" style="display:inline-block;background:${g.color};margin-right:6px"></span><strong>${g.ro}</strong></td>
                <td style="font-family:var(--font-mono)">${s00.toLocaleString('ro-RO')}</td>
                <td style="font-family:var(--font-mono)"><strong>${s10.toLocaleString('ro-RO')}</strong></td>
                <td style="font-family:var(--font-mono);color:${diff >= 0 ? '#15803d' : '#b91c1c'}">${diff >= 0 ? '+' : ''}${diff.toLocaleString('ro-RO')}</td>
                <td style="font-family:var(--font-mono)">${s00 > 0 ? `${diff >= 0 ? '+' : ''}${rate}%` : '—'}</td>
                <td style="font-family:var(--font-mono)">${share}%</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;

  // Render overview chart whenever dialog opens or viewport resizes
  const dialog = document.getElementById('explorer-dialog');
  const mountOrResizeOverviewChart = () => {
    if (!dialog.open) return;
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
  };
  const observer = new MutationObserver(() => {
    if (dialog.open && !overviewChartInst) {
      mountOrResizeOverviewChart();
    }
  });
  observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
  window.addEventListener('resize', () => {
    if (dialog.open) mountOrResizeOverviewChart();
  });

  // Render Tab 2: Accessible Sortable & Filterable Table (`sortable-table` + `responsive-table` guides)
  populateSortableTable();

  // Render Tab 3: Study Article, Tab 4: Open Data Downloads, Tab 5: Technical Implementation
  document.getElementById('study-article-container').innerHTML = STUDY_HTML;
  document.getElementById('data-article-container').innerHTML = DATA_HTML;
  document.getElementById('impl-article-container').innerHTML = IMPLEMENTATION_HTML;
}

function populateSortableTable() {
  const tbody = document.getElementById('loc-table-body');
  const table = document.getElementById('loc-table');
  const statusEl = document.getElementById('table-sort-status');
  const distSelect = document.getElementById('table-filter-district');
  const countrySelect = document.getElementById('table-filter-country');
  const filterInput = document.getElementById('table-filter-input');
  const countBadge = document.getElementById('table-count-badge');

  // Populate districts filter
  const distPairs = [];
  const seenD = new Set();
  for (const l of localities) {
    if (!seenD.has(l.district_code)) {
      seenD.add(l.district_code);
      distPairs.push([l.district_code, l.district_ro]);
    }
  }
  distSelect.innerHTML = `<option value="all">Toate cele 12 unități (1910)</option>` +
    distPairs.map(([c, n]) => `<option value="${c}">${n}</option>`).join('');

  // Initial sort: Pop. 1910 descending
  const sortedInit = [...localities].sort((a, b) => b.total_1910 - a.total_1910);

  const frag = document.createDocumentFragment();
  for (const l of sortedInit) {
    const tr = document.createElement('tr');
    tr.dataset.id = l.id;
    tr.dataset.district = l.district_code;
    tr.dataset.country = l.country_today;
    tr.dataset.search = `${l.name_1910_ro} ${l.name_1910_de} ${l.name_modern_ro} ${l.name_modern_uk} ${l.district_ro}`.toLowerCase();

    const magLip = l.maghiari_1910 + l.lipoveni_1910;
    const pct = l.pop_pct_change_1900_1910;

    tr.innerHTML = `
      <th scope="row" data-value="${l.name_1910_ro}">${l.name_1910_ro}${l.name_modern_ro !== l.name_1910_ro ? ` <small style="color:#6b5e51">(${l.name_modern_ro})</small>` : ''}</th>
      <td data-value="${l.district_ro}">${l.district_ro}</td>
      <td data-value="${l.country_today}">${l.country_today === 'RO' ? '🇷🇴 RO' : '🇺🇦 UA'}</td>
      <td data-value="${l.total_1910}" style="font-family:var(--font-mono);font-weight:600">${l.total_1910.toLocaleString('ro-RO')}</td>
      <td data-value="${l.total_1900}" style="font-family:var(--font-mono)">${l.total_1900.toLocaleString('ro-RO')}</td>
      <td data-value="${pct}" style="font-family:var(--font-mono);color:${pct >= 0 ? '#15803d' : '#b91c1c'}">${pct >= 0 ? '+' : ''}${pct}%</td>
      <td data-value="${l.romani_1910}" style="font-family:var(--font-mono)">${l.romani_1910.toLocaleString('ro-RO')}</td>
      <td data-value="${l.ruteni_1910}" style="font-family:var(--font-mono)">${l.ruteni_1910.toLocaleString('ro-RO')}</td>
      <td data-value="${l.hutani_1910}" style="font-family:var(--font-mono)">${l.hutani_1910.toLocaleString('ro-RO')}</td>
      <td data-value="${l.evrei_1910}" style="font-family:var(--font-mono)">${l.evrei_1910.toLocaleString('ro-RO')}</td>
      <td data-value="${l.germani_1910}" style="font-family:var(--font-mono)">${l.germani_1910.toLocaleString('ro-RO')}</td>
      <td data-value="${l.poloni_1910}" style="font-family:var(--font-mono)">${l.poloni_1910.toLocaleString('ro-RO')}</td>
      <td data-value="${magLip}" style="font-family:var(--font-mono)">${magLip.toLocaleString('ro-RO')}</td>
    `;
    tr.addEventListener('click', () => {
      document.getElementById('explorer-dialog').close();
      flyToAndSelectLocality(l);
    });
    frag.appendChild(tr);
  }
  tbody.appendChild(frag);

  // Sorting implementation per `sortable-table` guide (Intl.Collator + data-value + in-place moveBefore)
  const collator = new Intl.Collator('ro', { numeric: true, sensitivity: 'base' });

  const reorderRows = (container, orderedRows) => {
    const canMoveBefore = typeof container.moveBefore === 'function';
    for (const row of orderedRows) {
      if (canMoveBefore) container.moveBefore(row, null);
      else container.appendChild(row);
    }
  };

  const sortBy = (button) => {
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

    reorderRows(tbody, rowsWithKey.map((x) => x.row));
    statusEl.textContent = `Tabel sortat după ${button.textContent.trim()}, ${direction === 'ascending' ? 'crescător' : 'descrescător'}, ${rowsWithKey.length} localități`;
  };

  table.addEventListener('command', (event) => {
    if (event.command === '--sort') sortBy(event.source);
  });

  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    for (const button of table.tHead.querySelectorAll('button[command="--sort"]')) {
      button.addEventListener('click', () => sortBy(button));
    }
  }

  // Filtering in-place (preserving DOM rows!)
  const applyTableFilter = () => {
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
    countBadge.textContent = `${vis} localități`;
  };

  filterInput.addEventListener('input', applyTableFilter);
  distSelect.addEventListener('change', applyTableFilter);
  countrySelect.addEventListener('change', applyTableFilter);
}

initApp().catch((err) => {
  console.error('Initialization error:', err);
  showAppLoaderError();
});
