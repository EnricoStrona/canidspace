// Va a una voce per id: se i filtri la nascondono li azzera, altrimenti li lascia come sono.
import { useCanis } from "@/components/canis/store";
import { DATASET, TAPPE, TAXA, TAXON_INDEX, taxonInScope, taxonVisible } from "@/data/dataset";

export function focusTaxonById(id: string, preserveFiltersIfVisible = false): void {
  // una voce unita ad altre (gli stessi animali) porta alla prima di quelle che la sostituiscono
  const index = TAXON_INDEX[id] ?? TAXON_INDEX[DATASET.voci_unite?.[id]?.voci[0] ?? ""];
  if (index === undefined) return;
  const taxon = TAXA[index]!;
  const api = useCanis.getState();
  if (!taxonInScope(taxon, api.datasetScope)) api.setDatasetScope("master-399");
  if (!api.categories[taxon.categoria]) api.toggleCategory(taxon.categoria);
  const now = useCanis.getState();
  const milestone = TAPPE.find((m) => m.id === api.activeMilestoneId);
  const visible = taxonVisible(taxon, {
    functions: api.functionFilter,
    allFunctions: api.allFunctions,
    functionTime: api.functionTime,
    onlyDocumented: api.onlyDocumented,
    scope: now.datasetScope,
    colorScheme: api.colorScheme,
    groupFilter: api.groupFilter,
    query: api.query,
    categories: now.categories,
    epochFilter: api.activeEpochFilter,
    milestoneTaxa: milestone ? new Set(milestone.taxa_correlati) : null,
  });
  if (!preserveFiltersIfVisible || !visible) {
    api.setQuery("");
    api.setGroupFilter("tutti");
    api.clearFunctions();
    api.setActiveEpochFilter(null);
    api.setActiveMilestoneId(null);
  }
  api.select(index, true);
  if (window.matchMedia("(max-width: 900px)").matches) api.setMobileSheet("dossier");
}
