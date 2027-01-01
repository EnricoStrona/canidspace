"""Phylogenetic tree of the entries and how firm each branch and each kinship value is.

Usage: python3 analysis/tree_support.py merged.npz animals.csv   (numpy; about a minute)
  merged.npz   G = genotypes, markers x animals (0, 1, 2; -1 missing); chrom, pos = place of each marker
  animals.csv  entry = catalogue id of each animal, in the order of the columns of G (empty = not used), het = heterozygosity
The genotypes are not in this repository: docs/SOURCES.md says where each data set is published, compute_distances.py how they
were joined. The outputs are here: tree.nwk, kinship_low.json and the within-entry distances of raw_distance.json.

1. Distance between entries = mean identity-by-state difference over every pair of dogs, one from each.
2. Tree: neighbour joining (Saitou and Nei 1987), rooted on the wolves.
3. Support: the genome is cut into blocks of 10 million bases, drawn again with replacement 200 times. The number on a
   branch of tree.nwk is the share of those 200 trees that contain it. kinship_low.json holds, for each pair, the value
   (x 10,000) that the kinship of kinship.py exceeds in 97.5% of the draws.
"""
import csv, json, sys
from pathlib import Path

import numpy as np
from kinship import EPS

RESAMPLES, BLOCK = 200, 10_000_000
here = Path(__file__).parent


def by_block(G, block, members):
    """Differences and comparisons between every two entries, for each block; the diagonal is within the entry."""
    m = len(members); num, den = [], []
    for b in np.unique(block):
        g = G[block == b]; seen, u, v = (np.stack([t(g[:, q]).sum(1) for q in members], 1).astype(float) for t in (lambda x: x >= 0, lambda x: x >= 1, lambda x: x >= 2))
        cross = lambda a: a.T @ (seen - a) + (seen - a).T @ a
        d = seen.T @ seen; d[np.arange(m), np.arange(m)] = (seen * (seen - 1)).sum(0)
        num.append((cross(u) + cross(v)) / 2); den.append(d)
    return np.array(num), np.array(den)


def distance(num, den, weight):
    with np.errstate(all="ignore"): return np.tensordot(weight, num, 1) / np.tensordot(weight, den, 1)


def within(D, n, het):
    """Mean difference inside an entry; with one dog, predicted from heterozygosity on the entries with three or more."""
    w = np.diag(D).copy(); line = np.polyfit(het[n >= 3], w[n >= 3], 1); w[np.isnan(w)] = np.polyval(line, het[np.isnan(w)]); return w


def kinship(D, w, dog):
    X = D.copy(); np.fill_diagonal(X, w); r = X[:, dog].mean(1); shared = -(X - r[:, None] - r[None] + r[dog].mean()) / 2
    own = np.diag(shared) + EPS; return shared / np.sqrt(own[:, None] * own[None])


def join(D):
    """Neighbour joining: children of each node, branch lengths, root node."""
    m = len(D); big = np.zeros((2 * m, 2 * m)); big[:m, :m] = D; big[np.arange(m), np.arange(m)] = 0; act = np.arange(m); new = m; kids, length = {}, {}
    while len(act) > 3:
        d = big[np.ix_(act, act)]; r = d.sum(1); k = len(act); q = (k - 2) * d - r[:, None] - r[None]; np.fill_diagonal(q, 1e9)
        i, j = np.unravel_index(q.argmin(), q.shape); u, v = act[i], act[j]; length[u] = d[i, j] / 2 + (r[i] - r[j]) / (2 * (k - 2)); length[v] = d[i, j] - length[u]
        big[new, act] = big[act, new] = (d[i] + d[j] - d[i, j]) / 2; kids[new] = (u, v); act = np.r_[act[(act != u) & (act != v)], new]; new += 1
    a, b, c = act; length.update({a: (big[a, b] + big[a, c] - big[b, c]) / 2, b: (big[a, b] + big[b, c] - big[a, c]) / 2, c: (big[a, c] + big[b, c] - big[a, b]) / 2})
    kids[new] = (a, b, c); return kids, length, new


def splits(kids, m, outgroup):
    """Node -> the entries on the side without the outgroup, as a bit set."""
    mem = {i: 1 << i for i in range(m)}
    for k in sorted(kids): mem[k] = sum(mem[c] for c in kids[k])   # disjoint sets: the sum is the union
    everything = (1 << m) - 1; return {k: everything ^ s if s >> outgroup & 1 else s for k, s in mem.items()}


if __name__ == "__main__":
    z = np.load(sys.argv[1]); rows = list(csv.DictReader(open(sys.argv[2]))); ids = json.loads((here / "raw_distance.json").read_text())["ids"]
    entry = np.array([r["entry"] for r in rows]); members = [np.where(entry == i)[0] for i in ids]; n = np.array([len(q) for q in members]); m = len(ids)
    het = np.array([np.mean([float(rows[k]["het"]) for k in q]) for q in members]); group = json.loads((here / "state.json").read_text())["entries"]
    dog = np.array([group[i]["group"] != "selvatico" for i in ids]); auto = z["chrom"] <= 38
    num, den = by_block(z["G"][auto], z["chrom"][auto] * 1000 + z["pos"][auto] // BLOCK, members); blocks = len(num); out = ids.index("lupo-euroasiatico")
    D = distance(num, den, np.ones(blocks)); kids, length, root = join(D); mine = splits(kids, m, out)
    rng = np.random.default_rng(1); draws = [distance(num, den, np.bincount(rng.integers(0, blocks, blocks), minlength=blocks).astype(float)) for _ in range(RESAMPLES)]
    found = [set(splits(join(d)[0], m, out).values()) for d in draws]; low = np.quantile([kinship(d, within(d, n, het), dog) for d in draws], .025, axis=0)
    write = lambda k: ids[k] if k < m else "(" + ",".join(f"{write(c)}:{max(length[c], 0):.5f}" for c in kids[k]) + ")" + (f"{np.mean([mine[k] in f for f in found]):.2f}" if k != root else "")
    sys.setrecursionlimit(5000); (here / "tree.nwk").write_text(write(root) + ";\n")
    low = np.rint(low * 1e4).astype(int); (here / "kinship_low.json").write_text(json.dumps(dict(ids=ids, resamples=RESAMPLES, low=[low[i, :i].tolist() for i in range(m)]), separators=(",", ":")))
    R = json.loads((here / "raw_distance.json").read_text()); w = within(D, n, het)
    R.update(within=[round(float(x), 5) for x in w], within_estimated=[i for i, k in zip(ids, n) if k == 1]); (here / "raw_distance.json").write_text(json.dumps(R, separators=(",", ":")))
