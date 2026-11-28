# Harta etnografică a Bucovinei (1910) de Ion I. Nistor — reconstituire vectorială interactivă, analiză cartografică și istoria unei hărți oprite de la tipar în mai 1915

**Proiect cartografic special dedicat Zilei Bucovinei (28 noiembrie) · geo-spatial.org**

---

## Rezumat

La 28 noiembrie se împlinesc mai bine de un secol de la Congresul General al Bucovinei din Sala Sinodală a Palatului Mitropolitan din Cernăuți (15/28 noiembrie 1918), moment al cărui Act al Unirii a fost redactat chiar de istoricul **Ion I. Nistor** (1876–1962). Cu trei ani înaintea acelui eveniment, în primăvara anului 1915, Nistor — refugiat la București și proaspăt ales membru titular al Academiei Române — a întocmit una dintre cele mai expresive și mai riguroase sinteze cartografice ale spațiului central-est-european de la începutul secolului al XX-lea: ***Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910*** (litografiată la București în atelierul *Carol Göbl – I. St. Rasidescu*, la scara `1:300.000` în limba română și, ulterior, la scara `1:350.000` în limba germană).

Acest articol însoțește publicarea pe **geo-spatial.org** a unei ediții digitale interactive, integral vectoriale și deschise, a hărții lui Ion I. Nistor, dublată de restituirea completă la nivel de localitate a ultimelor două recensăminte imperiale austriece din Ducatul Bucovinei (**31 decembrie 1900** și **31 decembrie 1910**, pentru toate cele **341 de unități administrativ-statistice**). Proiectul îmbină cercetarea de arhivă și critica izvoarelor istorice — inclusiv reconstituirea episodului puțin cunoscut din **9/22 mai 1915**, când Marele Stat Major român a oprit publicarea hărții sub egida Academiei Române pe motiv că ar fi fost *„favorabilă tezei rusești”* — cu o arhitectură web-cartografică de ultimă generație (`MapLibre GL JS`, `PMTiles`, `GeoParquet`, `uPlot`, tile-uri statice georeferențiate și reconstrucție vectorială dinamică în `SVG` a cadrului geodezic dublu Ferro/Paris, a stemei și a legendei originale).

---

## 1. Contextul istoric al Bucovinei la 1910: modernitate habsburgică, pluralism etnic și competiție statistică

Anexată de Monarhia Habsburgică în 1774–1775 din nord-vestul Principatului Moldovei, administrată timp de peste șase decenii ca cerc al Galiției (*Kreis Bukowina*, 1786–1849) și ridicată prin Constituția din martie 1849 la rangul de țară autonomă a Coroanei (*Herzogtum Bukowina* — Ducatul Bucovinei, cu o suprafață de $10.441\text{ km}^2$), Bucovina devenise până la începutul secolului al XX-lea cel mai complex laborator multietnic și multiconfesional al Cisleithaniei. Nicio altă provincie a părții austriece a Dublei Monarhii nu reunea, pe un spațiu atât de restrâns și fără ca vreun grup să dețină majoritatea absolută (50%), opt comunități etno-confesionale distincte: **români**, **ruteni (ucraineni)**, **huțani (huțuli)**, **evrei**, **germani** (șvabi bănățeni/palatini, țipțeri din Spiš, coloniști boemi din Pădurea Boemiei și funcționari austrieci), **poloni** (inclusiv munteni *górali* din Čadca colonizați la Tereblecea, Hliboca, Panka sau Solonețu Nou), **maghiari (secui din Bucovina)** în celebra pentapolă de pe valea Sucevei (*Hadikfalva / Dornești*, *Istensegíts / Țibeni*, *Fogadjisten / Iacobești*, *Józseffalva / Vornicenii Mari*, *Andrásfalva / Măneuți*) și **ruși lipoveni** (credincioși de rit vechi stabiliți după 1775 la *Fântâna Albă* — sediul mitropoliei lor din 1846 —, *Climăuți*, *Lipoveni-Suceava* și *Mihodra*).

Echilibrul politic fragil al provinciei tocmai cunoscuse, în anii **1909–1910**, celebrul **Compromis bucovinean** (*Bukowiner Ausgleich*), un sistem inovator de curii naționale și registre electorale separate (*nationale Kataster*) pentru Dieta din Cernăuți, negociat de lideri precum Aurel Onciul, Nicolae Wassilko, Benno Straucher, Stephan Smal-Stocki și Iancu Flondor. Tocmai pentru că mandatele parlamentare, bugetele școlare, catedrele de la Universitatea „Franz Joseph” din Cernăuți (înființată în 1875) și administrația Fondului Bisericesc Ortodox depindeau tot mai strâns de ponderile demografice, **recensământul imperial de la 31 decembrie 1910** s-a transformat într-o veritabilă bătălie politică.

Din 1880, recensămintele austriece depășiseră pragul în care românii formau cel mai numeros grup declarat după limba de conversație: colonizările interne din Galiția orientală, diferențialul de natalitate și asimilarea lingvistică a unor sate mixte dintre Prut și Siret duseseră la o majoritate relativă ruteană în jumătatea de nord-vest a provinciei, în timp ce jumătatea sudică și estică rămânea compact românească, iar orașele erau dominate demografic și comercial de comunitatea evreiască și de cultura germană.

---

## 2. Istoricul Ion I. Nistor (1876–1962) și miza cartografiei științifice

![Ion I. Nistor în aprilie 1914, profesor la Universitatea din Cernăuți (revista Luceafărul, Sibiu — Wikimedia Commons)](public/assets/ion-nistor-1914.jpg)
*Fig. 1 — Istoricul Ion I. Nistor (1876–1962) în primăvara anului 1914, profesor la Universitatea din Cernăuți (reproducere din revista „Luceafărul”, Sibiu, aprilie 1914 · Wikimedia Commons, domeniu public).*

Născut la 4/16 august 1876 în cătunul **Bivolărie** al comunei **Vicovu de Sus** (căpitănia Rădăuți), într-o familie de țărani răzeși bucovineni, **Ion I. Nistor** s-a format în rigoarea școlii istorice vieneze și germane (studii la Cernăuți, Viena, München, București; doctorat la Universitatea din Viena în 1909 sub îndrumarea lui Constantin Jireček și Alfons Dopsch, *Habilitation* în 1911 la Viena pentru istoria sud-estului european și numirea ca profesor agregat la Universitatea din Cernăuți în 1912). Ales membru corespondent al Academiei Române la 19 mai 1911 și **membru titular la 4 iunie 1915** (discursul de recepție *Un capitol din viața culturală a românilor din Bucovina, 1774–1857*, rostit în mai 1916 cu răspunsul lui Nicolae Iorga), Nistor a trecut granița în Regatul României în toamna anului 1914, după prima ocupare a Cernăuților de către trupele țariste.

La București, împreună cu George Tofan, Ion Grămadă, Iorgu Toma și I. E. Torouțiu, Nistor a organizat mișcarea refugiaților bucovineni, dar a înțeles că argumentația istorică și diplomatică în fața Marilor Puteri nu se putea baza pe retorică, ci pe **izvoare oficiale austriece ireproșabil verificate**. În primăvara anului 1915, el finalizează monografia fundamentală ***Românii și rutenii în Bucovina. Studiu istoric și statistic*** (București, Edițiunea Academiei Române, Librăriile Socec & Comp., C. Sfetea, Pavel Suru, mai 1915, XX + 209 p.), în care analizează evoluția demografică a provinciei din 1774 până la recensământul din 31 decembrie 1910.

În paralel cu volumul, Nistor a conceput o mare planșă cartografică menită să înfățișeze vizual, fără omisiuni, structura etnică a fiecărei localități bucovinene în parte, pe baza rezultatelor oficiale din 1910. Numai că destinul editorial al acestei hărți s-a intersectat dramatic, în mai 1915, cu negocierile diplomatice secrete pentru intrarea României în Primul Război Mondial.

---

## 3. Istoria secretă a hărții: intervenția de la 9/22 mai 1915 și verdictul *„favorabilă tezei rusești”*

Unul dintre cele mai fascinante episoade din istoria cartografiei românești moderne iese la lumină din documentele publicate în volumul ***Românii în „Marele Război”. Anul 1915. Documente, impresii, mărturii*** (coord. Alin Spânu și Florin Șperlea, București, Editura Militară / Institutul pentru Studii Politice de Apărare și Istorie Militară — ISPAIM, 2015).

În **Documentul nr. 87** (pp. 205–211), volumul reproduce fragmente din memoriile de război ale viitorului general și istoric militar, membru al Academiei Române, **Radu R. Rosetti** (*Mărturisiri (1914–1919)*, ed. Maria Georgescu, Editura Modelism, București, 1997, pp. 58–63). În primăvara anului 1915, maiorul Radu R. Rosetti îndeplinea o funcție-cheie: era **șeful Biroului 6 Operații din Marele Stat Major** și, totodată, **nepot de soră al lui Ion Bianu** (1856–1935), atotputernicul bibliotecar-șef al Academiei Române și supraveghetor direct al publicațiilor academice.

### Contextul diplomatic din aprilie–mai 1915: duelul Brătianu–Sazonov pe linia Prutului

În lunile aprilie–mai 1915, guvernul condus de **Ion I. C. Brătianu** purta tratative secrete extrem de tensionate cu Puterile Antantei — în special cu ministrul de externe al Imperiului Rus, **Serghei D. Sazonov** — privind condițiile teritoriale ale intrării României în război. În timp ce Brătianu revendica întreaga Bucovină istorică până la Nistru și Ceremuș (invocând unitatea geografică, economică și dreptul istoric al vechiului Principat al Moldovei), diplomația țaristă revendica ferm nordul Bucovinei până la linia Prutului (inclusiv capitala Cernăuți), invocând două argumente:
1. **argumentul etnografic** — majoritatea populației rutene (tratată de Petrograd drept ramură „malorusă” a națiunii ruse) la nord de Prut și în podișul Cotman–Zastavna–Vașcăuți;
2. **argumentul ecleziastic** — o teză propagandistică lansată în presa și cercurile diplomatice rusești potrivit căreia vechile mănăstiri bucovinene ar fi fost „ctitorii rusești”.

Memoriile lui Radu R. Rosetti surprind o succesiune cronologică de o ironie istorică remarcabilă:

- La **25 aprilie / 8 mai 1915**, atașatul militar britanic la București, lt.-col. **Christopher Birdwood Thomson** (viitorul Lord Thomson of Cardington, ministru al Aerului în guvernul Ramsay MacDonald), îi solicită lui Rosetti date sigure spre a combate la Londra afirmațiile diplomaților ruși despre mănăstirile bucovinene. În aceeași seară, Rosetti apelează tocmai la **Ion I. Nistor**, cerându-i redactarea în 48 de ore a unui memoriu științific despre ctitoriile voievozilor moldoveni din Bucovina. Nistor se achită strălucit de misiune până la **27 aprilie / 10 mai**, iar versiunea franceză este înmânată atașatului britanic la **1/14 mai 1915** (*Documentul nr. 87*, pp. 206–207).
- În aceleași zile însă, Biroul Operații al Marelui Stat Major pregătea propriile hărți demografice destinate informării legațiilor străine (tipărite la **14/27 mai 1915**). Într-o notă de subsol adăugată pe baza însemnărilor sale zilnice de epocă (**Nota 226, p. 208**), Radu R. Rosetti consemnează textual:

> *„S-au tipărit [hărțile Marelui Stat Major] la 14/27 mai 1915 (note în hârtiile mele). Cu puține zile înainte, la 9/22 mai 1915, oprisem să se publice de către Academia Română (după o convorbire cu I. Bianu) o hartă etnografică a Bucovinei, alcătuită de I. I. Nistor, pentru că era favorabilă tezei rusești (notă în hârtiile mele).”*

### Analiza critică a mărturiei: la ce hartă se referea intervenția din 9/22 mai 1915?

Verificarea încrucișată a cronologiei editoriale din 1915–1919 confirmă pe deplin veridicitatea notei lui Rosetti și dezleagă o enigmă bibliografică veche de un secol:

1. **Absența hărții din volumul academic din mai 1915**: Prefața monografiei lui Ion I. Nistor *Românii și rutenii în Bucovina. Studiu istoric și statistic*, publicată oficial sub egida Academiei Române, este datată *„București, în Maiu 1915”* — exact luna intervenției lui Rosetti pe lângă Ion Bianu! Deși lucrarea conține tabele amănunțite pe districte și judicioase analize geografice ale așezărilor, volumul apare în librării **fără nicio hartă etnografică anexată**, contrar uzanței constante a publicațiilor Academiei din anii neutralității (1914–1916).
2. **Tipărirea separată a planșei românești la Lito Göbl-Rasidescu**: *Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910 de I. Nistor* (`Scara 1:300.000`) a fost totuși imprimată la București, în celebrul stabiliment litografic **Lito GÖBL-RASIDESCU București** (str. Doamnei / Pasajul Român), însă **ca foaie volantă independentă, fără mențiunea „Edițiunea Academiei Române”**!
3. **Reintegrarea oficială în ediția germană din 1918–1919**: Abia în 1918, când Imperiul Țarist se prăbușise în urma revoluțiilor din 1917, „teza rusească” a lui Sazonov dispăruse de pe agenda Antantei, Bucovina se unise cu România la 28 noiembrie 1918, iar miza se mutase la **Conferința de Pace de la Paris (1919)** (unde comisiile teritoriale americane, britanice și franceze cereau statistici austriece netrunchiate), Nistor și-a publicat sinteza în limba germană — ***Der nationale Kampf in der Bukowina. Mit einer ethnographischen Karte der Bukowina*** (București, Institutul de Arte Grafice Carol Göbl S-sor I. St. Rasidescu, 1918 [difuzată la începutul anului 1919], XVIII + 227 p.) — incluzând de această dată oficial în volum harta redusă fotolitografic la scara `1:350.000`!

Trebuie semnalată cu prudență metodologică și o nuanță: este posibil ca macheta prezentată Academiei Române înainte de 9/22 mai 1915 să fi fost fie chiar planșa cu diagrame pe localități (`1:300.000`), fie o primă variantă în tente/areale cromatice continue (coropletă etnografică), pe care Nistor să o fi înlocuit sau nuanțat ulterior prin metoda cercurilor proporționale și prin disocierea cromatică a **huțanilor** (verde-gălbui) de **ruteni** (verde-oliv). Totuși, chiar și în forma finală cu diagrame circulare, privirea militarului și a diplomatului din mai 1915 nu putea să nu observe ceea ce probitatea științifică a istoricului Nistor refuzase să ascundă: între Prut și Nistru (căpităniile Cotman, Zastavna și Vașcăuți) și pe valea inferioară a Ceremușului (Vijnița), cercurile verzi ale majorității rutene formau o masă compactă de 80–93%. Pentru Ion Nistor — susținător neabătut al unirii întregii Bucovine cu România pe temeiul dreptului istoric, al unității geografice și al caracterului mixt al Cernăuților și Storojinețului — redarea onestă a cifrelor din 1910 era o chestiune de credibilitate academică; pentru Marele Stat Major, aflat în plină negociere secretă cu Petrogradul în mai 1915, o asemenea hartă purtând girul oficial al Academiei Române risca să ofere lui Sazonov un argument cartografic nesperat pentru frontiera pe Prut.

---

## 4. Arheologia datelor statistice: 1900 vs. 1910, *Heft XVII (Cernăuți, 1913)* și volumul lui I. E. Torouțiu (1916)

Reconstituirea riguroasă a hărții lui Ion I. Nistor a presupus mai întâi lămurirea unei confuzii frecvente în bazele de date digitale contemporane și recuperarea integrală a sursei primare din 1910.

### 4.1. De ce lipsește volumul vienez *Spezialortsrepertorium (1910)* pentru Bucovina și ce conținea setul CSV inițial

Comisia Centrală de Statistică din Viena (*k. k. Statistische Zentralkommission*) a publicat după recensământul de la **31 decembrie 1900** monumentala serie *Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder*, al cărei volum **XIII: Bukowina** (Viena, k. k. Hof- und Staatsdruckerei, 1907) detalia pe comune (*Ortsgemeinden*) și moșii nobiliare/fondale separate (*Gutsgebiete*) o populație totală de **730.195 locuitori** (dintre care **728.252** populație civilă repartizată pe cele 335 de comune rurale, orașe și suburbii, diferența reprezentând efectivele militare active). Setul tabular preluat de pe platforma [European Peoples Atlas](https://europeanpeoplesatlas.org/sources) (stocat în proiect ca `data/bukovina-1900.csv`, 817 rânduri brute: comune + moșii *Gutsgebiete*, grupate în 9 căpitănii rurale și orașul Cernăuți) reproduce în realitate acest *Gemeindelexikon* din **1900** (pe atunci căpităniile *Zastavna* [1905] și *Vatra Dornei* [1913] nu existau încă!).

Pentru recensământul de la **31 decembrie 1910**, izbucnirea Primului Război Mondial a împiedicat tipărirea la Viena a volumului *Spezialortsrepertorium XIII: Bukowina* (seria oprindu-se în 1918 la vol. XII: *Galizien*). Din acest motiv, titlul căutat în cataloagele internaționale — *„Die Ergebnisse der Volks- und Viehzählung vom 31. Dez. 1910 im Herzogtume Bukowina nach den Angaben der k. k. Statistischen Zentral-Kommission in Wien, zusammengestellt und veröffentlicht vom Statistischen Landesamte des Herzogtums Bukowina”* — nu a apărut în seria imperială vieneză, ci local, la Cernăuți, sub îngrijirea consilierului Anton Zachariasiewicz, ca fasciculul **Heft XVII** al publicației oficiale ***Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina*** (**Czernowitz, 1913**).

### 4.2. Restituirea integrală a recensământului din 1910 prin I. E. Torouțiu (1916) și depistarea erorilor de zețărie din epocă

Din fericire, literatul și statisticianul bucovinean **Ilie E. Torouțiu** (1888–1953) a avut la dispoziție un exemplar original al *Heft XVII (1913)* și l-a transpus integral, localitate cu localitate, în volumul său ***Poporația și clasele sociale din Bucovina*** (București, Tipografia „Lupta” N. Stroilă, 1916; copie digitalizată de [Biblioteca Cernăuți](https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf)). Lucrarea lui Torouțiu oferă două tabele complementare esențiale:
- **`P. Tabela Generală`** (pp. 61–82): toate cele **341 de unități administrativ-statistice** ale Bucovinei (orașul statutar Cernăuți cu centrul + 5 suburbii și 335 de comune grupate în 11 districte politice, după desprinderea Vășcăuților, Zastavnei și Gura-Homorului; populație civilă prezentă cu cetățenie austriacă = **794.869 locuitori**, populație totală cu garnizoana și străinii = **800.098 locuitori**), defalcate etnografic pe `Români`, `Ruteni`, `Evrei`, `Germani`, `Poloni`, `Maghiari` și `Alții`;
- **`Q. Tabela Auxiliară`** (pp. 121–125): cele **47 de localități cu peste 200 de evrei**, în care Torouțiu reproduce față în față cifrele oficiale austriece ale limbii de conversație (*Umgangssprache*: `Română`, `Ruteană`, `Germană`, `Polonă`, `Boemă-Moravă-Slovacă`, `Maghiară`, `Altele`) și confesiunea `Israelită`, permițând reconstituirea matematică exactă a modului în care Nistor și Torouțiu au extras populația evreiască din rubrica lingvistică germană!

Digitizarea integrală și verificarea încrucișată simultană pe orizontală (suma pe localitate) și pe verticală (suma pe fiecare căpitănie și pe întreaga provincie) au permis nu doar o **concordanță de 100,00%** cu toate totalurile oficiale din 1913 (`794.869`), ci și descoperirea a **trei erori de culegere tipografică din ediția Torouțiu 1916**, necunoscute până acum în literatura de specialitate:

1. **Cazul Rohozna** (căpitănia Cernăuți rural, p. 63, poz. 32): în `Tabela Generală` apar tipărite cifrele `1.428` ruteni și `2.279` evrei (pentru un total de `4.196` locuitori, ceea ce ar fi făcut din Rohozna o așezare majoritar evreiască în proporție de 54,3%!). Însă verificarea sumei pe coloana evreilor din districtul Cernăuți (`10.914`), a totalului evreilor pe Bucovina (`102.919`), confruntarea cu propria `Tabelă Auxiliară` a lui Torouțiu (p. 121, poz. 9, unde pentru Rohozna apar exact **`1.279` israeliți** și `2.517` vorbitori de ruteană) și, probă supremă, **inspecția vizuală a diagramei circulare desenate de Ion Nistor pe harta din 1910 pentru Rohozna** (~58% verde rutean și ~30% galben evreiesc) demonstrează fără dubiu că zețarul bucureștean din 1916 a inversat cifra miilor între cele două coloane alăturate: valorile reale din *Heft XVII (1913)* erau **`2.428` ruteni** și **`1.279` evrei**!
2. **Gropana / Gropeni** (căpitănia Siret, p. 71, poz. 15): la rubrica `Poloni` apare tipărit `40` în loc de **`4`** (suma liniei `1 + 323 + 22 + 11 + 4 = 361` și suma coloanei polonilor pe căpitănia Siret = `2.266`).
3. **Șcheia** (p. 76, poz. 33) și **Românești** (p. 76, poz. 28, căpitănia Suceava): câte o cifră `1` slab încerneluită în tipar (`81` ruteni la Șcheia pentru totalul de linie `1.690` și totalul de coloană `6.324`; `1` polon la Românești pentru totalul de linie `825` și totalul de coloană `1.627`).

Pentru separarea etnografică a celor două grupuri pe care recensământul austriac nu le individualiza lingvistic, dar pe care **Ion Nistor le-a redat în culori proprii pe harta sa** — **huțanii** (`~48.312` locuitori în 29 de comune montane din bazinele Ceremușului, Putilei, Sucevei superioare și Moldoviței) și **lipovenii** (`~3.232` locuitori la Fântâna Albă, Climăuți, Lipoveni și Mihodra/Lucavăț) — reconstrucția noastră a combinat proporțiile unghiulare măsurate direct pe diagramele hărții lui Nistor cu datele confesionale ale staroverilor din 1900/1910.

---

## 5. Analiză cartografică, geodezică și cartometrică a hărții lui Ion I. Nistor

### 5.1. Cele două ediții cunoscute (română `1:300.000` și germană `1:350.000`) și dovada pietrei litografice comune

Cele două exemplare scanate păstrate în colecția [Bukovina Society of the Americas](https://bukovinasociety.org) documentează cele două tiraje istorice realizate la București în stabilimentul **Lito GÖBL-RASIDESCU București**:

| Caracteristică | Ediția în limba română (c. 1915) | Ediția în limba germană (1918 / 1919) |
| :--- | :--- | :--- |
| **Titlu complet** | *HARTA ETNOGRAFICĂ A BUCOVINEI întocmită pe temeiul recenzământului oficial din 1910 de I. Nistor* | *ETHNOGRAPHISCHE LANDKARTE der BUKOWINA nach der Volkszählung von 1910 von I. Nistor* |
| **Scară numerică** | `Scara. 1 : 300.000` (1 cm = 3 km) | `Maßstab 1 : 350 000` (1 cm = 3,5 km) |
| **Dimensiuni cadru interior (calculat la scară)** | ~45,6 × 56,8 cm ($136{,}8 \times 170{,}5\text{ km}$) | ~39,1 × 48,7 cm (reducere fotolitografică exactă în raportul $6:7 = 85{,}71\%$) |
| **Rezoluție scanare analizată** | `1024 × 1338 px` (`BSA ... Romanian.jpg`) | `1886 × 2560 px` (`BSA ... 1910-scaled.jpg`) |
| **Eroare reziduală la georeferențiere (RMSE afin)** | **371,7 m** în teren (= **1,24 mm** pe hartă) | **380,7 m** în teren (= **1,08 mm** pe hartă) |
| **Stema Ducatului (colțul dreapta-sus)** | Scut renascentist scobit/acoladat, încadrat de inscripția în arc `STEMA` / `BUCOVINEI` | Scut heraldic clasic cu latura superioară dreaptă, fără inscripție marginală |
| **Denumirea teritoriului de la vest de Carpați** | `U N G A R I A` | `S I E B E N B Ü R G E N` (Transilvania) |

Analiza comparativă la nivel de detaliu grafic oferă o **dovadă filologică și tehnică irefutabilă** că ediția germană din 1918 nu a fost redesenată de la zero, ci a fost obținută prin **transfer și reducere fotolitografică (în raportul $6/7$) de pe piatra litografică românească din 1915**, pe care gravorii atelierului Göbl-Rasidescu au răzuit și regravat în limba germană doar cartușul titlului, legenda, explicația culorilor, numele celor 4 teritorii vecine și numele celor 11 reședințe de căpitănat (`CZERNOWITZ`, `KOTZMAN`, `WASCHKOUTZ`, `WIZNITZ`, `STOROJINET`, `SERETH`, `RADAUTZ`, `SUCZAWA`, `GURAHUMORA`, `KIMPOLUNG`, `DORNA-WATRA`). Toate cele peste 320 de toponime rurale (*Cuciurul-mare*, *Pătrăuți pe Siret*, *Fântâna-albă*, *Rușii-Moldoviței*, *Poiana-Stampei*), hidronimele (*Prutul*, *Nistrul*, *Ceremușul Alb*, *Siretul mare*, *Bistrița Aurie*) și — detaliu savuros! — chiar și inscripțiile geodezice din cadrul gradat al ediției germane (**`la est de Ferro`** sus și **`la Est de Paris`** jos!) au rămas neschimbate în limba română!

Mai mult, două detalii cronologice fixează precis fereastra redactării ambelor ediții:
1. Prezența căpităniei **`VATRA DORNEI` / `DORNA-WATRA`** ca *Bezirkshauptmannschaft* de sine stătătoare (desprinsă din districtul Câmpulung la **1 octombrie 1913**) dovedește că baza administrativă a fost întocmită după toamna anului 1913.
2. Schimbarea inscripției vestice din **`UNGARIA`** (pe ediția română din 1915, conform titulaturii dualiste oficiale *Länder der ungarischen Krone*) în **`SIEBENBÜRGEN`** (Transilvania, pe ediția germană din 1918–1919) reflectă direct momentul destrămării Austro-Ungariei și al unirii Transilvaniei cu România la 1 decembrie 1918!

### 5.2. Dublul sistem de referință pentru longitudine: Ferro (sus) și Paris (jos)

O particularitate cartografică remarcabilă a hărții lui Ion I. Nistor este utilizarea simultană, pe același cadru gradat din 5 în 5 minute de arc ($5'$), a **două meridiane origine diferite**:
- **Pe latura superioară a cadrului**: longitudini măsurate **la est de meridianul Ferro** (`30'` [$42^\circ 30'$], **`43° la est de Ferro`**, `30'` [$43^\circ 30'$], **`44°`**, `30'` [$44^\circ 30'$]);
- **Pe latura inferioară a cadrului**: exact în dreptul acelorași meridiane, longitudini măsurate **la est de meridianul Observatorului din Paris** (`30'` [$22^\circ 30'$], **`23° la Est de Paris`**, `30'` [$23^\circ 30'$], **`24°`**, `30'` [$24^\circ 30'$]).

Explicația matematică și istorică ține de geodezia oficială a Imperiului Habsburgic. Ridicările topografice ale Institutului Geografic Militar din Viena (*k. u. k. Militärgeographisches Institut* — MGI), calculate pe elipsoidul **Bessel 1841** cu punctul astronomic fundamental la **Hermannskogel** lângă Viena, utilizau meridianul insulei canare **El Hierro (Ferro)**. Însă încă din secolul al XVIII-lea (prin definiția lui Delisle), „meridianul Ferro” nu mai trecea fizic prin vârful vestic al insulei, ci fusese definit convențional la **exact $20^\circ 00' 00''$ vest de meridianul Observatorului din Paris**:

$$\lambda_{\text{Ferro}} = \lambda_{\text{Paris}} + 20^\circ 00' 00''$$

Cum meridianul Observatorului din Paris se află la $2^\circ 20' 14{,}025''$ est de Greenwich, rezultă că meridianul convențional Ferro este situat la $17^\circ 39' 45{,}975''$ vest de Greenwich (ținând cont și de translația locală de datum MGI $\to$ WGS84 în Bucovina, de circa $-20''$ în longitudine):

$$\lambda_{\text{WGS84}} \approx \lambda_{\text{Paris}} + 2^\circ 20' 14'' - 0^\circ 00' 20'' = \lambda_{\text{Ferro}} - 17^\circ 39' 46'' - 0^\circ 00' 20''$$

Astfel, meridianul central al hărții (**`43° la est de Ferro`** sus = **`23° la Est de Paris`** jos), care trece imediat la vest de Suceava și prin Zastavna, corespunde longitudinii moderne de **$25^\circ 19' 54''\text{ E Greenwich}$** ($25{,}3317^\circ\text{ E}$). Alegerea lui Nistor de a dubla scările de longitudine a fost profund pragmatică: cititorul format în școala austriacă putea raporta instantaneu harta la foile topografice *Spezialkarte 1:75.000* și *Generalkarte von Mitteleuropa 1:200.000* (gradate în sistem Ferro — Cernăuții se aflau pe foaia `44° 48° Czernowitz`), în timp ce publicul științific și diplomatic din România și Franța folosea în mod curent meridianul Parisului!

### 5.3. Semiologia grafică: cromatică, diagrame structurale în șase trepte și ierarhia limitelor

Din punctul de vedere al semiologiei cartografice tematice (cu jumătate de secol înainte de sistematizarea lui Jacques Bertin), harta lui Nistor combină trei variabile vizuale:
1. **Culoarea (variabilă calitativă asociativă/diferențiatoare)** pentru cele **8 grupuri etnografice**, imprimată în opt pasaje litografice distincte:
   - **Români**: roșu-vermilion cald (`#df5643`);
   - **Ruteni**: verde-oliv (`#6b9c4a`);
   - **Huțani**: verde-gălbui deschis (`#c7cf2b`) — apropiat cromatic de verdele rutean pentru a sugera înrudirea slavă răsăriteană, dar net individualizat vizual în arcul carpatic;
   - **Evrei**: galben-auriu luminos (`#ebd334`), puternic lizibil în centrele urbane și târguri;
   - **Nemți**: albastru-turcoaz / cian (`#69aeb8`);
   - **Poloni**: brun-cenușiu / sepia deschis (`#726a5b`);
   - **Maghiari**: brun-vișiniu foarte închis (`#4c2428`), ușor de recunoscut în cele cinci colonii secuiești;
   - **Lipoveni**: ocru-portocaliu (`#dc9a26`).
2. **Mărimea și inelul exterior al diagramei (variabilă cantitativă ordonată + rang administrativ)**: fiecare localitate este reprezentată printr-o diagramă circulară împărțită în sectoare unghiulare proporționale cu ponderea fiecărui grup etnic (cu contururi radiale subțiri negre), încadrată în **6 clase de mărime demografică** (`Cernăuți cu 85.000 locuitori`, `Oraș cu 10.000–20.000`, `Sat cu 5.000–10.000`, `2.500–5.000`, `1.000–2.500` și `sub 1.000 locuitori`) și **3 tipuri de contur statutar** (inel dublu exterior pentru **orașe**, cerc îngroșat pentru **târguri**, cerc simplu pentru **sate**). Reședințele de căpitănat sunt subliniate dublu, iar reședințele de pretură (*Gerichtsbezirke*) sunt subliniate simplu.
3. **Ierarhia limitelor administrative**: patru semne liniare distincte (`Frontiera Imperiului` — linie groasă cu tăieturi transversale dese; `Hotarul Bucovinei` — linie cu tăieturi transversale mai rare, ambele însoțite la exterior de o bandă litografică portocaliu-piersică de ~3 km lățime; `Hotarul Capitănatelor` — linie-punct; `Hotarul Preturilor` — linie întreruptă).

---

## 6. Limitări metodologice, politice și tehnice ale recensământului din 1910 și ale hărții

O lectură științifică onestă trebuie să pună în lumină atât distorsiunile introduse de metodologia recensământului austriac, cât și limitele inerente opțiunilor etnografice și cartografice ale lui Ion I. Nistor.

### 6.1. Capcana *Umgangssprache* (1880–1910) și ștergerea statistică a idișului

Conform legii austriece a recensămintelor din 1880, chestionarul nu înregistra „etnia” sau „limba maternă” (*Muttersprache*), ci exclusiv **„limba uzuală de conversație” (*Umgangssprache*)**, și aceasta doar pentru cetățenii austrieci prezenți, fiind admise numai cele nouă limbi recunoscute ale Cisleithaniei (*Landesübliche Sprachen*). Această regulă a produs trei distorsiuni majore în Bucovina:

1. **Interdicția declarării limbii idiș (*Jüdisch / Jargon*)**: Deși marea majoritate a celor **102.919 evrei** bucovineni (12,86% din populația provinciei!) aveau idișul ca limbă maternă cotidiană, autoritățile imperiale au refuzat constant recunoașterea idișului (în pofida celebrei Conferințe pentru limba idiș desfășurate chiar la Cernăuți în august 1908!). Drept urmare, circa **95.700 de evrei** au fost înregistrați la rubrica **limbii germane**, ridicând artificial numărul „germanilor” din Bucovina de la `~73.073` etnici germani creștini (9,2%) la **`168.851` vorbitori de germană** (21,24%). În orașul Cernăuți, statistica oficială vieneză indica `41.360` vorbitori de germană (48,4%), deși etnicii germani creștini erau doar `12.747` (14,9%), iar evreii numărau `28.613` suflete (33,5% în orașul cu suburbii)!
2. **Presiunea administrativă, școlară și parohială în zonele bilingve**: Într-o provincie în care numeroase sate dintre Prut, Siret și Suceava (precum Boian, Mahala, Rarancea, Cuciurul Mare, Pătrăuți pe Siret, Bălcăuți, Milișăuți sau Danila) practicau un bilingvism cotidian româno-ucrainean și aparțineau aceleiași Biserici Ortodoxe, încadrarea la rubrica `Română` sau `Ruteană` depindea adesea de naționalitatea comisarului recenzor, a învățătorului sau a preotului paroh. Chiar istoricul german din Cernăuți **Raimund Friedrich Kaindl** (1866–1930) recunoștea deschis în prestigioasa revistă cartografică *Petermanns Geographische Mitteilungen* (Jg. 61, Gotha, august 1915, *Das Ansiedlungswesen in der Bukowina*) că cifrele bazate pe *Umgangssprache* *„nu oferă o imagine pe deplin fidelă a populației Bucovinei”*.
3. **Excluderea cetățenilor străini (*Staatsfremde*)**: Cei câteva mii de supuși români din Vechiul Regat, ruși sau maghiari stabiliți în Bucovina nu erau incluși în statistica pe limbi.

### 6.2. Comunități invizibile în legenda hărții: armenii și romii

Deși harta lui Ion Nistor corectează magistral anomalia idișului (prin extragerea evreilor pe bază confesională) și individualizează huțanii și lipovenii, două comunități istorice autentice ale Bucovinei **lipsesc complet ca grupuri distincte din legendă**:

- **Armenii**: Prezenți în Moldova de Sus încă din secolele al XIV-lea – al XV-lea (ctitori ai Mănăstirii Zamca și ai bisericilor armenești din Suceava, Siret și Cernăuți, mari arendași și proprietari tabulari — familiile Capri, Prunkul, Bogdanowicz, Stefanowicz, Lukasiewicz), armenii numărau confesional în 1910 cel puțin **998 de persoane** (`657` armeni-catolici și `341` armeni-orientali/gregorieni), la care se adăugau familii armene trecute la romano-catolicism. Pentru că *armeana* nu figura printre cele nouă *Umgangssprachen* cisleithanice, armenii din Cernăuți și Siret au fost înregistrați lingvistic preponderent la **poloni** și **germani**, iar cei din Suceava la **români** sau **germani**, dispărând complet din legenda hărții.
- **Romii**: Atestați documentar în satele mănăstirești ale Bucovinei încă din secolul al XV-lea (la Putna, Moldovița, Sucevița, Dragomirna, Pătrăuți, Sf. Ilie) și dezrobiți prin reformele iozefine după 1783, romii bucovineni — atât vătrași sedentarizați (fierari, lăutari, cărămidari, lingurari în localități precum *Mănăstioara*, *Pătrăuți*, *Șcheia*, *Ițcani*, *Costâna*, *Zvorăștea*, * Bosanci* sau *Sadagura*), cât și grupuri semi-nomade — numărau câteva mii de locuitori la 1910. Întrucât aparțineau aproape integral confesiunii ortodoxe și nici limba romani (*Zigeunersprache*) nu era admisă ca *Umgangssprache* în Cisleithania (spre deosebire de recensământul maghiar din Transilvania!), romii au fost absorbiți statistic în rubricile **română** (în sud și centru) și **ruteană** (în nord), rămânând invizibili cartografic.

### 6.3. Controversa huțanilor și limitele perceptuale ale diagramelor circulare

Disocierea **huțanilor** (`~48.312` locuitori) de **ruteni** (`~253.600` fără huțani; `305.101` împreună în recensământul oficial) are o dublă față:
- **etnografic și antropologic**, munteanul huțul din Carpații Păduroși (cu portul, arhitectura lemnului, păstoritul alpin, graiul arhaic cu numeroase împrumuturi pastorale românești și conștiința regională proprie documentată de Raimund F. Kaindl în monografia *Die Huzulen*, Viena, 1894) se deosebea vădit de țăranul rutean din podișul Prut–Nistru;
- **politic și diplomatic**, însă, scăderea celor ~48.300 de huțani din totalul rutean cobora ponderea rutenilor propriu-ziși de la **38,38%** (locul I pe provincie) la **31,90%**, plasându-i astfel **sub ponderea românilor (34,38%, 273.254 locuitori)**! Nu întâmplător, istoriografia și cartografia ucraineană (Stephan Rudnyckyj, Myron Korduba, Vladimir Kubijovyč) a contestat această separare, tratându-i pe huțuli drept grup subetnic ucrainean.

Pe plan strict cartografic, alegerea lui Nistor de a utiliza **diagrame structurale punctuale (cercuri proporționale pe vetre de sat)** în locul arealelor colorate (coropletă) a fost net superioară științific — deoarece nu suprima minoritățile de 10–45% din satele mixte —, dar comportă o **limitare perceptuală clasică**: în depresiunea colinară dintre Prut și Nistru (unde densitatea depășea $120\text{–}160\text{ loc./km}^2$), zecile de cercuri mari se aglomerează vizual, în timp ce munții Câmpulungului și ai Dornei (aproape $35\%$ din suprafața Bucovinei, cu densități de $15\text{–}30\text{ loc./km}^2$ și majoritate covârșitoare românească de 60–89%) par dominați de spațiul alb al hârtiei.

---

## 7. Distribuția spațială a populației la 1910, dinamica 1900–1910 și partajarea actuală între România și Ucraina

### 7.1. Sinteza comparativă pe grupuri etnice (1900 vs. 1910) și discrepanța față de *Umgangssprache*

Tabelul de mai jos sintetizează rezultatele complete agregate pe cele **341 de localități și suburbii** pentru recensămintele din **1900** și **1910**, punând în oglindă clasificarea oficială vieneză după limba de conversație (*Umgangssprache*) și restituirea etnografică realizată de Ion I. Nistor și I. E. Torouțiu:

| Grup etnografic (cheia Nistor) | Recensământ 1900 (civil, 341 loc.) | Pondere 1900 | *Umgangssprache* oficială 1910 (Viena) | Reconstituire etnografică 1910 (Nistor / Torouțiu) | Pondere 1910 | Dinamică 1900 → 1910 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Români** | 229.018 | 31,45% | 273.254 | **273.254** | **34,38%** | **+44.236 (+19,3%)** |
| **Ruteni (fără huțani în cheia Nistor)** | 252.043 | 34,61% | 305.101 *(incl. huțani & lip.)* | **253.557** | **31,90%** | +1.514 (+0,6%) |
| **Huțani (Carpații Bucovinei)** | 42.905 | 5,89% | *(incluși la ruteană)* | **48.312** | **6,08%** | +5.407 (+12,6%) |
| **Evrei (confesional mozaici)** | 96.150 | 13,20% | *(interzis idișul; ~93% la germană)* | **102.919** | **12,95%** | +6.769 (+7,0%) |
| **Nemți (etnici germani creștini)** | 63.336 | 8,70% | 168.851 *(incl. evrei idiș)* | **73.073** | **9,19%** | +9.737 (+15,4%) |
| **Poloni (incl. armeni-catolici polonofoni)** | 26.857 | 3,69% | 36.210 | **30.580** | **3,85%** | +3.723 (+13,9%) |
| **Maghiari (secui din Bucovina)** | 9.516 | 1,31% | 10.391 | **10.391** | **1,31%** | +875 (+9,2%) |
| **Lipoveni (ruși staroveri)** | 2.980 | 0,41% | *(incluși la ruteană / altele)* | **3.232** | **0,41%** | +252 (+8,5%) |
| **Alții (cehi, slovaci, sloveni ș.a.)** | 5.447 | 0,75% | 1.062 *(boemă-moravă-slov. + altele)* | *(-449 ajust. lip./pol.)* | — | — |
| **TOTAL POPULAȚIE CIVILĂ** | **728.252** *(730.195 cu mil.)* | **100%** | **794.869** *(800.098 cu mil. & străini)* | **794.869** | **100%** | **+66.617 (+9,15%)** |

Se remarcă un fenomen demografic izbitor în deceniul **1900–1910**: populația declarată cu limba **română** crește cu **+19,3%** (de la 229.018 la 273.254, câștigând aproape 3 puncte procentuale din totalul provinciei, de la 31,45% la 34,38%!), în vreme ce blocul rutean + huțan crește cu doar +2,3% (de la 294.948 la 301.869 etnografic / 305.101 lingvistic, scăzând relativ de la 40,5% la 38,0%). Explicația rezidă în două procese convergente: (a) un val masiv de **emigrare transoceanică spre Canada și Statele Unite** (Manitoba, Saskatchewan, Alberta) pornit în anii 1900–1910 cu precădere din satele rutene suprapopulate ale districtelor Cotman, Zastavna și Vașcăuți, și (b) redeșteptarea conștiinței naționale românești (prin școli, societăți culturale și cler) în comunele bilingve din podișul central (Storojineț, Cernăuți rural, Siret și Rădăuți), unde numeroși locuitori ortodocși trecuți în 1900 la ruteană s-au declarat în 1910 români.

### 7.2. Zonarea geografică pe cele 12 unități administrative la 1910

Analiza pe căpitănii (*Bezirkshauptmannschaften*) conturează patru mari centuri etno-geografice:

| Unitate administrativă (1910) | Nr. loc. | Pop. 1900 | Pop. 1910 | Români (%) | Ruteni (%) | Huțani (%) | Evrei (%) | Nemți (%) | Poloni (%) | Magh./Lip. (%) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **1. Orașul Cernăuți** *(centru + 5 suburbii)* | 6 | 65.767 | **85.458** | 15,7% | 17,9% | 0,0% | **33,5%** | 14,9% | **17,4%** | 0,6% |
| **2. Căpitănia Zastavna** | 28 | 50.858 | **51.499** | 0,1% | **90,7%** | 0,0% | 4,7% | 0,8% | 3,6% | 0,0% |
| **3. Căpitănia Cotman** | 26 | 44.602 | **45.148** | 0,3% | **89,0%** | 0,0% | 7,9% | 1,3% | 1,6% | 0,0% |
| **4. Căpitănia Vașcăuți pe Ceremuș** | 18 | 41.787 | **43.475** | 0,6% | **84,2%** | 0,0% | 9,5% | 1,6% | 4,0% | 0,0% |
| **5. Căpitănia Vijnița** | 33 | 48.720 | **55.217** | 0,3% | 42,6% | **36,1%** | **16,5%** | 2,7% | 1,7% | 0,2% |
| **6. Căpitănia Cernăuți (rural)** | 42 | 97.690 | **103.982** | 28,2% | **55,1%** | 0,0% | 10,5% | 3,4% | 2,8% | 0,0% |
| **7. Căpitănia Storojineț** | 38 | 60.451 | **69.146** | **49,1%** | 25,4% | 0,0% | 12,1% | 8,2% | 5,1% | 0,0% |
| **8. Căpitănia Siret** | 39 | 60.743 | **65.547** | 29,0% | **42,4%** | 0,0% | 9,5% | 9,8% | 3,5% | **5,8%** *(Magh./Lip.)* |
| **9. Căpitănia Rădăuți** | 29 | 81.410 | **90.916** | **60,2%** | 8,6% | 9,6% | 10,3% | 11,9% | 0,9% | 7,0% *(Magh.)* |
| **10. Căpitănia Suceava** | 41 | 62.447 | **66.857** | **80,6%** | 9,5% | 0,0% | 8,9% | 5,4% | 2,4% | 1,5% *(Lip.)* |
| **11. Căpitănia Gura-Homorului** | 23 | 55.741 | **60.961** | **69,1%** | 2,4% | 0,0% | 6,0% | **19,1%** | 5,5% | 1,5% *(Magh.)* |
| **12. Căpitănia Câmpulung** *(incl. Vatra Dornei)* | 29 | 55.688 | **60.268** | **55,8%** | 1,4% | **13,8%** | 11,4% | **19,6%** | 0,9% | 0,0% |

1. **Interfluviul Prut–Nistru și valea inferioară a Ceremușului** (*Zastavna*, *Cotman*, *Vașcăuți*): zonă agricolă dens populată, cu o majoritate ruteană omogenă de 84–91%, punctată de târguri cu puternică prezență evreiască (*Sadagura* — vechi centru hasidic cu 74,4% evrei în 1910!, *Zastavna*, *Vașcăuți*, *Vijnița* — 80,6% evrei în oraș!).
2. **Metropola cosmopolită Cernăuți și zona de contact Prut–Siret** (*Cernăuți urban*, *Cernăuți rural*, *Storojineț*, *Siret*): în capitala provinciei niciun grup nu deține peste o treime (33,5% evrei, 17,9% ruteni, 17,4% poloni, 15,7% români, 14,9% germani, însă suburbiile *Horecea*, *Ostrița*, *Roșa* și satele estice *Boian*, *Mahala*, *Buda*, *Molodia*, *Voloca*, *Cuciurul Mare* au o puternică prezență românească). În căpitănia **Storojineț**, românii formează aproape jumătate din populație (49,1%), cu vetre vechi românești pe valea Siretului și a Sucevei de sus (*Crasna*, *Ciudeiu*, *Pătrăuți pe Siret*, *Cupca*, *Ropcea*, *Iordănești*, *Carapciu*).
3. **Podișul și piemontul sudic** (*Suceava*, *Rădăuți*, *Gura-Homorului*): nucleul istoric al Moldovei de Sus, cu majorități românești covârșitoare (80,6% în căpitănia Suceava, 69,1% la Gura-Homorului, 60,2% la Rădăuți), alături de un chapelet remarcabil de **colonii germane** (*Radautz/Rădăuți*, *Fratautz/Frătăuți*, *Satulmare*, *Badeutz*, *Arbora*, *Illischestie/Ilișești*, *Gurahumora*, *Kaczyka/Cacica*, *Bori*, *Lichtenberg*, *Fürstenthal/Voievodeasa*, *Karlsberg/Gura Putnei*), cele **5 sate secuiești** (*Dornești*, *Țibeni*, *Iacobești*, *Măneuți*, *Vorniceni*), coloniile **poloneze muntenesti** (*Solonețu Nou*, *Pleșa*, *Poiana Micului*, *Cacica*) și satele **lipovenești** (*Climăuți*, *Fântâna Albă*, *Lipoveni*).
4. **Arcul carpatic huțul și bazinul aurifer-forestier al Câmpulungului și Dornei**: în nord-vestul montan (*Putila*, *Plosca*, *Seletin*, *Șipotul Cameral*, *Brodina*, *Breaza*, *Moldovița*), comunitatea huțulă ocupă culmile și obârșiile apelor, în timp ce valea Moldovei și bazinul Dornei (*Câmpulung*, *Vama*, *Fundul Moldovei*, *Pojorâta*, *Vatra Dornei*, *Dorna Candrenilor*, *Poiana Stampei*) reunesc o majoritate românească străveche cu centre miniere și forestiere țipțerești germane (*Iacobeni / Jakobeny* — 53% germani, *Cârlibaba*, *Prisaca Dornei*, *Eisenau*).

### 7.3. Realitatea geopolitică de astăzi: România vs. Ucraina

În urma ultimatumului sovietic din **26–28 iunie 1940** (și a reconfirmării liniei de frontieră prin Tratatul de Pace de la Paris din 10 februarie 1947), fostul Ducat al Bucovinei a fost împărțit între **România** (actualul județ Suceava) și URSS, astăzi **Ucraina** (actuala regiune Cernăuți — *Чернівецька область*). Spațializarea celor **341 de unități administrativ-statistice din 1910** în raport cu frontiera de stat actuală relevă următorul bilanț:

- **Astăzi în România 🇷🇴 (județul Suceava)**: **149 de localități** din nomenclatorul anului 1910, care însumau la 31 decembrie 1910 **295.446 locuitori** (37,17% din populația civilă a Bucovinei), cu următoarea structură în 1910: **64,9% români** (`191.771`), **13,5% germani** (`39.882`), **8,5% evrei** (`25.126`), **4,8% ruteni** (`14.129`), **3,7% huțani** (`10.996`), **2,8% maghiari** (`8.221`), **1,4% poloni** (`4.180`) și **0,4% lipoveni** (`1.141`).
- **Astăzi în Ucraina 🇺🇦 (regiunea Cernăuți)**: **192 de localități și suburbii** din nomenclatorul anului 1910, care însumau la 1910 **499.423 locuitori** (62,83% din populația civilă a provinciei), având în 1910 următoarea compoziție: **47,9% ruteni** (`239.428`), **16,3% români** (`81.483`), **15,6% evrei** (`77.793`), **7,5% huțani** (`37.316`), **6,6% germani** (`33.191`), **5,3% poloni** (`26.400`), **0,4% maghiari** (`2.170`) și **0,4% lipoveni** (`2.091`).

Frontiera trasată în 1940 nu a urmat o linie strict etnografică: la nord de graniță, în Ucraina de astăzi, au rămas peste **81.400 de români** (la nivelul recensământului din 1910) în salba compactă de mari comune românești din jurul Storojinețului, Hlibocăi, Herței adiacente și Boianului (*Boian*, *Mahala*, *Ostrița*, *Voloca pe Derelui*, *Cuciurul Mare*, *Crasna*, *Ciudeiu*, *Pătrăuți pe Siret*, *Cupca*, *Suceveni*, *Iordănești*, *Ropcea*, *Băhrinești*), în timp ce la sud de graniță, în România, au rămas sate huțule și ucrainene (*Izvoarele Sucevei / Șipot*, *Ulma*, *Brodina*, *Bălcăuți*, *Negostina*, *Călinești-Cuparencu*), astăzi protejate prin statutul minorităților naționale. Totodată, secolul al XX-lea a schimbat ireversibil tabloul multietnic al anului 1910: evacuarea germanilor și a polonilor (*Heim ins Reich*, 1940, respectiv repatrierea postbelică), strămutarea secuilor bucovineni în Bácska și apoi în Tolna/Baranya (1941–1945) și tragedia Holocaustului asupra evreimii bucovinene (1941–1944) au stins aproape integral patru dintre cele opt culori ale paletei lui Ion Nistor.

---

## 8. Arhitectura tehnică a aplicației cartografice interactive

Pentru a transforma planșa statică de la 1910 într-un instrument modern de cercetare istorică și spațială, aplicația web dezvoltată folosește exclusiv standarde deschise, cloud-native și randare accelerată WebGL / Canvas / SVG:

1. **Georeferențiere polinomială de ordinul II și tile-uri statice WebP locale**: Intersecțiile caroiajului geografic din 30 în 30 de minute ($22^\circ 30' \dots 24^\circ 00'\text{ E Paris} \times 47^\circ 30' \dots 48^\circ 30'\text{ N}$) au fost detectate sub-pixel pe ambele scanări originale, transformate din datumul habsburgic **MGI / Bessel 1841 (Ferro/Paris)** în `EPSG:4326` / `EPSG:3857` și reproiectate prin `GDAL/rasterio` în piramide locale de tile-uri statice WebP (`z = 7..12`, 865 tile-uri pentru ediția română în `public/tiles/nistor-ro/` și 864 tile-uri pentru ediția germană în `public/tiles/nistor-de/`), afișabile la cerere cu opacitate reglabilă.
2. **Vectorizarea limitei istorice a Bucovinei și integrarea OpenStreetMap în `PMTiles`**: Hotarul exterior din 1910 (diferențiat în `Frontiera Imperiului` și `Hotarul Bucovinei`), limitele celor 11 căpitănii și ale preturilor, frontiera de stat actuală România–Ucraina, rețeaua hidrografică ierarhizată și căile ferate istorice extrase din **OpenStreetMap** au fost împachetate într-o singură arhivă multi-strat **PMTiles** (`public/data/bukovina-1910.pmtiles`, 10 straturi vectoriale servite prin cereri HTTP `Range` direct în `MapLibre GL JS`, fără server de tile-uri).
3. **Date atributare în format `GeoParquet` citite direct în browser**: Întregul set de date unificat 1900–1910 (îmbogățit cu identificatori **Wikidata**, linkuri și rezumate istorice **Wikipedia** în limba română și încadrarea actuală România / Ucraina) este stocat în format binar columnar **GeoParquet 1.1** (`public/data/localities.parquet`, doar 158 KB pentru 341 de localități și peste 45 de atribute!) și decodat direct în client prin biblioteca `hyparquet` și un parser WKB IEEE-754.
4. **Comutare instantanee între Modul Clasic (100% vectorial Ion Nistor, `RO` / `DE`) și Modul Modern (`OpenFreeMap Positron`)**:
   - În **Modul Clasic**, harta ascunde fundalul modern și reconstruiește fidel estetica litografiei Göbl-Rasidescu doar din vectori: hârtie velină crem, banda portocalie a hotarului Bucovinei, râurile din OSM etichetate curbat în ortografia epocii, inscripțiile arcuite ale teritoriilor vecine (`GALIȚIA` / `GALIZIEN`, `UNGARIA` / `SIEBENBÜRGEN`), precum și un **cadru exterior `SVG` calculat dinamic la 60 FPS** care proiectează în timp real, la orice zoom sau deplasare, scara gradată din $5'$ în $5'$ cu **longitudini Ferro sus și Paris jos**, stema vectorială a Bucovinei (`stema-ro.svg` / `stema-de.svg`), cartușul titlului, explicația interactivă a culorilor, legenda și scara grafică vie!
   - În **Modul Modern**, toate diagramele și limitele istorice se suprapun peste fundalul vectorial curat **OpenFreeMap Positron**, permițând compararea a **6 moduri tematice** (`1910 Etnografic Nistor`, `1900 Etnografic`, `1900 ↔ 1910 Inele concentrice comparative`, `1910 Limba de conversație Viena`, `1900 Confesional`, `Prezent: România vs. Ucraina`).
5. **Grafice interactive de înaltă performanță cu `uPlot`**: La simplul mouseover peste orice diagramă din hartă (precum și în fișa enciclopedică deschisă la clic sau în fereastra modală de analiză), graficele `uPlot` afișează instantaneu comparația pe etnii `1900 vs. 1910` și discrepanța metodologică dintre etnie și *Umgangssprache*.

---

## 9. Surse, izvoare și bibliografie

### Izvoare cartografice și statistice primare
1. **Nistor, Ion I.** (c. 1915), *Harta etnografică a Bucovinei întocmită pe temeiul recenzământului oficial din 1910*, Scara 1:300.000, Lito Göbl-Rasidescu, București. Copie digitală în colecția *Bukovina Society of the Americas*: https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnic_Distribution_1910_Romanian.jpg
2. **Nistor, Ion I.** (1918 [1919]), *Ethnographische Landkarte der Bukowina nach der Volkszählung von 1910*, Maßstab 1:350.000, Lito Göbl-Rasidescu, București (anexă la *Der nationale Kampf in der Bukowina*). Copie digitală în colecția *Bukovina Society of the Americas*: https://bukovinasociety.org/wp-content/uploads/2019/12/BSA.Image_Map_Bukovina_Ethnographic-1910-scaled.jpg
3. **Statistisches Landesamt des Herzogtums Bukowina** (1913), *Die Ergebnisse der Volks- und Viehzählung vom 31. Dezember 1910 im Herzogtume Bukowina nach den Angaben der k. k. Statistischen Zentral-Kommission in Wien*, în *Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina*, Heft XVII, Czernowitz (izvorul oficial direct al tabelelor lui I. E. Torouțiu și al hărții lui Ion I. Nistor).
4. **Torouțiu, Ilie E.** (1916), *Poporația și clasele sociale din Bucovina*, Biblioteca „Bucovina” nr. 1, Tipografia „Lupta” N. Stroilă, București (în special `P. Tabela Generală`, pp. 61–82, și `Q. Tabela Auxiliară`, pp. 121–125). Ediție digitală *Biblioteca Cernăuți*: https://bibliotecacernauti.com/images/carte_pdf/Carti_si_reviste_SB/Toroutiu-I.E.-Populatia-si-clasele-sociale-din-Bucovina.-Bucuresti-1916.pdf
5. **k. k. Statistische Zentralkommission** (1907), *Gemeindelexikon der im Reichsrate vertretenen Königreiche und Länder. Bearbeitet auf Grund der Ergebnisse der Volkszählung vom 31. Dezember 1900. XIII: Bukowina*, k. k. Hof- und Staatsdruckerei, Wien. Set de date tabular preluat prin *European Peoples Atlas*: https://europeanpeoplesatlas.org/sources

### Izvoare memorialistice și literatură de specialitate
6. **Spânu, Alin; Șperlea, Florin** (coord.) (2015), *Românii în „Marele Război”. Anul 1915. Documente, impresii, mărturii*, Editura Militară / ISPAIM, București — **Documentul nr. 87** (pp. 205–211, în special **Nota 226**, p. 208, reprodus după **Radu R. Rosetti**, *Mărturisiri (1914–1919)*, ed. Maria Georgescu, Editura Modelism, București, 1997, pp. 58–63): https://biblioteca-digitala.ro/reviste/carte/ISPAIM/Romanii-Marele-Razboi-anul-1915_2015.pdf
7. **Nistor, Ion I.** (1915), *Românii și rutenii în Bucovina. Studiu istoric și statistic*, Edițiunea Academiei Române, Librăriile Socec & Comp., C. Sfetea, Pavel Suru, București, XX + 209 p.
8. **Nistor, Ion I.** (1918), *Der nationale Kampf in der Bukowina. Mit einer ethnographischen Karte der Bukowina*, Institutul de Arte Grafice Carol Göbl S-sor I. St. Rasidescu, București, XVIII + 227 p.
9. **Kaindl, Raimund Friedrich** (1894), *Die Huzulen. Ihr Leben, ihre Sitten und ihre Volksüberlieferung*, Alfred Hölder, Wien.
10. **Kaindl, Raimund Friedrich** (1915), „Das Ansiedlungswesen in der Bukowina” / note etnografice asupra recensământului din 1910, în *Petermanns Geographische Mitteilungen*, Jg. 61, Justus Perthes, Gotha.
11. **Brix, Emil** (1982), *Die Umgangssprachen in Altösterreich zwischen Agitation und Assimilation. Die Sprachenstatistik in den zisleithanischen Volkszählungen 1880 bis 1910*, Böhlau, Wien–Köln–Graz.
12. **Ungureanu, Constantin** (2003), *Bucovina în perioada stăpânirii austriece (1774–1918): aspecte etnodemografice și confesionale*, Editura Civitas, Chișinău.
13. **Iacobescu, Mihai** (1993), *Din istoria Bucovinei, vol. I (1774–1862): De la administrația militară la autonomia provincială*, Editura Academiei Române, București.

### Surse geospațiale, enciclopedice și componente software deschise
14. **OpenStreetMap Contributors** (2026), date vectoriale pentru hidrografie, căi ferate, localități și frontiere de stat (extrase prin Overpass API, licență ODbL): https://www.openstreetmap.org
15. **OpenFreeMap** (Zsolt Ero), stilul cartografic vectorial *Positron* bazat pe schema OpenMapTiles: https://openfreemap.org (`https://tiles.openfreemap.org/styles/positron`)
16. **Wikidata & Wikipedia în limba română**, identificatori de entități (`Q-ID`) și extrase enciclopedice pentru localitățile din județul Suceava și regiunea Cernăuți: https://www.wikidata.org · https://ro.wikipedia.org · portret Ion I. Nistor (*Luceafărul*, aprilie 1914): https://commons.wikimedia.org/wiki/File:Ion_Nistor_Luceaferul_Apr_1914.jpg
17. **Tehnologii open-source utilizate**: [MapLibre GL JS](https://maplibre.org), [PMTiles / Protomaps](https://protomaps.com/docs/pmtiles), [GeoParquet 1.1](https://geoparquet.org) + [hyparquet](https://github.com/hyparam/hyparquet), [uPlot](https://github.com/leeoniya/uPlot), [GDAL / OGR](https://gdal.org) și [Vite](https://vite.dev).
18. **Cod sursă și date deschise (CSV, GeoParquet, PMTiles, Docker)**: https://github.com/geospatialorg/harta-bucovina-nistor-1910
