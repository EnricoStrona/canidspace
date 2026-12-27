"""Texts of the profiles, Italian and English. Used by build_catalogue.py.

What is written by hand: analysis/profiles/*.txt (each breed) and analysis/type_texts.txt (what the oldest source says).
What is composed here: the sentences that report computed values, so that they always match the data.

Format of profiles/*.txt, one block per entry:
  @id|Wikipedia page, or name of another source|URL (only if it is not a Wikipedia page)
  Italian line, then English line: what the dog is
  ~ two lines (it, en): what a document says about its age, when the entry has no type
  ? two lines (it, en): what is a hypothesis or uncertain
  ! two lines (it, en): a further result from DNA
"""
import glob, re
from urllib.parse import quote

# Inbreeding coefficient F of the Italian breeds, Talenti et al. 2018, table 2. Also checked by scripts/verifica-catalogo.mjs.
TALENTI_F = {
    "bergamasco": .220, "bolognese": .147, "bracco": .139, "cane-corso": .139, "cirneco": .222, "fonnese": .162, "italian-greyhound": .250,
    "lagotto": .171, "levriero-meridionale": .220, "lupino-gigante": .141, "lupo-italiano": .478, "mannara": .114, "maremma": .124,
    "mastino-abruzzese": .026, "neapolitan": .318, "pastore-lessinia": .079, "pastore-sila": .092, "pastore-oropa": .043,
    "segugio-forte": .088, "segugio-raso": .117, "spinone": .136, "volpino": .213,
}
BASE = .3109  # distance of an unrelated pair: sharing = BASE - distance
# The same caution in a few wordings, so that browsing many profiles is not tedious.
PLAUSIBLE = [
    ("Che i cani di oggi discendano proprio da quelli è plausibile: stesso lavoro e zone vicine. Nessuno però l'ha dimostrato.", "That today's dogs descend from those is plausible: same work and nearby areas. But nobody has proven it."),
    ("Il lavoro è lo stesso e la zona è vicina, quindi la discendenza è credibile. Manca però una prova, per esempio dal DNA antico.", "The work is the same and the area is close, so descent is credible. There is no proof, though, for example from ancient DNA."),
    ("Tra quei cani e quelli di oggi una continuità è possibile, ma non dimostrata: sappiamo che il mestiere esisteva, non chi discende da chi.", "Continuity between those dogs and today's is possible but not proven: we know that the job existed, not who descends from whom."),
]
MARK = {"~": "age", "?": "guess", "!": "dna"}


def blocks(text):
    text = re.sub(r"^#.*\n", "", text, flags=re.M)
    return [b.strip().split("\n") for b in re.split(r"^@", text, flags=re.M)[1:]]


def load_profiles(src):
    out = {}
    for f in sorted(glob.glob(f"{src}/profiles/*.txt")):
        for head, it, en, *rest in blocks(open(f).read()):
            id_, title, url = (head.split("|") + [""])[:3]
            if not url: title, url = f'Wikipedia (en), "{title}"', "https://en.wikipedia.org/wiki/" + quote(title.replace(" ", "_"), safe="()_,'")
            p = dict(about=(it, en), source=dict(label=title, url=url), age=[], guess=[], dna=[])
            assert id_ not in out and len(rest) % 2 == 0, head
            for a, b in zip(rest[::2], rest[1::2]):
                assert a[0] == b[0], head
                p[MARK[a[0]]].append((a[1:], b[1:]))
            out[id_] = p
    return out


def load_types(src):
    return {b[0]: dict(says=(b[1], b[2]), weak=(b[3][1:], b[4][1:]) if len(b) > 3 else None) for b in blocks(open(f"{src}/type_texts.txt").read())}


def both(*pairs):
    """Join (it, en) pairs into one paragraph per language."""
    pairs = [p for p in pairs if p]
    return " ".join(p[0] for p in pairs), " ".join(p[1] for p in pairs)


def kin(i, d, names, same_group, extra):
    """The closest entries, how strong the tie is, and what to keep in mind."""
    if not d: return both(*extra) if extra else ("Non era tra gli animali analizzati: la posizione accanto agli altri lupi è una stima nostra.", "It was not among the animals analysed: its position beside the other wolves is our own estimate.")
    wild = d["group"] in ("selvatico", "villaggio")
    n, share = d["n"], [round((BASE - x) * 1e4) for x in d["nearD"]]
    a, b, c = names[:3]
    if d["weak"]:
        lead = (f"Non ha parenti davvero stretti: nel DNA si distingue da tutte le altre voci. Le meno lontane sono {a[0]}, {b[0]} e {c[0]}, ma la somiglianza è poca.",
                f"It has no really close relatives: its DNA stands apart from every other entry. The least distant are {a[1]}, {b[1]} and {c[1]}, but the likeness is small.")
    elif share[0] >= 300 and share[0] >= 2 * share[1]:
        lead = (f"Un parente spicca su tutti: {a[0]}. Seguono, molto più indietro, {b[0]} e {c[0]}.",
                f"One relative stands out from all others: {a[1]}. Far behind come {b[1]} and {c[1]}.")
    elif share[0] >= 459:
        lead = (f"Ha parenti molto stretti. In ordine: {a[0]}, {b[0]} e {c[0]}.",
                f"It has very close relatives. In order: {a[1]}, {b[1]} and {c[1]}.")
    elif share[0] >= 159:
        lead = (f"I parenti più vicini nel DNA sono, in ordine, {a[0]}, {b[0]} e {c[0]}.",
                f"Its closest relatives in the DNA are, in order, {a[1]}, {b[1]} and {c[1]}.")
    else:
        lead = (f"Le voci più simili nel DNA sono {a[0]}, {b[0]} e {c[0]}. Sono però legami leggeri, non parentele strette.",
                f"The most similar entries in the DNA are {a[1]}, {b[1]} and {c[1]}. These ties are light, though, not close kinship.")
    few = who = None
    dog = ("lupo", "lupi", "wolf", "wolves") if d["group"] == "selvatico" else ("cane", "cani", "dog", "dogs")
    if n == 1: few = (f"Abbiamo il DNA di un solo {dog[0]}: può non rappresentare tutti gli altri, quindi il risultato è incerto.", f"We have the DNA of a single {dog[2]}: it may not represent the others, so the result is uncertain.")
    elif n == 2: few = (f"Abbiamo il DNA di due soli {dog[1]}: il risultato è incerto.", f"We have the DNA of only two {dog[3]}: the result is uncertain.")
    elif n < 5: few = (f"I {dog[1]} analizzati sono solo {n}: con più campioni il quadro può cambiare.", f"Only {n} {dog[3]} were analysed: with more samples the picture may change.")
    if not wild and not d["weak"] and share[0] >= 100 and not any(same_group[:3]):
        who = ("Nessuna di queste è del suo stesso gruppo: sulla mappa un cane può stare in un posto solo, e qualche parentela resta lontana.",
               "None of them is in its own group: on the map a dog can only be in one place, so some relatives end up far away.")
    return both(lead, few, who, *extra)


def age(i, r, p, types):
    """(what a document or DNA supports, what is a hypothesis)."""
    kind, sure, known, guess = r["ageKind"], r.get("ageCertainty"), list(p["age"]), []
    year = r.get("ageYear")
    if kind == "founding":
        if sure == "high":
            if not known: known.append((f"L'anno di partenza è documentato: {year}.", f"The starting year is documented: {year}."))
        elif sure == "medium": known.insert(0, (f"La razza è nata intorno al {year}. L'anno può essere arrotondato.", f"The breed was made about {year}. The year may be rounded."))
        else: guess.append((f"L'anno {year} è solo indicativo: le fonti non danno una data precisa. L'età conta da lì, non dagli antenati, che sono più vecchi.", f"The year {year} is only indicative: the sources give no precise date. The age counts from there, not from its ancestors, which are older."))
        if sure in ("high", "medium"): known.append(("L'età conta da qui, non dagli antenati, che sono più vecchi.", "The age counts from here, not from its ancestors, which are older."))
    elif kind == "type":
        t = types.get(r.get("ageType"))
        if t: known.insert(0, t["says"])
        else: assert p["age"], f"{i}: no type and no ~ sentence"
        if t and r.get("ageRecord") and not p["age"]: known.append((f"Di questa razza in particolare la prima traccia trovata è del {abs(r['ageRecord'])}.", f"For this very breed the first trace we found is from {abs(r['ageRecord'])}."))
        if r["ageContinuity"] == "dna":
            known.append((f"Il legame con i cani di oggi è sostenuto anche dal DNA antico, per circa gli ultimi {r['ageDnaYears']:,} anni.".replace(",", ".", 1) if r["ageDnaYears"] >= 1000 else f"Il legame con i cani di oggi è sostenuto anche dal DNA antico, per circa gli ultimi {r['ageDnaYears']} anni.",
                          f"The tie with today's dogs is also supported by ancient DNA, for about the last {r['ageDnaYears']:,} years."))
        elif r["ageContinuity"] == "plausible" and r["clade"] == "villaggio":
            if not p["guess"]: guess.append(("Dice da quando ci sono cani in questa parte del mondo. Che quelli di oggi ne discendano è plausibile, non dimostrato.", "It tells since when there have been dogs in this part of the world. That today's dogs descend from them is plausible, not proven."))
        elif r["ageContinuity"] == "plausible":
            if not p["guess"]: guess.append(PLAUSIBLE[sum(map(ord, i)) % len(PLAUSIBLE)])
        else:
            # an entry with its own "~" and "?" lines explains the weak link itself
            if t and t["weak"] and not (p["age"] and p["guess"]): guess.append(t["weak"])
            assert guess or p["guess"], f"{i}: weak link without a reason"
            if not p["guess"]: guess.append(("Il legame con i cani di oggi resta quindi un'ipotesi debole.", "The tie with today's dogs is therefore a weak hypothesis."))
        if year and r["ageEvent"] != "born":
            what = {"std": ("Il primo standard ufficiale è del", "The first official standard dates to"), "club": ("Il primo club di razza è del", "The first breed club dates to"),
                    "book": ("Il libro genealogico è del", "The studbook dates to"), "reg": ("Il primo riconoscimento ufficiale trovato è del", "The earliest official recognition we found dates to")}[r["ageEvent"]]
            known.append((f"{what[0]} {year}, ma è solo la data dei registri.", f"{what[1]} {year}, but that is only the date of the paperwork."))
    elif kind == "lineage":
        if i.startswith("lupo"):
            known.insert(0, ("È una stima dal DNA: circa 25.000 anni fa i lupi di oggi hanno cominciato a separarsi tra loro.", "It is an estimate from DNA: about 25,000 years ago today's wolves began to separate from each other."))
            guess.append(("Non è l'età della specie, che è molto più antica.", "It is not the age of the species, which is far older."))
        else:
            known.insert(0, ("È una stima dal DNA: circa 4.000 anni fa, dopo un incrocio tra antenati occidentali e orientali, si è stabilizzata la linea europea da cui vengono molti cani di oggi.", "It is an estimate from DNA: about 4,000 years ago, after western and eastern ancestors had mixed, the European lineage from which many of today's dogs come became stable.") if i == "cane-villaggio-europeo" else
                         ("È una stima dal DNA: 11.000 anni fa le grandi linee dei cani erano già divise in almeno cinque rami.", "It is an estimate from DNA: 11,000 years ago the great lineages of dogs had already split into at least five branches."))
            guess.append(("Lo studio non data questa popolazione in particolare.", "The study does not date this population in particular."))
            guess.append(("Le stime di questo tipo hanno margini ampi, di migliaia di anni.", "Estimates of this kind have wide margins, of thousands of years."))
    elif i.startswith("lupo"):
        out = ("non dice se vale anche per questa popolazione", "does not say whether they hold for this population too") if i == "lupo-pamir" else ("non comprende questa popolazione", "does not include this population")
        guess.append((f"Mostriamo i 25.000 anni degli altri lupi, ma lo studio che li stima {out[0]}: per lei il valore è solo un ordine di grandezza.", f"We show the 25,000 years of the other wolves, but the study that estimates them {out[1]}: here the value is only an order of magnitude."))
    else:
        guess.append(("Non abbiamo trovato né un documento né uno studio che ne dia l'età. Il valore mostrato è solo un ordine di grandezza, scelto da noi.", "We found neither a document nor a study that gives its age. The value shown is only an order of magnitude, chosen by us."))
    return both(*known), both(*guess, *p["guess"])


SLED = ("Uno studio sul DNA di un cane siberiano mostra che la linea dei cani da slitta era già distinta 9.500 anni fa.", "A study of the DNA of a Siberian dog shows that the sled dog lineage was already distinct 9,500 years ago.")
# What studies say about when the lineage split: never used as the age of the type.
SPLIT = {
    "basenji": ("Uno studio colloca la separazione dal ramo del Boxer circa 12.000 anni fa. La data però cambia molto secondo la velocità con cui si suppone che muti il DNA.", "One study places the split from the Boxer's branch about 12,000 years ago. The date, though, changes a lot with the speed at which DNA is assumed to mutate."),
    "dingo": ("Uno studio del DNA stima l'arrivo in Australia circa 8.300 anni fa, molto prima delle ossa più vecchie trovate finora.", "A DNA study puts the arrival in Australia about 8,300 years ago, long before the oldest bones found so far."),
    "ngsd": ("Uno studio mostra che la sua linea esisteva già 10.900 anni fa.", "One study shows that its lineage already existed 10,900 years ago."),
    "chow": ("Uno studio su nove cani stima la separazione dagli altri cani cinesi circa 8.300 anni fa.", "A study of nine dogs puts the split from other Chinese dogs about 8,300 years ago."),
    "husky": SLED, "malamute": SLED, "greenland": SLED,
}
SPLIT_SOURCE = {"basenji": ("Freedman et al. 2014, PLOS Genetics", "10.1371/journal.pgen.1004016"), "dingo": ("Zhang et al. 2020, Nature Communications", "10.1038/s41467-020-14515-6"),
                "ngsd": ("Bergström et al. 2020, Science", "10.1126/science.aba9572"),
                "chow": ("Yang et al. 2017, BMC Genomics", "10.1186/s12864-017-3525-9"), **{i: ("Sinding et al. 2020, Science", "10.1126/science.aaz8599") for i in ("husky", "malamute", "greenland")}}
TREE_SOURCE = {"10.1038/nature08837": "vonHoldt et al. 2010, Nature", "10.1073/pnas.1203005109": "Larson et al. 2012, PNAS"}


def lineage(i, row):
    """A lineage long separate from the European breeds (lineages.tsv): text and sources."""
    if row["evidence"] == "study":
        long = ("Il suo ramo è separato da molto tempo da quelli delle razze europee: lo mostrano", "Its branch has long been separate from those of the European breeds:")
        proof = {"finnish-spitz": ("studi pubblicati e, in modo meno netto, il nostro DNA.", "published studies show it and, less clearly, so does our DNA."),
                 "dingo": ("studi pubblicati. Il nostro DNA concorda, ma viene da un solo cane.", "published studies show it. Our DNA agrees, but comes from a single dog."),
                 "ngsd": ("studi pubblicati. Noi non abbiamo il suo DNA.", "published studies show it. We have no DNA of it."),
                 }.get(i, ("sia gli studi pubblicati sia il nostro DNA.", "both published studies and our DNA show it."))
        lead = tuple(a + " " + b for a, b in zip(long, proof))
    else:
        lead = ("Nei nostri dati il suo ramo è separato da quelli delle razze europee quanto le razze che gli studi indicano come più distinte. Per questa razza ci basiamo solo sui nostri dati.",
                "In our data its branch is as separate from those of the European breeds as the breeds that studies call the most distinct. For this breed we rely on our data alone.")
    when = SPLIT.get(i) or ("Non abbiamo trovato uno studio che dica da quando.", "We found no study that says since when.")
    if i in ("azawakh", "tibetan-spaniel", "central-asian"):   # within 0.002 of the limit, which is a convention
        lead = lead[0] + " Il valore è però al limite della soglia che abbiamo scelto.", lead[1] + " The value, though, is at the edge of the threshold we chose."
    end = ("Separato non vuol dire più antico come razza: vuol dire che si è mescolato poco con le razze europee.", "Separate does not mean older as a breed: it means that it has mixed little with the European breeds.")
    links = [(TREE_SOURCE[row["doi"]], row["doi"])] if row["doi"] else []
    links += [SPLIT_SOURCE[i]] if i in SPLIT_SOURCE else []
    return both(lead, when, end), [dict(label=a, url="https://doi.org/" + b) for a, b in links]


def diversity(i, d, value, median):
    """How varied the breed is compared with the others, in plain words."""
    f = TALENTI_F.get(i); tail = None
    if f is not None:
        it = f"{f:.2f}".replace(".", ",")
        near = ("più dei cuccioli di due fratelli, che valgono 0,25", "more than puppies of two siblings, which score 0.25") if f > .27 else \
               ("circa come i cuccioli di due fratelli, che valgono 0,25", "about like puppies of two siblings, which score 0.25") if f >= .2 else \
               ("circa come i cuccioli di due mezzi fratelli, che valgono 0,125", "about like puppies of two half-siblings, which score 0.125") if f >= .1 else \
               ("meno dei cuccioli di due mezzi fratelli, che valgono 0,125", "less than puppies of two half-siblings, which score 0.125")
        tail = (f"La consanguineità misurata da Talenti e colleghi (2018) è F {it}: {near[0]}.", f"The inbreeding measured by Talenti and colleagues (2018) is F {f:.2f}: {near[1]}.")
    if not d:
        return ("È una stima nostra: di questa voce non abbiamo misure.", "It is our own estimate: we have no measurements for this entry.")
    if d["n"] < 3 or d.get("divU"):
        return both(("Con così pochi campioni il valore è solo indicativo.", "With so few samples the value is only indicative."), tail)
    if d["group"] in ("selvatico", "villaggio"):
        s = ("più alta", "higher") if value > median + .05 else ("più bassa", "lower") if value < median - .05 else ("simile", "similar")
        cmp = ("a quella di" if s[0] == "simile" else "di quella di", "to" if s[1] == "similar" else "than")
        why = ("È normale: qui non ci sono registri chiusi e gli accoppiamenti sono liberi.", "This is normal: there are no closed registers here and mating is free.") if s[1] == "higher" else None
        return both((f"È {s[0]} {cmp[0]} una razza media.", f"It is {s[1]} {cmp[1]} that of an average breed."), why)
    q = d["divPct"]; pc = min(99, max(1, round(q * 100)))
    if q <= .1: s = (f"È tra le razze meno varie: circa {100 - pc} su 100 lo sono di più. I suoi cani si somigliano molto nel DNA, di solito perché gli antenati sono stati pochi.", f"It is among the least diverse breeds: about {100 - pc} in 100 are more so. Its dogs are much alike in their DNA, usually because the ancestors were few.")
    elif q <= .35: s = (f"È meno varia della media: circa {100 - pc} razze su 100 lo sono di più.", f"It is less diverse than average: about {100 - pc} breeds in 100 are more so.")
    elif q < .65: s = ("È nella media delle razze analizzate.", "It is about average among the breeds analysed.")
    elif q < .9: s = (f"È più varia della media: supera circa {pc} razze su 100.", f"It is more diverse than average: it exceeds about {pc} breeds in 100.")
    else: s = (f"È tra le razze più varie: supera circa {pc} razze su 100. Di solito vuol dire molti antenati diversi, o registri aperti a lungo.", f"It is among the most diverse breeds: it exceeds about {pc} breeds in 100. This usually means many different ancestors, or registers long kept open.")
    return both(s, tail)


def formed(r):
    """One line under the name: what kind of population it is."""
    if r["clade"] == "selvatico": return "Animale selvatico", "Wild animal"
    if r["clade"] == "villaggio": return "Popolazione libera, non una razza", "Free-ranging population, not a breed"
    if r["ageKind"] == "founding":
        y = r["ageYear"]
        return (f"Razza creata nel {y}", f"Breed made in {y}") if r.get("ageCertainty") == "high" and r["ageEvent"] == "born" else (f"Razza creata intorno al {y}", f"Breed made about {y}")
    if r["ageKind"] == "type": return "Tipo tradizionale", "Traditional type"
    return "Età non documentata", "Age not documented"
