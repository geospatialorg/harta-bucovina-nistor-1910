/**
 * Scholarly historical & cartographic study (`STUDY_HTML`, Tab 3),
 * Dedicated Open Data Downloads Hub (`DATA_HTML`, Tab 4 — CSV, GPKG EPSG:4326, GeoParquet, PMTiles, GeoJSON),
 * and Technical Implementation & Open Source Stack (`IMPLEMENTATION_HTML`, Tab 5).
 */

const GITHUB_REPO = 'https://github.com/geospatialorg/harta-bucovina-nistor-1910';
const GITHUB_SCRIPTS = `${GITHUB_REPO}/blob/main/scripts`;

export const STUDY_HTML = `
  <h2>1. Contextul istoric al anului 1910 și personalitatea istoricului Ion I. Nistor (1876–1962)</h2>

  <figure class="study-portrait">
    <img src="./assets/ion-nistor-1914.jpg" alt="Istoricul Ion I. Nistor în aprilie 1914, profesor la Universitatea din Cernăuți" loading="lazy" />
    <figcaption>
      <strong>Ion I. Nistor (1876–1962)</strong> în primăvara anului 1914, profesor la Universitatea din Cernăuți.<br/>
      <small>Sursă: revista <em>Luceafărul</em> (Sibiu, aprilie 1914) · Wikimedia Commons (domeniu public).</small>
    </figcaption>
  </figure>

  <p>
    La cumpăna anilor <strong>1909–1910</strong>, Ducatul Bucovinei (<em>Herzogtum Bukowina</em>, ridicat la rangul de țară autonomă a Coroanei habsburgice în 1849, cu o suprafață de 10.441 km²)
    reprezenta cel mai complex mozaic etno-confesional din Cisleithania: nicio etnie nu deținea majoritatea absolută (50%), iar recent adoptatul
    <strong>Compromis electoral bucovinean</strong> (<em>Bukowiner Ausgleich</em>, 1909–1910) împărțea corpul electoral în curii naționale bazate pe registre etnice (<em>nationale Kataster</em>).
    În acest context, ultimul recensământ imperial austriac de la <strong>31 decembrie 1910</strong> a căpătat o miză politică majoră pentru reprezentarea parlamentară, școli, Universitatea din Cernăuți și administrarea Fondului Bisericesc Ortodox.
  </p>
  <p>
    Născut la 4/16 august 1876 în cătunul Bivolărie din <strong>Vicovu de Sus</strong> (căpitănia Rădăuți), într-o familie de țărani bucovineni,
    <strong>Ion I. Nistor</strong> s-a format în rigoarea școlii istorice vieneze și germane (doctorat la Universitatea din Viena în 1909 sub îndrumarea lui Constantin Jireček și Alfons Dopsch, docență la Viena în 1911 și profesor agregat/titular de istoria sud-estului european la Universitatea din Cernăuți din 1912).
    Ales membru corespondent (1911) și apoi <strong>membru titular al Academiei Române (4 iunie 1915)</strong>, Nistor s-a refugiat în Regatul României în toamna anului 1914, după ocuparea Cernăuților de trupele țariste.
    La București a publicat sub egida Academiei Române monografia fundamentală <em>Românii și rutenii în Bucovina. Studiu istoric și statistic</em> (mai 1915) și a întocmit
    <strong>Harta etnografică a Bucovinei pe temeiul recensământului oficial din 1910</strong>. Trei ani mai târziu, la <strong>15/28 noiembrie 1918</strong>, chiar Nistor avea să redacteze Actul Unirii adoptat de Congresul General al Bucovinei, participând apoi ca ministru al Bucovinei și expert al delegației României la Conferința de Pace de la Paris (1919); după instaurarea regimului comunist, a fost întemnițat fără judecată la închisoarea din Sighet (1950–1955).
  </p>

  <h2>2. Istoria secretă a hărții (9/22 mai 1915): oprită de la tipar ca fiind „favorabilă tezei rusești”</h2>
  <p>
    În aprilie–mai 1915, guvernul Ion I. C. Brătianu purta tratative secrete extrem de dificile cu ministrul de externe țarist <strong>Serghei D. Sazonov</strong> privind intrarea României în război alături de Antantă.
    Petrogradul revendica nordul Bucovinei până la Prut (inclusiv Cernăuții), invocând majoritatea ruteană nord-pruteană și pretinsa ctitorire „rusească” a mănăstirilor bucovinene.
    Memoriile maiorului (ulterior general și academician) <strong>Radu R. Rosetti</strong> — șeful Biroului Operații din Marele Stat Major și nepot de soră al lui <strong>Ion Bianu</strong>, directorul Bibliotecii Academiei Române —,
    reproduse în volumul <em>Românii în „Marele Război”. Anul 1915</em> (Editura Militară / ISPAIM, 2015, <strong>Documentul nr. 87</strong>, pp. 205–211), dezvăluie o dublă intervenție extraordinară:
  </p>
  <blockquote>
    „S-au tipărit [hărțile Marelui Stat Major] la 14/27 mai 1915 (note în hârtiile mele). Cu puține zile înainte, la 9/22 mai 1915, oprisem să se publice de către Academia Română (după o convorbire cu I. Bianu)
    o hartă etnografică a Bucovinei, alcătuită de I. I. Nistor, pentru că era favorabilă tezei rusești (notă în hârtiile mele).”
    <br/>— <strong>Radu R. Rosetti</strong>, <em>Mărturisiri (1914–1919)</em> (Doc. 87, p. 208, nota 226)
  </blockquote>
  <p>
    Deși la 25 aprilie / 8 mai 1915 tot Rosetti îi comandase lui Ion Nistor memoriul istoric care demonta teza „ctitoriilor rusești” (predat atașatului britanic lt.-col. C. B. Thomson la 1/14 mai),
    harta etnografică întocmită de Nistor cu onestitate științifică după recensământul din 1910 ilustra limpede masa compactă de cercuri verzi rutene dintre Prut și Nistru (<strong>Zastavna 90,7%</strong>, <strong>Cotman 89,0%</strong>, <strong>Vașcăuți 84,2%</strong>).
    Această intervenție explică de ce volumul academic <em>Românii și rutenii în Bucovina</em> (prefațat <em>„Maiu 1915”</em>) a apărut <strong>fără hartă anexată</strong>, planșa românească (<code>Scara 1:300.000</code>) fiind tipărită separat ca foaie volantă la <em>Lito Göbl-Rasidescu București</em>, iar reintegrarea ei oficială în volum (redusă fotolitografic 6:7 la <code>1:350.000</code>) s-a produs abia în ediția germană <em>Der nationale Kampf in der Bukowina</em> (1918/1919), după prăbușirea Imperiului Țarist!
  </p>

  <h2>3. Recensămintele din 1900 și 1910: arheologia surselor și corecțiile matematice</h2>
  <p>
    Izbucnirea Primului Război Mondial a oprit tipărirea la Viena a volumului <em>Spezialortsrepertorium XIII: Bukowina (1910)</em> — motiv pentru care colecțiile digitale europene (precum <em>European Peoples Atlas</em>) conțin doar <em>Gemeindelexikon der Bukowina</em> de la <strong>31 decembrie 1900</strong> (728.252 populație civilă / 730.195 cu garnizoana, în 9 căpitănii rurale, cu date oficiale complete atât pentru <em>Umgangssprache</em>, cât și pentru confesiuni).
    Rezultatele oficiale din <strong>31 decembrie 1910</strong> au fost publicate local la Cernăuți în <strong><em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina, Heft XVII</em> (Czernowitz, 1913)</strong> și transpuse integral pe cele <strong>341 de localități și suburbii</strong> de <strong>I. E. Torouțiu</strong> în volumul <em>Poporația și clasele sociale din Bucovina</em> (București, 1916, pp. 61–82 și 121–125).
  </p>
  <p>
    Verificarea matricială încrucișată (pe linii și coloane) realizată în acest proiect a confirmat o concordanță de 100% cu totalul civil al provinciei (<strong>794.869 locuitori</strong>; 800.098 cu garnizoana și străinii) și a scos la iveală <strong>trei erori de zețărie din ediția Torouțiu 1916</strong>: în special la comuna suburbană <strong>Rohozna</strong> (p. 63, poz. 32), unde zețarul a inversat cifra miilor între coloanele alăturate (tipărind <code>1.428</code> ruteni și <code>2.279</code> evrei în loc de valorile reale <strong><code>2.428</code> ruteni și <code>1.279</code> evrei</strong>, confirmate atât de <em>Tabela Auxiliară</em> de la p. 121, cât și de diagrama desenată de Ion Nistor pe hartă!), precum și la <em>Gropana</em> (<code>4</code> poloni, nu <code>40</code>) și <em>Șcheia / Românești</em>.
  </p>

  <table>
    <thead>
      <tr>
        <th>Grup etnografic (cheia Nistor)</th>
        <th>Umgangssprache 1900 (Viena)</th>
        <th>Etnografic 1900</th>
        <th>Etnografic 1910 (Nistor / Torouțiu)</th>
        <th>Pondere 1910</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Români</strong></td><td>229.018</td><td>229.018 (31,45%)</td><td><strong>273.254</strong></td><td><strong>34,38%</strong></td></tr>
      <tr><td><strong>Ruteni (fără huțani în cheia Nistor)</strong></td><td>297.928 <em>(incl. huțani &amp; lip.)</em></td><td>252.043 (34,61%)</td><td><strong>253.557</strong></td><td><strong>31,90%</strong></td></tr>
      <tr><td><strong>Huțani (Carpații Bucovinei)</strong></td><td>— <em>(incluși la ruteană)</em></td><td>42.905 (5,89%)</td><td><strong>48.312</strong></td><td><strong>6,08%</strong></td></tr>
      <tr><td><strong>Evrei (confesional mozaici)</strong></td><td>— <em>(idiș interzis; ~93% la germană)</em></td><td>96.150 (13,20%)</td><td><strong>102.919</strong></td><td><strong>12,95%</strong></td></tr>
      <tr><td><strong>Nemți (etnici germani creștini)</strong></td><td>159.486 <em>(incl. evrei idiș)</em></td><td>63.336 (8,70%)</td><td><strong>73.073</strong></td><td><strong>9,19%</strong></td></tr>
      <tr><td><strong>Poloni (incl. armeni-catolici polonofoni)</strong></td><td>26.857</td><td>26.857 (3,69%)</td><td><strong>30.580</strong></td><td><strong>3,85%</strong></td></tr>
      <tr><td><strong>Maghiari (secui din Bucovina)</strong></td><td>9.516</td><td>9.516 (1,31%)</td><td><strong>10.391</strong></td><td><strong>1,31%</strong></td></tr>
      <tr><td><strong>Lipoveni (ruși staroveri)</strong></td><td>— <em>(incluși la ruteană/altele)</em></td><td>2.980 (0,41%)</td><td><strong>3.232</strong></td><td><strong>0,41%</strong></td></tr>
      <tr><td><strong>TOTAL POPULAȚIE CIVILĂ</strong></td><td><strong>728.252</strong> <em>(730.195 tot.)</em></td><td><strong>728.252</strong></td><td><strong>794.869</strong> <em>(800.098 tot.)</em></td><td><strong>100,00%</strong></td></tr>
    </tbody>
  </table>

  <h2>4. Analiză cartografică, dublul meridian (Ferro / Paris), limitări și situația actuală (RO / UA)</h2>
  <ul>
    <li>
      <strong>Dublul sistem de referință pentru longitudine:</strong> Latura superioară a cadrului măsoară longitudinea <em>„la est de Ferro”</em> (42°30′ … 44°), conform foilor topografice austriece MGI (elipsoid Bessel 1841, datum Hermannskogel), iar latura inferioară măsoară longitudinea <em>„la Est de Paris”</em> (22°30′ … 24°), întrucât meridianul convențional Ferro era definit exact la <strong>20°00′00″ vest de Observatorul din Paris</strong> (adică 17°39′46″ vest de Greenwich; meridianul central <code>43° Ferro = 23° Paris</code> corespunde la <code>25°19′54″ E Greenwich</code>). Georeferențierea celor 12 intersecții de caroiaj confirmă o precizie remarcabilă: RMSE afin de <strong>371,7 m</strong> (1,24 mm pe hartă) la ediția română și <strong>380,7 m</strong> (1,08 mm) la ediția germană.
    </li>
    <li>
      <strong>Dovada pietrei litografice comune și datarea post-octombrie 1913:</strong> Ediția germană (<code>1:350.000</code>) a fost obținută prin reducere fotolitografică 6:7 de pe piatra românească (<code>1:300.000</code>): toate satele, râurile și chiar inscripțiile marginale <em>„la est de Ferro”</em> / <em>„la Est de Paris”</em> au rămas în limba română pe harta germană, regravându-se doar titlul, stema, legenda, cele 11 reședințe de căpitănat (inclusiv <em>Vatra Dornei / Dorna-Watra</em>, înființată la 1 octombrie 1913) și țările vecine (unde <em>UNGARIA</em> devine <em>SIEBENBÜRGEN</em> la 1918).
    </li>
    <li>
      <strong>Limitări tehnice și politice (idișul, romii, armenii, huțanii):</strong> Criteriul austriac al <em>Umgangssprache</em> interzicea declararea limbii idiș (umflând artificial germanii de la ~9% la >21% — distorsionare recunoscută chiar de istoricul german Raimund F. Kaindl în <em>Petermanns Mitteilungen</em>, august 1915). Nistor corectează statutul evreilor și individualizează huțanii (~48.312) și lipovenii (3.232), însă <strong>armenii</strong> (998 confesional în 1910 la Cernăuți, Suceava și Siret) și <strong>romii</strong> (câteva mii de locuitori în vetrele mănăstirești și rurale, ortodocși) nu apar ca grupuri distincte în legendă. De asemenea, diagramele circulare punctuale suprareprezintă vizual podișul dens populat Prut–Nistru în raport cu întinsul areal montan românesc al Câmpulungului și Dornei (~35% din teritoriu).
    </li>
    <li>
      <strong>Împărțirea actuală între România și Ucraina:</strong> Din cele <strong>341 de unități administrativ-statistice</strong> recenzate la 1910, <strong>149 de localități</strong> (295.446 locuitori în 1910, adică 37,2% — majoritar români 64,9%) se află astăzi în <strong>România</strong> (jud. Suceava), iar <strong>192 de localități și suburbii</strong> (499.423 locuitori în 1910, adică 62,8% — 47,9% ruteni, 16,3% români / 81.483 suflete în bazinul Storojineț–Hliboca–Boian–Mahala, 15,6% evrei) se află astăzi în <strong>Ucraina</strong> (reg. Cernăuți).
    </li>
  </ul>

  <h2>5. Surse de date, izvoare istorice și referințe bibliografice</h2>
  <ol class="study-refs-list">
    <li><strong>Nistor, Ion I.</strong> (c. 1915), <em>Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910</em>, Scara 1:300.000, Lito Göbl-Rasidescu, București — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnic_Distribution_1910_Romanian.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (scan RO) ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1918 [1919]), <em>Ethnographische Landkarte der Bukowina nach der Volkszählung von 1910</em>, Maßstab 1:350.000, Lito Göbl-Rasidescu, București — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnographic-1910-scaled.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (scan DE) ↗</a></li>
    <li><strong>Statistisches Landesamt des Herzogtums Bukowina</strong> (1913), <em>Die Ergebnisse der Volks- und Viehzählung vom 31. Dez. 1910 im Herzogtume Bukowina nach den Angaben der k. k. Statistischen Zentral-Kommission in Wien</em>, în <em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina</em>, Heft XVII, Czernowitz.</li>
    <li><strong>Torouțiu, Ilie E.</strong> (1916), <em>Poporația și clasele sociale din Bucovina</em>, Biblioteca „Bucovina” nr. 1, Tipografia „Lupta” N. Stroilă, București — <a href="https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf" target="_blank" rel="noopener noreferrer">Ediție digitală Biblioteca Cernăuți (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, k. k. Hof- und Staatsdruckerei, Wien — set de date tabularizat prin <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
    <li><strong>Spânu, Alin; Șperlea, Florin (coord.)</strong> (2015), <em>Românii în „Marele Război”. Anul 1915. Documente, impresii, mărturii</em>, Editura Militară / ISPAIM, București, Doc. 87 (pp. 205–211, nota 226, p. 208, după <strong>Radu R. Rosetti</strong>, <em>Mărturisiri 1914–1919</em>, ed. Maria Georgescu, București, 1997) — <a href="https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Digitală ISPAIM ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1915), <em>Românii și rutenii în Bucovina. Studiu istoric și statistic</em>, Edițiunea Academiei Române, București, XX + 209 p.; <strong>idem</strong> (1918), <em>Der nationale Kampf in der Bukowina. Mit einer ethnographischen Karte der Bukowina</em>, Carol Göbl – I. St. Rasidescu, București, XVIII + 227 p.</li>
    <li><strong>Kaindl, Raimund Friedrich</strong> (1894), <em>Die Huzulen. Ihr Leben, ihre Sitten und ihre Volksüberlieferung</em>, Alfred Hölder, Wien; <strong>idem</strong> (1915), „Das Ansiedlungswesen in der Bukowina”, în <em>Petermanns Geographische Mitteilungen</em>, Jg. 61, Gotha.</li>
    <li><strong>Brix, Emil</strong> (1982), <em>Die Umgangssprachen in Altösterreich zwischen Agitation und Assimilation (1880–1910)</em>, Böhlau, Wien–Köln–Graz.</li>
    <li><strong>Ungureanu, Constantin</strong> (2003), <em>Bucovina în perioada stăpânirii austriece (1774–1918): aspecte etnodemografice și confesionale</em>, Civitas, Chișinău; <strong>Iacobescu, Mihai</strong> (1993), <em>Din istoria Bucovinei, vol. I (1774–1862)</em>, Editura Academiei Române, București.</li>
    <li><strong>Date geospațiale, enciclopedice și iconografice deschise:</strong> <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap Contributors (Overpass &amp; Nominatim API, licență ODbL) ↗</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (stilul Positron) ↗</a> · <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata ↗</a> · <a href="https://ro.wikipedia.org" target="_blank" rel="noopener noreferrer">Wikipedia în limba română ↗</a> · portret Ion I. Nistor: <a href="https://commons.wikimedia.org/wiki/File:Ion_Nistor_Luceaferul_Apr_1914.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons (revista Luceafărul, aprilie 1914) ↗</a>.</li>
  </ol>
`;

export const DATA_HTML = `
  <h2>Descărcare date deschise (CSV, GeoPackage EPSG:4326, GeoParquet, PMTiles, GeoJSON)</h2>
  <p>
    Toate seturile de date statistice (recensămintele din 1900 și 1910) și straturile geospațiale reconstituite în cadrul proiectului sunt publicate sub licență deschisă, gata de utilizare în <code>QGIS</code>, <code>ArcGIS</code>, <code>PostGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code> sau <code>R</code>.
  </p>

  <h3>1. Date statistice tabulare (CSV · UTF-8)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv">CSV · Unificat</span>
      <strong>Tabel comparativ 1900 ↔ 1910 (341 localități)</strong>
      <span>Toate seriile etnice Nistor, Umgangssprache 1900, confesiuni, coordonate WGS84, RO/UA azi, Wikidata &amp; Wikipedia (~150 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910-recensamant.csv" download="bukovina-1910-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1910</span>
      <strong>Recensământul din 31 dec. 1910 (Torouțiu / Heft XVII)</strong>
      <span>Cele 341 de localități și suburbii digitizate și validate matematic 100% pe linii și coloane (~115 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1900-recensamant.csv" download="bukovina-1900-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1900</span>
      <strong>Recensământul din 31 dec. 1900 (Gemeindelexikon)</strong>
      <span>Cele 817 înregistrări primare: comune (Ortsgemeinden) și moșii (Gutsgebiete) din ediția vieneză 1907 (~172 KB)</span>
    </a>
  </div>

  <h3>2. Pachete geospațiale GIS standard — GeoPackage (GPKG · EPSG:4326) &amp; GeoJSON</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-complet.gpkg" download="bukovina-1900-1910-complet.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326 · Multi-strat</span>
      <strong>Pachet complet Bucovina 1910 (toate cele 7 straturi)</strong>
      <span>Conține localitățile, cele 11 căpitănii, hotarul Ducatului, ierarhia limitelor + RO–UA, râurile OSM, căile ferate și caroiajul (~780 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-1900-1910.gpkg" download="bukovina-localities-1900-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Localități spațializate 1900–1910 (Puncte)</strong>
      <span>Cele 341 de localități și suburbii cu toate atributele demografice, confesionale și istorice (~412 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-districts-1910.gpkg" download="bukovina-districts-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Căpităniile districtuale la 1910 (Poligoane)</strong>
      <span>Cele 11 districte politice ale Ducatului Bucovinei cu totaluri demografice 1900–1910 (~128 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-borders-1910.gpkg" download="bukovina-borders-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Ierarhia limitelor istorice &amp; frontiera RO–UA (Linii)</strong>
      <span>Frontiera Imperiului, Hotarul Bucovinei, limitele de căpitănat/pretură și frontiera de stat actuală (~136 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-outline-1910.gpkg" download="bukovina-outline-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Limita administrativă a Bucovinei la 1910 (Poligon)</strong>
      <span>Conturul exterior extras din harta georeferențiată a lui Ion I. Nistor (~108 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-rivers-railways-osm.gpkg" download="bukovina-rivers-railways-osm.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Hidrografie istorică &amp; căi ferate (OSM)</strong>
      <span>Cele 137 de cursuri de apă cu hidronime istorice RO/DE și rețeaua feroviară (~268 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-enriched.geojson" download="bukovina-localities-1900-1910.geojson">
      <span class="dl-badge dl-geojson">GeoJSON · EPSG:4326</span>
      <strong>Localități îmbogățite (GeoJSON RFC 7946)</strong>
      <span>Format text interoperabil pentru aplicații web și GIS desktop (~929 KB)</span>
    </a>
  </div>

  <h3>3. Formate geospațiale Cloud-Native (GeoParquet 1.1 &amp; PMTiles v3)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/localities.parquet" download="bukovina-localities-1900-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Localități (localities.parquet · EPSG:4326)</strong>
      <span>Format binar columnar WKB citit direct în browser cu hyparquet sau în DuckDB / QGIS (~171 KB)</span>
    </a>

    <a class="download-card" href="./data/districts.parquet" download="bukovina-districts-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Căpitănii istorice (districts.parquet · EPSG:4326)</strong>
      <span>Poligoanele districtelor din 1910 în format Apache Parquet comprimat (~44 KB)</span>
    </a>

    <a class="download-card" href="./data/borders.parquet" download="bukovina-borders-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Limite istorice (borders.parquet · EPSG:4326)</strong>
      <span>Ierarhia limitelor administrative din 1910 în format GeoParquet (~37 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910.pmtiles" download="bukovina-1910.pmtiles">
      <span class="dl-badge dl-pmtiles">PMTiles v3</span>
      <strong>Arhivă de tile-uri vectoriale (10 straturi, z=5..13)</strong>
      <span>Arhivă single-file servită prin cereri HTTP 206 Byte-Range direct către MapLibre GL JS (~2,8 MB)</span>
    </a>
  </div>
`;

export const IMPLEMENTATION_HTML = `
  <h2>1. Cum a fost realizată aplicația — arhitectura și pipeline-ul tehnic</h2>
  <p>
    Transformarea celor două litografii istorice scanate și a tabelelor statistice tipărite în 1907 și 1916 într-o aplicație cartografică web interactivă, de tip <em>zero-backend</em>, a parcurs șase etape reproductibile, disponibile integral în depozitul GitHub <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">geospatialorg/harta-bucovina-nistor-1910 ↗</a>:
  </p>
  <ol>
    <li>
      <strong>Digitizarea, reconcilierea și auditul matematic al recensămintelor (<a href="${GITHUB_SCRIPTS}/build_1910_census.py" target="_blank" rel="noopener noreferrer"><code>build_1910_census.py</code> ↗</a>):</strong>
      Paginile tabelare ale volumului lui I. E. Torouțiu (1916, pp. 61–82 și 121–125) au fost randate cu <code>PyMuPDF</code> și digitizate integral în structură relațională, apoi verificate automat prin sume de control orizontale (pe fiecare comună) și verticale (pe fiecare din cele 12 unități administrative), identificându-se și corectându-se cele 3 erori de culegere tipografică din 1916 (precum inversarea cifrei miilor la <em>Rohozna</em>). Apoi, cele 817 înregistrări din <em>Gemeindelexikon 1900</em> (comune + <em>Gutsgebiete</em>, incluzând atât <em>Umgangssprache</em> oficială din 1900, cât și confesiunile) au fost agregate și conectate 1-la-1 (341/341 = 100%) cu nomenclatorul anului 1910.
    </li>
    <li>
      <strong>Spațializare transfrontalieră și îmbogățire enciclopedică (<a href="${GITHUB_SCRIPTS}/fetch_osm_data.py" target="_blank" rel="noopener noreferrer"><code>fetch_osm_data.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/spatialize_and_enrich.py" target="_blank" rel="noopener noreferrer"><code>spatialize_and_enrich.py</code> ↗</a>):</strong>
      Toate cele 341 de vetre de așezare au fost geocodate pe baza nodurilor de localități din <strong>OpenStreetMap</strong> (prin Overpass API) din județul Suceava, județul Botoșani (Cândești, Rogojești) și regiunea Cernăuți, aplicând corespondențe trilingve (română–germană–ucraineană) și filtrare spațială pe căpitănii pentru evitarea omonimiilor din Galiția vecină (ex. <em>Rivna</em> pe Prut). Fiecare localitate a fost încadrată statal (<code>149 RO</code> / <code>192 UA</code>) și îmbogățită automat prin API-urile <strong>Wikidata</strong> și <strong>Wikipedia în limba română</strong> (întrucât rezumatele enciclopedice sunt preluate automat din surse deschise, pot apărea punctual inexactități).
    </li>
    <li>
      <strong>Geodezie habsburgică MGI (Ferro / Paris), georeferențiere și tile-uri statice WebP (<a href="${GITHUB_SCRIPTS}/georeference_and_tile.py" target="_blank" rel="noopener noreferrer"><code>georeference_and_tile.py</code> ↗</a>):</strong>
      Intersecțiile caroiajului geografic (<code>22°30′ … 24°00′ E Paris × 47°30′ … 48°30′ N</code>) au fost detectate la nivel sub-pixel pe ambele scanări originale, transformate din datumul austriac <strong>MGI / Hermannskogel pe elipsoidul Bessel 1841</strong> (<code>EPSG:4312</code>, cu <code>λ<sub>Ferro</sub> = λ<sub>Paris</sub> + 20°00′00″</code>) în <code>EPSG:3857</code> prin <code>PyProj</code> și reproiectate cu <code>Rasterio / GDAL</code> (polinom de ordinul II pentru compensarea deformării hârtiei litografice; RMSE afin ~372–381 m) în piramide statice locale de tile-uri <code>WebP</code> pentru nivelurile de zoom <code>7–12</code>.
    </li>
    <li>
      <strong>Extracția limitelor istorice și generarea pachetelor <code>PMTiles</code>, <code>GeoParquet</code> și <code>GeoPackage</code> (<a href="${GITHUB_SCRIPTS}/extract_boundaries.py" target="_blank" rel="noopener noreferrer"><code>extract_boundaries.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/build_vector_tiles_and_parquet.py" target="_blank" rel="noopener noreferrer"><code>build_vector_tiles_and_parquet.py</code> ↗</a>):</strong>
      Banda portocalie a hotarului Bucovinei de pe harta georeferențiată a fost segmentată cromatic în spațiul RGB, închisă morfologic cu <code>SciPy ndimage</code> și vectorizată topologic cu <code>Shapely</code>, fiind apoi divizată în <em>Frontiera Imperiului</em> și <em>Hotarul Bucovinei</em>. Împreună cu poligoanele căpităniilor, hidrografia OSM clasificată istoric (137 cursuri de apă unificate cu <code>linemerge</code>), căile ferate și frontiera actuală România–Ucraina (extrasă din conturul comun OSM al regiunii Cernăuți <code>R72526</code> și județului Suceava <code>R2077868</code>), straturile au fost exportate cu <code>GDAL / OGR 3.11</code> în <strong>PMTiles v3</strong>, <strong>GeoParquet 1.1</strong> și <strong>GeoPackage (GPKG · EPSG:4326)</strong>.
    </li>
    <li>
      <strong>Reconstrucție vectorială în <code>MapLibre GL JS</code>, <code>SVG</code> dinamic și grafice <code>uPlot</code> (<a href="${GITHUB_SCRIPTS}/vectorize_coat_of_arms.py" target="_blank" rel="noopener noreferrer"><code>vectorize_coat_of_arms.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/generate_og_preview.py" target="_blank" rel="noopener noreferrer"><code>generate_og_preview.py</code> ↗</a>, <a href="${GITHUB_REPO}/tree/main/src" target="_blank" rel="noopener noreferrer"><code>src/</code> ↗</a>):</strong>
      Stema Ducatului Bucovinei (capul de bour și cele trei stele în șase colțuri pe câmp despicat albastru-roșu) a fost segmentată cromatic direct din litografie și netezită prin curbe <em>Chaikin</em> în fișiere vectoriale pure (<code>stema-ro.svg</code> și <code>stema-de.svg</code>). În browser, <code>hyparquet</code> decodează direct binarul <code>localities.parquet</code>, un generator <code>Canvas 2D</code> Retina (2x DPR) desenează cele 341 de diagrame proporționale cu suport pentru filtrare multiplă, <code>ClassicCartographicFrame</code> recalculează la 60 FPS scara gradată dublă Ferro/Paris prin <code>map.project()</code> / <code>map.unproject()</code>, iar <code>uPlot</code> randează graficele dinamice adaptate tematicii selectate.
    </li>
    <li>
      <strong>Containerizare Docker și CI/CD (<a href="${GITHUB_REPO}/blob/main/Dockerfile" target="_blank" rel="noopener noreferrer"><code>Dockerfile</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/nginx.conf" target="_blank" rel="noopener noreferrer"><code>nginx.conf</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/.github/workflows/ci-cd.yml" target="_blank" rel="noopener noreferrer"><code>ci-cd.yml</code> ↗</a>):</strong>
      Aplicația este împachetată printr-un build Docker multi-stage (<code>node:22-alpine</code> + <code>pnpm</code> → <code>nginx:1.27-alpine</code>) configurat cu <code>Accept-Ranges: bytes</code>, anteturi CORS și tipuri MIME dedicate pentru servirea prin cereri HTTP <code>206 Partial Content</code> a arhivei <code>PMTiles</code> și a fișierelor <code>GeoParquet</code>, cu publicare automată în GitHub Container Registry (<code>ghcr.io</code>) prin GitHub Actions.
    </li>
  </ol>

  <h2>2. Tehnologii Open Source utilizate</h2>
  <table>
    <thead>
      <tr>
        <th>Componentă / Bibliotecă</th>
        <th>Rol în arhitectura proiectului</th>
        <th>Licență</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong><a href="https://maplibre.org" target="_blank" rel="noopener noreferrer">MapLibre GL JS v5 ↗</a></strong></td><td>Motor cartografic vectorial WebGL2 (straturi Clasic Nistor, Modern Positron, diagrame și interacțiune)</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://docs.protomaps.com/pmtiles/" target="_blank" rel="noopener noreferrer">PMTiles v4 (Protomaps) ↗</a></strong></td><td>Arhivă single-file de tile-uri vectoriale servită fără backend prin cereri HTTP Range (206)</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://geoparquet.org" target="_blank" rel="noopener noreferrer">GeoParquet 1.1</a> + <a href="https://github.com/hyparam/hyparquet" target="_blank" rel="noopener noreferrer">hyparquet ↗</a></strong></td><td>Stocare columnară comprimată și decodare WKB direct în browser a celor 341 de localități</td><td>Apache-2.0 / MIT</td></tr>
      <tr><td><strong><a href="https://www.geopackage.org" target="_blank" rel="noopener noreferrer">OGC GeoPackage (GPKG) ↗</a></strong></td><td>Container geospațial SQLite standardizat (EPSG:4326) pentru interoperabilitate desktop GIS</td><td>OGC Open Standard</td></tr>
      <tr><td><strong><a href="https://github.com/leeoniya/uPlot" target="_blank" rel="noopener noreferrer">uPlot v1.6 ↗</a></strong></td><td>Grafice interactive ultra-rapide pe Canvas pentru hovercard, fișa localității și sinteza 1900↔1910</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a></strong></td><td>Fundal cartografic vectorial deschis pentru Modul Modern (schema OpenMapTiles / OSM)</td><td>MIT / ODbL</td></tr>
      <tr><td><strong><a href="https://vite.dev" target="_blank" rel="noopener noreferrer">Vite v6 ↗</a></strong></td><td>Bundler ESNext modern și server de dezvoltare rapid</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://gdal.org" target="_blank" rel="noopener noreferrer">GDAL / OGR 3.11</a> &amp; <a href="https://rasterio.readthedocs.io" target="_blank" rel="noopener noreferrer">Rasterio ↗</a></strong></td><td>Georeferențiere polinomială MGI, reproiecție raster, generare tile-uri WebP și export PMTiles / GPKG</td><td>MIT / BSD</td></tr>
      <tr><td><strong><a href="https://geopandas.org" target="_blank" rel="noopener noreferrer">GeoPandas</a>, <a href="https://shapely.readthedocs.io" target="_blank" rel="noopener noreferrer">Shapely</a>, <a href="https://pyproj4.github.io/pyproj/" target="_blank" rel="noopener noreferrer">PyProj</a>, <a href="https://arrow.apache.org/docs/python/" target="_blank" rel="noopener noreferrer">PyArrow ↗</a></strong></td><td>Transformări geodezice Bessel 1841 (Ferro/Paris → WGS84), topologie vectorială și scriere GeoParquet</td><td>BSD / Apache-2.0</td></tr>
      <tr><td><strong><a href="https://scipy.org" target="_blank" rel="noopener noreferrer">SciPy</a>, <a href="https://python-pillow.org" target="_blank" rel="noopener noreferrer">Pillow</a> &amp; <a href="https://pymupdf.readthedocs.io" target="_blank" rel="noopener noreferrer">PyMuPDF ↗</a></strong></td><td>Detecție sub-pixel a caroiajului, segmentare cromatică/morfologică (stema SVG + hotar) și randare PDF</td><td>BSD / MIT / AGPL</td></tr>
      <tr><td><strong><a href="https://www.docker.com" target="_blank" rel="noopener noreferrer">Docker</a> &amp; <a href="https://nginx.org" target="_blank" rel="noopener noreferrer">Nginx 1.27 Alpine ↗</a></strong></td><td>Containerizare multi-stage reproductibilă și server HTTP static cu suport Byte-Range și compresie</td><td>Apache-2.0 / BSD-2</td></tr>
    </tbody>
  </table>

  <div class="author-credit-box">
    <strong>Autor:</strong>
    <a href="https://www.linkedin.com/in/vasilecraciunescu/" target="_blank" rel="noopener noreferrer">Vasile Crăciunescu ↗</a>
    <span>· Proiect realizat pentru <a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a></span>
  </div>
`;
