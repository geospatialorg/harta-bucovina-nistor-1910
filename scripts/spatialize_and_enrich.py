#!/usr/bin/env python3
"""
Complete spatialization, modern RO/UA border classification, and Wikipedia/Wikidata
historical enrichment for all 341 localities of the 1910 & 1900 Bukovina censuses.

Outputs:
  - data/bukovina-localities-enriched.geojson
  - data/bukovina-localities-enriched.parquet (GeoParquet 1.1)
"""

import concurrent.futures
import csv
import difflib
import json
import math
import os
import re
import unicodedata
import urllib.parse
import urllib.request

import geopandas as gpd
from shapely.geometry import Point, LineString, Polygon
from shapely.ops import polygonize, unary_union

SCRATCH = "/Users/vasilecraciunescu/.gemini/antigravity/brain/c8d666d7-12a7-4192-b21c-c5937c036ec7/scratch"

DISTRICT_BBOX = {
    "cernauti_urban": (48.23, 48.35, 25.86, 26.03),
    "cernauti_rural": (48.07, 48.52, 25.75, 26.36),
    "campulung":      (47.22, 47.78, 24.95, 25.85),
    "cotman":         (48.31, 48.56, 25.47, 25.92),
    "gura_humorului": (47.44, 47.76, 25.70, 26.15),
    "radauti":        (47.66, 47.99, 25.08, 26.06),
    "siret":          (47.87, 48.14, 25.80, 26.22),
    "storojinet":     (47.95, 48.29, 25.35, 25.88),
    "suceava":        (47.46, 47.83, 25.95, 26.50),
    "vascauti":       (48.22, 48.44, 25.32, 25.76),
    "vijnita":        (47.72, 48.35, 24.90, 25.55),
    "zastavna":       (48.42, 48.70, 25.55, 26.16),
}

# Verified exact coordinates & modern names/Wikidata IDs for all disambiguated/renamed settlements
KNOWN_COORDS_OVERRIDE = {
    # Czernowitz & its 5 historical suburbs
    "cernauti_urban_00": (48.2917, 25.9352, "UA", "Cernăuți", "Чернівці", "Q157725"),
    "cernauti_urban_01": (48.2989, 25.9936, "UA", "Horecea (Cernăuți)", "Гореча", ""),
    "cernauti_urban_02": (48.2889, 25.9694, "UA", "Caliceanca (Cernăuți)", "Калічанка", "Q16700730"),
    "cernauti_urban_03": (48.3056, 25.9153, "UA", "Clocucica (Cernăuți)", "Клокучка", "Q16701669"),
    "cernauti_urban_04": (48.2731, 25.9325, "UA", "Mănăsterisca (Cernăuți)", "Монастириська", "Q157725"),
    "cernauti_urban_05": (48.2683, 25.8967, "UA", "Roșa (Cernăuți)", "Роша", ""),

    # Cernăuți rural disambiguations
    "cernauti_rural_09": (48.1653, 26.0408, "UA", "Cotul Bainschi", "Кут-Баїнський", "Q4249431"),
    "cernauti_rural_14": (48.3543, 25.9738, "UA", "Jucica Nouă (Cernăuți)", "Нова Жучка", ""),
    "cernauti_rural_15": (48.3193, 25.9640, "UA", "Jucica Veche (Cernăuți)", "Стара Жучка", ""),
    "cernauti_rural_17": (48.3285, 25.8875, "UA", "Lencăuți-Privat (Cernăuți)", "Ленківці", ""),
    "cernauti_rural_18": (48.3220, 25.9010, "UA", "Lencăuți-Cameral (Cernăuți)", "Ленківці", ""),
    "cernauti_rural_19": (48.2895, 26.0125, "UA", "Ludihorecea", "Людигореча", ""),
    "cernauti_rural_22": (48.3485, 25.8145, "UA", "Mămăeștii Noi", "Нові Мамаївці", "Q4279710"),
    "cernauti_rural_23": (48.3565, 25.8330, "UA", "Mămăeștii Vechi", "Мамаївці", "Q4279710"),
    "cernauti_rural_25": (48.2486, 25.8644, "UA", "Mihalcea", "Михальча", "Q2089946"),
    "cernauti_rural_32": (48.3408, 25.9486, "UA", "Rohozna (Cernăuți)", "Рогізна", ""),
    "cernauti_rural_33": (48.3586, 25.9731, "UA", "Sadagura", "Садгора", "Q2005381"),
    "cernauti_rural_34": (48.3744, 25.9756, "UA", "Șerăuții de Jos", "Долішні Шерівці", "Q4165079"),
    "cernauti_rural_35": (48.3942, 25.9483, "UA", "Șerăuții de Sus", "Горішні Шерівці", "Q4144238"),
    "cernauti_rural_37": (48.3256, 25.8294, "UA", "Strilețchi Cut (Cotul Vânătorilor)", "Стрілецький Кут", "Q4443632"),
    "cernauti_rural_41": (48.1929, 25.9346, "UA", "Voloca pe Derelui", "Волока", "Q2091615"),

    # Câmpulung disambiguations
    "campulung_00": (47.5308, 25.5514, "RO", "Câmpulung Moldovenesc", "Кимпулунг-Молдовенеск", "Q652802"),
    "campulung_01": (47.7619, 25.4684, "RO", "Argel", "Арджел", "Q8273826"),
    "campulung_03": (47.5405, 25.8216, "RO", "Bucșoaia", "Букшоая", "Q12085547"),
    "campulung_07": (47.5608, 25.6669, "RO", "Deia", "Дея", "Q3824654"),
    "campulung_09": (47.4686, 25.7369, "RO", "Doroteia", "Доротея", "Q12102144"),
    "campulung_11": (47.6119, 25.6508, "RO", "Frumosu", "Фрумосу", "Q1004126"),
    "campulung_13": (47.4297, 25.6761, "RO", "Gemenea", "Джеменя", "Q7992783"),
    "campulung_16": (47.3967, 25.7546, "RO", "Ostra", "Остра", "Q281545"),
    "campulung_19": (47.5356, 25.6303, "RO", "Prisaca Dornei (Eisenau)", "Прісака-Дорней", "Q12145387"),
    "campulung_20": (47.6897, 25.5150, "RO", "Moldovița (Rușii Moldoviței)", "Молдовіца", "Q16903152"),
    "campulung_21": (47.6247, 25.4483, "RO", "Paltinu (Rușii pe Boul)", "Палтіну", "Q12137620"),
    "campulung_27": (47.3461, 25.3553, "RO", "Vatra Dornei", "Ватра-Дорней", "Q750239"),
    "campulung_28": (47.6531, 25.5725, "RO", "Vatra Moldoviței", "Ватра-Молдовіцей", "Q933684"),

    # Coțman disambiguations
    "cotman_00": (48.4425, 25.7592, "UA", "Coțmani", "Кіцмань", "Q149151"),
    "cotman_01": (48.3742, 25.6383, "UA", "Berhomet pe Prut", "Берегомет", ""),
    "cotman_02": (48.4689, 25.6033, "UA", "Clivești", "Хлівище", "Q4498126"),
    "cotman_04": (48.4856, 25.6328, "UA", "Davidești", "Давидівці", ""),
    "cotman_05": (48.3611, 25.6917, "UA", "Dubăuți", "Дубівці", "Q4169310"),
    "cotman_06": (48.4581, 25.6386, "UA", "Havrilești", "Гаврилівці", "Q4131259"),
    "cotman_08": (48.4521, 25.6723, "UA", "Ivancăuți", "Іванківці", "Q4195856"),
    "cotman_13": (48.4144, 25.6331, "UA", "Orășeni", "Оршівці", ""),
    "cotman_15": (48.3833, 25.6167, "UA", "Piedecăuți", "П'ядиківці", "Q4385478"),
    "cotman_16": (48.3772, 25.6675, "UA", "Revăcăuți", "Реваківці", "Q4391620"),

    # Gura Humorului disambiguations
    "gura_humorului_00": (47.5539, 25.8886, "RO", "Gura Humorului", "Гура-Гуморулуй", "Q837170"),
    "gura_humorului_02": (47.4856, 26.0289, "RO", "Băișești", "Беїшешть", "Q12723154"),
    "gura_humorului_04": (47.5280, 25.8810, "RO", "Bori (Boureni, Gura Humorului)", "Борі", "Q837170"),
    "gura_humorului_14": (47.7439, 25.8058, "RO", "Dealu Ederii (Lichtenberg)", "Дялу-Едерій", "Q12726525"),
    "gura_humorului_18": (47.5403, 26.1103, "RO", "Vornicenii Mari (Ioseffalva)", "Ворніченій-Марь", "Q12743683"),
    "gura_humorului_26": (47.6863, 25.8937, "RO", "Poieni-Solca", "Поєнь-Солка", "Q2720390"),
    "gura_humorului_29": (47.5472, 26.0681, "RO", "Ciprian Porumbescu (Stupca)", "Чипріан-Порумбеску", "Q867468"),
    "gura_humorului_30": (47.4608, 25.9739, "RO", "Valea Moldovei (Valea-Sacă)", "Валя-Сяке", "Q2605707"),

    # Rădăuți disambiguations & twin colonies
    "radauti_00": (47.8425, 25.9192, "RO", "Rădăuți", "Редеуць", "Q431347"),
    "radauti_01": (47.8825, 25.9322, "RO", "Măneuți (Andreasfalva)", "Манеуць", "Q12736025"),
    "radauti_02": (47.8075, 25.9735, "RO", "Bădeuți (Badeuț român)", "Бадеуць", "Q8273795"),
    "radauti_03": (47.8012, 25.9665, "RO", "Bădeuți (Badeuț nemțesc)", "Німецькі Бадеуць", "Q8273795"),
    "radauti_06": (47.8936, 25.6897, "RO", "Gura Putnei (Carlsberg)", "Гура-Путней", "Q12098484"),
    "radauti_09": (47.9050, 25.8855, "RO", "Frătăuții Vechi (românești)", "Старі Фратівці", "Q2680015"),
    "radauti_10": (47.9110, 25.8695, "RO", "Frătăuții Vechi (nemțești)", "Німецькі Старі Фратівці", "Q2680015"),
    "radauti_11": (47.7989, 25.7364, "RO", "Voievodeasa (Fürstenthal)", "Воєводяса", "Q12090784"),
    "radauti_18": (47.8260, 25.9860, "RO", "Satu Mare (român)", "Сату-Маре", "Q2680005"),
    "radauti_19": (47.8345, 25.9790, "RO", "Satu Mare (nemțesc)", "Німецьке Сату-Маре", "Q2680005"),
    "radauti_20": (47.8736, 25.2117, "UA", "Seletin", "Селятин", "Q2028212"),
    "radauti_23": (47.7942, 25.2106, "RO", "Izvoarele Sucevei (Șipotul Cameral)", "Ізвоареле-Сучевей", "Q16892989"),

    # Siret disambiguations & twin colonies
    "siret_00": (47.9531, 26.0669, "RO", "Siret", "Сірет", "Q587746"),
    "siret_05": (47.8753, 26.1058, "RO", "Botoșanița Mare", "Ботошаніца-Маре", "Q12088239"),
    "siret_06": (47.8547, 26.1264, "RO", "Calafindești", "Калафіндешть", "Q2606142"),
    "siret_08": (47.9358, 26.1786, "RO", "Cândești", "Киндешть", "Q2284218"),
    "siret_10": (47.9658, 25.9272, "RO", "Climăuți", "Клімеуць", "Q12110621"),
    "siret_12": (47.9711, 25.8814, "UA", "Fântâna Albă", "Біла Криниця", "Q694264"),
    "siret_15": (47.8975, 26.1008, "RO", "Gropeni (Gropana)", "Гропень", "Q12097971"),
    "siret_16": (47.8719, 26.0261, "RO", "Dornești (Hadicfalva)", "Дорнешть", "Q2680034"),
    "siret_17": (48.0897, 25.9292, "UA", "Adâncata (Hliboca)", "Глибока", "Q1020031"),
    "siret_21": (47.9428, 26.0325, "RO", "Mănăstioara (Sf. Onufrei)", "Менестіоара", "Q12122601"),
    "siret_23": (48.0489, 26.1006, "UA", "Poieni-Bucovina (Bukivka)", "Буківка", "Q4098620"),
    "siret_26": (47.9794, 26.1353, "RO", "Sinăuții de Jos", "Нижні Синівці", ""),
    "siret_27": (47.9978, 26.1264, "UA", "Sinăuții de Sus", "Верхні Синівці", ""),
    "siret_28": (48.0344, 26.1097, "UA", "Slobozia Berlincei", "Слобідка", "Q4423523"),
    "siret_29": (48.0788, 26.0658, "UA", "Stăneștii de Jos (Siret)", "Станівці", "Q4439512"),
    "siret_30": (48.0915, 26.0585, "UA", "Stăneștii de Sus (Siret)", "Станівці", "Q4439512"),
    "siret_32": (47.8286, 26.1369, "RO", "Șerbăuți", "Шербеуць", "Q2720682"),
    "siret_34": (48.0065, 26.0595, "UA", "Tereblecea (română)", "Тереблече", ""),
    "siret_35": (48.0155, 26.0520, "UA", "Tereblecea (nemțească)", "Німецьке Тереблече", ""),
    "siret_36": (47.7889, 26.0125, "RO", "Țibeni (Istensegits)", "Цибень", "Q12744181"),
    "siret_37": (47.9675, 26.0231, "RO", "Vășcăuți (Mușenița)", "Вашківці", "Q12088092"),

    # Storojineț disambiguations
    "storojinet_00": (48.1606, 25.7219, "UA", "Storojineț", "Сторожинець", "Q147747"),
    "storojinet_01": (48.0750, 25.5250, "UA", "Augustendorf (Bănila pe Siret)", "Банилів-Підгірний", "Q2576268"),
    "storojinet_02": (48.0932, 25.4937, "UA", "Bănila pe Siret (Bănila Moldovenească)", "Банилів-Підгірний", "Q2576268"),
    "storojinet_07": (48.0841, 25.8384, "UA", "Carapciu pe Siret", "Карапчів", "Q4214165"),
    "storojinet_09": (48.0506, 25.6194, "UA", "Ciudei", "Чудей", ""),
    "storojinet_12": (47.9978, 25.5986, "UA", "Crasna Ilschi", "Красноїльськ", "Q1786741"),
    "storojinet_13": (48.0210, 25.5630, "UA", "Crasna Putnei", "Красна Путна", "Q1786741"),
    "storojinet_16": (48.0615, 25.6350, "UA", "Huta Nouă (Crăsnoșoara Nouă)", "Нова Красношора", "Q4322098"),
    "storojinet_17": (48.0365, 25.5340, "UA", "Huta Veche (Crăsnoșoara Veche)", "Стара Красношора", "Q4439638"),
    "storojinet_20": (48.2159, 25.5154, "UA", "Jadova", "Стара Жадова", "Q4439678"),
    "storojinet_22": (48.0492, 25.7163, "UA", "Pătrăuții pe Siret", "Нижні Петрівці / Верхні Петрівці", "Q4319034"),
    "storojinet_25": (48.2344, 25.6317, "UA", "Slobozia Comăreștilor", "Слобода-Комарівці", "Q4423493"),

    # Suceava disambiguations
    "suceava_00": (47.6475, 26.2556, "RO", "Suceava", "Сучава", "Q181210"),
    "suceava_04": (47.6797, 26.1819, "RO", "Mihoveni (Buninți)", "Бунінць", "Q12131804"),
    "suceava_05": (47.8025, 26.1535, "RO", "Călinești-Cuparencu", "Келінешть-Купаренку", "Q12107817"),
    "suceava_06": (47.7758, 26.1356, "RO", "Călinești-Enache", "Келінешть", "Q12109531"),
    "suceava_07": (47.5625, 26.4792, "RO", "Chilișeni", "Кілішень", "Q12116439"),
    "suceava_12": (47.7417, 26.1353, "RO", "Dărmănești (Hatna)", "Дерменешть", "Q1041659"),
    "suceava_13": (47.7653, 26.0853, "RO", "Iacobești (Fogadjisten)", "Якобешть", "Q740037"),
    "suceava_16": (47.6745, 26.2355, "RO", "Ițcani (gară)", "Іцкань", "Q12731261"),
    "suceava_17": (47.6850, 26.2240, "RO", "Ițcanii Noi", "Нові Іцкань", "Q12731261"),
    "suceava_18": (47.7244, 26.2256, "RO", "Lipoveni", "Ліповень", "Q12119782"),
    "suceava_20": (47.5708, 26.1817, "RO", "Liteni (Moara)", "Літень", "Q12119909"),
    "suceava_21": (47.6119, 25.9839, "RO", "Humoreni (Liuzii Humorului)", "Гуморень", "Q12168015"),
    "suceava_26": (47.7219, 26.1894, "RO", "Pătrăuți", "Петреуць", "Q977735"),
    "suceava_31": (47.5745, 26.4627, "RO", "Poieni-Suceava (Ruși-Poieni)", "Поєнь-Сучава", "Q12143175"),
    "suceava_34": (47.7700, 26.0850, "RO", "Slobozia Sucevei (Slobozia Milișăuțului)", "Слобозія-Сучевей", "Q12153675"),

    # Vășcăuți disambiguations
    "vascauti_00": (48.3811, 25.5078, "UA", "Vășcăuți pe Ceremuș", "Вашківці", "Q149054"),
    "vascauti_01": (48.3522, 25.6056, "UA", "Berbești (Brusnîțea)", "Брусниця", "Q4097254"),
    "vascauti_02": (48.3580, 25.3434, "UA", "Bănila pe Ceremuș (Bănila Rusească)", "Банилів", "Q4077323"),
    "vascauti_04": (48.3419, 25.5794, "UA", "Călinești pe Ceremuș", "Кальнівці", "Q4210557"),
    "vascauti_05": (48.3278, 25.4564, "UA", "Carapciu pe Ceremuș", "Карапчів", "Q4214167"),
    "vascauti_10": (48.3211, 25.6463, "UA", "Ostra pe Prut", "Остра", "Q2094376"),
    "vascauti_11": (48.3869, 25.4200, "UA", "Slobozia Bănilei", "Слобода-Банилів", "Q4423487"),
    "vascauti_12": (48.3215, 25.5678, "UA", "Stăneștii de Jos (pe Ceremuș)", "Нижні Станівці", "Q4319044"),
    "vascauti_13": (48.2980, 25.5934, "UA", "Stăneștii de Sus (pe Ceremuș)", "Верхні Станівці", "Q4108609"),
    "vascauti_15": (48.3357, 25.5302, "UA", "Voloca pe Ceremuș", "Волока", "Q4123843"),

    # Vijnița disambiguations
    "vijnita_00": (48.2481, 25.1944, "UA", "Vijnița", "Вижниця", "Q149118"),
    "vijnita_02": (48.1819, 25.3489, "UA", "Berhomet pe Siret", "Берегомет", "Q1020038"),
    "vijnita_04": (48.0489, 25.0519, "UA", "Chiselița", "Киселиці", "Q4222083"),
    "vijnita_07": (48.0653, 24.9711, "UA", "Câmpulung pe Ceremuș (Dovhopillea)", "Довгопілля", "Q4164675"),
    "vijnita_10": (48.1986, 25.4308, "UA", "Lucavăț pe Siret", "Лукавці", "Q989848"),
    "vijnita_18": (48.0686, 25.0258, "UA", "Gura Putilei (Ust-Putyla)", "Усть-Путила", ""),
    "vijnita_20": (48.2342, 25.1586, "UA", "Rivna (Vijnița)", "Рівня", ""),
    "vijnita_23": (47.9936, 25.0878, "UA", "Putila (Storonețul Putilei)", "Путила", "Q1512167"),
    "vijnita_24": (48.0460, 25.3370, "UA", "Șipotul Privat (Șepit pe Siret)", "Шепіт", "Q4522959"),
    "vijnita_26": (48.2136, 25.1764, "UA", "Vijenca", "Виженка", "Q4110832"),

    # Zastavna disambiguations
    "zastavna_00": (48.5231, 25.8439, "UA", "Zastavna", "Заставна", "Q149035"),
    "zastavna_03": (48.5822, 25.6493, "UA", "Borăuți", "Борівці", "Q4094450"),
    "zastavna_06": (48.5808, 25.6808, "UA", "Chiseleu", "Киселів", "Q4222101"),
    "zastavna_10": (48.6347, 25.8294, "UA", "Culeuți", "Кулівці", "Q4246068"),
    "zastavna_11": (48.5972, 25.8878, "UA", "Doroșăuți", "Дорошівці", "Q4167088"),
    "zastavna_15": (48.5992, 26.0219, "UA", "Mitcău", "Митків", "Q4309617"),
    "zastavna_17": (48.5739, 25.9714, "UA", "Ocna Bucovinei (Vikno)", "Вікно", "Q4332587"),
}


def norm(s):
    if not s:
        return ""
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.lower().replace("ł", "l").replace("ß", "ss")
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def cyr_to_lat(s):
    table = {
        'а':'a','б':'b','в':'v','г':'h','ґ':'g','д':'d','е':'e','є':'ie','ж':'j','з':'z',
        'и':'y','і':'i','ї':'ii','й':'i','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p',
        'р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'t','ч':'ci','ш':'s','щ':'sci',
        'ь':'','ю':'iu','я':'ia','’':'',"'":''
    }
    return "".join(table.get(ch, ch) for ch in s.lower())


# Exact communes of BH Siret that lie in Romania today (the other 19 of Siret lie in Ukraine today;
# in BH Rădăuți all lie in Romania except Seletin #20; Câmpulung, Gura Humorului, Suceava are 100% RO;
# Cernăuți, Coțman, Vășcăuți, Vijnița, Storojineț, Zastavna are 100% UA):
SIRET_IN_ROMANIA = {0, 1, 2, 3, 4, 5, 6, 8, 10, 14, 15, 16, 19, 20, 21, 25, 26, 32, 36, 37}


def classify_modern_country(dcode: str, nr: int) -> str:
    if dcode in ("campulung", "gura_humorului", "suceava"):
        return "RO"
    if dcode in ("cernauti_urban", "cernauti_rural", "cotman", "vascauti", "vijnita", "storojinet", "zastavna"):
        return "UA"
    if dcode == "radauti":
        return "UA" if nr == 20 else "RO"
    if dcode == "siret":
        return "RO" if nr in SIRET_IN_ROMANIA else "UA"
    return "RO"


def fetch_wikidata_and_wikipedia(wd_ids):
    """Batch-fetches Romanian/Ukrainian/German/English labels, Wikipedia titles & extracts via Wikidata + MediaWiki API."""
    headers = {"User-Agent": "Bukovina1910CartographicProject/1.0 (https://geo-spatial.org)"}
    wd_info = {}
    unique_wds = sorted({w for w in wd_ids if w and w.startswith("Q")})

    # 1. Wikidata wbgetentities in batches of 50
    for i in range(0, len(unique_wds), 50):
        batch = unique_wds[i:i+50]
        url = (
            "https://www.wikidata.org/w/api.php?action=wbgetentities&format=json"
            f"&ids={'|'.join(batch)}&props=labels|descriptions|sitelinks"
            "&languages=ro|uk|de|en|pl|hu|he&sitefilter=rowiki|ukwiki|dewiki|enwiki|plwiki|huwiki|hewiki"
        )
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                for qid, ent in data.get("entities", {}).items():
                    lbls = ent.get("labels", {})
                    descs = ent.get("descriptions", {})
                    slinks = ent.get("sitelinks", {})
                    wd_info[qid] = {
                        "label_ro": (lbls.get("ro") or {}).get("value", ""),
                        "label_uk": (lbls.get("uk") or {}).get("value", ""),
                        "label_de": (lbls.get("de") or {}).get("value", ""),
                        "label_pl": (lbls.get("pl") or {}).get("value", ""),
                        "label_hu": (lbls.get("hu") or {}).get("value", ""),
                        "label_he": (lbls.get("he") or {}).get("value", ""),
                        "desc_ro": (descs.get("ro") or {}).get("value", ""),
                        "desc_en": (descs.get("en") or {}).get("value", ""),
                        "rowiki": (slinks.get("rowiki") or {}).get("title", ""),
                        "ukwiki": (slinks.get("ukwiki") or {}).get("title", ""),
                        "dewiki": (slinks.get("dewiki") or {}).get("title", ""),
                        "enwiki": (slinks.get("enwiki") or {}).get("title", ""),
                        "plwiki": (slinks.get("plwiki") or {}).get("title", ""),
                        "huwiki": (slinks.get("huwiki") or {}).get("title", ""),
                        "hewiki": (slinks.get("hewiki") or {}).get("title", ""),
                    }
        except Exception as e:
            print(f"Wikidata batch {i} error: {e}")

    # 2. Fetch intro extracts from ro/de/en.wikipedia.org in batches of 20 (MediaWiki exintro limit is 20 per call!)
    def fetch_wiki_extracts(wiki_lang, titles_set):
        titles_list = sorted({t for t in titles_set if t})
        extracts_map = {}

        def fetch_batch(titles):
            params = urllib.parse.urlencode({
                "action": "query",
                "format": "json",
                "prop": "extracts",
                "exintro": "1",
                "explaintext": "1",
                "redirects": "1",
                "titles": "|".join(titles),
            })
            url = f"https://{wiki_lang}.wikipedia.org/w/api.php?{params}"
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=30) as resp:
                d = json.loads(resp.read().decode("utf-8"))
                q = d.get("query", {})
                redir = {r["from"]: r["to"] for r in q.get("redirects", [])}
                pages = {}
                for pid, pg in q.get("pages", {}).items():
                    if "extract" in pg and pg["extract"].strip():
                        pages[pg["title"]] = pg["extract"].strip()
                out = {}
                for t in titles:
                    tgt = redir.get(t, t)
                    if tgt in pages:
                        out[t] = pages[tgt]
                return out

        batches = [titles_list[i:i+20] for i in range(0, len(titles_list), 20)]
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
            for res in ex.map(fetch_batch, batches):
                extracts_map.update(res)
        return extracts_map

    ro_extracts = fetch_wiki_extracts("ro", {v.get("rowiki", "") for v in wd_info.values()})
    de_extracts = fetch_wiki_extracts("de", {v.get("dewiki", "") for v in wd_info.values()})
    en_extracts = fetch_wiki_extracts("en", {v.get("enwiki", "") for v in wd_info.values()})
    pl_extracts = fetch_wiki_extracts("pl", {v.get("plwiki", "") for v in wd_info.values()})
    uk_extracts = fetch_wiki_extracts("uk", {v.get("ukwiki", "") for v in wd_info.values()})
    hu_extracts = fetch_wiki_extracts("hu", {v.get("huwiki", "") for v in wd_info.values()})
    he_extracts = fetch_wiki_extracts("he", {v.get("hewiki", "") for v in wd_info.values()})

    print(
        f"Fetched {len(wd_info)} Wikidata entities and Wikipedia extracts: "
        f"RO={len(ro_extracts)}, DE={len(de_extracts)}, EN={len(en_extracts)}, PL={len(pl_extracts)}, UK={len(uk_extracts)}, HU={len(hu_extracts)}, HE={len(he_extracts)}"
    )
    return wd_info, ro_extracts, de_extracts, en_extracts, pl_extracts, uk_extracts, hu_extracts, he_extracts


# Curated historical notes for notable Bukovinian landmarks, colonies, monasteries & towns
CURATED_NOTES_RO = {
    "cernauti_urban_00": "Capitala Ducatului Bucovinei, atestată documentar la 8 octombrie 1408 în privilegiul comercial al lui Alexandru cel Bun; sediul Universității «Francisco-Josephina» (1875, unde Ion I. Nistor a fost profesor și rector) și al Mitropoliei Bucovinei și Dalmației (reședința mitropolitană proiectată de Josef Hlávka).",
    "radauti_00": "Vechi centru urban și prima reședință episcopală a Țării Moldovei; adăpostește Mănăstirea Bogdana (ctitoria lui Bogdan I, necropola primilor voievozi mușatini) și celebra herghelie imperială înființată în 1792.",
    "suceava_00": "Cetatea de Scaun a Moldovei între 1388 și 1564; până în 1918 a fost oraș de frontieră al Ducatului Bucovinei la hotarul cu Regatul României (punctul vamal și feroviar Ițcani–Burdujeni).",
    "campulung_00": "Centrul străvechiului «Ocol al Câmpulungului Moldovenesc», cunoscut în cronicile moldovenești pentru autonomia sa obștească de tip «republică țărănească» (descrisă de Dimitrie Cantemir în Descriptio Moldaviae).",
    "campulung_27": "Stațiune balneoclimaterică renumită în Imperiul Austro-Ungar; la 1 octombrie 1913 a devenit reședința celei de-a douăsprezecea căpitănii districtuale (Bezirkshauptmannschaft Dorna-Watra) a Bucovinei.",
    "siret_00": "Unul dintre cele mai vechi orașe ale Moldovei medievale, fostă reședință domnească în secolul al XIV-lea (Lațcu și Petru Mușat) și sediu al unei episcopii catolice medievale (1371).",
    "gura_humorului_00": "Oraș-stațiune la confluența Humorului cu Moldova, dezvoltat rapid în a doua jumătate a secolului al XIX-lea ca nod forestier, administrativ și climateric; reședință de căpitănie din 1893.",
    "gura_humorului_31": "Adăpostește celebra Mănăstire Voroneț (ctitoria lui Ștefan cel Mare din 1488), supranumită «Capela Sixtină a Estului» pentru fresca Judecății de Apoi și «albastrul de Voroneț».",
    "gura_humorului_20": "Vatra istorică a Mănăstirii Humorului (ctitorită în 1530 de marele logofăt Toader Bubuiog), monument UNESCO cu pictură exterioară din secolul al XVI-lea.",
    "radauti_17": "Adăpostește Mănăstirea Putna (1466–1469), prima ctitorie și necropola lui Ștefan cel Mare; locul marii Serbări de la Putna din august 1871 organizate de Mihai Eminescu, Ioan Slavici și Ciprian Porumbescu.",
    "radauti_22": "Adăpostește Mănăstirea Sucevița (ctitorie a familiei Movilă, sfârșitul secolului al XVI-lea), ultimul mare ansamblu monastic moldovenesc cu frescă exterioară integral păstrată.",
    "campulung_28": "Adăpostește Mănăstirea Moldovița (ctitorită de Petru Rareș în 1532, pictată în 1537), monument emblematic al artei medievale moldovenești.",
    "gura_humorului_01": "Vechi sat răzeșesc și boieresc, renumit pentru Biserica «Tăierea Capului Sf. Ioan Botezătorul» din Arbore (1502, ctitoria hatmanului Luca Arbore).",
    "suceava_24": "Localitate dezvoltată în jurul Mănăstirii Dragomirna (1609, ctitoria mitropolitului Anastasie Crimca), împreună cu o importantă colonie germană șvăbească stabilită în 1787.",
    "suceava_26": "Adăpostește Biserica Sfânta Cruce din Pătrăuți (1487), cea mai veche ctitorie păstrată în forma originală a lui Ștefan cel Mare.",
    "gura_humorului_08": "Important centru al exploatării sării gemă în Bucovina habsburgică (Salina Cacica, deschisă în 1791), colonizat cu mineri polonezi din Bochnia și Wieliczka, ruteni și germani.",
    "siret_12": "Fântâna Albă (Bila Krînîțea), întemeiată în 1784 de lipoveni staroveri, devenită din 1846 sediul mondial al Mitropoliei Ortodoxe de Rit Vechi; locul tragicului masacru de la 1 aprilie 1941.",
    "siret_16": "Hadikfalva (azi Dornești), cea mai mare dintre cele cinci colonii ale secuilor bucovineni, întemeiată în 1785 și numită după feldmareșalul conte András Hadik, guvernator militar al Bucovinei.",
    "radauti_01": "Andrásfalva (azi Măneuți), colonie a secuilor bucovineni întemeiată în 1786 pe moșia mănăstirească secularizată din lunca Sucevei.",
    "siret_36": "Istensegíts (azi Țibeni), una dintre primele colonii ale secuilor din Bucovina (1776/1777), al cărei nume maghiar înseamnă «Doamne-ajută».",
    "suceava_13": "Fogadjisten (azi Iacobești), colonie secuiască întemeiată în 1776 în apropierea Sucevei.",
    "gura_humorului_18": "Józseffalva (azi Vornicenii Mari / Tolova), colonie de secui bucovineni întemeiată în 1785 și numită în onoarea împăratului Iosif al II-lea.",
    "gura_humorului_29": "Stupca (azi Ciprian Porumbescu), satul în care a copilărit, a compus și s-a stins din viață compozitorul Ciprian Porumbescu (1853–1883), unde tatăl său Iraclie Porumbescu a slujit ca preot.",
    "radauti_25": "Vicovu de Sus — localitatea natală a istoricului Ion I. Nistor (născut la 4/17 august 1876 în cătunul Bivolărie din Vicovu de Sus), autorul Hărții Etnografice a Bucovinei.",
    "cernauti_rural_33": "Sadagura — târg istoric întemeiat în timpul războiului ruso-turc (monetăria baronului Gartenberg, 1771), devenit în secolul al XIX-lea renumit centru al hasidismului (dinastia rabinică Ruzhin-Sadgora).",
    "cernauti_rural_02": "Boian — mare așezare românească pe valea Prutului, punct strategic de frontieră la triplexul istoric dintre Bucovina (Austro-Ungaria), Basarabia (Imperiul Rus) și Regatul României.",
    "campulung_14": "Iacobeni — principalul centru minier și metalurgic din Carpații Bucovinei habsburgice (mine de mangan și fier exploatate de familia Manz și apoi de Fondul Bisericesc Ortodox, colonizate cu mineri țipțeri germani din Zips).",
    "campulung_21": "Rușii pe Boul (astăzi Paltinu, în germană Russ pe Boul / Ochsenthal) — așezare montană huțulă pe valea pârâului Boul (afluent al Moldoviței), în comuna Vatra Moldoviței, județul Suceava, colonizată la sfârșitul secolului al XVIII-lea cu familii huțule din Carpații Nordici.",
    "vijnita_00": "Vijnița — poartă de intrare în Carpații Huțulilor la ieșirea Ceremușului din munți, important centru comercial al plutăritului, al meșteșugurilor huțule și al dinastiei hasidice Vizhnitz.",
    "vijnita_23": "Storonețul Putilei (Putila) — inima etnografică a Huțulșcinei bucovinene pe valea râului Putila, asociată cu legenda haiducului Lukian Kobîlițea și cu scriitorul Iurii Fedkovîci.",
}

CURATED_NOTES_DE = {
    "cernauti_urban_00": "Landeshauptstadt des Herzogtums Bukowina, erstmals am 8. Oktober 1408 im Handelsprivileg Alexanders des Guten urkundlich erwähnt; Sitz der k. k. Franz-Josephs-Universität (gegr. 1875, an der Ion I. Nistor als Professor und Rektor wirkte) sowie der orthodoxen Metropolie der Bukowina und Dalmatiens (Residenzbau von Josef Hlávka).",
    "radauti_00": "Altes städtisches Zentrum und erster Bischofssitz des Fürstentums Moldau; Standort des Klosters Bogdana (Grablege der ersten Mușat-Woiwoden) und des 1792 gegründeten k. k. Staatsgestüts Radautz.",
    "suceava_00": "Fürstenresidenz der Moldau von 1388 bis 1564; bis 1918 Grenzstadt des Herzogtums Bukowina an der Grenze zum Königreich Rumänien (Grenz- und Eisenbahnknoten Itzkany–Burdujeni).",
    "campulung_00": "Hauptort des historischen »Ocol von Kimpolung«, in den moldauischen Chroniken berühmt für seine bäuerliche Selbstverwaltung (von Dimitrie Cantemir in der Descriptio Moldaviae als »Bauernrepublik« beschrieben).",
    "campulung_27": "Berühmter Kur- und Badeort der Habsburgermonarchie; ab dem 1. Oktober 1913 Sitz der zwölften Bezirkshauptmannschaft (Dorna-Watra) des Herzogtums Bukowina.",
    "siret_00": "Eine der ältesten Städte der mittelalterlichen Moldau, im 14. Jahrhundert Fürstenresidenz (unter Lațcu und Petru Mușat) sowie Sitz eines mittelalterlichen katholischen Bistums (1371).",
    "gura_humorului_00": "Kur- und Bezirksstadt an der Mündung des Humor in die Moldawa, in der zweiten Hälfte des 19. Jahrhunderts als Forst-, Verwaltungs- und Luftkurort aufgeblüht; seit 1893 Sitz einer Bezirkshauptmannschaft.",
    "gura_humorului_31": "Standort des berühmten Klosters Voroneț (Stiftung Stephans des Großen von 1488), wegen seines Außenfreskos des Jüngsten Gerichts und des »Voroneț-Blaus« als »Sixtinische Kapelle des Ostens« bekannt.",
    "gura_humorului_20": "Historische Siedlung um das Kloster Humor (1530 vom Großlogotheten Toader Bubuiog gestiftet), UNESCO-Welterbestätte mit Außenwandmalereien des 16. Jahrhunderts.",
    "radauti_17": "Standort des Klosters Putna (1466–1469), der ersten Klosterstiftung und Grablege Stephans des Großen; Schauplatz des großen Putna-Nationalfestes im August 1871 (organisiert von Mihai Eminescu, Ioan Slavici und Ciprian Porumbescu).",
    "radauti_22": "Standort des Klosters Sucevița (Stiftung der Bojaren- und Fürstenfamilie Movilă Ende des 16. Jahrhunderts), der letzten großen moldauischen Klosteranlage mit vollständig erhaltenen Außenfresken.",
    "campulung_28": "Standort des Klosters Moldovița (1532 von Petru Rareș gestiftet, 1537 ausgemalt), eines der Hauptwerke mittelalterlicher moldauischer Wandmalerei (UNESCO-Welterbe).",
    "gura_humorului_01": "Altes Bojarendorf, berühmt für die Kirche »Enthauptung Johannes des Täufers« in Arbore (1502, Stiftung des Hetmans Luca Arbore, UNESCO-Welterbe).",
    "suceava_24": "Siedlung rund um das befestigte Kloster Dragomirna (1609, Stiftung des Metropoliten Anastasie Crimca) samt einer 1787 angesiedelten schwäbischen deutschen Kolonie.",
    "suceava_26": "Standort der Heilig-Kreuz-Kirche von Pătrăuți (1487), der ältesten im Originalzustand erhaltenen Stiftung Stephans des Großen (UNESCO-Welterbe).",
    "gura_humorului_08": "Wichtiges Zentrum des Steinsalzbergbaus in der habsburgischen Bukowina (Saline Kaczyka, eröffnet 1791), besiedelt mit polnischen Bergleuten aus Bochnia und Wieliczka, Ruthenen und Deutschen.",
    "siret_12": "Fântâna Albă (Bila Krynyzja / Klimoutz-Fontina Alba), 1784 von altgläubigen Lippowanern gegründet und ab 1846 geistliches Oberhauptzentrum (Metropolie) der Altgläubigen; Ort des tragischen Massakers vom 1. April 1941.",
    "siret_16": "Hadikfalva (heute Dornești), die größte der fünf Kolonien der Bukowina-Szekler, 1785 gegründet und nach Feldmarschall Graf András Hadik, dem ersten Militärgouverneur der Bukowina, benannt.",
    "radauti_01": "Andrásfalva (heute Măneuți), 1786 auf säkularisiertem Klostergut im Suczawatal gegründete Szekler-Kolonie.",
    "siret_36": "Istensegíts (heute Țibeni), eine der ältesten Szekler-Kolonien der Bukowina (1776/1777); der ungarische Name bedeutet »Gott helfe«.",
    "suceava_13": "Fogadjisten (heute Iacobești, deutsch auch Vergeltsgott), 1776 unweit von Suczawa gegründete Kolonie der Bukowina-Szekler.",
    "gura_humorului_18": "Józseffalva (heute Vornicenii Mari / Tolova), 1785 gegründete und nach Kaiser Joseph II. benannte Kolonie der Bukowina-Szekler.",
    "gura_humorului_29": "Stupca (heute Ciprian Porumbescu), Heimat- und Sterbeort des rumänischen Komponisten Ciprian Porumbescu (1853–1883), wo sein Vater Iraclie Porumbescu als orthodoxer Pfarrer wirkte.",
    "radauti_25": "Oberwikow (Vicovu de Sus) — Geburtsort des Historikers Ion I. Nistor (geb. am 4./16. August 1876 im Weiler Bivolărie), des Autors der Ethnographischen Karte der Bukowina.",
    "cernauti_rural_33": "Sadagora (Sadagura) — während des Russisch-Türkischen Krieges um die Münzstätte des Barons Gartenberg (1771) entstandener Marktort, im 19. Jahrhundert berühmtes Zentrum des Chassidismus (Rabbinerdynastie Ruzhin-Sadgora).",
    "cernauti_rural_02": "Bojan (Boian) — große rumänische Siedlung im Pruthtal am historischen Dreiländereck zwischen der Bukowina (Österreich-Ungarn), Bessarabien (Russisches Reich) und dem Königreich Rumänien.",
    "campulung_14": "Jakobeny (Iacobeni) — wichtigstes Bergbau- und Hüttenzentrum der Bukowinaer Karpaten (Mangan- und Eisenerzgruben der Familie Manz und später des Griechisch-Orientalischen Religionsfonds, besiedelt mit deutschen Zipser Bergleuten).",
    "campulung_21": "Russ pe Boul (heute Paltinu, deutsch auch Ochsenthal) — huzulische Gebirgssiedlung am Bach Boul im Moldawitzatal (Gemeinde Vatra Moldoviței, Kreis Suceava), Ende des 18. Jahrhunderts von Huzulenfamilien aus den Nordkarpaten besiedelt.",
    "vijnita_00": "Wiżnitz (Vijnița) — Tor zu den Huzulen-Karpaten am Austritt des Czeremosch aus dem Gebirge, bedeutendes Zentrum der Holzflößerei, des huzulischen Kunsthandwerks und der chassidischen Dynastie Vizhnitz.",
    "vijnita_23": "Storonetz-Putilla (Putila) — ethnographisches Herzland des Bukowinaer Huzulenlandes im Putillatal, verbunden mit dem Bauernführer Lukjan Kobylyzja und dem Schriftsteller Jurij Fedkowytsch.",
}

CURATED_NOTES_EN = {
    "cernauti_urban_00": "Capital of the Duchy of Bukovina, first attested on 8 October 1408 in the commercial privilege of Prince Alexander the Good; seat of the Franz Joseph University (founded 1875, where Ion I. Nistor served as professor and rector) and of the Orthodox Metropolitanate of Bukovina and Dalmatia (designed by Josef Hlávka).",
    "radauti_00": "Historic urban center and the earliest episcopal see of Medieval Moldavia; home to Bogdana Monastery (necropolis of the first Mușatin rulers) and the renowned Imperial Stud Farm founded in 1792.",
    "suceava_00": "Princely capital of Moldavia between 1388 and 1564; until 1918 it served as a southern frontier town of the Habsburg Duchy of Bukovina bordering the Kingdom of Romania (at the Ițcani–Burdujeni rail customs).",
    "campulung_00": "Historic center of the medieval 'Ocol of Câmpulung Moldovenesc', famed in Moldavian chronicles for its autonomous highland freeholder confederation (described by Dimitrie Cantemir in Descriptio Moldaviae as a 'peasant republic').",
    "campulung_27": "Renowned spa and alpine resort in Austria-Hungary; on 1 October 1913 it became the seat of Bukovina's twelfth district captaincy (Bezirkshauptmannschaft Dorna-Watra).",
    "siret_00": "One of Moldavia's oldest medieval towns, a 14th-century princely residence under Lațcu and Petru Mușat and seat of a medieval Catholic bishopric (1371).",
    "gura_humorului_00": "Climatic resort and administrative town at the confluence of the Humor and Moldova rivers, rapidly developed in the late 19th century; seat of a district captaincy from 1893.",
    "gura_humorului_31": "Home to the celebrated Voroneț Monastery (founded by Stephen the Great in 1488), nicknamed the 'Sistine Chapel of the East' for its Last Judgment fresco and vivid 'Voroneț blue' pigment.",
    "gura_humorului_20": "Historic settlement surrounding Humor Monastery (founded in 1530 by Grand Logothete Toader Bubuiog), a UNESCO World Heritage monument famed for its 16th-century exterior frescoes.",
    "radauti_17": "Home to Putna Monastery (1466–1469), the first monastic foundation and burial place of Stephen the Great; site of the landmark 1871 Putna National Celebration organized by Mihai Eminescu, Ioan Slavici, and Ciprian Porumbescu.",
    "radauti_22": "Home to Sucevița Monastery (founded by the Movilă family in the late 16th century), the last great Moldavian fortified monastery with fully preserved exterior frescoes (UNESCO World Heritage).",
    "campulung_28": "Home to Moldovița Monastery (founded by Petru Rareș in 1532, painted in 1537), an emblematic UNESCO masterpiece of medieval Moldavian art.",
    "gura_humorului_01": "Historic boyar village famed for the Church of the Beheading of St. John the Baptist in Arbore (1502, founded by Hetman Luca Arbore, UNESCO World Heritage).",
    "suceava_24": "Settlement developed around the fortified Dragomirna Monastery (1609, founded by Metropolitan Anastasie Crimca), alongside an 1787 Swabian German agricultural colony.",
    "suceava_26": "Home to the Holy Cross Church of Pătrăuți (1487), the oldest surviving church founded by Stephen the Great in its original form (UNESCO World Heritage).",
    "gura_humorului_08": "Major rock-salt mining center in Habsburg Bukovina (Cacica Salt Mine, opened in 1791), settled by Polish miners from Bochnia and Wieliczka alongside Ruthenians and Germans.",
    "siret_12": "Fântâna Albă (Bila Krynytsia), founded in 1784 by Lipovan Old Believers and, from 1846, world metropolitan see of the Old Rite Orthodox Church; site of the tragic massacre of 1 April 1941.",
    "siret_16": "Hadikfalva (today Dornești), the largest of the five colonies of the Székelys of Bukovina, founded in 1785 and named after Field Marshal Count András Hadik, military governor of Bukovina.",
    "radauti_01": "Andrásfalva (today Măneuți), a Bukovina Székely colony established in 1786 on secularized monastic lands in the Suceava valley.",
    "siret_36": "Istensegíts (today Țibeni), one of the earliest Székely colonies in Bukovina (1776/1777), whose Hungarian name means 'God Help Us'.",
    "suceava_13": "Fogadjisten (today Iacobești), a Bukovina Székely colony founded in 1776 near Suceava.",
    "gura_humorului_18": "Józseffalva (today Vornicenii Mari / Tolova), a Bukovina Székely colony founded in 1785 and named in honor of Emperor Joseph II.",
    "gura_humorului_29": "Stupca (today Ciprian Porumbescu), the childhood home and resting place of composer Ciprian Porumbescu (1853–1883), where his father Iraclie Porumbescu served as parish priest.",
    "radauti_25": "Vicovu de Sus — birthplace of historian Ion I. Nistor (born 4/16 August 1876 in the hamlet of Bivolărie), author of the 1910 Ethnographic Map of Bukovina.",
    "cernauti_rural_33": "Sadagura (Sadhora) — historic market town founded around Baron Gartenberg's mint during the Russo-Turkish War (1771), later a renowned 19th-century center of Hasidic Judaism (the Ruzhin-Sadgora dynasty).",
    "cernauti_rural_02": "Boian — large Romanian settlement in the Prut valley at the historic tripoint frontier between Bukovina (Austria-Hungary), Bessarabia (Russian Empire), and the Kingdom of Romania.",
    "campulung_14": "Iacobeni (Jakobeny) — principal mining and metallurgical center in the Bukovinian Carpathians (manganese and iron mines operated by the Manz family and the Orthodox Religious Fund, settled by Zipser German miners).",
    "campulung_21": "Rușii pe Boul (today Paltinu, German Russ pe Boul / Ochsenthal) — highland Hutsul settlement along the Boul stream in Vatra Moldoviței commune (Suceava County), settled in the late 18th century by Hutsul pastoralist families.",
    "vijnita_00": "Vijnița (Vyzhnytsia / Wiznitz) — gateway to the Hutsul Carpathians where the Cheremosh exits the mountains, a major center of timber rafting, Hutsul craftsmanship, and the Vizhnitz Hasidic dynasty.",
    "vijnita_23": "Storonețul Putilei (Putyla) — ethnographic heartland of Bukovinian Hutsulshchyna in the Putyla valley, associated with peasant leader Lukian Kobylytsia and writer Yurii Fedkovych.",
}

CURATED_NOTES_PL = {
    "cernauti_urban_00": "Stolica Księstwa Bukowiny, po raz pierwszy wzmiankowana 8 października 1408 r. w przywileju handlowym hospodara Aleksandra Dobrego; siedziba Uniwersytetu Franciszka Józefa (zał. 1875, gdzie wykładał i pełnił funkcję rektora Ion I. Nistor) oraz prawosławnej Metropolii Bukowiny i Dalmacji (rezydencja proj. Josefa Hlávki).",
    "radauti_00": "Historyczny ośrodek miejski i najstarsze biskupstwo średniowiecznej Mołdawii; siedziba klasztoru Bogdana (nekropolii pierwszych hospodarów z dynastii Muszatowiczów) oraz słynnej cesarskiej stadniny koni założonej w 1792 r.",
    "suceava_00": "Stołeczny gród Hospodarstwa Mołdawskiego w latach 1388–1564; do 1918 r. miasto graniczne Księstwa Bukowiny na granicy z Królestwem Rumunii (kolejowy punkt celny Itzkany–Burdujeni).",
    "campulung_00": "Ośrodek dawnego wolnego okręgu Kimpulungu Mołdawskiego, słynącego w kronikach mołdawskich z samorządu wspólnot górskich (opisanego przez Dymitra Kantemira w Descriptio Moldaviae jako «republika chłopska»).",
    "campulung_27": "Słynne uzdrowisko w monarchii austro-węgierskiej; od 1 października 1913 r. siedziba dwunastego starostwa powiatowego (Bezirkshauptmannschaft Dorna-Watra) Bukowiny.",
    "siret_00": "Jedno z najstarszych miast średniowiecznej Mołdawii, dawna rezydencja hospodarska w XIV w. (za Lațcu i Piotra Muszata) oraz siedziba katolickiego biskupstwa z 1371 r.",
    "gura_humorului_00": "Miasto uzdrowiskowe i powiatowe u ujścia rzeki Humor do Mołdawy, dynamicznie rozwinięte w drugiej połowie XIX w.; siedziba starostwa powiatowego od 1893 r.",
    "gura_humorului_31": "Siedziba słynnego klasztoru Voroneț (fundacji Stefana Wielkiego z 1488 r.), zwanego «Kaplicą Sykstyńską Wschodu» dzięki freskowi Sądu Ostatecznego i charakterystycznemu «błękitowi z Voroneț».",
    "gura_humorului_20": "Historyczna osada wokół klasztoru Humor (ufundowanego w 1530 r. przez wielkiego logotetę Toadera Bubuioga), zabytku z listy UNESCO z XVI-wiecznymi freskami zewnętrznymi.",
    "radauti_17": "Siedziba klasztoru Putna (1466–1469), pierwszej fundacji i nekropolii Stefana Wielkiego; miejsce wielkich obchodów narodowych w sierpniu 1871 r. zorganizowanych przez Mihaia Eminescu, Ioana Slavicia i Cipriana Porumbescu.",
    "radauti_22": "Siedziba warownego klasztoru Sucevița (fundacji rodu Mohyłów z końca XVI w., mocno związanego z historią Rzeczypospolitej), ostatniego wielkiego zespołu klasztornego z w pełni zachowanymi freskami zewnętrznymi (UNESCO).",
    "campulung_28": "Siedziba klasztoru Moldovița (ufundowanego przez Piotra Raresza w 1532 r., polichromowanego w 1537 r.), perły średniowiecznej sztuki mołdawskiej z listy UNESCO.",
    "gura_humorului_01": "Dawna wieś bojarska słynąca z cerkwi Ścięcia św. Jana Chrzciciela w Arbore (1502, fundacji hetmana Luki Arborego, zabytek UNESCO).",
    "suceava_24": "Miejscowość rozwinięta wokół warownego klasztoru Dragomirna (1609, fundacji metropolity Anastazego Crimki) wraz ze szwabską kolonią niemiecką założoną w 1787 r.",
    "suceava_26": "Siedziba cerkwi Podwyższenia Krzyża Świętego w Pătrăuți (1487), najstarszej zachowanej w oryginalnej formie świątyni ufundowanej przez Stefana Wielkiego (UNESCO).",
    "gura_humorului_08": "Kaczyka (Cacica) — główny ośrodek wydobycia soli kamiennej w habsburskiej Bukowinie (kopalnia otwarta w 1791 r.) oraz historyczne centrum Polonii bukowińskiej, zasiedlone przez polskich górników z Bochni i Wieliczki (sanktuarium maryjne z 1904 r.).",
    "siret_12": "Fântâna Albă (Biała Krynica) — założona w 1784 r. przez staroobrzędowców (lipowan), od 1846 r. światowa stolica metropolitalna Cerkwi Staroobrzędowej; miejsce tragicznej masakry z 1 kwietnia 1941 r.",
    "siret_16": "Hadikfalva (dziś Dornești) — największa z pięciu kolonii Szeklerów bukowińskich, założona w 1785 r. i nazwana na cześć feldmarszałka hrabiego Andrása Hadika.",
    "radauti_01": "Andrásfalva (dziś Măneuți) — kolonia Szeklerów bukowińskich założona w 1786 r. w dolinie Suczawy.",
    "siret_36": "Istensegíts (dziś Țibeni) — jedna z najstarszych kolonii Szeklerów na Bukowinie (1776/1777); węgierska nazwa oznacza «Boże dopomóż».",
    "suceava_13": "Fogadjisten (dziś Iacobești) — kolonia Szeklerów bukowińskich założona w 1776 r. w pobliżu Suczawy.",
    "gura_humorului_18": "Józseffalva (dziś Vornicenii Mari / Tolova) — kolonia Szeklerów bukowińskich założona w 1785 r. i nazwana na cześć cesarza Józefa II.",
    "gura_humorului_29": "Stupca (dziś Ciprian Porumbescu) — wieś rodzinna i miejsce spoczynku kompozytora Cipriana Porumbescu (1853–1883).",
    "radauti_25": "Vicovu de Sus — rodzinna miejscowość historyka Iona I. Nistora (ur. 4/16 sierpnia 1876 r. w przysiółku Bivolărie), autora Mapy Etnograficznej Bukowiny.",
    "cernauti_rural_33": "Sadagóra (Sadagura) — historyczne miasteczko założone wokół mennicy barona Gartenberga podczas wojny rosyjsko-tureckiej (1771), w XIX w. słynny ośrodek chasydyzmu (dynastia cadyków z Rużyna i Sadagóry).",
    "cernauti_rural_02": "Bojany (Boian) — duża osada rumuńska w dolinie Prutu u historycznego trójstyku granic Bukowiny (Austro-Węgry), Besarabii (Imperium Rosyjskie) i Królestwa Rumunii, z silnym skupiskiem Polaków bukowińskich.",
    "campulung_14": "Jakobeny (Iacobeni) — główny ośrodek górniczo-hutniczy w Karpatach Bukowińskich (kopalnie manganu i żelaza zasiedlone przez niemieckich górników spiskich — cypserów).",
    "campulung_21": "Rușii pe Boul (dziś Paltinu, niem. Russ pe Boul / Ochsenthal) — górska osada huculska nad potokiem Boul w gminie Vatra Moldoviței (okręg Suczawa), zasiedlona pod koniec XVIII w. przez rodziny huculskie.",
    "vijnita_00": "Wyżnica (Vijnița) — brama w Karpaty Huculskie u wyjścia Czeremoszu z gór, ważny ośrodek spławu drewna, rzemiosła huculskiego oraz dynastii chasydzkiej Wizhnitz.",
    "vijnita_23": "Storoniec-Putilla (Putila) — etnograficzne serce Huculszczyzny bukowińskiej w dolinie Putyły, związane z postacią Łukjana Kobyłyci i pisarza Jurija Fedkowycza.",
}

CURATED_NOTES_UK = {
    "cernauti_urban_00": "Столиця Герцогства Буковина, вперше згадана у грамоті молдавського господаря Олександра Доброго від 8 жовтня 1408 року; осередок Чернівецького університету імені Франца Йосифа (засн. 1875, де викладав і був ректором Йон Ністор) та резиденції митрополитів Буковини і Далмації (архітектор Йозеф Главка).",
    "radauti_00": "Давній міський осередок і перша єпископська кафедра середньовічної Молдавії; місце розташування монастиря Богдана (усипальниці перших господарів династії Мушатів) та знаменитого цісарського кінного заводу (1792).",
    "suceava_00": "Княжа столиця Молдавського князівства у 1388–1564 роках; до 1918 року — прикордонне місто Герцогства Буковина на межі з Румунським королівством (митний і залізничний вузол Іцкани–Бурдужень).",
    "campulung_00": "Історичний центр давнього «Довгопільського околу» (Кимполунг), відомого в молдавських літописах своєю гірською громадською автономією (описаною Дмитром Кантеміром у Descriptio Moldaviae).",
    "campulung_27": "Відомий бальнеологічний і гірський курорт Австро-Угорщини; з 1 жовтня 1913 року — центр дванадцятого повітового староства (Дорна-Ватра) Буковини.",
    "siret_00": "Одне з найдавніших міст середньовічної Молдавії, господарська резиденція XIV століття та осередок середньовічного католицького єпископства (1371).",
    "gura_humorului_00": "Кліматичний курорт і повітове місто біля злиття річок Гумор і Молдова, що швидко розвинулося наприкінці XIX століття; центр повітового староства з 1893 року.",
    "gura_humorului_31": "Осередок славетного монастиря Воронець (заснованого Штефаном Великим у 1488 році), прозваного «Сікстинською капелою Сходу» за фреску Страшного суду та унікальний «воронецький синій» колір.",
    "gura_humorului_20": "Історичне поселення навколо монастиря Гумор (заснованого 1530 року великим логофетом Тоадером Бубуйогом), пам’ятки Світової спадщини ЮНЕСКО з фресками XVI століття.",
    "radauti_17": "Місце розташування Путнянського монастиря (1466–1469) — першої фундації та усипальниці Штефана Великого, де у серпні 1871 року відбулося велике національне свято за участі Міхая Емінеску, Йоана Славіча та Чіпріана Порумбеску.",
    "radauti_22": "Місце розташування укріпленого монастиря Сучевиця (фундація родини Могил кінця XVI століття), останнього великого монастирського ансамблю з повністю збереженими зовнішніми фресками (ЮНЕСКО).",
    "campulung_28": "Місце розташування монастиря Молдовіца (заснованого Петру Рарешем у 1532 році, розписаного 1537 року) — шедевра середньовічного мистецтва зі списку ЮНЕСКО.",
    "gura_humorului_01": "Давнє село, славетне церквою Усікновіння глави Івана Хрестителя в Арборе (1502, фундація гетьмана Луки Арборе, пам’ятка ЮНЕСКО).",
    "suceava_24": "Поселення навколо укріпленого монастиря Драгомірна (1609, заснованого митрополитом Анастасієм Кримкою) поруч із німецькою швабською колонією 1787 року.",
    "suceava_26": "Осередок церкви Чесного Хреста у Петреуць (1487) — найдавнішої збереженої в первісному вигляді фундації Штефана Великого (ЮНЕСКО).",
    "gura_humorului_08": "Качика — головний центр видобутку кам’яної солі в габсбурзькій Буковині (соляна копальня відкрита 1791 року), заселений польськими гірниками з Бохні та Велички, українцями й німцями.",
    "siret_12": "Біла Криниця (Финтина-Албе) — заснована 1784 року липованами-старообрядцями, з 1846 року — світовий митрополичий центр старообрядницької церкви; місце трагічного розстрілу 1 квітня 1941 року.",
    "siret_16": "Гадікфалва (нині Дорнешть) — найбільша з п’яти колоній буковинських секеїв, заснована 1785 року і названа на честь фельдмаршала графа Андраша Гадіка.",
    "radauti_01": "Андрашфалва (нині Менеуць) — колонія буковинських секеїв, заснована 1786 року в долині Сучави.",
    "siret_36": "Іштеншегітш (нині Цибень) — одна з перших секейських колоній Буковини (1776/1777), угорська назва якої означає «Боже, допоможи».",
    "suceava_13": "Фогадьїштен (нині Якобешть) — секейська колонія, заснована 1776 року поблизу Сучави.",
    "gura_humorului_18": "Йожеффалва (нині Ворнічень-Марь / Толова) — колонія буковинських секеїв, заснована 1785 року на честь цісаря Йосифа II.",
    "gura_humorului_29": "Ступка (нині Чіпріан-Порумбеску) — рідне село та місце поховання композитора Чіпріана Порумбеску (1853–1883).",
    "radauti_25": "Вікову-де-Сус (Верхній Віков) — мала батьківщина історика Йона Ністора (нар. 4/16 серпня 1876 року на хуторі Біволеріє), автора Етнографічної карти Буковини 1910 року.",
    "cernauti_rural_33": "Садгора (Садагура) — історичне містечко, засноване навколо монетного двору барона Гартенберга під час російсько-турецької війни (1771), у XIX столітті — всесвітньо відомий осередок хасидизму (Ружинсько-Садгірська династія).",
    "cernauti_rural_02": "Бояни — велике буковинське поселення в долині Пруту біля історичного стику трьох кордонів: Буковини (Австро-Угорщина), Бессарабії (Російська імперія) та Румунського королівства.",
    "campulung_14": "Якобень — головний гірничо-металургійний осередок Буковинських Карпат (марганцеві та залізні рудні, заселені німецькими гірниками-ціпсерами).",
    "campulung_21": "Рушій-пе-Боул (нині Палтіну, нім. Russ pe Boul / Ochsenthal) — гірське гуцульське поселення над потоком Боул у комуні Ватра-Молдовіцей (повіт Сучава, Румунія), засноване наприкінці XVIII століття гуцульськими родинами.",
    "vijnita_00": "Вижниця — ворота до Гуцульських Карпат при виході Черемошу з гір, важливий центр лісосплаву, гуцульських художніх промислів та Вижницької хасидської династії.",
    "vijnita_23": "Сторонець-Путилів (нині Путила) — етнографічне серце буковинської Гуцульщини в долині річки Путили, пов’язане з народним ватажком Лук’яном Кобилицею та письменником Юрієм Федьковичем.",
}

DISTRICT_EN_MAP = {
    "cernauti_urban": "Cernăuți (City & Suburbs)",
    "cernauti_rural": "Cernăuți (Rural District)",
    "campulung": "Câmpulung",
    "cotman": "Coțmani (Kotzman)",
    "gura_humorului": "Gura Humorului",
    "radauti": "Rădăuți",
    "siret": "Siret",
    "storojinet": "Storojineț",
    "suceava": "Suceava",
    "vascauti": "Vășcăuți pe Ceremuș",
    "vijnita": "Vijnița",
    "zastavna": "Zastavna",
}

DISTRICT_PL_MAP = {
    "cernauti_urban": "Czerniowce (miasto i przedmieścia)",
    "cernauti_rural": "Czerniowce (powiat wiejski)",
    "campulung": "Kimpulung Mołdawski",
    "cotman": "Kocmań",
    "gura_humorului": "Gura Humora",
    "radauti": "Radowce",
    "siret": "Seret",
    "storojinet": "Storożyniec",
    "suceava": "Suczawa",
    "vascauti": "Waszkowce nad Czeremoszem",
    "vijnita": "Wyżnica",
    "zastavna": "Zastawna",
}

CURATED_NOTES_HU = {
    "cernauti_urban_00": "Csernovic (Cernăuți) — a Bukovinai Hercegség fővárosa, első okleveles említése 1408. október 8-ról származik Jó Sándor moldvai fejedelem kereskedelmi kiváltságlevelében; a Ferenc József Tudományegyetem (1875, ahol Ion I. Nistor professzorként és rektorként működött) és a bukovinai ortodox metropólia (Josef Hlávka főműve) székhelye.",
    "radauti_00": "Radóc (Rădăuți) — történelmi városi központ és a középkori Moldva legrégebbi püspöki székhelye; itt található a Bogdana-kolostor (az első Mușat-házi vajdák temetkezési helye) és az 1792-ben alapított híres császári ménesbirtok.",
    "suceava_00": "Szucsáva (Suceava) — a Moldvai Fejedelemség fejedelmi székvárosa 1388 és 1564 között; 1918-ig a Bukovinai Hercegség határvárosa a Román Királyság határán (az Ițcani–Burdujeni vasúti határállomásnál).",
    "campulung_00": "Moldvahosszúmező (Câmpulung Moldovenesc) — az ősi szabad havasi kerület központja, amely önkormányzati autonómiájáról vált híressé a moldvai krónikákban (Dimitrie Cantemir a Descriptio Moldaviae-ben «parasztköztársaságként» írta le).",
    "campulung_27": "Dornavátra (Vatra Dornei) — az Osztrák–Magyar Monarchia neves gyógyfürdő- és üdülőhelye; 1913. október 1-jétől Bukovina tizenkettedik kerületi kapitányságának (Bezirkshauptmannschaft Dorna-Watra) székhelye.",
    "siret_00": "Szeretvásár (Siret) — a középkori Moldva egyik legrégebbi városa, a 14. században fejedelmi székhely és középkori katolikus püspökség (1371) központja.",
    "gura_humorului_00": "Gurahumora (Gura Humorului) — üdülő- és járási székhely a Humor és a Moldva folyók összefolyásánál; 1893-tól önálló kerületi kapitányság központja.",
    "gura_humorului_31": "Voroneț — a Nagy István vajda által 1488-ban alapított világhírű Voroneț-kolostor helyszíne, amelyet az Utolsó ítélet külső freskója és a jellegzetes «voroneți kék» szín miatt a «Kelet Sixtus-kápolnájának» neveznek (UNESCO világörökség).",
    "gura_humorului_20": "Mănăstirea Humorului — a Toader Bubuiog főlogofăt által 1530-ban alapított Humor-kolostor történelmi települése, 16. századi külső falfestményekkel díszített UNESCO világörökségi emlék.",
    "radauti_17": "Putna — a Nagy István vajda által 1466–1469-ben alapított Putnai kolostor és fejedelmi sírhely otthona; az 1871. augusztusi nagy nemzeti ünnepség (Mihai Eminescu, Ioan Slavici és Ciprian Porumbescu) helyszíne.",
    "radauti_22": "Sucevița — a Movilă család által a 16. század végén alapított erődített Sucevița-kolostor települése, az utolsó teljes külső freskóciklussal fennmaradt moldvai kolostoregyüttes (UNESCO világörökség).",
    "campulung_28": "Vatra Moldoviței — a Petru Rareș által 1532-ben alapított és 1537-ben kifestett Moldovița-kolostor otthona, a középkori moldvai művészet kiemelkedő UNESCO világörökségi emléke.",
    "gura_humorului_01": "Arbore — régi bojárfalu, amely Luca Arbore hetman 1502-ben épült Keresztelő Szent János-templomáról nevezetes (UNESCO világörökség).",
    "suceava_24": "Mitocu Dragomirnei — az Anastasie Crimca metropolita által 1609-ben alapított erődített Dragomirna-kolostor körül kialakult település, 1787-ben alapított sváb német teleppel.",
    "suceava_26": "Pătrăuți — Nagy István vajda legrégebbi, eredeti formájában fennmaradt alapításának, az 1487-es Szent Kereszt-templomnak az otthona (UNESCO világörökség).",
    "gura_humorului_08": "Kacsika (Cacica) — a Habsburg-kori Bukovina legfontosabb kősóbányászati központja (az 1791-ben megnyitott sóbánya), amelyet Bochnia és Wieliczka vidékéről érkezett lengyel, valamint rutén és német bányászok népesítettek be.",
    "siret_12": "Fehérkút (Fântâna Albă / Bila Krinicja) — óhitű lipovánok által 1784-ben alapított település, 1846-tól az óhitű ortodox egyház világközpontja (metropóliája); az 1941. április 1-jei tragikus vérengzés helyszíne.",
    "siret_16": "Hadikfalva (ma Dornești) — az öt bukovinai székely falu közül a legnagyobb, amelyet 1785-ben alapítottak és gróf Hadik András tábornagyról, Bukovina katonai kormányzójáról neveztek el (1910-ben 4633 magyar lakossal).",
    "radauti_01": "Andrásfalva (ma Măneuți) — gróf Hadik András támogatásával 1786-ban alapított bukovinai székely község a Szucsáva folyó völgyében (1910-ben 2457 magyar lakossal).",
    "siret_36": "Istensegíts (ma Țibeni) — az 1764-es madéfalvi veszedelem után Moldvába menekült székelyek által 1776/1777-ben alapított egyik legelső bukovinai székely település.",
    "suceava_13": "Fogadjisten (ma Iacobești) — 1776-ban Szucsáva közelében alapított történelmi bukovinai székely falu.",
    "gura_humorului_18": "Józseffalva (ma Vornicenii Mari / Tolova) — 1785-ben alapított és II. József császárról elnevezett bukovinai székely település.",
    "gura_humorului_29": "Stupca (ma Ciprian Porumbescu) — Ciprian Porumbescu (1853–1883) zeneszerző gyermekkorának és nyughelyének falva.",
    "radauti_25": "Felsővikó (Vicovu de Sus) — Ion I. Nistor történész (szül. 1876. augusztus 4./16., Bivolărie), Bukovina 1910-es néprajzi térképe szerzőjének szülőfaluja.",
    "cernauti_rural_33": "Szadagóra (Sadagura) — az orosz–török háború idején Gartenberg báró pénzverdéje (1771) körül kialakult mezőváros, a 19. században a haszid judaizmus híres központja.",
    "cernauti_rural_02": "Boján (Boian) — nagy román település a Prut völgyében, Bukovina (Osztrák–Magyar Monarchia), Besszarábia (Orosz Birodalom) és a Román Királyság történelmi hármashatáránál.",
    "campulung_14": "Jakobény (Iacobeni) — a Bukovinai-Kárpátok legjelentősebb bányászati és kohászati központja (cipszer német bányászok által művelt mangán- és vasércbányák).",
    "campulung_21": "Rușii pe Boul (ma Paltinu, németül Russ pe Boul / Ochsenthal) — magashegyi hucul település a Boul-patak völgyében (Vatra Moldoviței község, Suceava megye), amelyet a 18. század végén észak-kárpáti hucul családok telepítettek be.",
    "vijnita_00": "Vizsnica (Vijnița) — a Hucul-Kárpátok kapuja a Cseremos hegységből való kilépésénél, a tutajozás, a hucul népművészet és a vizsnicai haszid dinasztia központja.",
    "vijnita_23": "Putilla (Storonețul Putilei / Putila) — a bukovinai Huculföld néprajzi központja a Putila völgyében, Lukjan Kobilicja és Jurij Fedkovics emlékhelye.",
}

DISTRICT_HU_MAP = {
    "cernauti_urban": "Csernovic (város és elővárosok)",
    "cernauti_rural": "Csernovic (vidéki járás)",
    "campulung": "Moldvahosszúmező (Câmpulung)",
    "cotman": "Kocmán",
    "gura_humorului": "Gurahumora",
    "radauti": "Radóc",
    "siret": "Szeretvásár",
    "storojinet": "Sztorozsinec",
    "suceava": "Szucsáva",
    "vascauti": "Vaskóc a Cseremoson",
    "vijnita": "Vizsnica",
    "zastavna": "Zasztavna",
}

DISTRICT_UK_MAP = {
    "cernauti_urban": "Чернівці (місто та передмістя)",
    "cernauti_rural": "Чернівці (сільський повіт)",
    "campulung": "Кимполунг",
    "cotman": "Кіцмань",
    "gura_humorului": "Ґура-Гумора",
    "radauti": "Радівці",
    "siret": "Сірет",
    "storojinet": "Сторожинець",
    "suceava": "Сучава",
    "vascauti": "Вашківці на Черемоші",
    "vijnita": "Вижниця",
    "zastavna": "Заставна",
}

CURATED_NOTES_HE = {
    "cernauti_urban_00": "צ׳רנוביץ (ביידיש: טשערנאָוויץ; ברומנית: Cernăuți) — בירת דוכסות בוקובינה, הנזכרת לראשונה ב־8 באוקטובר 1408; מושב אוניברסיטת פרנץ יוזף (1875) ואחד המרכזים החשובים ביותר של יהדות מרכז ומזרח אירופה — אכסניית ועידת צ׳רנוביץ לשפת היידיש (1908), ההיכל הכוראלי (1877) וערש יצירתם של אליעזר שטיינברג, איציק מאנגר, רוזה אוסלנדר, פאול צלאן ואהרן אפלפלד (28,613 יהודים במטרופולין בשנת 1910).",
    "cernauti_rural_33": "סדיגורה (Sadagura) — עיירה שנוסדה סביב המטבעה של הברון גרטנברג (1771) מצפון לצ׳רנוביץ; בירת חצר חסידות סדיגורה המפוארת שייסד רבי ישראל פרידמן מרוז׳ין («הרוז׳ינר הקדוש», 1796–1850), שבשנת 1910 מנתה 4,355 יהודים מתוך 4,600 תושבים (94.7%).",
    "vijnita_00": "ויז׳ניץ (Vijnița) — שער הקרפטים ההוצוליים במוצא נהר הצ׳רמוש מן ההרים; מרכז סחר העצים ואמנות העם ההוצולית, וערש חסידות ויז׳ניץ שייסד בשנת 1854 האדמו״ר רבי מנחם מנדל הגר («צמח צדיק») — בשנת 1910 מנתה הקהילה היהודית 4,317 נפש מתוך 5,281 תושבים (81.7%).",
    "cernauti_rural_02": "בויאן (Boian) — עיירה ויישוב רומני גדול בעמק הפרוט, סמוך למשולש הגבולות ההיסטורי בין בוקובינה, בסרביה וממלכת רומניה; מושב חצר חסידות בויאן שייסד רבי יצחק פרידמן («פחד יצחק»), נכדו של רבי ישראל מרוז׳ין.",
    "radauti_00": "רדאוץ (Rădăuți) — מרכז עירוני עתיק והמושב האפיסקופלי הקדום ביותר בנסיכות מולדובה (מנזר בוגדנה); נודע בחוות הסוסים הקיסרית (1792) ובקהילתו היהודית התוססת סביב בית הכנסת הגדול של רדאוץ שנחנך ב־1883 (5,647 יהודים בשנת 1910).",
    "suceava_00": "סוצ׳אווה (ביידיש: שאץ; Suceava) — בירת נסיכות מולדובה בשנים 1388–1564 (מצודת הכס של שטפן הגדול); עיר גבול של דוכסות בוקובינה מול ממלכת רומניה, בעלת קהילה יהודית עתיקת יומין מהמאות ה־15–16 ובית הכנסת גמילות חסדים (ג״ח, 1870).",
    "siret_00": "סירט (Siret) — מן הערים הקדומות ביותר במולדובה ובירתה הראשונה במאה ה־14; נודעת בבית העלמין היהודי העתיק שלה ובו מצבות מגולפות מתקופת הרנסנס וקהילה יהודית בת 3,174 נפש בשנת 1910.",
    "storojinet_00": "סטורוז׳ינץ (Storojineț) — בירת נפת סטורוז׳ינץ בעמק נהר הסירט למרגלות הקרפטים; מרכז מסחרי ומנהלי רב־לאומי שמנה בשנת 1910 10,266 תושבים, בהם קהילה יהודית גדולה לצד רומנים, רותנים, גרמנים ופולנים.",
    "cotman_00": "קוצמן (Coțmani / Кіцмань) — בירת נפת קוצמן בצפון בוקובינה בין הפרוט לדנייסטר, מוקד מסחרי ומנהלי בעל קהילה יהודית ורותנית ענפה.",
    "vascauti_00": "ושקאוץ על הצ׳רמוש (Vășcăuți pe Ceremuș) — עיירת שוק ובירת נפה (משנת 1903) בעמק נהר הצ׳רמוש על גבול גליציה.",
    "zastavna_00": "זסטבנה (Zastavna) — עיירה ובירת נפה (משנת 1905) ברמת צפון בוקובינה שבין נהרות הפרוט והדנייסטר.",
    "gura_humorului_00": "גורה הומורה (Gura Humorului) — עיירת מרפא ובירת נפה (משנת 1893) במפגש הנהרות הומור ומולדובה, בעלת קהילה יהודית גדולה בת 2,025 נפש בשנת 1910.",
    "campulung_00": "קימפולונג מולדובנסק (Câmpulung Moldovenesc) — בירת נפת קימפולונג הדרומית ומרכזו ההיסטורי של חבל ההרים החופשי בבוקובינה, שנודע באוטונומיה הכפרית העתיקה שלו.",
    "campulung_27": "ואטרה דורניי (Vatra Dornei) — עיירת מרחצאות ונופש מפורסמת במלוכה ההבסבורגית; משנת 1913 מושב הנפה ה־12 של בוקובינה, ובה ההיכל היהודי הגדול שנבנה בשנים 1898–1902.",
    "gura_humorului_31": "וורונץ (Voroneț) — מושב מנזר וורונץ המפורסם שייסד שטפן הגדול בשנת 1488, המכונה «הקפלה הסיסטינית של המזרח» בזכות פרסקו יום הדין והגוון הידוע כ«כחול וורונץ» (אתר מורשת עולמית של אונסק״ו).",
    "gura_humorului_20": "מנסטיראה הומורולוי (Mănăstirea Humorului) — יישובו ההיסטורי של מנזר הומור (1530), המעוטר בציורי קיר חיצוניים מן המאה ה־16 (אתר מורשת עולמית של אונסק״ו).",
    "radauti_17": "פוטנה (Putna) — משכן מנזר פוטנה ונקרופוליס השליטים שייסד שטפן הגדול בשנים 1466–1469, ומוקד החגיגה הלאומית הרומנית הגדולה באוגוסט 1871.",
    "radauti_22": "סוצ׳ביצה (Sucevița) — משכן מנזר סוצ׳ביצה המבוצר מן המאה ה־16 של משפחת מובילה, בעל מחזור הפרסקאות החיצוני השלם האחרון בבוקובינה (אתר מורשת עולמית של אונסק״ו).",
    "campulung_28": "ואטרה מולדוביציי (Vatra Moldoviței) — משכן מנזר מולדוביצה שייסד פטרו רארש בשנת 1532 ועוטר בציורי קיר ב־1537 (אתר מורשת עולמית של אונסק״ו).",
    "gura_humorului_01": "ארבורה (Arbore) — כפר בויארים עתיק הנודע בכנסיית יוחנן המטביל משנת 1502 שבנה ההטמן לוקה ארבורה (אתר מורשת עולמית של אונסק״ו).",
    "suceava_24": "מיטוקו דרגומירניי (Mitocu Dragomirnei) — יישוב שהתפתח סביב מנזר דרגומירנה המבוצר שייסד המטרופוליט אנסטסיה קרימקה בשנת 1609, לצד מושבה גרמנית שוואבית מ־1787.",
    "suceava_26": "פטראוץ (Pătrăuți) — משכן כנסיית הצלב הקדוש משנת 1487, הכנסייה הקדומה ביותר של שטפן הגדול שנשתמרה בצורתה המקורית (אתר מורשת עולמית של אונסק״ו).",
    "gura_humorului_08": "קצ׳יקה (Cacica) — מרכז כריית המלח הראשי של בוקובינה ההבסבורגית (מכרה המלח שנפתח ב־1791), שיושב בידי כורים פולנים מווייליצ׳קה ובוכניה לצד רותנים וגרמנים.",
    "siret_12": "פנטנה אלבה (Fântâna Albă / Біла Криниця) — יישוב שנוסד בשנת 1784 בידי ליפובנים אדוקי האמונה הישנה, ומשנת 1846 המרכז הרוחני העולמי (המטרופוליה) של כנסייתם.",
    "siret_16": "הדיקפלווה (היום Dornești) — הגדול בחמשת כפרי הסקלרים ההונגרים בבוקובינה, שנוסד ב־1785 ונקרא על שם הגנרל הרוזן אנדראש הדיק, המושל הצבאי של בוקובינה (4,633 תושבים הונגרים בשנת 1910).",
    "radauti_01": "אנדראשפלווה (היום Măneuți) — מושבה סקלרית הונגרית בעמק נהר הסוצ׳אווה שנוסדה ב־1786 בתמיכת הרוזן אנדראש הדיק (2,457 הונגרים ב־1910).",
    "siret_36": "אישטנשגיטש (היום Țibeni) — מן היישובים הראשונים שייסדו ב־1776/1777 הסקלרים ההונגרים שנמלטו מטרנסילבניה לבוקובינה.",
    "suceava_13": "פוגדאישטן (היום Iacobești) — כפר סקלרי הונגרי היסטורי שנוסד ב־1776 בקרבת סוצ׳אווה.",
    "gura_humorului_18": "יוז׳פפלווה (היום Vornicenii Mari) — מושבה סקלרית בבוקובינה שנוסדה ב־1785 ונקראה על שם הקיסר יוזף השני.",
    "gura_humorului_29": "סטופקה (היום Ciprian Porumbescu) — כפר נעוריו ומקום מנוחתו של המלחין הרומני צ׳יפריאן פורומבסקו (1853–1883).",
    "radauti_25": "ויקובו דה סוס (Vicovu de Sus) — כפר הולדתו של ההיסטוריון יון י׳ ניסטור (יליד 1876), מחבר המפה האתנוגרפית של בוקובינה משנת 1910.",
    "campulung_14": "יאקובני (Iacobeni) — מרכז המכרות והמטלורגיה החשוב ביותר בקרפטים של בוקובינה (מכרות מנגן וברזל שיושבו בידי כורים גרמנים ציפסרים).",
    "campulung_21": "רושי פה בואול (היום Paltinu, בגרמנית Russ pe Boul / Ochsenthal) — כפר הררי הוצולי בעמק נחל בואול (מועצת ואטרה מולדוביציי, מחוז סוצ׳אווה), שיושב בסוף המאה ה־18 בידי משפחות הוצוליות מצפון הקרפטים.",
    "vijnita_23": "פוטילה (Storonețul Putilei / Путила) — הלב האתנוגרפי של ארץ ההוצולים בבוקובינה בעמק נהר פוטילה, בעל קהילה יהודית והוצולית היסטורית.",
}

DISTRICT_HE_MAP = {
    "cernauti_urban": "צ׳רנוביץ (עיר ופרברים)",
    "cernauti_rural": "צ׳רנוביץ (מחוז כפרי)",
    "campulung": "קימפולונג מולדובנסק",
    "cotman": "קוצמן",
    "gura_humorului": "גורה הומורה",
    "radauti": "רדאוץ",
    "siret": "סירט",
    "storojinet": "סטורוז׳ינץ",
    "suceava": "סוצ׳אווה",
    "vascauti": "ושקאוץ על הצ׳רמוש",
    "vijnita": "ויז׳ניץ",
    "zastavna": "זסטבנה",
}


def main():
    with open("data/bukovina-1910.csv", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    with open(os.path.join(SCRATCH, "osm_places.json"), encoding="utf-8") as f:
        osm_places_raw = json.load(f)["elements"]

    # Cache Wikidata/Wikipedia results locally so re-runs are instant
    cache_file_6 = os.path.join(SCRATCH, "wiki_cache_6lang.json")
    cache_file = os.path.join(SCRATCH, "wiki_cache_7lang.json")

    # Index OSM places
    places = []
    for el in osm_places_raw:
        lat = el.get("lat") or (el.get("center") or {}).get("lat")
        lon = el.get("lon") or (el.get("center") or {}).get("lon")
        if lat is None or lon is None:
            continue
        tags = el.get("tags", {})
        names_raw = set()
        for k, v in tags.items():
            if k in ("name", "name:ro", "name:de", "name:uk", "name:pl", "name:hu", "old_name", "old_name:ro", "old_name:de", "alt_name", "alt_name:ro", "official_name"):
                for part in re.split(r"[;,/]", v):
                    part = part.strip()
                    if part:
                        names_raw.add(part)
                        names_raw.add(cyr_to_lat(part))
        places.append({
            "osm_id": f"{el['type']}/{el['id']}",
            "lat": float(lat),
            "lon": float(lon),
            "place": tags.get("place", ""),
            "name": tags.get("name", ""),
            "name_ro": tags.get("name:ro", ""),
            "name_uk": tags.get("name:uk", ""),
            "name_de": tags.get("name:de", ""),
            "wikidata": tags.get("wikidata", ""),
            "wikipedia": tags.get("wikipedia", ""),
            "cands": {norm(x) for x in names_raw if len(norm(x)) >= 2},
        })

    prelim = []
    for r in rows:
        rid = r["id"]
        dcode = r["district_code"]
        lat0, lat1, lon0, lon1 = DISTRICT_BBOX[dcode]

        if rid in KNOWN_COORDS_OVERRIDE:
            lat, lon, ctry, m_ro, m_uk, wd = KNOWN_COORDS_OVERRIDE[rid]
            prelim.append((r, lat, lon, ctry, m_ro, m_uk, "", wd))
            continue

        q_names = set()
        base_ro = re.sub(r"\s*\([^)]*\)", "", r["name_ro"]).strip()
        q_names.add(norm(base_ro))
        q_simple = re.sub(r"\b(pe|langa|am|nad)\s+\w+$", "", norm(base_ro)).strip()
        if len(q_simple) >= 3:
            q_names.add(q_simple)
        for p in r["name_1900_trilingual"].split(","):
            p = re.sub(r"\bauch\b.*", "", p).strip()
            np_ = norm(p)
            if len(np_) >= 3:
                q_names.add(np_)

        extra = set()
        for qn in q_names:
            if qn.endswith("ti"):
                extra.add(qn[:-1])
            if qn.endswith("t"):
                extra.add(qn + "i")
        q_names |= {x for x in extra if len(x) >= 3}

        best = None
        best_score = -1.0
        for pl in places:
            if not (lat0 <= pl["lat"] <= lat1 and lon0 <= pl["lon"] <= lon1):
                continue
            sim = 0.0
            for qn in q_names:
                if qn in pl["cands"]:
                    sim = 1.0
                    break
                for cn in pl["cands"]:
                    r_sim = difflib.SequenceMatcher(None, qn, cn).ratio()
                    if r_sim > sim:
                        sim = r_sim
            rank_bonus = 0.03 if pl["place"] in ("city", "town", "village") else 0.0
            if sim + rank_bonus > best_score:
                best_score = sim + rank_bonus
                best = pl

        assert best is not None, f"No match for {rid} {r['name_ro']}"
        ctry = classify_modern_country(dcode, int(r["nr"]))
        m_ro = best["name_ro"] or (best["name"] if ctry == "RO" else r["name_ro"])
        m_uk = best["name_uk"] or (best["name"] if ctry == "UA" else "")
        prelim.append((r, best["lat"], best["lon"], ctry, m_ro, m_uk, best["name_de"], best["wikidata"]))

    # Fetch Wikidata & Wikipedia extracts (with disk cache & fast incremental upgrade from 6lang -> 7lang)
    if os.path.exists(cache_file):
        with open(cache_file, encoding="utf-8") as cf:
            cached = json.load(cf)
            wd_info = cached["wd_info"]
            ro_extracts = cached["ro_extracts"]
            de_extracts = cached.get("de_extracts", {})
            en_extracts = cached.get("en_extracts", {})
            pl_extracts = cached.get("pl_extracts", {})
            uk_extracts = cached.get("uk_extracts", {})
            hu_extracts = cached.get("hu_extracts", {})
            he_extracts = cached.get("he_extracts", {})
        print(
            f"Loaded cached {len(wd_info)} Wikidata & "
            f"RO={len(ro_extracts)}/DE={len(de_extracts)}/EN={len(en_extracts)}/PL={len(pl_extracts)}/UK={len(uk_extracts)}/HU={len(hu_extracts)}/HE={len(he_extracts)} Wikipedia extracts"
        )
    elif os.path.exists(cache_file_6):
        with open(cache_file_6, encoding="utf-8") as cf:
            cached = json.load(cf)
            wd_info = cached["wd_info"]
            ro_extracts = cached["ro_extracts"]
            de_extracts = cached.get("de_extracts", {})
            en_extracts = cached.get("en_extracts", {})
            pl_extracts = cached.get("pl_extracts", {})
            uk_extracts = cached.get("uk_extracts", {})
            hu_extracts = cached.get("hu_extracts", {})
        headers = {"User-Agent": "Bukovina1910CartographicProject/1.0 (https://geo-spatial.org)"}
        unique_wds = sorted(wd_info.keys())
        for i in range(0, len(unique_wds), 50):
            batch = unique_wds[i:i+50]
            url = (
                "https://www.wikidata.org/w/api.php?action=wbgetentities&format=json"
                f"&ids={'|'.join(batch)}&props=labels|sitelinks&languages=he&sitefilter=hewiki"
            )
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                for qid, ent in data.get("entities", {}).items():
                    if qid in wd_info:
                        wd_info[qid]["label_he"] = ((ent.get("labels") or {}).get("he") or {}).get("value", "")
                        wd_info[qid]["hewiki"] = ((ent.get("sitelinks") or {}).get("hewiki") or {}).get("title", "")
        he_titles = sorted({v.get("hewiki", "") for v in wd_info.values() if v.get("hewiki")})
        he_extracts = {}
        for i in range(0, len(he_titles), 20):
            batch_t = he_titles[i:i+20]
            params = urllib.parse.urlencode({
                "action": "query", "format": "json", "prop": "extracts",
                "exintro": "1", "explaintext": "1", "redirects": "1",
                "titles": "|".join(batch_t),
            })
            req = urllib.request.Request(f"https://he.wikipedia.org/w/api.php?{params}", headers=headers)
            with urllib.request.urlopen(req, timeout=30) as resp:
                d = json.loads(resp.read().decode("utf-8"))
                q = d.get("query", {})
                redir = {r["from"]: r["to"] for r in q.get("redirects", [])}
                pages = {pg["title"]: pg["extract"].strip() for pg in q.get("pages", {}).values() if pg.get("extract", "").strip()}
                for t_name in batch_t:
                    tgt = redir.get(t_name, t_name)
                    if tgt in pages:
                        he_extracts[t_name] = pages[tgt]
        with open(cache_file, "w", encoding="utf-8") as cf:
            json.dump({
                "wd_info": wd_info,
                "ro_extracts": ro_extracts,
                "de_extracts": de_extracts,
                "en_extracts": en_extracts,
                "pl_extracts": pl_extracts,
                "uk_extracts": uk_extracts,
                "hu_extracts": hu_extracts,
                "he_extracts": he_extracts,
            }, cf, ensure_ascii=False)
        print(f"Upgraded cache -> 7 languages! Fetched HE={len(he_extracts)} Hebrew Wikipedia extracts (from {len(he_titles)} hewiki links).")
    else:
        wd_list = [x[7] for x in prelim]
        wd_info, ro_extracts, de_extracts, en_extracts, pl_extracts, uk_extracts, hu_extracts, he_extracts = fetch_wikidata_and_wikipedia(wd_list)
        with open(cache_file, "w", encoding="utf-8") as cf:
            json.dump({
                "wd_info": wd_info,
                "ro_extracts": ro_extracts,
                "de_extracts": de_extracts,
                "en_extracts": en_extracts,
                "pl_extracts": pl_extracts,
                "uk_extracts": uk_extracts,
                "hu_extracts": hu_extracts,
                "he_extracts": he_extracts,
            }, cf, ensure_ascii=False)

    def trim_extract(txt):
        if not txt:
            return ""
        txt = re.sub(r"\s+", " ", txt).strip()
        sents = re.split(r"(?<=[.!?])\s+", txt)
        short = " ".join(sents[:3])
        if len(short) > 520:
            short = short[:517].rsplit(" ", 1)[0] + "…"
        return short

    def compose_history(curated_txt, wiki_txt, fallback_txt):
        short = trim_extract(wiki_txt)
        if curated_txt and short:
            comb = f"{curated_txt} {short}"
            if len(comb) > 680:
                first_sent = re.split(r"(?<=[.!?])\s+", short)[0]
                return f"{curated_txt} {first_sent}"
            return comb
        if curated_txt:
            return curated_txt
        if short:
            return short
        return fallback_txt

    features = []
    ro_count = ua_count = 0
    for r, lat, lon, ctry, m_ro, m_uk, m_de, wd in prelim:
        rid = r["id"]
        dist_en = DISTRICT_EN_MAP.get(r["district_code"], r["district_ro"])
        dist_pl = DISTRICT_PL_MAP.get(r["district_code"], r["district_ro"])
        dist_uk = DISTRICT_UK_MAP.get(r["district_code"], r["district_ro"])
        dist_hu = DISTRICT_HU_MAP.get(r["district_code"], r["district_ro"])
        dist_he = DISTRICT_HE_MAP.get(r["district_code"], r["district_ro"])
        if ctry == "RO":
            ro_count += 1
            ctry_ro, ctry_de, ctry_en, ctry_pl, ctry_uk, ctry_hu, ctry_he = "România", "Rumänien", "Romania", "Rumunia", "Румунія", "Románia", "רומניה"
            if rid in ("siret_08", "siret_25", "siret_26"):
                admin_ro = "Județul Botoșani (istoric Bucovina), România"
                admin_de = "Kreis Botoșani (hist. Bukowina), Rumänien"
                admin_en = "Botoșani County (hist. Bukovina), Romania"
                admin_pl = "Okręg Botoszany (hist. Bukowina), Rumunia"
                admin_uk = "повіт Ботошань (істор. Буковина), Румунія"
                admin_hu = "Botoșani megye (tört. Bukovina), Románia"
                admin_he = "מחוז בוטושאן (בוקובינה ההיסטורית), רומניה"
            else:
                admin_ro = "Județul Suceava, România"
                admin_de = "Kreis Suceava, Rumänien"
                admin_en = "Suceava County, Romania"
                admin_pl = "Okręg Suczawa, Rumunia"
                admin_uk = "повіт Сучава, Румунія"
                admin_hu = "Suceava megye, Románia"
                admin_he = "מחוז סוצ׳אווה, רומניה"
        else:
            ua_count += 1
            ctry_ro, ctry_de, ctry_en, ctry_pl, ctry_uk, ctry_hu, ctry_he = "Ucraina", "Ukraine", "Ukraine", "Ukraina", "Україна", "Ukrajna", "אוקראינה"
            admin_ro = "Regiunea Cernăuți, Ucraina"
            admin_de = "Oblast Tscherniwzi, Ukraine"
            admin_en = "Chernivtsi Oblast, Ukraine"
            admin_pl = "Obwód czerniowiecki, Ukraina"
            admin_uk = "Чернівецька область, Україна"
            admin_hu = "Csernyivci terület, Ukrajna"
            admin_he = "מחוז צ׳רנוביץ, אוקראינה"

        wdi = wd_info.get(wd, {})
        raw_ext = ro_extracts.get(wdi.get("rowiki", ""), "")
        raw_de_ext = de_extracts.get(wdi.get("dewiki", ""), "")
        raw_en_ext = en_extracts.get(wdi.get("enwiki", ""), "")
        raw_pl_ext = pl_extracts.get(wdi.get("plwiki", ""), "")
        raw_uk_ext = uk_extracts.get(wdi.get("ukwiki", ""), "")
        raw_hu_ext = hu_extracts.get(wdi.get("huwiki", ""), "")
        raw_he_ext = he_extracts.get(wdi.get("hewiki", ""), "")

        # Domain sanity filter: reject any Wikidata/Wikipedia match that is not a settlement/locality in Bucovina!
        desc_blob = f"{wdi.get('desc_ro', '')} {wdi.get('desc_en', '')} {raw_ext} {raw_en_ext} {raw_de_ext} {raw_pl_ext} {raw_uk_ext}".lower()
        is_disambig = (
            ("se poate referi" in desc_blob)
            or ("disambiguation" in desc_blob)
            or ("begriffsklärung" in desc_blob)
            or ("may refer to" in desc_blob)
            or ("dezambiguizare" in (wdi.get("rowiki", "").lower()))
        )
        has_place_signal = any(kw in desc_blob for kw in [
            "sat ", "satul ", "comună", "comuna", "oraș", "municipiu", "cartier", "localitate",
            "village", "town", "city", "commune", "urban-type settlement", "suburb", "neighborhood", "locality", "human settlement",
            "dorf", "stadt", "gemeinde", "siedlung", "stadtteil", "ortschaft",
            "wieś", "miasto", "gmina", "osiedle", "dzielnica",
            "село", "місто", "селище", "громада", "район",
            "județul suceava", "județul botoșani", "regiunea cernăuți", "chernivtsi", "suceava county", "bucovina", "bukovina", "bukowina", "буковин",
        ])
        wrong_region = False
        if ctry == "RO" and raw_ext and not any(ok_r in raw_ext.lower() for ok_r in ["suceava", "botoșani", "bucovina", "rădăuți", "câmpulung", "siret"]):
            wrong_region = True
        if ctry == "UA" and raw_ext and not any(ok_u in raw_ext.lower() for ok_u in ["cernăuți", "bucovina", "raionul", "ucraina", "huțul", "prut", "nistru", "ceremuș", "siret"]):
            wrong_region = True

        if wd and (is_disambig or wrong_region or (not has_place_signal and (raw_ext or raw_en_ext or raw_de_ext or raw_pl_ext or raw_uk_ext or wdi.get("desc_en") or wdi.get("desc_ro")))):
            print(f"  [FILTERED NON-PLACE WIKI] {rid} ({r['name_ro']}): dropped {wd} ({wdi.get('rowiki') or wdi.get('ukwiki')})")
            wd = ""
            wdi = {}
            raw_ext = ""
            raw_de_ext = ""
            raw_en_ext = ""
            raw_pl_ext = ""
            raw_uk_ext = ""
            raw_hu_ext = ""
            raw_he_ext = ""

        # Extra per-language guard on DE / EN / PL / UK / HU / HE extracts against disambiguation pages
        if any(bad_de in raw_de_ext.lower() for bad_de in ["steht für:", "bezeichnet:", "ist der familienname"]):
            raw_de_ext = ""
        if any(bad_en in raw_en_ext.lower() for bad_en in ["may refer to:", "can refer to:"]):
            raw_en_ext = ""
        if any(bad_pl in raw_pl_ext.lower() for bad_pl in ["strona ujednoznaczniająca", "może odnosić się do"]):
            raw_pl_ext = ""
        if any(bad_uk in raw_uk_ext.lower() for bad_uk in ["термін, який має кілька значень", "багатозначний термін"]):
            raw_uk_ext = ""
        if any(bad_hu in raw_hu_ext.lower() for bad_hu in ["egyértelműsítő lap", "jelentheti a következőket"]):
            raw_hu_ext = ""
        if any(bad_he in raw_he_ext for bad_he in ["פירושונים", "האם התכוונתם"]):
            raw_he_ext = ""

        if wdi.get("label_ro") and ctry == "UA" and rid not in KNOWN_COORDS_OVERRIDE:
            m_ro = wdi["label_ro"]
        if wdi.get("label_uk") and not m_uk:
            m_uk = wdi["label_uk"]
        if not m_de:
            # Take first part of 1900 trilingual name (Austrian German official name!)
            m_de = r["name_1900_trilingual"].split(",")[0].strip() or wdi.get("label_de", r["name_ro"])

        rowiki_title = wdi.get("rowiki", "")
        dewiki_title = wdi.get("dewiki", "")
        enwiki_title = wdi.get("enwiki", "")
        plwiki_title = wdi.get("plwiki", "")
        ukwiki_title = wdi.get("ukwiki", "")
        huwiki_title = wdi.get("huwiki", "")
        hewiki_title = wdi.get("hewiki", "")

        def make_wurl(lang_code, title):
            return f"https://{lang_code}.wikipedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}" if title else ""

        wurl_ro = make_wurl("ro", rowiki_title) or make_wurl("en", enwiki_title) or make_wurl("de", dewiki_title) or make_wurl("uk", ukwiki_title)
        wurl_de = make_wurl("de", dewiki_title) or make_wurl("en", enwiki_title) or make_wurl("ro", rowiki_title) or make_wurl("uk", ukwiki_title)
        wurl_en = make_wurl("en", enwiki_title) or make_wurl("de", dewiki_title) or make_wurl("ro", rowiki_title) or make_wurl("uk", ukwiki_title)
        wurl_pl = make_wurl("pl", plwiki_title) or make_wurl("en", enwiki_title) or make_wurl("uk", ukwiki_title) or make_wurl("ro", rowiki_title)
        wurl_uk = make_wurl("uk", ukwiki_title) or make_wurl("en", enwiki_title) or make_wurl("pl", plwiki_title) or make_wurl("ro", rowiki_title)
        wurl_hu = make_wurl("hu", huwiki_title) or make_wurl("en", enwiki_title) or make_wurl("de", dewiki_title) or make_wurl("ro", rowiki_title)
        wurl_he = make_wurl("he", hewiki_title) or make_wurl("en", enwiki_title) or make_wurl("de", dewiki_title) or make_wurl("ro", rowiki_title)
        wiki_url = wurl_ro

        court_clean = r["court_1900"].split(",")[0].replace("I. ", "").replace("II. ", "").replace("III. ", "").strip()
        fallback_ro = (
            f"Localitate istorică din Ducatul Bucovinei (în 1910 în căpitănia districtuală {r['district_ro']}"
            + (f", ocolul judecătoresc {court_clean}" if court_clean else "")
            + f"), situată astăzi în {admin_ro}."
        )
        fallback_de = (
            f"Historische Ortschaft im Herzogtum Bukowina (1910 in der Bezirkshauptmannschaft {r['district_de']}"
            + (f", Gerichtsbezirk {court_clean}" if court_clean else "")
            + f"), heute gelegen in: {admin_de}."
        )
        fallback_en = (
            f"Historical locality in the Duchy of Bukovina (in 1910 part of the {dist_en} district captaincy"
            + (f", judicial district of {court_clean}" if court_clean else "")
            + f"), located today in {admin_en}."
        )
        fallback_pl = (
            f"Historyczna miejscowość w Księstwie Bukowiny (w 1910 r. w starostwie powiatowym {dist_pl}"
            + (f", okręg sądowy {court_clean}" if court_clean else "")
            + f"), położona obecnie w: {admin_pl}."
        )
        fallback_uk = (
            f"Історичний населений пункт у Герцогстві Буковина (у 1910 р. у повітовому старостві {dist_uk}"
            + (f", судовий округ {court_clean}" if court_clean else "")
            + f"), нині розташований у: {admin_uk}."
        )
        fallback_hu = (
            f"Történelmi település a Bukovinai Hercegségben (1910-ben a(z) {dist_hu} kerületi kapitányságban"
            + (f", {court_clean} járásbírósági kerület" if court_clean else "")
            + f"), ma itt található: {admin_hu}."
        )
        fallback_he = (
            f"יישוב היסטורי בדוכסות בוקובינה (בשנת 1910 בנפת {dist_he}"
            + (f", נפת שיפוט {court_clean}" if court_clean else "")
            + f"), השוכן כיום ב{admin_he}."
        )

        hist_summary = compose_history(CURATED_NOTES_RO.get(rid, ""), raw_ext, fallback_ro)
        hist_summary_de = compose_history(CURATED_NOTES_DE.get(rid, ""), raw_de_ext, fallback_de)
        hist_summary_en = compose_history(CURATED_NOTES_EN.get(rid, ""), raw_en_ext, fallback_en)
        hist_summary_pl = compose_history(CURATED_NOTES_PL.get(rid, ""), raw_pl_ext, fallback_pl)
        hist_summary_uk = compose_history(CURATED_NOTES_UK.get(rid, ""), raw_uk_ext, fallback_uk)
        hist_summary_hu = compose_history(CURATED_NOTES_HU.get(rid, ""), raw_hu_ext, fallback_hu)
        hist_summary_he = compose_history(CURATED_NOTES_HE.get(rid, ""), raw_he_ext, fallback_he)

        # Numeric conversions & dominant ethnicity calculation for 1910 and 1900
        t1910 = int(r["total_1910"])
        t1900 = int(r["total_1900"])
        n_groups_1910 = {
            "romani": int(r["nistor_romani"]),
            "ruteni": int(r["nistor_ruteni"]),
            "hutani": int(r["nistor_hutani"]),
            "evrei": int(r["nistor_evrei"]),
            "germani": int(r["nistor_germani"]),
            "poloni": int(r["nistor_poloni"]),
            "maghiari": int(r["nistor_maghiari"]),
            "lipoveni": int(r["nistor_lipoveni"]),
            "altii": int(r["nistor_altii"]),
        }
        dom_1910 = max(n_groups_1910.items(), key=lambda kv: kv[1])[0]
        dom_1910_pct = round(100.0 * n_groups_1910[dom_1910] / max(1, t1910), 1)

        # 1900 Nistor-equivalent groups (applying same Hutsul/Lipovan regional lens for clean 1900<->1910 comparison!)
        rut1900_raw = int(r["ruteni_1900"])
        is_hutsul = int(r["nistor_hutani"]) > 0 and int(r["nistor_ruteni"]) == 0
        lip1900 = 0
        for m_lip in re.findall(r"(\d+)\s*Lippowaner", r["note_1900"]):
            lip1900 += int(m_lip)
        if rid == "siret_12" and lip1900 == 0:
            lip1900 = rut1900_raw
        rut1900_rem = max(0, rut1900_raw - lip1900)
        hut1900 = rut1900_rem if is_hutsul else 0
        rut1900_nist = 0 if is_hutsul else rut1900_rem

        n_groups_1900 = {
            "romani": int(r["romani_1900"]),
            "ruteni": rut1900_nist,
            "hutani": hut1900,
            "evrei": int(r["evrei_1900"]),
            "germani": int(r["germani_1900"]),
            "poloni": int(r["poloni_1900"]),
            "maghiari": int(r["maghiari_1900"]),
            "lipoveni": lip1900,
            "altii": int(r["altii_1900"]),
        }
        dom_1900 = max(n_groups_1900.items(), key=lambda kv: kv[1])[0] if t1900 > 0 else dom_1910
        pct_change_1900_1910 = round(100.0 * (t1910 - t1900) / t1900, 1) if t1900 > 0 else 0.0

        # Nistor symbol class (matching original legend!)
        if rid == "cernauti_urban_00":
            sym_class = "cernauti"
        elif r["status"] == "suburbie":
            sym_class = "suburbie"
        elif r["status"] == "oras":
            sym_class = "oras_10_20k" if t1910 >= 10000 else "oras"
        elif r["status"] == "targ":
            sym_class = "targ"
        else:
            if t1910 >= 5000:
                sym_class = "sat_5000_10000"
            elif t1910 >= 2500:
                sym_class = "sat_2500_5000"
            elif t1910 >= 1000:
                sym_class = "sat_1000_2500"
            else:
                sym_class = "sat_sub_1000"

        props = {
            "id": rid,
            "district_code": r["district_code"],
            "district_ro": r["district_ro"],
            "district_de": r["district_de"],
            "district_en": dist_en,
            "district_pl": dist_pl,
            "district_uk": dist_uk,
            "district_hu": dist_hu,
            "district_he": dist_he,
            "nr": int(r["nr"]),
            "name_1910_ro": r["name_ro"],
            "name_1910_de": m_de,
            "name_modern_ro": m_ro,
            "name_modern_uk": m_uk,
            "name_modern_he": wdi.get("label_he", ""),
            "name_1900_trilingual": r["name_1900_trilingual"],
            "status": r["status"],
            "nistor_sym_class": sym_class,
            "country_today": ctry,
            "country_today_ro": ctry_ro,
            "country_today_de": ctry_de,
            "country_today_en": ctry_en,
            "country_today_pl": ctry_pl,
            "country_today_uk": ctry_uk,
            "country_today_hu": ctry_hu,
            "country_today_he": ctry_he,
            "admin_today_ro": admin_ro,
            "admin_today_de": admin_de,
            "admin_today_en": admin_en,
            "admin_today_pl": admin_pl,
            "admin_today_uk": admin_uk,
            "admin_today_hu": admin_hu,
            "admin_today_he": admin_he,
            "lat": round(lat, 5),
            "lon": round(lon, 5),
            "area_ha": int(r["area_ha"]),
            "houses_1900": int(r["houses_1900"]),
            "density_1910_km2": round(t1910 / (int(r["area_ha"]) / 100.0), 1) if int(r["area_ha"]) > 0 else None,
            # 1910 Nistor ethnographic
            "total_1910": t1910,
            "romani_1910": n_groups_1910["romani"],
            "ruteni_1910": n_groups_1910["ruteni"],
            "hutani_1910": n_groups_1910["hutani"],
            "evrei_1910": n_groups_1910["evrei"],
            "germani_1910": n_groups_1910["germani"],
            "poloni_1910": n_groups_1910["poloni"],
            "maghiari_1910": n_groups_1910["maghiari"],
            "lipoveni_1910": n_groups_1910["lipoveni"],
            "altii_1910": n_groups_1910["altii"],
            "dominant_1910": dom_1910,
            "dominant_1910_pct": dom_1910_pct,
            # 1910 Official Austrian Umgangssprache
            "lang1910_romanian": int(r["lang1910_romanian"]),
            "lang1910_ruthenian": int(r["lang1910_ruthenian"]),
            "lang1910_german": int(r["lang1910_german"]),
            "lang1910_polish": int(r["lang1910_polish"]),
            "lang1910_bms": int(r["lang1910_bms"]),
            "lang1910_magyar": int(r["lang1910_magyar"]),
            "lang1910_other": int(r["lang1910_other"]),
            # 1900 Linked Census
            "total_1900": t1900,
            "romani_1900": n_groups_1900["romani"],
            "ruteni_1900": n_groups_1900["ruteni"],
            "hutani_1900": n_groups_1900["hutani"],
            "evrei_1900": n_groups_1900["evrei"],
            "germani_1900": n_groups_1900["germani"],
            "poloni_1900": n_groups_1900["poloni"],
            "maghiari_1900": n_groups_1900["maghiari"],
            "lipoveni_1900": n_groups_1900["lipoveni"],
            "altii_1900": n_groups_1900["altii"],
            "dominant_1900": dom_1900,
            "lang1900_romanian": int(r["lang1900_romanian"]),
            "lang1900_ruthenian": int(r["lang1900_ruthenian"]),
            "lang1900_german": int(r["lang1900_german"]),
            "lang1900_polish": int(r["lang1900_polish"]),
            "lang1900_magyar": int(r["lang1900_magyar"]),
            "lang1900_bms": int(r["lang1900_bms"]),
            "lang1900_other": int(r["lang1900_other"]),
            "rel1900_orthodox": int(r["rel1900_orthodox"]),
            "rel1900_catholic_all": int(r["rel1900_catholic_all"]),
            "rel1900_greek_catholic": int(r["rel1900_greek_catholic"]),
            "rel1900_other_col": int(r["rel1900_other_col"]),
            "pop_diff_1900_1910": t1910 - t1900,
            "pop_pct_change_1900_1910": pct_change_1900_1910,
            # Historical & Wiki enrichment (RO / DE / EN / PL / UK / HU / HE)
            "wikidata_id": wd,
            "wikipedia_url": wiki_url,
            "wikipedia_url_de": wurl_de,
            "wikipedia_url_en": wurl_en,
            "wikipedia_url_pl": wurl_pl,
            "wikipedia_url_uk": wurl_uk,
            "wikipedia_url_hu": wurl_hu,
            "wikipedia_url_he": wurl_he,
            "history_ro": hist_summary,
            "history_de": hist_summary_de,
            "history_en": hist_summary_en,
            "history_pl": hist_summary_pl,
            "history_uk": hist_summary_uk,
            "history_hu": hist_summary_hu,
            "history_he": hist_summary_he,
        }
        features.append({
            "type": "Feature",
            "geometry": {"type": "Point", "coordinates": [round(lon, 5), round(lat, 5)]},
            "properties": props,
        })

    # Also add an aggregate feature or property for Czernowitz Grand Total (85,458) as drawn on Nistor's map!
    cz_subs = [f["properties"] for f in features if f["properties"]["district_code"] == "cernauti_urban"]
    for f in features:
        if f["properties"]["id"] == "cernauti_urban_00":
            f["properties"]["cernauti_metro_1910"] = sum(x["total_1910"] for x in cz_subs)
            f["properties"]["cernauti_metro_1900"] = sum(x["total_1900"] for x in cz_subs)
            f["properties"]["cernauti_metro_breakdown_1910"] = {
                k: sum(x[f"{k}_1910"] for x in cz_subs)
                for k in ["romani", "ruteni", "hutani", "evrei", "germani", "poloni", "maghiari", "lipoveni", "altii"]
            }
            f["properties"]["cernauti_metro_breakdown_1900"] = {
                k: sum(x[f"{k}_1900"] for x in cz_subs)
                for k in ["romani", "ruteni", "hutani", "evrei", "germani", "poloni", "maghiari", "lipoveni", "altii"]
            }
            f["properties"]["cernauti_metro_lang1900"] = {
                k: sum(x[k] for x in cz_subs)
                for k in ["lang1900_romanian", "lang1900_ruthenian", "lang1900_german", "lang1900_polish", "lang1900_magyar", "lang1900_bms", "lang1900_other"]
            }
            f["properties"]["cernauti_metro_rel1900"] = {
                "rel1900_orthodox": sum(x["rel1900_orthodox"] for x in cz_subs),
                "rel1900_greek_catholic": sum(x["rel1900_greek_catholic"] for x in cz_subs),
                "evrei_1900": sum(x["evrei_1900"] for x in cz_subs),
                "rel1900_rom_cath_only": sum(max(0, x["rel1900_catholic_all"] - x["rel1900_greek_catholic"]) for x in cz_subs),
                "rel1900_other_est": sum(max(0, x["total_1900"] - (x["rel1900_orthodox"] + x["rel1900_catholic_all"] + x["evrei_1900"])) for x in cz_subs),
            }

    fc = {"type": "FeatureCollection", "features": features}
    geojson_path = "data/bukovina-localities-enriched.geojson"
    with open(geojson_path, "w", encoding="utf-8") as f:
        json.dump(fc, f, ensure_ascii=False, indent=2)

    # Export GeoParquet (serialize nested dict fields to JSON string for clean Arrow schema)
    gdf_rows = []
    for f in features:
        p = dict(f["properties"])
        for k in list(p.keys()):
            if isinstance(p[k], dict):
                p[k] = json.dumps(p[k], ensure_ascii=False)
        p["geometry"] = Point(f["geometry"]["coordinates"])
        gdf_rows.append(p)
    gdf = gpd.GeoDataFrame(gdf_rows, crs="EPSG:4326")
    parquet_path = "data/bukovina-localities-enriched.parquet"
    gdf.to_parquet(parquet_path, index=False)

    print(f"SUCCESS: Spatialized & enriched {len(features)} localities ({ro_count} in Romania, {ua_count} in Ukraine)")
    print(f"Saved {geojson_path} ({os.path.getsize(geojson_path)/1024:.1f} KB) and {parquet_path} ({os.path.getsize(parquet_path)/1024:.1f} KB)")


if __name__ == "__main__":
    main()
