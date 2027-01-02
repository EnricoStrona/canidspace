// Canidi estinti e cani antichi: sagome tratteggiate col nome sempre in vista.
// Il contorno dice da dove viene il posto: pieno = misurato dal DNA, a tratti = stimato, a puntini = solo grafico.
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ScreenLabel } from "@/components/canis/labels";
import { useCanis } from "@/components/canis/store";
import { TAPPE, TAXA, taxonColor, taxonName, taxonVisible } from "@/data/dataset";
import { linkedTaxa } from "@/components/canis/focus";
import type { Taxon } from "@/data/types";
import { PREHISTORIC_COLOR, isPrehistoric, shortName } from "@/data/prehistoric";

/** Vivo, ma senza DNA nella mappa e di un'altra specie: il nome sta sempre in vista anche per lui. */
const JACKAL = TAXA.find((t) => t.id === "sciacallo-dorato");

type Place = Taxon["graphical_coords"]["posto"];

/** Ovoide: pieno se il posto è misurato, a tratti se è stimato, a puntini se è solo grafico. Dalle sagome della 1.16. */
function ovoid(radius: number, height: number, color: string, place: Place): THREE.LineSegments {
  const points: number[] = [];
  const dash = (at: (a: number) => [number, number, number], count: number) => {
    const n = place === "grafica" ? count * 2 : count, step = place === "misurata" ? 1 : place === "grafica" ? 4 : 2;
    for (let i = 0; i < n; i += step) points.push(...at((i / n) * Math.PI * 2), ...at(((i + 1) / n) * Math.PI * 2));
  };
  for (let k = 0; k < 3; k++) {
    const turn = (k / 3) * Math.PI;
    dash((a) => [Math.cos(a) * Math.cos(turn) * radius, Math.sin(a) * height, Math.cos(a) * Math.sin(turn) * radius], 40);
  }
  for (const level of [-0.55, 0, 0.55]) {
    const ring = radius * Math.sqrt(1 - level * level);
    dash((a) => [Math.cos(a) * ring, level * height, Math.sin(a) * ring], 32);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false }));
}

function Outline({ place, name, color, position, radius, height, opacity, strong }: { place: Place; name: string; color: string; position: [number, number, number]; radius: number; height: number; opacity: number; strong: boolean }) {
  const shape = useMemo(() => ovoid(radius, height, color, place), [radius, height, color, place]);
  useEffect(() => () => { shape.geometry.dispose(); (shape.material as THREE.Material).dispose(); }, [shape]);
  const goal = useRef(opacity);
  goal.current = opacity;
  useFrame((_, delta) => {
    const m = shape.material as THREE.LineBasicMaterial;
    m.opacity += (goal.current * 0.9 - m.opacity) * (1 - Math.exp(-Math.min(delta, 0.05) * 8));
  });
  return (
    <group position={position}>
      <primitive object={shape} />
      <mesh>
        <sphereGeometry args={[radius * 0.22, 12, 10]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
      </mesh>
      {name ? <ScreenLabel text={name} color={color} position={[0, 0, 0]} size={strong ? 14 : 13} priority={2.9} pinned leader opacity={opacity} clearance={height + 0.2} /> : null}
    </group>
  );
}

export function PrehistoricLayer() {
  const s = useCanis();
  const milestone = TAPPE.find((m) => m.id === s.activeMilestoneId);
  const filters = { functions: s.functionFilter, allFunctions: s.allFunctions, functionTime: s.functionTime, onlyDocumented: s.onlyDocumented, scope: s.datasetScope, colorScheme: s.colorScheme, groupFilter: s.groupFilter, query: s.query, categories: s.categories, epochFilter: s.activeEpochFilter, milestoneTaxa: milestone ? new Set(milestone.taxa_correlati) : null };
  const chosen = s.selectedGhostId;
  const busy = s.selected != null || chosen != null || s.muttOpen;
  const filtered = s.functionFilter !== "" || s.groupFilter !== "tutti" || s.query !== "" || s.activeEpochFilter != null || milestone != null;
  const list = TAXA.flatMap((taxon, index) => (isPrehistoric(taxon) && s.categories[taxon.categoria] && s.datasetScope !== "plink-170" ? [{ taxon, index }] : []));

  // le voci collegate a quella scelta hanno già il nome scritto da SelectionFocus
  const linked = new Set(s.selected == null || s.linkMode === "nascosti" ? [] : linkedTaxa(s.selected).map((l) => l.index));

  return (
    <group>
      {list.map(({ taxon, index }) => {
        const main = index === s.selected;
        const inCmp = s.compared.includes(index);
        const seen = taxonVisible(taxon, filters);
        if (!seen && s.hideOthers) return null;
        const showLabel = !(main || index === s.hovered || linked.has(index));
        const active = main || inCmp || linked.has(index);
        return <Outline key={taxon.id} place={taxon.graphical_coords.posto} name={showLabel ? shortName(taxonName(taxon, s.lang)) : ""} color={PREHISTORIC_COLOR} position={[taxon.x, taxon.y, taxon.z]} radius={1.7} height={1.7} opacity={main || inCmp || (!busy && seen) ? 1 : active ? 0.58 : 0.26} strong={false} />;
      })}
      {JACKAL && s.categories.selvatico && s.datasetScope !== "plink-170" && !busy && !filtered ? (
        <ScreenLabel text={taxonName(JACKAL, s.lang)} color={taxonColor(JACKAL, s.colorScheme)} position={[JACKAL.x, JACKAL.y, JACKAL.z]} size={13} priority={2.7} pinned leader clearance={1.8} />
      ) : null}
    </group>
  );
}

