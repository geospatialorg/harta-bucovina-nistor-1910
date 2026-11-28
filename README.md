# Harta Etnografică a Bucovinei (1910 · Ion I. Nistor) — Ediție Interactivă

**Proiect cartografic deschis realizat pentru [geo-spatial.org](https://geo-spatial.org) cu prilejul Zilei Bucovinei (28 noiembrie)**

Reconstituire cartografică 100% vectorială, georeferențiată și interactivă a celebrei ***Hărți etnografice a Bucovinei întocmite pe temeiul recenzământului oficial din 1910*** de istoricul **Ion I. Nistor** (litografiată la *Lito Göbl-Rasidescu București* în limba română la scara `1:300.000` și în limba germană la scara `1:350.000`), dublată de restituirea integrală și compararea interactivă a recensămintelor imperiale austriece de la **31 decembrie 1900** și **31 decembrie 1910** pentru toate cele **341 de localități și suburbii** ale Ducatului Bucovinei.

---

## Funcționalități principale

- **Comutare instantanee între Modul Clasic (`Nistor 1910`) și Modul Modern (`OpenFreeMap Positron`)**:
  - **Modul Clasic**: reconstruiește strict vectorial estetica litografiei originale — hârtie velină crem, banda portocalie a hotarului Bucovinei, hidrografia extrasă din OpenStreetMap etichetată curbat, inscripțiile teritoriilor vecine (`GALIȚIA / GALIZIEN`, `UNGARIA / SIEBENBÜRGEN`), precum și un **cadru `SVG` calculat dinamic la 60 FPS** cu dublul sistem de longitudine (**`la est de Ferro`** sus / **`la Est de Paris`** jos), stema vectorială a Bucovinei (`RO` / `DE`), cartușul titlului, explicația culorilor, legenda și scara grafică vie.
  - **Modul Modern**: fundal vectorial **OpenFreeMap Positron**, legendă structurată modernă, suprapunere la cerere a hărților istorice scanate georeferențiate (tile-uri statice WebP `z = 7..12`) și afișarea frontierei actuale România–Ucraina.
- **Comutare bilingvă `RO` / `DE`** după ambele ediții istorice (1915 și 1918/1919).
- **6 moduri tematice & filtrare multiplă pe grupuri etnice**:
  1. `1910 · Etnografic (Ion I. Nistor)` (cele 8 grupuri etnografice în 6 trepte de mărime);
  2. `1900 · Etnografic (Gemeindelexikon)`;
  3. `1900 ↔ 1910 · Comparație & Dinamică` (inele concentrice interior `1900` / exterior `1910` + halou de creștere demografică);
  4. `1910 · Limba oficială (Umgangssprache)` (statistica vieneză înaintea disocierii evreilor vorbitori de idiș, a huțanilor și a lipovenilor);
  5. `1900 · Structura confesională`;
  6. `Prezent · România vs. Ucraina` (`149` localități astăzi în România / jud. Suceava vs. `192` localități astăzi în Ucraina / reg. Cernăuți).
- **Analiză interactivă `uPlot` la mouseover și clic**, tabel explorator sortabil și filtrabil pentru toate cele 341 de localități, studiu istoric-cartografic (inclusiv episodul opririi hărții la **9/22 mai 1915** ca *„favorabilă tezei rusești”*) și descărcare directă de date deschise (`CSV`, `GeoParquet 1.1`, `PMTiles`, `GeoJSON`).

---

## Tehnologii Open Source utilizate

- **Frontend & Cartografie Web**: [MapLibre GL JS v5](https://maplibre.org), [PMTiles v4](https://docs.protomaps.com/pmtiles/), [GeoParquet 1.1](https://geoparquet.org) + [hyparquet](https://github.com/hyparam/hyparquet), [uPlot](https://github.com/leeoniya/uPlot), [OpenFreeMap Positron](https://openfreemap.org), [Vite v6](https://vite.dev).
- **Procesare geospațială & statistică (`scripts/`)**: Python 3, `GDAL / OGR 3.11`, `Rasterio`, `GeoPandas`, `Shapely`, `PyProj` (elipsoid Bessel 1841 / datum MGI Hermannskogel `EPSG:4312`), `PyArrow`, `SciPy`, `Pillow`, `PyMuPDF`.
- **Containerizare & CI/CD**: `Docker` (multi-stage build), `Nginx 1.27 Alpine` (configurat cu `Accept-Ranges: bytes` și MIME types pentru `.pmtiles` și `.parquet`), `GitHub Actions` + `GitHub Container Registry (ghcr.io)`.

---

## Rulare locală și cu Docker

### 1. Dezvoltare locală (Node.js 22+ & pnpm)

```bash
pnpm install
pnpm dev
# Build de producție în dist/:
pnpm build
```

### 2. Rulare containerizată cu Docker / Docker Compose

```bash
docker compose up -d --build
# Aplicația devine disponibilă la http://localhost:8080
```

Sau direct din imaginea publicată în GitHub Container Registry:

```bash
docker run -d --name harta-bucovina-1910 -p 8080:80 ghcr.io/geospatialorg/harta-bucovina-nistor-1910:latest
```

---

## Structura depozitului

- `src/` — codul sursă ESNext al aplicației interactive (`MapLibre GL JS`, `ClassicCartographicFrame`, `pie-sprites`, `uPlot`, studiu și documentație);
- `public/data/` — seturile de date deschise servite direct și oferite spre descărcare (`bukovina-1910.pmtiles`, `localities.parquet`, `districts.parquet`, `borders.parquet`, `bukovina-1900-1910-unificat.csv`, `bukovina-1910-recensamant.csv`, `bukovina-1900-recensamant.csv`, `bukovina-localities-enriched.geojson`);
- `public/tiles/` — piramidele statice `WebP` (`z = 7..12`) ale hărților istorice georeferențiate (`nistor-ro` și `nistor-de`);
- `public/assets/` — stemele istorice vectorizate (`stema-ro.svg`, `stema-de.svg`) și portretul de epocă al lui Ion I. Nistor (`ion-nistor-1914.jpg`);
- `scripts/` — pipeline-ul Python reproductibil de digitizare, spațializare, georeferențiere MGI Ferro/Paris, extracție morfologică a limitelor și generare `PMTiles` / `GeoParquet`;
- `articol-geo-spatial-harta-etnografica-bucovina-1910.md` — articolul științific complet de însoțire pentru **geo-spatial.org**.

---

## Licență și citare

Codul sursă este publicat sub licență **MIT**, iar seturile de date derivate sunt deschise (cu respectarea atribuirii **OpenStreetMap Contributors — ODbL**, **Bukovina Society of the Americas**, **Biblioteca Cernăuți**, **European Peoples Atlas**, **Wikidata / Wikipedia** și **geo-spatial.org**).
