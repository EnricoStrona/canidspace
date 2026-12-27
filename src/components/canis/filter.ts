import { BREEDS, breedMatches, type Breed, type CladeId } from "@/data/breeds";
import { breedText, cladeLabel } from "@/lib/i18n";

export type ViewFilter = {
  /** Gruppi isolati; vuoto = tutti. */
  groups: readonly CladeId[];
  /** Con un isolamento attivo: true nasconde gli altri gruppi, false li attenua. */
  hideOthers: boolean;
  query: string;
};

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

/** Cerca in tutte e due le lingue, qualunque sia quella mostrata. */
function matchesText(breed: Breed, query: string): boolean {
  if (breedMatches(breed, "tutte", query)) return true;
  const { name, origin, formed, note } = breedText(breed, "en");
  return `${name} ${origin} ${formed} ${note} ${cladeLabel(breed.clade, "en")}`.toLowerCase().includes(query);
}

export function inGroups(clade: CladeId, groups: readonly CladeId[]): boolean {
  return groups.length === 0 || groups.includes(clade);
}

export function isHidden(index: number, filter: Pick<ViewFilter, "groups" | "hideOthers">): boolean {
  return filter.hideOthers && !inGroups(BREEDS[index]!.clade, filter.groups);
}

/** Vero se la razza è nei gruppi scelti e risponde alla ricerca. */
export function isMatch(index: number, filter: Pick<ViewFilter, "groups" | "query">): boolean {
  const breed = BREEDS[index]!;
  return inGroups(breed.clade, filter.groups) && matchesText(breed, normalizeQuery(filter.query));
}
