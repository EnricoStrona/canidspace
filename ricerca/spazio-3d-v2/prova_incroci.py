"""Controlli sulle posizioni degli incroci. Uso: python prova_incroci.py (dopo incroci.py)

1. Posa: ogni voce tolta dalla mappa e rimessa con lo stesso metodo torna vicino al suo posto?
2. Conti: cuccioli simulati dai genotipi veri (cromosomi interi, un incrocio per cromosoma) danno in media le distanze attese?
3. Fratelli: quanto si scosta un singolo cucciolo dal punto medio?
4. Incroci veri presenti nei dati: cadono dove il metodo mette l'incrocio dei loro genitori?
"""
from incroci import *

if __name__ == "__main__":
    mod = Model(); g = np.random.default_rng(4); ix = {k: i for i, k in enumerate(mod.name)}
    L2 = lambda x: np.linalg.norm(x, axis=-1)
    DD = np.where(np.eye(n) > 0, 1e9, D3); Z = place(T, mask=1 - np.eye(n, dtype=np.float32), iters=80, starts=4); e = L2(Z - Y)
    res = dict(posa_errore_mediano=float(np.median(e)), posa_errore_90=float(np.quantile(e, .9)), quinto_vicino_mediano=float(np.median(np.sort(DD, 1)[:, 4])), ampiezza_mappa=float(np.quantile(D3, .99)))
    snp, G, who, L, f = prepare(); S = len(G)
    pos = {}
    for line in open(IN / "snpmap.txt"):
        k = line.split(); pos[k[0]] = (k[1], k[2])
    chrom = np.array([int(pos[x][0]) if x in pos and pos[x][0].isdigit() else 0 for x in snp]); bp = np.array([int(pos[x][1]) if x in pos and pos[x][1].isdigit() else 0 for x in snp])
    order = np.lexsort((bp, chrom)); cs = chrom[order]; starts = np.r_[0, np.flatnonzero(np.diff(cs)) + 1, S]
    cc = f  # frequenze dei genotipi (3, popolazioni, marcatori)

    def haps(dogi):
        """due aplotipi finti: gli eterozigoti si dividono a caso (la fase non è nota)"""
        x = G[:, dogi].astype(np.int8).copy(); miss = x < 0; x[miss] = 0; h = np.zeros((2, S), np.int8)
        h[:, x == 2] = 1; het = x == 1; r = g.integers(0, 2, het.sum()); h[0, het] = r; h[1, het] = 1 - r
        return h[:, order]

    def gamete(h):
        out = np.empty(S, np.int8)
        for a, b in zip(starts[:-1], starts[1:]):
            c = g.integers(a, b + 1); s = g.integers(0, 2); out[a:c] = h[s, a:c]; out[c:b] = h[1 - s, c:b]
        return out

    f_o = f[:, :, order]; lut = [f_o[1] + 2 * f_o[2], f_o[0] + f_o[2], f_o[1] + 2 * f_o[0]]
    def measured(x): return sum(((x == a)[None] * lut[a]).sum(1) for a in range(3)) / (2 * S)
    pairs = [("labrador", "poodle"), ("gsd", "labrador"), ("border-collie", "jack-russell"), ("beagle", "cavalier"), ("maltese", "poodle-small"), ("boxer", "basenji"), ("lagotto", "cirneco"), ("rottweiler", "greyhound")]
    pairs = [(a, b) for a, b in pairs if a in ix and b in ix]; tab = []
    for a, b in pairs:
        A, B = np.array([ix[a]]), np.array([ix[b]])
        for nm, a1, a2 in [STATES[0], STATES[1], STATES[2]]:
            d, w = mod.rows(A, B, a1, a2); x0 = place(to_T(d, w), iters=100, starts=4)[0]; P = []
            for _ in range(12):
                f1 = lambda: np.stack([gamete(haps(g.choice(who[a]))), gamete(haps(g.choice(who[b])))])
                if nm == "F1": x = f1().sum(0)
                elif nm == "F2": x = gamete(f1()) + gamete(f1())
                else: x = gamete(haps(g.choice(who[a]))) + gamete(f1())
                P.append(measured(x))
            P = np.array(P); pup = np.stack(list(P)); full = full_rows(L, pup, np.repeat(mod.gi[A], len(P)), np.repeat(mod.gi[B], len(P)))
            j = [at[i] for i in L]; xp = place(to_T(full, np.repeat(w, len(P))), iters=100, starts=4)
            tab.append((nm, float(np.median(np.abs(P.mean(0) - d[0, j]))), float(L2(xp.mean(0) - x0)), float(np.median(L2(xp - x0))), float(np.quantile(L2(xp - x0), .9)), float(D3[at[a], at[b]])))
            print(a, b, nm, "scarto distanze %.4f | media cuccioli dal punto %.1f | singolo cucciolo %.1f (90%% %.1f) | genitori a %.1f" % tab[-1][1:], flush=True)
    for nm in ("F1", "F2", "BC1A"):
        r = np.array([t[1:] for t in tab if t[0] == nm]); res[nm] = dict(media_cuccioli=float(np.median(r[:, 1])), singolo=float(np.median(r[:, 2])), singolo_90=float(np.median(r[:, 3])))
    k = g.choice(m2 := len(mod.gi), (400, 2)); k = k[k[:, 0] != k[:, 1]]
    st = {nm: mod.positions(k[:, 0], k[:, 1], a1, a2) for nm, a1, a2 in STATES}
    res["F2_da_F1"] = float(np.median(L2(st["F2"] - st["F1"]))); res["75A_da_BC1A"] = float(np.median(L2(st["75A"] - st["BC1A"])))
    veri = [("clc", "gsd", "gsd"), ("pudelpointer", "poodle", "pointer"), ("continental-bulldog", "english-bulldog", "old-english-bulldog"), ("labradoodle", "labrador", "poodle"), ("eurasier", "chow", "keeshond"), ("silken-windhound", "borzoi", "whippet"), ("bullmastiff", "mastiff", "bulldog"), ("dobermann", "rottweiler", "manchester"), ("leonberger", "newfoundland", "saint-bernard"), ("kromfohrlander", "fox-terrier", "griffon-vendeen"), ("bull-terrier", "bulldog", "dalmatian")]
    for c, a, b in veri:
        if c in at and a in ix and b in ix and a != b:
            x = mod.positions(np.array([ix[a]]), np.array([ix[b]]), 1, 0)[0]; r = L2(Y - x).argsort().argsort()
            print("incrocio vero", c, "=", a, "x", b, "| distanza dal punto previsto %.1f, posto %d | genitori a %.1f" % (L2(x - Y[at[c]]), r[at[c]], D3[at[a], at[b]]))
    print(json.dumps(res, indent=1)); (HERE / "prova_incroci.json").write_text(json.dumps(res, indent=1), encoding="utf-8")
