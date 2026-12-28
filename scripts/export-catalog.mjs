// Esporta il catalogo CanidSpace in un dataset statico condivisibile:
//   export/canis-dataset.json   — JSON completo, machine-readable
//   export/canis-dataset.csv    — CSV (importabile in Excel/GSheets/Notion)
//   export/canis-atlas.html     — pagina statica autonoma (tabella cercabile + scatter 2D)
// Da eseguire con:  node --experimental-strip-types scripts/export-catalog.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { BREEDS, CLADES, CLADE_ORDER, BRIDGES, BRIDGE_INFO, SOURCES, INSIGHTS } from "../src/data/breeds.ts";

mkdirSync("export", { recursive: true });

// ── 1. JSON ────────────────────────────────────────────────────────────────
const doc = {
  titolo: "CanidSpace — Campo genetico delle razze canine",
  descrizione: "An interactive 3D atlas exploring genetic relationships and diversity among domestic dogs, village dogs and wolves.",
  note: "Posizioni calcolate da distanze genetiche (metodo in docs/METHOD.md). diversity = eterozigosi relativa; antiquity = quota da 0 a 1, logaritmo dell'età in anni; tipo_eta: founding = anno di creazione, type = prima testimonianza di quel tipo di cane: dice che esisteva già, non quando è nato (età minima), lineage = stima dal DNA, assumed = ipotesi. Per i tipi tre date restano separate: prima_testimonianza_testo, origine_tipo (origine_tipo_stato: study = stimata da uno studio, unknown = nessuna stima trovata) e razza_moderna (standard, club, libro genealogico o riconoscimento; in evento_eta e anno). certezza_fonte (high, medium, low): quanto la fonte descrive quel tipo di cane; continuita con la razza di oggi: dna = sostenuta da DNA antico almeno in parte, plausible = non dimostrata, weak = incerta. Stato di ogni valore: measured, uncertain (meno di 3 animali), estimate.",
  fonti: SOURCES,
  cladi: CLADE_ORDER.map((id) => ({ id, ...CLADES[id] })),
  razze: BREEDS.map((b) => ({
    id: b.id,
    nome: b.name,
    clade: b.clade,
    clade_label: CLADES[b.clade].label,
    antichita: b.antiquity,
    eta_anni: b.age,
    tipo_eta: b.ageKind,
    intervallo_eta: b.ageRange,
    evento_eta: b.ageEvent,
    anno: b.ageYear,
    tipo_antico: b.ageType,
    prima_testimonianza: b.ageRecord,
    certezza_fonte: b.ageCertainty,
    continuita: b.ageContinuity,
    anni_dna_antico: b.ageDnaYears,
    fonte_eta: b.ageSource,
    diversita: b.diversity,
    origine: b.origin,
    formazione: b.formed,
    x: CLADES[b.clade].x + b.ox,
    z: CLADES[b.clade].z + b.oz,
    descrizione: b.about,
    fonte_descrizione: b.aboutSource,
    nota: b.note,
    prima_testimonianza_testo: b.ageKind === "type" ? b.ageKnown : undefined,
    eta_documentata: b.ageKind === "type" ? undefined : b.ageKnown,
    origine_tipo_stato: b.startStatus,
    origine_tipo: b.startNote,
    origine_tipo_fonti: b.startSources,
    razza_moderna: b.modernNote,
    razza_moderna_fonte: b.modernSource,
    ramo_separato: b.branch,
    eta_ipotesi: b.ageGuess,
    nota_diversita: b.divNote,
    stato_posizione: b.positionStatus,
    stato_diversita: b.diversityStatus,
    campioni: b.samples,
    fonti: b.sources,
  })),
  ponti: BRIDGES.map(([a, b]) => ({ a, b, ...BRIDGE_INFO[`${a}|${b}`] })),
  approfondimenti: INSIGHTS,
};
writeFileSync("export/canis-dataset.json", JSON.stringify(doc, null, 2));

// ── 2. CSV ────────────────────────────────────────────────────────────────
const esc = (s) => `"${String(s).replace(/"/g, '""')}"`;
const header = "id;nome;clade;eta_anni;tipo_eta;certezza_fonte;continuita;fonte_eta;antichita;diversita;origine;formazione;x;z;descrizione;nota;testimonianza_o_eta;origine_tipo;razza_moderna;eta_ipotesi;nota_diversita;stato_posizione;campioni";
const lines = [header];
for (const b of BREEDS) {
  lines.push([b.id, b.name, b.clade, b.age, b.ageKind, b.ageCertainty ?? "", b.ageContinuity ?? "", b.ageSource?.url ?? "", b.antiquity, b.diversity, b.origin, b.formed, CLADES[b.clade].x + b.ox, CLADES[b.clade].z + b.oz, b.about, b.note, b.ageKnown, b.startNote ?? "", b.modernNote ?? "", b.ageGuess, b.divNote, b.positionStatus, b.samples].map(esc).join(";"));
}
writeFileSync("export/canis-dataset.csv", "\ufeff" + lines.join("\n"));

// ── 3. HTML statico autonomo ─────────────────────────────────────────────
const colorCache = {};
const sw = (id) => CLADES[id].color;
const rows = BREEDS.map((b, i) => {
  return `<tr data-q="${esc(b.name + " " + b.origin + " " + CLADES[b.clade].label).replace(/"/g, "").toLowerCase()}">
    <td><span class="dot" style="background:${sw(b.clade)}"></span>${b.name}</td>
    <td>${CLADES[b.clade].label}</td>
    <td class="num">${b.ageKind === "founding" ? "" : b.ageKind === "type" ? "≥" : "~"}${b.age}</td>
    <td class="num">${b.diversity.toFixed(2)}</td>
    <td>${b.origin}</td>
    <td class="dim">${b.about} ${b.note}</td>
  </tr>`;
}).join("");

const scatter = BREEDS.map((b) => {
  // scatter: x = diversity(0..1), y = antiquity(0..1) — con colori per clade
  const x = 60 + b.diversity * 820;
  const y = 420 - b.antiquity * 360;
  return `<circle cx="${x}" cy="${y}" r="${3 + b.diversity * 7}" fill="${sw(b.clade)}" opacity="0.75">
    <title>${b.name} — ${b.ageKind === "type" ? "esisteva già " + b.age + " anni fa" : b.age + " anni"}, diversità ${b.diversity.toFixed(2)}</title></circle>`;
}).join("");

const legend = CLADE_ORDER.map((id) => `<span class="lg"><i class="dot" style="background:${sw(id)}"></i>${CLADES[id].label}</span>`).join(" ");

const html = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CanidSpace — Atlante genetico delle razze canine</title>
<meta name="description" content="An interactive 3D atlas exploring genetic relationships and diversity among domestic dogs, village dogs and wolves.">
<style>
  :root{color-scheme:dark}
  *{box-sizing:border-box}
  body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#0a0b0e;color:#d8dce4;line-height:1.5}
  header{padding:28px 32px 12px;max-width:1100px;margin:0 auto}
  h1{font-family:Georgia,serif;font-size:2.4rem;margin:0;letter-spacing:.04em}
  .sub{color:#8d95a3;max-width:760px;font-size:.95rem}
  .wrap{max-width:1100px;margin:0 auto;padding:8px 32px 60px}
  .scatter{background:#0e1014;border:1px solid #1e2229;border-radius:12px;padding:16px;margin:18px 0}
  .legend{display:flex;flex-wrap:wrap;gap:12px;margin:12px 0 4px;font-size:.85rem;color:#aab2bf}
  .lg{display:inline-flex;align-items:center;gap:5px}
  .dot{display:inline-block;width:10px;height:10px;border-radius:50%}
  .axis{fill:#8d95a3;font-size:11px}
  input[type=search]{width:100%;max-width:420px;padding:10px 14px;border-radius:10px;border:1px solid #2a313c;background:#11141a;color:#e6eaf0;font-size:.95rem;margin:14px 0}
  table{width:100%;border-collapse:collapse;font-size:.9rem}
  th,td{text-align:left;padding:9px 10px;border-bottom:1px solid #1a1f26;vertical-align:top}
  th{position:sticky;top:0;background:#0a0b0e;color:#9aa3b1;font-weight:600;font-size:.8rem;text-transform:uppercase;letter-spacing:.04em}
  .num{font-variant-numeric:tabular-nums;white-space:nowrap}
  .dim{color:#8d95a3;font-size:.83rem;max-width:440px}
  tr:hover td{background:#10141b}
  footer{padding:20px 32px;color:#6f7886;font-size:.8rem;max-width:1100px;margin:0 auto}
  @media(max-width:640px){.wrap,header,footer{padding-left:16px;padding-right:16px}}
</style>
</head>
<body>
<header>
  <h1>CanidSpace</h1>
  <p class="sub">Atlante della distanza genetica, della diversità interna e dell’età di ${BREEDS.length} razze e popolazioni canine. In alto il lupo e le sue sottospecie (la radice selvatica); i cani di villaggio sono la diversità pre-razza. Esportazione statica del campo interattivo.</p>
</header>
<div class="wrap">
  <div class="scatter">
    <svg viewBox="0 0 960 460" width="100%" role="img" aria-label="Scatter: diversità (orizzontale) per età in anni, scala logaritmica (verticale)">
      <rect width="960" height="460" fill="#0e1014"/>
      <line x1="60" y1="40" x2="60" y2="420" stroke="#2a313c"/>
      <line x1="60" y1="420" x2="920" y2="420" stroke="#2a313c"/>
      <text class="axis" x="880" y="440">diversità →</text>
      <text class="axis" x="10" y="30" transform="rotate(-90 10 30)" >età →</text>
      ${scatter}
    </svg>
    <div class="legend">${legend}</div>
  </div>
  <input type="search" id="q" placeholder="Cerca una razza, origine o gruppo…" oninput="filtra()">
  <table id="tbl">
    <thead><tr><th>Razza</th><th>Gruppo</th><th>Età minima (anni; ≥ esisteva già; ~ stima)</th><th>Diversità</th><th>Origine</th><th>Nota</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</div>
<footer>
  Posizioni calcolate da distanze genetiche; età documentate, stimate dal DNA o ipotetiche, come indicato nei dati. Fonti: ${Object.values(SOURCES).map((f) => f.label).join(" · ")}. Gli indici sono relativi (0–1).
</footer>
<script>
  function filtra(){
    const q = document.getElementById('q').value.trim().toLowerCase();
    document.querySelectorAll('#tbl tbody tr').forEach(tr => {
      tr.style.display = (!q || tr.dataset.q.includes(q)) ? '' : 'none';
    });
  }
</script>
</body>
</html>`;
writeFileSync("export/canis-atlas.html", html);
// Copia anche come index.html per l'URL "pulito" su GitHub Pages.
writeFileSync("export/index.html", html);

console.log("Esportato:");
console.log("  export/canis-dataset.json  (" + BREEDS.length + " razze + " + CLADE_ORDER.length + " cladi + " + BRIDGES.length + " ponti)");
console.log("  export/canis-dataset.csv");
console.log("  export/canis-atlas.html   (pagina statica autonoma)");
