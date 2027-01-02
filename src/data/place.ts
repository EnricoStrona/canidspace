// Da dove viene il posto di una voce: i quattro casi dell'etichetta nella scheda.
import type { GhostEntity, Taxon } from "@/data/types";

export type Place = "calcolata" | "studio" | "ipotizzata" | "indicativa";

/** Colori scelti da Enrico: dal verde pieno al bianco pieno, con lo studio al 66% di verde e l'ipotesi al 30%. */
export const PLACE: Record<Place, { color: string; it: string; en: string }> = {
  calcolata: { color: "#3ecf7c", it: "Posizione calcolata dal DNA", en: "Position computed from DNA" },
  studio: { color: "#8bdca2", it: "Posizione da uno studio", en: "Position from a study" },
  ipotizzata: { color: "#c6e8cb", it: "Posizione ipotizzata dai parenti", en: "Position inferred from relatives" },
  indicativa: { color: "#f3f1ec", it: "Posizione indicativa", en: "Indicative position" },
};

export function placeOf(entry: Taxon | GhostEntity): Place {
  const posto = entry.graphical_coords.posto;
  if (posto === "misurata" || entry.scientific_coords?.kind === "calculated") return "calcolata";
  return posto === "studio" || posto === "ipotizzata" ? posto : "indicativa";
}
