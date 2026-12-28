import { BREEDS, type CladeId } from "@/data/breeds";
import { searchRanks } from "@/components/canis/search";

export type ViewFilter = {
  /** Gruppi isolati; vuoto = tutti. */
  groups: readonly CladeId[];
  /** Con un isolamento attivo: true nasconde gli altri gruppi, false li attenua. */
  hideOthers: boolean;
  query: string;
};

export function inGroups(clade: CladeId, groups: readonly CladeId[]): boolean {
  return groups.length === 0 || groups.includes(clade);
}

export function isHidden(index: number, filter: Pick<ViewFilter, "groups" | "hideOthers">): boolean {
  return filter.hideOthers && !inGroups(BREEDS[index]!.clade, filter.groups);
}

/** Vero se la razza è nei gruppi scelti e risponde alla ricerca. */
export function isMatch(index: number, filter: Pick<ViewFilter, "groups" | "query">): boolean {
  return inGroups(BREEDS[index]!.clade, filter.groups) && searchRanks(filter.query).has(index);
}
