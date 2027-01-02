// Il meticcio nello spazio: un punto atteso (la media di tanti cuccioli possibili) dentro una zona di incertezza.
import { useEffect, useState } from "react";
import * as THREE from "three";
import { ScreenLabel } from "@/components/canis/labels";
import { ThickLine } from "@/components/canis/SelectionFocus";
import { useCanis } from "@/components/canis/store";
import { PLACEMENT_ERROR, crossPosition, loadCrosses, shareOfA } from "@/data/crosses";
import { TAXA, TAXON_INDEX, taxonColor, taxonName } from "@/data/dataset";

const COLOR = "#ffd97a";

export function useCrossesReady(): boolean | "error" {
  const [ready, setReady] = useState<boolean | "error">(false);
  useEffect(() => {
    let live = true;
    loadCrosses().then(() => live && setReady(true), () => live && setReady("error"));
    return () => { live = false; };
  }, []);
  return ready;
}

function Marker() {
  const ready = useCrossesReady();
  const lang = useCanis((s) => s.lang);
  const scheme = useCanis((s) => s.colorScheme);
  const a = useCanis((s) => s.muttA);
  const b = useCanis((s) => s.muttB);
  const steps = useCanis((s) => s.muttSteps);
  if (ready !== true) return null;
  const at = crossPosition(a, b, shareOfA(steps));
  const parents = [TAXA[TAXON_INDEX[a]!]!, TAXA[TAXON_INDEX[b]!]!];
  return (
    <group>
      {parents.map((t) => (
        <ScreenLabel key={t.id} text={taxonName(t, lang)} color={taxonColor(t, scheme)} position={[t.x, t.y, t.z]} size={14} priority={2.6} pinned clearance={1.6} />
      ))}
      {at ? (
        <>
          {parents.map((t) => <ThickLine key={t.id} from={[t.x, t.y, t.z]} to={at} color={COLOR} sure={false} bold={1.2} />)}
          <group position={at}>
            <mesh>
              <sphereGeometry args={[0.85, 24, 16]} />
              <meshBasicMaterial color={COLOR} />
            </mesh>
            <mesh>
              <sphereGeometry args={[PLACEMENT_ERROR, 32, 20]} />
              <meshBasicMaterial color={COLOR} transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
          <ScreenLabel text={lang === "en" ? "Your mutt" : "Il tuo meticcio"} color={COLOR} position={at} anchor="above" size={16} priority={3} pinned clearance={1.6} />
        </>
      ) : null}
    </group>
  );
}

export function MuttMarker() {
  const open = useCanis((s) => s.muttOpen);
  return open ? <Marker /> : null;
}
