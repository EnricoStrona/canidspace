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
 * legami. Sta accanto ai lupi, sulla scala delle età: la sagoma a 30 mila anni (Koch et
 * al. 2019: fra 25 e 33 mila), la riga verticale su tutto l'intervallo delle stime.
 */
const HEIGHT = ageHeight(30_000);
const RANGE = [ageHeight(15_000), ageHeight(40_000)] as const;
const RADIUS = 2.4;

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

/** Intervallo delle stime dell'età, con un trattino a ogni estremo. */
function rangeLine(material: THREE.Material): THREE.LineSegments {
  const top = (RANGE[1] - RANGE[0]) * ANTIQUITY_SPAN;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute([0, 0, 0, 0, top, 0, -0.7, 0, 0, 0.7, 0, 0, -0.7, top, 0, 0.7, top, 0], 3),
  );
  return new THREE.LineSegments(geometry, material);
}

export function Ancestor() {
  const t = useT();
  const scale = useCanis((state) => state.antiquityScale);
  const groups = useCanis((state) => state.groups);
  const query = useCanis((state) => state.query);
  const shape = useMemo(outline, []);
  const range = useMemo(() => rangeLine(shape.material as THREE.Material), [shape]);
  useEffect(
    () => () => {
      shape.geometry.dispose();
      range.geometry.dispose();
      (shape.material as THREE.Material).dispose();
    },
    [shape, range],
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
      <primitive object={range} position={[0, (RANGE[0] - HEIGHT) * ANTIQUITY_SPAN * scale, 0]} scale={[1, Math.max(scale, 0.001), 1]} />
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
