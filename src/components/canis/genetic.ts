import { useEffect, useState } from "react";

import { GENETIC_NEIGHBOURS } from "@/data/breeds";

/**
 * Dove finisce una parola e ne comincia un'altra, in distanza genetica. "none" è il livello
 * che nove coppie qualsiasi su dieci non raggiungono; gli altri due sono quelli dei testi
 * delle schede (analysis/profile_texts.py).
 */
export type Kinship = "close" | "relative" | "light" | "none";
const KINSHIP_LIMITS = { unrelated: 0.311, light: 0.306, relative: 0.295, close: 0.265 };

export function kinship(distance: number): Kinship {
  if (distance <= KINSHIP_LIMITS.close) return "close";
  if (distance <= KINSHIP_LIMITS.relative) return "relative";
  return distance <= KINSHIP_LIMITS.light ? "light" : "none";
}

/** Somiglianza da 0 (coppia qualsiasi) a 1 (le coppie più affini), per le barre. */
export function likeness(distance: number): number {
  return Math.min(1, Math.max(0, (KINSHIP_LIMITS.unrelated - distance) / 0.12));
}

type Affinity = { ids: string[]; affinity: number[][] };
type Lookup = (a: string, b: string) => number | null;

let loaded: Promise<Lookup> | null = null;

/**
 * La matrice contiene la condivisione genetica corretta (×10.000): zero per una coppia
 * non imparentata, di più per una affine. Le liste delle razze più affini danno invece la
 * distanza, cioè un valore di riferimento meno la condivisione. Il riferimento si ricava
 * dalle liste stesse, così resta giusto anche quando i dati vengono ricalcolati.
 */
function baseline(sharing: Lookup): number {
  const values = Object.entries(GENETIC_NEIGHBOURS).flatMap(([id, near]) =>
    near.flatMap((item) => {
      const shared = sharing(id, item.id);
      return shared === null ? [] : [item.distance + shared];
    }),
  );
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** La matrice pesa circa 200 KB: si scarica solo quando serve la prima volta. */
function load(): Promise<Lookup> {
  loaded ??= import("@/data/genetic-affinity.json").then((module) => {
    const { ids, affinity } = module.default as Affinity;
    const order = new Map(ids.map((id, index) => [id, index]));
    const sharing: Lookup = (a, b) => {
      const i = order.get(a);
      const j = order.get(b);
      if (i === undefined || j === undefined || i === j) return null;
      return affinity[Math.max(i, j)]![Math.min(i, j)]! / 10000;
    };
    const unrelated = baseline(sharing);
    return (a, b) => {
      const shared = sharing(a, b);
      return shared === null ? null : unrelated - shared;
    };
  });
  return loaded;
}

/** Distanza genetica fra due voci; null se una delle due non ha dati o la matrice non è ancora arrivata. */
export function useGeneticDistance(a: string | undefined, b: string | undefined): number | null {
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const wanted = a !== undefined;
  useEffect(() => {
    if (!wanted) return;
    let live = true;
    load()
      .then((next) => {
        if (live) setLookup(() => next);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [wanted]);
  return lookup && a !== undefined && b !== undefined ? lookup(a, b) : null;
}
