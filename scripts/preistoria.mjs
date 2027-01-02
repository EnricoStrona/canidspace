// Ultimo passo di data:build: i legami dei canidi preistorici (data-2.0/legami-preistorici.json).
// unisci-1.16.mjs riparte dal catalogo 1.16, che non aveva quelle voci, e quindi toglie i loro legami e i loro nomi dalle tappe.
// Qui tornano solo quelli retti dagli studi: linea piena se c'è il DNA, tratteggiata se è un'ipotesi.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(APP, "src/data/generated/canis-v2.json");
const d = JSON.parse(readFileSync(OUT, "utf8"));
const P = JSON.parse(readFileSync(resolve(APP, "data-2.0/legami-preistorici.json"), "utf8"));
const byId = new Map(d.taxa.map((t) => [t.id, t]));
const need = (v, what) => { if (!v) throw new Error(`preistoria: manca ${what}`); return v; };
const same = (e, l) => (e.a === l.da && e.b === l.a) || (e.a === l.a && e.b === l.da);

// Le date si leggono dalla voce (data-2.0/storia.json, anni_fa): {quando:<id>}.
const fill = (s, l) => s.replace(/\{quando:([\w-]+)\}/g, (_, id) => need(byId.get(id)?.ancora_1_lignaggio?.quando, `data di ${id}`)[l]);
P.legami.forEach((l, i) => {
  need(byId.get(l.da), l.da); need(byId.get(l.a), l.a);
  for (const f of l.fonti) need(d.fonti[f], f);
  const sure = l.segno === "documentato";
  d.edges = d.edges.filter((e) => !same(e, l));
  d.edges.push({ a: l.da, b: l.a, kind: "preistorico", certainty: sure ? "certo" : "ipotetico" });
  d.relations = d.relations.filter((r) => !(r.source_id === l.da && r.target_id === l.a));
  d.relations.push({
    id: `rel-pre-${String(i + 1).padStart(2, "0")}`, source_id: l.da, source_kind: "taxon", target_id: l.a, target_kind: "taxon",
    nature: sure ? "genetica" : "storica-probabile", certainty: sure ? "certo" : "apparente-probabile",
    period_label: null, note: fill(l.testo, "it"), fonti: l.fonti, preistorico: { tipo: l.tipo, tipo_en: l.tipo_en, testo_en: fill(l.testo_en, "en") },
  });
});
for (const [id, list] of Object.entries(P.tappe)) {
  const m = need(d.tappe.find((t) => t.id === id), id);
  for (const x of list) { need(byId.get(x), x); if (!m.taxa_correlati.includes(x)) m.taxa_correlati.push(x); }
}
// Da dove viene ogni linea fra razze (lo diceva la scheda della 1.16): le nostre misure, uno studio pubblicato, o solo una stima.
const { BRIDGE_INFO, SOURCES } = await import("../data-1.16/breeds.ts");
for (const e of d.edges) {
  if (e.kind === "preistorico") continue;
  const info = BRIDGE_INFO[`${e.a}|${e.b}`] ?? BRIDGE_INFO[`${e.b}|${e.a}`];
  e.prova = info?.status === "measured" ? "misurato" : info?.status === "published" ? "studio" : "stima";
  if (info?.source) e.studio = need(SOURCES[info.source], info.source);
}
d.counts.relazioni_tipizzate = d.relations.length;
if (/\{(quando|anno|da|a)[:}]/.test(JSON.stringify(d))) throw new Error("preistoria: resta una data da riempire");
writeFileSync(OUT, JSON.stringify(d));
console.log("preistoria:", P.legami.length, "legami,", P.legami.filter((l) => l.segno === "documentato").length, "con il DNA;", Object.keys(P.tappe).length, "tappe completate");
