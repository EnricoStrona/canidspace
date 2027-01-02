// Nomi, anelli sottili e linee della sola razza selezionata (come in CanidSpace 1.16).
import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LabelLayout, ScreenLabel } from "@/components/canis/labels";
import { linkedTaxa } from "@/components/canis/focus";
import { isPrehistoric, shortName } from "@/data/prehistoric";
import { TAXA, taxonColor, taxonName } from "@/data/dataset";
import { useCanis } from "@/components/canis/store";

/** Linea spessa: piena se il legame è confermato, tratteggiata se no. */
export function ThickLine({ from, to, color, sure, bold, opacity }: { from: [number, number, number]; to: [number, number, number]; color: string; sure: boolean; bold: number; opacity?: number }) {
  const size = useThree((s) => s.size);
  const line = useMemo(() => {
    const geometry = new LineGeometry();
    geometry.setPositions([...from, ...to]);
    const material = new LineMaterial({ color, linewidth: (sure ? 2.6 : 1.6) * bold, dashed: !sure, dashSize: 0.9, gapSize: 0.7, transparent: true, opacity: opacity ?? (sure ? 0.95 : 0.75), depthWrite: false });
    const object = new Line2(geometry, material);
    object.computeLineDistances();
    object.frustumCulled = false;
    return object;
  }, [from.join(), to.join(), color, sure, bold, opacity]);
  useEffect(() => { line.material.resolution.set(size.width, size.height); }, [line, size.width, size.height]);
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose(); }, [line]);
  return <primitive object={line} />;
}

export function SelectionFocus({ shown }: { shown: (index: number) => boolean }) {
  const selected = useCanis((s) => s.selected);
  const hovered = useCanis((s) => s.hovered);
  const lang = useCanis((s) => s.lang);
  const scheme = useCanis((s) => s.colorScheme);
  const taxon = selected == null ? undefined : TAXA[selected];
  const mode = useCanis((s) => s.linkMode);
  const linked = selected == null || mode === "nascosti" ? [] : linkedTaxa(selected).filter((l) => shown(l.index));
  const names = taxon ? [selected!, ...linked.map((l) => l.index)] : [];
  if (hovered != null && !names.includes(hovered)) names.push(hovered);

  return (
    <group>
      {taxon
        ? linked.map(({ index, sure }) => {
            const other = TAXA[index]!;
            return (
              <ThickLine
                key={index}
                from={[taxon.x, taxon.y, taxon.z]}
                to={[other.x, other.y, other.z]}
                color={taxonColor(other, scheme)}
                sure={sure}
                bold={mode === "evidenti" ? 1.8 : 1}
              />
            );
          })
        : null}
      {names.map((index) => {
        const t = TAXA[index]!;
        const main = index === selected;
        return (
          <ScreenLabel
            key={index}
            text={isPrehistoric(t) ? shortName(taxonName(t, lang)) : taxonName(t, lang)}
            color={taxonColor(t, scheme)}
            position={[t.x, t.y, t.z]}
            size={main ? 16 : 13}
            priority={main ? 3 : index === hovered ? 2.5 : 2}
            pinned
            clearance={1.4}
          />
        );
      })}
      <LabelLayout />
    </group>
  );
}
