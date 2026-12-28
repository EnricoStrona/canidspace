// verifica-catalogo.mjs — Programma di verifica ULTIMA dei dati CanidSpace
// ------------------------------------------------------------------
// Esempio: verifica che il dataset sia internamente coerente, che ogni id sia univoco,
// che i valori siano nel range atteso, che i ponti (BRIDGES) puntino a razze esistenti,
// che gli approfondimenti (INSIGHTS) riferiscano a razze esistenti, e che il totale non
// superi la larghezza minima garantita di una texture WebGL2 (2048). Inoltre confronta i valori F delle razze
// italiane con la Tabella 2 di Talenti et al. 2018 (fonte in ../studi/).
//
// Uso:  node --experimental-strip-types scripts/verifica-catalogo.mjs
// Esce con codice 0 se TUTTO ok, 1 se c'è anche un solo errore.

import { BREEDS, CLADES, CLADE_ORDER, BRIDGES, INSIGHTS, BREED_INDEX } from "../src/data/breeds.ts";
import { GENETIC_NEIGHBOURS, SOURCES, BRIDGE_INFO, ageHeight, planeDistance } from "../src/data/breeds.ts";
import { PHOTOS } from "../src/data/photos.ts";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { BREEDS_EN, CLADES_EN, INSIGHTS_EN } from "../src/data/breeds.en.ts";

let errors = 0;
let warnings = 0;
const ok = (msg) => console.log(`  ✓ ${msg}`);
const err = (msg) => { errors++; console.error(`  ✗ ${msg}`); };
const warn = (msg) => { warnings++; console.warn(`  ! ${msg}`); };

console.log(`\nVERIFICA DATASET CanidSpace — ${BREEDS.length} razze, ${CLADE_ORDER.length} cladi, ${BRIDGES.length} ponti\n`);

// ── 1. Id univoci ────────────────────────────────────────────────
console.log("1. Identificativi");
const ids = new Set();
for (const b of BREEDS) {
  if (!b.id) { err("razza senza id"); continue; }
  if (!/^[a-z][a-z0-9-]*$/.test(b.id)) err(`id non conforme (deve essere kebab-case): "${b.id}"`);
  if (ids.has(b.id)) err(`id duplicato: "${b.id}"`);
  ids.add(b.id);
}
ok(`${ids.size} id univoci`);

// ── 2. Range dei valori ─────────────────────────────────────────
console.log("2. Valori nel range [0,1]");
for (const b of BREEDS) {
  for (const [k, v] of [["antiquity", b.antiquity], ["diversity", b.diversity]]) {
    if (typeof v !== "number" || Number.isNaN(v) || v < 0 || v > 1) err(`${b.id}.${k} = ${v} fuori range`);
  }
}
ok("antiquity e diversity tutti in [0,1]");

// ── 3. Clade validi e ordinati ──────────────────────────────────
console.log("3. Cladi");
const cladeSet = new Set(Object.keys(CLADES));
for (const b of BREEDS) {
  if (!cladeSet.has(b.clade)) err(`${b.id} ha clade sconosciuto "${b.clade}"`);
}
for (const id of CLADE_ORDER) {
  if (!(id in CLADES)) err(`CLADE_ORDER contiene "${id}" non in CLADES`);
  const c = CLADES[id];
  if (c.id !== id) err(`clade "${id}" ha id interno ${c.id}`);
  if (!/^#[0-9a-fA-F]{6}$/.test(c.color)) err(`clade "${id}" colore non valido: ${c.color}`);
}
ok(`CLADES e CLADE_ORDER coerenti (${CLADE_ORDER.length} cladi)`);

// ── 4. Distribuzione per clade ──────────────────────────────────
console.log("4. Copertura dei cladi");
const byClade = {};
for (const b of BREEDS) byClade[b.clade] = (byClade[b.clade] || 0) + 1;
for (const id of CLADE_ORDER) {
  const n = byClade[id] || 0;
  if (n === 0) warn(`clade "${id}" senza razze`);
  else ok(`  ${CLADES[id].label}: ${n} razze`);
}

// ── 5. Limite texture keepData (2048) ───────────────────────────
console.log("5. Limiti strutturali");
if (BREEDS.length > 2048) err(`TOTALE ${BREEDS.length} supera 2048, la larghezza di texture garantita da WebGL2`);
else ok(`${BREEDS.length} ≤ 2048: la texture keepData segue la lunghezza del catalogo`);

// ── 6. Ponti (BRIDGES) validi ───────────────────────────────────
console.log("6. Ponti (BRIDGES)");
for (const [a, b] of BRIDGES) {
  if (BREED_INDEX[a] === undefined) err(`ponte con razza inesistente: "${a}"`);
  if (BREED_INDEX[b] === undefined) err(`ponte con razza inesistente: "${b}"`);
  if (a === b) err(`ponte riflessivo su "${a}"`);
}
ok(`${BRIDGES.length} ponti validi`);

// ── 7. Approfondimenti (INSIGHTS) validi ────────────────────────
console.log("7. Approfondimenti (INSIGHTS)");
for (const ins of INSIGHTS) {
  if (BREED_INDEX[ins.id] === undefined) err(`insight riferisce a razza inesistente: "${ins.id}"`);
}
ok(`${INSIGHTS.length} approfondimenti validi`);

// ── 8. Controllo incrociato valori F razze italiane (Tabella 2, Talenti 2018) ──
console.log("8. Valori F confrontati con Tabella 2 di Talenti 2018");
// Fonte: ../studi/02-Sommario-italiano-Talenti-2018.pdf (Tabella 2)
const TALENTI_F = {
  "bergamasco": 0.220, "bolognese": 0.147, "bracco": 0.139,
  "cane-corso": 0.139, "cirneco": 0.222, "fonnese": 0.162,
  "italian-greyhound": 0.250, "lagotto": 0.171,
  "levriero-meridionale": 0.220, "lupino-gigante": 0.141,
  "lupo-italiano": 0.478, "mannara": 0.114, "maremma": 0.124,
  "mastino-abruzzese": 0.026, "neapolitan": 0.318,
  "pastore-lessinia": 0.079, "pastore-sila": 0.092,
  "pastore-oropa": 0.043, "segugio-forte": 0.088,
  "segugio-raso": 0.117, "spinone": 0.136, "volpino": 0.213,
};
// I valori F NON sono memorizzati come campo numerico nel modello: erano riportati
// nel testo sulla diversità ("divNote"). Questo controllo verifica solo che la razza ESISTA e che
// la nota CITI il valore F corretto (entro 0.005). Serve memoria al revisore, non è un test rigido.
let fChecked = 0;
for (const [id, expected] of Object.entries(TALENTI_F)) {
  const i = BREED_INDEX[id];
  if (i === undefined) { warn(`razza italiana "${id}" non presente nel dataset`); continue; }
  const b = BREEDS[i];
  const blob = b.divNote;
  const found = [...blob.matchAll(/F\s?\w*\s?0[.,]\s?(\d{2,3})/gi)].map((m) => parseFloat(m[1]) / (m[1].length === 3 ? 1000 : 100));
  if (found.length === 0) { warn(`${id}: nessun valore F esplicito in divNote`); continue; }
  // prendi il valore F più vicino a expected
  const closest = found.reduce((a, v) => (Math.abs(v - expected) < Math.abs(a - expected) ? v : a), found[0]);
  if (Math.abs(closest - expected) > 0.006) err(`${id}: F nella nota ${closest} ≠ atteso ${expected} (Tabella 2)`);
  else fChecked++;
}
ok(`${fChecked}/${Object.keys(TALENTI_F).length} valori F italiani verificati contro Tabella 2`);

// ── 9. Testi inglesi ────────────────────────────────────────────
console.log("9. Testi inglesi (breeds.en.ts)");
for (const b of BREEDS) {
  const en = BREEDS_EN[b.id];
  if (!en) warn(`${b.id}: manca il testo inglese, l'app mostra l'italiano`);
  else for (const k of ["name", "origin", "formed", "about", "note", "ageKnown", "startNote", "modernNote", "ageGuess", "divNote"]) if (!en[k] && b[k]) err(`${b.id}: campo inglese "${k}" vuoto`);
}
for (const id of Object.keys(BREEDS_EN)) if (!ids.has(id)) warn(`testo inglese per una voce inesistente: "${id}"`);
for (const id of CLADE_ORDER) if (!CLADES_EN[id]) warn(`gruppo "${id}" senza testo inglese`);
for (const ins of INSIGHTS) if (!INSIGHTS_EN[ins.id]) warn(`approfondimento "${ins.id}" senza testo inglese`);
ok(`${BREEDS.filter((b) => BREEDS_EN[b.id]).length}/${BREEDS.length} voci con testo inglese`);

// ── 10. Posizioni e distanze genetiche ──────────────────────────
// Le posizioni non si scrivono a mano: devono rispecchiare genetic-affinity.json
// (condivisione genetica corretta fra ogni coppia di voci, x 10.000; metodo in docs/METHOD.md).
console.log("10. Posizioni nel piano contro distanze genetiche");
const gen = JSON.parse(readFileSync(new URL("../src/data/genetic-affinity.json", import.meta.url), "utf8"));
const N = gen.ids.length;
const aff = (i, j) => (i > j ? gen.affinity[i][j] : gen.affinity[j][i]);
const spot = gen.ids.map((id) => BREEDS[BREED_INDEX[id]]);
gen.ids.forEach((id, i) => {
  if (!spot[i]) err(`"${id}" ha dati genetici ma manca nel catalogo`);
  else if (spot[i].samples !== gen.n[i]) err(`${id}: ${spot[i].samples} campioni nel catalogo, ${gen.n[i]} nei dati`);
});
const measured = new Set(gen.ids);
for (const b of BREEDS) {
  const want = !measured.has(b.id) ? "estimate" : b.samples < 3 ? "uncertain" : "measured";
  if (b.positionStatus !== want) err(`${b.id}: posizione "${b.positionStatus}", attesa "${want}"`);
  if (Math.abs(b.antiquity - ageHeight(b.age)) > 0.001) err(`${b.id}: la quota non corrisponde all'età di ${b.age} anni`);
  if (b.ageKind !== "assumed" && !b.ageSource) err(`${b.id}: età "${b.ageKind}" senza fonte`);
  // Prima testimonianza, origine e razza moderna: tre date separate, tutte presenti per ogni tipo e mai per le altre voci.
  if (b.ageKind === "type") {
    if (!b.ageKnown || !b.startNote || !b.startStatus || !b.modernNote) err(`${b.id}: manca prima testimonianza, origine o razza moderna`);
    if (b.startStatus === "study" && !b.startSources?.length) err(`${b.id}: origine stimata senza fonte`);
    if (b.ageYear && !b.modernSource) err(`${b.id}: anno della razza moderna senza fonte`);
    if (b.ageYear && b.ageYear < 2026 - b.age) err(`${b.id}: razza moderna (${b.ageYear}) prima della prima testimonianza`);
  } else if (b.startNote || b.modernNote || b.branch) err(`${b.id}: origine o razza moderna su una voce che non è un tipo`);
  if (b.ageKind === "founding" && !(b.ageYear && b.ageEvent)) err(`${b.id}: età documentata senza anno o evento`);
  if (b.ageRange && b.ageKind !== "founding" && (b.age < b.ageRange[0] || b.age > b.ageRange[1])) err(`${b.id}: età fuori dal suo intervallo`);
  for (const key of b.sources) if (!SOURCES[key]) err(`${b.id}: fonte sconosciuta "${key}"`);
  if (want !== "estimate" && b.sources.length === 0) err(`${b.id}: misurata ma senza fonte`);
}
if (!spot.includes(undefined)) {
  let kept = 0;
  const near = [];
  const far = [];
  for (let i = 0; i < N; i++) {
    const others = [...Array(N).keys()].filter((j) => j !== i);
    const byGenes = [...others].sort((a, b) => aff(i, b) - aff(i, a)).slice(0, 10);
    const byPlane = new Set([...others].sort((a, b) => planeDistance(spot[i], spot[a]) - planeDistance(spot[i], spot[b])).slice(0, 10));
    kept += byGenes.filter((j) => byPlane.has(j)).length / 10;
    for (let j = 0; j < i; j++) (planeDistance(spot[i], spot[j]) < 8 ? near : far).push(aff(i, j));
  }
  const share = kept / N;
  const median = (v) => v.sort((a, b) => a - b)[v.length >> 1];
  if (share < 0.45) err(`solo il ${(share * 100).toFixed(0)}% delle 10 voci più affini resta vicino nel piano (minimo 45%)`);
  else ok(`${(share * 100).toFixed(0)}% delle 10 voci più affini resta fra le 10 più vicine nel piano (a caso: 3%)`);
  if (median(near) <= median(far)) err("le coppie vicine nel piano non sono più affini di quelle lontane");
  const top = (i) => [...Array(N).keys()].filter((j) => j !== i).map((j) => aff(i, j));
  for (const [id, list] of Object.entries(GENETIC_NEIGHBOURS)) {
    const i = gen.ids.indexOf(id);
    const vals = list.map((x) => aff(i, gen.ids.indexOf(x.id)));
    if (vals.some((v, k) => k && v > vals[k - 1])) err(`${id}: vicine genetiche non in ordine`);
    const wild = (k) => spot[k].clade === "selvatico";
    const better = top(i).length && [...Array(N).keys()].filter((j) => j !== i && !list.some((x) => x.id === gen.ids[j]) && aff(i, j) > vals.at(-1) && (wild(i) || !wild(j)));
    if (better.length) err(`${id}: manca fra le vicine "${gen.ids[better[0]]}"`);
  }
}
for (const [a, b] of BRIDGES) {
  const info = BRIDGE_INFO[`${a}|${b}`];
  if (!info) err(`ponte ${a}–${b} senza prova dichiarata`);
  else if (info.status === "measured" && ![a, b].every((id) => measured.has(id) && BREEDS[BREED_INDEX[id]].samples >= 3)) err(`ponte ${a}–${b} dichiarato confermato con meno di 3 animali`);
  else if (info.status === "published" && !SOURCES[info.source]) err(`ponte ${a}–${b} pubblicato ma senza fonte`);
}
ok("stati, fonti, vicine genetiche e prove dei ponti controllati");

// ── Foto: file, autore e licenza ─────────────────────────────────
console.log("Foto");
const photoDir = new URL("../public/photos/", import.meta.url);
const credits = readFileSync(new URL("CREDITS.md", photoDir), "utf8");
for (const [id, p] of Object.entries(PHOTOS)) {
  if (!ids.has(id)) err(`foto di una voce che non esiste: "${id}"`);
  if (!existsSync(new URL(`${id}.webp`, photoDir))) err(`${id}: manca il file della foto`);
  if (!p.author.trim()) err(`${id}: foto senza autore`);
  if (!/^(CC BY(-SA)? \d|CC0|Public domain|Copyrighted free use|FAL)/.test(p.license)) err(`${id}: licenza della foto non ammessa: "${p.license}"`);
  if (p.license.startsWith("CC BY") && !p.licenseUrl) err(`${id}: manca il link alla licenza della foto`);
  if (!p.page.startsWith("https://commons.wikimedia.org/wiki/File:")) err(`${id}: la foto non rimanda a Wikimedia Commons`);
  if (!credits.includes(`| ${id}.webp |`)) err(`${id}: foto assente da CREDITS.md`);
}
for (const f of readdirSync(photoDir)) {
  if (f.endsWith(".webp") && !PHOTOS[f.slice(0, -5)]) err(`foto senza autore e licenza: ${f}`);
}
ok(`${Object.keys(PHOTOS).length} voci con foto su ${BREEDS.length}, tutte con autore, licenza e pagina d'origine`);

// ── Riepilogo ───────────────────────────────────────────────────
console.log("");
console.log(`RISULTATO: ${errors} errori, ${warnings} avvisi`);
if (errors > 0) {
  console.error("VERIFICA FALLITA — correggere prima della pubblicazione.");
  process.exit(1);
}
console.log("VERIFICA SUPERATA — il dataset è pronto per la pubblicazione.");
process.exit(0);
