// Posizione attesa di un incrocio fra due razze. Le posizioni sono calcolate prima, con lo stesso metodo della mappa,
// dalle frequenze genetiche attese del figlio medio (ricerca/spazio-3d-v2/incroci.py): non è la media delle coordinate.
import { DATASET, TAXA, TAXON_INDEX } from "@/data/dataset";
import type { MuttStep } from "@/components/canis/store";

const SCALE = 1.5; // come le altre posizioni (scripts/unisci-1.16.mjs)
/** Errore mediano di posa della mappa, misurato togliendo una razza alla volta (prova_incroci.json), in unità dell'app. */
export const PLACEMENT_ERROR = 5.1 * SCALE;

type Table = { rank: Map<string, number>; n: number; shares: number[]; values: Int16Array };
let table: Table | null = null;
let loading: Promise<Table> | null = null;

export function loadCrosses(): Promise<Table> {
  loading ??= Promise.all([fetch("./incroci.json").then((r) => r.json()), fetch("./incroci.bin").then((r) => r.arrayBuffer())]).then(([meta, buffer]) => {
    const ids = meta.razze as string[];
    table = { rank: new Map(ids.map((id, i) => [id, i])), n: ids.length, shares: meta.quote_primo_genitore as number[], values: new Int16Array(buffer as ArrayBuffer) };
    return table;
  });
  loading.catch(() => { loading = null; });
  return loading;
}

export const MUTT_PARENTS = TAXA.filter((t) => t.scientific_coords.kind === "calculated" && t.gruppo !== "selvatico" && t.categoria !== "paleogenomico");

/** Quota attesa del genitore A dopo i passi scelti. */
export function shareOfA(steps: readonly MuttStep[]): number {
  return steps.reduce((s, k) => (k === "a" ? (s + 1) / 2 : k === "b" ? s / 2 : s), 0.5);
}

/** null finché la tabella non è caricata o se la coppia non c'è. */
export function crossPosition(a: string, b: string, share: number): [number, number, number] | null {
  if (!table || a === b) return null;
  const ra = table.rank.get(a), rb = table.rank.get(b);
  if (ra === undefined || rb === undefined) return null;
  const [i, j, first, second, q] = ra < rb ? [ra, rb, a, b, share] : [rb, ra, b, a, 1 - share];
  const { n, shares, values } = table;
  const pair = i * n - (i * (i + 1)) / 2 + (j - i - 1);
  const parent = (id: string) => { const t = TAXA[TAXON_INDEX[id]!]!; return [t.x, t.y, t.z]; };
  // fra i cinque punti calcolati e i due genitori si legge lungo la curva
  const knots: [number, number[]][] = [[0, parent(second)], ...shares.map((s, k): [number, number[]] => {
    const at = (pair * shares.length + k) * 3;
    return [s, [0, 1, 2].map((d) => (values[at + d]! / 100) * SCALE)];
  }), [1, parent(first)]];
  let k = 0;
  while (k < knots.length - 2 && q > knots[k + 1]![0]) k++;
  const [s0, p0] = knots[k]!, [s1, p1] = knots[k + 1]!;
  const f = (q - s0) / (s1 - s0);
  return [0, 1, 2].map((d) => p0[d]! + (p1[d]! - p0[d]!) * f) as [number, number, number];
}

/** Le razze più vicine al punto atteso, genitori compresi. */
export function nearestToPoint(p: readonly [number, number, number], count: number): { index: number; distance: number }[] {
  return TAXA.map((t, index) => ({ index, distance: t.scientific_coords.kind === "calculated" ? Math.hypot(t.x - p[0], t.y - p[1], t.z - p[2]) : Infinity }))
    .sort((x, y) => x.distance - y.distance)
    .slice(0, count);
}

export const SPACE_VERSION = DATASET.genetic_space_version;
