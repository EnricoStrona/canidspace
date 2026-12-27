import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ANTIQUITY_BASE, ANTIQUITY_SPAN, BREEDS, breedPosition } from "@/data/breeds";
import { isMatch } from "@/components/canis/filter";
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

function labelTexture(lines: readonly string[]): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 240;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D non disponibile");
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 16;
  ctx.strokeStyle = "rgba(9, 10, 12, 0.85)";
  lines.forEach((line, row) => {
    ctx.font = `${row === 0 ? 600 : 400} ${row === 0 ? 68 : 56}px system-ui, "Segoe UI", sans-serif`;
    ctx.fillStyle = row === 0 ? "#f3f1ec" : "#c8c2b6";
    const y = 40 + row * 78;
    ctx.strokeText(line, 512, y, 990);
    ctx.fillText(line, 512, y, 990);
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function Ancestor() {
  const t = useT();
  const scale = useCanis((state) => state.antiquityScale);
  const groups = useCanis((state) => state.groups);
  const query = useCanis((state) => state.query);
  const shape = useMemo(outline, []);
  // Sugli schermi stretti l’etichetta si riduce per non coprire il campo.
  const size = useThree((state) => state.size);
  const width = Math.min(0.3, (0.5 * size.width) / size.height);
  const map = useMemo(() => labelTexture(t.ancestorLabel), [t]);
  useEffect(
    () => () => {
      shape.geometry.dispose();
      (shape.material as THREE.Material).dispose();
    },
    [shape],
  );
  useEffect(() => () => map.dispose(), [map]);

  // Segue i lupi: se filtri o ricerca li tolgono, sparisce con loro.
  if (!WOLVES.some(({ index }) => isMatch(index, { groups, query }))) return null;
  const y = ANTIQUITY_BASE + HEIGHT * ANTIQUITY_SPAN * scale;
  return (
    <group position={[X, y, Z]}>
      <primitive object={shape} />
      {/* Grandezza fissa sullo schermo, ancorata sopra la sagoma. */}
      <sprite position={[0, RADIUS, 0]} center={[0.5, 0]} scale={[width, width * (240 / 1024), 1]} renderOrder={4}>
        <spriteMaterial map={map} transparent depthWrite={false} depthTest={false} sizeAttenuation={false} />
      </sprite>
    </group>
  );
}
