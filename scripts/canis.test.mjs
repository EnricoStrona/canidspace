// canis.test.mjs — Suite di test automatici per tutti gli invarianti di CanidSpace 2.0
// Uso: node --test scripts/canis.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_ROOT = resolve(__dirname, "..");
const dataset = JSON.parse(
  readFileSync(resolve(APP_ROOT, "src/data/generated/canis-v2.json"), "utf8"),
);

test("Schema 3.0 e integrità catalogo (voci della 1.16, aggiunte e indicative, zero duplicati)", () => {
  assert.equal(dataset.schema_version, "3.0");
  assert.equal(dataset.taxa.length, 409);
  const ids = new Set(dataset.taxa.map((t) => t.id));
  assert.equal(ids.size, dataset.taxa.length, "ID duplicati nel catalogo taxa");
  for (const t of dataset.taxa) {
    assert.ok(t.id && t.nome && t.nome_en, `Taxon con campi identitari mancanti: ${t.id}`);
    assert.ok(Number.isFinite(t.x) && Number.isFinite(t.y) && Number.isFinite(t.z));
  }
});

test("§4 Separazione coordinate scientifiche (Liv. A/B) e grafiche (Liv. C)", () => {
  const calc = dataset.taxa.filter((t) => t.scientific_coords.kind === "calculated");
  const interp = dataset.taxa.filter((t) => t.scientific_coords.kind === "interpolated");
  const none = dataset.taxa.filter((t) => t.scientific_coords.kind === "none");

  assert.equal(calc.length, 383, "Attese 383 voci con posizione dal DNA");
  assert.equal(interp.length, 0, "Nessuna coordinata genetica interpolata");
  assert.equal(none.length, 26, "Attese 26 voci senza DNA, in posizione indicativa");

  for (const t of calc) {
    assert.equal(t.scientific_coords.space_version, dataset.genetic_space_version);
    assert.ok(Array.isArray(t.scientific_coords.xyz) && t.scientific_coords.xyz.length === 3);
    assert.equal(t.graphical_coords.alters_distances, false);
    // Le coordinate grafiche non devono mai spostare i nodi calcolati
    for (let i = 0; i < 3; i++) {
      assert.ok(
        Math.abs(t.scientific_coords.xyz[i] - t.graphical_coords.xyz[i]) < 0.02,
        `Coordinata scientifica alterata per ${t.id}`,
      );
    }
  }

  for (const t of none) {
    assert.equal(
      t.scientific_coords.xyz,
      null,
      `Il taxon privo di coordinate scientifiche ${t.id} non deve avere xyz scientifiche`,
    );
    assert.equal(t.graphical_coords.alters_distances, true);
    assert.equal(t.graphical_coords.reversible, true);
  }
});

test("§5 Entità storiche fantasma: nessuna coordinata genetica, zero duplicazioni", () => {
  assert.equal(dataset.ghost_entities.length, 55);
  const names = new Set();
  const ghostIds = new Set();
  const taxonIds = new Set(dataset.taxa.map((t) => t.id));
  for (const g of dataset.ghost_entities) {
    assert.ok(!ghostIds.has(g.id), `Ghost ID duplicato: ${g.id}`);
    ghostIds.add(g.id);
    assert.ok(!names.has(g.nome_breve), `Nome doppio: ${g.nome_breve}`);
    names.add(g.nome_breve);
    assert.ok(Number.isFinite(g.periodo.da) && Number.isFinite(g.periodo.a) && g.periodo.da <= g.periodo.a, `Periodo non valido: ${g.id}`);
    assert.ok(g.relazioni_derivate.length >= 1, `Popolazione senza razze collegate: ${g.id}`);
    assert.equal(g.scientific_coords, null, `Entità fantasma ${g.id} non può avere coordinate genetiche`);
    for (const rel of g.relazioni_derivate) {
      assert.ok(taxonIds.has(rel.target_taxon_id), `Riferimento fantasma non risolto: ${rel.target_taxon_id}`);
    }
  }
});

test("Posti finali: misurati = mappa per 1,5; tutti gli altri = data-2.0/posizioni.json", () => {
  const file = (p) => JSON.parse(readFileSync(p, "utf8")), map = file([resolve(APP_ROOT, "ricerca"), resolve(APP_ROOT, "../ricerca")].find(existsSync) + "/spazio-3d-v2/posizioni.json").voci;
  const given = new Map(file(resolve(APP_ROOT, "data-2.0/posizioni.json")).voci.map((v) => [v.id, v]));
  const open = [...dataset.taxa.filter((t) => t.scientific_coords.kind !== "calculated"), ...dataset.ghost_entities];
  assert.deepEqual(open.map((e) => e.id).sort(), [...given.keys()].sort());
  for (const e of open) { assert.deepEqual(e.graphical_coords.xyz, given.get(e.id).xyz, e.id); assert.equal(e.graphical_coords.posto, given.get(e.id).tipo, e.id); }
  for (const t of dataset.taxa) {
    assert.deepEqual([t.x, t.y, t.z], t.graphical_coords.xyz, t.id);
    if (t.scientific_coords.kind === "calculated") map[t.id].xyz.forEach((v, i) => assert.ok(Math.abs(v * 1.5 - t.graphical_coords.xyz[i]) < 0.001, t.id));
  }
});

test("All'avvio nessuna voce cambia posto: la scena usa le posizioni dei dati", async () => {
  const { createServer } = await import("vite");
  const vite = await createServer({ root: APP_ROOT, server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" });
  try {
    // si caricano i file veri dell'app, scena compresa: se uno sposta una voce, qui si vede
    await vite.ssrLoadModule("/src/components/canis/Field.tsx");
    const { TAXA, taxonPosition } = await vite.ssrLoadModule("/src/data/dataset.ts"), { PAST } = await vite.ssrLoadModule("/src/data/past.ts");
    const { geometry } = (await vite.ssrLoadModule("/src/components/canis/geometry.ts")).createParticleField();
    const at = geometry.getAttribute("position"), of = geometry.getAttribute("aTaxon"), drawn = new Map();
    for (let i = 0; i < at.count; i++) drawn.set(of.getX(i), [at.getX(i), at.getY(i), at.getZ(i)]);
    const same = (got, want, id) => want.forEach((v, k) => assert.ok(Math.abs(got[k] - v) < 1e-4, `${id}: nei dati ${want}, nell'app ${got}`));
    assert.equal(TAXA.length, dataset.taxa.length);
    assert.equal(PAST.length, dataset.ghost_entities.length);
    dataset.taxa.forEach((t, i) => {
      assert.equal(TAXA[i].id, t.id);
      same([t.x, t.y, t.z], t.graphical_coords.xyz, t.id);
      same(taxonPosition(TAXA[i]), t.graphical_coords.xyz, t.id);
      same(drawn.get(i), t.graphical_coords.xyz, t.id);
    });
    dataset.ghost_entities.forEach((g, i) => { assert.equal(PAST[i].id, g.id); same(PAST[i].pos, g.graphical_coords.xyz, g.id); });
  } finally {
    await vite.close();
  }
});

test("§6 Quattro ancore: distinzione esplicita N/A vs ND", () => {
  const validStatus = new Set(["present", "N/A", "ND"]);
  for (const t of dataset.taxa) {
    for (const k of ["lignaggio_genetico", "predecessore", "tipo_storico", "standard_moderno"]) {
      assert.ok(validStatus.has(t.ancore_stato[k]), `Stato ancora invalido su ${t.id}.${k}`);
    }
    if (t.categoria === "selvatico" || t.categoria === "paleogenomico") {
      assert.equal(
        t.ancore_stato.standard_moderno,
        "N/A",
        `Taxon selvatico/paleo ${t.id} deve avere standard_moderno = N/A`,
      );
    }
  }
});

test("§7 Grafo delle relazioni: natura preservata, fonti e riferimenti validi", () => {
  const taxonIds = new Set(dataset.taxa.map((t) => t.id));
  const ghostIds = new Set(dataset.ghost_entities.map((g) => g.id));
  const sourceIds = new Set(Object.keys(dataset.fonti));

  assert.equal(dataset.predecessori_order.length, 0, "I predecessori del prototipo sono confluiti nelle popolazioni del passato");
  assert.ok(dataset.relations.length >= 300);

  for (const r of dataset.relations) {
    const checkEntity = (id, kind) => {
      if (kind === "taxon") return taxonIds.has(id);
      return ghostIds.has(id);
    };
    assert.ok(checkEntity(r.source_id, r.source_kind), `Sorgente non risolta: ${r.source_id}`);
    assert.ok(checkEntity(r.target_id, r.target_kind), `Destinazione non risolta: ${r.target_id}`);
    if (r.source_kind !== "taxon") {
      assert.notEqual(
        r.nature,
        "genetica",
        `Relazione con una popolazione del passato ${r.id} non deve diventare automaticamente genetica`,
      );
    }
    for (const fid of r.fonti) {
      assert.ok(sourceIds.has(fid), `Fonte non risolta in relazione ${r.id}: ${fid}`);
    }
  }
});

test("§9 Matrice multifunzionale: conduzione != guardiania, multifunzione supportata, assenza != 0", () => {
  const fm = dataset.functional_matrix;
  const catIds = new Set(fm.categories.map((c) => c.id));
  assert.ok(catIds.has("cond-ovini-caprini"), "Manca la conduzione");
  assert.ok(catIds.has("guard-gregge-antipredatore"), "Manca la guardiania");

  const perTaxon = new Map();
  for (const c of fm.cells) {
    assert.ok(catIds.has(c.function_id), `Funzione non valida: ${c.function_id}`);
    assert.ok(c.value === 1 || c.value === 0 || c.value === "ND");
    if (fm.source_status === "provvisorio-da-predecessori-in-attesa-flusso3") {
      assert.notEqual(c.value, 0, "Nessuna cella non documentata deve essere trasformata in 0");
    }
    if (!perTaxon.has(c.taxon_id)) perTaxon.set(c.taxon_id, new Set());
    perTaxon.get(c.taxon_id).add(c.function_id);
  }
  const multiCount = [...perTaxon.values()].filter((s) => s.size >= 2).length;
  assert.ok(multiCount > 20, `Attese >20 popolazioni con più funzioni simultanee, trovate ${multiCount}`);
});

test("1.16: testi, foto con crediti, età e posizioni DNA non si perdono", () => {
  assert.equal(dataset.taxa.filter((t) => t.foto).length, 393);
  for (const t of dataset.taxa) {
    assert.ok(t.testi.it.about && t.testi.en?.about, `${t.id}: manca il testo IT o EN`);
    if (t.foto) {
      assert.ok(t.foto.author && t.foto.license && t.foto.page, `${t.id}: foto senza crediti`);
      assert.ok(existsSync(resolve(APP_ROOT, "public", t.foto.file)), `${t.id}: file foto mancante`);
    }
  }
});

test("2.0: lupi separati dai cani, incroci lupo per cane in mezzo", () => {
  const by = new Map(dataset.taxa.map((t) => [t.id, t]));
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const dna = dataset.taxa.filter((t) => t.scientific_coords.kind === "calculated");
  const wolves = dna.filter((t) => t.gruppo === "selvatico");
  const dogs = dna.filter((t) => t.gruppo !== "selvatico");
  // ogni lupo ha per vicino più stretto un altro lupo
  for (const w of wolves) {
    const near = (list) => Math.min(...list.filter((o) => o !== w).map((o) => d(w, o)));
    assert.ok(near(wolves) < near(dogs), `${w.nome} sta più vicino a un cane che a un lupo`);
  }
  const clc = by.get("clc"), gsd = by.get("gsd") ?? dataset.taxa.find((t) => t.nome === "Pastore tedesco"), wolf = by.get("lupo-euroasiatico");
  assert.ok(d(clc, wolf) < d(gsd, wolf), "Il Cane lupo cecoslovacco deve stare più vicino al lupo del Pastore tedesco");
});

test("Revisione 2027-01: Cane lupo cecoslovacco e Pastore tedesco, parenti dal DNA, avvisi e date", () => {
  const by = new Map(dataset.taxa.map((t) => [t.id, t]));
  const clc = by.get("clc");
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const near = dataset.taxa.filter((t) => t.scientific_coords.kind === "calculated" && t !== clc).sort((a, b) => d(a, clc) - d(b, clc)).map((t) => t.id);
  assert.ok(near.indexOf("gsd") < 10, `Il Pastore tedesco è il ${near.indexOf("gsd") + 1}º vicino del Cane lupo cecoslovacco`);
  assert.ok(clc.vicini.some((v) => v.id === "gsd"));
  for (const t of dataset.taxa) for (const v of t.vicini) assert.ok(by.get(v.id).animali > 1 || by.get(v.id).gruppo !== "villaggio", `${t.id}: parente con un solo cane di villaggio (${v.id})`);
  for (const t of dataset.taxa) if (t.posizione_incerta) assert.ok(t.posizione_motivo, `${t.id}: incerta senza motivo`);
  assert.equal(by.get("labrador").testi.it.formed.includes("non è documentato"), true);
  // distanze complete e mappa parlano delle stesse voci
  const meta = JSON.parse(readFileSync(resolve(APP_ROOT, "public/distanze.json"), "utf8"));
  assert.equal(meta.voci.length, 383);
});

// Quanto la mappa rispetta le distanze nel DNA di ogni voce da TUTTE le altre, ricalcolato qui senza usare lo script della mappa.
// Atteso = distanza tipica in mappa delle coppie con la stessa distanza nel DNA (curva crescente, una fra cani e una lupo-cane).
function placement() {
  const meta = JSON.parse(readFileSync(resolve(APP_ROOT, "public/distanze.json"), "utf8")), ids = meta.voci, n = ids.length;
  const buf = readFileSync(resolve(APP_ROOT, "public/distanze.bin")), T = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0, k = 0; i < n; i++) for (let j = i + 1; j < n; j++, k++) T[i][j] = T[j][i] = buf.readUInt16LE(2 * k) / meta.scala;
  const taxa = ids.map((id) => dataset.taxa.find((t) => t.id === id)), dog = taxa.map((t) => t.gruppo !== "selvatico");
  const D = taxa.map((a) => Float64Array.from(taxa, (b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)));
  let sum = 0, m = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (dog[i] && dog[j]) { sum += D[i][j]; m++; }
  const mean = sum / m, L = (i, j) => Math.log(D[i][j] / mean + 0.1), F = Array.from({ length: n }, () => new Float64Array(n));
  for (const same of [true, false]) {
    const pairs = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if ((dog[i] || dog[j]) && (dog[i] === dog[j]) === same) pairs.push([i, j]);
    pairs.sort((a, b) => T[a[0]][a[1]] - T[b[0]][b[1]]);
    const blocks = [];
    for (const [i, j] of pairs) {
      blocks.push([L(i, j), 1]);
      while (blocks.length > 1 && blocks.at(-2)[0] > blocks.at(-1)[0]) { const [v, w] = blocks.pop(), p = blocks.at(-1); p[0] = (p[0] * p[1] + v * w) / (p[1] + w); p[1] += w; }
    }
    let k = 0;
    for (const [v, w] of blocks) for (let e = 0; e < w; e++, k++) { const [i, j] = pairs[k]; F[i][j] = F[j][i] = v; }
  }
  const error = new Map(ids.map((id, i) => {
    const o = ids.map((_, j) => j).filter((j) => j !== i && dog[j]).sort((a, b) => T[i][a] - T[i][b]);
    const parts = dog[i] ? [o.slice(0, 5), o.slice(5, 50), o.slice(50), ids.map((_, j) => j).filter((j) => !dog[j])] : [o.slice(0, 50), o.slice(50)];
    return [id, Math.sqrt(parts.reduce((s, c) => s + c.reduce((q, j) => q + (L(i, j) - F[i][j]) ** 2, 0) / c.length, 0) / parts.length)];
  }));
  return { ids, error, D, T, F, mean, dog };
}

test("Ogni voce al suo posto: distanze in mappa e distanze nel DNA da tutte le altre", () => {
  const { ids, error, D, T, dog } = placement(), all = [...error.values()].sort((a, b) => a - b), median = all[all.length >> 1];
  const at = (a, b) => D[ids.indexOf(a)][ids.indexOf(b)];
  assert.ok(median < .35, `scarto mediano ${median.toFixed(3)}`);
  for (const [id, e] of error) assert.ok(e < 2 * median, `${id} fuori posto: scarto ${e.toFixed(2)}, mediana ${median.toFixed(2)}`);
  // Voci fuori posto, con il criterio della revisione indipendente: nessuna oltre alle tre note (Toller: dipende da un pareggio nel quinto parente).
  const order = (row, ok) => ids.map((_, j) => j).filter(ok).sort((a, b) => row[a] - row[b]);
  const animals = new Map(dataset.taxa.map((t) => [t.id, t.animali])), wrong = [];
  ids.forEach((id, i) => {
    const first = (j) => (!dog[i] && dog[j] ? 100 : 0), t = T[i].map((v, j) => v + first(j));
    const dna = order(t, (j) => j !== i), map = order(D[i], (j) => j !== i), rel = dna.filter((j) => animals.get(ids[j]) > 1).slice(0, 5);
    const kept = rel.filter((j) => map.indexOf(j) < 10).length, strangers = map.slice(0, 10).filter((j) => dna.indexOf(j) >= 100).length;
    if (rel.slice(0, 2).some((j) => t[j] < 1.3 && map.indexOf(j) >= 15) || kept <= 1 || strangers >= 4) wrong.push(id);
  });
  assert.deepEqual(wrong.sort(), ["fila-sao-miguel", "toller", "villaggio-costa-rica"]);
  // Gli incroci cane-lupo: fra i parenti stretti dei Pastori tedeschi e dalla parte dei lupi, senza starci in mezzo.
  for (const id of ["clc", "saarloos"]) {
    assert.ok(at(id, "gsd") < at(id, "labrador") / 2, `${id}: Pastore tedesco a ${at(id, "gsd").toFixed(1)}`);
    for (const w of ids.filter((x) => x.startsWith("lupo-") && x !== "lupo-italiano")) assert.ok(at(id, "gsd") < at(id, w), `${id}: più vicino a ${w} che al Pastore tedesco`);
  }
});

test("Immagini antiche e leggende: solo nella scheda, con fonti, mai come legami", () => {
  const all = dataset.taxa.flatMap((t) => t.tradizioni ?? []);
  assert.equal(all.length, 21);
  for (const x of all) {
    for (const k of ["cosa", "quando", "testo"]) assert.ok(x[k].it && x[k].en);
    assert.ok(x.fonti.length && x.fonti.every((f) => dataset.fonti[f]), x.cosa.it);
  }
});

test("2.0: funzioni con nome breve e gruppo, testi storici in inglese, tabella degli incroci", async () => {
  const { readFileSync, statSync } = await import("node:fs");
  const at = (p) => new URL(`../${p}`, import.meta.url);
  for (const c of dataset.functional_matrix.categories) assert.ok(c.short_it && c.short_en && c.group_id, c.id);
  const en = JSON.parse(readFileSync(at("src/data/generated/traduzioni-en.json"), "utf8"));
  const missing = dataset.functional_matrix.cells.filter((c) => c.note && /[a-z]{3}/i.test(c.note) && !en[c.note]);
  assert.equal(missing.length, 0, `Note senza inglese: ${missing.length} (node scripts/traduci.mjs)`);
  const meta = JSON.parse(readFileSync(at("public/incroci.json"), "utf8"));
  assert.ok(Object.keys(meta).length > 0 && statSync(at("public/incroci.bin")).size > 0);
  assert.ok(!/\bCANIS\b/.test(JSON.stringify(dataset.taxa)), "Nel testo resta il vecchio nome CANIS");
});

test("Parenti nel DNA: per un lupo prima i lupi, per tutti l'ordine delle distanze", () => {
  const by = new Map(dataset.taxa.map((t) => [t.id, t]));
  const meta = JSON.parse(readFileSync(resolve(APP_ROOT, "public/distanze.json"), "utf8"));
  const raw = readFileSync(resolve(APP_ROOT, "public/distanze.bin")), n = meta.voci.length, rank = new Map(meta.voci.map((id, i) => [id, i]));
  const dna = (a, b) => { const x = rank.get(a), y = rank.get(b), i = Math.min(x, y), j = Math.max(x, y); return raw.readUInt16LE(2 * (i * n - (i * (i + 1)) / 2 + (j - i - 1))) / meta.scala; };
  const wolf = (id) => by.get(id).gruppo === "selvatico";
  for (const id of meta.voci) {
    const shown = by.get(id).vicini.map((v) => v.id);
    assert.equal(new Set(shown).size, 5, `${id}: servono cinque parenti diversi`);
    // distanze lupo-lupo e lupo-cane vengono da due misure: nessun elenco può mescolarle
    for (const v of shown) assert.equal(wolf(v), wolf(id), `${id}: fra i parenti c'è ${v}`);
    shown.forEach((v, i) => assert.ok(!i || dna(id, v) >= dna(id, shown[i - 1]), `${id}: parenti non in ordine`));
    const far = Math.max(...shown.map((v) => dna(id, v))), alone = (o) => by.get(o).animali < 2, { it, en } = by.get(id).testi;
    for (const o of meta.voci) if (o !== id && !shown.includes(o) && wolf(o) === wolf(id) && dna(id, o) < far) {
      assert.ok(alone(o) && by.get(o).gruppo === "villaggio", `${id}: manca ${o}, più vicino di uno dei parenti mostrati`);
    }
    // la scheda nomina ogni cane di villaggio lasciato fuori dai primi cinque
    for (const o of meta.voci.filter((o) => o !== id && wolf(o) === wolf(id)).sort((a, b) => dna(id, a) - dna(id, b)).slice(0, 5)) if (!shown.includes(o)) assert.ok(it.note.includes(by.get(o).nome.split(": ")[1]) && en.note.includes(by.get(o).nome_en.split(": ")[1]), `${id}: la scheda non dice che manca ${o}`);
    if (shown.slice(0, 3).some(alone) && by.get(id).gruppo !== "villaggio") assert.ok(it.note.includes("Un solo cane analizzato per") && en.note.includes("Only one dog was analysed for"), `${id}: non dice che un parente ha un solo cane`);
  }
  assert.equal(by.get("irish-setter").vicini[0].id, "irish-red-white");
  assert.ok(by.get("lupo-appenninico").vicini.some((v) => v.id === "lupo-iberico"));
});

test("«Documentato»: la fonte non è più vecchia della razza", () => {
  const by = new Map(dataset.taxa.map((t) => [t.id, t]));
  for (const r of dataset.relations) {
    const t = by.get(r.target_id);
    if (!["certo", "documentato-storicamente"].includes(r.certainty) || !/^(Razza creata|Razza moderna: l'anno)/.test(t?.testi.it.formed ?? "")) continue;
    const year = t.ancora_3_standard_moderno?.anno_ce;
    assert.ok(year == null || r.fonti.some((f) => dataset.fonti[f].anno >= year), `${r.id}: ${r.source_id} → ${r.target_id}`);
  }
});

test("Genetica 2027-01-02: voci unite, legami dei canidi selvatici, consanguineità", () => {
  const by = new Map(dataset.taxa.map((t) => [t.id, t])), merged = Object.entries(dataset.voci_unite);
  assert.equal(merged.length, 9);
  for (const [id, v] of merged) {
    assert.ok(!by.has(id) && v.motivo && v.voci.length, id);
    for (const x of v.voci) assert.ok(by.get(x)?.altri_nomi.includes(v.nome), `${x}: cercando «${v.nome}» non si trova`);
  }
  // nessun lupo di oggi e nessuno sciacallo resta senza legami
  for (const t of dataset.taxa) if (t.gruppo === "selvatico" && t.categoria === "selvatico") assert.ok(dataset.edges.some((e) => e.a === t.id || e.b === t.id), `${t.id}: nessun legame`);
  // se la scheda mostra misure, non può dire che il DNA manca
  for (const t of dataset.taxa) if (t.plink) assert.ok(!/non abbiamo (il suo|un campione)|nessun DNA/i.test(t.testi.it.note), `${t.id}: misure e «nessun DNA»`);
  for (const t of dataset.taxa) if (t.plink?.n_campioni === 1) assert.equal(t.inbreeding_F, null, `${t.id}: consanguineità da un solo animale`);
  assert.equal(by.get("cane-paratore").inbreeding_F, .081);
});

test("Selezione: vince la voce più vicina al puntatore, a pari distanza quella davanti", async () => {
  const { pickNearest } = await import("../src/components/canis/pick.ts");
  const at = (id, x, depth) => ({ id, x, y: 0, depth, reach: 20 });
  assert.equal(pickNearest([at("davanti", 15, 10), at("sotto il puntatore", 2, 90)], 0, 0).id, "sotto il puntatore");
  assert.equal(pickNearest([at("dietro", 0, 90), at("davanti", 2, 10)], 0, 0).id, "davanti");
  assert.equal(pickNearest([at("lontana", 21, 10)], 0, 0), null);
});

test("Ricerca: nomi comuni, accenti e trattini", async () => {
  const { searchRank } = await import("../src/data/search.ts");
  const find = (q) => dataset.taxa.filter((t) => searchRank(t, q, "", "") !== null).map((t) => t.id);
  for (const [q, id] of Object.entries({ epagneul: "brittany", "epagneul breton": "brittany", ariegeois: "ariegeois", sarplaninac: "sarplaninac", cuvac: "slovak-cuvac", lowchen: "lowchen", "galgo espanol": "galgo", "akita inu": "akita", "levriero afghano": "afghan", "pastore scozzese": "rough-collie", sheltie: "sheltie", westie: "westie", aussie: "aussie", amstaff: "amstaff", caniche: "poodle", "shih-tzu": "shih-tzu", pincher: "mini-pinscher", "pastore australiano": "aussie", pinarbasi: "cane-pinarbasi" }))
    assert.ok(find(q).includes(id), `«${q}» non trova ${id}`);
  assert.equal(find("dna").length, 0);
});

test("Varietà: ogni giudizio della scheda ha la sua parola breve", () => {
  const source = readFileSync(resolve(APP_ROOT, "src/data/dataset.ts"), "utf8");
  for (const t of dataset.taxa) {
    const note = t.testi.it.divNote;
    if (!note || note.startsWith("È una stima nostra")) continue;
    assert.ok([...source.matchAll(/^ {2}\["([^"]+)", "/gm)].some(([, start]) => note.startsWith(start)), `${t.id}: ${note}`);
  }
});
