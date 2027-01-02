"""Posizioni 3D delle voci con DNA, in un solo spazio. Uso: python calcola_spazio3d.py  (numpy, scipy; circa 20 minuti)

Ingressi (cartella ingressi/):
  raw_distance.json, state.json : CanidSpace, ramo filogenesi, commit 9e339c7
  raw_distance_esteso.json, blocks_esteso.npz : le stesse con Bearded Collie e Komondor (aggiungi_razze.py)
Uscita: posizioni.json

Distanza genetica, in due parti che si sommano come lati di un triangolo rettangolo:
  - fra cani: parentela come in analysis/kinship.py, d = sqrt(2 - 2K). È misurata rispetto alla media dei cani e
    toglie a ogni popolazione la sua distanza tipica, perché le razze passate da pochi fondatori non sembrino
    lontane da tutte. Da sola però cancella anche la separazione cane-lupo, che è una distanza tipica vera;
  - asse cane-lupo: per ogni popolazione, (distanza media dai cani) - (distanza media dai lupi), 0 = media dei cani,
    1 = media dei lupi. È una differenza, quindi i pochi fondatori non contano; gli incroci veri (Cane lupo
    cecoslovacco, Saarloos) cadono in mezzo da soli. Il peso LAM non è scelto a mano: fa sì che il rapporto fra
    la distanza lupo-cane e la distanza cane-cane (mediane) sia quello misurato con Fst sugli stessi dati.
  - fra lupi: la parentela misurata dalla media dei cani li rende tutti quasi uguali. Fra loro si usa l'Fst, portato
    alla stessa scala con il rapporto fra le due misure trovato fra i cani (KW).
Obiettivo, per tutte le voci allo stesso modo:
  (1) i vicini stretti restano vicini (t-SNE, perplessità 15);
  (2) gli ordini di distanza certi restano giusti: "C è più lontana da A di quanto lo sia B" in almeno il 97,5%
      di 200 ricampionamenti;
  (3) i falsi vicini si allontanano: a ogni giro si cercano, per ogni voce, quelle che le stanno intorno in mappa senza
      essere sue parenti (oltre il 15° posto nel DNA, certo al 90%) mentre uno dei suoi cinque parenti più stretti è
      più lontano. Ogni voce pesa quanto le altre;
  (4) visto da un lupo, un altro lupo è più vicino di qualsiasi cane, se il DNA lo dice con certezza;
  (5) le distanze fra lupi e il rapporto fra lupo-cane e cane-cane restano quelli misurati con Fst;
  (6) ogni voce sta alla distanza giusta da TUTTE le altre: quella tipica, in mappa, delle coppie con la stessa distanza nel
      DNA. Le voci messe peggio pesano di più.
Ultimo passo (refine()): spostando tutto di poco per volta, una voce può restare chiusa fra estranei. Ogni voce con un difetto
prova molti posti attorno ai suoi parenti e si sposta solo se migliora la mappa intera.
Gli incroci recenti cane-lupo si riconoscono dal DNA (mixed()): le loro distanze sono quelle di un'altra razza più una quota
di lupo. In tre dimensioni non c'è una zona fatta per loro e, lasciati nel calcolo, finivano lontano da entrambi i lati.
Non formano la mappa: si posano alla fine nel punto che rispetta meglio le loro distanze da tutte le altre voci, come fa
incroci.py con i meticci. Nessun nome è scritto a mano: la regola trova Cane lupo cecoslovacco e Saarloos.
Fra lupi, e fra lupo e cane, le distanze vengono da due misure diverse: non si mettono nella stessa graduatoria. I parenti
di un lupo si cercano prima fra i lupi, qui e nell'app.

Ripetibilità: un solo processore per calcolo e istruzioni fisse, così il risultato non dipende dal numero di processori.
Il calcolo parte da 8 punti di partenza diversi; si tiene quello con meno voci fuori posto (misplaced()) e, a parità, con
l'obiettivo migliore. Una voce è segnata "posto non
fedele" se lo è nel risultato scelto o in almeno 2 partenze su 8: l'avviso non dipende da una sola prova.

Dove in tre dimensioni non c'è un posto fedele la voce è segnata come incerta, con il motivo.
Gli assi non hanno un significato; il tempo non entra nelle posizioni.
"""
import json, os, subprocess, sys, tempfile
RUNS, TOGETHER = 8, 4; SWEEPS, LAMJ = 12, 10   # partenze, quante insieme, giri dell'ultimo passo, peso dell'obiettivo nell'ultimo passo
os.environ.update(OPENBLAS_NUM_THREADS="1", OMP_NUM_THREADS="1", MKL_NUM_THREADS="1", OPENBLAS_CORETYPE="Haswell")   # prima di numpy
from pathlib import Path
import numpy as np
from scipy.optimize import isotonic_regression, minimize

HERE = Path(__file__).resolve().parent; RUN = int(sys.argv[2]) if len(sys.argv) > 3 and sys.argv[1] == "--partenza" else None
IN = HERE / "ingressi"
load = lambda f: json.loads((IN / f).read_text(encoding="utf-8"))
R, ST = load("raw_distance_esteso.json"), load("state.json")
for i, k in R["animali"].items():                       # razze aggiunte da aggiungi_razze.py
    ST["entries"][i] = {"group": "villaggio" if i.startswith("villaggio-") else {"komondor": "guardiano"}.get(i, "pastore"), "n": k}
ids = R["ids"]; EPS = .02
# voci che non entrano nel calcolo: contengono gli stessi animali di altre (ingressi/escluse.json, con il motivo)
OUT = load("escluse.json") if (IN / "escluse.json").exists() else {}
IDX = np.array([k for k, i in enumerate(ids) if i not in OUT]); ALLN = len(ids); ids = [ids[k] for k in IDX]; n = len(ids)
z = np.load(IN / "blocks_esteso.npz", allow_pickle=False)
num, den = (z[k][:, IDX][:, :, IDX].reshape(242, -1) for k in ("num", "den"))
dog = np.array([ST["entries"][i]["group"] != "selvatico" for i in ids])
raw = np.zeros((ALLN, ALLN))
for i, row in enumerate(R["raw"]): raw[i, :i] = row[:i]
raw = (raw + raw.T)[np.ix_(IDX, IDX)]
within = np.array(R["within"])[IDX]
grp = np.array([ST["entries"][i]["group"] for i in ids])
assert len(within) == n, "serve un valore di variabilità interna per ogni voce"


def fst_ratio():
    f = (raw - (within[:, None] + within[None]) / 2) / np.where(raw > 0, raw, 1)
    dd = f[np.ix_(dog, dog)][np.triu_indices(dog.sum(), 1)]
    return float(np.median(f[np.ix_(~dog, dog)]) / np.median(dd))


def wolf_axis(X):
    """0 = media dei cani, 1 = media dei lupi"""
    s = X[:, dog].mean(1) - X[:, ~dog].mean(1)
    return (s - s[dog].mean()) / (s[~dog].mean() - s[dog].mean())


def mixed():
    """Incroci recenti fra cane e lupo, riconosciuti solo dal DNA: tutte le loro differenze dalle altre voci sono quelle di
    un'altra voce di cani più una quota di lupo. Serve una quota di almeno il 10% e un profilo spiegato almeno al 95%."""
    W = raw[~dog].mean(0); out = {}
    for k in np.flatnonzero(dog):
        best = None
        for a in np.flatnonzero(dog):
            if a == k: continue
            ok = np.ones(n, bool); ok[[k, a]] = False
            x, y = W[ok] - raw[a, ok], raw[k, ok] - raw[a, ok]; x = x - x.mean(); q = (x @ y) / (x @ x); e = (y - y.mean() - q * x).std()
            if best is None or e < best[0]: best = (e, a, q, 1 - e ** 2 / raw[k, ok].var())
        if best[2] >= .1 and best[3] >= .95: out[int(k)] = dict(come=ids[best[1]], quota_lupo=round(float(best[2]), 3), profilo_spiegato=round(float(best[3]), 3))
    return out


MIXED = mixed(); MIX = np.array([k in MIXED for k in range(n)]); BASE = ~MIX
print("incroci cane-lupo:", {ids[k]: v for k, v in MIXED.items()})
LAM, KW = 0.0, None   # si calcolano sotto, dai dati completi
WW = np.ix_(~dog, ~dog)


def fst(X):
    return np.clip((X - (within[:, None] + within[None]) / 2) / np.where(X > 0, X, 1), 0, None)


def distance(X):
    X = X.copy(); np.fill_diagonal(X, within)
    r = X[:, dog].mean(1); sh = -(X - r[:, None] - r[None] + r[dog].mean()) / 2
    own = np.diag(sh) + EPS
    w = wolf_axis(X)
    d = np.sqrt(np.clip(2 - 2 * sh / np.sqrt(own[:, None] * own[None]), 0, None) + (LAM * (w[:, None] - w[None])) ** 2)
    if KW: d[WW] = KW * fst(X)[WW]
    np.fill_diagonal(d, 0)
    return d


T = distance(raw)
_dd, _wd = np.median(T[np.ix_(dog, dog)][np.triu_indices(dog.sum(), 1)]), np.median(T[np.ix_(~dog, dog)])
RATIO = fst_ratio()
LAM = float(np.sqrt(max((RATIO * _dd) ** 2 - _wd ** 2, 0)))
KW = float(_dd / np.median(fst(raw)[np.ix_(dog, dog)][np.triu_indices(dog.sum(), 1)]))
T = distance(raw)
_w = raw.copy(); np.fill_diagonal(_w, within); AXIS = wolf_axis(_w)
print("rapporto Fst lupo-cane / cane-cane %.2f, peso dell'asse %.2f" % (RATIO, LAM))
print("quota lupo:", ", ".join(f"{ids[k]} {AXIS[k]:.2f}" for k in np.argsort(-AXIS)[:20]))
with np.errstate(invalid="ignore"):
    X0 = (num.sum(0) / den.sum(0)).reshape(n, n)
    counts = np.random.default_rng(1).multinomial(242, np.ones(242) / 242, size=200).astype(np.float32)
    Xn, Xd = counts @ num, counts @ den
    boot = np.empty((200, n, n), np.float32)
    for b in range(200):
        boot[b] = distance((Xn[b] / Xd[b]).reshape(n, n).astype(float) + raw - X0)
del num, den, Xn, Xd


def certain_triplets(seed, size):
    g = np.random.default_rng(seed)
    a, b, c = (g.integers(0, n, size) for _ in range(3))
    out = []
    for s in range(0, size, 200000):
        A, B, C = a[s:s + 200000], b[s:s + 200000], c[s:s + 200000]
        ok = (A != B) & (A != C) & ((boot[:, A, C] - boot[:, A, B] > 0).mean(0) >= .975)
        out.append(np.stack([A[ok], B[ok], C[ok]]))
    A, B, C = np.concatenate(out, 1)
    mixed = ~dog[A] & dog[B] & ~dog[C]   # da un lupo, un cane non si confronta con un altro lupo: sono due misure diverse
    return np.stack([A[~mixed], B[~mixed], C[~mixed]])


def wolf_triplets(seed, size):
    """le stesse terne certe, ma viste dai lupi: quale di due cani è più vicino ai lupi"""
    g = np.random.default_rng(seed); wi, di = np.flatnonzero(~dog), np.flatnonzero(dog)
    a, b, c = g.choice(wi, size), g.choice(di, size), g.choice(di, size); ok = b != c
    for s in range(0, size, 100000):
        k = slice(s, s + 100000); ok[k] &= (boot[:, a[k], c[k]] - boot[:, a[k], b[k]] > 0).mean(0) >= .975
    return np.stack([a[ok], b[ok], c[ok]])


ta, tb, tc = certain_triplets(99, 1500000)
# I lupi sono 8 voci su 392 e nelle terne generali pesano il 2%: senza un peso proprio i cani più vicini ai lupi
# (dingo, razze antiche dell'Asia, Cane lupo cecoslovacco, Saarloos) possono finire sul lato opposto della nuvola.
MUW = .5
wa, wb, wc = wolf_triplets(5, 180000)
# Dal lupo, ogni altro lupo è più vicino di un cane quando il DNA lo dice con certezza: tutte le terne, non un campione.
MUS = 2.0
_w8, _d8 = np.flatnonzero(~dog), np.flatnonzero(dog)
va, vb, vc = (x.ravel() for x in np.meshgrid(_w8, _w8, _d8, indexing="ij"))
_ok = va != vb
va, vb, vc = va[_ok], vb[_ok], vc[_ok]
_ok = (boot[:, va, vc] - boot[:, va, vb] > 0).mean(0) >= .975
va, vb, vc = va[_ok], vb[_ok], vc[_ok]
WT = np.r_[np.full(len(ta), 1 / len(ta)), np.full(len(wa), MUW / len(wa)), np.full(len(va), MUS / len(va))]
ta, tb, tc = np.r_[ta, wa, va], np.r_[tb, wb, vb], np.r_[tc, wc, vc]
_ok = BASE[ta] & BASE[tb] & BASE[tc]; ta, tb, tc, WT = ta[_ok], tb[_ok], tc[_ok], WT[_ok]   # gli incroci non formano la mappa


def affinities(perp=15):
    P = np.zeros((n, n))
    for a in range(n):
        d2 = np.delete(T[a] ** 2, a); lo, hi = 1e-4, 1e4
        for _ in range(60):
            beta = (lo * hi) ** .5; p = np.exp(-(d2 - d2.min()) * beta); p /= p.sum()
            if -(p * np.log(p + 1e-300)).sum() > np.log(perp): lo = beta
            else: hi = beta
        P[a, np.arange(n) != a] = p
    P = np.maximum(P + P.T, 1e-9) * (BASE[:, None] & BASE[None]); np.fill_diagonal(P, 0)
    return P / P.sum()


Pm = affinities(); BASE2 = (BASE[:, None] & BASE[None]).astype(float)


# 5 parenti più stretti di ogni voce e, per ogni altra voce, in quanti ricampionamenti è più lontana di loro
TR = T + 100 * (~dog[:, None] & dog[None])   # graduatoria dei parenti: per un lupo prima gli altri lupi
CLOSE = np.argsort(np.where(np.eye(n, dtype=bool), 1e9, TR + 1000 * (BASE[:, None] & MIX[None])), 1)[:, :5]
SURE = np.stack([(boot - boot[:, np.arange(n), CLOSE[:, k]][:, :, None] > 0).mean(0) for k in range(5)], 1) >= .9
rank = np.where(np.eye(n, dtype=bool), 1e9, TR).argsort(1).argsort(1)
REL = np.argsort(np.where(np.eye(n, dtype=bool) | (np.array([ST["entries"][i]["n"] for i in ids]) < 2)[None], 1e9, TR), 1)[:, :5]   # i parenti mostrati nell'app

MU, NU, NW, MINE = 30, 100, 10, .5   # pesi: ordini certi, rapporto lupo-cane, distanze fra lupi, falsi vicini
WD = (dog[:, None] != dog[None]) * BASE2; WD /= WD.sum()
DD = (dog[:, None] & dog[None]) * BASE2; np.fill_diagonal(DD, 0); DD /= DD.sum()
_wi = np.flatnonzero(~dog); _a, _b = np.triu_indices(len(_wi), 1); WA, WB = _wi[_a], _wi[_b]
LR = np.log(T[WA, WB] / (T * DD).sum())

# Posto di ogni voce rispetto a TUTTE le altre: la distanza in mappa deve essere quella tipica delle coppie con la stessa distanza
# nel DNA (curva crescente, una per le coppie di cani e una per le coppie lupo-cane; le coppie di lupi hanno già il punto 5).
# Per ogni voce contano uguale i suoi 5 parenti, i 45 successivi, gli altri cani e i lupi: nessuna razza è scelta a mano.
PAR, POW, SOFT, MAXW = 10, 4, .1, 50   # peso del termine, quanto contano di più le voci messe peggio (fino a 50 volte), distanza sotto cui l'errore non conta
animals = np.array([ST["entries"][i]["n"] for i in ids])


def place_weights():
    W, me = np.zeros((n, n)), np.arange(n)
    for k in range(n):
        o = np.argsort(np.where((me == k) | ~dog, 1e9, T[k])); o = o[:dog.sum() - dog[k]]; near = o[animals[o] > 1][:5]; rest = np.setdiff1d(o, near, assume_unique=True)
        for c in ([near, rest[:45], rest[45:], np.flatnonzero(~dog)] if dog[k] else [o[:50], o[50:]]): W[k, c] = 1 / len(c)
        W[k] /= W[k].sum()
    return W / n


PW = place_weights(); PWB = PW * BASE2
_u = np.triu_indices(n, 1); CURVES = []
for _k in (dog[_u[0]] & dog[_u[1]], dog[_u[0]] != dog[_u[1]]):
    _k = _k & BASE[_u[0]] & BASE[_u[1]]
    _a, _b = _u[0][_k], _u[1][_k]; _o = np.argsort(T[_a, _b], kind="stable"); CURVES.append((_a[_o], _b[_o]))


def expected(Y):
    """logaritmo della distanza attesa in mappa per ogni coppia, diviso per la distanza media fra cani"""
    D = np.sqrt(((Y[:, None] - Y[None]) ** 2).sum(-1) + 1e-9); F = np.zeros((n, n))
    D = D / (D * DD).sum()
    for a, b in CURVES: F[a, b] = isotonic_regression(np.log(D[a, b] + SOFT)).x
    F += F.T
    for k in np.flatnonzero(MIX):   # per gli incroci la distanza attesa si legge sulle stesse curve
        for c, (a, b) in zip((dog, ~dog), CURVES): F[k, c] = F[c, k] = np.interp(T[k, c], T[a, b], F[a, b])
    E = np.log(D + SOFT) - F; S = np.sqrt((PW * E ** 2).sum(1) * n); w = np.minimum((S / S[BASE].mean()) ** POW, MAXW)
    W = PWB * w[:, None]
    return F, (W + W.T) / 2, S


def loss(y, A, B, C, W, F=None):
    Y = y.reshape(n, 3); d2 = ((Y[:, None] - Y[None]) ** 2).sum(-1)
    q = BASE2 / (1 + d2); np.fill_diagonal(q, 0); Q = np.maximum(q / q.sum(), 1e-12)
    kl = (Pm * np.log(np.where(Pm > 0, Pm / Q, 1))).sum()
    M = 4 * (Pm - Q) * q
    grad = M.sum(1)[:, None] * Y - M @ Y
    v1, v2 = Y[A] - Y[B], Y[A] - Y[C]
    n1, n2 = 1 + (v1 ** 2).sum(1), 1 + (v2 ** 2).sum(1)
    m = 6 * (np.log(n2) - np.log(n1))
    s = 1 / (1 + np.exp(np.clip(m, -50, 50))) * 6 * W
    g1, g2 = (2 * s / n1)[:, None] * v1, (-2 * s / n2)[:, None] * v2
    gt = np.column_stack([np.bincount(A, g1[:, k] + g2[:, k], n) - np.bincount(B, g1[:, k], n)
                          - np.bincount(C, g2[:, k], n) for k in range(3)])
    # proporzione lupo-cane: senza questo termine l'ordine sarebbe giusto ma i lupi finirebbero troppo lontani
    D = np.sqrt(d2 + 1e-9); a, b = (D * WD).sum(), (D * DD).sum()
    gap = np.log(a / b) - np.log(RATIO)
    K = 2 * NU * gap * (WD / a - DD / b) / D
    # distanze fra lupi, in rapporto alla distanza media fra cani
    L = np.log(D[WA, WB]) - np.log(b) - LR
    G = np.zeros((n, n)); np.add.at(G, (WA, WB), NW * L / len(L) / D[WA, WB] ** 2)
    K = K + G + G.T - 2 * NW * L.mean() * DD / b / D
    extra = 0
    if F is not None:
        F, W6, _ = F; R = D / b; E = np.log(R + SOFT) - F; H = W6 * E / (R + SOFT); extra = PAR * (W6 * E * E).sum()
        K = K + 2 * PAR * H / b / D - 2 * PAR * (H * R).sum() * DD / b / D
    gr = 2 * (K.sum(1)[:, None] * Y - K @ Y)
    return extra + kl + MU * (W * np.logaddexp(0, -m)).sum() + NU * gap ** 2 + NW * (L ** 2).mean(), (grad + MU * gt + gr).ravel()


def place_mixed(Y):
    """Posto degli incroci: il punto che rispetta meglio le distanze dal DNA verso tutte le altre voci, che restano ferme."""
    Y = Y.copy(); F = expected(Y)[0]; b = (np.sqrt(((Y[:, None] - Y[None]) ** 2).sum(-1)) * DD).sum(); done = BASE.copy()
    for _ in range(5):
        for k in np.flatnonzero(MIX):
            j = np.flatnonzero(done & (np.arange(n) != k)); w = PW[k, j] / PW[k, j].sum()
            f = lambda p: (w * (np.log(np.sqrt(((Y[j] - p) ** 2).sum(1) + 1e-9) / b + SOFT) - F[k, j]) ** 2).sum()
            Y[k] = min((minimize(f, p) for p in [Y[i] + .3 for i in j[np.argsort(T[k, j])[:12]]] + [Y[j[np.argsort(T[k, j])[:5]]].mean(0)]), key=lambda r: r.fun).x; done[k] = True
    return Y


def optimise(Y, terne, giri):
    return minimize(loss, Y.ravel(), args=terne, jac=True, method="L-BFGS-B", options={"maxiter": giri, "maxcor": 20}).x.reshape(n, 3)


def misplaced(Y):
    """Voci fuori posto, con una regola uguale per tutte: uno dei due parenti più stretti (sotto 1,3) è oltre il 15° posto in
    mappa, oppure al massimo uno dei cinque parenti è fra i dieci più vicini, oppure almeno quattro dei dieci più vicini
    sono oltre il 100° posto nel DNA."""
    d = ((Y[:, None] - Y[None]) ** 2).sum(-1); np.fill_diagonal(d, 1e18); r = d.argsort(1).argsort(1); me = np.arange(n)[:, None]
    near = r[me, REL]; false = ((r < 10) & (rank >= 100)).sum(1); kept = (near < 10).sum(1)
    return ((T[me, REL] < 1.3) & (near >= 15))[:, :2].any(1) | (kept <= 1) | (false >= 4), false, kept


def local(Y, k, roles, A, B, C, W, F, W6, b):
    """la parte dell'obiettivo che dipende dal posto della voce k, con le altre ferme"""
    ia, ib, ic = (o[c[k]:c[k + 1]] for o, c in roles); j = np.flatnonzero(BASE & (np.arange(n) != k)); YJ = Y[j]; P, WJ, FJ = Pm[k, j], 2 * W6[k, j], F[k, j]
    d2 = ((Y[:, None] - Y[None]) ** 2).sum(-1); q = BASE2 / (1 + d2); np.fill_diagonal(q, 0); Z0 = q.sum() - 2 * q[k].sum()
    a1, a2, wa = Y[B[ia]], Y[C[ia]], W[ia]; b1, wb = Y[A[ib]], W[ib]; l2 = np.log(1 + ((b1 - Y[C[ib]]) ** 2).sum(1)); c1, wc = Y[A[ic]], W[ic]; l1 = np.log(1 + ((c1 - Y[B[ic]]) ** 2).sum(1))

    def f(p):
        v = p - YJ; r2 = (v ** 2).sum(1); q = 1 / (1 + r2); Z = Z0 + 2 * q.sum(); D = np.sqrt(r2 + 1e-9); R = D / b; E = np.log(R + SOFT) - FJ
        val = -2 * (P * np.log(q)).sum() + np.log(Z) + PAR * (WJ * E * E).sum()
        g = ((4 * P * q - 4 * q * q / Z + 2 * PAR * WJ * E / (R + SOFT) / b / D)[:, None] * v).sum(0)
        def side(u, other, w, sign):   # sign +1: questa distanza deve essere la maggiore
            nonlocal val, g
            e = 1 + (u ** 2).sum(1); m = 6 * sign * (np.log(e) - other); s = 6 * w / (1 + np.exp(np.clip(m, -50, 50)))
            val += MU * (w * np.logaddexp(0, -m)).sum(); g = g - MU * sign * ((2 * s / e)[:, None] * u).sum(0)
        u1, u2 = p - a1, p - a2; e1, e2 = 1 + (u1 ** 2).sum(1), 1 + (u2 ** 2).sum(1); m = 6 * (np.log(e2) - np.log(e1)); s = 6 * wa / (1 + np.exp(np.clip(m, -50, 50)))
        val += MU * (wa * np.logaddexp(0, -m)).sum(); g = g + MU * (((2 * s / e1)[:, None] * u1).sum(0) - ((2 * s / e2)[:, None] * u2).sum(0))
        side(p - b1, l2, wb, -1); side(p - c1, l1, wc, 1)
        return val, g

    return f


def refine(Y, A, B, C, W):
    """Ultimo passo: una voce alla volta, sulle sole voci con un difetto. Una voce circondata da estranei prova molti posti
    attorno ai suoi parenti nel DNA; si sposta solo se migliora la mappa intera: meno voci fuori posto, meno falsi vicini, più
    parenti conservati, senza peggiorare di più l'obiettivo (ordini certi e distanze da tutte le altre voci)."""
    Y = Y.copy(); rng = np.random.default_rng(1); me = np.arange(n); far = rank >= 100; lim = T[me[:, None], REL] < 1.3
    roles = []
    for R_ in (A, B, C):
        o = np.argsort(R_, kind="stable"); roles.append((o, np.searchsorted(R_[o], np.arange(n + 1))))
    d2 = ((Y[:, None] - Y[None]) ** 2).sum(-1); np.fill_diagonal(d2, 1e18)

    def score(d2):
        cut = np.partition(d2, (9, 14), axis=1); near = d2[me[:, None], REL]
        false = ((d2 <= cut[:, 9:10]) & far).sum(1); kept = (near <= cut[:, 9:10]).sum(1); lost = (lim & (near > cut[:, 14:15]))[:, :2].any(1)
        bad = lost | (kept <= 1) | (false >= 4)
        return bad.sum() + .08 * false.sum() - .08 * kept.sum(), bad, false, kept

    J, bad, false, kept = score(d2); print("prima", J, bad.sum(), false.mean(), kept.mean())
    for giro in range(SWEEPS):
        F, W6, _ = expected(Y); b = (np.sqrt(np.where(d2 > 1e17, 0, d2)) * DD).sum(); moved = 0
        todo = np.flatnonzero(dog & (bad | (false > 0) | (kept < 4)))
        for k in todo[np.argsort(-(bad * 100 + false - kept)[todo], kind="stable")]:
            if MIX[k]:
                j = np.flatnonzero(me != k); YJ, WJ, FJ = Y[j], 3 * PAR * PW[k, j], F[k, j]
                f = lambda p: ((WJ * (np.log(np.sqrt(((p - YJ) ** 2).sum(1)) / b + SOFT) - FJ) ** 2).sum(), None)
            else: f = local(Y, k, roles, A, B, C, W, F, W6, b)
            o = np.argsort(np.where(me == k, 1e9, T[k] + 100 * (~dog)))[:12]; g = rng.normal(0, 1, (48, 3)); g *= (rng.uniform(.03, .18, 48) * b / np.linalg.norm(g, axis=1))[:, None]
            tries = np.r_[Y[np.r_[o, o]] + g[:24], (Y[rng.choice(o[:5], 12)] + Y[rng.choice(o, 12)]) / 2 + g[24:36] / 2, Y[k] + g[36:]]
            here = f(Y[k])[0]; val = np.array([f(p)[0] for p in tries]); best = None
            for t in np.argsort(val)[:14]:
                if LAMJ * (val[t] - here) > 2: break
                e = d2.copy(); v = ((Y - tries[t]) ** 2).sum(1); v[k] = 1e18; e[k] = v; e[:, k] = v
                s = score(e); gain = s[0] - J + LAMJ * (val[t] - here)
                if gain < -1e-3 and (best is None or gain < best[0]): best = (gain, tries[t], e, s)
            if best: Y[k] = best[1]; d2 = best[2]; J, bad, false, kept = best[3]; moved += 1
        print("giro", giro, "mosse", moved, "fuori posto", bad.sum(), "falsi %.2f parenti %.3f" % (false.mean(), kept.mean() / 5), "obiettivo %.3f" % loss(Y.ravel(), A, B, C, W, expected(Y))[0], flush=True)
        if moved == 0: break
    return Y


# partenza: una coordinata è l'asse cane-lupo, le altre due vengono dalla parentela fra cani (scala classica)
J = np.eye(n) - 1 / n
Tk = np.sqrt(np.maximum(T ** 2 - (LAM * (AXIS[:, None] - AXIS[None])) ** 2, 0))
w, v = np.linalg.eigh(-J @ (Tk ** 2) @ J / 2); o = np.argsort(-w)[:2]
Y0 = v[:, o] * np.sqrt(w[o]); Y0 = np.c_[AXIS * 60, Y0 / Y0[:, 0].std() * 8]


def start(k):
    """un calcolo completo dalla partenza k; la 0 è quella esatta, le altre sono spostate di poco"""
    Y = optimise(Y0 + (np.random.default_rng(100 + k).normal(0, 1, Y0.shape) if k else 0), (ta, tb, tc, WT), 250)
    times = np.zeros((n, n))   # quante volte una voce è risultata un falso vicino
    for giro in range(6):
        d2 = ((Y[:, None] - Y[None]) ** 2).sum(-1); np.fill_diagonal(d2, 1e18)
        times += (d2.argsort(1).argsort(1) < 20) & (rank >= 15) & BASE2.astype(bool)
        a, k, c = np.nonzero(SURE & (times > 0)[:, None, :] & (rank >= 15)[:, None, :])
        w = times[a, c]; w = w / np.bincount(a, w, n)[a]; w *= MINE / w.sum()
        Y = optimise(Y, (np.r_[ta, a], np.r_[tb, CLOSE[a, k]], np.r_[tc, c], np.r_[WT, w], expected(Y)), 120)
    return refine(place_mixed(Y), ta, tb, tc, WT)


if RUN is not None:
    np.save(sys.argv[3], start(RUN)); sys.exit()
with tempfile.TemporaryDirectory() as tmp:
    todo = [[sys.executable, str(Path(__file__).resolve()), "--partenza", str(k), str(Path(tmp) / f"{k}.npy")] for k in range(RUNS)]
    for g in range(0, RUNS, TOGETHER):
        if any([p.wait() for p in [subprocess.Popen(c, stdout=subprocess.DEVNULL) for c in todo[g:g + TOGETHER]]]): sys.exit("una partenza non è riuscita")
    ALL = [np.load(c[4]) for c in todo]
VALUE = [loss(Y.ravel(), ta, tb, tc, WT, expected(Y))[0] for Y in ALL]
print("obiettivo per partenza:", [round(float(v), 4) for v in VALUE])


def orient(Y):
    """il piano orizzontale (x, z) tiene la maggiore estensione, y la minore"""
    Y = Y - Y.mean(0)
    _, _, Vt = np.linalg.svd(Y, full_matrices=False)
    Vt *= np.sign(Vt[np.arange(3), np.abs(Vt).argmax(1)])[:, None]
    Y = (Y @ Vt.T)[:, [0, 2, 1]]
    return Y * 20 / np.sqrt((Y ** 2).sum(1).mean())


TURN, PULL = 20, .05   # gradi di cui gira il gruppo dei lupi, quota della distanza lupi-cani di cui si avvicina il gruppo del Pastore tedesco


def together(Y):
    """Lupi, pastori e incroci cane-lupo si spostano insieme. Da soli gli incroci non possono avvicinarsi ai lupi senza lasciare il
    Pastore tedesco: qui il gruppo dei lupi, rigido, gira attorno al centro dei cani verso il gruppo del Pastore tedesco, che gli va
    un po' incontro. Poi gli incroci ritrovano il loro posto dalle distanze e i cani rimasti in difetto si rifiniscono."""
    Y = np.round(Y, 3); c = Y[dog].mean(0); shep = [k for k in range(n) if dog[k] and not MIX[k] and T[k, ids.index("gsd")] < 1.25]
    far = np.linalg.norm(Y[~dog].mean(0) - c); u = (Y[~dog].mean(0) - c) / far; e = Y[shep].mean(0) - c; e -= (e @ u) * u; x = np.cross(u, e / np.linalg.norm(e))
    K = np.array([[0, -x[2], x[1]], [x[2], 0, -x[0]], [-x[1], x[0], 0]]); a = np.radians(TURN)
    Z = Y.copy(); Z[~dog] = (Y[~dog] - c) @ (np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K).T + c
    way = Z[~dog].mean(0) - Y[shep].mean(0); Z[shep] += PULL * far * way / np.linalg.norm(way)
    val = lambda f: loss((Y * f).ravel(), ta, tb, tc, WT, expected(Y * f))[0]
    return orient(refine(place_mixed(Z * min(np.geomspace(.05, 20, 160), key=val)), ta, tb, tc, WT))


# misure di fedeltà, su terne certe non usate per ottimizzare
ea, eb, ec = certain_triplets(7, 400000)
# parenti più stretti nel DNA, dalle distanze complete; una voce con un solo animale non si propone come parente
Tr = np.where(np.eye(n, dtype=bool) | (animals < 2)[None], 1e9, TR)


def check(Y):
    """distanze in mappa, terne rispettate, quota per voce, parenti conservati, voci senza un posto fedele"""
    d = np.sqrt(((Y[:, None] - Y[None]) ** 2).sum(-1)); good = d[ea, ec] > d[ea, eb]
    near3 = np.where(np.eye(n, dtype=bool), 1e9, d).argsort(1)
    kept = [len(set(CLOSE[i]) & set(near3[i, :10])) / 5 for i in range(n)]
    per = np.bincount(ea, good, n) / np.maximum(np.bincount(ea, minlength=n), 1)
    rank3 = near3.argsort(1)
    # un parente vero (distanza sotto 1,3) fra i due più stretti è finito oltre il 20° posto in mappa
    lost = [any(T[k, j] < 1.3 and rank3[k, j] >= 20 for j in np.argsort(Tr[k])[:2]) for k in range(n)]
    return d, good, per, kept, np.array([per[k] < .8 or kept[k] <= .2 or lost[k] for k in range(n)])


CHECKS = [check(orient(Y)) for Y in ALL]
UNFAITHFUL = np.array([c[4] for c in CHECKS]).sum(0)
WRONG = [misplaced(Y)[0] for Y in ALL]; pick = min(range(RUNS), key=lambda k: (WRONG[k].sum(), VALUE[k])); Y = together(orient(ALL[pick])); d, good, per, kept, bad = check(Y); WRONG[pick] = misplaced(Y)[0]
levels = {"vicino_contro_altro": rank[ea, eb] < 10,
          "medio_contro_lontano": (rank[ea, eb] >= 10) & (rank[ea, eb] < n // 2),
          "lontano_contro_lontanissimo": rank[ea, eb] >= n // 2}
W3 = d[np.ix_(~dog, dog)]
iw = np.triu_indices((~dog).sum(), 1); dd3 = np.median(d[np.ix_(dog, dog)][np.triu_indices(dog.sum(), 1)])
ea2, eb2, ec2 = wolf_triplets(8, 60000)
SC = expected(Y)[2]
quality = dict(fuori_posto=[ids[k] for k in np.flatnonzero(WRONG[pick])], fuori_posto_per_partenza=[int(w.sum()) for w in WRONG], falsi_vicini=float(misplaced(Y)[1].mean()), parenti_fra_i_dieci=float(misplaced(Y)[2].mean() / 5), incroci_cane_lupo={ids[k]: v for k, v in MIXED.items()}, scarto_medio=float(SC.mean()), scarto_90=float(np.quantile(SC, .9)), partenze=RUNS, partenza_scelta=pick, obiettivi=[round(float(v), 4) for v in VALUE], parenti_conservati_per_partenza=[round(float(np.mean(c[3])), 3) for c in CHECKS], lontano_per_partenza=[round(float(c[1][rank[ea, eb] >= n // 2].mean()), 3) for c in CHECKS], lupi_quale_cane_piu_vicino=float((d[ea2, ec2] > d[ea2, eb2]).mean()),
               lupo_cane_su_cane_cane=float(np.median(W3) / np.median(d[np.ix_(dog, dog)][np.triu_indices(dog.sum(), 1)])),
               rapporto_fst=RATIO, peso_asse_lupo=LAM, peso_fst_lupi=KW,
               lupi_fra_loro=dict(mappa=float(np.median(d[WW][iw]) / dd3), fst=float(np.median(T[WW][iw]) / _dd), correlazione=float(np.corrcoef(d[WW][iw], T[WW][iw])[0, 1])),
               per_gruppo={g: round(float(good[grp[ea] == g].mean()), 2) for g in sorted(set(grp))}, lontano_per_gruppo={g: round(float(good[(grp[ea] == g) & (rank[ea, eb] >= n // 2)].mean()), 2) for g in sorted(set(grp))},
               vicini_5_su_10=float(np.mean(kept)), **{k: float(good[m].mean()) for k, m in levels.items()})


def reason(k):
    """perché la posizione è incerta: pochi animali, oppure in tre dimensioni non c'è un posto fedele"""
    if animals[k] < 3: return "pochi-animali"
    return "posto-non-fedele" if bad[k] or WRONG[pick][k] or UNFAITHFUL[k] >= 2 else None


entries = {i: dict(xyz=[round(float(c), 3) for c in Y[k]], ordini_certi_rispettati=round(float(per[k]), 3),
                   vicini_conservati=kept[k], animali=int(animals[k]), asse_lupo=round(float(AXIS[k]), 3),
                   incerta=reason(k) is not None, motivo=reason(k), scarto=round(float(SC[k]), 3), incrocio=MIXED.get(k),
                   non_fedele_in=int(UNFAITHFUL[k]), parenti=[dict(id=ids[j], distanza=round(float(T[k, j]), 4)) for j in np.argsort(Tr[k])[:5]]) for k, i in enumerate(ids)}
(HERE / "posizioni.json").write_text(json.dumps(dict(fedelta=quality, voci=entries), ensure_ascii=False, indent=1), encoding="utf-8")
# distanze genetiche per l'app: coppie i<j in ordine, in decimillesimi
iu = np.triu_indices(n, 1)
np.round(T[iu] * 1e4).astype("<u2").tofile(HERE / "distanze.bin")
(HERE / "distanze.json").write_text(json.dumps(dict(voci=ids, scala=10000, percentili=[round(float(x), 4) for x in np.quantile(T[iu], np.linspace(0, 1, 101))])), encoding="utf-8")
print(json.dumps(quality, indent=1), "incerte:", sum(e["incerta"] for e in entries.values()), [i for i, e in entries.items() if e["motivo"] == "posto-non-fedele"])
i = ids.index("clc"); print("posto del Pastore tedesco fra i vicini in mappa del Cane lupo cecoslovacco:", int((d[i] < d[i, ids.index("gsd")]).sum()) )
