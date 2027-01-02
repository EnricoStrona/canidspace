// Terzo passo: porta nell'app il Flusso 3 (funzioni, predecessori funzionali, relazioni storiche).
// Regole: le posizioni senza DNA sono solo indicative e non entrano mai nelle distanze;
// un'attitudine dichiarata da registri non è un uso documentato.
import { RICERCA } from "./percorsi.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const json = (p) => JSON.parse(readFileSync(resolve(APP, p), "utf8"));
const F3 = `${RICERCA}/flusso3-storia/`;
const first = (o) => (Array.isArray(o) ? o : Object.values(o).filter(Array.isArray).sort((a, b) => b.length - a.length)[0]);
const OUT = "src/data/generated/canis-v2.json";
const d = json(OUT);
const match = json("data-1.16/corrispondenze.json");
const schede = first(json(F3 + "02-quattro-ancore-399.json"));
const rels = first(json(F3 + "04-relazioni-predecessori-popolazioni.json"));
const funz = first(json(F3 + "07-matrice-funzioni-normalizzata.json"));
const entita = first(json(F3 + "03-registro-predecessori-entita-storiche.json"));
const fantasmi = first(json(F3 + "12-registro-popolazioni-fantasma.json"));
const vocab = first(json(F3 + "06-vocabolario-funzioni-canine.json"));
const fontiF3 = first(json(F3 + "05-catalogo-fonti-storiche-valutate.json"));

const byId = new Map(d.taxa.map((t) => [t.id, t]));
const map = (id) => (byId.has(id) ? id : match[id] && byId.has(match[id]) ? match[id] : null);
const centre = (list, dy) => [0, 1, 2].map((k) => +(list.reduce((s, t) => s + [t.x, t.y, t.z][k], 0) / list.length + (k === 1 ? dy : 0)).toFixed(3));

// 1. Voci senza DNA: posizione indicativa accanto ai predecessori che hanno il DNA.
const indicative = {
  "american-wolfdog": { vicine: ["gsd", "lupo-nordoccidentale", "husky"], nome: "American Wolfdog", en: "American Wolfdog", origine: "Stati Uniti", origine_en: "United States" },
  "altdeutsche-hutehunde": { vicine: ["gsd"], nome: "Altdeutsche Hütehunde", en: "Old German herding dogs", origine: "Germania", origine_en: "Germany" },
};
for (const [id, v] of Object.entries(indicative)) {
  const near = v.vicine.map((x) => byId.get(x)).filter(Boolean);
  const s = schede.find((x) => x.canis_id === id);
  const xyz = centre(near, 1.5);
  const nota = `Nessun campione di DNA: posizione solo indicativa, accanto a ${near.map((t) => t.nome).join(", ")}.`;
  const about = s?.ancora_3_tipo_storico?.contesto_storico_e_selezione || nota;
  const testo = (a, n) => ({ formed: "", about: a, note: n, ageKnown: "", ageGuess: "", divNote: "", startNote: null, modernNote: null });
  const t = {
    ...structuredClone(near[0]), id, nome: v.nome, nome_en: v.en, origin: v.origine, origin_en: v.origine_en, presente_in_v1_16: false,
    coordinate_stato: "indicativa",
    scientific_coords: { kind: "none", space_version: null, xyz: null, method: "nessun DNA", references: [], uncertainty_note: "Posizione indicativa: non indica una parentela misurata." },
    graphical_coords: { xyz, transform_kind: "historical-schematic", transform_note: nota, reversible: true, alters_distances: true },
    x: xyz[0], y: xyz[1], z: xyz[2], vicini: [], animali: 0, posizione_incerta: true, foto: null, provenienza_genomica: [], ponti: [], plink: null,
    anno_principale: null, ancora_1_lignaggio: null, ancora_predecessore: null, ancora_2_tipo_storico: null, ancora_3_standard_moderno: null,
    ancore_stato: { lignaggio_genetico: "ND", predecessore: "present", tipo_storico: "ND", standard_moderno: "ND" },
    certezza_continuita: "da-verificare-storicamente", popolazione_ancestrale: null,
    note: nota, note_extra: about,
    testi: { it: testo(about, nota), en: testo("No DNA sample for this entry.", "No DNA sample: indicative position only, not a measured relationship.") },
    fonte_testo: { label: "Ricerca storica di CanidSpace (da verificare)", url: "" }, fonte_eta: null,
  };
  d.taxa.push(t);
  byId.set(id, t);
}

// 1b. Voci del prototipo antiche o senza corrispondente (fossili, cani antichi, sciacallo): restano, con posizione solo indicativa.
const proto = json("data-1.16/prototipo-voci-antiche.json");
const ancore = (ids) => ids.map((i) => byId.get(i)).filter(Boolean);
proto.forEach((old, n) => {
  if (byId.has(old.id)) return;
  const cane = old.id.startsWith("cane-");
  const near = ancore(cane ? ["cane-villaggio-mediorientale", "cane-villaggio-estasiatico", "cane-villaggio-artico"] : ["lupo-euroasiatico"]);
  const c = centre(near, 0), giro = (n / proto.length) * Math.PI * 2, r = 7;
  const xyz = [+(c[0] + r * Math.cos(giro)).toFixed(3), +(c[1] - 4).toFixed(3), +(c[2] + r * Math.sin(giro)).toFixed(3)];
  const nota = "Posizione solo indicativa: non è stata calcolata dal DNA in questo spazio e non indica distanze.";
  const t = {
    ...structuredClone(near[0]), ...old, presente_in_v1_16: false, coordinate_stato: "indicativa",
    scientific_coords: { kind: "none", space_version: null, xyz: null, method: "non calcolata nello spazio 2.0", references: [], uncertainty_note: nota },
    graphical_coords: { xyz, transform_kind: "historical-schematic", transform_note: nota, reversible: true, alters_distances: true },
    x: xyz[0], y: xyz[1], z: xyz[2], xg: null, yg: null, zg: null, plink: null, vicini: [], animali: 0, posizione_incerta: true, foto: null,
    gruppo: old.id.startsWith("cane-") ? "antichi" : "selvatico", origin_en: old.origin, provenienza_genomica: old.provenienza_genomica ?? [], ponti: [],
    testi: { it: { formed: "", about: old.note_extra || old.note || nota, note: `${old.note ?? ""} ${nota}`.trim(), ageKnown: old.ancora_1_lignaggio?.etichetta ?? "", ageGuess: "", divNote: "", startNote: null, modernNote: null }, en: { formed: "", about: "Ancient or wild canid known from fossils or other studies, kept for reference.", note: "Indicative position only: not computed from DNA in this space.", ageKnown: "", ageGuess: "", divNote: "", startNote: null, modernNote: null } },
    fonte_testo: { label: "Prima versione del progetto (da verificare)", url: "" }, fonte_eta: null,
  };
  d.taxa.push(t);
  byId.set(t.id, t);
});

// 2. Relazioni e predecessori funzionali.
const entById = new Map([...fantasmi, ...entita].map((e) => [e.id, e]));
const NATURE = { predecessore_documentato: "genealogica-documentata", contributo_ancestrale_probabile: "storica-probabile", relazione_storica_plausibile: "storica-probabile", somiglianza_morfologica_o_funzionale: "morfologica", denominazione_storica_condivisa: "nominale-culturale" };
const CERT = { alto: "documentato-storicamente", moderato: "apparente-probabile" };
const oldGhosts = d.ghost_entities;
const derived = new Map();
const relations = new Map(d.relations.filter((r) => r.source_kind === "taxon" && r.target_kind === "taxon").map((r) => [`${r.source_id}|${r.target_id}`, r]));
const skipped = { senza_voce: 0, solo_ricerca: 0, smentite: 0 };
for (const r of rels) {
  const child = map(r.canis_id);
  if (!child) { skipped.senza_voce++; continue; }
  if (r.visibilita_flusso2 === "C") { skipped.solo_ricerca++; continue; }
  const nature = NATURE[r.tipo_relazione];
  if (!nature) { skipped.smentite++; continue; }
  const certainty = CERT[r.livello_attendibilita] ?? "tradizione-non-provata";
  const parent = r.target_kind === "canis_record" ? map(r.target_id) : r.target_id;
  if (!parent || parent === child || (r.target_kind !== "canis_record" && !entById.has(parent))) { skipped.senza_voce++; continue; }
  const kind = r.target_kind === "canis_record" ? "taxon" : "ghost";
  if (kind === "ghost") derived.set(parent, [...(derived.get(parent) ?? []), { target_taxon_id: child, nature, certainty }]);
  relations.set(`${parent}|${child}`, { id: r.relazione_id, source_id: parent, source_kind: kind, target_id: child, target_kind: "taxon", nature, certainty, period_label: r.periodo_interazione ?? null, note: r.nota, fonti: r.fonti });
}

const withDna = (list) => list.map((x) => byId.get(x.target_taxon_id)).filter((t) => t && t.scientific_coords.kind === "calculated");
const radius = Math.sqrt(d.taxa.reduce((s, t) => s + t.x ** 2 + t.y ** 2 + t.z ** 2, 0) / d.taxa.length);
const graphical = (near) => {
  const c = centre(near, 0);
  const spread = Math.sqrt(near.reduce((s, t) => s + (t.x - c[0]) ** 2 + (t.y - c[1]) ** 2 + (t.z - c[2]) ** 2, 0) / near.length);
  return { xyz: centre(near, -2), transform_kind: "historical-schematic", reversible: true, alters_distances: true, transform_note: `${near.length === 1 ? `Posizione indicativa: accanto a ${near[0].nome}.` : `Posizione indicativa: centro delle ${near.length} popolazioni collegate che hanno il DNA.`}${spread > radius * 0.6 ? " Sono molto sparse: il punto ha poco significato." : ""}` };
};
const ghosts = [];
const noPlace = [];
for (const g of oldGhosts) {
  const near = withDna(g.relazioni_derivate);
  if (near.length) ghosts.push({ ...g, graphical_coords: graphical(near) });
  else noPlace.push(g.id);
}
for (const [id, list] of derived) {
  if (ghosts.some((g) => g.id === id)) continue;
  const e = entById.get(id);
  const near = withDna(list);
  if (near.length < 1) { noPlace.push(id); continue; }
  ghosts.push({
    id, nome: e.nome, nome_en: e.varianti_denominazione?.[0] ?? e.nome, epoca_etichetta: e.periodo ?? "", anno_ce_approx: e.anno_riferimento_ce ?? 0,
    area_geografica: e.area_geografica ?? "", funzione_originaria: e.descrizione ?? "", grado_certezza: "apparente-probabile",
    nota_epistemologica: e.limitazioni ?? "", scientific_coords: null, graphical_coords: graphical(near), relazioni_derivate: list, fonti: e.fonti ?? [],
  });
}
const nodes = new Set([...byId.keys(), ...ghosts.map((g) => g.id)]);
d.ghost_entities = ghosts;
d.relations = [...relations.values()].filter((r) => nodes.has(r.source_id) && nodes.has(r.target_id));

// Le sfere delle popolazioni ancestrali avevano centri del vecchio spazio.
for (const p of Object.values(d.popolazioni_ancestrali)) {
  const near = p.taxa_associati.map((i) => byId.get(i)).filter((t) => t && t.scientific_coords.kind === "calculated");
  if (near.length) [p.cx, p.cy, p.cz] = centre(near, 0);
}

// 3. Funzioni.
const cells = new Map();
for (const r of funz) {
  const id = map(r.canis_id);
  if (!id) continue;
  const moderno = /moderno|attuale/.test(r.epoca_codice) && !/storico_e_moderno/.test(r.epoca_codice);
  const period = moderno ? "moderno" : "storico";
  const dichiarata = r.modalita_impiego === "attitudine_dichiarata";
  const cell = {
    taxon_id: id, function_id: r.funzione_id, period, area: r.area_geografica, value: r.valore,
    evidence_level: dichiarata ? "attitudine-dichiarata" : moderno ? "standard-moderno" : "documentato-storicamente",
    fonti: r.fonti, note: `${r.note ?? ""} (${r.periodo}; affidabilità ${r.affidabilita})`.trim(),
  };
  const key = `${id}|${r.funzione_id}|${period}`;
  if (!cells.has(key) || cells.get(key).evidence_level === "attitudine-dichiarata") cells.set(key, cell);
}
const used = new Set([...cells.values()].map((c) => c.function_id));
d.functional_matrix = {
  source_status: "flusso3-completo",
  disclaimer_it: "1 = uso documentato da fonti storiche · D = attitudine solo dichiarata (registri e standard) · 0 = cessazione o divieto documentato · ND = non sappiamo.",
  disclaimer_en: "1 = use documented by historical sources · D = declared aptitude only (registries and standards) · 0 = documented end or ban · ND = unknown.",
  categories: vocab.filter((v) => used.has(v.id)).map((v) => ({ id: v.id, label_it: v.nome_it, label_en: v.nome_en, group_it: v.macro_categoria, group_en: v.macro_categoria, note_it: v.definizione_operativa })),
  cells: [...cells.values()],
};
for (const f of fontiF3) d.fonti[f.id] ??= f;

// 3b. L'elenco "Le più lontane nel DNA" è stato tolto: il perché è in STATO-PROGETTO.md.

// 3c. Cosa succede alla razza nel tempo: eventi datati, trasformazioni, fondatori e serie misurate.
const serie = json(F3 + "11b-serie-quantitative-verificate.json");
const nomeFunz = new Map(vocab.map((v) => [v.id, { it: v.nome_it, en: v.nome_en }]));
const storia = (id) => (byId.get(id).storia ??= { eventi: [], trasformazioni: [], fondatori: null, mantello: null });
for (const e of first(json(F3 + "10-registro-eventi-trasformazione-e-colli-di-bottiglia.json"))) {
  const id = map(e.canis_id);
  const anno = Number((e.periodo.match(/1[0-9]{3}|20[0-9]{2}/) ?? [])[0]);
  if (!id || !anno) continue;
  const libro = e.natura_evento === "standardizzazione_e_libro_genealogico";
  const testo = (libro ? "Registri e standard: " : "") + e.effetti_documentati.split("Nota metodologica")[0].trim();
  storia(id).eventi.push({ anno, periodo: e.periodo.replace(/\s*\(.*\)/, ""), testo, libro });
}
for (const t of first(json(F3 + "08-trasformazioni-funzionali.json"))) {
  const id = map(t.canis_id);
  if (id) storia(id).trasformazioni.push({ da: nomeFunz.get(t.da_funzione_id) ?? t.da_funzione_id, a: nomeFunz.get(t.a_funzione_id) ?? t.a_funzione_id, periodo: t.periodo, causa: t.causa_storica });
}
for (const f of serie.colli_di_bottiglia_demografici_quantificati) {
  const id = map(f.canis_id);
  if (id) storia(id).fondatori = { n: f.fondatori_documentati_n, anno: f.anno, testo: f.dettaglio };
}
for (const s of serie.serie_fenotipiche_quantitative) {
  for (const id of s.canis_ids_correlati.map(map).filter(Boolean)) {
    storia(id).mantello = s.punti.map((p) => ({ periodo: p.periodo, nero: p.nero_solido_pct }));
  }
}

// 4. Conteggi.
d.in_attesa = d.in_attesa.filter((t) => !byId.has(t.id) && !map(t.id));
d.counts.totale = d.counts.master_viventi = d.taxa.length;
d.counts.calcolati_totali = d.taxa.filter((t) => t.scientific_coords.kind === "calculated").length;
d.counts.interpolati_o_grafici = d.taxa.length - d.counts.calcolati_totali;
d.counts.relazioni_tipizzate = d.relations.length;
writeFileSync(resolve(APP, OUT), JSON.stringify(d));
console.log("flusso 3:", d.taxa.length, "voci,", d.counts.calcolati_totali, "con DNA,", d.relations.length, "relazioni,", d.ghost_entities.length, "predecessori posizionati,", noPlace.length, "senza posizione,", d.functional_matrix.cells.length, "celle funzioni (", d.functional_matrix.cells.filter((c) => c.evidence_level === "attitudine-dichiarata").length, "dichiarate )");
console.log("relazioni non portate:", JSON.stringify(skipped), "in attesa:", d.in_attesa.map((t) => t.id).join(" "));
