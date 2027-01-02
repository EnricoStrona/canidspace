// build-dataset.mjs — Primo passo del dataset di CanidSpace 2.0 leggendo ESCLUSIVAMENTE IN SOLA LETTURA da ../ricerca/
// (ZERO dipendenza da versione-1.16, così CI/GitHub Pages funziona in autonomia).
//
// Sorgenti primarie in ../ricerca/:
//   - flusso1-genetica/spazio-riferimento-v1.0.json (spazio congelato canis-space-v1.0-parker2017-canfam31, 177 pop.)
//   - flusso1-genetica/proiezione-spatola-2022-su-v1.0.json (24 pop. Spatola 2022 proiettate ortogonalmente su v1.0)
//   - catalogo-master-v2.json (399 taxa viventi)
//   - schede-storiche-lotto2{a,b,c}-*.json (168 schede storiche complete a 3 ancore)
//   - predecessori-storici.json (36 predecessori storico-funzionali condivisi con testimonianze e gradi di certezza)
//   - dati-filogenetici/{mappa-filogenetica-razze,cladi-parker-2017,lignaggi-dutrow-2022}.json
//   - popolazioni-funzionali-ancestrali.json (15 popolazioni ancestrali)
//   - cronologia-epoche.json (11 epoche + 26 tappe)
//   - catalogo-fonti.json (86 fonti)
//   - opzionali Flusso 3: entita-fantasma.json, matrice-funzionale.json (auto-ingeriti se presenti)
//
// Uso: node scripts/build-dataset.mjs
import { RICERCA } from "./percorsi.mjs";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_ROOT = resolve(__dirname, "..");
const RICERCA_DIR = RICERCA;

function readJson(relPath) {
  return JSON.parse(readFileSync(resolve(RICERCA_DIR, relPath), "utf8"));
}

function readOptionalJson(relPath) {
  const full = resolve(RICERCA_DIR, relPath);
  if (!existsSync(full)) return null;
  return JSON.parse(readFileSync(full, "utf8"));
}

function hashString(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── 1. Carica i file source-of-truth da ricerca/ (SOLA LETTURA) ────────────
const masterFile = readJson("catalogo-master-v2.json");
const catalogoFonti = readJson("catalogo-fonti.json");
const cronologia = readJson("cronologia-epoche.json");
const parkerFile = readJson("dati-filogenetici/cladi-parker-2017.json");
const dutrowFile = readJson("dati-filogenetici/lignaggi-dutrow-2022.json");
const mappaF = readJson("dati-filogenetici/mappa-filogenetica-razze.json");
const ancestralFile = readJson("popolazioni-funzionali-ancestrali.json");
const predecessoriFile = readJson("predecessori-storici.json");
const spazioV1File = readJson("flusso1-genetica/spazio-riferimento-v1.0.json");
const spatolaV1File = readJson("flusso1-genetica/proiezione-spatola-2022-su-v1.0.json");

const lotto2Files = [
  readOptionalJson("schede-storiche-lotto2a-caccia.json"),
  readOptionalJson("schede-storiche-lotto2b-pastori-spitz.json"),
  readOptionalJson("schede-storiche-lotto2c-molossi-terrier-levrieri-toy.json"),
].filter(Boolean);

const optionalGhostFile = readOptionalJson("entita-fantasma.json");
const optionalMatrixFile = readOptionalJson("matrice-funzionale.json");

const SPACE_VERSION = spazioV1File.spazio_id ?? "canis-space-v1.0-parker2017-canfam31";

// Indicizza spazio v1.0 per FID
const spazioByFid = new Map(spazioV1File.popolazioni_riferimento.map((p) => [p.fid, p]));

// Indicizza proiezione Spatola 2022 per canis_id_collegato (può avere più popolazioni per un macro-nodo villaggio)
const spatolaByCanisId = new Map();
for (const p of spatolaV1File.popolazioni_extra) {
  if (!p.canis_id_collegato) continue;
  if (!spatolaByCanisId.has(p.canis_id_collegato)) spatolaByCanisId.set(p.canis_id_collegato, []);
  spatolaByCanisId.get(p.canis_id_collegato).push(p);
}

// Indicizza lotto 2 (168 schede storiche complete) per id
const lotto2ById = new Map();
for (const lf of lotto2Files) {
  for (const s of lf.schede ?? []) {
    lotto2ById.set(s.id, s);
  }
}

// Valori F da Talenti et al. 2018 (Tabella 2) + Vasiliadis 2020
const KNOWN_F = {
  bergamasco: 0.22,
  bolognese: 0.147,
  bracco: 0.139,
  "cane-corso": 0.139,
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
  dalmata: 0.18,
};

const NO_AUTO_LINK = new Set(["fonnese"]);

const PARKER_TO_DUTROW = {
  selvatico: "lupo-radice",
  paleogenomico: "paleogenomico",
  villaggio: "villaggio",
  "villaggio-australasia": "dingo",
  "basale-indipendente": "african-middle-eastern",
  "ibrido-recente": "herder",
  "asian-spitz": "asian-spitz",
  "asian-toy": "asian-spitz",
  "nordic-spitz": "sled-dog",
  "small-spitz": "sled-dog",
  "toy-spitz": "pointer-spaniel",
  schnauzer: "terrier",
  hungarian: "herder",
  poodle: "retriever",
  "american-toy": "terrier",
  "american-terrier": "terrier",
  pinscher: "terrier",
  terrier: "terrier",
  "new-world": "herder",
  mediterranean: "african-middle-eastern",
  "scent-hound": "scent-hound",
  spaniel: "pointer-spaniel",
  retriever: "retriever",
  "pointer-setter": "pointer-spaniel",
  "continental-herder": "herder",
  "uk-rural": "herder",
  drover: "herder",
  alpine: "herder",
  "european-mastiff": "herder",
};

const DUTROW_COLORS = {
  "lupo-radice": "#8e9ab0",
  paleogenomico: "#96b8c8",
  villaggio: "#c4ad6e",
  dingo: "#d89c54",
  "asian-spitz": "#d4b276",
  "sled-dog": "#7db4d0",
  "african-middle-eastern": "#d68c72",
  sighthound: "#e29a86",
  herder: "#8eb276",
  "scent-hound": "#cf8656",
  terrier: "#e09ca0",
  retriever: "#66aea4",
  "pointer-spaniel": "#9e98c8",
};

const PARKER_COLORS = {
  selvatico: "#8e9ab0",
  paleogenomico: "#96b8c8",
  villaggio: "#c4ad6e",
  "villaggio-australasia": "#d89c54",
  "basale-indipendente": "#d6a96c",
  "ibrido-recente": "#c87fa4",
  "asian-spitz": "#d4b276",
  "asian-toy": "#c8a484",
  "nordic-spitz": "#7db4d0",
  "small-spitz": "#92c4d8",
  "toy-spitz": "#b4a6cc",
  schnauzer: "#8ea8a0",
  hungarian: "#a8b478",
  poodle: "#5fa8a8",
  "american-toy": "#d296a8",
  "american-terrier": "#db8e92",
  pinscher: "#b88476",
  terrier: "#e09ca0",
  "new-world": "#84b072",
  mediterranean: "#d68a6a",
  "scent-hound": "#cf8656",
  spaniel: "#889cc8",
  retriever: "#66aea4",
  "pointer-setter": "#9e98c8",
  "continental-herder": "#72a67a",
  "uk-rural": "#a8ba72",
  drover: "#a47a6c",
  alpine: "#7e96ae",
  "european-mastiff": "#b0827a",
};

const ANCESTRAL_COLORS = {
  "pop-lupo-selvatico": "#8e9ab0",
  "pop-villaggio-pre-razza": "#c9b370",
  "pop-artico-slitta": "#7ab6d6",
  "pop-est-asia-tibet": "#d8aa6e",
  "pop-precolombiana-introgredita": "#d28ca4",
  "pop-levrieri-mediterranei-afrolevantini": "#e2967c",
  "pop-guardiani-transumanza-mediterranea": "#c98664",
  "pop-stock-agrario-pastori-continentali": "#82b274",
  "pop-rurale-britannico-pastori-levrieri": "#a8be72",
  "pop-segugi-pista-europei": "#d08656",
  "pop-terrier-tana-britannici": "#e2989e",
  "pop-acqua-riporto-nordatlantico": "#62b0a6",
  "pop-ferma-cerca-europei": "#9c94cc",
  "pop-molossi-bovari-europei": "#b48278",
  "pop-compagnia-corti-europee": "#b2a2cc",
};

// ── 2. Tassonomie Dutrow 2022 e Parker 2017 ────────────────────────────────
const lignaggiDutrow = {
  "lupo-radice": {
    id: "lupo-radice",
    nome: "Canis lupus / Selvatici",
    tratti_funzionali: "Canidi selvatici (lupo grigio e sciacallo dorato): radice ancestrale ed outgroup.",
    color: DUTROW_COLORS["lupo-radice"],
  },
  paleogenomico: {
    id: "paleogenomico",
    nome: "Nodi paleogenomici e fossili",
    tratti_funzionali: "Outgroup (Aenocyon dirus), serie fossile Canis e cani antichi datati al radiocarbonio/aDNA (17,4–4,8 ka).",
    color: DUTROW_COLORS.paleogenomico,
  },
  villaggio: {
    id: "villaggio",
    nome: "Cani di villaggio",
    tratti_funzionali: "Popolazioni libere pre-razza ad alta eterozigosi da cui si sono irradiati i lignaggi domestici.",
    color: DUTROW_COLORS.villaggio,
  },
};
const lignaggiDutrowOrder = ["lupo-radice", "paleogenomico", "villaggio"];
for (const l of dutrowFile.lignaggi_ufficiali_10) {
  lignaggiDutrow[l.id] = {
    id: l.id,
    nome: l.nome,
    tratti_funzionali: l.tratti_funzionali,
    color: DUTROW_COLORS[l.id] ?? "#a8a49c",
  };
  lignaggiDutrowOrder.push(l.id);
}

const cladiParker = {
  selvatico: {
    id: "selvatico",
    nome: "Selvatici (Canis lupus / aureus)",
    macro_area: "Eurasia / Nord America",
    nota_filogenetica: "Radice selvatica articolata in linee basali pre-AD, Clade A orientale, Clade B sud-ovest, Nord America e sciacallo dorato.",
    color: PARKER_COLORS.selvatico,
  },
  paleogenomico: {
    id: "paleogenomico",
    nome: "Paleogenomica e fossili",
    macro_area: "Plio-Pleistocene / Olocene",
    nota_filogenetica: "Campioni antichi di riferimento (Erralla, Pınarbaşı, Bonn-Oberkassel, Bàsura, Kesslerloch, Zhokhov, Newgrange) e serie fossile.",
    color: PARKER_COLORS.paleogenomico,
  },
  villaggio: {
    id: "villaggio",
    nome: "Cani di villaggio",
    macro_area: "Globale (pre-razza)",
    nota_filogenetica: "Popolazioni libere free-breeding ad alta diversità interna (include 26 popolazioni regionali Dog10K).",
    color: PARKER_COLORS.villaggio,
  },
  "villaggio-australasia": {
    id: "villaggio-australasia",
    nome: "Australasia (Dingo / NGSD)",
    macro_area: "Australia / Nuova Guinea",
    nota_filogenetica: "Uno dei 5 lignaggi olocenici (11 ka), il più divergente entro Canis familiaris.",
    color: PARKER_COLORS["villaggio-australasia"],
  },
  "basale-indipendente": {
    id: "basale-indipendente",
    nome: "Rami indipendenti / Basali",
    macro_area: "Africa / Levante / Italia",
    nota_filogenetica: "Basenji, Cane di Canaan e Piccolo Levriero Italiano (fuori dai 23 cladi multi-razza di Parker 2017).",
    color: PARKER_COLORS["basale-indipendente"],
  },
  "ibrido-recente": {
    id: "ibrido-recente",
    nome: "Ibridi recenti e designer crosses",
    macro_area: "XX secolo",
    nota_filogenetica: "Popolazioni nate da incroci mirati recenti tra rami lontani (Saarloos, CLC, American Wolfdog, Labradoodle).",
    color: PARKER_COLORS["ibrido-recente"],
  },
};
const cladiParkerOrder = [
  "selvatico",
  "paleogenomico",
  "villaggio",
  "villaggio-australasia",
  "basale-indipendente",
  "ibrido-recente",
];
for (const c of parkerFile.cladi_ufficiali_23) {
  cladiParker[c.id] = {
    id: c.id,
    nome: c.nome,
    macro_area: c.macro_area,
    nota_filogenetica: c.nota_filogenetica,
    color: PARKER_COLORS[c.id] ?? "#a8a49c",
  };
  cladiParkerOrder.push(c.id);
}

// ── 3. Merge in sola lettura delle 168 schede storiche Lotto 2 ─────────────
function enrichMasterVoce(v) {
  const l2 = lotto2ById.get(v.id);
  if (!l2 || v.livello_approfondimento_storico === "completo-3-ancore") return v;

  const mergedFonti = [...new Set([...(v.fonti ?? []), ...(l2.fonti ?? [])])];
  return {
    ...v,
    nome_it: l2.nome_it || v.nome_it,
    clade_parker_2017: l2.clade_parker_2017 || v.clade_parker_2017,
    status_cinofilo: l2.status_cinofilo || v.status_cinofilo,
    certezza_continuita: l2.certezza_continuita || v.certezza_continuita,
    livello_approfondimento_storico: "completo-3-ancore",
    lignaggio_dutrow_2022: l2.lignaggio_dutrow_2022 ?? v.lignaggio_dutrow_2022,
    lignaggio_olocenico: l2.lignaggio_olocenico ?? v.lignaggio_olocenico,
    popolazione_funzionale_origine: l2.popolazione_funzionale_origine ?? v.popolazione_funzionale_origine,
    ampiezza_vs_popolazione_origine: l2.ampiezza_vs_popolazione_origine ?? v.ampiezza_vs_popolazione_origine,
    indice_ampiezza_fenotipica: l2.indice_ampiezza_fenotipica ?? v.indice_ampiezza_fenotipica,
    indagine_storica_origine: l2.indagine_storica_origine ?? v.indagine_storica_origine,
    fonti: mergedFonti,
    timeline: {
      epoca_primaria: l2.epoca_timeline_primaria,
      anno_principale: l2.anno_timeline_principale,
      ancora_1_lignaggio: l2.ancora_1_lignaggio ?? null,
      ancora_2_tipo_storico: l2.ancora_2_tipo_storico
        ? {
            anno_ce_approx: l2.ancora_2_tipo_storico.anno_ce_approx,
            etichetta: l2.ancora_2_tipo_storico.etichetta,
            continuita_genetica_provata: Boolean(l2.ancora_2_tipo_storico.continuita_genetica_provata),
            nota: l2.ancora_2_tipo_storico.nota ?? null,
          }
        : null,
      ancora_3_standard_moderno: l2.ancora_3_standard_moderno
        ? {
            anno_ce: l2.ancora_3_standard_moderno.anno_ce_approx ?? l2.ancora_3_standard_moderno.anno_ce,
            etichetta: l2.ancora_3_standard_moderno.etichetta,
            ente_o_evento: l2.ancora_3_standard_moderno.nota ?? l2.ancora_3_standard_moderno.ente_o_evento ?? "",
          }
        : null,
      anno_standard_verificato: Boolean(l2.anno_standard_verificato),
    },
  };
}

const enrichedVoci = masterFile.voci.map(enrichMasterVoce);

// ── 4. Coordinate 3D: separazione rigorosa Livello A (calcolate) / B (interpolate) / C (grafiche) ──
const calculatedPosById = new Map();
const calculatedSourceById = new Map();
const spatolaMergedById = new Map();
const calculatedByClade = new Map();

// 4a. 170 taxa Parker 2017 (spazio-riferimento-v1.0.json)
for (const v of enrichedVoci) {
  if (v.coordinate_3d_stato === "calcolate-da-plink-parker-2017" && v.genetica_reale_parker_2017) {
    const spRec = spazioByFid.get(v.genetica_reale_parker_2017.fid_primario);
    const xyz = spRec?.xyz_3d ?? v.genetica_reale_parker_2017.xyz_3d;
    calculatedPosById.set(v.id, [xyz[0], xyz[1], xyz[2]]);
    calculatedSourceById.set(v.id, "parker-2017");
    if (!calculatedByClade.has(v.clade_parker_2017)) calculatedByClade.set(v.clade_parker_2017, []);
    calculatedByClade.get(v.clade_parker_2017).push([xyz[0], xyz[1], xyz[2]]);
  }
}

// 4b. 12 taxa extra Spatola 2022 proiettati ortogonalmente su canis-space-v1.0 (43.118 SNP, r > 0.9998)
for (const v of enrichedVoci) {
  if (calculatedPosById.has(v.id)) continue;
  const spList = spatolaByCanisId.get(v.id);
  if (!spList || spList.length === 0) continue;

  const totalN = spList.reduce((s, p) => s + (p.n_campioni || 1), 0);
  const wx = spList.reduce((s, p) => s + p.xyz_3d[0] * (p.n_campioni || 1), 0) / totalN;
  const wy = spList.reduce((s, p) => s + p.xyz_3d[1] * (p.n_campioni || 1), 0) / totalN;
  const wz = spList.reduce((s, p) => s + p.xyz_3d[2] * (p.n_campioni || 1), 0) / totalN;
  const primary = [...spList].sort((a, b) => (b.n_campioni || 0) - (a.n_campioni || 0))[0];

  const xyz = [Number(wx.toFixed(3)), Number(wy.toFixed(3)), Number(wz.toFixed(3))];
  calculatedPosById.set(v.id, xyz);
  calculatedSourceById.set(v.id, "spatola-2022");
  spatolaMergedById.set(v.id, {
    fids: spList.map((p) => p.fid),
    primary,
    totalN,
    xyz,
  });
  if (!calculatedByClade.has(v.clade_parker_2017)) calculatedByClade.set(v.clade_parker_2017, []);
  calculatedByClade.get(v.clade_parker_2017).push(xyz);
}

// 4c. Baricentri reali di clade sui 182 taxa calcolati
const cladeRealCentroid = new Map();
for (const [clade, list] of calculatedByClade.entries()) {
  const cx = list.reduce((s, p) => s + p[0], 0) / list.length;
  const cy = list.reduce((s, p) => s + p[1], 0) / list.length;
  const cz = list.reduce((s, p) => s + p[2], 0) / list.length;
  cladeRealCentroid.set(clade, [cx, cy, cz]);
}

const wolfCenter = cladeRealCentroid.get("selvatico") ?? [22, 4, 0];
const asianCenter = cladeRealCentroid.get("asian-spitz") ?? [30, 8, -4];
const basaleCenter = cladeRealCentroid.get("basale-indipendente") ?? [18, 4, 14];
if (!cladeRealCentroid.has("villaggio")) {
  cladeRealCentroid.set("villaggio", [
    (wolfCenter[0] + basaleCenter[0]) * 0.5,
    (wolfCenter[1] + basaleCenter[1]) * 0.5 + 3,
    (wolfCenter[2] + basaleCenter[2]) * 0.5,
  ]);
}
if (!cladeRealCentroid.has("villaggio-australasia")) {
  cladeRealCentroid.set("villaggio-australasia", [asianCenter[0] + 10, asianCenter[1] + 8, asianCenter[2] - 8]);
}
if (!cladeRealCentroid.has("ibrido-recente")) {
  const gsdP = calculatedPosById.get("gsd") ?? [-6, 0, 8];
  cladeRealCentroid.set("ibrido-recente", [
    (gsdP[0] + wolfCenter[0]) * 0.5,
    (gsdP[1] + wolfCenter[1]) * 0.5,
    (gsdP[2] + wolfCenter[2]) * 0.5,
  ]);
}

// 4d. Costruisci coordinate scientifiche (Livello A/B) e grafiche (Livello C) SEPARATE
const scientificById = new Map();
const graphicalPos = new Map();
const graphicalMeta = new Map();

for (const [id, xyz] of calculatedPosById.entries()) {
  const src = calculatedSourceById.get(id);
  const spMerged = spatolaMergedById.get(id);
  scientificById.set(id, {
    kind: "calculated",
    space_version: SPACE_VERSION,
    xyz: [Number(xyz[0].toFixed(3)), Number(xyz[1].toFixed(3)), Number(xyz[2].toFixed(3))],
    method:
      src === "spatola-2022"
        ? `proiezione_ortogonale_spatola2022_su_${SPACE_VERSION} (${spMerged.fids.join("+")}, n=${spMerged.totalN}, 43.118 SNP, r>0.9998)`
        : `base_riferimento_${SPACE_VERSION} (48.777 SNP autosomici Cosine-PCA)`,
    references: src === "spatola-2022" ? ["parker-2017", "spatola-2023"] : ["parker-2017"],
    uncertainty_note:
      src === "spatola-2022"
        ? "Calibrazione su 156 FID condivisi: RMSE 3D = 0.517 u (scala ±50)."
        : null,
  });
  graphicalPos.set(id, [...xyz]);
  graphicalMeta.set(id, {
    transform_kind: "identity-scientific",
    transform_note: "Identica alle coordinate scientifiche congelate (nessuno spostamento grafico).",
    reversible: true,
    alters_distances: false,
  });
}

const nonCalcByClade = new Map();
for (const v of enrichedVoci) {
  if (calculatedPosById.has(v.id)) continue;
  if (!nonCalcByClade.has(v.clade_parker_2017)) nonCalcByClade.set(v.clade_parker_2017, []);
  nonCalcByClade.get(v.clade_parker_2017).push(v);
}

for (const v of enrichedVoci) {
  if (calculatedPosById.has(v.id)) continue;

  const calcBridges = (v.ponti_filogenetici ?? [])
    .map((pid) => calculatedPosById.get(pid))
    .filter(Boolean);

  const cladeC = cladeRealCentroid.get(v.clade_parker_2017) ?? [0, 0, 0];
  const rand = mulberry32(hashString(v.id));

  let anchor;
  let hasMethodologicalInterpolation = false;
  let interpMethod = "";

  if (v.id === "lupo-italiano" && calculatedPosById.has("gsd")) {
    const g = calculatedPosById.get("gsd");
    anchor = [g[0] + 1.8, g[1] + 1.1, g[2] - 1.4];
    hasMethodologicalInterpolation = true;
    interpMethod = "Interpolazione da letteratura genomica Talenti 2018 (ancorata a GSD, F=0.478).";
  } else if (v.id === "fonnese" && calculatedPosById.has("gsd")) {
    const g = calculatedPosById.get("gsd");
    const m = cladeRealCentroid.get("mediterranean") ?? [10, 0, 12];
    anchor = [g[0] * 0.72 + m[0] * 0.28, g[1] * 0.72 + m[1] * 0.28 + 2.5, g[2] * 0.72 + m[2] * 0.28];
    hasMethodologicalInterpolation = true;
    interpMethod = "Interpolazione da Talenti 2018 / Dreger 2016 (isolato sardo con ponte verso GSD).";
  } else if (v.id === "segugio-raso" && calculatedPosById.has("segugio-forte")) {
    const sf = calculatedPosById.get("segugio-forte");
    anchor = [sf[0] + 1.5, sf[1] - 0.8, sf[2] + 1.1];
    hasMethodologicalInterpolation = true;
    interpMethod = "Interpolazione da Talenti 2018 (varietà sorella di Segugio Italiano a pelo forte).";
  } else if (v.id === "landseer" && calculatedPosById.has("terranova")) {
    const t = calculatedPosById.get("terranova");
    anchor = [t[0] + 1.9, t[1] + 1.1, t[2] - 1.2];
    hasMethodologicalInterpolation = true;
    interpMethod = "Interpolazione da popolazione sorella Terranova (stesso pool fondatore nordatlantico).";
  } else if (v.id === "cane-lupo-cecoslovacco" && calculatedPosById.has("gsd") && calculatedPosById.has("lupo-euroasiatico")) {
    const g = calculatedPosById.get("gsd");
    const w = calculatedPosById.get("lupo-euroasiatico");
    anchor = [g[0] * 0.56 + w[0] * 0.44, g[1] * 0.56 + w[1] * 0.44 + 2.0, g[2] * 0.56 + w[2] * 0.44];
    hasMethodologicalInterpolation = true;
    interpMethod = "Interpolazione documentata da genealogia ibrida GSD × Lupo dei Carpazi (1955).";
  } else if (v.id === "saarloos" && calculatedPosById.has("gsd") && calculatedPosById.has("lupo-euroasiatico")) {
    const g = calculatedPosById.get("gsd");
    const w = calculatedPosById.get("lupo-euroasiatico");
    anchor = [g[0] * 0.62 + w[0] * 0.38, g[1] * 0.62 + w[1] * 0.38 - 2.2, g[2] * 0.62 + w[2] * 0.38];
    hasMethodologicalInterpolation = true;
    interpMethod = "Interpolazione documentata da genealogia ibrida GSD × Lupo euroasiatico (1935).";
  } else if (v.id === "labradoodle" && calculatedPosById.has("labrador") && calculatedPosById.has("poodle")) {
    const l = calculatedPosById.get("labrador");
    const p = calculatedPosById.get("poodle");
    anchor = [(l[0] + p[0]) * 0.5, (l[1] + p[1]) * 0.5, (l[2] + p[2]) * 0.5 + 1.8];
    hasMethodologicalInterpolation = true;
    interpMethod = "Interpolazione documentata da incrocio F1/multigen Labrador × Barbone (1988).";
  } else if (calcBridges.length > 0) {
    const bx = calcBridges.reduce((s, p) => s + p[0], 0) / calcBridges.length;
    const by = calcBridges.reduce((s, p) => s + p[1], 0) / calcBridges.length;
    const bz = calcBridges.reduce((s, p) => s + p[2], 0) / calcBridges.length;
    anchor = [bx * 0.7 + cladeC[0] * 0.3, by * 0.7 + cladeC[1] * 0.3, bz * 0.7 + cladeC[2] * 0.3];
    hasMethodologicalInterpolation = true;
    interpMethod = `Stima metodologica da ponti genetici documentati (${v.ponti_filogenetici.join(", ")}) + baricentro clade ${v.clade_parker_2017}.`;
  } else {
    anchor = [...cladeC];
    hasMethodologicalInterpolation = false;
  }

  if (hasMethodologicalInterpolation) {
    scientificById.set(v.id, {
      kind: "interpolated",
      space_version: SPACE_VERSION,
      xyz: [Number(anchor[0].toFixed(3)), Number(anchor[1].toFixed(3)), Number(anchor[2].toFixed(3))],
      method: interpMethod,
      references: (v.fonti ?? []).slice(0, 3),
      uncertainty_note:
        "Validazione leave-one-out su 170 taxa PLINK: errore mediano ~6.4 u (p90 ~26.3 u). Non sostituisce una proiezione SNP diretta.",
    });
  } else {
    // Flusso 2 §4: popolazioni prive di coordinate scientifiche non ricevono coordinate scientifiche arbitrarie!
    scientificById.set(v.id, {
      kind: "none",
      space_version: null,
      xyz: null,
      method: "Nessuna coordinata genetica calcolata o interpolata nello spazio v1.0 (in attesa di proiezione Dog10K / Flusso 1).",
      references: (v.fonti ?? []).slice(0, 2),
      uncertainty_note:
        "Posizionata solo graficamente sul baricentro del clade di appartenenza (validazione LOO mediana ~5.6 u, p90 ~17.5 u). Non usare per inferenze di distanza genetica.",
    });
  }

  // Dispersione grafica Fibonacci 3D (Livello C: mai confusa con coordinate scientifiche)
  const siblings = nonCalcByClade.get(v.clade_parker_2017) ?? [v];
  const idx = siblings.findIndex((s) => s.id === v.id);
  const total = siblings.length;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const tt = (idx + 0.5) / Math.max(1, total);
  const yy = 1 - 2 * tt;
  const rr = Math.sqrt(Math.max(0, 1 - yy * yy));
  const theta = golden * idx + hashString(v.clade_parker_2017) * 0.0001;
  const spread = calcBridges.length > 0 ? 2.6 + rand() * 1.8 : Math.min(9.5, 2.8 + Math.sqrt(total) * 1.55);

  graphicalPos.set(v.id, [
    anchor[0] + Math.cos(theta) * rr * spread,
    anchor[1] + yy * spread,
    anchor[2] + Math.sin(theta) * rr * spread,
  ]);
  graphicalMeta.set(v.id, {
    transform_kind: "clade-or-bridge-layout",
    transform_note: hasMethodologicalInterpolation
      ? "Layout grafico con leggera dispersione anti-sovrapposizione attorno alla stima interpolata."
      : "Layout grafico di clade (Fibonacci 3D attorno al baricentro del clade) — solo visualizzazione, non misura genetica.",
    reversible: true,
    alters_distances: true,
  });
}

// 4e. 13 nodi paleogenomici (solo coordinate grafiche schematiche nel livello storico/paleo, MAI coordinate scientifiche nello spazio v1.0!)
const wolfEurasia = calculatedPosById.get("lupo-euroasiatico") ?? [22, 4, 0];
const greenlandPos = calculatedPosById.get("greenland") ?? [16, 4, -2];
const gsdPos = calculatedPosById.get("gsd") ?? [-6, 0, 8];

const PALEO_CONFIG = {
  "aenocyon-dirus": { nome_en: "Dire Wolf (Aenocyon dirus)", pos: [52, 24, -14], anno: -125000, epoca: "pleistocene-superiore", origin: "Americhe (estinto)", diversity: 0.55 },
  "canis-etruscus": { nome_en: "Etruscan Wolf (Canis etruscus)", pos: [46, 18, -4], anno: -1800000, epoca: "plio-pleistocene", origin: "Eurasia (Plio-Pleistocene)", diversity: 0.7 },
  "canis-mosbachensis": { nome_en: "Mosbach Wolf (Canis mosbachensis)", pos: [40, 14, -2], anno: -1000000, epoca: "plio-pleistocene", origin: "Eurasia (Pleistocene inf.-medio)", diversity: 0.72 },
  "canis-variabilis": { nome_en: "Canis variabilis (Zhoukoudian)", pos: [35, 11, -6], anno: -330000, epoca: "pleistocene-superiore", origin: "Zhoukoudian / Eurasia orientale", diversity: 0.74 },
  "canis-lupus-spelaeus": { nome_en: "Cave Wolf (Canis lupus spelaeus)", pos: [36, 15, 10], anno: -40000, epoca: "pleistocene-superiore", origin: "Eurasia glaciale (estinto)", diversity: 0.68 },
  "lupo-honshu": { nome_en: "Honshu / Japanese Wolf (C. l. hodophilax)", pos: [36, 7, -14], anno: -20000, epoca: "pleistocene-superiore", origin: "Giappone (estinto inizio XX sec.)", diversity: 0.48 },
  "cane-erralla": { nome_en: "Erralla Dog (Basque Country)", pos: [wolfEurasia[0] - 4, wolfEurasia[1] + 9, wolfEurasia[2] + 6], anno: -15250, epoca: "paleolitico-finale-mesolitico", origin: "Paesi Baschi (Spagna)", diversity: 0.62 },
  "cane-pinarbasi": { nome_en: "Pınarbaşı Dog (Anatolia)", pos: [wolfEurasia[0] - 2, wolfEurasia[1] + 8, wolfEurasia[2] + 13], anno: -13800, epoca: "paleolitico-finale-mesolitico", origin: "Anatolia (Turchia)", diversity: 0.64 },
  "cane-bonn-oberkassel": { nome_en: "Bonn-Oberkassel Dog (Germany)", pos: [wolfEurasia[0] - 9, wolfEurasia[1] + 10, wolfEurasia[2] + 9], anno: -12450, epoca: "paleolitico-finale-mesolitico", origin: "Renania (Germania)", diversity: 0.6 },
  "cane-basura": { nome_en: "Grotta della Bàsura Dog (Liguria)", pos: [wolfEurasia[0] - 11, wolfEurasia[1] + 6, wolfEurasia[2] + 14], anno: -12400, epoca: "paleolitico-finale-mesolitico", origin: "Toirano, Liguria (Italia)", diversity: 0.6 },
  "cane-kesslerloch": { nome_en: "Kesslerloch Dog (Switzerland)", pos: [wolfEurasia[0] - 10, wolfEurasia[1] + 12, wolfEurasia[2] + 2], anno: -12200, epoca: "paleolitico-finale-mesolitico", origin: "Sciaffusa (Svizzera)", diversity: 0.54 },
  "cane-zhokhov": { nome_en: "Zhokhov Island Sled Dog (Siberia)", pos: [greenlandPos[0] + 5, greenlandPos[1] + 7, greenlandPos[2] - 5], anno: -7500, epoca: "paleolitico-finale-mesolitico", origin: "Isola di Zhokhov (Siberia artica)", diversity: 0.66 },
  "cane-newgrange": { nome_en: "Newgrange Neolithic Dog (Ireland)", pos: [(wolfEurasia[0] + gsdPos[0]) * 0.5 - 3, 6, (wolfEurasia[2] + gsdPos[2]) * 0.5 + 8], anno: -2800, epoca: "neolitico", origin: "Irlanda (Neolitico)", diversity: 0.58 },
};

for (const n of mappaF.nodi_paleogenomici_riferimento) {
  const cfg = PALEO_CONFIG[n.id];
  if (!cfg) throw new Error(`Configurazione paleogenomica mancante per ${n.id}`);
  scientificById.set(n.id, {
    kind: "none",
    space_version: null,
    xyz: null,
    method: `Campione paleogenomico/fossile di riferimento (${n.tipo}, ${n.eta_bp}) non co-proiettato nello spazio SNP moderno v1.0.`,
    references: n.fonti ?? [],
    uncertainty_note: "Posizione schematica nel livello storico/paleogenomico; non confrontabile come distanza euclidea con i genotipi moderni.",
  });
  graphicalPos.set(n.id, [...cfg.pos]);
  graphicalMeta.set(n.id, {
    transform_kind: "historical-schematic",
    transform_note: "Posizione grafica schematica nel quadrante basale/lupo per il livello storico-paleogenomico.",
    reversible: true,
    alters_distances: true,
  });
}

// 4f. Anti-collisione SOLO sulle coordinate GRAFICHE dei nodi NON calcolati (i 182 nodi calcolati restano 100% intatti!)
const TWIN_PAIRS = new Set([
  "segugio-forte|segugio-raso",
  "gsd|lupo-italiano",
  "landseer|terranova",
]);
const allIds = [...graphicalPos.keys()];
for (let iter = 0; iter < 24; iter++) {
  for (let i = 0; i < allIds.length; i++) {
    const aId = allIds[i];
    const aFixed = calculatedPosById.has(aId);
    for (let j = i + 1; j < allIds.length; j++) {
      const bId = allIds[j];
      const bFixed = calculatedPosById.has(bId);
      if (aFixed && bFixed) continue;
      const key = aId < bId ? `${aId}|${bId}` : `${bId}|${aId}`;
      const minDist = TWIN_PAIRS.has(key) ? 2.0 : 4.2;
      const pa = graphicalPos.get(aId);
      const pb = graphicalPos.get(bId);
      const dx = pb[0] - pa[0];
      const dy = pb[1] - pa[1];
      const dz = pb[2] - pa[2];
      const d = Math.hypot(dx, dy, dz) || 0.001;
      if (d < minDist) {
        const push = (minDist - d) * 0.45;
        const nx = dx / d;
        const ny = dy / d;
        const nz = dz / d;
        if (!aFixed && !bFixed) {
          pa[0] -= nx * push * 0.5;
          pa[1] -= ny * push * 0.5;
          pa[2] -= nz * push * 0.5;
          pb[0] += nx * push * 0.5;
          pb[1] += ny * push * 0.5;
          pb[2] += nz * push * 0.5;
        } else if (!aFixed) {
          pa[0] -= nx * push;
          pa[1] -= ny * push;
          pa[2] -= nz * push;
        } else {
          pb[0] += nx * push;
          pb[1] += ny * push;
          pb[2] += nz * push;
        }
      }
    }
  }
}

// ── 5. Mappatura deterministica dei 36 Predecessori Storici (zero duplicazioni) ──
const predecessorById = new Map(predecessoriFile.predecessori.map((p) => [p.id, p]));

const EXPLICIT_TAXON_PREDECESSOR = {
  dalmata: "pred-cani-carrozza-dalmata",
  terranova: "pred-cani-pesca-terranova",
  landseer: "pred-cani-pesca-terranova",
  labrador: "pred-cani-pesca-terranova",
  "golden-retriever": "pred-cani-pesca-terranova",
  "flat-coated-retriever": "pred-cani-pesca-terranova",
  "curly-coated-retriever": "pred-cani-pesca-terranova",
  "chesapeake-bay-retriever": "pred-cani-pesca-terranova",
  "nova-scotia-duck-tolling-retriever": "pred-cani-pesca-terranova",
  "st-bernard": "pred-bovari-alpini-metzgerhund",
  "bernese-mountain-dog": "pred-bovari-alpini-metzgerhund",
  "greater-swiss-mountain-dog": "pred-bovari-alpini-metzgerhund",
  "entlebucher-mountain-dog": "pred-bovari-alpini-metzgerhund",
  "appenzeller-sennenhund": "pred-bovari-alpini-metzgerhund",
  rottweiler: "pred-bovari-alpini-metzgerhund",
  dingo: "pred-dingo-australasia",
  ngsd: "pred-dingo-australasia",
  xolo: "pred-cani-precolombiani",
  "peruvian-inca-orchid": "pred-cani-precolombiani",
  chihuahua: "pred-cani-precolombiani",
  akita: "pred-spitz-giapponesi-matagi",
  shiba: "pred-spitz-giapponesi-matagi",
  "hokkaido": "pred-spitz-giapponesi-matagi",
  "kai-ken": "pred-spitz-giapponesi-matagi",
  "kishu-ken": "pred-spitz-giapponesi-matagi",
  "shikoku": "pred-spitz-giapponesi-matagi",
  "japanese-spitz": "pred-spitz-giapponesi-matagi",
  "tibetan-mastiff": "pred-guardiani-himalaya-steppa",
  "central-asian-shepherd-dog": "pred-guardiani-himalaya-steppa",
  "caucasian-ovcharka": "pred-guardiani-himalaya-steppa",
  "kangal": "pred-guardiani-transumanza-mediterranea",
  "anatolian-shepherd-dog": "pred-guardiani-transumanza-mediterranea",
  pharaoh: "pred-podenci-mediterranei",
  ibizan: "pred-podenci-mediterranei",
  cirneco: "pred-podenci-mediterranei",
  "portuguese-podengo": "pred-podenci-mediterranei",
  "podenco-canario": "pred-podenci-mediterranei",
  bolognese: "pred-cani-grembo-bichon-melitaeus",
  maltese: "pred-cani-grembo-bichon-melitaeus",
  "bichon-frise": "pred-cani-grembo-bichon-melitaeus",
  havanese: "pred-cani-grembo-bichon-melitaeus",
  "coton-de-tulear": "pred-cani-grembo-bichon-melitaeus",
  "lowchen": "pred-cani-grembo-bichon-melitaeus",
  dachshund: "pred-segugi-gamba-corta-tana",
  basset: "pred-segugi-gamba-corta-tana",
  "basset-artesien-normand": "pred-segugi-gamba-corta-tana",
  "basset-fauve-de-bretagne": "pred-segugi-gamba-corta-tana",
  "petit-basset-griffon-vendeen": "pred-segugi-gamba-corta-tana",
  "grand-basset-griffon-vendeen": "pred-segugi-gamba-corta-tana",
  "alpine-dachsbracke": "pred-segugi-gamba-corta-tana",
  "drever": "pred-segugi-gamba-corta-tana",
  coonhound: "pred-segugi-americani-coloniali",
  "bluetick-coonhound": "pred-segugi-americani-coloniali",
  "redbone-coonhound": "pred-segugi-americani-coloniali",
  "treeing-walker-coonhound": "pred-segugi-americani-coloniali",
  "american-foxhound": "pred-segugi-americani-coloniali",
  "plott": "pred-segugi-americani-coloniali",
  "lupo-italiano": "pred-ibridi-moderni-sperimentali",
  "cane-lupo-cecoslovacco": "pred-ibridi-moderni-sperimentali",
  saarloos: "pred-ibridi-moderni-sperimentali",
  labradoodle: "pred-ibridi-moderni-sperimentali",
  "american-wolfdog": "pred-ibridi-moderni-sperimentali",
};

function resolvePredecessorId(v) {
  if (EXPLICIT_TAXON_PREDECESSOR[v.id]) return EXPLICIT_TAXON_PREDECESSOR[v.id];
  if (v.categoria_tassonomica === "canide_selvatico") return "pred-lupo-selvatico";
  if (v.clade_parker_2017 === "villaggio-australasia") return "pred-dingo-australasia";
  if (v.clade_parker_2017 === "villaggio" || v.categoria_tassonomica === "cane_di_villaggio_regionale" || v.categoria_tassonomica === "cane_di_villaggio_o_primitivo") {
    return "pred-villaggio-pariah";
  }
  if (v.clade_parker_2017 === "ibrido-recente") return "pred-ibridi-moderni-sperimentali";

  switch (v.clade_parker_2017) {
    case "nordic-spitz":
      return v.popolazione_funzionale_origine === "pop-artico-slitta"
        ? "pred-spitz-artici-slitta"
        : "pred-spitz-nordici-caccia";
    case "small-spitz":
      return "pred-spitz-europei-fattoria";
    case "asian-spitz":
      return "pred-cani-rurali-cinesi-asiatici";
    case "asian-toy":
      return "pred-cani-corte-imperiale-estasia";
    case "mediterranean":
      return v.popolazione_funzionale_origine === "pop-guardiani-transumanza-mediterranea"
        ? "pred-guardiani-transumanza-mediterranea"
        : "pred-levrieri-afro-asiatici";
    case "hungarian":
      return "pred-pastori-ungheresi-steppa";
    case "continental-herder":
      return "pred-pastori-conduttori-continentali";
    case "uk-rural":
      return v.lignaggio_dutrow_2022 === "sighthound"
        ? "pred-levrieri-europei-corsa"
        : "pred-pastori-britannici-collie";
    case "alpine":
    case "drover":
      return "pred-bovari-alpini-metzgerhund";
    case "european-mastiff":
      return v.popolazione_funzionale_origine === "pop-guardiani-transumanza-mediterranea"
        ? "pred-guardiani-transumanza-mediterranea"
        : "pred-molossi-presa-europei";
    case "american-terrier":
      return "pred-bull-and-terrier-arena";
    case "american-toy":
      return "pred-terrier-fattoria-americani";
    case "terrier":
      return "pred-terrier-tana-britannici";
    case "pinscher":
    case "schnauzer":
      return "pred-pinscher-schnauzer-stalla";
    case "scent-hound":
      return "pred-segugi-pista-europei";
    case "pointer-setter":
      return v.nome_en?.includes("Setter") || v.nome_en?.includes("Pointer")
        ? "pred-setter-pointer-britannici"
        : "pred-braccoidi-ferma-continentali";
    case "spaniel":
      return "pred-spaniel-cerca-europei";
    case "poodle":
      return "pred-cani-acqua-europei";
    case "retriever":
      return "pred-cani-pesca-terranova";
    case "toy-spitz":
      return "pred-spaniel-nani-corti-europee";
    case "new-world":
      return "pred-cani-precolombiani";
    default:
      return "pred-villaggio-pariah";
  }
}

// ── 6. Costruisci array completo Taxa (399 viventi + 13 paleogenomici = 412) ─
function mapCategory(v) {
  if (v.categoria_tassonomica === "canide_selvatico") return "selvatico";
  if (v.categoria_tassonomica === "ibrido_o_designer" || v.clade_parker_2017 === "ibrido-recente") {
    return "ibrido-recente";
  }
  if (
    v.categoria_tassonomica === "cane_di_villaggio_o_primitivo" ||
    v.categoria_tassonomica === "cane_di_villaggio_regionale" ||
    v.categoria_tassonomica === "landrace_regionale"
  ) {
    return "villaggio";
  }
  return "razza-moderna";
}

function computeDiversity(v, spMerged) {
  const amp = typeof v.indice_ampiezza_fenotipica === "number" ? v.indice_ampiezza_fenotipica : 0.45;
  const he = v.genetica_reale_parker_2017?.he_attesa_unbiased ?? spMerged?.primary?.he_attesa_unbiased;
  if (he != null) {
    const heNorm = Math.min(1, Math.max(0.08, (he - 0.12) / 0.23));
    return Number((heNorm * 0.65 + amp * 0.35).toFixed(2));
  }
  if (KNOWN_F[v.id] != null) {
    const fromF = Math.min(0.92, Math.max(0.12, 1 - KNOWN_F[v.id] * 1.75));
    return Number((fromF * 0.6 + amp * 0.4).toFixed(2));
  }
  return Number(Math.min(0.95, Math.max(0.12, amp)).toFixed(2));
}

function inferOrigin(v) {
  if (v.timeline?.ancora_2_tipo_storico?.etichetta) {
    const raw = v.timeline.ancora_2_tipo_storico.etichetta;
    if (raw.length <= 44) return raw;
  }
  if (v.dataset_dettaglio?.dog10k_canfam4?.nomi_dog10k?.[0]?.includes(":")) {
    return v.dataset_dettaglio.dog10k_canfam4.nomi_dog10k[0].split(":")[1] ?? "Globale";
  }
  return cladiParker[v.clade_parker_2017]?.macro_area ?? "Internazionale";
}

const taxa = [];
const predToTaxa = new Map(predecessoriFile.predecessori.map((p) => [p.id, []]));

for (const v of enrichedVoci) {
  const pos = graphicalPos.get(v.id);
  const sci = scientificById.get(v.id);
  const gMeta = graphicalMeta.get(v.id);
  const plink = v.genetica_reale_parker_2017;
  const spMerged = spatolaMergedById.get(v.id);
  const spRec = plink ? spazioByFid.get(plink.fid_primario) : null;
  const dutrowId = v.lignaggio_dutrow_2022 ?? PARKER_TO_DUTROW[v.clade_parker_2017] ?? "herder";
  const tl = v.timeline;
  const isParker = calculatedSourceById.get(v.id) === "parker-2017";
  const isSpatola = calculatedSourceById.get(v.id) === "spatola-2022";
  const cat = mapCategory(v);

  const predId = resolvePredecessorId(v);
  const predObj = predecessorById.get(predId);
  if (predObj) predToTaxa.get(predId).push(v.id);

  // Stato esplicito delle 4 ancore (Flusso 2 §6: distingue N/A da ND)
  const isWildOrVillage = cat === "selvatico" || cat === "villaggio";
  const ancoreStato = {
    lignaggio_genetico: sci.kind === "calculated" || tl?.ancora_1_lignaggio ? "present" : "ND",
    predecessore: cat === "selvatico" ? "N/A" : predObj ? "present" : "ND",
    tipo_storico: cat === "selvatico" ? "N/A" : tl?.ancora_2_tipo_storico ? "present" : "ND",
    standard_moderno: tl?.ancora_3_standard_moderno
      ? "present"
      : isWildOrVillage
        ? "N/A"
        : "ND",
  };

  let plinkMetrics = null;
  if (isParker && plink) {
    plinkMetrics = {
      fid_primario: plink.fid_primario,
      n_campioni: spRec?.n_campioni ?? v.dataset_dettaglio?.parker_2017_canfam31?.n_campioni ?? null,
      rappresentativita_campione: spRec?.rappresentativita_campione ?? null,
      sorgente_spazio: SPACE_VERSION,
      ho_osservata: spRec?.ho_osservata ?? plink.ho_osservata,
      he_attesa_unbiased: spRec?.he_attesa_unbiased ?? plink.he_attesa_unbiased,
      fis_stimato: spRec?.fis_stimato ?? plink.fis_stimato,
      distanza_media_da_lupi_fst: spRec?.distanza_media_da_lupi_fst ?? null,
      distanza_da_sciacallo_fst: spRec?.distanza_da_sciacallo_fst ?? null,
      dispersione_interna: spRec?.dispersione_interna
        ? {
            n_individui: spRec.dispersione_interna.n_individui,
            sd_xyz: spRec.dispersione_interna.sd_xyz,
            raggio_medio_3d: spRec.dispersione_interna.raggio_medio_3d,
            raggio_max_3d: spRec.dispersione_interna.raggio_max_3d,
          }
        : null,
      vicini_genetici_top5: spRec?.vicini_genetici_top5 ?? plink.vicini_genetici_top5 ?? [],
      distanti_genetici_top5: spRec?.distanti_genetici_top5 ?? [],
    };
  } else if (isSpatola && spMerged) {
    const p = spMerged.primary;
    plinkMetrics = {
      fid_primario: spMerged.fids.join("+"),
      n_campioni: spMerged.totalN,
      rappresentativita_campione: p.rappresentativita_campione ?? null,
      sorgente_spazio: `${SPACE_VERSION} (proiezione ortogonale Spatola 2022)`,
      ho_osservata: p.ho_osservata,
      he_attesa_unbiased: p.he_attesa_unbiased,
      fis_stimato: p.fis_stimato,
      distanza_media_da_lupi_fst: p.distanza_media_da_lupi_fst ?? null,
      distanza_da_sciacallo_fst: p.distanza_da_sciacallo_fst ?? null,
      dispersione_interna: p.dispersione_interna
        ? {
            n_individui: p.dispersione_interna.n_individui,
            sd_xyz: p.dispersione_interna.sd_xyz,
            raggio_medio_3d: p.dispersione_interna.raggio_medio_3d,
            raggio_max_3d: p.dispersione_interna.raggio_max_3d,
          }
        : null,
      vicini_genetici_top5: p.vicini_genetici_top5 ?? [],
      distanti_genetici_top5: p.distanti_genetici_top5 ?? [],
    };
  }

  taxa.push({
    id: v.id,
    nome: v.nome_it,
    nome_en: v.nome_en || v.nome_it,
    presente_in_v1_16: Boolean(v.presente_in_v1_16),
    livello_storico: v.livello_approfondimento_storico,
    coordinate_stato: isParker
      ? "calcolate-da-plink-parker-2017"
      : isSpatola
        ? "calcolate-proiezione-spatola-2022"
        : "proiettate-da-clade-o-letteratura",
    scientific_coords: sci,
    graphical_coords: {
      xyz: [Number(pos[0].toFixed(2)), Number(pos[1].toFixed(2)), Number(pos[2].toFixed(2))],
      ...gMeta,
    },
    provenienza_genomica: isSpatola
      ? [...new Set([...(v.provenienza_genomica ?? []), "nhgri-2022-spatola"])]
      : v.provenienza_genomica ?? [],
    categoria: cat,
    status_cinofilo: v.status_cinofilo,
    certezza_continuita: v.certezza_continuita,
    x: Number(pos[0].toFixed(2)),
    y: Number(pos[1].toFixed(2)),
    z: Number(pos[2].toFixed(2)),
    xg: plink ? Number(plink.xyz_3d_globale_con_lupi[0].toFixed(2)) : null,
    yg: plink ? Number(plink.xyz_3d_globale_con_lupi[1].toFixed(2)) : null,
    zg: plink ? Number(plink.xyz_3d_globale_con_lupi[2].toFixed(2)) : null,
    diversity: computeDiversity(v, spMerged),
    ampiezza_fenotipica: Number((v.indice_ampiezza_fenotipica ?? 0.45).toFixed(2)),
    ampiezza_classe: v.ampiezza_vs_popolazione_origine ?? null,
    inbreeding_F:
      KNOWN_F[v.id] ?? (plinkMetrics ? Number(Math.max(0, plinkMetrics.fis_stimato).toFixed(3)) : null),
    plink: plinkMetrics,
    origin: inferOrigin(v),
    clade_parker: v.clade_parker_2017,
    lignaggio_dutrow: dutrowId,
    popolazione_ancestrale: v.popolazione_funzionale_origine ?? null,
    lignaggio_olocenico: v.lignaggio_olocenico ?? null,
    sottoramo: v.sottoramo_filogenetico ?? null,
    epoca_primaria: tl?.epoca_primaria ?? null,
    anno_principale: tl?.anno_principale ?? null,
    ancore_stato: ancoreStato,
    ancora_1_lignaggio: tl?.ancora_1_lignaggio
      ? {
          anno_ce_approx: tl.ancora_1_lignaggio.anno_ce_approx,
          etichetta: tl.ancora_1_lignaggio.etichetta,
          nota: tl.ancora_1_lignaggio.nota ?? null,
        }
      : null,
    ancora_predecessore:
      cat !== "selvatico" && predObj
        ? {
            predecessor_id: predObj.id,
            certainty: predObj.grado_certezza_tipico,
            basis: predObj.etichetta_prima_attestazione,
          }
        : null,
    ancora_2_tipo_storico: tl?.ancora_2_tipo_storico
      ? {
          anno_ce_approx: tl.ancora_2_tipo_storico.anno_ce_approx,
          etichetta: tl.ancora_2_tipo_storico.etichetta,
          continuita_genetica_provata: Boolean(tl.ancora_2_tipo_storico.continuita_genetica_provata),
          nota: tl.ancora_2_tipo_storico.nota ?? null,
        }
      : null,
    ancora_3_standard_moderno: tl?.ancora_3_standard_moderno
      ? {
          anno_ce: tl.ancora_3_standard_moderno.anno_ce,
          etichetta: tl.ancora_3_standard_moderno.etichetta,
          ente_o_evento: tl.ancora_3_standard_moderno.ente_o_evento ?? "",
        }
      : null,
    anno_standard_verificato: Boolean(tl?.anno_standard_verificato),
    note:
      v.indagine_storica_origine ??
      `Voce del catalogo genomico Dog10K (${v.dataset_dettaglio?.dog10k_canfam4?.n_campioni ?? "?"} campioni, copertura media ${v.dataset_dettaglio?.dog10k_canfam4?.copertura_media_x ?? "?"}×). Posizionata graficamente sul baricentro del clade ${cladiParker[v.clade_parker_2017]?.nome ?? v.clade_parker_2017}.`,
    note_extra:
      sci.kind === "interpolated"
        ? sci.method
        : sci.kind === "none"
          ? "Coordinate grafiche di clade (in attesa di proiezione genetica Dog10K CanFam4)."
          : null,
    ponti: v.ponti_filogenetici ?? [],
    fonti: v.fonti ?? [],
  });
}

// Aggiungi i 13 nodi paleogenomici di riferimento
const PALEO_LINKS = {
  "canis-etruscus": ["canis-mosbachensis"],
  "canis-mosbachensis": ["canis-variabilis", "lupo-euroasiatico"],
  "canis-variabilis": ["lupo-tibetano", "lupo-euroasiatico"],
  "canis-lupus-spelaeus": ["lupo-euroasiatico"],
  "lupo-honshu": ["lupo-euroasiatico", "akita", "shiba"],
  "cane-erralla": ["lupo-euroasiatico", "cane-kesslerloch"],
  "cane-pinarbasi": ["lupo-arabo", "cane-kesslerloch"],
  "cane-bonn-oberkassel": ["cane-kesslerloch", "cane-basura"],
  "cane-basura": ["cane-kesslerloch"],
  "cane-kesslerloch": ["cane-newgrange", "cane-villaggio-europeo"],
  "cane-zhokhov": ["greenland", "husky", "malamute"],
  "cane-newgrange": ["cane-villaggio-europeo"],
  "aenocyon-dirus": [],
};

for (const n of mappaF.nodi_paleogenomici_riferimento) {
  const cfg = PALEO_CONFIG[n.id];
  const pos = graphicalPos.get(n.id);
  taxa.push({
    id: n.id,
    nome: n.nome,
    nome_en: cfg.nome_en,
    presente_in_v1_16: false,
    livello_storico: "paleogenomico",
    coordinate_stato: "paleogenomico-riferimento",
    scientific_coords: scientificById.get(n.id),
    graphical_coords: {
      xyz: [Number(pos[0].toFixed(2)), Number(pos[1].toFixed(2)), Number(pos[2].toFixed(2))],
      ...graphicalMeta.get(n.id),
    },
    provenienza_genomica: ["solo-letteratura"],
    categoria: "paleogenomico",
    status_cinofilo: n.tipo,
    certezza_continuita: "campione-antico",
    x: Number(pos[0].toFixed(2)),
    y: Number(pos[1].toFixed(2)),
    z: Number(pos[2].toFixed(2)),
    xg: null,
    yg: null,
    zg: null,
    diversity: cfg.diversity,
    ampiezza_fenotipica: cfg.diversity,
    ampiezza_classe: null,
    inbreeding_F: null,
    plink: null,
    origin: cfg.origin,
    clade_parker: "paleogenomico",
    lignaggio_dutrow: "paleogenomico",
    popolazione_ancestrale: null,
    lignaggio_olocenico: "paleogenomico",
    sottoramo: n.tipo,
    epoca_primaria: cfg.epoca,
    anno_principale: cfg.anno,
    ancore_stato: {
      lignaggio_genetico: "present",
      predecessore: "N/A",
      tipo_storico: "N/A",
      standard_moderno: "N/A",
    },
    ancora_1_lignaggio: {
      anno_ce_approx: cfg.anno,
      etichetta: n.eta_bp,
      nota: n.posizione_filogenetica,
    },
    ancora_predecessore: null,
    ancora_2_tipo_storico: null,
    ancora_3_standard_moderno: null,
    anno_standard_verificato: true,
    note: n.posizione_filogenetica,
    note_extra: `Campione antico di riferimento (${n.tipo}, ${n.eta_bp}).`,
    ponti: PALEO_LINKS[n.id] ?? [],
    fonti: n.fonti,
  });
}

// ── 7. 36 Predecessori Condivisi + Entità Storiche Fantasma (Flusso 2 §5) ──
const taxonById = new Map(taxa.map((t) => [t.id, t]));
const predecessoriMap = {};
const predecessoriOrder = [];

for (const p of predecessoriFile.predecessori) {
  const derived = (predToTaxa.get(p.id) ?? []).filter((id) => taxonById.has(id));
  const members = derived.map((id) => taxonById.get(id));
  const n = Math.max(1, members.length);
  const cx = members.length > 0 ? members.reduce((s, m) => s + m.x, 0) / n : 0;
  const cy = members.length > 0 ? members.reduce((s, m) => s + m.y, 0) / n : 14;
  const cz = members.length > 0 ? members.reduce((s, m) => s + m.z, 0) / n : 0;

  predecessoriMap[p.id] = {
    id: p.id,
    nome: p.nome,
    nome_en: p.nome_en,
    epoca_prima_attestazione_ce: p.epoca_prima_attestazione_ce,
    etichetta_prima_attestazione: p.etichetta_prima_attestazione,
    area_geografica: p.area_geografica,
    funzione_originaria: p.funzione_originaria,
    grado_certezza_tipico: p.grado_certezza_tipico,
    testimonianze_artistiche_letterarie: p.testimonianze_artistiche_letterarie ?? [],
    nota_epistemologica: p.nota_epistemologica,
    fonti: p.fonti ?? [],
    taxa_derivati: derived,
    graphical_coords: {
      xyz: [Number(cx.toFixed(2)), Number((cy + 8.5).toFixed(2)), Number(cz.toFixed(2))],
      transform_kind: "historical-schematic",
      transform_note: "Baricentro grafico rialzato dei taxa derivati per il solo livello storico (MAI coordinata genetica).",
      reversible: true,
      alters_distances: true,
    },
  };
  predecessoriOrder.push(p.id);
}

// Entità storiche fantasma: auto-ingerisci ricerca/entita-fantasma.json se Flusso 3 lo pubblica,
// altrimenti esponi i ceppi storici/estinti documentati da predecessori-storici.json privi di DNA diretto
const GHOST_PREDECESSOR_IDS = [
  "pred-cani-precolombiani",
  "pred-cani-grembo-bichon-melitaeus",
  "pred-cani-pesca-terranova",
  "pred-bovari-alpini-metzgerhund",
  "pred-bull-and-terrier-arena",
  "pred-molossi-presa-europei",
  "pred-guardiani-transumanza-mediterranea",
  "pred-levrieri-afro-asiatici",
  "pred-podenci-mediterranei",
  "pred-cani-carrozza-dalmata",
];

function certaintyToRelationNature(cert) {
  if (cert === "certo") return "genealogica-documentata";
  if (cert === "documentato-storicamente") return "storica-probabile";
  if (cert === "apparente-probabile") return "apparente";
  return "nominale-culturale";
}

const ghostEntities = optionalGhostFile?.entita
  ? optionalGhostFile.entita.map((g) => ({
      ...g,
      scientific_coords: null,
    }))
  : GHOST_PREDECESSOR_IDS.filter((id) => Boolean(predecessoriMap[id])).map((id) => {
      const p = predecessoriMap[id];
      return {
        id: `ghost-${id.replace(/^pred-/, "")}`,
        nome: p.nome,
        nome_en: p.nome_en,
        epoca_etichetta: p.etichetta_prima_attestazione,
        anno_ce_approx: p.epoca_prima_attestazione_ce,
        area_geografica: p.area_geografica,
        funzione_originaria: p.funzione_originaria,
        grado_certezza: p.grado_certezza_tipico,
        nota_epistemologica: p.nota_epistemologica,
        scientific_coords: null,
        graphical_coords: p.graphical_coords,
        relazioni_derivate: p.taxa_derivati.map((tid) => ({
          target_taxon_id: tid,
          nature: certaintyToRelationNature(p.grado_certezza_tipico),
          certainty: p.grado_certezza_tipico,
        })),
        fonti: p.fonti,
      };
    });

// ── 8. 15 Popolazioni Funzionali Ancestrali ────────────────────────────────
const popMembersMap = new Map();
for (const pop of ancestralFile.popolazioni_funzionali) {
  popMembersMap.set(pop.id, new Set(pop.taxa_associati));
}
for (const t of taxa) {
  if (t.popolazione_ancestrale && popMembersMap.has(t.popolazione_ancestrale)) {
    popMembersMap.get(t.popolazione_ancestrale).add(t.id);
  }
}

const popolazioniAncestrali = {};
const popolazioniAncestraliOrder = [];
for (const pop of ancestralFile.popolazioni_funzionali) {
  const memberIds = [...popMembersMap.get(pop.id)].filter((id) => taxonById.has(id));
  const members = memberIds.map((id) => taxonById.get(id));
  const n = Math.max(1, members.length);
  const cx = members.reduce((s, m) => s + m.x, 0) / n;
  const cy = members.reduce((s, m) => s + m.y, 0) / n;
  const cz = members.reduce((s, m) => s + m.z, 0) / n;

  popolazioniAncestrali[pop.id] = {
    id: pop.id,
    nome: pop.nome,
    tipo: pop.tipo,
    epoca_attiva: pop.epoca_attiva,
    ampiezza_indice: pop.ampiezza_indice,
    fenotipi_tollerati_in_origine: pop.fenotipi_tollerati_in_origine,
    meccanismo_restrizione: pop.meccanismo_restrizione,
    taxa_associati: memberIds,
    fonti: pop.fonti,
    color: ANCESTRAL_COLORS[pop.id] ?? "#b8a890",
    cx: Number(cx.toFixed(2)),
    cy: Number(cy.toFixed(2)),
    cz: Number(cz.toFixed(2)),
  };
  popolazioniAncestraliOrder.push(pop.id);
}

// ── 9. Archi 3D + Grafo delle Relazioni Tipizzate (Flusso 2 §7) ────────────
function normKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

const HYPOTHETICAL_PAIRS = [
  ["cane-villaggio-centroasiatico", "lupo-euroasiatico"],
  ["cane-villaggio-europeo", "lupo-appenninico"],
  ["cane-villaggio-africano", "lupo-arabo"],
  ["lupo-tibetano", "tibetan-mastiff"],
  ["cane-villaggio-centroasiatico", "cane-villaggio-estasiatico"],
  ["basenji", "cane-villaggio-centroasiatico"],
  ["cane-villaggio-centroasiatico", "canaan"],
  ["cane-villaggio-estasiatico", "dingo"],
  ["cane-villaggio-europeo", "gsd"],
  ["altdeutsche-hutehunde", "cane-villaggio-europeo"],
  ["cane-erralla", "cane-kesslerloch"],
  ["cane-erralla", "lupo-euroasiatico"],
  ["cane-pinarbasi", "lupo-arabo"],
  ["cane-pinarbasi", "cane-kesslerloch"],
  ["cane-basura", "cane-kesslerloch"],
  ["cane-bonn-oberkassel", "cane-basura"],
  ["canis-lupus-spelaeus", "lupo-euroasiatico"],
  ["great-dane", "wolfhound"],
  ["deerhound", "wolfhound"],
];
const HYPOTHETICAL_EDGE_KEYS = new Set(HYPOTHETICAL_PAIRS.map(([a, b]) => normKey(a, b)));

const edgeSet = new Set();
const edges = [];
const relations = [];
const relSet = new Set();

function addEdge(a, b, kind) {
  if (a === b || !taxonById.has(a) || !taxonById.has(b)) return;
  const key = normKey(a, b);
  if (edgeSet.has(key)) return;
  edgeSet.add(key);
  const certainty = HYPOTHETICAL_EDGE_KEYS.has(key) ? "ipotetico" : "certo";
  edges.push({ a, b, kind, certainty });
}

function addRelation(rec) {
  if (relSet.has(rec.id)) return;
  relSet.add(rec.id);
  relations.push(rec);
}

for (const t of taxa) {
  for (const target of t.ponti) {
    const other = taxonById.get(target);
    if (!other) continue;
    const isHyp = HYPOTHETICAL_EDGE_KEYS.has(normKey(t.id, target));
    if (t.categoria === "paleogenomico" || other.categoria === "paleogenomico") {
      addEdge(t.id, target, "radice-paleogenomica");
      addRelation({
        id: `rel-paleo-${normKey(t.id, target)}`,
        source_id: t.id,
        source_kind: "taxon",
        target_id: target,
        target_kind: "taxon",
        nature: isHyp ? "storica-probabile" : "genetica",
        certainty: isHyp ? "apparente-probabile" : "certo",
        period_label: t.ancora_1_lignaggio?.etichetta ?? null,
        note: "Collegamento paleogenomico / radice antica documentata in letteratura.",
        fonti: [...new Set([...t.fonti.slice(0, 2), ...other.fonti.slice(0, 1)])],
      });
    } else if (t.categoria === "ibrido-recente" || other.categoria === "ibrido-recente") {
      addEdge(t.id, target, "ibridazione-recente");
      addRelation({
        id: `rel-hyb-${normKey(t.id, target)}`,
        source_id: t.id,
        source_kind: "taxon",
        target_id: target,
        target_kind: "taxon",
        nature: "genealogica-documentata",
        certainty: "certo",
        period_label: "XX secolo",
        note: "Incrocio / programma di ibridazione documentato.",
        fonti: [...new Set([...t.fonti.slice(0, 2), ...other.fonti.slice(0, 1)])],
      });
    } else {
      addEdge(t.id, target, "ponte-aplotipico");
      addRelation({
        id: `rel-bridge-${normKey(t.id, target)}`,
        source_id: t.id,
        source_kind: "taxon",
        target_id: target,
        target_kind: "taxon",
        nature: isHyp ? "storica-probabile" : "genetica",
        certainty: isHyp ? "apparente-probabile" : "certo",
        period_label: null,
        note: "Condivisione aplotipica / ponte filogenetico documentato (Parker 2017 / Talenti 2018).",
        fonti: [...new Set([...t.fonti.slice(0, 2), ...other.fonti.slice(0, 1)])],
      });
    }
  }

  // Relazione Predecessore condiviso -> Taxon (preserva la natura storica senza trasformarla in parentela genetica!)
  if (t.ancora_predecessore && predecessoriMap[t.ancora_predecessore.predecessor_id]) {
    const p = predecessoriMap[t.ancora_predecessore.predecessor_id];
    addRelation({
      id: `rel-pred-${p.id}->${t.id}`,
      source_id: p.id,
      source_kind: "predecessor",
      target_id: t.id,
      target_kind: "taxon",
      nature: certaintyToRelationNature(p.grado_certezza_tipico),
      certainty: p.grado_certezza_tipico,
      period_label: p.etichetta_prima_attestazione,
      note: p.nota_epistemologica,
      fonti: p.fonti,
    });
  }
}

// Archi intra-clade di vicinanza 3D
const byParker = new Map();
for (const t of taxa) {
  if (t.categoria === "paleogenomico" || t.categoria === "ibrido-recente") continue;
  if (!byParker.has(t.clade_parker)) byParker.set(t.clade_parker, []);
  byParker.get(t.clade_parker).push(t);
}
for (const members of byParker.values()) {
  for (const a of members) {
    if (NO_AUTO_LINK.has(a.id)) continue;
    let best = null;
    let bestD = Infinity;
    for (const b of members) {
      if (a.id === b.id || NO_AUTO_LINK.has(b.id)) continue;
      const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    }
    if (best) addEdge(a.id, best.id, "filogenesi");
  }
}

// ── 10. Matrice Multifunzionale (Flusso 2 §9: conduzione ≠ guardiania, assenza ≠ 0) ──
const FUNCTION_CATEGORIES = [
  { id: "conduzione-bestiame", label_it: "Conduzione del bestiame", label_en: "Livestock herding / driving", group_it: "Pastorizia", group_en: "Pastoral", note_it: "Distinta rigorosamente dalla guardiania del bestiame (Flusso 2 §9)." },
  { id: "guardiania-bestiame", label_it: "Guardiania del bestiame", label_en: "Livestock guarding (LGD)", group_it: "Pastorizia", group_en: "Pastoral", note_it: "Difesa anti-predatore del gregge; mai aggregata alla conduzione." },
  { id: "caccia-pista", label_it: "Caccia su pista (olfatto)", label_en: "Scent hunting / tracking", group_it: "Caccia", group_en: "Hunting", note_it: "Segugi da pista, sangue e muta." },
  { id: "caccia-vista", label_it: "Caccia a vista / corsa", label_en: "Sight hunting / coursing", group_it: "Caccia", group_en: "Hunting", note_it: "Levrieri e podenci da inseguimento a vista." },
  { id: "caccia-ferma-cerca", label_it: "Ferma e cerca", label_en: "Pointing & flushing", group_it: "Caccia", group_en: "Hunting", note_it: "Braccoidi, setter, pointer e spaniel da cerca." },
  { id: "caccia-tana-nocivi", label_it: "Caccia in tana e nocivi", label_en: "Earthwork & vermin control", group_it: "Caccia", group_en: "Hunting", note_it: "Terrier, bassotti e cani da stalla." },
  { id: "riporto-acqua", label_it: "Riporto e lavoro in acqua", label_en: "Retrieving & water work", group_it: "Lavoro", group_en: "Working", note_it: "Retriever, cani d'acqua e pesca." },
  { id: "traino-slitta", label_it: "Traino e slitta", label_en: "Sled pulling & draft", group_it: "Lavoro", group_en: "Working", note_it: "Cani da slitta artici e traino alpino/rurale." },
  { id: "guardia-difesa", label_it: "Guardia proprietà / difesa", label_en: "Property guard & defense", group_it: "Lavoro", group_en: "Working", note_it: "Guardia di corti, masserie e carrozze." },
  { id: "compagnia-corte", label_it: "Compagnia e corte", label_en: "Companion & court", group_it: "Compagnia", group_en: "Companion", note_it: "Cani da grembo e compagnia storica o moderna." },
];

const PREDECESSOR_DOCUMENTED_FUNCTIONS = {
  "pred-pastori-conduttori-continentali": ["conduzione-bestiame"],
  "pred-pastori-ungheresi-steppa": ["conduzione-bestiame", "guardiania-bestiame"],
  "pred-pastori-britannici-collie": ["conduzione-bestiame"],
  "pred-bovari-alpini-metzgerhund": ["conduzione-bestiame", "traino-slitta", "guardia-difesa"],
  "pred-guardiani-transumanza-mediterranea": ["guardiania-bestiame"],
  "pred-guardiani-himalaya-steppa": ["guardiania-bestiame", "guardia-difesa"],
  "pred-segugi-pista-europei": ["caccia-pista"],
  "pred-segugi-gamba-corta-tana": ["caccia-pista", "caccia-tana-nocivi"],
  "pred-segugi-americani-coloniali": ["caccia-pista"],
  "pred-levrieri-afro-asiatici": ["caccia-vista"],
  "pred-podenci-mediterranei": ["caccia-vista", "caccia-pista"],
  "pred-levrieri-europei-corsa": ["caccia-vista"],
  "pred-braccoidi-ferma-continentali": ["caccia-ferma-cerca"],
  "pred-setter-pointer-britannici": ["caccia-ferma-cerca"],
  "pred-spaniel-cerca-europei": ["caccia-ferma-cerca"],
  "pred-terrier-tana-britannici": ["caccia-tana-nocivi"],
  "pred-terrier-fattoria-americani": ["caccia-tana-nocivi", "guardia-difesa"],
  "pred-pinscher-schnauzer-stalla": ["caccia-tana-nocivi", "guardia-difesa"],
  "pred-cani-acqua-europei": ["riporto-acqua"],
  "pred-cani-pesca-terranova": ["riporto-acqua", "traino-slitta"],
  "pred-spitz-artici-slitta": ["traino-slitta"],
  "pred-spitz-nordici-caccia": ["caccia-pista", "conduzione-bestiame"],
  "pred-spitz-europei-fattoria": ["guardia-difesa"],
  "pred-spitz-giapponesi-matagi": ["caccia-pista"],
  "pred-molossi-presa-europei": ["guardia-difesa"],
  "pred-bull-and-terrier-arena": ["guardia-difesa", "caccia-tana-nocivi"],
  "pred-cani-carrozza-dalmata": ["guardia-difesa"],
  "pred-cani-grembo-bichon-melitaeus": ["compagnia-corte"],
  "pred-spaniel-nani-corti-europee": ["compagnia-corte"],
  "pred-cani-corte-imperiale-estasia": ["compagnia-corte"],
  "pred-cani-precolombiani": ["compagnia-corte", "guardia-difesa"],
};

let functionalMatrix;
if (optionalMatrixFile?.categories && optionalMatrixFile?.cells) {
  functionalMatrix = {
    source_status: "flusso3-completo",
    disclaimer_it: "Matrice multifunzionale caricata direttamente dal database strutturato del Flusso 3.",
    disclaimer_en: "Multifunctional matrix loaded directly from the structured Flusso 3 database.",
    categories: optionalMatrixFile.categories,
    cells: optionalMatrixFile.cells,
  };
} else {
  const cells = [];
  for (const t of taxa) {
    if (t.categoria === "selvatico" || t.categoria === "paleogenomico") continue;
    const predId = t.ancora_predecessore?.predecessor_id;
    const pred = predId ? predecessoriMap[predId] : null;
    const fns = predId ? PREDECESSOR_DOCUMENTED_FUNCTIONS[predId] ?? [] : [];
    for (const fnId of fns) {
      cells.push({
        taxon_id: t.id,
        function_id: fnId,
        period: "storico",
        area: pred?.area_geografica ?? t.origin,
        value: 1,
        evidence_level: "documentato-storicamente",
        fonti: pred?.fonti ?? t.fonti.slice(0, 2),
        note: `Funzione storica documentata dal ceppo predecessore "${pred?.nome ?? predId}". Le altre funzioni non documentate restano ND (non 0).`,
      });
    }
  }
  functionalMatrix = {
    source_status: "provvisorio-da-predecessori-in-attesa-flusso3",
    disclaimer_it:
      "Integrazione provvisoria derivata dai 36 predecessori storici verificati (ricerca/predecessori-storici.json): mostra solo le funzioni storiche documentate come presenti (1). Tutte le altre celle sono esplicitamente ND (mai trasformate in 0). Pronta ad assorbire automaticamente ricerca/matrice-funzionale.json del Flusso 3.",
    disclaimer_en:
      "Provisional integration derived from the 36 verified historical predecessors (ricerca/predecessori-storici.json): displays only historically documented functions (1). All other cells remain explicitly ND (never coerced to 0). Ready to auto-ingest Flusso 3's ricerca/matrice-funzionale.json.",
    categories: FUNCTION_CATEGORIES,
    cells,
  };
}

// ── 11. Tappe, Fonti, Insights e Output ────────────────────────────────────
const EXTRA_MILESTONE_TAXA = {
  "wolf-event-1-8ma": ["canis-etruscus"],
  "canis-mosbachensis": ["canis-mosbachensis"],
  "canis-variabilis-360ka": ["canis-variabilis"],
  "erralla-17ka": ["cane-erralla"],
  "bonn-oberkassel-basura-kesslerloch": [
    "cane-pinarbasi",
    "cane-bonn-oberkassel",
    "cane-basura",
    "cane-kesslerloch",
  ],
  "cinque-lignaggi-11ka": ["cane-zhokhov"],
  "neolitico-dual-ancestry-amy2b": ["cane-newgrange"],
  "dalmata-formazione-xiv-xv": ["dalmata"],
  "crescenzi-gaston-phebus-kuhhund": ["altdeutsche-hutehunde"],
  "terranova-inversione-1766-1890": ["terranova", "landseer"],
  "weimaraner-1897-pastore-tedesco-1899": ["weimaraner", "altdeutsche-hutehunde"],
  "saarloos-1935-clc-1955": ["saarloos", "cane-lupo-cecoslovacco", "american-wolfdog"],
};

const tappe = cronologia.tappe.map((t) => {
  const extra = EXTRA_MILESTONE_TAXA[t.id] ?? [];
  const merged = [...new Set([...(t.taxa_correlati ?? []), ...extra])].filter((id) =>
    taxonById.has(id),
  );
  return { ...t, taxa_correlati: merged };
});

const fontiMap = {};
for (const f of catalogoFonti.fonti) {
  fontiMap[f.id] = {
    id: f.id,
    categoria: f.categoria,
    stato_locale: f.stato_locale,
    titolo: f.titolo,
    autori: f.autori,
    anno: f.anno ?? null,
    sede: f.sede ?? "",
    doi: f.doi ?? null,
    url_doi: f.url_doi ?? null,
    url_diretto: f.url_diretto ?? null,
    dati_chiave: f.dati_chiave ?? [],
  };
}

const insights = [
  { id: "lupo-euroasiatico", label_it: "Radice selvatica", label_en: "Wild root", detail_it: "Lupo grigio", detail_en: "Eurasian Wolf" },
  { id: "greenland", label_it: "9.500 anni continui", label_en: "9,500 yrs continuous", detail_it: "Cane Groenlandia", detail_en: "Greenland Dog" },
  { id: "pharaoh", label_it: "Mito faraonico smentito", label_en: "Pharaoh myth debunked", detail_it: "Cane dei faraoni", detail_en: "Pharaoh Hound" },
  { id: "greyhound", label_it: "UK Rural (~1 ka)", label_en: "UK Rural (~1 ka)", detail_it: "Levriero inglese", detail_en: "Greyhound" },
  { id: "tibetan-mastiff", label_it: "Asian Spitz, non molosso", label_en: "Asian Spitz, not mastiff", detail_it: "Mastino tibetano", detail_en: "Tibetan Mastiff" },
  { id: "terranova", label_it: "Inversione MITF 1840–90", label_en: "MITF sweep 1840–90", detail_it: "Terranova", detail_en: "Newfoundland" },
  { id: "dalmata", label_it: "ROH ~500 anni (Ne=69)", label_en: "ROH ~500 yrs (Ne=69)", detail_it: "Dalmata", detail_en: "Dalmatian" },
  { id: "lupo-italiano", label_it: "Racconto vs genomica", label_en: "Story vs genomics", detail_it: "Lupo Italiano", detail_en: "Lupo Italiano" },
  { id: "cane-lupo-cecoslovacco", label_it: "Ibrido F4 (1955)", label_en: "F4 Wolfdog (1955)", detail_it: "Lupo Cecoslovacco", detail_en: "Czechoslovakian Wolfdog" },
  { id: "maremma", label_it: "Nodo dei tratturi", label_en: "Transhumance hub", detail_it: "Maremmano", detail_en: "Maremma Sheepdog" },
  { id: "fonnese", label_it: "Isolato, ponte col GSD", label_en: "Isolated, GSD bridge", detail_it: "Cane Fonnese", detail_en: "Cane Fonnese" },
  { id: "cane-villaggio-centroasiatico", label_it: "Villaggio proiettato (Spatola)", label_en: "Projected Village (Spatola)", detail_it: "Villaggio Centroasiatico", detail_en: "Central Asian Village" },
];

const plinkCount = taxa.filter((t) => t.coordinate_stato === "calcolate-da-plink-parker-2017").length;
const spatolaCount = taxa.filter((t) => t.coordinate_stato === "calcolate-proiezione-spatola-2022").length;
const calcTotal = plinkCount + spatolaCount;
const interpOrGraphic = taxa.length - calcTotal;
const storicoCount = taxa.filter((t) => t.livello_storico === "completo-3-ancore").length;
const paleoCount = taxa.filter((t) => t.categoria === "paleogenomico").length;

const dataset = {
  schema_version: "2.2",
  generated_at: new Date().toISOString().slice(0, 10),
  genetic_space_version: SPACE_VERSION,
  coordinate_source: `Spazio congelato ${SPACE_VERSION} (${plinkCount} Parker 2017 + ${spatolaCount} Spatola 2022 proiezione ortogonale = ${calcTotal} calcolati) + ${interpOrGraphic} con coordinate interpolate/grafiche separate`,
  counts: {
    totale: taxa.length,
    plink_reali: plinkCount,
    spatola_proiettati: spatolaCount,
    calcolati_totali: calcTotal,
    interpolati_o_grafici: interpOrGraphic,
    storico_completo: storicoCount,
    master_viventi: enrichedVoci.length,
    paleogenomici: paleoCount,
    predecessori_condivisi: predecessoriOrder.length,
    entita_fantasma: ghostEntities.length,
    relazioni_tipizzate: relations.length,
  },
  epoche: cronologia.epoche,
  tappe,
  cladi_parker: cladiParker,
  cladi_parker_order: cladiParkerOrder,
  lignaggi_dutrow: lignaggiDutrow,
  lignaggi_dutrow_order: lignaggiDutrowOrder,
  popolazioni_ancestrali: popolazioniAncestrali,
  popolazioni_ancestrali_order: popolazioniAncestraliOrder,
  predecessori: predecessoriMap,
  predecessori_order: predecessoriOrder,
  ghost_entities: ghostEntities,
  relations,
  functional_matrix: functionalMatrix,
  fonti: fontiMap,
  taxa,
  edges,
  insights,
};

mkdirSync(resolve(APP_ROOT, "src/data/generated"), { recursive: true });
writeFileSync(resolve(APP_ROOT, "src/data/generated/canis-v2.json"), JSON.stringify(dataset, null, 2), "utf8");

console.log(
  `Dataset di base generato: ${taxa.length} taxa (${plinkCount} Parker PLINK + ${spatolaCount} Spatola ortogonali = ${calcTotal} calcolati, ${storicoCount} storico completo, ${paleoCount} paleogenomici), ${predecessoriOrder.length} predecessori condivisi, ${ghostEntities.length} entita fantasma, ${relations.length} relazioni tipizzate, ${functionalMatrix.cells.length} celle funzionali, ${Object.keys(fontiMap).length} fonti.`,
);
