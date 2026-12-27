import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ANTIQUITY_BASE, ANTIQUITY_SPAN, BREEDS, ageHeight, breedPosition } from "@/data/breeds";
import { isMatch } from "@/components/canis/filter";
import { ScreenLabel } from "@/components/canis/labels";
import { useCanis } from "@/components/canis/store";
import { useT } from "@/lib/i18n";

/**
 * Progenitore ipotetico di cane e lupo. È un disegno, non una voce del catalogo:
 * il suo DNA non è mai stato sequenziato, quindi non ha distanze, vicini né
 * legami. È un ovoide verticale accanto ai lupi, sulla scala delle età: va da 15 a 40 mila
 * anni fa, l'intervallo delle stime, ed è più largo a 30 mila (Koch et al. 2019: fra 25 e
 * 33 mila). L'altezza dell'ovoide è incertezza, non durata.
 */
const HEIGHT = ageHeight(30_000);
/** Quanto sale e quanto scende dal punto più largo, con la scala delle altezze a 1. */
const UP = (ageHeight(40_000) - HEIGHT) * ANTIQUITY_SPAN;
const DOWN = (HEIGHT - ageHeight(15_000)) * ANTIQUITY_SPAN;
const RADIUS = 2;

const WOLVES = BREEDS.map((breed, index) => ({ breed, index })).filter(({ breed }) => breed.clade === "selvatico");

function median(values: number[]): number {
  const sorted = values.sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

/** Di lato: le due età sono vicine e, in verticale, i lupi coprirebbero la sagoma. */
const ASIDE = 9;
const X = ASIDE + median(WOLVES.map(({ breed }) => breedPosition(breed, 1)[0]));
const Z = median(WOLVES.map(({ breed }) => breedPosition(breed, 1)[2]));

/** Punto in più per inquadrare la sagoma e la sua etichetta quando si inquadrano i lupi. */
export function ancestorFramePoint(indices: readonly number[], scale: number): [number, number, number] | null {
  if (!indices.some((index) => BREEDS[index]!.clade === "selvatico")) return null;
  return [X, ANTIQUITY_BASE + HEIGHT * ANTIQUITY_SPAN * scale + UP * scale + RADIUS, Z];
}

/** Quattro meridiani e tre paralleli tratteggiati: una sagoma vuota, diversa dalle nubi di dati. */
function outline(): THREE.LineSegments {
  const points: number[] = [];
  const steps = 64;
  const dash = (at: (angle: number) => [number, number, number], count: number) => {
    for (let i = 0; i < count; i += 2) {
      points.push(...at((i / count) * Math.PI * 2), ...at(((i + 1) / count) * Math.PI * 2));
    }
  };
  for (let k = 0; k < 4; k++) {
    const turn = (k / 4) * Math.PI;
    dash((a) => [Math.cos(a) * Math.cos(turn) * RADIUS, Math.sin(a) * (Math.sin(a) > 0 ? UP : DOWN), Math.cos(a) * Math.sin(turn) * RADIUS], steps);
  }
  for (const level of [-0.7, -0.35, 0]) {
    const radius = RADIUS * Math.sqrt(1 - level * level);
    dash((a) => [Math.cos(a) * radius, level * DOWN, Math.sin(a) * radius], steps / 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: "#d9d3c6", transparent: true, opacity: 0.8 }));
}

export function Ancestor() {
  const t = useT();
  const scale = useCanis((state) => state.antiquityScale);
  const groups = useCanis((state) => state.groups);
  const query = useCanis((state) => state.query);
  const shape = useMemo(outline, []);
  useEffect(
    () => () => {
      shape.geometry.dispose();
      (shape.material as THREE.Material).dispose();
    },
    [shape],
  );

  // Con una voce selezionata svanisce come tutto ciò che non le è collegato.
  const idle = useCanis((state) => state.selected == null);
  useFrame((_, delta) => {
    const material = shape.material as THREE.LineBasicMaterial;
    material.opacity += ((idle ? 0.8 : 0.03) - material.opacity) * (1 - Math.exp(-Math.min(delta, 0.05) * 8));
  });

  // Segue i lupi: se filtri o ricerca li tolgono, sparisce con loro.
  if (!WOLVES.some(({ index }) => isMatch(index, { groups, query }))) return null;
  const y = ANTIQUITY_BASE + HEIGHT * ANTIQUITY_SPAN * scale;
  return (
    <group position={[X, y, Z]}>
      <primitive object={shape} scale={[1, Math.max(scale, 0.001), 1]} />
      <ScreenLabel
        text={t.ancestorLabel}
        color="#f3f1ec"
        position={[0, UP * scale, 0]}
        anchor="above"
        clearance={0.4}
        size={14}
        priority={3}
        opacity={idle ? 1 : 0}
      />
    </group>
  );
}
