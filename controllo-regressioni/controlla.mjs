// Controllo contro le perdite. Fallisce se sparisce qualcosa che prima c'era, a meno che la rimozione sia scritta con un motivo.
//   node controllo-regressioni/controlla.mjs             controlla (è quello che va nella costruzione)
//   node controllo-regressioni/controlla.mjs --aggiorna  controlla e, se è tutto a posto, aggiunge all'inventario le cose nuove
//   node controllo-regressioni/controlla.mjs --prova     toglie apposta alcuni pezzi e verifica che il controllo se ne accorga
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { APP, QUI, leggi, raccogli } from "./raccogli.mjs";

const INVENTARIO = resolve(QUI, "inventario.json");
const ordina = (m) => Object.fromEntries([...m].sort(([a], [b]) => (a < b ? -1 : 1)));
const tipo = (k) => k.slice(0, k.indexOf(":"));

// "a:b*" vale per tutte le chiavi che cominciano così
function leggiRimozioni(list) {
  for (const r of list) {
    for (const campo of ["cosa", "motivo", "deciso_da", "data"]) if (!String(r[campo] ?? "").trim()) throw new Error(`rimozioni-ammesse.json: a «${r.cosa ?? "?"}» manca ${campo}`);
    const b = r.cosa.replace(/\*$/, "");
    if (r.cosa.endsWith("*") && b.length - b.indexOf(":") < 4) throw new Error(`rimozioni-ammesse.json: «${r.cosa}» è troppo largo`);
    // una rimozione vale per la perdita oppure, se c'è "diventa", solo per quel cambio di valore
  }
  return (k, dopo) => list.find((r) => (r.cosa.endsWith("*") ? k.startsWith(r.cosa.slice(0, -1)) : r.cosa === k) && (r.diventa ?? null) === (dopo ?? null));
}

export function confronta(prima, ora, ammessa) {
  const errori = [], ammesse = [], nuove = [];
  for (const [k, v] of Object.entries(prima)) {
    const o = ora.get(k);
    if (o === undefined) (ammessa(k) ? ammesse : errori).push({ k, perche: "è sparito" });
    else if (o !== v) (ammessa(k, o) ? ammesse : errori).push({ k, perche: `era «${v}», ora è «${o}»` });
  }
  for (const k of ora.keys()) if (!(k in prima)) nuove.push(k);
  return { errori, ammesse, nuove };
}

const ammessa = leggiRimozioni(leggi("rimozioni-ammesse.json"));
const ora = raccogli();
const arg = process.argv[2];

if (!existsSync(INVENTARIO)) {
  if (arg !== "--crea") { console.error("Manca inventario.json. Non ricrearlo per far passare il controllo: recuperalo da una copia."); process.exit(1); }
  writeFileSync(INVENTARIO, `${JSON.stringify(ordina(ora), null, 0).replace(/","/g, '",\n"')}\n`);
  console.log(`Inventario creato: ${ora.size} pezzi.`);
  process.exit(0);
}
const prima = JSON.parse(readFileSync(INVENTARIO, "utf8"));

if (arg === "--prova") {
  // dati finti in memoria: i file dell'app non vengono toccati
  const d = () => JSON.parse(readFileSync(join(APP, "src/data/generated/canis-v2.json"), "utf8"));
  const casi = [
    ["tolte tutte le linee e relazioni del Cane di Erralla", (x) => { x.edges = x.edges.filter((e) => e.a !== "cane-erralla" && e.b !== "cane-erralla"); x.relations = x.relations.filter((r) => r.source_id !== "cane-erralla" && r.target_id !== "cane-erralla"); }, "collegata:cane-erralla"],
    ["tolta una voce", (x) => { x.taxa = x.taxa.filter((t) => t.id !== "basenji"); }, "voce:basenji"],
    ["tolta una fonte", (x) => { delete x.fonti["talenti-2018"]; }, "fonte:talenti-2018"],
    ["tolta una foto", (x) => { x.taxa.find((t) => t.id === "gsd").foto = null; }, "foto:gsd"],
    ["tolte le funzioni del Lagotto", (x) => { x.functional_matrix.cells = x.functional_matrix.cells.filter((c) => c.taxon_id !== "lagotto"); }, "funzione:lagotto:"],
    ["svuotato un testo inglese", (x) => { x.taxa.find((t) => t.id === "gsd").testi.en.about = ""; }, "testo:gsd:en.about"],
    ["linea piena diventata tratteggiata", (x) => { x.edges.find((e) => e.a === "clc" && e.b === "gsd" || e.a === "gsd" && e.b === "clc").certainty = "ipotetico"; }, "linea:clc|gsd"],
    ["funzione dichiarata diventata documentata", (x) => { x.functional_matrix.cells.find((c) => c.taxon_id === "appenzeller" && c.function_id === "trazione-carretto-soma").evidence_level = "documentato-storicamente"; }, "livello-funzione:appenzeller:trazione-carretto-soma"],
    ["tolto un comando dal codice", null, "comando:inquadra i legami"],
  ];
  let male = 0;
  for (const [nome, rompi, atteso] of casi) {
    const x = d(); let m;
    if (rompi) { rompi(x); m = raccogli(x); } else m = raccogli(x, "");
    const visto = confronta(prima, m, ammessa).errori.some((e) => e.k.startsWith(atteso));
    console.log(visto ? "  ✓ se ne accorge:" : "  ✗ NON se ne accorge:", nome);
    if (!visto) male++;
  }
  process.exit(male ? 1 : 0);
}

const { errori, ammesse, nuove } = confronta(prima, ora, ammessa);
console.log(`\nCONTROLLO CONTRO LE PERDITE: ${Object.keys(prima).length} pezzi attesi, ${ora.size} presenti`);
if (ammesse.length) console.log(`  ${ammesse.length} tolti di proposito, con il motivo scritto`);
if (nuove.length) console.log(`  ${nuove.length} nuovi${arg === "--aggiorna" ? "" : " (non ancora protetti: usa --aggiorna)"}`);
const note = leggi("da-ripristinare.json").filter((x) => !ora.has(x.cosa));
if (note.length) console.log(`  ${note.length} persi prima che esistesse questo controllo e ancora da decidere (da-ripristinare.json)`);

if (errori.length) {
  const per = new Map();
  for (const e of errori) per.set(tipo(e.k), [...(per.get(tipo(e.k)) ?? []), e]);
  console.error(`\n  ✗ ${errori.length} PEZZI PERSI O CAMBIATI SENZA UN MOTIVO SCRITTO`);
  for (const [t, l] of per) {
    console.error(`\n  ${t} (${l.length})`);
    for (const e of l.slice(0, 15)) console.error(`    ${e.k}: ${e.perche}`);
    if (l.length > 15) console.error(`    ... e altri ${l.length - 15}`);
  }
  console.error("\nRimetti il pezzo. Se la rimozione è voluta, scrivila in rimozioni-ammesse.json con motivo, deciso_da e data.");
  process.exit(1);
}
if (arg === "--aggiorna") {
  const nuovo = new Map(ora);
  writeFileSync(INVENTARIO, `${JSON.stringify(ordina(nuovo), null, 0).replace(/","/g, '",\n"')}\n`);
  console.log(`  inventario aggiornato: ${nuovo.size} pezzi`);
}
console.log("CONTROLLO SUPERATO: niente è andato perso.");
