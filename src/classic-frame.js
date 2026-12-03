/**
 * Pure Vector SVG Classic Cartographic Frame, Dual Ferro/Paris Neatline,
 * Title Cartouche, Coat of Arms, Color Key, and Legend for Ion I. Nistor's 1910 Map.
 *
 * Dynamically projects the historical MGI Ferro/Paris meridians and parallels
 * onto the live MapLibre viewport at 60 FPS!
 */

import maplibregl from 'maplibre-gl';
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
  MULTI_YEAR_UI,
  I18N,
} from './config.js';

const PARIS_OFFSET_DEG = 2 + 20 / 60 + 14.025 / 3600; // 2.337229° E of Greenwich
// Small MGI Hermannskogel -> WGS84 shift in Bukovina (~ -0.0055° lon)
const MGI_LON_SHIFT = -0.0055;

function parisLonToWgs(parisLon) {
  return parisLon + PARIS_OFFSET_DEG + MGI_LON_SHIFT;
}

export class ClassicCartographicFrame {
  constructor({ map, container, onToggleEthnicGroup }) {
    this.map = map;
    this.container = container;
    this.onToggleEthnicGroup = onToggleEthnicGroup;
    this.lang = 'ro';
    this.censusYear = '1910';
    this.theme = 'ethnographic';
    this.visible = true;
    this.selectedEthnics = new Set();
    this.compactCartouches = false;

    this._buildDOM();
    this._bindEvents();
  }

  _buildDOM() {
    this.container.innerHTML = `
      <svg class="classic-neatline-svg" id="classic-neatline-svg" aria-hidden="true"></svg>

      <!-- Top-Left Title Cartouche (100% Vector HTML/SVG Typography) -->
      <div class="classic-cartouche classic-title-box" id="classic-title-box"></div>

      <!-- Top-Right Vector Coat of Arms -->
      <div class="classic-cartouche classic-coat-box" id="classic-coat-box">
        <img id="classic-coat-img" src="./assets/stema-ro.svg" alt="Stema Ducatului Bucovinei" />
      </div>

      <!-- Bottom-Left Vector Color Key (Interactive!) -->
      <div class="classic-cartouche classic-colors-box" id="classic-colors-box"></div>

      <!-- Bottom-Right Vector Legend + Live Graphic Scale Bar -->
      <div class="classic-cartouche classic-legend-box" id="classic-legend-box"></div>
    `;

    this.svgEl = this.container.querySelector('#classic-neatline-svg');
    this.titleEl = this.container.querySelector('#classic-title-box');
    this.coatImgEl = this.container.querySelector('#classic-coat-img');
    this.colorsEl = this.container.querySelector('#classic-colors-box');
    this.legendEl = this.container.querySelector('#classic-legend-box');

    this.container.classList.toggle('cartouches-minimized', this.compactCartouches);

    this.renderStaticCartouches();
  }

  _bindEvents() {
    const update = () => {
      if (this.visible) this.updateNeatlineAndScale();
    };
    this.map.on('move', update);
    this.map.on('resize', update);
  }

  setLanguage(lang) {
    this.lang = lang;
    this.coatImgEl.src = lang === 'de' ? './assets/stema-de.svg' : './assets/stema-ro.svg';
    const altByLang = {
      ro: 'Stema Ducatului Bucovinei',
      de: 'Wappen des Herzogtums Bukowina',
      en: 'Coat of Arms of the Duchy of Bukovina',
      pl: 'Herb Księstwa Bukowiny',
      uk: 'Герб Герцогства Буковина',
      hu: 'A Bukovinai Hercegség címere',
      he: 'סמל דוכסות בוקובינה',
    };
    this.coatImgEl.alt = altByLang[lang] || altByLang.ro;
    const isRtl = lang === 'he';
    this.titleEl.dir = isRtl ? 'rtl' : 'ltr';
    this.colorsEl.dir = isRtl ? 'rtl' : 'ltr';
    this.legendEl.dir = isRtl ? 'rtl' : 'ltr';
    this.renderStaticCartouches();
    this.updateNeatlineAndScale();
  }

  setCartouchesVisible(visible) {
    this.compactCartouches = !visible;
    this.container.classList.toggle('cartouches-minimized', this.compactCartouches);
  }

  setVisible(visible) {
    this.visible = visible;
    this.container.hidden = !visible;
    if (visible) {
      this.renderStaticCartouches();
      this.updateNeatlineAndScale();
    }
  }

  setSelectedEthnics(groupSet) {
    this.selectedEthnics = new Set(groupSet || []);
    this.renderStaticCartouches();
  }

  setYearAndTheme(censusYear, theme) {
    this.censusYear = String(censusYear || '1910');
    this.theme = theme || 'ethnographic';
    this.renderStaticCartouches();
  }

  setViewMode(viewMode) {
    this.viewMode = viewMode;
    this.renderStaticCartouches();
  }

  renderStaticCartouches() {
    const t = I18N[this.lang];

    // 1. Title Cartouche (faithful to RO 1:300.000 & DE 1:350.000 lithographic plates, plus editorial EN/PL/UK translations)
    if (this.lang === 'ro') {
      this.titleEl.innerHTML = `
        <div class="nistor-title-wrap">
          <div class="nt-line1">HARTA ETNOGRAFICĂ</div>
          <div class="nt-small">A</div>
          <div class="nt-main">BUCOVINEI</div>
          <div class="nt-sub">INTOCMITĂ PE TEMEIUL RECENZĂMÂNTULUI</div>
          <div class="nt-sub2">OFICIAL DIN 1910</div>
          <div class="nt-small">DE</div>
          <div class="nt-author">I. Nistor</div>
          <svg class="nt-rule" viewBox="0 0 120 8" aria-hidden="true">
            <line x1="25" y1="4" x2="95" y2="4" stroke="#231c18" stroke-width="1.2"/>
          </svg>
          <div class="nt-scale">Scara. 1 : 300.000</div>
          <svg class="nt-ornament" viewBox="0 0 110 10" aria-hidden="true">
            <line x1="15" y1="3" x2="43" y2="3" stroke="#231c18" stroke-width="1"/>
            <line x1="15" y1="6.5" x2="43" y2="6.5" stroke="#231c18" stroke-width="1"/>
            <rect x="49" y="2.5" width="4" height="4.5" fill="#231c18"/>
            <circle cx="46" cy="4.8" r="1.1" fill="#231c18"/>
            <circle cx="56" cy="4.8" r="1.1" fill="#231c18"/>
            <line x1="60" y1="3" x2="88" y2="3" stroke="#231c18" stroke-width="1"/>
            <line x1="60" y1="6.5" x2="88" y2="6.5" stroke="#231c18" stroke-width="1"/>
          </svg>
        </div>
      `;
    } else if (this.lang === 'de') {
      this.titleEl.innerHTML = `
        <div class="nistor-title-wrap">
          <div class="nt-line1">ETHNOGRAPHISCHE LANDKARTE</div>
          <div class="nt-small">der</div>
          <div class="nt-main">BUKOWINA</div>
          <div class="nt-sub2">nach der Volkszählung von 1910</div>
          <div class="nt-small">von</div>
          <div class="nt-author">I. Nistor</div>
          <svg class="nt-rule" viewBox="0 0 120 8" aria-hidden="true">
            <line x1="25" y1="4" x2="95" y2="4" stroke="#231c18" stroke-width="1.2"/>
          </svg>
          <div class="nt-scale">Maßstab 1 : 350 000</div>
          <svg class="nt-ornament" viewBox="0 0 110 10" aria-hidden="true">
            <line x1="15" y1="3" x2="43" y2="3" stroke="#231c18" stroke-width="1"/>
            <line x1="15" y1="6.5" x2="43" y2="6.5" stroke="#231c18" stroke-width="1"/>
            <rect x="49" y="2.5" width="4" height="4.5" fill="#231c18"/>
            <circle cx="46" cy="4.8" r="1.1" fill="#231c18"/>
            <circle cx="56" cy="4.8" r="1.1" fill="#231c18"/>
            <line x1="60" y1="3" x2="88" y2="3" stroke="#231c18" stroke-width="1"/>
            <line x1="60" y1="6.5" x2="88" y2="6.5" stroke="#231c18" stroke-width="1"/>
          </svg>
        </div>
      `;
    } else if (this.lang === 'pl') {
      this.titleEl.innerHTML = `
        <div class="nistor-title-wrap">
          <div class="nt-line1">MAPA ETNOGRAFICZNA</div>
          <div class="nt-main">BUKOWINY</div>
          <div class="nt-sub">NA PODSTAWIE URZĘDOWEGO SPISU</div>
          <div class="nt-sub2">Z 1910 ROKU</div>
          <div class="nt-small">OPRACOWAŁ</div>
          <div class="nt-author">I. Nistor</div>
          <svg class="nt-rule" viewBox="0 0 120 8" aria-hidden="true">
            <line x1="25" y1="4" x2="95" y2="4" stroke="#231c18" stroke-width="1.2"/>
          </svg>
          <div class="nt-scale">Skala 1 : 300 000</div>
          <div class="nt-en-note">${t.enEditionNote}</div>
        </div>
      `;
    } else if (this.lang === 'uk') {
      this.titleEl.innerHTML = `
        <div class="nistor-title-wrap">
          <div class="nt-line1">ЕТНОГРАФІЧНА КАРТА</div>
          <div class="nt-main">БУКОВИНИ</div>
          <div class="nt-sub">ЗА ОФІЦІЙНИМ ПЕРЕПИСОМ</div>
          <div class="nt-sub2">1910 РОКУ</div>
          <div class="nt-small">УКЛАВ</div>
          <div class="nt-author">І. Ністор</div>
          <svg class="nt-rule" viewBox="0 0 120 8" aria-hidden="true">
            <line x1="25" y1="4" x2="95" y2="4" stroke="#231c18" stroke-width="1.2"/>
          </svg>
          <div class="nt-scale">Масштаб 1 : 300 000</div>
          <div class="nt-en-note">${t.enEditionNote}</div>
        </div>
      `;
    } else if (this.lang === 'hu') {
      this.titleEl.innerHTML = `
        <div class="nistor-title-wrap">
          <div class="nt-line1">BUKOVINA</div>
          <div class="nt-main" style="font-size:1.34rem">NÉPRAJZI TÉRKÉPE</div>
          <div class="nt-sub">AZ 1910. ÉVI HIVATALOS</div>
          <div class="nt-sub2">NÉPSZÁMLÁLÁS ALAPJÁN</div>
          <div class="nt-small">SZERKESZTETTE</div>
          <div class="nt-author">I. Nistor</div>
          <svg class="nt-rule" viewBox="0 0 120 8" aria-hidden="true">
            <line x1="25" y1="4" x2="95" y2="4" stroke="#231c18" stroke-width="1.2"/>
          </svg>
          <div class="nt-scale">Méretarány 1 : 300 000</div>
          <div class="nt-en-note">${t.enEditionNote}</div>
        </div>
      `;
    } else if (this.lang === 'he') {
      this.titleEl.innerHTML = `
        <div class="nistor-title-wrap" dir="rtl">
          <div class="nt-line1">המפה האתנוגרפית</div>
          <div class="nt-small">של</div>
          <div class="nt-main" style="font-size:1.58rem;letter-spacing:0.02em">בוקובינה</div>
          <div class="nt-sub" style="letter-spacing:0">נערכה על יסוד המפקד הרשמי</div>
          <div class="nt-sub2" style="letter-spacing:0">משנת 1910</div>
          <div class="nt-small" style="letter-spacing:0">מאת</div>
          <div class="nt-author" style="letter-spacing:0">י׳ ניסטור</div>
          <svg class="nt-rule" viewBox="0 0 120 8" aria-hidden="true">
            <line x1="25" y1="4" x2="95" y2="4" stroke="#231c18" stroke-width="1.2"/>
          </svg>
          <div class="nt-scale" style="letter-spacing:0">קנה מידה <bdi dir="ltr">1 : 300,000</bdi></div>
          <div class="nt-en-note">${t.enEditionNote}</div>
        </div>
      `;
    } else {
      this.titleEl.innerHTML = `
        <div class="nistor-title-wrap">
          <div class="nt-line1">ETHNOGRAPHIC MAP</div>
          <div class="nt-small">OF</div>
          <div class="nt-main">BUKOVINA</div>
          <div class="nt-sub">BASED ON THE OFFICIAL CENSUS</div>
          <div class="nt-sub2">OF 1910</div>
          <div class="nt-small">BY</div>
          <div class="nt-author">I. Nistor</div>
          <svg class="nt-rule" viewBox="0 0 120 8" aria-hidden="true">
            <line x1="25" y1="4" x2="95" y2="4" stroke="#231c18" stroke-width="1.2"/>
          </svg>
          <div class="nt-scale">Scale 1 : 300,000</div>
          <div class="nt-en-note">${t.enEditionNote}</div>
        </div>
      `;
    }

    const mu = MULTI_YEAR_UI[this.lang] || MULTI_YEAR_UI.ro;

    // 2. Color Key (adapts dynamically to active censusYear + theme!)
    const isPopOnlyYr = this.censusYear === '1869' || this.censusYear === '1919' || this.censusYear === '1941';
    let activeGroups = ETHNIC_GROUPS.filter((g) => !g.hideInClassicLegend);
    let colorBoxTitle = t.classicColorTitle;
    if (this.theme === 'population' || (isPopOnlyYr && this.theme !== 'comparison')) {
      activeGroups = POPULATION_TIER_GROUPS;
      colorBoxTitle = mu.classicColorPopTitle(this.censusYear);
    } else if (this.theme === 'umgangssprache') {
      if (this.censusYear === '1930') {
        activeGroups = MOTHER_TONGUE_1930_GROUPS;
      } else if (this.censusYear === '1880') {
        activeGroups = UMGANGSSPRACHE_1880_GROUPS;
      } else if (this.censusYear === '1890') {
        activeGroups = UMGANGSSPRACHE_GROUPS.filter((g) => g.key !== 'bms');
      } else {
        activeGroups = UMGANGSSPRACHE_GROUPS;
      }
      colorBoxTitle = mu.classicColorLangYr(this.censusYear);
    } else if (this.theme === 'confession') {
      activeGroups = this.censusYear === '1880' ? CONFESSION_1880_GROUPS : CONFESSION_GROUPS;
      colorBoxTitle = mu.classicColorConfYr(this.censusYear);
    } else if (this.censusYear === '1930' && this.theme === 'ethnographic') {
      activeGroups = ETHNIC_1930_GROUPS;
      colorBoxTitle = `${t.classicColorTitle} (1930)`;
    } else if (this.censusYear === '1880' && this.theme === 'ethnographic') {
      activeGroups = ETHNIC_1880_GROUPS;
      colorBoxTitle = `${t.classicColorTitle} (1880)`;
    } else if (this.censusYear !== '1910' && this.theme === 'ethnographic') {
      colorBoxTitle = `${t.classicColorTitle} (${this.censusYear})`;
    }
    const hasFilter = this.selectedEthnics.size > 0;
    const missing1880Row = this.censusYear === '1880'
      ? `
        <div class="classic-color-item is-static-note" title="${mu.missing1880Note}">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="8" fill="#eae3d4" stroke="#5c5046" stroke-width="1.2" stroke-dasharray="2.2,2"/>
            <line x1="5" y1="15" x2="15" y2="5" stroke="#6b5e51" stroke-width="1"/>
            <line x1="3.5" y1="11.5" x2="11.5" y2="3.5" stroke="#6b5e51" stroke-width="1"/>
            <line x1="8.5" y1="16.5" x2="16.5" y2="8.5" stroke="#6b5e51" stroke-width="1"/>
          </svg>
          <span>${mu.missing1880Legend}</span>
        </div>
      `
      : '';
    this.colorsEl.innerHTML = `
      <div class="classic-colors-title">${colorBoxTitle}</div>
      <div class="classic-colors-list">
        ${activeGroups.map((g) => {
          const isSel = this.selectedEthnics.has(g.key);
          const isDim = hasFilter && !isSel;
          return `
            <button type="button" class="classic-color-item ${isSel ? 'is-selected' : ''} ${isDim ? 'is-dimmed' : ''}" aria-pressed="${isSel}" data-ethnic="${g.key}">
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="8.2" fill="${g.color}" stroke="#231c18" stroke-width="1.2"/>
              </svg>
              <span>${g[this.lang]}</span>
            </button>
          `;
        }).join('')}
        ${missing1880Row}
      </div>
    `;
    this.colorsEl.querySelectorAll('button.classic-color-item[data-ethnic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.ethnic;
        if (key && this.onToggleEthnicGroup) this.onToggleEthnicGroup(key);
      });
    });

    // 3. Legend (LEGENDA / LEGENDE) + Dynamic SVG Scale Bar placeholder
    this.legendEl.innerHTML = `
      <div class="classic-leg-header">${t.classicLegendTitle}</div>
      <div class="classic-leg-borders">
        <div class="cleg-row">
          <svg width="64" height="12" viewBox="0 0 64 12" aria-hidden="true">
            <line x1="2" y1="6" x2="62" y2="6" stroke="#ec996b" stroke-width="4" opacity="0.65"/>
            <line x1="2" y1="6" x2="62" y2="6" stroke="#231c18" stroke-width="1.5"/>
            <path d="M8,3 v6 M18,3 v6 M28,3 v6 M38,3 v6 M48,3 v6 M58,3 v6" stroke="#231c18" stroke-width="1.1"/>
          </svg>
          <span>${t.legImperial}</span>
        </div>
        <div class="cleg-row">
          <svg width="56" height="12" viewBox="0 0 56 12" aria-hidden="true">
            <line x1="2" y1="6" x2="54" y2="6" stroke="#231c18" stroke-width="1.1" stroke-dasharray="5,3"/>
          </svg>
          <span>${t.legSubdistrict}</span>
        </div>
        <div class="cleg-row">
          <svg width="64" height="12" viewBox="0 0 64 12" aria-hidden="true">
            <line x1="2" y1="6" x2="62" y2="6" stroke="#ec996b" stroke-width="3.2" opacity="0.55"/>
            <line x1="2" y1="6" x2="62" y2="6" stroke="#231c18" stroke-width="1.2"/>
            <path d="M10,3.5 v5 M22,3.5 v5 M34,3.5 v5 M46,3.5 v5 M58,3.5 v5" stroke="#231c18" stroke-width="0.9"/>
          </svg>
          <span>${t.legBukovina}</span>
        </div>
        <div class="cleg-row">
          <svg width="56" height="12" viewBox="0 0 56 12" aria-hidden="true">
            <line x1="2" y1="4.5" x2="54" y2="4.5" stroke="#231c18" stroke-width="1.1"/>
            <line x1="2" y1="7.5" x2="54" y2="7.5" stroke="#231c18" stroke-width="1.1"/>
          </svg>
          <span>${t.legCapDistrict}</span>
        </div>
        <div class="cleg-row">
          <svg width="64" height="12" viewBox="0 0 64 12" aria-hidden="true">
            <line x1="2" y1="6" x2="62" y2="6" stroke="#231c18" stroke-width="1.2" stroke-dasharray="9,3,2,3"/>
          </svg>
          <span>${t.legDistrict}</span>
        </div>
        <div class="cleg-row">
          <svg width="56" height="12" viewBox="0 0 56 12" aria-hidden="true">
            <line x1="2" y1="6" x2="54" y2="6" stroke="#231c18" stroke-width="1.1"/>
          </svg>
          <span>${t.legCapSubdistrict}</span>
        </div>
      </div>

      <div class="classic-leg-circles">
        <div class="cleg-col">
          <div class="cleg-sym">
            <svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="10.5" fill="none" stroke="#231c18" stroke-width="1.1"/><circle cx="13" cy="13" r="8" fill="none" stroke="#231c18" stroke-width="1.1"/></svg>
            <span>${t.legTown}</span>
            <svg width="18" height="18" viewBox="0 0 18 18" style="margin-left:6px"><circle cx="9" cy="9" r="6.8" fill="none" stroke="#231c18" stroke-width="1.6"/></svg>
            <span>${t.legMarket}</span>
          </div>
          <div class="cleg-sym">
            <svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="none" stroke="#231c18" stroke-width="1.2"/><circle cx="16" cy="16" r="11.2" fill="none" stroke="#231c18" stroke-width="1.1"/></svg>
            <span>${t.legCzernowitz}</span>
          </div>
          <div class="cleg-sym">
            <svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="10.2" fill="none" stroke="#231c18" stroke-width="1.1"/><circle cx="13" cy="13" r="7.8" fill="none" stroke="#231c18" stroke-width="1"/></svg>
            <span>${t.legTown10_20}</span>
          </div>
        </div>
        <div class="cleg-col">
          <div class="cleg-sym">
            <svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="none" stroke="#231c18" stroke-width="1.1"/></svg>
            <span>${t.legVil5_10}</span>
          </div>
          <div class="cleg-sym">
            <svg width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="6.5" fill="none" stroke="#231c18" stroke-width="1.1"/></svg>
            <span>${t.legVil25_5}</span>
          </div>
          <div class="cleg-sym">
            <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5" fill="none" stroke="#231c18" stroke-width="1.1"/></svg>
            <span>${t.legVil1_25}</span>
          </div>
          <div class="cleg-sym">
            <svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="3.6" fill="none" stroke="#231c18" stroke-width="1.1"/></svg>
            <span>${t.legVilSub1}</span>
          </div>
        </div>
      </div>

      <div class="classic-scalebar-wrap" id="classic-scalebar-wrap"></div>
    `;
  }

  updateNeatlineAndScale() {
    const rect = this.container.getBoundingClientRect();
    const W = rect.width;
    const H = rect.height;
    if (W < 100 || H < 100) return;

    const t = I18N[this.lang];
    const isPhone = W < 768;
    const outerPad = isPhone ? 4 : 12;
    const topBand = isPhone ? 16 : 26;
    const botBand = isPhone ? 18 : 34;
    const sideBand = isPhone ? 19 : 30;
    const ladderW = isPhone ? 4 : 5;
    const degFontSize = isPhone ? '9.5' : '12';
    const latFontSize = isPhone ? '9' : '11.5';
    const subFontSize = isPhone ? '8.5' : '10.5';

    let ox0 = outerPad;
    let ox1 = W - outerPad;
    let oy0 = outerPad;
    let oy1 = H - outerPad - 10; // Reserve 10px below bottom frame for "Lito GÖBL-RASIDESCU București"

    if (isPhone) {
      const topBarEl = document.getElementById('mobile-top-bar');
      const botBarEl = document.getElementById('mobile-bottom-bar');
      const topBarH = topBarEl && topBarEl.offsetHeight > 0 ? topBarEl.offsetHeight : 52;
      const botBarH = botBarEl && botBarEl.offsetHeight > 0 ? botBarEl.offsetHeight : 58;
      oy0 = topBarH + 3;
      oy1 = H - botBarH - 11;
    }

    const ix0 = ox0 + sideBand;
    const ix1 = ox1 - sideBand;
    const iy0 = oy0 + topBand;
    const iy1 = oy1 - botBand;

    // Project/unproject strictly on the analytical sea-level ellipsoid (z = 0, without terrain raycast)
    // so the 2D neatline Ferro/Paris subdivisions never wobble over mountains or stall on gl.readPixels!
    const projFlat = (lng, lat) => {
      if (this.map.transform && typeof this.map.transform.locationToScreenPoint === 'function') {
        return this.map.transform.locationToScreenPoint(new maplibregl.LngLat(lng, lat));
      }
      return this.map.project([lng, lat]);
    };
    const unprojFlat = (x, y) => {
      if (this.map.transform && typeof this.map.transform.screenPointToLocation === 'function') {
        return this.map.transform.screenPointToLocation(new maplibregl.Point(x, y));
      }
      return this.map.unproject([x, y]);
    };

    // Unproject inner neatline corners to compute exact live Ferro/Paris longitudes & latitudes along all 4 edges!
    const nw = unprojFlat(ix0, iy0);
    const ne = unprojFlat(ix1, iy0);
    const sw = unprojFlat(ix0, iy1);
    const se = unprojFlat(ix1, iy1);

    const parts = [];

    // 1. Cream margin mask outside inner neatline (covers vector map outside neatline cleanly!)
    const maskPath = `M 0 0 H ${W} V ${H} H 0 Z M ${ix0} ${iy0} V ${iy1} H ${ix1} V ${iy0} Z`;
    parts.push(`<path d="${maskPath}" fill="#faf7ef" fill-rule="evenodd"/>`);

    // 2. Heavy outer lithographic double frame + inner ladder neatline frame
    parts.push(`<rect x="${ox0}" y="${oy0}" width="${ox1 - ox0}" height="${oy1 - oy0}" fill="none" stroke="#231c18" stroke-width="${isPhone ? '2.0' : '2.6'}"/>`);
    parts.push(`<rect x="${ox0 + 3}" y="${oy0 + 3}" width="${ox1 - ox0 - 6}" height="${oy1 - oy0 - 6}" fill="none" stroke="#231c18" stroke-width="0.7"/>`);
    parts.push(`<rect x="${ix0 - ladderW}" y="${iy0 - ladderW}" width="${ix1 - ix0 + 2 * ladderW}" height="${iy1 - iy0 + 2 * ladderW}" fill="none" stroke="#231c18" stroke-width="1"/>`);
    parts.push(`<rect x="${ix0}" y="${iy0}" width="${ix1 - ix0}" height="${iy1 - iy0}" fill="none" stroke="#231c18" stroke-width="1"/>`);

    // Helper: 5-arcminute (1/12°) alternating black/white ladder subdivisions!
    const stepDeg = 5 / 60; // 5'

    // TOP LADDER: East of Ferro (= Paris + 20°)
    const topParisMin = Math.min(nw.lng, ne.lng) - PARIS_OFFSET_DEG - MGI_LON_SHIFT;
    const topParisMax = Math.max(nw.lng, ne.lng) - PARIS_OFFSET_DEG - MGI_LON_SHIFT;
    const kTopStart = Math.floor(topParisMin / stepDeg);
    const kTopEnd = Math.min(kTopStart + 240, Math.ceil(topParisMax / stepDeg));
    for (let k = kTopStart; k <= kTopEnd; k++) {
      const p0 = k * stepDeg;
      const p1 = (k + 1) * stepDeg;
      const xRawA = projFlat(parisLonToWgs(p0), nw.lat).x;
      const xRawB = projFlat(parisLonToWgs(p1), nw.lat).x;
      const xA = Math.max(ix0, Math.min(ix1, Math.min(xRawA, xRawB)));
      const xB = Math.max(ix0, Math.min(ix1, Math.max(xRawA, xRawB)));
      if (xB - xA > 0.5 && Math.abs(k) % 2 === 1) {
        parts.push(`<rect x="${xA.toFixed(1)}" y="${iy0 - ladderW}" width="${(xB - xA).toFixed(1)}" height="${ladderW}" fill="#231c18"/>`);
      }
      // Every 30' (k % 6 === 0): draw meridian tick & Ferro label!
      if (k % 6 === 0) {
        const xTick = projFlat(parisLonToWgs(p0), nw.lat).x;
        if (xTick >= ix0 + 8 && xTick <= ix1 - 8) {
          parts.push(`<line x1="${xTick.toFixed(1)}" y1="${oy0 + 3}" x2="${xTick.toFixed(1)}" y2="${iy0}" stroke="#231c18" stroke-width="0.9"/>`);
          const ferroDeg = p0 + 20.0;
          const isWhole = Math.abs(ferroDeg - Math.round(ferroDeg)) < 1e-4;
          const lbl = isWhole ? `${Math.round(ferroDeg)}°` : `30′`;
          const lblY = isPhone ? iy0 - 5.5 : iy0 - 8;
          parts.push(`<text x="${(xTick + 3).toFixed(1)}" y="${lblY}" font-family="'Source Serif 4', Georgia, serif" font-size="${degFontSize}" font-weight="${isWhole ? '700' : '500'}" fill="#231c18">${lbl}</text>`);
          const nextHalfX = projFlat(parisLonToWgs(p0 + 0.5), nw.lat).x;
          const minSpan = (isPhone ? 24 : 30) + (t.ferroLabel || '').length * (isPhone ? 5.1 : 6.0);
          if (isWhole && Math.round(ferroDeg) === 43 && (nextHalfX - xTick) >= minSpan && xTick + minSpan < ix1) {
            parts.push(`<text x="${(xTick + (isPhone ? 22 : 28)).toFixed(1)}" y="${lblY}" font-family="'Public Sans', sans-serif" font-size="${subFontSize}" fill="#231c18">${t.ferroLabel}</text>`);
          }
        }
      }
    }

    // BOTTOM LADDER: East of Paris
    const botParisMin = Math.min(sw.lng, se.lng) - PARIS_OFFSET_DEG - MGI_LON_SHIFT;
    const botParisMax = Math.max(sw.lng, se.lng) - PARIS_OFFSET_DEG - MGI_LON_SHIFT;
    const kBotStart = Math.floor(botParisMin / stepDeg);
    const kBotEnd = Math.min(kBotStart + 240, Math.ceil(botParisMax / stepDeg));
    for (let k = kBotStart; k <= kBotEnd; k++) {
      const p0 = k * stepDeg;
      const p1 = (k + 1) * stepDeg;
      const xRawA = projFlat(parisLonToWgs(p0), sw.lat).x;
      const xRawB = projFlat(parisLonToWgs(p1), sw.lat).x;
      const xA = Math.max(ix0, Math.min(ix1, Math.min(xRawA, xRawB)));
      const xB = Math.max(ix0, Math.min(ix1, Math.max(xRawA, xRawB)));
      if (xB - xA > 0.5 && Math.abs(k) % 2 === 1) {
        parts.push(`<rect x="${xA.toFixed(1)}" y="${iy1}" width="${(xB - xA).toFixed(1)}" height="${ladderW}" fill="#231c18"/>`);
      }
      if (k % 6 === 0) {
        const xTick = projFlat(parisLonToWgs(p0), sw.lat).x;
        if (xTick >= ix0 + 8 && xTick <= ix1 - 8) {
          parts.push(`<line x1="${xTick.toFixed(1)}" y1="${iy1}" x2="${xTick.toFixed(1)}" y2="${oy1 - 3}" stroke="#231c18" stroke-width="0.9"/>`);
          const isWhole = Math.abs(p0 - Math.round(p0)) < 1e-4;
          const lbl = isWhole ? `${Math.round(p0)}°` : `30′`;
          const lblY = isPhone ? iy1 + 13 : iy1 + 17;
          parts.push(`<text x="${(xTick + 3).toFixed(1)}" y="${lblY}" font-family="'Source Serif 4', Georgia, serif" font-size="${degFontSize}" font-weight="${isWhole ? '700' : '500'}" fill="#231c18">${lbl}</text>`);
          const nextHalfX = projFlat(parisLonToWgs(p0 + 0.5), sw.lat).x;
          const minSpan = (isPhone ? 24 : 30) + (t.parisLabel || '').length * (isPhone ? 5.1 : 6.0);
          if (isWhole && Math.round(p0) === 23 && (nextHalfX - xTick) >= minSpan && xTick + minSpan < ix1) {
            parts.push(`<text x="${(xTick + (isPhone ? 22 : 28)).toFixed(1)}" y="${lblY}" font-family="'Public Sans', sans-serif" font-size="${subFontSize}" fill="#231c18">${t.parisLabel}</text>`);
          }
        }
      }
    }

    // LEFT & RIGHT LADDERS: Latitude North
    const latMin = Math.min(sw.lat, se.lat, nw.lat, ne.lat);
    const latMax = Math.max(nw.lat, ne.lat, sw.lat, se.lat);
    const kLatStart = Math.floor(latMin / stepDeg);
    const kLatEnd = Math.min(kLatStart + 240, Math.ceil(latMax / stepDeg));
    for (let k = kLatStart; k <= kLatEnd; k++) {
      const l0 = k * stepDeg;
      const l1 = (k + 1) * stepDeg;
      // Note screen Y increases southward!
      const yRawA = projFlat(nw.lng, l1).y;
      const yRawB = projFlat(nw.lng, l0).y;
      const yA_L = Math.max(iy0, Math.min(iy1, Math.min(yRawA, yRawB)));
      const yB_L = Math.max(iy0, Math.min(iy1, Math.max(yRawA, yRawB)));
      if (yB_L - yA_L > 0.5 && Math.abs(k) % 2 === 1) {
        parts.push(`<rect x="${ix0 - ladderW}" y="${yA_L.toFixed(1)}" width="${ladderW}" height="${(yB_L - yA_L).toFixed(1)}" fill="#231c18"/>`);
        parts.push(`<rect x="${ix1}" y="${yA_L.toFixed(1)}" width="${ladderW}" height="${(yB_L - yA_L).toFixed(1)}" fill="#231c18"/>`);
      }
      if (k % 6 === 0) {
        const yTickL = projFlat(nw.lng, l0).y;
        const yTickR = projFlat(ne.lng, l0).y;
        const isWhole = Math.abs(l0 - Math.round(l0)) < 1e-4;
        const lbl = isWhole ? `${Math.round(l0)}°` : `30′`;
        if (yTickL >= iy0 + 12 && yTickL <= iy1 - 12) {
          parts.push(`<line x1="${ox0 + 3}" y1="${yTickL.toFixed(1)}" x2="${ix0}" y2="${yTickL.toFixed(1)}" stroke="#231c18" stroke-width="0.9"/>`);
          parts.push(`<text x="${ox0 + (isPhone ? 4 : 6)}" y="${(yTickL - 3).toFixed(1)}" font-family="'Source Serif 4', Georgia, serif" font-size="${latFontSize}" font-weight="${isWhole ? '700' : '500'}" fill="#231c18">${lbl}</text>`);
        }
        if (yTickR >= iy0 + 12 && yTickR <= iy1 - 12) {
          parts.push(`<line x1="${ix1}" y1="${yTickR.toFixed(1)}" x2="${ox1 - 3}" y2="${yTickR.toFixed(1)}" stroke="#231c18" stroke-width="0.9"/>`);
          parts.push(`<text x="${ix1 + (isPhone ? 5 : 7)}" y="${(yTickR - 3).toFixed(1)}" font-family="'Source Serif 4', Georgia, serif" font-size="${latFontSize}" font-weight="${isWhole ? '700' : '500'}" fill="#231c18">${lbl}</text>`);
        }
      }
    }

    // Colophon below bottom-left outer frame ("Lito GÖBL-RASIDESCU București")
    const colophonY = isPhone ? oy1 + 9.5 : H - 2;
    parts.push(`<text x="${ox0 + 4}" y="${colophonY}" font-family="'Public Sans', sans-serif" font-size="${isPhone ? '8.5' : '10.5'}" font-weight="600" letter-spacing="0.4" fill="#2b221e">${t.colophon}</text>`);

    this.svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.svgEl.innerHTML = parts.join('');

    // Update live dynamic Graphic Scale Bar inside Legend (`10 5 0 10 20 30 Km.`)
    const scaleWrap = this.legendEl.querySelector('#classic-scalebar-wrap');
    if (scaleWrap) {
      const center = this.map.getCenter();
      // Compute exact screen pixels per 10 km at current zoom & latitude
      const dLon10km = 10.0 / (111.32 * Math.cos((center.lat * Math.PI) / 180));
      const p0 = projFlat(center.lng, center.lat);
      const p10 = projFlat(center.lng + dLon10km, center.lat);
      const pxPer10km = Math.hypot(p10.x - p0.x, p10.y - p0.y);

      // Choose clean km unit so total 4-unit bar fits nicely (120..230 px) inside legend
      let unitKm = 10;
      if (pxPer10km * 4 > 250) unitKm = 5;
      if (pxPer10km * 4 > 500) unitKm = 2;
      if (pxPer10km * 4 > 1000) unitKm = 1;
      if (pxPer10km * 4 < 90) unitKm = 20;

      const uPx = pxPer10km * (unitKm / 10);
      const totalPx = uPx * 4; // [-1u .. 0 .. +3u], just like Nistor's "10  5  0  10  20  30 Km"!
      const halfUPx = uPx * 0.5;
      const svgW = Math.max(150, Math.ceil(totalPx + 28));
      const xStart = 12;
      const xZero = xStart + uPx;

      // Subdivide left [xStart .. xZero] into 10 tiny km ticks (just like Nistor's 10..5..0!)
      let subTicks = '';
      for (let i = 0; i <= 10; i++) {
        const tx = xStart + (uPx * i) / 10;
        subTicks += `<line x1="${tx.toFixed(1)}" y1="16" x2="${tx.toFixed(1)}" y2="20" stroke="#231c18" stroke-width="0.7"/>`;
      }

      scaleWrap.innerHTML = `
        <div class="classic-scale-title">${t.legScale}</div>
        <svg width="${svgW}" height="26" viewBox="0 0 ${svgW} 26" aria-label="${t.legScale}">
          <line x1="${xStart}" y1="16" x2="${(xStart + totalPx).toFixed(1)}" y2="16" stroke="#231c18" stroke-width="1.1"/>
          <line x1="${xStart}" y1="20" x2="${(xStart + totalPx).toFixed(1)}" y2="20" stroke="#231c18" stroke-width="1.1"/>
          ${subTicks}
          <line x1="${xStart}" y1="12" x2="${xStart}" y2="20" stroke="#231c18" stroke-width="1.1"/>
          <line x1="${(xStart + halfUPx).toFixed(1)}" y1="13" x2="${(xStart + halfUPx).toFixed(1)}" y2="20" stroke="#231c18" stroke-width="1"/>
          <line x1="${xZero.toFixed(1)}" y1="12" x2="${xZero.toFixed(1)}" y2="20" stroke="#231c18" stroke-width="1.2"/>
          <line x1="${(xZero + uPx).toFixed(1)}" y1="12" x2="${(xZero + uPx).toFixed(1)}" y2="20" stroke="#231c18" stroke-width="1.1"/>
          <line x1="${(xZero + 2 * uPx).toFixed(1)}" y1="12" x2="${(xZero + 2 * uPx).toFixed(1)}" y2="20" stroke="#231c18" stroke-width="1.1"/>
          <line x1="${(xZero + 3 * uPx).toFixed(1)}" y1="12" x2="${(xZero + 3 * uPx).toFixed(1)}" y2="20" stroke="#231c18" stroke-width="1.1"/>
          <text x="${xStart}" y="10" text-anchor="middle" font-size="8.5" fill="#231c18">${unitKm}</text>
          <text x="${(xStart + halfUPx).toFixed(1)}" y="10" text-anchor="middle" font-size="8.5" fill="#231c18">${unitKm / 2}</text>
          <text x="${xZero.toFixed(1)}" y="10" text-anchor="middle" font-size="8.5" font-weight="700" fill="#231c18">0</text>
          <text x="${(xZero + uPx).toFixed(1)}" y="10" text-anchor="middle" font-size="8.5" fill="#231c18">${unitKm}</text>
          <text x="${(xZero + 2 * uPx).toFixed(1)}" y="10" text-anchor="middle" font-size="8.5" fill="#231c18">${unitKm * 2}</text>
          <text x="${(xZero + 3 * uPx).toFixed(1)}" y="10" text-anchor="middle" font-size="8.5" fill="#231c18">${unitKm * 3} Km</text>
        </svg>
      `;
    }
  }
}
