import * as data from "@/data/breeds";
import type { Breed } from "@/data/breeds";

/**
 * Campi del catalogo che possono non esserci ancora: provenienza dei valori,
 * fonti e vicinanze genetiche. Se mancano, l'interfaccia resta quella di base.
 */
export type Status = "measured" | "uncertain" | "estimate";
export type LinkStatus = "measured" | "published" | "estimate";
export type Source = { label: string; url: string };

type BreedExtras = {
  positionStatus?: Status;
  diversityStatus?: Status;
  antiquityStatus?: Status;
  /** Numero di cani analizzati. */
  samples?: number;
  /** Chiavi di SOURCES. */
  sources?: readonly string[];
};
type CatalogExtras = {
  SOURCES?: Readonly<Record<string, Source>>;
  BRIDGE_INFO?: Readonly<Record<string, { status: LinkStatus; source?: string }>>;
  GENETIC_NEIGHBOURS?: Readonly<Record<string, readonly { id: string; distance: number }[]>>;
};

const catalog = data as unknown as CatalogExtras;

export const SOURCES = catalog.SOURCES ?? {};
export const GENETIC_NEIGHBOURS = catalog.GENETIC_NEIGHBOURS;

export function provenance(breed: Breed): BreedExtras {
  return breed as Breed & BreedExtras;
}

export function bridgeInfo(a: string, b: string): { status: LinkStatus; source?: string } | undefined {
  return catalog.BRIDGE_INFO?.[`${a}|${b}`] ?? catalog.BRIDGE_INFO?.[`${b}|${a}`];
}

/** Quante posizioni sono misurate, incerte o stimate; null se il catalogo non lo dice ancora. */
export const POSITION_COUNTS: Record<Status, number> | null = data.BREEDS.some(
  (breed) => provenance(breed).positionStatus,
)
  ? data.BREEDS.reduce(
      (counts, breed) => {
        counts[provenance(breed).positionStatus ?? "estimate"] += 1;
        return counts;
      },
      { measured: 0, uncertain: 0, estimate: 0 },
    )
  : null;
