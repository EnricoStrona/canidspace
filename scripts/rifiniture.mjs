// Quarto passo (dopo flusso3.mjs): correzioni e dati per l'interfaccia di CanidSpace 2.0.
// Legge solo data-2.0/*.json. Qui: predecessori senza doppioni e con il loro periodo, fonti corrette,
// posizioni indicative di lupi e cani antichi, tappe riscritte, nomi brevi delle funzioni, stime non verificate tolte.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const json = (p) => JSON.parse(readFileSync(resolve(APP, p), "utf8"));
const OUT = "src/data/generated/canis-v2.json";
const d = json(OUT);
const byId = new Map(d.taxa.map((t) => [t.id, t]));
const round = (v) => +v.toFixed(3);
const centre = (list) => ["x", "y", "z"].map((k) => list.reduce((s, t) => s + t[k], 0) / list.length);

// 1. Popolazioni scomparse: le voci doppie del prototipo lasciano il posto a quelle del Flusso 3, già controllate
// (le loro relazioni in più erano sbagliate: per esempio il Pastore tedesco fra i discendenti dei cani precolombiani).
const P = json("data-2.0/predecessori.json");
const RANK = { certo: 3, "documentato-storicamente": 3, "apparente-probabile": 2, "tradizione-non-provata": 1 };
d.ghost_entities = d.ghost_entities.filter((g) => !P.doppioni[g.id]);
for (const g of d.ghost_entities) {
  const p = P.voci[g.id];
  if (!p) throw new Error(`manca il periodo di ${g.id} in data-2.0/predecessori.json`);
  const seen = new Map();
  for (const r of g.relazioni_derivate) {
    const old = seen.get(r.target_taxon_id);
    if (!old || RANK[r.certainty] > RANK[old.certainty]) seen.set(r.target_taxon_id, r);
  }
  g.relazioni_derivate = [...seen.values()].sort((a, b) => RANK[b.certainty] - RANK[a.certainty]);
  Object.assign(g, { nome_breve: p.breve, nome_breve_en: p.breve_en, periodo: { da: p.da, a: p.a, inizio_incerto: p.inizio_incerto } });
  g.grado_certezza = g.relazioni_derivate.every((r) => RANK[r.certainty] === 3) ? "documentato-storicamente" : "apparente-probabile";
}
const ghostIds = new Set(d.ghost_entities.map((g) => g.id));
d.relations = d.relations.filter((r) => (r.source_kind !== "ghost" || ghostIds.has(r.source_id)) && (r.target_kind !== "ghost" || ghostIds.has(r.target_id)));

// 2. Il "predecessore" e la stima del lignaggio del prototipo valevano per il gruppo, non per la razza, e non avevano fonte:
// non si mostrano. Il predecessore viene solo dalle relazioni del Flusso 3.
const children = new Set(d.ghost_entities.flatMap((g) => g.relazioni_derivate.map((r) => r.target_taxon_id)));
for (const t of d.taxa) {
  if (t.ancora_1_lignaggio?.nota?.startsWith("Stima del prototipo")) { t.ancora_1_lignaggio = null; t.ancore_stato.lignaggio_genetico = "ND"; }
  t.ancora_predecessore = null;
  t.ancore_stato.predecessore = children.has(t.id) ? "present" : "ND";
  const s = t.ancora_3_standard_moderno;
  if (s) s.ente_o_evento = { reg: "Riconoscimento o registrazione", born: "Creazione della razza", std: "Primo standard", club: "Nascita del club", book: "Apertura del libro genealogico" }[s.ente_o_evento] ?? s.ente_o_evento;
}
d.predecessori = {};
d.predecessori_order = [];

// 3. Voci senza DNA: i lupi vanno accanto ai lupi, i cani antichi accanto ai cani di villaggio. Solo posizioni indicative.
const wolves = d.taxa.filter((t) => t.gruppo === "selvatico" && t.scientific_coords.kind === "calculated");
const village = d.taxa.filter((t) => ["cane-villaggio-mediorientale", "cane-villaggio-estasiatico", "cane-villaggio-europeo", "cane-villaggio-africano", "cane-villaggio-centroasiatico"].includes(t.id));
const ring = (items, c, r, nota) => items.forEach((t, n) => {
  const k = (n + 0.5) / items.length, phi = Math.acos(1 - 2 * k), th = Math.PI * (1 + Math.sqrt(5)) * n;
  let xyz = [c[0] + r * Math.sin(phi) * Math.cos(th), c[1] + r * Math.cos(phi), c[2] + r * Math.sin(phi) * Math.sin(th)];
  // non deve finire addosso a una voce con il DNA: sembrerebbe una parentela misurata
  for (let giro = 0; giro < 20 && d.taxa.some((o) => o.scientific_coords.kind === "calculated" && Math.hypot(o.x - xyz[0], o.y - xyz[1], o.z - xyz[2]) < 2.5); giro++) xyz = xyz.map((v, i) => c[i] + (v - c[i]) * 1.15);
  xyz = xyz.map(round);
  Object.assign(t, { x: xyz[0], y: xyz[1], z: xyz[2] });
  t.graphical_coords = { ...t.graphical_coords, xyz, transform_note: nota };
});
const none = d.taxa.filter((t) => t.scientific_coords.kind === "none");
ring(none.filter((t) => t.gruppo === "selvatico" && t.categoria === "selvatico"), centre(wolves), 4.5, "Indicativa: attorno ai lupi che hanno il DNA.");
ring(none.filter((t) => t.gruppo === "selvatico" && t.categoria === "paleogenomico"), centre(wolves), 8, "Indicativa: attorno ai lupi che hanno il DNA.");
ring(none.filter((t) => t.gruppo === "antichi"), centre(village), 6, "Indicativa: accanto ai cani di villaggio di oggi.");
const near = (id, ids, dy) => {
  const t = byId.get(id), list = ids.map((i) => byId.get(i)).filter(Boolean);
  if (!t || t.scientific_coords.kind !== "none" || !list.length) return;
  const c = centre(list), xyz = [c[0], c[1] + dy, c[2]].map(round);
  Object.assign(t, { x: xyz[0], y: xyz[1], z: xyz[2] });
  const nomi = [...new Set(list.map((x) => x.nome))];
  t.graphical_coords = { ...t.graphical_coords, xyz, transform_note: `Indicativa: ${nomi.length > 1 ? "fra" : "accanto a"} ${nomi.join(" e ")}.` };
};
near("ngsd", ["dingo"], 2); // linea comune nel DNA (Bergström e colleghi, 2020)
near("jrt", ["parson-russell", "parson"], 2);
near("labradoodle", ["labrador", "poodle", "poodle"], 0); // più barbone che labrador: Ali e colleghi, 2020
near("american-wolfdog", ["lupo-euroasiatico", "gsd"], 2);

// 4. Fonti.
const F = json("data-2.0/fonti.json");
for (const [id, f] of Object.entries(F.aggiunte)) d.fonti[id] = f;
for (const [id, c] of Object.entries(F.correzioni)) {
  const f = d.fonti[id];
  if (!f) throw new Error(`fonte da correggere non trovata: ${id}`);
  Object.assign(f, c);
  if ("doi" in c) f.url_doi = c.doi ? `https://doi.org/${c.doi}` : null;
}
for (const id of F.generico) if (d.fonti[id]) d.fonti[id].url_diretto = null;
for (const id of F.sintesi) if (d.fonti[id]) d.fonti[id].sintesi = true;

// 5. Tappe della banda del tempo.
const T = json("data-2.0/tappe.json").testi;
if (T.length !== d.tappe.length) throw new Error("tappe: il numero dei testi non torna");
d.tappe.forEach((m, i) => {
  [m.titolo, m.sintesi, m.titolo_en, m.sintesi_en] = T[i];
  if (F.tappe[i]) m.fonti = F.tappe[i];
});

// 6. Funzioni: nomi brevi e gruppi.
const N = json("data-2.0/funzioni.json");
for (const c of d.functional_matrix.categories) {
  const g = N.gruppi.find((x) => x.macro.includes(c.group_it)), n = N.funzioni[c.id];
  if (!g || !n) throw new Error(`funzione senza nome breve o gruppo: ${c.id}`);
  Object.assign(c, { short_it: n.it, short_en: n.en, group_id: g.id, group_it: g.it, group_en: g.en });
}

// 7. Ortografia e nomi vecchi nei testi italiani del prototipo.
const FIX = [[/\b([Pp])iu\b/g, "$1iù"], [/\b([Cc])osi\b/g, "$1osì"], [/\bgia\b/g, "già"], [/\bGia\b/g, "Già"], [/\bEta (del|dei|moderna|classica)\b/g, "Età $1"], [/\b([Pp])erche\b/g, "$1erché"], [/\b([Aa]ntichit|[Cc]ontinuit|[Dd]iversit|[Vv]ariabilit|[Ss]ordit|[Aa]ttivit|[Pp]ossibilit|[Qq]ualit|[Ii]dentit|[Aa]ffinit|[Pp]ropriet|[Cc]omunit|[Rr]itualit|[Nn]udit|[Uu]nit|[Pp]lasticit|[Ee]ntit|[Cc]onsanguineit|[Ss]pecificit|[Cc]apacit|[Vv]elocit|[Vv]ariet|[Ll]ocalit|[Dd]isabilit)a\b'?/g, "$1à"], [/\bPinarbasi\b/g, "Pınarbaşı"], [/\bPhebus\b/g, "Phébus"], [/catalogo CANIS!?/g, "catalogo"], [/\bCANIS\b/g, "CanidSpace"], [/\bdel prototipo\b/g, "della prima versione"], [/!(?=[\s).]|$)/g, ""], [/ -> /g, ", poi "], [/^\s+/, ""], [/più'/g, "più"], [/\b([A-Za-z]{2,}t|[Ee]t)a'(?=[\s,.;:)]|$)/g, "$1à"], [/ \(Flusso 1\)/g, ""], [/confermato da Flusso 1 Spatola: EESH vicino #1 GSD/g, "confermato dal DNA: il Pastore tedesco è il suo vicino più stretto"], [/ \(ND\)/g, ""], [/ e' (?=per|mai)/g, " è "], [/individuo' /g, "individuò "], [/Non e una razza: e il/g, "Non è una razza: è il"]];
const SKIP = new Set(["id", "file", "url", "page", "url_doi", "url_diretto", "doi", "genetic_space_version", "space_version", "sorgente_spazio"]);
const clean = (v, k) => typeof v === "string" ? (SKIP.has(k) || /^[a-z0-9]+(-[a-z0-9]+)+$/.test(v) ? v : FIX.reduce((s, [a, b]) => typeof a === "string" ? s.replaceAll(a, b) : s.replace(a, b), v)) : Array.isArray(v) ? v.map((x) => clean(x, k)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([q, x]) => [q, clean(x, q)])) : v;
// 7b. Correzioni letterali (data-2.0/correzioni-testi.json): sigle interne, errori di battitura, parole tecniche.
const C = json("data-2.0/correzioni-testi.json");
FIX.push(...C.it, ...C.espressioni.map(([a, b]) => [new RegExp(a, "g"), b]));
for (const k of ["taxa", "ghost_entities", "relations", "functional_matrix", "popolazioni_ancestrali"]) d[k] = clean(d[k], k);

// 8. "Da dove cominciare": nome del cane e una frase semplice.
const S = json("data-2.0/inizio.json");
d.insights = Object.entries(S).map(([id, v]) => {
  const t = d.taxa.find((x) => x.id === id);
  if (!t) throw new Error(`inizio: manca ${id}`);
  return { id, label_it: v.it, label_en: v.en, detail_it: t.nome, detail_en: t.nome_en };
});

// 9. Dizionario inglese dei testi storici, accanto al dataset (si aggiorna a mano con scripts/traduci.mjs).
const EN = resolve(APP, "data-2.0/traduzioni-en.json");
writeFileSync(resolve(APP, "src/data/generated/traduzioni-en.json"), existsSync(EN) ? readFileSync(EN, "utf8") : "{}");

// 10. Lupi: colore chiaro e neutro (il grigio azzurro di prima si confondeva con i Pastori tedeschi), nome che comprende lo sciacallo e il lupo terribile.
Object.assign(d.gruppi.selvatico, { nome: "Lupi e parenti selvatici", nome_en: "Wolves and wild relatives", color: "#dfe3ea" });

// 11. Conteggi.
Object.assign(d.counts, { entita_fantasma: d.ghost_entities.length, relazioni_tipizzate: d.relations.length, predecessori_condivisi: d.ghost_entities.length, paleogenomici: d.taxa.filter((t) => t.categoria === "paleogenomico").length });
writeFileSync(resolve(APP, OUT), JSON.stringify(d));
console.log("rifiniture:", d.ghost_entities.length, "popolazioni del passato con periodo,", d.relations.length, "relazioni,", Object.values(d.fonti).filter((f) => !f.sintesi).length, "fonti");
