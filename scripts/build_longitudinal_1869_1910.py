#!/usr/bin/env python3
"""
Links the newly digitized 1869, 1880, and 1890 Bukovina censuses (`data/bukovina-1869.csv`,
`data/bukovina-1880.csv`, `data/bukovina-1890.csv`) to the 341 canonical localities of Ion Nistor's
1910 Ethnographic Map (`data/bukovina-1910.csv`), aggregating adjoining Gutsgebiete consistently
with the 1900-1910 pipeline and reconstructing Nistor-compatible ethnographic breakdowns for 1890
and 1880 where primary columns/footnotes permit.

Outputs:
  - `data/bukovina-longitudinal-1869-1910.csv` (341 rows x longitudinal 1869..1910 series)
  - Detailed reconciliation and conservation diagnostics to stdout.
"""

import csv
import re
import unicodedata

from build_1910_census import HUTSUL_LOCALITIES


def norm(s):
    s = (s or "").replace("ł", "l").replace("Ł", "L").replace("ß", "ss")
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def canon_tokens(s):
    s = (s or "").replace("ł", "l").replace("Ł", "L").replace("ß", "ss")
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    s = re.sub(r"\d+[·.]\d+\s*km.*", "", s)
    s = re.sub(r"\(.*?\)|\[.*?\]", " ", s)
    s = s.split(" mit ")[0].split(" oder ")[0].split(" auch ")[0]
    s = (
        s.replace("cz", "c")
        .replace("tz", "c")
        .replace("sz", "s")
        .replace("sch", "s")
        .replace("ch", "h")
        .replace("w", "v")
        .replace("y", "i")
        .replace("k", "c")
        .replace("z", "s")
    )
    s = re.sub(r"[^a-z0-9]+", " ", s)
    for pfx in [
        "alt",
        "neu",
        "ober",
        "unter",
        "deuts",
        "rumanis",
        "romanis",
        "russis",
        "moldauis",
        "cameral",
        "privat",
        "slobodsia",
    ]:
        s = re.sub(rf"\b({pfx})([a-z]{{3,}})", r"\1 \2", s)
    raw = [t for t in s.split() if t]
    stop = {
        "am", "an", "der", "im", "mit", "oder", "auch", "lui", "pe", "de",
        "sct", "st", "sanct", "dorf", "marct", "stadt", "vorstadt", "camerale",
        "cseremosh", "ceremosh", "pruth",
    }
    toks = [t for t in raw if t not in stop]
    # Strip river qualifiers 'sereth' / 'sucava' only when modifying another village name
    if len(toks) > 1:
        toks = [t for t in toks if t not in ("sereth", "sucava")]
    norm_toks = []
    for t in toks:
        if t.startswith("romanis") or t.startswith("rumanis"):
            norm_toks.append("rom")
        elif t.startswith("deuts"):
            norm_toks.append("deu")
        elif t in ("badaus", "badeus"):
            norm_toks.append("badeuc")
        elif t in ("briasa", "breasa"):
            norm_toks.append("breasa")
        elif t in ("sviniacsca", "sviniace"):
            norm_toks.append("sviniace")
        elif t in ("frumosu", "frumossa", "fromossa"):
            norm_toks.append("frumosa")
        elif t in ("cires", "ceres"):
            norm_toks.append("cires")
        elif t in ("dichtenic", "dihtinec", "dihtenic"):
            norm_toks.append("dihtenic")
        elif t in ("kisselice", "cisselice", "ciseliceni"):
            norm_toks.append("ciselice")
        elif t in ("marenice", "mareniceni"):
            norm_toks.append("marenice")
        elif t in ("petrase", "petraseni"):
            norm_toks.append("petrase")
        elif t in ("piedecauc", "piedicauc", "piedicouc", "piedecouc"):
            norm_toks.append("piedecouc")
        elif t in ("suhoverhov", "suhoverha"):
            norm_toks.append("suhoverh")
        elif t in ("crisccatec", "criscatic", "crisccatic"):
            norm_toks.append("criscatec")
        elif t in ("oshhelib", "oshehlib", "oshehlibi", "oshihlibi"):
            norm_toks.append("oshehlib")
        elif t in ("uidestie", "ujdestie", "udesti", "ujdesti"):
            norm_toks.append("udesti")
        else:
            norm_toks.append(t)
    return tuple(sorted(set(norm_toks)))


def sint(v):
    if v is None or str(v).strip() == "":
        return 0
    return int(float(v))


DIST_MAP = {
    "cernauti_rural": ["Czernowitz"],
    "campulung": ["Kimpolung"],
    "cotman": ["Kotzmann", "Kotzman"],
    "gura_humorului": ["Suczawa", "Radautz"],
    "radauti": ["Radautz"],
    "siret": ["Sereth"],
    "storojinet": ["Storożynetz"],
    "suceava": ["Suczawa"],
    "vascauti": ["Wiżnitz", "Storożynetz", "Kotzmann", "Kotzman"],
    "vijnita": ["Wiżnitz"],
    "zastavna": ["Kotzmann", "Kotzman"],
}

# Keyed by exact (district_code, id)
EXPLICIT_ALIASES = {
    "cernauti_rural_06": ["Czernawka"],
    "cernauti_rural_09": ["Kotul Bainski", "Kotulbaiński", "Kotul bainski"],
    "cernauti_rural_11": ["Kuczurmare", "Kuczur mare"],
    "cernauti_rural_13": ["Gogulina", "Gogolina"],
    "cernauti_rural_15": ["Zuczka, Alt-", "Zuczka Alt"],
    "cernauti_rural_16": ["Lehuczeny Teutului", "Lehuczeny Tentului"],
    "cernauti_rural_17": ["Lenkoutz, Privat-", "Lenkoutz Privat"],
    "cernauti_rural_18": ["Lenkoutz, Cameral-", "Lenkoutz Cameral", "Lenkoutz Camerale"],
    "cernauti_rural_19": ["Ludihorecza", "Ludi-Horecza"],
    "cernauti_rural_20": ["Lukawica", "Lukawitza"],
    "cernauti_rural_25": ["Michalcze"],
    "cernauti_rural_34": ["Szeroutz, Unter-", "Scheroutz Unter"],
    "cernauti_rural_35": ["Szeroutz, Ober-", "Scheroutz Ober"],
    "cernauti_rural_37": ["Strileckyj Kut", "Strilecki", "Strílecki kut"],
    "campulung_02": ["Briaza"],
    "campulung_06": ["Czumurna", "Czumorna"],
    "campulung_07": ["Dea", "Deja"],
    "campulung_09": ["Dorothea"],
    "campulung_11": ["Fromossa"],
    "campulung_20": ["Russ Moldawitza", "Russ-Moldawitza", "Russ-Moldowitza"],
    "campulung_21": ["Russ pe Boul", "Russpeboul"],
    "campulung_25": ["Valeputna", "Wale-Putna"],
    "cotman_00": ["Kotzman", "Kotzmann"],
    "cotman_09": ["Laszkówka", "Laszkówka Alt"],
    "cotman_10": ["Luzan"],
    "cotman_11": ["Malatynetz"],
    "cotman_12": ["Nepolokoutz"],
    "cotman_14": ["Oszechlib", "Oschechliby"],
    "cotman_15": ["Piedykoutz-Zoppeny", "Piedykoutz", "Piedekoutz"],
    "cotman_20": ["Suchowerchów", "Suchowercha"],
    "cotman_23": ["Zeleneu"],
    "gura_humorului_03": ["Berkischestie"],
    "gura_humorului_09": ["Kapukimpului", "Kapukimpolui"],
    "gura_humorului_10": ["Kapukodrului"],
    "gura_humorului_16": ["Jaslowetz"],
    "gura_humorului_18": ["Joseffalva"],
    "gura_humorului_24": ["Plesch"],
    "gura_humorului_26": ["Pojeni", "Pojeny"],
    "radauti_02": ["Badeutz, Romanisch-", "Romanisch - Badautz"],
    "radauti_03": ["Badeutz, Deutsch-", "Deutsch-Badautz"],
    "radauti_09": ["Fratautz, Alt-, Romanisch-", "Fratautz Alt-, Romanisch", "Romanisch-Alt-Fratautz"],
    "radauti_10": ["Fratautz, Alt-, Deutsch-", "Fratautz Alt-, Deutsch", "Deutsch - Alt - Fratautz"],
    "radauti_16": ["Milleschoutz, Ober-", "Milleschoutz"],
    "radauti_18": ["Satulmare, Romanisch-", "Romanisch - Satulmare"],
    "radauti_19": ["Satulmare, Deutsch-", "Deutsch - Satulmare"],
    "radauti_23": ["Szypot", "Schipot"],
    "radauti_27": ["Wollowetz", "Wolowetz"],
    "siret_00": ["Sereth"],
    "siret_12": ["Fontina alba"],
    "siret_22": ["Onufry, St.", "St. Onufry"],
    "siret_24": ["Pojeni", "Pojeny"],
    "siret_28": ["Slobodzia-Berlince", "Slobodzia Berlince"],
    "siret_30": ["Stanestie, Unter-", "Stanestie Unter-"],
    "siret_31": ["Stanestie, Ober-", "Stanestie Ober-"],
    "siret_34": ["Tereblestie, Romanisch-", "Romanisch-Tereblestie"],
    "siret_35": ["Tereblestie, Deutsch-", "Deutsch-Tereblestie"],
    "storojinet_02": ["Banilla, Moldauisch-", "Banilla moldauisch"],
    "storojinet_04": ["Broszkoutz, Neu-"],
    "storojinet_05": ["Broszkoutz, Alt-"],
    "storojinet_08": ["Cziresz", "Czeresz"],
    "storojinet_24": ["Petroutz"],
    "storojinet_25": ["Komarestie, Slobodzia-", "Komarestie Slobodzia"],
    "storojinet_27": ["Ropcze"],
    "suceava_00": ["Suczawa"],
    "suceava_01": ["Balaczana"],
    "suceava_14": ["Illie St.", "St. Illie"],
    "suceava_16": ["Itzkani, Bahnhof-"],
    "suceava_17": ["Itzkani, Neu-", "Itzkany Neu-"],
    "suceava_18": ["Lipoweni", "Lipoveni"],
    "suceava_21": ["Ludihumora"],
    "suceava_24": ["Mitoka-Dragomirna", "Mitoka"],
    "suceava_25": ["Parhoutz"],
    "suceava_26": ["Petroutz"],
    "suceava_27": ["Reuseni", "Reusseny"],
    "suceava_34": ["Slobodzia, auch Milleschoutz", "Slobodzia oder Unter-Milleschoutz"],
    "suceava_39": ["Uidestie", "Ujdestie"],
    "vascauti_00": ["Waschkoutz am Czeremosch", "Waschkoutz am Cseremosch", "Waszkoutz am Czeremosz"],
    "vascauti_01": ["Berbestie"],
    "vascauti_02": ["Banilla, Russisch-", "Banilla russisch", "Russisch-Banilla"],
    "vascauti_04": ["Kalinestie"],
    "vascauti_10": ["Ostra"],
    "vascauti_11": ["Banilla, Slobodzia-", "Banilla Slobodzia"],
    "vascauti_12": ["Stanestie, Unter-", "Stanestie Unter-"],
    "vascauti_13": ["Stanestie, Ober-", "Stanestie Ober-"],
    "vascauti_14": ["Willawcze", "Wilaucze"],
    "vascauti_15": ["Woloka"],
    "vijnita_00": ["Wiznitz"],
    "vijnita_01": ["Bahna"],
    "vijnita_02": ["Berhometh am Sereth", "Berhometh"],
    "vijnita_04": ["Kisselitze", "Kiseliczeni"],
    "vijnita_06": ["Dichtinetz", "Dichtenitz"],
    "vijnita_07": ["Dolhopole"],
    "vijnita_08": ["Jablonitza"],
    "vijnita_10": ["Lukawetz"],
    "vijnita_11": ["Marenicze", "Mareniczeni"],
    "vijnita_14": ["Millie"],
    "vijnita_15": ["Petrasze", "Petraszeni"],
    "vijnita_17": ["Podzaharycz", "Podzacharycz"],
    "vijnita_18": ["Uscie-Putilla"],
    "vijnita_21": ["Rostoki"],
    "vijnita_23": ["Storonetz-Putilla"],
    "vijnita_24": ["Szipoth am Sereth", "Szypot", "Szipoth"],
    "zastavna_19": ["Czarny potok", "Czarnypotok"],
    "zastavna_28": ["Zwiniacze", "Zwiniaczka"],
}

# Secondary 1869/1880/1890 Gemeinden that merged into a 1910 Nistor commune:
EXTRA_MERGED_GEMEINDEN = {
    "cernauti_rural_31": ["Burdey"],             # 1869 Rewna mit Burdey
    "campulung_13": ["Schwarzthal"],             # 1869/1880/1890 Schwarzthal -> Gemine
    "cotman_09": ["Laszkówka Neu"],              # 1869 Laszkowka Alt + Neu -> Lascuvca
    "cotman_23": ["Pleschnitza", "Samsonówka"],  # 1869 Zeleneu + Pleschnitza + Samsonowka -> Zeleneu
    "vijnita_02": ["Czereszenka", "Lopuszna"],   # 1869 braced with Berhometh
    "vijnita_10": ["Lipoweny"],                  # 1869 braced Lukawetz + Lipoweny
    "vijnita_21": ["Szpetki"],                   # 1869 braced Rostoki + Szpetki
}

# Parent communes in 1869 (before 1870s splits):
SPLIT_PARENTS_1869 = {
    ("radauti_02", "radauti_03"): ("Radautz", "Badeutz"),
    ("radauti_18", "radauti_19"): ("Radautz", "Satulmare"),
    ("siret_34", "siret_35"): ("Sereth", "Tereblestie"),
    ("storojinet_04", "storojinet_05"): ("Storożynetz", "Broschkoutz"),
}


def attach_gutsgebiete(gem_rows, gut_rows):
    """Attach every Gutsgebiet to its matching Gemeinde in the same district/court (except Eisenau -> standalone)."""
    bundles = {i: {"gem": g, "guts": []} for i, g in enumerate(gem_rows)}
    eisenau = []
    unattached = []

    GUT_HINTS = {
        "franzthal": "molodia",
        "dragoschanka": "czerepkoutz",
        "dragoszanka": "czerepkoutz",
        "gura molnitza": "terescheny",
        "stezeroja": "woronetz",
        "gura miresi": "bunestie",
        "guramiressi": "bunestie",
        "hriatzka": "lisaura",
        "theodorowka": "solonetz",
        "freudenthal": "watra moldawitza",
        "louisenthal": "pozoritta",
        "luisenthal": "pozoritta",
        "hardeggthal": "furstenthal",
        "iswor": "szypot",
        "koszczuja": "banilla",
        "alexandersdorf": "berhometh",
        "katharinendorf": "berhometh",
        "lopuszna": "berhometh",
        "mihodra": "lukawetz",
        "putilla": "uscie putilla",
        "meritzei": "meretzei",
        "mamastiora": "manastiora",
        "wilawcze": "wilaucze",
        "rapuzynetz": "repu",
        "hilcze": "panka",
        "kornoluncze": "bajaschestie",
    }

    for gut in gut_rows:
        gn_low = norm(gut["name"])
        if gn_low.startswith("eisenau"):
            eisenau.append(gut)
            continue

        gtok = canon_tokens(gut["name"].split("-")[0] if "-" in gut["name"] and not any(
            norm(gut["name"]).startswith(p) for p in ("st ", "russ", "alt", "neu", "ober", "unter", "slobod")
        ) else gut["name"])
        matched_idx = None

        same_court = [
            (i, b["gem"]) for i, b in bundles.items()
            if b["gem"]["district"] == gut["district"] and b["gem"]["court"] == gut["court"]
        ]
        same_dist = [
            (i, b["gem"]) for i, b in bundles.items()
            if b["gem"]["district"] == gut["district"]
        ]

        for pool in (same_court, same_dist):
            for i, g in pool:
                ct = canon_tokens(g["name"])
                if ct and gtok and (ct == gtok or set(gtok).issubset(set(ct)) or set(ct).issubset(set(gtok))):
                    matched_idx = i
                    break
            if matched_idx is not None:
                break

        if matched_idx is None:
            for hk, htarget in GUT_HINTS.items():
                if hk in gn_low:
                    for i, g in same_dist:
                        if htarget in norm(g["name"]):
                            matched_idx = i
                            break
                    if matched_idx is not None:
                        break

        if matched_idx is None:
            first_w = gn_low.split()[0] if gn_low else ""
            if len(first_w) >= 5:
                for pool in (same_court, same_dist):
                    for i, g in pool:
                        if first_w[:5] in norm(g["name"]):
                            matched_idx = i
                            break
                    if matched_idx is not None:
                        break

        if matched_idx is None and same_court:
            for i, g in same_court:
                if norm(gut["court"])[:5] in norm(g["name"]):
                    matched_idx = i
                    break
            if matched_idx is None:
                matched_idx = same_court[0][0]
            unattached.append((gut["district"], gut["court"], gut["name"], gut["total"], bundles[matched_idx]["gem"]["name"]))

        if matched_idx is not None:
            bundles[matched_idx]["guts"].append(gut)
        else:
            unattached.append((gut["district"], gut["court"], gut["name"], gut["total"], "NONE"))

    return bundles, eisenau, unattached


def match_year_to_1910(yr, rows_yr, rows_1910):
    cz_orts = [r for r in rows_yr if r["district"].startswith("Stadt") and r["level"] == "ortschaft"]
    cz_parent = [r for r in rows_yr if r["district"].startswith("Stadt") and r["level"] == "gemeinde"]
    gem_rows = [r for r in rows_yr if not r["district"].startswith("Stadt") and r["level"] == "gemeinde"]
    gut_rows = [r for r in rows_yr if not r["district"].startswith("Stadt") and r["level"] == "gutsgebiet"]

    orphan_mihowa = [r for r in rows_yr if r["district"] == "Wiżnitz" and "Mihowa [missing" in r.get("parent_name", "")]

    # Note: in 1880 Wiznitz, Gutsgebiete for Berhometh, Ispass, Karapczeu, Lukawetz, Mega, Mihowa ARE on p.25
    # even though their Gemeinden were on missing p.24! Separate those orphan Gutsgebiete cleanly so they don't
    # get attached to Millie/Wiznitz by fallback!
    orphan_wiznitz_guts_1880 = []
    if yr == 1880:
        clean_guts = []
        for g in gut_rows:
            if g["district"] == "Wiżnitz" and any(norm(g["name"]).startswith(p) for p in ("berhometh", "ispass", "karapczeu", "lukawetz", "mega", "mihowa")):
                orphan_wiznitz_guts_1880.append(g)
            else:
                clean_guts.append(g)
        gut_rows = clean_guts

    bundles, eisenau_guts, fallback_guts = attach_gutsgebiete(gem_rows, gut_rows)
    used_bundles = set()

    results = {}
    status_counts = {}

    for r10 in rows_1910:
        lid = r10["id"]
        dc = r10["district_code"]
        nr = int(r10["nr"])

        if dc == "cernauti_urban":
            if yr == 1890:
                order_names = ["czernowitz", "horecza", "kaliczanka", "klokuczka", "manasteriska", "rosch"]
                target_sub = order_names[nr]
                hit = next((x for x in cz_orts if norm(x["name"]).startswith(target_sub)), None)
                results[lid] = {"status": "exact_1to1_vorstadt", "rows": [hit] if hit else [], "parent_city": cz_parent[0] if (nr == 0 and cz_parent) else None}
            else:
                if nr in (0, 1, 2, 3):
                    order_names = ["landeshauptstadt" if yr == 1869 else "czernowitz", "horecza", "kaliczanka", "klokuczka"]
                    target_sub = order_names[nr]
                    hit = next((x for x in cz_orts if norm(x["name"]).startswith(target_sub)), None)
                    results[lid] = {"status": "exact_1to1_vorstadt", "rows": [hit] if hit else [], "parent_city": cz_parent[0] if (nr == 0 and cz_parent) else None}
                elif nr == 4:
                    results[lid] = {"status": "merged_in_rosch_vorstadt", "rows": [], "parent_city": None}
                elif nr == 5:
                    hit = next((x for x in cz_orts if "rosch" in norm(x["name"])), None)
                    results[lid] = {"status": "combined_rosch_manasteriska", "rows": [hit] if hit else [], "parent_city": None}
            continue

        if lid == "campulung_19":
            results[lid] = {"status": "elevated_from_gutsgebiet", "rows": eisenau_guts}
            continue

        if yr == 1880 and dc in ("storojinet", "suceava"):
            results[lid] = {"status": "missing_1880_pdf_pp17_24", "rows": []}
            continue

        if yr == 1869:
            split_handled = False
            for pair, (pdist, pname) in SPLIT_PARENTS_1869.items():
                if lid in pair:
                    if lid == pair[0]:
                        b_idx = next((i for i, b in bundles.items() if b["gem"]["district"] == pdist and norm(b["gem"]["name"]).startswith(norm(pname))), None)
                        if b_idx is not None:
                            used_bundles.add(b_idx)
                            all_r = [bundles[b_idx]["gem"]] + bundles[b_idx]["guts"]
                            results[lid] = {"status": "combined_pre_split_1869", "rows": all_r}
                        else:
                            results[lid] = {"status": "unmatched", "rows": []}
                    else:
                        results[lid] = {"status": "included_in_sibling_1869", "rows": []}
                    split_handled = True
                    break
            if split_handled:
                continue
            if lid in ("radauti_12", "storojinet_01", "suceava_16"):
                results[lid] = {"status": "created_after_1869", "rows": []}
                continue

        allowed_dists = DIST_MAP[dc]
        cand_indices = [i for i, b in bundles.items() if i not in used_bundles and b["gem"]["district"] in allowed_dists]

        hit_idx = None
        if lid in EXPLICIT_ALIASES:
            for al in EXPLICIT_ALIASES[lid]:
                nal = norm(al)
                for i in cand_indices:
                    gn = norm(bundles[i]["gem"]["name"])
                    if gn == nal or gn.startswith(nal + " "):
                        q_ok = True
                        for q in ("ober", "unter", "alt", "neu", "deutsch", "romanisch", "rumanisch", "privat", "cameral", "slobodzia"):
                            if (q in nal) != (q in gn):
                                if not (lid == "radauti_16" and q == "ober") and not (lid == "vijnita_24" and q == "privat"):
                                    q_ok = False
                        if q_ok:
                            hit_idx = i
                            break
                if hit_idx is not None:
                    break

        if hit_idx is None:
            tri_parts = [x.strip() for x in r10["name_1900_trilingual"].split(",") if x.strip()]
            target_toks = [canon_tokens(x) for x in tri_parts + [r10["name_ro"]]]
            target_toks = [t for t in target_toks if t]
            for i in cand_indices:
                gt = canon_tokens(bundles[i]["gem"]["name"])
                if gt in target_toks:
                    hit_idx = i
                    break

        if hit_idx is not None:
            used_bundles.add(hit_idx)
            matched_rows = [bundles[hit_idx]["gem"]] + bundles[hit_idx]["guts"]
            st = "exact_1to1"
            if lid in EXTRA_MERGED_GEMEINDEN:
                for extra_nm in EXTRA_MERGED_GEMEINDEN[lid]:
                    ne = norm(extra_nm)
                    for j, b in bundles.items():
                        if j not in used_bundles and b["gem"]["district"] in allowed_dists and norm(b["gem"]["name"]).startswith(ne):
                            used_bundles.add(j)
                            matched_rows.extend([b["gem"]] + b["guts"])
                            st = "merged_into_1910"
            results[lid] = {"status": st, "rows": matched_rows}
        else:
            if yr == 1880 and dc in ("gura_humorului", "vascauti", "vijnita"):
                if lid == "vijnita_13" and orphan_mihowa:
                    mguts = [g for g in orphan_wiznitz_guts_1880 if norm(g["name"]).startswith("mihowa")]
                    results[lid] = {"status": "partial_1880_orphan_ortschaften", "rows": orphan_mihowa + mguts}
                else:
                    results[lid] = {"status": "missing_1880_pdf_pp17_24", "rows": []}
            else:
                results[lid] = {"status": "unmatched", "rows": []}

    unused = [
        (bundles[i]["gem"]["district"], bundles[i]["gem"]["court"], bundles[i]["gem"]["name"], bundles[i]["gem"]["total"])
        for i in bundles if i not in used_bundles
    ]
    for v in results.values():
        status_counts[v["status"]] = status_counts.get(v["status"], 0) + 1

    return results, unused, fallback_guts, status_counts


def main():
    with open("data/bukovina-1910.csv", encoding="utf-8") as f:
        r1910 = list(csv.DictReader(f))
    with open("data/bukovina-1869.csv", encoding="utf-8") as f:
        r1869 = list(csv.DictReader(f))
    with open("data/bukovina-1880.csv", encoding="utf-8") as f:
        r1880 = list(csv.DictReader(f))
    with open("data/bukovina-1890.csv", encoding="utf-8") as f:
        r1890 = list(csv.DictReader(f))

    res69, un69, fg69, sc69 = match_year_to_1910(1869, r1869, r1910)
    res80, un80, fg80, sc80 = match_year_to_1910(1880, r1880, r1910)
    res90, un90, fg90, sc90 = match_year_to_1910(1890, r1890, r1910)

    for yr, res, un, fg, sc in [(1869, res69, un69, fg69, sc69), (1880, res80, un80, fg80, sc80), (1890, res90, un90, fg90, sc90)]:
        tot_pop = sum(sum(sint(x["total"]) for x in v["rows"]) for v in res.values())
        print(f"\n================ {yr} RECONCILIATION ================")
        print("Status breakdown across 341 Nistor localities:", sc)
        print(f"Total matched population across 341 localities: {tot_pop:,}")
        print(f"Unused Gemeinden ({len(un)}):", un)
        unm = [r["id"] + " (" + r["name_ro"] + ")" for r in r1910 if res[r["id"]]["status"] == "unmatched"]
        print(f"Unmatched 1910 rows ({len(unm)}):", unm)
        if fg:
            print(f"Fallback Gutsgebiete ({len(fg)}):", fg)

    out = []
    for r in r1910:
        lid = r["id"]
        dcode = r["district_code"]
        nr = int(r["nr"])
        is_hutsul = (dcode, nr) in HUTSUL_LOCALITIES

        v69 = res69[lid]["rows"]
        v80 = res80[lid]["rows"]
        v90 = res90[lid]["rows"]

        has90 = len(v90) > 0 and dcode != "cernauti_urban"
        pop90 = sum(sint(x["total"]) for x in v90) if v90 else None
        houses90 = sum(sint(x["houses"]) for x in v90) if v90 else None

        if has90:
            rom90 = sum(sint(x["lang_romanian"]) for x in v90)
            rut_raw90 = sum(sint(x["lang_ruthenian"]) for x in v90)
            lip90 = sum(sint(x["fn_lipovan"]) for x in v90)
            rut_net90 = max(0, rut_raw90 - lip90)
            hut90 = rut_net90 if is_hutsul else 0
            rut90 = 0 if is_hutsul else rut_net90
            evr90 = sum(sint(x["rel_jewish"]) for x in v90)
            ger_lang90 = sum(sint(x["lang_german"]) for x in v90)
            ger90 = max(0, ger_lang90 - evr90)
            pol90 = sum(sint(x["fn_polish"]) for x in v90)
            mag90 = sum(sint(x["fn_magyar"]) for x in v90)
            oth90 = max(0, pop90 - (rom90 + rut90 + hut90 + evr90 + ger90 + pol90 + mag90 + lip90))
            orth90 = sum(sint(x["rel_orthodox"]) for x in v90)
            cath90 = sum(sint(x["rel_catholic"]) for x in v90)
            gk90 = sum(sint(x["fn_greek_catholic"]) for x in v90)
            evang90 = sum(sint(x["fn_evangelical"]) for x in v90)
        else:
            rom90 = rut90 = hut90 = evr90 = ger90 = pol90 = mag90 = lip90 = oth90 = None
            orth90 = cath90 = gk90 = evang90 = None

        pop80 = sum(sint(x["total"]) for x in v80) if v80 else None
        houses80 = sum(sint(x["houses"]) for x in v80) if v80 else None
        has80_eth = len(v80) > 0 and dcode != "cernauti_urban" and res80[lid]["status"] != "partial_1880_orphan_ortschaften"
        if has80_eth:
            rom80 = sum(sint(x["lang_romanian"]) for x in v80)
            rut_raw80 = sum(sint(x["lang_ruthenian"]) for x in v80)
            hut80 = rut_raw80 if is_hutsul else 0
            rut80 = 0 if is_hutsul else rut_raw80
            evr80 = sum(sint(x["rel_jewish"]) for x in v80)
            ger_lang80 = sum(sint(x["lang_german"]) for x in v80)
            ger80 = max(0, ger_lang80 - evr80)
            lang_oth80 = sum(sint(x["lang_other"]) for x in v80)
            orth80 = sum(sint(x["rel_orthodox"]) for x in v80)
            cath80 = sum(sint(x["rel_catholic"]) for x in v80)
        else:
            rom80 = rut80 = hut80 = evr80 = ger80 = lang_oth80 = orth80 = cath80 = None

        pop69 = sum(sint(x["total"]) for x in v69) if v69 else None
        houses69 = sum(sint(x["houses"]) for x in v69) if v69 else None

        out.append({
            "id": lid,
            "district_code": dcode,
            "district_ro": r["district_ro"],
            "name_ro": r["name_ro"],
            "status_1869": res69[lid]["status"],
            "houses_1869": houses69,
            "total_1869": pop69,
            "status_1880": res80[lid]["status"],
            "houses_1880": houses80,
            "total_1880": pop80,
            "romani_1880": rom80,
            "ruteni_1880": rut80,
            "hutani_1880": hut80,
            "evrei_1880": evr80,
            "germani_1880": ger80,
            "lang_other_pol_mag_1880": lang_oth80,
            "rel1880_orthodox": orth80,
            "rel1880_catholic_all": cath80,
            "status_1890": res90[lid]["status"],
            "houses_1890": houses90,
            "total_1890": pop90,
            "romani_1890": rom90,
            "ruteni_1890": rut90,
            "hutani_1890": hut90,
            "evrei_1890": evr90,
            "germani_1890": ger90,
            "poloni_1890": pol90,
            "maghiari_1890": mag90,
            "lipoveni_1890": lip90,
            "altii_1890": oth90,
            "rel1890_orthodox": orth90,
            "rel1890_catholic_all": cath90,
            "rel1890_greek_catholic": gk90,
            "rel1890_evangelical": evang90,
            "houses_1900": sint(r["houses_1900"]),
            "total_1900": sint(r["total_1900"]),
            "total_1910": sint(r["total_1910"]),
        })

    out_path = "data/bukovina-longitudinal-1869-1910.csv"
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0].keys()))
        w.writeheader()
        w.writerows(out)
    print(f"\nWrote {len(out)} longitudinal rows to {out_path}")


if __name__ == "__main__":
    main()
