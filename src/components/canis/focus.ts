import { BREEDS } from "@/data/breeds";
import { isHidden, isMatch, type ViewFilter } from "@/components/canis/filter";
import { linkedBreeds } from "@/components/canis/links";

/** Quanto si vede una razza, da 0 (non disegnata) a 1. */
const FULL = 1;
/** Collegata a quella selezionata: evidente, ma meno. */
const LINKED = 0.42;
/** Fuori dai gruppi o dalla ricerca, con gli altri attenuati. */
const DIM = 0.26;
/** Né selezionata né collegata: appena un'ombra. */
const FADED = 0.045;

export type FocusState = ViewFilter & {
  selected: number | null;
  hovered: number | null;
  linkMode: "nascosti" | "discreti" | "evidenti";
};

/** Razze collegate a quella selezionata e visibili con i filtri attuali. */
export function connected(state: Omit<FocusState, "hovered" | "query">): number[] {
  if (state.selected == null || state.linkMode === "nascosti") return [];
  return linkedBreeds(state.selected)
    .map(({ index }) => index)
    .filter((index) => !isHidden(index, state));
}

/** Visibilità di ogni razza, nell'ordine di BREEDS. Senza una selezione si vede tutto l'insieme. */
export function visibility(state: FocusState): number[] {
  const near = new Set(connected(state));
  return BREEDS.map((_, index) => {
    if (isHidden(index, state)) return 0;
    if (index === state.selected) return FULL;
    if (state.selected == null) return index === state.hovered || isMatch(index, state) ? FULL : DIM;
    return near.has(index) || index === state.hovered ? LINKED : FADED;
  });
}

/** Con una selezione rispondono al puntatore solo le razze che si vedono. */
export function reachable(state: FocusState): Set<number> {
  if (state.selected != null) return new Set([state.selected, ...connected(state)]);
  return new Set(BREEDS.map((_, index) => index).filter((index) => !isHidden(index, state)));
}
