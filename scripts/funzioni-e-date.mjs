// Dopo genetica.mjs (che crea i cani di villaggio): funzioni di ieri e di oggi, e date scritte come le dà la fonte (data-2.0/funzioni-e-date.json).
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { APP } from "./percorsi.mjs";

const OUT = resolve(APP, "src/data/generated/canis-v2.json"), DICT = resolve(APP, "src/data/generated/traduzioni-en.json");
const json = (p) => JSON.parse(readFileSync(p, "utf8"));
const d = json(OUT), Q = json(resolve(APP, "data-2.0/funzioni-e-date.json")), en = json(resolve(APP, "data-2.0/traduzioni-en.json")), dict = json(DICT);
const need = (x, what) => { if (!x) throw new Error(`funzioni-e-date: manca ${what}`); return x; };
const text = (s) => { dict[s] = need(en[s], `inglese di "${s}"`); return s; };
const taxa = new Map(d.taxa.map((t) => [t.id, t])), known = new Set(d.functional_matrix.categories.map((c) => c.id));
for (const f of Q.fonti) d.fonti[f.id] ??= f;

let cells = d.functional_matrix.cells;
const find = (r, f, p) => cells.find((c) => c.taxon_id === r && c.function_id === f && c.period === p);
for (const v of Q.celle) {
  const t = need(taxa.get(v.razza), v.razza), name = `${v.razza}/${v.funzione}/${v.periodo}`;
  need(known.has(v.funzione), v.funzione); need(v.motivo, `motivo di ${name}`);
  if (v.togli) { const c = need(find(v.razza, v.funzione, v.periodo), name); cells = cells.filter((x) => x !== c); continue; }
  if (v.da) { const c = need(find(v.razza, v.funzione, v.da), `${name} da ${v.da}`); if (find(v.razza, v.funzione, v.periodo)) throw new Error(`funzioni-e-date: ${name} c'è già`); c.period = v.periodo; }
  let c = find(v.razza, v.funzione, v.periodo);
  if (!c) cells.push(c = { taxon_id: v.razza, function_id: v.funzione, period: v.periodo, area: cells.find((x) => x.taxon_id === v.razza)?.area ?? "" });
  for (const f of v.fonti) { need(d.fonti[f], f); if (!t.fonti.includes(f)) t.fonti.push(f); }
  Object.assign(c, { value: v.valore, evidence_level: v.livello, fonti: [...v.fonti], note: text(v.nota), ...(v.esito ? { esito: v.esito } : {}) });
  delete c.ripresa_da;
}
// Chi aveva una funzione e di oggi non si sa: lo si scrive, non si lascia intendere. I selvatici non hanno funzioni, hanno un modo di vivere.
let unknown = 0;
for (const c of [...cells]) if (c.period === "storico" && c.value === 1 && taxa.get(c.taxon_id).gruppo !== "selvatico" && !find(c.taxon_id, c.function_id, "moderno")) {
  cells.push({ taxon_id: c.taxon_id, function_id: c.function_id, period: "moderno", area: c.area, value: "ND", evidence_level: "non-determinabile", fonti: [], note: text(Q.ignota) }); unknown++;
}
for (const c of cells) if (c.value === 0) need(c.esito, `esito di ${c.taxon_id}/${c.function_id}`);
d.functional_matrix.cells = cells;

// Date: l'anno resta solo per il posto sulla linea del tempo, si mostra "quando".
const used = new Set();
for (const t of d.taxa) for (const a of [t.ancora_1_lignaggio, t.ancora_2_tipo_storico]) {
  if (!a || a.quando) continue;
  const hit = Q.date.filter((x) => a.etichetta?.includes(x.frase));
  if (hit.length > 1) throw new Error(`funzioni-e-date: ${t.id} ha due date possibili`);
  if (hit[0]) { a.quando = hit[0].quando; used.add(hit[0]); }
  if (Q.etichette[a.etichetta]) a.etichetta = text(Q.etichette[a.etichetta]);
}
for (const x of Q.date) need(used.has(x), `una voce con la data "${x.frase}"`);
for (const [id, q] of Object.entries(Q.inizi)) need(d.ghost_entities.find((g) => g.id === id), id).periodo.quando = q;
const bp = d.taxa.flatMap((t) => [t.ancora_1_lignaggio, t.ancora_2_tipo_storico].filter((a) => a && !a.quando && /anni fa/.test(a.etichetta ?? "")).map(() => t.id));
if (bp.length) throw new Error(`funzioni-e-date: date "anni fa" mostrate come un anno: ${bp.join(", ")}`);

writeFileSync(OUT, JSON.stringify(d));
writeFileSync(DICT, JSON.stringify(dict, null, 1) + "\n");
console.log("funzioni-e-date:", Q.celle.length, "celle scritte a mano,", unknown, "funzioni di cui oggi non si sa,", used.size, "date come nella fonte");
