// Canidi estinti e cani antichi: aspetto, nomi scientifici, vista iniziale.
// Non hanno il DNA in questa mappa. Il loro posto è solo indicativo e viene dai dati: qui non si sposta nessuno.
import type { Taxon } from "@/data/types";

type Vec = [number, number, number];

export const PREHISTORIC_COLOR = "#8fe3ff";

export const isPrehistoric = (t: Taxon): boolean => t.categoria === "paleogenomico";

/** Nomi scientifici, per la ricerca e la scheda. I cani di casa sono tutti Canis lupus familiaris: vedi `matchesDogName`. */
export const SCIENTIFIC: Record<string, string> = {
  "lupo-euroasiatico": "Canis lupus lupus",
  "lupo-appenninico": "Canis lupus italicus",
  "lupo-iberico": "Canis lupus signatus",
  "lupo-arabo": "Canis lupus arabs",
  "lupo-indiano": "Canis lupus pallipes",
  "lupo-tibetano": "Canis lupus chanco",
  "lupo-artico": "Canis lupus arctos",
  "lupo-nordoccidentale": "Canis lupus occidentalis",
  "lupo-messicano": "Canis lupus baileyi",
  "lupo-orientale": "Canis lycaon",
  "lupo-balcanico": "Canis lupus",
  "lupo-scandinavo": "Canis lupus lupus",
  "lupo-iraniano": "Canis lupus pallipes",
  "lupo-pamir": "Canis lupus",
  "lupo-cinese": "Canis lupus",
  "sciacallo-dorato": "Canis aureus",
  "aenocyon-dirus": "Aenocyon dirus",
  "canis-etruscus": "Canis etruscus",
  "canis-mosbachensis": "Canis mosbachensis",
  "canis-variabilis": "Canis mosbachensis variabilis",
  "canis-lupus-spelaeus": "Canis lupus spelaeus",
  "lupo-honshu": "Canis lupus hodophilax",
  dingo: "Canis familiaris",
  ngsd: "Canis familiaris",
};

/** "canis familiaris" trova i cani; "canis lupus" da solo deve trovare i lupi, non quattrocento cani. */
export function matchesDogName(t: Taxon, q: string): boolean {
  if (SCIENTIFIC[t.id]) return false;
  return (q.length > 12 && "canis lupus familiaris".startsWith(q)) || (q.length > 6 && "canis familiaris".startsWith(q)) || (q.length > 4 && "familiaris".startsWith(q));
}

/** Il nome scientifico sta già fra parentesi in alcune voci: nello spazio basta quello comune. */
export const shortName = (name: string): string => name.replace(/\s*\(.*\)$/, "");

/** Separazione della linea, quando è una data diversa da quella dei resti. Due studi: 5,7 milioni (Perri et al. 2021) e 4,5 milioni (Gedman et al. 2026). */
export const LINE_SPLIT: Record<string, { year: number; when: { it: string; en: string } }> = {
  "aenocyon-dirus": { year: -5700000, when: { it: "fra 4,5 e 5,7 milioni di anni fa", en: "between 4.5 and 5.7 million years ago" } },
};
/** Qui la data della voce non è dei resti: dice quando i suoi antenati arrivarono in Giappone, secondo il DNA. */
export const LINE_ONLY: Record<string, { label: { it: string; en: string }; when: { it: string; en: string } }> = {
  "lupo-honshu": { label: { it: "Arrivo in Giappone", en: "Arrival in Japan" }, when: { it: "fra circa 125.000 e 25.000 anni fa", en: "between about 125,000 and 25,000 years ago" } },
};

export type View = { tx: number; ty: number; tz: number; radius: number; phi: number; theta: number; aspect: number };

/** Vista iniziale che contiene tutti. Legge le posizioni dai dati e non ne sposta nessuna: per leggere i nomi si muovono le scritte (labels.tsx). */
export function initialView(taxa: readonly Taxon[], others: readonly Vec[], phi: number, theta: number): View {
  const back: Vec = [Math.sin(phi) * Math.sin(theta), Math.cos(phi), Math.sin(phi) * Math.cos(theta)];
  const right: Vec = [Math.cos(theta), 0, -Math.sin(theta)];
  const up: Vec = [back[1] * right[2] - back[2] * right[1], back[2] * right[0] - back[0] * right[2], back[0] * right[1] - back[1] * right[0]];
  const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const world = (f: Vec): Vec => [0, 1, 2].map((i) => +(f[0] * right[i]! + f[1] * up[i]! + f[2] * back[i]!).toFixed(3)) as Vec;
  const all = [...taxa.map((t): Vec => [t.x, t.y, t.z]), ...others].map((p): Vec => [dot(p, right), dot(p, up), dot(p, back)]);
  const depth = all.reduce((s, p) => s + p[2], 0) / all.length;
  // chi sta più vicino a chi guarda appare più lontano dal centro: si cerca l'inquadratura con la prospettiva vera
  let cx = 0, cy = 0, half = 60, wide = 60, radius = 200;
  for (let i = 0; i < 30; i++) {
    const seen = all.map((p) => { const k = radius / Math.max(radius - (p[2] - depth), 1); return [(p[0] - cx) * k, (p[1] - cy) * k] as const; });
    const xs = seen.map((p) => p[0]), ys = seen.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    cx += (x0 + x1) / 2;
    cy += (y0 + y1) / 2;
    half = (y1 - y0) / 2 + 9;
    wide = (x1 - x0) / 2 + 11;
    radius = (half / Math.tan((23 * Math.PI) / 180)) * 1.06;
  }
  const [tx, ty, tz] = world([cx, cy, depth]);
  return { tx, ty, tz, phi, theta, radius, aspect: wide / half };
}
