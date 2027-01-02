"""Posizione attesa degli incroci fra due razze, calcolata dai genotipi. Uso: python incroci.py  (numpy; circa 6 minuti)

1. Dalle frequenze alleliche delle due razze si calcola la differenza attesa (IBS) fra un incrocio e ogni popolazione,
   marcatore per marcatore. Nessuna media di coordinate: p1 e p2 sono le frequenze nei due gameti che formano il cane.
2. Si passa alla stessa distanza usata per la mappa (parentela + asse cane-lupo).
3. L'incrocio si posa nel punto le cui distanze da tutte le popolazioni, che restano ferme, riproducono meglio
   quelle calcolate. I vicini pesano di più.
Il punto è la MEDIA ATTESA di tanti cuccioli, non un cane preciso: lo scarto fra fratelli è misurato con cuccioli simulati.
Uscita: incroci.bin e incroci.json (posizioni per l'app). I controlli sono in prova_incroci.py.
"""
import json, os, sys, tempfile, time
os.environ.update(OPENBLAS_NUM_THREADS='1', OPENBLAS_CORETYPE='Haswell')   # risultato uguale su ogni computer
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent; IN = HERE / "ingressi"
load = lambda p: json.loads(p.read_text(encoding="utf-8"))
R, ST, TAB, POS = load(IN / "raw_distance_esteso.json"), load(IN / "state.json"), load(IN / "popolazioni.json"), load(HERE / "posizioni.json")
OUT = load(IN / "escluse.json") if (IN / "escluse.json").exists() else {}   # voci con gli stessi animali di altre
IDX = np.array([k for k, i in enumerate(R["ids"]) if i not in OUT]); ids = [R["ids"][k] for k in IDX]; n = len(ids); at = {k: i for i, k in enumerate(ids)}
LAM, EPS = POS["fedelta"]["peso_asse_lupo"], .02
dog = np.array([ST["entries"].get(i, {"group": "x"})["group"] != "selvatico" for i in ids])
Y = np.array([POS["voci"][i]["xyz"] for i in ids])
raw = np.zeros((len(R["ids"]),) * 2)
for i, row in enumerate(R["raw"]): raw[i, :i] = row[:i]
raw = (raw + raw.T)[np.ix_(IDX, IDX)]
W0 = np.array(R["within"])[IDX]; Xf = raw.copy(); np.fill_diagonal(Xf, W0)
rC = Xf[:, dog].mean(1); rbar = rC[dog].mean(); ownC = -(W0 - 2 * rC + rbar) / 2 + EPS
sC = Xf[:, dog].mean(1) - Xf[:, ~dog].mean(1); s0, s1 = sC[dog].mean(), sC[~dog].mean(); axC = (sC - s0) / (s1 - s0)


def to_T(d, w, skip=None):
    """righe di differenze IBS (m, n) e variabilità interna (m,) -> distanza della mappa (m, n)"""
    r = d[:, dog].mean(1); sh = -(d - r[:, None] - rC[None] + rbar) / 2
    own = np.maximum(-(w - 2 * r + rbar) / 2 + EPS, EPS)
    ax = (r - d[:, ~dog].mean(1) - s0) / (s1 - s0)
    return np.sqrt(np.clip(2 - 2 * sh / np.sqrt(own[:, None] * ownC[None]), 0, None) + (LAM * (ax[:, None] - axC[None])) ** 2)


T = to_T(Xf, W0); T = (T + T.T) / 2
# fra lupi vale l'Fst, come in calcola_spazio3d.py
ww = np.ix_(~dog, ~dog); T[ww] = POS["fedelta"]["peso_fst_lupi"] * np.clip((Xf - (W0[:, None] + W0[None]) / 2) / Xf, 0, None)[ww]
np.fill_diagonal(T, 0)
D3 = np.sqrt(((Y[:, None] - Y[None]) ** 2).sum(-1))

# distanza genetica -> distanza tipica sulla mappa (mediana per fasce, resa crescente)
iu = np.triu_indices(n, 1); o = np.argsort(T[iu]); tt, dd = T[iu][o], D3[iu][o]
edges = np.unique(np.r_[0, 20, 60, 150, 400, np.linspace(1000, len(tt), 30).astype(int)])
kx = np.r_[0, [np.median(tt[a:b]) for a, b in zip(edges[:-1], edges[1:])]]
ky = np.r_[0, np.maximum.accumulate([np.median(dd[a:b]) for a, b in zip(edges[:-1], edges[1:])])]
to3 = lambda t: np.interp(t, kx, ky)


def place(Tr, power=2.0, mask=None, iters=150, starts=6):
    """righe di distanze genetiche -> punti 3D; le popolazioni restano ferme (Guttman, più partenze)"""
    F = to3(Tr).astype(np.float32); w = (1 / (F + 1.5) ** power).astype(np.float32)
    if mask is not None: w = w * mask
    w /= w.sum(1, keepdims=True); P = Y.astype(np.float32); m = len(F)
    near = np.argsort(np.where(w > 0, F, 1e9), 1)[:, :starts]
    best, fb = None, np.full(m, np.inf, np.float32)
    for k in range(starts + 1):
        x = P[near].mean(1) if k == starts else P[near[:, k]] + .5
        for _ in range(iters):
            df = x[:, None] - P[None]; r = np.sqrt((df ** 2).sum(-1)) + 1e-4
            x = ((w[:, :, None] * (P[None] + df * (F / r)[:, :, None])).sum(1))
        r = np.sqrt(((x[:, None] - P[None]) ** 2).sum(-1)); f = (w * (r - F) ** 2).sum(1)
        b = f < fb; best = x.copy() if best is None else np.where(b[:, None], x, best); fb = np.minimum(f, fb)
    return best


def genotypes():
    A = np.load(IN / "animali.npz", allow_pickle=False); G = np.load(IN / "merged.npz", allow_pickle=False)["G"]
    keep = np.load(IN / "keep.npy", allow_pickle=False).astype(bool)
    paesi = R["paesi"]; who = {}
    for i in ids:
        if i in TAB: who[i] = np.where(keep & (A["pop"] == TAB[i]))[0]
        elif i in paesi: who[i] = np.where(keep & (A["razza"] == paesi[i]) & np.char.startswith(A["pop"].astype(str), "VD "))[0]
    return A["snp"], G, who


def freqs(G, who):
    """frequenza allelica e dei tre genotipi, per popolazione"""
    L = [i for i in ids if i in who]; S = len(G); f = np.zeros((3, len(L), S), np.float32)
    for k, i in enumerate(L):
        g = G[:, who[i]]; c = np.maximum((g >= 0).sum(1), 1)
        for a in range(3): f[a, k] = (g == a).sum(1) / c
    return L, f


STATES = [("F1", 1, 0), ("F2", .5, .5), ("BC1A", 1, .5), ("BC1B", .5, 0), ("BC2A", 1, .75), ("BC2B", .25, 0), ("75A", .75, .75), ("25A", .25, .25)]
# F3 e generazioni successive fra soli F2: stesse frequenze attese di F2. 75A/25A: reincroci accoppiati fra loro.


def poly_within(a1, a2):
    """differenza attesa fra due incroci dello stesso tipo, come polinomio in (pA, pB)"""
    from numpy.polynomial import polynomial as P2
    def mul(x, y):
        out = np.zeros((x.shape[0] + y.shape[0] - 1, x.shape[1] + y.shape[1] - 1))
        for i in range(x.shape[0]):
            for j in range(x.shape[1]):
                out[i:i + y.shape[0], j:j + y.shape[1]] += x[i, j] * y
        return out
    def add(*t):
        out = np.zeros((5, 5))
        for c, x in t: out[:x.shape[0], :x.shape[1]] += c * x
        return out
    p = lambda a: np.array([[0, 1 - a], [a, 0]], float)
    s, t, one = p(a1) + p(a2), mul(p(a1), p(a2)), np.ones((1, 1))
    q0, q1, q2 = add((1, one), (-1, s), (1, t)), add((1, s), (-2, t)), add((1, t))
    return add(*[(c, mul(x, y)[:5, :5]) for c, x, y in ((1, q0, q1), (1, q1, q2), (2, q0, q2))])   # metà di 2(..)+4(..)


def prepare():
    snp, G, who = genotypes(); L, f = freqs(G, who); return snp, G, who, L, f


def full_rows(L, d, pa, pb):
    """aggiunge le due razze prese da Parker 2017 (marcatori diversi): media dei genitori + scarto tipico delle altre"""
    out = np.zeros((d.shape[0], n)); j = [at[i] for i in L]; out[:, j] = d
    rest = [k for k in range(n) if ids[k] not in set(L)]
    base = lambda c: (raw[np.ix_(pa, c)] + raw[np.ix_(pb, c)]) / 2
    if rest: out[:, rest] = base(rest) + (d - base(j)).mean(1)[:, None]
    return out


CACHE = Path(tempfile.gettempdir()) / "canidspace_incroci"


def products():
    """prodotti fra frequenze, tenuti in una cartella temporanea: servono a tutti i processi"""
    snp, G, who, L, f = prepare(); S = f.shape[2]; CACHE.mkdir(exist_ok=True)
    parents = [k for k, i in enumerate(L) if dog[at[i]]]; p = (f[1] / 2 + f[2]); Pp = p[parents]; m = len(parents)
    c0, c1, c2 = f
    cross = np.zeros((m, m, len(L)), np.float32)
    for c in range(len(L)): cross[:, :, c] = (Pp * c1[c]) @ Pp.T / S
    Pw = [np.ones_like(Pp), Pp, Pp ** 2, Pp ** 3, Pp ** 4]
    M = np.zeros((5, 5, m, m), np.float32)
    for i in range(5):
        for j in range(5 - i): M[i, j] = Pw[i] @ Pw[j].T / S
    np.save(CACHE / "cross.npy", cross)
    np.savez(CACHE / "resto.npz", parents=parents, L=np.array(L), pC=p.mean(1), lin=Pp @ (c0 - c2 - c1).T / S, sq=(Pp ** 2) @ c1.T / S, M=M)


class Model:
    def __init__(self):
        z = np.load(CACHE / "resto.npz"); self.__dict__.update({k: z[k] for k in z.files})
        self.cross = np.load(CACHE / "cross.npy", mmap_mode="r"); self.L = [str(x) for x in self.L]
        self.gi = np.array([at[self.L[k]] for k in self.parents]); self.name = [ids[g] for g in self.gi]

    def rows(self, A, B, a1, a2):
        """A, B: indici fra i genitori; a1, a2: quota di A nei due gameti -> differenze attese e variabilità interna"""
        b1, b2 = 1 - a1, 1 - a2
        d = self.pC[None] + ((a1 + a2) * self.lin[A] + (b1 + b2) * self.lin[B]) / 2 + a1 * a2 * self.sq[A] + (a1 * b2 + b1 * a2) * self.cross[A, B] + b1 * b2 * self.sq[B]
        q = poly_within(a1, a2); w = sum(q[i, j] * self.M[i, j][A, B] for i in range(5) for j in range(5 - i))
        return full_rows(self.L, d, self.gi[A], self.gi[B]), w

    def positions(self, A, B, a1, a2):
        out = np.zeros((len(A), 3), np.float32)
        for s in range(0, len(A), 500):
            k = slice(s, s + 500); out[k] = place(to_T(*self.rows(A[k], B[k], a1, a2)), iters=60, starts=4)
        return out


# quote calcolate: 1/2 (F1), 3/4 e 1/4 (primo reincrocio), 7/8 e 1/8 (secondo). Le altre si leggono sulla curva che le unisce.
SHARES = [("BC2B", .125), ("BC1B", .25), ("F1", .5), ("BC1A", .75), ("BC2A", .875)]


def work(part):
    k, tot = part; mod = Model(); I, J = np.triu_indices(len(mod.gi), 1); I, J = I[k::tot], J[k::tot]
    st = {nm: (a1, a2) for nm, a1, a2 in STATES}
    return k, np.stack([mod.positions(I, J, *st[nm]) for nm, _ in SHARES], 1)


if __name__ == "__main__":
    t0 = time.time()
    if not (CACHE / "resto.npz").exists() or "--da-capo" in sys.argv: products(); print("prodotti", round(time.time() - t0), "s", flush=True)
    from multiprocessing import Pool
    mod = Model(); m = len(mod.gi); I, J = np.triu_indices(m, 1); tot = 10
    out = np.zeros((len(I), len(SHARES), 3), np.float32)
    with Pool(tot) as pool:
        for k, x in pool.imap_unordered(work, [(k, tot) for k in range(tot)]): out[k::tot] = x; print("parte", k, round(time.time() - t0), "s", flush=True)
    # file per l'app: coppie in ordine (i<j), cinque quote, tre coordinate, in centesimi
    np.round(out * 100).astype("<i2").tofile(HERE / "incroci.bin")
    (HERE / "incroci.json").write_text(json.dumps(dict(razze=mod.name, quote_primo_genitore=[q for _, q in SHARES], scala=100)), encoding="utf-8")
    print("fatto", out.shape, round(time.time() - t0), "s")
