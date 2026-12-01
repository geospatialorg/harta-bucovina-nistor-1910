#!/usr/bin/env python3
"""
Links all 8 historical Bukovina censuses (1869, 1880, 1890, 1900, 1910, 1919, 1930, 1941)
onto the 341 canonical localities of Ion I. Nistor's 1910 Ethnographic Map of Bukovina,
with 100% population and building conservation across both Duchy-territory communes and
interwar county border transfers (1925–1941).

Outputs:
  - `data/bukovina-longitudinal-1869-1941.csv` (341 rows x 8-census longitudinal series)
"""

import csv
import re
import unicodedata

from build_1910_census import HUTSUL_LOCALITIES
from build_longitudinal_1869_1910 import match_year_to_1910, sint


def norm_ro(s):
    s = (s or "").replace("ł", "l").replace("Ł", "L").replace("ß", "ss")
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    s = re.sub(r"\(.*?\)", " ", s)
    for p in ("orasul ", "municipiul ", "suburbana ", "comuna ", "targul "):
        if s.startswith(p):
            s = s[len(p):]
    s = (
        s.replace("homor", "humor")
        .replace("cosmeni", "cozmeni")
        .replace("vascautii", "vascauti")
        .replace("verbautii", "verbauti")
        .replace("horosauti", "horosauti")
        .replace("manastioara", "manastioara")
        .replace("siubranet", "subranet")
        .replace("momornita", "mamornita")
        .replace("lentestii", "lentestii")
        .replace("marinice", "marenice")
        .replace("zahari", "zahari")
    )
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


COUNTY_NAME_TO_CODE = {
    "Câmpulung": "campulung",
    "Cernăuți": "cernauti",
    "Rădăuți": "radauti",
    "Storojineț": "storojinet",
    "Suceava": "suceava",
}

INTERWAR_COUNTY_NAMES = {
    "campulung": ("Județul Câmpulung", "Kreis Kimpolung"),
    "cernauti": ("Județul Cernăuți", "Kreis Czernowitz"),
    "radauti": ("Județul Rădăuți", "Kreis Radautz"),
    "storojinet": ("Județul Storojineț", "Kreis Storożynetz"),
    "suceava": ("Județul Suceava", "Kreis Suczawa"),
}

# Geographical surrounding plasa for urban/suburban units (used for contiguous subdistrict_interwar boundaries)
URBAN_GEO_PLASA_1930 = {
    ("Câmpulung", "Orașul Câmpulungul (Moldovenesc)"): "Moldovei",
    ("Câmpulung", "Orașul Vama"): "Moldovei",
    ("Câmpulung", "Orașul Gura-Homorului"): "Homorului",
    ("Câmpulung", "Orașul Vatra-Dornei"): "Dornei",
    ("Cernăuți", "Municipiul Cernăuți"): "Cosminului",
    ("Cernăuți", "Orașul Cozmeni"): "Șipenițului",
    ("Cernăuți", "Orașul Sadagura"): "Prutului",
    ("Cernăuți", "Suburbana Jucica-Nouă"): "Prutului",
    ("Cernăuți", "Suburbana Rohozna"): "Prutului",
    ("Cernăuți", "Suburbana Șerăuții-de-Jos"): "Prutului",
    ("Cernăuți", "Orașul Zastavna"): "Nistrului",
    ("Rădăuți", "Orașul Rădăuți"): "Ștefan-Vodă",
    ("Rădăuți", "Orașul Siret"): "Siret",
    ("Rădăuți", "Suburbana Mănăstioara"): "Siret",
    ("Rădăuți", "Suburbana Vășcăuți"): "Siret",
    ("Storojineț", "Orașul Storojineț"): "Flondoreni",
    ("Storojineț", "Orașul Vășcăuți-pe-Ceremuș"): "Ceremușului",
    ("Storojineț", "Orașul Vijnița"): "Răstoacelor",
    ("Suceava", "Orașul Suceava"): "Dragomirna",
    ("Suceava", "Suburbana Ipotești"): "Dragomirna",
    ("Suceava", "Suburbana Lisaura"): "Dragomirna",
    ("Suceava", "Suburbana Scheia"): "Dragomirna",
    ("Suceava", "Suburbana Sft. Ilie"): "Dragomirna",
    ("Suceava", "Orașul Solca"): "Arbore",
}

# Interwar county & geographical plasa for the 12 Nistor units merged/transferred in 1930
MERGED_META_1930 = {
    "cernauti_urban_01": ("cernauti", "Cosminului", "merged_in_cernauti_municipiu", "Horecea (mun. Cernăuți)"),
    "cernauti_urban_02": ("cernauti", "Cosminului", "merged_in_cernauti_municipiu", "Caliceanca (mun. Cernăuți)"),
    "cernauti_urban_03": ("cernauti", "Cosminului", "merged_in_cernauti_municipiu", "Clocucica (mun. Cernăuți)"),
    "cernauti_urban_04": ("cernauti", "Cosminului", "merged_in_cernauti_municipiu", "Mănăsteriștea (mun. Cernăuți)"),
    "cernauti_urban_05": ("cernauti", "Cosminului", "merged_in_cernauti_municipiu", "Roșa (mun. Cernăuți)"),
    "cernauti_rural_19": ("cernauti", "Cosminului", "merged_in_cernauti_municipiu", "Horecea-Mănăstire (mun. Cernăuți)"),
    "campulung_19": ("campulung", "Moldovei", "merged_in_vama", "Prisaca (orașul Vama)"),
    "radauti_03": ("radauti", "Ștefan-Vodă", "merged_in_badeuti", "Bădeuții-Noui (la Bădeuți)"),
    "radauti_19": ("radauti", "Ștefan-Vodă", "merged_in_satu_mare", "Satu-Mare-Nou (la Satu-Mare)"),
    "siret_04": ("radauti", "Siret", "merged_in_manastioara", "Băncești (la Mănăstioara)"),
    "suceava_03": ("suceava", "Dragomirna", "transferred_to_jud_baia_1925", "Bunești (jud. Baia)"),
    "vascauti_06": ("storojinet", "Ceremușului", "merged_in_vascauti_oras", "Ceartoria (orașul Vășcăuți)"),
}

MERGED_STATUS_1941 = {
    "cernauti_urban_01": "merged_in_cernauti_municipiu",
    "cernauti_urban_02": "merged_in_cernauti_municipiu",
    "cernauti_urban_03": "merged_in_cernauti_municipiu",
    "cernauti_urban_04": "merged_in_cernauti_municipiu",
    "cernauti_urban_05": "merged_in_cernauti_municipiu",
    "cernauti_rural_18": "merged_in_lentesti_1941",
    "cernauti_rural_19": "merged_in_cernauti_municipiu",
    "campulung_19": "merged_in_vama",
    "gura_humorului_04": "merged_in_gura_humorului_1941",
    "radauti_03": "merged_in_badeuti",
    "siret_04": "merged_in_musenita_1941",
    "siret_35": "merged_in_tereblecea_1941",
    "suceava_03": "transferred_to_jud_baia_1925",
    "suceava_04": "merged_in_mihoveni_1941",
    "suceava_17": "merged_in_itcani_1941",
    "vascauti_06": "merged_in_vascauti_oras",
}

NON_DUCHY_30_KEYS = {
    ("Câmpulung", "Cârlibaba-Nouă"),
    ("Câmpulung", "Coșna"),
    ("Câmpulung", "Dârmoxa"),
    ("Câmpulung", "Glodul"),
    ("Câmpulung", "Neagra-Șarului"),
    ("Câmpulung", "Panaci"),
    ("Câmpulung", "Păltiniș"),
    ("Câmpulung", "Sărișor"),
    ("Câmpulung", "Șar"),
    ("Cernăuți", "Revcăuți"),          # Plasa Cosminului (893), former jud. Hotin (Basarabia)
    ("Rădăuți", "Suburbana Verpolea"), # Former jud. Dorohoi (514)
    ("Suceava", "Burdujeni"),          # Former jud. Botoșani (4,706)
    ("Suceava", "Mitocel"),            # Former jud. Botoșani (130)
}

NON_DUCHY_41_KEYS = {
    ("Câmpulung", "Dârmoxa"),
    ("Câmpulung", "Glodul"),
    ("Câmpulung", "Neagra"),
    ("Câmpulung", "Panaci"),
    ("Câmpulung", "Păltiniș"),
    ("Câmpulung", "Sărișor"),
    ("Câmpulung", "Șarul"),
    ("Cernăuți", "Revcăuți"),          # 906, former jud. Hotin (Basarabia)
    ("Suceava", "Adâncata"),           # 2,197, former jud. Dorohoi (Moldova)
    ("Suceava", "Burdujeni"),          # 5,347, former jud. Botoșani (Moldova)
    ("Suceava", "Mitocaș"),            # 800, former jud. Dorohoi (Moldova)
}

MAP_1930 = {
    "cernauti_urban_00": [("Cernăuți", "Municipiul Cernăuți")],
    "cernauti_rural_01": [("Cernăuți", "Bila")],
    "cernauti_rural_02": [("Cernăuți", "Boian"), ("Cernăuți", "Hlinița-pe-Prut")],
    "cernauti_rural_03": [("Cernăuți", "Buda")],
    "cernauti_rural_04": [("Cernăuți", "Camena")],
    "cernauti_rural_05": [("Cernăuți", "Ceahor")],
    "cernauti_rural_06": [("Cernăuți", "Cernauca")],
    "cernauti_rural_07": [("Storojineț", "Dumbrava-Roșie")],
    "cernauti_rural_08": [("Cernăuți", "Corovia")],
    "cernauti_rural_09": [("Cernăuți", "Cotul-Bainschi")],
    "cernauti_rural_10": [("Cernăuți", "Cotul-Ostriței")],
    "cernauti_rural_11": [("Cernăuți", "Cuciurul-Mare")],
    "cernauti_rural_12": [("Cernăuți", "Dobronăuți")],
    "cernauti_rural_13": [("Cernăuți", "Gogolina")],
    "cernauti_rural_14": [("Cernăuți", "Suburbana Jucica-Nouă")],
    "cernauti_rural_15": [("Cernăuți", "Jucica-Veche")],
    "cernauti_rural_16": [("Cernăuți", "Lehăcenii-Tăutului")],
    "cernauti_rural_17": [("Cernăuți", "Lențeștii-de-Sus")],  # Privat-Lenkoutz = Lențeștii de Sus (1919 Nomenclatura #232)
    "cernauti_rural_18": [("Cernăuți", "Lențeștii-de-Jos")],  # Cameral-Lenkoutz = Lențeștii de Jos (1919 Nomenclatura #41)
    "cernauti_rural_20": [("Cernăuți", "Lucavița")],
    "cernauti_rural_21": [("Cernăuți", "Mahala")],
    "cernauti_rural_22": [("Cernăuți", "Mămăeștii-Noui")],
    "cernauti_rural_23": [("Cernăuți", "Mămăeștii-Vechi")],
    "cernauti_rural_24": [("Cernăuți", "Mamornița")],
    "cernauti_rural_25": [("Cernăuți", "Mihalcea")],
    "cernauti_rural_26": [("Cernăuți", "Plaiul-Cosminului"), ("Cernăuți", "Valea-Cosminului")],
    "cernauti_rural_27": [("Cernăuți", "Seliștea")],
    "cernauti_rural_28": [("Cernăuți", "Ostrița")],
    "cernauti_rural_29": [("Cernăuți", "Rarancea")],
    "cernauti_rural_30": [("Cernăuți", "Slobozia-Rarancea")],
    "cernauti_rural_31": [("Cernăuți", "Revna-pe-Prut"), ("Cernăuți", "Bordei")],
    "cernauti_rural_32": [("Cernăuți", "Suburbana Rohozna")],
    "cernauti_rural_33": [("Cernăuți", "Orașul Sadagura")],
    "cernauti_rural_34": [("Cernăuți", "Suburbana Șerăuții-de-Jos")],
    "cernauti_rural_35": [("Cernăuți", "Șerăuții-de-Sus")],
    "cernauti_rural_36": [("Cernăuți", "Șubraneți")],
    "cernauti_rural_37": [("Cernăuți", "Cotul-Vânători")],
    "cernauti_rural_38": [("Cernăuți", "Toporăuți")],
    "cernauti_rural_39": [("Cernăuți", "Țureni")],
    "cernauti_rural_40": [("Cernăuți", "Vaslăuți")],
    "cernauti_rural_41": [("Cernăuți", "Voloca-pe-Derelui")],
    "cernauti_rural_42": [("Cernăuți", "Zadobreni")],

    "campulung_00": [("Câmpulung", "Orașul Câmpulungul (Moldovenesc)")],
    "campulung_01": [("Câmpulung", "Argel")],
    "campulung_02": [("Câmpulung", "Breaza"), ("Câmpulung", "Benia-Porșescul")],
    "campulung_03": [("Câmpulung", "Bucșoaia")],
    "campulung_04": [("Câmpulung", "Cârlibaba")],
    "campulung_05": [("Câmpulung", "Ciocănești")],
    "campulung_06": [("Câmpulung", "Ciumârna")],
    "campulung_07": [("Câmpulung", "Deia")],
    "campulung_08": [("Câmpulung", "Dorna-Candrenilor"), ("Câmpulung", "Poiana-Negrii")],
    "campulung_09": [("Câmpulung", "Dorotea")],
    "campulung_10": [("Câmpulung", "Frasin")],
    "campulung_11": [("Câmpulung", "Frumosul")],
    "campulung_12": [("Câmpulung", "Fundul-Moldovei")],
    "campulung_13": [("Câmpulung", "Gemenea"), ("Câmpulung", "Vadul-Negrilesei")],
    "campulung_14": [("Câmpulung", "Iacobeni")],
    "campulung_15": [("Câmpulung", "Negrileasa")],
    "campulung_16": [("Câmpulung", "Ostra")],
    "campulung_17": [("Câmpulung", "Poiana-Stampii"), ("Câmpulung", "Pilugeni"), ("Câmpulung", "Runcu")],
    "campulung_18": [("Câmpulung", "Pojorâta")],
    "campulung_20": [("Câmpulung", "Moldovița")],
    "campulung_21": [("Câmpulung", "Valea-Boului")],
    "campulung_22": [("Câmpulung", "Sadova")],
    "campulung_23": [("Câmpulung", "Slătioara")],
    "campulung_24": [("Câmpulung", "Stulpicani")],
    "campulung_25": [("Câmpulung", "Valea-Putnei")],
    "campulung_26": [("Câmpulung", "Orașul Vama")],
    "campulung_27": [("Câmpulung", "Orașul Vatra-Dornei")],
    "campulung_28": [("Câmpulung", "Vatra-Moldoviței")],

    "cotman_00": [("Cernăuți", "Orașul Cozmeni")],
    "cotman_01": [("Cernăuți", "Berhomet-pe-Prut")],
    "cotman_02": [("Cernăuți", "Clivești")],
    "cotman_03": [("Cernăuți", "Clivodin")],
    "cotman_04": [("Cernăuți", "Davidești")],
    "cotman_05": [("Cernăuți", "Dubăuți")],
    "cotman_06": [("Cernăuți", "Gavrilești")],
    "cotman_07": [("Cernăuți", "Iujineți")],
    "cotman_08": [("Cernăuți", "Ivancăuți")],
    "cotman_09": [("Cernăuți", "Lașchiuca")],
    "cotman_10": [("Cernăuți", "Lujeni")],
    "cotman_11": [("Cernăuți", "Malatineți")],
    "cotman_12": [("Cernăuți", "Nepolocăuți")],
    "cotman_13": [("Cernăuți", "Orășeni")],
    "cotman_14": [("Cernăuți", "Oșehlib")],
    "cotman_15": [("Cernăuți", "Piedecăuți"), ("Cernăuți", "Clocucica")],
    "cotman_16": [("Cernăuți", "Revăcăuți")],
    "cotman_17": [("Cernăuți", "Șișcăuți")],
    "cotman_18": [("Cernăuți", "Stăuceni")],
    "cotman_19": [("Cernăuți", "Șipeniți")],
    "cotman_20": [("Cernăuți", "Suhoverca")],
    "cotman_21": [("Cernăuți", "Valeva")],
    "cotman_22": [("Cernăuți", "Vintileanca")],
    "cotman_23": [("Storojineț", "Zeleneu")],

    "gura_humorului_00": [("Câmpulung", "Orașul Gura-Homorului")],
    "gura_humorului_01": [("Suceava", "Arbore")],
    "gura_humorului_02": [("Suceava", "Baiașești"), ("Suceava", "Stănilești")],
    "gura_humorului_03": [("Suceava", "Berchișești")],
    "gura_humorului_04": [("Câmpulung", "Boureni")],
    "gura_humorului_05": [("Suceava", "Botoșana")],
    "gura_humorului_06": [("Suceava", "Brăești")],
    "gura_humorului_07": [("Suceava", "Brașca")],
    "gura_humorului_08": [("Suceava", "Cacica")],
    "gura_humorului_09": [("Câmpulung", "Capu-Câmpului")],
    "gura_humorului_10": [("Câmpulung", "Capu-Codrului"), ("Câmpulung", "Păltinoasa")],
    "gura_humorului_11": [("Suceava", "Cajvana")],
    "gura_humorului_12": [("Suceava", "Clit")],
    "gura_humorului_13": [("Suceava", "Corlata")],
    "gura_humorului_14": [("Suceava", "Dealul-Ederii")],
    "gura_humorului_15": [("Suceava", "Drăgoești")],
    "gura_humorului_16": [("Suceava", "Iaslovăț")],
    "gura_humorului_17": [("Suceava", "Ilișești")],
    "gura_humorului_18": [("Suceava", "Vorniceni")],
    "gura_humorului_19": [("Suceava", "Lucăcești")],
    "gura_humorului_20": [("Câmpulung", "Mănăstirea-Homorului")],
    "gura_humorului_21": [("Suceava", "Măzănăești")],
    "gura_humorului_22": [("Suceava", "Pârteștii-de-Jos")],
    "gura_humorului_23": [("Suceava", "Pârteștii-de-Sus")],
    "gura_humorului_24": [("Câmpulung", "Pleșa")],
    "gura_humorului_25": [("Câmpulung", "Poiana-Micului")],
    "gura_humorului_26": [("Suceava", "Poeni-pe-Solca")],
    "gura_humorului_27": [("Suceava", "Orașul Solca")],
    "gura_humorului_28": [("Suceava", "Solonețul-Nou")],
    "gura_humorului_29": [("Suceava", "Stupca")],
    "gura_humorului_30": [("Câmpulung", "Valea-Seacă"), ("Câmpulung", "Miron")],
    "gura_humorului_31": [("Câmpulung", "Voroneț")],

    "radauti_00": [("Rădăuți", "Orașul Rădăuți")],
    "radauti_01": [("Rădăuți", "Măneuți")],
    "radauti_02": [("Rădăuți", "Bădeuți")],
    "radauti_04": [("Rădăuți", "Bilca")],
    "radauti_05": [("Rădăuți", "Burla")],
    "radauti_06": [("Rădăuți", "Gura-Putnei")],
    "radauti_07": [("Rădăuți", "Costișa")],
    "radauti_08": [("Rădăuți", "Frătăuții-Noui")],
    "radauti_09": [("Rădăuți", "Frătăuții-Vechi"), ("Rădăuți", "Hurjuieni")],
    "radauti_10": [("Rădăuți", "Frătăuții-pe-Suceava")],
    "radauti_11": [("Rădăuți", "Voevodeasa")],
    "radauti_12": [("Rădăuți", "Gălănești")],
    "radauti_13": [("Rădăuți", "Horodnicul-de-Jos")],
    "radauti_14": [("Rădăuți", "Horodnicul-de-Sus")],
    "radauti_15": [("Rădăuți", "Marginea")],
    "radauti_16": [("Rădăuți", "Mileșăuți")],
    "radauti_17": [("Rădăuți", "Putna")],
    "radauti_18": [("Rădăuți", "Satu-Mare")],
    "radauti_20": [("Rădăuți", "Seletin"), ("Rădăuți", "Brodina"), ("Rădăuți", "Năsipitul")],
    "radauti_21": [("Rădăuți", "Straja")],
    "radauti_22": [("Rădăuți", "Sucevița")],
    "radauti_23": [("Rădăuți", "Șipotele-Sucevei"), ("Câmpulung", "Moldova-Sulița")],
    "radauti_24": [("Rădăuți", "Vicovul-de-Jos")],
    "radauti_25": [("Rădăuți", "Vicovul-de-Sus")],
    "radauti_26": [("Rădăuți", "Voitinel")],
    "radauti_27": [("Rădăuți", "Volovăț")],

    "siret_00": [("Rădăuți", "Orașul Siret")],
    "siret_01": [("Rădăuți", "Băhrinești")],
    "siret_02": [("Rădăuți", "Baineț")],
    "siret_03": [("Rădăuți", "Bălcăuți")],
    "siret_05": [("Rădăuți", "Botușanița")],
    "siret_06": [("Rădăuți", "Calafindești")],
    "siret_07": [("Storojineț", "Petriceni")],
    "siret_08": [("Rădăuți", "Cândești")],
    "siret_09": [("Rădăuți", "Cerepcăuți")],
    "siret_10": [("Rădăuți", "Climăuți")],
    "siret_11": [("Storojineț", "Trestiana")],
    "siret_12": [("Rădăuți", "Fântâna-Albă")],
    "siret_13": [("Rădăuți", "Gărbăuți")],
    "siret_14": [("Rădăuți", "Grănicești")],
    "siret_15": [("Rădăuți", "Gropeni")],
    "siret_16": [("Rădăuți", "Dornești")],
    "siret_17": [("Storojineț", "Adâncata")],
    "siret_18": [("Storojineț", "Mihuceni")],
    "siret_19": [("Rădăuți", "Mușenița")],
    "siret_20": [("Rădăuți", "Negostina")],
    "siret_21": [("Rădăuți", "Suburbana Mănăstioara")],
    "siret_22": [("Rădăuți", "Oprișeni")],
    "siret_23": [("Rădăuți", "Poieni")],
    "siret_24": [("Cernăuți", "Prevoroche")],
    "siret_25": [("Rădăuți", "Rogojești")],
    "siret_26": [("Rădăuți", "Sinăuții-de-Jos")],
    "siret_27": [("Rădăuți", "Sinăuții-de-Sus")],
    "siret_28": [("Rădăuți", "Slobozia-Berlințelor")],
    "siret_29": [("Rădăuți", "Stăneștii-de-Jos")],
    "siret_30": [("Rădăuți", "Stăneștii-de-Sus")],
    "siret_31": [("Rădăuți", "Stârcea")],
    "siret_32": [("Suceava", "Șerbăuți")],
    "siret_33": [("Cernăuți", "Tărășeni")],
    "siret_34": [("Rădăuți", "Tereblecea")],
    "siret_35": [("Rădăuți", "Tereblecea-Nouă")],
    "siret_36": [("Rădăuți", "Țibeni")],
    "siret_37": [("Rădăuți", "Suburbana Vășcăuți")],
    "siret_38": [("Rădăuți", "Volcineț")],

    "storojinet_00": [("Storojineț", "Orașul Storojineț")],
    "storojinet_01": [("Storojineț", "Mesteceni")],
    "storojinet_02": [("Storojineț", "Banila-pe-Siret")],
    "storojinet_03": [("Storojineț", "Bobești")],
    "storojinet_04": [("Storojineț", "Broscăuții-Noui")],
    "storojinet_05": [("Storojineț", "Broscăuții-Vechi")],
    "storojinet_06": [("Storojineț", "Budeniț")],
    "storojinet_07": [("Storojineț", "Carapciu-pe-Siret")],
    "storojinet_08": [("Storojineț", "Cireș")],
    "storojinet_09": [("Storojineț", "Ciudeiu")],
    "storojinet_10": [("Storojineț", "Comărești")],
    "storojinet_11": [("Storojineț", "Corcești")],
    "storojinet_12": [("Storojineț", "Crasna-Ilschi")],
    "storojinet_13": [("Storojineț", "Crasna Putnei")],
    "storojinet_14": [("Storojineț", "Cupca")],
    "storojinet_15": [("Storojineț", "Davideni")],
    "storojinet_16": [("Storojineț", "Crăsnișoara-Nouă")],
    "storojinet_17": [("Storojineț", "Crăsnișoara-Veche")],
    "storojinet_18": [("Storojineț", "Igești")],
    "storojinet_19": [("Storojineț", "Iordănești")],
    "storojinet_20": [("Storojineț", "Jadova"), ("Storojineț", "Jadova-Nouă")],
    "storojinet_21": [("Storojineț", "Panca")],
    "storojinet_22": [("Storojineț", "Pătrăuții-de-Jos"), ("Storojineț", "Pătrăuții-de-Sus")],
    "storojinet_23": [("Storojineț", "Prisăcăreni")],
    "storojinet_24": [("Storojineț", "Ropcea")],
    "storojinet_25": [("Storojineț", "Slobozia-Comăreștilor")],
    "storojinet_26": [("Storojineț", "Suceveni")],

    "suceava_00": [("Suceava", "Orașul Suceava")],
    "suceava_01": [("Suceava", "Bălăceana")],
    "suceava_02": [("Suceava", "Bosanci")],
    "suceava_04": [("Suceava", "Buninți")],
    "suceava_05": [("Suceava", "Călinești-Cuparencu")],
    "suceava_06": [("Suceava", "Călinești-Ienache")],
    "suceava_07": [("Suceava", "Chilișeni")],
    "suceava_08": [("Suceava", "Comănești")],
    "suceava_09": [("Suceava", "Costâna")],
    "suceava_10": [("Suceava", "Danila")],
    "suceava_11": [("Suceava", "Găureni")],
    "suceava_12": [("Suceava", "Dărmănești")],
    "suceava_13": [("Suceava", "Iacobești")],
    "suceava_14": [("Suceava", "Suburbana Sft. Ilie")],
    "suceava_15": [("Suceava", "Suburbana Ipotești")],
    "suceava_16": [("Suceava", "Ițcani-Gară")],
    "suceava_17": [("Suceava", "Ițcanii-Noui")],
    "suceava_18": [("Suceava", "Lipoveni")],
    "suceava_19": [("Suceava", "Suburbana Lisaura")],
    "suceava_20": [("Suceava", "Liteni")],
    "suceava_21": [("Suceava", "Liuzii-Homorului")],
    "suceava_22": [("Suceava", "Mărăței")],
    "suceava_23": [("Suceava", "Mihoveni")],
    "suceava_24": [("Suceava", "Mitocul-Dragomirnei")],
    "suceava_25": [("Suceava", "Părhăuți")],
    "suceava_26": [("Suceava", "Pătrăuții-Sucevei")],
    "suceava_27": [("Suceava", "Răușeni")],
    "suceava_28": [("Suceava", "Românești")],
    "suceava_29": [("Suceava", "Rușii-Mânăstioara")],
    "suceava_30": [("Suceava", "Plăvălar")],
    "suceava_31": [("Suceava", "Poeni-pe-Suceava")],
    "suceava_32": [("Suceava", "Securiceni")],
    "suceava_33": [("Suceava", "Suburbana Scheia")],
    "suceava_34": [("Suceava", "Slobozia-Pruncului")],
    "suceava_35": [("Suceava", "Soloneț")],
    "suceava_36": [("Suceava", "Stroești")],
    "suceava_37": [("Suceava", "Tisăuți")],
    "suceava_38": [("Suceava", "Teodorești")],
    "suceava_39": [("Suceava", "Uidești")],
    "suceava_40": [("Suceava", "Zăhărești")],

    "vascauti_00": [("Storojineț", "Orașul Vășcăuți-pe-Ceremuș")],
    "vascauti_01": [("Storojineț", "Bărbești")],
    "vascauti_02": [("Storojineț", "Banila-pe-Ceremuș")],
    "vascauti_03": [("Storojineț", "Căbești")],
    "vascauti_04": [("Storojineț", "Călinești")],
    "vascauti_05": [("Storojineț", "Carapciu-pe-Ceremuș")],
    "vascauti_07": [("Storojineț", "Costești")],
    "vascauti_08": [("Storojineț", "Drăcineț")],
    "vascauti_09": [("Storojineț", "Hlinița")],
    "vascauti_10": [("Storojineț", "Mălinești-pe-Ceremuș")],
    "vascauti_11": [("Storojineț", "Slobozia-Banilei")],
    "vascauti_12": [("Storojineț", "Stăneștii-de-Jos-pe-Ceremuș")],
    "vascauti_13": [("Storojineț", "Stăneștii-de-Sus-pe-Ceremuș")],
    "vascauti_14": [("Storojineț", "Vilaucea")],
    "vascauti_15": [("Storojineț", "Voloca")],
    "vascauti_16": [("Storojineț", "Zamostea")],

    "vijnita_00": [("Storojineț", "Orașul Vijnița")],
    "vijnita_01": [("Storojineț", "Bahna")],
    "vijnita_02": [("Storojineț", "Berhomete-pe-Siret"), ("Storojineț", "Catrineni"), ("Storojineț", "Cireșel")],
    "vijnita_03": [("Storojineț", "Ciornohuzi")],
    "vijnita_04": [("Rădăuți", "Chiselițeni")],
    "vijnita_05": [("Rădăuți", "Coniatin")],
    "vijnita_06": [("Rădăuți", "Dihtineț")],
    "vijnita_07": [("Rădăuți", "Câmpulung-pe-Ceremuș")],
    "vijnita_08": [("Rădăuți", "Iablonița")],
    "vijnita_09": [("Storojineț", "Ispas")],
    "vijnita_10": [("Storojineț", "Lucavățul-de-Jos"), ("Storojineț", "Lucavățul-de-Sus")],
    "vijnita_11": [("Storojineț", "Măreniceni")],
    "vijnita_12": [("Storojineț", "Mega")],
    "vijnita_13": [("Storojineț", "Mihova")],
    "vijnita_14": [("Storojineț", "Milie")],
    "vijnita_15": [("Storojineț", "Pătrășeni")],
    "vijnita_16": [("Rădăuți", "Plosca")],
    "vijnita_17": [("Storojineț", "Zahariceni")],
    "vijnita_18": [("Rădăuți", "Gura-Putilei")],
    "vijnita_19": [("Rădăuți", "Sârghieni")],
    "vijnita_20": [("Storojineț", "Revna-pe-Ceremuș")],
    "vijnita_21": [("Storojineț", "Răstoace")],
    "vijnita_22": [("Rădăuți", "Sălășeni")],
    "vijnita_23": [("Rădăuți", "Putila")],
    "vijnita_24": [("Storojineț", "Șipotele-pe-Siret")],
    "vijnita_25": [("Rădăuți", "Torăceni")],
    "vijnita_26": [("Storojineț", "Vijnicioara")],

    "zastavna_00": [("Cernăuți", "Orașul Zastavna")],
    "zastavna_01": [("Cernăuți", "Babin")],
    "zastavna_02": [("Cernăuți", "Boianceni")],
    "zastavna_03": [("Cernăuți", "Borăuți")],
    "zastavna_04": [("Cernăuți", "Vadul-Nistrului")],
    "zastavna_05": [("Cernăuți", "Cadobești")],
    "zastavna_06": [("Cernăuți", "Chisălău")],
    "zastavna_07": [("Cernăuți", "Crișceatec")],
    "zastavna_08": [("Cernăuți", "Cincău")],
    "zastavna_09": [("Cernăuți", "Cuciurul-Mic")],
    "zastavna_10": [("Cernăuți", "Culeuți")],
    "zastavna_11": [("Cernăuți", "Doroșăuți")],
    "zastavna_12": [("Cernăuți", "Horoșăuți")],
    "zastavna_13": [("Cernăuți", "Iurcăuți")],
    "zastavna_14": [("Cernăuți", "Luca")],
    "zastavna_15": [("Cernăuți", "Mitcău")],
    "zastavna_16": [("Cernăuți", "Mosoreni")],
    "zastavna_17": [("Cernăuți", "Ocna")],
    "zastavna_18": [("Cernăuți", "Onut")],
    "zastavna_19": [("Cernăuți", "Pârâul-Negru")],
    "zastavna_20": [("Cernăuți", "Pohorlăuți")],
    "zastavna_21": [("Cernăuți", "Prelipcea")],
    "zastavna_22": [("Cernăuți", "Răpujineți")],
    "zastavna_23": [("Cernăuți", "Samușeni")],
    "zastavna_24": [("Cernăuți", "Tăuteni")],
    "zastavna_25": [("Cernăuți", "Vasilău")],
    "zastavna_26": [("Cernăuți", "Verbăuți")],
    "zastavna_27": [("Cernăuți", "Vrânceni")],
    "zastavna_28": [("Cernăuți", "Zviniace"), ("Cernăuți", "Costrijeni")],
}

MAP_1941 = {
    "cernauti_urban_00": [("Cernăuți", "Cernăuți (capitala)")],
    "cernauti_rural_01": [("Cernăuți", "Bila")],
    "cernauti_rural_02": [("Cernăuți", "Boian")],
    "cernauti_rural_03": [("Cernăuți", "Buda")],
    "cernauti_rural_04": [("Cernăuți", "Camena")],
    "cernauti_rural_05": [("Cernăuți", "Ceahor")],
    "cernauti_rural_06": [("Cernăuți", "Cernauca")],
    "cernauti_rural_07": [("Storojineț", "Dumbrava-Roșie")],
    "cernauti_rural_08": [("Cernăuți", "Corovia")],
    "cernauti_rural_09": [("Cernăuți", "Cotul-Bainschi (Cotul Bainețului)")],
    "cernauti_rural_10": [("Cernăuți", "Cotul-Ostriței")],
    "cernauti_rural_11": [("Cernăuți", "Cuciurul-Mare")],
    "cernauti_rural_12": [("Cernăuți", "Dobronăuți")],
    "cernauti_rural_13": [("Cernăuți", "Gogolina")],
    "cernauti_rural_14": [("Cernăuți", "Jucica-Nouă")],
    "cernauti_rural_15": [("Cernăuți", "Jucica-Veche")],
    "cernauti_rural_16": [("Cernăuți", "Lehăcenii-Tăutului")],
    "cernauti_rural_17": [("Cernăuți", "Lențești")],
    "cernauti_rural_20": [("Cernăuți", "Lucavița")],
    "cernauti_rural_21": [("Cernăuți", "Mahala")],
    "cernauti_rural_22": [("Cernăuți", "Mămăieștii-Noui")],
    "cernauti_rural_23": [("Cernăuți", "Mămăieștii-Vechi")],
    "cernauti_rural_24": [("Cernăuți", "Mamornița")],
    "cernauti_rural_25": [("Cernăuți", "Mihalcea")],
    "cernauti_rural_26": [("Cernăuți", "Plaiul-Cosminului"), ("Cernăuți", "Valea-Cosminului")],
    "cernauti_rural_27": [("Cernăuți", "Seliștea")],
    "cernauti_rural_28": [("Cernăuți", "Ostrița")],
    "cernauti_rural_29": [("Cernăuți", "Rarancea")],
    "cernauti_rural_30": [("Cernăuți", "Slobozia-Rarancea")],
    "cernauti_rural_31": [("Cernăuți", "Revna-pe-Prut"), ("Cernăuți", "Bordei")],
    "cernauti_rural_32": [("Cernăuți", "Rohozna")],
    "cernauti_rural_33": [("Cernăuți", "Sadagura")],
    "cernauti_rural_34": [("Cernăuți", "Șerăuții-de-Jos")],
    "cernauti_rural_35": [("Cernăuți", "Șerăuții-de-Sus")],
    "cernauti_rural_36": [("Cernăuți", "Subrănești (Subraneți)")],
    "cernauti_rural_37": [("Cernăuți", "Cotul-Vânători")],
    "cernauti_rural_38": [("Cernăuți", "Toporăuți")],
    "cernauti_rural_39": [("Cernăuți", "Țureni")],
    "cernauti_rural_40": [("Cernăuți", "Văslăuți")],
    "cernauti_rural_41": [("Cernăuți", "Voloca-pe-Derelui")],
    "cernauti_rural_42": [("Cernăuți", "Zadobreni")],

    "campulung_00": [("Câmpulung", "Câmpulungul-Moldovenesc (capitala)")],
    "campulung_01": [("Câmpulung", "Argel")],
    "campulung_02": [("Câmpulung", "Breaza")],
    "campulung_03": [("Câmpulung", "Bucșoaia")],
    "campulung_04": [("Câmpulung", "Cârlibaba")],
    "campulung_05": [("Câmpulung", "Ciocănești")],
    "campulung_06": [("Câmpulung", "Ciumârna")],
    "campulung_07": [("Câmpulung", "Deia")],
    "campulung_08": [("Câmpulung", "Dorna-Cândrenilor")],
    "campulung_09": [("Câmpulung", "Dorotea")],
    "campulung_10": [("Câmpulung", "Frasin")],
    "campulung_11": [("Câmpulung", "Frumosul")],
    "campulung_12": [("Câmpulung", "Fundul-Moldovei")],
    "campulung_13": [("Câmpulung", "Gemenea"), ("Câmpulung", "Vadul-Negrilesei")],
    "campulung_14": [("Câmpulung", "Iacobeni")],
    "campulung_15": [("Câmpulung", "Negrileasa")],
    "campulung_16": [("Câmpulung", "Ostra")],
    "campulung_17": [("Câmpulung", "Poiana-Stampii")],
    "campulung_18": [("Câmpulung", "Pojorâta")],
    "campulung_20": [("Câmpulung", "Moldovița")],
    "campulung_21": [("Câmpulung", "Valea-Boului")],
    "campulung_22": [("Câmpulung", "Sadova")],
    "campulung_23": [("Câmpulung", "Slătioara")],
    "campulung_24": [("Câmpulung", "Stulpicani")],
    "campulung_25": [("Câmpulung", "Valea-Putnei")],
    "campulung_26": [("Câmpulung", "Vama")],
    "campulung_27": [("Câmpulung", "Vatra-Dornei"), ("Câmpulung", "Dorna")],
    "campulung_28": [("Câmpulung", "Vatra-Moldoviței")],

    "cotman_00": [("Cernăuți", "Cozmeni")],
    "cotman_01": [("Cernăuți", "Berhomet-pe-Prut")],
    "cotman_02": [("Cernăuți", "Clivești")],
    "cotman_03": [("Cernăuți", "Clivodin")],
    "cotman_04": [("Cernăuți", "Davidești")],
    "cotman_05": [("Cernăuți", "Dubăuți")],
    "cotman_06": [("Cernăuți", "Gavrilești")],
    "cotman_07": [("Cernăuți", "Jujineț")],
    "cotman_08": [("Cernăuți", "Ivăncăuți")],
    "cotman_09": [("Cernăuți", "Lașchiuca-Nouă"), ("Cernăuți", "Lașchiuca-Veche")],
    "cotman_10": [("Cernăuți", "Lujeni")],
    "cotman_11": [("Cernăuți", "Malatineți (Malatinița)")],
    "cotman_12": [("Cernăuți", "Nepolocăuți")],
    "cotman_13": [("Cernăuți", "Orășeni")],
    "cotman_14": [("Cernăuți", "Oșehlib (Deleni)"), ("Cernăuți", "Isvor")],
    "cotman_15": [("Cernăuți", "Piedecăuți"), ("Cernăuți", "Clocucica")],
    "cotman_16": [("Cernăuți", "Revăcăuți")],
    "cotman_17": [("Cernăuți", "Șișcăuți")],
    "cotman_18": [("Cernăuți", "Stăuceni")],
    "cotman_19": [("Cernăuți", "Șipeniți"), ("Cernăuți", "Șipeniți-Lunca")],
    "cotman_20": [("Cernăuți", "Suhoverca (Suveica)")],
    "cotman_21": [("Cernăuți", "Valeva (Văleni)")],
    "cotman_22": [("Cernăuți", "Vintileanca")],
    "cotman_23": [("Storojineț", "Zeleneu")],

    "gura_humorului_00": [("Câmpulung", "Gura-Humorului")],
    "gura_humorului_01": [("Suceava", "Arbore"), ("Suceava", "Bodnăreni")],
    "gura_humorului_02": [("Suceava", "Baiașești")],
    "gura_humorului_03": [("Suceava", "Berchișești")],
    "gura_humorului_05": [("Suceava", "Botoșana")],
    "gura_humorului_06": [("Suceava", "Brăești")],
    "gura_humorului_07": [("Suceava", "Brașca")],
    "gura_humorului_08": [("Suceava", "Cacica")],
    "gura_humorului_09": [("Câmpulung", "Capu-Câmpului")],
    "gura_humorului_10": [("Câmpulung", "Capu-Codrului"), ("Câmpulung", "Păltinoasa")],
    "gura_humorului_11": [("Suceava", "Cajvana")],
    "gura_humorului_12": [("Suceava", "Clit")],
    "gura_humorului_13": [("Suceava", "Corlata")],
    "gura_humorului_14": [("Suceava", "Dealul-Ederii")],
    "gura_humorului_15": [("Suceava", "Drăgoești")],
    "gura_humorului_16": [("Suceava", "Iaslovăț")],
    "gura_humorului_17": [("Suceava", "Ilișești")],
    "gura_humorului_18": [("Suceava", "Vorniceni")],
    "gura_humorului_19": [("Suceava", "Lucăcești")],
    "gura_humorului_20": [("Câmpulung", "Mănăstirea-Humorului")],
    "gura_humorului_21": [("Suceava", "Măzănăești")],
    "gura_humorului_22": [("Suceava", "Părteștii-de-Jos")],
    "gura_humorului_23": [("Suceava", "Părteștii-de-Sus")],
    "gura_humorului_24": [("Câmpulung", "Pleșa")],
    "gura_humorului_25": [("Câmpulung", "Poiana-Micului")],
    "gura_humorului_26": [("Suceava", "Poeni-Solca")],
    "gura_humorului_27": [("Suceava", "Solca")],
    "gura_humorului_28": [("Suceava", "Solonețul-Nou")],
    "gura_humorului_29": [("Suceava", "Stupca")],
    "gura_humorului_30": [("Câmpulung", "Valea-Seacă"), ("Câmpulung", "Miron")],
    "gura_humorului_31": [("Câmpulung", "Voroneț")],

    "radauti_00": [("Rădăuți", "Rădăuți (capitala)")],
    "radauti_01": [("Rădăuți", "Măneuți")],
    "radauti_02": [("Rădăuți", "Bădeuți")],
    "radauti_04": [("Rădăuți", "Bilca")],
    "radauti_05": [("Rădăuți", "Burla")],
    "radauti_06": [("Rădăuți", "Gura-Putnei")],
    "radauti_07": [("Rădăuți", "Costișa")],
    "radauti_08": [("Rădăuți", "Frătăuții-Noui"), ("Rădăuți", "Vicșani")],
    "radauti_09": [("Rădăuți", "Frătăuții-Vechi"), ("Rădăuți", "Hurjueni")],
    "radauti_10": [("Rădăuți", "Frătăuții-pe-Suceava")],
    "radauti_11": [("Rădăuți", "Voevodeasa")],
    "radauti_12": [("Rădăuți", "Gălănești")],
    "radauti_13": [("Rădăuți", "Horodnicul-de-Jos")],
    "radauti_14": [("Rădăuți", "Horodnicul-de-Sus")],
    "radauti_15": [("Rădăuți", "Marginea")],
    "radauti_16": [("Rădăuți", "Milișăuți")],
    "radauti_17": [("Rădăuți", "Putna")],
    "radauti_18": [("Rădăuți", "Satu-Mare")],
    "radauti_19": [("Rădăuți", "Satu-Mare-Nou")],
    "radauti_20": [("Rădăuți", "Seletin"), ("Rădăuți", "Brodina"), ("Rădăuți", "Falcău"), ("Rădăuți", "Nisipitul"), ("Rădăuți", "Ulma")],
    "radauti_21": [("Rădăuți", "Straja")],
    "radauti_22": [("Rădăuți", "Sucevița")],
    "radauti_23": [("Rădăuți", "Șipotele-Sucevei"), ("Rădăuți", "Isvor (Isvorul-Sucevei)"), ("Câmpulung", "Moldova-Sulița")],
    "radauti_24": [("Rădăuți", "Vicovul-de-Jos")],
    "radauti_25": [("Rădăuți", "Vicovul-de-Sus"), ("Rădăuți", "Bivolăria"), ("Rădăuți", "Laura")],
    "radauti_26": [("Rădăuți", "Voitinel")],
    "radauti_27": [("Rădăuți", "Volovăț")],

    "siret_00": [("Rădăuți", "Siret")],
    "siret_01": [("Rădăuți", "Băhrinești")],
    "siret_02": [("Rădăuți", "Baineț")],
    "siret_03": [("Rădăuți", "Bălcăuți")],
    "siret_05": [("Rădăuți", "Botușănița")],
    "siret_06": [("Rădăuți", "Calafindești")],
    "siret_07": [("Storojineț", "Petriceni")],
    "siret_08": [("Rădăuți", "Cândești")],
    "siret_09": [("Rădăuți", "Cerepcăuți")],
    "siret_10": [("Rădăuți", "Climăuți")],
    "siret_11": [("Storojineț", "Trestiana")],
    "siret_12": [("Rădăuți", "Fântâna-Albă")],
    "siret_13": [("Rădăuți", "Gârbăuți")],
    "siret_14": [("Rădăuți", "Grănicești")],
    "siret_15": [("Rădăuți", "Gropeni")],
    "siret_16": [("Rădăuți", "Dornești")],
    "siret_17": [("Storojineț", "Adâncata")],
    "siret_18": [("Storojineț", "Mihuceni")],
    "siret_19": [("Rădăuți", "Mușenița")],
    "siret_20": [("Rădăuți", "Negostina")],
    "siret_21": [("Rădăuți", "Mănăstioara")],
    "siret_22": [("Rădăuți", "Oprișeni")],
    "siret_23": [("Rădăuți", "Poieni")],
    "siret_24": [("Cernăuți", "Prevoroche (Pridvoreni)")],
    "siret_25": [("Rădăuți", "Rogojești")],
    "siret_26": [("Rădăuți", "Sinăuții-de-Jos")],
    "siret_27": [("Rădăuți", "Sinăuții-de-Sus")],
    "siret_28": [("Rădăuți", "Slobozia-Berlinților")],
    "siret_29": [("Rădăuți", "Stăneștii-de-Jos-pe-Siret")],
    "siret_30": [("Rădăuți", "Stăneștii-de-Sus-pe-Siret")],
    "siret_31": [("Rădăuți", "Stârcea")],
    "siret_32": [("Suceava", "Șerbăuți")],
    "siret_33": [("Cernăuți", "Tărășeni")],
    "siret_34": [("Rădăuți", "Tereblecea")],
    "siret_36": [("Rădăuți", "Țibeni")],
    "siret_37": [("Rădăuți", "Vășcăuți")],
    "siret_38": [("Rădăuți", "Volcineți")],

    "storojinet_00": [("Storojineț", "Storojineț (capitala)")],
    "storojinet_01": [("Storojineț", "Mesteceni")],
    "storojinet_02": [("Storojineț", "Banila-pe-Siret")],
    "storojinet_03": [("Storojineț", "Bobești")],
    "storojinet_04": [("Storojineț", "Broscăuții-Noui")],
    "storojinet_05": [("Storojineț", "Broscăuții-Vechi")],
    "storojinet_06": [("Storojineț", "Budeniț")],
    "storojinet_07": [("Storojineț", "Carapciu-pe-Siret")],
    "storojinet_08": [("Storojineț", "Cireș")],
    "storojinet_09": [("Storojineț", "Ciudeiu")],
    "storojinet_10": [("Storojineț", "Comărești")],
    "storojinet_11": [("Storojineț", "Corcești")],
    "storojinet_12": [("Storojineț", "Crasna-Ilschi (Crasna-de-Sus)")],
    "storojinet_13": [("Storojineț", "Crasna-Putna (Crasna-de-Jos)")],
    "storojinet_14": [("Storojineț", "Cupca")],
    "storojinet_15": [("Storojineț", "Davideni")],
    "storojinet_16": [("Storojineț", "Crăsnișoara-Nouă")],
    "storojinet_17": [("Storojineț", "Crăsnișoara-Veche")],
    "storojinet_18": [("Storojineț", "Igești")],
    "storojinet_19": [("Storojineț", "Iordănești")],
    "storojinet_20": [("Storojineț", "Jadova"), ("Storojineț", "Jadova-Nouă")],
    "storojinet_21": [("Storojineț", "Panca")],
    "storojinet_22": [("Storojineț", "Pătrăuții-de-Jos"), ("Storojineț", "Pătrăuții-de-Sus")],
    "storojinet_23": [("Storojineț", "Prisăcăreni")],
    "storojinet_24": [("Storojineț", "Ropcea")],
    "storojinet_25": [("Storojineț", "Slobozia-Comăreștilor")],
    "storojinet_26": [("Storojineț", "Suceveni")],

    "suceava_00": [("Suceava", "Suceava (capitala)")],
    "suceava_01": [("Suceava", "Bălăceana")],
    "suceava_02": [("Suceava", "Bosanci"), ("Suceava", "Moara-Carp"), ("Suceava", "Moara-Nică"), ("Suceava", "Podeni")],
    "suceava_05": [("Suceava", "Călineștii-Cuparencu")],
    "suceava_06": [("Suceava", "Călineștii-Ienache")],
    "suceava_07": [("Suceava", "Chilișeni")],
    "suceava_08": [("Suceava", "Comănești")],
    "suceava_09": [("Suceava", "Costâna")],
    "suceava_10": [("Suceava", "Dănila")],
    "suceava_11": [("Suceava", "Găureni")],
    "suceava_12": [("Suceava", "Dărmănești")],
    "suceava_13": [("Suceava", "Iacobești")],
    "suceava_14": [("Suceava", "Sfântu-Ilie")],
    "suceava_15": [("Suceava", "Ipotești")],
    "suceava_16": [("Suceava", "Ițcani")],
    "suceava_18": [("Suceava", "Lipoveni")],
    "suceava_19": [("Suceava", "Lisaura")],
    "suceava_20": [("Suceava", "Liteni")],
    "suceava_21": [("Suceava", "Liuzii-Humorului")],
    "suceava_22": [("Suceava", "Măriței")],
    "suceava_23": [("Suceava", "Mihoveni")],
    "suceava_24": [("Suceava", "Mitocul-Dragomirnei")],
    "suceava_25": [("Suceava", "Părhăuți")],
    "suceava_26": [("Suceava", "Pătrăuții-Sucevei (Pătrăuți-pe-Suceava)")],
    "suceava_27": [("Suceava", "Răușeni")],
    "suceava_28": [("Suceava", "Românești")],
    "suceava_29": [("Suceava", "Rușii-Mănăstioarei")],
    "suceava_30": [("Suceava", "Plăvălari")],
    "suceava_31": [("Suceava", "Poeni-Suceava")],
    "suceava_32": [("Suceava", "Securiceni")],
    "suceava_33": [("Suceava", "Șcheia")],
    "suceava_34": [("Suceava", "Slobozia-Pruncului")],
    "suceava_35": [("Suceava", "Soloneț")],
    "suceava_36": [("Suceava", "Stroești")],
    "suceava_37": [("Suceava", "Tisăuți")],
    "suceava_38": [("Suceava", "Todirești")],
    "suceava_39": [("Suceava", "Udești")],
    "suceava_40": [("Suceava", "Zăhărești")],

    "vascauti_00": [("Storojineț", "Vășcăuți-pe-Ceremuș")],
    "vascauti_01": [("Storojineț", "Bărbești")],
    "vascauti_02": [("Storojineț", "Banila-pe-Ceremuș")],
    "vascauti_03": [("Storojineț", "Căbești")],
    "vascauti_04": [("Storojineț", "Călinești")],
    "vascauti_05": [("Storojineț", "Carapciu-pe-Ceremuș")],
    "vascauti_07": [("Storojineț", "Costești")],
    "vascauti_08": [("Storojineț", "Drăcineț")],
    "vascauti_09": [("Storojineț", "Hlinița")],
    "vascauti_10": [("Storojineț", "Mălinești")],
    "vascauti_11": [("Storojineț", "Slobozia-Banilei")],
    "vascauti_12": [("Storojineț", "Stăneștii-de-Jos-pe-Ceremuș")],
    "vascauti_13": [("Storojineț", "Stăneștii-de-Sus-pe-Ceremuș")],
    "vascauti_14": [("Storojineț", "Vilaucea")],
    "vascauti_15": [("Storojineț", "Voloca")],
    "vascauti_16": [("Storojineț", "Zamostea")],

    "vijnita_00": [("Storojineț", "Vijnița")],
    "vijnita_01": [("Storojineț", "Bahna")],
    "vijnita_02": [("Storojineț", "Berhomete-pe-Siret"), ("Storojineț", "Catrineni"), ("Storojineț", "Cireșel")],
    "vijnita_03": [("Storojineț", "Ciornohuzi")],
    "vijnita_04": [("Rădăuți", "Chiselițeni")],
    "vijnita_05": [("Rădăuți", "Coniatin")],
    "vijnita_06": [("Rădăuți", "Dihtineț"), ("Rădăuți", "Greblena")],
    "vijnita_07": [("Rădăuți", "Câmpulung-pe-Ceremuș")],
    "vijnita_08": [("Rădăuți", "Iablonița"), ("Rădăuți", "Plaiu"), ("Rădăuți", "Semacova")],
    "vijnita_09": [("Storojineț", "Ispas")],
    "vijnita_10": [("Storojineț", "Lucavățul-de-Jos"), ("Storojineț", "Lucavățul-de-Sus")],
    "vijnita_11": [("Storojineț", "Măreniceni")],
    "vijnita_12": [("Storojineț", "Mega")],
    "vijnita_13": [("Storojineț", "Mihova")],
    "vijnita_14": [("Storojineț", "Milie")],
    "vijnita_15": [("Storojineț", "Pătrășeni")],
    "vijnita_16": [("Rădăuți", "Plosca")],
    "vijnita_17": [("Storojineț", "Zahariceni")],
    "vijnita_18": [("Rădăuți", "Gura-Putilei")],
    "vijnita_19": [("Rădăuți", "Sârghieni")],
    "vijnita_20": [("Storojineț", "Revna")],
    "vijnita_21": [("Storojineț", "Răstoace")],
    "vijnita_22": [("Rădăuți", "Sălășeni")],
    "vijnita_23": [("Rădăuți", "Putila")],
    "vijnita_24": [("Storojineț", "Șipotele-pe-Siret")],
    "vijnita_25": [("Rădăuți", "Torăceni")],
    "vijnita_26": [("Storojineț", "Vijnicioara")],

    "zastavna_00": [("Cernăuți", "Zastavna (Târgul-Nistrului)")],
    "zastavna_01": [("Cernăuți", "Babin")],
    "zastavna_02": [("Cernăuți", "Boianceni")],
    "zastavna_03": [("Cernăuți", "Borăuți")],
    "zastavna_04": [("Cernăuți", "Vadul-Nistrului")],
    "zastavna_05": [("Cernăuți", "Cadobești")],
    "zastavna_06": [("Cernăuți", "Chisălău")],
    "zastavna_07": [("Cernăuți", "Crișceatic")],
    "zastavna_08": [("Cernăuți", "Cincău")],
    "zastavna_09": [("Cernăuți", "Cuciurul-Mic")],
    "zastavna_10": [("Cernăuți", "Culeuți")],
    "zastavna_11": [("Cernăuți", "Doroșăuți")],
    "zastavna_12": [("Cernăuți", "Horoșăuți")],
    "zastavna_13": [("Cernăuți", "Iurcăuți")],
    "zastavna_14": [("Cernăuți", "Luca")],
    "zastavna_15": [("Cernăuți", "Mitcău")],
    "zastavna_16": [("Cernăuți", "Mosoreni")],
    "zastavna_17": [("Cernăuți", "Ocna (Martinești)")],
    "zastavna_18": [("Cernăuți", "Onut")],
    "zastavna_19": [("Cernăuți", "Pârâul-Negru")],
    "zastavna_20": [("Cernăuți", "Pohorlăuți")],
    "zastavna_21": [("Cernăuți", "Prelipcea")],
    "zastavna_22": [("Cernăuți", "Răpugineți (Răpușeni)")],
    "zastavna_23": [("Cernăuți", "Sămușeni")],
    "zastavna_24": [("Cernăuți", "Tăuteni")],
    "zastavna_25": [("Cernăuți", "Vasilău")],
    "zastavna_26": [("Cernăuți", "Verbăuți")],
    "zastavna_27": [("Cernăuți", "Vrânceni"), ("Cernăuți", "Vrâncenii-Noui")],
    "zastavna_28": [("Cernăuți", "Zviniace"), ("Cernăuți", "Costrujeni (Schit)")],
}


def compute_1930_eth_and_lang(rows):
    """Computes harmonized 1930 Neam (10 groups) & Limba maternă (8 groups) from a list of 1930 rows."""
    tot = sum(sint(x["total"]) for x in rows)
    rom = sum(sint(x["eth_romanians"]) for x in rows)
    rut = sum(sint(x["eth_ruthenians_ukrainians"]) for x in rows)
    hut = sum(sint(x["eth_hutsuls"]) for x in rows)
    evr = sum(sint(x["eth_jews"]) for x in rows)
    ger = sum(sint(x["eth_germans"]) for x in rows)
    pol = sum(sint(x["eth_poles"]) for x in rows)
    mag = sum(sint(x["eth_hungarians"]) for x in rows)
    romi = sum(sint(x["eth_romani"]) for x in rows)

    # Reunite Lipovans tabulated in eth_other whose mother tongue was Russian with eth_russians
    rusi = 0
    for x in rows:
        er = sint(x["eth_russians"])
        eo = sint(x["eth_other"])
        lr = sint(x["lang_russian"])
        lip_in_other = min(eo, max(0, lr - er))
        rusi += er + lip_in_other

    alt = max(0, tot - (rom + rut + hut + evr + ger + pol + rusi + mag + romi))

    l_rom = sum(sint(x["lang_romanian"]) for x in rows)
    l_rut = sum(sint(x["lang_ruthenian_ukrainian"]) for x in rows)
    l_yid = sum(sint(x["lang_yiddish"]) for x in rows)
    l_ger = sum(sint(x["lang_german"]) for x in rows)
    l_pol = sum(sint(x["lang_polish"]) for x in rows)
    l_rus = sum(sint(x["lang_russian"]) for x in rows)
    l_mag = sum(sint(x["lang_hungarian"]) for x in rows)
    l_oth = max(0, tot - (l_rom + l_rut + l_yid + l_ger + l_pol + l_rus + l_mag))

    return {
        "total": tot,
        "eth": {
            "romani": rom, "ruteni": rut, "hutani": hut, "evrei": evr, "germani": ger,
            "poloni": pol, "rusi": rusi, "maghiari": mag, "romi": romi, "altii": alt,
        },
        "lang": {
            "lang1930_romanian": l_rom, "lang1930_ruthenian": l_rut, "lang1930_yiddish": l_yid,
            "lang1930_german": l_ger, "lang1930_polish": l_pol, "lang1930_russian": l_rus,
            "lang1930_magyar": l_mag, "lang1930_other": l_oth,
        },
    }


def match_1919_to_1910(r1919, r1910):
    """Matches all 341 Nistor 1910 rows against `data/bukovina-1919.csv` with 100% conservation."""
    # Filter to locality rows (oras, suburbie, targ, comuna)
    loc_levels = {"oras", "suburbie", "targ", "comuna"}
    unit_rows = [r for r in r1919 if r.get("level") in loc_levels]

    # Check if subagent already provided `nistor_id` or `id_1910`
    id_col = next((c for c in ("nistor_id", "id_1910") if unit_rows and c in unit_rows[0]), None)
    if id_col and all(r.get(id_col) or "vadul" in norm_ro(r.get("name_ro", "")) for r in unit_rows):
        by_id = {}
        for r in unit_rows:
            nid = r.get(id_col, "").strip()
            if nid:
                by_id.setdefault(nid, []).append(r)
        res = {}
        for r10 in r1910:
            lid = r10["id"]
            if lid == "campulung_19" and lid not in by_id:
                res[lid] = {"status": "merged_in_vama", "rows": []}
            else:
                rows_m = by_id.get(lid, [])
                st = "merged_into_1910" if len(rows_m) > 1 else ("exact_1to1" if rows_m else "unmatched")
                res[lid] = {"status": st, "rows": rows_m}
        if not any(v["status"] == "unmatched" for v in res.values()):
            return res

    # Deterministic fallback by (district_code, normalized name_ro) using official 1919 Nomenclatura
    DIST19_TO_CODE = {
        "campulung": "campulung",
        "cernauti": "cernauti_rural",
        "cernauti orasul": "cernauti_urban",
        "cernauti oras": "cernauti_urban",
        "cotmani": "cotman",
        "cotman": "cotman",
        "gura humorului": "gura_humorului",
        "radauti": "radauti",
        "siret": "siret",
        "storojinet": "storojinet",
        "suceava": "suceava",
        "vascauti": "vascauti",
        "vijnita": "vijnita",
        "zastavna": "zastavna",
    }

    ALIASES_1919 = {
        "cernauti_urban_00": ["cernauti orasul", "cernauti"],
        "cernauti_urban_01": ["horecea"],
        "cernauti_urban_02": ["caliceanca"],
        "cernauti_urban_03": ["clocucica"],
        "cernauti_urban_04": ["manasteristea", "manasterisca"],
        "cernauti_urban_05": ["rosa"],
        "cernauti_rural_07": ["dumbrava rosie"],
        "cernauti_rural_11": ["cuciurul mare"],
        "cernauti_rural_16": ["lehaceni tautului", "lehacenii tautului"],
        "cernauti_rural_17": ["lentestii de sus"],
        "cernauti_rural_18": ["lentestii de jos"],
        "cernauti_rural_19": ["manastirea horecei", "manastirea horecea"],
        "cernauti_rural_22": ["mamaestii noi", "mamaiestii noi"],
        "cernauti_rural_23": ["mamaestii vechi", "mamaiestii vechi"],
        "cernauti_rural_26": ["cosmin"],
        "cernauti_rural_27": ["sulita noua"],
        "cernauti_rural_31": ["revna pe prut"],
        "cernauti_rural_34": ["serautii de jos"],
        "cernauti_rural_35": ["serautii de sus"],
        "cernauti_rural_36": ["subranet", "siubranet"],
        "cernauti_rural_37": ["cutul lui striletchi"],
        "cernauti_rural_41": ["voloca pe derelui"],
        "cernauti_rural_42": ["zadobriuca"],
        "campulung_07": ["dea", "deia"],
        "campulung_09": ["doroteia"],
        "campulung_13": ["gemeni", "vadul negrilesei"],
        "campulung_16": ["floceni"],
        "cotman_00": ["cotmani", "cotman"],
        "cotman_06": ["gavrilesti"],
        "cotman_09": ["laschiuca"],
        "cotman_11": ["malatinet"],
        "cotman_14": ["osehlib"],
        "cotman_17": ["siscauti"],
        "cotman_19": ["sipenit"],
        "cotman_20": ["suhoverca"],
        "cotman_21": ["valeva"],
        "cotman_22": ["viteliuca"],
        "cotman_23": ["zelenau"],
        "gura_humorului_02": ["baiasesti"],
        "gura_humorului_04": ["boureni"],
        "gura_humorului_05": ["botosana"],
        "gura_humorului_06": ["braiesti"],
        "gura_humorului_11": ["cajvana", "casvana"],
        "gura_humorului_14": ["dealul ederii"],
        "gura_humorului_18": ["vorniceni"],
        "gura_humorului_20": ["manastirea humorul", "manastirea humorului"],
        "gura_humorului_21": ["mazanaesti"],
        "gura_humorului_22": ["partestii de jos"],
        "gura_humorului_23": ["partestii de sus"],
        "radauti_01": ["maneuti"],
        "radauti_02": ["badautii vechi", "badautii vechiu"],
        "radauti_03": ["badautii noi"],
        "radauti_06": ["gura putnei"],
        "radauti_09": ["fratautii vechi com roman", "fratautii vechi"],
        "radauti_10": ["fratautii vechi com german"],
        "radauti_11": ["voivodeasa"],
        "radauti_13": ["horodnicul de jos"],
        "radauti_14": ["horodnicul de sus"],
        "radauti_16": ["milisautii de sus"],
        "radauti_18": ["satul mare vechi", "satul mare vechiu"],
        "radauti_19": ["satul mare nou"],
        "radauti_23": ["sipotele sucevei"],
        "radauti_24": ["vicovul de jos"],
        "radauti_25": ["vicovul de sus"],
        "siret_02": ["bainet"],
        "siret_05": ["botusanita"],
        "siret_07": ["petriceni"],
        "siret_11": ["trestiana"],
        "siret_13": ["garbauti"],
        "siret_15": ["gropeni"],
        "siret_16": ["dornesti"],
        "siret_21": ["manastioara"],
        "siret_23": ["poieni"],
        "siret_26": ["sinautii de jos"],
        "siret_27": ["sinautii de sus"],
        "siret_28": ["slobozia barlintilor"],
        "siret_29": ["stanestii de jos p siret", "stanestii de jos pe siret"],
        "siret_30": ["stanestii de sus p siret", "stanestii de sus pe siret"],
        "siret_34": ["tereblecea veche"],
        "siret_35": ["tereblecea noua"],
        "siret_36": ["tibeni"],
        "siret_37": ["vascauti pe siret"],
        "storojinet_01": ["mesteceni"],
        "storojinet_02": ["banila pe siret"],
        "storojinet_09": ["ciudeiu"],
        "storojinet_12": ["crasna lui ilschi"],
        "storojinet_16": ["crasnisoara noua"],
        "storojinet_17": ["crasnisoara veche"],
        "storojinet_22": ["patrautii pe siret"],
        "suceava_02": ["bosance", "bosanci"],
        "suceava_05": ["calinestii lui cuparenco"],
        "suceava_06": ["calinestii lui ienachi"],
        "suceava_10": ["danila"],
        "suceava_12": ["darmanesti"],
        "suceava_14": ["st ilie", "sfantu ilie"],
        "suceava_16": ["itcanii gara", "itcani gara"],
        "suceava_17": ["itcanii noi"],
        "suceava_22": ["maratei"],
        "suceava_26": ["patrautii pe suceava"],
        "suceava_27": ["reuseni", "rauseni"],
        "suceava_29": ["rusii manastioarei"],
        "suceava_30": ["plavalar"],
        "suceava_31": ["poieni pe suceava"],
        "suceava_34": ["slobozia pruncului"],
        "suceava_36": ["stroiesti"],
        "suceava_37": ["tisauti"],
        "suceava_38": ["teodoresti"],
        "suceava_39": ["uidesti"],
        "vascauti_00": ["vascauti"],
        "vascauti_02": ["banila pe ceremus"],
        "vascauti_03": ["cabesti"],
        "vascauti_04": ["calinestii pe ceremus"],
        "vascauti_06": ["ceartoria"],
        "vascauti_08": ["dracinet"],
        "vascauti_10": ["malinestii de jos"],
        "vascauti_11": ["slobozia banilei"],
        "vascauti_12": ["stanestii de jos pe ceremus", "stanestii de jos p cer"],
        "vascauti_13": ["stanestii de sus pe ceremus", "stanestii de sus p cerem"],
        "vascauti_16": ["zamostea", "zamostie"],
        "vijnita_03": ["ciornohuzii"],
        "vijnita_04": ["chiseliteni"],
        "vijnita_06": ["dihtinet"],
        "vijnita_07": ["campulungul rusesc"],
        "vijnita_10": ["lucavatul pe siret"],
        "vijnita_11": ["mariniceni"],
        "vijnita_15": ["patraseni"],
        "vijnita_17": ["zahariceni"],
        "vijnita_18": ["gura putilei"],
        "vijnita_19": ["sarghieni"],
        "vijnita_20": ["revna pe ceremus"],
        "vijnita_21": ["rastoace"],
        "vijnita_22": ["salaseni"],
        "vijnita_23": ["putila"],
        "vijnita_24": ["sipotele pe siret"],
        "vijnita_25": ["toraceni"],
        "vijnita_26": ["vijnicioara"],
        "zastavna_02": ["boianceni"],
        "zastavna_04": ["vadu nistrului", "vadul nistrului"],
        "zastavna_06": ["chisalau"],
        "zastavna_09": ["cuciurul mic"],
        "zastavna_16": ["mosoreni"],
        "zastavna_19": ["paraul negru"],
        "zastavna_21": ["prelipcea"],
        "zastavna_22": ["rapujinet"],
        "zastavna_23": ["samuseni"],
        "zastavna_24": ["tauteni"],
        "zastavna_25": ["vasilau"],
        "zastavna_26": ["verbauti"],
        "zastavna_27": ["vranceni"],
        "zastavna_28": ["zvineace"],
    }

    indexed = []
    for idx, r in enumerate(unit_rows):
        d_raw = norm_ro(r.get("district", ""))
        d_code = DIST19_TO_CODE.get(d_raw, d_raw)
        # Keep parenthetic distinction for Frătăuții Vechi (com. German vs com. Român)!
        raw_nm = r.get("name_ro", "")
        n_full = unicodedata.normalize("NFKD", raw_nm)
        n_full = "".join(c for c in n_full if not unicodedata.combining(c)).lower()
        n_full = re.sub(r"[^a-z0-9]+", " ", n_full).strip()
        indexed.append((idx, d_code, norm_ro(raw_nm), n_full, r))

    used = set()
    res = {}
    for r10 in r1910:
        lid = r10["id"]
        dc = r10["district_code"]
        if lid == "campulung_19":
            res[lid] = {"status": "merged_in_vama", "rows": []}
            continue

        targets = ALIASES_1919.get(lid, [norm_ro(r10["name_ro"])])
        matched = []
        for t in targets:
            for idx, d_code, n_short, n_full, row_obj in indexed:
                if idx in used or d_code != dc:
                    continue
                if lid in ("radauti_09", "radauti_10"):
                    if ("german" in t) == ("german" in n_full) and n_short == "fratautii vechi":
                        used.add(idx)
                        matched.append(row_obj)
                        break
                elif n_short == t or n_full == t:
                    used.add(idx)
                    matched.append(row_obj)
                    break
        st = "merged_into_1910" if len(matched) > 1 else ("exact_1to1" if matched else "unmatched")
        res[lid] = {"status": st, "rows": matched}

    unm = [r["id"] for r in r1910 if res[r["id"]]["status"] == "unmatched"]
    unused = [(d_code, r["name_ro"]) for idx, d_code, _, _, r in indexed if idx not in used]
    assert not unm, f"Unmatched 1910 rows in 1919: {unm}"
    assert not unused, f"Unused 1919 rows: {unused}"
    return res


def prepare_1930_and_1941(r30, r41):
    """Pre-processes 1930 and 1941 rows (netting out suburban communes that were separate in 1910)."""
    num_cols_30 = [k for k in r30[0].keys() if k == "total" or k.startswith("eth_") or k.startswith("lang_")]

    def sub_row_30(base_row, subs):
        out = dict(base_row)
        for col in num_cols_30:
            out[col] = str(sint(base_row[col]) - sum(sint(sr[col]) for sr in subs))
        return out

    idx30 = {}
    for r in r30:
        if r["level"] not in ("oras", "suburbie_inclusa", "sat"):
            continue
        if r["level"] == "suburbie_inclusa" and r["name_ro"] == "Suburbana Dorna":
            continue
        rc = dict(r)
        if r["level"] == "oras" and r["name_ro"] == "Orașul Sadagura":
            rc = sub_row_30(r, [x for x in r30 if x["county"] == "Cernăuți" and x["level"] == "suburbie_inclusa"])
        elif r["level"] == "oras" and r["name_ro"] == "Orașul Siret":
            rc = sub_row_30(r, [x for x in r30 if x["county"] == "Rădăuți" and x["level"] == "suburbie_inclusa"])
        elif r["level"] == "oras" and r["name_ro"] == "Orașul Suceava":
            rc = sub_row_30(r, [x for x in r30 if x["county"] == "Suceava" and x["level"] == "suburbie_inclusa"])
        idx30[(rc["county"], rc["name_ro"])] = rc

    idx41 = {}
    for r in r41:
        if r["level"] not in ("oras", "suburbie_inclusa", "sat"):
            continue
        if str(r["pop_1941"]).strip() == "":
            continue
        rc = dict(r)
        if r["county"] == "Cernăuți" and r["level"] == "oras" and r["name_ro"] == "Sadagura":
            subs = [x for x in r41 if x["county"] == "Cernăuți" and x["level"] == "suburbie_inclusa"]
            rc["pop_1941"] = str(sint(r["pop_1941"]) - sum(sint(s["pop_1941"]) for s in subs))
            rc["buildings_1941"] = str(sint(r["buildings_1941"]) - sum(sint(s["buildings_1941"]) for s in subs))
        elif r["county"] == "Rădăuți" and r["level"] == "oras" and r["name_ro"] == "Siret":
            subs = [x for x in r41 if x["county"] == "Rădăuți" and x["level"] == "suburbie_inclusa"]
            rc["pop_1941"] = str(sint(r["pop_1941"]) - sum(sint(s["pop_1941"]) for s in subs))
            rc["buildings_1941"] = str(sint(r["buildings_1941"]) - sum(sint(s["buildings_1941"]) for s in subs))
        idx41[(rc["county"], rc["name_ro"])] = rc

    return idx30, idx41


def get_1919_houses(row_obj):
    """Returns total buildings in 1919 regardless of exact column naming in bukovina-1919.csv."""
    for c in ("buildings_total", "houses_total", "houses", "buildings"):
        if c in row_obj and str(row_obj[c]).strip() != "":
            return sint(row_obj[c])
    return sint(row_obj.get("buildings_inhabited", 0)) + sint(row_obj.get("buildings_uninhabited", 0))


def main():
    with open("data/bukovina-1910.csv", encoding="utf-8") as f:
        r1910 = list(csv.DictReader(f))
    with open("data/bukovina-1869.csv", encoding="utf-8") as f:
        r1869 = list(csv.DictReader(f))
    with open("data/bukovina-1880.csv", encoding="utf-8") as f:
        r1880 = list(csv.DictReader(f))
    with open("data/bukovina-1890.csv", encoding="utf-8") as f:
        r1890 = list(csv.DictReader(f))
    with open("data/bukovina-1919.csv", encoding="utf-8") as f:
        r1919 = list(csv.DictReader(f))
    with open("data/bukovina-1930.csv", encoding="utf-8") as f:
        r1930 = list(csv.DictReader(f))
    with open("data/bukovina-1941.csv", encoding="utf-8") as f:
        r1941 = list(csv.DictReader(f))

    res69, un69, _, _ = match_year_to_1910(1869, r1869, r1910)
    res80, un80, _, _ = match_year_to_1910(1880, r1880, r1910)
    res90, un90, _, _ = match_year_to_1910(1890, r1890, r1910)
    res19 = match_1919_to_1910(r1919, r1910)
    idx30, idx41 = prepare_1930_and_1941(r1930, r1941)

    tot19 = sum(sum(sint(x["total"]) for x in v["rows"]) for v in res19.values())
    tot30 = sum(sint(idx30[p]["total"]) for pairs in MAP_1930.values() for p in pairs)
    nd30 = sum(sint(idx30[p]["total"]) for p in NON_DUCHY_30_KEYS)
    tot41 = sum(sint(idx41[p]["pop_1941"]) for pairs in MAP_1941.values() for p in pairs)
    nd41 = sum(sint(idx41[p]["pop_1941"]) for p in NON_DUCHY_41_KEYS)

    print(f"1919 matched across 341 Nistor localities: {tot19:,} (official=811,721)")
    print(f"1930 Duchy={tot30:,} + Non-Duchy={nd30:,} = {tot30 + nd30:,} (official=853,009)")
    print(f"1941 Duchy={tot41:,} + Non-Duchy={nd41:,} = {tot41 + nd41:,} (official=794,858)")
    assert tot19 == 811721, f"1919 sum mismatch: {tot19}"
    assert tot30 + nd30 == 853009, f"1930 sum mismatch: {tot30 + nd30}"
    assert tot41 + nd41 == 794858, f"1941 sum mismatch: {tot41 + nd41}"

    out = []
    for r in r1910:
        lid = r["id"]
        dcode = r["district_code"]
        nr = int(r["nr"])
        is_hutsul = (dcode, nr) in HUTSUL_LOCALITIES

        v69 = res69[lid]["rows"]
        v80 = res80[lid]["rows"]
        v90 = res90[lid]["rows"]
        v19 = res19[lid]["rows"]

        pop69 = sum(sint(x["total"]) for x in v69) if v69 else None
        houses69 = sum(sint(x["houses"]) for x in v69) if v69 else None
        pop80 = sum(sint(x["total"]) for x in v80) if v80 else None
        houses80 = sum(sint(x["houses"]) for x in v80) if v80 else None
        pop90 = sum(sint(x["total"]) for x in v90) if v90 else None
        houses90 = sum(sint(x["houses"]) for x in v90) if v90 else None

        pop19 = sum(sint(x["total"]) for x in v19) if v19 else None
        houses19 = sum(get_1919_houses(x) for x in v19) if v19 else None
        hh19 = sum(sint(x["households"]) for x in v19) if v19 else None

        if lid in MAP_1930:
            rows30 = [idx30[p] for p in MAP_1930[lid]]
            st30 = "split_post_1910" if len(rows30) > 1 else "exact_1to1"
            c30 = COUNTY_NAME_TO_CODE[rows30[0]["county"]]
            raw_plasa = rows30[0]["plasa"].replace("Plasa ", "").strip() if rows30[0]["plasa"] else ""
            nm30 = " + ".join(re.sub(r"^(Orașul|Municipiul|Suburbana)\s+", "", x["name_ro"]) for x in rows30)
            c_eth30 = compute_1930_eth_and_lang(rows30)
            pop30 = c_eth30["total"]
        else:
            c30, _, st30, nm30 = MERGED_META_1930[lid]
            raw_plasa = ""
            c_eth30 = None
            pop30 = None

        if lid in MAP_1941:
            rows41 = [idx41[p] for p in MAP_1941[lid]]
            st41 = "split_post_1910" if len(rows41) > 1 else "exact_1to1"
            pop41 = sum(sint(x["pop_1941"]) for x in rows41)
            bld41 = sum(sint(x["buildings_1941"]) for x in rows41)
        else:
            st41 = MERGED_STATUS_1941[lid]
            pop41 = None
            bld41 = None

        out.append({
            "id": lid,
            "district_code_1910": dcode,
            "district_ro_1910": r["district_ro"],
            "county_interwar": c30,
            "plasa_1930": raw_plasa,
            "name_1910_ro": r["name_ro"],
            "name_1930_ro": nm30,
            "status_1869": res69[lid]["status"],
            "houses_1869": houses69,
            "total_1869": pop69,
            "status_1880": res80[lid]["status"],
            "houses_1880": houses80,
            "total_1880": pop80,
            "status_1890": res90[lid]["status"],
            "houses_1890": houses90,
            "total_1890": pop90,
            "houses_1900": sint(r["houses_1900"]),
            "total_1900": sint(r["total_1900"]),
            "total_1910": sint(r["total_1910"]),
            "status_1919": res19[lid]["status"],
            "buildings_1919": houses19,
            "households_1919": hh19,
            "total_1919": pop19,
            "status_1930": st30,
            "total_1930": pop30,
            "romani_1930": c_eth30["eth"]["romani"] if c_eth30 else None,
            "ruteni_1930": c_eth30["eth"]["ruteni"] if c_eth30 else None,
            "hutani_1930": c_eth30["eth"]["hutani"] if c_eth30 else None,
            "evrei_1930": c_eth30["eth"]["evrei"] if c_eth30 else None,
            "germani_1930": c_eth30["eth"]["germani"] if c_eth30 else None,
            "poloni_1930": c_eth30["eth"]["poloni"] if c_eth30 else None,
            "rusi_1930": c_eth30["eth"]["rusi"] if c_eth30 else None,
            "maghiari_1930": c_eth30["eth"]["maghiari"] if c_eth30 else None,
            "romi_1930": c_eth30["eth"]["romi"] if c_eth30 else None,
            "altii_1930": c_eth30["eth"]["altii"] if c_eth30 else None,
            "lang1930_romanian": c_eth30["lang"]["lang1930_romanian"] if c_eth30 else None,
            "lang1930_ruthenian": c_eth30["lang"]["lang1930_ruthenian"] if c_eth30 else None,
            "lang1930_yiddish": c_eth30["lang"]["lang1930_yiddish"] if c_eth30 else None,
            "lang1930_german": c_eth30["lang"]["lang1930_german"] if c_eth30 else None,
            "lang1930_polish": c_eth30["lang"]["lang1930_polish"] if c_eth30 else None,
            "lang1930_russian": c_eth30["lang"]["lang1930_russian"] if c_eth30 else None,
            "lang1930_magyar": c_eth30["lang"]["lang1930_magyar"] if c_eth30 else None,
            "lang1930_other": c_eth30["lang"]["lang1930_other"] if c_eth30 else None,
            "status_1941": st41,
            "buildings_1941": bld41,
            "total_1941": pop41,
        })

    out_path = "data/bukovina-longitudinal-1869-1941.csv"
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0].keys()))
        w.writeheader()
        w.writerows(out)
    print(f"Wrote {len(out)} 8-census longitudinal rows to {out_path}")


if __name__ == "__main__":
    main()
