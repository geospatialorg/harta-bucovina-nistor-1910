/**
 * Scholarly historical & cartographic study (`STUDY_HTML`, Tab 3) and
 * Technical implementation, Open Source stack & Open Data hub (`IMPLEMENTATION_HTML`, Tab 4).
 */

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
    Izbucnirea Primului Război Mondial a oprit tipărirea la Viena a volumului <em>Spezialortsrepertorium XIII: Bukowina (1910)</em> — motiv pentru care colecțiile digitale europene (precum <em>European Peoples Atlas</em>) conțin doar <em>Gemeindelexikon der Bukowina</em> de la <strong>31 decembrie 1900</strong> (728.252 populație civilă / 730.195 cu garnizoana, în 9 căpitănii rurale).
    Rezultatele oficiale din <strong>31 decembrie 1910</strong> au fost publicate local la Cernăuți în <strong><em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina, Heft XVII</em> (Czernowitz, 1913)</strong> și transpuse integral pe cele <strong>341 de localități și suburbii</strong> de <strong>I. E. Torouțiu</strong> în volumul <em>Poporația și clasele sociale din Bucovina</em> (București, 1916, pp. 61–82 și 121–125).
  </p>
  <p>
    Verificarea matricială încrucișată (pe linii și coloane) realizată în acest proiect a confirmat o concordanță de 100% cu totalul civil al provinciei (<strong>794.869 locuitori</strong>; 800.098 cu garnizoana și străinii) și a scos la iveală <strong>trei erori de zețărie din ediția Torouțiu 1916</strong>: în special la comuna suburbană <strong>Rohozna</strong> (p. 63, poz. 32), unde zețarul a inversat cifra miilor între coloanele alăturate (tipărind <code>1.428</code> ruteni și <code>2.279</code> evrei în loc de valorile reale <strong><code>2.428</code> ruteni și <code>1.279</code> evrei</strong>, confirmate atât de <em>Tabela Auxiliară</em> de la p. 121, cât și de diagrama desenată de Ion Nistor pe hartă!), precum și la <em>Gropana</em> (<code>4</code> poloni, nu <code>40</code>) și <em>Șcheia / Românești</em>.
  </p>

  <table>
    <thead>
      <tr>
        <th>Grup etnografic (cheia Nistor)</th>
        <th>Recensământ 1900 (civil)</th>
        <th>Umgangssprache 1910 (Viena)</th>
        <th>Etnografic 1910 (Nistor / Torouțiu)</th>
        <th>Pondere 1910</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Români</strong></td><td>229.018 (31,45%)</td><td>273.254</td><td><strong>273.254</strong></td><td><strong>34,38%</strong></td></tr>
      <tr><td><strong>Ruteni (fără huțani în cheia Nistor)</strong></td><td>252.043 (34,61%)</td><td>305.101 <em>(incl. huțani &amp; lip.)</em></td><td><strong>253.557</strong></td><td><strong>31,90%</strong></td></tr>
      <tr><td><strong>Huțani (Carpații Bucovinei)</strong></td><td>42.905 (5,89%)</td><td>— <em>(incluși la ruteană)</em></td><td><strong>48.312</strong></td><td><strong>6,08%</strong></td></tr>
      <tr><td><strong>Evrei (confesional mozaici)</strong></td><td>96.150 (13,20%)</td><td>— <em>(idiș interzis; ~93% la germană)</em></td><td><strong>102.919</strong></td><td><strong>12,95%</strong></td></tr>
      <tr><td><strong>Nemți (etnici germani creștini)</strong></td><td>63.336 (8,70%)</td><td>168.851 <em>(incl. evrei idiș)</em></td><td><strong>73.073</strong></td><td><strong>9,19%</strong></td></tr>
      <tr><td><strong>Poloni (incl. armeni-catolici polonofoni)</strong></td><td>26.857 (3,69%)</td><td>36.210</td><td><strong>30.580</strong></td><td><strong>3,85%</strong></td></tr>
      <tr><td><strong>Maghiari (secui din Bucovina)</strong></td><td>9.516 (1,31%)</td><td>10.391</td><td><strong>10.391</strong></td><td><strong>1,31%</strong></td></tr>
      <tr><td><strong>Lipoveni (ruși staroveri)</strong></td><td>2.980 (0,41%)</td><td>— <em>(incluși la ruteană/altele)</em></td><td><strong>3.232</strong></td><td><strong>0,41%</strong></td></tr>
      <tr><td><strong>TOTAL POPULAȚIE CIVILĂ</strong></td><td><strong>728.252</strong> <em>(730.195 tot.)</em></td><td><strong>794.869</strong> <em>(800.098 tot.)</em></td><td><strong>794.869</strong></td><td><strong>100,00%</strong></td></tr>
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
      <strong>Limitări tehnice și politice (idișul, romii, armenii, huțanii):</strong> Criteriul austriac al <em>Umgangssprache</em> interzicea declararea limbii idiș (umflând artificial germanii de la 9,2% la 21,2% — distorsionare recunoscută chiar de istoricul german Raimund F. Kaindl în <em>Petermanns Mitteilungen</em>, august 1915). Nistor corectează statutul evreilor și individualizează huțanii (~48.312) și lipovenii (3.232), însă <strong>armenii</strong> (998 confesional în 1910 la Cernăuți, Suceava și Siret) și <strong>romii</strong> (câteva mii de locuitori în vetrele mănăstirești și rurale, ortodocși) nu apar ca grupuri distincte în legendă. De asemenea, diagramele circulare punctuale suprareprezintă vizual podișul dens populat Prut–Nistru în raport cu întinsul areal montan românesc al Câmpulungului și Dornei (~35% din teritoriu).
    </li>
    <li>
      <strong>Împărțirea actuală între România și Ucraina:</strong> Din cele <strong>341 de unități administrativ-statistice</strong> recenzate la 1910, <strong>149 de localități</strong> (295.446 locuitori în 1910, adică 37,2% — majoritar români 64,9%) se află astăzi în <strong>România</strong> (jud. Suceava), iar <strong>192 de localități și suburbii</strong> (499.423 locuitori în 1910, adică 62,8% — 47,9% ruteni, 16,3% români / 81.483 suflete în bazinul Storojineț–Hliboca–Boian–Mahala–Herța adiacentă, 15,6% evrei) se află astăzi în <strong>Ucraina</strong> (reg. Cernăuți).
    </li>
  </ul>

  <h2>5. Surse de date, izvoare istorice și referințe bibliografice</h2>
  <ol class="study-refs-list">
    <li><strong>Nistor, Ion I.</strong> (c. 1915), <em>Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910</em>, Scara 1:300.000, Lito Göbl-Rasidescu, București — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnic_Distribution_1910_Romanian.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (scan RO) ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1918 [1919]), <em>Ethnographische Landkarte der Bukowina nach der Volkszählung von 1910</em>, Maßstab 1:350.000, Lito Göbl-Rasidescu, București — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnographic-1910-scaled.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (scan DE) ↗</a></li>
    <li><strong>Statistisches Landesamt des Herzogtums Bukowina</strong> (1913), <em>Die Ergebnisse der Volks- und Viehzählung vom 31. Dez. 1910 im Herzogtume Bukowina nach den Angaben der k. k. Statistischen Zentral-Kommission in Wien</em>, în <em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina</em>, Heft XVII, Czernowitz.</li>
    <li><strong>Torouțiu, Ilie E.</strong> (1916), <em>Poporația și clasele sociale din Bucovina</em>, Tipografia „Lupta” N. Stroilă, București — <a href="https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf" target="_blank" rel="noopener noreferrer">Ediție digitală Biblioteca Cernăuți (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, Wien — tabularizat prin <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
    <li><strong>Spânu, Alin; Șperlea, Florin (coord.)</strong> (2015), <em>Românii în „Marele Război”. Anul 1915. Documente, impresii, mărturii</em>, Editura Militară / ISPAIM, București, Doc. 87 (pp. 205–211, nota 226, p. 208, după <strong>Radu R. Rosetti</strong>, <em>Mărturisiri 1914–1919</em>) — <a href="https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Digitală ISPAIM ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1915), <em>Românii și rutenii în Bucovina. Studiu istoric și statistic</em>, Edițiunea Academiei Române, București, XX + 209 p.; <strong>idem</strong> (1918), <em>Der nationale Kampf in der Bukowina</em>, Carol Göbl – I. St. Rasidescu, București, XVIII + 227 p.</li>
    <li><strong>Kaindl, Raimund Friedrich</strong> (1894), <em>Die Huzulen</em>, Alfred Hölder, Wien; <strong>idem</strong> (1915), studii etnografice bucovinene în <em>Petermanns Geographische Mitteilungen</em>, Jg. 61, Gotha.</li>
    <li><strong>Brix, Emil</strong> (1982), <em>Die Umgangssprachen in Altösterreich zwischen Agitation und Assimilation (1880–1910)</em>, Böhlau, Wien; <strong>Ungureanu, Constantin</strong> (2003), <em>Bucovina în perioada stăpânirii austriece (1774–1918)</em>, Civitas, Chișinău.</li>
    <li><strong>Date spațiale și enciclopedice deschise:</strong> <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap (ODbL) ↗</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap Positron ↗</a> · <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata ↗</a> · <a href="https://ro.wikipedia.org" target="_blank" rel="noopener noreferrer">Wikipedia în limba română ↗</a></li>
  </ol>
`;

export const IMPLEMENTATION_HTML = `
  <h2>1. Descărcare date deschise (CSV, GeoParquet, PMTiles, GeoJSON)</h2>
  <p>
    Toate seturile de date statistice reconstituite, validate matematic și spațializate în cadrul acestui proiect sunt publicate deschis și pot fi descărcate direct pentru analize proprii în <code>QGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code>, <code>R</code> sau aplicații web:
  </p>

  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv">CSV · UTF-8</span>
      <strong>Tabel unificat 1900 ↔ 1910 (341 localități)</strong>
      <span>62 coloane: etnii Nistor, Umgangssprache Viena, confesiuni, coordonate WGS84, RO/UA azi, Wikidata &amp; Wikipedia (~140 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910-recensamant.csv" download="bukovina-1910-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1910</span>
      <strong>Recensământul din 31 dec. 1910 (Torouțiu / Heft XVII)</strong>
      <span>Cele 341 de localități și suburbii digitizate și validate 100% pe linii și coloane (~108 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1900-recensamant.csv" download="bukovina-1900-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1900</span>
      <strong>Recensământul din 31 dec. 1900 (Gemeindelexikon)</strong>
      <span>817 înregistrări brute: comune (Ortsgemeinden) și moșii (Gutsgebiete) din ediția vieneză 1907 (~172 KB)</span>
    </a>

    <a class="download-card" href="./data/localities.parquet" download="bukovina-localities-1900-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Localități spațializate (localities.parquet)</strong>
      <span>Format binar columnar WKB citit direct în browser cu hyparquet sau în DuckDB / QGIS (~158 KB)</span>
    </a>

    <a class="download-card" href="./data/districts.parquet" download="bukovina-districts-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Cele 11 căpitănii istorice (districts.parquet)</strong>
      <span>Poligoanele districtelor politice din 1910 cu indicatori demografici agregați 1900–1910 (~44 KB)</span>
    </a>

    <a class="download-card" href="./data/borders.parquet" download="bukovina-borders-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Ierarhia limitelor istorice (borders.parquet)</strong>
      <span>Frontiera Imperiului, Hotarul Bucovinei, limitele de căpitănat și de pretură la 1910 (~37 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910.pmtiles" download="bukovina-1910.pmtiles">
      <span class="dl-badge dl-pmtiles">PMTiles v3</span>
      <strong>Arhivă vectorială multi-strat (10 straturi)</strong>
      <span>Hidrografie OSM, căi ferate, caroiaj Ferro/Paris, limite 1910, frontiera RO–UA și localități (~2,7 MB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-enriched.geojson" download="bukovina-localities-1900-1910.geojson">
      <span class="dl-badge dl-geojson">GeoJSON</span>
      <strong>Localități îmbogățite (GeoJSON RFC 7946)</strong>
      <span>Compatibil direct prin drag-and-drop în QGIS, Mapshaper și librării GIS standard (~880 KB)</span>
    </a>
  </div>

  <p class="repo-banner">
    <strong>Cod sursă deschis și pipeline complet pe GitHub:</strong>
    <a href="https://github.com/geospatialorg/harta-bucovina-nistor-1910" target="_blank" rel="noopener noreferrer">https://github.com/geospatialorg/harta-bucovina-nistor-1910 ↗</a>
  </p>

  <h2>2. Cum a fost realizată aplicația — arhitectura și pipeline-ul tehnic</h2>
  <p>
    Transformarea celor două litografii istorice scanate și a tabelelor tipărite în 1907/1916 într-o aplicație cartografică web de tip <em>zero-backend</em> a parcurs șase etape inginerești reproductibile (scripturile Python din directorul <code>scripts/</code>):
  </p>
  <ol>
    <li>
      <strong>Digitizarea, reconcilierea și auditul matematic al recensămintelor (<code>build_1910_census.py</code>):</strong>
      Paginile tabelare ale volumului lui I. E. Torouțiu (1916, pp. 61–82 și 121–125) au fost randate cu <code>PyMuPDF</code> și digitizate integral în structură relațională, apoi verificate automat prin sume de control orizontale (pe fiecare comună) și verticale (pe fiecare din cele 12 unități administrative). Acest audit a identificat și corectat cele 3 erori de culegere tipografică din 1916 (precum inversarea miilor la <em>Rohozna</em>). Ulterior, cele 817 rânduri din <em>Gemeindelexikon 1900</em> (comune + <em>Gutsgebiete</em>) au fost agregate și conectate 1-la-1 (341/341 = 100%) cu nomenclatorul anului 1910, în pofida reorganizărilor administrative dintre 1900 și 1913 (înființarea căpităniilor Zastavna, Vașcăuți, Gura-Homorului și Vatra Dornei).
    </li>
    <li>
      <strong>Spațializare transfrontalieră și îmbogățire enciclopedică (<code>fetch_osm_data.py</code>, <code>spatialize_and_enrich.py</code>):</strong>
      Toate cele 341 de vetre de așezare au fost geocodate pe baza nodurilor de localități din <strong>OpenStreetMap</strong> (prin Overpass API) din județul Suceava și regiunea Cernăuți, aplicând corespondențe trilingve (română–germană–ucraineană) și filtrare spațială pentru evitarea omonimiilor din Galiția vecină (ex. <em>Rivna</em> pe Prut). Fiecare localitate a fost încadrată statal (<code>149 RO</code> / <code>192 UA</code>) și îmbogățită automat prin API-urile REST/Action ale <strong>Wikidata</strong> (323 entități <code>Q-ID</code>) și <strong>Wikipedia în limba română</strong> (263 rezumate istorice).
    </li>
    <li>
      <strong>Geodezie habsburgică MGI (Ferro / Paris), georeferențiere și tile-uri statice WebP (<code>georeference_and_tile.py</code>):</strong>
      Intersecțiile caroiajului geografic (<code>22°30′ … 24°00′ E Paris × 47°30′ … 48°30′ N</code>) au fost detectate la nivel sub-pixel pe ambele scanări originale, transformate din datumul austriac <strong>MGI / Hermannskogel pe elipsoidul Bessel 1841</strong> (<code>EPSG:4312</code>, cu <code>λ<sub>Ferro</sub> = λ<sub>Paris</sub> + 20°00′00″</code>) în <code>EPSG:3857</code> prin <code>PyProj</code> și reproiectate cu <code>Rasterio / GDAL</code> (polinom de ordinul II pentru compensarea deformării hârtiei litografice; RMSE afin ~372–381 m) în piramide statice locale de tile-uri <code>WebP</code> pentru nivelurile de zoom <code>7–12</code>.
    </li>
    <li>
      <strong>Extracția limitelor istorice și compilarea stivei cloud-native <code>PMTiles</code> + <code>GeoParquet</code> (<code>extract_boundaries.py</code>, <code>build_vector_tiles_and_parquet.py</code>):</strong>
      Banda portocalie a hotarului Bucovinei de pe harta georeferențiată a fost segmentată cromatic în spațiul RGB, închisă morfologic cu <code>SciPy ndimage</code> și vectorizată topologic cu <code>Shapely</code>, fiind apoi divizată în <em>Frontiera Imperiului</em> și <em>Hotarul Bucovinei</em>. Împreună cu poligoanele căpităniilor, hidrografia OSM clasificată istoric (137 cursuri de apă contopite cu <code>linemerge</code>), căile ferate și frontiera actuală România–Ucraina (extrasă din conturul comun OSM al regiunii Cernăuți <code>R72526</code> și județului Suceava <code>R2077868</code>), straturile au fost împachetate cu <code>ogr2ogr</code> (GDAL 3.11) într-o singură arhivă <strong>PMTiles</strong> și în fișiere <strong>GeoParquet 1.1</strong>.
    </li>
    <li>
      <strong>Reconstrucție vectorială în <code>MapLibre GL JS</code>, <code>SVG</code> dinamic și grafice <code>uPlot</code> (<code>vectorize_coat_of_arms.py</code>, <code>src/</code>):</strong>
      Stema Ducatului Bucovinei (capul de bour și cele trei stele în șase colțuri pe câmp despicat albastru-roșu) a fost segmentată cromatic direct din litografie și netezită prin curbe <em>Chaikin</em> în fișiere vectoriale pure (<code>stema-ro.svg</code> și <code>stema-de.svg</code>). În browser, <code>hyparquet</code> decodează direct binarul <code>localities.parquet</code>, un generator <code>Canvas 2D</code> Retina (2x DPR) construiește cele 341 de diagrame proporționale cu suport pentru filtrare multiplă, <code>ClassicCartographicFrame</code> recalculează la 60 FPS scara gradată dublă Ferro/Paris prin <code>map.project()</code> / <code>map.unproject()</code>, iar biblioteca <code>uPlot</code> randează instantaneu graficele comparative la mouseover și clic.
    </li>
    <li>
      <strong>Containerizare Docker și CI/CD (<code>Dockerfile</code>, <code>nginx.conf</code>, GitHub Actions):</strong>
      Aplicația este împachetată printr-un build Docker multi-stage (<code>node:22-alpine</code> + <code>pnpm</code> → <code>nginx:1.27-alpine</code>) configurat special cu <code>Accept-Ranges: bytes</code>, anteturi CORS și tipuri MIME dedicate pentru servirea eficientă prin cereri HTTP <code>206 Partial Content</code> a arhivei <code>PMTiles</code> și a fișierelor <code>GeoParquet</code>, având pipeline automatizat de testare, publicare imagine în GitHub Container Registry (<code>ghcr.io</code>) și deploy în GitHub Actions.
    </li>
  </ol>

  <h2>3. Tehnologii Open Source utilizate</h2>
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
      <tr><td><strong><a href="https://github.com/leeoniya/uPlot" target="_blank" rel="noopener noreferrer">uPlot v1.6 ↗</a></strong></td><td>Grafice interactive ultra-rapide pe Canvas pentru hovercard, fișa localității și sinteza 1900↔1910</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a></strong></td><td>Fundal cartografic vectorial deschis pentru Modul Modern (schema OpenMapTiles / OSM)</td><td>MIT / ODbL</td></tr>
      <tr><td><strong><a href="https://vite.dev" target="_blank" rel="noopener noreferrer">Vite v6 ↗</a></strong></td><td>Bundler ESNext modern și server de dezvoltare rapid</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://gdal.org" target="_blank" rel="noopener noreferrer">GDAL / OGR 3.11</a> &amp; <a href="https://rasterio.readthedocs.io" target="_blank" rel="noopener noreferrer">Rasterio ↗</a></strong></td><td>Georeferențiere polinomială MGI, reproiecție raster, generare tile-uri WebP și export PMTiles</td><td>MIT / BSD</td></tr>
      <tr><td><strong><a href="https://geopandas.org" target="_blank" rel="noopener noreferrer">GeoPandas</a>, <a href="https://shapely.readthedocs.io" target="_blank" rel="noopener noreferrer">Shapely</a>, <a href="https://pyproj4.github.io/pyproj/" target="_blank" rel="noopener noreferrer">PyProj</a>, <a href="https://arrow.apache.org/docs/python/" target="_blank" rel="noopener noreferrer">PyArrow ↗</a></strong></td><td>Transformări geodezice Bessel 1841 (Ferro/Paris → WGS84), topologie vectorială și scriere GeoParquet</td><td>BSD / Apache-2.0</td></tr>
      <tr><td><strong><a href="https://scipy.org" target="_blank" rel="noopener noreferrer">SciPy</a>, <a href="https://python-pillow.org" target="_blank" rel="noopener noreferrer">Pillow</a> &amp; <a href="https://pymupdf.readthedocs.io" target="_blank" rel="noopener noreferrer">PyMuPDF ↗</a></strong></td><td>Detecție sub-pixel a caroiajului, segmentare cromatică/morfologică (stema SVG + hotar) și randare PDF</td><td>BSD / MIT / AGPL</td></tr>
      <tr><td><strong><a href="https://www.docker.com" target="_blank" rel="noopener noreferrer">Docker</a> &amp; <a href="https://nginx.org" target="_blank" rel="noopener noreferrer">Nginx 1.27 Alpine ↗</a></strong></td><td>Containerizare multi-stage reproductibilă și server HTTP static cu suport Byte-Range și compresie</td><td>Apache-2.0 / BSD-2</td></tr>
    </tbody>
  </table>

  <h2>4. Lista completă a surselor de date și a bibliografiei</h2>
  <ul>
    <li><strong>Hărți istorice originale scanate (1915 / 1918):</strong> Ion I. Nistor, <em>Harta etnografică a Bucovinei (1:300.000)</em> și <em>Ethnographische Landkarte der Bukowina (1:350.000)</em>, Lito Göbl-Rasidescu București — <a href="https://bukovinasociety.org" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas ↗</a>.</li>
    <li><strong>Date recensământ 31 decembrie 1910:</strong> <em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina, Heft XVII</em> (Czernowitz, 1913), reproduse integral în <strong>I. E. Torouțiu</strong>, <em>Poporația și clasele sociale din Bucovina</em> (București, 1916) — <a href="https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Cernăuți (PDF) ↗</a>.</li>
    <li><strong>Date recensământ 31 decembrie 1900:</strong> k. k. Statistische Zentralkommission, <em>Gemeindelexikon XIII: Bukowina</em> (Wien, 1907) — <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a>.</li>
    <li><strong>Izvoare diplomatice și memorialistice (mai 1915):</strong> Radu R. Rosetti, <em>Mărturisiri (1914–1919)</em>, în Alin Spânu, Florin Șperlea (coord.), <em>Românii în „Marele Război”. Anul 1915</em>, Editura Militară / ISPAIM, București, 2015, Doc. 87, pp. 205–211 — <a href="https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Digitală ↗</a>.</li>
    <li><strong>Studii istorice și demografice:</strong> Ion I. Nistor, <em>Românii și rutenii în Bucovina</em> (Academia Română, 1915) și <em>Der nationale Kampf in der Bukowina</em> (1918); Raimund F. Kaindl, <em>Die Huzulen</em> (1894) și <em>Petermanns Geographische Mitteilungen</em> (Jg. 61, 1915); Emil Brix, <em>Die Umgangssprachen in Altösterreich 1880–1910</em> (Böhlau, 1982); Constantin Ungureanu, <em>Bucovina în perioada stăpânirii austriece (1774–1918)</em> (Civitas, 2003).</li>
    <li><strong>Date geospațiale și enciclopedice:</strong> <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap Contributors (Overpass &amp; Nominatim API, ODbL) ↗</a>, <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap ↗</a>, <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata ↗</a>, <a href="https://ro.wikipedia.org" target="_blank" rel="noopener noreferrer">Wikipedia RO ↗</a> și <a href="https://commons.wikimedia.org/wiki/File:Ion_Nistor_Luceaferul_Apr_1914.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons ↗</a>.</li>
  </ul>
`;
