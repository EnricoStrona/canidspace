// Unisce il catalogo e le posizioni DNA di CanidSpace 1.16 al dataset del prototipo.
// Va eseguito dopo build-dataset.mjs (npm run data:build li esegue in ordine).
// Regole: le voci, i nomi, i testi, le foto e le età sono quelli della 1.16; le posizioni vengono da
// ricerca/spazio-3d-v2/posizioni.json; nessuna coordinata genetica viene inventata.
import { RICERCA } from "./percorsi.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const from = (p) => import(pathToFileURL(resolve(APP, p)).href);
const json = (p) => JSON.parse(readFileSync(resolve(APP, p), "utf8"));
const { BREEDS: BREEDS_116, CLADES, CLADE_ORDER, BRIDGES, BRIDGE_INFO, GENETIC_NEIGHBOURS, AGE_TYPES, SOURCES } = await from("data-1.16/breeds.ts");
const { BREEDS_EN, CLADES_EN } = await from("data-1.16/breeds.en.ts");
const { PHOTOS } = await from("data-1.16/photos.ts");
const { ANCIENT_TYPES } = await from("data-1.16/ancient-types.ts");
// Razze di Parker 2017 con DNA che la 1.16 non aveva: distanze da ricerca/spazio-3d-v2/aggiungi_razze.py.
const extra = json("data-1.16/aggiunte.json");
const extendedRaw = json(`${RICERCA}/spazio-3d-v2/ingressi/raw_distance_esteso.json`);
// Cani di villaggio paese per paese (stessi campioni delle popolazioni di villaggio, qui separati).
const { VILLAGGI_REGIONALI_26 } = await from(`${RICERCA}/flusso3-storia/curatela-specifica-399.mjs`);
const PAESI = { Afghanistan: "Afghanistan", Alaska: "Alaska", Azerbaijan: "Azerbaigian", Belize: "Belize", Bulgaria: "Bulgaria", Cambodia: "Cambogia", China: "Cina", Congo: "Congo", "Costa Rica": "Costa Rica", Cuba: "Cuba", Fiji: "Figi", "French Polynesia": "Polinesia Francese", Iran: "Iran", Kenya: "Kenya", Liberia: "Liberia", Mexico: "Messico", "Mongolian Bankhar Dog": "Mongolia (Bankhar)", Myanmar: "Myanmar", Nepal: "Nepal", Peru: "Perù", Philippines: "Filippine", "Sri Lanka": "Sri Lanka", Tajikistan: "Tagikistan", Thailand: "Thailandia", "Turks and Caicos Islands": "Turks e Caicos", Uzbekistan: "Uzbekistan" };
for (const [id, en] of Object.entries(extendedRaw.paesi)) {
  const it = PAESI[en], n = extendedRaw.animali[id], solo = n === 1 ? " Un solo animale: la posizione può essere del tutto sbagliata." : "";
  extra.push({
    id, name: `Cani di villaggio: ${it}`, en: `Village dogs: ${en}`, clade: "villaggio", origin: it, origin_en: en,
    about: VILLAGGI_REGIONALI_26[id]?.nota_storica ?? "Cani liberi di villaggio.", about_en: "Free-breeding village dogs.",
    note: `Animali analizzati: ${n}. Sono compresi anche nella popolazione di villaggio della loro area.${solo}`,
    note_en: `Animals analysed: ${n}. They are also part of the village population of their area.${n === 1 ? " A single animal: the position may be entirely wrong." : ""}`,
    samples: n,
  });
}
const noAge = { it: "Età non ancora verificata per questa voce.", en: "Age not yet checked for this entry." };
const BREEDS = [...BREEDS_116, ...extra.map((a) => ({
  id: a.id, name: a.name, clade: a.clade, origin: a.origin, formed: "Razza moderna", about: a.about, note: a.note,
  ageKind: "assumed", age: 0, ageKnown: noAge.it, ageGuess: "", divNote: "", samples: a.samples, diversity: 0.6,
  aboutSource: a.clade === "villaggio" ? { label: "Dog10K, Meadows et al. 2023", url: "https://doi.org/10.1186/s13059-023-03023-7" } : { label: "Parker et al. 2017, Cell Reports", url: "https://doi.org/10.1016/j.celrep.2017.03.079" }, ox: 0, oz: 0,
}))];
for (const a of extra) BREEDS_EN[a.id] = { name: a.en, origin: a.origin_en, formed: "Modern breed", about: a.about_en, note: a.note_en, ageKnown: noAge.en, ageGuess: "", divNote: "" };
// vicine dalle distanze, per le due voci aggiunte
const extraNear = Object.fromEntries(extra.map((a) => {
  const ids = extendedRaw.ids, i = ids.indexOf(a.id);
  const d = ids.map((id, j) => ({ id, distance: j === i ? 9 : i > j ? extendedRaw.raw[i][j] : extendedRaw.raw[j][i] }));
  return [a.id, d.sort((x, y) => x.distance - y.distance).slice(0, 5)];
}));
const OUT = "src/data/generated/canis-v2.json";
const old = json(OUT);
const match = json("data-1.16/corrispondenze.json");
const space = json(`${RICERCA}/spazio-3d-v2/posizioni.json`);
const SCALA = 1.5; // solo ingrandimento uniforme: le proporzioni fra le distanze non cambiano
for (const v of Object.values(space.voci)) v.xyz = v.xyz.map((c) => +(c * SCALA).toFixed(3));
// Gruppi regionali fatti con gli stessi animali dei Paesi: non hanno un posto proprio sulla mappa. Qui passano dal centro dei loro Paesi, poi genetica.mjs li unisce.
const unite = json(`${RICERCA}/spazio-3d-v2/ingressi/escluse.json`);
for (const [id, v] of Object.entries(unite)) space.voci[id] = { xyz: [0, 1, 2].map((k) => +(v.voci.reduce((s, x) => s + space.voci[x].xyz[k], 0) / v.voci.length).toFixed(3)) };
const { estimates } = json("data-1.16/raw_distance.json");
const SPACE = "canis-space-v2.0-parentela-3d";
const NOW = 2026; // anno di riferimento delle età nella 1.16

const byV = new Map(); // id 1.16 -> voci del prototipo che le corrispondono
for (const t of old.taxa) {
  const v = match[t.id] ?? (BREEDS.some((b) => b.id === t.id) ? t.id : null);
  if (v) byV.set(v, [...(byV.get(v) ?? []), t]);
}
const newId = new Map([...byV].flatMap(([v, ts]) => ts.map((t) => [t.id, v])));

// Posizione indicativa delle voci senza DNA: media dei tre vicini sulla mappa della 1.16 usata per stimarle.
function indicative(id) {
  const [x, z] = estimates[id];
  const near = BREEDS.filter((b) => space.voci[b.id] && !unite[b.id])
    .map((b) => ({ id: b.id, d: Math.hypot(b.ox - x, b.oz - z) }))
    .sort((a, b) => a.d - b.d).slice(0, 3);
  return { near, xyz: [0, 1, 2].map((k) => +(near.reduce((s, n) => s + space.voci[n.id].xyz[k], 0) / 3 + (k === 1 ? 1.5 : 0)).toFixed(3)) };
}

const maxDiv = Math.max(...BREEDS.map((b) => b.diversity));
const yearOf = (age) => NOW - age;
const taxa = BREEDS.map((b) => {
  const prev = (byV.get(b.id) ?? []).find((t) => t.id === b.id) ?? byV.get(b.id)?.[0];
  const en = BREEDS_EN[b.id];
  const dna = space.voci[b.id];
  const guess = dna ? null : indicative(b.id);
  const xyz = dna ? dna.xyz : guess.xyz;
  const olds = byV.get(b.id) ?? [];
  const oldLineage = prev?.ancora_1_lignaggio ?? olds.find((t) => t.ancora_1_lignaggio)?.ancora_1_lignaggio ?? null;
  const oldPlink = prev?.plink ?? olds.find((t) => t.plink)?.plink ?? null;
  const type = b.ageType ? AGE_TYPES[b.ageType] : null;
  const category = b.clade === "selvatico" ? "selvatico" : b.clade === "villaggio" ? "villaggio" : b.ageKind === "founding" && b.age < 150 ? "ibrido-recente" : "razza-moderna";
  const typeYear = b.ageKind === "type" ? (type?.year ?? yearOf(b.age)) : null;
  const modernYear = b.ageYear ?? null;
  return {
    id: b.id,
    nome: b.name,
    nome_en: en?.name ?? b.name,
    presente_in_v1_16: !extraNear[b.id],
    livello_storico: prev?.livello_storico ?? "base-dog10k-da-arricchire",
    coordinate_stato: dna ? "calcolate-dna" : "indicativa",
    scientific_coords: dna
      ? { kind: "calculated", space_version: SPACE, xyz, method: "parentela da genotipi (CanidSpace), posizionamento 3D su vicinanze e ordini di distanza certi", references: [], uncertainty_note: dna.incerta ? "Posizione incerta: pochi animali o diversi ordini di distanza non rispettati." : null }
      : { kind: "none", space_version: null, xyz: null, method: "nessun DNA", references: [], uncertainty_note: "Posizione indicativa: non indica una parentela misurata." },
    graphical_coords: dna
      ? { xyz, transform_kind: "identity-scientific", transform_note: "Identica alla posizione calcolata.", reversible: true, alters_distances: false }
      : { xyz, transform_kind: "historical-schematic", transform_note: `Indicativa, accanto a: ${guess.near.map((n) => n.id).join(", ")}.`, reversible: true, alters_distances: true },
    provenienza_genomica: dna ? ["canidspace-1.16"] : [],
    categoria: category,
    status_cinofilo: prev?.status_cinofilo ?? (category === "selvatico" ? "selvatico" : b.formed),
    certezza_continuita: category === "selvatico" ? "non-applicabile-selvatico" : b.ageContinuity === "dna" ? "alta" : b.ageContinuity === "plausible" ? "moderata" : b.ageContinuity === "weak" ? "bassa" : "da-verificare-storicamente",
    x: xyz[0], y: xyz[1], z: xyz[2], xg: null, yg: null, zg: null,
    diversity: +(b.diversity / maxDiv).toFixed(3),
    ampiezza_fenotipica: prev?.ampiezza_fenotipica ?? +(b.diversity / maxDiv).toFixed(3),
    ampiezza_classe: prev?.ampiezza_classe ?? null,
    inbreeding_F: prev?.inbreeding_F ?? null,
    // Ho, He, F_IS e Fst si misurano sui genotipi e restano; vicini e dispersione del vecchio spazio no.
    plink: oldPlink ? { ...oldPlink, vicini_genetici_top5: [], distanti_genetici_top5: [], dispersione_interna: null } : null,
    origin: b.origin,
    origin_en: en?.origin ?? b.origin,
    gruppo: b.clade,
    clade_parker: prev?.clade_parker ?? "non-assegnato",
    lignaggio_dutrow: prev?.lignaggio_dutrow ?? "non-assegnato",
    popolazione_ancestrale: prev?.popolazione_ancestrale ?? null,
    lignaggio_olocenico: prev?.lignaggio_olocenico ?? null,
    sottoramo: prev?.sottoramo ?? null,
    epoca_primaria: null,
    anno_principale: b.ageKind === "assumed" ? null : yearOf(b.age),
    ancore_stato: {
      lignaggio_genetico: b.ageKind === "lineage" || oldLineage ? "present" : "ND",
      predecessore: prev?.ancora_predecessore ? "present" : "ND",
      tipo_storico: typeYear != null ? "present" : category === "selvatico" ? "N/A" : "ND",
      standard_moderno: modernYear != null ? "present" : category === "selvatico" || category === "villaggio" ? "N/A" : "ND",
    },
    // dove la 1.16 non ha un lignaggio, resta il testo del prototipo, dichiarato come stima da verificare
    ancora_1_lignaggio: b.ageKind === "lineage" ? { anno_ce_approx: yearOf(b.age), etichetta: b.ageKnown, nota: b.ageGuess || null }
      : oldLineage ? { ...oldLineage, nota: "Stima del prototipo riferita al gruppo, non alla singola razza: da verificare." } : null,
    ancora_predecessore: prev?.ancora_predecessore ?? null,
    ancora_2_tipo_storico: typeYear != null ? { anno_ce_approx: typeYear, etichetta: type?.it ?? b.ageKnown, continuita_genetica_provata: b.ageContinuity === "dna", nota: b.ageGuess || null } : null,
    ancora_3_standard_moderno: modernYear != null ? { anno_ce: modernYear, etichetta: b.ageKind === "founding" ? `Creazione della razza: ${modernYear}` : `Razza moderna: ${modernYear}`, ente_o_evento: b.ageEvent ?? "" } : null,
    anno_standard_verificato: modernYear != null,
    note: b.note,
    note_extra: b.about,
    ponti: [],
    fonti: prev?.fonti ?? [],
    vicini: GENETIC_NEIGHBOURS[b.id] ?? extraNear[b.id] ?? [],
    animali: b.samples,
    posizione_incerta: dna ? dna.incerta : true,
    foto: PHOTOS[b.id] ? { file: `photos/${b.id}.webp`, ...PHOTOS[b.id] } : null,
    testi: {
      it: { formed: b.formed, about: b.about, note: b.note, ageKnown: b.ageKnown, ageGuess: b.ageGuess, divNote: b.divNote, startNote: b.startNote ?? null, modernNote: b.modernNote ?? null },
      en: en ? { formed: en.formed, about: en.about, note: en.note, ageKnown: en.ageKnown, ageGuess: en.ageGuess, divNote: en.divNote, startNote: en.startNote ?? null, modernNote: en.modernNote ?? null } : null,
    },
    fonte_testo: b.aboutSource,
    fonte_eta: b.ageSource ?? null,
  };
});

const ids = new Set(taxa.map((t) => t.id));
const map = (id) => newId.get(id) ?? id;
const ghosts = new Set([...old.ghost_entities.map((g) => g.id), ...old.predecessori_order]);
const known = (id) => ids.has(id) || ghosts.has(id);
const dropped = { relazioni: 0, celle_funzioni: 0 };

const edges = BRIDGES.map(([a, b]) => {
  const info = BRIDGE_INFO[`${a}|${b}`] ?? BRIDGE_INFO[`${b}|${a}`];
  return { a, b, kind: "ponte-aplotipico", certainty: info?.status === "measured" ? "certo" : "ipotetico" };
}).filter((e) => ids.has(e.a) && ids.has(e.b));

const seen = new Set();
const relations = old.relations.flatMap((r) => {
  const s = r.source_kind === "taxon" ? map(r.source_id) : r.source_id;
  const t = r.target_kind === "taxon" ? map(r.target_id) : r.target_id;
  const key = `${s}|${t}|${r.nature}`;
  // le relazioni "genetiche" del prototipo venivano dal vecchio spazio: valgono i collegamenti della 1.16
  if (r.nature === "genetica" || s === t || !known(s) || !known(t) || seen.has(key)) { dropped.relazioni++; return []; }
  seen.add(key);
  return [{ ...r, source_id: s, target_id: t }];
});

const cellSeen = new Set();
const cells = old.functional_matrix.cells.flatMap((c) => {
  const id = map(c.taxon_id);
  const key = `${id}|${c.function_id}|${c.period}|${c.area}`;
  if (!ids.has(id) || cellSeen.has(key)) { dropped.celle_funzioni++; return []; }
  cellSeen.add(key);
  return [{ ...c, taxon_id: id }];
});

const remap = (list) => [...new Set((list ?? []).map(map).filter((id) => ids.has(id)))];
const unassigned = { id: "non-assegnato", nome: "Non assegnato", color: "#8f8b84" };
const out = {
  ...old,
  schema_version: "3.0",
  genetic_space_version: SPACE,
  coordinate_source: "CanidSpace 1.16 (genotipi), ricerca/spazio-3d-v2",
  fedelta_spazio: space.fedelta,
  gruppi: { antichi: { id: "antichi", nome: "Cani antichi", nome_en: "Ancient dogs", nota: "Solo posizione indicativa.", nota_en: "Indicative position only.", color: "#b9a27a" }, ...Object.fromEntries(CLADE_ORDER.map((id) => [id, { id, nome: CLADES[id].label, nome_en: CLADES_EN[id]?.label ?? CLADES[id].label, nota: CLADES[id].hint, nota_en: CLADES_EN[id]?.hint ?? CLADES[id].hint, color: CLADES[id].color }])) },
  gruppi_order: [...CLADE_ORDER, "antichi"],
  fonti_1_16: SOURCES,
  tipi_antichi: ANCIENT_TYPES.map(({ id, breeds, note }) => ({ id, breeds, note })),
  cladi_parker: { ...old.cladi_parker, "non-assegnato": { ...unassigned, macro_area: "", nota_filogenetica: "" } },
  cladi_parker_order: [...old.cladi_parker_order.filter((i) => i !== "non-assegnato"), "non-assegnato"],
  lignaggi_dutrow: { ...old.lignaggi_dutrow, "non-assegnato": { ...unassigned, tratti_funzionali: "" } },
  lignaggi_dutrow_order: [...old.lignaggi_dutrow_order.filter((i) => i !== "non-assegnato"), "non-assegnato"],
  popolazioni_ancestrali: Object.fromEntries(Object.entries(old.popolazioni_ancestrali).map(([k, p]) => [k, { ...p, taxa_associati: remap(p.taxa_associati) }])),
  predecessori: Object.fromEntries(Object.entries(old.predecessori).map(([k, p]) => [k, { ...p, taxa_derivati: remap(p.taxa_derivati) }])),
  ghost_entities: old.ghost_entities.map((g) => ({ ...g, relazioni_derivate: g.relazioni_derivate.map((r) => ({ ...r, target_taxon_id: map(r.target_taxon_id) })).filter((r) => ids.has(r.target_taxon_id)) })),
  insights: old.insights.map((i) => ({ ...i, id: map(i.id) })).filter((i) => ids.has(i.id)),
  tappe: old.tappe.map((m) => ({ ...m, taxa_correlati: remap(m.taxa_correlati) })),
  relations,
  functional_matrix: { ...old.functional_matrix, cells },
  taxa,
  edges,
  // voci del prototipo senza corrispondente nella 1.16: in attesa di una posizione indicativa (Flusso 3)
  in_attesa: old.taxa.filter((t) => !newId.has(t.id) && !ids.has(t.id)).map((t) => ({ id: t.id, nome: t.nome, categoria: t.categoria, aveva_posizione_calcolata: t.scientific_coords.kind === "calculated" })),
  counts: {
    ...old.counts,
    totale: taxa.length,
    plink_reali: 0,
    spatola_proiettati: 0,
    calcolati_totali: taxa.filter((t) => t.scientific_coords.kind === "calculated").length,
    interpolati_o_grafici: taxa.filter((t) => t.scientific_coords.kind !== "calculated").length,
    storico_completo: taxa.filter((t) => t.livello_storico === "completo-3-ancore").length,
    master_viventi: taxa.length,
    paleogenomici: 0,
    relazioni_tipizzate: relations.length,
  },
};
writeFileSync(resolve(APP, OUT), JSON.stringify(out));
console.log("unione 1.16:", out.counts.totale, "voci,", out.counts.calcolati_totali, "con DNA,", edges.length, "collegamenti,", relations.length, "relazioni,", cells.length, "celle funzioni");
console.log("senza corrispondente:", out.in_attesa.length, "(con posizione calcolata prima:", out.in_attesa.filter((t) => t.aveva_posizione_calcolata).length + ")", "scartate:", JSON.stringify(dropped));
console.log("senza foto:", taxa.filter((t) => !t.foto).length);
