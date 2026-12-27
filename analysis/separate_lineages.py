"""Which entries belong to a lineage long separate from the European breeds. Writes lineages.tsv.

The height of the atlas is the time since a type of dog is documented. A lineage can be separate for much longer than
that, as for the Basenji, so the atlas marks it apart from the height. The same two rules apply to all entries:
  study = highly divergent in the trees of vonHoldt et al. 2010, or one of the 14 breeds of Larson et al. 2012;
  data  = in our own data, as separate as those: the DNA shared with the European breeds, measured from the wolves
          (like an outgroup f3), is not above that of the Samoyed, the highest of the published breeds except the
          Finnish Spitz. At least 3 dogs. Wolves, village dogs and breeds made by known crosses are left out.
Breeds with a founding year are left out of both rules. This excludes one breed of the vonHoldt list, the American
Eskimo Dog: made about 1900 from German spitz dogs, and not separate in our data (rank 80 of 357).
Separate does not mean older as a breed: Larson et al. show that isolation, not age, is what these breeds share.
"""
import json, os, re, statistics as st

src = os.path.dirname(os.path.abspath(__file__))
VONHOLDT, LARSON = "10.1038/nature08837", "10.1073/pnas.1203005109"
BOTH = {"basenji", "afghan", "samoyed", "saluki", "canaan", "dingo", "ngsd", "chow", "sharpei", "akita", "malamute", "husky"}
STUDY = {**{i: VONHOLDT for i in BOTH}, "finnish-spitz": LARSON, "shiba": LARSON}
EUROPE = {"riporto", "spaniel", "ferma", "segugio", "terrier", "molosso", "pastore", "pastoreEU", "pinscher", "compagnia"}

info = {}
for line in open(f"{src}/../src/data/breeds.ts"):
    if m := re.match(r'  \{ id: "([^"]+)".*?clade: "([^"]+)".*?ageKind: "(\w+)"', line):
        info[m[1]] = (m[2], m[3], int((re.search(r"samples: (\d+)", line) or [0, 0])[1]))
raw = json.load(open(f"{src}/raw_distance.json"))
ids, rows = raw["ids"], raw["raw"]
dist = lambda a, b: rows[max(a, b)][min(a, b)]
wolves = [k for k, i in enumerate(ids) if info[i][0] == "selvatico" and info[i][2] >= 3]
europe = [k for k, i in enumerate(ids) if info[i][0] in EUROPE and info[i][2] >= 3 and i not in STUDY]
to_wolf = {k: st.mean(dist(k, w) for w in wolves) for k in range(len(ids)) if k not in wolves}
shared = {ids[k]: st.mean((to_wolf[k] + to_wolf[e] - dist(k, e)) / 2 for e in europe if e != k) for k in to_wolf}
limit = shared["samoyed"]
out = []
for i, v in sorted(shared.items(), key=lambda p: p[1]):
    clade, kind, n = info[i]
    if i in STUDY: out.append((i, "study", STUDY[i], v))
    elif v <= limit and n >= 3 and kind == "type" and clade not in ("selvatico", "villaggio"): out.append((i, "data", "", v))
# Published breeds that the atlas places by hand, without DNA of its own: the study is the only evidence.
out += [(i, "study", STUDY[i], None) for i in STUDY if i not in shared]
with open(f"{src}/lineages.tsv", "w") as f:
    f.write("id\tevidence\tdoi\tshared_with_europe\n")
    f.writelines(f"{i}\t{e}\t{doi}\t{'' if v is None else f'{v:.4f}'}\n" for i, e, doi, v in out)
order = sorted(shared, key=shared.get)
print(len(europe), "European breeds; median", round(st.median(shared.values()), 4), "limit", round(limit, 4))
print([(i, order.index(i) + 1, round(shared[i], 4)) for i in STUDY if i in shared], len(order))
