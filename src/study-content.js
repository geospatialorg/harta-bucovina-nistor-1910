/**
 * Trilingual (Română / Deutsch / English) scholarly historical & cartographic study (`STUDY_HTML_BY_LANG`, Tab 3),
 * Dedicated Open Data Downloads Hub (`DATA_HTML_BY_LANG`, Tab 4 — CSV, GPKG EPSG:4326, GeoParquet, PMTiles, GeoJSON),
 * and Technical Implementation & Open Source Stack (`IMPLEMENTATION_HTML_BY_LANG`, Tab 5).
 */

const GITHUB_REPO = 'https://github.com/geospatialorg/harta-bucovina-nistor-1910';
const GITHUB_SCRIPTS = `${GITHUB_REPO}/blob/main/scripts`;

export const STUDY_HTML_BY_LANG = {
  ro: `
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
      <strong>Împărțirea actuală între România și Ucraina:</strong> Din cele <strong>341 de unități administrativ-statistice</strong> recenzate la 1910, <strong>149 de localități</strong> (295.446 locuitori în 1910, adică 37,2% — majoritar români 64,9%) se află astăzi în <strong>România</strong> (jud. Suceava / Botoșani), iar <strong>192 de localități și suburbii</strong> (499.423 locuitori în 1910, adică 62,8% — 47,9% ruteni, 16,3% români / 81.483 suflete în bazinul Storojineț–Hliboca–Boian–Mahala, 15,6% evrei) se află astăzi în <strong>Ucraina</strong> (reg. Cernăuți).
    </li>
  </ul>

  <h2>5. Surse de date, izvoare istorice și referințe bibliografice</h2>
  <ol class="study-refs-list">
    <li><strong>Nistor, Ion I.</strong> (c. 1915), <em>Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910</em>, Scara 1:300.000, Lito Göbl-Rasidescu, București — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnic_Distribution_1910_Romanian.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (scan RO) ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1918 [1919]), <em>Ethnographische Landkarte der Bukowina nach der Volkszählung von 1910</em>, Maßstab 1:350.000, Lito Göbl-Rasidescu, București — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnographic-1910-scaled.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (scan DE) ↗</a></li>
    <li><strong>Statistisches Landesamt des Herzogtums Bukowina</strong> (1913), <em>Die Ergebnisse der Volks- und Viehzählung vom 31. Dez. 1910 im Herzogtume Bukowina nach den Angaben der k. k. Statistischen Zentral-Kommission in Wien</em>, în <em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina</em>, Heft XVII, Czernowitz.</li>
    <li><strong>Torouțiu, Ilie E.</strong> (1916), <em>Poporația și clasele sociale din Bucovina</em>, Biblioteca „Bucovina” nr. 1, Tipografia „Lupta” N. Stroilă, București — <a href="https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf" target="_blank" rel="noopener noreferrer">Ediție digitală Biblioteca Cernăuți (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1872), <em>Orts-Repertorium des Herzogthumes Bukowina (Auf Grundlage der Volkszählung vom 31. December 1869)</em>, Eduard Pardini, Czernowitz — <a href="https://czernowitz.ehpes.com/census/censusbuk1869.pdf" target="_blank" rel="noopener noreferrer">Ediție digitală Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1885), <em>Special-Orts-Repertorium der Bukowina (31. December 1880)</em>, Alfred Hölder, Wien — <a href="https://czernowitz.ehpes.com/census/censusbuk1880.pdf" target="_blank" rel="noopener noreferrer">Ediție digitală Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1894), <em>Special-Orts-Repertorien der im österreichischen Reichsrathe vertretenen Königreiche und Länder (31. December 1890), XIII. Bukowina</em>, Alfred Hölder, Wien — <a href="https://czernowitz.ehpes.com/census/censusbuk1890.pdf" target="_blank" rel="noopener noreferrer">Ediție digitală Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, k. k. Hof- und Staatsdruckerei, Wien — set de date tabularizat prin <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
    <li><strong>Ministerul Industriei și Comerțului, Direcțiunea Statisticei Generale, Serviciul Regional de Statistică din Cernăuți</strong> (1922), <em>Dicționarul statistic al Bucovinei întocmit pe baza rezultatelor recensământului populației din 28 februarie 1919</em>, Cartea Românească, București — <a href="https://miscarea.net/w/wp-content/uploads/2023/02/Dictionarul-statistic-al-Bucovinei-1922.pdf" target="_blank" rel="noopener noreferrer">Ediție digitală PDF (1922) ↗</a></li>
    <li><strong>Institutul Central de Statistică (coord. Dr. Sabin Manuilă)</strong> (1938), <em>Recensământul general al populației României din 29 decemvrie 1930, Vol. II: Neam, limbă maternă, religie (Partea 1: Neam, limbă maternă)</em>, Imprimeria Națională, București — <a href="https://rusynsociety.com/wp-content/uploads/2022/05/recensamantul_1930.pdf" target="_blank" rel="noopener noreferrer">Ediție digitală PDF (Vol. II, 1938) ↗</a></li>
    <li><strong>Institutul Central de Statistică (Dr. Sabin Manuilă; red. Gh. Birăescu)</strong> (1943), <em>Indicatorul localităților din România: datele recensământului general din 6 aprilie 1941</em>, Imprimeria Institutului Statistic, București — <a href="https://biblioteca-digitala.ro/reviste/carte/indicatorul-localitatilor-din-Romania-1941.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Digitală (PDF, 1943) ↗</a></li>
    <li><strong>Nowosiwskyj, Iwan M. [Новосівський, Іван М.]</strong> (1970), <em>Bukovinian Ukrainians: A Historical Background and Their Self-Determination in 1918</em>, Association of Bukovinian Ukrainians / Shevchenko Scientific Society, New York — <a href="https://files.diasporiana.org.ua/books/28629/file.pdf" target="_blank" rel="noopener noreferrer">Diasporiana Electronic Library (PDF) ↗</a></li>
    <li><strong>Spânu, Alin; Șperlea, Florin (coord.)</strong> (2015), <em>Românii în „Marele Război”. Anul 1915. Documente, impresii, mărturii</em>, Editura Militară / ISPAIM, București, Doc. 87 (pp. 205–211, nota 226, p. 208, după <strong>Radu R. Rosetti</strong>, <em>Mărturisiri 1914–1919</em>, ed. Maria Georgescu, București, 1997) — <a href="https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Digitală ISPAIM ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1915), <em>Românii și rutenii în Bucovina. Studiu istoric și statistic</em>, Edițiunea Academiei Române, București, XX + 209 p.; <strong>idem</strong> (1918), <em>Der nationale Kampf in der Bukowina. Mit einer ethnographischen Karte der Bukowina</em>, Carol Göbl – I. St. Rasidescu, București, XVIII + 227 p.</li>
    <li><strong>Kaindl, Raimund Friedrich</strong> (1894), <em>Die Huzulen. Ihr Leben, ihre Sitten und ihre Volksüberlieferung</em>, Alfred Hölder, Wien; <strong>idem</strong> (1915), „Das Ansiedlungswesen in der Bukowina”, în <em>Petermanns Geographische Mitteilungen</em>, Jg. 61, Gotha.</li>
    <li><strong>Brix, Emil</strong> (1982), <em>Die Umgangssprachen in Altösterreich zwischen Agitation und Assimilation (1880–1910)</em>, Böhlau, Wien–Köln–Graz.</li>
    <li><strong>Ungureanu, Constantin</strong> (2003), <em>Bucovina în perioada stăpânirii austriece (1774–1918): aspecte etnodemografice și confesionale</em>, Civitas, Chișinău; <strong>Iacobescu, Mihai</strong> (1993), <em>Din istoria Bucovinei, vol. I (1774–1862)</em>, Editura Academiei Române, București.</li>
    <li><strong>Date geospațiale, enciclopedice și iconografice deschise:</strong> <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap Contributors (Overpass &amp; Nominatim API, licență ODbL) ↗</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (stilul Positron) ↗</a> · <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata ↗</a> · <a href="https://ro.wikipedia.org" target="_blank" rel="noopener noreferrer">Wikipedia (RO / DE / EN) ↗</a> · portret Ion I. Nistor: <a href="https://commons.wikimedia.org/wiki/File:Ion_Nistor_Luceaferul_Apr_1914.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons (revista Luceafărul, aprilie 1914) ↗</a>.</li>
  </ol>
`,

  de: `
  <h2>1. Historischer Kontext des Jahres 1910 und die Persönlichkeit des Historikers Ion I. Nistor (1876–1962)</h2>

  <figure class="study-portrait">
    <img src="./assets/ion-nistor-1914.jpg" alt="Der Historiker Ion I. Nistor im April 1914 als Professor an der Universität Czernowitz" loading="lazy" />
    <figcaption>
      <strong>Ion I. Nistor (1876–1962)</strong> im Frühjahr 1914 als Professor an der Universität Czernowitz.<br/>
      <small>Quelle: Zeitschrift <em>Luceafărul</em> (Hermannstadt/Sibiu, April 1914) · Wikimedia Commons (gemeinfrei).</small>
    </figcaption>
  </figure>

  <p>
    An der Wende der Jahre <strong>1909–1910</strong> bildete das Herzogtum Bukowina (seit 1849 autonomes Kronland der Habsburgermonarchie, 10.441 km²)
    das komplexeste ethnisch-konfessionelle Mosaik Cisleithaniens: Keine Volksgruppe besaß die absolute Mehrheit (50 %), und der soeben verabschiedete
    <strong>Bukowiner Ausgleich</strong> (1909–1910) gliederte die Wählerschaft in nationale Kurien auf Grundlage ethnischer Wählerverzeichnisse (<em>nationale Kataster</em>).
    Vor diesem Hintergrund erhielt die letzte kaiserlich-österreichische Volkszählung vom <strong>31. Dezember 1910</strong> höchste politische Bedeutung für die parlamentarische Vertretung, das Schulwesen, die k. k. Franz-Josephs-Universität in Czernowitz sowie die Verwaltung des Griechisch-Orientalischen Religionsfonds.
  </p>
  <p>
    Geboren am 4./16. August 1876 im Weiler Bivolărie bei <strong>Oberwikow (Vicovu de Sus)</strong> im Bezirk Radautz in einer rumänischen Bauernfamilie,
    wurde <strong>Ion I. Nistor</strong> in der strengen Methodik der Wiener und deutschen Geschichtswissenschaft ausgebildet (Promotion an der Universität Wien 1909 bei Constantin Jireček und Alfons Dopsch, Habilitation in Wien 1911, ab 1912 außerordentlicher bzw. ordentlicher Professor für südosteuropäische Geschichte an der Universität Czernowitz).
    Seit 1911 korrespondierendes und ab dem <strong>4. Juni 1915 wirkliches Mitglied der Rumänischen Akademie</strong>, flüchtete Nistor im Herbst 1914 nach der Besetzung von Czernowitz durch zaristische Truppen nach Bukarest.
    Dort veröffentlichte er im Mai 1915 die grundlegende Monographie <em>Românii și rutenii în Bucovina</em> („Rumänen und Ruthenen in der Bukowina“) und entwarf die
    <strong>Ethnographische Landkarte der Bukowina nach der amtlichen Volkszählung von 1910</strong>. Drei Jahre später, am <strong>15./28. November 1918</strong>, verfasste Nistor die Vereinigungserklärung des Allgemeinen Kongresses der Bukowina, wirkte als Minister für die Bukowina und Experte der rumänischen Delegation auf der Pariser Friedenskonferenz (1919) und wurde unter dem kommunistischen Regime von 1950 bis 1955 ohne Gerichtsverfahren im Gefängnis von Sighet inhaftiert.
  </p>

  <h2>2. Die geheime Geschichte der Karte (9./22. Mai 1915): Druckverbot als „für die russische These günstig“</h2>
  <p>
    Im April und Mai 1915 führte die rumänische Regierung unter Ion I. C. Brătianu äußerst schwierige Geheimverhandlungen mit dem russischen Außenminister <strong>Sergei D. Sasonow</strong> über einen Kriegseintritt Rumäniens auf Seiten der Entente.
    Petrograd beanspruchte die Nordbukowina bis zum Pruth (einschließlich Czernowitz) unter Berufung auf die ruthenische Bevölkerungsmehrheit nördlich des Pruth sowie auf die angeblich „russische“ Stiftung der Bukowinaer Klöster.
    Die Erinnerungen von Major (später General und Akademiemitglied) <strong>Radu R. Rosetti</strong> — Leiter der Operationsabteilung im Großen Generalstab und Neffe von <strong>Ion Bianu</strong>, dem Direktor der Bibliothek der Rumänischen Akademie —,
    veröffentlicht im Dokumentenband <em>Românii în „Marele Război“. Anul 1915</em> (Bukarest 2015, <strong>Dokument Nr. 87</strong>, S. 205–211), enthüllen eine bemerkenswerte Intervention:
  </p>
  <blockquote>
    „[Die Karten des Großen Generalstabs] wurden am 14./27. Mai 1915 gedruckt (Vermerk in meinen Papieren). Wenige Tage zuvor, am 9./22. Mai 1915, hatte ich (nach einem Gespräch mit I. Bianu) die Veröffentlichung einer von I. I. Nistor erstellten ethnographischen Karte der Bukowina durch die Rumänische Akademie gestoppt, weil sie für die russische These günstig war (Vermerk in meinen Papieren).“
    <br/>— <strong>Radu R. Rosetti</strong>, <em>Mărturisiri (1914–1919)</em> (Dok. 87, S. 208, Anm. 226)
  </blockquote>
  <p>
    Obwohl Rosetti selbst am 25. April / 8. Mai 1915 bei Nistor die historische Denkschrift gegen die These „russischer Klostergründungen“ bestellt hatte, zeigte Nistors wissenschaftlich redlich nach der Zählung von 1910 gezeichnete Karte unübersehbar die geschlossene grüne Fläche ruthenischer Kreisdiagramme zwischen Pruth und Dniester (<strong>Zastavna 90,7 %</strong>, <strong>Kotzman 89,0 %</strong>, <strong>Waschkoutz 84,2 %</strong>).
    Dieser Eingriff erklärt, warum Nistors Akademieband <em>Românii și rutenii în Bucovina</em> (Vorwort datiert <em>„Mai 1915“</em>) <strong>ohne Kartenbeilage</strong> erschien, während das rumänische Blatt (<code>Maßstab 1:300.000</code>) separat als Einzelblatt bei <em>Lito Göbl-Rasidescu București</em> gedruckt wurde und erst 1918/1919 — nach dem Zusammenbruch des Zarenreiches — fotolithographisch im Verhältnis 6:7 verkleinert (<code>1:350.000</code>) offiziell in die deutsche Ausgabe <em>Der nationale Kampf in der Bukowina</em> aufgenommen werden konnte.
  </p>

  <h2>3. Die Volkszählungen von 1900 und 1910: Quellenarchäologie und mathematische Korrekturen</h2>
  <p>
    Der Ausbruch des Ersten Weltkriegs verhinderte in Wien den Druck des Bandes <em>Spezialortsrepertorium XIII: Bukowina (1910)</em> — weshalb europäische Datensammlungen (wie der <em>European Peoples Atlas</em>) bislang nur das <em>Gemeindelexikon der Bukowina</em> vom <strong>31. Dezember 1900</strong> führen (728.252 Zivilpersonen / 730.195 inkl. Militär, mit vollständigen Daten zu <em>Umgangssprache</em> und Konfessionen).
    Die amtlichen Ergebnisse vom <strong>31. Dezember 1910</strong> erschienen jedoch 1913 in Czernowitz in den <strong><em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina, Heft XVII</em></strong> und wurden für sämtliche <strong>341 Gemeinden und Vororte</strong> von <strong>I. E. Torouțiu</strong> im Band <em>Poporația și clasele sociale din Bucovina</em> (Bukarest 1916, S. 61–82 und 121–125) vollständig abgedruckt.
  </p>
  <p>
    Die in diesem Projekt durchgeführte vollständige Zeilen- und Spaltenprüfung bestätigte eine hundertprozentige Übereinstimmung mit der Zivilbevölkerung des Kronlandes (<strong>794.869 Einwohner</strong>; 800.098 inkl. Militär und Ausländern) und deckte <strong>drei Setzfehler der Ausgabe Torouțiu 1916</strong> auf: insbesondere bei der Vorortgemeinde <strong>Rohozna</strong> (S. 63, Nr. 32), wo der Setzer die Tausenderziffer zwischen benachbarten Spalten vertauschte (<code>1.428</code> Ruthenen und <code>2.279</code> Juden statt der wahren Werte <strong><code>2.428</code> Ruthenen und <code>1.279</code> Juden</strong>, bestätigt sowohl durch die Hilfstabelle auf S. 121 als auch durch Nistors gezeichnetes Kreisdiagramm!), sowie bei <em>Gropana</em> (<code>4</code> Polen statt <code>40</code>) und <em>Șcheia / Românești</em>.
  </p>

  <table>
    <thead>
      <tr>
        <th>Ethnische Gruppe (Schlüssel Nistor)</th>
        <th>Umgangssprache 1900 (Wien)</th>
        <th>Ethnographisch 1900</th>
        <th>Ethnographisch 1910 (Nistor / Torouțiu)</th>
        <th>Anteil 1910</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Rumänen</strong></td><td>229.018</td><td>229.018 (31,45 %)</td><td><strong>273.254</strong></td><td><strong>34,38 %</strong></td></tr>
      <tr><td><strong>Ruthenen (ohne Huzulen bei Nistor)</strong></td><td>297.928 <em>(inkl. Huzulen &amp; Lipp.)</em></td><td>252.043 (34,61 %)</td><td><strong>253.557</strong></td><td><strong>31,90 %</strong></td></tr>
      <tr><td><strong>Huzulen (Bukowinaer Karpaten)</strong></td><td>— <em>(unter Ruthenisch erfasst)</em></td><td>42.905 (5,89 %)</td><td><strong>48.312</strong></td><td><strong>6,08 %</strong></td></tr>
      <tr><td><strong>Juden (konfessionell Israeliten)</strong></td><td>— <em>(Jiddisch nicht anerkannt; ~93 % Deutsch)</em></td><td>96.150 (13,20 %)</td><td><strong>102.919</strong></td><td><strong>12,95 %</strong></td></tr>
      <tr><td><strong>Deutsche (christliche Deutsche)</strong></td><td>159.486 <em>(inkl. jiddischspr. Juden)</em></td><td>63.336 (8,70 %)</td><td><strong>73.073</strong></td><td><strong>9,19 %</strong></td></tr>
      <tr><td><strong>Polen (inkl. polnischspr. Armenier)</strong></td><td>26.857</td><td>26.857 (3,69 %)</td><td><strong>30.580</strong></td><td><strong>3,85 %</strong></td></tr>
      <tr><td><strong>Ungarn (Bukowina-Szekler)</strong></td><td>9.516</td><td>9.516 (1,31 %)</td><td><strong>10.391</strong></td><td><strong>1,31 %</strong></td></tr>
      <tr><td><strong>Lippowaner (russische Altgläubige)</strong></td><td>— <em>(unter Ruthenisch/Andere)</em></td><td>2.980 (0,41 %)</td><td><strong>3.232</strong></td><td><strong>0,41 %</strong></td></tr>
      <tr><td><strong>ZIVILBEVÖLKERUNG GESAMT</strong></td><td><strong>728.252</strong> <em>(730.195 ges.)</em></td><td><strong>728.252</strong></td><td><strong>794.869</strong> <em>(800.098 ges.)</em></td><td><strong>100,00 %</strong></td></tr>
    </tbody>
  </table>

  <h2>4. Kartographische Analyse, doppeltes Längensystem (Ferro / Paris), Grenzen der Methode und heutige Teilung (RO / UA)</h2>
  <ul>
    <li>
      <strong>Doppelter Längengrad-Bezugsrahmen:</strong> Der obere Kartenrand misst die geographische Länge <em>„östlich von Ferro“</em> (42°30′ … 44°) gemäß den Blättern des k. u. k. Militärgeographischen Instituts (Bessel-Ellipsoid 1841, Datum Hermannskogel), der untere Rand hingegen <em>„östlich von Paris“</em> (22°30′ … 24°), da der konventionelle Ferro-Meridian exakt <strong>20°00′00″ westlich der Pariser Sternwarte</strong> definiert war (17°39′46″ westlich von Greenwich; <code>43° Ferro = 23° Paris = 25°19′54″ O Greenwich</code>). Die Georeferenzierung über alle 12 Gradnetzschnittpunkte bestätigt eine hohe geometrische Genauigkeit: affiner RMSE von <strong>371,7 m</strong> (1,24 mm im Kartenbild) bei der rumänischen und <strong>380,7 m</strong> (1,08 mm) bei der deutschen Ausgabe.
    </li>
    <li>
      <strong>Nachweis des gemeinsamen Lithographiesteins und Datierung nach Oktober 1913:</strong> Die deutsche Karte (<code>1:350.000</code>) entstand durch fotolithographische Verkleinerung im Verhältnis 6:7 vom rumänischen Stein (<code>1:300.000</code>): Sämtliche Dorf- und Flussnamen sowie sogar die Randvermerke <em>„la est de Ferro“</em> / <em>„la Est de Paris“</em> blieben auf der deutschen Karte rumänisch; neu graviert wurden lediglich Titel, Wappen, Legende, die 11 Bezirkshauptorte (einschließlich des am 1. Oktober 1913 errichteten Bezirks <em>Dorna-Watra / Vatra Dornei</em>) und die Nachbarländer (wo 1918 <em>UNGARIA</em> durch <em>SIEBENBÜRGEN</em> ersetzt wurde).
    </li>
    <li>
      <strong>Methodische und politische Grenzen (Jiddisch, Roma, Armenier, Huzulen):</strong> Das österreichische Kriterium der <em>Umgangssprache</em> erkannte Jiddisch nicht an und ließ den deutschen Anteil künstlich von ~9 % auf über 21 % anschwellen (was selbst der Czernowitzer Historiker Raimund F. Kaindl im August 1915 in <em>Petermanns Mitteilungen</em> einräumte). Nistor trennt Juden, Huzulen (~48.312) und Lippowaner (3.232) heraus, führt jedoch <strong>Armenier</strong> (1910 konfessionell 998 in Czernowitz, Suczawa und Sereth) und <strong>Roma</strong> (mehrere Tausend orthodox gezählte Einwohner) nicht als eigene Gruppen in der Legende. Zudem betonen punktuelle Kreisdiagramme optisch das dicht besiedelte Pruth-Dniester-Plateau gegenüber dem weitläufigen rumänischen Gebirgsraum von Kimpolung und Dorna (~35 % der Landesfläche).
    </li>
    <li>
      <strong>Heutige Aufteilung zwischen Rumänien und der Ukraine:</strong> Von den <strong>341 statistischen Einheiten</strong> des Jahres 1910 liegen heute <strong>149 Ortschaften</strong> (295.446 Einwohner 1910 bzw. 37,2 % — zu 64,9 % Rumänen) in <strong>Rumänien</strong> (Kreise Suceava und Botoșani) und <strong>192 Ortschaften und Vororte</strong> (499.423 Einwohner 1910 bzw. 62,8 % — 47,9 % Ruthenen, 16,3 % Rumänen / 81.483 Personen im Raum Storojineț–Hliboca–Boian–Mahala, 15,6 % Juden) in der <strong>Ukraine</strong> (Oblast Tscherniwzi).
    </li>
  </ul>

  <h2>5. Datenquellen, historische Quellenwerke und Literaturverzeichnis</h2>
  <ol class="study-refs-list">
    <li><strong>Nistor, Ion I.</strong> (um 1915), <em>Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910</em>, Maßstab 1:300.000, Lito Göbl-Rasidescu, Bukarest — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnic_Distribution_1910_Romanian.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (Scan RO) ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1918 [1919]), <em>Ethnographische Landkarte der Bukowina nach der Volkszählung von 1910</em>, Maßstab 1:350.000, Lito Göbl-Rasidescu, Bukarest — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnographic-1910-scaled.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (Scan DE) ↗</a></li>
    <li><strong>Statistisches Landesamt des Herzogtums Bukowina</strong> (1913), <em>Die Ergebnisse der Volks- und Viehzählung vom 31. Dez. 1910 im Herzogtume Bukowina nach den Angaben der k. k. Statistischen Zentral-Kommission in Wien</em>, in: <em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina</em>, Heft XVII, Czernowitz.</li>
    <li><strong>Torouțiu, Ilie E.</strong> (1916), <em>Poporația și clasele sociale din Bucovina</em>, Bukarest — <a href="https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf" target="_blank" rel="noopener noreferrer">Digitalisat Biblioteca Cernăuți (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1872), <em>Orts-Repertorium des Herzogthumes Bukowina (31. December 1869)</em>, Eduard Pardini, Czernowitz — <a href="https://czernowitz.ehpes.com/census/censusbuk1869.pdf" target="_blank" rel="noopener noreferrer">Digitalisat Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1885), <em>Special-Orts-Repertorium der Bukowina (31. December 1880)</em>, Alfred Hölder, Wien — <a href="https://czernowitz.ehpes.com/census/censusbuk1880.pdf" target="_blank" rel="noopener noreferrer">Digitalisat Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1894), <em>Special-Orts-Repertorien (31. December 1890), XIII. Bukowina</em>, Alfred Hölder, Wien — <a href="https://czernowitz.ehpes.com/census/censusbuk1890.pdf" target="_blank" rel="noopener noreferrer">Digitalisat Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, k. k. Hof- und Staatsdruckerei, Wien — tabellarischer Datensatz über <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
    <li><strong>Ministerul Industriei și Comerțului, Direcțiunea Statisticei Generale</strong> (1922), <em>Dicționarul statistic al Bucovinei (Volkszählung vom 28. Februar 1919)</em>, Bukarest — <a href="https://miscarea.net/w/wp-content/uploads/2023/02/Dictionarul-statistic-al-Bucovinei-1922.pdf" target="_blank" rel="noopener noreferrer">Digitalisat PDF (1922) ↗</a></li>
    <li><strong>Institutul Central de Statistică (Hrsg. Dr. Sabin Manuilă)</strong> (1938), <em>Recensământul general al populației României din 29 decemvrie 1930, Bd. II: Neam, limbă maternă (Volkszugehörigkeit &amp; Muttersprache)</em>, Bukarest — <a href="https://rusynsociety.com/wp-content/uploads/2022/05/recensamantul_1930.pdf" target="_blank" rel="noopener noreferrer">Digitalisat PDF (Bd. II, 1938) ↗</a></li>
    <li><strong>Institutul Central de Statistică (Dr. Sabin Manuilă; Red. Gh. Birăescu)</strong> (1943), <em>Indicatorul localităților din România: datele recensământului general din 6 aprilie 1941</em>, Bukarest — <a href="https://biblioteca-digitala.ro/reviste/carte/indicatorul-localitatilor-din-Romania-1941.pdf" target="_blank" rel="noopener noreferrer">Digitale Bibliothek (PDF, 1943) ↗</a></li>
    <li><strong>Nowosiwskyj, Iwan M. [Новосівський, Іван М.]</strong> (1970), <em>Bukovinian Ukrainians: A Historical Background and Their Self-Determination in 1918</em>, Shevchenko Scientific Society, New York — <a href="https://files.diasporiana.org.ua/books/28629/file.pdf" target="_blank" rel="noopener noreferrer">Diasporiana Bibliothek (PDF) ↗</a></li>
    <li><strong>Spânu, Alin; Șperlea, Florin (Hrsg.)</strong> (2015), <em>Românii în „Marele Război“. Anul 1915. Documente, impresii, mărturii</em>, Editura Militară / ISPAIM, Bukarest, Dok. 87 (S. 205–211, Anm. 226, S. 208, nach <strong>Radu R. Rosetti</strong>, <em>Mărturisiri 1914–1919</em>) — <a href="https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf" target="_blank" rel="noopener noreferrer">Digitale Bibliothek ISPAIM ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1915), <em>Românii și rutenii în Bucovina. Studiu istoric și statistic</em>, Rumänische Akademie, Bukarest; <strong>ders.</strong> (1918), <em>Der nationale Kampf in der Bukowina. Mit einer ethnographischen Karte der Bukowina</em>, Carol Göbl – I. St. Rasidescu, Bukarest.</li>
    <li><strong>Kaindl, Raimund Friedrich</strong> (1894), <em>Die Huzulen</em>, Alfred Hölder, Wien; <strong>ders.</strong> (1915), „Das Ansiedlungswesen in der Bukowina“, in: <em>Petermanns Geographische Mitteilungen</em>, Jg. 61, Gotha.</li>
    <li><strong>Brix, Emil</strong> (1982), <em>Die Umgangssprachen in Altösterreich zwischen Agitation und Assimilation (1880–1910)</em>, Böhlau, Wien–Köln–Graz.</li>
    <li><strong>Ungureanu, Constantin</strong> (2003), <em>Bucovina în perioada stăpânirii austriece (1774–1918)</em>, Civitas, Chișinău; <strong>Iacobescu, Mihai</strong> (1993), <em>Din istoria Bucovinei, Bd. I (1774–1862)</em>, Bukarest.</li>
    <li><strong>Offene Geodaten, Enzyklopädien und Bildquellen:</strong> <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap Contributors (ODbL) ↗</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a> · <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata ↗</a> · <a href="https://de.wikipedia.org" target="_blank" rel="noopener noreferrer">Wikipedia (DE / RO / EN) ↗</a> · Porträt Ion I. Nistor: <a href="https://commons.wikimedia.org/wiki/File:Ion_Nistor_Luceaferul_Apr_1914.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons (Luceafărul, April 1914) ↗</a>.</li>
  </ol>
`,

  en: `
  <h2>1. Historical Context of 1910 and the Historian Ion I. Nistor (1876–1962)</h2>

  <figure class="study-portrait">
    <img src="./assets/ion-nistor-1914.jpg" alt="Historian Ion I. Nistor in April 1914, professor at the University of Czernowitz" loading="lazy" />
    <figcaption>
      <strong>Ion I. Nistor (1876–1962)</strong> in spring 1914, professor at the University of Czernowitz.<br/>
      <small>Source: <em>Luceafărul</em> magazine (Sibiu, April 1914) · Wikimedia Commons (public domain).</small>
    </figcaption>
  </figure>

  <p>
    At the turn of <strong>1909–1910</strong>, the Duchy of Bukovina (<em>Herzogtum Bukowina</em>, elevated to an autonomous Habsburg crownland in 1849, covering 10,441 km²)
    was the most intricate ethno-confessional mosaic in Cisleithanian Austria: no single group held an absolute majority (50%), and the newly enacted
    <strong>Bukovinian Compromise</strong> (<em>Bukowiner Ausgleich</em>, 1909–1910) partitioned the electorate into national curiae based on ethnic voter rolls (<em>nationale Kataster</em>).
    Against this backdrop, the final Austrian Imperial Census of <strong>31 December 1910</strong> carried immense political stakes for parliamentary seats, schools, the University of Czernowitz, and the administration of the wealthy Orthodox Religious Fund.
  </p>
  <p>
    Born on 4/16 August 1876 in the hamlet of Bivolărie in <strong>Vicovu de Sus</strong> (Rădăuți district) into a Bukovinian peasant family,
    <strong>Ion I. Nistor</strong> trained in the rigorous Viennese and German historical school (earning his doctorate at the University of Vienna in 1909 under Constantin Jireček and Alfons Dopsch, his Vienna <em>Habilitation</em> in 1911, and a chair in Southeast European history at the University of Czernowitz in 1912).
    Elected corresponding member (1911) and <strong>full member of the Romanian Academy (4 June 1915)</strong>, Nistor took refuge in Bucharest in autumn 1914 after Tsarist Russian troops occupied Czernowitz.
    There he published his landmark monograph <em>Românii și rutenii în Bucovina</em> ("Romanians and Ruthenians in Bukovina", May 1915) and compiled the
    <strong>Ethnographic Map of Bukovina based on the Official Census of 1910</strong>. Three years later, on <strong>15/28 November 1918</strong>, Nistor drafted the Act of Union adopted by the General Congress of Bukovina, subsequently serving as Minister of Bukovina and territorial expert at the Paris Peace Conference (1919); under the Communist regime, he was imprisoned without trial at Sighet Prison (1950–1955).
  </p>

  <h2>2. The Secret History of the Map (9/22 May 1915): Blocked from Publication as "Favorable to the Russian Thesis"</h2>
  <p>
    In April–May 1915, Prime Minister Ion I. C. Brătianu's government was conducting tense secret negotiations with Tsarist Foreign Minister <strong>Sergey D. Sazonov</strong> over Romania's entry into World War I alongside the Entente.
    Petrograd demanded northern Bukovina down to the Prut River (including Czernowitz), invoking the Ruthenian majority north of the Prut and alleging "Russian" origins for Bukovina's medieval monasteries.
    The wartime memoirs of Major (later General and Academician) <strong>Radu R. Rosetti</strong> — Chief of Operations of the Romanian General Staff and nephew of <strong>Ion Bianu</strong>, Director of the Romanian Academy Library —,
    published in <em>Românii în „Marele Război”. Anul 1915</em> (Military Publishing House / ISPAIM, 2015, <strong>Document no. 87</strong>, pp. 205–211), reveal a remarkable intervention:
  </p>
  <blockquote>
    "They [the General Staff maps] were printed on 14/27 May 1915 (notes in my papers). A few days earlier, on 9/22 May 1915, I had stopped the publication by the Romanian Academy (following a conversation with I. Bianu)
    of an ethnographic map of Bukovina compiled by I. I. Nistor, because it was favorable to the Russian thesis (note in my papers)."
    <br/>— <strong>Radu R. Rosetti</strong>, <em>Mărturisiri (1914–1919)</em> (Doc. 87, p. 208, note 226)
  </blockquote>
  <p>
    Although Rosetti himself had commissioned Nistor on 25 April / 8 May 1915 to write the historical memorandum refuting "Russian monastic foundations" (handed to British attaché Lt.-Col. C. B. Thomson on 1/14 May),
    Nistor's scientifically honest cartographic rendering of the 1910 census clearly displayed the compact mass of green Ruthenian circles between the Prut and Dniester rivers (<strong>Zastavna 90.7%</strong>, <strong>Kotzman 89.0%</strong>, <strong>Waschkoutz 84.2%</strong>).
    This diplomatic intervention explains why Nistor's Academy monograph <em>Românii și rutenii în Bucovina</em> (prefaced <em>"May 1915"</em>) appeared <strong>without an attached map</strong>, why the Romanian plate (<code>Scale 1:300,000</code>) circulated separately as a standalone lithograph printed by <em>Lito Göbl-Rasidescu București</em>, and why its official book inclusion (photolithographically reduced 6:7 to <code>1:350,000</code>) occurred only in the German edition <em>Der nationale Kampf in der Bukowina</em> (1918/1919), after the collapse of the Russian Empire!
  </p>

  <h2>3. The 1900 and 1910 Censuses: Source Archaeology and Mathematical Corrections</h2>
  <p>
    The outbreak of World War I halted the printing in Vienna of <em>Spezialortsrepertorium XIII: Bukowina (1910)</em> — which is why major digital collections (such as the <em>European Peoples Atlas</em>) only include the <strong>31 December 1900</strong> <em>Gemeindelexikon der Bukowina</em> (728,252 civilian population / 730,195 including military, with complete official figures for both <em>Umgangssprache</em> and confessions).
    The official <strong>31 December 1910</strong> locality-level results were published locally in Czernowitz in <strong><em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina, Heft XVII</em> (1913)</strong> and reproduced across all <strong>341 communes and suburbs</strong> by <strong>I. E. Torouțiu</strong> in <em>Poporația și clasele sociale din Bucovina</em> (Bucharest, 1916, pp. 61–82 and 121–125).
  </p>
  <p>
    Full row-and-column cross-verification conducted in this project confirmed 100% agreement with the crownland's civilian total (<strong>794,869 inhabitants</strong>; 800,098 including military and foreign nationals) and uncovered <strong>three 1916 typesetting errors in Torouțiu's tables</strong>: most notably in the suburban commune of <strong>Rohozna</strong> (p. 63, no. 32), where the typesetter transposed the thousands digit between adjacent columns (printing <code>1,428</code> Ruthenians and <code>2,279</code> Jews instead of the true <strong><code>2,428</code> Ruthenians and <code>1,279</code> Jews</strong>, verified both by Torouțiu's <em>Auxiliary Table</em> on p. 121 and by the pie diagram drawn on Nistor's map!), alongside <em>Gropana</em> (<code>4</code> Poles, not <code>40</code>) and <em>Șcheia / Românești</em>.
  </p>

  <table>
    <thead>
      <tr>
        <th>Ethnographic Group (Nistor Key)</th>
        <th>1900 Umgangssprache (Vienna)</th>
        <th>1900 Ethnographic</th>
        <th>1910 Ethnographic (Nistor / Torouțiu)</th>
        <th>1910 Share</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Romanians</strong></td><td>229,018</td><td>229,018 (31.45%)</td><td><strong>273,254</strong></td><td><strong>34.38%</strong></td></tr>
      <tr><td><strong>Ruthenians (excl. Hutsuls in Nistor)</strong></td><td>297,928 <em>(incl. Hutsuls &amp; Lip.)</em></td><td>252,043 (34.61%)</td><td><strong>253,557</strong></td><td><strong>31.90%</strong></td></tr>
      <tr><td><strong>Hutsuls (Bukovinian Carpathians)</strong></td><td>— <em>(counted under Ruthenian)</em></td><td>42,905 (5.89%)</td><td><strong>48,312</strong></td><td><strong>6.08%</strong></td></tr>
      <tr><td><strong>Jews (Jewish confession)</strong></td><td>— <em>(Yiddish barred; ~93% under German)</em></td><td>96,150 (13.20%)</td><td><strong>102,919</strong></td><td><strong>12.95%</strong></td></tr>
      <tr><td><strong>Germans (Christian ethnic Germans)</strong></td><td>159,486 <em>(incl. Yiddish Jews)</em></td><td>63,336 (8.70%)</td><td><strong>73,073</strong></td><td><strong>9.19%</strong></td></tr>
      <tr><td><strong>Poles (incl. Polish-speaking Armenians)</strong></td><td>26,857</td><td>26,857 (3.69%)</td><td><strong>30,580</strong></td><td><strong>3.85%</strong></td></tr>
      <tr><td><strong>Hungarians (Székelys of Bukovina)</strong></td><td>9,516</td><td>9,516 (1.31%)</td><td><strong>10,391</strong></td><td><strong>1.31%</strong></td></tr>
      <tr><td><strong>Lipovans (Russian Old Believers)</strong></td><td>— <em>(counted under Ruthenian/Other)</em></td><td>2,980 (0.41%)</td><td><strong>3,232</strong></td><td><strong>0.41%</strong></td></tr>
      <tr><td><strong>TOTAL CIVILIAN POPULATION</strong></td><td><strong>728,252</strong> <em>(730,195 tot.)</em></td><td><strong>728,252</strong></td><td><strong>794,869</strong> <em>(800,098 tot.)</em></td><td><strong>100.00%</strong></td></tr>
    </tbody>
  </table>

  <h2>4. Cartographic Analysis, Dual Prime Meridians (Ferro / Paris), Limitations & Present-Day Division (RO / UA)</h2>
  <ul>
    <li>
      <strong>Dual Longitude Reference System:</strong> The upper neatline measures longitude <em>"East of Ferro"</em> (42°30′ … 44°) following Austrian MGI topographic sheets (Bessel 1841 ellipsoid, Hermannskogel datum), while the lower neatline measures longitude <em>"East of Paris"</em> (22°30′ … 24°), since the conventional Ferro meridian was defined at exactly <strong>20°00′00″ West of the Paris Observatory</strong> (17°39′46″ West of Greenwich; thus <code>43° Ferro = 23° Paris = 25°19′54″ E Greenwich</code>). Georeferencing across all 12 graticule intersections confirms remarkable lithographic accuracy: affine RMSE of <strong>371.7 m</strong> (1.24 mm at map scale) on the Romanian plate and <strong>380.7 m</strong> (1.08 mm) on the German plate.
    </li>
    <li>
      <strong>Shared Lithographic Stone & Post-October 1913 Dating:</strong> Note that Ion Nistor published two original lithographic editions — Romanian (<code>1:300,000</code>) and German (<code>1:350,000</code>; this English interface is an editorial translation of the digital edition). The German edition was produced by 6:7 photolithographic reduction from the Romanian stone: village names, rivers, and even the marginal inscriptions <em>"la est de Ferro"</em> / <em>"la Est de Paris"</em> remained in Romanian on the German plate, re-engraving only the title, coat of arms, legend, the 11 district seats (including <em>Vatra Dornei / Dorna-Watra</em>, established on 1 October 1913), and neighboring territories (where <em>UNGARIA</em> became <em>SIEBENBÜRGEN</em> in 1918).
    </li>
    <li>
      <strong>Technical and Political Limitations (Yiddish, Roma, Armenians, Hutsuls):</strong> Austria's <em>Umgangssprache</em> rule prohibited declaring Yiddish, artificially inflating "German" speakers from ~9% to over 21% (a distortion acknowledged even by Czernowitz German historian Raimund F. Kaindl in <em>Petermanns Mitteilungen</em>, August 1915). Nistor separated Jews confessionally and distinguished Carpathian Hutsuls (~48,312) and Lipovans (3,232), yet <strong>Armenians</strong> (998 confessionally in 1910 in Czernowitz, Suceava, and Siret) and <strong>Roma</strong> (several thousand Orthodox inhabitants in monastic and rural estates) do not appear as distinct groups in the legend. Visually, point-based proportional circles also emphasize the densely populated Prut–Dniester plateau relative to the vast, sparsely settled Romanian mountain basins of Câmpulung and Dorna (~35% of the crownland's area).
    </li>
    <li>
      <strong>Present-Day Division between Romania and Ukraine:</strong> Of the <strong>341 statistical units</strong> recorded in 1910, <strong>149 localities</strong> (295,446 inhabitants in 1910, or 37.2% — 64.9% Romanian) lie today in <strong>Romania</strong> (Suceava and Botoșani counties), while <strong>192 localities and suburbs</strong> (499,423 inhabitants in 1910, or 62.8% — 47.9% Ruthenian, 16.3% Romanian / 81,483 inhabitants in the Storojineț–Hliboca–Boian–Mahala belt, and 15.6% Jewish) lie today in <strong>Ukraine</strong> (Chernivtsi Oblast).
    </li>
  </ul>

  <h2>5. Data Sources, Primary Historical Sources & Bibliography</h2>
  <ol class="study-refs-list">
    <li><strong>Nistor, Ion I.</strong> (c. 1915), <em>Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910</em>, Scale 1:300,000, Lito Göbl-Rasidescu, Bucharest — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnic_Distribution_1910_Romanian.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (RO scan) ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1918 [1919]), <em>Ethnographische Landkarte der Bukowina nach der Volkszählung von 1910</em>, Scale 1:350,000, Lito Göbl-Rasidescu, Bucharest — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnographic-1910-scaled.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (DE scan) ↗</a></li>
    <li><strong>Statistisches Landesamt des Herzogtums Bukowina</strong> (1913), <em>Die Ergebnisse der Volks- und Viehzählung vom 31. Dez. 1910 im Herzogtume Bukowina nach den Angaben der k. k. Statistischen Zentral-Kommission in Wien</em>, in <em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina</em>, Heft XVII, Czernowitz.</li>
    <li><strong>Torouțiu, Ilie E.</strong> (1916), <em>Poporația și clasele sociale din Bucovina</em>, Bucharest — <a href="https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Cernăuți digital edition (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1872), <em>Orts-Repertorium des Herzogthumes Bukowina (31 December 1869)</em>, Eduard Pardini, Czernowitz — <a href="https://czernowitz.ehpes.com/census/censusbuk1869.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz digital edition (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1885), <em>Special-Orts-Repertorium der Bukowina (31 December 1880)</em>, Alfred Hölder, Vienna — <a href="https://czernowitz.ehpes.com/census/censusbuk1880.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz digital edition (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1894), <em>Special-Orts-Repertorien (31 December 1890), XIII: Bukowina</em>, Alfred Hölder, Vienna — <a href="https://czernowitz.ehpes.com/census/censusbuk1890.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz digital edition (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, Vienna — tabular dataset via <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
    <li><strong>Ministry of Industry and Commerce, General Statistical Directorate (Cernăuți Regional Office)</strong> (1922), <em>Dicționarul statistic al Bucovinei (28 February 1919 Census)</em>, Bucharest — <a href="https://miscarea.net/w/wp-content/uploads/2023/02/Dictionarul-statistic-al-Bucovinei-1922.pdf" target="_blank" rel="noopener noreferrer">Digital edition (PDF, 1922) ↗</a></li>
    <li><strong>Central Statistical Institute of Romania (ed. Dr. Sabin Manuilă)</strong> (1938), <em>Recensământul general al populației României din 29 decemvrie 1930, Vol. II: Neam, limbă maternă (Ethnicity &amp; Mother Tongue)</em>, Bucharest — <a href="https://rusynsociety.com/wp-content/uploads/2022/05/recensamantul_1930.pdf" target="_blank" rel="noopener noreferrer">Digital edition (PDF, Vol. II, 1938) ↗</a></li>
    <li><strong>Central Statistical Institute of Romania (Dr. Sabin Manuilă; ed. Gh. Birăescu)</strong> (1943), <em>Indicatorul localităților din România: datele recensământului general din 6 aprilie 1941</em>, Bucharest — <a href="https://biblioteca-digitala.ro/reviste/carte/indicatorul-localitatilor-din-Romania-1941.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Digitală (PDF, 1943) ↗</a></li>
    <li><strong>Nowosiwskyj, Iwan M. [Новосівський, Іван М.]</strong> (1970), <em>Bukovinian Ukrainians: A Historical Background and Their Self-Determination in 1918</em>, Association of Bukovinian Ukrainians / Shevchenko Scientific Society, New York — <a href="https://files.diasporiana.org.ua/books/28629/file.pdf" target="_blank" rel="noopener noreferrer">Diasporiana Electronic Library (PDF) ↗</a></li>
    <li><strong>Spânu, Alin; Șperlea, Florin (eds.)</strong> (2015), <em>Românii în „Marele Război”. Anul 1915. Documente, impresii, mărturii</em>, Editura Militară / ISPAIM, Bucharest, Doc. 87 (pp. 205–211, note 226, p. 208, after <strong>Radu R. Rosetti</strong>, <em>Mărturisiri 1914–1919</em>) — <a href="https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf" target="_blank" rel="noopener noreferrer">ISPAIM Digital Library ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1915), <em>Românii și rutenii în Bucovina. Studiu istoric și statistic</em>, Romanian Academy, Bucharest; <strong>idem</strong> (1918), <em>Der nationale Kampf in der Bukowina. Mit einer ethnographischen Karte der Bukowina</em>, Carol Göbl – I. St. Rasidescu, Bucharest.</li>
    <li><strong>Kaindl, Raimund Friedrich</strong> (1894), <em>Die Huzulen</em>, Vienna; <strong>idem</strong> (1915), "Das Ansiedlungswesen in der Bukowina", in <em>Petermanns Geographische Mitteilungen</em>, vol. 61, Gotha.</li>
    <li><strong>Brix, Emil</strong> (1982), <em>Die Umgangssprachen in Altösterreich zwischen Agitation und Assimilation (1880–1910)</em>, Böhlau, Vienna–Cologne–Graz.</li>
    <li><strong>Ungureanu, Constantin</strong> (2003), <em>Bucovina în perioada stăpânirii austriece (1774–1918)</em>, Chișinău; <strong>Iacobescu, Mihai</strong> (1993), <em>Din istoria Bucovinei, vol. I (1774–1862)</em>, Romanian Academy Publishing House, Bucharest.</li>
    <li><strong>Open Geospatial, Encyclopedic & Iconographic Data:</strong> <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap Contributors (ODbL) ↗</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron style) ↗</a> · <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata ↗</a> · <a href="https://en.wikipedia.org" target="_blank" rel="noopener noreferrer">Wikipedia (RO / DE / EN / PL / UK) ↗</a> · Ion I. Nistor portrait: <a href="https://commons.wikimedia.org/wiki/File:Ion_Nistor_Luceaferul_Apr_1914.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons (Luceafărul, April 1914) ↗</a>.</li>
  </ol>
`,

  pl: `
  <h2>1. Kontekst historyczny roku 1910 i postać historyka Iona I. Nistora (1876–1962)</h2>

  <figure class="study-portrait">
    <img src="./assets/ion-nistor-1914.jpg" alt="Historyk Ion I. Nistor w kwietniu 1914 r., profesor Uniwersytetu w Czerniowcach" loading="lazy" />
    <figcaption>
      <strong>Ion I. Nistor (1876–1962)</strong> wiosną 1914 r., profesor Uniwersytetu w Czerniowcach.<br/>
      <small>Źródło: czasopismo <em>Luceafărul</em> (Sybin, kwiecień 1914) · Wikimedia Commons (domena publiczna).</small>
    </figcaption>
  </figure>

  <p>
    Na przełomie lat <strong>1909 i 1910</strong> Księstwo Bukowiny (<em>Herzogtum Bukowina</em>, autonomiczny kraj koronny monarchii habsburskiej od 1849 r., o powierzchni 10 441 km²)
    stanowiło najbardziej złożoną mozaikę etniczno-wyznaniową austriackiej Przedlitawii: żadna z narodowości nie posiadała większości bezwzględnej (50%), a zawarta właśnie
    <strong>ugoda bukowińska</strong> (<em>Bukowiner Ausgleich</em>, 1909–1910) podzieliła elektorat na kurie narodowe (w tym osobną kurię polską, rumuńską, rusińską i niemiecką) na podstawie katastrów narodowościowych.
    W tych warunkach ostatni austriacki spis powszechny z <strong>31 grudnia 1910 roku</strong> miał kluczowe znaczenie polityczne dla podziału mandatów, szkolnictwa, Uniwersytetu w Czerniowcach oraz zarządu zasobnego Prawosławnego Funduszu Religijnego.
  </p>
  <p>
    Urodzony 4/16 sierpnia 1876 r. w przysiółku Bivolărie we wsi <strong>Vicovu de Sus</strong> (powiat Radowce) <strong>Ion I. Nistor</strong> kształcił się w wiedeńskiej szkole historycznej
    (doktorat na Uniwersytecie Wiedeńskim w 1909 r. pod kierunkiem Constantina Jirečka i Alfonsa Dopscha, habilitacja w Wiedniu w 1911 r., katedra historii Europy Południowo-Wschodniej na Uniwersytecie w Czerniowcach od 1912 r.).
    Wybrany członkiem korespondentem (1911) i <strong>członkiem rzeczywistym Akademii Rumuńskiej (4 czerwca 1915 r.)</strong>, jesienią 1914 r. — po zajęciu Czerniowiec przez wojska rosyjskie — schronił się w Bukareszcie,
    gdzie opublikował monografię <em>Românii și rutenii în Bucovina</em> (maj 1915) i opracował <strong>Mapę Etnograficzną Bukowiny na podstawie urzędowego spisu z 1910 roku</strong>.
    Trzy lata później, <strong>15/28 listopada 1918 r.</strong>, zredagował Akt Zjednoczenia Bukowiny z Rumunią, a następnie pełnił funkcję ministra i eksperta na konferencji pokojowej w Paryżu (1919); w okresie reżimu komunistycznego był więziony bez wyroku w więzieniu w Sygiecie Marmaroskim (1950–1955).
  </p>

  <h2>2. Tajna historia mapy (9/22 maja 1915 r.): wstrzymanie publikacji jako „korzystnej dla tezy rosyjskiej”</h2>
  <p>
    W kwietniu i maju 1915 r. rząd premiera Iona I. C. Brătianu prowadził poufne rokowania z carskim ministrem spraw zagranicznych <strong>Siergiejem Sazonowem</strong> w sprawie przystąpienia Rumunii do I wojny światowej po stronie Ententy.
    Piotrogród domagał się północnej Bukowiny aż po Prut (wraz z Czerniowcami), powołując się na przewagę ludności rusińskiej między Prutem a Dniestrem. Wspomnienia majora (późniejszego generała i akademika) <strong>Radu R. Rosettiego</strong> — szefa Biura Operacyjnego rumuńskiego Sztabu Generalnego i siostrzeńca dyrektora Biblioteki Akademii Rumuńskiej <strong>Iona Bianu</strong> — opublikowane w tomie <em>Românii în „Marele Război”. Anul 1915</em> (ISPAIM, 2015, <strong>Dok. nr 87</strong>, s. 205–211) ujawniają niezwykły epizod:
  </p>
  <blockquote>
    „[Mapy Sztabu Generalnego] zostały wydrukowane 14/27 maja 1915 r. Kilka dni wcześniej, 9/22 maja 1915 r., wstrzymałem publikację przez Akademię Rumuńską (po rozmowie z I. Bianu)
    mapy etnograficznej Bukowiny opracowanej przez I. I. Nistora, ponieważ była korzystna dla tezy rosyjskiej.”
    <br/>— <strong>Radu R. Rosetti</strong>, <em>Mărturisiri (1914–1919)</em> (Dok. 87, s. 208, przyp. 226)
  </blockquote>
  <p>
    Rzetelność naukowa, z jaką Nistor naniósł wyniki spisu z 1910 r., ukazywała bowiem wyraźnie zwarty obszar zielonych kół rusińskich na północ od Prutu (<strong>Zastawna 90,7%</strong>, <strong>Kocmań 89,0%</strong>, <strong>Waszkowce 84,2%</strong>).
    Wstrzymanie publikacji tłumaczy, dlaczego tom akademicki z maja 1915 r. ukazał się <strong>bez załączonej mapy</strong>, dlaczego plansza rumuńska (<code>Skala 1:300 000</code>) krążyła jako osobna litografia z zakładu <em>Lito Göbl-Rasidescu București</em>, oraz dlaczego do wydania książkowego (zmniejszonego fotolitograficznie w stosunku 6:7 do skali <code>1:350 000</code>) włączono ją dopiero w niemieckiej edycji <em>Der nationale Kampf in der Bukowina</em> (1918/1919), już po upadku Imperium Rosyjskiego.
  </p>

  <h2>3. Spisy z lat 1900 i 1910: krytyka źródeł i korekty matematyczne</h2>
  <p>
    Wybuch I wojny światowej przerwał w Wiedniu druk tomu <em>Spezialortsrepertorium XIII: Bukowina (1910)</em>, dlatego wielkie kolekcje cyfrowe (jak <em>European Peoples Atlas</em>) obejmują dla Bukowiny wyłącznie <em>Gemeindelexikon</em> ze spisu z <strong>31 grudnia 1900 r.</strong> (728 252 ludności cywilnej / 730 195 z wojskiem).
    Oficjalne wyniki spisu z <strong>31 grudnia 1910 r.</strong> według gmin opublikowało Krajowe Biuro Statystyczne w Czerniowcach w tomie <strong><em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina, Heft XVII</em> (1913)</strong>, a w całości dla wszystkich <strong>341 gmin i przedmieść</strong> przedrukował je <strong>I. E. Torouțiu</strong> w pracy <em>Poporația și clasele sociale din Bucovina</em> (Bukareszt, 1916, s. 61–82 i 121–125).
  </p>
  <p>
    Pełna weryfikacja krzyżowa wierszy i kolumn potwierdziła 100% zgodności z sumą krajową (<strong>794 869 mieszkańców cywilnych</strong>; 800 098 z garnizonem i cudzoziemcami) oraz pozwoliła wykryć i skorygować <strong>trzy błędy zecerskie z 1916 r.</strong>, w tym w podmiejskiej gminie <strong>Rohozna</strong> (s. 63, poz. 32), gdzie przestawiono cyfrę tysięcy między sąsiednimi kolumnami (wydrukowano <code>1 428</code> Rusinów i <code>2 279</code> Żydów zamiast prawidłowych <strong><code>2 428</code> Rusinów i <code>1 279</code> Żydów</strong>, potwierdzonych zarówno w tabeli pomocniczej Torouțiu na s. 121, jak i w proporcjach koła na mapie Nistora!), a także w <em>Gropanie</em> (<code>4</code> Polaków zamiast <code>40</code>) i <em>Șchei</em>.
  </p>

  <table>
    <thead>
      <tr>
        <th>Grupa etnograficzna (klucz Nistora)</th>
        <th>1900 Umgangssprache (Wiedeń)</th>
        <th>1900 Etnograficznie</th>
        <th>1910 Etnograficznie (Nistor / Torouțiu)</th>
        <th>Udział 1910</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Rumuni</strong></td><td>229 018</td><td>229 018 (31,45%)</td><td><strong>273 254</strong></td><td><strong>34,38%</strong></td></tr>
      <tr><td><strong>Rusini (bez Hucułów u Nistora)</strong></td><td>297 928 <em>(z Hucułami i Lip.)</em></td><td>252 043 (34,61%)</td><td><strong>253 557</strong></td><td><strong>31,90%</strong></td></tr>
      <tr><td><strong>Huculi (Karpaty Bukowińskie)</strong></td><td>— <em>(wliczeni do j. rusińskiego)</em></td><td>42 905 (5,89%)</td><td><strong>48 312</strong></td><td><strong>6,08%</strong></td></tr>
      <tr><td><strong>Żydzi (wyznanie mojżeszowe)</strong></td><td>— <em>(jidysz nieuznawany; ~93% pod niem.)</em></td><td>96 150 (13,20%)</td><td><strong>102 919</strong></td><td><strong>12,95%</strong></td></tr>
      <tr><td><strong>Niemcy (chrześcijanie)</strong></td><td>159 486 <em>(wraz z Żydami jidysz)</em></td><td>63 336 (8,70%)</td><td><strong>73 073</strong></td><td><strong>9,19%</strong></td></tr>
      <tr><td><strong>Polacy (w tym Ormianie polskojęzyczni)</strong></td><td>26 857</td><td>26 857 (3,69%)</td><td><strong>30 580</strong></td><td><strong>3,85%</strong></td></tr>
      <tr><td><strong>Węgrzy (Szeklerzy bukowińscy)</strong></td><td>9 516</td><td>9 516 (1,31%)</td><td><strong>10 391</strong></td><td><strong>1,31%</strong></td></tr>
      <tr><td><strong>Lipowanie (rosyjscy staroobrzędowcy)</strong></td><td>— <em>(pod rusińskim/innymi)</em></td><td>2 980 (0,41%)</td><td><strong>3 232</strong></td><td><strong>0,41%</strong></td></tr>
      <tr><td><strong>OGÓŁEM LUDNOŚĆ CYWILNA</strong></td><td><strong>728 252</strong> <em>(730 195 całk.)</em></td><td><strong>728 252</strong></td><td><strong>794 869</strong> <em>(800 098 całk.)</em></td><td><strong>100,00%</strong></td></tr>
    </tbody>
  </table>

  <h2>4. Analiza kartograficzna, podwójny południk (Ferro / Paryż), ograniczenia i współczesny podział (RO / UA)</h2>
  <ul>
    <li>
      <strong>Podwójna ramka stopniowa i geodezja MGI:</strong> Górna ramka podaje długość geograficzną <em>„na wschód od Ferro”</em> (42°30′ … 44°) zgodnie z austriackimi mapami wojskowymi MGI (elipsoida Bessela 1841, układ Hermannskogel), natomiast dolna <em>„na wschód od Paryża”</em> (22°30′ … 24°), gdyż południk Ferro zdefiniowano dokładnie <strong>20°00′00″ na zachód od Obserwatorium Paryskiego</strong> (<code>43° Ferro = 23° Paryż = 25°19′54″ E Greenwich</code>). Georeferencja potwierdza wysoką dokładność litografii: błąd RMSE wynosi <strong>371,7 m</strong> (1,24 mm w skali mapy) dla wydania rumuńskiego i <strong>380,7 m</strong> (1,08 mm) dla niemieckiego.
    </li>
    <li>
      <strong>Wspólny kamień litograficzny i Polonia bukowińska:</strong> Oryginalne plansze wydano po rumuńsku (<code>1:300 000</code>) i po niemiecku (<code>1:350 000</code>; wersja polska w tej aplikacji stanowi tłumaczenie redakcyjne edycji cyfrowej). Spis z 1910 r. odnotował <strong>30 580 Polaków (3,85%)</strong>, skupionych zwłaszcza w Czerniowcach (14 893 z przedmieściami — trzecia co do wielkości społeczność stolicy kraju!), w górniczej <strong>Kaczyce</strong>, a także we wsiach górali czadeckich (<em>Pojanamikuli / Poiana Micului</em>, <em>Nowy Sołoniec</em>, <em>Plesza</em>, <em>Paltynosa</em>, <em>Stara Huta</em>, <em>Tereblecze</em>, <em>Bojany</em>).
    </li>
    <li>
      <strong>Ograniczenia metodologiczne:</strong> Austriacka kategoria <em>Umgangssprache</em> nie uznawała języka jidysz, sztucznie zawyżając odsetek „niemieckojęzycznych” z ~9% do ponad 21%. Nistor wyodrębnił wyznaniowo Żydów i Lipowan oraz etnograficznie Hucułów (~48 312), natomiast <strong>Ormianie</strong> (998 wyznaniowo w 1910 r., w większości posługujący się językiem polskim) i <strong>Romowie</strong> nie zostali wydzieleni osobną barwą w legendzie.
    </li>
    <li>
      <strong>Współczesny podział między Rumunię i Ukrainę:</strong> Spośród <strong>341 jednostek</strong> z 1910 r., <strong>149 miejscowości</strong> (295 446 mieszk. w 1910 r. — 37,2%) leży dziś w <strong>Rumunii</strong> (okręgi Suczawa i Botoszany), a <strong>192 miejscowości i przedmieścia</strong> (499 423 mieszk. w 1910 r. — 62,8%) należą obecnie do <strong>Ukrainy</strong> (obwód czerniowiecki).
    </li>
  </ul>

  <h2>5. Źródła archiwalne, kartograficzne i bibliografia</h2>
  <ol class="study-refs-list">
    <li><strong>Nistor, Ion I.</strong> (ok. 1915), <em>Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910</em>, 1:300 000, Lito Göbl-Rasidescu, Bukareszt — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnic_Distribution_1910_Romanian.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (skan RO) ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1918 [1919]), <em>Ethnographische Landkarte der Bukowina nach der Volkszählung von 1910</em>, 1:350 000, Lito Göbl-Rasidescu, Bukareszt — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnographic-1910-scaled.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (skan DE) ↗</a></li>
    <li><strong>Statistisches Landesamt des Herzogtums Bukowina</strong> (1913), <em>Die Ergebnisse der Volks- und Viehzählung vom 31. Dez. 1910 im Herzogtume Bukowina</em>, <em>Mitteilungen</em>, Heft XVII, Czernowitz.</li>
    <li><strong>Torouțiu, Ilie E.</strong> (1916), <em>Poporația și clasele sociale din Bucovina</em>, Bukareszt — <a href="https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Cernăuți (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1872), <em>Orts-Repertorium des Herzogthumes Bukowina (31. December 1869)</em>, Eduard Pardini, Czerniowce — <a href="https://czernowitz.ehpes.com/census/censusbuk1869.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1885), <em>Special-Orts-Repertorium der Bukowina (31. December 1880)</em>, Alfred Hölder, Wiedeń — <a href="https://czernowitz.ehpes.com/census/censusbuk1880.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1894), <em>Special-Orts-Repertorien (31. December 1890), XIII. Bukowina</em>, Alfred Hölder, Wiedeń — <a href="https://czernowitz.ehpes.com/census/censusbuk1890.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, Wiedeń — <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
    <li><strong>Ministerul Industriei și Comerțului, Direcțiunea Statisticei Generale</strong> (1922), <em>Dicționarul statistic al Bucovinei (spis z 28 lutego 1919 r.)</em>, Bukareszt — <a href="https://miscarea.net/w/wp-content/uploads/2023/02/Dictionarul-statistic-al-Bucovinei-1922.pdf" target="_blank" rel="noopener noreferrer">Edycja cyfrowa (PDF, 1922) ↗</a></li>
    <li><strong>Institutul Central de Statistică (red. Dr. Sabin Manuilă)</strong> (1938), <em>Recensământul general al populației României din 29 decemvrie 1930, Vol. II: Neam, limbă maternă (narodowość i język ojczysty)</em>, Bukareszt — <a href="https://rusynsociety.com/wp-content/uploads/2022/05/recensamantul_1930.pdf" target="_blank" rel="noopener noreferrer">Edycja cyfrowa (PDF, Vol. II, 1938) ↗</a></li>
    <li><strong>Institutul Central de Statistică (Dr. Sabin Manuilă; red. Gh. Birăescu)</strong> (1943), <em>Indicatorul localităților din România: datele recensământului general din 6 aprilie 1941</em>, Bukareszt — <a href="https://biblioteca-digitala.ro/reviste/carte/indicatorul-localitatilor-din-Romania-1941.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Digitală (PDF, 1943) ↗</a></li>
    <li><strong>Nowosiwskyj, Iwan M. [Новосівський, Іван М.]</strong> (1970), <em>Bukovinian Ukrainians: A Historical Background and Their Self-Determination in 1918</em>, Shevchenko Scientific Society, Nowy Jork — <a href="https://files.diasporiana.org.ua/books/28629/file.pdf" target="_blank" rel="noopener noreferrer">Diasporiana (PDF) ↗</a></li>
    <li><strong>Spânu, Alin; Șperlea, Florin (red.)</strong> (2015), <em>Românii în „Marele Război”. Anul 1915</em>, Editura Militară / ISPAIM, Bukareszt, Dok. 87 (według <strong>Radu R. Rosetti</strong>, <em>Mărturisiri 1914–1919</em>) — <a href="https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf" target="_blank" rel="noopener noreferrer">Biblioteka Cyfrowa ISPAIM ↗</a></li>
    <li><strong>Biedrzycki, Emil</strong> (1973), <em>Historia Polaków na Bukowinie</em>, PWN, Warszawa–Kraków; <strong>Feleszko, Kazimierz</strong> (2002), <em>Bukowina moja miłość. Język polski na Bukowinie Karpackiej do 1945 roku</em>, Warszawa.</li>
    <li><strong>Kaindl, Raimund Friedrich</strong> (1894), <em>Die Huzulen</em>, Wiedeń; <strong>Brix, Emil</strong> (1982), <em>Die Umgangssprachen in Altösterreich (1880–1910)</em>, Böhlau, Wiedeń.</li>
    <li><strong>Otwarte dane przestrzenne i encyklopedyczne:</strong> <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap Contributors (ODbL) ↗</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a> · <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata ↗</a> · <a href="https://pl.wikipedia.org" target="_blank" rel="noopener noreferrer">Wikipedia (PL / RO / DE / EN / UK) ↗</a>.</li>
  </ol>
`,

  uk: `
  <h2>1. Історичний контекст 1910 року та постать історика Йона Ністора (1876–1962)</h2>

  <figure class="study-portrait">
    <img src="./assets/ion-nistor-1914.jpg" alt="Історик Йон Ністор у квітні 1914 р., професор Чернівецького університету" loading="lazy" />
    <figcaption>
      <strong>Йон Ністор (1876–1962)</strong> навесні 1914 р., професор Чернівецького університету.<br/>
      <small>Джерело: журнал <em>Luceafărul</em> (Сібіу, квітень 1914) · Wikimedia Commons (суспільне надбання).</small>
    </figcaption>
  </figure>

  <p>
    На зламі <strong>1909–1910 років</strong> Герцогство Буковина (<em>Herzogtum Bukowina</em>, автономний коронний край Австро-Угорської монархії з 1849 р., площею 10 441 км²)
    було найбільш строкатою етноконфесійною мозаїкою австрійської Цислейтанії: жодна спільнота не мала абсолютної більшості (50%), а щойно ухвалений
    <strong>Буковинський компроміс</strong> (<em>Bukowiner Ausgleich</em>, 1909–1910) розподілив виборців на національні курії на основі етнічних виборчих кадастрів (за участі українських діячів Миколи Василька і Степана Смаль-Стоцького, румунського політика Аурела Ончула, німецьких, польських та єврейських представників).
    У цих умовах останній австрійський перепис населення від <strong>31 грудня 1910 року</strong> мав величезне політичне значення для представництва в сеймі, шкільництва, Чернівецького університету та управління Православним релігійним фондом.
  </p>
  <p>
    Народжений 4/16 серпня 1876 р. на хуторі Біволеріє у <strong>Вікову-де-Сус</strong> (Радівецький повіт) <strong>Йон Ністор</strong> здобув освіту у віденській історичній школі
    (докторат у Віденському університеті 1909 р. під керівництвом Константіна Їречека та Альфонса Допша, габілітація у Відні 1911 р., професор кафедри історії Південно-Східної Європи Чернівецького університету з 1912 р.).
    Обраний членом-кореспондентом (1911) та <strong>дійсним членом Румунської академії (4 червня 1915 р.)</strong>, восени 1914 р. — після вступу російських військ до Чернівців — він виїхав до Бухареста,
    де опублікував монографію <em>Românii și rutenii în Bucovina</em> (травень 1915 р.) і уклав <strong>Етнографічну карту Буковини за офіційним переписом 1910 року</strong>.
    У листопаді 1918 р. брав участь у подіях приєднання Буковини до Румунії та був експертом на Паризькій мирній конференції (1919); за комуністичного режиму був ув’язнений без суду в тюрмі Сигет (1950–1955).
  </p>

  <h2>2. Невідома історія карти (9/22 травня 1915 р.): заборона друку як «вигідної для російської тези»</h2>
  <p>
    У квітні–травні 1915 р. уряд прем’єр-міністра Йона І. К. Бретіану вів таємні переговори з міністром закордонних справ Російської імперії <strong>Сергієм Сазоновим</strong> щодо вступу Румунії у Першу світову війну на боці Антанти.
    Петроград вимагав північну Буковину до річки Прут (включно з Чернівцями), посилаючись на більшість українського (русинського) населення у межиріччі Пруту й Дністра. Спогади майора (згодом генерала й академіка) <strong>Раду Р. Росетті</strong> — начальника оперативного відділу румунського Генерального штабу — опубліковані у збірнику <em>Românii în „Marele Război”. Anul 1915</em> (ISPAIM, 2015, <strong>Док. № 87</strong>, с. 205–211), розкривають показовий факт:
  </p>
  <blockquote>
    «[Карти Генерального штабу] були надруковані 14/27 травня 1915 р. Кількома днями раніше, 9/22 травня 1915 р., я зупинив публікацію Румунською академією (після розмови з І. Біану)
    етнографічної карти Буковини, укладеної Й. І. Ністором, оскільки вона була вигідною для російської тези.»
    <br/>— <strong>Раду Р. Росетті</strong>, <em>Mărturisiri (1914–1919)</em> (Док. 87, с. 208, прим. 226)
  </blockquote>
  <p>
    Наукова точність, з якою Ністор наніс дані перепису 1910 р. по кожній громаді, наочно демонструвала суцільний масив зелених кіл українських (русинських) громад на північ від Пруту (<strong>Заставнівський повіт — 90,7%</strong>, <strong>Кіцманський — 89,0%</strong>, <strong>Вашківецький — 84,2%</strong>).
    Саме це дипломатичне втручання пояснює, чому академічний том травня 1915 р. вийшов <strong>без доданої карти</strong>, чому румунський аркуш (<code>Масштаб 1:300 000</code>) поширювався окремою літографією закладу <em>Lito Göbl-Rasidescu București</em>, а офіційне книжкове видання карти (зменшене фотолітографічно 6:7 до масштабу <code>1:350 000</code>) з’явилося лише в німецькій праці <em>Der nationale Kampf in der Bukowina</em> (1918/1919) після розпаду Російської імперії.
  </p>

  <h2>3. Переписи 1900 і 1910 років: джерелознавча перевірка та математичні виправлення</h2>
  <p>
    Початок Першої світової війни зупинив у Відні друк тому <em>Spezialortsrepertorium XIII: Bukowina (1910)</em>, тому великі цифрові каталоги (зокрема <em>European Peoples Atlas</em>) містять лише дані <em>Gemeindelexikon</em> від <strong>31 грудня 1900 р.</strong> (728 252 цивільного населення / 730 195 з військовими).
    Офіційні погромадні підсумки перепису від <strong>31 грудня 1910 р.</strong> були опубліковані в Чернівцях Крайовим статистичним управлінням у випуску <strong><em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina, Heft XVII</em> (1913)</strong> і повністю відтворені для всіх <strong>341 громад і передмість</strong> у праці <strong>І. Е. Тороуціу</strong> <em>Poporația și clasele sociale din Bucovina</em> (Бухарест, 1916, с. 61–82 та 121–125).
  </p>
  <p>
    Суцільна перехресна перевірка рядків і стовпців у межах цього проєкту підтвердила 100% збіг із крайовим підсумком (<strong>794 869 цивільних жителів</strong>; 800 098 з гарнізоном та іноземцями) і виявила <strong>три друкарські помилки набору 1916 р.</strong>, передусім у приміській громаді <strong>Рогозна</strong> (с. 63, № 32), де складач переставляв цифру тисяч між сусідніми стовпцями (надруковано <code>1 428</code> русинів та <code>2 279</code> євреїв замість справжніх <strong><code>2 428</code> русинів та <code>1 279</code> євреїв</strong>, що підтверджується як допоміжною таблицею Тороуціу на с. 121, так і секторною діаграмою на самій карті Ністора!), а також у <em>Гропані</em> та <em>Шкеї</em>.
  </p>

  <table>
    <thead>
      <tr>
        <th>Етнографічна група (ключ Ністора)</th>
        <th>1900 Umgangssprache (Відень)</th>
        <th>1900 Етнографічно</th>
        <th>1910 Етнографічно (Ністор / Тороуціу)</th>
        <th>Частка 1910</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Румуни</strong></td><td>229 018</td><td>229 018 (31,45%)</td><td><strong>273 254</strong></td><td><strong>34,38%</strong></td></tr>
      <tr><td><strong>Русини / українці (без гуцулів у Ністора)</strong></td><td>297 928 <em>(разом із гуц. і лип.)</em></td><td>252 043 (34,61%)</td><td><strong>253 557</strong></td><td><strong>31,90%</strong></td></tr>
      <tr><td><strong>Гуцули (Буковинські Карпати)</strong></td><td>— <em>(записані до русинської мови)</em></td><td>42 905 (5,89%)</td><td><strong>48 312</strong></td><td><strong>6,08%</strong></td></tr>
      <tr><td><strong>Євреї (іудейське віросповідання)</strong></td><td>— <em>(їдиш не визнавався; ~93% під нім.)</em></td><td>96 150 (13,20%)</td><td><strong>102 919</strong></td><td><strong>12,95%</strong></td></tr>
      <tr><td><strong>Німці (християнське населення)</strong></td><td>159 486 <em>(разом із євреями їдиш)</em></td><td>63 336 (8,70%)</td><td><strong>73 073</strong></td><td><strong>9,19%</strong></td></tr>
      <tr><td><strong>Поляки (вкл. польськомовних вірмен)</strong></td><td>26 857</td><td>26 857 (3,69%)</td><td><strong>30 580</strong></td><td><strong>3,85%</strong></td></tr>
      <tr><td><strong>Угорці (буковинські секеї)</strong></td><td>9 516</td><td>9 516 (1,31%)</td><td><strong>10 391</strong></td><td><strong>1,31%</strong></td></tr>
      <tr><td><strong>Липовани (старообрядці)</strong></td><td>— <em>(під русинською/іншими)</em></td><td>2 980 (0,41%)</td><td><strong>3 232</strong></td><td><strong>0,41%</strong></td></tr>
      <tr><td><strong>УСЬОГО ЦИВІЛЬНЕ НАСЕЛЕННЯ</strong></td><td><strong>728 252</strong> <em>(730 195 заг.)</em></td><td><strong>728 252</strong></td><td><strong>794 869</strong> <em>(800 098 заг.)</em></td><td><strong>100,00%</strong></td></tr>
    </tbody>
  </table>

  <h2>4. Картографічний аналіз, подвійний меридіан (Ферро / Париж), методологічні особливості та сучасний кордон (RO / UA)</h2>
  <ul>
    <li>
      <strong>Подвійна градусна рамка і геодезія MGI:</strong> Верхня рамка подає довготу <em>«на схід від Ферро»</em> (42°30′ … 44°) за австрійською військово-топографічною системою MGI (еліпсоїд Бесселя 1841, датум Германскогель), а нижня — <em>«на схід від Парижа»</em> (22°30′ … 24°), оскільки меридіан Ферро умовно визначався рівно на <strong>20°00′00″ на захід від Паризької обсерваторії</strong> (<code>43° Ферро = 23° Париж = 25°19′54″ сх. д. Гринвіча</code>). Геоприв’язка засвідчила високу точність літографії: похибка RMSE становить лише <strong>371,7 м</strong> для румунського аркуша і <strong>380,7 м</strong> для німецького.
    </li>
    <li>
      <strong>Методологічне розрізнення груп (русини та гуцули, їдиш, вірмени, роми):</strong> В офіційному австрійському переписі 1910 р. за розмовною мовою (<em>Umgangssprache</em>) українськомовне населення краю становило сукупно <strong>305 101 особу (38,38%)</strong> проти <strong>273 254 румуномовних (34,38%)</strong>. На своїй карті Йон Ністор окремо позначив жовто-зеленим кольором карпатських <strong>гуцулів</strong> (48 312 осіб — 6,08%, субетнічну групу українців Вижницького, Путильського, Селятинського та Кимполунзького гірських округів), внаслідок чого решта русинів (253 557 — 31,90%) візуально поступалася румунам (34,38%), хоча сумарна частка українського та гуцульського населення сягала <strong>37,98% (301 869 осіб без липован)</strong>. Водночас Ністор слушно виокремив євреїв (102 919 — 12,95%, яких віденська статистика записувала під німецькою мовою через невизнання їдишу) та липован (3 232), тоді як вірмени (998) і роми окремими кольорами не виділені.
    </li>
    <li>
      <strong>Сучасний розподіл між Румунією та Україною:</strong> Із <strong>341 статистичної одиниці</strong> 1910 р. <strong>149 населених пунктів</strong> (295 446 жителів у 1910 р. — 37,2%) розташовані нині в <strong>Румунії</strong> (повіти Сучава і Ботошань), а <strong>192 населені пункти та передмістя</strong> (499 423 жителі у 1910 р. — 62,8%) входять сьогодні до складу <strong>України</strong> (Чернівецька область).
    </li>
  </ul>

  <h2>5. Джерела даних, першоджерела та бібліографія</h2>
  <ol class="study-refs-list">
    <li><strong>Nistor, Ion I.</strong> (бл. 1915), <em>Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910</em>, 1:300 000, Lito Göbl-Rasidescu, București — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnic_Distribution_1910_Romanian.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (скан RO) ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1918 [1919]), <em>Ethnographische Landkarte der Bukowina nach der Volkszählung von 1910</em>, 1:350 000, Lito Göbl-Rasidescu, București — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnographic-1910-scaled.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (скан DE) ↗</a></li>
    <li><strong>Statistisches Landesamt des Herzogtums Bukowina</strong> (1913), <em>Die Ergebnisse der Volks- und Viehzählung vom 31. Dez. 1910 im Herzogtume Bukowina</em>, <em>Mitteilungen</em>, Heft XVII, Czernowitz.</li>
    <li><strong>Torouțiu, Ilie E.</strong> (1916), <em>Poporația și clasele sociale din Bucovina</em>, București — <a href="https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf" target="_blank" rel="noopener noreferrer">Цифрова бібліотека Чернівців (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1872), <em>Orts-Repertorium des Herzogthumes Bukowina (31. December 1869)</em>, Eduard Pardini, Czernowitz — <a href="https://czernowitz.ehpes.com/census/censusbuk1869.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1885), <em>Special-Orts-Repertorium der Bukowina (31. December 1880)</em>, Alfred Hölder, Wien — <a href="https://czernowitz.ehpes.com/census/censusbuk1880.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1894), <em>Special-Orts-Repertorien (31. December 1890), XIII. Bukowina</em>, Alfred Hölder, Wien — <a href="https://czernowitz.ehpes.com/census/censusbuk1890.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, Wien — <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
    <li><strong>Ministerul Industriei și Comerțului, Direcțiunea Statisticei Generale</strong> (1922), <em>Dicționarul statistic al Bucovinei (перепис від 28 лютого 1919 р.)</em>, București — <a href="https://miscarea.net/w/wp-content/uploads/2023/02/Dictionarul-statistic-al-Bucovinei-1922.pdf" target="_blank" rel="noopener noreferrer">Цифрове видання (PDF, 1922) ↗</a></li>
    <li><strong>Institutul Central de Statistică (ред. Dr. Sabin Manuilă)</strong> (1938), <em>Recensământul general al populației României din 29 decemvrie 1930, Vol. II: Neam, limbă maternă (національність і рідна мова)</em>, București — <a href="https://rusynsociety.com/wp-content/uploads/2022/05/recensamantul_1930.pdf" target="_blank" rel="noopener noreferrer">Цифрове видання (PDF, т. II, 1938) ↗</a></li>
    <li><strong>Institutul Central de Statistică (Dr. Sabin Manuilă; ред. Gh. Birăescu)</strong> (1943), <em>Indicatorul localităților din România: datele recensământului general din 6 aprilie 1941</em>, București — <a href="https://biblioteca-digitala.ro/reviste/carte/indicatorul-localitatilor-din-Romania-1941.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Digitală (PDF, 1943) ↗</a></li>
    <li><strong>Новосівський, Іван М. [Nowosiwskyj, Iwan M.]</strong> (1970), <em>Bukovinian Ukrainians: A Historical Background and Their Self-Determination in 1918</em>, Наукове товариство ім. Шевченка, Нью-Йорк — <a href="https://files.diasporiana.org.ua/books/28629/file.pdf" target="_blank" rel="noopener noreferrer">Електронна бібліотека «Діаспоріана» (PDF) ↗</a></li>
    <li><strong>Spânu, Alin; Șperlea, Florin (ред.)</strong> (2015), <em>Românii în „Marele Război”. Anul 1915</em>, Editura Militară / ISPAIM, București, Док. 87 (за щоденником <strong>Раду Р. Росетті</strong>) — <a href="https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf" target="_blank" rel="noopener noreferrer">Цифрова бібліотека ISPAIM ↗</a></li>
    <li><strong>Жуковський, Аркадій</strong> (1991–1994), <em>Історія Буковини</em>, ч. 1–2, Чернівці; <strong>Добржанський, Олександр</strong> (1999), <em>Національний рух українців Буковини другої половини XIX — початку XX ст.</em>, Чернівці.</li>
    <li><strong>Скорейко, Ганна</strong> (2002), <em>Населення Буковини за австрійськими урядовими переписами другої половини XIX — початку XX ст.</em>, Чернівці; <strong>Brix, Emil</strong> (1982), <em>Die Umgangssprachen in Altösterreich (1880–1910)</em>, Wien.</li>
    <li><strong>Відкриті геопросторові та енциклопедичні дані:</strong> <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap Contributors (ODbL) ↗</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a> · <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata ↗</a> · <a href="https://uk.wikipedia.org" target="_blank" rel="noopener noreferrer">Вікіпедія (UK / RO / DE / EN / PL / HU) ↗</a>.</li>
  </ol>
`,

  hu: `
  <h2>1. Az 1910-es év történelmi háttere és Ion I. Nistor történész (1876–1962)</h2>

  <figure class="study-portrait">
    <img src="./assets/ion-nistor-1914.jpg" alt="Ion I. Nistor történész 1914 áprilisában, a csernovici egyetem professzora" loading="lazy" />
    <figcaption>
      <strong>Ion I. Nistor (1876–1962)</strong> 1914 tavaszán, a csernovici egyetem professzoraként.<br/>
      <small>Forrás: <em>Luceafărul</em> folyóirat (Nagyszeben, 1914. április) · Wikimedia Commons (közkincs).</small>
    </figcaption>
  </figure>

  <p>
    <strong>1909–1910</strong> fordulóján a Bukovinai Hercegség (<em>Herzogtum Bukowina</em>, 1849-től az Osztrák–Magyar Monarchia ciszlajtániai felének önálló koronatartománya, 10 441 km²)
    a Monarchia legösszetettebb etnikai és felekezeti mozaikja volt: egyetlen népcsoport sem rendelkezett abszolút többséggel (50%), az éppen életbe lépett
    <strong>bukovinai kiegyezés</strong> (<em>Bukowiner Ausgleich</em>, 1909–1910) pedig nemzeti kataszterek alapján nemzeti kúriákra osztotta a választópolgárokat.
    Ilyen körülmények között az utolsó császári népszámlálásnak (<strong>1910. december 31.</strong>) hatalmas politikai súlya volt a tartományi mandátumok, az iskolarendszer, a csernovici Ferenc József Tudományegyetem és a vagyonos Görögkeleti Vallásalap igazgatása szempontjából.
  </p>
  <p>
    Az 1876. augusztus 4./16-án a radóci járásbeli <strong>Felsővikón</strong> (<em>Vicovu de Sus</em>, Bivolărie telep) született <strong>Ion I. Nistor</strong> a szigorú bécsi történeti iskolában nevelkedett
    (doktori fokozatát 1909-ben a Bécsi Egyetemen szerezte Constantin Jireček és Alfons Dopsch tanítványaként, 1911-ben Bécsben habilitált, 1912-től pedig Délkelet-Európa történetének professzora volt a csernovici egyetemen).
    A Román Akadémia levelező (1911), majd <strong>rendes tagjává (1915. június 4.)</strong> választott történész 1914 őszén — Csernovic cári orosz megszállása után — Bukarestbe menekült,
    ahol megjelentette <em>Românii și rutenii în Bucovina</em> (1915. május) című monográfiáját, és elkészítette <strong>Bukovina 1910. évi hivatalos népszámláláson alapuló néprajzi térképét</strong>.
    Három évvel később, <strong>1918. november 15./28-án</strong> ő fogalmazta meg Bukovina Romániával való egyesülésének okmányát, majd miniszterként és a párizsi békekonferencia (1919) szakértőjeként tevékenykedett; a kommunista diktatúra idején ítélet nélkül a máramarosszigeti börtönbe zárták (1950–1955).
  </p>

  <h2>2. A térkép titkos története (1915. május 9./22.): betiltott kiadás, mert „az orosz álláspontnak kedvezett”</h2>
  <p>
    1915 április–májusában Ion I. C. Brătianu miniszterelnök kormánya feszült titkos tárgyalásokat folytatott <strong>Szergej Szazonov</strong> cári külügyminiszterrel Románia antant-oldali hadba lépéséről.
    Petrográd a Prut folyóig követelte Észak-Bukovinát (Csernoviccal együtt), a Prut és a Dnyeszter közötti rutén többségre hivatkozva. <strong>Radu R. Rosetti</strong> őrnagy (később tábornok és akadémikus) — a román vezérkar hadműveleti főnöke, <strong>Ion Bianu</strong> akadémiai könyvtárigazgató unokaöccse — háborús emlékiratai (<em>Românii în „Marele Război”. Anul 1915</em>, ISPAIM, 2015, <strong>87. sz. dokumentum</strong>, 205–211. o.) rendkívüli epizódot tárnak fel:
  </p>
  <blockquote>
    „[A vezérkari térképeket] 1915. május 14./27-én nyomtatták ki. Néhány nappal korábban, 1915. május 9./22-én leállítottam a Román Akadémia részéről (I. Bianuval folytatott megbeszélésem nyomán)
    I. I. Nistor Bukovináról szóló néprajzi térképének közzétételét, mivel az az orosz tézisnek kedvezett.”
    <br/>— <strong>Radu R. Rosetti</strong>, <em>Mărturisiri (1914–1919)</em> (87. dok., 208. o., 226. jegyzet)
  </blockquote>
  <p>
    Nistor tudományos pontossággal szerkesztett térképe ugyanis világosan kirajzolta a Pruttól északra fekvő járások tömör zöld rutén kördiagramjait (<strong>Zasztavna 90,7%</strong>, <strong>Kocmán 89,0%</strong>, <strong>Vaskóc 84,2%</strong>).
    Ez a diplomáciai közbelépés magyarázza meg, miért jelent meg Nistor 1915. májusi akadémiai kötete <strong>mellékelt térkép nélkül</strong>, miért különálló kőnyomatként terjedt a román kiadás (<code>1:300 000</code>, <em>Lito Göbl-Rasidescu București</em>), és miért csak az Orosz Birodalom összeomlása után, az 1918/1919-es német kiadásban (<em>Der nationale Kampf in der Bukowina</em>, 6:7 arányban <code>1:350 000</code> méretarányra kicsinyítve) jelenhetett meg könyvmellékletként.
  </p>

  <h2>3. Az 1900. és 1910. évi népszámlálások: forráskritika, matematikai korrekciók és a bukovinai székelyek</h2>
  <p>
    Az első világháború kitörése megakasztotta Bécsben a <em>Spezialortsrepertorium XIII: Bukowina (1910)</em> kinyomtatását, ezért a nagy nemzetközi adatbázisok (például a <em>European Peoples Atlas</em>) csak az <strong>1900. december 31-i</strong> <em>Gemeindelexikon der Bukowina</em> adatait tartalmazzák (728 252 polgári lakos / 730 195 katonasággal).
    Az <strong>1910. december 31-i</strong> hivatalos községenkénti eredményeket a csernovici Tartományi Statisztikai Hivatal adta közre a <strong><em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina, Heft XVII</em> (1913)</strong> kötetben, majd mind a <strong>341 községre és elővárosra</strong> hiánytalanul közölte <strong>I. E. Torouțiu</strong> <em>Poporația și clasele sociale din Bucovina</em> (Bukarest, 1916, 61–82. és 121–125. o.) című művében.
  </p>
  <p>
    A projekt során elvégzett teljes sor- és oszlopellenőrzés 100%-os egyezést igazolt a tartományi polgári összlétszámmal (<strong>794 869 fő</strong>; helyőrséggel és külföldiekkel 800 098 fő), egyúttal feltárt és kijavított <strong>három 1916-os nyomdai szedési hibát</strong> (köztük <strong>Rohozna</strong> elővárosi községben az ezres számjegy felcserélését: a nyomtatott <code>1 428</code> rutén és <code>2 279</code> zsidó helyett a valós adat <strong><code>2 428</code> rutén és <code>1 279</code> zsidó</strong>, amit Torouțiu 121. oldali segédtáblája és Nistor térképének kördiagramja egyaránt megerősít!).
  </p>

  <table>
    <thead>
      <tr>
        <th>Néprajzi csoport (Nistor-kulcs)</th>
        <th>1900 Umgangssprache (Bécs)</th>
        <th>1900 Néprajzi</th>
        <th>1910 Néprajzi (Nistor / Torouțiu)</th>
        <th>Arány 1910</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Románok</strong></td><td>229 018</td><td>229 018 (31,45%)</td><td><strong>273 254</strong></td><td><strong>34,38%</strong></td></tr>
      <tr><td><strong>Rutének (Nistornál huculok nélkül)</strong></td><td>297 928 <em>(huculokkal és lip.)</em></td><td>252 043 (34,61%)</td><td><strong>253 557</strong></td><td><strong>31,90%</strong></td></tr>
      <tr><td><strong>Huculok (Bukovinai-Kárpátok)</strong></td><td>— <em>(rutén nyelv alatt)</em></td><td>42 905 (5,89%)</td><td><strong>48 312</strong></td><td><strong>6,08%</strong></td></tr>
      <tr><td><strong>Zsidók (izraelita vallásúak)</strong></td><td>— <em>(jiddis nem elismert; ~93% német alatt)</em></td><td>96 150 (13,20%)</td><td><strong>102 919</strong></td><td><strong>12,95%</strong></td></tr>
      <tr><td><strong>Németek (keresztény németek)</strong></td><td>159 486 <em>(jiddis zsidókkal együtt)</em></td><td>63 336 (8,70%)</td><td><strong>73 073</strong></td><td><strong>9,19%</strong></td></tr>
      <tr><td><strong>Lengyelek (lengyel nyelvű örményekkel)</strong></td><td>26 857</td><td>26 857 (3,69%)</td><td><strong>30 580</strong></td><td><strong>3,85%</strong></td></tr>
      <tr><td><strong>Magyarok (bukovinai székelyek)</strong></td><td>9 516</td><td>9 516 (1,31%)</td><td><strong>10 391</strong></td><td><strong>1,31%</strong></td></tr>
      <tr><td><strong>Lipovánok (orosz óhitűek)</strong></td><td>— <em>(rutén/egyéb alatt)</em></td><td>2 980 (0,41%)</td><td><strong>3 232</strong></td><td><strong>0,41%</strong></td></tr>
      <tr><td><strong>POLGÁRI NÉPESSÉG ÖSSZESEN</strong></td><td><strong>728 252</strong> <em>(730 195 össz.)</em></td><td><strong>728 252</strong></td><td><strong>794 869</strong> <em>(800 098 össz.)</em></td><td><strong>100,00%</strong></td></tr>
    </tbody>
  </table>

  <h2>4. Térképészeti elemzés, kettős kezdőmeridián (Ferro / Párizs), a bukovinai székely falvak és a mai határ (RO / UA)</h2>
  <ul>
    <li>
      <strong>Kettős fokhálózati keret (Ferro és Párizs):</strong> A felső keret <em>„Ferrótól keletre”</em> (42°30′ … 44°) méri a földrajzi hosszúságot az osztrák MGI katonai felmérés szerint (Bessel 1841 ellipszoid, Hermannskogel dátum), míg az alsó keret <em>„Párizstól keletre”</em> (22°30′ … 24°), mivel a Ferro-meridiánt pontosan a Párizsi Obszervatóriumtól <strong>20°00′00″-cel nyugatra</strong> rögzítették (<code>43° Ferro = 23° Párizs = 25°19′54″ K Greenwich</code>). A georeferálás kiváló litográfiai pontosságot igazolt: az affin RMSE-hiba mindössze <strong>371,7 m</strong> a román és <strong>380,7 m</strong> a német szelvényen.
    </li>
    <li>
      <strong>Az öt bukovinai székely falu 1910-ben:</strong> Nistor térképén jellegzetes sötétbordó színnel különül el a <strong>10 391 bukovinai magyar (1,31%)</strong>, akik az 1764-es <em>madéfalvi veszedelem</em> után Moldvába menekült, majd gróf <strong>Hadik András</strong> tábornagy és II. József császár támogatásával 1776 és 1786 között letelepített székelyek leszármazottai voltak öt tömbfaluban: <strong>Hadikfalva</strong> (<em>Dornești</em> — 4 633 magyar 1910-ben), <strong>Istensegíts</strong> (<em>Țibeni</em> — 2 909 magyar), <strong>Andrásfalva</strong> (<em>Măneuți</em> — 2 457 magyar), <strong>Józseffalva</strong> (<em>Vornicenii Mari / Tolova</em>) és <strong>Fogadjisten</strong> (<em>Iacobești</em>). (Az 1918-as német kiadáson a délnyugati szomszédos terület felirata <em>UNGARIA</em> helyett <em>SIEBENBÜRGEN</em>-re változott.)
    </li>
    <li>
      <strong>Módszertani korlátok és a mai Románia–Ukrajna megoszlás:</strong> Az osztrák <em>Umgangssprache</em> nem ismerte el a jiddis nyelvet, így a zsidó lakosságot a németekhez számította; Nistor felekezeti alapon különválasztotta a zsidókat (102 919 fő) és a lipovánokat (3 232 fő), néprajzi alapon pedig a huculokat (48 312 fő), ugyanakkor az örmények (998 fő) és a romák nem szerepelnek külön színnel. Az 1910-es <strong>341 településből</strong> ma <strong>149 település</strong> (1910-ben 295 446 lakos — 37,2%, köztük mind az öt egykori székely falu) <strong>Romániában</strong> (Suceava és Botoșani megye), <strong>192 település és előváros</strong> (1910-ben 499 423 lakos — 62,8%) pedig <strong>Ukrajnában</strong> (Csernyivci terület) fekszik.
    </li>
  </ul>

  <h2>5. Adatforrások, elsődleges történeti források és irodalom</h2>
  <ol class="study-refs-list">
    <li><strong>Nistor, Ion I.</strong> (1915 k.), <em>Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910</em>, 1:300 000, Lito Göbl-Rasidescu, Bukarest — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnic_Distribution_1910_Romanian.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (RO szken) ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1918 [1919]), <em>Ethnographische Landkarte der Bukowina nach der Volkszählung von 1910</em>, 1:350 000, Lito Göbl-Rasidescu, Bukarest — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnographic-1910-scaled.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (DE szken) ↗</a></li>
    <li><strong>Statistisches Landesamt des Herzogtums Bukowina</strong> (1913), <em>Die Ergebnisse der Volks- und Viehzählung vom 31. Dez. 1910 im Herzogtume Bukowina</em>, <em>Mitteilungen</em>, Heft XVII, Czernowitz.</li>
    <li><strong>Torouțiu, Ilie E.</strong> (1916), <em>Poporația și clasele sociale din Bucovina</em>, Bukarest — <a href="https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Cernăuți digitális kiadás (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1872), <em>Orts-Repertorium des Herzogthumes Bukowina (31. December 1869)</em>, Eduard Pardini, Csernovic — <a href="https://czernowitz.ehpes.com/census/censusbuk1869.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1885), <em>Special-Orts-Repertorium der Bukowina (31. December 1880)</em>, Alfred Hölder, Bécs — <a href="https://czernowitz.ehpes.com/census/censusbuk1880.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1894), <em>Special-Orts-Repertorien (31. December 1890), XIII. Bukowina</em>, Alfred Hölder, Bécs — <a href="https://czernowitz.ehpes.com/census/censusbuk1890.pdf" target="_blank" rel="noopener noreferrer">Ehpes Czernowitz (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, Bécs — <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
    <li><strong>Ministerul Industriei și Comerțului, Direcțiunea Statisticei Generale</strong> (1922), <em>Dicționarul statistic al Bucovinei (1919. február 28-i népszámlálás)</em>, Bukarest — <a href="https://miscarea.net/w/wp-content/uploads/2023/02/Dictionarul-statistic-al-Bucovinei-1922.pdf" target="_blank" rel="noopener noreferrer">Digitális kiadás (PDF, 1922) ↗</a></li>
    <li><strong>Institutul Central de Statistică (szerk. Dr. Sabin Manuilă)</strong> (1938), <em>Recensământul general al populației României din 29 decemvrie 1930, Vol. II: Neam, limbă maternă (nemzetiség és anyanyelv)</em>, Bukarest — <a href="https://rusynsociety.com/wp-content/uploads/2022/05/recensamantul_1930.pdf" target="_blank" rel="noopener noreferrer">Digitális kiadás (PDF, II. köt., 1938) ↗</a></li>
    <li><strong>Institutul Central de Statistică (Dr. Sabin Manuilă; szerk. Gh. Birăescu)</strong> (1943), <em>Indicatorul localităților din România: datele recensământului general din 6 aprilie 1941</em>, Bukarest — <a href="https://biblioteca-digitala.ro/reviste/carte/indicatorul-localitatilor-din-Romania-1941.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Digitală (PDF, 1943) ↗</a></li>
    <li><strong>Nowosiwskyj, Iwan M. [Новосівський, Іван М.]</strong> (1970), <em>Bukovinian Ukrainians: A Historical Background and Their Self-Determination in 1918</em>, Shevchenko Scientific Society, New York — <a href="https://files.diasporiana.org.ua/books/28629/file.pdf" target="_blank" rel="noopener noreferrer">Diasporiana (PDF) ↗</a></li>
    <li><strong>Spânu, Alin; Șperlea, Florin (szerk.)</strong> (2015), <em>Românii în „Marele Război”. Anul 1915</em>, Editura Militară / ISPAIM, Bukarest, 87. dok. (<strong>Radu R. Rosetti</strong> emlékiratai nyomán) — <a href="https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf" target="_blank" rel="noopener noreferrer">ISPAIM Digitális Könyvtár ↗</a></li>
    <li><strong>Sebestyén Ádám</strong> (1972), <em>A bukovinai andrásfalvi székelyek élete és története Madéfalvától napjainkig</em>, Szekszárd; <strong>Kósa László</strong> (2009), <em>A bukovinai székelyek</em>, Budapest.</li>
    <li><strong>Brix, Emil</strong> (1982), <em>Die Umgangssprachen in Altösterreich (1880–1910)</em>, Böhlau, Bécs; <strong>Kaindl, Raimund Friedrich</strong> (1915), „Das Ansiedlungswesen in der Bukowina”, <em>Petermanns Mitteilungen</em>, Gotha.</li>
    <li><strong>Nyílt téradatok és enciklopédikus források:</strong> <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap Contributors (ODbL) ↗</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a> · <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata ↗</a> · <a href="https://hu.wikipedia.org" target="_blank" rel="noopener noreferrer">Wikipédia (HU / RO / DE / EN / PL / UK) ↗</a>.</li>
  </ol>
`,

  he: `
  <h2>1. הרקע ההיסטורי של שנת 1910 ודמותו של ההיסטוריון יון י׳ ניסטור (1876–1962)</h2>

  <figure class="study-portrait">
    <img src="./assets/ion-nistor-1914.jpg" alt="ההיסטוריון יון י׳ ניסטור באפריל 1914, פרופסור באוניברסיטת צ׳רנוביץ" loading="lazy" />
    <figcaption>
      <strong>יון י׳ ניסטור (1876–1962)</strong> באביב 1914, פרופסור באוניברסיטת צ׳רנוביץ.<br/>
      <small>מקור: כתב העת <em>Luceafărul</em> (סיביו, אפריל 1914) · נחלת הכלל (Wikimedia Commons).</small>
    </figcaption>
  </figure>

  <p>
    במפנה השנים <strong>1909–1910</strong> הייתה דוכסות בוקובינה (<em>Herzogtum Bukowina</em>, ארץ כתר אוטונומית במחצית האוסטרית של המלוכה ההבסבורגית מאז 1849, בשטח של <bdi dir="ltr">10,441 km²</bdi>)
    הפסיפס האתני והדתי המורכב ביותר במרכז ומזרח אירופה: לשום לאום לא היה בה רוב מוחלט (מעל 50%), ו<strong>הפשרה הבוקובינאית</strong> (<em>Bukowiner Ausgleich</em>, 1909–1910) — שגובשה בהשתתפות מנהיגים כגון אורל אונצ׳ול ובנו שטראוכר — חילקה את ציבור הבוחרים לקוריות לאומיות על בסיס פנקסי בוחרים נפרדים.
    במציאות זו נודעה למפקד האוכלוסין הקיסרי האחרון מיום <strong>31 בדצמבר 1910</strong> חשיבות פוליטית ותרבותית מכרעת לחלוקת המנדטים בבית הנבחרים של בוקובינה, למערכת החינוך הרב־לשונית ולאוניברסיטת פרנץ יוזף בצ׳רנוביץ.
  </p>
  <p>
    <strong>יון י׳ ניסטור</strong>, שנולד ב־4/16 באוגוסט 1876 בכפר <strong>ויקובו דה סוס</strong> (<em>Vicovu de Sus</em>) שבנפת רדאוץ, הוכשר באסכולה ההיסטורית הביקורתית של אוניברסיטת וינה
    (דוקטורט ב־1909 בהנחיית קונסטנטין יירצ׳ק ואלפונס דופש, הביליטציה בווינה ב־1911, ומשנת 1912 פרופסור לתולדות דרום־מזרח אירופה באוניברסיטת צ׳רנוביץ).
    בסתיו 1914, לאחר כיבוש צ׳רנוביץ בידי צבא הצאר הרוסי במלחמת העולם הראשונה, מצא מקלט בבוקרשט — שם פרסם את המונוגרפיה <em>Românii și rutenii în Bucovina</em> (מאי 1915), נבחר כ<strong>חבר מן המניין באקדמיה הרומנית (יוני 1915)</strong>, וערך את <strong>המפה האתנוגרפית של בוקובינה על יסוד המפקד הרשמי משנת 1910</strong>.
    שלוש שנים לאחר מכן, ב־<strong>15/28 בנובמבר 1918</strong>, ניסח את הצהרת האיחוד של בוקובינה עם רומניה וכיהן כשר וכמומחה במשלחת לוועידת השלום בפריז (1919); תחת המשטר הקומוניסטי נכלא ללא משפט בכלא סיגט (1950–1955).
  </p>

  <h2>2. הפרשה החשאית של מאי 1915: עיכוב המפה משום ש״שירתה את הטענה הרוסית״</h2>
  <p>
    באפריל–מאי 1915 ניהלה ממשלתו של יון י׳ ק׳ ברטיאנו משא ומתן חשאי ומתוח עם שר החוץ הרוסי <strong>סרגיי סזonov</strong> על הצטרפות רומניה למדינות ההסכמה.
    פטרוגרד תבעה לעצמה את צפון בוקובינה עד נהר הפרוט (לרבות צ׳רנוביץ) בטענה לרוב רותני מצפון לנהר. זיכרונות המלחמה של רס״ן (לימים גנרל וחבר האקדמיה) <strong>ראדו ר׳ רוסטי</strong> — ראש מחלקת המבצעים במטה הכללי הרומני ואחיינו של מנהל ספריית האקדמיה <strong>יון ביאנו</strong> — שפורסמו בקובץ התעודות <em>Românii în „Marele Război”. Anul 1915</em> (בוקרשט, 2015, <strong>תעודה 87</strong>, עמ׳ 205–211), חושפים אפיזודה מאלפת:
  </p>
  <blockquote>
    ״[מפות המטה הכללי] נדפסו ב־14/27 במאי 1915. ימים אחדים קודם לכן, ב־9/22 במאי 1915, עצרתי את האקדמיה הרומנית (בעקבות שיחתי עם י׳ ביאנו)
    מלפרסם מפה אתנוגרפית של בוקובינה מאת י׳ י׳ ניסטור, משום שהייתה נוחה לתזה הרוסית.״
    <br/>— <strong>ראדו ר׳ רוסטי</strong>, <em>Mărturisiri (1914–1919)</em> (תעודה 87, עמ׳ 208, הערה 226)
  </blockquote>
  <p>
    מפתו המדעית של ניסטור אכן הציגה ביושר קרטוגרפי מלא את הגוש הירוק הרציף של היישובים בעלי הרוב הרותני בנפות הצפוניות שבין הפרוט לדנייסטר (<strong>זסטבנה 90.7%</strong>, <strong>קוצמן 89.0%</strong>, <strong>ושקאוץ 84.2%</strong>).
    התערבות דיפלומטית זו מסבירה מדוע ספרו של ניסטור ממאי 1915 ראה אור <strong>ללא מפה מצורפת</strong>, מדוע המהדורה הרומנית הופצה כליטוגרפיה נפרדת בקנה מידה <bdi dir="ltr"><code>1:300,000</code></bdi> (בדפוס האבן <em>Lito Göbl-Rasidescu București</em>), ומדוע רק לאחר קריסת האימפריה הרוסית צורפה המפה למהדורה הגרמנית מ־1918/1919 (<em>Der nationale Kampf in der Bukowina</em>, מוקטנת ביחס 6:7 לקנה מידה <bdi dir="ltr"><code>1:350,000</code></bdi>).
  </p>

  <h2>3. מפקדי 1900 ו־1910: ביקורת המקורות, תיקוני שגיאות הדפוס ומיפוי יהדות בוקובינה</h2>
  <p>
    פרוץ מלחמת העולם הראשונה קטע בווינה את הדפסת כרך היישובים של בוקובינה לשנת 1910 (<em>Spezialortsrepertorium XIII: Bukowina</em>), ולכן מאגרי מידע בינלאומיים רבים מסתפקים בנתוני ה־<em>Gemeindelexikon der Bukowina</em> מיום <strong>31 בדצמבר 1900</strong> (728,252 תושבים אזרחיים / 730,195 כולל חיל המצב).
    הנתונים הרשמיים המלאים של מפקד <strong>31 בדצמבר 1910</strong> ברמת כל רשות מקומית פורסמו בצ׳רנוביץ בידי הלשכה הסטטיסטית של הדוכסות (<strong><em>Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina, Heft XVII</em>, 1913</strong>) והועתקו במלואם עבור כל <strong>341 היישובים והפרברים</strong> בספרו של <strong>איליה א׳ טורואוציו</strong> (<em>Poporația și clasele sociale din Bucovina</em>, בוקרשט, 1916, עמ׳ 61–82 ו־121–125).
  </p>
  <p>
    הביקורת המתמטית המלאה שנערכה בפרויקט זה אימתה התאמה של 100% לסך האוכלוסייה האזרחית בדוכסות (<strong>794,869 נפש</strong>; 800,098 נפש כולל צבא ואזרחים זרים), וחשפה ותיקנה <strong>שלוש שגיאות סדר דפוס משנת 1916</strong> — ובראשן שיכול ספרת האלפים בכפר הפרברי <strong>רוהוזנה</strong> (<em>Rohozna</em>), שבו נדפסו בטעות <code>1,428</code> רותנים ו־<code>2,279</code> יהודים במקום המספרים האמיתיים <strong><code>2,428</code> רותנים ו־<code>1,279</code> יהודים</strong> (כפי שמוכח הן מטבלת המשנה בעמ׳ 121 אצל טורואוציו והן מתרשים העוגה על מפת ניסטור עצמה!).
  </p>
  <p>
    <strong>יהדות בוקובינה על מפת ניסטור:</strong> המפקד האוסטרי בווינה רשם תושבים לפי ״שפת הדיבור״ (<em>Umgangssprache</em>) וסירב להכיר ב<strong>יידיש</strong> כשפה רשמית, ולכן כ־93% מיהודי בוקובינה נרשמו תחת השפה הגרמנית (מה שניפח מלאכותית את מספר ״דוברי הגרמנית״ ל־168,851 ב־1910).
    ניסטור ביצע תיקון מתודולוגי חיוני כשהצליב את נתוני השפה עם המפקד הדתי והפריד בצבע צהוב מובחן את <strong>102,919 יהודי בוקובינה (12.95% מהאוכלוסייה האזרחית ב־1910, לעומת 96,150 ב־1900)</strong>. בכך חשפה המפה לראשונה באופן חזותי מדויק את משקלם הדמוגרפי המכריע בערים ובעיירות (<em>שטעטלעך</em>):
    ב<strong>צ׳רנוביץ רבתי</strong> מנו היהודים <strong>28,613 נפש (33.5%)</strong> והיו הקבוצה הגדולה בעיר (שבה התכנסה ב־1908 ועידת צ׳רנוביץ ההיסטורית לשפת היידיש); בעיירות החסידיות <strong>סדיגורה</strong> (4,355 יהודים — <strong>94.7%</strong>) ו<strong>ויז׳ניץ</strong> (4,317 — <strong>81.7%</strong>) היוו רוב מוחלט, וקהילות עירוניות גדולות שגשגו ב<strong>רדאוץ</strong> (5,647 — 34.0%), <strong>סוצ׳אווה</strong> (4,067 — 36.0%), <strong>סירט</strong> (3,174 — 40.6%), <strong>סטורוז׳ינץ</strong> (2,970 — 28.9%), <strong>גורה הומורה</strong> (2,025 — 38.0%), <strong>קוצמן</strong>, <strong>זסטבנה</strong>, <strong>בויאן</strong> ו<strong>ואטרה דורניי</strong>.
  </p>

  <table>
    <thead>
      <tr>
        <th>קבוצה אתנוגרפית (מפתח ניסטור)</th>
        <th>1900 שפת הדיבור (Umgangssprache)</th>
        <th>1900 אתנוגרפי</th>
        <th>1910 אתנוגרפי (ניסטור / טורואוציו)</th>
        <th>חלק ב־1910</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>רומנים</strong></td><td>229,018</td><td>229,018 (31.45%)</td><td><strong>273,254</strong></td><td><strong>34.38%</strong></td></tr>
      <tr><td><strong>רותנים / אוקראינים (ללא הוצולים אצל ניסטור)</strong></td><td>297,928 <em>(כולל הוצולים וליפ׳)</em></td><td>252,043 (34.61%)</td><td><strong>253,557</strong></td><td><strong>31.90%</strong></td></tr>
      <tr><td><strong>הוצולים (הקרפטים הבוקובינאיים)</strong></td><td>— <em>(נכללו ברותנית)</em></td><td>42,905 (5.89%)</td><td><strong>48,312</strong></td><td><strong>6.08%</strong></td></tr>
      <tr><td><strong>יהודים (בני דת משה)</strong></td><td>— <em>(יידיש לא הוכרה; ~93% תחת גרמנית)</em></td><td>96,150 (13.20%)</td><td><strong>102,919</strong></td><td><strong>12.95%</strong></td></tr>
      <tr><td><strong>גרמנים (נוצרים דוברי גרמנית)</strong></td><td>159,486 <em>(כולל יהודים דוברי יידיש)</em></td><td>63,336 (8.70%)</td><td><strong>73,073</strong></td><td><strong>9.19%</strong></td></tr>
      <tr><td><strong>פולנים (כולל ארמנים דוברי פולנית)</strong></td><td>26,857</td><td>26,857 (3.69%)</td><td><strong>30,580</strong></td><td><strong>3.85%</strong></td></tr>
      <tr><td><strong>הונגרים (סקלרים בבוקובינה)</strong></td><td>9,516</td><td>9,516 (1.31%)</td><td><strong>10,391</strong></td><td><strong>1.31%</strong></td></tr>
      <tr><td><strong>ליפובנים (רוסים אדוקי האמונה הישנה)</strong></td><td>— <em>(תחת רותנית / שפות אחרות)</em></td><td>2,980 (0.41%)</td><td><strong>3,232</strong></td><td><strong>0.41%</strong></td></tr>
      <tr><td><strong>סה״כ אוכלוסייה אזרחית</strong></td><td><strong>728,252</strong> <em>(730,195 כולל צבא)</em></td><td><strong>728,252</strong></td><td><strong>794,869</strong> <em>(800,098 כולל צבא)</em></td><td><strong>100.00%</strong></td></tr>
    </tbody>
  </table>

  <h2>4. ניתוח קרטוגרפי, מרידיאן האפס הכפול (פרו / פריז) והחלוקה המדינית כיום (רומניה / אוקראינה)</h2>
  <ul>
    <li>
      <strong>מסגרת המעלות הכפולה (פרו ופריז):</strong> המסגרת העליונה מודדת קווי אורך <em>״מזרחית לפרו״</em> (<bdi dir="ltr">42°30′ … 44°</bdi>) בהתאם למיפוי הצבאי האוסטרי MGI על אליפסואיד בסל 1841 (דאטום Hermannskogel), ואילו המסגרת התחתונה מודדת <em>״מזרחית לפריז״</em> (<bdi dir="ltr">22°30′ … 24°</bdi>), שכן מרידיאן פרו הוגדר בדיוק <bdi dir="ltr">20°00′00″</bdi> מערבית למצפה הכוכבים של פריז (<bdi dir="ltr"><code>43° Ferro = 23° Paris = 25°19′54″ E Greenwich</code></bdi>). העיגון המרחבי העלה דיוק ליטוגרפי מרשים עם שגיאת שורש ממוצע ריבועים (RMSE) אפינית של <strong>371.7 מ׳</strong> בלבד בגיליון הרומני ו־<strong>380.7 מ׳</strong> בגיליון הגרמני.
    </li>
    <li>
      <strong>תרשימי העוגה היחסיים וסולם שבע הדרגות:</strong> ניסטור שילב על המפה שני ממדים חזותיים בו־זמנית — קוטר העיגול (7 מדרגות גודל ומעמד מנהלי: מצ׳רנוביץ בת 85,000 התושבים ועד כפרים מתחת ל־1,000 נפש) והפילוח האתני באחוזים באמצעות גזרות צבעוניות. במהדורה האינטראקטיבית משורטטים כל 341 התרשימים מתמטית מתוך מסד הנתונים ברזולוציית Retina וקטורית חדה, עם אפשרות למעבר מיידי בין 1910, 1900, שפת הדיבור הרשמית ב־1900 והמבנה הדתי ב־1900.
    </li>
    <li>
      <strong>מגבלות מתודולוגיות והגבול המדיני כיום:</strong> לצד ההפרדה החשובה של היהודים, ההוצולים והליפובנים, הארמנים בבוקובינה (998 נפש ב־1910) והצוענים (רומה) לא קיבלו צבע נפרד במפתח המקורי. מתוך <strong>341 היישובים והפרברים</strong> שעל מפת 1910, שוכנים כיום <strong>149 יישובים</strong> (295,446 תושבים ב־1910 — 37.2%) בשטח <strong>רומניה</strong> (מחוזות סוצ׳אווה ובוטושאן) ו־<strong>192 יישובים ופרברים</strong> (499,423 תושבים ב־1910 — 62.8%) בשטח <strong>אוקראינה</strong> (מחוז צ׳רנוביץ).
    </li>
  </ul>

  <h2>5. מקורות ראשוניים, מאגרי נתונים וביבליוגרפיה נבחרת</h2>
  <ol class="study-refs-list">
    <li><strong>Nistor, Ion I.</strong> (סביבות 1915), <em>Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910</em>, 1:300,000, Lito Göbl-Rasidescu, București — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnic_Distribution_1910_Romanian.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (סריקה רומנית) ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1918 [1919]), <em>Ethnographische Landkarte der Bukowina nach der Volkszählung von 1910</em>, 1:350,000, Lito Göbl-Rasidescu, București — <a href="https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnographic-1910-scaled.jpg" target="_blank" rel="noopener noreferrer">Bukovina Society of the Americas (סריקה גרמנית) ↗</a></li>
    <li><strong>Statistisches Landesamt des Herzogtums Bukowina</strong> (1913), <em>Die Ergebnisse der Volks- und Viehzählung vom 31. Dez. 1910 im Herzogtume Bukowina</em>, <em>Mitteilungen</em>, Heft XVII, Czernowitz.</li>
    <li><strong>Torouțiu, Ilie E.</strong> (1916), <em>Poporația și clasele sociale din Bucovina</em>, București — <a href="https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf" target="_blank" rel="noopener noreferrer">הספרייה הדיגיטלית צ׳רנוביץ (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1872), <em>Orts-Repertorium des Herzogthumes Bukowina (31. December 1869)</em>, Eduard Pardini, Czernowitz — <a href="https://czernowitz.ehpes.com/census/censusbuk1869.pdf" target="_blank" rel="noopener noreferrer">ארכיון Ehpes צ׳רנוביץ (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1885), <em>Special-Orts-Repertorium der Bukowina (31. December 1880)</em>, Alfred Hölder, Wien — <a href="https://czernowitz.ehpes.com/census/censusbuk1880.pdf" target="_blank" rel="noopener noreferrer">ארכיון Ehpes צ׳רנוביץ (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Central-Commission</strong> (1894), <em>Special-Orts-Repertorien (31. December 1890), XIII. Bukowina</em>, Alfred Hölder, Wien — <a href="https://czernowitz.ehpes.com/census/censusbuk1890.pdf" target="_blank" rel="noopener noreferrer">ארכיון Ehpes צ׳רנוביץ (PDF) ↗</a></li>
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, Wien — <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
    <li><strong>Ministerul Industriei și Comerțului, Direcțiunea Statisticei Generale</strong> (1922), <em>Dicționarul statistic al Bucovinei (מפקד 28 בפברואר 1919)</em>, București — <a href="https://miscarea.net/w/wp-content/uploads/2023/02/Dictionarul-statistic-al-Bucovinei-1922.pdf" target="_blank" rel="noopener noreferrer">מהדורה דיגיטלית (PDF, 1922) ↗</a></li>
    <li><strong>Institutul Central de Statistică (עורך: Dr. Sabin Manuilă)</strong> (1938), <em>Recensământul general al populației României din 29 decemvrie 1930, Vol. II: Neam, limbă maternă (לאום ושפת אם — כולל הכרה ביידיש)</em>, București — <a href="https://rusynsociety.com/wp-content/uploads/2022/05/recensamantul_1930.pdf" target="_blank" rel="noopener noreferrer">מהדורה דיגיטלית (PDF, כרך ב׳, 1938) ↗</a></li>
    <li><strong>Institutul Central de Statistică (Dr. Sabin Manuilă; עורך: Gh. Birăescu)</strong> (1943), <em>Indicatorul localităților din România: datele recensământului general din 6 aprilie 1941</em>, București — <a href="https://biblioteca-digitala.ro/reviste/carte/indicatorul-localitatilor-din-Romania-1941.pdf" target="_blank" rel="noopener noreferrer">Biblioteca Digitală (PDF, 1943) ↗</a></li>
    <li><strong>Nowosiwskyj, Iwan M. [Новосівський, Іван М.]</strong> (1970), <em>Bukovinian Ukrainians: A Historical Background and Their Self-Determination in 1918</em>, Shevchenko Scientific Society, New York — <a href="https://files.diasporiana.org.ua/books/28629/file.pdf" target="_blank" rel="noopener noreferrer">ספריית Diasporiana (PDF) ↗</a></li>
    <li><strong>Spânu, Alin; Șperlea, Florin (עורכים)</strong> (2015), <em>Românii în „Marele Război”. Anul 1915</em>, Editura Militară / ISPAIM, București, תעודה 87 (מזיכרונות <strong>ראדו ר׳ רוסטי</strong>) — <a href="https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf" target="_blank" rel="noopener noreferrer">הספרייה הדיגיטלית ISPAIM ↗</a></li>
    <li><strong>גולד, הוגו (Gold, Hugo, עורך)</strong> (1958–1962), <em>Geschichte der Juden in der Bukowina</em> (תולדות היהודים בבוקובינה), כרכים א׳–ב׳, הוצאת עולמנו, תל אביב; <strong>Corbea-Hoișie, Andrei</strong> (2004), <em>Czernowitzer Geschichten</em>, Böhlau, Wien.</li>
    <li><strong>Brix, Emil</strong> (1982), <em>Die Umgangssprachen in Altösterreich (1880–1910)</em>, Böhlau, Wien; <strong>Rechter, David</strong> (2013), <em>Becoming Habsburg: The Jews of Austrian Bukovina, 1774–1918</em>, Littman Library, Oxford.</li>
    <li><strong>מקורות גאוגרפיים ואנציקלופדיים פתוחים:</strong> <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap Contributors (ODbL) ↗</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a> · <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata ↗</a> · <a href="https://he.wikipedia.org" target="_blank" rel="noopener noreferrer">ויקיפדיה (עברית / רומנית / גרמנית / אנגלית / פולנית / אוקראינית / הונגרית) ↗</a>.</li>
  </ol>
`,
};

export const DATA_HTML_BY_LANG = {
  ro: `
  <h2>Descărcare date deschise (CSV, GeoPackage EPSG:4326, GeoParquet, PMTiles, GeoJSON)</h2>
  <p>
    Toate seturile de date statistice (recensămintele din 1900 și 1910) și straturile geospațiale reconstituite în cadrul proiectului sunt publicate sub licența deschisă <strong><a href="https://creativecommons.org/licenses/by/4.0/deed.ro" target="_blank" rel="noopener noreferrer">CC BY 4.0 (Creative Commons Atribuire 4.0 Internațional) ↗</a></strong>, gata de utilizare în <code>QGIS</code>, <code>ArcGIS</code>, <code>PostGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code> sau <code>R</code>.
  </p>

  <h3>1. Date statistice tabulare (CSV · UTF-8)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv">CSV · Unificat</span>
      <strong>Tabel comparativ 1900 ↔ 1910 (341 localități)</strong>
      <span>Toate seriile etnice Nistor, Umgangssprache 1900, confesiuni, coordonate WGS84, RO/UA azi, Wikidata &amp; Wikipedia (~280 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1941-recensamant.csv" download="bukovina-1941-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1941</span>
      <strong>Recensământul din 6 apr. / aug.–oct. 1941 (Indicatorul localităților)</strong>
      <span>Toate satele, comunele și orașele din cele 5 județe bucovinene (clădiri 1941, populație 1941 și 1930, erată aplicată)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1930-recensamant.csv" download="bukovina-1930-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1930</span>
      <strong>Recensământul din 29 dec. 1930 (Vol. II: Neam &amp; Limbă maternă)</strong>
      <span>Cele 5 județe interbelice (853.009 loc.): neam declarat (incl. ruși/lipoveni, romi, huțani) și limbă maternă (incl. idiș)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1919-recensamant.csv" download="bukovina-1919-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1919</span>
      <strong>Recensământul din 28 feb. 1919 (Dicționarul statistic 1922)</strong>
      <span>Cele 11 județe și Cernăuți-oraș (811.721 loc., 159.489 clădiri, 178.971 menaje) + nomenclatorul german–român</span>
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

    <a class="download-card" href="./data/bukovina-1890-recensamant.csv" download="bukovina-1890-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1890</span>
      <strong>Recensământul din 31 dec. 1890 (Special-Orts-Repertorium)</strong>
      <span>Cele 1.244 înregistrări (comune, moșii, cătune și 203 note de subsol etno-confesionale), Viena 1894 (~189 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1880-recensamant.csv" download="bukovina-1880-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1880</span>
      <strong>Recensământul din 31 dec. 1880 (Special-Orts-Repertorium)</strong>
      <span>Cele 603 înregistrări din ediția Viena 1885 + recapitularea generală pe toate cele 9 unități (571.671 loc., ~71 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-recensamant.csv" download="bukovina-1869-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1869</span>
      <strong>Recensământul din 31 dec. 1869 (Orts-Repertorium)</strong>
      <span>Cele 602 înregistrări integrale (case și populație pe sexe: 511.965 loc. civili), Cernăuți 1872 (~56 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-1941-longitudinal.csv" download="bukovina-1869-1941-longitudinal.csv">
      <span class="dl-badge dl-csv">CSV · 1869–1941</span>
      <strong>Serie longitudinală reconciliată (8 recensăminte · 341 localități)</strong>
      <span>Tabelul unificat 1869–1880–1890–1900–1910–1919–1930–1941 aliniat pe cele 341 de localități ale Hărții Ion Nistor</span>
    </a>
  </div>

  <h3>2. Pachete geospațiale GIS standard — GeoPackage (GPKG · EPSG:4326) &amp; GeoJSON</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-complet.gpkg" download="bukovina-1900-1910-complet.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326 · Multi-strat</span>
      <strong>Pachet complet Bucovina 1910 (toate cele 7 straturi)</strong>
      <span>Conține localitățile, cele 11 căpitănii, hotarul Ducatului, ierarhia limitelor + RO–UA, râurile OSM, căile ferate și caroiajul (~820 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-1900-1910.gpkg" download="bukovina-localities-1900-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Localități spațializate 1900–1910 (Puncte)</strong>
      <span>Cele 341 de localități și suburbii cu toate atributele demografice, confesionale și istorice RO/DE/EN (~450 KB)</span>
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
      <span>Format text interoperabil pentru aplicații web și GIS desktop (~1,1 MB)</span>
    </a>
  </div>

  <h3>3. Formate geospațiale Cloud-Native (GeoParquet 1.1 &amp; PMTiles v3)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/localities.parquet" download="bukovina-localities-1900-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Localități (localities.parquet · EPSG:4326)</strong>
      <span>Format binar columnar WKB citit direct în browser cu hyparquet sau în DuckDB / QGIS (~230 KB)</span>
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
`,

  de: `
  <h2>Offene Forschungsdaten herunterladen (CSV, GeoPackage EPSG:4326, GeoParquet, PMTiles, GeoJSON)</h2>
  <p>
    Sämtliche im Rahmen dieses Projekts digitalisierten Volkszählungsdaten (1900 und 1910) sowie die rekonstruierten Vektorebenen stehen unter der offenen Lizenz <strong><a href="https://creativecommons.org/licenses/by/4.0/deed.de" target="_blank" rel="noopener noreferrer">CC BY 4.0 (Creative Commons Namensnennung 4.0 International) ↗</a></strong> zur direkten Nutzung in <code>QGIS</code>, <code>ArcGIS</code>, <code>PostGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code> oder <code>R</code> bereit.
  </p>

  <h3>1. Statistische Tabellendaten (CSV · UTF-8)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv">CSV · Vereinigt</span>
      <strong>Vergleichstabelle 1900 ↔ 1910 (341 Ortschaften)</strong>
      <span>Alle ethnischen Reihen nach Nistor, Umgangssprache 1900, Konfessionen, WGS84-Koordinaten, heutiger Staat RO/UA, Wikidata &amp; Wikipedia (~280 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1941-recensamant.csv" download="bukovina-1941-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1941</span>
      <strong>Volkszählung vom 6. Apr. / Aug.–Okt. 1941 (Indicatorul localităților)</strong>
      <span>Alle Dörfer und Städte der 5 Bukowinaer Kreise (Gebäude 1941, Wohnbevölkerung 1941 &amp; 1930, inkl. Errata)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1930-recensamant.csv" download="bukovina-1930-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1930</span>
      <strong>Volkszählung vom 29. Dez. 1930 (Bd. II: Volkszugehörigkeit &amp; Muttersprache)</strong>
      <span>Die 5 Zwischenkriegskreise (853.009 Einw.): Selbstdeklaration der Ethnie (inkl. Russen/Lippowaner, Roma, Huzulen) &amp; Muttersprache (inkl. Jiddisch)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1919-recensamant.csv" download="bukovina-1919-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1919</span>
      <strong>Volkszählung vom 28. Feb. 1919 (Dicționarul statistic 1922)</strong>
      <span>Die 11 Bezirke und Stadt Czernowitz (811.721 Einw., 159.489 Gebäude, 178.971 Haushalte) + deutsch-rumänisches Ortsverzeichnis</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910-recensamant.csv" download="bukovina-1910-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1910</span>
      <strong>Volkszählung vom 31. Dez. 1910 (Torouțiu / Heft XVII)</strong>
      <span>Alle 341 Gemeinden und Vororte, vollständig digitalisiert und mathematisch über Zeilen und Spalten geprüft (~115 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1900-recensamant.csv" download="bukovina-1900-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1900</span>
      <strong>Volkszählung vom 31. Dez. 1900 (Gemeindelexikon)</strong>
      <span>Die 817 Primäreinträge: Ortsgemeinden und Gutsgebiete der Wiener Ausgabe von 1907 (~172 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1890-recensamant.csv" download="bukovina-1890-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1890</span>
      <strong>Volkszählung vom 31. Dez. 1890 (Special-Orts-Repertorium)</strong>
      <span>Alle 1.244 Einträge (Gemeinden, Gutsgebiete, Ortschaften & 203 Fußnoten), Wien 1894 (~189 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1880-recensamant.csv" download="bukovina-1880-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1880</span>
      <strong>Volkszählung vom 31. Dez. 1880 (Special-Orts-Repertorium)</strong>
      <span>603 Einträge der Wiener Ausgabe von 1885 inkl. vollständigem Landes-Summarium (571.671 Einw., ~71 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-recensamant.csv" download="bukovina-1869-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1869</span>
      <strong>Volkszählung vom 31. Dez. 1869 (Orts-Repertorium)</strong>
      <span>Alle 602 Einträge (Häuser & Geschlechtergliederung: 511.965 Zivilpersonen), Czernowitz 1872 (~56 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-1941-longitudinal.csv" download="bukovina-1869-1941-longitudinal.csv">
      <span class="dl-badge dl-csv">CSV · 1869–1941</span>
      <strong>Harmonisierte Längsschnittreihe (8 Zählungen · 341 Orte)</strong>
      <span>Abgeglichene Zeitreihe 1869–1880–1890–1900–1910–1919–1930–1941 für alle 341 Orte der Karte von Ion Nistor</span>
    </a>
  </div>

  <h3>2. Standardisierte GIS-Pakete — GeoPackage (GPKG · EPSG:4326) &amp; GeoJSON</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-complet.gpkg" download="bukovina-1900-1910-complet.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326 · Multi-Layer</span>
      <strong>Gesamtpaket Bukowina 1910 (alle 7 Ebenen)</strong>
      <span>Enthält Ortschaften, die 11 Bezirke, Kronlandumriss, Grenzhierarchie + RO–UA, OSM-Flüsse, Eisenbahnen und Gradnetz (~820 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-1900-1910.gpkg" download="bukovina-localities-1900-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Verortete Siedlungen 1900–1910 (Punkte)</strong>
      <span>Alle 341 Ortschaften und Vororte mit sämtlichen demographischen, konfessionellen und historischen Attributen RO/DE/EN (~450 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-districts-1910.gpkg" download="bukovina-districts-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Politische Bezirke 1910 (Polygone)</strong>
      <span>Die 11 Bezirkshauptmannschaften des Herzogtums Bukowina samt Summenwerten 1900–1910 (~128 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-borders-1910.gpkg" download="bukovina-borders-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Historische Grenzhierarchie &amp; Grenze RO–UA (Linien)</strong>
      <span>Reichsgrenze, Kronlandgrenze, Bezirks-/Gerichtsbezirksgrenzen sowie heutige Staatsgrenze (~136 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-outline-1910.gpkg" download="bukovina-outline-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Verwaltungsumriss der Bukowina 1910 (Polygon)</strong>
      <span>Aus der georeferenzierten Originalkarte von Ion I. Nistor extrahierte Außengrenze (~108 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-rivers-railways-osm.gpkg" download="bukovina-rivers-railways-osm.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Historisches Gewässer- &amp; Eisenbahnnetz (OSM)</strong>
      <span>137 zusammengeführte Wasserläufe mit historischen RO/DE-Hydronymen sowie Bahnlinien (~268 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-enriched.geojson" download="bukovina-localities-1900-1910.geojson">
      <span class="dl-badge dl-geojson">GeoJSON · EPSG:4326</span>
      <strong>Angereicherte Ortschaften (GeoJSON RFC 7946)</strong>
      <span>Interoperables Textformat für Web-Mapping und Desktop-GIS (~1,1 MB)</span>
    </a>
  </div>

  <h3>3. Cloud-Native Geodatenformate (GeoParquet 1.1 &amp; PMTiles v3)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/localities.parquet" download="bukovina-localities-1900-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Ortschaften (localities.parquet · EPSG:4326)</strong>
      <span>Spaltenorientiertes WKB-Binärformat, direkt im Browser mit hyparquet oder in DuckDB / QGIS lesbar (~230 KB)</span>
    </a>

    <a class="download-card" href="./data/districts.parquet" download="bukovina-districts-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Historische Bezirke (districts.parquet · EPSG:4326)</strong>
      <span>Bezirksflächen von 1910 im komprimierten Apache-Parquet-Format (~44 KB)</span>
    </a>

    <a class="download-card" href="./data/borders.parquet" download="bukovina-borders-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Historische Grenzen (borders.parquet · EPSG:4326)</strong>
      <span>Verwaltungsgrenzen von 1910 als GeoParquet (~37 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910.pmtiles" download="bukovina-1910.pmtiles">
      <span class="dl-badge dl-pmtiles">PMTiles v3</span>
      <strong>Vektorkachel-Archiv (10 Ebenen, z=5..13)</strong>
      <span>Einzeldatei-Archiv für serverlose HTTP-206-Byte-Range-Abfragen in MapLibre GL JS (~2,8 MB)</span>
    </a>
  </div>
`,

  en: `
  <h2>Open Data Downloads (CSV, GeoPackage EPSG:4326, GeoParquet, PMTiles, GeoJSON)</h2>
  <p>
    All statistical datasets (1900 and 1910 censuses) and geospatial layers reconstructed in this project are released as open data under the <strong><a href="https://creativecommons.org/licenses/by/4.0/deed.en" target="_blank" rel="noopener noreferrer">CC BY 4.0 (Creative Commons Attribution 4.0 International) ↗</a></strong> license, ready for immediate use in <code>QGIS</code>, <code>ArcGIS</code>, <code>PostGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code>, or <code>R</code>.
  </p>

  <h3>1. Tabular Census Datasets (CSV · UTF-8)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv">CSV · Unified</span>
      <strong>Comparative Table 1900 ↔ 1910 (341 localities)</strong>
      <span>All Nistor ethnic series, 1900 Umgangssprache, confessions, WGS84 coordinates, present-day RO/UA status, Wikidata &amp; Wikipedia (~280 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1941-recensamant.csv" download="bukovina-1941-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1941</span>
      <strong>6 Apr. / Aug.–Oct. 1941 Census (Indicatorul localităților)</strong>
      <span>All villages and towns across the 5 Bukovina counties (1941 buildings, 1941 &amp; 1930 population, official errata applied)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1930-recensamant.csv" download="bukovina-1930-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1930</span>
      <strong>29 Dec. 1930 Census (Vol. II: Ethnicity &amp; Mother Tongue)</strong>
      <span>All 5 interwar counties (853,009 inh.): self-declared ethnicity (incl. Russians/Lipovans, Roma, Hutsuls) &amp; mother tongue (incl. Yiddish)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1919-recensamant.csv" download="bukovina-1919-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1919</span>
      <strong>28 Feb. 1919 Census (Dicționarul statistic 1922)</strong>
      <span>All 11 districts and Cernăuți city (811,721 inh., 159,489 buildings, 178,971 households) + German–Romanian gazetteer</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910-recensamant.csv" download="bukovina-1910-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1910</span>
      <strong>31 Dec. 1910 Census (Torouțiu / Heft XVII)</strong>
      <span>All 341 communes and suburbs digitized and 100% cross-validated across rows and district columns (~115 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1900-recensamant.csv" download="bukovina-1900-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1900</span>
      <strong>31 Dec. 1900 Census (Gemeindelexikon)</strong>
      <span>All 817 primary entries: communes (Ortsgemeinden) and manorial estates (Gutsgebiete) from the 1907 Vienna edition (~172 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1890-recensamant.csv" download="bukovina-1890-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1890</span>
      <strong>31 Dec. 1890 Census (Special-Orts-Repertorium)</strong>
      <span>All 1,244 entries (communes, estates, hamlets & 203 ethno-confessional footnotes), Vienna 1894 (~189 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1880-recensamant.csv" download="bukovina-1880-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1880</span>
      <strong>31 Dec. 1880 Census (Special-Orts-Repertorium)</strong>
      <span>603 entries from the 1885 Vienna edition + complete Crownland district summary (571,671 inh., ~71 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-recensamant.csv" download="bukovina-1869-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1869</span>
      <strong>31 Dec. 1869 Census (Orts-Repertorium)</strong>
      <span>All 602 entries (housing stock & population by sex: 511,965 civil inh.), Czernowitz 1872 (~56 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-1941-longitudinal.csv" download="bukovina-1869-1941-longitudinal.csv">
      <span class="dl-badge dl-csv">CSV · 1869–1941</span>
      <strong>Harmonized Longitudinal Series (8 Censuses · 341 Localities)</strong>
      <span>Cross-walked 1869–1880–1890–1900–1910–1919–1930–1941 series linked to all 341 localities of Ion Nistor’s map</span>
    </a>
  </div>

  <h3>2. Standard Desktop GIS Packages — GeoPackage (GPKG · EPSG:4326) &amp; GeoJSON</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-complet.gpkg" download="bukovina-1900-1910-complet.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326 · Multi-layer</span>
      <strong>Complete Bukovina 1910 Bundle (all 7 layers)</strong>
      <span>Contains localities, the 11 districts, Crownland outline, historical borders + RO–UA frontier, OSM rivers, railways &amp; graticule (~820 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-1900-1910.gpkg" download="bukovina-localities-1900-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Spatialized Localities 1900–1910 (Points)</strong>
      <span>All 341 localities and suburbs with full demographic, confessional, and trilingual historical attributes (~450 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-districts-1910.gpkg" download="bukovina-districts-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>1910 District Captaincies (Polygons)</strong>
      <span>The 11 political districts of the Duchy of Bukovina with aggregated 1900–1910 census totals (~128 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-borders-1910.gpkg" download="bukovina-borders-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Historical Border Hierarchy &amp; RO–UA Frontier (Lines)</strong>
      <span>Imperial frontier, Crownland boundary, district/judicial borders, and present-day state border (~136 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-outline-1910.gpkg" download="bukovina-outline-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>1910 Bukovina Administrative Outline (Polygon)</strong>
      <span>Exterior Crownland boundary vectorized from Ion I. Nistor's georeferenced map (~108 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-rivers-railways-osm.gpkg" download="bukovina-rivers-railways-osm.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Historical Hydrography &amp; Railways (OSM)</strong>
      <span>137 merged watercourses with historical RO/DE hydronyms and main railway lines (~268 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-enriched.geojson" download="bukovina-localities-1900-1910.geojson">
      <span class="dl-badge dl-geojson">GeoJSON · EPSG:4326</span>
      <strong>Enriched Localities (GeoJSON RFC 7946)</strong>
      <span>Interoperable text format for web mapping and desktop GIS (~1.1 MB)</span>
    </a>
  </div>

  <h3>3. Cloud-Native Geospatial Formats (GeoParquet 1.1 &amp; PMTiles v3)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/localities.parquet" download="bukovina-localities-1900-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Localities (localities.parquet · EPSG:4326)</strong>
      <span>Columnar WKB binary format decoded directly in-browser via hyparquet or in DuckDB / QGIS (~230 KB)</span>
    </a>

    <a class="download-card" href="./data/districts.parquet" download="bukovina-districts-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Historical Districts (districts.parquet · EPSG:4326)</strong>
      <span>1910 district polygons in compressed Apache Parquet format (~44 KB)</span>
    </a>

    <a class="download-card" href="./data/borders.parquet" download="bukovina-borders-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Historical Borders (borders.parquet · EPSG:4326)</strong>
      <span>1910 administrative boundary hierarchy in GeoParquet format (~37 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910.pmtiles" download="bukovina-1910.pmtiles">
      <span class="dl-badge dl-pmtiles">PMTiles v3</span>
      <strong>Vector Tile Archive (10 layers, z=5..13)</strong>
      <span>Single-file archive streamed serverless via HTTP 206 Byte-Range requests directly to MapLibre GL JS (~2.8 MB)</span>
    </a>
  </div>
`,

  pl: `
  <h2>Pobieranie otwartych danych (CSV, GeoPackage EPSG:4326, GeoParquet, PMTiles, GeoJSON)</h2>
  <p>
    Wszystkie zbiory statystyczne (spisy z lat 1900 i 1910) oraz warstwy geoprzestrzenne zrekonstruowane w ramach projektu są udostępniane jako otwarte dane na licencji <strong><a href="https://creativecommons.org/licenses/by/4.0/deed.pl" target="_blank" rel="noopener noreferrer">CC BY 4.0 (Creative Commons Uznanie autorstwa 4.0 Międzynarodowe) ↗</a></strong>, gotowe do użycia w programach <code>QGIS</code>, <code>ArcGIS</code>, <code>PostGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code> oraz <code>R</code>.
  </p>

  <h3>1. Tabelaryczne dane spisowe (CSV · UTF-8)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv">CSV · Zintegrowany</span>
      <strong>Tabela porównawcza 1900 ↔ 1910 (341 miejscowości)</strong>
      <span>Wszystkie serie etniczne Nistora, Umgangssprache 1900, wyznania, współrzędne WGS84, przynależność RO/UA dziś, Wikidata i Wikipedia (~350 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1941-recensamant.csv" download="bukovina-1941-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1941</span>
      <strong>Spis z 6 kwiet. / sierp.–paźdz. 1941 r. (Indicatorul localităților)</strong>
      <span>Wszystkie wsie i miasta w 5 okręgach bukowińskich (budynki 1941, ludność 1941 i 1930, z uwzględnieniem erraty)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1930-recensamant.csv" download="bukovina-1930-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1930</span>
      <strong>Spis z 29 grud. 1930 r. (Vol. II: Narodowość i Język ojczysty)</strong>
      <span>5 okręgów międzywojennych (853 009 mieszk.): deklarowana narodowość (w tym Rosjanie/Lipowanie, Romowie, Huculi) i język ojczysty (w tym jidysz)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1919-recensamant.csv" download="bukovina-1919-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1919</span>
      <strong>Spis z 28 lut. 1919 r. (Dicționarul statistic 1922)</strong>
      <span>11 powiatów i miasto Czerniowce (811 721 mieszk., 159 489 budynków, 178 971 gospodarstw) + wykaz nazw niemiecko-rumuński</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910-recensamant.csv" download="bukovina-1910-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1910</span>
      <strong>Spis z 31 grudnia 1910 r. (Torouțiu / Heft XVII)</strong>
      <span>Wszystkie 341 gmin i przedmieść zdigitalizowane i w 100% zweryfikowane matematycznie w wierszach i kolumnach (~115 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1900-recensamant.csv" download="bukovina-1900-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1900</span>
      <strong>Spis z 31 grudnia 1900 r. (Gemeindelexikon)</strong>
      <span>Wszystkie 817 rekordów źródłowych: gminy (Ortsgemeinden) i obszary dworskie (Gutsgebiete) z wydania wiedeńskiego z 1907 r. (~172 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1890-recensamant.csv" download="bukovina-1890-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1890</span>
      <strong>Spis z 31 grudnia 1890 r. (Special-Orts-Repertorium)</strong>
      <span>Wszystkie 1 244 rekordy (gminy, obszary dworskie, przysiółki i 203 przypisy), Wiedeń 1894 (~189 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1880-recensamant.csv" download="bukovina-1880-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1880</span>
      <strong>Spis z 31 grudnia 1880 r. (Special-Orts-Repertorium)</strong>
      <span>603 rekordy z wydania wiedeńskiego z 1885 r. wraz z pełnym zestawieniem powiatowym (571 671 mieszk., ~71 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-recensamant.csv" download="bukovina-1869-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1869</span>
      <strong>Spis z 31 grudnia 1869 r. (Orts-Repertorium)</strong>
      <span>Wszystkie 602 rekordy (domy i ludność wg płci: 511 965 mieszk. cywilnych), Czerniowce 1872 (~56 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-1941-longitudinal.csv" download="bukovina-1869-1941-longitudinal.csv">
      <span class="dl-badge dl-csv">CSV · 1869–1941</span>
      <strong>Zharmonizowany szereg czasowy (8 spisów · 341 miejscowości)</strong>
      <span>Ujednolicona tabela 1869–1880–1890–1900–1910–1919–1930–1941 dla wszystkich 341 miejscowości mapy Iona Nistora</span>
    </a>
  </div>

  <h3>2. Standardowe pakiety Desktop GIS — GeoPackage (GPKG · EPSG:4326) i GeoJSON</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-complet.gpkg" download="bukovina-1900-1910-complet.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326 · Wielowarstwowy</span>
      <strong>Pełny pakiet Bukowina 1910 (wszystkie 7 warstw)</strong>
      <span>Miejscowości, 11 powiatów, granica Księstwa, hierarchia granic + granica RO–UA, rzeki OSM, koleje i siatka kartograficzna (~1,5 MB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-1900-1910.gpkg" download="bukovina-localities-1900-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Miejscowości 1900–1910 (Punkty)</strong>
      <span>Wszystkie 341 miejscowości i przedmieść z pełnymi atrybutami demograficznymi, wyznaniowymi i opisami w 5 językach (~1,1 MB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-districts-1910.gpkg" download="bukovina-districts-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Starostwa powiatowe z 1910 r. (Poligony)</strong>
      <span>11 historycznych powiatów Księstwa Bukowiny z agregowanymi danymi spisów z lat 1900 i 1910 (~128 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-borders-1910.gpkg" download="bukovina-borders-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Historyczna hierarchia granic i granica RO–UA (Linie)</strong>
      <span>Granica Cesarstwa, granica kraju koronnego, granice powiatów/sądów oraz współczesna granica państwowa (~136 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-outline-1910.gpkg" download="bukovina-outline-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Granica administracyjna Bukowiny 1910 (Poligon)</strong>
      <span>Zewnętrzny obrys Księstwa zwektoryzowany z georeferencyjnej mapy Iona I. Nistora (~108 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-rivers-railways-osm.gpkg" download="bukovina-rivers-railways-osm.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Sieć hydrograficzna i linie kolejowe (OSM)</strong>
      <span>137 połączonych cieków wodnych z historycznymi hydronimami RO/DE oraz główne linie kolejowe (~268 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-enriched.geojson" download="bukovina-localities-1900-1910.geojson">
      <span class="dl-badge dl-geojson">GeoJSON · EPSG:4326</span>
      <strong>Wzbogacone miejscowości (GeoJSON RFC 7946)</strong>
      <span>Interoperacyjny format tekstowy do map internetowych i systemów GIS (~1,5 MB)</span>
    </a>
  </div>

  <h3>3. Formaty Cloud-Native GIS (GeoParquet 1.1 i PMTiles v3)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/localities.parquet" download="bukovina-localities-1900-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Miejscowości (localities.parquet · EPSG:4326)</strong>
      <span>Kolumnowy format binarny WKB odczytywany bezpośrednio w przeglądarce przez hyparquet lub w DuckDB / QGIS (~280 KB)</span>
    </a>

    <a class="download-card" href="./data/districts.parquet" download="bukovina-districts-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Historyczne powiaty (districts.parquet · EPSG:4326)</strong>
      <span>Poligony powiatów z 1910 r. w skompresowanym formacie Apache Parquet (~44 KB)</span>
    </a>

    <a class="download-card" href="./data/borders.parquet" download="bukovina-borders-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Historyczne granice (borders.parquet · EPSG:4326)</strong>
      <span>Hierarchia granic administracyjnych z 1910 r. w formacie GeoParquet (~37 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910.pmtiles" download="bukovina-1910.pmtiles">
      <span class="dl-badge dl-pmtiles">PMTiles v3</span>
      <strong>Archiwum kafli wektorowych (10 warstw, z=5..13)</strong>
      <span>Jednoplikowe archiwum strumieniowane bezserwerowo przez zapytania HTTP 206 Byte-Range do MapLibre GL JS (~3,8 MB)</span>
    </a>
  </div>
`,

  uk: `
  <h2>Завантаження відкритих даних (CSV, GeoPackage EPSG:4326, GeoParquet, PMTiles, GeoJSON)</h2>
  <p>
    Усі статистичні набори даних (переписи 1900 та 1910 років) і геопросторові шари, реконструйовані в межах проєкту, публікуються на умовах відкритої ліцензії <strong><a href="https://creativecommons.org/licenses/by/4.0/deed.uk" target="_blank" rel="noopener noreferrer">CC BY 4.0 (Creative Commons Із зазначенням авторства 4.0 Міжнародна) ↗</a></strong> та готові до використання у <code>QGIS</code>, <code>ArcGIS</code>, <code>PostGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code> або <code>R</code>.
  </p>

  <h3>1. Табличні дані переписів (CSV · UTF-8)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv">CSV · Уніфікований</span>
      <strong>Порівняльна таблиця 1900 ↔ 1910 (341 населений пункт)</strong>
      <span>Усі етнічні ряди Ністора, Umgangssprache 1900, конфесії, координати WGS84, приналежність RO/UA нині, Wikidata та Вікіпедія (~350 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1941-recensamant.csv" download="bukovina-1941-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1941</span>
      <strong>Перепис від 6 квіт. / серп.–жовт. 1941 р. (Indicatorul localităților)</strong>
      <span>Усі села та міста 5 буковинських повітів (будинки 1941, населення 1941 та 1930, із застосуванням еррати)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1930-recensamant.csv" download="bukovina-1930-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1930</span>
      <strong>Перепис від 29 груд. 1930 р. (Т. II: Національність і Рідна мова)</strong>
      <span>5 міжвоєнних повітів (853 009 жит.): задекларована національність (вкл. росіян/липован, ромів, гуцулів) і рідна мова (вкл. їдиш)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1919-recensamant.csv" download="bukovina-1919-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1919</span>
      <strong>Перепис від 28 лют. 1919 р. (Dicționarul statistic 1922)</strong>
      <span>11 повітів і місто Чернівці (811 721 жит., 159 489 будинків, 178 971 домогосподарство) + німецько-румунський покажчик</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910-recensamant.csv" download="bukovina-1910-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1910</span>
      <strong>Перепис від 31 грудня 1910 р. (Torouțiu / Heft XVII)</strong>
      <span>Усі 341 громада й передмістя, оцифровані та на 100% математично звірені за рядками і стовпцями (~115 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1900-recensamant.csv" download="bukovina-1900-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1900</span>
      <strong>Перепис від 31 грудня 1900 р. (Gemeindelexikon)</strong>
      <span>Усі 817 первинних записів: громади (Ortsgemeinden) та фільваркові території (Gutsgebiete) віденського видання 1907 р. (~172 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1890-recensamant.csv" download="bukovina-1890-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1890</span>
      <strong>Перепис від 31 грудня 1890 р. (Special-Orts-Repertorium)</strong>
      <span>Усі 1 244 записи (громади, фільварки, присілки та 203 етноконфесійні примітки), Відень 1894 (~189 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1880-recensamant.csv" download="bukovina-1880-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1880</span>
      <strong>Перепис від 31 грудня 1880 р. (Special-Orts-Repertorium)</strong>
      <span>603 записи віденського видання 1885 р. + повні підсумки по всіх повітах Буковини (571 671 жит., ~71 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-recensamant.csv" download="bukovina-1869-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1869</span>
      <strong>Перепис від 31 грудня 1869 р. (Orts-Repertorium)</strong>
      <span>Усі 602 записи (будинки та населення за статтю: 511 965 цивільних жителів), Чернівці 1872 (~56 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-1941-longitudinal.csv" download="bukovina-1869-1941-longitudinal.csv">
      <span class="dl-badge dl-csv">CSV · 1869–1941</span>
      <strong>Узгоджений часовий ряд (8 переписів · 341 поселення)</strong>
      <span>Зведена таблиця 1869–1880–1890–1900–1910–1919–1930–1941 для всіх 341 поселень карти Йона Ністора</span>
    </a>
  </div>

  <h3>2. Стандартні пакети настільних ГІС — GeoPackage (GPKG · EPSG:4326) і GeoJSON</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-complet.gpkg" download="bukovina-1900-1910-complet.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326 · Багатошаровий</span>
      <strong>Повний пакет Буковина 1910 (усі 7 шарів)</strong>
      <span>Містить населені пункти, 11 повітів, межу Герцогства, ієрархію кордонів + RO–UA, річки OSM, залізниці та градусну сітку (~1,5 MB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-1900-1910.gpkg" download="bukovina-localities-1900-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Населені пункти 1900–1910 (Точки)</strong>
      <span>Усі 341 населений пункт і передмістя з повними демографічними, конфесійними та п’ятимовними історичними атрибутами (~1,1 MB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-districts-1910.gpkg" download="bukovina-districts-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Повітові староства 1910 р. (Полігони)</strong>
      <span>11 політичних повітів Герцогства Буковина з агрегованими підсумками переписів 1900 та 1910 років (~128 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-borders-1910.gpkg" download="bukovina-borders-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Історична ієрархія кордонів і межа RO–UA (Лінії)</strong>
      <span>Імперський кордон, межа коронного краю, межі повітів і судових округів та сучасний державний кордон (~136 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-outline-1910.gpkg" download="bukovina-outline-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Адміністративний контур Буковини 1910 р. (Полігон)</strong>
      <span>Зовнішня межа коронного краю, векторизована з геоприв’язаної карти Йона Ністора (~108 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-rivers-railways-osm.gpkg" download="bukovina-rivers-railways-osm.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Історична гідрографія та залізниці (OSM)</strong>
      <span>137 об’єднаних водотоків з історичними гідронімами RO/DE та головні залізничні магістралі (~268 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-enriched.geojson" download="bukovina-localities-1900-1910.geojson">
      <span class="dl-badge dl-geojson">GeoJSON · EPSG:4326</span>
      <strong>Збагачені населені пункти (GeoJSON RFC 7946)</strong>
      <span>Сумісний текстовий формат для вебкарт і настільних ГІС (~1,5 MB)</span>
    </a>
  </div>

  <h3>3. Хмарні геопросторові формати (GeoParquet 1.1 і PMTiles v3)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/localities.parquet" download="bukovina-localities-1900-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Населені пункти (localities.parquet · EPSG:4326)</strong>
      <span>Стовпчиковий бінарний формат WKB для прямого читання у браузері через hyparquet або у DuckDB / QGIS (~280 KB)</span>
    </a>

    <a class="download-card" href="./data/districts.parquet" download="bukovina-districts-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Історичні повіти (districts.parquet · EPSG:4326)</strong>
      <span>Полігони повітів 1910 р. у стисненому форматі Apache Parquet (~44 KB)</span>
    </a>

    <a class="download-card" href="./data/borders.parquet" download="bukovina-borders-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Історичні межі (borders.parquet · EPSG:4326)</strong>
      <span>Ієрархія адміністративних меж 1910 р. у форматі GeoParquet (~37 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910.pmtiles" download="bukovina-1910.pmtiles">
      <span class="dl-badge dl-pmtiles">PMTiles v3</span>
      <strong>Архів векторних тайлів (10 шарів, z=5..13)</strong>
      <span>Однофайловий архів із безсерверним потоковим завантаженням через HTTP 206 Byte-Range у MapLibre GL JS (~3,8 MB)</span>
    </a>
  </div>
`,

  hu: `
  <h2>Nyílt adatok letöltése (CSV, GeoPackage EPSG:4326, GeoParquet, PMTiles, GeoJSON)</h2>
  <p>
    A projekt keretében rekonstruált valamennyi statisztikai adatsor (1900. és 1910. évi népszámlálás) és térinformatikai réteg a nyílt <strong><a href="https://creativecommons.org/licenses/by/4.0/deed.hu" target="_blank" rel="noopener noreferrer">CC BY 4.0 (Creative Commons Nevezd meg! 4.0 Nemzetközi) ↗</a></strong> licenc alatt érhető el, közvetlenül használható <code>QGIS</code>, <code>ArcGIS</code>, <code>PostGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code> vagy <code>R</code> környezetben.
  </p>

  <h3>1. Táblázatos népszámlálási adatsorok (CSV · UTF-8)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv">CSV · Egyesített</span>
      <strong>Összehasonlító táblázat 1900 ↔ 1910 (341 település)</strong>
      <span>Minden Nistor-féle néprajzi sor, 1900-as Umgangssprache, felekezetek, WGS84 koordináták, mai RO/UA státusz, Wikidata és Wikipédia (~380 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1941-recensamant.csv" download="bukovina-1941-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1941</span>
      <strong>1941. ápr. 6. / aug.–okt. népszámlálás (Indicatorul localităților)</strong>
      <span>Az 5 bukovinai megye valamennyi községe és városa (1941-es épületek, 1941-es és 1930-as népesség, hibajegyzékkel javítva)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1930-recensamant.csv" download="bukovina-1930-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1930</span>
      <strong>1930. dec. 29-i népszámlálás (II. köt.: Nemzetiség és Anyanyelv)</strong>
      <span>Az 5 két világháború közötti megye (853 009 fő): bevallott nemzetiség (oroszok/lipovánok, romák, huculok) és anyanyelv (jiddissel)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1919-recensamant.csv" download="bukovina-1919-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1919</span>
      <strong>1919. feb. 28-i népszámlálás (Dicționarul statistic 1922)</strong>
      <span>Mind a 11 járás és Csernovic város (811 721 fő, 159 489 épület, 178 971 háztartás) + német–román helységnévtár</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910-recensamant.csv" download="bukovina-1910-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1910</span>
      <strong>1910. december 31-i népszámlálás (Torouțiu / Heft XVII)</strong>
      <span>Mind a 341 község és előváros digitalizálva, sor- és oszlopösszegekkel 100%-ban ellenőrizve (~115 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1900-recensamant.csv" download="bukovina-1900-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1900</span>
      <strong>1900. december 31-i népszámlálás (Gemeindelexikon)</strong>
      <span>Az 1907-es bécsi kiadás mind a 817 alaprekordja: községek (Ortsgemeinden) és uradalmi területek (Gutsgebiete) (~172 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1890-recensamant.csv" download="bukovina-1890-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1890</span>
      <strong>1890. december 31-i népszámlálás (Special-Orts-Repertorium)</strong>
      <span>Mind az 1 244 rekord (községek, uradalmak, telepek és 203 lábjegyzet), Bécs 1894 (~189 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1880-recensamant.csv" download="bukovina-1880-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1880</span>
      <strong>1880. december 31-i népszámlálás (Special-Orts-Repertorium)</strong>
      <span>Az 1885-ös bécsi kiadás 603 rekordja + teljes járási összesítés (571 671 fő, ~71 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-recensamant.csv" download="bukovina-1869-recensamant.csv">
      <span class="dl-badge dl-csv">CSV · 1869</span>
      <strong>1869. december 31-i népszámlálás (Orts-Repertorium)</strong>
      <span>Mind a 602 rekord (házak és népesség nemek szerint: 511 965 polgári lakos), Csernovic 1872 (~56 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-1941-longitudinal.csv" download="bukovina-1869-1941-longitudinal.csv">
      <span class="dl-badge dl-csv">CSV · 1869–1941</span>
      <strong>Harmonizált idősor (8 népszámlálás · 341 település)</strong>
      <span>Egységesített 1869–1880–1890–1900–1910–1919–1930–1941 táblázat Ion Nistor térképének 341 településére</span>
    </a>
  </div>

  <h3>2. Szabványos asztali GIS csomagok — GeoPackage (GPKG · EPSG:4326) és GeoJSON</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-complet.gpkg" download="bukovina-1900-1910-complet.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326 · Többrétegű</span>
      <strong>Teljes Bukovina 1910 csomag (mind a 7 réteg)</strong>
      <span>Települések, 11 járás, tartományi határ, történeti határok + mai RO–UA határ, OSM folyók, vasutak és fokhálózat (~1,7 MB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-1900-1910.gpkg" download="bukovina-localities-1900-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Települések 1900–1910 (Pontok)</strong>
      <span>Mind a 341 település és előváros teljes demográfiai, felekezeti és hatnyelvű történeti attribútumokkal (~1,3 MB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-districts-1910.gpkg" download="bukovina-districts-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>1910-es kerületi kapitányságok (Poligonok)</strong>
      <span>A Bukovinai Hercegség 11 politikai járása összesített 1900–1910-es népszámlálási adatokkal (~128 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-borders-1910.gpkg" download="bukovina-borders-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Történeti határhierarchia és RO–UA határ (Vonalak)</strong>
      <span>Birodalmi határ, tartományi határ, járási és járásbírósági határok, valamint a mai államhatár (~136 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-outline-1910.gpkg" download="bukovina-outline-1910.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Bukovina 1910-es közigazgatási körvonala (Poligon)</strong>
      <span>Ion I. Nistor georeferált térképéről vektorizált külső tartományi határ (~108 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-rivers-railways-osm.gpkg" download="bukovina-rivers-railways-osm.gpkg">
      <span class="dl-badge dl-gpkg">GPKG · EPSG:4326</span>
      <strong>Történeti vízrajz és vasúthálózat (OSM)</strong>
      <span>137 egyesített vízfolyás történeti RO/DE víznevekkel és a fő vasútvonalak (~268 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-enriched.geojson" download="bukovina-localities-1900-1910.geojson">
      <span class="dl-badge dl-geojson">GeoJSON · EPSG:4326</span>
      <strong>Bővített településréteg (GeoJSON RFC 7946)</strong>
      <span>Interoperábilis szöveges formátum webes térképekhez és asztali GIS szoftverekhez (~1,7 MB)</span>
    </a>
  </div>

  <h3>3. Cloud-Native térinformatikai formátumok (GeoParquet 1.1 és PMTiles v3)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/localities.parquet" download="bukovina-localities-1900-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Települések (localities.parquet · EPSG:4326)</strong>
      <span>Oszloporientált WKB bináris formátum, közvetlenül böngészőben (hyparquet) vagy DuckDB / QGIS alatt olvasható (~295 KB)</span>
    </a>

    <a class="download-card" href="./data/districts.parquet" download="bukovina-districts-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Történeti járások (districts.parquet · EPSG:4326)</strong>
      <span>1910-es járási poligonok tömörített Apache Parquet formátumban (~44 KB)</span>
    </a>

    <a class="download-card" href="./data/borders.parquet" download="bukovina-borders-1910.parquet">
      <span class="dl-badge dl-parquet">GeoParquet 1.1</span>
      <strong>Történeti határok (borders.parquet · EPSG:4326)</strong>
      <span>1910-es közigazgatási határhierarchia GeoParquet formátumban (~37 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910.pmtiles" download="bukovina-1910.pmtiles">
      <span class="dl-badge dl-pmtiles">PMTiles v3</span>
      <strong>Vektoros csempearchívum (10 réteg, z=5..13)</strong>
      <span>Egyfájlos, szerver nélküli HTTP 206 Byte-Range kérésekkel közvetlenül a MapLibre GL JS-be streamelt archívum (~4,0 MB)</span>
    </a>
  </div>
`,

  he: `
  <h2>הורדת נתונים פתוחים (<bdi dir="ltr">CSV, GeoPackage EPSG:4326, GeoParquet, PMTiles, GeoJSON</bdi>)</h2>
  <p>
    כל סדרות הנתונים הסטטיסטיים (מפקדי 1900 ו־1910) והשכבות הגאוגרפיות ששוחזרו במסגרת הפרויקט מופצים תחת הרישיון הפתוח <strong><a href="https://creativecommons.org/licenses/by/4.0/deed.he" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">CC BY 4.0</bdi> (ייחוס 4.0 בינלאומי — Creative Commons) ↗</a></strong> ומוכנים לשימוש ישיר בתוכנות <code>QGIS</code>, <code>ArcGIS</code>, <code>PostGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code> או <code>R</code>.
  </p>

  <h3>1. טבלאות נתונים סטטיסטיים (<bdi dir="ltr">CSV · UTF-8</bdi>)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv" dir="ltr">CSV · מאוחד</span>
      <strong>טבלה השוואתית 1900 ↔ 1910 (341 יישובים)</strong>
      <span>כל הסדרות האתניות של ניסטור, שפת הדיבור 1900, דתות, קואורדינטות WGS84, שיוך מדיני רומניה/אוקראינה, ויקידאטה וויקיפדיה ב־7 שפות (~360 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1941-recensamant.csv" download="bukovina-1941-recensamant.csv">
      <span class="dl-badge dl-csv" dir="ltr">CSV · 1941</span>
      <strong>מפקד 6 באפר׳ / אוג׳–אוק׳ 1941 (Indicatorul localităților)</strong>
      <span>כל הכפרים והערים ב־5 מחוזות בוקובינה (מבנים ב־1941, אוכלוסייה ב־1941 וב־1930, כולל תיקוני דפוס רשמיים)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1930-recensamant.csv" download="bukovina-1930-recensamant.csv">
      <span class="dl-badge dl-csv" dir="ltr">CSV · 1930</span>
      <strong>מפקד 29 בדצמ׳ 1930 (כרך ב׳: לאום ושפת אם)</strong>
      <span>5 המחוזות בין המלחמות (853,009 תושבים): הצהרת לאום עצמית (כולל יהודים, רוסים/ליפובנים, צוענים, הוצולים) ושפת אם (כולל יידיש)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1919-recensamant.csv" download="bukovina-1919-recensamant.csv">
      <span class="dl-badge dl-csv" dir="ltr">CSV · 1919</span>
      <strong>מפקד 28 בפבר׳ 1919 (Dicționarul statistic 1922)</strong>
      <span>11 הנפות והעיר צ׳רנוביץ (811,721 תושבים, 159,489 מבנים, 178,971 משקי בית) + מפתח שמות גרמני–רומני</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910-recensamant.csv" download="bukovina-1910-recensamant.csv">
      <span class="dl-badge dl-csv" dir="ltr">CSV · 1910</span>
      <strong>מפקד האוכלוסין מ־31 בדצמבר 1910 (Torouțiu / Heft XVII)</strong>
      <span>כל 341 היישובים והפרברים שעברו דיגיטציה ואימות מתמטי מלא של סכומי שורות ועמודות (~115 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1900-recensamant.csv" download="bukovina-1900-recensamant.csv">
      <span class="dl-badge dl-csv" dir="ltr">CSV · 1900</span>
      <strong>מפקד האוכלוסין מ־31 בדצמבר 1900 (Gemeindelexikon)</strong>
      <span>כל 817 הרשומות הראשוניות: מועצות מקומיות (Ortsgemeinden) ואחוזות (Gutsgebiete) מן המהדורה הווינאית מ־1907 (~172 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1890-recensamant.csv" download="bukovina-1890-recensamant.csv">
      <span class="dl-badge dl-csv" dir="ltr">CSV · 1890</span>
      <strong>מפקד האוכלוסין מ־31 בדצמבר 1890 (Special-Orts-Repertorium)</strong>
      <span>כל 1,244 הרשומות (רשויות, אחוזות, כפרים ו־203 הערות שוליים אתנו־דתיות), וינה 1894 (~189 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1880-recensamant.csv" download="bukovina-1880-recensamant.csv">
      <span class="dl-badge dl-csv" dir="ltr">CSV · 1880</span>
      <strong>מפקד האוכלוסין מ־31 בדצמבר 1880 (Special-Orts-Repertorium)</strong>
      <span>603 רשומות ממהדורת וינה 1885 כולל סיכום מלא לכל נפות בוקובינה (571,671 תושבים, ~71 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-recensamant.csv" download="bukovina-1869-recensamant.csv">
      <span class="dl-badge dl-csv" dir="ltr">CSV · 1869</span>
      <strong>מפקד האוכלוסין מ־31 בדצמבר 1869 (Orts-Repertorium)</strong>
      <span>כל 602 הרשומות (מספר בתים ואוכלוסייה לפי מין: 511,965 אזרחים), צ׳רנוביץ 1872 (~56 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1869-1941-longitudinal.csv" download="bukovina-1869-1941-longitudinal.csv">
      <span class="dl-badge dl-csv" dir="ltr">CSV · 1869–1941</span>
      <strong>סדרת עיתים משולבת (8 מפקדים · 341 יישובים)</strong>
      <span>טבלה מאוחדת 1869–1880–1890–1900–1910–1919–1930–1941 המותאמת לכל 341 היישובים שבמפת יון ניסטור</span>
    </a>
  </div>

  <h3>2. חבילות ממ״ג תקניות — <bdi dir="ltr">GeoPackage (GPKG · EPSG:4326)</bdi> ו־<bdi dir="ltr">GeoJSON</bdi></h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-complet.gpkg" download="bukovina-1900-1910-complet.gpkg">
      <span class="dl-badge dl-gpkg" dir="ltr">GPKG · EPSG:4326 · רב־שכבתי</span>
      <strong>חבילה מלאה בוקובינה 1910 (כל 7 השכבות)</strong>
      <span>כוללת יישובים, 11 נפות, גבול הדוכסות, היררכיית גבולות + גבול רומניה–אוקראינה, נהרות OSM, מסילות ברזל ורשת מעלות (~1.8 MB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-1900-1910.gpkg" download="bukovina-localities-1900-1910.gpkg">
      <span class="dl-badge dl-gpkg" dir="ltr">GPKG · EPSG:4326</span>
      <strong>יישובים מעוגנים מרחבית 1900–1910 (נקודות)</strong>
      <span>כל 341 היישובים והפרברים עם מלוא המאפיינים הדמוגרפיים, הדתיים וההיסטוריים ב־7 שפות (~1.5 MB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-districts-1910.gpkg" download="bukovina-districts-1910.gpkg">
      <span class="dl-badge dl-gpkg" dir="ltr">GPKG · EPSG:4326</span>
      <strong>נפות מנהליות בשנת 1910 (פוליגונים)</strong>
      <span>11 הנפות הפוליטיות של דוכסות בוקובינה עם סיכומי האוכלוסייה לשנים 1900–1910 (~128 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-borders-1910.gpkg" download="bukovina-borders-1910.gpkg">
      <span class="dl-badge dl-gpkg" dir="ltr">GPKG · EPSG:4326</span>
      <strong>היררכיית גבולות היסטוריים וגבול רומניה–אוקראינה (קווים)</strong>
      <span>גבול הקיסרות, גבול בוקובינה, גבולות נפה/שיפוט וגבול המדינה הנוכחי (~136 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-outline-1910.gpkg" download="bukovina-outline-1910.gpkg">
      <span class="dl-badge dl-gpkg" dir="ltr">GPKG · EPSG:4326</span>
      <strong>גבול דוכסות בוקובינה בשנת 1910 (פוליגון)</strong>
      <span>קו המתאר החיצוני שחולץ וקטורית ממפתו המעוגנת של יון י׳ ניסטור (~108 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-rivers-railways-osm.gpkg" download="bukovina-rivers-railways-osm.gpkg">
      <span class="dl-badge dl-gpkg" dir="ltr">GPKG · EPSG:4326</span>
      <strong>הידרוגרפיה היסטורית ומסילות ברזל (OSM)</strong>
      <span>137 עורקי מים מאוחדים עם שמות הנהרות ההיסטוריים ברומנית/גרמנית ורשת המסילות (~268 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-localities-enriched.geojson" download="bukovina-localities-1900-1910.geojson">
      <span class="dl-badge dl-geojson" dir="ltr">GeoJSON · EPSG:4326</span>
      <strong>שכבת יישובים מועשרת (GeoJSON RFC 7946)</strong>
      <span>פורמט טקסט תקני ליישומי רשת ולמערכות ממ״ג שולחניות (~1.8 MB)</span>
    </a>
  </div>

  <h3>3. פורמטים ענניים מתקדמים (<bdi dir="ltr">GeoParquet 1.1 &amp; PMTiles v3</bdi>)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/localities.parquet" download="bukovina-localities-1900-1910.parquet">
      <span class="dl-badge dl-parquet" dir="ltr">GeoParquet 1.1</span>
      <strong>יישובים (<bdi dir="ltr">localities.parquet · EPSG:4326</bdi>)</strong>
      <span>פורמט עמודות בינארי דחוס עם גאומטריית WKB הנטען ישירות בדפדפן באמצעות hyparquet או ב־DuckDB / QGIS (~317 KB)</span>
    </a>

    <a class="download-card" href="./data/districts.parquet" download="bukovina-districts-1910.parquet">
      <span class="dl-badge dl-parquet" dir="ltr">GeoParquet 1.1</span>
      <strong>נפות היסטוריות (<bdi dir="ltr">districts.parquet · EPSG:4326</bdi>)</strong>
      <span>פוליגוני הנפות משנת 1910 בפורמט Apache Parquet דחוס (~44 KB)</span>
    </a>

    <a class="download-card" href="./data/borders.parquet" download="bukovina-borders-1910.parquet">
      <span class="dl-badge dl-parquet" dir="ltr">GeoParquet 1.1</span>
      <strong>גבולות היסטוריים (<bdi dir="ltr">borders.parquet · EPSG:4326</bdi>)</strong>
      <span>היררכיית הגבולות המנהליים משנת 1910 בפורמט GeoParquet (~37 KB)</span>
    </a>

    <a class="download-card" href="./data/bukovina-1910.pmtiles" download="bukovina-1910.pmtiles">
      <span class="dl-badge dl-pmtiles" dir="ltr">PMTiles v3</span>
      <strong>ארכיון אריחים וקטוריים (10 שכבות, <bdi dir="ltr">z=5..13</bdi>)</strong>
      <span>קובץ ארכיון יחיד המוזרם ללא שרת ייעודי באמצעות בקשות HTTP 206 Byte-Range ישירות אל MapLibre GL JS (~4.2 MB)</span>
    </a>
  </div>
`,
};

export const IMPLEMENTATION_HTML_BY_LANG = {
  ro: `
  <p class="repo-banner">
    Această aplicație face parte din proiectul colaborativ de prezervare a documentelor cartografice vechi <strong><a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a></strong>, coordonat de comunitatea <a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>.
  </p>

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
      <strong>Spațializare transfrontalieră și îmbogățire enciclopedică multilingvă (<a href="${GITHUB_SCRIPTS}/fetch_osm_data.py" target="_blank" rel="noopener noreferrer"><code>fetch_osm_data.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/spatialize_and_enrich.py" target="_blank" rel="noopener noreferrer"><code>spatialize_and_enrich.py</code> ↗</a>):</strong>
      Toate cele 341 de vetre de așezare au fost geocodate pe baza nodurilor de localități din <strong>OpenStreetMap</strong> (prin Overpass API) din județul Suceava, județul Botoșani (Cândești, Rogojești) și regiunea Cernăuți, aplicând corespondențe trilingve (română–germană–ucraineană) și filtrare spațială pe căpitănii. Fiecare localitate a fost încadrată statal (<code>149 RO</code> / <code>192 UA</code>) și îmbogățită automat prin API-urile <strong>Wikidata</strong> și <strong>Wikipedia (RO / DE / EN)</strong> (întrucât rezumatele enciclopedice sunt preluate automat din surse deschise, pot apărea punctual inexactități).
    </li>
    <li>
      <strong>Geodezie habsburgică MGI (Ferro / Paris), georeferențiere și tile-uri statice WebP (<a href="${GITHUB_SCRIPTS}/georeference_and_tile.py" target="_blank" rel="noopener noreferrer"><code>georeference_and_tile.py</code> ↗</a>):</strong>
      Intersecțiile caroiajului geografic (<code>22°30′ … 24°00′ E Paris × 47°30′ … 48°30′ N</code>) au fost detectate la nivel sub-pixel pe ambele scanări originale, transformate din datumul austriac <strong>MGI / Hermannskogel pe elipsoidul Bessel 1841</strong> (<code>EPSG:4312</code>, cu <code>λ<sub>Ferro</sub> = λ<sub>Paris</sub> + 20°00′00″</code>) în <code>EPSG:3857</code> prin <code>PyProj</code> și reproiectate cu <code>Rasterio / GDAL</code> (polinom de ordinul II pentru compensarea deformării hârtiei litografice; RMSE afin ~372–381 m) în piramide statice locale de tile-uri <code>WebP</code> pentru nivelurile de zoom <code>7–12</code>.
    </li>
    <li>
      <strong>Extracția limitelor istorice și generarea pachetelor <code>PMTiles</code>, <code>GeoParquet</code> și <code>GeoPackage</code> (<a href="${GITHUB_SCRIPTS}/extract_boundaries.py" target="_blank" rel="noopener noreferrer"><code>extract_boundaries.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/build_vector_tiles_and_parquet.py" target="_blank" rel="noopener noreferrer"><code>build_vector_tiles_and_parquet.py</code> ↗</a>):</strong>
      Banda portocalie a hotarului Bucovinei de pe harta georeferențiată a fost segmentată cromatic în spațiul RGB, închisă morfologic cu <code>SciPy ndimage</code> și vectorizată topologic cu <code>Shapely</code>, fiind apoi divizată în <em>Frontiera Imperiului</em> și <em>Hotarul Bucovinei</em>. Împreună cu poligoanele căpităniilor, hidrografia OSM clasificată istoric (137 cursuri de apă unificate cu <code>linemerge</code>), căile ferate și frontiera actuală România–Ucraina, straturile au fost exportate cu <code>GDAL / OGR 3.11</code> în <strong>PMTiles v3</strong>, <strong>GeoParquet 1.1</strong> și <strong>GeoPackage (GPKG · EPSG:4326)</strong>.
    </li>
    <li>
      <strong>Reconstrucție vectorială în <code>MapLibre GL JS</code>, <code>SVG</code> dinamic și grafice <code>uPlot</code> (<a href="${GITHUB_SCRIPTS}/vectorize_coat_of_arms.py" target="_blank" rel="noopener noreferrer"><code>vectorize_coat_of_arms.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/generate_og_preview.py" target="_blank" rel="noopener noreferrer"><code>generate_og_preview.py</code> ↗</a>, <a href="${GITHUB_REPO}/tree/main/src" target="_blank" rel="noopener noreferrer"><code>src/</code> ↗</a>):</strong>
      Stema Ducatului Bucovinei (capul de bour și cele trei stele în șase colțuri pe câmp despicat albastru-roșu) a fost segmentată cromatic direct din litografie și netezită prin curbe <em>Chaikin</em> în fișiere vectoriale pure (<code>stema-ro.svg</code> și <code>stema-de.svg</code>). În browser, <code>hyparquet</code> decodează direct binarul <code>localities.parquet</code>, un generator <code>Canvas 2D</code> Retina (2x DPR) desenează cele 341 de diagrame proporționale cu suport pentru filtrare multiplă, <code>ClassicCartographicFrame</code> recalculează la 60 FPS scara gradată dublă Ferro/Paris, iar interfața adaptivă oferă experiențe dedicate pentru desktop, tabletă și smartphone în română, germană și engleză.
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
    <span>· Proiect realizat în cadrul inițiativei <a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a> (<a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>)</span>
  </div>
`,

  de: `
  <p class="repo-banner">
    Diese Anwendung ist Teil von <strong><a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a></strong> — dem kollaborativen Projekt zur Bewahrung historischer kartographischer Dokumente der Gemeinschaft <a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>.
  </p>

  <h2>1. Technische Umsetzung — Architektur und reproduzierbare Datenpipeline</h2>
  <p>
    Die Überführung der beiden historischen Lithographien sowie der gedruckten Volkszählungswerke von 1907 und 1916 in eine serverlose (<em>Zero-Backend</em>) interaktive Web-Anwendung erfolgte in sechs reproduzierbaren Schritten, die vollständig im GitHub-Repository <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">geospatialorg/harta-bucovina-nistor-1910 ↗</a> dokumentiert sind:
  </p>
  <ol>
    <li>
      <strong>Digitalisierung, Abgleich und mathematische Prüfung der Zählungen (<a href="${GITHUB_SCRIPTS}/build_1910_census.py" target="_blank" rel="noopener noreferrer"><code>build_1910_census.py</code> ↗</a>):</strong>
      Die Tabellenseiten aus I. E. Torouțius Werk (1916, S. 61–82 und 121–125) wurden mit <code>PyMuPDF</code> gerendert, relational erfasst und über horizontale (je Gemeinde) sowie vertikale Kontrollsummen (je Bezirk) geprüft. Dabei wurden drei Setzfehler von 1916 identifiziert und korrigiert (darunter die vertauschte Tausenderziffer bei <em>Rohozna</em>). Anschließend wurden alle 817 Einträge des <em>Gemeindelexikons 1900</em> (Ortsgemeinden + <em>Gutsgebiete</em> inkl. <em>Umgangssprache</em> und Konfessionen) 1-zu-1 (341/341 = 100 %) mit dem Ortsverzeichnis von 1910 verknüpft.
    </li>
    <li>
      <strong>Grenzüberschreitende Verortung und mehrsprachige Anreicherung (<a href="${GITHUB_SCRIPTS}/fetch_osm_data.py" target="_blank" rel="noopener noreferrer"><code>fetch_osm_data.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/spatialize_and_enrich.py" target="_blank" rel="noopener noreferrer"><code>spatialize_and_enrich.py</code> ↗</a>):</strong>
      Sämtliche 341 Siedlungen wurden über Siedlungsknoten aus <strong>OpenStreetMap</strong> (Overpass API) in den Kreisen Suceava und Botoșani sowie in der Oblast Tscherniwzi verortet, staatlich zugeordnet (<code>149 RO</code> / <code>192 UA</code>) und automatisiert über <strong>Wikidata</strong> und <strong>Wikipedia (RO / DE / EN)</strong> angereichert (da die Ortsbeschreibungen automatisiert übernommen wurden, sind vereinzelte Ungenauigkeiten möglich).
    </li>
    <li>
      <strong>Habsburgische MGI-Geodäsie (Ferro / Paris), Georeferenzierung und statische WebP-Kacheln (<a href="${GITHUB_SCRIPTS}/georeference_and_tile.py" target="_blank" rel="noopener noreferrer"><code>georeference_and_tile.py</code> ↗</a>):</strong>
      Die Gradnetzschnittpunkte (<code>22°30′ … 24°00′ O Paris × 47°30′ … 48°30′ N</code>) wurden subpixelgenau auf beiden Originalscans erfasst, vom österreichischen <strong>MGI-Datum Hermannskogel auf dem Bessel-Ellipsoid 1841</strong> (<code>EPSG:4312</code>, mit <code>λ<sub>Ferro</sub> = λ<sub>Paris</sub> + 20°00′00″</code>) mittels <code>PyProj</code> nach <code>EPSG:3857</code> transformiert und über <code>Rasterio / GDAL</code> (Polynom 2. Ordnung; affiner RMSE ~372–381 m) in lokale <code>WebP</code>-Kachelpyramiden (Zoomstufen <code>7–12</code>) umgerechnet.
    </li>
    <li>
      <strong>Grenzextraktion und Erzeugung von <code>PMTiles</code>, <code>GeoParquet</code> und <code>GeoPackage</code> (<a href="${GITHUB_SCRIPTS}/extract_boundaries.py" target="_blank" rel="noopener noreferrer"><code>extract_boundaries.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/build_vector_tiles_and_parquet.py" target="_blank" rel="noopener noreferrer"><code>build_vector_tiles_and_parquet.py</code> ↗</a>):</strong>
      Das orangefarbene Grenzband der Bukowina wurde im RGB-Raum segmentiert, morphologisch mit <code>SciPy ndimage</code> geschlossen und mit <code>Shapely</code> topologisch vektorisiert. Zusammen mit Bezirksflächen, dem historisch klassifizierten OSM-Gewässernetz (137 Wasserläufe), Eisenbahnen und der heutigen Staatsgrenze Rumänien–Ukraine wurden die Ebenen mit <code>GDAL / OGR 3.11</code> als <strong>PMTiles v3</strong>, <strong>GeoParquet 1.1</strong> und <strong>GeoPackage (GPKG · EPSG:4326)</strong> exportiert.
    </li>
    <li>
      <strong>Vektorrekonstruktion in <code>MapLibre GL JS</code>, dynamisches <code>SVG</code> und <code>uPlot</code>-Diagramme (<a href="${GITHUB_SCRIPTS}/vectorize_coat_of_arms.py" target="_blank" rel="noopener noreferrer"><code>vectorize_coat_of_arms.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/generate_og_preview.py" target="_blank" rel="noopener noreferrer"><code>generate_og_preview.py</code> ↗</a>, <a href="${GITHUB_REPO}/tree/main/src" target="_blank" rel="noopener noreferrer"><code>src/</code> ↗</a>):</strong>
      Das Landeswappen der Bukowina (Auerochsenkopf und drei sechsstrahlige goldene Sterne auf blau-rot gespaltenem Schild) wurde direkt aus der Lithographie segmentiert und mittels <em>Chaikin</em>-Kurven als skalierbares Vektor-SVG (<code>stema-ro.svg</code>, <code>stema-de.svg</code>) erzeugt. Im Browser dekodiert <code>hyparquet</code> direkt <code>localities.parquet</code>, ein Retina-<code>Canvas-2D</code>-Generator zeichnet alle 341 proportionalen Kreisdiagramme, <code>ClassicCartographicFrame</code> projiziert mit 60 FPS den doppelten Ferro-/Paris-Kartenrahmen, und eine dedizierte Oberfläche unterstützt Desktop, Tablet und Smartphone auf Rumänisch, Deutsch und Englisch.
    </li>
    <li>
      <strong>Docker-Containerisierung und CI/CD (<a href="${GITHUB_REPO}/blob/main/Dockerfile" target="_blank" rel="noopener noreferrer"><code>Dockerfile</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/nginx.conf" target="_blank" rel="noopener noreferrer"><code>nginx.conf</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/.github/workflows/ci-cd.yml" target="_blank" rel="noopener noreferrer"><code>ci-cd.yml</code> ↗</a>):</strong>
      Mehrstufiger Docker-Build (<code>node:22-alpine</code> + <code>pnpm</code> → <code>nginx:1.27-alpine</code>) mit <code>Accept-Ranges: bytes</code>, CORS-Headern und spezifischen MIME-Typen für HTTP-<code>206 Partial Content</code>-Abfragen auf <code>PMTiles</code> und <code>GeoParquet</code> sowie automatischem Deployment über GitHub Actions und die GitHub Container Registry (<code>ghcr.io</code>).
    </li>
  </ol>

  <h2>2. Verwendete Open-Source-Technologien</h2>
  <table>
    <thead>
      <tr>
        <th>Komponente / Bibliothek</th>
        <th>Rolle in der Systemarchitektur</th>
        <th>Lizenz</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong><a href="https://maplibre.org" target="_blank" rel="noopener noreferrer">MapLibre GL JS v5 ↗</a></strong></td><td>WebGL2-Vektorkartenmotor (Klassischer Nistor-Modus, Moderner Positron-Modus, Kreisdiagramme &amp; Interaktion)</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://docs.protomaps.com/pmtiles/" target="_blank" rel="noopener noreferrer">PMTiles v4 (Protomaps) ↗</a></strong></td><td>Serverloses Einzeldatei-Vektorkachelarchiv über HTTP-Range-Anfragen (206)</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://geoparquet.org" target="_blank" rel="noopener noreferrer">GeoParquet 1.1</a> + <a href="https://github.com/hyparam/hyparquet" target="_blank" rel="noopener noreferrer">hyparquet ↗</a></strong></td><td>Komprimierte Spaltenspeicherung und direkte WKB-Dekodierung der 341 Ortschaften im Browser</td><td>Apache-2.0 / MIT</td></tr>
      <tr><td><strong><a href="https://www.geopackage.org" target="_blank" rel="noopener noreferrer">OGC GeoPackage (GPKG) ↗</a></strong></td><td>Standardisierter SQLite-Geodatencontainer (EPSG:4326) für Desktop-GIS</td><td>OGC Open Standard</td></tr>
      <tr><td><strong><a href="https://github.com/leeoniya/uPlot" target="_blank" rel="noopener noreferrer">uPlot v1.6 ↗</a></strong></td><td>Schnelle interaktive Canvas-Diagramme für Hovercard, Ortsblatt und Bezirksvergleich 1900↔1910</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a></strong></td><td>Offene Vektor-Hintergrundkarte für den Modernen Modus (OpenMapTiles / OSM)</td><td>MIT / ODbL</td></tr>
      <tr><td><strong><a href="https://vite.dev" target="_blank" rel="noopener noreferrer">Vite v6 ↗</a></strong></td><td>Moderner ESNext-Bundler und Entwicklungsserver</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://gdal.org" target="_blank" rel="noopener noreferrer">GDAL / OGR 3.11</a> &amp; <a href="https://rasterio.readthedocs.io" target="_blank" rel="noopener noreferrer">Rasterio ↗</a></strong></td><td>Polynom-Georeferenzierung (MGI), Raster-Reprojektion, WebP-Kacheln sowie PMTiles-/GPKG-Export</td><td>MIT / BSD</td></tr>
      <tr><td><strong><a href="https://geopandas.org" target="_blank" rel="noopener noreferrer">GeoPandas</a>, <a href="https://shapely.readthedocs.io" target="_blank" rel="noopener noreferrer">Shapely</a>, <a href="https://pyproj4.github.io/pyproj/" target="_blank" rel="noopener noreferrer">PyProj</a>, <a href="https://arrow.apache.org/docs/python/" target="_blank" rel="noopener noreferrer">PyArrow ↗</a></strong></td><td>Geodätische Transformationen Bessel 1841 (Ferro/Paris → WGS84), Vektortopologie &amp; GeoParquet</td><td>BSD / Apache-2.0</td></tr>
      <tr><td><strong><a href="https://scipy.org" target="_blank" rel="noopener noreferrer">SciPy</a>, <a href="https://python-pillow.org" target="_blank" rel="noopener noreferrer">Pillow</a> &amp; <a href="https://pymupdf.readthedocs.io" target="_blank" rel="noopener noreferrer">PyMuPDF ↗</a></strong></td><td>Subpixel-Gittererkennung, Farb-/Morphologiesegmentierung (SVG-Wappen &amp; Grenzen) und PDF-Rendering</td><td>BSD / MIT / AGPL</td></tr>
      <tr><td><strong><a href="https://www.docker.com" target="_blank" rel="noopener noreferrer">Docker</a> &amp; <a href="https://nginx.org" target="_blank" rel="noopener noreferrer">Nginx 1.27 Alpine ↗</a></strong></td><td>Reproduzierbare Multi-Stage-Containerisierung und statischer HTTP-Server mit Byte-Range-Unterstützung</td><td>Apache-2.0 / BSD-2</td></tr>
    </tbody>
  </table>

  <div class="author-credit-box">
    <strong>Autor:</strong>
    <a href="https://www.linkedin.com/in/vasilecraciunescu/" target="_blank" rel="noopener noreferrer">Vasile Crăciunescu ↗</a>
    <span>· Realisiert im Rahmen der Initiative <a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a> (<a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>)</span>
  </div>
`,

  en: `
  <p class="repo-banner">
    This application is part of <strong><a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a></strong> — the collaborative project for preserving historical cartographic documents, coordinated by the <a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a> community.
  </p>

  <h2>1. How the Application Was Built — Architecture & Reproducible Technical Pipeline</h2>
  <p>
    Transforming two historical lithographic scans and the printed census volumes of 1907 and 1916 into a serverless (<em>zero-backend</em>) interactive cartographic web application followed six reproducible stages, available in full in the GitHub repository <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">geospatialorg/harta-bucovina-nistor-1910 ↗</a>:
  </p>
  <ol>
    <li>
      <strong>Census Digitization, Reconciliation &amp; Mathematical Auditing (<a href="${GITHUB_SCRIPTS}/build_1910_census.py" target="_blank" rel="noopener noreferrer"><code>build_1910_census.py</code> ↗</a>):</strong>
      Tabular pages from I. E. Torouțiu's 1916 volume (pp. 61–82 and 121–125) were rendered with <code>PyMuPDF</code>, digitized into a relational structure, and verified via automated horizontal (per commune) and vertical (per district) checksums, identifying and fixing 3 historical 1916 typesetting errors (such as the transposed thousands digit at <em>Rohozna</em>). Next, all 817 primary records from the 1900 <em>Gemeindelexikon</em> (communes + <em>Gutsgebiete</em> manorial estates, including both official 1900 <em>Umgangssprache</em> and confessions) were aggregated and linked 1-to-1 (341/341 = 100%) to the 1910 gazetteer.
    </li>
    <li>
      <strong>Cross-Border Spatialization &amp; Multilingual Encyclopedic Enrichment (<a href="${GITHUB_SCRIPTS}/fetch_osm_data.py" target="_blank" rel="noopener noreferrer"><code>fetch_osm_data.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/spatialize_and_enrich.py" target="_blank" rel="noopener noreferrer"><code>spatialize_and_enrich.py</code> ↗</a>):</strong>
      All 341 settlement cores were geocoded against <strong>OpenStreetMap</strong> locality nodes (via Overpass API) across Suceava County, Botoșani County (Cândești, Rogojești), and Chernivtsi Oblast using trilingual (Romanian–German–Ukrainian) name matching and district bounding-box filtering. Each locality was classified by present-day country (<code>149 RO</code> / <code>192 UA</code>) and automatically enriched via the <strong>Wikidata</strong> and <strong>Wikipedia (RO / DE / EN)</strong> APIs (since encyclopedic summaries are retrieved automatically from open sources, occasional minor inaccuracies may occur).
    </li>
    <li>
      <strong>Habsburg MGI Geodesy (Ferro / Paris), Georeferencing &amp; Static WebP Tiles (<a href="${GITHUB_SCRIPTS}/georeference_and_tile.py" target="_blank" rel="noopener noreferrer"><code>georeference_and_tile.py</code> ↗</a>):</strong>
      Graticule intersections (<code>22°30′ … 24°00′ E Paris × 47°30′ … 48°30′ N</code>) were detected at sub-pixel precision on both original scans, transformed from the Austrian <strong>MGI / Hermannskogel datum on the Bessel 1841 ellipsoid</strong> (<code>EPSG:4312</code>, where <code>λ<sub>Ferro</sub> = λ<sub>Paris</sub> + 20°00′00″</code>) to <code>EPSG:3857</code> via <code>PyProj</code>, and warped with <code>Rasterio / GDAL</code> (2nd-order polynomial compensating for lithographic paper distortion; affine RMSE ~372–381 m) into static local <code>WebP</code> tile pyramids for zoom levels <code>7–12</code>.
    </li>
    <li>
      <strong>Historical Boundary Extraction &amp; Cloud-Native Packaging (<a href="${GITHUB_SCRIPTS}/extract_boundaries.py" target="_blank" rel="noopener noreferrer"><code>extract_boundaries.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/build_vector_tiles_and_parquet.py" target="_blank" rel="noopener noreferrer"><code>build_vector_tiles_and_parquet.py</code> ↗</a>):</strong>
      Bukovina's peach-orange border band on the georeferenced plate was segmented in RGB space, morphologically closed with <code>SciPy ndimage</code>, and topologically vectorized with <code>Shapely</code> into the <em>Imperial Frontier</em> and <em>Crownland Border</em>. Combined with district polygons, historically classified OSM hydrography (137 watercourses merged via <code>linemerge</code>), railways, and the modern Romania–Ukraine state border, all layers were exported via <code>GDAL / OGR 3.11</code> into <strong>PMTiles v3</strong>, <strong>GeoParquet 1.1</strong>, and <strong>GeoPackage (GPKG · EPSG:4326)</strong>.
    </li>
    <li>
      <strong>Vector Reconstruction in <code>MapLibre GL JS</code>, Dynamic <code>SVG</code> &amp; <code>uPlot</code> Charts (<a href="${GITHUB_SCRIPTS}/vectorize_coat_of_arms.py" target="_blank" rel="noopener noreferrer"><code>vectorize_coat_of_arms.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/generate_og_preview.py" target="_blank" rel="noopener noreferrer"><code>generate_og_preview.py</code> ↗</a>, <a href="${GITHUB_REPO}/tree/main/src" target="_blank" rel="noopener noreferrer"><code>src/</code> ↗</a>):</strong>
      Bukovina's Coat of Arms (the aurochs head and three six-pointed golden stars on a party-per-pale azure/gules shield) was color-segmented directly from the lithograph and smoothed via <em>Chaikin</em> curves into pure scalable SVGs (<code>stema-ro.svg</code> and <code>stema-de.svg</code>). In the browser, <code>hyparquet</code> decodes <code>localities.parquet</code> directly, a Retina (2x DPR) <code>Canvas 2D</code> renderer draws all 341 proportional pie diagrams with multi-group filtering, <code>ClassicCartographicFrame</code> projects the dual Ferro/Paris ladder frame at 60 FPS, and dedicated desktop, tablet, and smartphone interfaces support Romanian, German, and English.
    </li>
    <li>
      <strong>Docker Containerization &amp; CI/CD (<a href="${GITHUB_REPO}/blob/main/Dockerfile" target="_blank" rel="noopener noreferrer"><code>Dockerfile</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/nginx.conf" target="_blank" rel="noopener noreferrer"><code>nginx.conf</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/.github/workflows/ci-cd.yml" target="_blank" rel="noopener noreferrer"><code>ci-cd.yml</code> ↗</a>):</strong>
      Packaged via a reproducible multi-stage Docker build (<code>node:22-alpine</code> + <code>pnpm</code> → <code>nginx:1.27-alpine</code>) configured with <code>Accept-Ranges: bytes</code>, CORS headers, and dedicated MIME types for HTTP <code>206 Partial Content</code> streaming of <code>PMTiles</code> and <code>GeoParquet</code>, published automatically to GitHub Container Registry (<code>ghcr.io</code>) via GitHub Actions.
    </li>
  </ol>

  <h2>2. Open Source Technologies Used</h2>
  <table>
    <thead>
      <tr>
        <th>Component / Library</th>
        <th>Role in Project Architecture</th>
        <th>License</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong><a href="https://maplibre.org" target="_blank" rel="noopener noreferrer">MapLibre GL JS v5 ↗</a></strong></td><td>WebGL2 vector cartographic engine (Classic Nistor layers, Modern Positron basemap, pie sprites &amp; interaction)</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://docs.protomaps.com/pmtiles/" target="_blank" rel="noopener noreferrer">PMTiles v4 (Protomaps) ↗</a></strong></td><td>Serverless single-file vector tile archive served via HTTP Range requests (206)</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://geoparquet.org" target="_blank" rel="noopener noreferrer">GeoParquet 1.1</a> + <a href="https://github.com/hyparam/hyparquet" target="_blank" rel="noopener noreferrer">hyparquet ↗</a></strong></td><td>Compressed columnar storage and direct in-browser WKB decoding of all 341 localities</td><td>Apache-2.0 / MIT</td></tr>
      <tr><td><strong><a href="https://www.geopackage.org" target="_blank" rel="noopener noreferrer">OGC GeoPackage (GPKG) ↗</a></strong></td><td>Standardized SQLite geospatial container (EPSG:4326) for desktop GIS interoperability</td><td>OGC Open Standard</td></tr>
      <tr><td><strong><a href="https://github.com/leeoniya/uPlot" target="_blank" rel="noopener noreferrer">uPlot v1.6 ↗</a></strong></td><td>Ultra-fast Canvas interactive charts for hovercards, locality inspector, and 1900↔1910 district overview</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a></strong></td><td>Open vector basemap for Modern Mode (OpenMapTiles / OpenStreetMap schema)</td><td>MIT / ODbL</td></tr>
      <tr><td><strong><a href="https://vite.dev" target="_blank" rel="noopener noreferrer">Vite v6 ↗</a></strong></td><td>Modern ESNext bundler and fast development server</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://gdal.org" target="_blank" rel="noopener noreferrer">GDAL / OGR 3.11</a> &amp; <a href="https://rasterio.readthedocs.io" target="_blank" rel="noopener noreferrer">Rasterio ↗</a></strong></td><td>Polynomial MGI georeferencing, raster warping, WebP tile generation &amp; PMTiles / GPKG export</td><td>MIT / BSD</td></tr>
      <tr><td><strong><a href="https://geopandas.org" target="_blank" rel="noopener noreferrer">GeoPandas</a>, <a href="https://shapely.readthedocs.io" target="_blank" rel="noopener noreferrer">Shapely</a>, <a href="https://pyproj4.github.io/pyproj/" target="_blank" rel="noopener noreferrer">PyProj</a>, <a href="https://arrow.apache.org/docs/python/" target="_blank" rel="noopener noreferrer">PyArrow ↗</a></strong></td><td>Bessel 1841 geodetic transformations (Ferro/Paris → WGS84), vector topology &amp; GeoParquet writing</td><td>BSD / Apache-2.0</td></tr>
      <tr><td><strong><a href="https://scipy.org" target="_blank" rel="noopener noreferrer">SciPy</a>, <a href="https://python-pillow.org" target="_blank" rel="noopener noreferrer">Pillow</a> &amp; <a href="https://pymupdf.readthedocs.io" target="_blank" rel="noopener noreferrer">PyMuPDF ↗</a></strong></td><td>Sub-pixel grid detection, color/morphological segmentation (SVG coat of arms &amp; borders) &amp; PDF rendering</td><td>BSD / MIT / AGPL</td></tr>
      <tr><td><strong><a href="https://www.docker.com" target="_blank" rel="noopener noreferrer">Docker</a> &amp; <a href="https://nginx.org" target="_blank" rel="noopener noreferrer">Nginx 1.27 Alpine ↗</a></strong></td><td>Reproducible multi-stage containerization and static HTTP server with Byte-Range &amp; compression support</td><td>Apache-2.0 / BSD-2</td></tr>
    </tbody>
  </table>

  <div class="author-credit-box">
    <strong>Author:</strong>
    <a href="https://www.linkedin.com/in/vasilecraciunescu/" target="_blank" rel="noopener noreferrer">Vasile Crăciunescu ↗</a>
    <span>· Built as part of the <a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a> initiative (<a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>)</span>
  </div>
`,

  pl: `
  <p class="repo-banner">
    Ta aplikacja jest częścią <strong><a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a></strong> — wspólnego projektu ochrony i cyfrowego udostępniania dawnych dokumentów kartograficznych społeczności <a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>.
  </p>

  <h2>1. Jak powstała aplikacja — architektura i odtwarzalny potok danych</h2>
  <p>
    Przekształcenie dwóch zeskanowanych litografii historycznych oraz drukowanych tomów spisowych z lat 1907 i 1916 w bezserwerową (<em>zero-backend</em>) interaktywną aplikację kartograficzną obejmowało sześć odtwarzalnych etapów, udokumentowanych w repozytorium GitHub <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">geospatialorg/harta-bucovina-nistor-1910 ↗</a>:
  </p>
  <ol>
    <li>
      <strong>Digitalizacja, uzgodnienie i matematyczny audyt spisów (<a href="${GITHUB_SCRIPTS}/build_1910_census.py" target="_blank" rel="noopener noreferrer"><code>build_1910_census.py</code> ↗</a>):</strong>
      Karty tabelaryczne z dzieła I. E. Torouțiu (1916, s. 61–82 i 121–125) wyrenderowano za pomocą <code>PyMuPDF</code>, zdigitalizowano do struktury relacyjnej i zweryfikowano automatycznie sumami kontrolnymi poziomymi (dla każdej gminy) i pionowymi (dla każdego powiatu), wykrywając i korygując 3 błędy zecerskie z 1916 r. (w tym przestawioną cyfrę tysięcy w <em>Rohoznej</em>). Następnie wszystkie 817 rekordów z <em>Gemeindelexikon 1900</em> (gminy + obszary dworskie <em>Gutsgebiete</em> wraz z <em>Umgangssprache</em> i wyznaniami) połączono w relacji 1:1 (341/341 = 100%) ze skorowidzem z 1910 r.
    </li>
    <li>
      <strong>Transgraniczna lokalizacja przestrzenna i wzbogacenie w 5 językach (<a href="${GITHUB_SCRIPTS}/fetch_osm_data.py" target="_blank" rel="noopener noreferrer"><code>fetch_osm_data.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/spatialize_and_enrich.py" target="_blank" rel="noopener noreferrer"><code>spatialize_and_enrich.py</code> ↗</a>):</strong>
      Wszystkie 341 ośrodki osadnicze zgeokodowano względem węzłów miejscowości z <strong>OpenStreetMap</strong> (Overpass API) w okręgach Suczawa i Botoszany oraz w obwodzie czerniowieckim, sklasyfikowano według współczesnej przynależności państwowej (<code>149 RO</code> / <code>192 UA</code>) i automatycznie wzbogacono przez API <strong>Wikidata</strong> oraz <strong>Wikipedii (RO / DE / EN / PL / UK)</strong> (ponieważ opisy są pobierane automatycznie z otwartych źródeł, sporadycznie mogą występować nieścisłości).
    </li>
    <li>
      <strong>Habsburska geodezja MGI (Ferro / Paryż), georeferencja i kafle WebP (<a href="${GITHUB_SCRIPTS}/georeference_and_tile.py" target="_blank" rel="noopener noreferrer"><code>georeference_and_tile.py</code> ↗</a>):</strong>
      Przecięcia siatki kartograficznej (<code>22°30′ … 24°00′ E Paryż × 47°30′ … 48°30′ N</code>) wykryto z dokładnością subpikselową na obu skanach, przetransformowano z austriackiego układu <strong>MGI / Hermannskogel na elipsoidzie Bessela 1841</strong> (<code>EPSG:4312</code>, gdzie <code>λ<sub>Ferro</sub> = λ<sub>Paryż</sub> + 20°00′00″</code>) do <code>EPSG:3857</code> w <code>PyProj</code> i przeprojektowano w <code>Rasterio / GDAL</code> (wielomian II stopnia; RMSE ~372–381 m) do lokalnych piramid kafli <code>WebP</code> dla poziomów powiększenia <code>7–12</code>.
    </li>
    <li>
      <strong>Ekstrakcja historycznych granic i generowanie pakietów <code>PMTiles</code>, <code>GeoParquet</code> i <code>GeoPackage</code> (<a href="${GITHUB_SCRIPTS}/extract_boundaries.py" target="_blank" rel="noopener noreferrer"><code>extract_boundaries.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/build_vector_tiles_and_parquet.py" target="_blank" rel="noopener noreferrer"><code>build_vector_tiles_and_parquet.py</code> ↗</a>):</strong>
      Pomarańczową wstęgę granicy Bukowiny wydzielono barwnie w przestrzeni RGB, domknięto morfologicznie w <code>SciPy ndimage</code> i zwektoryzowano topologicznie w <code>Shapely</code>. Wraz z poligonami powiatów, historycznie sklasyfikowaną hydrografią OSM (137 rzek), kolejami i współczesną granicą Rumunia–Ukraina wyeksportowano je przez <code>GDAL / OGR 3.11</code> do formatów <strong>PMTiles v3</strong>, <strong>GeoParquet 1.1</strong> i <strong>GeoPackage (GPKG · EPSG:4326)</strong>.
    </li>
    <li>
      <strong>Rekonstrukcja wektorowa w <code>MapLibre GL JS</code>, dynamiczny <code>SVG</code> i wykresy <code>uPlot</code> (<a href="${GITHUB_SCRIPTS}/vectorize_coat_of_arms.py" target="_blank" rel="noopener noreferrer"><code>vectorize_coat_of_arms.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/generate_og_preview.py" target="_blank" rel="noopener noreferrer"><code>generate_og_preview.py</code> ↗</a>, <a href="${GITHUB_REPO}/tree/main/src" target="_blank" rel="noopener noreferrer"><code>src/</code> ↗</a>):</strong>
      Herb Księstwa Bukowiny (głowa tura i trzy sześcioramienne złote gwiazdy na dwudzielnej błękitno-czerwonej tarczy) zwektoryzowano bezpośrednio z litografii za pomocą krzywych <em>Chaikina</em> do plików <code>stema-ro.svg</code> i <code>stema-de.svg</code>. W przeglądarce <code>hyparquet</code> dekoduje binarnie <code>localities.parquet</code>, silnik <code>Canvas 2D</code> (2x DPR) rysuje 341 diagramów kołowych, a <code>ClassicCartographicFrame</code> wyświetla z płynnością 60 FPS podwójną ramkę stopniową Ferro/Paryż na komputerach, tabletach i smartfonach w 5 językach.
    </li>
    <li>
      <strong>Konteneryzacja Docker i CI/CD (<a href="${GITHUB_REPO}/blob/main/Dockerfile" target="_blank" rel="noopener noreferrer"><code>Dockerfile</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/nginx.conf" target="_blank" rel="noopener noreferrer"><code>nginx.conf</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/.github/workflows/ci-cd.yml" target="_blank" rel="noopener noreferrer"><code>ci-cd.yml</code> ↗</a>):</strong>
      Wieloetapowy obraz Docker (<code>node:22-alpine</code> + <code>pnpm</code> → <code>nginx:1.27-alpine</code>) skonfigurowany z obsługą <code>Accept-Ranges: bytes</code>, nagłówków CORS i typów MIME dla zapytań HTTP <code>206 Partial Content</code> do <code>PMTiles</code> i <code>GeoParquet</code>, wdrażany automatycznie przez GitHub Actions.
    </li>
  </ol>

  <h2>2. Wykorzystane technologie Open Source</h2>
  <table>
    <thead>
      <tr>
        <th>Komponent / Biblioteka</th>
        <th>Rola w architekturze projektu</th>
        <th>Licencja</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong><a href="https://maplibre.org" target="_blank" rel="noopener noreferrer">MapLibre GL JS v5 ↗</a></strong></td><td>Wektorowy silnik kartograficzny WebGL2 (tryb klasyczny Nistora, podkład Positron, diagramy i interakcja)</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://docs.protomaps.com/pmtiles/" target="_blank" rel="noopener noreferrer">PMTiles v4 (Protomaps) ↗</a></strong></td><td>Bezserwerowe jednoplikowe archiwum kafli wektorowych przez zapytania HTTP Range (206)</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://geoparquet.org" target="_blank" rel="noopener noreferrer">GeoParquet 1.1</a> + <a href="https://github.com/hyparam/hyparquet" target="_blank" rel="noopener noreferrer">hyparquet ↗</a></strong></td><td>Skompresowany zapis kolumnowy i bezpośrednie dekodowanie WKB 341 miejscowości w przeglądarce</td><td>Apache-2.0 / MIT</td></tr>
      <tr><td><strong><a href="https://www.geopackage.org" target="_blank" rel="noopener noreferrer">OGC GeoPackage (GPKG) ↗</a></strong></td><td>Standardowy kontener geoprzestrzenny SQLite (EPSG:4326) dla systemów Desktop GIS</td><td>OGC Open Standard</td></tr>
      <tr><td><strong><a href="https://github.com/leeoniya/uPlot" target="_blank" rel="noopener noreferrer">uPlot v1.6 ↗</a></strong></td><td>Szybkie interaktywne wykresy Canvas dla dymków, kart miejscowości i porównania powiatów 1900↔1910</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a></strong></td><td>Otwarty wektorowy podkład kartograficzny dla trybu nowoczesnego (OpenMapTiles / OSM)</td><td>MIT / ODbL</td></tr>
      <tr><td><strong><a href="https://vite.dev" target="_blank" rel="noopener noreferrer">Vite v6 ↗</a></strong></td><td>Nowoczesny bundler ESNext i serwer deweloperski</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://gdal.org" target="_blank" rel="noopener noreferrer">GDAL / OGR 3.11</a> i <a href="https://rasterio.readthedocs.io" target="_blank" rel="noopener noreferrer">Rasterio ↗</a></strong></td><td>Georeferencja wielomianowa MGI, reprojekcja rastrów, kafle WebP oraz eksport PMTiles / GPKG</td><td>MIT / BSD</td></tr>
      <tr><td><strong><a href="https://geopandas.org" target="_blank" rel="noopener noreferrer">GeoPandas</a>, <a href="https://shapely.readthedocs.io" target="_blank" rel="noopener noreferrer">Shapely</a>, <a href="https://pyproj4.github.io/pyproj/" target="_blank" rel="noopener noreferrer">PyProj</a>, <a href="https://arrow.apache.org/docs/python/" target="_blank" rel="noopener noreferrer">PyArrow ↗</a></strong></td><td>Transformacje geodezyjne Bessela 1841 (Ferro/Paryż → WGS84), topologia wektorowa i zapis GeoParquet</td><td>BSD / Apache-2.0</td></tr>
      <tr><td><strong><a href="https://scipy.org" target="_blank" rel="noopener noreferrer">SciPy</a>, <a href="https://python-pillow.org" target="_blank" rel="noopener noreferrer">Pillow</a> i <a href="https://pymupdf.readthedocs.io" target="_blank" rel="noopener noreferrer">PyMuPDF ↗</a></strong></td><td>Detekcja siatki, segmentacja barwna/morfologiczna (herb SVG i granice) oraz renderowanie PDF</td><td>BSD / MIT / AGPL</td></tr>
      <tr><td><strong><a href="https://www.docker.com" target="_blank" rel="noopener noreferrer">Docker</a> i <a href="https://nginx.org" target="_blank" rel="noopener noreferrer">Nginx 1.27 Alpine ↗</a></strong></td><td>Wieloetapowa konteneryzacja i statyczny serwer HTTP z obsługą Byte-Range i kompresji</td><td>Apache-2.0 / BSD-2</td></tr>
    </tbody>
  </table>

  <div class="author-credit-box">
    <strong>Autor:</strong>
    <a href="https://www.linkedin.com/in/vasilecraciunescu/" target="_blank" rel="noopener noreferrer">Vasile Crăciunescu ↗</a>
    <span>· Projekt zrealizowany w ramach inicjatywy <a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a> (<a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>)</span>
  </div>
`,

  uk: `
  <p class="repo-banner">
    Цей застосунок є частиною <strong><a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a></strong> — спільного проєкту зі збереження давніх картографічних документів спільноти <a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>.
  </p>

  <h2>1. Як створено застосунок — архітектура та відтворюваний конвеєр даних</h2>
  <p>
    Перетворення двох відсканованих історичних літографій і друкованих статистичних збірників 1907 та 1916 років на безсерверний (<em>zero-backend</em>) інтерактивний картографічний вебзастосунок охопило шість відтворюваних етапів, повністю відкритих у репозиторії GitHub <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">geospatialorg/harta-bucovina-nistor-1910 ↗</a>:
  </p>
  <ol>
    <li>
      <strong>Оцифрування, узгодження та математичний аудит переписів (<a href="${GITHUB_SCRIPTS}/build_1910_census.py" target="_blank" rel="noopener noreferrer"><code>build_1910_census.py</code> ↗</a>):</strong>
      Табличні сторінки з книги І. Е. Тороуціу (1916, с. 61–82 та 121–125) відрендерено за допомогою <code>PyMuPDF</code>, оцифровано в реляційну структуру й автоматично перевірено горизонтальними (по кожній громаді) та вертикальними (по кожному повіту) контрольними сумами, що дозволило виявити і виправити 3 друкарські помилки 1916 р. (зокрема переставлену цифру тисяч у <em>Рогозні</em>). Далі всі 817 первинних записів <em>Gemeindelexikon 1900</em> (громади + фільварки <em>Gutsgebiete</em> включно з <em>Umgangssprache</em> та конфесіями) агреговано і зв’язано 1-до-1 (341/341 = 100%) із номенклатурою 1910 року.
    </li>
    <li>
      <strong>Транскордонна просторова прив’язка та п’ятимовне енциклопедичне збагачення (<a href="${GITHUB_SCRIPTS}/fetch_osm_data.py" target="_blank" rel="noopener noreferrer"><code>fetch_osm_data.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/spatialize_and_enrich.py" target="_blank" rel="noopener noreferrer"><code>spatialize_and_enrich.py</code> ↗</a>):</strong>
      Усі 341 центри поселень геокодовано за вузлами населених пунктів <strong>OpenStreetMap</strong> (через Overpass API) у Чернівецькій області та повітах Сучава і Ботошань, класифіковано за сучасною державною належністю (<code>149 RO</code> / <code>192 UA</code>) і автоматично доповнено через API <strong>Wikidata</strong> та <strong>Вікіпедії (UK / RO / DE / EN / PL)</strong> (оскільки енциклопедичні анотації завантажуються автоматично з відкритих джерел, подекуди можливі окремі неточності).
    </li>
    <li>
      <strong>Габсбурзька геодезія MGI (Ферро / Париж), геоприв’язка та статичні тайли WebP (<a href="${GITHUB_SCRIPTS}/georeference_and_tile.py" target="_blank" rel="noopener noreferrer"><code>georeference_and_tile.py</code> ↗</a>):</strong>
      Перетини градусної сітки (<code>22°30′ … 24°00′ сх. д. Парижа × 47°30′ … 48°30′ пн. ш.</code>) визначено із субпіксельною точністю на обох сканах, трансформовано з австрійського датуму <strong>MGI / Hermannskogel на еліпсоїді Бесселя 1841</strong> (<code>EPSG:4312</code>, де <code>λ<sub>Ферро</sub> = λ<sub>Париж</sub> + 20°00′00″</code>) у <code>EPSG:3857</code> через <code>PyProj</code> і перепроєктовано за допомогою <code>Rasterio / GDAL</code> (поліном 2-го порядку; RMSE ~372–381 м) у локальні піраміди тайлів <code>WebP</code> для рівнів масштабування <code>7–12</code>.
    </li>
    <li>
      <strong>Виділення історичних кордонів і побудова пакетів <code>PMTiles</code>, <code>GeoParquet</code> та <code>GeoPackage</code> (<a href="${GITHUB_SCRIPTS}/extract_boundaries.py" target="_blank" rel="noopener noreferrer"><code>extract_boundaries.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/build_vector_tiles_and_parquet.py" target="_blank" rel="noopener noreferrer"><code>build_vector_tiles_and_parquet.py</code> ↗</a>):</strong>
      Помаранчеву смугу межі Буковини колірно сегментовано в просторі RGB, морфологічно замкнено через <code>SciPy ndimage</code> і топологічно векторизовано у <code>Shapely</code>. Разом із полігонами повітів, історично класифікованою гідрографією OSM (137 річок), залізницями та сучасним державним кордоном Румунія–Україна шари експортовано через <code>GDAL / OGR 3.11</code> у формати <strong>PMTiles v3</strong>, <strong>GeoParquet 1.1</strong> і <strong>GeoPackage (GPKG · EPSG:4326)</strong>.
    </li>
    <li>
      <strong>Векторна реконструкція у <code>MapLibre GL JS</code>, динамічний <code>SVG</code> і графіки <code>uPlot</code> (<a href="${GITHUB_SCRIPTS}/vectorize_coat_of_arms.py" target="_blank" rel="noopener noreferrer"><code>vectorize_coat_of_arms.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/generate_og_preview.py" target="_blank" rel="noopener noreferrer"><code>generate_og_preview.py</code> ↗</a>, <a href="${GITHUB_REPO}/tree/main/src" target="_blank" rel="noopener noreferrer"><code>src/</code> ↗</a>):</strong>
      Герб Герцогства Буковина (голова тура і три шестипроменеві золоті зірки на розсіченому синьо-червоному щиті) векторизовано безпосередньо з літографії за допомогою кривих <em>Чайкіна</em> у масштабовані файли <code>stema-ro.svg</code> і <code>stema-de.svg</code>. У браузері <code>hyparquet</code> декодує бінарний <code>localities.parquet</code>, генератор <code>Canvas 2D</code> (2x DPR) будує 341 секторну діаграму, а <code>ClassicCartographicFrame</code> із частотою 60 FPS відтворює подвійну градусну рамку Ферро/Париж на комп’ютерах, планшетах і смартфонах п’ятьма мовами.
    </li>
    <li>
      <strong>Контейнеризація Docker і CI/CD (<a href="${GITHUB_REPO}/blob/main/Dockerfile" target="_blank" rel="noopener noreferrer"><code>Dockerfile</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/nginx.conf" target="_blank" rel="noopener noreferrer"><code>nginx.conf</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/.github/workflows/ci-cd.yml" target="_blank" rel="noopener noreferrer"><code>ci-cd.yml</code> ↗</a>):</strong>
      Багатоетапна збірка Docker (<code>node:22-alpine</code> + <code>pnpm</code> → <code>nginx:1.27-alpine</code>) із підтримкою <code>Accept-Ranges: bytes</code>, заголовків CORS і спеціальних MIME-типів для запитів HTTP <code>206 Partial Content</code> до <code>PMTiles</code> та <code>GeoParquet</code>, з автоматичним розгортанням через GitHub Actions.
    </li>
  </ol>

  <h2>2. Використані технології з відкритим кодом</h2>
  <table>
    <thead>
      <tr>
        <th>Компонент / Бібліотека</th>
        <th>Роль в архітектурі проєкту</th>
        <th>Ліцензія</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong><a href="https://maplibre.org" target="_blank" rel="noopener noreferrer">MapLibre GL JS v5 ↗</a></strong></td><td>Векторний картографічний рушій WebGL2 (класичний режим Ністора, сучасна основа Positron, діаграми та взаємодія)</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://docs.protomaps.com/pmtiles/" target="_blank" rel="noopener noreferrer">PMTiles v4 (Protomaps) ↗</a></strong></td><td>Безсерверний однофайловий архів векторних тайлів через запити HTTP Range (206)</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://geoparquet.org" target="_blank" rel="noopener noreferrer">GeoParquet 1.1</a> + <a href="https://github.com/hyparam/hyparquet" target="_blank" rel="noopener noreferrer">hyparquet ↗</a></strong></td><td>Стиснене стовпчикове зберігання та пряме декодування WKB 341 населеного пункту у браузері</td><td>Apache-2.0 / MIT</td></tr>
      <tr><td><strong><a href="https://www.geopackage.org" target="_blank" rel="noopener noreferrer">OGC GeoPackage (GPKG) ↗</a></strong></td><td>Стандартизований геопросторовий контейнер SQLite (EPSG:4326) для настільних ГІС</td><td>OGC Open Standard</td></tr>
      <tr><td><strong><a href="https://github.com/leeoniya/uPlot" target="_blank" rel="noopener noreferrer">uPlot v1.6 ↗</a></strong></td><td>Надшвидкі інтерактивні графіки Canvas для підказок, карток поселень і огляду повітів 1900↔1910</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a></strong></td><td>Відкрита векторна картографічна основа для сучасного режиму (схема OpenMapTiles / OSM)</td><td>MIT / ODbL</td></tr>
      <tr><td><strong><a href="https://vite.dev" target="_blank" rel="noopener noreferrer">Vite v6 ↗</a></strong></td><td>Сучасний бандлер ESNext і швидкий сервер розробки</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://gdal.org" target="_blank" rel="noopener noreferrer">GDAL / OGR 3.11</a> та <a href="https://rasterio.readthedocs.io" target="_blank" rel="noopener noreferrer">Rasterio ↗</a></strong></td><td>Поліноміальна геоприв’язка MGI, перепроєктування растрів, тайли WebP та експорт PMTiles / GPKG</td><td>MIT / BSD</td></tr>
      <tr><td><strong><a href="https://geopandas.org" target="_blank" rel="noopener noreferrer">GeoPandas</a>, <a href="https://shapely.readthedocs.io" target="_blank" rel="noopener noreferrer">Shapely</a>, <a href="https://pyproj4.github.io/pyproj/" target="_blank" rel="noopener noreferrer">PyProj</a>, <a href="https://arrow.apache.org/docs/python/" target="_blank" rel="noopener noreferrer">PyArrow ↗</a></strong></td><td>Геодезичні перетворення Бесселя 1841 (Ферро/Париж → WGS84), векторна топологія і GeoParquet</td><td>BSD / Apache-2.0</td></tr>
      <tr><td><strong><a href="https://scipy.org" target="_blank" rel="noopener noreferrer">SciPy</a>, <a href="https://python-pillow.org" target="_blank" rel="noopener noreferrer">Pillow</a> та <a href="https://pymupdf.readthedocs.io" target="_blank" rel="noopener noreferrer">PyMuPDF ↗</a></strong></td><td>Субпіксельне розпізнавання сітки, колірна/морфологічна сегментація (герб SVG і межі) та рендеринг PDF</td><td>BSD / MIT / AGPL</td></tr>
      <tr><td><strong><a href="https://www.docker.com" target="_blank" rel="noopener noreferrer">Docker</a> та <a href="https://nginx.org" target="_blank" rel="noopener noreferrer">Nginx 1.27 Alpine ↗</a></strong></td><td>Багатоетапна контейнеризація та статичний HTTP-сервер із підтримкою Byte-Range і стиснення</td><td>Apache-2.0 / BSD-2</td></tr>
    </tbody>
  </table>

  <div class="author-credit-box">
    <strong>Автор:</strong>
    <a href="https://www.linkedin.com/in/vasilecraciunescu/" target="_blank" rel="noopener noreferrer">Vasile Crăciunescu ↗</a>
    <span>· Створено в межах ініціативи <a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a> (<a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>)</span>
  </div>
`,

  hu: `
  <p class="repo-banner">
    Ez az alkalmazás az <strong><a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a></strong> — a régi térképészeti dokumentumok megőrzését célzó közösségi projekt — részeként készült a <a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a> keretében.
  </p>

  <h2>1. Hogyan készült az alkalmazás — architektúra és reprodukálható feldolgozási folyamat</h2>
  <p>
    A két szkennelt történeti kőnyomat, valamint az 1907-es és 1916-os nyomtatott népszámlálási kötetek szerver nélküli (<em>zero-backend</em>) interaktív webes térképalkalmazássá alakítása hat reprodukálható lépésben történt, amelyek teljes egészében elérhetők a <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">geospatialorg/harta-bucovina-nistor-1910 ↗</a> GitHub-tárhelyen:
  </p>
  <ol>
    <li>
      <strong>A népszámlálások digitalizálása, összekapcsolása és matematikai ellenőrzése (<a href="${GITHUB_SCRIPTS}/build_1910_census.py" target="_blank" rel="noopener noreferrer"><code>build_1910_census.py</code> ↗</a>):</strong>
      I. E. Torouțiu 1916-os kötetének táblázatos oldalait (61–82. és 121–125. o.) <code>PyMuPDF</code> segítségével rendereltük, relációs adatbázisba rendeztük, majd automatikus vízszintes (községenkénti) és függőleges (járásonkénti) ellenőrzőösszegekkel vizsgáltuk, kiszűrve és javítva 3 darab 1916-os nyomdai szedési hibát (köztük <em>Rohozna</em> felcserélt ezres számjegyét). Ezt követően az 1900-as <em>Gemeindelexikon</em> mind a 817 tételét (községek + <em>Gutsgebiete</em> uradalmak, beleértve az <em>Umgangssprache</em> és a felekezeti adatokat) 1:1 arányban (341/341 = 100%) összekapcsoltuk az 1910-es településjegyzékkel.
    </li>
    <li>
      <strong>Határon átnyúló térbeli azonosítás és hatnyelvű enciklopédikus bővítés (<a href="${GITHUB_SCRIPTS}/fetch_osm_data.py" target="_blank" rel="noopener noreferrer"><code>fetch_osm_data.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/spatialize_and_enrich.py" target="_blank" rel="noopener noreferrer"><code>spatialize_and_enrich.py</code> ↗</a>):</strong>
      Mind a 341 településmagot az <strong>OpenStreetMap</strong> településpontjai alapján geokódoltuk (Overpass API) Suceava és Botoșani megyében, valamint a Csernyivci területen, mai állami hovatartozás szerint besorolva (<code>149 RO</code> / <code>192 UA</code>) és automatikusan kiegészítve a <strong>Wikidata</strong> és a <strong>Wikipédia (RO / DE / EN / PL / UK / HU)</strong> API-k segítségével (mivel a leírások automatikusan származnak nyílt forrásokból, esetenként kisebb pontatlanságok előfordulhatnak).
    </li>
    <li>
      <strong>Habsburg MGI geodézia (Ferro / Párizs), georeferálás és statikus WebP csempék (<a href="${GITHUB_SCRIPTS}/georeference_and_tile.py" target="_blank" rel="noopener noreferrer"><code>georeference_and_tile.py</code> ↗</a>):</strong>
      A fokhálózati metszéspontokat (<code>22°30′ … 24°00′ K Párizs × 47°30′ … 48°30′ É</code>) szubpixeles pontossággal detektáltuk mindkét eredeti szelvényen, az osztrák <strong>MGI / Hermannskogel dátumból (Bessel 1841 ellipszoid, <code>EPSG:4312</code>, ahol <code>λ<sub>Ferro</sub> = λ<sub>Párizs</sub> + 20°00′00″</code>)</strong> <code>PyProj</code> segítségével <code>EPSG:3857</code>-be transzformáltuk, majd <code>Rasterio / GDAL</code> másodfokú polinommal (affin RMSE ~372–381 m) helyi <code>WebP</code> csempepiramisokká alakítottuk (<code>7–12</code> zoomszintek).
    </li>
    <li>
      <strong>Történeti határok kinyerése és <code>PMTiles</code>, <code>GeoParquet</code>, <code>GeoPackage</code> előállítása (<a href="${GITHUB_SCRIPTS}/extract_boundaries.py" target="_blank" rel="noopener noreferrer"><code>extract_boundaries.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/build_vector_tiles_and_parquet.py" target="_blank" rel="noopener noreferrer"><code>build_vector_tiles_and_parquet.py</code> ↗</a>):</strong>
      Bukovina narancssárga határsávját RGB színtérben szegmentáltuk, <code>SciPy ndimage</code> morfológiai zárással tisztítottuk és <code>Shapely</code>-vel topológiailag vektorizáltuk. A járási poligonokkal, a 137 egyesített OSM vízfolyással, a vasúthálózattal és a mai Románia–Ukrajna államhatárral együtt mindent <code>GDAL / OGR 3.11</code> segítségével exportáltunk <strong>PMTiles v3</strong>, <strong>GeoParquet 1.1</strong> és <strong>GeoPackage (GPKG · EPSG:4326)</strong> formátumba.
    </li>
    <li>
      <strong>Vektoros rekonstrukció <code>MapLibre GL JS</code>-ben, dinamikus <code>SVG</code> és <code>uPlot</code> grafikonok (<a href="${GITHUB_SCRIPTS}/vectorize_coat_of_arms.py" target="_blank" rel="noopener noreferrer"><code>vectorize_coat_of_arms.py</code> ↗</a>, <a href="${GITHUB_SCRIPTS}/generate_og_preview.py" target="_blank" rel="noopener noreferrer"><code>generate_og_preview.py</code> ↗</a>, <a href="${GITHUB_REPO}/tree/main/src" target="_blank" rel="noopener noreferrer"><code>src/</code> ↗</a>):</strong>
      Bukovina címerét (az őstulokfejet és a három hatágú aranycsillagot a kék–vörös hasított pajzson) közvetlenül a litográfiából vektorizáltuk <em>Chaikin</em>-görbékkel tiszta SVG fájlokká (<code>stema-ro.svg</code>, <code>stema-de.svg</code>). A böngészőben a <code>hyparquet</code> közvetlenül olvassa a bináris <code>localities.parquet</code> fájlt, a Retina <code>Canvas 2D</code> motor kirajzolja a 341 arányos kördiagramot, a <code>ClassicCartographicFrame</code> pedig 60 FPS sebességgel vetíti a kettős Ferro/Párizs fokhálózati keretet asztali gépen, táblagépen és okostelefonon, hat nyelven.
    </li>
    <li>
      <strong>Docker konténerizáció és CI/CD (<a href="${GITHUB_REPO}/blob/main/Dockerfile" target="_blank" rel="noopener noreferrer"><code>Dockerfile</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/nginx.conf" target="_blank" rel="noopener noreferrer"><code>nginx.conf</code> ↗</a>, <a href="${GITHUB_REPO}/blob/main/.github/workflows/ci-cd.yml" target="_blank" rel="noopener noreferrer"><code>ci-cd.yml</code> ↗</a>):</strong>
      Többlépcsős Docker build (<code>node:22-alpine</code> + <code>pnpm</code> → <code>nginx:1.27-alpine</code>) <code>Accept-Ranges: bytes</code>, CORS fejlécek és dedikált MIME-típusok beállításával a <code>PMTiles</code> és <code>GeoParquet</code> HTTP <code>206 Partial Content</code> kiszolgálásához, automatikus GitHub Actions közzététellel.
    </li>
  </ol>

  <h2>2. Felhasznált nyílt forráskódú technológiák</h2>
  <table>
    <thead>
      <tr>
        <th>Komponens / Könyvtár</th>
        <th>Szerep a rendszerarchitektúrában</th>
        <th>Licenc</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong><a href="https://maplibre.org" target="_blank" rel="noopener noreferrer">MapLibre GL JS v5 ↗</a></strong></td><td>WebGL2 vektoros térképmotor (Klasszikus Nistor-mód, Modern Positron alaptérkép, diagramok és interakció)</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://docs.protomaps.com/pmtiles/" target="_blank" rel="noopener noreferrer">PMTiles v4 (Protomaps) ↗</a></strong></td><td>Szerver nélküli egyfájlos vektorcsempe-archívum HTTP Range (206) kéréseken keresztül</td><td>BSD-3-Clause</td></tr>
      <tr><td><strong><a href="https://geoparquet.org" target="_blank" rel="noopener noreferrer">GeoParquet 1.1</a> + <a href="https://github.com/hyparam/hyparquet" target="_blank" rel="noopener noreferrer">hyparquet ↗</a></strong></td><td>Tömörített oszlopos tárolás és a 341 település közvetlen böngészőbeli WKB dekódolása</td><td>Apache-2.0 / MIT</td></tr>
      <tr><td><strong><a href="https://www.geopackage.org" target="_blank" rel="noopener noreferrer">OGC GeoPackage (GPKG) ↗</a></strong></td><td>Szabványos SQLite térinformatikai konténer (EPSG:4326) asztali GIS szoftverekhez</td><td>OGC Open Standard</td></tr>
      <tr><td><strong><a href="https://github.com/leeoniya/uPlot" target="_blank" rel="noopener noreferrer">uPlot v1.6 ↗</a></strong></td><td>Ultragyors interaktív Canvas grafikonok a lebegő kártyákhoz, adatlapokhoz és az 1900↔1910-es összesítéshez</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron) ↗</a></strong></td><td>Nyílt vektoros alaptérkép a Modern módhoz (OpenMapTiles / OpenStreetMap séma)</td><td>MIT / ODbL</td></tr>
      <tr><td><strong><a href="https://vite.dev" target="_blank" rel="noopener noreferrer">Vite v6 ↗</a></strong></td><td>Modern ESNext bundler és fejlesztői szerver</td><td>MIT</td></tr>
      <tr><td><strong><a href="https://gdal.org" target="_blank" rel="noopener noreferrer">GDAL / OGR 3.11</a> és <a href="https://rasterio.readthedocs.io" target="_blank" rel="noopener noreferrer">Rasterio ↗</a></strong></td><td>Polinomiális MGI georeferálás, rasztertranszformáció, WebP csempék és PMTiles / GPKG export</td><td>MIT / BSD</td></tr>
      <tr><td><strong><a href="https://geopandas.org" target="_blank" rel="noopener noreferrer">GeoPandas</a>, <a href="https://shapely.readthedocs.io" target="_blank" rel="noopener noreferrer">Shapely</a>, <a href="https://pyproj4.github.io/pyproj/" target="_blank" rel="noopener noreferrer">PyProj</a>, <a href="https://arrow.apache.org/docs/python/" target="_blank" rel="noopener noreferrer">PyArrow ↗</a></strong></td><td>Bessel 1841 geodéziai transzformációk (Ferro/Párizs → WGS84), vektortopológia és GeoParquet írás</td><td>BSD / Apache-2.0</td></tr>
      <tr><td><strong><a href="https://scipy.org" target="_blank" rel="noopener noreferrer">SciPy</a>, <a href="https://python-pillow.org" target="_blank" rel="noopener noreferrer">Pillow</a> és <a href="https://pymupdf.readthedocs.io" target="_blank" rel="noopener noreferrer">PyMuPDF ↗</a></strong></td><td>Szubpixeles rácsdetektálás, szín- és morfológiai szegmentálás (SVG címer és határok) és PDF renderelés</td><td>BSD / MIT / AGPL</td></tr>
      <tr><td><strong><a href="https://www.docker.com" target="_blank" rel="noopener noreferrer">Docker</a> és <a href="https://nginx.org" target="_blank" rel="noopener noreferrer">Nginx 1.27 Alpine ↗</a></strong></td><td>Reprodukálható többlépcsős konténerizáció és statikus HTTP-szerver Byte-Range támogatással</td><td>Apache-2.0 / BSD-2</td></tr>
    </tbody>
  </table>

  <div class="author-credit-box">
    <strong>Szerző:</strong>
    <a href="https://www.linkedin.com/in/vasilecraciunescu/" target="_blank" rel="noopener noreferrer">Vasile Crăciunescu ↗</a>
    <span>· Készült az <a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a> kezdeményezés keretében (<a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>)</span>
  </div>
`,

  he: `
  <p class="repo-banner">
    יישום זה הוא חלק מפרויקט <strong><a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a></strong> — המיזם השיתופי לשימור ולהנגשה דיגיטלית של מסמכים קרטוגרפיים היסטוריים ביוזמת קהילת <a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>.
  </p>

  <h2>1. כיצד נבנה היישום — ארכיטקטורה וצנרת עיבוד נתונים ניתנת לשחזור</h2>
  <p>
    הפיכת שתי הליטוגרפיות ההיסטוריות הסרוקות וספרי המפקדים המודפסים משנות 1907 ו־1916 ליישום רשת קרטוגרפי אינטראקטיבי ללא שרת צד־שרת (<em>zero-backend</em>) התבצעה בשישה שלבים מתועדים וניתנים לשחזור מלא במאגר הקוד הפתוח ב־GitHub <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">geospatialorg/harta-bucovina-nistor-1910 ↗</bdi></a>:
  </p>
  <ol>
    <li>
      <strong>דיגיטציה, הצלבה וביקורת מתמטית של המפקדים (<a href="${GITHUB_SCRIPTS}/build_1910_census.py" target="_blank" rel="noopener noreferrer"><bdi dir="ltr"><code>build_1910_census.py</code> ↗</bdi></a>):</strong>
      העמודים הטבלאיים מתוך ספרו של א׳ א׳ טורואוציו (1916, עמ׳ 61–82 ו־121–125) עובדו באמצעות <code>PyMuPDF</code>, הומרו למסד נתונים יחסי ונבדקו אוטומטית באמצעות סכומי ביקורת אופקיים (לכל רשות מקומית) ואנכיים (לכל אחת מ־12 היחידות המנהליות), תוך איתור ותיקון של 3 שגיאות סדר דפוס משנת 1916 (ובראשן שיכול ספרת האלפים ב<em>רוהוזנה</em>). לאחר מכן קושרו כל 817 הרשומות מן ה־<em>Gemeindelexikon 1900</em> (מועצות + אחוזות <em>Gutsgebiete</em>, לרבות שפת הדיבור הרשמית והדתות) בהתאמה חד־ערכית (<bdi dir="ltr">341/341 = 100%</bdi>) לרשימת היישובים של 1910.
    </li>
    <li>
      <strong>עיגון גאוגרפי חוצה־גבולות והעשרה אנציקלופדית בשבע שפות (<a href="${GITHUB_SCRIPTS}/fetch_osm_data.py" target="_blank" rel="noopener noreferrer"><bdi dir="ltr"><code>fetch_osm_data.py</code> ↗</bdi></a>, <a href="${GITHUB_SCRIPTS}/spatialize_and_enrich.py" target="_blank" rel="noopener noreferrer"><bdi dir="ltr"><code>spatialize_and_enrich.py</code> ↗</bdi></a>):</strong>
      כל 341 גרעיני היישובים אותרו מול צומתי יישובים מ־<strong>OpenStreetMap</strong> (באמצעות Overpass API) במחוזות סוצ׳אווה ובוטושאן ברומניה ובמחוז צ׳רנוביץ באוקראינה, סווגו לפי מדינה נוכחית (<bdi dir="ltr"><code>149 RO</code> / <code>192 UA</code></bdi>) והועשרו אוטומטית דרך ממשקי <strong>Wikidata</strong> ו־<strong>ויקיפדיה (עברית / רומנית / גרמנית / אנגלית / פולנית / אוקראינית / הונגרית)</strong> (מאחר שהתקצירים נשלפים אוטומטית ממקורות פתוחים, ייתכנו לעיתים אי־דיוקים קלים).
    </li>
    <li>
      <strong>גאודזיה הבסבורגית MGI (פרו / פריז), עיגון מרחבי ואריחי WebP סטטיים (<a href="${GITHUB_SCRIPTS}/georeference_and_tile.py" target="_blank" rel="noopener noreferrer"><bdi dir="ltr"><code>georeference_and_tile.py</code> ↗</bdi></a>):</strong>
      צומתי רשת המעלות (<bdi dir="ltr"><code>22°30′ … 24°00′ E Paris × 47°30′ … 48°30′ N</code></bdi>) זוהו בדיוק תת־פיקסלי על שתי הסריקות המקוריות, הומרו מן הדאטום האוסטרי <strong>MGI / Hermannskogel על אליפסואיד בסל 1841</strong> (<bdi dir="ltr"><code>EPSG:4312</code></bdi>, שבו <bdi dir="ltr"><code>λ<sub>Ferro</sub> = λ<sub>Paris</sub> + 20°00′00″</code></bdi>) אל <bdi dir="ltr"><code>EPSG:3857</code></bdi> באמצעות <code>PyProj</code>, ועוותו מרחבית ב־<code>Rasterio / GDAL</code> (פולינום ממעלה שנייה לפיצוי עיוותי הנייר הליטוגרפי; RMSE אפיני ~372–381 מ׳) לפירמידות מקומיות של אריחי <code>WebP</code> לרמות תקריב <bdi dir="ltr"><code>7–12</code></bdi>.
    </li>
    <li>
      <strong>חילוץ גבולות היסטוריים ויצירת חבילות <code>PMTiles</code>, <code>GeoParquet</code> ו־<code>GeoPackage</code> (<a href="${GITHUB_SCRIPTS}/extract_boundaries.py" target="_blank" rel="noopener noreferrer"><bdi dir="ltr"><code>extract_boundaries.py</code> ↗</bdi></a>, <a href="${GITHUB_SCRIPTS}/build_vector_tiles_and_parquet.py" target="_blank" rel="noopener noreferrer"><bdi dir="ltr"><code>build_vector_tiles_and_parquet.py</code> ↗</bdi></a>):</strong>
      רצועת הגבול הכתומה של בוקובינה בודדה במרחב הצבע RGB, נסגרה מורפולוגית עם <code>SciPy ndimage</code> ועברה וקטוריזציה טופולוגית ב־<code>Shapely</code>. יחד עם פוליגוני הנפות, 137 עורקי המים של OSM, מסילות הברזל והגבול הנוכחי רומניה–אוקראינה יוצאו כל השכבות באמצעות <bdi dir="ltr"><code>GDAL / OGR 3.11</code></bdi> לפורמטים <strong>PMTiles v3</strong>, <strong>GeoParquet 1.1</strong> ו־<strong>GeoPackage (<bdi dir="ltr">GPKG · EPSG:4326</bdi>)</strong>.
    </li>
    <li>
      <strong>שחזור וקטורי ב־<code>MapLibre GL JS</code>, תמיכת RTL מלאה לעברית ותרשימי <code>uPlot</code> (<a href="${GITHUB_SCRIPTS}/vectorize_coat_of_arms.py" target="_blank" rel="noopener noreferrer"><bdi dir="ltr"><code>vectorize_coat_of_arms.py</code> ↗</bdi></a>, <a href="${GITHUB_REPO}/tree/main/src" target="_blank" rel="noopener noreferrer"><bdi dir="ltr"><code>src/</code> ↗</bdi></a>):</strong>
      סמל דוכסות בוקובינה (ראש שור הבר ושלושת הכוכבים המשושיים על מגן חצוי כחול–אדום) עבר וקטוריזציה ישירות מן הליטוגרפיה באמצעות עקומות <em>Chaikin</em> לקובצי SVG טהורים (<code>stema-ro.svg</code> ו־<code>stema-de.svg</code>). בדפדפן מפענחת <code>hyparquet</code> ישירות את <code>localities.parquet</code>, מנוע <code>Canvas 2D</code> ברזולוציית Retina מצייר את 341 תרשימי העוגה, תוסף <code>mapbox-gl-rtl-text</code> מאפשר רינדור דו־כיווני מדויק של כתב עברי על גבי WebGL2, וממשק מותאם תומך במחשב שולחני, טאבלט וטלפון נייד בשבע שפות (לרבות מצב RTL מלא בעברית).
    </li>
    <li>
      <strong>מכולות Docker ופריסה רציפה CI/CD (<a href="${GITHUB_REPO}/blob/main/Dockerfile" target="_blank" rel="noopener noreferrer"><bdi dir="ltr"><code>Dockerfile</code> ↗</bdi></a>, <a href="${GITHUB_REPO}/blob/main/nginx.conf" target="_blank" rel="noopener noreferrer"><bdi dir="ltr"><code>nginx.conf</code> ↗</bdi></a>, <a href="${GITHUB_REPO}/blob/main/.github/workflows/ci-cd.yml" target="_blank" rel="noopener noreferrer"><bdi dir="ltr"><code>ci-cd.yml</code> ↗</bdi></a>):</strong>
      בניית Docker רב־שלבית (<bdi dir="ltr"><code>node:22-alpine</code> + <code>pnpm</code> → <code>nginx:1.27-alpine</code></bdi>) המוגדרת עם <code>Accept-Ranges: bytes</code>, כותרות CORS וסוגי MIME ייעודיים להגשת בקשות HTTP <code>206 Partial Content</code> עבור <code>PMTiles</code> ו־<code>GeoParquet</code>, עם פרסום אוטומטי באמצעות GitHub Actions.
    </li>
  </ol>

  <h2>2. טכנולוגיות קוד פתוח שבשימוש</h2>
  <table>
    <thead>
      <tr>
        <th>רכיב / ספרייה</th>
        <th>תפקיד בארכיטקטורת הפרויקט</th>
        <th>רישיון</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong><a href="https://maplibre.org" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">MapLibre GL JS v5 ↗</bdi></a></strong></td><td>מנוע קרטוגרפי וקטורי WebGL2 (מצב ניסטור קלאסי, מפת רקע Positron, תרשימי עוגה ותמיכת טקסט RTL בעברית)</td><td><bdi dir="ltr">BSD-3-Clause</bdi></td></tr>
      <tr><td><strong><a href="https://docs.protomaps.com/pmtiles/" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">PMTiles v4 (Protomaps) ↗</bdi></a></strong></td><td>ארכיון אריחים וקטוריים בקובץ יחיד המוגש ללא שרת באמצעות בקשות HTTP Range (206)</td><td><bdi dir="ltr">BSD-3-Clause</bdi></td></tr>
      <tr><td><strong><a href="https://geoparquet.org" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">GeoParquet 1.1</bdi></a> + <a href="https://github.com/hyparam/hyparquet" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">hyparquet ↗</bdi></a></strong></td><td>אחסון עמודתי דחוס ופענוח ישיר בדפדפן של גאומטריית WKB עבור 341 היישובים</td><td><bdi dir="ltr">Apache-2.0 / MIT</bdi></td></tr>
      <tr><td><strong><a href="https://www.geopackage.org" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">OGC GeoPackage (GPKG) ↗</bdi></a></strong></td><td>מכל גאוגרפי תקני מבוסס SQLite (<bdi dir="ltr">EPSG:4326</bdi>) לתאימות מלאה עם מערכות ממ״ג שולחניות</td><td><bdi dir="ltr">OGC Open Standard</bdi></td></tr>
      <tr><td><strong><a href="https://github.com/leeoniya/uPlot" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">uPlot v1.6 ↗</bdi></a></strong></td><td>תרשימי Canvas אינטראקטיביים מהירים לכרטיסי ריחוף, כרטיסי יישוב והשוואת נפות 1900↔1910</td><td><bdi dir="ltr">MIT</bdi></td></tr>
      <tr><td><strong><a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">OpenFreeMap (Positron) ↗</bdi></a></strong></td><td>מפת בסיס וקטורית פתוחה למצב המודרני (סכמת OpenMapTiles / OpenStreetMap)</td><td><bdi dir="ltr">MIT / ODbL</bdi></td></tr>
      <tr><td><strong><a href="https://vite.dev" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">Vite v6 ↗</bdi></a></strong></td><td>אורז מודולים מודרני (ESNext) ושרת פיתוח מהיר</td><td><bdi dir="ltr">MIT</bdi></td></tr>
      <tr><td><strong><a href="https://gdal.org" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">GDAL / OGR 3.11</bdi></a> &amp; <a href="https://rasterio.readthedocs.io" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">Rasterio ↗</bdi></a></strong></td><td>עיגון מרחבי פולינומי MGI, התמרת רסטר, יצירת אריחי WebP וייצוא PMTiles / GPKG</td><td><bdi dir="ltr">MIT / BSD</bdi></td></tr>
      <tr><td><strong><a href="https://geopandas.org" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">GeoPandas</bdi></a>, <a href="https://shapely.readthedocs.io" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">Shapely</bdi></a>, <a href="https://pyproj4.github.io/pyproj/" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">PyProj</bdi></a>, <a href="https://arrow.apache.org/docs/python/" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">PyArrow ↗</bdi></a></strong></td><td>התמרות גאודזיות בסל 1841 (פרו/פריז ← WGS84), טופולוגיה וקטורית וכתיבת GeoParquet</td><td><bdi dir="ltr">BSD / Apache-2.0</bdi></td></tr>
      <tr><td><strong><a href="https://scipy.org" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">SciPy</bdi></a>, <a href="https://python-pillow.org" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">Pillow</bdi></a> &amp; <a href="https://pymupdf.readthedocs.io" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">PyMuPDF ↗</bdi></a></strong></td><td>זיהוי תת־פיקסלי של רשת המעלות, פילוח צבע/מורפולוגיה (סמל SVG וגבולות) ורינדור PDF</td><td><bdi dir="ltr">BSD / MIT / AGPL</bdi></td></tr>
      <tr><td><strong><a href="https://www.docker.com" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">Docker</bdi></a> &amp; <a href="https://nginx.org" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">Nginx 1.27 Alpine ↗</bdi></a></strong></td><td>בניית מכולות רב־שלבית ושרת HTTP סטטי עם תמיכת Byte-Range ודחיסה</td><td><bdi dir="ltr">Apache-2.0 / BSD-2</bdi></td></tr>
    </tbody>
  </table>

  <div class="author-credit-box">
    <strong>מחבר:</strong>
    <a href="https://www.linkedin.com/in/vasilecraciunescu/" target="_blank" rel="noopener noreferrer">Vasile Crăciunescu ↗</a>
    <span>· נבנה במסגרת מיזם <a href="https://geo-spatial.org/initiative/eharta" target="_blank" rel="noopener noreferrer">eHarta ↗</a> (<a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a>)</span>
  </div>
`,
};

export const STUDY_HTML = STUDY_HTML_BY_LANG.ro;
export const DATA_HTML = DATA_HTML_BY_LANG.ro;
export const IMPLEMENTATION_HTML = IMPLEMENTATION_HTML_BY_LANG.ro;
