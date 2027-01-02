// Popolazioni del passato: una sola raccolta (data-2.0/storia.json). Comprende le popolazioni scomparse e le testimonianze antiche.
// Nessuna ha il DNA: la posizione è indicativa, il periodo dice a quando risalgono le testimonianze.
import { GHOST_ENTITIES, TAXA, TAXON_INDEX } from "@/data/dataset";
import { formatYearCompact } from "@/data/timeline";
import type { PastLink } from "@/data/types";
import type { Lang } from "@/i18n/messages";

export type PastEntity = {
  id: string;
  color: string;
  name: Record<Lang, string>;
  pos: [number, number, number];
  from: number;
  to: number;
  /** L'inizio del periodo non è certo. */
  openStart: boolean;
  /** L'inizio come lo dà la fonte, al posto dell'anno. */
  when?: Record<Lang, string>;
  /** Entro quali anni può cadere l'inizio. */
  margin: [number, number] | null;
  /** Caso particolare di un'altra voce, oppure suo precedente possibile, non provato. */
  link: PastLink | null;
  children: { index: number; sure: boolean }[];
};

export const PAST: readonly PastEntity[] = GHOST_ENTITIES.map((g) => ({
  id: g.id,
  color: "#b9a2f2",
  name: { it: g.nome_breve, en: g.nome_breve_en },
  pos: g.graphical_coords.xyz as [number, number, number],
  from: g.periodo.da,
  to: g.periodo.a,
  openStart: g.periodo.inizio_incerto,
  when: g.periodo.quando,
  margin: [g.periodo.margine_inizio.da, g.periodo.margine_inizio.a],
  link: g.collegata_a ?? null,
  children: g.relazioni_derivate.flatMap((r) => {
    const index = TAXON_INDEX[r.target_taxon_id];
    return index === undefined ? [] : [{ index, sure: r.certainty === "documentato-storicamente" || r.certainty === "certo" }];
  }),
}));

export const PAST_BY_ID: ReadonlyMap<string, PastEntity> = new Map([
  ...PAST.map((p): [string, PastEntity] => [p.id, p]),
  // gli id dei vecchi tipi antichi riuniti portano alla voce che li contiene
  ...GHOST_ENTITIES.flatMap((g) => (g.unisce ?? []).map((old): [string, PastEntity] => [old, PAST.find((p) => p.id === g.id)!])),
]);

/** Il periodo delle testimonianze, con l'inizio scritto come nella fonte quando c'è. */
export function periodText({ from, to, openStart, when }: PastEntity, lang: Lang): string {
  const en = lang === "en", date = formatYearCompact(from, lang);
  const start = when?.[lang] ?? `${openStart ? (en ? "before " : date.startsWith("circa") ? "prima di " : "prima del ") : ""}${date}`;
  return from === to ? start : `${start} – ${to >= 2000 ? (en ? "today" : "oggi") : formatYearCompact(to, lang)}`;
}

export type Related = { entity: PastEntity; kind: PastLink["tipo"]; /** true = l'altra voce è quella più ampia o più recente. */ up: boolean };

/** Le voci del passato collegate a questa, nei due versi. */
export function relatedPast(id: string): Related[] {
  const up = PAST_BY_ID.get(id)?.link;
  return [
    ...(up ? [{ entity: PAST_BY_ID.get(up.id)!, kind: up.tipo, up: true }] : []),
    ...PAST.filter((p) => p.link?.id === id).map((entity) => ({ entity, kind: entity.link!.tipo, up: false })),
  ];
}

/** Voci dell'elenco che sono un caso particolare di una popolazione del passato (il cane di Zhokhov). */
export const casesOf = (id: string): number[] => TAXA.flatMap((t, i) => (t.collegata_a?.id === id ? [i] : []));



const byTaxon = new Map<number, { entity: PastEntity; sure: boolean }[]>();
for (const entity of PAST) for (const c of entity.children) byTaxon.set(c.index, [...(byTaxon.get(c.index) ?? []), { entity, sure: c.sure }]);
for (const list of byTaxon.values()) list.sort((a, b) => Number(b.sure) - Number(a.sure) || b.entity.from - a.entity.from);

/** Le popolazioni del passato collegate a una razza: prima quelle documentate. */
export function pastOf(index: number): readonly { entity: PastEntity; sure: boolean }[] {
  return byTaxon.get(index) ?? [];
}

type PastState = { selected: number | null; selectedGhostId: string | null; showHistoricalLayer: boolean };

/** Le popolazioni da mettere in evidenza adesso: quella scelta, oppure fino a tre antenate della razza scelta. */
export function activePast(s: PastState): { entity: PastEntity; sure: boolean }[] {
  const chosen = PAST_BY_ID.get(s.selectedGhostId ?? "");
  if (chosen) return [{ entity: chosen, sure: chosen.children.length > 0 && chosen.children.every((c) => c.sure) }];
  if (s.selected == null) return [];
  return s.showHistoricalLayer ? pastOf(s.selected).slice(0, 3) : [];
}

type PastView = PastState & { muttOpen: boolean; functionFilter: string; groupFilter: string; query: string };
export const pastFiltered = (s: PastView): boolean => s.muttOpen || s.functionFilter !== "" || s.groupFilter !== "tutti" || s.query !== "";

/** Le popolazioni disegnate adesso: con una razza scelta, o con un filtro, restano solo le sue antenate. */
export function visiblePast(s: PastView): readonly PastEntity[] {
  return s.showHistoricalLayer && s.selected == null && !pastFiltered(s) ? PAST : activePast(s).map((a) => a.entity);
}
