"""Build src/data/breeds.ts and breeds.en.ts from the computed results and the written texts.
Input folder (argument 1): state.json, ages.tsv, links.json (from confirm_links.py), old_it.json, old_en.json, new_entries.txt, origins_checked.tsv, first_version_checked.tsv,
profiles/*.txt and type_texts.txt (texts of the profiles, see profile_texts.py)
Output folder (argument 2)."""
import csv, json, sys, statistics as st, re, math
import profile_texts as pt
src, out = sys.argv[1], sys.argv[2]
J = lambda f: json.load(open(f"{src}/{f}"))
S, IT, EN = J("state.json"), J("old_it.json"), J("old_en.json")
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
"selvatico": ("Lupi", "Wolves", "Lupi grigi di varie parti del mondo. Non sono razze: sono i parenti selvatici del cane e servono da confronto", "Grey wolves from various parts of the world. They are not breeds: they are the dog's wild relatives and serve as a comparison", "#8a94a6"),
"villaggio": ("Cani di villaggio", "Village dogs", "Cani che vivono liberi accanto alle persone, senza un allevatore che scelga le coppie. Qui il gruppo segue la regione, non la parentela", "Dogs that live free beside people, with no breeder choosing the pairs. Here the group follows the region, not kinship", "#bfa96e"),
"basale": ("Asia e Artico", "Asia and the Arctic", "Il ramo che si è separato più nettamente dalle razze europee: cani giapponesi e cinesi, piccoli cani tibetani, cani da slitta, dingo", "The branch most clearly separate from European breeds: Japanese and Chinese dogs, small Tibetan dogs, sled dogs, the dingo", "#d2b07a"),
"oriente": ("Africa e Medio Oriente", "Africa and the Middle East", "Il Basenji, i levrieri orientali e i grandi guardiani del gregge di Turchia, Iran e Caucaso. Mestieri diversi, ma DNA vicino", "The Basenji, the eastern sighthounds and the large flock guardians of Turkey, Iran and the Caucasus. Different jobs, but similar DNA", "#d98f4e"),
"nordico": ("Spitz scandinavi", "Scandinavian spitz", "Cani del nord con orecchie dritte e coda arrotolata, usati per la caccia e con il bestiame. Husky e Malamute stanno invece con Asia e Artico", "Northern dogs with upright ears and curled tail, used for hunting and with livestock. Husky and Malamute sit instead with Asia and the Arctic", "#8fb8c9"),
"spitz": ("Spitz tedeschi e volpini", "German spitz and allies", "Gli spitz da casa e da compagnia dell'Europa centrale, dal Keeshond al Pomerania, con il Volpino italiano e lo Spitz giapponese", "The house and companion spitz of central Europe, from Keeshond to Pomeranian, with the Volpino Italiano and the Japanese Spitz", "#9fc7b0"),
"mediterraneo": ("Levrieri e podenchi mediterranei", "Mediterranean hounds", "Cani da coniglio snelli e con le orecchie dritte, delle isole e delle coste del Mediterraneo e del Portogallo", "Slender rabbit dogs with upright ears, from the islands and coasts of the Mediterranean and from Portugal", "#e3c25f"),
"levriero": ("Levrieri europei", "European sighthounds", "I cani fatti per la corsa, che cacciano a vista: dal Greyhound al Borzoi, fino ai grandi levrieri irlandesi e scozzesi", "The dogs built for running, which hunt by sight: from the Greyhound to the Borzoi and the large Irish and Scottish hounds", "#e09a86"),
"pastore": ("Pastori britannici", "British herders", "I cani da conduzione britannici, che muovono e radunano il bestiame, e le razze australiane e americane nate da loro", "British herding dogs, which move and gather livestock, and the Australian and American breeds that came from them", "#7fa7d6"),
"lupino": ("Pastore tedesco e affini", "German Shepherd and allies", "Il Pastore tedesco, i pastori belgi, i pastori del Nord Italia e le razze nate da incroci con il lupo", "The German Shepherd, the Belgian shepherds, the herders of northern Italy and the breeds born from crosses with wolves", "#6f8fc4"),
"pastoreEU": ("Pastori continentali", "Continental herders", "Cani da conduzione francesi, ungheresi, iberici, polacchi e olandesi. Hanno lo stesso mestiere, ma sono parenti solo alla lontana", "French, Hungarian, Iberian, Polish and Dutch herding dogs. They share a job but are only distant relatives", "#a7b6e0"),
"guardianoIT": ("Guardiani italiani", "Italian livestock guardians", "I cani che difendono il gregge, senza guidarlo, dall'Abruzzo alla Sicilia. Hanno due parentele: una con i cani del Medio Oriente e una con il Pastore tedesco. La mappa ne mostra bene una sola", "The dogs that defend the flock, without driving it, from the Abruzzo to Sicily. They have two sets of relatives: the dogs of the Middle East and the German Shepherd. The map can show only one of them well", "#f0e6b8"),
"guardiano": ("Altri guardiani d'Europa", "Other European livestock guardians", "I cani che difendono il gregge su Pirenei, Carpazi e montagne iberiche. Stesso lavoro, parentela debole. I guardiani turchi e caucasici stanno con Africa e Medio Oriente", "The dogs that defend the flock on the Pyrenees, the Carpathians and the Iberian mountains. Same work, weak kinship. Turkish and Caucasian guardians sit with Africa and the Middle East", "#d8d0bd"),
"alpino": ("Cani alpini e da montagna", "Alpine and mountain dogs", "Bovari svizzeri, San Bernardo, Leonberger e Terranova: grandi cani da cascina, da tiro e da soccorso", "Swiss mountain dogs, Saint Bernard, Leonberger and Newfoundland: large farm, draught and rescue dogs", "#b89a86"),
"molosso": ("Mastini e tipi bull", "Mastiffs and bull types", "Mastini, bulldog e bull terrier: cani robusti da guardia e da presa. Qualche terrier è qui perché lo dice il DNA, non il nome", "Mastiffs, bulldogs and bull terriers: sturdy guard and catch dogs. A few terriers are here because their DNA says so, not their name", "#c97b6b"),
"terrier": ("Terrier", "Terriers", "Piccoli cacciatori di topi, volpi e tassi, quasi tutti di origine britannica, con i terrier americani da fattoria", "Small hunters of rats, foxes and badgers, almost all of British origin, with the American farm terriers", "#c9a0c4"),
"pinscher": ("Pinscher e schnauzer", "Pinschers and schnauzers", "Cani tedeschi da fattoria e da guardia, dal Pinscher nano al Rottweiler, con il Terrier nero russo", "German farm and guard dogs, from the Miniature Pinscher to the Rottweiler, with the Black Russian Terrier", "#a98bd0"),
"segugio": ("Segugi", "Scent hounds", "Cani che inseguono la selvaggina seguendone l'odore, spesso in gruppo e abbaiando. Qui ci sono anche i due segugi italiani", "Dogs that chase game by following its scent, often in a pack and giving voice. The two Italian segugi are here too", "#94b37a"),
"ferma": ("Cani da ferma", "Pointing dogs", "Cani che trovano gli uccelli e si bloccano per indicarli al cacciatore: bracchi, setter e griffoni", "Dogs that find birds and freeze to show them to the hunter: pointers, setters and griffons", "#6fae92"),
"spaniel": ("Spaniel", "Spaniels", "Cani che fanno alzare in volo gli uccelli e li riportano, con i piccoli spaniel inglesi da compagnia", "Dogs that flush birds into the air and bring them back, with the small English companion spaniels", "#57b0a8"),
"riporto": ("Retriever", "Retrievers", "Cani che recuperano la selvaggina abbattuta e la consegnano, spesso dall'acqua: Labrador, Golden e affini", "Dogs that find shot game and bring it back, often from water: Labrador, Golden and allies", "#4f9fb5"),
"compagnia": ("Compagnia e barboni", "Companions and poodles", "Bichon, barboni, piccoli cani da compagnia europei e cani senza pelo. È il gruppo meno compatto: alcuni sono qui perché non somigliano a nessun altro", "Bichons, poodles, small European companion dogs and hairless dogs. A loose group: some are here because they are not close to any other", "#d79bb0"),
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
YEAR, AGE_MIN, AGE_MAX = 2026, 15, 120000
ages = {r["id"]: r for r in csv.DictReader(open(f"{src}/ages.tsv"), delimiter="\t", quoting=csv.QUOTE_NONE)}
height = lambda years: round(math.log(years / AGE_MIN) / math.log(AGE_MAX / AGE_MIN), 4)
TYPES = {r["type"]: r for r in csv.DictReader(open(f"{src}/types.tsv"), delimiter="\t", quoting=csv.QUOTE_NONE)}
breed_types = {r["id"]: r for r in csv.DictReader(open(f"{src}/breed_types.tsv"), delimiter="\t", quoting=csv.QUOTE_NONE)}
since = lambda year: YEAR - year - (1 if year < 0 else 0)   # there is no year 0
# Nothing found: a plausible order of magnitude, declared as an assumption.
ASSUMED = {"carolina-dog": 500, "zerdava": 150,
           # no year of its own in any source: that of its sister breed
           "anglo-francais-tricolore": 150}
def age_of(i):
    r, k = ages.get(i), breed_types.get(i)
    club = dict(ageEvent=r["event"], ageYear=int(r["value"])) if r and r["kind"] != "lineage" else {}
    link = lambda q: dict(ageSource=dict(label=q["source_name"], url=q["source_url"]))
    if k:
        sure = dict(ageCertainty=k["certainty"], **(dict(ageContinuity=k["continuity"]) if k["continuity"] else {}), **(dict(ageDnaYears=int(k["dna_years"])) if k["dna_years"] else {}))
        if k["created_year"]:
            y = int(k["created_year"])
            return dict(age=YEAR - y, ageKind="founding", ageEvent="born", ageYear=y, **sure, **link(k))
        own = since(int(k["record_year"])) if k["record_year"] else 0
        record = dict(ageRecord=int(k["record_year"])) if own else {}
        if not k["type"]: return dict(age=own, ageKind="type", **record, **sure, **club, **link(k))
        q = TYPES[k["type"]]; age = since(int(q["year"]))
        return dict(age=max(age, own), ageKind="type", ageType=k["type"], ageRange=[max(age, own), max(int(q["oldest"]), own)], **record, **sure, **club, **link(k if own > age else q))
    if r and r["kind"] == "lineage":
        span = dict(ageRange=[int(r["low"]), int(r["high"])]) if r["low"] else {}
        return dict(age=int(r["value"]), ageKind="lineage", **span, ageCertainty="medium", **link(r))
    if r and r["event"] == "born": return dict(age=YEAR - int(r["value"]), ageKind="founding", ageCertainty="high", **club, **link(r))
    return dict(age=ASSUMED[i], ageKind="assumed", **club)
rows, ens = [], {}
LINEAGES = {r["id"]: r for r in csv.DictReader(open(f"{src}/lineages.tsv"), delimiter="\t")}   # from separate_lineages.py
PROFILES, TYPE_TEXTS = pt.load_profiles(src), pt.load_types(src)
MEDIAN = st.median(d["div"] for d in D.values() if d["n"] >= 3 and d["group"] not in ("selvatico", "villaggio"))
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
        b, q = ov[i], en_old[i]; ni, oi, ne, oe = b["name"], b["origin"], q["name"], q["origin"]
        if c := CHECKED_OLD.get(i):
            oi, oe = c["origin_it"], c["origin_en"]
            if c["origin_status"] == "unverified": oi += " (origine non verificata)"; oe += " (origin not verified)"
    else:
        r = newid[i]; ni, oi, ne, oe = r[2], r[3], en_name(r), r[4]
    age = age_of(i); text = PROFILES[i]
    div = d["div"] if d else ov[i]["diversity"]
    st_ = "estimate" if not d else "uncertain" if d["n"] < 3 else "measured"
    so = list(d["src"]) if d else []
    near = [(name_it(x), name_en(x)) for x in d["near"][:3]] if d else []
    kin = pt.kin(i, d, near, [D[x]["group"] == g for x in d["near"][:3]] if d else [], text["dna"])
    known, guess = pt.age(i, dict(age, clade=g), text, TYPE_TEXTS); varied = pt.diversity(i, d, div, MEDIAN)
    form = pt.formed(dict(age, clade=g))
    past, past_en = {}, {}
    if age["ageKind"] == "type":   # three separate dates: first evidence (ageKnown), origin, modern breed
        status, begun, begun_src = pt.start(i, LINEAGES.get(i)); born = pt.modern(i, ages.get(i))
        past = dict(startStatus=status, startNote=begun[0], startSources=begun_src, modernNote=born[0])
        if i in ages: past["modernSource"] = dict(label=ages[i]["source_name"], url=ages[i]["source_url"])
        if i in LINEAGES: past["branch"] = LINEAGES[i]["evidence"]
        past_en = dict(startNote=begun[1], modernNote=born[1])
    else: assert i not in LINEAGES, i
    said = " ".join((*kin, *guess, *varied, *text["about"]))
    if ("Talenti" in said or i in pt.SPLIT_TALENTI) and "talenti2018" not in so: so.append("talenti2018")
    if "Caniglia" in said: so.append("caniglia2018")
    rows.append(dict(id=i, name=ni, clade=g, antiquity=height(age["age"]), **age, diversity=div, origin=oi, formed=form[0], ox=round(x - cen[g][0], 2), oz=round(z - cen[g][1], 2),
        about=text["about"][0], aboutSource=text["source"], note=kin[0], ageKnown=known[0], ageGuess=guess[0], divNote=varied[0], **past,
        positionStatus=st_, diversityStatus="uncertain" if d and d.get("divU") else st_, samples=d["n"] if d else 0, sources=so))
    ens[i] = dict(name=ne, origin=oe, formed=form[1], about=text["about"][1], note=kin[1], ageKnown=known[1], ageGuess=guess[1], divNote=varied[1], **past_en)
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
tail = tail.replace("export const ANTIQUITY_SPAN = 26;", f"""export const ANTIQUITY_SPAN = 59.24;

/** Estremi della scala delle età, in anni. */
export const AGE_MIN = {AGE_MIN};
export const AGE_MAX = {AGE_MAX};

/** Quota da 0 a 1 di un'età in anni, su scala logaritmica: ogni gradino uguale moltiplica l'età per lo stesso fattore. */
export function ageHeight(years: number): number {{
  return Math.log(years / AGE_MIN) / Math.log(AGE_MAX / AGE_MIN);
}}""")
tail = re.sub(r"export function (antiquityWord|diversityWord).*?\n}\n\n", "", tail, flags=re.S)
tail, k = re.subn(r"phi: 1\.02", "phi: 1.27", tail); assert k == 1  # lower eye: the heights are what the first view should show
INS = {i["id"]: [i["label"], i["detail"], EN["INSIGHTS_EN"][i["id"]]["label"], EN["INSIGHTS_EN"][i["id"]]["detail"]] for i in IT["INSIGHTS"]}
INS_TEXT = {  # id: (label it, detail it, label en, detail en)
"lupo-euroasiatico": ("La radice selvatica", "Lupo grigio", "The wild root", "Grey wolf"),
"ngsd": ("Il ramo più lontano, in Oceania", "Cane canoro della Nuova Guinea", "The farthest branch, in Oceania", "New Guinea singing dog"),
"basenji": ("Molto diverso dalle razze europee", "Basenji", "Very different from European breeds", "Basenji"),
"lundehund": ("Quasi senza diversità", "Lundehund", "Almost no diversity", "Lundehund"),
"lupo-italiano": ("Pochi antenati, molto imparentati", "Lupo Italiano", "Few ancestors, closely related", "Lupo Italiano"),
"pastore-oropa": ("Un pastore ancora molto vario", "Pastore d'Oropa", "A herder that is still diverse", "Pastore d'Oropa"),
"maremma": ("I cani della transumanza", "Maremmano", "The dogs of the droving roads", "Maremma Sheepdog"),
"cirneco": ("Non è il Levriero meridionale", "Cirneco dell'Etna", "Not the Levriero Meridionale", "Cirneco dell'Etna"),
"fonnese": ("Stesso mestiere, altra origine", "Cane Fonnese", "Same job, other origin", "Cane Fonnese"),
"clc": ("Tra cane e lupo", "Cane lupo cecoslovacco", "Between dog and wolf", "Czechoslovakian Wolfdog"),
}
assert set(INS) <= set(INS_TEXT)
INS = {k: list(v) for k, v in INS_TEXT.items()}
ids = " | ".join(q(g) for g in order)
o = f'''// File generato da analysis/build_catalogue.py: modificare i testi e i dati lì, non qui.
// Generated by analysis/build_catalogue.py: edit texts and data there, not here.
// Posizioni calcolate da distanze genetiche; metodo in docs/METHOD.md.

export type CladeId = {ids};

/** measured = calcolato su almeno 3 animali; uncertain = su 1 o 2; estimate = nessun dato, valore stimato. */
export type Status = "measured" | "uncertain" | "estimate";

/** Quanto la fonte descrive davvero il lavoro, la forma e la regione della razza. */
export type Certainty = "high" | "medium" | "low";

/** Dal tipo antico alla razza di oggi: dna = sostenuta da DNA antico; plausible = stesso lavoro e regione, non dimostrata; weak = prove scarse, o linea interrotta o ricostruita. */
export type Continuity = "dna" | "plausible" | "weak";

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
  ageCertainty?: Certainty;
  ageContinuity?: Continuity;
  /** Con "dna": gli anni coperti dal DNA antico, dal cane antico più vecchio. */
  ageDnaYears?: number;
  ageSource?: {{ label: string; url: string }};
  /** Eterozigosi relativa: 1 = 0,105 dei siti variabili eterozigoti. */
  diversity: number;
  origin: string;
  formed: string;
  /** Scarto dal centro del gruppo; centro + scarto = posizione calcolata. */
  ox: number;
  oz: number;
  /** Che cane è, in poche parole, e da dove viene l'informazione. */
  about: string;
  aboutSource: {{ label: string; url: string }};
  /** Cosa dice il DNA sulle parentele. */
  note: string;
  /** Per i tipi: la prima testimonianza. Altrimenti l'anno di creazione o la stima dal DNA. Vuoto se non c'è nulla. */
  ageKnown: string;
  /** Età: cosa resta un'ipotesi. */
  ageGuess: string;
  /** Ramo separato da molto tempo dalle razze europee: study = secondo studi pubblicati, data = solo secondo i nostri dati. */
  branch?: "study" | "data";
  /** Solo per i tipi: origine. study = uno studio la stima, unknown = nessuna stima trovata. La prima testimonianza non è mai l'origine. */
  startStatus?: "study" | "unknown";
  startNote?: string;
  startSources?: readonly {{ label: string; url: string }}[];
  /** Solo per i tipi: nascita della razza moderna (standard, club, libro genealogico o riconoscimento). */
  modernNote?: string;
  modernSource?: {{ label: string; url: string }};
  /** Quanto la razza è varia rispetto alle altre. */
  divNote: string;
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

export type BreedText = { name: string; origin: string; formed: string; about: string; note: string; ageKnown: string; ageGuess: string; divNote: string; startNote?: string; modernNote?: string };

export const BREEDS_EN: Readonly<Record<string, BreedText>> = {
''' + "".join(f"  {q(r['id'])}: {ts(ens[r['id']])},\n" for r in rows) + "};\n\nexport const CLADES_EN: Readonly<Partial<Record<CladeId, { label: string; hint: string }>>> = {\n" + "".join(f"  {g}: {ts(dict(label=G[g][1], hint=G[g][3]))},\n" for g in order) + "};\n\nexport const INSIGHTS_EN: Readonly<Record<string, { label: string; detail: string }>> = {\n" + "".join(f"  {q(k)}: {ts(dict(label=v[2], detail=v[3]))},\n" for k, v in INS.items()) + "};\n"
open(f"{out}/breeds.en.ts", "w").write(e)
print(len(rows), "entries;", {s: sum(r["positionStatus"] == s for r in rows) for s in ("measured", "uncertain", "estimate")})
