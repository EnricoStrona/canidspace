import { descendants } from "@/data/ancient-types";
import { BREEDS } from "@/data/breeds";
import { isHidden, isMatch, type ViewFilter } from "@/components/canis/filter";
import { isConfirmed, linkedBreeds } from "@/components/canis/links";

/** Quanto si vede una razza, da 0 (non disegnata) a 1. */
const FULL = 1;
/** Collegata a quella selezionata: evidente, ma meno. */
const LINKED = 0.75;
/** Collegata, ma con un legame non confermato. */
const LINKED_WEAK = 0.55;
/** Fuori dai gruppi o dalla ricerca, con gli altri attenuati. */
const DIM = 0.26;
/** Né selezionata né collegata: resta sullo sfondo, per non perdere l'insieme. */
const FADED = 0.24;

export type FocusState = ViewFilter & {
  selected: number | null;
  /** Antenato o tipo antico aperto. */
  ancient: string | null;
  hovered: number | null;
  linkMode: "nascosti" | "discreti" | "evidenti";
};

/** Razze collegate a quella selezionata, o derivate dal tipo antico aperto, e visibili con i filtri attuali. */
export function connected(state: Omit<FocusState, "hovered" | "query">): number[] {
  if (state.selected == null) return descendants(state.ancient).filter((index) => !isHidden(index, state));
  if (state.linkMode === "nascosti") return [];
  return linkedBreeds(state.selected)
    .map(({ index }) => index)
    .filter((index) => !isHidden(index, state));
}

/** Visibilità di ogni razza, nell'ordine di BREEDS. Senza una selezione si vede tutto l'insieme. */
export function visibility(state: FocusState): number[] {
  const near = new Set(connected(state));
  const sure = new Set(
    state.selected == null
      ? []
      : linkedBreeds(state.selected)
          .filter(isConfirmed)
          .map(({ index }) => index),
  );
  return BREEDS.map((_, index) => {
    if (isHidden(index, state)) return 0;
    if (index === state.selected) return FULL;
    if (state.selected == null && near.size > 0) return near.has(index) ? FULL : index === state.hovered ? LINKED : FADED;
    if (state.selected == null) return index === state.hovered || isMatch(index, state) ? FULL : DIM;
    if (index === state.hovered) return LINKED;
    if (!near.has(index)) return FADED;
    return sure.has(index) ? LINKED : LINKED_WEAK;
  });
}

/** Con una selezione rispondono al puntatore solo le razze che si vedono. */
export function reachable(state: FocusState): Set<number> {
  if (state.selected != null) return new Set([state.selected, ...connected(state)]);
  return new Set(BREEDS.map((_, index) => index).filter((index) => !isHidden(index, state)));
}
