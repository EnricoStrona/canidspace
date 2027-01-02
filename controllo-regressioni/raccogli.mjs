// Fa l'elenco di tutto quello che c'è nell'app adesso: voci, legami, fonti, foto, testi, funzioni, tappe, comandi.
// Non scrive nulla. Lo usa controlla.mjs.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const QUI = dirname(fileURLToPath(import.meta.url));
// canis-app accanto a questa cartella, oppure questa cartella dentro canis-app
export const APP = process.env.CANIS_APP ? resolve(process.env.CANIS_APP) : [resolve(QUI, "../canis-app"), resolve(QUI, "..")].find((d) => existsSync(join(d, "package.json")));
if (!APP) throw new Error("controllo-regressioni: non trovo canis-app");
export const leggi = (f) => JSON.parse(readFileSync(resolve(QUI, f), "utf8"));

const coppia = (a, b) => [a, b].sort().join("|");
const LIVELLI = ["non-determinabile", "attitudine-dichiarata", "probabile", "standard-moderno", "documentato-storicamente"];
const SICURO = new Set(["certo", "documentato-storicamente"]);

function codice(dir) {
  let out = "";
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) { if (f !== "generated") out += codice(p); } else if (/\.(tsx?|css)$/.test(f)) out += `\n${readFileSync(p, "utf8")}`;
  }
  return out;
}

/** Map chiave -> valore. Il valore serve solo dove un cambio conta: pieno o tratteggiato, con DNA o indicativa. */
export function raccogli(dataset = JSON.parse(readFileSync(join(APP, "src/data/generated/canis-v2.json"), "utf8")), src = codice(join(APP, "src"))) {
  const m = new Map();
  const d = dataset;
  const legato = new Set();
  for (const e of d.edges) {
    const k = `linea:${coppia(e.a, e.b)}`;
    if (m.get(k) !== "piena") m.set(k, e.certainty === "certo" ? "piena" : "tratteggiata");
    legato.add(e.a); legato.add(e.b);
  }
  for (const r of d.relations) {
    const k = `relazione:${r.source_id}>${r.target_id}`;
    if (m.get(k) !== "documentata") m.set(k, SICURO.has(r.certainty) ? "documentata" : "probabile");
    legato.add(r.source_id); legato.add(r.target_id);
  }
  for (const g of d.ghost_entities) {
    m.set(`passato:${g.id}`, "");
    for (const r of g.relazioni_derivate ?? []) { m.set(`discendenza:${g.id}>${r.target_taxon_id}`, ""); legato.add(r.target_taxon_id); }
  }
  for (const t of d.taxa) {
    m.set(`voce:${t.id}`, "");
    m.set(`posizione:${t.id}`, t.coordinate_stato === "calcolate-dna" ? "dal DNA" : "indicativa");
    // la regola del Cane di Erralla: chi era collegato a qualcosa deve restarlo
    if (legato.has(t.id) || t.vicini?.length) m.set(`collegata:${t.id}`, "");
    if (t.vicini?.length) m.set(`parenti-dna:${t.id}`, "");
    if (t.plink) m.set(`misure:${t.id}`, "");
    if (t.inbreeding_F != null) m.set(`consanguineita:${t.id}`, "");
    if (t.ancora_2_tipo_storico) m.set(`prima-descrizione:${t.id}`, "");
    if (t.ancora_3_standard_moderno) m.set(`razza-moderna:${t.id}`, "");
    if (t.foto) m.set(`foto:${t.id}`, existsSync(join(APP, "public", t.foto.file)) ? "" : "FILE MANCANTE");
    for (const f of t.fonti) m.set(`fonte-voce:${t.id}:${f}`, "");
    for (const l of ["it", "en"]) for (const [k, v] of Object.entries(t.testi?.[l] ?? {})) if (typeof v === "string" && v.trim()) m.set(`testo:${t.id}:${l}.${k}`, "");
  }
  for (const id of Object.keys(d.fonti)) m.set(`fonte:${id}`, "");
  for (const t of d.tappe) { m.set(`tappa:${t.id}`, ""); for (const x of t.taxa_correlati) m.set(`tappa-voce:${t.id}>${x}`, ""); }
  for (const c of d.functional_matrix.cells) if (c.value === 1) {
    m.set(`funzione:${c.taxon_id}:${c.function_id}`, "");
    // quanto è provata: se la stessa funzione ha più periodi conta il livello più alto
    const k = `livello-funzione:${c.taxon_id}:${c.function_id}`, l = LIVELLI.indexOf(c.evidence_level);
    if (l > LIVELLI.indexOf(m.get(k))) m.set(k, c.evidence_level);
  }
  for (const i of d.insights) m.set(`inizio:${i.id}`, "");
  for (const g of d.gruppi_order) m.set(`gruppo:${g}`, "");
  for (const c of leggi("comandi.json")) if (c.cerca.every((x) => src.includes(x))) m.set(`comando:${c.id}`, "");
  return m;
}
