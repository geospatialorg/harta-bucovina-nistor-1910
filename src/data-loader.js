/**
 * Browser-native GeoParquet 1.1 reader using `hyparquet` + IEEE-754 WKB geometry parser.
 * Loads `data/localities.parquet`, `data/districts.parquet`, and `data/frame-metadata.json`.
 */

import { parquetReadObjects } from 'hyparquet';

/**
 * Minimal spec-compliant WKB Point decoder (supports little-endian & big-endian 2D WKB Point).
 */
function parseWkbPoint(bytes) {
  if (!bytes || !(bytes instanceof Uint8Array) || bytes.byteLength < 21) return null;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const le = dv.getUint8(0) === 1;
  const geomType = dv.getUint32(1, le) & 0xff;
  if (geomType !== 1) return null;
  const x = dv.getFloat64(5, le);
  const y = dv.getFloat64(13, le);
  return [x, y];
}

function toNum(v) {
  if (v === null || v === undefined) return 0;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export async function loadAppDatasets() {
  const [locBuf, distBuf, distPreBuf, distInterwarBuf, frameMeta, historicalSeries] = await Promise.all([
    fetch('./data/localities.parquet').then((r) => {
      if (!r.ok) throw new Error(`Failed loading localities.parquet: ${r.status}`);
      return r.arrayBuffer();
    }),
    fetch('./data/districts.parquet').then((r) => {
      if (!r.ok) throw new Error(`Failed loading districts.parquet: ${r.status}`);
      return r.arrayBuffer();
    }),
    fetch('./data/districts-pre1893.parquet').then((r) => {
      if (!r.ok) throw new Error(`Failed loading districts-pre1893.parquet: ${r.status}`);
      return r.arrayBuffer();
    }),
    fetch('./data/districts-interwar.parquet').then((r) => {
      if (!r.ok) throw new Error(`Failed loading districts-interwar.parquet: ${r.status}`);
      return r.arrayBuffer();
    }),
    fetch('./data/frame-metadata.json').then((r) => r.json()),
    fetch('./data/historical-series.json').then((r) => r.json()),
  ]);

  const rawLocs = await parquetReadObjects({ file: locBuf });
  const rawDists = await parquetReadObjects({ file: distBuf });
  const rawDistsPre = await parquetReadObjects({ file: distPreBuf });
  const rawDistsInterwar = await parquetReadObjects({ file: distInterwarBuf });

  const localities = rawLocs.map((row) => {
    const wkbCoords = parseWkbPoint(row.geometry);
    const lon = wkbCoords ? wkbCoords[0] : Number(row.lon);
    const lat = wkbCoords ? wkbCoords[1] : Number(row.lat);

    const cathAll = toNum(row.rel1900_catholic_all);
    const gk1900 = toNum(row.rel1900_greek_catholic);
    const orth1900 = toNum(row.rel1900_orthodox);
    const jew1900 = toNum(row.evrei_1900);
    const tot1900 = toNum(row.total_1900);
    const romCathOnly = Math.max(0, cathAll - gk1900);
    const otherRel1900 = Math.max(0, tot1900 - (orth1900 + gk1900 + romCathOnly + jew1900));

    const cathAll90 = toNum(row.rel1890_catholic_all);
    const gk1890 = toNum(row.rel1890_greek_catholic);
    const orth1890 = toNum(row.rel1890_orthodox);
    const jew1890 = toNum(row.evrei_1890);
    const tot1890 = toNum(row.total_1890);
    const romCathOnly90 = Math.max(0, cathAll90 - gk1890);
    const otherRel1890 = toNum(row.rel1890_other_col) || Math.max(0, tot1890 - (orth1890 + gk1890 + romCathOnly90 + jew1890));

    const parseJsonField = (val) => {
      if (!val) return null;
      try {
        return typeof val === 'string' ? JSON.parse(val) : val;
      } catch {
        return null;
      }
    };
    const metro1910 = parseJsonField(row.cernauti_metro_breakdown_1910);
    const metroLang1910 = parseJsonField(row.cernauti_metro_lang1910);
    const metro1900 = parseJsonField(row.cernauti_metro_breakdown_1900);
    const metroLang1900 = parseJsonField(row.cernauti_metro_lang1900);
    const metroRel1900 = parseJsonField(row.cernauti_metro_rel1900);
    const metro1890 = parseJsonField(row.cernauti_metro_breakdown_1890);
    const metroLang1890 = parseJsonField(row.cernauti_metro_lang1890);
    const metroRel1890 = parseJsonField(row.cernauti_metro_rel1890);
    const metro1880 = parseJsonField(row.cernauti_metro_breakdown_1880);
    const metroLang1880 = parseJsonField(row.cernauti_metro_lang1880);
    const metroRel1880 = parseJsonField(row.cernauti_metro_rel1880);
    const metro1930 = parseJsonField(row.cernauti_metro_breakdown_1930);
    const metroLang1930 = parseJsonField(row.cernauti_metro_lang1930);

    return {
      id: row.id,
      district_code: row.district_code,
      district_ro: row.district_ro,
      district_de: row.district_de,
      district_en: row.district_en || row.district_ro,
      district_pl: row.district_pl || row.district_ro,
      district_uk: row.district_uk || row.district_ro,
      district_hu: row.district_hu || row.district_ro,
      district_he: row.district_he || row.district_ro,
      nr: toNum(row.nr),
      name_1910_ro: row.name_1910_ro,
      name_1910_de: row.name_1910_de,
      name_en: row.name_en || '',
      name_pl: row.name_pl || '',
      name_hu: row.name_hu || '',
      name_modern_ro: row.name_modern_ro,
      name_modern_uk: row.name_modern_uk || '',
      name_modern_he: row.name_modern_he || '',
      name_1900_trilingual: row.name_1900_trilingual || '',
      status: row.status,
      nistor_sym_class: row.nistor_sym_class,
      country_today: row.country_today,
      country_today_ro: row.country_today_ro,
      country_today_de: row.country_today_de,
      country_today_en: row.country_today_en || (row.country_today === 'RO' ? 'Romania' : 'Ukraine'),
      country_today_pl: row.country_today_pl || (row.country_today === 'RO' ? 'Rumunia' : 'Ukraina'),
      country_today_uk: row.country_today_uk || (row.country_today === 'RO' ? 'Румунія' : 'Україна'),
      country_today_hu: row.country_today_hu || (row.country_today === 'RO' ? 'Románia' : 'Ukrajna'),
      country_today_he: row.country_today_he || (row.country_today === 'RO' ? 'רומניה' : 'אוקראינה'),
      admin_today_ro: row.admin_today_ro,
      admin_today_de: row.admin_today_de,
      admin_today_en: row.admin_today_en || row.admin_today_ro,
      admin_today_pl: row.admin_today_pl || row.admin_today_ro,
      admin_today_uk: row.admin_today_uk || row.admin_today_ro,
      admin_today_hu: row.admin_today_hu || row.admin_today_ro,
      admin_today_he: row.admin_today_he || row.admin_today_ro,
      lon,
      lat,
      area_ha: toNum(row.area_ha),
      houses_1900: toNum(row.houses_1900),
      density_1910_km2: row.density_1910_km2 !== null && row.density_1910_km2 !== undefined ? Number(row.density_1910_km2) : null,

      total_1910: toNum(row.total_1910),
      romani_1910: toNum(row.romani_1910),
      ruteni_1910: toNum(row.ruteni_1910),
      hutani_1910: toNum(row.hutani_1910),
      evrei_1910: toNum(row.evrei_1910),
      germani_1910: toNum(row.germani_1910),
      poloni_1910: toNum(row.poloni_1910),
      maghiari_1910: toNum(row.maghiari_1910),
      lipoveni_1910: toNum(row.lipoveni_1910),
      altii_1910: toNum(row.altii_1910),
      dominant_1910: row.dominant_1910,
      dominant_1910_pct: Number(row.dominant_1910_pct || 0),

      lang1910_romanian: toNum(row.lang1910_romanian),
      lang1910_ruthenian: toNum(row.lang1910_ruthenian),
      lang1910_german: toNum(row.lang1910_german),
      lang1910_polish: toNum(row.lang1910_polish),
      lang1910_bms: toNum(row.lang1910_bms),
      lang1910_magyar: toNum(row.lang1910_magyar),
      lang1910_other: toNum(row.lang1910_other),

      total_1900: tot1900,
      romani_1900: toNum(row.romani_1900),
      ruteni_1900: toNum(row.ruteni_1900),
      hutani_1900: toNum(row.hutani_1900),
      evrei_1900: jew1900,
      germani_1900: toNum(row.germani_1900),
      poloni_1900: toNum(row.poloni_1900),
      maghiari_1900: toNum(row.maghiari_1900),
      lipoveni_1900: toNum(row.lipoveni_1900),
      altii_1900: toNum(row.altii_1900),
      dominant_1900: row.dominant_1900,

      lang1900_romanian: toNum(row.lang1900_romanian),
      lang1900_ruthenian: toNum(row.lang1900_ruthenian),
      lang1900_german: toNum(row.lang1900_german),
      lang1900_polish: toNum(row.lang1900_polish),
      lang1900_magyar: toNum(row.lang1900_magyar),
      lang1900_bms: toNum(row.lang1900_bms),
      lang1900_other: toNum(row.lang1900_other),

      rel1900_orthodox: orth1900,
      rel1900_greek_catholic: gk1900,
      rel1900_rom_cath_only: romCathOnly,
      rel1900_other_est: otherRel1900,

      pop_diff_1900_1910: toNum(row.pop_diff_1900_1910),
      pop_pct_change_1900_1910: Number(row.pop_pct_change_1900_1910 || 0),

      district_pre1893: row.district_pre1893 || row.district_code,
      court_pre1893: row.court_pre1893 || '',

      status_1890: row.status_1890 || 'exact_1to1',
      has_eth_1890: toNum(row.has_eth_1890),
      houses_1890: toNum(row.houses_1890),
      male_1890: toNum(row.male_1890),
      female_1890: toNum(row.female_1890),
      total_1890: tot1890,
      romani_1890: toNum(row.romani_1890),
      ruteni_1890: toNum(row.ruteni_1890),
      hutani_1890: toNum(row.hutani_1890),
      evrei_1890: jew1890,
      germani_1890: toNum(row.germani_1890),
      poloni_1890: toNum(row.poloni_1890),
      maghiari_1890: toNum(row.maghiari_1890),
      lipoveni_1890: toNum(row.lipoveni_1890),
      altii_1890: toNum(row.altii_1890),
      dominant_1890: row.dominant_1890 || 'none',
      lang1890_romanian: toNum(row.lang1890_romanian),
      lang1890_ruthenian: toNum(row.lang1890_ruthenian),
      lang1890_german: toNum(row.lang1890_german),
      lang1890_polish: toNum(row.lang1890_polish),
      lang1890_magyar: toNum(row.lang1890_magyar),
      lang1890_bms: 0,
      lang1890_other: toNum(row.lang1890_other),
      rel1890_orthodox: orth1890,
      rel1890_greek_catholic: gk1890,
      rel1890_rom_cath_only: romCathOnly90,
      rel1890_other_est: otherRel1890,
      rel1890_evangelical: toNum(row.rel1890_evangelical),

      status_1880: row.status_1880 || 'missing_1880_pdf_pp17_24',
      has_1880: toNum(row.has_1880),
      has_eth_1880: toNum(row.has_eth_1880),
      houses_1880: toNum(row.houses_1880),
      male_1880: toNum(row.male_1880),
      female_1880: toNum(row.female_1880),
      total_1880: toNum(row.total_1880),
      romani_1880: toNum(row.romani_1880),
      ruteni_1880: toNum(row.ruteni_1880),
      hutani_1880: toNum(row.hutani_1880),
      evrei_1880: toNum(row.evrei_1880),
      germani_1880: toNum(row.germani_1880),
      altii_1880: toNum(row.altii_1880),
      lang1880_romanian: toNum(row.lang1880_romanian),
      lang1880_ruthenian: toNum(row.lang1880_ruthenian),
      lang1880_german: toNum(row.lang1880_german),
      lang1880_other: toNum(row.lang1880_other),
      rel1880_orthodox: toNum(row.rel1880_orthodox),
      rel1880_catholic_all: toNum(row.rel1880_catholic_all),
      rel1880_other_col: toNum(row.rel1880_other_col),

      status_1869: row.status_1869 || 'exact_1to1',
      has_1869: toNum(row.has_1869),
      houses_1869: toNum(row.houses_1869),
      male_1869: toNum(row.male_1869),
      female_1869: toNum(row.female_1869),
      total_1869: toNum(row.total_1869),

      county_interwar: row.county_interwar || '',
      plasa_1930: row.plasa_1930 || '',
      name_1930_ro: row.name_1930_ro || '',

      status_1919: row.status_1919 || 'exact_1to1',
      has_1919: toNum(row.has_1919),
      houses_1919: toNum(row.houses_1919),
      households_1919: toNum(row.households_1919),
      male_1919: toNum(row.male_1919),
      female_1919: toNum(row.female_1919),
      total_1919: toNum(row.total_1919),

      status_1930: row.status_1930 || 'exact_1to1',
      has_1930: toNum(row.has_1930),
      has_eth_1930: toNum(row.has_eth_1930),
      total_1930: toNum(row.total_1930),
      romani_1930: toNum(row.romani_1930),
      ruteni_1930: toNum(row.ruteni_1930),
      hutani_1930: toNum(row.hutani_1930),
      evrei_1930: toNum(row.evrei_1930),
      germani_1930: toNum(row.germani_1930),
      poloni_1930: toNum(row.poloni_1930),
      rusi_1930: toNum(row.rusi_1930),
      maghiari_1930: toNum(row.maghiari_1930),
      romi_1930: toNum(row.romi_1930),
      altii_1930: toNum(row.altii_1930),
      lang1930_romanian: toNum(row.lang1930_romanian),
      lang1930_ruthenian: toNum(row.lang1930_ruthenian),
      lang1930_yiddish: toNum(row.lang1930_yiddish),
      lang1930_german: toNum(row.lang1930_german),
      lang1930_polish: toNum(row.lang1930_polish),
      lang1930_russian: toNum(row.lang1930_russian),
      lang1930_magyar: toNum(row.lang1930_magyar),
      lang1930_other: toNum(row.lang1930_other),

      status_1941: row.status_1941 || 'exact_1to1',
      has_1941: toNum(row.has_1941),
      houses_1941: toNum(row.houses_1941),
      total_1941: toNum(row.total_1941),
      repatriation_1940_flag: toNum(row.repatriation_1940_flag),

      cernauti_metro_1941: toNum(row.cernauti_metro_1941),
      cernauti_metro_1930: toNum(row.cernauti_metro_1930),
      cernauti_metro_1919: toNum(row.cernauti_metro_1919),
      cernauti_metro_1910: toNum(row.cernauti_metro_1910),
      cernauti_metro_1900: toNum(row.cernauti_metro_1900),
      cernauti_metro_1890: toNum(row.cernauti_metro_1890),
      cernauti_metro_1880: toNum(row.cernauti_metro_1880),
      cernauti_metro_1869: toNum(row.cernauti_metro_1869),
      cernauti_metro_breakdown_1930: metro1930,
      cernauti_metro_lang1930: metroLang1930,
      cernauti_metro_breakdown_1910: metro1910,
      cernauti_metro_lang1910: metroLang1910,
      cernauti_metro_breakdown_1900: metro1900,
      cernauti_metro_lang1900: metroLang1900,
      cernauti_metro_rel1900: metroRel1900,
      cernauti_metro_breakdown_1890: metro1890,
      cernauti_metro_lang1890: metroLang1890,
      cernauti_metro_rel1890: metroRel1890,
      cernauti_metro_breakdown_1880: metro1880,
      cernauti_metro_lang1880: metroLang1880,
      cernauti_metro_rel1880: metroRel1880,

      wikidata_id: row.wikidata_id || '',
      wikipedia_url: row.wikipedia_url || '',
      wikipedia_url_de: row.wikipedia_url_de || row.wikipedia_url || '',
      wikipedia_url_en: row.wikipedia_url_en || row.wikipedia_url || '',
      wikipedia_url_pl: row.wikipedia_url_pl || row.wikipedia_url_en || row.wikipedia_url || '',
      wikipedia_url_uk: row.wikipedia_url_uk || row.wikipedia_url_en || row.wikipedia_url || '',
      wikipedia_url_hu: row.wikipedia_url_hu || row.wikipedia_url_en || row.wikipedia_url || '',
      wikipedia_url_he: row.wikipedia_url_he || row.wikipedia_url_en || row.wikipedia_url || '',
      history_ro: row.history_ro || '',
      history_de: row.history_de || row.history_ro || '',
      history_en: row.history_en || row.history_ro || '',
      history_pl: row.history_pl || row.history_en || row.history_ro || '',
      history_uk: row.history_uk || row.history_en || row.history_ro || '',
      history_hu: row.history_hu || row.history_en || row.history_ro || '',
      history_he: row.history_he || row.history_en || row.history_ro || '',
    };
  });

  const DISTRICT_EN_NAMES = {
    cernauti_all: 'Cernăuți (City & Rural District)',
    cernauti_urban: 'Cernăuți (City & Suburbs)',
    cernauti_rural: 'Cernăuți (Rural District)',
    campulung: 'Câmpulung',
    cotman: 'Coțmani (Kotzman)',
    gura_humorului: 'Gura Humorului',
    radauti: 'Rădăuți',
    siret: 'Siret',
    storojinet: 'Storojineț',
    suceava: 'Suceava',
    vascauti: 'Vășcăuți pe Ceremuș',
    vijnita: 'Vijnița',
    zastavna: 'Zastavna',
  };

  const DISTRICT_PL_NAMES = {
    cernauti_all: 'Czerniowce (miasto i powiat)',
    cernauti_urban: 'Czerniowce (miasto i przedmieścia)',
    cernauti_rural: 'Czerniowce (powiat wiejski)',
    campulung: 'Kimpulung Mołdawski',
    cotman: 'Kocmań',
    gura_humorului: 'Gura Humora',
    radauti: 'Radowce',
    siret: 'Seret',
    storojinet: 'Storożyniec',
    suceava: 'Suczawa',
    vascauti: 'Waszkowce nad Czeremoszem',
    vijnita: 'Wyżnica',
    zastavna: 'Zastawna',
  };

  const DISTRICT_UK_NAMES = {
    cernauti_all: 'Чернівці (місто та повіт)',
    cernauti_urban: 'Чернівці (місто та передмістя)',
    cernauti_rural: 'Чернівці (сільський повіт)',
    campulung: 'Кимполунг',
    cotman: 'Кіцмань',
    gura_humorului: 'Ґура-Гумора',
    radauti: 'Радівці',
    siret: 'Сірет',
    storojinet: 'Сторожинець',
    suceava: 'Сучава',
    vascauti: 'Вашківці на Черемоші',
    vijnita: 'Вижниця',
    zastavna: 'Заставна',
  };

  const DISTRICT_HU_NAMES = {
    cernauti_all: 'Csernovic (város és járás)',
    cernauti_urban: 'Csernovic (város és elővárosok)',
    cernauti_rural: 'Csernovic (vidéki járás)',
    campulung: 'Moldvahosszúmező',
    cotman: 'Kocmán',
    gura_humorului: 'Gurahumora',
    radauti: 'Radóc',
    siret: 'Szeretvásár',
    storojinet: 'Sztorozsinec',
    suceava: 'Szucsáva',
    vascauti: 'Vaskóc a Cseremoson',
    vijnita: 'Vizsnica',
    zastavna: 'Zasztavna',
  };

  const DISTRICT_HE_NAMES = {
    cernauti_all: 'צ׳רנוביץ (עיר ונפה)',
    cernauti_urban: 'צ׳רנוביץ (עיר ופרברים)',
    cernauti_rural: 'צ׳רנוביץ (נפה כפרית)',
    campulung: 'קימפולונג',
    cotman: 'קוצמן',
    gura_humorului: 'גורה הומורה',
    radauti: 'רדאוץ',
    siret: 'סירט',
    storojinet: 'סטורוז׳ינץ',
    suceava: 'סוצ׳אווה',
    vascauti: 'ושקאוץ על הצ׳רמוש',
    vijnita: 'ויז׳ניץ',
    zastavna: 'זסטבנה',
  };

  const districts = rawDists.map((d) => ({
    district_key: d.district_key,
    name_ro: d.name_ro,
    name_de: d.name_de,
    name_en: DISTRICT_EN_NAMES[d.district_key] || d.name_ro,
    name_pl: DISTRICT_PL_NAMES[d.district_key] || d.name_ro,
    name_uk: DISTRICT_UK_NAMES[d.district_key] || d.name_ro,
    name_hu: DISTRICT_HU_NAMES[d.district_key] || d.name_ro,
    name_he: DISTRICT_HE_NAMES[d.district_key] || d.name_ro,
    localities_count: toNum(d.localities_count),
    total_1910: toNum(d.total_1910),
    total_1900: toNum(d.total_1900),
    romani_1910: toNum(d.romani_1910),
    ruteni_1910: toNum(d.ruteni_1910),
    hutani_1910: toNum(d.hutani_1910),
    evrei_1910: toNum(d.evrei_1910),
    germani_1910: toNum(d.germani_1910),
    poloni_1910: toNum(d.poloni_1910),
    maghiari_1910: toNum(d.maghiari_1910),
    lipoveni_1910: toNum(d.lipoveni_1910),
  }));

  const districtsPre1893 = rawDistsPre.map((d) => ({
    district_key: d.district_key,
    name_ro: d.name_ro,
    name_de: d.name_de,
    name_en: DISTRICT_EN_NAMES[d.district_key] || d.name_ro,
    name_pl: DISTRICT_PL_NAMES[d.district_key] || d.name_ro,
    name_uk: DISTRICT_UK_NAMES[d.district_key] || d.name_ro,
    name_hu: DISTRICT_HU_NAMES[d.district_key] || d.name_ro,
    name_he: DISTRICT_HE_NAMES[d.district_key] || d.name_ro,
    localities_count: toNum(d.localities_count),
    total_1869: toNum(d.total_1869),
    total_1880: toNum(d.total_1880),
    total_1890: toNum(d.total_1890),
    romani_1880: toNum(d.romani_1880),
    ruteni_1880: toNum(d.ruteni_1880),
    evrei_1880: toNum(d.evrei_1880),
    romani_1890: toNum(d.romani_1890),
    ruteni_1890: toNum(d.ruteni_1890),
    hutani_1890: toNum(d.hutani_1890),
    evrei_1890: toNum(d.evrei_1890),
    germani_1890: toNum(d.germani_1890),
    poloni_1890: toNum(d.poloni_1890),
    maghiari_1890: toNum(d.maghiari_1890),
    lipoveni_1890: toNum(d.lipoveni_1890),
  }));

  const districtsInterwar = rawDistsInterwar.map((d) => ({
    district_key: d.district_key,
    name_ro: d.name_ro,
    name_de: d.name_de,
    name_en: DISTRICT_EN_NAMES[d.district_key] || d.name_ro,
    name_pl: DISTRICT_PL_NAMES[d.district_key] || d.name_ro,
    name_uk: DISTRICT_UK_NAMES[d.district_key] || d.name_ro,
    name_hu: DISTRICT_HU_NAMES[d.district_key] || d.name_ro,
    name_he: DISTRICT_HE_NAMES[d.district_key] || d.name_ro,
    localities_count: toNum(d.localities_count),
    total_1930: toNum(d.total_1930),
    total_1941: toNum(d.total_1941),
    houses_1941: toNum(d.houses_1941),
    duchy_1930: toNum(d.duchy_1930),
    duchy_1941: toNum(d.duchy_1941),
    romani_1930: toNum(d.romani_1930),
    ruteni_1930: toNum(d.ruteni_1930),
    hutani_1930: toNum(d.hutani_1930),
    evrei_1930: toNum(d.evrei_1930),
    germani_1930: toNum(d.germani_1930),
    poloni_1930: toNum(d.poloni_1930),
    rusi_1930: toNum(d.rusi_1930),
    maghiari_1930: toNum(d.maghiari_1930),
    romi_1930: toNum(d.romi_1930),
    altii_1930: toNum(d.altii_1930),
  }));

  return { localities, districts, districtsPre1893, districtsInterwar, frameMeta, historicalSeries };
}

/**
 * Builds the GeoJSON FeatureCollection for MapLibre rendering, optionally aggregating
 * Cernăuți's 5 suburbs into the single Nistor "Cernăuți cu 85.000 locuitori" symbol,
 * and updating Căpitănie / Județ vs. Judecătorie / Plasă capital ranks dynamically across
 * pre-1893 (8 districts), 1900–1919 (11 districts), and 1930–1941 (5 interwar counties).
 */
export function buildLocalitiesGeoJSON(localities, { expandSuburbs = false, lang = 'ro', censusYear = '1910' } = {}) {
  const numYr = Number(censusYear);
  const pre1893 = numYr < 1893;
  const interwar = numYr >= 1925;
  const DISTRICT_CAPITALS = interwar
    ? new Set([
        'cernauti_urban_00', 'campulung_00', 'radauti_00', 'storojinet_00', 'suceava_00',
      ])
    : pre1893
      ? new Set([
          'cernauti_urban_00', 'cotman_00', 'vijnita_00', 'storojinet_00',
          'siret_00', 'radauti_00', 'suceava_00', 'campulung_00',
        ])
      : new Set([
          'cernauti_urban_00', 'cotman_00', 'vascauti_00', 'vijnita_00', 'storojinet_00',
          'siret_00', 'radauti_00', 'suceava_00', 'gura_humorului_00', 'campulung_00', 'campulung_27',
        ]);
  const SUBDISTRICT_CAPITALS = interwar
    ? new Set([
        'cotman_00', 'zastavna_00', 'vascauti_00', 'vijnita_00', 'siret_00',
        'gura_humorului_00', 'campulung_27', 'gura_humorului_27', 'cernauti_rural_33',
        'vijnita_23', 'radauti_20', 'storojinet_09',
      ])
    : pre1893
      ? new Set([
          'zastavna_00', 'gura_humorului_00', 'campulung_27', 'cernauti_rural_33',
          'vascauti_12', 'radauti_20', 'gura_humorului_27', 'vijnita_18',
        ])
      : new Set([
          'zastavna_00', 'cernauti_rural_33', 'cernauti_rural_02', 'vascauti_13',
          'storojinet_09', 'radauti_20', 'gura_humorului_27', 'campulung_24',
        ]);

  const CLASSIC_DE_CAPITALS = {
    cernauti_urban_00: 'CZERNOWITZ',
    cotman_00: 'KOTZMAN',
    vascauti_00: 'WASCHKOUTZ',
    vijnita_00: 'WIZNITZ',
    storojinet_00: 'STOROJINET',
    siret_00: 'SERETH',
    radauti_00: 'RADAUTZ',
    suceava_00: 'SUCZAWA',
    gura_humorului_00: 'GURAHUMORA',
    campulung_00: 'KIMPOLUNG',
    campulung_27: 'DORNA-WATRA',
    cernauti_rural_33: 'SADAGURA',
    zastavna_00: 'ZASTAVNA',
    cernauti_rural_02: 'BOIAN',
    radauti_20: 'SELETIN',
    gura_humorului_27: 'SOLCA',
    campulung_24: 'STULPICANI',
    storojinet_09: 'CIUDEIU',
  };

  const CLASSIC_RO_CAPITALS = {
    cernauti_urban_00: 'CERNĂUȚI',
    cotman_00: 'COTMAN',
    vascauti_00: 'VAȘCĂUȚI',
    vijnita_00: 'VIJNIȚA',
    storojinet_00: 'STOROJINEȚ',
    siret_00: 'SIRET',
    radauti_00: 'RĂDĂUȚI',
    suceava_00: 'SUCEAVA',
    gura_humorului_00: 'GURA-HOMORULUI',
    campulung_00: 'CÂMPULUNG',
    campulung_27: 'VATRA DORNEI',
    cernauti_rural_33: 'SADAGURA',
    zastavna_00: 'ZASTAVNA',
    cernauti_rural_02: 'BOIAN',
    radauti_20: 'SELETIN',
    gura_humorului_27: 'SOLCA',
    campulung_24: 'STULPICANI',
    storojinet_09: 'CIUDEIU',
  };

  const CLASSIC_EN_CAPITALS = {
    cernauti_urban_00: 'CHERNIVTSI',
    cotman_00: 'KITSMAN',
    vascauti_00: 'VASHKIVTSI',
    vijnita_00: 'VYZHNYTSIA',
    storojinet_00: 'STOROZHYNETS',
    siret_00: 'SIRET',
    radauti_00: 'RĂDĂUȚI',
    suceava_00: 'SUCEAVA',
    gura_humorului_00: 'GURA HUMORULUI',
    campulung_00: 'CÂMPULUNG',
    campulung_27: 'VATRA DORNEI',
    cernauti_rural_33: 'SADHORA',
    zastavna_00: 'ZASTAVNA',
    cernauti_rural_02: 'BOIANY',
    radauti_20: 'SELETYN',
    gura_humorului_27: 'SOLCA',
    campulung_24: 'STULPICANI',
    storojinet_09: 'CHUDEI',
  };

  const CLASSIC_PL_CAPITALS = {
    cernauti_urban_00: 'CZERNIOWCE',
    cotman_00: 'KOCMAŃ',
    vascauti_00: 'WASZKOWCE',
    vijnita_00: 'WYŻNICA',
    storojinet_00: 'STOROŻYNIEC',
    siret_00: 'SERET',
    radauti_00: 'RADOWCE',
    suceava_00: 'SUCZAWA',
    gura_humorului_00: 'GURA HUMORA',
    campulung_00: 'KIMPULUNG',
    campulung_27: 'WATRA DORNA',
    cernauti_rural_33: 'SADAGÓRA',
    zastavna_00: 'ZASTAWNA',
    cernauti_rural_02: 'BOJANY',
    radauti_20: 'SELETYN',
    gura_humorului_27: 'SOLKA',
    campulung_24: 'STULPICANI',
    storojinet_09: 'CZUDEJ',
  };

  const CLASSIC_UK_CAPITALS = {
    cernauti_urban_00: 'ЧЕРНІВЦІ',
    cotman_00: 'КІЦМАНЬ',
    vascauti_00: 'ВАШКІВЦІ',
    vijnita_00: 'ВИЖНИЦЯ',
    storojinet_00: 'СТОРОЖИНЕЦЬ',
    siret_00: 'СІРЕТ',
    radauti_00: 'РАДІВЦІ',
    suceava_00: 'СУЧАВА',
    gura_humorului_00: 'ҐУРА-ГУМОРА',
    campulung_00: 'КИМПОЛУНГ',
    campulung_27: 'ВАТРА-ДОРНЕЙ',
    cernauti_rural_33: 'САДГОРА',
    zastavna_00: 'ЗАСТАВНА',
    cernauti_rural_02: 'БОЯНИ',
    radauti_20: 'СЕЛЯТИН',
    gura_humorului_27: 'СОЛКА',
    campulung_24: 'СТУЛПІКАНЬ',
    storojinet_09: 'ЧУДЕЙ',
  };

  const CLASSIC_HU_LABELS = {
    cernauti_urban_00: 'CSERNOVIC',
    cotman_00: 'KOCMÁN',
    vascauti_00: 'VASKÓC',
    vijnita_00: 'VIZSNICA',
    storojinet_00: 'SZTOROZSINEC',
    siret_00: 'SZERETVÁSÁR',
    radauti_00: 'RADÓC',
    suceava_00: 'SZUCSÁVA',
    gura_humorului_00: 'GURAHUMORA',
    campulung_00: 'MOLDVAHOSSZÚMEZŐ',
    campulung_27: 'DORNAVÁTRA',
    cernauti_rural_33: 'SZADAGÓRA',
    zastavna_00: 'ZASZTAVNA',
    cernauti_rural_02: 'BOJÁN',
    radauti_20: 'SZELETIN',
    gura_humorului_27: 'SZOLKA',
    campulung_24: 'STULPICANI',
    storojinet_09: 'CSUDEJ',
    // Historic Bukovina Székely villages
    siret_16: 'Hadikfalva',
    radauti_01: 'Andrásfalva',
    siret_36: 'Istensegíts',
    suceava_13: 'Fogadjisten',
    gura_humorului_18: 'Józseffalva',
  };

  const CLASSIC_HE_LABELS = {
    cernauti_urban_00: 'צ׳רנוביץ',
    cotman_00: 'קוצמן',
    vascauti_00: 'ושקאוץ',
    vijnita_00: 'ויז׳ניץ',
    storojinet_00: 'סטורוז׳ינץ',
    siret_00: 'סירט',
    radauti_00: 'רדאוץ',
    suceava_00: 'סוצ׳אווה',
    gura_humorului_00: 'גורה הומורה',
    campulung_00: 'קימפולונג',
    campulung_27: 'ואטרה דורניי',
    cernauti_rural_33: 'סדיגורה',
    zastavna_00: 'זסטבנה',
    cernauti_rural_02: 'בויאן',
    radauti_20: 'סלטין',
    gura_humorului_27: 'סולקה',
    campulung_24: 'סטולפיקני',
    storojinet_09: 'צ׳ודיי',
    vijnita_23: 'פוטילה',
    vijnita_02: 'ברגומט',
    siret_17: 'הליבוקה',
    radauti_17: 'פוטנה',
    radauti_22: 'סוצ׳ביצה',
    gura_humorului_31: 'וורונץ',
    campulung_28: 'מולדוביצה',
    gura_humorului_08: 'קצ׳יקה',
    campulung_14: 'יאקובני',
    siret_12: 'פנטנה אלבה',
    siret_16: 'הדיקפלווה',
    vascauti_13: 'סטניבצי',
  };

  const features = [];
  const sorted = [...localities].sort((a, b) => a.total_1910 - b.total_1910);

  for (const loc of sorted) {
    if (!expandSuburbs && loc.status === 'suburbie') continue;

    const isCap = DISTRICT_CAPITALS.has(loc.id);
    const isSubCap = SUBDISTRICT_CAPITALS.has(loc.id);
    const cleanRo = loc.name_1910_ro.replace(/\s*\([^)]*\)/g, '');
    let label = CLASSIC_RO_CAPITALS[loc.id] || cleanRo;
    if (lang === 'de') {
      label = CLASSIC_DE_CAPITALS[loc.id] || loc.name_1910_de || cleanRo;
    } else if (lang === 'en') {
      label = CLASSIC_EN_CAPITALS[loc.id] || loc.name_en || cleanRo;
    } else if (lang === 'pl') {
      label = CLASSIC_PL_CAPITALS[loc.id] || loc.name_pl || cleanRo;
    } else if (lang === 'uk') {
      label = CLASSIC_UK_CAPITALS[loc.id] || loc.name_modern_uk || cleanRo;
    } else if (lang === 'hu') {
      label = CLASSIC_HU_LABELS[loc.id] || loc.name_hu || cleanRo;
    } else if (lang === 'he') {
      label = CLASSIC_HE_LABELS[loc.id] || loc.name_modern_he || cleanRo;
    }

    const effTotal1910 = (!expandSuburbs && loc.id === 'cernauti_urban_00' && loc.cernauti_metro_1910)
      ? loc.cernauti_metro_1910
      : loc.total_1910;

    features.push({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [loc.lon, loc.lat] },
      properties: {
        id: loc.id,
        sprite_id: `pie_${loc.id}`,
        label,
        cap_rank: isCap ? 2 : (isSubCap ? 1 : 0),
        sort_key: -effTotal1910,
        pop_1910: effTotal1910,
        country_today: loc.country_today,
      },
    });
  }

  return { type: 'FeatureCollection', features };
}
