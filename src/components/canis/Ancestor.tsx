import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ANTIQUITY_BASE, ANTIQUITY_SPAN, BREEDS } from "@/data/breeds";
import { AncientShape, dispose, lines } from "@/components/canis/AncientShape";
import { SHAPES, X, Z, cladeCentre, markPoint, type Ancient, type Note } from "@/components/canis/ancient";
import { descendants } from "@/data/ancient-types";
import { isMatch } from "@/components/canis/filter";
import { ScreenLabel } from "@/components/canis/labels";
import { useCanis } from "@/components/canis/store";
import { DICTIONARIES, useT, type Lang } from "@/lib/i18n";

const WOLVES = BREEDS.map((breed, index) => ({ breed, index })).filter(({ breed }) => breed.clade === "selvatico");
const AT = { x: X, z: Z };
const NOTES = Object.fromEntries(
  (["ancestor", "mosbach"] as const).map((id) => [id, { it: DICTIONARIES.it.ancients[id], en: DICTIONARIES.en.ancients[id] }]),
) as unknown as Record<Ancient, Record<Lang, Note>>;

/** Tratteggio lungo un segmento. */
function dashes(points: number[], a: THREE.Vector3, b: THREE.Vector3): void {
  const count = Math.max(3, Math.round(a.distanceTo(b) / 1.2)) | 1;
  for (let i = 0; i < count; i += 2) {
    points.push(...a.clone().lerp(b, i / count).toArray(), ...a.clone().lerp(b, (i + 1) / count).toArray());
  }
}

/** Linee di parentela, tratteggiate perché nessun dato le conferma: Mosbach, progenitore, lupi e cani di villaggio, i cani con le età più alte. */
function kinship(scale: number): THREE.LineSegments {
  const { ancestor, mosbach } = SHAPES;
  const points: number[] = [];
  const middle = markPoint(AT, ancestor.widest, scale);
  dashes(points, markPoint(AT, mosbach.low, scale), markPoint(AT, ancestor.high, scale));
  dashes(points, middle.clone().setX(middle.x - ancestor.radius), new THREE.Vector3(...cladeCentre("selvatico", scale)));
  dashes(points, markPoint(AT, ancestor.low, scale), new THREE.Vector3(...cladeCentre("villaggio", scale)));
  return lines(points);
}

/** L’asse oltre la cima: due tacche oblique segnano l’interruzione, poi le due età del lupo di Mosbach. */
function axisBreak(scale: number): THREE.LineSegments {
  const y0 = ANTIQUITY_BASE + ANTIQUITY_SPAN * scale;
  const y1 = ANTIQUITY_BASE + SHAPES.mosbach.low * scale;
  const y2 = ANTIQUITY_BASE + SHAPES.mosbach.high * scale;
  const first = y0 + (y1 - y0) * 0.4;
  const second = y0 + (y1 - y0) * 0.55;
  return lines(
    [
      [-1.2, first - 0.6, 0], [1.2, first + 0.6, 0],
      [-1.2, second - 0.6, 0], [1.2, second + 0.6, 0],
      [0, second, 0], [0, y2, 0],
      [0, y1, 0], [2.4, y1, 0],
      [0, y2, 0], [2.4, y2, 0],
    ].flat(),
    "#8d887e",
  );
}

/** In vista c’è solo il nome: le note si aprono con un clic (AncientCard). */
export function Ancestors() {
  const t = useT();
  const scale = useCanis((state) => state.antiquityScale);
  const groups = useCanis((state) => state.groups);
  const query = useCanis((state) => state.query);
  const open = useCanis((state) => state.ancient);
  const linksShown = useCanis((state) => state.linkMode !== "nascosti");
  // Con una razza o un tipo antico in primo piano svanisce, come tutto ciò che non gli è collegato.
  const idle = useCanis((state) => state.selected == null && descendants(state.ancient).length === 0);
  const axis = useMemo(() => axisBreak(scale), [scale]);
  const kin = useMemo(() => kinship(scale), [scale]);
  useEffect(() => () => dispose(axis), [axis]);
  useEffect(() => () => dispose(kin), [kin]);

  useFrame((_, delta) => {
    const blend = 1 - Math.exp(-Math.min(delta, 0.05) * 8);
    const targets: [THREE.LineSegments, number][] = [
      [kin, open ? 0.85 : 0.45],
      [axis, 0.85],
    ];
    for (const [object, shown] of targets) {
      const material = object.material as THREE.LineBasicMaterial;
      material.opacity += ((idle ? shown : 0.03) - material.opacity) * blend;
    }
  });

  // Seguono i lupi: se filtri o ricerca li tolgono, spariscono con loro.
  if (!WOLVES.some(({ index }) => isMatch(index, { groups, query }))) return null;
  return (
    <group>
      {linksShown ? <primitive object={kin} /> : null}
      {scale > 0.22 ? (
        <>
          <primitive object={axis} />
          {[SHAPES.mosbach.low, SHAPES.mosbach.high].map((height, order) => (
            <ScreenLabel
              key={height}
              text={t.mosbachTicks[order]!}
              color="#c8c2b6"
              position={[2.4, ANTIQUITY_BASE + height * scale, 0]}
              anchor="right"
              size={12}
              priority={3}
              opacity={idle ? 0.95 : 0.45}
            />
          ))}
        </>
      ) : null}
      {(["ancestor", "mosbach"] as const).map((id) => (
        <AncientShape key={id} id={id} x={X} z={Z} {...SHAPES[id]} note={NOTES[id]} />
      ))}
    </group>
  );
}
