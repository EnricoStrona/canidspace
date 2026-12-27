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

/**
 * Lupo di Mosbach (Canis mosbachensis), da circa 1,4 milioni a 400 mila anni fa: antenato probabile
 * del lupo grigio secondo i fossili, senza DNA. È molto oltre la cima della scala delle età, quindi
 * sta sopra un’interruzione dell’asse: la sua quota non è in proporzione.
 */
const MOSBACH_Y = ANTIQUITY_SPAN + 14;
const MOSBACH_SIZE = 2.4;

/** Punto in più per inquadrare la sagoma e la sua etichetta quando si inquadrano i lupi. */
export function ancestorFramePoint(indices: readonly number[], scale: number): [number, number, number] | null {
  if (!indices.some((index) => BREEDS[index]!.clade === "selvatico")) return null;
  return [X, ANTIQUITY_BASE + MOSBACH_Y * scale + 2 * MOSBACH_SIZE, Z];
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

/** Ottaedro tratteggiato: un disegno da fossili, diverso dall’ovoide del progenitore. */
function diamond(): THREE.LineSegments {
  const r = MOSBACH_SIZE;
  const top = [0, r, 0];
  const bottom = [0, -r, 0];
  const ring = [[r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r]];
  const edges = ring.flatMap((point, i) => [[point, ring[(i + 1) % 4]!], [point, top], [point, bottom]]);
  return dashed(edges as [number[], number[]][], "#d9d3c6");
}

/** L’asse oltre la cima: due tacche oblique segnano l’interruzione. */
function axisBreak(scale: number): THREE.LineSegments {
  const y0 = ANTIQUITY_BASE + ANTIQUITY_SPAN * scale;
  const y1 = ANTIQUITY_BASE + MOSBACH_Y * scale;
  const low = y0 + (y1 - y0) * 0.35;
  const high = y0 + (y1 - y0) * 0.65;
  const geometry = new THREE.BufferGeometry();
  const points = [
    [-1.2, low - 0.6, 0], [1.2, low + 0.6, 0],
    [-1.2, high - 0.6, 0], [1.2, high + 0.6, 0],
    [0, high, 0], [0, y1, 0],
    [0, y1, 0], [2.4, y1, 0],
  ].flat();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: "#8d887e", transparent: true, opacity: 0.85 }));
}

function dashed(edges: readonly [number[], number[]][], color: string): THREE.LineSegments {
  const points: number[] = [];
  const parts = 7;
  for (const [a, b] of edges) {
    for (let i = 0; i < parts; i += 2) {
      for (const t of [i / parts, (i + 1) / parts]) points.push(...a.map((value, axis) => value + (b[axis]! - value) * t));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.8 }));
}

function dispose(object: THREE.LineSegments): void {
  object.geometry.dispose();
  (object.material as THREE.Material).dispose();
}

export function Mosbach() {
  const t = useT();
  const scale = useCanis((state) => state.antiquityScale);
  const groups = useCanis((state) => state.groups);
  const query = useCanis((state) => state.query);
  const idle = useCanis((state) => state.selected == null);
  const shape = useMemo(diamond, []);
  const axis = useMemo(() => axisBreak(scale), [scale]);
  useEffect(() => () => dispose(shape), [shape]);
  useEffect(() => () => dispose(axis), [axis]);
  useFrame((_, delta) => {
    const blend = 1 - Math.exp(-Math.min(delta, 0.05) * 8);
    for (const [object, shown] of [[shape, 0.8], [axis, 0.85]] as const) {
      const material = object.material as THREE.LineBasicMaterial;
      material.opacity += ((idle ? shown : 0.03) - material.opacity) * blend;
    }
  });

  if (!WOLVES.some(({ index }) => isMatch(index, { groups, query }))) return null;
  return (
    <group>
      {scale > 0.22 ? (
        <>
          <primitive object={axis} />
          <ScreenLabel
            text={t.mosbachTick}
            color="#c8c2b6"
            position={[2.4, ANTIQUITY_BASE + MOSBACH_Y * scale, 0]}
            anchor="right"
            size={12}
            priority={3}
            opacity={idle ? 0.95 : 0.45}
          />
        </>
      ) : null}
      <group position={[X, ANTIQUITY_BASE + MOSBACH_Y * scale, Z]}>
        <primitive object={shape} />
        <ScreenLabel
          text={t.mosbachLabel}
          color="#f3f1ec"
          position={[0, MOSBACH_SIZE, 0]}
          anchor="above"
          clearance={0.4}
          size={14}
          priority={3}
          opacity={idle ? 1 : 0}
        />
      </group>
    </group>
  );
}
