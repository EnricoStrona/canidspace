import rawDataset from "@/data/generated/canis-v2.json";
import { geneticDistance } from "@/data/distances";
import { PREHISTORIC_COLOR, SCIENTIFIC, initialView, isPrehistoric, matchesDogName } from "@/data/prehistoric";
import { FUNCTION_WORDS, fold, searchRank } from "@/data/search";
import type { Lang } from "@/i18n/messages";
import { tr } from "@/i18n/tr";
import type {
  AncestralPopulationEntry,
  CanisDataset,
  ContinuityCertainty,
  DatasetScope,
  DutrowLineageEntry,
  EpochEntry,
  FunctionalCell,
  FunctionalMatrixData,
  GhostEntity,
  InsightCard,
  MilestoneEntry,
  ParkerCladeEntry,
  PhylogeneticEdge,
  RelationRecord,
  SourceEntry,
  Taxon,
  TaxonCategory,
} from "@/data/types";

export const DATASET = rawDataset as unknown as CanisDataset;

export const GENETIC_SPACE_VERSION: string = DATASET.genetic_space_version;
export const TAXA: readonly Taxon[] = DATASET.taxa;
export const EPOCHE: readonly EpochEntry[] = DATASET.epoche;
export const TAPPE: readonly MilestoneEntry[] = DATASET.tappe;
export const CLADI_PARKER: Record<string, ParkerCladeEntry> = DATASET.cladi_parker;
export const CLADI_PARKER_ORDER: readonly string[] = DATASET.cladi_parker_order;
export const LIGNAGGI_DUTROW: Record<string, DutrowLineageEntry> = DATASET.lignaggi_dutrow;
export const LIGNAGGI_DUTROW_ORDER: readonly string[] = DATASET.lignaggi_dutrow_order;
export const POPOLAZIONI_ANCESTRALI: Record<string, AncestralPopulationEntry> =
  DATASET.popolazioni_ancestrali;
export const POPOLAZIONI_ANCESTRALI_ORDER: readonly string[] =
  DATASET.popolazioni_ancestrali_order;
export const GHOST_ENTITIES: readonly GhostEntity[] = DATASET.ghost_entities;
export const RELATIONS: readonly RelationRecord[] = DATASET.relations;
export const FUNCTIONAL_MATRIX: FunctionalMatrixData = DATASET.functional_matrix;
export const FONTI: Record<string, SourceEntry> = DATASET.fonti;
export const EDGES: readonly PhylogeneticEdge[] = DATASET.edges;
export const INSIGHTS: readonly InsightCard[] = DATASET.insights;

/** Posto dato dal DNA, ma con una misura a parte: non è nella tabella delle distanze fra tutte le voci. */
export const isMeasuredApart = (taxon: Taxon): boolean => taxon.graphical_coords.posto === "misurata";

/** Accanto al nome di chi non ha un posto calcolato. Il perché (DNA che manca o che non si può confrontare) sta nella scheda. */
export const placeNote = (taxon: Taxon, lang: Lang): string =>
  taxon.scientific_coords.kind === "calculated"
    ? ""
    : isMeasuredApart(taxon)
      ? lang === "en" ? " · DNA measured separately" : " · DNA misurato a parte"
      : taxon.graphical_coords.posto === "studio"
        ? lang === "en" ? " · from a study" : " · da uno studio"
        : taxon.graphical_coords.posto === "ipotizzata"
          ? lang === "en" ? " · inferred position" : " · posizione ipotizzata"
          : lang === "en" ? " · indicative position" : " · posizione indicativa";

export const TAXON_INDEX: Record<string, number> = Object.fromEntries(
  TAXA.map((t, index) => [t.id, index]),
);

export const GRUPPI = DATASET.gruppi;
export const GRUPPI_ORDER: readonly string[] = DATASET.gruppi_order;

export type ColorScheme = "gruppi" | "dutrow" | "parker" | "ancestrale";

export const CERTAINTY_TONE: Record<ContinuityCertainty, "high" | "mid" | "low" | "neutral"> = {
  "non-applicabile-selvatico": "neutral",
  "campione-antico": "high",
  alta: "high",
  moderata: "mid",
  "recente-documentata": "mid",
  bassa: "low",
  "molto-bassa": "low",
  "da-verificare-storicamente": "neutral",
};

export function taxonName(taxon: Taxon, lang: Lang): string {
  return lang === "en" ? taxon.nome_en : taxon.nome;
}

export function taxonInScope(taxon: Taxon, scope: DatasetScope): boolean {
  if (scope === "plink-170") {
    return taxon.scientific_coords.kind === "calculated" || isMeasuredApart(taxon);
  }
  if (scope === "storico-205") {
    return taxon.livello_storico === "completo-3-ancore" || taxon.categoria === "paleogenomico";
  }
  return true;
}

/**
 * Distanza genetica euclidea nello spazio scientifico congelato (Flusso 2 §4).
 * Restituisce un numero SOLO se entrambi i taxa hanno coordinate calcolate nello stesso spazio.
 * Non usa mai coordinate grafiche o stime per inferenze genetiche.
 */
export function scientificDistance3D(a: Taxon, b: Taxon): number | null {
  if (
    a.scientific_coords.kind !== "calculated" ||
    b.scientific_coords.kind !== "calculated" ||
    !a.scientific_coords.xyz ||
    !b.scientific_coords.xyz ||
    a.scientific_coords.space_version !== b.scientific_coords.space_version
  ) {
    return null;
  }
  const [ax, ay, az] = a.scientific_coords.xyz;
  const [bx, by, bz] = b.scientific_coords.xyz;
  return Math.hypot(ax - bx, ay - by, az - bz);
}

export function relationsForTaxon(taxonId: string): RelationRecord[] {
  return RELATIONS.filter((r) => r.source_id === taxonId || r.target_id === taxonId);
}

export function functionalCellsForTaxon(taxonId: string): FunctionalCell[] {
  return FUNCTIONAL_MATRIX.cells.filter((c) => c.taxon_id === taxonId);
}

export function taxonColor(taxon: Taxon, scheme: ColorScheme): string {
  if (isPrehistoric(taxon)) return PREHISTORIC_COLOR;
  if (scheme === "gruppi") return GRUPPI[taxon.gruppo]?.color ?? "#a8a49c";
  if (scheme === "dutrow") {
    return LIGNAGGI_DUTROW[taxon.lignaggio_dutrow]?.color ?? "#a8a49c";
  }
  if (scheme === "ancestrale") {
    if (taxon.popolazione_ancestrale) {
      return POPOLAZIONI_ANCESTRALI[taxon.popolazione_ancestrale]?.color ?? "#a8a49c";
    }
    return "#96b8c8";
  }
  return CLADI_PARKER[taxon.clade_parker]?.color ?? "#a8a49c";
}

export function taxonGroupLabel(taxon: Taxon, scheme: ColorScheme, lang: Lang = "it"): string {
  if (isPrehistoric(taxon) && taxon.gruppo === "selvatico") return lang === "en" ? "Extinct wolves and canids" : "Lupi e canidi estinti";
  if (scheme === "gruppi") {
    const g = GRUPPI[taxon.gruppo];
    return (lang === "en" ? g?.nome_en : g?.nome) ?? taxon.gruppo;
  }
  if (scheme === "dutrow") {
    return tr(LIGNAGGI_DUTROW[taxon.lignaggio_dutrow]?.nome ?? taxon.lignaggio_dutrow, lang);
  }
  if (scheme === "ancestrale") {
    if (taxon.popolazione_ancestrale) {
      return tr(POPOLAZIONI_ANCESTRALI[taxon.popolazione_ancestrale]?.nome ?? taxon.popolazione_ancestrale, lang);
    }
    return isPrehistoric(taxon) ? (lang === "en" ? "Paleogenomic samples" : "Campioni paleogenomici") : lang === "en" ? "No linked population of the past" : "Nessuna popolazione del passato collegata";
  }
  return tr(CLADI_PARKER[taxon.clade_parker]?.nome ?? taxon.clade_parker, lang);
}

export function taxonGroupId(taxon: Taxon, scheme: ColorScheme): string {
  if (scheme === "gruppi") return taxon.gruppo;
  if (scheme === "dutrow") return taxon.lignaggio_dutrow;
  if (scheme === "ancestrale") return taxon.popolazione_ancestrale ?? "paleogenomico";
  return taxon.clade_parker;
}

export function taxonPosition(taxon: Taxon): [number, number, number] {
  return [taxon.x, taxon.y, taxon.z];
}

export function distance3D(a: Taxon, b: Taxon): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

/** I parenti più stretti nel DNA, dalle distanze complete e non da quelle della mappa. */
export function nearestTaxa(index: number, count: number, scope: DatasetScope): { index: number; distance: number }[] {
  return (TAXA[index]?.vicini ?? [])
    .map((v) => ({ index: TAXON_INDEX[v.id]!, distance: v.distance }))
    .filter((v) => taxonInScope(TAXA[v.index]!, scope))
    .slice(0, count);
}

/** Il vicino sulla mappa, se nel DNA non è fra i trenta più vicini: tre dimensioni non bastano a tenerli lontani. */
export function misleadingNeighbour(index: number): number | null {
  const taxon = TAXA[index]!;
  if (taxon.scientific_coords.kind !== "calculated") return null;
  let near = -1, best = Infinity;
  TAXA.forEach((t, i) => {
    if (i === index || t.scientific_coords.kind !== "calculated") return;
    const d = distance3D(taxon, t);
    if (d < best) { best = d; near = i; }
  });
  const dna = near < 0 ? null : geneticDistance(taxon.id, TAXA[near]!.id);
  if (dna === null) return null;
  const closer = TAXA.filter((t) => t.id !== taxon.id && (geneticDistance(taxon.id, t.id) ?? Infinity) < dna).length;
  return closer >= 30 ? near : null;
}

export function particlesFor(taxon: Taxon): number {
  if (taxon.categoria === "paleogenomico") return 46;
  return Math.round(30 + taxon.diversity * 88);
}

export const PARTICLE_TOTAL = TAXA.reduce((sum, t) => sum + particlesFor(t) + 1, 0);

export function cloudRadius(diversity: number, isPaleo = false): number {
  if (isPaleo) return 1.35;
  return 0.45 + Math.pow(diversity, 0.72) * 2.75;
}

const VARIETY: [start: string, it: string, en: string][] = [
  ["È tra le razze più varie", "Fra le più varie", "Among the most varied"],
  ["È più varia della media", "Sopra la media", "Above average"],
  ["È più alta di quella di una razza media", "Sopra la media", "Above average"],
  ["È nella media", "Nella media", "Average"],
  ["È simile a quella di una razza media", "Nella media", "Average"],
  ["È meno varia della media", "Sotto la media", "Below average"],
  ["È tra le razze meno varie", "Fra le meno varie", "Among the least varied"],
  ["Con così pochi campioni", "Pochi campioni", "Few samples"],
];
/** Varietà in breve, con lo stesso giudizio scritto nella scheda. null = nessuna misura, quindi nessun giudizio. */
export function diversityWord(taxon: Taxon, lang: Lang = "it"): string | null {
  const found = VARIETY.find(([start]) => taxon.testi.it.divNote.startsWith(start));
  return found ? found[lang === "en" ? 2 : 1] : null;
}

/** Quando la funzione vale: un tempo, oggi, o in un tempo qualsiasi. */
export type FunctionTime = "tutte" | "passato" | "oggi";

/** Coppie razza e funzione che oggi non valgono più, o che sono fallite. */
const CEASED_FUNCTIONS = new Set(FUNCTIONAL_MATRIX.cells.filter((c) => c.value === 0).map((c) => `${c.taxon_id}|${c.function_id}`));
/** Livello di una funzione per una razza: 2 = documentata o nello standard, 1 = probabile o solo dichiarata dai registri. */
const FUNCTION_LEVELS: Record<FunctionTime, Map<string, Map<string, 1 | 2>>> = { tutte: new Map(), passato: new Map(), oggi: new Map() };
for (const c of FUNCTIONAL_MATRIX.cells) {
  if (c.value !== 1) continue;
  const ceased = CEASED_FUNCTIONS.has(`${c.taxon_id}|${c.function_id}`);
  const level = c.evidence_level === "attitudine-dichiarata" || c.evidence_level === "probabile" ? 1 : 2;
  const times: FunctionTime[] = [];
  if (c.period === "storico") times.push("passato");
  else if (!ceased) times.push("oggi");
  // una funzione cessata si trova solo in "Un tempo"; i combattimenti sono già detti "del passato"
  if (!ceased || c.function_id === "combattimento-arena-baiting") times.push("tutte");
  for (const time of times) {
    const byTaxon = FUNCTION_LEVELS[time].get(c.function_id) ?? new Map<string, 1 | 2>();
    if ((byTaxon.get(c.taxon_id) ?? 0) < level) byTaxon.set(c.taxon_id, level);
    FUNCTION_LEVELS[time].set(c.function_id, byTaxon);
  }
}

export function functionCounts(functionId: string, time: FunctionTime = "tutte"): { documented: number; declared: number } {
  const levels = [...(FUNCTION_LEVELS[time].get(functionId)?.values() ?? [])];
  const documented = levels.filter((l) => l === 2).length;
  return { documented, declared: levels.length - documented };
}

/** Livello per le funzioni scelte (separate da virgola); 0 = nessuna. Con "all" servono tutte e conta la meno sicura, altrimenti la migliore. */
export function functionLevel(taxonId: string, functions: string, all = false, time: FunctionTime = "tutte"): 0 | 1 | 2 {
  const levels = functions.split(",").map((f) => FUNCTION_LEVELS[time].get(f)?.get(taxonId) ?? 0);
  return (all ? Math.min(...levels) : Math.max(...levels)) as 0 | 1 | 2;
}

export type FilterState = {
  /** Funzioni scelte, separate da virgola; vuoto = tutte. */
  functions: string;
  /** true = chi ha tutte le funzioni scelte, false = chi ne ha almeno una. */
  allFunctions: boolean;
  functionTime: FunctionTime;
  onlyDocumented: boolean;
  scope: DatasetScope;
  colorScheme: ColorScheme;
  groupFilter: string;
  query: string;
  categories: Record<TaxonCategory, boolean>;
  epochFilter: string | null;
  milestoneTaxa: ReadonlySet<string> | null;
};

export function taxonVisible(taxon: Taxon, filters: FilterState): boolean {
  if (!taxonInScope(taxon, filters.scope)) return false;
  if (!filters.categories[taxon.categoria]) return false;
  if (filters.functions && functionLevel(taxon.id, filters.functions, filters.allFunctions, filters.functionTime) < (filters.onlyDocumented ? 2 : 1)) return false;
  // uno o più gruppi isolati, separati da virgola
  if (filters.groupFilter !== "tutti" && !filters.groupFilter.split(",").includes(taxonGroupId(taxon, filters.colorScheme))) return false;
  if (filters.epochFilter && taxon.epoca_primaria !== filters.epochFilter) {
    const ep = EPOCHE.find((e) => e.id === filters.epochFilter);
    if (ep) {
      const years = [
        taxon.ancora_1_lignaggio?.anno_ce_approx,
        taxon.ancora_2_tipo_storico?.anno_ce_approx,
        taxon.ancora_3_standard_moderno?.anno_ce,
      ].filter((y): y is number => y != null);
      const hitsEpoch = years.some((y) => y >= ep.da_anno_ce && y <= ep.a_anno_ce);
      if (!hitsEpoch) return false;
    } else {
      return false;
    }
  }
  if (filters.milestoneTaxa && filters.milestoneTaxa.size > 0) {
    if (!filters.milestoneTaxa.has(taxon.id)) return false;
  }
  if (filters.query) {
    const q = filters.query.trim().toLowerCase();
    if (q && searchRank(taxon, q, SCIENTIFIC[taxon.id] ?? "", searchText(taxon)) === null && !matchesDogName(taxon, q)) return false;
  }
  return true;
}

const searchTexts = new Map<string, string>();
/** Paese, gruppo e mestieri provati o probabili, per la ricerca. */
function searchText(taxon: Taxon): string {
  let text = searchTexts.get(taxon.id);
  if (text === undefined) {
    const jobs = functionalCellsForTaxon(taxon.id)
      .filter((c) => c.value === 1 && c.evidence_level !== "attitudine-dichiarata" && !(CEASED_FUNCTIONS.has(`${c.taxon_id}|${c.function_id}`)))
      .map((c) => { const f = FUNCTIONAL_MATRIX.categories.find((x) => x.id === c.function_id); return f ? `${f.short_it} ${f.short_en} ${f.label_it} ${f.label_en} ${FUNCTION_WORDS[f.id] ?? ""}` : ""; });
    const g = GRUPPI[taxon.gruppo];
    text = fold([taxon.origin, taxon.origin_en, taxon.gruppo, g?.nome, g?.nome_en, ...jobs].join(" "));
    searchTexts.set(taxon.id, text);
  }
  return text;
}

/** Per la ricerca: 0 = il nome comincia così, 1 = il nome contiene il testo, 2 = trovato altrove (paese, gruppo, mestiere). */
export function nameMatch(taxon: Taxon, query: string): 0 | 1 | 2 {
  return searchRank(taxon, query, SCIENTIFIC[taxon.id] ?? "", "") ?? 2;
}

/** Razze da cui una razza è stata fatta (legami fra razze): prima quelle documentate. */
export function parentsOf(taxonId: string): { index: number; sure: boolean }[] {
  const found = new Map<number, boolean>();
  for (const r of RELATIONS) {
    if (r.target_id !== taxonId || r.preistorico || r.source_kind !== "taxon" || r.target_kind !== "taxon") continue;
    const index = TAXON_INDEX[r.source_id];
    if (index !== undefined) found.set(index, Boolean(found.get(index)) || r.certainty === "certo" || r.certainty === "documentato-storicamente");
  }
  return [...found].map(([index, sure]) => ({ index, sure })).sort((a, b) => Number(b.sure) - Number(a.sure));
}

/** Legami dei canidi preistorici con questa voce: parentele, mescolanze e ipotesi, mai "razze di partenza". */
export function prehistoricLinks(taxonId: string): { index: number; sure: boolean; from: boolean; relation: RelationRecord }[] {
  return RELATIONS.flatMap((relation) => {
    if (!relation.preistorico || (relation.source_id !== taxonId && relation.target_id !== taxonId)) return [];
    const from = relation.target_id === taxonId; // true = l'altra voce viene prima
    return [{ index: TAXON_INDEX[from ? relation.source_id : relation.target_id]!, sure: relation.certainty === "certo", from, relation }];
  }).sort((a, b) => Number(b.sure) - Number(a.sure));
}

/** Inquadra tutte le voci da questa angolazione; `aspect` = quanto lo spazio è più largo che alto. */
export const INITIAL_VIEW = initialView(TAXA, GHOST_ENTITIES.map((g) => g.graphical_coords.xyz as [number, number, number]), 1.24, 0.42);

export function orbitPosition(
  tx: number,
  ty: number,
  tz: number,
  radius: number,
  phi: number,
  theta: number,
): [number, number, number] {
  return [
    tx + radius * Math.sin(phi) * Math.sin(theta),
    ty + radius * Math.cos(phi),
    tz + radius * Math.sin(phi) * Math.cos(theta),
  ];
}
