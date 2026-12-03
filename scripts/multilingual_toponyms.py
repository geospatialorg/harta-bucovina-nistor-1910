#!/usr/bin/env python3
"""
Complete 7-language historical & established exonym toponymy generator
for all 341 Bukovina localities and 137 OSM river features:
  - RO (Română — 1910 Nistor historical form)
  - DE (Deutsch — 1900/1910 official Austro-German form)
  - EN (English — established international / historical exonyms)
  - PL (Polski — established Polish Bukovina exonyms + Gemeindelexikon 1907 / Polish orthography)
  - UK (Українська — 341/341 Ukrainian Cyrillic)
  - HU (Magyar — established Hungarian exonyms: Sebők / Székely / Austro-Hungarian + standard Latin)
  - HE (עברית — 341/341 Hebrew script: traditional Jewish Bukovina exonyms + Academy phonetic transcription)
"""

import json
import os
import re
import unicodedata

WIKIDATA_CACHE = "/Users/vasilecraciunescu/.gemini/antigravity/brain/c8d666d7-12a7-4192-b21c-c5937c036ec7/scratch/wikidata_entities.json"
FROZEN_TOPONYMS_JSON = "data/bukovina-toponyms-7lang.json"

# QIDs that are shared between parent/suburb or twin communes, or had imprecise matches, or post-1945 renamings
SKIP_QID_IDS = {
    "cernauti_urban_04",  # Mănăsterisca shared Q157725
    "suceava_04",         # Buninți shared Mihoveni
    "cernauti_rural_22",  # Mamaiești Noi
    "cernauti_rural_23",  # Mamaiești Vechi
    "storojinet_01",      # Augustendorf
    "storojinet_02",      # Bănila Moldovenească
    "siret_29",           # Stănești de jos
    "siret_30",           # Stănești de sus
    "gura_humorului_04",  # Bori
    "gura_humorului_23",  # Pârtești de sus
    "suceava_16",         # Ițcani gară
    "suceava_17",         # Ițcani Noi
    "radauti_02",         # Badeuț român
    "radauti_03",         # Badeuț nemțesc
    "radauti_23",         # Șipotul Cameral
    "siret_17",           # Hliboca
    "siret_28",           # Slobozia Berlincei
    "vijnita_24",         # Șipotul privat
    "storojinet_17",      # Huta Veche
    "gura_humorului_29",  # Stupca (modern Ciprian Porumbescu)
    "gura_humorului_30",  # Valea-Sacă (modern Valea Moldovei)
    "suceava_12",         # Hatna (modern Dărmănești)
    "radauti_06",         # Carlsberg (modern Gura Putnei)
    "radauti_11",         # Fürstenthal (modern Voievodeasa)
    "campulung_21",       # Rușii pe Boul (modern Paltinu)
}

# 1. Complete Ukrainian overrides for missing/imprecise rows so 341/341 are in Ukrainian Cyrillic
UK_OVERRIDES = {
    "campulung_10": "Фрасин",
    "suceava_11": "Геурень",
    "radauti_02": "Бадеуць (рум.)",
    "radauti_03": "Німецькі Бадеуць",
    "radauti_09": "Старі Фратівці (рум.)",
    "radauti_10": "Німецькі Старі Фратівці",
    "radauti_18": "Сату-Маре (рум.)",
    "radauti_19": "Німецьке Сату-Маре",
    "siret_29": "Долішні Станівці",
    "siret_30": "Горішні Станівці",
    "siret_34": "Тереблече (рум.)",
    "siret_35": "Німецьке Тереблече",
    "cernauti_rural_17": "Приватні Ленківці",
    "cernauti_rural_18": "Камеральні Ленківці",
    "storojinet_01": "Ауґустендорф",
    "storojinet_02": "Банилів-Підгірний",
}

# 2. Established English exonyms & historical names for special / twin / renamed settlements
EN_OVERRIDES = {
    "cernauti_urban_00": "Chernivtsi",
    "cernauti_urban_01": "Horecha",
    "cernauti_urban_02": "Kalichanka",
    "cernauti_urban_03": "Klokuchka",
    "cernauti_urban_04": "Manastyryska",
    "cernauti_urban_05": "Rosha",
    "cernauti_rural_02": "Boiany",
    "cernauti_rural_07": "Chicera",
    "cernauti_rural_09": "Kut-Bainskyi",
    "cernauti_rural_13": "Gogolina",
    "cernauti_rural_14": "Nova Zhuchka",
    "cernauti_rural_15": "Stara Zhuchka",
    "cernauti_rural_17": "Lenkivtsi (Private)",
    "cernauti_rural_18": "Lenkivtsi (Cameral)",
    "cernauti_rural_19": "Liudyhorecha",
    "cernauti_rural_22": "Novi Mamaivtsi",
    "cernauti_rural_23": "Stari Mamaivtsi",
    "cernauti_rural_27": "Novoselytsia",
    "cernauti_rural_29": "Rarancea",
    "cernauti_rural_32": "Rohizna",
    "cernauti_rural_33": "Sadhora",
    "cernauti_rural_34": "Dolishni Sherivtsi",
    "cernauti_rural_38": "Toporivtsi",
    "cotman_00": "Kitsman",
    "cotman_02": "Khlivyshche",
    "cotman_06": "Havrylivtsi",
    "cotman_15": "Piadykivtsi",
    "cotman_16": "Revakivtsi",
    "vascauti_00": "Vashkivtsi",
    "vijnita_00": "Vyzhnytsia",
    "vijnita_02": "Berehomet",
    "vijnita_04": "Kyselytsi",
    "vijnita_18": "Ust-Putyla",
    "vijnita_20": "Rivnia",
    "vijnita_23": "Putyla",
    "vijnita_24": "Shepit",
    "storojinet_00": "Storozhynets",
    "storojinet_01": "Augustendorf",
    "storojinet_02": "Banyliv-Pidhirnyi",
    "storojinet_09": "Chudei",
    "storojinet_12": "Krasnoilsk",
    "storojinet_13": "Krasna Putna",
    "storojinet_16": "Nova Krasnoshora",
    "storojinet_17": "Stara Krasnoshora",
    "siret_00": "Siret",
    "siret_01": "Bahrinești",
    "siret_12": "Bila Krynytsia",
    "siret_16": "Dornești",
    "siret_17": "Hlyboka",
    "siret_21": "Sfântu Onufrie",
    "siret_26": "Sinăuții de Jos",
    "siret_27": "Verchni Synivtsi",
    "siret_28": "Slobidka",
    "siret_29": "Nyzhni Stanivtsi",
    "siret_30": "Verkhni Stanivtsi",
    "siret_34": "Terebleche (Rom.)",
    "siret_35": "Terebleche (Ger.)",
    "siret_36": "Țibeni",
    "radauti_00": "Rădăuți",
    "radauti_01": "Măneuți",
    "radauti_02": "Bădeuți (Rom.)",
    "radauti_03": "Bădeuți (Ger.)",
    "radauti_06": "Carlsberg",
    "radauti_09": "Frătăuții Vechi (Rom.)",
    "radauti_10": "Frătăuții Vechi (Ger.)",
    "radauti_11": "Fürstenthal",
    "radauti_18": "Satu Mare (Rom.)",
    "radauti_19": "Satu Mare (Ger.)",
    "radauti_20": "Seletyn",
    "radauti_23": "Izvoarele Sucevei",
    "suceava_00": "Suceava",
    "suceava_04": "Buninți",
    "suceava_11": "Găureni",
    "suceava_12": "Hatna",
    "suceava_14": "Sfântu Ilie",
    "suceava_16": "Ițcani",
    "suceava_17": "Ițcanii Noi",
    "gura_humorului_00": "Gura Humorului",
    "gura_humorului_02": "Băișești",
    "gura_humorului_04": "Bori",
    "gura_humorului_08": "Cacica",
    "gura_humorului_14": "Dealu Ederii",
    "gura_humorului_18": "Vornicenii Mari",
    "gura_humorului_23": "Pârteștii de Sus",
    "gura_humorului_27": "Solca",
    "gura_humorului_29": "Stupca",
    "gura_humorului_30": "Valea Seacă",
    "campulung_00": "Câmpulung Moldovenesc",
    "campulung_20": "Rușii Moldoviței",
    "campulung_21": "Rușii pe Boul",
    "campulung_27": "Vatra Dornei",
    "zastavna_00": "Zastavna",
    "zastavna_14": "Luka",
}

# 3. Established Polish Bukovina exonyms (historiography, Polish villages in Bukovina, & Gemeindelexikon 1907)
PL_OVERRIDES = {
    "cernauti_urban_00": "Czerniowce",
    "cernauti_urban_01": "Horecza",
    "cernauti_urban_02": "Kaliczanka",
    "cernauti_urban_03": "Kłokuczka",
    "cernauti_urban_04": "Manasterzyska",
    "cernauti_urban_05": "Rosza",
    "cernauti_rural_02": "Bojany",
    "cernauti_rural_06": "Czernawka",
    "cernauti_rural_07": "Kiczera",
    "cernauti_rural_09": "Kut Bainski",
    "cernauti_rural_13": "Gogolina",
    "cernauti_rural_14": "Nowa Żuczka",
    "cernauti_rural_15": "Stara Żuczka",
    "cernauti_rural_17": "Lenkowce Prywatne",
    "cernauti_rural_18": "Lenkowce Kameralne",
    "cernauti_rural_19": "Ludihorecza",
    "cernauti_rural_22": "Nowe Mamajowce",
    "cernauti_rural_23": "Stare Mamajowce",
    "cernauti_rural_27": "Nowosielica",
    "cernauti_rural_28": "Ostrzyca",
    "cernauti_rural_29": "Rarańcza",
    "cernauti_rural_32": "Rohozna",
    "cernauti_rural_33": "Sadagóra",
    "cernauti_rural_34": "Szerowce Dolne",
    "cernauti_rural_35": "Szerowce Górne",
    "cernauti_rural_36": "Szubraniec",
    "cernauti_rural_37": "Strylecki Kut",
    "cernauti_rural_38": "Toporowce",
    "cotman_00": "Kocmań",
    "cotman_02": "Chliwiszcze",
    "cotman_06": "Hawryłowce",
    "cotman_10": "Łużany",
    "cotman_12": "Nepołokowce",
    "cotman_15": "Piadykowce",
    "cotman_16": "Rewakowce",
    "cotman_19": "Szypińce",
    "vascauti_00": "Waszkowce",
    "vascauti_02": "Baniłów Ruski",
    "vijnita_00": "Wyżnica",
    "vijnita_02": "Berhomet nad Seretem",
    "vijnita_04": "Kiselice",
    "vijnita_06": "Dichteniec",
    "vijnita_07": "Dołhopole",
    "vijnita_18": "Uście Putyły",
    "vijnita_20": "Riwna",
    "vijnita_23": "Putyła",
    "vijnita_24": "Szepit",
    "storojinet_00": "Storożyniec",
    "storojinet_01": "Augustendorf",
    "storojinet_02": "Baniłów Mołdawski",
    "storojinet_08": "Czeresz",
    "storojinet_09": "Czudej",
    "storojinet_12": "Krasna Ilska",
    "storojinet_13": "Krasna Putna",
    "storojinet_16": "Nowa Huta",
    "storojinet_17": "Stara Huta",
    "storojinet_18": "Idżestie",
    "storojinet_20": "Żadowa",
    "storojinet_22": "Piotrowce nad Seretem",
    "siret_00": "Seret",
    "siret_01": "Bahrineszty",
    "siret_09": "Czerepkowce",
    "siret_12": "Biała Krynica",
    "siret_16": "Hadikfalva",
    "siret_17": "Hliboka",
    "siret_21": "Św. Onufry",
    "siret_26": "Synowce Dolne",
    "siret_27": "Synowce Górne",
    "siret_28": "Słobódka Berlińska",
    "siret_29": "Stanowce Dolne",
    "siret_30": "Stanowce Górne",
    "siret_34": "Tereblecze Rumuńskie",
    "siret_35": "Tereblecze Niemieckie",
    "siret_36": "Istensegits",
    "radauti_00": "Radowce",
    "radauti_01": "Andrasfalva",
    "radauti_02": "Badeutz Rumuński",
    "radauti_03": "Badeutz Niemiecki",
    "radauti_06": "Karlsberg",
    "radauti_08": "Nowe Fratauce",
    "radauti_09": "Stare Fratauce Rumuńskie",
    "radauti_10": "Stare Fratauce Niemieckie",
    "radauti_11": "Fürstenthal",
    "radauti_16": "Miliszowce",
    "radauti_17": "Putna",
    "radauti_18": "Satulmare Rumuńskie",
    "radauti_19": "Satulmare Niemieckie",
    "radauti_20": "Seletyn",
    "radauti_22": "Suczawica",
    "radauti_23": "Szypot Kameralny",
    "radauti_24": "Wików Dolny",
    "radauti_25": "Wików Górny",
    "suceava_00": "Suczawa",
    "suceava_02": "Bosancze",
    "suceava_04": "Bunince",
    "suceava_11": "Gaureni",
    "suceava_12": "Hatna",
    "suceava_13": "Fogadjisten",
    "suceava_14": "Św. Eliasz",
    "suceava_16": "Itzkany",
    "suceava_17": "Nowe Itzkany",
    "suceava_24": "Mitok Dragomirski",
    "gura_humorului_00": "Gura Humora",
    "gura_humorului_02": "Bajeszeszti",
    "gura_humorului_04": "Bori",
    "gura_humorului_08": "Kaczyka",
    "gura_humorului_14": "Lichtenberg",
    "gura_humorului_18": "Józefówka",
    "gura_humorului_22": "Parteszti Dolne",
    "gura_humorului_23": "Parteszti Górne",
    "gura_humorului_24": "Plesza",
    "gura_humorului_25": "Pojana Mikuli",
    "gura_humorului_27": "Solka",
    "gura_humorului_28": "Nowy Sołoniec",
    "gura_humorului_29": "Stupka",
    "gura_humorului_30": "Walea Saka",
    "gura_humorului_31": "Woronec",
    "campulung_00": "Kimpulung Mołdawski",
    "campulung_04": "Kirlibaba",
    "campulung_08": "Dorna Kandreny",
    "campulung_14": "Jakubeny",
    "campulung_18": "Pozoritta",
    "campulung_20": "Ruska Mołdawica",
    "campulung_21": "Russ pe Boul",
    "campulung_24": "Stulpikany",
    "campulung_26": "Wama",
    "campulung_27": "Watra Dorna",
    "campulung_28": "Watra Mołdawica",
    "zastavna_00": "Zastawna",
    "zastavna_14": "Łuka",
    "zastavna_17": "Okna",
    "zastavna_27": "Werenczanka",
}

# 4. Established Hungarian exonyms (Sebők László, Bukovina Székely settlements, Austro-Hungarian maps)
HU_EXONYMS = {
    "cernauti_urban_00": "Csernovic",
    "cernauti_urban_01": "Horecsa",
    "cernauti_urban_02": "Kalicsanka",
    "cernauti_urban_03": "Klokucska",
    "cernauti_urban_04": "Manaszteriszka",
    "cernauti_urban_05": "Rosa",
    "cernauti_rural_02": "Boján",
    "cernauti_rural_14": "Újzsucska",
    "cernauti_rural_15": "Ózsucska",
    "cernauti_rural_22": "Újmamajest",
    "cernauti_rural_23": "Ómamajest",
    "cernauti_rural_27": "Novoszelica",
    "cernauti_rural_29": "Rarancsa",
    "cernauti_rural_33": "Szadagóra",
    "cernauti_rural_38": "Toporóc",
    "cotman_00": "Kocmán",
    "cotman_10": "Luzsány",
    "cotman_12": "Nepolokóc",
    "vascauti_00": "Vaskóc",
    "vijnita_00": "Vizsnica",
    "vijnita_02": "Berhomet",
    "vijnita_18": "Uscse Putilla",
    "vijnita_23": "Putilla",
    "storojinet_00": "Sztorozsinec",
    "storojinet_01": "Augusztendorf",
    "storojinet_02": "Moldvabanyila",
    "storojinet_09": "Csudej",
    "storojinet_12": "Krasznailszk",
    "storojinet_13": "Krasznaputna",
    "storojinet_16": "Újhuta",
    "storojinet_17": "Óhuta",
    "siret_00": "Szeretvásár",
    "siret_01": "Bahrinest",
    "siret_03": "Laudonfalva",
    "siret_12": "Fehérkút",
    "siret_16": "Hadikfalva",
    "siret_17": "Hliboka",
    "siret_21": "Szentonufri",
    "siret_26": "Alsószinóc",
    "siret_27": "Felsőszinóc",
    "siret_29": "Alsósztanest",
    "siret_30": "Felsősztanest",
    "siret_34": "Oláhtereblecse",
    "siret_35": "Némettereblecse",
    "siret_36": "Istensegíts",
    "radauti_00": "Radóc",
    "radauti_01": "Andrásfalva",
    "radauti_02": "Oláhbadeóc",
    "radauti_03": "Németbadeóc",
    "radauti_06": "Karlsberg",
    "radauti_08": "Újfretóc",
    "radauti_09": "Oláhófretóc",
    "radauti_10": "Németófretóc",
    "radauti_11": "Fürstenthal",
    "radauti_13": "Alsóhorodnik",
    "radauti_14": "Felsőhorodnik",
    "radauti_16": "Milisóc",
    "radauti_17": "Putna",
    "radauti_18": "Oláhszatulmare",
    "radauti_19": "Németszatulmare",
    "radauti_20": "Szeletin",
    "radauti_22": "Szucsávica",
    "radauti_24": "Alsóvikó",
    "radauti_25": "Felsővikó",
    "suceava_00": "Szucsáva",
    "suceava_02": "Boszancse",
    "suceava_12": "Hatna",
    "suceava_13": "Fogadjisten",
    "suceava_14": "Szentillye",
    "suceava_16": "Icskány",
    "suceava_17": "Újicskány",
    "suceava_24": "Mitók",
    "gura_humorului_00": "Gurahumora",
    "gura_humorului_04": "Bori",
    "gura_humorului_08": "Kacsika",
    "gura_humorului_14": "Lichtenberg",
    "gura_humorului_18": "Józseffalva",
    "gura_humorului_25": "Kismező",
    "gura_humorului_27": "Szolka",
    "gura_humorului_28": "Újszolonec",
    "gura_humorului_29": "Sztupka",
    "gura_humorului_31": "Voronec",
    "campulung_00": "Moldvahosszúmező",
    "campulung_04": "Kirlibaba",
    "campulung_08": "Dornakandreny",
    "campulung_14": "Jakobény",
    "campulung_18": "Pozsorita",
    "campulung_24": "Sztulpikány",
    "campulung_26": "Váma",
    "campulung_27": "Dornavátra",
    "campulung_28": "Moldvavátra",
    "zastavna_00": "Zasztavna",
    "zastavna_17": "Okna",
    "zastavna_27": "Verencsanka",
}

# 5. Established Hebrew / Yiddish Jewish Bukovina exonyms
HE_EXONYMS = {
    "cernauti_urban_00": "צ׳רנוביץ",
    "cernauti_urban_01": "הורצ׳ה",
    "cernauti_urban_02": "קליצ׳נקה",
    "cernauti_urban_03": "קלוקוצ׳קה",
    "cernauti_urban_04": "מנסטריסקה",
    "cernauti_urban_05": "רושה",
    "cernauti_rural_02": "בויאן",
    "cernauti_rural_06": "צ׳רנאווקה",
    "cernauti_rural_14": "ז׳וצ׳קה החדשה",
    "cernauti_rural_15": "ז׳וצ׳קה הישנה",
    "cernauti_rural_17": "לנקאוץ פרטי",
    "cernauti_rural_18": "לנקאוץ קמרלי",
    "cernauti_rural_22": "ממאיישטי החדשה",
    "cernauti_rural_23": "ממאיישטי הישנה",
    "cernauti_rural_27": "נובוסליצה",
    "cernauti_rural_28": "אוסטריצה",
    "cernauti_rural_29": "ררנצ׳ה",
    "cernauti_rural_32": "רוהוזנה",
    "cernauti_rural_33": "סדיגורה",
    "cernauti_rural_38": "טופוראוץ",
    "cotman_00": "קוצמן",
    "cotman_10": "לוז׳אני",
    "cotman_12": "נפולוקאוץ",
    "vascauti_00": "ושקאוץ",
    "vascauti_02": "באנילה הרוסית",
    "vascauti_13": "סטניבצי",
    "vijnita_00": "ויז׳ניץ",
    "vijnita_02": "ברגומט",
    "vijnita_18": "אוסט-פוטילה",
    "vijnita_23": "פוטילה",
    "vijnita_24": "שפיט",
    "storojinet_00": "סטורוז׳ינץ",
    "storojinet_01": "אוגוסטנדורף",
    "storojinet_02": "באנילה המולדבית",
    "storojinet_09": "צ׳ודיי",
    "storojinet_12": "קרסנה אילסקי",
    "storojinet_13": "קרסנה פוטנה",
    "storojinet_15": "דווידני",
    "storojinet_16": "הוטה החדשה",
    "storojinet_17": "הוטה הישנה",
    "storojinet_20": "ז׳אדובה",
    "siret_00": "סירט",
    "siret_03": "לאודונפלווה",
    "siret_09": "צ׳רפקאוץ",
    "siret_12": "פנטנה אלבה",
    "siret_16": "הדיקפלווה",
    "siret_17": "הליבוקה",
    "siret_26": "סינאוץ תחתית",
    "siret_27": "סינאוץ עילית",
    "siret_29": "סטנשטי תחתית",
    "siret_30": "סטנשטי עילית",
    "siret_34": "טרבלצ׳ה הרומנית",
    "siret_35": "טרבלצ׳ה הגרמנית",
    "siret_36": "אישטנשגיטש",
    "radauti_00": "רדאוץ",
    "radauti_01": "אנדרשפלווה",
    "radauti_02": "בדאוץ הרומנית",
    "radauti_03": "בדאוץ הגרמנית",
    "radauti_06": "קרלסברג",
    "radauti_08": "פרטאוץ החדשה",
    "radauti_09": "פרטאוץ הישנה (רומ׳)",
    "radauti_10": "פרטאוץ הישנה (גרמ׳)",
    "radauti_11": "פירסטנטל",
    "radauti_13": "הורודניק תחתית",
    "radauti_14": "הורודניק עילית",
    "radauti_16": "מילישאוץ",
    "radauti_17": "פוטנה",
    "radauti_18": "סאטו מארה (רומ׳)",
    "radauti_19": "סאטו מארה (גרמ׳)",
    "radauti_20": "סלטין",
    "radauti_22": "סוצ׳ביצה",
    "radauti_24": "ויקוב תחתית",
    "radauti_25": "ויקוב עילית",
    "suceava_00": "סוצ׳אווה",
    "suceava_12": "האטנה",
    "suceava_13": "פוגדאישטן",
    "suceava_14": "ספנטו איליה",
    "suceava_16": "איצקני",
    "suceava_17": "איצקני החדשה",
    "gura_humorului_00": "גורה הומורה",
    "gura_humorului_04": "בורי",
    "gura_humorului_08": "קצ׳יקה",
    "gura_humorului_11": "קשוונה",
    "gura_humorului_14": "ליכטנברג",
    "gura_humorului_16": "יאסלובץ",
    "gura_humorului_18": "יוזפפלווה",
    "gura_humorului_27": "סולקה",
    "gura_humorului_28": "סולונץ החדשה",
    "gura_humorului_29": "סטופקה",
    "gura_humorului_31": "וורונץ",
    "campulung_00": "קימפולונג",
    "campulung_04": "קירליבבה",
    "campulung_10": "פראסין",
    "campulung_14": "יאקובני",
    "campulung_16": "אוסטרה",
    "campulung_24": "סטולפיקני",
    "campulung_26": "ואמה",
    "campulung_27": "ואטרה דורניי",
    "campulung_28": "מולדוביצה",
    "zastavna_00": "זסטבנה",
    "zastavna_17": "אוקנה",
    "zastavna_27": "וירנצ׳אנקה",
}


def norm_ascii(s):
    s = unicodedata.normalize("NFKD", str(s or "")).encode("ascii", "ignore").decode("ascii").lower()
    return "".join(ch for ch in s if ch.isalnum())


def clean_wiki_label(lbl):
    if not lbl:
        return ""
    s = re.sub(r"\s*\([^)]*\)\s*", "", str(lbl)).strip()
    s = re.sub(r",.*$", "", s).strip()
    return s


def stem_similar(a, b):
    na, nb = norm_ascii(a), norm_ascii(b)
    if not na or not nb:
        return False
    for src, dst in [
        ("w", "v"), ("ch", "c"), ("cz", "c"), ("sz", "s"),
        ("zh", "j"), ("kh", "h"), ("k", "c"), ("y", "i"),
        ("tz", "t"), ("ts", "t"), ("sh", "s"),
    ]:
        na = na.replace(src, dst)
        nb = nb.replace(src, dst)
    return na[:3] == nb[:3] or na[:4] in nb or nb[:4] in na


# Standard BGN/PCGN Ukrainian Cyrillic -> English Latin romanization
UK_TO_EN_MAP = {
    "а": "a", "б": "b", "в": "v", "г": "h", "ґ": "g", "д": "d", "е": "e",
    "є": "ie", "ж": "zh", "з": "z", "и": "y", "і": "i", "ї": "i", "й": "i",
    "к": "k", "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r",
    "с": "s", "т": "t", "у": "u", "ф": "f", "х": "kh", "ц": "ts", "ч": "ch",
    "ш": "sh", "щ": "shch", "ь": "", "ю": "iu", "я": "ia", "'": "", "’": "", "ʼ": "",
}

# Ukrainian Cyrillic -> Polish orthography romanization
UK_TO_PL_MAP = {
    "а": "a", "б": "b", "в": "w", "г": "h", "ґ": "g", "д": "d", "е": "e",
    "є": "je", "ж": "ż", "з": "z", "и": "y", "і": "i", "ї": "ji", "й": "j",
    "к": "k", "л": "ł", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r",
    "с": "s", "т": "t", "у": "u", "ф": "f", "х": "ch", "ц": "c", "ч": "cz",
    "ш": "sz", "щ": "szcz", "ь": "", "ю": "ju", "я": "ja", "'": "", "’": "", "ʼ": "",
}


def translit_uk(text, table, word_init_overrides=None):
    if not text:
        return ""
    word_init_overrides = word_init_overrides or {}
    out_words = []
    for w in re.split(r"(\s+|-)", text):
        if not w or re.match(r"^(\s+|-)$", w):
            out_words.append(w)
            continue
        res = []
        for idx, ch in enumerate(w):
            low = ch.lower()
            is_up = ch != low
            if idx == 0 and low in word_init_overrides:
                rep = word_init_overrides[low]
            elif low == "л" and table is UK_TO_PL_MAP and idx + 1 < len(w) and w[idx + 1].lower() in ("і", "є", "я", "ю", "ь"):
                rep = "l"
            else:
                rep = table.get(low, low)
            if is_up and rep:
                rep = rep[0].upper() + rep[1:]
            res.append(rep)
        out_words.append("".join(res))
    return "".join(out_words)


def translit_ro_word_to_hebrew(word):
    """Phonetic Romanian / Austro-Bukovinian word transcriber into Hebrew script."""
    w = word.strip()
    if not w:
        return ""
    low = w.lower()

    # Common morphological qualifiers
    qual_map = {
        "de": "דה",
        "pe": "פה",
        "la": "לה",
        "sub": "סוב",
        "sus": "עילית",
        "jos": "תחתית",
        "noi": "החדשה",
        "nou": "החדשה",
        "nouă": "החדשה",
        "vechi": "הישנה",
        "veche": "הישנה",
        "mare": "מארה",
        "mic": "מיק",
        "mică": "מיקה",
        "român": "הרומנית",
        "română": "הרומנית",
        "românești": "הרומנית",
        "nemțesc": "הגרמנית",
        "nemțească": "הגרמנית",
        "nemțești": "הגרמנית",
        "rusească": "הרוסית",
        "moldovenească": "המולדבית",
        "privat": "פרטי",
        "cameral": "קמרלי",
    }
    if low in qual_map:
        return qual_map[low]

    # Authentic Bukovinian Ashkenazi/Hebrew endings & palatal clusters BEFORE suffix rules
    s = low
    s = re.sub(r"[ăa]uț(ii|i)?$", "אוץ", s)
    s = re.sub(r"ău$", "או", s)

    # Palatal & multi-character Romanian/German clusters BEFORE -ești / -eni
    clusters = [
        ("sch", "ש"),
        ("tsch", "צ׳"),
        ("cz", "צ׳"),
        ("sz", "ש"),
        ("tz", "ץ"),
        ("che", "קה"),
        ("chi", "קי"),
        ("ghe", "גה"),
        ("ghi", "גי"),
        ("cea", "צ׳ה"),
        ("cia", "צ׳ה"),
        ("cio", "צ׳ו"),
        ("ciu", "צ׳ו"),
        ("cești", "צ׳שטי"),
        ("ceștii", "צ׳שטי"),
        ("ceni", "צ׳ני"),
        ("cenii", "צ׳ני"),
        ("gești", "ג׳שטי"),
        ("geștii", "ג׳שטי"),
        ("geni", "ג׳ני"),
        ("genii", "ג׳ני"),
        ("ce", "צ׳"),
        ("ci", "צ׳י"),
        ("gea", "ג׳ה"),
        ("gia", "ג׳ה"),
        ("gio", "ג׳ו"),
        ("giu", "ג׳ו"),
        ("ge", "ג׳"),
        ("gi", "ג׳י"),
        ("ș", "ש"),
        ("ț", "צ"),
        ("ă", "א"),
        ("â", "א"),
        ("î", "א"),
        ("ä", "א"),
        ("ö", "א"),
        ("ü", "י"),
        ("ß", "ס"),
    ]
    for src, dst in clusters:
        s = s.replace(src, dst)

    s = re.sub(r"eשt(ii|i)$", "שטי", s)
    s = re.sub(r"en(ii|i)$", "ני", s)

    # Handle word-initial vowels properly in Hebrew (א before initial o, u, i, e)
    if s.startswith(("ia", "ie")):
        s = "יא" + s[2:]
    elif s.startswith(("io", "iu")):
        s = "יו" + s[2:]
    elif s.startswith(("o", "u")):
        s = "או" + s[1:]
    elif s.startswith("i"):
        s = "אי" + s[1:]
    elif s.startswith("e"):
        s = "א" + s[1:]

    for src, dst in [
        ("ia", "יה"),
        ("ie", "יה"),
        ("io", "יו"),
        ("iu", "יו"),
        ("oa", "ואה"),
        ("ea", "יה"),
        ("au", "או"),
        ("eu", "או"),
        ("ou", "או"),
    ]:
        s = s.replace(src, dst)

    single_map = {
        "a": "א", "b": "ב", "c": "ק", "d": "ד", "e": "א",
        "f": "פ", "g": "ג", "h": "ה", "i": "י", "j": "ז׳",
        "k": "ק", "l": "ל", "m": "מ", "n": "נ", "o": "ו",
        "p": "פ", "q": "ק", "r": "ר", "s": "ס", "t": "ט",
        "u": "ו", "v": "ו", "w": "ו", "x": "קס", "y": "י", "z": "ז",
    }

    heb_chars = []
    for idx, ch in enumerate(s):
        if "\u0590" <= ch <= "\u05ff" or ch == "׳":
            # Collapse internal 'א' vowel placeholders after consonants where Hebrew uses matres lectionis sparingly
            heb_chars.append(ch)
            continue
        if ch in ("a", "e") and idx > 0 and idx < len(s) - 1:
            # Keep 'a' lightly or omit short 'e' inside consonant clusters for natural Hebrew look
            if ch == "a":
                heb_chars.append("א")
            continue
        if ch in ("a", "e") and idx == len(s) - 1:
            heb_chars.append("ה")
            continue
        if ch == "v" or ch == "w":
            heb_chars.append("ו" if idx == 0 else "וו")
            continue
        heb_chars.append(single_map.get(ch, ""))

    res = "".join(heb_chars)
    res = re.sub(r"אא+", "א", res)
    res = re.sub(r"ווו+", "וו", res)
    res = re.sub(r"ייי+", "יי", res)
    # Apply Hebrew final letter forms (sofit)
    sofit = {"כ": "ך", "מ": "ם", "נ": "ן", "פ": "ף", "צ": "ץ"}
    if res and res[-1] in sofit:
        res = res[:-1] + sofit[res[-1]]
    return res


def translit_phrase_to_hebrew(name_str):
    clean = re.sub(r"\s*\([^)]*\)", "", name_str).strip()
    parts = re.split(r"(\s+|-)", clean)
    out = []
    for p in parts:
        if not p or re.match(r"^(\s+|-)$", p):
            out.append(p)
        else:
            out.append(translit_ro_word_to_hebrew(p))
    res = "".join(out).strip()
    # Clean "דה עילית" -> "עילית" / "דה תחתית" -> "תחתית"
    res = res.replace("דה עילית", "עילית").replace("דה תחתית", "תחתית")
    return res


def get_1900_middle_form(trilingual_str):
    if not trilingual_str:
        return ""
    parts = [
        p.strip()
        for p in str(trilingual_str).split(",")
        if p.strip() and not p.strip().lower().startswith("auch ") and p.strip() != "Sct."
    ]
    if len(parts) >= 2:
        return parts[1]
    return parts[0] if parts else ""


def compute_locality_multilingual_names(df, prefer_frozen=True):
    if prefer_frozen and os.path.exists(FROZEN_TOPONYMS_JSON) and not os.path.exists(WIKIDATA_CACHE):
        with open(FROZEN_TOPONYMS_JSON, encoding="utf-8") as f:
            return json.load(f)

    ents = {}
    if os.path.exists(WIKIDATA_CACHE):
        with open(WIKIDATA_CACHE, encoding="utf-8") as f:
            ents = json.load(f)

    records = {}
    for _, r in df.iterrows():
        lid = r["id"]
        ro_1910 = str(r["name_1910_ro"] or "").strip()
        ro_clean = re.sub(r"\s*\([^)]*\)", "", ro_1910).strip()
        de_1910 = str(r["name_1910_de"] or "").strip() or ro_clean
        mod_ro = re.sub(r"\s*\([^)]*\)", "", str(r["name_modern_ro"] or "")).strip() or ro_clean
        country = str(r["country_today"] or "RO").strip()
        qid = str(r.get("wikidata_id") or "").strip()
        wd = ents.get(qid, {}) if (qid and lid not in SKIP_QID_IDS) else {}
        wd_labels = wd.get("labels", {})

        # 1. RO & DE
        name_ro = ro_clean
        name_de = de_1910

        # 2. UK (341/341 Cyrillic)
        name_uk = UK_OVERRIDES.get(lid) or str(r.get("name_modern_uk") or "").strip()
        if not name_uk and "uk" in wd_labels:
            name_uk = clean_wiki_label(wd_labels["uk"]["value"])

        # 3. EN (Established exonyms & verified international names)
        if lid in EN_OVERRIDES:
            name_en = EN_OVERRIDES[lid]
        else:
            wd_en = clean_wiki_label(wd_labels.get("en", {}).get("value", ""))
            if wd_en and (stem_similar(wd_en, ro_clean) or stem_similar(wd_en, de_1910) or stem_similar(wd_en, mod_ro)):
                name_en = wd_en
            elif country == "UA" and name_uk:
                name_en = translit_uk(name_uk, UK_TO_EN_MAP, {"є": "Ye", "ї": "Yi", "й": "Y", "ю": "Yu", "я": "Ya"})
            else:
                name_en = mod_ro

        # 4. PL (Established Polish Bukovina exonyms + verified plwiki + Gemeindelexikon 1907 / Polish orthography)
        if lid in PL_OVERRIDES:
            name_pl = PL_OVERRIDES[lid].strip()
        else:
            wd_pl = clean_wiki_label(wd_labels.get("pl", {}).get("value", ""))
            if wd_pl and (stem_similar(wd_pl, ro_clean) or stem_similar(wd_pl, de_1910) or stem_similar(wd_pl, mod_ro)):
                name_pl = wd_pl
            elif country == "UA":
                mid_1900 = get_1900_middle_form(r.get("name_1900_trilingual", ""))
                name_pl = mid_1900 or translit_uk(name_uk, UK_TO_PL_MAP)
            else:
                name_pl = mod_ro

        # 5. HU (Established Hungarian exonyms + Austro-Hungarian / standard Latin)
        if lid in HU_EXONYMS:
            name_hu = HU_EXONYMS[lid]
        else:
            wd_hu = clean_wiki_label(wd_labels.get("hu", {}).get("value", ""))
            if wd_hu and (stem_similar(wd_hu, ro_clean) or stem_similar(wd_hu, de_1910) or stem_similar(wd_hu, mod_ro)):
                name_hu = wd_hu
            elif country == "UA":
                name_hu = de_1910
            else:
                name_hu = mod_ro

        # 6. HE (341/341 Hebrew script: Jewish Bukovina exonyms + verified Wikidata HE + phonetic transcription)
        if lid in HE_EXONYMS:
            name_he = HE_EXONYMS[lid]
        else:
            existing_he = str(r.get("name_modern_he") or "").strip().replace("'", "׳")
            wd_he = clean_wiki_label(wd_labels.get("he", {}).get("value", "")).replace("'", "׳")
            if existing_he and any("\u0590" <= c <= "\u05ff" for c in existing_he):
                name_he = existing_he
            elif wd_he and any("\u0590" <= c <= "\u05ff" for c in wd_he):
                name_he = wd_he
            else:
                name_he = translit_phrase_to_hebrew(ro_clean)

        records[lid] = {
            "name_ro": name_ro,
            "name_de": name_de,
            "name_en": name_en,
            "name_pl": name_pl,
            "name_uk": name_uk,
            "name_hu": name_hu,
            "name_he": name_he,
        }
    return records


# Curated major Bukovina & Carpathian river exonyms across all 7 languages
RIVER_EXONYMS = {
    "Siretul": ("Siretul", "Sereth", "Siret", "Seret", "Сірет", "Szeret", "סירט"),
    "Siretul mare": ("Siretul Mare", "Großer Sereth", "Great Siret", "Wielki Seret", "Великий Сірет", "Nagy-Szeret", "סירט הגדול"),
    "Сірет": ("Siretul", "Sereth", "Siret", "Seret", "Сірет", "Szeret", "סירט"),
    "Малий Сірет": ("Siretul Mic", "Kleiner Sereth", "Little Siret", "Mały Seret", "Малий Сірет", "Kis-Szeret", "סירט הקטן"),
    "Sirețel": ("Sirețel", "Seretel", "Sirețel", "Seretel", "Серетель", "Szeretel", "סירצל"),
    "Prutul": ("Prutul", "Pruth", "Prut", "Prut", "Прут", "Prut", "פרוט"),
    "Друга течія Прута": ("Brațul Prutului", "Pruth-Arm", "Prut Branch", "Odnoga Prutu", "Друга течія Прута", "Prut-ág", "זרוע הפרוט"),
    "Nistrul": ("Nistrul", "Dniester", "Dniester", "Dniestr", "Дністер", "Dnyeszter", "דניסטר"),
    "Suceava": ("Suceava", "Suczawa", "Suceava", "Suczawa", "Сучава", "Szucsáva", "סוצ׳אווה"),
    "Sucevița": ("Sucevița", "Suczawitza", "Sucevița", "Suczawica", "Сучавиця", "Szucsávica", "סוצ׳ביצה"),
    "Râul Sucevița": ("Sucevița", "Suczawitza", "Sucevița", "Suczawica", "Сучавиця", "Szucsávica", "סוצ׳ביצה"),
    "Moldova": ("Moldova", "Moldawa", "Moldova", "Mołdawa", "Молдова", "Moldva", "מולדובה"),
    "Moldovița": ("Moldovița", "Moldawitza", "Moldovița", "Mołdawica", "Молдовиця", "Moldvica", "מולדוביצה"),
    "Bistrița Aurie": ("Bistrița Aurie", "Goldene Bistritz", "Golden Bistrița", "Złota Bystrzyca", "Золота Бистриця", "Aranyos-Beszterce", "ביסטריצה הזהובה"),
    "Ceremușul": ("Ceremușul", "Czeremosch", "Cheremosh", "Czeremosz", "Черемош", "Cseremos", "צ׳רמוש"),
    "Râul Ceremuș": ("Ceremușul", "Czeremosch", "Cheremosh", "Czeremosz", "Черемош", "Cseremos", "צ׳רמוש"),
    "Ceremușul Alb": ("Ceremușul Alb", "Weißer Czeremosch", "White Cheremosh", "Biały Czeremosz", "Білий Черемош", "Fehér-Cseremos", "צ׳רמוש הלבן"),
    "Ceremușul Negru": ("Ceremușul Negru", "Schwarzer Czeremosch", "Black Cheremosh", "Czarny Czeremosz", "Чорний Черемош", "Fekete-Cseremos", "צ׳רמוש השחור"),
    "Putila": ("Putila", "Putilla", "Putyla", "Putyła", "Путила", "Putilla", "פוטילה"),
    "Dorna": ("Dorna", "Dorna", "Dorna", "Dorna", "Дорна", "Dorna", "דורנה"),
    "Homorul": ("Humorul", "Humora", "Humor", "Humora", "Гумора", "Humora", "הומור"),
    "Solca": ("Solca", "Solka", "Solca", "Solka", "Солка", "Szolka", "סולקה"),
    "Solonețul": ("Solonețul", "Solonetz", "Soloneț", "Sołoniec", "Солонець", "Szolonec", "סולונץ"),
    "Putna": ("Putna", "Putna", "Putna", "Putna", "Путна", "Putna", "פוטנה"),
    "Someșul Mare": ("Someșul Mare", "Großer Somesch", "Someșul Mare", "Wielki Samosz", "Великий Сомеш", "Nagy-Szamos", "סומש הגדול"),
    "Vișeu": ("Vișeu", "Wischau", "Vișeu", "Wyszów", "Вишеу", "Visó", "וישאו"),
    "Vaserul": ("Vaserul", "Wasser", "Vaser", "Waser", "Васер", "Vaszer", "ואסר"),
    "Jijia": ("Jijia", "Schischia", "Jijia", "Żyżia", "Жижія", "Zsizsia", "ז׳יז׳יה"),
    "Bașeu": ("Bașeu", "Bascheu", "Bașeu", "Baszeu", "Башеу", "Baseu", "באשאו"),
    "Raul Baseu": ("Bașeu", "Bascheu", "Bașeu", "Baszeu", "Башеу", "Baseu", "באשאו"),
    "Vicov River": ("Vicovul", "Wikow", "Vicov", "Wików", "Віков", "Vikó", "ויקוב"),
    "Paraul Ungurenilor": ("Pârâul Ungurenilor", "Ungureni-Bach", "Ungureni Brook", "Potok Ungureni", "Унгурень", "Ungureni-patak", "נחל אונגורני"),
}

RO_TO_UK_MAP = {
    "a": "а", "ă": "е", "â": "и", "b": "б", "c": "к", "d": "д", "e": "е",
    "f": "ф", "g": "ґ", "h": "г", "i": "і", "î": "и", "j": "ж", "k": "к",
    "l": "л", "m": "м", "n": "н", "o": "о", "p": "п", "r": "р", "s": "с",
    "ș": "ш", "t": "т", "ț": "ц", "u": "у", "v": "в", "w": "в", "x": "кс",
    "y": "й", "z": "з",
}


def translit_ro_to_uk(text):
    s = str(text or "").strip()
    for src, dst in [("che", "ке"), ("chi", "кі"), ("ghe", "ґе"), ("ghi", "ґі"), ("ce", "че"), ("ci", "чі"), ("ge", "дже"), ("gi", "джі"), ("ia", "я"), ("ie", "є"), ("io", "йо"), ("iu", "ю")]:
        s = re.sub(src, dst, s, flags=re.IGNORECASE)
    out = []
    for ch in s:
        low = ch.lower()
        rep = RO_TO_UK_MAP.get(low, ch)
        if ch != low and rep:
            rep = rep[0].upper() + rep[1:]
        out.append(rep)
    return "".join(out)


def localize_river_row(raw_ro, raw_de):
    key = str(raw_ro or "").strip()
    if key in RIVER_EXONYMS:
        return RIVER_EXONYMS[key]

    has_cyr = any("\u0400" <= c <= "\u04ff" for c in key)
    if has_cyr:
        uk_nm = key.replace("Тырла-Цыганилор", "Тирла-Циганілор").replace("Тырнаука", "Тирнаука")
        en_nm = translit_uk(uk_nm, UK_TO_EN_MAP, {"є": "Ye", "ї": "Yi", "й": "Y", "ю": "Yu", "я": "Ya"})
        pl_nm = translit_uk(uk_nm, UK_TO_PL_MAP)
        # Clean Romanian adaptation of Ukrainian stream names (Потік -> Pârâul)
        ro_nm = en_nm.replace("Chornoi Potik", "Pârâul Negru").replace("Chornyi Potik", "Pârâul Negru")
        if uk_nm.endswith("Потік"):
            ro_nm = en_nm.replace(" Potik", "")
        de_nm = raw_de if (raw_de and not any("\u0400" <= c <= "\u04ff" for c in str(raw_de))) else pl_nm
        hu_nm = de_nm
        he_nm = translit_phrase_to_hebrew(en_nm)
        return (ro_nm, de_nm, en_nm, pl_nm, uk_nm, hu_nm, he_nm)

    ro_nm = key
    de_nm = str(raw_de or key).strip()
    en_nm = re.sub(r"ul$", "", ro_nm) if len(ro_nm) > 5 and ro_nm.endswith("ul") else ro_nm
    pl_nm = de_nm if de_nm != ro_nm else en_nm
    uk_nm = translit_ro_to_uk(en_nm)
    hu_nm = en_nm
    he_nm = translit_phrase_to_hebrew(en_nm)
    return (ro_nm, de_nm, en_nm, pl_nm, uk_nm, hu_nm, he_nm)


if __name__ == "__main__":
    import pandas as pd
    df = pd.read_parquet("public/data/localities.parquet")
    recs = compute_locality_multilingual_names(df)
    print(f"Generated names for {len(recs)} localities.")
    for lang in ["name_ro", "name_de", "name_en", "name_pl", "name_uk", "name_hu", "name_he"]:
        vals = [v[lang] for v in recs.values()]
        empty = sum(1 for x in vals if not x or not x.strip())
        print(f"  {lang}: empty={empty}, sample={vals[:8]}")
    # Verify 100% Cyrillic in UK and 100% Hebrew script in HE
    non_cyr_uk = [(k, v["name_uk"]) for k, v in recs.items() if not any("\u0400" <= c <= "\u04ff" for c in v["name_uk"])]
    non_heb_he = [(k, v["name_he"]) for k, v in recs.items() if not any("\u0590" <= c <= "\u05ff" for c in v["name_he"]) or any("a" <= c.lower() <= "z" for c in v["name_he"])]
    print(f"Non-Cyrillic UK: {len(non_cyr_uk)} {non_cyr_uk}")
    print(f"Non-Hebrew or Latin-containing HE: {len(non_heb_he)} {non_heb_he}")
