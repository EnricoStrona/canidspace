import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ANTIQUITY_BASE, ANTIQUITY_SPAN, BREEDS, breedPosition } from "@/data/breeds";
import { isMatch } from "@/components/canis/filter";
import { ScreenLabel } from "@/components/canis/labels";
import { useCanis } from "@/components/canis/store";
import { useT } from "@/lib/i18n";

/**
 * Progenitore ipotetico di cane e lupo. È un disegno, non una voce del catalogo:
 * il suo DNA non è mai stato sequenziato, quindi non ha distanze, vicini né
 * legami. Sta sopra i lupi; la quota è simbolica, perché l'asse non è in anni.
 */
const HEIGHT = 1.35;
const RADIUS = 2.4;

const WOLVES = BREEDS.map((breed, index) => ({ breed, index })).filter(({ breed }) => breed.clade === "selvatico");

function median(values: number[]): number {
  const sorted = values.sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

const X = median(WOLVES.map(({ breed }) => breedPosition(breed, 1)[0]));
const Z = median(WOLVES.map(({ breed }) => breedPosition(breed, 1)[2]));

/** Punto in più per inquadrare la sagoma e la sua etichetta quando si inquadrano i lupi. */
export function ancestorFramePoint(indices: readonly number[], scale: number): [number, number, number] | null {
  if (!indices.some((index) => BREEDS[index]!.clade === "selvatico")) return null;
  return [X, ANTIQUITY_BASE + HEIGHT * ANTIQUITY_SPAN * scale + RADIUS * 2, Z];
}

/** Tre cerchi tratteggiati: una sagoma vuota, diversa dalle nubi di dati. */
function outline(): THREE.LineSegments {
  const points: number[] = [];
  const steps = 48;
  for (let plane = 0; plane < 3; plane++) {
    for (let i = 0; i < steps; i += 2) {
      for (const j of [i, i + 1]) {
        const a = (j / steps) * Math.PI * 2;
        const c = Math.cos(a) * RADIUS;
        const s = Math.sin(a) * RADIUS;
        points.push(...(plane === 0 ? [c, 0, s] : plane === 1 ? [c, s, 0] : [0, s, c]));
      }
    }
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
      <primitive object={shape} />
      <ScreenLabel
        text={t.ancestorLabel}
        color="#f3f1ec"
        position={[0, 0, 0]}
        anchor="above"
        clearance={RADIUS}
        size={14}
        priority={3}
        opacity={idle ? 1 : 0}
      />
    </group>
  );
}
