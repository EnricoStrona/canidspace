"""Aggiunge alla matrice delle distanze le razze di Parker 2017 che la 1.16 non aveva (Bearded Collie, Komondor).

Stessi genotipi uniti e stessa misura della 1.16: differenza media per stato (IBS) sugli stessi marcatori.
Gli alleli sono contati come "C o G", così il verso del filamento non conta.
Controllo: razze già presenti, rifatte dai genotipi Parker, devono ritrovare le proprie distanze.
Uscita: ingressi/raw_distance_esteso.json, ingressi/blocks_esteso.npz
"""
import json
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent; IN = HERE / "ingressi"; PL = HERE.parent / "dati-genomici/nhgri-parker-2017/All_Pure_150k"
NEW = {"bearded-collie": "BERD", "komondor": "KOMO"}
CONTROL = ["BORD", "KUVZ", "COLL", "BOXR", "BEAG", "PULI"]
A = np.load(IN / "animali.npz", allow_pickle=False); snp, pop = A["snp"], A["pop"]
G = np.load(IN / "merged.npz", allow_pickle=False)["G"]
keep = np.load(IN / "keep.npy", allow_pickle=False)
R = json.loads((IN / "raw_distance.json").read_text(encoding="utf-8")); ids = R["ids"]; n = len(ids)
raw = np.zeros((n, n))
for i, row in enumerate(R["raw"]): raw[i, :i] = row[:i]
raw += raw.T

# marcatori: nome Illumina -> posizione CanFam3.1 -> riga del bim di Parker
pos = {}
with open(IN / "snpmap.txt") as f:
    next(f)
    for line in f:
        k, c, p = line.split()[:3]; pos[k] = (c, int(p))
bim = [l.split() for l in open(f"{PL}.bim")]
at = {(b[0], int(b[3])): i for i, b in enumerate(bim)}
rows, mrk, flip = [], [], []
for m, name in enumerate(snp):
    i = at.get(pos.get(name))
    if i is None: continue
    a1, a2 = bim[i][4], bim[i][5]
    if (a1 in "AT") == (a2 in "AT") or "0" in (a1, a2): continue
    rows.append(i); mrk.append(m); flip.append(a1 in "CG")   # genotipo = numero di alleli C/G
rows, mrk, flip = np.array(rows), np.array(mrk), np.array(flip)
print("marcatori comuni:", len(rows), "su", len(snp))

fam = [l.split()[0] for l in open(f"{PL}.fam")]
data = np.memmap(f"{PL}.bed", np.uint8, "r", offset=3).reshape(len(bim), -1)
code = np.array([0, -1, 1, 2], np.int8)   # numero di alleli A2 per codice plink


def dogs(fid):
    who = [i for i, f in enumerate(fam) if f == fid]
    out = np.empty((len(rows), len(who)), np.int8)
    for k, i in enumerate(who):
        g = code[(data[rows, i // 4] >> (2 * (i % 4))) & 3]
        out[:, k] = np.where(g < 0, -1, np.where(flip, 2 - g, g))
    return out


# blocchi di 10 Mb per il ricampionamento
block_key = [(pos[snp[m]][0], pos[snp[m]][1] // 10_000_000) for m in mrk]
keys = {k: j for j, k in enumerate(sorted(set(block_key)))}
block = np.array([keys[k] for k in block_key]); B = len(keys)
Gs = G[mrk]
onehot = lambda x: [(x == j).astype(np.float32) for j in (0, 1, 2)]


def ibs_blocks(x, y):
    num = np.zeros((B, x.shape[1], y.shape[1]), np.float32); den = num.copy()
    for b in range(B):
        s = block == b
        X, Y = onehot(x[s]), onehot(y[s])
        num[b] = X[0].T @ Y[1] + X[1].T @ Y[0] + X[1].T @ Y[2] + X[2].T @ Y[1] + 2 * (X[0].T @ Y[2] + X[2].T @ Y[0])
        den[b] = 2 * ((x[s] >= 0).astype(np.float32).T @ (y[s] >= 0).astype(np.float32))
    return num, den


# quali popolazioni compongono ogni voce: si riconosce dalla riga di distanze
used = keep.astype(bool); names = sorted(set(pop[used]))
Z = np.array([(used & (pop == p)) for p in names], np.float32)
full_num = np.zeros((G.shape[1],) * 2, np.float32); full_den = full_num.copy()
for s in range(0, len(G), 20000):
    X = onehot(G[s:s + 20000]); v = (G[s:s + 20000] >= 0).astype(np.float32)
    a, b, c = X[0].T @ X[1], X[1].T @ X[2], X[0].T @ X[2]
    full_num += a + a.T + b + b.T + 2 * (c + c.T); full_den += v.T @ v
I = full_num / (2 * full_den); np.fill_diagonal(I, 0)
Dm = (Z @ I @ Z.T) / np.outer(Z.sum(1), Z.sum(1))
tab = json.loads((IN / "popolazioni.json").read_text(encoding="utf-8"))   # voce -> popolazione, dalla versione pubblicata
match = [names.index(tab[i]) for i in ids]
err = np.abs(Dm[np.ix_(match, match)] - raw)[~np.eye(n, dtype=bool)]
print("voci ricostruite: scarto mediano %.5f, 99%% %.5f, popolazioni distinte %d" % (np.median(err), np.quantile(err, .99), len(set(match))))
assert np.quantile(err, .99) < .003, "le voci non si ritrovano: non aggiungere nulla"
animals = [np.where(used & (pop == names[p]))[0] for p in match]


def to_entries(num, den):
    """medie per voce, blocco per blocco: (B, animali nuovi, animali) -> (B, voci)"""
    return (np.stack([num[:, :, a].sum((1, 2)) for a in animals], 1),
            np.stack([den[:, :, a].sum((1, 2)) for a in animals], 1))


def distances(x):
    num, den = ibs_blocks(x, Gs)
    en, ed = to_entries(num, den)
    return en, ed


for fid in CONTROL:
    x = dogs(fid)
    if not x.shape[1]: continue
    en, ed = distances(x); d = en.sum(0) / ed.sum(0)
    o = np.argsort(d)[:3]
    print("controllo", fid, x.shape[1], "cani:", ", ".join(f"{ids[j]} {d[j]:.3f}" for j in o),
          "| scarto medio dalla riga della 1.16: %+.4f" % np.mean(np.delete(d - raw[o[0]], o[0])))

new = {k: dogs(f) for k, f in NEW.items()}
z = np.load(IN / "blocks.npz", allow_pickle=False)
assert z["num"].shape[0] >= 1
old_num, old_den = z["num"], z["den"]
# stesso numero di blocchi dell'originale: i blocchi nuovi si allineano per ordine genomico
assert old_num.shape[0] == B, (old_num.shape[0], B)
m = n + len(new)
num = np.zeros((B, m, m), np.float32); den = num.copy()
num[:, :n, :n], den[:, :n, :n] = old_num, old_den
within, cross = list(R["within"]), {}   # prima partiva vuoto: la diagonale risultava sbagliata per tutte le voci
for k, (name, x) in enumerate(new.items()):
    i = n + k
    en, ed = distances(x)
    num[:, i, :n] = num[:, :n, i] = en; den[:, i, :n] = den[:, :n, i] = ed
    wn, wd = ibs_blocks(x, x); off = ~np.eye(x.shape[1], dtype=bool)
    within.append(float(wn.sum(0)[off].sum() / wd.sum(0)[off].sum()))
    num[:, i, i], den[:, i, i] = wn[:, off].sum(1), wd[:, off].sum(1)
    cross[name] = x
(a, xa), (b, xb) = cross.items()
cn, cd = ibs_blocks(xa, xb)
num[:, n, n + 1] = num[:, n + 1, n] = cn.sum((1, 2)); den[:, n, n + 1] = den[:, n + 1, n] = cd.sum((1, 2))
with np.errstate(invalid="ignore"):
    X = num.sum(0) / den.sum(0)
X = np.nan_to_num(X); X[:n, :n] = raw
for name, k in zip(new, range(n, m)):
    o = [j for j in np.argsort(X[k]) if j != k][:5]
    print(name, "cani", new[name].shape[1], "vicine:", ", ".join(f"{(ids + list(new))[j]} {X[k, j]:.3f}" for j in o))
# ---- villaggi per paese: sono gli stessi cani delle 9 popolazioni di villaggio, qui presi paese per paese.
# Distanza: stessa misura su tutti i marcatori (matrice I fra animali). Ricampionamento: i marcatori con posizione.
# Un cane non viene mai confrontato con sé stesso.
razza = A["razza"]
villages = {}
for i in np.where(used)[0]:
    if str(pop[i]).startswith("VD "):
        villages.setdefault(str(razza[i]), []).append(i)
order = sorted(villages)
vids = ["villaggio-" + v.lower().replace(" dog", "-dog").replace(" ", "-") for v in order]
vill = np.array(sorted(i for v in villages.values() for i in v))
rows_of = [np.searchsorted(vill, villages[v]) for v in order]
Gm = G[mrk]
vn = np.zeros((B, len(vill), G.shape[1]), np.float32); vd = vn.copy()
Y = onehot(Gm)
for q in range(B):
    sel = block == q
    y = [m[sel] for m in Y]; x = [m[:, vill] for m in y]
    vn[q] = x[0].T @ y[1] + x[1].T @ y[0] + x[1].T @ y[2] + x[2].T @ y[1] + 2 * (x[0].T @ y[2] + x[2].T @ y[0])
    vd[q] = 2 * ((Gm[sel][:, vill] >= 0).astype(np.float32).T @ (Gm[sel] >= 0).astype(np.float32))
for r, c in enumerate(vill):
    vn[:, r, c] = 0; vd[:, r, c] = 0
k0, m0 = num.shape[1], num.shape[1] + len(order)
num2 = np.zeros((B, m0, m0), np.float32); den2 = num2.copy()
num2[:, :k0, :k0], den2[:, :k0, :k0] = num, den
X2 = np.zeros((m0, m0)); X2[:k0, :k0] = X
for a, rw in enumerate(rows_of):
    i = k0 + a; mine = villages[order[a]]
    sn, sd = vn[:, rw].sum(1), vd[:, rw].sum(1)                      # (blocchi, animali)
    def mean_to(group):
        pairs = [(u, w) for u in mine for w in group if u != w]
        return float(np.mean([I[u, w] for u, w in pairs])) if pairs else np.nan
    for j, an in enumerate(animals):                                # voci della 1.16
        num2[:, i, j] = num2[:, j, i] = sn[:, an].sum(1); den2[:, i, j] = den2[:, j, i] = sd[:, an].sum(1)
        X2[i, j] = X2[j, i] = mean_to(an)
    for k, (name, x) in enumerate(list(new.items())):               # le due razze di Parker
        en, ed = ibs_blocks(x, Gm[:, mine])
        num2[:, i, n + k] = num2[:, n + k, i] = en.sum((1, 2)); den2[:, i, n + k] = den2[:, n + k, i] = ed.sum((1, 2))
        X2[i, n + k] = X2[n + k, i] = en.sum() / ed.sum()
    for c, other in enumerate(order):
        num2[:, i, k0 + c] = sn[:, villages[other]].sum(1); den2[:, i, k0 + c] = sd[:, villages[other]].sum(1)
        X2[i, k0 + c] = mean_to(villages[other])
for a, name in enumerate(vids):
    i = k0 + a
    o = [q for q in np.argsort(np.nan_to_num(X2[i], nan=9)) if q != i][:4]
    print(name, len(rows_of[a]), "cani; vicine:", ", ".join(f"{(ids + list(new) + vids)[q]} {X2[i, q]:.3f}" for q in o))
counts = {name: int(x.shape[1]) for name, x in new.items()} | {v: len(villages[o]) for v, o in zip(vids, order)}
within += [None if len(villages[o]) < 2 else float(np.nanmean([I[u, w] for u in villages[o] for w in villages[o] if u != w])) for o in order]
nv = len(order)   # un solo cane: dispersione interna presa dal villaggio europeo
within[-nv:] = [w if w is not None else float(X2[m0 - nv + a, ids.index("cane-villaggio-europeo")]) for a, w in enumerate(within[-nv:])]
names_all = ids + list(new) + vids
num, den, X, m = num2, den2, X2, m0
R2 = dict(R, ids=names_all, raw=[[round(float(v), 5) for v in X[i, :i]] for i in range(m)], within=within,
          animali=counts, paesi=dict(zip(vids, order)))
(IN / "raw_distance_esteso.json").write_text(json.dumps(R2), encoding="utf-8")
np.savez_compressed(IN / "blocks_esteso.npz", num=num, den=den)
