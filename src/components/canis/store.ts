import { create } from "zustand";
import type { ColorScheme, FunctionTime } from "@/data/dataset";
import type { TimelineScaleMode } from "@/data/timeline";
import type { DatasetScope, TaxonCategory } from "@/data/types";
import type { Lang } from "@/i18n/messages";
import { loadEnglish } from "@/i18n/tr";

/** Passi dopo la prima generazione: f = fra fratelli, a / b = reincrocio con una delle due razze. */
export type MuttStep = "f" | "a" | "b";

export type NavMode = "orbit" | "fly";
export type ViewMode = "3d" | "table" | "graph" | "diversity";
export type CameraPreset = "iso" | "front" | "back" | "right" | "left" | "top" | "bottom";
export type SortKey = "name" | "diversity" | "distance" | "lineage-year" | "standard-year";
export type MobileSheet = "none" | "atlas" | "dossier" | "timeline";

export type LinkMode = "nascosti" | "discreti" | "evidenti";

export type CanisState = {
  lang: Lang;
  datasetScope: DatasetScope;
  viewMode: ViewMode;
  navMode: NavMode;
  colorScheme: ColorScheme;
  selected: number | null;
  compared: number[];
  compareLimitHit: boolean;
  hovered: number | null;
  /** Popolazione del passato sotto il puntatore. */
  hoveredPast: string | null;
  query: string;
  groupFilter: string;
  categories: Record<TaxonCategory, boolean>;
  sort: SortKey;
  diversityScale: number;
  showPhyloLinks: boolean;
  showBridgeLinks: boolean;
  showAncestralShells: boolean;
  ancestralOpacity: number;
  showHistoricalLayer: boolean;
  hideOthers: boolean;
  linkMode: LinkMode;
  frameLinksToken: number;
  setHideOthers: (value: boolean) => void;
  setLinkMode: (mode: LinkMode) => void;
  frameLinks: () => void;
  selectedGhostId: string | null;
  pastToken: number;
  showReferenceAxes: boolean;
  showCladeLabels: boolean;
  atlasCollapsed: boolean;
  /** Funzioni scelte nel pannello principale, separate da virgola. */
  functionFilter: string;
  allFunctions: boolean;
  functionTime: FunctionTime;
  setFunctionTime: (time: FunctionTime) => void;
  setAllFunctions: (value: boolean) => void;
  /** Cresce quando cambia la scelta per funzione: la vista inquadra i cani trovati. */
  foundToken: number;
  distancesReady: boolean;
  onlyDocumented: boolean;
  toggleFunction: (id: string) => void;
  clearFunctions: () => void;
  setOnlyDocumented: (value: boolean) => void;
  muttOpen: boolean;
  muttA: string;
  muttB: string;
  muttSteps: MuttStep[];
  muttToken: number;
  setMuttOpen: (open: boolean) => void;
  setMutt: (patch: Partial<Pick<CanisState, "muttA" | "muttB" | "muttSteps">>) => void;
  englishReady: boolean;
  intro: boolean;
  mobileSheet: MobileSheet;

  timelineScale: TimelineScaleMode;
  zoomedEpoch: string | null;
  activeEpochFilter: string | null;
  activeMilestoneId: string | null;

  cameraPreset: CameraPreset | null;
  presetToken: number;
  focusToken: number;
  homeToken: number;

  setLang: (lang: Lang) => void;
  setDatasetScope: (scope: DatasetScope) => void;
  setViewMode: (view: ViewMode) => void;
  setNavMode: (mode: NavMode) => void;
  setColorScheme: (scheme: ColorScheme) => void;
  setHovered: (index: number | null, past?: string | null) => void;
  select: (index: number | null, frame?: boolean) => void;
  toggleCompare: (index: number) => void;
  removeCompare: (index: number) => void;
  clearCompare: () => void;
  setQuery: (query: string) => void;
  setGroupFilter: (group: string) => void;
  toggleCategory: (cat: TaxonCategory) => void;
  setSort: (sort: SortKey) => void;
  setDiversityScale: (value: number) => void;
  setShowPhyloLinks: (value: boolean) => void;
  setShowBridgeLinks: (value: boolean) => void;
  setShowAncestralShells: (value: boolean) => void;
  setAncestralOpacity: (value: number) => void;
  setShowHistoricalLayer: (value: boolean) => void;
  selectGhost: (id: string | null) => void;
  setShowReferenceAxes: (value: boolean) => void;
  setShowCladeLabels: (value: boolean) => void;
  toggleAtlasCollapsed: () => void;
  dismissIntro: () => void;
  openIntro: () => void;
  setMobileSheet: (sheet: MobileSheet) => void;
  setTimelineScale: (mode: TimelineScaleMode) => void;
  setZoomedEpoch: (epochId: string | null) => void;
  setActiveEpochFilter: (epochId: string | null) => void;
  setActiveMilestoneId: (milestoneId: string | null) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  clearCameraPreset: () => void;
  resetFilters: () => void;
  frameSelected: () => void;
  home: () => void;
};

const DEFAULT_CATEGORIES: Record<TaxonCategory, boolean> = {
  selvatico: true,
  paleogenomico: true,
  villaggio: true,
  "razza-moderna": true,
  "ibrido-recente": true,
};

const phone = () => typeof window !== "undefined" && window.matchMedia("(max-width: 900px)").matches;

function initialLang(): Lang {
  try {
    const asked = new URLSearchParams(window.location.search).get("lang"); // i collegamenti ?lang=it della 1.16 restano validi
    if (asked === "it" || asked === "en") return asked;
    const saved = localStorage.getItem("canis-v2-lang");
    if (saved === "en" || saved === "it") return saved;
  } catch {
    /* ignore */
  }
  return "it";
}

export const useCanis = create<CanisState>((set) => ({
  lang: initialLang(),
  datasetScope: "master-399",
  viewMode: "3d",
  navMode: "orbit",
  colorScheme: "gruppi",
  selected: null,
  compared: [],
  compareLimitHit: false,
  hovered: null,
  hoveredPast: null,
  query: "",
  groupFilter: "tutti",
  categories: { ...DEFAULT_CATEGORIES },
  sort: "name",
  diversityScale: 1,
  showPhyloLinks: true,
  showBridgeLinks: true,
  showAncestralShells: false,
  ancestralOpacity: 0.42,
  showHistoricalLayer: true,
  hideOthers: false,
  linkMode: "discreti",
  frameLinksToken: 0,
  setHideOthers: (hideOthers) => set({ hideOthers }),
  setLinkMode: (linkMode) => set({ linkMode }),
  frameLinks: () => set((s) => ({ frameLinksToken: s.frameLinksToken + 1, navMode: "orbit" })),
  selectedGhostId: null,
  pastToken: 0,
  showReferenceAxes: false,
  showCladeLabels: true,
  atlasCollapsed: false,
  functionFilter: "",
  allFunctions: false,
  functionTime: "tutte",
  setFunctionTime: (functionTime) => set((s) => ({ functionTime, foundToken: s.foundToken + 1 })),
  setAllFunctions: (allFunctions) => set((s) => ({ allFunctions, foundToken: s.foundToken + 1 })),
  foundToken: 0,
  distancesReady: false,
  onlyDocumented: false,
  toggleFunction: (id) =>
    set((s) => {
      const on = s.functionFilter ? s.functionFilter.split(",") : [];
      return { functionFilter: (on.includes(id) ? on.filter((f) => f !== id) : [...on, id]).join(","), selected: null, selectedGhostId: null, muttOpen: false, navMode: "orbit", foundToken: s.foundToken + 1 };
    }),
  clearFunctions: () => set({ functionFilter: "" }),
  setOnlyDocumented: (onlyDocumented) => set((s) => ({ onlyDocumented, foundToken: s.foundToken + 1 })),
  muttOpen: false,
  muttA: "lagotto",
  muttB: "border-collie",
  muttSteps: [],
  muttToken: 0,
  setMuttOpen: (muttOpen) =>
    set((s) => (muttOpen ? { muttOpen, selected: null, selectedGhostId: null, compared: [], viewMode: "3d", navMode: "orbit", mobileSheet: "dossier", muttToken: s.muttToken + 1 } : { muttOpen, mobileSheet: "none" })),
  setMutt: (patch) => set((s) => ({ ...patch, muttToken: s.muttToken + 1 })),
  englishReady: false,
  intro: true,
  mobileSheet: "none",

  timelineScale: "log",
  zoomedEpoch: null,
  activeEpochFilter: null,
  activeMilestoneId: null,

  cameraPreset: "iso",
  presetToken: 0,
  focusToken: 0,
  homeToken: 0,

  setLang: (lang) => {
    try {
      localStorage.setItem("canis-v2-lang", lang);
      document.documentElement.lang = lang;
    } catch {
      /* ignore */
    }
    set({ lang });
    if (lang === "en") void loadEnglish().then(() => set({ englishReady: true }));
  },
  setDatasetScope: (datasetScope) => set({ datasetScope }),
  setViewMode: (viewMode) => set((s) => ({ viewMode, muttOpen: viewMode === "3d" && s.muttOpen, mobileSheet: "none" })),
  setNavMode: (navMode) => set({ navMode }),
  setColorScheme: (colorScheme) => set({ colorScheme, groupFilter: "tutti" }),
  setHovered: (hovered, hoveredPast = null) => set({ hovered, hoveredPast }),
  // una scelta sola alla volta: null toglie anche una popolazione del passato o il meticcio
  select: (selected, frame) =>
    set((state) => ({
      selected,
      muttOpen: false,
      selectedGhostId: null,
      focusToken: frame && selected != null ? state.focusToken + 1 : state.focusToken,
      navMode: frame && selected != null ? "orbit" : state.navMode,
      mobileSheet: selected == null && state.mobileSheet === "dossier" ? "none" : state.mobileSheet,
    })),
  toggleCompare: (index) =>
    set((state) => {
      const exists = state.compared.includes(index);
      if (exists) {
        return {
          compared: state.compared.filter((i) => i !== index),
          compareLimitHit: false,
        };
      }
      const base =
        state.compared.length === 0 && state.selected != null && state.selected !== index
          ? [state.selected]
          : state.compared;
      if (base.length >= 5) {
        // Fix M11: nessuna rimozione silenziosa, avvisa l'utente del limite 5
        return { compareLimitHit: true };
      }
      return {
        compared: [...base, index],
        compareLimitHit: false,
        selected: state.selected ?? index,
        selectedGhostId: null,
      };
    }),
  removeCompare: (index) =>
    set((state) => ({
      compared: state.compared.filter((i) => i !== index),
      compareLimitHit: false,
    })),
  clearCompare: () => set({ compared: [], compareLimitHit: false }),
  setQuery: (query) => set({ query, hovered: null, hoveredPast: null }),
  // un clic aggiunge o toglie il gruppo dall'isolamento
  setGroupFilter: (group) =>
    set((state) => {
      if (group === "tutti") return { groupFilter: "tutti" };
      const on = state.groupFilter === "tutti" ? [] : state.groupFilter.split(",");
      const next = on.includes(group) ? on.filter((g) => g !== group) : [...on, group];
      return { groupFilter: next.join(",") || "tutti" };
    }),
  toggleCategory: (cat) =>
    set((state) => ({
      categories: { ...state.categories, [cat]: !state.categories[cat] },
    })),
  setSort: (sort) => set({ sort }),
  setDiversityScale: (diversityScale) => set({ diversityScale }),
  setShowPhyloLinks: (showPhyloLinks) => set({ showPhyloLinks }),
  setShowBridgeLinks: (showBridgeLinks) => set({ showBridgeLinks }),
  setShowAncestralShells: (showAncestralShells) => set({ showAncestralShells }),
  setAncestralOpacity: (ancestralOpacity) => set({ ancestralOpacity }),
  setShowHistoricalLayer: (showHistoricalLayer) =>
    set((state) => ({
      showHistoricalLayer,
      selectedGhostId: showHistoricalLayer ? state.selectedGhostId : null,
    })),
  selectGhost: (selectedGhostId) =>
    set((state) => ({
      selectedGhostId,
      muttOpen: selectedGhostId != null ? false : state.muttOpen,
      pastToken: selectedGhostId != null ? state.pastToken + 1 : state.pastToken,
      selected: selectedGhostId != null ? null : state.selected,
      mobileSheet:
        selectedGhostId != null && phone()
          ? "dossier"
          : state.mobileSheet,
    })),
  setShowReferenceAxes: (showReferenceAxes) => set({ showReferenceAxes }),
  setShowCladeLabels: (showCladeLabels) => set({ showCladeLabels }),
  toggleAtlasCollapsed: () => set((state) => ({ atlasCollapsed: !state.atlasCollapsed })),
  dismissIntro: () => {
    try {
      sessionStorage.setItem("canis-v2-intro", "1");
    } catch {
      /* ignore */
    }
    // durante l'introduzione lo spazio gira: si comincia sempre dalla vista generale, con tutti i nomi leggibili
    set((state) => ({ intro: false, cameraPreset: "iso", homeToken: state.homeToken + 1 }));
  },
  openIntro: () => set({ intro: true, mobileSheet: "none" }),
  setMobileSheet: (mobileSheet) => set({ mobileSheet }),
  setTimelineScale: (timelineScale) => set({ timelineScale, zoomedEpoch: null }),
  setZoomedEpoch: (zoomedEpoch) => set({ zoomedEpoch }),
  setActiveEpochFilter: (activeEpochFilter) =>
    set({ activeEpochFilter, activeMilestoneId: null }),
  setActiveMilestoneId: (activeMilestoneId) =>
    set({ activeMilestoneId, activeEpochFilter: null }),
  setCameraPreset: (cameraPreset) =>
    set((state) => ({
      cameraPreset,
      presetToken: state.presetToken + 1,
      navMode: "orbit",
    })),
  clearCameraPreset: () =>
    set((state) => (state.cameraPreset === null ? state : { cameraPreset: null })),
  resetFilters: () =>
    set({
      query: "",
      groupFilter: "tutti",
      functionFilter: "",
      functionTime: "tutte",
      categories: { ...DEFAULT_CATEGORIES },
      activeEpochFilter: null,
      activeMilestoneId: null,
      zoomedEpoch: null,
    }),
  frameSelected: () =>
    set((state) => ({
      focusToken: state.selected != null ? state.focusToken + 1 : state.focusToken,
      navMode: "orbit",
    })),
  home: () =>
    set((state) => ({
      cameraPreset: "iso",
      homeToken: state.homeToken + 1,
      navMode: "orbit",
    })),
}));

if (useCanis.getState().lang === "en") void loadEnglish().then(() => useCanis.setState({ englishReady: true }));
