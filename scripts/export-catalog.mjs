// Scrive export/canis-dataset.json e .csv, per chi li cerca su GitHub. Mai in public/: l'app non li offre e il sito non li serve (scelta di Enrico).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_ROOT = resolve(__dirname, "..");
const dataset = JSON.parse(
  readFileSync(resolve(APP_ROOT, "src/data/generated/canis-v2.json"), "utf8"),
);

const exportDir = resolve(APP_ROOT, "export");
mkdirSync(exportDir, { recursive: true });

function write(filename, content) {
  writeFileSync(resolve(exportDir, filename), content, "utf8");
}

// 1. JSON
write("canis-dataset.json", JSON.stringify(dataset, null, 2));

// 2. CSV: le date come le dà la fonte, l'anno solo dove non c'è altro
const date = (a) => a?.quando?.it ?? a?.anno_ce_approx ?? a?.anno_ce;
const esc = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
const header = [
  "id",
  "nome_it",
  "nome_en",
  "categoria",
  "livello_storico",
  "posizione",
  "status_cinofilo",
  "certezza_continuita",
  "clade_parker",
  "lignaggio_dutrow",
  "popolazione_ancestrale",
  "diversita",
  "F",
  "Ho_plink",
  "He_plink",
  "origine",
  "x",
  "y",
  "z",
  "ancora_1_lignaggio",
  "popolazioni_del_passato",
  "testimonianza_piu_antica",
  "razza_moderna",
  "fonti",
  "nota",
].join(";");

const lines = [header];
for (const t of dataset.taxa) {
  lines.push(
    [
      t.id,
      t.nome,
      t.nome_en,
      t.categoria,
      t.livello_storico,
      t.scientific_coords?.kind === "calculated" || t.graphical_coords.posto === "misurata" ? "calcolata" : (t.graphical_coords.posto ?? "indicativa"),
      t.status_cinofilo,
      t.certezza_continuita,
      dataset.cladi_parker[t.clade_parker]?.nome ?? t.clade_parker,
      dataset.lignaggi_dutrow[t.lignaggio_dutrow]?.nome ?? t.lignaggio_dutrow,
      t.popolazione_ancestrale
        ? (dataset.popolazioni_ancestrali[t.popolazione_ancestrale]?.nome ?? t.popolazione_ancestrale)
        : "",
      t.diversity.toFixed(2),
      t.inbreeding_F != null ? t.inbreeding_F.toFixed(3) : "",
      t.plink ? t.plink.ho_osservata.toFixed(4) : "",
      t.plink ? t.plink.he_attesa_unbiased.toFixed(4) : "",
      t.origin,
      t.x,
      t.y,
      t.z,
      date(t.ancora_1_lignaggio) ?? t.ancore_stato?.lignaggio_genetico ?? "ND",
      dataset.ghost_entities.filter((g) => g.relazioni_derivate.some((r) => r.target_taxon_id === t.id)).map((g) => g.nome_breve).join(", "),
      date(t.ancora_2_tipo_storico) ?? t.ancore_stato?.tipo_storico ?? "ND",
      date(t.ancora_3_standard_moderno) ?? t.ancore_stato?.standard_moderno ?? "ND",
      t.fonti.join(", "),
      t.note,
    ]
      .map(esc)
      .join(";"),
  );
}
write("canis-dataset.csv", "\ufeff" + lines.join("\n"));

console.log("Esportato: export/ (canis-dataset.json, canis-dataset.csv)");
