#!/usr/bin/env python3
"""
Spatializes all 341 localities of the 1910 Bukovina census (`data/bukovina-1910.csv`)
against OpenStreetMap `place=*` elements in historical Bukovina (`osm_places.json`),
verifies geographic bounds per historical district, handles twin German/Romanian colonies,
and reports any unmatched or low-confidence matches for manual verification.
"""

import csv
import difflib
import json
import math
import os
import re
import unicodedata

SCRATCH = "/Users/vasilecraciunescu/.gemini/antigravity/brain/c8d666d7-12a7-4192-b21c-c5937c036ec7/scratch"

# Tight bounding boxes (lat_min, lat_max, lon_min, lon_max) for each 1910 district
DISTRICT_BBOX = {
    "cernauti_urban": (48.23, 48.35, 25.86, 26.03),
    "cernauti_rural": (48.07, 48.51, 25.75, 26.35),
    "campulung":      (47.22, 47.76, 24.95, 25.82),
    "cotman":         (48.31, 48.56, 25.47, 25.92),
    "gura_humorului": (47.46, 47.76, 25.70, 26.15),
    "radauti":        (47.66, 47.99, 25.08, 26.06),
    "siret":          (47.87, 48.14, 25.80, 26.22),
    "storojinet":     (47.95, 48.29, 25.35, 25.88),
    "suceava":        (47.46, 47.82, 25.95, 26.46),
    "vascauti":       (48.22, 48.44, 25.32, 25.76),
    "vijnita":        (47.72, 48.35, 24.90, 25.55),
    "zastavna":       (48.42, 48.70, 25.55, 26.16),
}

# Explicit modern Romanian / Ukrainian / OSM search names or known coordinates for tricky historical names
KNOWN_COORDS_OVERRIDE = {
    # Suburbs of Czernowitz (Chernivtsi, UA)
    "cernauti_urban_00": (48.2917, 25.9352, "UA", "Cernăuți", "Чернівці", "Q157725"),
    "cernauti_urban_01": (48.2989, 25.9936, "UA", "Horecea (Cernăuți)", "Гореча", "Q12096921"),
    "cernauti_urban_02": (48.2889, 25.9694, "UA", "Caliceanca (Cernăuți)", "Калічанка", "Q12107960"),
    "cernauti_urban_03": (48.3056, 25.9153, "UA", "Clocucica (Cernăuți)", "Клокучка", "Q12110668"),
    "cernauti_urban_04": (48.2731, 25.9325, "UA", "Mănăsterisca (Cernăuți)", "Монастириська", ""),
    "cernauti_urban_05": (48.2683, 25.8967, "UA", "Roșa (Cernăuți)", "Роша", "Q12149080"),

    # Twin German / Romanian colonies (slightly separated as on Nistor's map)
    "radauti_02": (47.8075, 25.9735, "RO", "Bădeuți", "Бадеуць", "Q12723121"),
    "radauti_03": (47.8012, 25.9665, "RO", "Bădeuți (colonia germană)", "Німецькі Бадеуць", "Q12723121"),
    "radauti_09": (47.9050, 25.8855, "RO", "Frătăuții Vechi", "Старі Фратівці", "Q2680015"),
    "radauti_10": (47.9110, 25.8695, "RO", "Frătăuții Vechi (colonia germană)", "Німецькі Старі Фратівці", "Q2680015"),
    "radauti_18": (47.8260, 25.9860, "RO", "Satu Mare", "Сату-Маре", "Q2680005"),
    "radauti_19": (47.8345, 25.9790, "RO", "Satu Mare (colonia germană)", "Німецьке Сату-Маре", "Q2680005"),
    "siret_34":   (48.0065, 26.0595, "UA", "Tereblecea", "Тереблече", "Q4455586"),
    "siret_35":   (48.0155, 26.0520, "UA", "Tereblecea (colonia germană)", "Німецьке Тереблече", "Q4455586"),
    "suceava_16": (47.6745, 26.2355, "RO", "Ițcani (Suceava)", "Іцкань", "Q6103667"),
    "suceava_17": (47.6850, 26.2240, "RO", "Ițcanii Noi (Suceava)", "Нові Іцкань", "Q6103667"),
    "cernauti_rural_17": (48.3285, 25.8875, "UA", "Lencăuți-Privat (Cernăuți)", "Ленківці", "Q12117464"),
    "cernauti_rural_18": (48.3220, 25.9010, "UA", "Lencăuți-Cameral (Cernăuți)", "Ленківці", "Q12117464"),

    # Renamed / German / Magyar colony names to modern equivalents
    "campulung_09": (47.4686, 25.7369, "RO", "Doroteia", "Доротея", "Q12726965"),
    "campulung_13": (47.4297, 25.6761, "RO", "Gemenea", "Джеменя", "Q12728955"),
    "campulung_19": (47.5356, 25.6303, "RO", "Prisaca Dornei", "Прісака-Дорней", "Q12738547"),
    "campulung_20": (47.6897, 25.5150, "RO", "Moldovița", "Молдовіца", "Q16903152"),
    "campulung_21": (47.6247, 25.4483, "RO", "Paltinu (Rușii pe Boul)", "Палтіну", "Q12737502"),
    "gura_humorului_04": (47.5236, 25.8886, "RO", "Boureni (Bori, Gura Humorului)", "Борі", ""),
    "gura_humorului_14": (47.7439, 25.8058, "RO", "Dealu Ederii", "Дялу-Едерій", "Q12726525"),
    "gura_humorului_18": (47.5403, 26.1103, "RO", "Vornicenii Mari (Ioseffalva)", "Ворніченій-Марь", "Q12743683"),
    "gura_humorului_29": (47.5472, 26.0681, "RO", "Ciprian Porumbescu (Stupca)", "Чипріан-Порумбеску", "Q2680098"),
    "radauti_01":   (47.8825, 25.9322, "RO", "Măneuți (Andreasfalva)", "Манеуць", "Q12736025"),
    "radauti_06":   (47.8936, 25.6897, "RO", "Gura Putnei (Carlsberg)", "Гура-Путней", "Q12729699"),
    "radauti_11":   (47.7989, 25.7364, "RO", "Voievodeasa (Fürstenthal)", "Воєводяса", "Q12743635"),
    "radauti_23":   (47.7942, 25.2106, "RO", "Izvoarele Sucevei (Șipotele Sucevei)", "Ізвоареле-Сучевей", "Q16892989"),
    "siret_15":     (47.9495, 26.1030, "RO", "Gropeni (Bălcăuți)", "Гропень", "Q12729534"),
    "siret_16":     (47.8719, 26.0261, "RO", "Dornești (Hadicfalva)", "Дорнешть", "Q2680034"),
    "siret_21":     (47.9597, 26.0486, "RO", "Mănăstioara (Sf. Onufrei)", "Менестіоара", "Q12736064"),
    "siret_36":     (47.7889, 26.0125, "RO", "Țibeni (Istensegits)", "Цибень", "Q12744181"),
    "storojinet_01": (48.0750, 25.5950, "UA", "Bănila pe Siret (Augustendorf)", "Банилів-Підгірний", "Q4077333"),
    "storojinet_12": (47.9978, 25.5986, "UA", "Crasna (Crasna Ilschi)", "Красноїльськ", "Q1786741"),
    "storojinet_13": (48.0210, 25.5630, "UA", "Crasna Putnei", "Красна Путна", "Q1786741"),
    "storojinet_16": (48.0615, 25.6350, "UA", "Huta Nouă (Ciudei)", "Нова Красношора", "Q4322098"),
    "storojinet_17": (48.0365, 25.6040, "UA", "Huta Veche (Crăsnoșoara)", "Стара Красношора", "Q4439638"),
    "suceava_12":   (47.7417, 26.1353, "RO", "Dărmănești (Hatna)", "Дерменешть", "Q2680088"),
    "suceava_18":   (47.7319, 26.2044, "RO", "Lipoveni", "Ліповень", "Q12732304"),
    "suceava_21":   (47.6119, 25.9839, "RO", "Liteni (Liuzii Humorului, Moara)", " Літень", "Q12732346"),
    "suceava_34":   (47.7700, 26.0850, "RO", "Slobozia Sucevei (Slobozia Milișăuțului)", "Слобозія-Сучевей", "Q12741008"),
    "vijnita_07":   (48.0653, 24.9711, "UA", "Câmpulung Rusesc (Dovhopillea)", "Довгопілля", "Q4165359"),
    "vijnita_18":   (48.0686, 25.0258, "UA", "Gura Putilei (Ust-Putyla)", "Усть-Путила", "Q4478355"),
    "vijnita_23":   (47.9936, 25.0878, "UA", "Putila (Storonețul Putilei)", "Путила", "Q1020066"),
    "vijnita_24":   (48.0460, 25.3370, "UA", "Șipotul pe Siret (Șepit)", "Шепіт", "Q4522959"),
    "zastavna_17":  (48.5739, 25.9714, "UA", "Ocna Bucovinei (Vikno)", "Вікно", "Q4332589"),
}


def norm(s):
    if not s:
        return ""
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.lower()
    # Transliterate common Polish/German/Ukrainian Latin variants
    s = s.replace("ł", "l").replace("ß", "ss")
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return s


def cyr_to_lat(s):
    table = {
        'а':'a','б':'b','в':'v','г':'h','ґ':'g','д':'d','е':'e','є':'ie','ж':'j','з':'z',
        'и':'y','і':'i','ї':'ii','й':'i','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p',
        'р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'t','ч':'ci','ш':'s','щ':'sci',
        'ь':'','ю':'iu','я':'ia','’':'',"'":''
    }
    return "".join(table.get(ch, ch) for ch in s.lower())


def main():
    with open("data/bukovina-1910.csv", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    with open(os.path.join(SCRATCH, "osm_places.json"), encoding="utf-8") as f:
        osm = json.load(f)["elements"]

    # Index OSM places with candidate normalized names
    places = []
    for el in osm:
        lat = el.get("lat") or (el.get("center") or {}).get("lat")
        lon = el.get("lon") or (el.get("center") or {}).get("lon")
        if lat is None or lon is None:
            continue
        tags = el.get("tags", {})
        ptype = tags.get("place", "")
        names_raw = set()
        for k, v in tags.items():
            if k in ("name", "name:ro", "name:de", "name:uk", "name:pl", "name:hu", "old_name", "old_name:ro", "old_name:de", "alt_name", "alt_name:ro", "official_name"):
                for part in re.split(r"[;,/]", v):
                    part = part.strip()
                    if part:
                        names_raw.add(part)
                        names_raw.add(cyr_to_lat(part))
        cands = {norm(x) for x in names_raw if len(norm(x)) >= 2}
        places.append({
            "osm_id": f"{el['type']}/{el['id']}",
            "lat": float(lat),
            "lon": float(lon),
            "place": ptype,
            "name": tags.get("name", ""),
            "name_ro": tags.get("name:ro", ""),
            "name_uk": tags.get("name:uk", ""),
            "name_de": tags.get("name:de", ""),
            "wikidata": tags.get("wikidata", ""),
            "wikipedia": tags.get("wikipedia", ""),
            "cands": cands,
        })

    print(f"Indexed {len(places)} OSM places")

    matched = []
    low_conf = []

    for r in rows:
        rid = r["id"]
        dcode = r["district_code"]
        lat0, lat1, lon0, lon1 = DISTRICT_BBOX[dcode]

        if rid in KNOWN_COORDS_OVERRIDE:
            lat, lon, ctry, m_ro, m_uk, wd = KNOWN_COORDS_OVERRIDE[rid]
            matched.append((r, lat, lon, ctry, m_ro, m_uk, wd, "", 1.0, "override"))
            continue

        # Build query strings from 1910 name + 1900 trilingual name
        q_names = set()
        base_ro = re.sub(r"\s*\([^)]*\)", "", r["name_ro"]).strip()
        q_names.add(norm(base_ro))
        # Also simplify suffixes like 'pe Siret', 'pe Ceremuș', 'pe Prut', 'pe Suceava', 'lui ...'
        q_simple = re.sub(r"\b(pe|langa|am|nad)\s+\w+$", "", norm(base_ro)).strip()
        if len(q_simple) >= 3:
            q_names.add(q_simple)
        for p in r["name_1900_trilingual"].split(","):
            p = re.sub(r"\bauch\b.*", "", p).strip()
            np_ = norm(p)
            if len(np_) >= 3:
                q_names.add(np_)
                np2 = re.sub(r"\b(am|nad|langa)\s+\w+$", "", np_).strip()
                if len(np2) >= 3:
                    q_names.add(np2)

        # Common Old-Romanian -> Modern-Romanian transforms (de sus/jos, Văslăuți->Vaslăuți, etc.)
        extra = set()
        for qn in q_names:
            extra.add(qn.replace("de sus", "de sus").replace("vechi", "vechi"))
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
            # Compute max string similarity across q_names x pl["cands"]
            sim = 0.0
            for qn in q_names:
                if qn in pl["cands"]:
                    sim = 1.0
                    break
                for cn in pl["cands"]:
                    if qn == cn:
                        sim = 1.0
                        break
                    r_sim = difflib.SequenceMatcher(None, qn, cn).ratio()
                    if r_sim > sim:
                        sim = r_sim
            # Small bonus for town/village over hamlet/quarter/locality
            rank_bonus = 0.03 if pl["place"] in ("city", "town", "village") else 0.0
            total_sc = sim + rank_bonus
            if total_sc > best_score:
                best_score = total_sc
                best = (pl, sim)

        if best is None or best[1] < 0.76:
            low_conf.append((rid, r["name_ro"], r["name_1900_trilingual"], best[1] if best else 0.0, best[0]["name"] if best else "NONE"))
            if best:
                pl = best[0]
                matched.append((r, pl["lat"], pl["lon"], "", pl["name_ro"] or pl["name"], pl["name_uk"], pl["wikidata"], pl["wikipedia"], best[1], "fuzzy"))
            else:
                matched.append((r, 0.5*(lat0+lat1), 0.5*(lon0+lon1), "", r["name_ro"], "", "", "", 0.0, "missing"))
        else:
            pl, sim = best
            matched.append((r, pl["lat"], pl["lon"], "", pl["name_ro"] or pl["name"], pl["name_uk"], pl["wikidata"], pl["wikipedia"], sim, "osm"))

    print(f"High-confidence matched: {len(matched) - len(low_conf)} / {len(rows)}")
    print(f"Low-confidence (<0.76) to inspect: {len(low_conf)}")
    for lc in low_conf:
        print("  LOW:", lc)


if __name__ == "__main__":
    main()
