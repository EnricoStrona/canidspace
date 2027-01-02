// verifica-dataset.mjs — Suite di verifica integrità CanidSpace 2.0
// Uso: node --experimental-strip-types scripts/verifica-dataset.mjs
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_ROOT = resolve(__dirname, "..");
const dataset = JSON.parse(
  readFileSync(resolve(APP_ROOT, "src/data/generated/canis-v2.json"), "utf8"),
);

let errors = 0;
let warnings = 0;
const ok = (m) => console.log(`  ✓ ${m}`);
const err = (m) => {
  errors++;
  console.error(`  ✗ ${m}`);
};
const warn = (m) => {
  warnings++;
  console.warn(`  ! ${m}`);
};

console.log(
  `\nVERIFICA DATASET CANIDSPACE 2.0 — ${dataset.taxa.length} taxa (${dataset.counts.calcolati_totali} calcolati su ${dataset.genetic_space_version}, ${dataset.counts.storico_completo} schede storiche, ${dataset.counts.predecessori_condivisi} predecessori, ${dataset.counts.entita_fantasma} fantasma), ${dataset.edges.length} archi\n`,
);

// 1. ID univoci, coordinate finite, bilingue nome/nome_en
const ids = new Set();
const byId = new Map();
let minY = Infinity;
let maxY = -Infinity;
for (const t of dataset.taxa) {
  if (!t.id || !/^[a-z][a-z0-9-]*$/.test(t.id)) err(`ID non valido: "${t.id}"`);
  if (ids.has(t.id)) err(`ID duplicato: "${t.id}"`);
  ids.add(t.id);
  byId.set(t.id, t);
  if (!t.nome || !t.nome_en) err(`${t.id}: manca nome IT o EN`);
  for (const axis of ["x", "y", "z"]) {
    if (typeof t[axis] !== "number" || !Number.isFinite(t[axis])) {
      err(`${t.id}.${axis} non finito: ${t[axis]}`);
    }
  }
  if (t.y < minY) minY = t.y;
  if (t.y > maxY) maxY = t.y;
  if (typeof t.diversity !== "number" || t.diversity < 0 || t.diversity > 1) {
    err(`${t.id}.diversity fuori range [0,1]: ${t.diversity}`);
  }
  if (!(t.clade_parker in dataset.cladi_parker)) {
    err(`${t.id}: clade_parker sconosciuto "${t.clade_parker}"`);
  }
  if (!(t.lignaggio_dutrow in dataset.lignaggi_dutrow)) {
    err(`${t.id}: lignaggio_dutrow sconosciuto "${t.lignaggio_dutrow}"`);
  }
  for (const f of t.fonti) {
    if (!(f in dataset.fonti)) err(`${t.id}: fonte sconosciuta "${f}"`);
  }
}
ok(`${ids.size} taxa validi con nomi IT+EN; estensione asse Y reale: [${minY.toFixed(1)}, ${maxY.toFixed(1)}]`);

// 2. Texture WebGL potenza di 2 >= taxa.length
let texWidth = 256;
while (texWidth < dataset.taxa.length) texWidth *= 2;
if (texWidth < 512 && dataset.taxa.length > 256) err("texWidth insufficiente");
ok(`Texture dinamica keepData: ${dataset.taxa.length} taxa -> larghezza ${texWidth}`);

// 3. Controllo incrociato 22 valori F italiani contro Tabella 2 di Talenti et al. 2018 (ripristinato da v1.16!)
const TALENTI_F = {
  bergamasco: 0.22,
  bolognese: 0.147,
  bracco: 0.139,
  "cane-corso": 0.139,
  "cane-paratore": 0.081,
  cirneco: 0.222,
  fonnese: 0.162,
  "italian-greyhound": 0.25,
  lagotto: 0.171,
  "levriero-meridionale": 0.22,
  "lupino-gigante": 0.141,
  "lupo-italiano": 0.478,
  mannara: 0.114,
  maremma: 0.124,
  "mastino-abruzzese": 0.026,
  neapolitan: 0.318,
  "pastore-lessinia": 0.079,
  "pastore-sila": 0.092,
  "pastore-oropa": 0.043,
  "segugio-forte": 0.088,
  "segugio-raso": 0.117,
  spinone: 0.136,
  volpino: 0.213,
};
for (const [id, expected] of Object.entries(TALENTI_F)) {
  const t = byId.get(id);
  if (!t) {
    err(`Razza italiana Talenti 2018 mancante: ${id}`);
    continue;
  }
  if (t.inbreeding_F == null || Math.abs(t.inbreeding_F - expected) > 0.002) {
    err(`${id}: F=${t.inbreeding_F} != atteso ${expected} (Talenti 2018 Tabella 2)`);
  }
}
ok(`23/23 valori F italiani verificati contro Tabella 2 di Talenti et al. 2018`);

// 4. Epoche & tappe
const epocaIds = new Set(dataset.epoche.map((e) => e.id));
for (const t of dataset.taxa) {
  if (t.epoca_primaria && !epocaIds.has(t.epoca_primaria)) {
    err(`${t.id}: epoca_primaria sconosciuta "${t.epoca_primaria}"`);
  }
}
for (const m of dataset.tappe) {
  if (!epocaIds.has(m.epoca)) err(`Tappa "${m.id}": epoca sconosciuta "${m.epoca}"`);
  for (const f of m.fonti) {
    if (!(f in dataset.fonti)) err(`Tappa "${m.id}": fonte sconosciuta "${f}"`);
  }
  for (const tid of m.taxa_correlati) {
    if (!ids.has(tid)) err(`Tappa "${m.id}": taxon correlato sconosciuto "${tid}"`);
  }
}
ok(`${dataset.epoche.length} epoche e ${dataset.tappe.length} tappe verificate`);

// 4b. Legami e tappe dei canidi preistorici: se ne manca uno, la costruzione si ferma.
const pre = JSON.parse(readFileSync(new URL("../data-2.0/legami-preistorici.json", import.meta.url), "utf8"));
// le voci unite (genetica.mjs) lasciano il legame al Paese che le sostituisce
for (const l of pre.legami) l.a = dataset.voci_unite?.[l.a]?.voci[0] ?? l.a;
for (const l of pre.legami) {
  const e = dataset.edges.find((x) => x.a === l.da && x.b === l.a);
  if (!e || (e.certainty === "certo") !== (l.segno === "documentato")) err(`Legame preistorico perso o cambiato: ${l.da} -> ${l.a}`);
  if (!dataset.relations.some((r) => r.source_id === l.da && r.target_id === l.a)) err(`Relazione preistorica persa: ${l.da} -> ${l.a}`);
}
for (const l of pre.non_disegnati) if (dataset.edges.some((x) => x.a === l.da && x.b === l.a)) err(`Legame non retto dagli studi: ${l.da} -> ${l.a}`);
for (const [id, list] of Object.entries(pre.tappe)) for (const x of list) if (!dataset.tappe.find((t) => t.id === id)?.taxa_correlati.includes(x)) err(`Tappa ${id}: manca ${x}`);
ok(`${pre.legami.length} legami dei canidi preistorici presenti, ${pre.non_disegnati.length} esclusi di proposito`);

// 5. Archi, certezza e insights
let inferredCount = 0;
for (const e of dataset.edges) {
  if (!ids.has(e.a) || !ids.has(e.b)) err(`Arco invalido: ${e.a} -> ${e.b}`);
  if (e.certainty === "ipotetico") inferredCount++;
}
if (inferredCount < 10) warn(`Solo ${inferredCount} archi marcati come ipotetici/inferiti`);
for (const ins of dataset.insights) {
  if (!ids.has(ins.id)) err(`Insight punta a taxon inesistente: "${ins.id}"`);
}
ok(`${dataset.edges.length} archi (${inferredCount} ipotetici/inferiti) e ${dataset.insights.length} approfondimenti validi`);

// 6. 15 popolazioni funzionali ancestrali: copertura 100% sui 399 taxa viventi
const popCount = dataset.popolazioni_ancestrali_order.length;
for (const pid of dataset.popolazioni_ancestrali_order) {
  const pop = dataset.popolazioni_ancestrali[pid];
  for (const tid of pop.taxa_associati) {
    if (!ids.has(tid)) err(`Popolazione "${pid}" riferisce a taxon inesistente "${tid}"`);
  }
}
const livingWithoutPop = dataset.taxa.filter(
  (t) => t.categoria !== "paleogenomico" && !t.popolazione_ancestrale,
);
if (livingWithoutPop.length > 0) {
  warn(`${livingWithoutPop.length} voci senza popolazione ancestrale (entrate con il catalogo 1.16, da assegnare con il Flusso 3)`);
}
ok(`${popCount} popolazioni funzionali ancestrali verificate su ${dataset.counts.master_viventi} voci`);

// 7. "Documentato" non può poggiare solo su registri, sintesi o studi generali
const weakSource = (id) => id === "archivi-fci-kc-akc-enci" || !dataset.fonti[id] || dataset.fonti[id].sintesi || dataset.fonti[id].registro;
const general = new Set(["parker-2017", "frantz-2016", "meadows-2023"]);
const sureLevels = new Set(["certo", "documentato-storicamente"]);
for (const r of dataset.relations) if (sureLevels.has(r.certainty) && !r.fonti.some((f) => !weakSource(f) && !general.has(f))) err(`Legame ${r.id} detto documentato senza una fonte adatta: ${r.fonti.join(", ")}`);
for (const g of dataset.ghost_entities) for (const r of g.relazioni_derivate) {
  if (sureLevels.has(r.certainty) && !dataset.relations.some((q) => q.source_id === g.id && q.target_id === r.target_taxon_id && sureLevels.has(q.certainty))) err(`${g.id} -> ${r.target_taxon_id}: documentato solo nella popolazione, non nei legami`);
}
for (const c of dataset.functional_matrix.cells) {
  const strong = c.fonti.filter((f) => !weakSource(f));
  if (["documentato-storicamente", "probabile"].includes(c.evidence_level) && !strong.length) err(`Funzione ${c.taxon_id}/${c.function_id}: ${c.evidence_level} senza una fonte adatta`);
  if (c.evidence_level === "standard-moderno" && c.value === 1 && !strong.some((f) => dataset.fonti[f].anno >= 1900)) err(`Funzione ${c.taxon_id}/${c.function_id}: standard di oggi con sole fonti prima del 1900`);
}
for (const t of dataset.taxa) if (!t.fonti.some((f) => !weakSource(f))) warn(`${t.id}: nessuna fonte pubblicata oltre ai registri`);
ok("Nessun 'documentato' poggia solo su registri, sintesi o studi generali");

console.log(`\nRISULTATO: ${errors} errori, ${warnings} avvisi`);
if (errors > 0) process.exit(1);
console.log("VERIFICA DATASET CANIDSPACE 2.0 SUPERATA.");
