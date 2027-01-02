// Che cosa c'è sotto il puntatore: una regola sola per razze, lupi, canidi preistorici e popolazioni del passato.

/** Area sensibile uguale per tutti: raggio in unità dello spazio, e un minimo in pixel quando si guarda da lontano. */
export const HIT_RADIUS = 2.4;
export const HIT_MIN_PX = 12;
/** Sotto questa differenza, in pixel, due voci sono alla stessa distanza dal puntatore: vince quella davanti. */
const TIE_PX = 3;

export type Spot = { x: number; y: number; depth: number; reach: number };

/** La voce più vicina al puntatore fra quelle che lo contengono. */
export function pickNearest<T extends Spot>(spots: readonly T[], px: number, py: number): T | null {
  const under = spots.map((s) => ({ s, d: Math.hypot(s.x - px, s.y - py) })).filter(({ s, d }) => d <= s.reach);
  const nearest = Math.min(...under.map((u) => u.d));
  return under.filter((u) => u.d <= nearest + TIE_PX).sort((a, b) => a.s.depth - b.s.depth)[0]?.s ?? null;
}
