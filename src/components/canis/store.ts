import { create } from "zustand";
import { BREEDS, type CladeId } from "@/data/breeds";
import { isHidden } from "@/components/canis/filter";

export type NavMode = "orbit" | "fly";
export type SortKey = "antiquity" | "diversity" | "name" | "distance";
export type LinkMode = "nascosti" | "discreti" | "evidenti";
export type Sheet = "none" | "atlas" | "dossier";

type CanisState = {
  mode: NavMode;
  selected: number | null;
  /** Antenato di cui sono aperte le note. */
  ancient: string | null;
  hovered: number | null;
  query: string;
  groups: CladeId[];
  hideOthers: boolean;
  sort: SortKey;
  antiquityScale: number;
  diversityScale: number;
  linkMode: LinkMode;
  intro: boolean;
  sheet: Sheet;
  focusToken: number;
  homeToken: number;
  frameSet: readonly number[];
  frameToken: number;
  setMode: (mode: NavMode) => void;
  setHovered: (index: number | null) => void;
  select: (index: number | null, frame?: boolean) => void;
  setAncient: (ancient: string | null) => void;
  setQuery: (query: string) => void;
  toggleGroup: (clade: CladeId) => void;
  clearGroups: () => void;
  setHideOthers: (value: boolean) => void;
  /** Rende visibile una razza: azzera la ricerca e, se è nascosta, aggiunge il suo gruppo a quelli isolati. */
  reveal: (index: number) => void;
  setSort: (sort: SortKey) => void;
  setAntiquityScale: (value: number) => void;
  setDiversityScale: (value: number) => void;
  setLinkMode: (value: LinkMode) => void;
  dismissIntro: () => void;
  openIntro: () => void;
  setSheet: (sheet: Sheet) => void;
  frameSelected: () => void;
  frameBreeds: (indices: readonly number[]) => void;
  home: () => void;
};

/** Una razza nascosta non può restare selezionata né sotto il puntatore. */
function applyFilter(state: CanisState, next: Partial<Pick<CanisState, "groups" | "hideOthers">>): Partial<CanisState> {
  const filter = { groups: next.groups ?? state.groups, hideOthers: next.hideOthers ?? state.hideOthers };
  const drop = (index: number | null) => (index != null && isHidden(index, filter) ? null : index);
  const selected = drop(state.selected);
  return {
    ...filter,
    selected,
    hovered: drop(state.hovered),
    sheet: selected == null && state.sheet === "dossier" ? "none" : state.sheet,
  };
}

export const useCanis = create<CanisState>((set) => ({
  mode: "orbit",
  selected: null,
  ancient: null,
  hovered: null,
  query: "",
  groups: [],
  hideOthers: true,
  sort: "antiquity",
  antiquityScale: 1,
  diversityScale: 1,
  linkMode: "discreti",
  intro: true,
  sheet: "none",
  focusToken: 0,
  homeToken: 0,
  frameSet: [],
  frameToken: 0,
  setMode: (mode) => set({ mode }),
  setHovered: (hovered) => set({ hovered }),
  select: (selected, frame) =>
    set((state) => ({
      selected,
      ancient: null,
      focusToken: frame && selected != null ? state.focusToken + 1 : state.focusToken,
      mode: frame && selected != null ? "orbit" : state.mode,
      sheet: selected == null && state.sheet === "dossier" ? "none" : state.sheet,
    })),
  // Si apre senza razze selezionate, così la sagoma è in vista.
  setAncient: (ancient) => set((state) => (ancient ? { ancient, selected: null, sheet: state.sheet === "dossier" ? "none" : state.sheet } : { ancient })),
  setQuery: (query) => set({ query }),
  toggleGroup: (clade) =>
    set((state) =>
      applyFilter(state, {
        groups: state.groups.includes(clade)
          ? state.groups.filter((id) => id !== clade)
          : [...state.groups, clade],
      }),
    ),
  clearGroups: () => set({ groups: [] }),
  setHideOthers: (hideOthers) => set((state) => applyFilter(state, { hideOthers })),
  reveal: (index) =>
    set((state) => {
      const groups = isHidden(index, state) ? [...state.groups, BREEDS[index]!.clade] : state.groups;
      return { query: "", groups };
    }),
  setSort: (sort) => set({ sort }),
  setAntiquityScale: (antiquityScale) => set({ antiquityScale }),
  setDiversityScale: (diversityScale) => set({ diversityScale }),
  setLinkMode: (linkMode) => set({ linkMode }),
  dismissIntro: () => {
    try {
      sessionStorage.setItem("canis-intro", "1");
    } catch {
      /* sessione non disponibile */
    }
    // I pannelli compaiono ora: si reinquadra il campo nello spazio che resta.
    set((state) => ({ intro: false, homeToken: state.homeToken + 1 }));
  },
  openIntro: () => set({ intro: true, sheet: "none" }),
  setSheet: (sheet) => set({ sheet }),
  frameSelected: () =>
    set((state) => ({
      focusToken: state.selected != null ? state.focusToken + 1 : state.focusToken,
      mode: "orbit",
    })),
  frameBreeds: (frameSet) =>
    set((state) => ({ frameSet, frameToken: state.frameToken + 1, mode: "orbit" })),
  home: () =>
    set((state) => ({
      homeToken: state.homeToken + 1,
      mode: "orbit",
    })),
}));
