import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { MARKS, isMarkShown, markPoint, type Mark } from "@/components/canis/ancient";
import { ScreenLabel } from "@/components/canis/labels";
import { useCanis } from "@/components/canis/store";
import { useLang } from "@/lib/i18n";

export const MARK_COLOR = "#d9d3c6";

export function lines(points: readonly number[], color = MARK_COLOR): THREE.LineSegments {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.8 }));
}

export function dispose(object: THREE.LineSegments): void {
  object.geometry.dispose();
  (object.material as THREE.Material).dispose();
}

/** Ovoide tratteggiato verticale, con il punto più largo alla quota più probabile: meridiani e paralleli. */
function ovoid({ low, widest, high, radius }: Mark, color: string): THREE.LineSegments {
  const points: number[] = [];
  const dash = (at: (angle: number) => [number, number, number], count: number) => {
    for (let i = 0; i < count; i += 2) {
      points.push(...at((i / count) * Math.PI * 2), ...at(((i + 1) / count) * Math.PI * 2));
    }
  };
  const up = high - widest;
  const down = widest - low;
  for (let k = 0; k < 4; k++) {
    const turn = (k / 4) * Math.PI;
    dash((a) => [Math.cos(a) * Math.cos(turn) * radius, Math.sin(a) * (Math.sin(a) > 0 ? up : down), Math.cos(a) * Math.sin(turn) * radius], 64);
  }
  for (const level of [-0.7, -0.35, 0, 0.35, 0.7]) {
    const ring = radius * Math.sqrt(1 - level * level);
    dash((a) => [Math.cos(a) * ring, level * (level > 0 ? up : down), Math.sin(a) * ring], 32);
  }
  return lines(points, color);
}

/**
 * Sagoma disegnata di un antenato o di un tipo antico: ovoide sull’intervallo delle età, solo il
 * nome in vista, note al clic. Non è una voce del catalogo. Va montata dentro il Canvas; `note`
 * deve essere un oggetto stabile (costante, o memorizzato). `minor`: il nome cede il posto a quelli dei gruppi.
 */
export function AncientShape({ color = MARK_COLOR, minor = false, ...mark }: Mark & { color?: string; minor?: boolean }) {
  const lang = useLang();
  const scale = useCanis((state) => state.antiquityScale);
  const open = useCanis((state) => state.ancient === mark.id);
  const shown = useCanis((state) => isMarkShown(mark.id, state.selected) && (state.ancient == null || state.ancient === mark.id));
  const { id, x, z, low, widest, high, radius, note } = mark;
  const shape = useMemo(() => ovoid({ id, x, z, low, widest, high, radius, note }, color), [id, x, z, low, widest, high, radius, note, color]);
  useEffect(() => () => dispose(shape), [shape]);
  useEffect(() => {
    MARKS.set(id, { id, x, z, low, widest, high, radius, note });
    return () => void MARKS.delete(id);
  }, [id, x, z, low, widest, high, radius, note]);
  // Con una voce o un’altra sagoma in primo piano svanisce, come tutto ciò che non le è collegato.
  useFrame((_, delta) => {
    const material = shape.material as THREE.LineBasicMaterial;
    const target = shown ? (open ? 1 : 0.7) : 0.03;
    material.opacity += (target - material.opacity) * (1 - Math.exp(-Math.min(delta, 0.05) * 8));
  });
  return (
    <group position={markPoint(mark, widest, scale)}>
      <primitive object={shape} scale={[1, Math.max(scale, 0.001), 1]} />
      <ScreenLabel
        text={`${note[lang].name} ⓘ`}
        color={minor ? color : "#f3f1ec"}
        position={[0, (high - widest) * scale, 0]}
        anchor="above"
        clearance={0.4}
        size={minor && !open ? 12.5 : 14}
        priority={minor && !open ? 1.9 : 3}
        opacity={shown ? 1 : 0}
      />
    </group>
  );
}
