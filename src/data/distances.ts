// Distanze genetiche corrette fra tutte le voci con DNA: le stesse da cui nasce lo spazio 3D, senza la perdita della mappa.
// public/distanze.bin: una riga per coppia i<j, intero a 16 bit diviso per "scala" (ricerca/spazio-3d-v2/calcola_spazio3d.py).
import type { Lang } from "@/i18n/messages";

type Table = { rank: Map<string, number>; n: number; scale: number; percentiles: number[]; values: Uint16Array };
let table: Table | null = null;

export async function loadDistances(): Promise<void> {
  const [meta, buffer] = await Promise.all([fetch("./distanze.json").then((r) => r.json()), fetch("./distanze.bin").then((r) => r.arrayBuffer())]);
  const ids = meta.voci as string[];
  const values = new Uint16Array(buffer as ArrayBuffer);
  if (values.length !== (ids.length * (ids.length - 1)) / 2) throw new Error("distanze.bin non corrisponde a distanze.json");
  table = { rank: new Map(ids.map((id, i) => [id, i])), n: ids.length, scale: meta.scala, percentiles: meta.percentili, values };
}

/** Distanza nel DNA; null se una delle due voci non ha il DNA o la tabella non è ancora arrivata. */
export function geneticDistance(a: string, b: string): number | null {
  const x = table?.rank.get(a), y = table?.rank.get(b);
  if (!table || x === undefined || y === undefined) return null;
  if (x === y) return 0;
  const i = Math.min(x, y), j = Math.max(x, y);
  return table.values[i * table.n - (i * (i + 1)) / 2 + (j - i - 1)]! / table.scale;
}

/** Quante coppie su cento sono più vicine di questa. */
export function pairPercentile(distance: number): number | null {
  return table ? table.percentiles.filter((p) => p < distance).length : null;
}

/** La maggior parte delle coppie di razze è quasi alla stessa distanza (circa 1,42): le parole seguono la posizione fra tutte le coppie. */
export function geneticWord(distance: number, lang: Lang): string {
  const k = distance < 1.26 ? 0 : distance < 1.37 ? 1 : distance < 1.46 ? 2 : 3;
  return (lang === "en" ? ["very close", "close", "about average", "far"] : ["molto vicini", "vicini", "nella media", "lontani"])[k]!;
}

export function pairSentence(distance: number, lang: Lang): string {
  const p = pairPercentile(distance);
  if (p == null) return "";
  const en = lang === "en";
  if (p <= 50) return en ? `closer than ${Math.min(99, 100 - p)}% of all pairs` : `più vicini del ${Math.min(99, 100 - p)}% delle coppie`;
  return en ? `farther than ${Math.min(99, p)}% of all pairs` : `più lontani del ${Math.min(99, p)}% delle coppie`;
}
