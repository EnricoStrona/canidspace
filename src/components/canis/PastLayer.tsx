// Popolazioni del passato nello spazio: sagome vuote (nessuna ha il DNA). Le linee verso le razze
// compaiono solo per quella scelta: piene se il legame è documentato, tratteggiate se è solo probabile.
import { useMemo } from "react";
import { ScreenLabel } from "@/components/canis/labels";
import { ThickLine } from "@/components/canis/SelectionFocus";
import { useCanis } from "@/components/canis/store";
import { TAXA, taxonColor, taxonName } from "@/data/dataset";
import { PAST, PAST_BY_ID, activePast, casesOf, pastFiltered, relatedPast, visiblePast, type PastEntity } from "@/data/past";

/** Solo disegno: chi sta sotto il puntatore lo decide `pickEntry`, con la stessa regola per tutte le voci. */
function Shape({ entity, active, hovered, dim }: { entity: PastEntity; active: boolean; hovered: boolean; dim: boolean }) {
  return (
    <mesh position={entity.pos}>
      <octahedronGeometry args={[active ? 1.9 : hovered ? 1.5 : 1.2, 0]} />
      <meshBasicMaterial color={entity.color} wireframe transparent opacity={active || hovered ? 0.95 : dim ? 0.13 : 0.42} depthWrite={false} />
    </mesh>
  );
}

export function PastLayer() {
  const lang = useCanis((s) => s.lang);
  const selected = useCanis((s) => s.selected);
  const selectedGhostId = useCanis((s) => s.selectedGhostId);
  const muttOpen = useCanis((s) => s.muttOpen);
  const showHistoricalLayer = useCanis((s) => s.showHistoricalLayer);
  const linkMode = useCanis((s) => s.linkMode);
  const scheme = useCanis((s) => s.colorScheme);
  const filtered = useCanis(pastFiltered);
  const shown = visiblePast(useCanis());
  const hovered = useCanis((s) => s.hoveredPast);

  const active = useMemo(
    () => activePast({ selected, selectedGhostId, showHistoricalLayer }),
    [selected, selectedGhostId, showHistoricalLayer],
  );
  const chosen = selectedGhostId == null ? null : (PAST_BY_ID.get(selectedGhostId)?.id ?? null);
  const related = new Set(chosen == null ? [] : relatedPast(chosen).map((r) => r.entity.id));
  // legami fra voci del passato: sempre in vista, leggeri; più forti per quella scelta
  const ties = selected != null || filtered || !showHistoricalLayer || (linkMode === "nascosti" && chosen == null) ? [] : PAST.filter((p) => p.link && (chosen == null || p.id === chosen || p.link.id === chosen));
  const on = new Map(active.map((a) => [a.entity.id, a.sure]));
  const busy = selected != null || chosen != null || muttOpen;

  return (
    <group>
      {shown.map((entity) => {
        const isActive = on.has(entity.id);
        const name = isActive || hovered === entity.id || related.has(entity.id);
        return (
          <group key={entity.id}>
            <Shape entity={entity} active={isActive} hovered={hovered === entity.id} dim={busy && !isActive && !related.has(entity.id)} />
            {name ? <ScreenLabel text={entity.name[lang]} color={entity.color} position={entity.pos} anchor="above" size={isActive ? 14 : 12} priority={2.8} pinned clearance={2} /> : null}
          </group>
        );
      })}
      {ties.map((p) => <ThickLine key={`tie-${p.id}`} from={p.pos} to={PAST_BY_ID.get(p.link!.id)!.pos} color={p.color} sure={p.link!.tipo === "caso-particolare"} bold={chosen == null ? 0.5 : 1} opacity={chosen == null ? 0.45 : 0.95} />)}
      {(chosen != null ? casesOf(chosen).map((i) => [chosen, i] as const) : selected != null && TAXA[selected]!.collegata_a ? [[TAXA[selected]!.collegata_a!.id, selected] as const] : []).map(([id, i]) => {
        const t = TAXA[i]!, e = PAST_BY_ID.get(id)!;
        return <ThickLine key={`case-${t.id}`} from={e.pos} to={[t.x, t.y, t.z]} color={e.color} sure bold={1} />;
      })}
      {active.flatMap(({ entity }) =>
        entity.children
          .filter((c) => chosen != null || c.index === selected)
          .map((c) => {
            const t = TAXA[c.index]!;
            return <ThickLine key={`${entity.id}-${t.id}`} from={entity.pos} to={[t.x, t.y, t.z]} color={entity.color} sure={c.sure} bold={0.9} />;
          }),
      )}
      {chosen != null
        ? active[0]?.entity.children.slice(0, 14).map((c) => {
            const t = TAXA[c.index]!;
            return <ScreenLabel key={t.id} text={taxonName(t, lang)} color={taxonColor(t, scheme)} position={[t.x, t.y, t.z]} size={12} priority={c.sure ? 2 : 1.6} pinned={false} clearance={1.4} />;
          })
        : null}
    </group>
  );
}
