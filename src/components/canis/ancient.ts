import * as THREE from "three";
import { ancientTypeOf } from "@/data/ancient-types";
import type { Lang } from "@/lib/i18n";
import { ANTIQUITY_BASE, ANTIQUITY_SPAN, BREEDS, ageHeight, breedPosition, type CladeId } from "@/data/breeds";

/**
 * Gli antenati disegnati. Non sono voci del catalogo: non hanno DNA, quindi niente distanze né
 * razze affini. Le quote sono in unità sopra la base, con la scala delle altezze a 1.
 */
export type Ancient = "ancestor" | "mosbach";

/** Il testo che si apre al clic. */
export type Note = {
  name: string;
  when: string;
  notes: readonly string[];
  source: { label: string; url: string };
};

/** Una sagoma a ovoide: posizione sul piano e quote (unità sopra la base, a scala delle altezze 1). */
export type Mark = {
  id: string;
  x: number;
  z: number;
  low: number;
  widest: number;
  high: number;
  radius: number;
  note: Record<Lang, Note>;
};

/** Le sagome in vista, per il clic e per la scheda. Le iscrive AncientShape. */
export const MARKS = new Map<string, Mark>();

function median(values: number[]): number {
  const sorted = values.sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

/** Centro di un gruppo: dove arrivano le linee di parentela. */
export function cladeCentre(clade: CladeId, scale: number): [number, number, number] {
  const points = BREEDS.filter((breed) => breed.clade === clade).map((breed) => breedPosition(breed, scale));
  return [median(points.map((p) => p[0])), median(points.map((p) => p[1])), median(points.map((p) => p[2]))];
}

/** Di lato rispetto ai lupi: le età sono vicine e i lupi coprirebbero la sagoma. */
export const X = 9 + cladeCentre("selvatico", 1)[0];
export const Z = cladeCentre("selvatico", 1)[2];

/**
 * Progenitore di cane e lupo: da 15 a 40 mila anni, sulla scala delle età, più largo a 30 mila
 * (Koch et al. 2019: fra 25 e 33 mila). Lupo di Mosbach (Canis mosbachensis): da 1,4 milioni a
 * 400 mila anni, fuori scala, oltre un’interruzione dell’asse, perché a occhio si veda quanto è più antico.
 */
export const SHAPES: Record<Ancient, { low: number; widest: number; high: number; radius: number }> = {
  ancestor: {
    low: ageHeight(15_000) * ANTIQUITY_SPAN,
    widest: ageHeight(30_000) * ANTIQUITY_SPAN,
    high: ageHeight(40_000) * ANTIQUITY_SPAN,
    radius: 2,
  },
  mosbach: { low: ANTIQUITY_SPAN + 28, widest: ANTIQUITY_SPAN + 40, high: ANTIQUITY_SPAN + 52, radius: 2.4 },
};

export function markPoint(mark: { x: number; z: number }, height: number, scale: number): THREE.Vector3 {
  return new THREE.Vector3(mark.x, ANTIQUITY_BASE + height * scale, mark.z);
}

/** Punto in più per inquadrare anche gli antenati quando si inquadrano i lupi. */
export function ancestorFramePoint(indices: readonly number[], scale: number): [number, number, number] | null {
  if (!indices.some((index) => BREEDS[index]!.clade === "selvatico")) return null;
  return [X, ANTIQUITY_BASE + SHAPES.mosbach.high * scale + 4, Z];
}

/** Con una razza selezionata resta in vista solo il tipo antico da cui viene. */
export function isMarkShown(id: string, selected: number | null): boolean {
  return selected == null || ancientTypeOf(selected)?.id === id;
}

/**
 * Sagoma sotto un punto dello schermo, in pixel dall’angolo del campo: vale sia l’ovoide sia il
 * nome che gli sta sopra.
 */
export function ancientAt(x: number, y: number, width: number, height: number, camera: THREE.Camera, scale: number, selected: number | null): string | null {
  const screen = (point: THREE.Vector3) => {
    const p = point.project(camera);
    return { x: ((p.x + 1) / 2) * width, y: ((1 - p.y) / 2) * height, front: p.z < 1 };
  };
  for (const mark of MARKS.values()) {
    if (!isMarkShown(mark.id, selected)) continue;
    const low = screen(markPoint(mark, mark.low, scale));
    const high = screen(markPoint(mark, mark.high, scale));
    if (!low.front || !high.front) continue;
    const dx = high.x - low.x;
    const dy = high.y - low.y;
    const t = Math.min(1, Math.max(0, ((x - low.x) * dx + (y - low.y) * dy) / (dx * dx + dy * dy || 1)));
    const onShape = Math.hypot(x - low.x - t * dx, y - low.y - t * dy) < 24;
    const onName = Math.abs(x - high.x) < 130 && y < high.y && y > high.y - 40;
    if (onShape || onName) return mark.id;
  }
  return null;
}
