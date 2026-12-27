import { GENETIC_NEIGHBOURS, bridgeInfo, type LinkStatus } from "@/components/canis/catalog";
import { BREEDS, BREED_INDEX, BRIDGES, NO_AUTO_LINK, planeDistance, type CladeId } from "@/data/breeds";

/**
 * catalogo  = legame indicato esplicitamente nei dati (BRIDGES)
 * vicinanza = la razza più vicina dentro lo stesso gruppo: secondo i dati
 *             genetici se ci sono, altrimenti solo secondo la disposizione
 */
export type LinkKind = "catalogo" | "vicinanza";
export type Link = { a: number; b: number; kind: LinkKind; status?: LinkStatus };

/** Dove ci sono dati genetici si usano solo quelli, senza ripiegare sul piano. */
function nearestInGroup(index: number, members: readonly number[]): number | undefined {
  if (GENETIC_NEIGHBOURS) {
    const near = GENETIC_NEIGHBOURS[BREEDS[index]!.id] ?? [];
    return near.map(({ id }) => BREED_INDEX[id]).find((other) => other !== undefined && members.includes(other));
  }
  let best: number | undefined;
  let bestD = Infinity;
  for (const other of members) {
    if (other === index) continue;
    const d = planeDistance(BREEDS[index]!, BREEDS[other]!);
    if (d < bestD) {
      bestD = d;
      best = other;
    }
  }
  return best;
}

function buildLinks(): Link[] {
  const links: Link[] = [];
  const seen = new Set<string>();
  const add = (a: number, b: number, kind: LinkKind, status?: LinkStatus) => {
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (seen.has(key)) return;
    seen.add(key);
    links.push({ a, b, kind, status });
  };

  // Prima i legami del catalogo: se una coppia è anche la più vicina, vale quello.
  for (const [left, right] of BRIDGES) {
    add(BREED_INDEX[left]!, BREED_INDEX[right]!, "catalogo", bridgeInfo(left, right)?.status);
  }

  const byClade = new Map<CladeId, number[]>();
  BREEDS.forEach((breed, index) => {
    const list = byClade.get(breed.clade) ?? [];
    list.push(index);
    byClade.set(breed.clade, list);
  });
  for (const members of byClade.values()) {
    for (const i of members) {
      if (NO_AUTO_LINK.has(BREEDS[i]!.id)) continue;
      const best = nearestInGroup(i, members);
      if (best !== undefined) add(i, best, "vicinanza");
    }
  }
  return links;
}

export const LINKS: readonly Link[] = buildLinks();
/**
 * Confermato = supera la prova nei nostri dati. I legami di altri studi, della
 * storia o della sola vicinanza nel gruppo non bastano: si disegnano più deboli.
 */
export function isConfirmed({ status }: { status?: LinkStatus }): boolean {
  return status === "measured";
}

export type LinkedBreed = { index: number; kind: LinkKind; status?: LinkStatus };

const LINKED = new Map<number, LinkedBreed[]>();
for (const { a, b, kind, status } of LINKS) {
  LINKED.set(a, [...(LINKED.get(a) ?? []), { index: b, kind, status }]);
  LINKED.set(b, [...(LINKED.get(b) ?? []), { index: a, kind, status }]);
}

for (const list of LINKED.values()) list.sort((a, b) => Number(isConfirmed(b)) - Number(isConfirmed(a)));

const NONE: readonly LinkedBreed[] = [];

/** Razze collegate a `index`, prima quelle con un legame confermato. */
export function linkedBreeds(index: number): readonly LinkedBreed[] {
  return LINKED.get(index) ?? NONE;
}
