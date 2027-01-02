// Selezione come in CanidSpace 1.16: la razza scelta piena, le collegate un po' attenuate,
// il resto sullo sfondo ma visibile. Valgono solo i legami della razza scelta.
import { DATASET, TAXA, TAXON_INDEX } from "@/data/dataset";

/** Che cosa vuol dire una linea fra due razze. */
export const LINE_MEANING = {
  it: "Linea piena fra due razze: la parentela è confermata dalle nostre misure del DNA. Linea tratteggiata: non l'abbiamo confermata, anche se uno studio o un documento ne parla.",
  en: "Solid line between two breeds: our DNA measures confirm the kinship. Dashed line: we have not confirmed it, even if a study or a document reports it.",
};

/** Quanto si vede una razza (1 = piena). */
export const FULL = 1;
export const LINKED = 0.78;
export const LINKED_WEAK = 0.48;
export const FADED = 0.17;

export type Link = { a: number; b: number; sure: boolean };

const pairs = new Map<string, Link>();
function add(a: number | undefined, b: number | undefined, sure: boolean) {
  if (a === undefined || b === undefined || a === b) return;
  const key = a < b ? `${a}-${b}` : `${b}-${a}`;
  if (!pairs.has(key)) pairs.set(key, { a, b, sure });
}
// legami del catalogo, poi la più vicina nel DNA dentro lo stesso gruppo (non confermata)
for (const e of DATASET.edges) add(TAXON_INDEX[e.a], TAXON_INDEX[e.b], e.certainty === "certo");
TAXA.forEach((t, i) => {
  const near = t.vicini.map((v) => TAXON_INDEX[v.id]).find((j) => j !== undefined && TAXA[j]!.gruppo === t.gruppo);
  add(i, near, false);
});

const byTaxon = new Map<number, { index: number; sure: boolean }[]>();
for (const { a, b, sure } of pairs.values()) {
  byTaxon.set(a, [...(byTaxon.get(a) ?? []), { index: b, sure }]);
  byTaxon.set(b, [...(byTaxon.get(b) ?? []), { index: a, sure }]);
}
// le voci senza legami genetici (senza DNA) usano le relazioni storiche, sempre come non confermate
for (const r of DATASET.relations) {
  if (r.source_kind !== "taxon" || r.target_kind !== "taxon") continue;
  const a = TAXON_INDEX[r.source_id];
  const b = TAXON_INDEX[r.target_id];
  if (a === undefined || b === undefined || a === b) continue;
  for (const [from, to] of [[a, b], [b, a]] as const) {
    if (TAXA[from]!.scientific_coords.kind === "calculated") continue;
    const list = byTaxon.get(from) ?? [];
    if (!list.some((l) => l.index === to)) byTaxon.set(from, [...list, { index: to, sure: false }]);
  }
}

const edgeOf = new Map(DATASET.edges.map((e) => [[e.a, e.b].sort().join("|"), e]));

/** Da dove viene la linea fra due voci; senza un legame del catalogo è la più vicina nel gruppo, o una relazione storica. */
export function linkOrigin(a: number, b: number): { kind: "misurato" | "studio" | "stima" | "vicino" | "storia" | "preistorico"; studio?: { label: string; url: string }; motivo?: string } {
  const ta = TAXA[a]!, tb = TAXA[b]!;
  const e = edgeOf.get([ta.id, tb.id].sort().join("|"));
  if (e) return e.kind === "preistorico" ? { kind: "preistorico" } : { kind: e.prova ?? "stima", studio: e.studio, motivo: e.motivo };
  return { kind: pairs.has(a < b ? `${a}-${b}` : `${b}-${a}`) ? "vicino" : "storia" };
}

export function linkedTaxa(index: number): readonly { index: number; sure: boolean }[] {
  return byTaxon.get(index) ?? [];
}
