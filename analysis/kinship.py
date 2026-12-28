"""Kinship between entries, from the raw distances. Writes src/data/genetic-affinity.json and the closest entries in state.json.

Usage: python3 analysis/kinship.py   (needs numpy, takes seconds)

What the value means: two entries descend from a common ancestral population of dogs. Part of the way they walked
together, part alone. The value is the shared part as a fraction of each one's whole way: 0 = no more in common than two
average dogs, 1 = the same population. Below 0 = less in common than average.

How: X = mean difference between a dog of one entry and a dog of the other (raw identity-by-state distance).
  shared(i, j) = -(X[i,j] - r[i] - r[j] + r) / 2      r[i] = mean of X[i] over all dog entries, r = mean of r
  value(i, j)  = shared(i, j) / sqrt((shared(i, i) + EPS) * (shared(j, j) + EPS))
The diagonal X[i,i] is the mean difference between two dogs of the same entry. With one dog only it is predicted from its
heterozygosity. EPS keeps entries that drifted very little, such as village dogs, from getting inflated values.

Why not only shared(i, j), used until version 1.16: each entry was compared with the median dog, and most entries are
European. Every dog from elsewhere then looked related to every other one, and to wolves. Tested on 185 entries whose
relatives are known from other sources (docs/METHOD.md): the closest entry is a known relative in 74% of the European
entries against 69% before, and in 71% of the others against 46%.
"""
import json
from pathlib import Path

import numpy as np

EPS, KEEP = .02, 5
WOLFDOGS = {"clc", "saarloos"}   # the only dogs whose list of relatives may include wolves

here = Path(__file__).parent


def full(rows):
    n = len(rows); M = np.zeros((n, n))
    for i, row in enumerate(rows): M[i, :i] = row[:i]
    return M + M.T


def kinship(raw, within, dog):
    X = full(raw); np.fill_diagonal(X, within)
    r = X[:, dog].mean(1); shared = -(X - r[:, None] - r[None] + r[dog].mean()) / 2
    own = np.diag(shared) + EPS
    return shared / np.sqrt(own[:, None] * own[None])


if __name__ == "__main__":
    R = json.loads((here / "raw_distance.json").read_text()); S = json.loads((here / "state.json").read_text())
    out = here.parent / "src/data/genetic-affinity.json"
    ids = R["ids"]; n = [S["entries"][i]["n"] for i in ids]; group = [S["entries"][i]["group"] for i in ids]
    wolf = np.array([g == "selvatico" for g in group]); village = np.array([g == "villaggio" for g in group])
    K = kinship(R["raw"], np.array(R["within"]), ~wolf); full_k = np.rint(K * 1e4).astype(int)
    out.write_text('{"ids":' + json.dumps(ids, separators=(",", ":")) + ',"n":' + json.dumps(n, separators=(",", ":")) + ',"affinity":'
                   + json.dumps([full_k[i, :i].tolist() for i in range(len(ids))], separators=(",", ":")) + "}\n")
    for i, a in enumerate(ids):
        v = K[i].copy(); v[i] = -9
        v[[k == 1 for k in n]] = -9                       # one dog cannot stand for its breed among the relatives of others
        if not wolf[i] and a not in WOLFDOGS: v[wolf] = -9
        best = np.argsort(-v)[:KEEP]
        S["entries"][a].update(near=[ids[j] for j in best], nearD=[round(1 - float(K[i, j]), 3) for j in best], weak=bool(v[best[0]] < .05))
    (here / "state.json").write_text(json.dumps(S, ensure_ascii=False))
    pairs = K[np.ix_(~wolf, ~wolf)][np.triu_indices((~wolf).sum(), 1)]
    print("dog pairs: percentiles 5 25 50 75 95 99", np.percentile(pairs, [5, 25, 50, 75, 95, 99]).round(3))
    print("without a relative at .05:", [a for a in ids if S["entries"][a]["weak"]])
