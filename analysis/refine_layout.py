"""Correct misplaced breeds on the plane and write the new positions into state.json.

Usage: python3 analysis/refine_layout.py analysis out_state.json   (about 5 minutes on 4 cores; needs numpy, scipy, joblib)

Input: state.json (texts and groups), raw_distance.json (raw identity-by-state distances and the t-SNE plane to
start from) and ../src/data/genetic-affinity.json (excess sharing).
1. A neighbour-joining tree of the raw distances gives the families that can be moved as one block.
2. Breeds whose place contradicts their genetic sharing are found, alone and with their families.
3. Each one is tried at other places. A move stays only if the whole map gets closer to the genetic data.
4. The four Italian guardians have two almost equally good places. The one that agrees with the tree is used.
"""
import json, os, sys
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
from joblib import Parallel, delayed
from scipy.stats import rankdata

GAP = 2.3
ITALIAN = ["maremma", "mastino-abruzzese", "pastore-sila", "mannara"]


def tree_families(raw, biggest=14):
    """Neighbour-joining (Saitou and Nei 1987): the sets of entries joined at each node."""
    m = len(raw); big = np.zeros((2 * m, 2 * m)); big[:m, :m] = raw
    act = list(range(m)); mem = {i: [i] for i in act}; nx = m; out = []
    while len(act) > 2:
        a = np.array(act); d = big[np.ix_(a, a)]; r = d.sum(1); k = len(a)
        q = (k - 2) * d - r[:, None] - r[None]; np.fill_diagonal(q, 1e9)
        i, j = np.unravel_index(q.argmin(), q.shape); u, v = a[i], a[j]
        dn = (d[i] + d[j] - d[i, j]) / 2; big[nx, a] = dn; big[a, nx] = dn; big[nx, nx] = 0
        mem[nx] = mem[u] + mem[v]; out.append(sorted(int(x) for x in mem[nx])); act = [x for x in act if x not in (u, v)] + [nx]; nx += 1
    return [c for c in out if 2 <= len(c) <= biggest]


def spread(Y, it=600):
    """Push apart entries closer than GAP."""
    Y = Y.copy()
    for _ in range(it):
        dl = Y[:, None] - Y[None]; ds = np.linalg.norm(dl, axis=2); np.fill_diagonal(ds, 99); m = ds < GAP
        if not m.any(): break
        Y += .25 * (np.where(m, GAP - ds, 0)[..., None] * dl / np.maximum(ds, 1e-6)[..., None]).sum(1)
    return Y


class Fidelity:
    """How well a plane respects the excess sharing K (n x n) between entries of the given groups."""
    def __init__(self, K, group):
        n = self.n = len(K); self.K = K; self.iu = np.triu_indices(n, 1); self.row = np.arange(n)[:, None]
        self.M = np.array([group == x for x in sorted(set(group))]).astype(float); self.size = self.M.sum(1)[None] - self.M.T
        Kz = K.copy(); np.fill_diagonal(Kz, -1e9); self.top = np.argsort(-Kz, 1)
        self.g10 = np.zeros((n, n)); self.g5 = np.zeros((n, n)); np.put_along_axis(self.g10, self.top[:, :10], 1, 1); np.put_along_axis(self.g5, self.top[:, :5], 1, 1)
        self.best = np.take_along_axis(K, self.top[:, :10], 1).mean(1); self.rank = rankdata(K[self.iu])
        k = self.by_group(K); d = k[:, :, None] - k[:, None]; self.w = d * (d > .0015); self.tot = np.maximum(self.w.sum((1, 2)), 1e-9)

    def by_group(self, A):
        B = A.copy(); np.fill_diagonal(B, 0); return (B @ self.M.T) / self.size

    def parts(self, X):
        """keep5, keep10, rank correlation; per entry: group order contradicted (0-1), sharing kept by the 10 plane neighbours (0-1)."""
        E = np.linalg.norm(X[:, None] - X[None], axis=2); eg = self.by_group(E); wrong = (self.w * (eg[:, :, None] > eg[:, None])).sum((1, 2)) / self.tot
        Z = E.copy(); np.fill_diagonal(Z, 1e9); B = np.argpartition(Z, 10, 1)[:, :10]
        B5 = np.take_along_axis(B, np.argpartition(np.take_along_axis(Z, B, 1), 5, 1)[:, :5], 1)
        rho = -np.corrcoef(np.argsort(np.argsort(E[self.iu])), self.rank)[0, 1]
        return self.g5[self.row, B5].mean(), self.g10[self.row, B].mean(), rho, wrong, self.K[self.row, B].mean(1) / self.best

    def score(self, X):
        k5, k10, rho, c, r = self.parts(X)
        return k5 + k10 + rho - c.mean() + r.mean() - 2 * (np.clip(c - .2, 0, None) + np.clip(.65 - r, 0, None)).mean()

    def misplaced(self, X):
        *_, c, r = self.parts(X); return (c > .35) | (r < .5)


def best_move(f, X, u, seed):
    rng = np.random.default_rng(seed); u = np.array(u); c = X[u].mean(0); rel = X[u] - c; sp = np.linalg.norm(rel, axis=1).max() + 2.5
    aff = f.K[u].mean(0).copy(); aff[u] = -9; near = np.r_[np.argsort(-aff)[:18], rng.choice(np.setdiff1d(np.arange(f.n), u), 8, False)]; best = (f.score(X), None)
    for t in near:
        for a in rng.uniform(0, 2 * np.pi, 2):
            q = X[t] + min(sp, 9) * np.array([np.cos(a), np.sin(a)]); flip = rng.integers(2)
            R = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]) @ (np.diag([1, -1]) if flip else np.eye(2))
            Y = X.copy(); Y[u] = q + rel @ R.T * (9 / sp if sp > 9 else 1); s = f.score(Y)
            if s > best[0]: best = (s, Y[u])
    return best, u


def climb(f, X, fam, par, rounds):
    for r in range(rounds):
        *_, c, ra = f.parts(X); bad = np.argsort(-(np.clip(c - .15, 0, None) + np.clip(.75 - ra, 0, None)))[:60]
        units = {(int(i),) for i in bad} | {tuple(k) for k in fam if len(k) <= 12 and set(k) & set(bad.tolist())}; s0 = f.score(X); moves = 0
        for (s, y), u in sorted(par(delayed(best_move)(f, X, u, r) for u in sorted(units)), key=lambda z: -z[0][0]):
            if y is None or s < s0 + .0005: break
            Y = X.copy(); Y[u] = y; Y = spread(Y, 40)
            if f.score(Y) > f.score(X) + .0003: X = Y; moves += 1
        print(f"  round {r}: {moves} moves, score {f.score(X):.4f}", flush=True)
        if not moves: break
    return X


def place(f, X, u):
    """Best place for a block where its group order is contradicted by less than 12% (the region the tree points to)."""
    rel = X[u] - X[u].mean(0); m = np.linalg.norm(rel, axis=1).max(); rel = rel * min(1, 8 / m); best = None
    for x in np.arange(-75, 76, 5.):
        for z in np.arange(-75, 76, 5.):
            if np.hypot(x, z) > 78: continue
            Y = X.copy(); Y[u] = np.array([x, z]) + rel; Y = spread(Y, 25); s = f.score(Y)
            if f.parts(Y)[3][u].mean() < .12 and (best is None or s > best[0]): best = (s, x, z)
    Y = X.copy(); Y[u] = np.array(best[1:]) + (X[u] - X[u].mean(0)) * .6; return spread(Y)


if __name__ == "__main__":
    src, out = sys.argv[1], sys.argv[2]
    S = json.load(open(f"{src}/state.json")); R = json.load(open(f"{src}/raw_distance.json")); A = json.load(open(f"{src}/../src/data/genetic-affinity.json"))
    ids = R["ids"]; n = len(ids); assert ids == A["ids"]; low = lambda rows: (lambda M: M + M.T)(np.array([list(r[:i]) + [0] * (n - i) for i, r in enumerate(rows)], float))
    # Italian guardians counted with the other guardians: the layout was made before the group was split
    group = np.array([{"guardianoIT": "guardiano"}.get(S["entries"][i]["group"], S["entries"][i]["group"]) for i in ids])
    f = Fidelity(low(A["affinity"]) / 1e4, group); fam = tree_families(low(R["raw"])); X0 = np.array(R["start"]); u = np.array([ids.index(i) for i in ITALIAN])
    with Parallel(n_jobs=min(4, os.cpu_count())) as par:
        X = climb(f, X0, fam, par, 6); X = climb(f, place(f, X, u), fam, par, 2)
    X = X - X.mean(0)
    for name, Y in (("start", X0), ("final", X)):
        k5, k10, rho, c, r = f.parts(Y); print(f"{name}: keep5 {k5:.3f} keep10 {k10:.3f} rho {rho:.3f} contradiction {c.mean():.3f} misplaced {f.misplaced(Y).sum()} score {f.score(Y):.4f}")
    print("misplaced now:", [ids[i] for i in np.where(f.misplaced(X))[0]])
    # hand-placed entries follow the entry they stood beside
    old = {i: np.array(p) for i, p in zip(ids, X0)}; new = dict(zip(ids, X)); E = {}
    first = json.load(open(f"{src}/raw_distance.json")).get("estimates") or {k: [v["x"], v["z"]] for k, v in S["estimates"].items()}
    for k, p in first.items():
        ref = {"labradoodle": ["poodle", "labrador"]}.get(k) or [min((i for i in ids if S["entries"][i]["group"] == S["estimates"][k]["group"]), key=lambda i: np.linalg.norm(old[i] - p))]
        E[k] = np.mean([new[i] for i in ref], 0) if k == "labradoodle" else np.array(p) + new[ref[0]] - old[ref[0]]
    Y = spread(np.vstack([X, *E.values()])); Y -= Y.mean(0); print("after spacing: keep10", round(f.parts(Y[:n])[1], 3), "misplaced", f.misplaced(Y[:n]).sum(), "radius", round(np.linalg.norm(Y, axis=1).max(), 1))
    for i, p in zip(ids + list(E), Y): (S["entries"].get(i) or S["estimates"][i]).update(x=round(float(p[0]), 2), z=round(float(p[1]), 2))
    json.dump(S, open(out, "w"), ensure_ascii=False)
