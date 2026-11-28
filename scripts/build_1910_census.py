#!/usr/bin/env python3
"""
Builds the authoritative `data/bukovina-1910.csv` and linked `data/bukovina-1900-1910-linked.json`
from:
1. I. E. Torouțiu (1916), "Poporația și clasele sociale din Bucovina", pp. 61-82 & 121-125
   (after "Mitteilungen des statistischen Landesamtes des Herzogtums Bukowina, Heft XVII, Czernowitz 1913",
   census of 31 December 1910).
2. Ion I. Nistor's ethnographic classification on "Harta etnografică a Bucovinei / Ethnographische Landkarte
   der Bukowina nach der Volkszählung von 1910" (separating Huțani/Huzulen and Lipoveni/Lippowaner).
3. "Gemeindelexikon der Bukowina" (31 December 1900 census) in `data/bukovina-1900.csv`
   (linking every 1910 commune/suburb to its 1900 Ortsgemeinde + adjoining Gutsgebiet, area_ha, houses, and religions).
"""

import csv
import json
import os
import re
import unicodedata

# Q. Tabela Auxiliară (Torouțiu 1916, pp. 121-123):
# footnote_id -> (israeliti, lang_german, lang_bms, lang_polish, lang_ruthenian, lang_romanian, total)
TABELA_AUXILIARA = {
    1:  (1181, 1086,  1, 746,  382, 5125, 7340),  # Boian
    2:  (  41,    7,  0,   9,    0, 1184, 1200),  # Buda
    3:  (  47,    9,  0,   4,    0, 1630, 1643),  # Cotul Ostriței
    4:  ( 151,  148,  1,  49, 1670,    8, 1876),  # Dobronăuți
    5:  ( 539,  537, 10, 480, 1924,   10, 2961),  # Jucica Nouă
    6:  (  81,   26,  0,  17,    0, 2370, 2413),  # Mahala
    7:  (  20,   14,  1,  15,  542,    8,  580),  # Mamornița
    8:  (  64,   38,  0,   3,    3, 2339, 2383),  # Ostrița
    9:  (1279, 1190,  0, 496, 2517,    4, 4207),  # Rohozna (proves p.63 typo 2279/1428 -> 1279/2428!)
    10: (3410, 3345,  6, 370,  704,   14, 4439),  # Sadagura
    11: (  90,   85,  0,   1, 1062,    0, 1148),  # Iujineț
    12: ( 152,  101,  0,  32, 1886,    8, 2027),  # Ivancăuți
    13: ( 105,   92,  0, 102, 1516,    0, 1710),  # Lașcuvca
    14: ( 239,  237,  0,  66, 2610,    0, 2913),  # Orășeni
    15: ( 163,  162,  0,  38,  984,   47, 1231),  # Piedecăuți
    16: (   6,    2,  0,   0,    4,  385,  391),  # Băncești
    17: (  62,   40,  0,   8,    3, 1470, 1521),  # Grănicești
    18: ( 144,  138,  0,  31,   14, 1957, 2140),  # Iordănești
    19: ( 245,  184,  0,  50,   40, 2400, 2674),  # Ropcea
    20: (  53,   41,  0,  10,    3,  771,  825),  # Românești
    21: ( 800,  794,  0, 246, 3964,    6, 5010),  # Bănila Rusească
    22: ( 188,  181,  0,   0,  814,   40, 1035),  # Cabești
    23: (  92,   86,  0,   0, 1113,    0, 1199),  # Coniatin
    24: ( 282,  280,  0,   2, 2037,    0, 2319),  # Sergie
    25: ( 563,  574,  2, 209, 3837,    0, 4622),  # Zastavna (printed 4682 in Aux typo, 574+2+209+3837=4622)
    26: ( 188,   40,  0,   1, 1635,    0, 1676),  # Babin
    27: ( 166,  113,  0,   9, 1554,    7, 1683),  # Boianciuc
    28: (  39,   28,  0,   0, 1344,    1, 1373),  # Brodoc (Note: Aux p.123 accidentally copied Borăuți's 1746/5/1929!)
    29: ( 241,   49,  0,  19, 2789,    0, 2857),  # Cadobești
    30: ( 124,   62,  0,  36,  900,    7, 1005),  # Crisceatec
    31: ( 114,  108,  0,  83, 1539,    0, 1730),  # Cincău
    32: ( 147,   24,  0,  59, 2701,    0, 2784),  # Cuciur Mic
    33: ( 150,  108,  0,  10, 2159,    3, 2280),  # Doroșăuți
    34: (  37,   11,  5,  17, 1637,   20, 1690),  # Horoșăuți
    35: ( 101,   64,  0,  27, 2012,    0, 2103),  # Iurcăuți
    36: (  15,    0,  0,  21,  640,    0,  661),  # Luca
    37: (  80,   36,  0,  14,  869,    0,  919),  # Mitcău
    38: (  50,    8,  0,   3,  611,    0,  622),  # Mosoriuca
    39: ( 249,    2,  0,  28, 2143,    1, 2174),  # Ocna
    40: (  89,    1,  1,   1,  930,    0,  933),  # Onut
    41: (  87,    2,  0,   0, 1224,    0, 1226),  # Părăul Negru
    42: ( 135,   97,  0,  71, 1890,    0, 2058),  # Pohorlăuți
    43: (  46,   15,  0,   0, 1148,    0, 1163),  # Prelipce
    44: (  24,    0,  0,   0,  811,    0,  811),  # Samușeni
    45: ( 291,  279,  0,  70, 1332,    5, 1686),  # Vasileu
    46: ( 429,  319,  0, 197, 3371,    0, 3887),  # Verenceanca
    47: ( 287,   47,  3,  50, 1258,    0, 1358),  # Zvineace
}

# Verified 1910 rows (with the 3 typesetting typos corrected and noted!)
ROWS_1910 = [
    # 1. CERNĂUȚI - Orașul cu suburbiile
    ("cernauti_urban", "Cernăuți (oraș cu suburbii)", "Czernowitz (Stadt)", 0, "Cernăuți (oraș)", "oras_statutar", None, 5569, 11259, 26651, 5927, 11516, 345, 24, 13, 1, 55, 61360),
    ("cernauti_urban", "Cernăuți (oraș cu suburbii)", "Czernowitz (Stadt)", 1, "Horecea", "suburbie", None, 728, 72, 72, 6, 80, 0, 0, 0, 0, 2, 960),
    ("cernauti_urban", "Cernăuți (oraș cu suburbii)", "Czernowitz (Stadt)", 2, "Caliceanca", "suburbie", None, 554, 801, 187, 529, 980, 9, 0, 0, 0, 0, 3060),
    ("cernauti_urban", "Cernăuți (oraș cu suburbii)", "Czernowitz (Stadt)", 3, "Clocucica", "suburbie", None, 1816, 1779, 817, 931, 1478, 40, 0, 0, 0, 0, 6861),
    ("cernauti_urban", "Cernăuți (oraș cu suburbii)", "Czernowitz (Stadt)", 4, "Mănăsterisca", "suburbie", None, 920, 924, 608, 1831, 646, 17, 0, 0, 0, 0, 4946),
    ("cernauti_urban", "Cernăuți (oraș cu suburbii)", "Czernowitz (Stadt)", 5, "Roșa", "suburbie", None, 3853, 419, 278, 3523, 193, 0, 5, 0, 0, 0, 8271),

    # 1B. CERNĂUȚI - Districtul
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 1, "Bila", "sat", None, 7, 376, 15, 4, 20, 0, 0, 0, 0, 0, 422),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 2, "Boian", "targ", 1, 5125, 382, 1181, 0, 651, 1, 0, 0, 0, 0, 7340),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 3, "Buda", "sat", 2, 1159, 0, 41, 0, 0, 0, 0, 0, 0, 0, 1200),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 4, "Camena", "sat", None, 11, 2161, 105, 4, 0, 0, 0, 0, 0, 0, 2281),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 5, "Ceahor", "sat", None, 1540, 786, 30, 128, 12, 0, 0, 0, 0, 0, 2496),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 6, "Cernauca", "sat", None, 4, 2131, 171, 28, 166, 6, 0, 0, 0, 0, 2506),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 7, "Chicera", "sat", None, 50, 726, 30, 0, 3, 0, 0, 0, 0, 0, 809),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 8, "Corovia", "sat", None, 1510, 23, 26, 88, 18, 0, 0, 0, 0, 0, 1665),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 9, "Cotul Bainschi", "sat", None, 91, 334, 4, 8, 0, 0, 0, 0, 0, 0, 437),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 10, "Cotul Ostriței", "sat", 3, 1596, 0, 47, 0, 0, 0, 0, 0, 0, 0, 1643),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 11, "Cuciur-Mare", "sat", None, 3781, 5339, 383, 197, 68, 0, 0, 0, 0, 0, 9768),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 12, "Dobronăuți", "sat", 4, 8, 1667, 151, 0, 49, 1, 0, 0, 0, 0, 1876),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 13, "Gogolina", "sat", None, 135, 450, 23, 23, 24, 6, 0, 0, 0, 0, 661),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 14, "Jucica Nouă", "sat", 5, 10, 1922, 539, 0, 480, 10, 0, 0, 0, 0, 2961),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 15, "Jucica Veche", "sat", None, 15, 3363, 256, 116, 167, 42, 0, 0, 0, 0, 3959),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 16, "Lehucenii Teutului", "sat", None, 94, 660, 32, 4, 157, 0, 0, 0, 0, 0, 947),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 17, "Lencăuți Privat", "sat", None, 1, 1295, 55, 8, 35, 0, 0, 0, 0, 0, 1394),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 18, "Lencăuți Cameral", "sat", None, 1, 661, 165, 44, 77, 0, 0, 0, 0, 0, 948),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 19, "Ludihorecea", "sat", None, 528, 168, 14, 23, 16, 0, 0, 0, 0, 0, 749),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 20, "Lucavița", "sat", None, 52, 1410, 50, 6, 0, 4, 0, 0, 0, 0, 1522),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 21, "Mahala", "sat", 6, 2332, 0, 81, 0, 0, 0, 0, 0, 0, 0, 2413),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 22, "Mamaiești Noi", "sat", None, 0, 2766, 100, 5, 29, 0, 0, 0, 0, 0, 2900),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 23, "Mamaiești Vechi", "sat", None, 0, 1982, 91, 0, 24, 0, 0, 0, 0, 0, 2097),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 24, "Mamornița", "sat", 7, 8, 536, 20, 0, 15, 1, 0, 0, 0, 0, 580),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 25, "Mihalcea", "sat", None, 911, 1977, 80, 27, 18, 2, 0, 0, 0, 0, 3015),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 26, "Molodia", "sat", None, 2676, 815, 212, 1467, 44, 5, 0, 0, 0, 0, 5219),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 27, "Nouă Sulițe", "targ", None, 817, 102, 962, 83, 117, 23, 0, 0, 0, 0, 2104),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 28, "Ostrița", "sat", 8, 2319, 0, 64, 0, 0, 0, 0, 0, 0, 0, 2383),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 29, "Rarancea", "sat", None, 42, 4716, 268, 17, 104, 0, 0, 0, 0, 0, 5147),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 30, "Slobozia Rarancei", "sat", None, 21, 1246, 31, 12, 0, 0, 0, 0, 0, 0, 1310),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 31, "Revna", "sat", None, 8, 1442, 11, 0, 4, 0, 0, 0, 0, 0, 1465),
    # Corrected p.63 typo: Ruteni=2428, Evrei=1279 (proven by Q. Tabela Auxiliară #9 + district & Bukovina Jewish total 102,919 + Nistor pie chart!)
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 32, "Rohozna", "sat", 9, 4, 2428, 1279, 0, 496, 0, 0, 0, 0, 0, 4207),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 33, "Sadagura", "targ", 10, 14, 639, 3410, 0, 370, 6, 0, 0, 0, 0, 4439),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 34, "Șerăuți de jos", "sat", None, 5, 840, 43, 0, 21, 4, 0, 0, 0, 0, 913),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 35, "Șerăuți de sus", "sat", None, 0, 1807, 75, 4, 102, 0, 0, 0, 0, 0, 1988),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 36, "Șubraneț", "sat", None, 0, 1829, 50, 2, 5, 0, 0, 0, 0, 0, 1886),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 37, "Strilețchi Cut", "sat", None, 1, 1858, 18, 5, 0, 2, 0, 0, 0, 0, 1884),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 38, "Toporăuți", "sat", None, 16, 4895, 451, 20, 78, 0, 0, 0, 0, 0, 5460),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 39, "Țureni", "sat", None, 728, 8, 73, 9, 10, 5, 0, 0, 0, 0, 833),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 40, "Văslăuți", "sat", None, 0, 2201, 165, 0, 29, 0, 0, 0, 0, 0, 2395),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 41, "Voloca", "sat", None, 3826, 11, 90, 83, 17, 0, 0, 0, 0, 0, 4027),
    ("cernauti_rural", "Cernăuți (district)", "Czernowitz (Bezirk)", 42, "Zadobruvca", "sat", None, 0, 1016, 22, 8, 11, 0, 0, 0, 0, 0, 1057),

    # 2. CÂMPULUNG
    ("campulung", "Câmpulung", "Kimpolung", 0, "Câmpulung", "oras", None, 5574, 155, 1577, 1302, 105, 9, 0, 0, 0, 4, 8726),
    ("campulung", "Câmpulung", "Kimpolung", 1, "Argel", "sat", None, 3, 465, 18, 33, 1, 0, 0, 0, 0, 0, 520),
    ("campulung", "Câmpulung", "Kimpolung", 2, "Breaza", "sat", None, 154, 1703, 127, 40, 3, 0, 0, 0, 0, 0, 2027),
    ("campulung", "Câmpulung", "Kimpolung", 3, "Bucșoaia", "sat", None, 626, 0, 44, 350, 8, 0, 0, 0, 0, 0, 1028),
    ("campulung", "Câmpulung", "Kimpolung", 4, "Cârlibaba", "sat", None, 84, 343, 146, 354, 0, 0, 0, 0, 0, 0, 927),
    ("campulung", "Câmpulung", "Kimpolung", 5, "Ciocănești", "sat", None, 979, 17, 30, 112, 0, 0, 0, 0, 0, 0, 1138),
    ("campulung", "Câmpulung", "Kimpolung", 6, "Ciumârna", "sat", None, 2, 399, 9, 0, 0, 0, 0, 0, 0, 0, 410),
    ("campulung", "Câmpulung", "Kimpolung", 7, "Deia", "sat", None, 549, 1, 17, 0, 0, 4, 0, 0, 0, 0, 571),
    ("campulung", "Câmpulung", "Kimpolung", 8, "Dorna Candrenilor", "sat", None, 2123, 6, 273, 224, 5, 3, 0, 0, 0, 0, 2634),
    ("campulung", "Câmpulung", "Kimpolung", 9, "Dorotea Plotonița", "sat", None, 1200, 0, 14, 28, 0, 0, 0, 0, 0, 0, 1242),
    ("campulung", "Câmpulung", "Kimpolung", 10, "Frasin", "sat", None, 787, 271, 239, 414, 115, 0, 0, 8, 0, 0, 1834),
    ("campulung", "Câmpulung", "Kimpolung", 11, "Frumosul", "sat", None, 1609, 22, 172, 102, 21, 0, 0, 0, 0, 0, 1926),
    ("campulung", "Câmpulung", "Kimpolung", 12, "Fundul Moldovei", "sat", None, 2955, 216, 205, 827, 0, 10, 0, 0, 0, 0, 4213),
    ("campulung", "Câmpulung", "Kimpolung", 13, "Gemine", "sat", None, 225, 475, 26, 159, 9, 3, 0, 0, 0, 0, 897),
    ("campulung", "Câmpulung", "Kimpolung", 14, "Iacobeni", "sat", None, 670, 8, 239, 2334, 6, 4, 0, 0, 0, 0, 3261),
    ("campulung", "Câmpulung", "Kimpolung", 15, "Negrileasa", "sat", None, 628, 1, 10, 151, 1, 0, 0, 0, 0, 0, 791),
    ("campulung", "Câmpulung", "Kimpolung", 16, "Ostra", "sat", None, 335, 230, 36, 212, 10, 0, 0, 0, 0, 0, 823),
    ("campulung", "Câmpulung", "Kimpolung", 17, "Poiana Stampei", "sat", None, 1302, 1, 36, 46, 5, 0, 0, 0, 0, 0, 1390),
    ("campulung", "Câmpulung", "Kimpolung", 18, "Pojorâta", "sat", None, 1534, 7, 106, 826, 18, 0, 0, 0, 0, 0, 2491),
    ("campulung", "Câmpulung", "Kimpolung", 19, "Prisaca (Eisenau)", "sat", None, 14, 0, 21, 448, 2, 1, 0, 0, 0, 0, 486),
    ("campulung", "Câmpulung", "Kimpolung", 20, "Rușii Moldoviței", "sat", None, 206, 2078, 470, 339, 200, 4, 0, 0, 0, 0, 3297),
    ("campulung", "Câmpulung", "Kimpolung", 21, "Rușii pe Boul", "sat", None, 98, 942, 64, 28, 0, 0, 0, 0, 0, 0, 1132),
    ("campulung", "Câmpulung", "Kimpolung", 22, "Sadova", "sat", None, 1705, 3, 23, 61, 17, 0, 0, 0, 0, 0, 1809),
    ("campulung", "Câmpulung", "Kimpolung", 23, "Slătioara", "sat", None, 433, 0, 13, 42, 3, 0, 0, 0, 0, 0, 491),
    ("campulung", "Câmpulung", "Kimpolung", 24, "Stulpicani", "targ", None, 1674, 24, 206, 420, 42, 2, 0, 3, 0, 0, 2371),
    ("campulung", "Câmpulung", "Kimpolung", 25, "Valea Putnei", "sat", None, 284, 0, 10, 37, 1, 5, 0, 0, 0, 0, 337),
    ("campulung", "Câmpulung", "Kimpolung", 26, "Vama", "targ", None, 3196, 10, 618, 1468, 13, 1, 0, 0, 0, 0, 5306),
    ("campulung", "Câmpulung", "Kimpolung", 27, "Vatra Dornei", "oras", None, 3059, 166, 1201, 917, 87, 1, 0, 0, 0, 0, 5431),
    ("campulung", "Câmpulung", "Kimpolung", 28, "Vatra Moldoviței", "sat", None, 1083, 10, 129, 614, 17, 0, 0, 0, 0, 2, 1855),

    # 3. COȚMAN
    ("cotman", "Coțman", "Kotzman", 0, "Coțman", "oras", None, 9, 4299, 666, 135, 455, 13, 0, 0, 0, 0, 5577),
    ("cotman", "Coțman", "Kotzman", 1, "Berhomet pe Prut", "sat", None, 1, 849, 78, 0, 18, 0, 0, 0, 0, 0, 946),
    ("cotman", "Coțman", "Kotzman", 2, "Clivești", "sat", None, 5, 1217, 50, 12, 18, 0, 0, 0, 0, 0, 1302),
    ("cotman", "Coțman", "Kotzman", 3, "Clivodin", "sat", None, 0, 1761, 158, 0, 0, 0, 0, 0, 0, 0, 1919),
    ("cotman", "Coțman", "Kotzman", 4, "Davidești", "sat", None, 3, 1173, 63, 0, 0, 0, 0, 0, 0, 0, 1239),
    ("cotman", "Coțman", "Kotzman", 5, "Dubăuți", "sat", None, 0, 1239, 80, 5, 48, 0, 0, 0, 0, 0, 1372),
    ("cotman", "Coțman", "Kotzman", 6, "Havrilești", "sat", None, 0, 1005, 88, 4, 12, 0, 0, 0, 0, 0, 1109),
    ("cotman", "Coțman", "Kotzman", 7, "Iujineț", "sat", 11, 0, 1057, 90, 0, 1, 0, 0, 0, 0, 0, 1148),
    ("cotman", "Coțman", "Kotzman", 8, "Ivancăuți", "sat", 12, 8, 1835, 152, 0, 32, 0, 0, 0, 0, 0, 2027),
    ("cotman", "Coțman", "Kotzman", 9, "Lașcuvca", "sat", 13, 0, 1503, 105, 0, 102, 0, 0, 0, 0, 0, 1710),
    ("cotman", "Coțman", "Kotzman", 10, "Lujeni", "sat", None, 7, 2486, 452, 36, 263, 119, 0, 0, 0, 0, 3363),
    ("cotman", "Coțman", "Kotzman", 11, "Malatinești", "sat", None, 6, 1256, 77, 9, 7, 0, 0, 0, 0, 0, 1355),
    ("cotman", "Coțman", "Kotzman", 12, "Nepolocăuți", "sat", None, 11, 1047, 349, 18, 54, 0, 0, 0, 0, 0, 1479),
    ("cotman", "Coțman", "Kotzman", 13, "Orășeni", "sat", 14, 0, 2608, 239, 0, 66, 0, 0, 0, 0, 0, 2913),
    ("cotman", "Coțman", "Kotzman", 14, "Oșechlib", "sat", None, 3, 1680, 110, 3, 36, 0, 0, 0, 0, 0, 1832),
    ("cotman", "Coțman", "Kotzman", 15, "Piedecăuți", "sat", 15, 47, 983, 163, 0, 38, 0, 0, 0, 0, 0, 1231),
    ("cotman", "Coțman", "Kotzman", 16, "Revăcăuți", "sat", None, 0, 707, 75, 6, 18, 0, 0, 0, 0, 0, 806),
    ("cotman", "Coțman", "Kotzman", 17, "Șișicăuți", "sat", None, 0, 1436, 102, 4, 4, 0, 0, 0, 0, 0, 1546),
    ("cotman", "Coțman", "Kotzman", 18, "Stăuceni", "sat", None, 0, 2070, 256, 31, 50, 1, 0, 0, 0, 0, 2408),
    ("cotman", "Coțman", "Kotzman", 19, "Șipeniți", "sat", None, 12, 3275, 136, 2, 12, 0, 0, 0, 0, 0, 3437),
    ("cotman", "Coțman", "Kotzman", 20, "Suchoverchov", "sat", None, 0, 1917, 109, 4, 31, 0, 0, 0, 0, 0, 2061),
    ("cotman", "Coțman", "Kotzman", 21, "Valava", "sat", None, 8, 2025, 131, 8, 86, 0, 0, 0, 0, 0, 2258),
    ("cotman", "Coțman", "Kotzman", 22, "Viteleuca", "sat", None, 0, 527, 39, 0, 22, 0, 0, 0, 0, 0, 588),
    ("cotman", "Coțman", "Kotzman", 23, "Zeleneu", "sat", None, 0, 1405, 71, 5, 0, 0, 0, 0, 0, 0, 1481),

    # 4. GURA HUMORULUI
    ("gura_humorului", "Gura Humorului", "Gurahumora", 0, "Gura Humorului", "oras", None, 708, 50, 2050, 2202, 244, 1, 0, 0, 0, 2, 5257),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 1, "Arbore", "sat", None, 4929, 11, 324, 685, 10, 0, 0, 0, 0, 0, 5959),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 2, "Băieșești", "sat", None, 1383, 0, 64, 70, 0, 0, 0, 0, 0, 0, 1517),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 3, "Berchișești", "sat", None, 1561, 0, 54, 2, 0, 0, 0, 0, 0, 0, 1617),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 4, "Bori", "sat", None, 27, 0, 0, 531, 0, 0, 0, 0, 0, 0, 558),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 5, "Botușana", "sat", None, 2165, 10, 31, 36, 19, 0, 0, 0, 0, 0, 2261),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 6, "Brăiești", "sat", None, 793, 8, 30, 45, 0, 0, 0, 0, 0, 0, 876),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 7, "Brașca", "sat", None, 509, 0, 12, 93, 0, 0, 0, 0, 0, 0, 614),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 8, "Cacica", "sat", None, 552, 576, 49, 83, 762, 7, 0, 0, 0, 0, 2029),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 9, "Capu Câmpului", "sat", None, 1369, 0, 21, 51, 0, 0, 0, 0, 0, 0, 1441),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 10, "Capu Codrului", "sat", None, 2825, 4, 70, 413, 34, 0, 0, 0, 0, 0, 3346),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 11, "Cașvana", "sat", None, 2741, 2, 34, 31, 0, 0, 0, 0, 0, 0, 2808),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 12, "Clit", "sat", None, 351, 336, 9, 603, 0, 0, 0, 0, 0, 0, 1299),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 13, "Corlata", "sat", None, 536, 0, 10, 215, 0, 0, 0, 0, 0, 0, 761),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 14, "Dealul Ederei (Lichtenberg)", "sat", None, 0, 0, 0, 497, 0, 0, 0, 0, 0, 0, 497),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 15, "Dragoiești", "sat", None, 2202, 0, 27, 65, 3, 0, 0, 0, 0, 0, 2297),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 16, "Iaslovăț", "sat", None, 1834, 1, 33, 37, 0, 0, 0, 0, 0, 0, 1905),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 17, "Ilișești", "sat", None, 2154, 7, 187, 1933, 3, 0, 0, 0, 0, 0, 4284),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 18, "Ioseffalva", "sat", None, 386, 0, 44, 94, 0, 0, 0, 0, 0, 605, 1129),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 19, "Lucacești", "sat", None, 374, 0, 14, 33, 0, 0, 0, 0, 0, 0, 421),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 20, "Mănăstirea Humorului", "sat", None, 1726, 0, 6, 17, 1, 0, 0, 0, 0, 0, 1750),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 21, "Măzănești", "sat", None, 682, 3, 45, 113, 0, 0, 0, 0, 0, 0, 843),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 22, "Pârtești de jos", "sat", None, 2952, 4, 45, 50, 18, 0, 0, 0, 0, 0, 3069),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 23, "Pârtești de sus", "sat", None, 1403, 1, 28, 51, 48, 0, 0, 0, 0, 0, 1531),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 24, "Pleșa", "sat", None, 0, 0, 0, 0, 254, 0, 0, 0, 0, 0, 254),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 25, "Poiana Micului", "sat", None, 2, 7, 17, 725, 574, 8, 0, 0, 0, 0, 1333),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 26, "Poieni", "sat", None, 1835, 0, 6, 11, 17, 0, 0, 0, 0, 0, 1869),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 27, "Solca", "targ", None, 1819, 16, 387, 899, 127, 5, 0, 0, 0, 0, 3253),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 28, "Solonețul Nou", "sat", None, 1, 208, 3, 16, 813, 0, 0, 0, 0, 0, 1041),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 29, "Stupca", "sat", None, 2271, 0, 38, 236, 0, 0, 0, 0, 0, 0, 2545),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 30, "Valea-Sacă", "sat", None, 2072, 34, 79, 66, 0, 2, 0, 0, 0, 0, 2253),
    ("gura_humorului", "Gura Humorului", "Gurahumora", 31, "Voroneț", "sat", None, 522, 9, 8, 78, 8, 0, 0, 0, 0, 0, 625),

    # 5. RĂDĂUȚI
    ("radauti", "Rădăuți", "Radautz", 0, "Rădăuți", "oras", None, 4455, 492, 5940, 5256, 354, 68, 1, 9, 0, 29, 16604),
    ("radauti", "Rădăuți", "Radautz", 1, "Andreasfalva", "sat", None, 29, 7, 73, 64, 5, 0, 0, 0, 0, 2247, 2425),
    ("radauti", "Rădăuți", "Radautz", 2, "Badeuț român", "sat", None, 1052, 0, 6, 1, 3, 0, 0, 0, 0, 0, 1062),
    ("radauti", "Rădăuți", "Radautz", 3, "Badeuț nemțesc", "sat", None, 0, 0, 17, 392, 0, 0, 0, 0, 0, 0, 409),
    ("radauti", "Rădăuți", "Radautz", 4, "Bilca", "sat", None, 3376, 0, 49, 55, 0, 0, 0, 0, 0, 0, 3480),
    ("radauti", "Rădăuți", "Radautz", 5, "Burla", "sat", None, 1829, 8, 17, 10, 0, 2, 0, 0, 0, 0, 1866),
    ("radauti", "Rădăuți", "Radautz", 6, "Carlsberg", "sat", None, 4, 0, 24, 1354, 1, 0, 0, 1, 0, 0, 1384),
    ("radauti", "Rădăuți", "Radautz", 7, "Costișa", "sat", None, 1620, 13, 17, 73, 3, 8, 1, 0, 0, 0, 1735),
    ("radauti", "Rădăuți", "Radautz", 8, "Frătăuții Noi", "sat", None, 4061, 86, 127, 379, 205, 2, 0, 0, 0, 6, 4866),
    ("radauti", "Rădăuți", "Radautz", 9, "Frătăuții Vechi românești", "sat", None, 3574, 9, 65, 327, 1, 2, 0, 0, 0, 82, 4060),
    ("radauti", "Rădăuți", "Radautz", 10, "Frătăuții Vechi nemțești", "sat", None, 7, 3, 79, 1269, 0, 0, 0, 0, 0, 0, 1358),
    ("radauti", "Rădăuți", "Radautz", 11, "Fürstenthal", "sat", None, 0, 0, 80, 1345, 0, 0, 0, 0, 0, 0, 1425),
    ("radauti", "Rădăuți", "Radautz", 12, "Galanești", "sat", None, 774, 2, 18, 36, 2, 3, 0, 0, 0, 1, 836),
    ("radauti", "Rădăuți", "Radautz", 13, "Horodnic de jos", "sat", None, 2578, 5, 5, 46, 2, 0, 0, 0, 0, 0, 2636),
    ("radauti", "Rădăuți", "Radautz", 14, "Horodnic de sus", "sat", None, 3097, 55, 40, 256, 91, 1, 0, 0, 0, 0, 3540),
    ("radauti", "Rădăuți", "Radautz", 15, "Marginea", "sat", None, 3819, 1, 61, 213, 0, 0, 0, 0, 0, 0, 4094),
    ("radauti", "Rădăuți", "Radautz", 16, "Milișăuți", "sat", None, 2096, 457, 65, 206, 11, 3, 0, 0, 0, 0, 2838),
    ("radauti", "Rădăuți", "Radautz", 17, "Putna", "sat", None, 1418, 27, 278, 668, 68, 12, 0, 0, 0, 1, 2472),
    ("radauti", "Rădăuți", "Radautz", 18, "Satul Mare român", "sat", None, 1456, 0, 33, 24, 1, 0, 0, 0, 0, 135, 1649),
    ("radauti", "Rădăuți", "Radautz", 19, "Satul Mare nemțesc", "sat", None, 15, 2, 69, 1064, 0, 0, 0, 0, 0, 0, 1150),
    ("radauti", "Rădăuți", "Radautz", 20, "Seletin", "targ", None, 22, 4096, 1247, 618, 9, 2, 0, 0, 0, 1, 5995),
    ("radauti", "Rădăuți", "Radautz", 21, "Straja", "sat", None, 3586, 4, 160, 135, 6, 0, 0, 0, 0, 0, 3891),
    ("radauti", "Rădăuți", "Radautz", 22, "Sucevița", "sat", None, 1361, 0, 27, 35, 0, 0, 0, 0, 0, 0, 1423),
    ("radauti", "Rădăuți", "Radautz", 23, "Șipotul Cameral", "sat", None, 30, 3212, 441, 140, 30, 2, 45, 0, 0, 0, 3900),
    ("radauti", "Rădăuți", "Radautz", 24, "Vicov de jos", "sat", None, 3264, 4, 90, 113, 8, 0, 0, 0, 0, 0, 3479),
    ("radauti", "Rădăuți", "Radautz", 25, "Vicov de sus", "sat", None, 6720, 19, 359, 247, 45, 5, 0, 0, 0, 0, 7395),
    ("radauti", "Rădăuți", "Radautz", 26, "Voitinel", "sat", None, 1530, 0, 14, 19, 0, 0, 0, 0, 0, 0, 1563),
    ("radauti", "Rădăuți", "Radautz", 27, "Volovăț", "sat", None, 2989, 31, 41, 35, 0, 4, 0, 0, 0, 0, 3100),

    # 6. SIRET
    ("siret", "Siret", "Sereth", 0, "Siret", "oras", None, 715, 2070, 3178, 1498, 345, 7, 0, 0, 0, 2, 7815),
    ("siret", "Siret", "Sereth", 1, "Bahrinești", "sat", None, 1226, 2, 48, 27, 94, 0, 0, 0, 0, 0, 1397),
    ("siret", "Siret", "Sereth", 2, "Baineți", "sat", None, 519, 43, 46, 374, 78, 0, 0, 0, 0, 0, 1060),
    ("siret", "Siret", "Sereth", 3, "Bălcăuți", "sat", None, 13, 1804, 14, 17, 17, 0, 0, 0, 0, 0, 1865),
    ("siret", "Siret", "Sereth", 4, "Băncești", "sat", 16, 385, 0, 6, 0, 0, 0, 0, 0, 0, 0, 391),
    ("siret", "Siret", "Sereth", 5, "Botușănița", "sat", None, 447, 110, 25, 9, 0, 0, 0, 0, 0, 0, 591),
    ("siret", "Siret", "Sereth", 6, "Calafindești", "sat", None, 1564, 46, 40, 4, 21, 0, 0, 0, 0, 0, 1675),
    ("siret", "Siret", "Sereth", 7, "Camenca", "sat", None, 1404, 2552, 133, 45, 34, 7, 0, 0, 0, 0, 4175),
    ("siret", "Siret", "Sereth", 8, "Cândești", "sat", None, 138, 651, 14, 3, 0, 0, 0, 0, 0, 0, 806),
    ("siret", "Siret", "Sereth", 9, "Cerepcăuți", "sat", None, 22, 1254, 51, 25, 44, 1, 0, 0, 0, 0, 1397),
    ("siret", "Siret", "Sereth", 10, "Climăuți", "sat", None, 9, 1362, 18, 15, 3, 0, 0, 0, 0, 0, 1407),
    ("siret", "Siret", "Sereth", 11, "Dimca", "sat", None, 822, 9, 48, 18, 20, 1, 0, 0, 0, 0, 918),
    ("siret", "Siret", "Sereth", 12, "Fântâna Albă", "sat", None, 0, 853, 0, 0, 0, 0, 0, 0, 0, 0, 853),
    ("siret", "Siret", "Sereth", 13, "Gherbăuți", "sat", None, 3, 771, 4, 0, 0, 0, 0, 0, 0, 0, 778),
    ("siret", "Siret", "Sereth", 14, "Grănicești", "sat", 17, 1459, 0, 62, 0, 0, 0, 0, 0, 0, 0, 1521),
    # Corrected p.71 typo: Poloni=4 (printed as 40 due to stray zero; 1+323+22+11+4=361 row total & 2266 district Poloni total!)
    ("siret", "Siret", "Sereth", 15, "Gropana", "sat", None, 1, 323, 22, 11, 4, 0, 0, 0, 0, 0, 361),
    ("siret", "Siret", "Sereth", 16, "Hadicfalva", "sat", None, 62, 44, 150, 97, 66, 0, 4, 0, 0, 4213, 4636),
    ("siret", "Siret", "Sereth", 17, "Hliboca", "sat", None, 601, 3400, 401, 485, 641, 21, 0, 0, 0, 0, 5549),
    ("siret", "Siret", "Sereth", 18, "Mihuceni", "sat", None, 20, 905, 16, 14, 12, 0, 0, 0, 0, 0, 967),
    ("siret", "Siret", "Sereth", 19, "Mușenița", "sat", None, 376, 0, 1, 2, 4, 0, 0, 0, 0, 0, 383),
    ("siret", "Siret", "Sereth", 20, "Negostina", "sat", None, 19, 1638, 66, 17, 1, 0, 0, 0, 0, 0, 1741),
    ("siret", "Siret", "Sereth", 21, "Sf. Onufrei", "sat", None, 891, 104, 41, 348, 13, 0, 0, 0, 0, 0, 1397),
    ("siret", "Siret", "Sereth", 22, "Oprișeni", "sat", None, 1599, 29, 53, 11, 152, 0, 0, 0, 0, 0, 1844),
    ("siret", "Siret", "Sereth", 23, "Poieni (Siret)", "sat", None, 649, 0, 7, 29, 0, 0, 0, 0, 0, 0, 685),
    ("siret", "Siret", "Sereth", 24, "Prevorochi", "sat", None, 772, 0, 12, 17, 5, 0, 0, 0, 0, 0, 806),
    ("siret", "Siret", "Sereth", 25, "Rogojești", "sat", None, 202, 1035, 34, 7, 5, 0, 0, 0, 0, 0, 1283),
    ("siret", "Siret", "Sereth", 26, "Sinăuți de jos", "sat", None, 164, 936, 60, 49, 19, 0, 0, 0, 0, 0, 1228),
    ("siret", "Siret", "Sereth", 27, "Sinăuți de sus", "sat", None, 335, 66, 13, 14, 6, 1, 0, 0, 0, 0, 435),
    ("siret", "Siret", "Sereth", 28, "Slobozia Berlincei", "sat", None, 27, 331, 7, 3, 40, 0, 0, 0, 0, 0, 408),
    ("siret", "Siret", "Sereth", 29, "Stănești de jos (Siret)", "sat", None, 841, 4, 24, 10, 0, 0, 0, 0, 0, 0, 879),
    ("siret", "Siret", "Sereth", 30, "Stănești de sus (Siret)", "sat", None, 683, 2, 62, 8, 7, 0, 0, 0, 0, 0, 762),
    ("siret", "Siret", "Sereth", 31, "Stârcea", "sat", None, 64, 576, 26, 59, 72, 0, 0, 0, 0, 0, 797),
    ("siret", "Siret", "Sereth", 32, "Șerbăuți", "sat", None, 27, 1824, 42, 28, 11, 0, 0, 0, 0, 0, 1932),
    ("siret", "Siret", "Sereth", 33, "Tărășeni", "sat", None, 117, 906, 135, 160, 33, 0, 0, 0, 0, 0, 1351),
    ("siret", "Siret", "Sereth", 34, "Tereblecea română", "sat", None, 2478, 128, 61, 132, 370, 7, 0, 0, 0, 0, 3176),
    ("siret", "Siret", "Sereth", 35, "Tereblecea nemțească", "sat", None, 35, 22, 83, 1218, 4, 0, 0, 0, 0, 0, 1362),
    ("siret", "Siret", "Sereth", 36, "Țibeni (Istensegits)", "sat", None, 24, 1, 20, 93, 8, 0, 0, 0, 0, 2835, 2981),
    ("siret", "Siret", "Sereth", 37, "Vășcăuți pe Siret", "sat", None, 1, 878, 20, 5, 69, 0, 0, 0, 0, 0, 973),
    ("siret", "Siret", "Sereth", 38, "Volcineț", "sat", None, 474, 2133, 69, 18, 68, 0, 0, 0, 0, 0, 2762),

    # 7. STOROJINEȚ
    ("storojinet", "Storojineț", "Storozynetz", 0, "Storojineț", "oras", None, 3039, 1905, 3453, 750, 1116, 3, 0, 0, 0, 0, 10266),
    ("storojinet", "Storojineț", "Storozynetz", 1, "Augustendorf", "sat", None, 36, 18, 57, 599, 14, 0, 0, 0, 0, 0, 724),
    ("storojinet", "Storojineț", "Storozynetz", 2, "Bănila Moldovenească", "sat", None, 1960, 2267, 784, 252, 797, 0, 0, 0, 0, 0, 6060),
    ("storojinet", "Storojineț", "Storozynetz", 3, "Bobești", "sat", None, 148, 2041, 75, 29, 51, 0, 0, 0, 0, 0, 2344),
    ("storojinet", "Storojineț", "Storozynetz", 4, "Broscăuții Noi", "sat", None, 547, 914, 95, 20, 33, 0, 0, 0, 0, 0, 1609),
    ("storojinet", "Storojineț", "Storozynetz", 5, "Broscăuții Vechi", "sat", None, 2110, 679, 183, 24, 51, 0, 0, 0, 0, 0, 3047),
    ("storojinet", "Storojineț", "Storozynetz", 6, "Budeniț", "sat", None, 997, 33, 73, 33, 29, 6, 0, 0, 0, 0, 1171),
    ("storojinet", "Storojineț", "Storozynetz", 7, "Carapciu pe Siret", "sat", None, 1297, 29, 72, 7, 16, 1, 0, 0, 0, 0, 1422),
    ("storojinet", "Storojineț", "Storozynetz", 8, "Cireș", "sat", None, 765, 131, 173, 10, 175, 0, 0, 0, 0, 0, 1254),
    ("storojinet", "Storojineț", "Storozynetz", 9, "Ciudei", "targ", None, 1994, 69, 585, 459, 60, 0, 0, 0, 0, 0, 3167),
    ("storojinet", "Storojineț", "Storozynetz", 10, "Comărești", "sat", None, 87, 1444, 112, 1, 61, 0, 0, 0, 0, 0, 1705),
    ("storojinet", "Storojineț", "Storozynetz", 11, "Corcești", "sat", None, 705, 687, 70, 0, 0, 0, 0, 0, 0, 0, 1462),
    ("storojinet", "Storojineț", "Storozynetz", 12, "Crasna Ilschi", "sat", None, 2083, 8, 124, 359, 19, 0, 0, 0, 0, 0, 2593),
    ("storojinet", "Storojineț", "Storozynetz", 13, "Crasna Putnei", "sat", None, 1364, 0, 212, 146, 28, 6, 0, 0, 0, 0, 1756),
    ("storojinet", "Storojineț", "Storozynetz", 14, "Cupca", "sat", None, 1910, 20, 124, 54, 18, 0, 0, 0, 0, 0, 2126),
    ("storojinet", "Storojineț", "Storozynetz", 15, "Davideni", "sat", None, 1731, 1107, 231, 238, 346, 0, 0, 0, 0, 0, 3653),
    ("storojinet", "Storojineț", "Storozynetz", 16, "Huta Nouă", "sat", None, 70, 130, 9, 465, 2, 0, 0, 0, 0, 0, 676),
    ("storojinet", "Storojineț", "Storozynetz", 17, "Huta Veche", "sat", None, 85, 1, 8, 1044, 207, 0, 0, 0, 0, 0, 1345),
    ("storojinet", "Storojineț", "Storozynetz", 18, "Igești", "sat", None, 2526, 1, 196, 7, 5, 0, 0, 0, 0, 0, 2735),
    ("storojinet", "Storojineț", "Storozynetz", 19, "Iordănești", "sat", 18, 1957, 8, 144, 0, 31, 0, 0, 0, 0, 0, 2140),
    ("storojinet", "Storojineț", "Storozynetz", 20, "Jadova", "sat", None, 102, 3336, 713, 602, 369, 1, 0, 0, 0, 0, 5123),
    ("storojinet", "Storojineț", "Storozynetz", 21, "Panca", "sat", None, 105, 1680, 212, 23, 319, 0, 0, 0, 0, 0, 2339),
    ("storojinet", "Storojineț", "Storozynetz", 22, "Pătrăuți pe Siret", "sat", None, 3627, 153, 342, 134, 135, 0, 0, 0, 0, 0, 4391),
    ("storojinet", "Storojineț", "Storozynetz", 23, "Prisăcăreni", "sat", None, 824, 29, 69, 19, 23, 0, 0, 0, 0, 0, 964),
    ("storojinet", "Storojineț", "Storozynetz", 24, "Ropcea", "sat", 19, 2400, 0, 245, 0, 29, 0, 0, 0, 0, 0, 2674),
    ("storojinet", "Storojineț", "Storozynetz", 25, "Slobozia Comăreștilor", "sat", None, 51, 1106, 122, 51, 42, 0, 0, 0, 0, 0, 1372),
    ("storojinet", "Storojineț", "Storozynetz", 26, "Suceveni", "sat", None, 949, 3, 75, 2, 0, 0, 0, 0, 0, 0, 1029),

    # 8. SUCEAVA
    ("suceava", "Suceava", "Suczawa", 0, "Suceava", "oras", None, 3667, 435, 4200, 2249, 749, 11, 0, 0, 0, 3, 11314),
    ("suceava", "Suceava", "Suczawa", 1, "Bălăceana", "sat", None, 2344, 1, 211, 153, 0, 0, 0, 0, 0, 0, 2709),
    ("suceava", "Suceava", "Suczawa", 2, "Bosanci", "sat", None, 5259, 11, 187, 101, 275, 0, 0, 0, 0, 0, 5833),
    ("suceava", "Suceava", "Suczawa", 3, "Bunești", "sat", None, 280, 1, 11, 34, 0, 0, 0, 0, 0, 0, 326),
    ("suceava", "Suceava", "Suczawa", 4, "Buninți", "sat", None, 810, 4, 8, 46, 17, 0, 0, 0, 0, 0, 885),
    ("suceava", "Suceava", "Suczawa", 5, "Călineștii lui Cuparencu", "sat", None, 244, 1040, 40, 50, 1, 0, 0, 0, 0, 0, 1375),
    ("suceava", "Suceava", "Suczawa", 6, "Călineștii lui Ienachi", "sat", None, 109, 585, 25, 3, 0, 0, 0, 0, 0, 0, 722),
    ("suceava", "Suceava", "Suczawa", 7, "Chilișeni", "sat", None, 338, 0, 4, 6, 0, 0, 0, 0, 0, 0, 348),
    ("suceava", "Suceava", "Suczawa", 8, "Comănești", "sat", None, 1286, 9, 192, 2, 13, 0, 0, 0, 0, 0, 1502),
    ("suceava", "Suceava", "Suczawa", 9, "Costâna", "sat", None, 1443, 7, 31, 53, 0, 0, 0, 0, 0, 0, 1534),
    ("suceava", "Suceava", "Suczawa", 10, "Dănila", "sat", None, 866, 1, 29, 35, 2, 0, 0, 0, 0, 0, 933),
    ("suceava", "Suceava", "Suczawa", 11, "Găureni", "sat", None, 63, 200, 27, 0, 0, 0, 0, 0, 0, 0, 290),
    ("suceava", "Suceava", "Suczawa", 12, "Hatna", "sat", None, 302, 2133, 94, 55, 12, 0, 0, 0, 0, 0, 2596),
    ("suceava", "Suceava", "Suczawa", 13, "Iacobești", "sat", None, 558, 0, 16, 4, 15, 0, 0, 0, 0, 165, 758),
    ("suceava", "Suceava", "Suczawa", 14, "Sf. Ilie", "sat", None, 1513, 166, 40, 39, 75, 0, 0, 0, 0, 0, 1833),
    ("suceava", "Suceava", "Suczawa", 15, "Ipotești", "sat", None, 1637, 143, 8, 0, 0, 0, 0, 0, 0, 0, 1788),
    ("suceava", "Suceava", "Suczawa", 16, "Ițcani (gară)", "sat", None, 157, 120, 683, 491, 215, 8, 0, 0, 0, 0, 1674),
    ("suceava", "Suceava", "Suczawa", 17, "Ițcani Noi", "sat", None, 61, 26, 23, 596, 54, 1, 0, 0, 0, 0, 761),
    ("suceava", "Suceava", "Suczawa", 18, "Lipoveni", "sat", None, 11, 506, 0, 1, 0, 0, 0, 0, 0, 0, 518),
    ("suceava", "Suceava", "Suczawa", 19, "Lisaura", "sat", None, 692, 0, 13, 15, 0, 0, 0, 0, 0, 0, 720),
    ("suceava", "Suceava", "Suczawa", 20, "Liteni", "sat", None, 805, 30, 33, 70, 0, 0, 0, 0, 0, 0, 938),
    ("suceava", "Suceava", "Suczawa", 21, "Liuzii Humorului", "sat", None, 1045, 0, 29, 12, 0, 0, 0, 0, 0, 0, 1086),
    ("suceava", "Suceava", "Suczawa", 22, "Măriței", "sat", None, 1217, 447, 81, 4, 7, 1, 0, 0, 0, 0, 1757),
    ("suceava", "Suceava", "Suczawa", 23, "Mihoveni", "sat", None, 1264, 7, 6, 18, 112, 0, 0, 0, 0, 0, 1407),
    ("suceava", "Suceava", "Suczawa", 24, "Mitocul Dragomirnei", "sat", None, 2255, 0, 55, 697, 0, 0, 0, 0, 0, 0, 3007),
    ("suceava", "Suceava", "Suczawa", 25, "Părhăuți", "sat", None, 1301, 0, 82, 7, 2, 0, 0, 0, 0, 0, 1392),
    ("suceava", "Suceava", "Suczawa", 26, "Pătrăuți pe Suceava", "sat", None, 3043, 8, 32, 46, 32, 0, 0, 0, 0, 0, 3161),
    ("suceava", "Suceava", "Suczawa", 27, "Reuseni", "sat", None, 728, 0, 14, 15, 0, 0, 0, 0, 0, 0, 757),
    # Uninked '1' in Poloni on p.76 (771+53+1=825, proven by Q. Tabela Auxiliară #20 & district Poloni total 1627)
    ("suceava", "Suceava", "Suczawa", 28, "Românești", "sat", 20, 771, 0, 53, 0, 1, 0, 0, 0, 0, 0, 825),
    ("suceava", "Suceava", "Suczawa", 29, "Rușii Mănăstioarei", "sat", None, 923, 0, 17, 17, 1, 0, 0, 0, 0, 0, 958),
    ("suceava", "Suceava", "Suczawa", 30, "Ruși-Plăvălari", "sat", None, 1095, 0, 47, 24, 1, 0, 0, 0, 0, 0, 1167),
    ("suceava", "Suceava", "Suczawa", 31, "Ruși-Poieni", "sat", None, 257, 0, 6, 0, 0, 0, 0, 0, 0, 0, 263),
    ("suceava", "Suceava", "Suczawa", 32, "Securiceni", "sat", None, 187, 0, 5, 27, 0, 0, 0, 0, 0, 0, 219),
    # Uninked '1' in Ruteni '81' on p.76 (1527+81+44+29+9=1690, proven by row total 1690 & district Ruteni total 6324)
    ("suceava", "Suceava", "Suczawa", 33, "Șcheia", "sat", None, 1527, 81, 44, 29, 9, 0, 0, 0, 0, 0, 1690),
    ("suceava", "Suceava", "Suczawa", 34, "Slobozia Milișăuțului", "sat", None, 158, 323, 29, 28, 2, 0, 0, 0, 0, 1, 541),
    ("suceava", "Suceava", "Suczawa", 35, "Soloneț", "sat", None, 1011, 6, 49, 9, 0, 0, 0, 0, 0, 0, 1075),
    ("suceava", "Suceava", "Suczawa", 36, "Stroești", "sat", None, 2200, 6, 58, 45, 11, 0, 0, 0, 0, 0, 2320),
    ("suceava", "Suceava", "Suczawa", 37, "Tișăuți", "sat", None, 830, 0, 13, 12, 0, 0, 0, 0, 0, 0, 855),
    ("suceava", "Suceava", "Suczawa", 38, "Teodorești", "sat", None, 1192, 22, 67, 22, 17, 0, 0, 0, 0, 0, 1320),
    ("suceava", "Suceava", "Suczawa", 39, "Udești", "sat", None, 1975, 0, 37, 44, 2, 3, 0, 0, 0, 0, 2061),
    ("suceava", "Suceava", "Suczawa", 40, "Zaharești", "sat", None, 1105, 6, 15, 62, 2, 0, 0, 0, 0, 0, 1190),

    # 9. VĂȘCĂUȚI
    ("vascauti", "Vășcăuți", "Waschkoutz", 0, "Vășcăuți pe Ceremuș", "oras", None, 9, 3752, 961, 65, 952, 10, 0, 0, 0, 0, 5749),
    ("vascauti", "Vășcăuți", "Waschkoutz", 1, "Bărbești", "sat", None, 8, 1880, 127, 1, 1, 4, 0, 0, 0, 0, 2021),
    ("vascauti", "Vășcăuți", "Waschkoutz", 2, "Bănila Rusească", "sat", 21, 6, 3958, 800, 0, 246, 0, 0, 0, 0, 0, 5010),
    ("vascauti", "Vășcăuți", "Waschkoutz", 3, "Cabești", "sat", 22, 40, 807, 188, 0, 0, 0, 0, 0, 0, 0, 1035),
    ("vascauti", "Vășcăuți", "Waschkoutz", 4, "Călinești pe Ceremuș", "sat", None, 7, 905, 70, 2, 13, 0, 0, 0, 0, 0, 997),
    ("vascauti", "Vășcăuți", "Waschkoutz", 5, "Carapciu pe Ceremuș", "sat", None, 42, 4636, 434, 6, 178, 0, 0, 0, 0, 0, 5296),
    ("vascauti", "Vășcăuți", "Waschkoutz", 6, "Ciartoria", "sat", None, 4, 709, 36, 5, 12, 0, 0, 0, 0, 0, 766),
    ("vascauti", "Vășcăuți", "Waschkoutz", 7, "Costești", "sat", None, 11, 2171, 353, 4, 1, 0, 0, 0, 0, 0, 2540),
    ("vascauti", "Vășcăuți", "Waschkoutz", 8, "Drăcineț", "sat", None, 2, 3303, 304, 0, 18, 0, 0, 0, 0, 0, 3627),
    ("vascauti", "Vășcăuți", "Waschkoutz", 9, "Hlinița", "sat", None, 17, 1896, 235, 15, 37, 0, 0, 0, 0, 0, 2200),
    ("vascauti", "Vășcăuți", "Waschkoutz", 10, "Ostra pe Prut", "sat", None, 0, 260, 5, 0, 10, 0, 0, 0, 0, 0, 275),
    ("vascauti", "Vășcăuți", "Waschkoutz", 11, "Slobozia Bănilei", "sat", None, 0, 712, 258, 10, 24, 0, 0, 0, 0, 0, 1004),
    ("vascauti", "Vășcăuți", "Waschkoutz", 12, "Stănești de jos (Ceremuș)", "sat", None, 31, 2453, 794, 175, 153, 0, 0, 0, 0, 0, 3606),
    ("vascauti", "Vășcăuți", "Waschkoutz", 13, "Stănești de sus (Ceremuș)", "targ", None, 9, 1634, 82, 0, 0, 0, 0, 0, 0, 0, 1725),
    ("vascauti", "Vășcăuți", "Waschkoutz", 14, "Vilaucea", "sat", None, 17, 3199, 522, 5, 16, 1, 0, 0, 0, 0, 3760),
    ("vascauti", "Vășcăuți", "Waschkoutz", 15, "Voloca pe Ceremuș", "sat", None, 35, 896, 32, 0, 0, 0, 0, 0, 0, 0, 963),
    ("vascauti", "Vășcăuți", "Waschkoutz", 16, "Zamoștie", "sat", None, 4, 1486, 149, 0, 39, 0, 0, 0, 0, 0, 1678),

    # 10. VIJNIȚA
    ("vijnita", "Vijnița", "Wiznitz", 0, "Vijnița", "oras", None, 10, 573, 4317, 69, 238, 9, 0, 0, 0, 0, 5216),
    ("vijnita", "Vijnița", "Wiznitz", 1, "Bahna", "sat", None, 0, 1299, 29, 0, 19, 0, 0, 0, 0, 0, 1347),
    ("vijnita", "Vijnița", "Wiznitz", 2, "Berhomet pe Siret", "sat", None, 11, 5645, 1010, 460, 154, 16, 0, 0, 0, 0, 7296),
    ("vijnita", "Vijnița", "Wiznitz", 3, "Ciornohuze", "sat", None, 0, 1392, 200, 8, 20, 0, 0, 0, 0, 0, 1620),
    ("vijnita", "Vijnița", "Wiznitz", 4, "Chiselița", "sat", None, 0, 774, 68, 0, 0, 0, 0, 0, 0, 0, 842),
    ("vijnita", "Vijnița", "Wiznitz", 5, "Coniatin", "sat", 23, 0, 1107, 92, 0, 0, 0, 0, 0, 0, 0, 1199),
    ("vijnita", "Vijnița", "Wiznitz", 6, "Dichteniț", "sat", None, 0, 1588, 125, 0, 0, 0, 0, 0, 0, 0, 1713),
    ("vijnita", "Vijnița", "Wiznitz", 7, "Dolhopole (Câmpulungul Rusesc)", "sat", None, 0, 1164, 55, 1, 5, 2, 0, 0, 0, 0, 1227),
    ("vijnita", "Vijnița", "Wiznitz", 8, "Iablonița", "sat", None, 1, 1132, 147, 4, 4, 0, 0, 0, 0, 0, 1288),
    ("vijnita", "Vijnița", "Wiznitz", 9, "Ispas", "sat", None, 0, 4437, 307, 28, 173, 8, 0, 0, 0, 0, 4953),
    ("vijnita", "Vijnița", "Wiznitz", 10, "Lucaveț pe Siret", "sat", None, 53, 3915, 735, 189, 257, 0, 0, 0, 0, 0, 5149),
    ("vijnita", "Vijnița", "Wiznitz", 11, "Marenice", "sat", None, 0, 888, 70, 1, 14, 0, 0, 0, 0, 0, 973),
    ("vijnita", "Vijnița", "Wiznitz", 12, "Mega", "sat", None, 0, 571, 48, 2, 1, 2, 0, 0, 0, 0, 624),
    ("vijnita", "Vijnița", "Wiznitz", 13, "Mihova", "sat", None, 8, 2850, 580, 3, 48, 2, 0, 0, 0, 0, 3491),
    ("vijnita", "Vijnița", "Wiznitz", 14, "Milie", "sat", None, 0, 2158, 327, 3, 77, 2, 0, 0, 0, 0, 2567),
    ("vijnita", "Vijnița", "Wiznitz", 15, "Patraș", "sat", None, 0, 546, 9, 0, 0, 0, 0, 0, 0, 0, 555),
    ("vijnita", "Vijnița", "Wiznitz", 16, "Plosca", "sat", None, 1, 1104, 128, 23, 2, 0, 0, 0, 0, 0, 1258),
    ("vijnita", "Vijnița", "Wiznitz", 17, "Podzaharici", "sat", None, 0, 1159, 62, 0, 0, 0, 0, 0, 0, 0, 1221),
    ("vijnita", "Vijnița", "Wiznitz", 18, "Putila (Uscie / Gura Putilei)", "sat", None, 0, 718, 190, 4, 19, 0, 0, 0, 0, 0, 931),
    ("vijnita", "Vijnița", "Wiznitz", 19, "Sergie (Serghieni)", "sat", 24, 0, 2035, 282, 0, 2, 0, 0, 0, 0, 0, 2319),
    ("vijnita", "Vijnița", "Wiznitz", 20, "Rivna", "sat", None, 0, 584, 101, 1, 27, 0, 0, 0, 0, 0, 713),
    ("vijnita", "Vijnița", "Wiznitz", 21, "Rostochi (Răstoace)", "sat", None, 0, 1985, 208, 1, 6, 0, 0, 0, 0, 0, 2200),
    ("vijnita", "Vijnița", "Wiznitz", 22, "Stebne", "sat", None, 0, 749, 18, 0, 0, 0, 0, 0, 0, 0, 767),
    ("vijnita", "Vijnița", "Wiznitz", 23, "Storoneții Putilei", "targ", None, 3, 1438, 509, 38, 32, 5, 0, 2, 0, 0, 2027),
    ("vijnita", "Vijnița", "Wiznitz", 24, "Șipotul privat", "sat", None, 1, 747, 144, 13, 8, 0, 0, 0, 0, 0, 913),
    ("vijnita", "Vijnița", "Wiznitz", 25, "Torachi", "sat", None, 0, 927, 130, 0, 0, 0, 0, 0, 0, 0, 1057),
    ("vijnita", "Vijnița", "Wiznitz", 26, "Vijenca", "sat", None, 2, 1286, 593, 35, 79, 1, 0, 0, 0, 0, 1996),

    # 11. ZASTAVNA
    ("zastavna", "Zastavna", "Zastawna", 0, "Zastavna", "targ", 25, 0, 3837, 563, 11, 209, 2, 0, 0, 0, 0, 4622),
    ("zastavna", "Zastavna", "Zastawna", 1, "Babin", "sat", 26, 0, 1487, 188, 0, 1, 0, 0, 0, 0, 0, 1676),
    ("zastavna", "Zastavna", "Zastawna", 2, "Boianciuc", "sat", 27, 7, 1501, 166, 0, 9, 0, 0, 0, 0, 0, 1683),
    ("zastavna", "Zastavna", "Zastawna", 3, "Borăuți", "sat", None, 5, 1746, 174, 4, 0, 0, 0, 0, 0, 0, 1929),
    ("zastavna", "Zastavna", "Zastawna", 4, "Brodoc", "sat", 28, 1, 1333, 39, 0, 0, 0, 0, 0, 0, 0, 1373),
    ("zastavna", "Zastavna", "Zastawna", 5, "Cadobești", "sat", 29, 0, 2597, 241, 0, 19, 0, 0, 0, 0, 0, 2857),
    ("zastavna", "Zastavna", "Zastawna", 6, "Chiseleu", "sat", None, 6, 2315, 164, 8, 22, 0, 0, 0, 0, 0, 2515),
    ("zastavna", "Zastavna", "Zastawna", 7, "Crisceatec", "sat", 30, 7, 838, 124, 0, 36, 0, 0, 0, 0, 0, 1005),
    ("zastavna", "Zastavna", "Zastawna", 8, "Cincău", "sat", 31, 0, 1533, 114, 0, 83, 0, 0, 0, 0, 0, 1730),
    ("zastavna", "Zastavna", "Zastawna", 9, "Cuciur Mic", "sat", 32, 0, 2578, 147, 0, 59, 0, 0, 0, 0, 0, 2784),
    ("zastavna", "Zastavna", "Zastawna", 10, "Culeuți", "sat", None, 5, 708, 30, 1, 10, 0, 0, 0, 0, 0, 754),
    ("zastavna", "Zastavna", "Zastawna", 11, "Doroșăuți", "sat", 33, 3, 2117, 150, 0, 10, 0, 0, 0, 0, 0, 2280),
    ("zastavna", "Zastavna", "Zastawna", 12, "Horoșăuți", "sat", 34, 20, 1611, 37, 0, 17, 5, 0, 0, 0, 0, 1690),
    ("zastavna", "Zastavna", "Zastawna", 13, "Iurcăuți", "sat", 35, 0, 1975, 101, 0, 27, 0, 0, 0, 0, 0, 2103),
    ("zastavna", "Zastavna", "Zastawna", 14, "Luca", "sat", 36, 0, 625, 15, 0, 21, 0, 0, 0, 0, 0, 661),
    ("zastavna", "Zastavna", "Zastawna", 15, "Mitcău", "sat", 37, 0, 825, 80, 0, 14, 0, 0, 0, 0, 0, 919),
    ("zastavna", "Zastavna", "Zastawna", 16, "Mosoriuca", "sat", 38, 0, 569, 50, 0, 3, 0, 0, 0, 0, 0, 622),
    ("zastavna", "Zastavna", "Zastawna", 17, "Ocna", "sat", 39, 1, 1896, 249, 0, 28, 0, 0, 0, 0, 0, 2174),
    ("zastavna", "Zastavna", "Zastawna", 18, "Onut", "sat", 40, 0, 842, 89, 0, 1, 1, 0, 0, 0, 0, 933),
    ("zastavna", "Zastavna", "Zastawna", 19, "Părăul Negru (Cearni Potok)", "sat", 41, 0, 1139, 87, 0, 0, 0, 0, 0, 0, 0, 1226),
    ("zastavna", "Zastavna", "Zastawna", 20, "Pohorlăuți", "sat", 42, 0, 1852, 135, 0, 71, 0, 0, 0, 0, 0, 2058),
    ("zastavna", "Zastavna", "Zastawna", 21, "Prelipce", "sat", 43, 0, 1117, 46, 0, 0, 0, 0, 0, 0, 0, 1163),
    ("zastavna", "Zastavna", "Zastawna", 22, "Repujineț", "sat", None, 5, 1383, 34, 3, 47, 0, 0, 0, 0, 0, 1472),
    ("zastavna", "Zastavna", "Zastawna", 23, "Samușeni", "sat", 44, 0, 787, 24, 0, 0, 0, 0, 0, 0, 0, 811),
    ("zastavna", "Zastavna", "Zastawna", 24, "Toutri (Tăutri)", "sat", None, 0, 2011, 78, 1, 37, 0, 0, 0, 0, 0, 2127),
    ("zastavna", "Zastavna", "Zastawna", 25, "Vasileu", "sat", 45, 5, 1320, 291, 0, 70, 0, 0, 0, 0, 0, 1686),
    ("zastavna", "Zastavna", "Zastawna", 26, "Verbăuți", "sat", None, 0, 969, 57, 0, 17, 0, 0, 0, 0, 0, 1043),
    ("zastavna", "Zastavna", "Zastawna", 27, "Verenceanca", "sat", 46, 0, 3261, 429, 0, 197, 0, 0, 0, 0, 0, 3887),
    ("zastavna", "Zastavna", "Zastawna", 28, "Zvineace", "sat", 47, 0, 1018, 287, 0, 50, 3, 0, 0, 0, 0, 1358),
]

# Communes colored as Huțani (Huzulen) on Ion Nistor's 1910 ethnographic map
# (verified visually against both Romanian and German lithographed editions):
HUTSUL_LOCALITIES = {
    # BH Vijnița (all mountain & Siret/Ceremuș-foothill communes except northern plain Ispas & Milie)
    ("vijnita", 0), ("vijnita", 1), ("vijnita", 2), ("vijnita", 3), ("vijnita", 4),
    ("vijnita", 5), ("vijnita", 6), ("vijnita", 7), ("vijnita", 8), ("vijnita", 10),
    ("vijnita", 11), ("vijnita", 12), ("vijnita", 13), ("vijnita", 15), ("vijnita", 16),
    ("vijnita", 17), ("vijnita", 18), ("vijnita", 19), ("vijnita", 20), ("vijnita", 21),
    ("vijnita", 22), ("vijnita", 23), ("vijnita", 24), ("vijnita", 25), ("vijnita", 26),
    # BH Rădăuți (GB Seletin)
    ("radauti", 20), ("radauti", 23),
    # BH Câmpulung (all Ruthenian-speaking Carpathian mountain settlements)
    ("campulung", 0), ("campulung", 1), ("campulung", 2), ("campulung", 4), ("campulung", 5),
    ("campulung", 6), ("campulung", 10), ("campulung", 11), ("campulung", 12), ("campulung", 13),
    ("campulung", 16), ("campulung", 20), ("campulung", 21), ("campulung", 24), ("campulung", 26),
    ("campulung", 27), ("campulung", 28),
}

# Lipovan settlements on Ion Nistor's 1910 map & confessional statistics (total ~3,232 in 1910):
# Key -> Lipovan count subtracted from Ruthenian column
LIPOVAN_COUNTS_1910 = {
    ("siret", 12): 853,         # Fântâna Albă (100% Lipovan, Old Believer Metropolitanate)
    ("siret", 10): 1362,        # Climăuți (Lipovan colony)
    ("suceava", 18): 506,       # Lipoveni (Socolinți, Suceava)
    ("vijnita", 10): 425,       # Lucaveț pe Siret (hamlet Lipoweni + Mihodra: 408 in 1900 -> ~425 in 1910)
    ("cernauti_urban", 0): 35,  # Cernăuți oraș
    ("cernauti_urban", 4): 10,  # Mănăsterisca
    ("gura_humorului", 0): 14,  # Gura Humorului
    ("radauti", 16): 27,        # Milișăuți / Lipovan families
}


def norm(s):
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.lower()
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return s


def parse_1900_csv(path="data/bukovina-1900.csv"):
    with open(path, encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    # Build commune-level records + aggregate adjoining Gutsgebiete by 'ad <nr>' or matching name
    gemeinden = []
    guts_by_key = {}
    suburbs_cz = {}

    for r in rows:
        lvl = r["level"]
        sec = r["section"]
        dist = r["district"]
        court = r["court"]
        if dist.startswith("Stadt mit eigenem Statut") and lvl == "ortschaft":
            suburbs_cz[int(r["sub_nr"])] = r
        elif sec == "ortsgemeinden" and lvl == "gemeinde":
            gemeinden.append(r)
        elif sec == "gutsgebiete" and lvl in ("gutsgebiet", "ortschaft"):
            # Only take leaf rows so we don't double-count gutsgebiet + its ortschaften!
            pass

    # Properly sum Gutsgebiete without double counting parent + child ortschaften:
    # Group gutsgebiete by (district, court, nr)
    guts_groups = {}
    for r in rows:
        if r["section"] == "gutsgebiete" and r["level"] in ("gutsgebiet", "ortschaft"):
            key = (r["district"], r["court"], r["nr"])
            guts_groups.setdefault(key, []).append(r)

    leaf_guts = []
    for key, grp in guts_groups.items():
        children = [x for x in grp if x["level"] == "ortschaft"]
        if children:
            leaf_guts.extend(children)
        else:
            leaf_guts.extend(grp)

    return gemeinden, leaf_guts, suburbs_cz


def safe_int(v):
    if not v or not str(v).strip():
        return 0
    return int(float(v))


def build():
    os.makedirs("data", exist_ok=True)
    gemeinden_1900, leaf_guts_1900, suburbs_cz_1900 = parse_1900_csv()

    # Index 1900 gemeinden by (district, court, nr) so Gutsgebiete 'ad <nr>' attach cleanly!
    gem_by_dcn = {}
    for g in gemeinden_1900:
        gem_by_dcn[(g["district"], g["court"], g["nr"])] = {
            "gem": g,
            "guts": []
        }

    eisenau_guts = []
    for lg in leaf_guts_1900:
        if "Eisenau" in lg["name"]:
            eisenau_guts.append(lg)
            continue
        # Look for 'ad <nr>' in name or note
        txt = lg["name"] + " " + lg["note"]
        m = re.search(r"\bad\s+(\d+)\b", txt)
        if m and "(GB." not in txt:
            target_nr = m.group(1)
            k = (lg["district"], lg["court"], target_nr)
            if k in gem_by_dcn:
                gem_by_dcn[k]["guts"].append(lg)
                continue
        # Fallback: match by first name token in same court
        first_tok = norm(lg["name"].split(",")[0].replace("I", "").replace("II", "").replace("III", ""))
        for (d, c, nr), bundle in gem_by_dcn.items():
            if c == lg["court"] and norm(bundle["gem"]["name"].split(",")[0]) == first_tok:
                bundle["guts"].append(lg)
                break

    print(f"1900 Gemeinden indexed: {len(gem_by_dcn)} (plus 6 Czernowitz city/suburbs)")

    # Manual aliases from 1910 Romanian name -> 1900 German/Romanian substring for tricky renamings
    MANUAL_MAP_1910_TO_1900 = {
        ("cernauti_rural", "Nouă Sulițe"): "Nowosielitza",
        ("cernauti_rural", "Țureni"): "Zurin",
        ("cernauti_rural", "Jucica Veche"): "Altzuczka",
        ("cernauti_rural", "Jucica Nouă"): "Neuzuczka",
        ("cernauti_rural", "Mamaiești Vechi"): "Altmamajestie",
        ("cernauti_rural", "Mamaiești Noi"): "Neumamajestie",
        ("cernauti_rural", "Șerăuți de sus"): "Oberscheroutz",
        ("cernauti_rural", "Șerăuți de jos"): "Unterscheroutz",
        ("cernauti_rural", "Lencăuți Cameral"): "Cameral Lenkoutz",
        ("cernauti_rural", "Lencăuți Privat"): "Privat Lenkoutz",
        ("cernauti_rural", "Slobozia Rarancei"): "Rarancze Slobodzia",
        ("campulung", "Câmpulung"): "Kimpolung",
        ("campulung", "Dorotea Plotonița"): "Dorotheа",
        ("campulung", "Frasin"): "Frassin",
        ("campulung", "Frumosul"): "Frumosu",
        ("campulung", "Gemine"): "Geminea",
        ("campulung", "Iacobeni"): "Jakobeny",
        ("campulung", "Negrileasa"): "Negrilassa",
        ("campulung", "Pojorâta"): "Pożoritta",
        ("campulung", "Prisaca (Eisenau)"): "Eisenau",
        ("campulung", "Rușii Moldoviței"): "Russisch Moldawitza",
        ("campulung", "Rușii pe Boul"): "Russpeboul",
        ("campulung", "Vatra Moldoviței"): "Watra Moldawitza",
        ("campulung", "Vatra Dornei"): "Dorna Watra",
        ("cotman", "Coțman"): "Kotzman",
        ("cotman", "Berhomet pe Prut"): "Berhometh am Pruth",
        ("cotman", "Havrilești"): "Hawrylestie",
        ("cotman", "Lașcuvca"): "Laschkówka",
        ("cotman", "Oșechlib"): "Oszechlib",
        ("cotman", "Piedecăuți"): "Piedekoutz",
        ("cotman", "Șișicăuți"): "Schiszkoutz",
        ("cotman", "Stăuceni"): "Stawczan",
        ("cotman", "Șipeniți"): "Schipenitz",
        ("cotman", "Suchoverchov"): "Suchowerchów",
        ("cotman", "Viteleuca"): "Witelówka",
        ("gura_humorului", "Gura Humorului"): "Gurahumora",
        ("gura_humorului", "Băieșești"): "Bajaschestie",
        ("gura_humorului", "Botușana"): "Botoschana",
        ("gura_humorului", "Capu Câmpului"): "Kapukimpului",
        ("gura_humorului", "Capu Codrului"): "Kapukodrului",
        ("gura_humorului", "Cașvana"): "Kaczyka", # wait: Casvana = Keschwana!
        ("gura_humorului", "Clit"): "Glitt",
        ("gura_humorului", "Dealul Ederei (Lichtenberg)"): "Lichtenberg",
        ("gura_humorului", "Ioseffalva"): "Joseffalva",
        ("gura_humorului", "Mănăstirea Humorului"): "Klosterhumora",
        ("gura_humorului", "Pârtești de jos"): "Unterpertestie",
        ("gura_humorului", "Pârtești de sus"): "Oberpertestie",
        ("gura_humorului", "Pleșa"): "Plesch",
        ("gura_humorului", "Poieni"): "Pojeni",
        ("gura_humorului", "Solca"): "Solka",
        ("gura_humorului", "Solonețul Nou"): "Neusolonetz",
        ("gura_humorului", "Valea-Sacă"): "Waleasaka",
        ("gura_humorului", "Voroneț"): "Woronetz",
        ("radauti", "Rădăuți"): "Radautz",
        ("radauti", "Andreasfalva"): "Andrasfalva",
        ("radauti", "Badeuț român"): "Deutsch Badeutz", # fix below!
        ("radauti", "Carlsberg"): "Karlsberg",
        ("radauti", "Costișa"): "Kostischa",
        ("radauti", "Frătăuții Noi"): "Neufratautz",
        ("radauti", "Frătăuții Vechi românești"): "Altfratautz Rumänisch",
        ("radauti", "Frătăuții Vechi nemțești"): "Altfratautz Deutsch",
        ("radauti", "Horodnic de jos"): "Unterhorodnik",
        ("radauti", "Horodnic de sus"): "Oberhorodnik",
        ("radauti", "Marginea"): "Mardzina",
        ("radauti", "Milișăuți"): "Milleschoutz",
        ("radauti", "Satul Mare român"): "Satulmare Rumänisch",
        ("radauti", "Satul Mare nemțesc"): "Satulmare Deutsch",
        ("radauti", "Șipotul Cameral"): "Schipoth Kamerale",
        ("radauti", "Vicov de jos"): "Unterwikow",
        ("radauti", "Vicov de sus"): "Oberwikow",
        ("radauti", "Voitinel"): "Woytinell",
        ("radauti", "Volovăț"): "Wolowetz",
        ("siret", "Siret"): "Sereth",
        ("siret", "Bălcăuți"): "Balkoutz",
        ("siret", "Băncești"): "Banczestie",
        ("siret", "Climăuți"): "Klimoutz",
        ("siret", "Fântâna Albă"): "Fontina Alba",
        ("siret", "Gherbăuți"): "Gerboutz",
        ("siret", "Grănicești"): "Graniczestie",
        ("siret", "Gropana"): "Gropana",
        ("siret", "Hadicfalva"): "Hadikfalva",
        ("siret", "Hliboca"): "Hliboka",
        ("siret", "Mihuceni"): "Mihuczeny",
        ("siret", "Mușenița"): "Muschenitza",
        ("siret", "Sf. Onufrei"): "Sankt Onufry",
        ("siret", "Oprișeni"): "Opriszeny",
        ("siret", "Poieni (Siret)"): "Pojeni",
        ("siret", "Sinăuți de jos"): "Untersynoutz",
        ("siret", "Sinăuți de sus"): "Obersynoutz",
        ("siret", "Slobozia Berlincei"): "Berlinsce",
        ("siret", "Stănești de jos (Siret)"): "Unterstanestie",
        ("siret", "Stănești de sus (Siret)"): "Oberstanestie",
        ("siret", "Tărășeni"): "Terescheny",
        ("siret", "Tereblecea română"): "Tereblestie Rumänisch",
        ("siret", "Tereblecea nemțească"): "Tereblestie Deutsch",
        ("siret", "Țibeni (Istensegits)"): "Istensegits",
        ("siret", "Vășcăuți pe Siret"): "Waschkoutz am Sereth",
        ("siret", "Volcineț"): "Wolczynetz",
        ("storojinet", "Storojineț"): "Storozynetz",
        ("storojinet", "Bănila Moldovenească"): "Moldauisch Banilla",
        ("storojinet", "Bobești"): "Bobestie",
        ("storojinet", "Broscăuții Noi"): "Neubroskoutz",
        ("storojinet", "Broscăuții Vechi"): "Altbroskoutz",
        ("storojinet", "Budeniț"): "Budenitz",
        ("storojinet", "Carapciu pe Siret"): "Karapcziu am Sereth",
        ("storojinet", "Cireș"): "Cziresz",
        ("storojinet", "Ciudei"): "Czudyn",
        ("storojinet", "Comărești"): "Komarestie",
        ("storojinet", "Corcești"): "Korczestie",
        ("storojinet", "Crasna Ilschi"): "Krasna Ilschi",
        ("storojinet", "Crasna Putnei"): "Krasna Putna",
        ("storojinet", "Cupca"): "Kupka",
        ("storojinet", "Davideni"): "Dawideny",
        ("storojinet", "Huta Nouă"): "Neuhütte",
        ("storojinet", "Huta Veche"): "Althütte",
        ("storojinet", "Igești"): "Idzestie",
        ("storojinet", "Iordănești"): "Jordanestie",
        ("storojinet", "Jadova"): "Żadowa",
        ("storojinet", "Panca"): "Panka",
        ("storojinet", "Pătrăuți pe Siret"): "Petrautz am Sereth",
        ("storojinet", "Prisăcăreni"): "Prisakarzeny",
        ("storojinet", "Ropcea"): "Ropcze",
        ("storojinet", "Slobozia Comăreștilor"): "Komarestie Slobodzia",
        ("storojinet", "Suceveni"): "Suczaweny",
        ("suceava", "Suceava"): "Suczawa",
        ("suceava", "Bosanci"): "Bossancze",
        ("suceava", "Călineștii lui Cuparencu"): "Kalinestie Kuparenko",
        ("suceava", "Călineștii lui Ienachi"): "Kalinestie Jenaki",
        ("suceava", "Comănești"): "Komanestie",
        ("suceava", "Costâna"): "Kostina",
        ("suceava", "Iacobești"): "Jakobestie",
        ("suceava", "Sf. Ilie"): "Sankt Ilie",
        ("suceava", "Ițcani (gară)"): "Itzkany Bahnhof",
        ("suceava", "Ițcani Noi"): "Neuitzkany",
        ("suceava", "Liuzii Humorului"): "Ludihumora",
        ("suceava", "Mitocul Dragomirnei"): "Mitoka Dragomirna",
        ("suceava", "Pătrăuți pe Suceava"): "Petrautz",
        ("suceava", "Rușii Mănăstioarei"): "Russ Manastiora",
        ("suceava", "Ruși-Plăvălari"): "Russ Plawalar",
        ("suceava", "Ruși-Poieni"): "Russ Pojeni",
        ("suceava", "Șcheia"): "Skeja",
        ("suceava", "Slobozia Milișăuțului"): "Milleschoutz",
        ("vascauti", "Vășcăuți pe Ceremuș"): "Waschkoutz am Czeremosch",
        ("vascauti", "Bănila Rusească"): "Russisch Banilla",
        ("vascauti", "Cabești"): "Kabestie",
        ("vascauti", "Călinești pe Ceremuș"): "Kalinestie am Czeremosch",
        ("vascauti", "Carapciu pe Ceremuș"): "Karapcziu am Czeremosch",
        ("vascauti", "Ciartoria"): "Czartoria",
        ("vascauti", "Costești"): "Kostestie",
        ("vascauti", "Drăcineț"): "Draczynetz",
        ("vascauti", "Slobozia Bănilei"): "Banilla Slobodzia",
        ("vascauti", "Stănești de jos (Ceremuș)"): "Unterstanestie am Czeremosch",
        ("vascauti", "Stănești de sus (Ceremuș)"): "Oberstanestie am Czeremosch",
        ("vascauti", "Vilaucea"): "Willawcze",
        ("vascauti", "Voloca pe Ceremuș"): "Woloka am Czeremosch",
        ("vijnita", "Vijnița"): "Wiznitz",
        ("vijnita", "Berhomet pe Siret"): "Berhometh am Sereth",
        ("vijnita", "Ciornohuze"): "Czornohuzy",
        ("vijnita", "Chiselița"): "Kisselitza",
        ("vijnita", "Coniatin"): "Koniatyn",
        ("vijnita", "Dichteniț"): "Dichtenitz",
        ("vijnita", "Dolhopole (Câmpulungul Rusesc)"): "Dolhopole",
        ("vijnita", "Iablonița"): "Jablonitza",
        ("vijnita", "Lucaveț pe Siret"): "Lukawetz am Sereth",
        ("vijnita", "Marenice"): "Marenicze",
        ("vijnita", "Milie"): "Millie",
        ("vijnita", "Patraș"): "Petrasze",
        ("vijnita", "Plosca"): "Ploska",
        ("vijnita", "Podzaharici"): "Podzaharycz",
        ("vijnita", "Putila (Uscie / Gura Putilei)"): "Uscie Putilla",
        ("vijnita", "Sergie (Serghieni)"): "Sergie",
        ("vijnita", "Rivna"): "Riwna",
        ("vijnita", "Rostochi (Răstoace)"): "Rostoki",
        ("vijnita", "Stebne"): "Stebner",
        ("vijnita", "Storoneții Putilei"): "Storonetz Putilla",
        ("vijnita", "Șipotul privat"): "Schipoth am Sereth",
        ("vijnita", "Torachi"): "Toraki",
        ("vijnita", "Vijenca"): "Wizenka",
        ("zastavna", "Zastavna"): "Zastawna",
        ("zastavna", "Boianciuc"): "Bojanczuk",
        ("zastavna", "Borăuți"): "Boroutz",
        ("zastavna", "Brodoc"): "Brodok",
        ("zastavna", "Cadobești"): "Kadobestie",
        ("zastavna", "Chiseleu"): "Kisseleu",
        ("zastavna", "Crisceatec"): "Kryszczatek",
        ("zastavna", "Cincău"): "Czinkeu",
        ("zastavna", "Cuciur Mic"): "Kuczurmik",
        ("zastavna", "Culeuți"): "Kulivci",
        ("zastavna", "Doroșăuți"): "Doroschoutz",
        ("zastavna", "Horoșăuți"): "Horoschoutz",
        ("zastavna", "Iurcăuți"): "Jurkoutz",
        ("zastavna", "Luca"): "Luka",
        ("zastavna", "Mitcău"): "Mitkeu",
        ("zastavna", "Mosoriuca"): "Mossorówka",
        ("zastavna", "Ocna"): "Okna",
        ("zastavna", "Părăul Negru (Cearni Potok)"): "Czarny Potok",
        ("zastavna", "Pohorlăuți"): "Pohorloutz",
        ("zastavna", "Prelipce"): "Prelipcze",
        ("zastavna", "Repujineț"): "Repużynetz",
        ("zastavna", "Samușeni"): "Samuszyn",
        ("zastavna", "Toutri (Tăutri)"): "Toutry",
        ("zastavna", "Vasileu"): "Wassileu",
        ("zastavna", "Verbăuți"): "Werboutz",
        ("zastavna", "Verenceanca"): "Werenczanka",
        ("zastavna", "Zvineace"): "Zwiniacze",
    }
    MANUAL_MAP_1910_TO_1900[("gura_humorului", "Cașvana")] = "Keschwana"
    MANUAL_MAP_1910_TO_1900[("radauti", "Badeuț român")] = "Rumänisch Badeutz"
    MANUAL_MAP_1910_TO_1900[("radauti", "Badeuț nemțesc")] = "Deutsch Badeutz"
    MANUAL_MAP_1910_TO_1900.update({
        ("cernauti_rural", "Cuciur-Mare"): "Kuczurmare",
        ("cernauti_rural", "Lehucenii Teutului"): "Lehuczeny Teutului",
        ("cernauti_rural", "Strilețchi Cut"): "Strilecki Kut",
        ("cernauti_rural", "Zadobruvca"): "Zadobrówka",
        ("campulung", "Cârlibaba"): "Kirlibaba",
        ("campulung", "Ciumârna"): "Czumurna",
        ("campulung", "Deia"): "Dea",
        ("campulung", "Poiana Stampei"): "Pojana Stampi",
        ("cotman", "Clivești"): "Chliwestie",
        ("cotman", "Iujineț"): "Jużynetz",
        ("cotman", "Malatinești"): "Malatynetz",
        ("cotman", "Șișicăuți"): "Schischkoutz",
        ("gura_humorului", "Iaslovăț"): "Jaslowetz",
        ("gura_humorului", "Ioseffalva"): "Josefalva",
        ("gura_humorului", "Măzănești"): "Mazanajestie",
        ("gura_humorului", "Poiana Micului"): "Pojana Mikuli",
        ("radauti", "Frătăuții Vechi românești"): "Rumänisch Altfratautz",
        ("radauti", "Frătăuții Vechi nemțești"): "Deutsch Altfratautz",
        ("radauti", "Satul Mare român"): "Rumänisch Satulmare",
        ("radauti", "Satul Mare nemțesc"): "Deutsch Satulmare",
        ("radauti", "Volovăț"): "Wollowetz",
        ("siret", "Siret"): "Sereth, Seret",
        ("siret", "Botușănița"): "Botuschanitza",
        ("siret", "Cândești"): "Kindestie",
        ("siret", "Dimca"): "Dymka",
        ("siret", "Sf. Onufrei"): "Onufry",
        ("siret", "Oprișeni"): "Oprischeny",
        ("siret", "Slobozia Berlincei"): "Slobodzia Berlince",
        ("siret", "Stârcea"): "Styrcze",
        ("siret", "Tereblecea română"): "Rumänisch Tereblestie",
        ("siret", "Tereblecea nemțească"): "Deutsch Tereblestie",
        ("storojinet", "Broscăuții Noi"): "Neubroschkoutz",
        ("storojinet", "Broscăuții Vechi"): "Altbroschkoutz",
        ("storojinet", "Crasna Ilschi"): "Krasna Ilski",
        ("storojinet", "Pătrăuți pe Siret"): "Petroutz am Sereth",
        ("storojinet", "Prisăcăreni"): "Presekareny",
        ("suceava", "Buninți"): "Bunince",
        ("suceava", "Măriței"): "Meretzei",
        ("suceava", "Stroești"): "Strojestie",
        ("suceava", "Tișăuți"): "Teschoutz",
        ("suceava", "Teodorești"): "Theodorestie",
        ("vascauti", "Bărbești"): "Berbestie",
        ("vijnita", "Chiselița"): "Kisselitze",
    })

    # Expected 1900 BH mapping for disambiguating duplicate village names (like Poieni, Ostra, Stănești)
    DIST_1910_TO_1900_HINT = {
        "cernauti_rural": ["Czernowitz"],
        "campulung": ["Kimpolung"],
        "cotman": ["Kotzman"],
        "gura_humorului": ["Gurahumora"],
        "radauti": ["Radautz"],
        "siret": ["Sereth"],
        "storojinet": ["Storozynetz"],
        "suceava": ["Suczawa"],
        "vascauti": ["Wiznitz", "Storozynetz", "Kotzman"],
        "vijnita": ["Wiznitz"],
        "zastavna": ["Kotzman"],
    }

    all_bundles = list(gem_by_dcn.values())
    used_1900 = set()
    out_rows = []
    unmatched = []

    for idx, r in enumerate(ROWS_1910):
        dcode, dro, dde, nr, loc, st, fn, rom, rut, evr, ger, pol, bms, slo, ita, scr, mag, tot = r

        # Reconstruct official 1910 Austrian Umgangssprache
        if fn in TABELA_AUXILIARA:
            aux_isr, l_ger, l_bms, l_pol, l_rut, l_rom, _ = TABELA_AUXILIARA[fn]
            l_mag = mag
            l_oth = slo + ita + scr
        else:
            l_rom = rom
            l_rut = rut
            l_ger = ger + evr
            l_pol = pol
            l_bms = bms
            l_mag = mag
            l_oth = slo + ita + scr

        # Reconstruct Nistor 8-group ethnographic breakdown
        lip = LIPOVAN_COUNTS_1910.get((dcode, nr), 0)
        rut_after_lip = max(0, rut - lip)
        if (dcode, nr) in HUTSUL_LOCALITIES:
            hut = rut_after_lip
            rut_nist = 0
        else:
            hut = 0
            rut_nist = rut_after_lip

        # Match to 1900
        m1900 = None
        if dcode == "cernauti_urban":
            sub_idx = nr + 1  # 0->1 (Czernowitz), 1->2 (Horecza), 2->3 (Kaliczanka), 3->4 (Klokuczka), 4->5 (Manasteriska), 5->6 (Rosch)
            sr = suburbs_cz_1900.get(sub_idx)
            if sr:
                m1900 = {"gem": sr, "guts": []}
        else:
            hint = MANUAL_MAP_1910_TO_1900.get((dcode, loc))
            allowed_dists = DIST_1910_TO_1900_HINT[dcode]
            candidates = [b for b in all_bundles if any(ad in b["gem"]["district"] for ad in allowed_dists)]
            if hint:
                nh = norm(hint)
                for b in candidates:
                    if nh in norm(b["gem"]["name"]):
                        m1900 = b
                        break
            if not m1900:
                nloc = norm(loc.split("(")[0])
                for b in candidates:
                    parts = [norm(p) for p in b["gem"]["name"].split(",")]
                    if any(nloc == p or nloc in p or p in nloc for p in parts if len(p) >= 3):
                        m1900 = b
                        break

        if not m1900 and loc == "Prisaca (Eisenau)" and eisenau_guts:
            m1900 = {"gem": eisenau_guts[0], "guts": eisenau_guts[1:]}
        if m1900 and loc == "Gemine":
            # In 1910 Schwarzthal (Vadul Negrilesei) was counted within Gemine (Gemenea)
            for b in all_bundles:
                if "Schwarzthal" in b["gem"]["name"]:
                    m1900 = {"gem": m1900["gem"], "guts": m1900["guts"] + [b["gem"]] + b["guts"]}
                    used_1900.add((b["gem"]["district"], b["gem"]["court"], b["gem"]["nr"], b["gem"].get("sub_nr", "")))
                    break
        if not m1900:
            unmatched.append((dcode, nr, loc))
            name_1900 = ""
            dist_1900 = ""
            court_1900 = ""
            area_ha = 0
            houses_1900 = 0
            pop1900 = 0
            rom1900 = rut1900 = evr1900 = ger1900 = pol1900 = mag1900 = oth1900 = 0
            ger_lang_1900 = cze_lang_1900 = oth_lang_only_1900 = 0
            orth1900 = cath1900 = gcath1900 = rel_other_1900 = 0
            note1900 = ""
        else:
            g = m1900["gem"]
            guts = m1900["guts"]
            used_1900.add((g["district"], g["court"], g["nr"], g.get("sub_nr", "")))
            all_r = [g] + guts
            name_1900 = g["name"]
            dist_1900 = g["district"]
            court_1900 = g["court"]
            area_ha = sum(safe_int(x["area_ha"]) for x in all_r)
            houses_1900 = sum(safe_int(x["houses"]) for x in all_r)
            pop1900 = sum(safe_int(x["total"]) for x in all_r)
            rom1900 = sum(safe_int(x["lang_romanian"]) for x in all_r)
            rut1900 = sum(safe_int(x["lang_ruthenian"]) for x in all_r)
            evr1900 = sum(safe_int(x["rel_jewish"]) for x in all_r)
            ger_lang_1900 = sum(safe_int(x["lang_german"]) for x in all_r)
            ger1900 = max(0, ger_lang_1900 - evr1900)
            pol1900 = sum(safe_int(x["lang_polish"]) for x in all_r)
            mag1900 = sum(safe_int(x["lang_magyar"]) for x in all_r)
            cze_lang_1900 = sum(safe_int(x.get("lang_slovak_czech", 0)) for x in all_r)
            raw_lang_other_col = sum(safe_int(x.get("lang_other", 0)) for x in all_r)
            oth_lang_only_1900 = max(0, raw_lang_other_col - (pol1900 + mag1900 + cze_lang_1900))
            oth1900 = max(0, pop1900 - (rom1900 + rut1900 + evr1900 + ger1900 + pol1900 + mag1900))
            orth1900 = sum(safe_int(x["rel_orthodox"]) for x in all_r)
            cath1900 = sum(safe_int(x["rel_catholic"]) for x in all_r)
            rel_other_1900 = sum(safe_int(x.get("rel_other", 0)) for x in all_r)
            # Extract gk. from column or footnote if present
            gk_col = sum(safe_int(x.get("rel_greek_catholic", 0)) for x in all_r)
            gk_sum = 0
            for x in all_r:
                for m_gk in re.findall(r"(\d+)\s*gk\.", x["note"]):
                    gk_sum += int(m_gk)
            gcath1900 = gk_col if gk_col > 0 else gk_sum
            note1900 = g["note"]

        out_rows.append({
            "id": f"{dcode}_{nr:02d}",
            "district_code": dcode,
            "district_ro": dro,
            "district_de": dde,
            "nr": nr,
            "name_ro": loc,
            "name_1900_trilingual": name_1900,
            "status": st,
            "total_1910": tot,
            # Nistor 1910 8 ethnographic categories (+ altii)
            "nistor_romani": rom,
            "nistor_ruteni": rut_nist,
            "nistor_hutani": hut,
            "nistor_evrei": evr,
            "nistor_germani": ger,
            "nistor_poloni": pol,
            "nistor_maghiari": mag,
            "nistor_lipoveni": lip,
            "nistor_altii": bms + slo + ita + scr,
            # Torouțiu 1910 exact table columns
            "tor_romani": rom,
            "tor_ruteni": rut,
            "tor_evrei": evr,
            "tor_germani": ger,
            "tor_poloni": pol,
            "tor_boemi_moravi_slovaci": bms,
            "tor_sloveni": slo,
            "tor_italieni": ita,
            "tor_sarbo_croati": scr,
            "tor_maghiari": mag,
            # Official Austrian 1910 Umgangssprache
            "lang1910_romanian": l_rom,
            "lang1910_ruthenian": l_rut,
            "lang1910_german": l_ger,
            "lang1910_polish": l_pol,
            "lang1910_bms": l_bms,
            "lang1910_magyar": l_mag,
            "lang1910_other": l_oth,
            # Linked 1900 census (Gemeinde + Gutsgebiet)
            "district_1900": dist_1900,
            "court_1900": court_1900,
            "area_ha": area_ha,
            "houses_1900": houses_1900,
            "total_1900": pop1900,
            "romani_1900": rom1900,
            "ruteni_1900": rut1900,
            "evrei_1900": evr1900,
            "germani_1900": ger1900,
            "poloni_1900": pol1900,
            "maghiari_1900": mag1900,
            "altii_1900": oth1900,
            # Official Austrian 1900 Umgangssprache (100% primary Gemeindelexikon!)
            "lang1900_romanian": rom1900,
            "lang1900_ruthenian": rut1900,
            "lang1900_german": ger_lang_1900,
            "lang1900_polish": pol1900,
            "lang1900_magyar": mag1900,
            "lang1900_bms": cze_lang_1900,
            "lang1900_other": oth_lang_only_1900,
            "rel1900_orthodox": orth1900,
            "rel1900_catholic_all": cath1900,
            "rel1900_greek_catholic": gcath1900,
            "rel1900_other_col": rel_other_1900,
            "note_1900": note1900,
        })

    print(f"Unmatched 1910 -> 1900 rows: {len(unmatched)}")
    for u in unmatched:
        print("  UNMATCHED:", u)

    unused_1900 = [b["gem"]["name"] + f" ({b['gem']['district']} / pop={b['gem']['total']})"
                   for k, b in gem_by_dcn.items()
                   if (b["gem"]["district"], b["gem"]["court"], b["gem"]["nr"], b["gem"].get("sub_nr", "")) not in used_1900]
    print(f"Unused 1900 Gemeinden: {len(unused_1900)}")
    for u in unused_1900:
        print("  UNUSED 1900:", u)

    # Save CSV
    csv_path = "data/bukovina-1910.csv"
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(out_rows[0].keys()))
        w.writeheader()
        w.writerows(out_rows)
    print(f"Wrote {len(out_rows)} rows to {csv_path}")


if __name__ == "__main__":
    build()
