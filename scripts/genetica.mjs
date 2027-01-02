// Ultimo passo della genetica (dopo preistoria.mjs e foto.mjs). Due parti:
// A. legami dei canidi selvatici, testi sul DNA e valori di consanguineità (data-2.0/genetica.json).
// B. toglie dalla mappa le voci fatte con gli stessi animali di altre voci.
// Elenco e motivi in ricerca/spazio-3d-v2/ingressi/escluse.json. Nomi, testi e foto restano in "voci_unite": il vecchio id porta alle voci che lo sostituiscono.
import { RICERCA } from "./percorsi.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), ".."), OUT = resolve(APP, "src/data/generated/canis-v2.json");
const json = (p) => JSON.parse(readFileSync(resolve(APP, p), "utf8"));
const d = json(OUT), via = json(`${RICERCA}/spazio-3d-v2/ingressi/escluse.json`);
const byId = new Map(d.taxa.map((t) => [t.id, t]));
const need = (x, what) => { if (!x) throw new Error(`genetica: manca ${what}`); return x; };

const Q = json("data-2.0/genetica.json");
for (const [id, f] of Object.entries(Q.fonti)) d.fonti[id] ??= { id, categoria: "genetica", stato_locale: "consultato", url_doi: `https://doi.org/${f.doi}`, ...f };
for (const l of Q.legami) {
  for (const x of [l.a, l.b]) { const t = need(byId.get(x), x); if (l.fonte && !t.fonti.includes(l.fonte)) t.fonti.push(l.fonte); }
  const f = l.fonte && need(d.fonti[l.fonte], l.fonte);
  d.edges = d.edges.filter((e) => !((e.a === l.a && e.b === l.b) || (e.a === l.b && e.b === l.a)));
  d.edges.push({ a: l.a, b: l.b, kind: "ponte-aplotipico", certainty: l.prova === "misurato" ? "certo" : "ipotetico", prova: l.prova, ...(f ? { studio: { label: `${f.autori.split(",")[0].replace(/ et al\.?$/, "").split(" ").pop()} et al. ${f.anno}, ${f.sede.split(",")[0]}`, url: f.url_doi } } : {}), motivo: l.motivo });
}
for (const [id, v] of Object.entries(Q.testi)) { const t = need(byId.get(id), id); t.testi.it.note = t.note = v.it; t.testi.en.note = v.en; if (t.scientific_coords.method === "nessun DNA") t.scientific_coords.method = "DNA non confrontabile con le altre voci"; }
for (const [id, v] of Object.entries(Q.divNote)) { const t = need(byId.get(id), id); t.testi.it.divNote = v.it; t.testi.en.divNote = v.en; }
// con un solo animale la consanguineità non si misura
for (const t of d.taxa) if (t.plink?.n_campioni === 1) { t.inbreeding_F = null; t.plink.fis_stimato = null; }
for (const [id, f] of Object.entries(Q.consanguineita.correggi)) need(byId.get(id), id).inbreeding_F = f;
for (const id of Object.keys(Q.consanguineita.togli)) need(byId.get(id), id).inbreeding_F = null;

d.voci_unite = {};
for (const [id, v] of Object.entries(via)) {
  const t = need(byId.get(id), id), into = v.voci.map((x) => need(byId.get(x), x));
  into.sort((a, b) => b.animali - a.animali);
  if (into.reduce((s, x) => s + x.animali, 0) !== t.animali) throw new Error(`genetica: gli animali di ${id} non sono la somma delle voci`);
  d.voci_unite[id] = { nome: t.nome, nome_en: t.nome_en, voci: into.map((x) => x.id), animali: t.animali, motivo: v.motivo, motivo_en: "same animals as the entries by country", testi: t.testi, misure: t.plink, foto: t.foto ?? null };
  for (const x of into) {
    x.altri_nomi = [x.altri_nomi, t.nome, t.nome_en].filter(Boolean).join(" ");   // cercando il vecchio nome si trovano i Paesi
    x.sottoramo = null;
    // l'età nota vale per la zona: passa ai Paesi, che non ne avevano una
    if (x.anno_principale == null && t.anno_principale != null) {
      for (const k of ["anno_principale", "ancora_1_lignaggio", "ancora_2_tipo_storico", "certezza_continuita"]) x[k] = structuredClone(t[k]);
      x.ancore_stato = { ...x.ancore_stato, lignaggio_genetico: t.ancore_stato.lignaggio_genetico, tipo_storico: t.ancore_stato.tipo_storico };
      for (const l of ["it", "en"]) for (const k of ["ageKnown", "ageGuess", "startNote", "modernNote"]) x.testi[l][k] = t.testi[l][k];
    }
    for (const k of ["popolazione_ancestrale", "lignaggio_olocenico"]) x[k] ??= t[k];
    x.fonti = [...new Set([...x.fonti, ...t.fonti])];
    x.testi.it.note = x.testi.it.note.replace(" Sono compresi anche nella popolazione di villaggio della loro area.", "");
    x.testi.en.note = x.testi.en.note.replace(" They are also part of the village population of their area.", "");
    x.note = x.testi.it.note;
  }
}
const gone = d.voci_unite, members = (id) => gone[id]?.voci ?? [id], swap = (list) => [...new Set(list.flatMap(members))];
// una foto scattata in un Paese che è sulla mappa passa a quel Paese
const ph = gone["cane-villaggio-estasiatico"]?.foto;
if (ph?.luogo === "Filippine") byId.get("villaggio-philippines").foto ??= ph;
d.taxa = d.taxa.filter((t) => !gone[t.id]);
for (const t of d.taxa) if (gone[t.sottoramo]) t.sottoramo = null;
for (const m of d.tappe) m.taxa_correlati = swap(m.taxa_correlati ?? []);
for (const p of Object.values(d.popolazioni_ancestrali)) if (p.taxa_associati) p.taxa_associati = swap(p.taxa_associati);
const expand = (list, key, same) => { const seen = new Set(); return list.flatMap((r) => members(r[key]).map((id) => ({ ...r, [key]: id }))).filter((r) => { const k = same(r); return !seen.has(k) && seen.add(k); }); };
const measured = new Map(d.taxa.filter((t) => t.scientific_coords.kind === "calculated").map((t) => [t.id, t]));
for (const g of d.ghost_entities) {
  if (!g.relazioni_derivate.some((r) => gone[r.target_taxon_id])) continue;
  g.relazioni_derivate = expand(g.relazioni_derivate, "target_taxon_id", (r) => r.target_taxon_id);
  const near = g.relazioni_derivate.map((r) => measured.get(r.target_taxon_id)).filter(Boolean), c = ["x", "y", "z"].map((k) => near.reduce((s, t) => s + t[k], 0) / near.length);
  g.graphical_coords.xyz = [c[0], c[1] - 2, c[2]].map((v) => +v.toFixed(3));   // stessa regola del passo 13 di revisione.mjs
  g.graphical_coords.transform_note = g.graphical_coords.transform_note.replace(/centro delle \d+ popolazioni/, `centro delle ${near.length} popolazioni`);
}
d.relations = expand(expand(d.relations, "target_id", (r) => `${r.id}|${r.source_id}|${r.target_id}`), "source_id", (r) => `${r.source_id}|${r.target_id}|${r.nature}|${r.period_label}`);
const ids = new Map(); for (const r of d.relations) { const n = (ids.get(r.id) ?? 0) + 1; ids.set(r.id, n); if (n > 1) r.id = `${r.id}-${n}`; }
d.functional_matrix.cells = expand(d.functional_matrix.cells, "taxon_id", (c) => `${c.taxon_id}|${c.function_id}|${c.period}`);
// Popolazione ancestrale corretta per singole voci e legami col passato tolti o aggiunti dopo il confronto con il DNA (genetica.json).
for (const [id, v] of Object.entries(Q.popolazioni_ancestrali.voci)) {
  const t = need(byId.get(id), id);
  for (const p of Object.values(d.popolazioni_ancestrali)) p.taxa_associati = p.taxa_associati.filter((x) => x !== id);
  if (v.va_in) need(d.popolazioni_ancestrali[v.va_in], v.va_in).taxa_associati.push(id);
  t.popolazione_ancestrale = v.va_in;
}
for (const p of Object.values(d.popolazioni_ancestrali)) {
  const near = p.taxa_associati.map((x) => measured.get(x)).filter(Boolean);   // stessa regola di flusso3.mjs
  if (near.length) [p.cx, p.cy, p.cz] = ["x", "y", "z"].map((k) => +(near.reduce((s, t) => s + t[k], 0) / near.length).toFixed(3));
}
for (const [id, v] of Object.entries(Q.gruppi)) for (const [k, [old, text]] of Object.entries(v)) { if (!need(d.gruppi[id], id)[k].includes(old)) throw new Error(`genetica: gruppo ${id}, testo cambiato`); d.gruppi[id][k] = d.gruppi[id][k].replace(old, text); }
const past = (id) => need(d.ghost_entities.find((g) => g.id === id), id);
for (const l of Q.passato.togli) {
  const g = past(l.da), n = d.relations.length;
  g.relazioni_derivate = g.relazioni_derivate.filter((r) => r.target_taxon_id !== l.a);
  d.relations = d.relations.filter((r) => r.source_id !== l.da || r.target_id !== l.a);
  if (d.relations.length === n) throw new Error(`genetica: ${l.da} > ${l.a} non c'è`);
}
for (const l of Q.passato.aggiungi) {
  const as = { nature: "storica-probabile", certainty: "apparente-probabile" };
  need(byId.get(l.a), l.a); past(l.da).relazioni_derivate.push({ target_taxon_id: l.a, ...as });
  d.relations.push({ id: `rel-dna-${l.a}`, source_id: l.da, source_kind: "ghost", target_id: l.a, target_kind: "taxon", ...as, period_label: past(l.da).epoca_etichetta, note: l.nota, fonti: l.fonti });
}
// un legame disegnato resta uno solo, verso il Paese più vicino nel DNA (dove il DNA manca, quello con più animali)
const meta = json(`${RICERCA}/spazio-3d-v2/distanze.json`), rank = new Map(meta.voci.map((id, i) => [id, i])), raw = readFileSync(resolve(APP, `${RICERCA}/spazio-3d-v2/distanze.bin`));
const dna = (a, b) => { const x = rank.get(a), y = rank.get(b); if (x == null || y == null) return 9; const i = Math.min(x, y), j = Math.max(x, y); return raw.readUInt16LE(2 * (i * meta.voci.length - (i * (i + 1)) / 2 + (j - i - 1))) / meta.scala; };
const closest = (e) => members(e.a).flatMap((a) => members(e.b).map((b) => ({ ...e, a, b }))).sort((p, q) => dna(p.a, p.b) - dna(q.a, q.b))[0];
const pair = new Set();
d.edges = d.edges.map(closest).filter((e) => { const k = [e.a, e.b].sort().join("|") + e.kind; return e.a !== e.b && !pair.has(k) && pair.add(k); });
for (const i of d.insights) if (gone[i.id]) { const t = byId.get(members(i.id)[0]); Object.assign(i, { id: t.id, detail_it: t.nome, detail_en: t.nome_en }); }
Object.assign(d.counts, { totale: d.taxa.length, master_viventi: d.taxa.length, calcolati_totali: measured.size, interpolati_o_grafici: d.taxa.length - measured.size, relazioni_tipizzate: d.relations.length, storico_completo: d.taxa.filter((t) => t.livello_storico === "completo-3-ancore").length });
const { voci_unite, ...rest } = d, left = Object.keys(gone).filter((id) => JSON.stringify(rest).includes(`"${id}"`));
if (left.length) throw new Error(`genetica: restano riferimenti a ${left.join(", ")}`);
writeFileSync(OUT, JSON.stringify(d));
console.log("genetica:", Object.keys(gone).length, "voci unite; restano", d.taxa.length, "voci,", measured.size, "con posizione dal DNA");
