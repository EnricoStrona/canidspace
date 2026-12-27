"""Build src/data/breeds.ts and breeds.en.ts from the computed results and the written texts.
Input folder (argument 1): state.json, ages.tsv, links.json (from confirm_links.py), old_it.json, old_en.json, edits.json, new_entries.txt, origins_checked.tsv, first_version_checked.tsv
Output folder (argument 2)."""
import csv, json, sys, statistics as st, re, math
src, out = sys.argv[1], sys.argv[2]
J = lambda f: json.load(open(f"{src}/{f}"))
S, IT, EN, ED = J("state.json"), J("old_it.json"), J("old_en.json"), J("edits.json")
NEW = [(l.rstrip("\n").split("|") + [""] * 4)[:7] for l in open(f"{src}/new_entries.txt")]
# Origins checked against kennel-club documents and papers (source_url in the file). This file wins over new_entries.txt.
CHECKED = {r["id"]: r for r in csv.DictReader(open(f"{src}/origins_checked.tsv"), delimiter="\t", quoting=csv.QUOTE_NONE)}
for e in NEW:
    if (c := CHECKED.get(e[1])) is None: continue
    e[3], e[4] = c["origin_it"], c["origin_en"]
    if c["status"] == "unverified": e[3] += " (origine non verificata)"; e[4] += " (origin not verified)"
    if e[6] == "r": e[6] = {"supported": "r", "contradicted": "21"}.get(c["recent_check"], "?")  # "?": still placed low as an estimate, but no date is stated
# Same check for the entries of the first version: origin and period.
CHECKED_OLD = {r["id"]: r for r in csv.DictReader(open(f"{src}/first_version_checked.tsv"), delimiter="\t", quoting=csv.QUOTE_NONE)}
LINKS = J("links.json")                # from confirm_links.py: the test each link passed or failed
D = S["entries"]                       # id -> measured values
G = {  # id: (label it, label en, hint it, hint en, colour)
"selvatico": ("Lupi", "Wolves", "Lupi grigi. Non sono una razza: sono la radice selvatica del cane", "Grey wolves. Not a breed: the wild root of the dog", "#8a94a6"),
"villaggio": ("Cani di villaggio", "Village dogs", "Cani liberi, raggruppati per regione. Non sono razze: qui il gruppo è geografico, non genetico", "Free-ranging dogs, grouped by region. Not breeds: this group is geographic, not genetic", "#bfa96e"),
"basale": ("Asia e Artico", "Asia and the Arctic", "Il ramo più separato dalle razze europee: cani asiatici, toy cinesi e tibetani, cani da slitta, dingo", "The branch most distinct from European breeds: Asian dogs, Chinese and Tibetan toys, sled dogs, the dingo", "#d2b07a"),
"oriente": ("Africa e Medio Oriente", "Africa and the Middle East", "Basenji, levrieri orientali e cani da guardiania turchi, iraniani e caucasici", "Basenji, eastern sighthounds and Turkish, Iranian and Caucasian guardian dogs", "#d98f4e"),
"nordico": ("Spitz scandinavi", "Scandinavian spitz", "Spitz nordici da caccia e da pastore. Husky e Malamute stanno con l'Asia e l'Artico", "Nordic hunting and herding spitz. Husky and Malamute sit with Asia and the Arctic", "#8fb8c9"),
"spitz": ("Spitz tedeschi e volpini", "German spitz and allies", "Spitz tedeschi, Pomerania, Volpino italiano, Spitz giapponese", "German spitz, Pomeranian, Volpino Italiano, Japanese Spitz", "#9fc7b0"),
"mediterraneo": ("Levrieri e podenchi mediterranei", "Mediterranean hounds", "Cirneco, Cane dei faraoni, Podenco ibicenco e podenghi portoghesi", "Cirneco, Pharaoh Hound, Ibizan Hound and Portuguese podengos", "#e3c25f"),
"levriero": ("Levrieri europei", "European sighthounds", "Da Greyhound e Whippet a Borzoi e levrieri irlandesi e scozzesi", "From Greyhound and Whippet to Borzoi and the Irish and Scottish hounds", "#e09a86"),
"pastore": ("Pastori britannici", "British herders", "Collie, Border Collie, corgi e le razze australiane e americane derivate", "Collies, corgis and the Australian and American breeds derived from them", "#7fa7d6"),
"lupino": ("Pastore tedesco e affini", "German Shepherd and allies", "Pastore tedesco, belgi, pastori italiani del Nord e cani lupo, compreso il cecoslovacco", "German and Belgian shepherds, northern Italian herders and wolfdogs, including the Czechoslovakian", "#6f8fc4"),
"pastoreEU": ("Pastori continentali", "Continental herders", "Pastori francesi, ungheresi, iberici, polacchi e olandesi. Gruppo poco compatto", "French, Hungarian, Iberian, Polish and Dutch herders. A loose group", "#a7b6e0"),
"guardianoIT": ("Guardiani italiani", "Italian livestock guardians", "Maremmano, Mastino abruzzese, Pastore della Sila e Cane di Mannara. Affini sia ai guardiani e ai cani del Medio Oriente sia al Pastore tedesco: il piano può mostrare bene un solo legame", "Maremma, Mastino Abruzzese, Pastore della Sila and Mannara's Dog. Related both to the guardians and dogs of the Middle East and to the German Shepherd: the plane can show only one of the two ties well", "#f0e6b8"),
"guardiano": ("Altri guardiani d'Europa", "Other European livestock guardians", "Cani da guardiania di Pirenei, Iberia e Carpazi. Gruppo poco compatto. I guardiani turchi e caucasici stanno con Africa e Medio Oriente", "Livestock guardians of the Pyrenees, Iberia and the Carpathians. A loose group. Turkish and Caucasian guardians sit with Africa and the Middle East", "#d8d0bd"),
"alpino": ("Cani alpini e da montagna", "Alpine and mountain dogs", "Bovari svizzeri, San Bernardo, Leonberger, Terranova", "Swiss mountain dogs, Saint Bernard, Leonberger, Newfoundland", "#b89a86"),
"molosso": ("Mastini e tipi bull", "Mastiffs and bull types", "Mastini, bulldog e bull terrier. Alcuni terrier sono qui perché lo indicano i dati", "Mastiffs, bulldogs and bull terriers. A few terriers are here because the data say so", "#c97b6b"),
"terrier": ("Terrier", "Terriers", "Terrier britannici, terrier toy e terrier americani da fattoria", "British terriers, toy terriers and American farm terriers", "#c9a0c4"),
"pinscher": ("Pinscher e schnauzer", "Pinschers and schnauzers", "Con Rottweiler e Terrier nero russo", "With the Rottweiler and the Black Russian Terrier", "#a98bd0"),
"segugio": ("Segugi", "Scent hounds", "Segugi da seguita e da traccia, compresi i due segugi italiani", "Pack and trailing hounds, including the two Italian segugi", "#94b37a"),
"ferma": ("Cani da ferma", "Pointing dogs", "Bracchi, setter, épagneul e griffoni da ferma", "Pointers, setters, French spaniels and pointing griffons", "#6fae92"),
"spaniel": ("Spaniel", "Spaniels", "Spaniel da caccia, d'acqua e toy inglesi", "Hunting, water and English toy spaniels", "#57b0a8"),
"riporto": ("Retriever", "Retrievers", "Labrador, Golden, Flat Coated e affini", "Labrador, Golden, Flat-Coated and allies", "#4f9fb5"),
"compagnia": ("Compagnia e barboni", "Companions and poodles", "Bichon, barboni, toy europei e cani nudi. Gruppo poco compatto", "Bichons, poodles, European toys and hairless dogs. A loose group", "#d79bb0"),
}
order = list(G)
ov = {b["id"]: b for b in IT["BREEDS"]}; en_old = EN["BREEDS_EN"]
newid = {r[1]: r for r in NEW}; en_name = lambda r: r[5] or r[0]
name_it = lambda i: ov[i]["name"] if i in ov else newid[i][2]
name_en = lambda i: en_old[i]["name"] if i in ov else en_name(newid[i])
# Height = age on a logarithmic scale in years: each step of the same height multiplies the age by the same factor.
# The age is that of the TYPE a breed belongs to, never the date of a kennel club, which is only shown in the profile:
# "type": oldest source found that describes this type of dog, or this breed (types.tsv, breed_types.tsv).
# "lineage": split of the population dated from DNA by a published study.
# "founding": the year in which a breed was made, by known crosses or planned selection.
# "assumed": nothing found, so the typical age of the kind of population is used and said so.
YEAR, AGE_MIN, AGE_MAX = 2026, 15, 40000
ages = {r["id"]: r for r in csv.DictReader(open(f"{src}/ages.tsv"), delimiter="\t", quoting=csv.QUOTE_NONE)}
height = lambda years: round(math.log(years / AGE_MIN) / math.log(AGE_MAX / AGE_MIN), 4)
EVENT = {"std": ("Primo standard", "First standard"), "club": ("Primo club", "First club"), "book": ("Libro genealogico", "Studbook"),
         "reg": ("Primo riconoscimento trovato", "Earliest recognition found"), "born": ("Nascita della razza", "Breed created")}
TYPES = {r["type"]: r for r in csv.DictReader(open(f"{src}/types.tsv"), delimiter="\t", quoting=csv.QUOTE_NONE)}
breed_types = {r["id"]: r for r in csv.DictReader(open(f"{src}/breed_types.tsv"), delimiter="\t", quoting=csv.QUOTE_NONE)}
since = lambda year: YEAR - year - (1 if year < 0 else 0)   # there is no year 0
# Breeds made in the kennel club era: for these the first standard, club or register is close to the making of the breed.
MADE = set("""amstaff black-russian boston-terrier bullmastiff cavalier cesky-terrier continental-bulldog dogo-argentino dutch-shepherd
malinois laekenois groenendael tervuren jagdterrier kromfohrlander norfolk norwich olde-bulldogge russian-toy silky tamaskan
teddy-roosevelt toy-fox white-swiss american-hairless large-munsterlander weimaraner kurzhaar small-swiss-hound epagneul-bleu
mini-schnauzer giant-schnauzer english-foxhound american-akita""".split())
def age_of(i, g, rec):
    r, k = ages.get(i), breed_types.get(i)
    paper = dict(ageEvent=r["event"], ageYear=int(r["value"])) if r and r["kind"] != "lineage" else {}
    if k and k["created_year"]:
        y = int(k["created_year"])
        return dict(age=YEAR - y, ageKind="founding", ageEvent="born", ageYear=y, ageSource=dict(label=k["source_name"], url=k["source_url"]))
    if r and r["kind"] == "lineage" and not (k and k["type"]):
        span = dict(ageRange=[int(r["low"]), int(r["high"])]) if r["low"] else {}
        return dict(age=int(r["value"]), ageKind="lineage", **span, ageSource=dict(label=r["source_name"], url=r["source_url"]))
    if k and k["type"]:
        q = TYPES[k["type"]]; age = since(int(q["year"])); own = since(int(k["record_year"])) if k["record_year"] else 0
        extra = dict(ageRecord=int(k["record_year"])) if k["record_year"] else {}
        return dict(age=max(age, own), ageKind="type", ageType=k["type"], ageRange=[min(age, own or 150), max(int(q["oldest"]), own)], **extra, **paper, ageSource=dict(label=q["source_name"], url=q["source_url"]))
    if k:
        y = int(k["record_year"])
        return dict(age=since(y), ageKind="type", ageRecord=y, **paper, ageSource=dict(label=k["source_name"], url=k["source_url"]))
    if r and (r["event"] == "born" or i in MADE):
        return dict(age=YEAR - int(r["value"]), ageKind="founding", **paper, ageSource=dict(label=r["source_name"], url=r["source_url"]))
    if rec: return dict(age=20 if rec == "21" else 60, ageKind="assumed", ageRange=[15, 26] if rec == "21" else [26, 126])
    if i in ("cane-villaggio-americano", "carolina-dog"): return dict(age=500, ageKind="assumed", **paper)   # mostly dogs brought after 1492
    if g in ("basale", "oriente", "villaggio"): return dict(age=2300, ageKind="assumed", ageRange=[500, 11000], **paper)
    return dict(age=150, ageKind="assumed", ageRange=[60, 500], **paper)
join = lambda a, w: a[0] if len(a) == 1 else ", ".join(a[:-1]) + f" {w} " + a[-1]
def auto(i, d):
    e = d["near"][:3]; k = d["n"]
    one = k == 1
    wolf, vd = d["group"] == "selvatico", d["group"] == "villaggio"
    kind = ("lupo", "lupi", "wolf", "wolves") if wolf else ("cane", "cani", "dog", "dogs")
    it = f"{'Un solo ' + kind[0] + ' analizzato' if one else f'{k} {kind[1]} analizzati'}{': posizione incerta' if k < 3 else ''}. "
    en = f"{'A single ' + kind[2] + ' analysed' if one else f'{k} {kind[3]} analysed'}{': the position is uncertain' if k < 3 else ''}. "
    if d["weak"]:
        it += f"I legami sono deboli con tutti i gruppi; le voci meno lontane sono {join([name_it(x) for x in e], 'e')}."
        en += f"Its ties to every group are weak; the least distant entries are {join([name_en(x) for x in e], 'and')}."
    else:
        it += f"Nei dati le voci più affini sono {join([name_it(x) for x in e], 'e')}."
        en += f"In the data the closest entries are {join([name_en(x) for x in e], 'and')}."
    if not wolf and not vd and k >= 3:
        q = d["divPct"]
        if q <= .2: it += " Diversità interna tra le più basse fra le razze."; en += " Internal diversity among the lowest of all breeds."
        elif q >= .8: it += " Diversità interna tra le più alte fra le razze."; en += " Internal diversity among the highest of all breeds."
    return it, en
CLC = ("Nasce in Cecoslovacchia dall'incrocio fra pastore tedesco e lupo dei Carpazi. Caniglia 2018 stima circa il 30% di ascendenza lupina. Quattro cani analizzati: accanto al pastore tedesco e al Saarloos, e molto più vicino ai lupi delle altre razze di questo gruppo.",
       "Born in Czechoslovakia from crosses between German Shepherds and Carpathian wolves. Caniglia 2018 estimates about 30% wolf ancestry. Four dogs analysed: beside the German Shepherd and the Saarloos, and much closer to the wolves than the other breeds of this group.")
rows, ens = [], {}
cen = {}
for g in order:
    v = [d for d in D.values() if d["group"] == g]
    cen[g] = (round(sum(d["x"] for d in v) / len(v), 2), round(sum(d["z"] for d in v) / len(v), 2))
allid = list(ov) + [r[1] for r in NEW]
pos = {i: (D[i]["x"], D[i]["z"]) for i in D}
EST = S["estimates"]                   # id -> {group,x,z}
for i in allid:
    d = D.get(i); e = EST.get(i); g = (d or e)["group"]; x, z = (d["x"], d["z"]) if d else (e["x"], e["z"])
    if i in ov:
        b = ov[i]; ni, oi, fi, no = b["name"], b["origin"], b["formed"], b["note"]; q = en_old[i]; ne, oe, fe, nn = q["name"], q["origin"], q["formed"], q["note"]
        if i in ED: no, nn = ED[i]
        if c := CHECKED_OLD.get(i):
            oi, oe, fi, fe = c["origin_it"], c["origin_en"], c["formed_it"], c["formed_en"]
            if c["origin_status"] == "unverified": oi += " (origine non verificata)"; oe += " (origin not verified)"
            if c["formed_status"] == "unverified": fi += " (non verificato)"; fe += " (not verified)"
        rec = {"XXI": "21", "XX ": "r"}.get(next((k for k in ("XXI", "XX ") if fi == f"Razza recente, {k.strip()} secolo"), ""), "")
    else:
        r = newid[i]; ni, oi, ne, oe = r[2], r[3], en_name(r), r[4]
        rec = r[6]
        fi, fe = ("C. lupus, selvatico", "C. lupus, wild") if g == "selvatico" else ("Popolazione libera", "Free-ranging population") if g == "villaggio" else ("Razza recente, XXI secolo", "Recent breed, 21st century") if rec == "21" else ("Razza recente, XX secolo", "Recent breed, 20th century") if rec == "r" else ("Epoca non verificata", "Period not verified")
        no, nn = CLC if i == "clc" else auto(i, d)
    age = age_of(i, g, rec)
    if fi.startswith("Epoca non verificata") and "ageYear" in age:
        fi, fe = (f"{e}, {age['ageYear']}" for e in EVENT[age["ageEvent"]])
    elif fi.startswith("Epoca non verificata") and age["ageKind"] == "type":
        fi, fe = "Tipo tradizionale", "Traditional type"
    elif fi.startswith("Epoca non verificata") and age["ageKind"] == "lineage":
        fi, fe = "Linea antica, datata dal DNA", "Old lineage, dated from DNA"
    div = d["div"] if d else ov[i]["diversity"]
    st_ = "estimate" if not d else "uncertain" if d["n"] < 3 else "measured"
    so = list(d["src"]) if d else []
    if i in ov and "Talenti" in no and "talenti2018" not in so: so.append("talenti2018")
    if i == "clc": so.append("caniglia2018")
    rows.append(dict(id=i, name=ni, clade=g, antiquity=height(age["age"]), **age, diversity=div, origin=oi, formed=fi, ox=round(x - cen[g][0], 2), oz=round(z - cen[g][1], 2), note=no,
        positionStatus=st_, diversityStatus="uncertain" if d and d.get("divU") else st_, samples=d["n"] if d else 0, sources=so))
    ens[i] = dict(name=ne, origin=oe, formed=fe, note=nn)
rows.sort(key=lambda r: order.index(r["clade"]))
SRC = {
"ali2020": ("Ali et al. 2020, PLOS Genetics", "https://doi.org/10.1371/journal.pgen.1008956"),
"zhang2020": ("Zhang et al. 2020, Nature Communications", "https://doi.org/10.1038/s41467-020-14515-6"),
"dog10k": ("Dog10K: Meadows et al. 2023, Genome Biology; Zenodo 8084059 (CC BY 4.0)", "https://doi.org/10.5281/zenodo.8084059"),
"talenti2018": ("Talenti et al. 2018, Ecology and Evolution; GEO GSE121027", "https://doi.org/10.1002/ece3.3842"),
"parker2017": ("Parker et al. 2017, Cell Reports; GEO GSE96736", "https://doi.org/10.1016/j.celrep.2017.03.079"),
"dreger2016profiles": ("Dreger et al. 2016, Disease Models & Mechanisms; GEO GSE90441", "https://doi.org/10.1242/dmm.027037"),
"dreger2016fonni": ("Dreger et al. 2016, Genetics; GEO GSE83160", "https://doi.org/10.1534/genetics.116.192427"),
"decker2015": ("Decker et al. 2015, Genome Research; GEO GSE70454", "https://doi.org/10.1101/gr.190314.115"),
"caniglia2018": ("Caniglia et al. 2018, BMC Genomics", "https://doi.org/10.1186/s12864-018-4916-2"),
}
q = lambda o: json.dumps(o, ensure_ascii=False)
def ts(o, ind="  "): return "{ " + ", ".join(f"{k if re.fullmatch(r'[A-Za-z_]\w*', k) else q(k)}: {q(v)}" for k, v in o.items()) + " }"
old_ts = open(f"{src}/old_breeds.ts").read(); tail = old_ts[old_ts.index("export const ANTIQUITY_BASE"):old_ts.index("export const INSIGHTS")]
tail = re.sub(r"(INITIAL_VIEW = \{\s+tx: )[-\d.]+(,\s+ty: )[\d.]+(,\s+tz: )[-\d.]+(,\s+radius: )[\d.]+", r"\g<1>0\g<2>20\g<3>0\g<4>124", tail)
for a, b in (("* 3.55", "* 2.3"), ("distance < 9)", "distance < 8)"), ("distance < 18)", "distance < 16)"), ("distance < 32)", "distance < 40)")):
    assert a in tail, a
    tail = tail.replace(a, b)
tail = tail.replace("export const ANTIQUITY_SPAN = 26;", f"""export const ANTIQUITY_SPAN = 52;

/** Estremi della scala delle età, in anni. */
export const AGE_MIN = {AGE_MIN};
export const AGE_MAX = {AGE_MAX};

/** Quota da 0 a 1 di un'età in anni, su scala logaritmica: ogni gradino uguale moltiplica l'età per lo stesso fattore. */
export function ageHeight(years: number): number {{
  return Math.log(years / AGE_MIN) / Math.log(AGE_MAX / AGE_MIN);
}}""")
tail = re.sub(r"export function antiquityWord.*?\n}\n\n", "", tail, flags=re.S)
tail, k = re.subn(r"phi: 1\.02", "phi: 1.27", tail); assert k == 1  # lower eye: the heights are what the first view should show
INS = {i["id"]: [i["label"], i["detail"], EN["INSIGHTS_EN"][i["id"]]["label"], EN["INSIGHTS_EN"][i["id"]]["detail"]] for i in IT["INSIGHTS"]}
INS["basenji"] = ["Antico, ma poco vario", "Basenji", "Ancient, but not diverse", "Basenji"]
INS["ngsd"][0], INS["ngsd"][2] = "Il ramo australasiatico", "The Australasian branch"
INS = {**INS, "clc": ["Fra cane e lupo", "Cane lupo cecoslovacco", "Between dog and wolf", "Czechoslovakian Wolfdog"]}
ids = " | ".join(q(g) for g in order)
o = f'''// File generato da analysis/build_catalogue.py: modificare i testi e i dati lì, non qui.
// Generated by analysis/build_catalogue.py: edit texts and data there, not here.
// Posizioni calcolate da distanze genetiche; metodo in docs/METHOD.md.

export type CladeId = {ids};

/** measured = calcolato su almeno 3 animali; uncertain = su 1 o 2; estimate = nessun dato, valore stimato. */
export type Status = "measured" | "uncertain" | "estimate";

export type AgeKind = "founding" | "type" | "lineage" | "assumed";

/** std = standard; club = club di razza; book = libro genealogico; reg = riconoscimento; born = nascita. */
export type AgeEvent = "std" | "club" | "book" | "reg" | "born";

export type Breed = {{
  id: string;
  name: string;
  clade: CladeId;
  /** Quota da 0 a 1: ageHeight(age), logaritmo dell'età in anni. */
  antiquity: number;
  /** Anni da quando la popolazione è distinta dalle altre, per la via più solida disponibile. */
  age: number;
  /** founding = anno in cui la razza è stata creata; type = prima fonte che descrive questo tipo di cane; lineage = separazione stimata dal DNA in uno studio; assumed = nessun dato, età tipica. */
  ageKind: AgeKind;
  /** Intervallo pubblicato, o plausibile se l'età è assunta. */
  ageRange?: readonly [number, number];
  ageEvent?: AgeEvent;
  ageYear?: number;
  /** Tipo di cane da cui viene l'età: chiave di AGE_TYPES. */
  ageType?: string;
  /** Anno della prima testimonianza trovata di questa razza. */
  ageRecord?: number;
  ageSource?: {{ label: string; url: string }};
  /** Eterozigosi relativa: 1 = 0,105 dei siti variabili eterozigoti. */
  diversity: number;
  origin: string;
  formed: string;
  /** Scarto dal centro del gruppo; centro + scarto = posizione calcolata. */
  ox: number;
  oz: number;
  note: string;
  positionStatus: Status;
  diversityStatus: Status;
  /** Animali analizzati. */
  samples: number;
  /** Chiavi di SOURCES. */
  sources: readonly string[];
}};

export type Clade = {{
  id: CladeId;
  label: string;
  hint: string;
  x: number;
  z: number;
  color: string;
}};

export const CLADES: Record<CladeId, Clade> = {{
'''
for g in order: o += f"  {g}: " + ts(dict(id=g, label=G[g][0], hint=G[g][2], x=cen[g][0], z=cen[g][1], color=G[g][4])) + ",\n"
o += "};\n\nexport const CLADE_ORDER: CladeId[] = [" + ", ".join(q(g) for g in order) + "];\n\n"
o += "/** Tipi di cane da cui viene l'età delle razze: come li descrive la fonte più antica trovata. */\nexport const AGE_TYPES: Readonly<Record<string, { it: string; en: string; year: number; oldest: number }>> = {\n" + "".join(f"  {q(k)}: {ts(dict(it=v['label_it'], en=v['label_en'], year=int(v['year']), oldest=int(v['oldest'])))},\n" for k, v in TYPES.items()) + "};\n\n"
o += "export const SOURCES: Readonly<Record<string, { label: string; url: string }>> = {\n" + "".join(f"  {k}: {ts(dict(label=v[0], url=v[1]))},\n" for k, v in SRC.items()) + "};\n\n"
o += "export const BREEDS: Breed[] = [\n" + "".join("  " + ts(r) + ",\n" for r in rows) + "];\n\n"
o += old_ts[old_ts.index("const idSet"):old_ts.index("export const BRIDGES")]
o += "/** Legami scelti da mostrare; la prova di ciascuno è in BRIDGE_INFO. */\nexport const BRIDGES: readonly (readonly [string, string])[] = [\n" + "".join(f"  [{q(a)}, {q(b)}],\n" for a, b, *_ in LINKS) + "];\n\n"
o += '/** measured = confermato dai nostri dati (criterio in analysis/confirm_links.py); published = trovato da uno studio con un altro metodo, non confermato qui; estimate = segnale debole, meno di 3 cani o nessun dato. */\nexport const BRIDGE_INFO: Readonly<Record<string, { status: "measured" | "published" | "estimate"; source?: string }>> = {\n' + "".join(f"  {q(a + '|' + b)}: {ts(dict(status=s, **({'source': r} if r else {})))},\n" for a, b, s, r in LINKS) + "};\n\n"
o += "/** Le cinque voci più affini secondo le distanze genetiche corrette, non secondo il piano. */\nexport const GENETIC_NEIGHBOURS: Readonly<Record<string, readonly { id: string; distance: number }[]>> = {\n" + "".join(f"  {q(i)}: [" + ", ".join(ts(dict(id=a, distance=v)) for a, v in zip(D[i]["near"], D[i]["nearD"])) + "],\n" for i in [r["id"] for r in rows] if i in D) + "};\n\n"
o += old_ts[old_ts.index("/** Niente arco"):old_ts.index("export const ANTIQUITY_BASE")] + tail
o += "export const INSIGHTS: readonly { id: string; label: string; detail: string }[] = [\n" + "".join("  " + ts(dict(id=k, label=v[0], detail=v[1])) + ",\n" for k, v in INS.items()) + "];\n"
open(f"{out}/breeds.ts", "w").write(o)
e = '''// File generato da analysis/build_catalogue.py. Generated: do not edit by hand.
import type { CladeId } from "./breeds";

export type BreedText = { name: string; origin: string; formed: string; note: string };

export const BREEDS_EN: Readonly<Record<string, BreedText>> = {
''' + "".join(f"  {q(r['id'])}: {ts(ens[r['id']])},\n" for r in rows) + "};\n\nexport const CLADES_EN: Readonly<Partial<Record<CladeId, { label: string; hint: string }>>> = {\n" + "".join(f"  {g}: {ts(dict(label=G[g][1], hint=G[g][3]))},\n" for g in order) + "};\n\nexport const INSIGHTS_EN: Readonly<Record<string, { label: string; detail: string }>> = {\n" + "".join(f"  {q(k)}: {ts(dict(label=v[2], detail=v[3]))},\n" for k, v in INS.items()) + "};\n"
open(f"{out}/breeds.en.ts", "w").write(e)
print(len(rows), "entries;", {s: sum(r["positionStatus"] == s for r in rows) for s in ("measured", "uncertain", "estimate")})
