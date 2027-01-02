// Sesto passo (dopo revisione.mjs): la parte storica. Date dei canidi preistorici, margini delle popolazioni del passato, funzioni con un documento.
// Riunisce in una sola raccolta (ghost_entities) popolazioni del passato e tipi antichi. Non tocca distanze né posizioni già calcolate. Dati in data-2.0/storia.json.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const json = (p) => JSON.parse(readFileSync(resolve(APP, p), "utf8"));
const OUT = "src/data/generated/canis-v2.json";
const d = json(OUT), S = json("data-2.0/storia.json");
const need = (x, what) => { if (!x) throw new Error(`storia: manca ${what}`); return x; };
const byId = new Map(d.taxa.map((t) => [t.id, t]));

// Date dei canidi preistorici: il solo posto dove si scrivono è `anni_fa` in storia.json, in anni prima di oggi ([più antico, più recente]).
// Da lì vengono l'anno, la data mostrata (`quando`), i testi con {quando} {da} {a} e le tappe. `anno` serve solo a mettere un intervallo lungo nel punto giusto della linea del tempo.
const DICT = "src/data/generated/traduzioni-en.json", dict = json(DICT);
const LOC = { it: "it-IT", en: "en-GB" }, BIG = { it: " milioni", en: " million" };
const num = (n, l) => (n / (n >= 1e6 ? 1e6 : 1)).toLocaleString(LOC[l], { useGrouping: "always" });
const when = ([a, b], l, atLeast) => {
  const of = l === "it" && (b ?? a) >= 1e6 ? " di" : "", ago = l === "it" ? `${of} anni fa` : " years ago", unit = (n) => num(n, l) + (n >= 1e6 ? BIG[l] : "");
  if (b) return `${l === "it" ? "fra" : "between"} ${b >= 1e6 ? num(a, l) : unit(a)} ${l === "it" ? "e" : "and"} ${unit(b)}${ago}`;
  return `${atLeast ? (l === "it" ? "almeno" : "at least") : l === "it" ? "circa" : "about"} ${unit(a)}${ago}`;
};
if (when([1700000, 400000], "it") !== "fra 1,7 milioni e 400.000 anni fa" || when([2900000, 1500000], "en") !== "between 2.9 and 1.5 million years ago" || when([9500], "it") !== "circa 9.500 anni fa") throw new Error("storia: date scritte male");
const yearOf = (n) => (n >= 1e5 ? -n : 2000 - n);
const fill = (s, l, v) => s.replace(/\{(quando|da|a|anno)(?::([\w-]+))?\}/g, (_, k, id) => {
  if (k === "anno") return String(need(byId.get(id), id).anno_principale);
  const x = id ? need(S.preistorici[id], id) : v;
  return k === "quando" ? x.quando[l] : num(x.anni_fa[k === "da" ? 0 : 1], l);
});
/** Riempie un testo italiano e il suo inglese, e li mette nel dizionario. */
const both = (it, en, v) => { const a = fill(it, "it", v), b = fill(need(en, `inglese di "${it}"`), "en", v); dict[a] = b; return a; };

for (const [id, v] of Object.entries(S.preistorici)) {
  const t = need(byId.get(id), id), a = need(t.ancora_1_lignaggio, `data di ${id}`);
  v.quando ??= { it: when(v.anni_fa, "it", v.almeno), en: when(v.anni_fa, "en", v.almeno) };
  t.anno_principale = a.anno_ce_approx = v.anno ?? yearOf(v.anni_fa[0]);
  a.quando = v.quando;
  a.etichetta = both(a.etichetta, t.testi.en.ageKnown, v);
  t.testi.it.ageKnown = fill(t.testi.it.ageKnown, "it", v); t.testi.en.ageKnown = fill(t.testi.en.ageKnown, "en", v);
  t.fonti = [...new Set([...v.fonti.map((f) => need(d.fonti[f], f).id), ...t.fonti])];
}
for (const t of d.taxa) if (t.categoria === "paleogenomico") need(S.preistorici[t.id], `data di ${t.id} in storia.json`);
for (const [id, { en, da_voci, anno_voce, ...x }] of Object.entries(S.tappe)) {
  const m = Object.assign(need(d.tappe.find((m) => m.id === id), id), x);
  if (da_voci) {
    const list = da_voci.map((k) => need(S.preistorici[k], k)), all = list.flatMap((v) => v.anni_fa), span = [Math.max(...all), Math.min(...all)];
    const at = (l) => (list.length > 1 ? when(span, l) : list[0].quando[l]);
    m.etichetta_data = at("it"); dict[at("it")] = at("en");
    m.anno_ce = Math.min(...da_voci.map((k) => byId.get(k).anno_principale));
  } else if (x.etichetta_data) m.etichetta_data = both(x.etichetta_data, en ?? dict[x.etichetta_data]);
  if (anno_voce) m.anno_ce = need(byId.get(anno_voce), anno_voce).anno_principale;
}
// Cani di villaggio: il testo inglese era più corto di quello italiano, la traduzione intera è nel dizionario.
for (const t of d.taxa) if (t.id.startsWith("villaggio-") && dict[t.testi.it.about]) t.testi.en.about = dict[t.testi.it.about];

// Una sola raccolta: 8 tipi antichi riuniti con una popolazione, 7 aggiunti come testimonianze antiche.
const known_ = new Set(d.ghost_entities.map((g) => g.id)), all = new Set([...known_, ...Object.keys(S.antiche)]);
const check = (x, id) => { if (x && !all.has(x.id)) throw new Error(`storia: ${id} collegata a ${x.id}, che non esiste`); return x; };
for (const g of d.ghost_entities) {
  const p = need(S.popolazioni[g.id], `testo di ${g.id}`), drop = new Set(p.togli_fonti ?? []);
  g.tipo = "popolazione";
  g.nota_epistemologica = p.nota;
  if (p.funzione) g.funzione_originaria = p.funzione;
  g.fonti = [...new Set([...p.fonti.map((f) => need(d.fonti[f], f).id), ...g.fonti.filter((f) => !drop.has(f))])];
  if (p.unisce) { g.unisce = p.unisce; g.certezza_unione = p.certezza_unione; }
  if (p.collegata_a) g.collegata_a = check(p.collegata_a, g.id);
  for (const r of d.relations) if (r.source_id === g.id) {
    if (p.epoca_etichetta && r.period_label === g.epoca_etichetta) r.period_label = p.epoca_etichetta;
    if (drop.size) r.fonti = r.fonti.filter((f) => !drop.has(f));
  }
  if (p.epoca_etichetta) g.epoca_etichetta = p.epoca_etichetta;
}
for (const [id, v] of Object.entries(S.antiche)) {
  const near = v.razze.map((r) => need(byId.get(r), r)).filter((t) => t.scientific_coords.kind === "calculated");
  const c = ["x", "y", "z"].map((k) => near.reduce((s, t) => s + t[k], 0) / near.length); // stessa regola del passo 13 di revisione.mjs
  d.ghost_entities.push({
    id, tipo: "testimonianza-antica", nome: v.nome, nome_en: v.nome_en, nome_breve: v.nome, nome_breve_en: v.nome_en, periodo: { ...v.periodo }, epoca_etichetta: "", anno_ce_approx: v.periodo.da,
    area_geografica: v.area, funzione_originaria: v.funzione, grado_certezza: "non-determinabile", nota_epistemologica: v.nota, scientific_coords: null,
    graphical_coords: { xyz: [c[0], c[1] - 2, c[2]].map((n) => +n.toFixed(3)), transform_kind: "historical-schematic", transform_note: "Posizione indicativa: centro delle razze collegate che hanno il DNA.", reversible: true, alters_distances: true },
    relazioni_derivate: v.razze.map((r) => ({ target_taxon_id: r, nature: "apparente", certainty: "non-determinabile" })), fonti: v.fonti.map((f) => need(d.fonti[f], f).id), collegata_a: check(v.collegata_a, id),
  });
}
const gone = new Set([...Object.values(S.popolazioni).flatMap((p) => p.unisce ?? []), ...Object.keys(S.antiche)]);
for (const t of d.tipi_antichi) need(gone.has(t.id), `destinazione del tipo antico ${t.id}`);
d.tipi_antichi = [];
for (const [id, v] of Object.entries(S.singoli)) need(byId.get(id), id).collegata_a = check(v.collegata_a, id);
for (const g of d.ghost_entities) {
  const m = need(S.margini[g.id], `margine di ${g.id}`);
  if (g.periodo.da < m.da || g.periodo.da > m.a) throw new Error(`storia: inizio fuori dal margine: ${g.id}`);
  g.anno_ce_approx = g.periodo.da;
  g.periodo.margine_inizio = { da: m.da, a: m.a, tipo: m.tipo };
  if (m.fonte && !g.fonti.includes(m.fonte)) g.fonti.push(need(d.fonti[m.fonte], m.fonte).id);
}
Object.assign(d.counts, { entita_fantasma: d.ghost_entities.length, predecessori_condivisi: d.ghost_entities.length });

// Tipi tradizionali finiti per errore fra le razze create da poco.
for (const [id, v] of Object.entries(S.classificazione)) {
  const t = need(byId.get(id), id);
  Object.assign(t, { categoria: v.categoria, status_cinofilo: v.status_cinofilo });
  if (v.fonte_testo) t.fonte_testo = v.fonte_testo;
  t.fonti = [...new Set([...v.fonti.map((f) => need(d.fonti[f], f).id), ...t.fonti.filter((f) => !v.togli_fonti.includes(f))])];
}
// Legami aggiunti dopo aver letto la fonte.
for (const r of S.legami) {
  need(byId.get(r.source_id), r.source_id); need(byId.get(r.target_id), r.target_id); r.fonti.forEach((f) => need(d.fonti[f], f));
  if (d.relations.some((x) => x.id === r.id || (x.source_id === r.source_id && x.target_id === r.target_id))) throw new Error(`storia: legame doppio ${r.id}`);
  d.relations.push({ ...r });
}
d.counts.relazioni_tipizzate = d.relations.length;
for (const [id, v] of Object.entries(S.testi)) { const t = need(byId.get(id), id); Object.assign(t.testi.it, v.it); Object.assign(t.testi.en, v.en); }

const cells = d.functional_matrix.cells, known = new Set(d.functional_matrix.categories.map((c) => c.id));
let added = 0;
for (const f of S.funzioni) {
  const t = need(byId.get(f.razza), f.razza);
  need(known.has(f.funzione), f.funzione); need(d.fonti[f.fonte], f.fonte);
  let c = cells.find((x) => x.taxon_id === f.razza && x.function_id === f.funzione && x.period === f.periodo);
  if (!c) {
    const near = cells.find((x) => x.taxon_id === f.razza);
    c = { taxon_id: f.razza, function_id: f.funzione, period: f.periodo, area: near?.area ?? "", value: 1, evidence_level: "", fonti: [], note: "" };
    cells.push(c); added++;
  }
  Object.assign(c, { value: 1, evidence_level: f.periodo === "moderno" ? "standard-moderno" : "documentato-storicamente", fonti: [f.fonte], note: f.it });
  delete c.ripresa_da;
  if (!t.fonti.includes(f.fonte)) t.fonti.push(f.fonte);
}
// Fonti mai lette: via dai legami, e funzioni riportate a ciò che le fonti lette dicono.
const L = S.fonti_legami;
for (const r of d.relations) {
  r.fonti = [...new Set([...(L.aggiungere[r.id] ?? []).map((f) => need(d.fonti[f], f).id), ...r.fonti.filter((f) => !L.togliere.includes(f))])];
  need(r.fonti.length, `fonte di ${r.id}`);
}
for (const c of cells) if (c.period === "moderno" && c.fonti.some((f) => S.testi_antichi.fonti.includes(f))) c.fonti = [need(d.fonti[S.testi_antichi.al_posto], "registro").id];
for (const v of S.celle) {
  const c = need(cells.find((x) => x.taxon_id === v.razza && x.function_id === v.funzione && x.period === v.periodo), `${v.razza}/${v.funzione}/${v.periodo}`);
  v.fonti.forEach((f) => need(d.fonti[f], f));
  Object.assign(c, { evidence_level: v.livello, fonti: [...v.fonti], note: v.nota });
}
for (const id of L.eliminate) {
  const { [id]: _, ...rest } = d.fonti;
  if (JSON.stringify({ ...d, fonti: rest }).includes(`"${id}"`)) throw new Error(`storia: ${id} è ancora citata`);
  d.fonti = rest;
}
// Le descrizioni delle fonti scritte da noi in italiano devono avere l'inglese; titoli veri, autori e riviste restano nella loro lingua.
const ours = /\b(voce|lett[ao]|a cura|citat[ao]|cita|traduzione|trattato|edizione|libro [IVX]+|secolo|sec\.|Londra|Parigi|Monaco|non trovato)\b/i;
for (const f of Object.values(d.fonti)) if (!f.sintesi) for (const k of ["titolo", "autori", "sede"]) if (f[k] && ours.test(f[k])) need(dict[f[k]], `inglese di ${f.id}.${k}: "${f[k]}"`);
writeFileSync(resolve(APP, DICT), JSON.stringify(dict, null, 1) + "\n");
writeFileSync(resolve(APP, OUT), JSON.stringify(d));
const sure = new Set(cells.filter((c) => c.value === 1 && ["documentato-storicamente", "standard-moderno"].includes(c.evidence_level)).map((c) => c.function_id));
console.log("storia:", S.funzioni.length, "funzioni con un documento,", added, "nuove; funzioni ancora senza una razza documentata:", [...known].filter((k) => !sure.has(k)).join(", ") || "nessuna", "; margini:", d.ghost_entities.length);
