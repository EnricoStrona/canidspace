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
    ("Tra quei cani e quelli di oggi una continuità è possibile, ma non dimostrata: sappiamo che cani di quel tipo esistevano, non chi discende da chi.", "Continuity between those dogs and today's is possible but not proven: we know that dogs of that type existed, not who descends from whom."),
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


WOLF = [("È una stima dal DNA: circa 25.000 anni fa i lupi del nord hanno cominciato a separarsi tra loro.", "It is an estimate from DNA: about 25,000 years ago northern wolves began to separate from each other.")]
WOLVES = {   # own estimates, or why the common one holds
    "lupo-indiano": [("È una stima dal DNA: la linea indiana si è separata da quella degli altri lupi eurasiatici circa 100.000 anni fa.", "It is an estimate from DNA: the Indian lineage split from that of the other Eurasian wolves about 100,000 years ago.")],
    "lupo-tibetano": [("È una stima dal DNA: la linea himalayana è separata da quella dei lupi del nord da oltre 100.000 anni.", "It is an estimate from DNA: the Himalayan lineage has been separate from that of northern wolves for more than 100,000 years.")],
    "lupo-orientale": [("È una stima dal DNA: questa linea si è separata dai lupi grigi circa 67.000 anni fa. Il margine è molto ampio, da 20.000 a 281.000 anni.", "It is an estimate from DNA: this lineage split from grey wolves about 67,000 years ago. The margin is very wide, from 20,000 to 281,000 years.")],
    "lupo-pamir": WOLF + [("I lupi dell'Asia centrale appartengono alla stessa linea, come mostra uno studio del 2025.", "Central Asian wolves belong to the same lineage, as a study of 2025 shows.")],
    "lupo-messicano": WOLF + [("Un altro studio mette la separazione dei lupi americani fra circa 12.500 e 31.000 anni fa. Quello messicano è il più distinto tra loro.", "Another study puts the split of American wolves between about 12,500 and 31,000 years ago. The Mexican is the most distinct of them.")],
}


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
            years = r["ageDnaYears"]
            known.append((f"Il legame con i cani di oggi è sostenuto anche dal DNA antico, per circa gli ultimi {f'{years:,}'.replace(',', '.')} anni.",
                          f"The tie with today's dogs is also supported by ancient DNA, for about the last {years:,} years."))
        elif r["ageContinuity"] == "plausible" and r["clade"] == "villaggio":
            if not p["guess"]: guess.append(("Dice da quando ci sono cani in questa parte del mondo. Che quelli di oggi ne discendano è plausibile, non dimostrato.", "It tells since when there have been dogs in this part of the world. That today's dogs descend from them is plausible, not proven."))
        elif r["ageContinuity"] == "plausible":
            if not p["guess"]: guess.append(PLAUSIBLE[sum(map(ord, i)) % len(PLAUSIBLE)])
        else:
            # an entry with its own "~" and "?" lines explains the weak link itself
            if t and t["weak"] and not (p["age"] and p["guess"]): guess.append(t["weak"])
            assert guess or p["guess"], f"{i}: weak link without a reason"
            if not p["guess"]: guess.append(("Il legame con i cani di oggi resta quindi un'ipotesi debole.", "The tie with today's dogs is therefore a weak hypothesis."))
    elif kind == "lineage":
        if i.startswith("lupo"):
            known[:0] = WOLVES.get(i, WOLF)
            guess.append(("Non è l'età della specie, che è molto più antica.", "It is not the age of the species, which is far older."))
        else:
            known.insert(0, ("È una stima dal DNA: circa 4.000 anni fa, dopo un incrocio tra antenati occidentali e orientali, si è stabilizzata la linea europea da cui vengono molti cani di oggi.", "It is an estimate from DNA: about 4,000 years ago, after western and eastern ancestors had mixed, the European lineage from which many of today's dogs come became stable.") if i == "cane-villaggio-europeo" else
                         ("È una stima dal DNA: 11.000 anni fa le grandi linee dei cani erano già divise in almeno cinque rami.", "It is an estimate from DNA: 11,000 years ago the great lineages of dogs had already split into at least five branches."))
            guess.append(("Lo studio non data questa popolazione in particolare.", "The study does not date this population in particular."))
            guess.append(("Le stime di questo tipo hanno margini ampi, di migliaia di anni.", "Estimates of this kind have wide margins, of thousands of years."))
    else:
        guess.append(("Non abbiamo trovato né un documento né uno studio che ne dia l'età. Il valore mostrato è solo un ordine di grandezza, scelto da noi.", "We found neither a document nor a study that gives its age. The value shown is only an order of magnitude, chosen by us."))
    return both(*known), both(*guess, *p["guess"])


# Studies that date when a population split from others. This is what "Origin" reports; it never moves a cloud.
SMITH = ("Smith et al. 2024, Genome Biology and Evolution", "10.1093/gbe/evae190")
SINDING = ("Sinding et al. 2020, Science", "10.1126/science.aaz8599")
BOTIGUE = ("Botigué et al. 2026, Nature", "10.1038/s41586-026-11383-w")
LEATHLOBHAIR = ("Ní Leathlobhair et al. 2018, Science", "10.1126/science.aao4776")
NOT_BIRTH = ("Quando sia nato questo tipo di cane non si sa.", "When this type of dog arose is not known.")   # a split is not a birth
GREYHOUNDS = ("Uno studio sul DNA di cani antichi stima che gli antenati di Galgo e Greyhound di oggi si distinguano dagli altri cani europei da circa 1.000 anni.",
              "A study of the DNA of ancient dogs estimates that the ancestors of today's Galgo and Greyhound have been distinct from other European dogs for about 1,000 years.")
ARCTIC = "Altri dati mostrano che i cani da slitta erano già un gruppo distinto 9.500 anni fa.", "Other data show that sled dogs were already a distinct group 9,500 years ago."
ESTIMATED = {
    "basenji": ("Uno studio stima che la sua linea si sia separata da quella del Boxer circa 12.000 anni fa. La data cambia molto secondo la velocità con cui si suppone che muti il DNA.", "One study estimates that its lineage split from that of the Boxer about 12,000 years ago. The date changes a lot with the speed at which DNA is assumed to mutate.", [("Freedman et al. 2014, PLOS Genetics", "10.1371/journal.pgen.1004016")]),
    "dingo": ("Uno studio stima che la sua linea si sia separata da quella dei cani di villaggio indonesiani circa 8.300 anni fa, forse prima dell'arrivo in Australia.", "One study estimates that its lineage split from that of Indonesian village dogs about 8,300 years ago, perhaps before the arrival in Australia.", [("Zhang et al. 2020, Nature Communications", "10.1038/s41467-020-14515-6")]),
    "ngsd": ("Uno studio mostra che almeno 10.900 anni fa le grandi linee dei cani, compresa la sua, erano già divise.", "One study shows that at least 10,900 years ago the great lineages of dogs, its own included, had already split.", [("Bergström et al. 2020, Science", "10.1126/science.aba9572")]),
    "chow": ("Uno studio su nove cani stima che la sua linea si sia separata da quella degli altri cani cinesi circa 8.300 anni fa.", "A study of nine dogs estimates that its lineage split from that of other Chinese dogs about 8,300 years ago.", [("Yang et al. 2017, BMC Genomics", "10.1186/s12864-017-3525-9")]),
    "tibetan-mastiff": ("Uno studio su cinque cani stima che la sua linea si sia separata da quella degli altri cani asiatici circa 6.000 anni fa, oppure circa 14.000: dipende da quando si suppone che cane e lupo si siano divisi.", "A study of five dogs estimates that its lineage split from that of other Asian dogs about 6,000 years ago, or about 14,000: it depends on when dogs and wolves are assumed to have parted.", [("Ahn et al. 2023, iScience", "10.1016/j.isci.2023.106982")]),
    "husky": ("Uno studio stima che la sua linea si sia separata da quella del Groenlandese circa 12.800 anni fa. " + ARCTIC[0], "One study estimates that its lineage split from that of the Greenland Dog about 12,800 years ago. " + ARCTIC[1], [SMITH, SINDING]),
    "greenland": ("Uno studio stima che la sua linea si sia separata da quella del Siberian Husky circa 12.800 anni fa. " + ARCTIC[0], "One study estimates that its lineage split from that of the Siberian Husky about 12,800 years ago. " + ARCTIC[1], [SMITH, SINDING]),
    "malamute": (ARCTIC[0].replace("Altri dati mostrano", "Uno studio mostra") + " Non data l'Alaskan Malamute in particolare.", ARCTIC[1].replace("Other data show", "One study shows") + " It does not date the Alaskan Malamute in particular.", [SINDING]),
    **{i: (*GREYHOUNDS, [BOTIGUE]) for i in ("galgo", "greyhound")},
}
UNKNOWN = ("Sconosciuta: alla prima testimonianza questo tipo di cane esisteva già, e non abbiamo trovato uno studio che stimi da quanto.",
           "Unknown: at the first evidence this type of dog already existed, and we found no study that estimates for how long.")
TRACE = ("Sconosciuta. Gli studi mostrano che i cani americani di prima di Colombo sono stati sostituiti quasi del tutto da quelli arrivati dall'Europa: nei cani di oggi ne resta al massimo una piccola traccia.",
         "Unknown. Studies show that American dogs from before Columbus were almost completely replaced by those from Europe: at most a small trace of them is left in today's dogs.", [LEATHLOBHAIR])
UNDATED = {   # studies that say where a population comes from, not when
    **{i: TRACE for i in ("xolo", "peruvian", "chihuahua", "cane-villaggio-americano")},
    "kintamani": ("Sconosciuta. Uno studio indica che viene dai cani liberi di Bali, ma non dice da quando.", "Unknown. One study indicates that it comes from the free-ranging dogs of Bali, but does not say since when.", [("Puja et al. 2005, Journal of Heredity", "10.1093/jhered/esi067")]),
}
TREE_SOURCE = {"10.1038/nature08837": "vonHoldt et al. 2010, Nature", "10.1073/pnas.1203005109": "Larson et al. 2012, PNAS"}
doi = lambda pairs: [dict(label=a, url="https://doi.org/" + b) for a, b in pairs]


def start(i, row):
    """Origin of the type: (status, (it, en), sources). The first evidence is never the origin."""
    found = ESTIMATED.get(i) or UNDATED.get(i)
    said, links = [NOT_BIRTH, found[:2]] if i in ESTIMATED else [found[:2]] if found else [UNKNOWN], list(found[2]) if found else []
    if row:
        lead, more = lineage(i, row)
        said.append(lead); links += [x for x in more if x not in links]
    return "study" if i in ESTIMATED else "unknown", both(*said), doi(links)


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
    if i in ("azawakh", "tibetan-spaniel", "central-asian"):   # within 0.002 of the limit, which is a convention
        lead = lead[0] + " Il valore è però al limite della soglia che abbiamo scelto.", lead[1] + " The value, though, is at the edge of the threshold we chose."
    end = ("Separato non vuol dire più antico come razza: vuol dire che si è mescolato poco con le razze europee.", "Separate does not mean older as a breed: it means that it has mixed little with the European breeds.")
    return both(lead, end), [(TREE_SOURCE[row["doi"]], row["doi"])] if row["doi"] else []


EVENT = {"std": ("Il primo standard è del", "The first standard dates to"), "club": ("Il primo club di razza è del", "The first breed club dates to"),
         "book": ("Il primo libro genealogico è del", "The first studbook dates to"), "reg": ("Il primo riconoscimento ufficiale trovato è del", "The earliest official recognition we found dates to")}
FREE = ("Non è una razza: è una popolazione libera, senza una selezione organizzata.", "It is not a breed: it is a free-ranging population, without organised selection.")
NO_DATE = ("Non abbiamo trovato la data di uno standard o di un riconoscimento ufficiale.", "We found no date for a standard or an official recognition.")
NOT_A_BREED = ("Non è riconosciuta ufficialmente come razza.", "It is not officially recognised as a breed.")
MODERN = {   # entries without a dated standard, club, studbook or recognition, or that need other words
    **{i: FREE for i in ("cane-villaggio-africano", "cane-villaggio-americano", "cane-villaggio-pacifico", "cane-villaggio-artico", "dingo", "ngsd")},
    **{i: NO_DATE for i in ("xigou", "levriero-meridionale", "sarabi", "turkish-mastiff", "zagar", "catalburun", "fonnese", "pastore-oropa")},
    **{i: NOT_A_BREED for i in ("cane-paratore", "lupino-gigante", "old-german")},
    "mastino-abruzzese": ("Ha solo un riconoscimento regionale. Nei registri è unito al Maremmano dal 1958.", "It has only a regional recognition. In the registers it has been merged with the Maremma Sheepdog since 1958."),
    "border-collie": ("Il nome Border Collie è del 1915: serviva a distinguere i cani registrati dalla società inglese dei cani da pastore (ISDS) dai collie delle esposizioni.", "The name Border Collie dates to 1915: it set the dogs registered by the International Sheep Dog Society apart from show collies."),
}
FIRST_STUDBOOK = ("È nel primo libro genealogico inglese, del 1874.", "It is in the first English studbook, of 1874.")
SPLIT_TALENTI = {
    "cirneco": ("Nel DNA si è diviso dal Pharaoh Hound solo intorno al 1950.", "In the DNA it parted from the Pharaoh Hound only about 1950."),
    "pharaoh": ("Nel DNA si è diviso dal Cirneco dell'Etna solo intorno al 1950.", "In the DNA it parted from the Cirneco dell'Etna only about 1950."),
}


def modern(i, row):
    """Birth of the modern breed: standard, club, studbook or recognition, whichever we found first."""
    if i in MODERN: said = MODERN[i]
    elif "first Kennel Club Stud Book" in row["source_name"]: said = FIRST_STUDBOOK
    else: said = tuple(f"{w} {row['value']}." for w in EVENT[row["event"]])
    return both(said, SPLIT_TALENTI.get(i))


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
