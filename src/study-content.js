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
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, k. k. Hof- und Staatsdruckerei, Wien — set de date tabularizat prin <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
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
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, k. k. Hof- und Staatsdruckerei, Wien — tabellarischer Datensatz über <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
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
    <li><strong>k. k. Statistische Zentralkommission</strong> (1907), <em>Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder (31. Dez. 1900), XIII: Bukowina</em>, Vienna — tabular dataset via <a href="https://europeanpeoplesatlas.org/sources" target="_blank" rel="noopener noreferrer">European Peoples Atlas ↗</a></li>
    <li><strong>Spânu, Alin; Șperlea, Florin (eds.)</strong> (2015), <em>Românii în „Marele Război”. Anul 1915. Documente, impresii, mărturii</em>, Editura Militară / ISPAIM, Bucharest, Doc. 87 (pp. 205–211, note 226, p. 208, after <strong>Radu R. Rosetti</strong>, <em>Mărturisiri 1914–1919</em>) — <a href="https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf" target="_blank" rel="noopener noreferrer">ISPAIM Digital Library ↗</a></li>
    <li><strong>Nistor, Ion I.</strong> (1915), <em>Românii și rutenii în Bucovina. Studiu istoric și statistic</em>, Romanian Academy, Bucharest; <strong>idem</strong> (1918), <em>Der nationale Kampf in der Bukowina. Mit einer ethnographischen Karte der Bukowina</em>, Carol Göbl – I. St. Rasidescu, Bucharest.</li>
    <li><strong>Kaindl, Raimund Friedrich</strong> (1894), <em>Die Huzulen</em>, Vienna; <strong>idem</strong> (1915), "Das Ansiedlungswesen in der Bukowina", in <em>Petermanns Geographische Mitteilungen</em>, vol. 61, Gotha.</li>
    <li><strong>Brix, Emil</strong> (1982), <em>Die Umgangssprachen in Altösterreich zwischen Agitation und Assimilation (1880–1910)</em>, Böhlau, Vienna–Cologne–Graz.</li>
    <li><strong>Ungureanu, Constantin</strong> (2003), <em>Bucovina în perioada stăpânirii austriece (1774–1918)</em>, Chișinău; <strong>Iacobescu, Mihai</strong> (1993), <em>Din istoria Bucovinei, vol. I (1774–1862)</em>, Romanian Academy Publishing House, Bucharest.</li>
    <li><strong>Open Geospatial, Encyclopedic & Iconographic Data:</strong> <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap Contributors (ODbL) ↗</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap (Positron style) ↗</a> · <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata ↗</a> · <a href="https://en.wikipedia.org" target="_blank" rel="noopener noreferrer">Wikipedia (EN / DE / RO) ↗</a> · Ion I. Nistor portrait: <a href="https://commons.wikimedia.org/wiki/File:Ion_Nistor_Luceaferul_Apr_1914.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons (Luceafărul, April 1914) ↗</a>.</li>
  </ol>
`,
};

export const DATA_HTML_BY_LANG = {
  ro: `
  <h2>Descărcare date deschise (CSV, GeoPackage EPSG:4326, GeoParquet, PMTiles, GeoJSON)</h2>
  <p>
    Toate seturile de date statistice (recensămintele din 1900 și 1910) și straturile geospațiale reconstituite în cadrul proiectului sunt publicate sub licență deschisă, gata de utilizare în <code>QGIS</code>, <code>ArcGIS</code>, <code>PostGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code> sau <code>R</code>.
  </p>

  <h3>1. Date statistice tabulare (CSV · UTF-8)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv">CSV · Unificat</span>
      <strong>Tabel comparativ 1900 ↔ 1910 (341 localități)</strong>
      <span>Toate seriile etnice Nistor, Umgangssprache 1900, confesiuni, coordonate WGS84, RO/UA azi, Wikidata &amp; Wikipedia (~280 KB)</span>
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
    Sämtliche im Rahmen dieses Projekts digitalisierten Volkszählungsdaten (1900 und 1910) sowie die rekonstruierten Vektorebenen stehen unter offener Lizenz zur direkten Nutzung in <code>QGIS</code>, <code>ArcGIS</code>, <code>PostGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code> oder <code>R</code> bereit.
  </p>

  <h3>1. Statistische Tabellendaten (CSV · UTF-8)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv">CSV · Vereinigt</span>
      <strong>Vergleichstabelle 1900 ↔ 1910 (341 Ortschaften)</strong>
      <span>Alle ethnischen Reihen nach Nistor, Umgangssprache 1900, Konfessionen, WGS84-Koordinaten, heutiger Staat RO/UA, Wikidata &amp; Wikipedia (~280 KB)</span>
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
    All statistical datasets (1900 and 1910 censuses) and geospatial layers reconstructed in this project are released as open data, ready for immediate use in <code>QGIS</code>, <code>ArcGIS</code>, <code>PostGIS</code>, <code>DuckDB</code>, <code>Python / GeoPandas</code>, or <code>R</code>.
  </p>

  <h3>1. Tabular Census Datasets (CSV · UTF-8)</h3>
  <div class="download-cards-grid">
    <a class="download-card" href="./data/bukovina-1900-1910-unificat.csv" download="bukovina-1900-1910-unificat.csv">
      <span class="dl-badge dl-csv">CSV · Unified</span>
      <strong>Comparative Table 1900 ↔ 1910 (341 localities)</strong>
      <span>All Nistor ethnic series, 1900 Umgangssprache, confessions, WGS84 coordinates, present-day RO/UA status, Wikidata &amp; Wikipedia (~280 KB)</span>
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
};

export const IMPLEMENTATION_HTML_BY_LANG = {
  ro: `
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
    <span>· Proiect realizat pentru <a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a></span>
  </div>
`,

  de: `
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
    <span>· Projekt realisiert für <a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a></span>
  </div>
`,

  en: `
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
    <span>· Built for <a href="https://geo-spatial.org" target="_blank" rel="noopener noreferrer">geo-spatial.org ↗</a></span>
  </div>
`,
};

export const STUDY_HTML = STUDY_HTML_BY_LANG.ro;
export const DATA_HTML = DATA_HTML_BY_LANG.ro;
export const IMPLEMENTATION_HTML = IMPLEMENTATION_HTML_BY_LANG.ro;
