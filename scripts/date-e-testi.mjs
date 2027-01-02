// Dopo funzioni-e-date.mjs: luogo delle testimonianze antiche, anni solo indicativi, periodi degli eventi e testi corretti (data-2.0/date-e-testi.json).
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { APP } from "./percorsi.mjs";

const OUT = resolve(APP, "src/data/generated/canis-v2.json"), DICT = resolve(APP, "src/data/generated/traduzioni-en.json");
const json = (p) => JSON.parse(readFileSync(p, "utf8"));
const d = json(OUT), Q = json(resolve(APP, "data-2.0/date-e-testi.json")), dict = json(DICT);
const need = (x, what) => { if (!x) throw new Error(`date-e-testi: manca ${what}`); return x; };
const both = (x) => { dict[need(x.it, "italiano")] = need(x.en, `inglese di "${x.it}"`); return x.it; };
const taxa = new Map(d.taxa.map((t) => [t.id, t]));

// Dove è stata trovata la testimonianza: spesso non è il paese della razza.
const used = new Set();
for (const t of d.taxa) {
  const a = t.ancora_2_tipo_storico, hit = a ? Q.dove.filter((x) => a.etichetta.includes(x.frase)) : [];
  if (hit.length > 1) throw new Error(`date-e-testi: ${t.id} ha due luoghi possibili: ${a.etichetta}`);
  if (hit[0]) { a.dove = hit[0].dove; used.add(hit[0]); }
}
for (const x of Q.dove) need(used.has(x), `una voce con "${x.frase}"`);

// Anni di creazione che la scheda stessa dice indicativi: non si mostrano come date certe.
let soft = 0;
for (const t of d.taxa) if (/è solo indicativo/.test(t.testi.it.ageGuess)) {
  const a = need(t.ancora_3_standard_moderno, `anno di ${t.id}`), own = Q.creazione.voci[t.id];
  a.quando = own ?? Object.fromEntries(Object.entries(Q.creazione.regola).map(([l, s]) => [l, s.replace("{anno}", a.anno_ce)]));
  a.etichetta = both({ it: `Creazione della razza: ${a.quando.it}`, en: `Creation of the breed: ${a.quando.en}` });
  if (own) { t.testi.it.formed = "Razza creata nell'Ottocento"; t.testi.en.formed = "Breed made in the 19th century"; }
  soft++;
}

// Un lupo non ha come fonte un registro cinofilo.
let wild = 0;
for (const c of d.functional_matrix.cells) if (c.function_id === "predatore-selvatico-naturale" && taxa.get(c.taxon_id).gruppo === "selvatico") {
  const f = Q.selvatici.eccezioni[c.taxon_id] ?? Q.selvatici.regolare;
  need(d.fonti[f], f); const own = taxa.get(c.taxon_id).fonti; if (!own.includes(f)) own.push(f);
  Object.assign(c, { evidence_level: "documentato-storicamente", fonti: [f], note: both(Q.selvatici.nota) }); wild++;
}

let periods = 0;
for (const t of d.taxa) for (const e of t.storia?.eventi ?? []) if (e.periodo === Q.periodo_riempitivo && e.anno >= 1930) {
  if (!e.testo.includes(String(e.anno))) throw new Error(`date-e-testi: ${t.id}: il ${e.anno} non è nel testo`);
  e.periodo = String(e.anno); periods++;
}

for (const [id, v] of Object.entries(Q.testi)) {
  const t = need(taxa.get(id), id); need(v.motivo, `motivo di ${id}`);
  for (const k of ["formed", "about", "ageKnown", "ageGuess"]) if (v[k]) for (const l of ["it", "en"]) t.testi[l][k] = need(v[k][l], `${id}.${k}.${l}`);
  if (v.about) t.note_extra = both(v.about);
  if (v.fonte_eta) t.fonte_eta = v.fonte_eta;
  if (v.fonte) { need(d.fonti[v.fonte], v.fonte); if (!t.fonti.includes(v.fonte)) t.fonti.push(v.fonte); }
}
for (const [id, v] of Object.entries(Q.storia)) {
  const s = need(taxa.get(id)?.storia, `storia di ${id}`); need(v.motivo, `motivo di ${id}`);
  for (const n of v.eventi) Object.assign(need(s.eventi.find((e) => e.testo.startsWith(n.prima)), `${id}: "${n.prima}"`), { anno: n.anno, periodo: n.periodo, testo: both(n.testo) });
  s.fondatori = v.fondatori && { ...v.fondatori, testo: v.eventi[0].testo.it };
  if (v.trasformazioni) s.trasformazioni = v.trasformazioni;
}
dict["dagli anni Trenta"] = "from the 1930s";

writeFileSync(OUT, JSON.stringify(d));
writeFileSync(DICT, JSON.stringify(dict, null, 1) + "\n");
console.log("date-e-testi:", used.size, "luoghi,", soft, "anni indicativi,", periods, "periodi corretti,", wild, "selvatici,", Object.keys(Q.testi).length, "testi");
