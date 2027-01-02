import { useEffect, useRef } from "react";
import { Dog, Bone } from "lucide-react";
import {
  TAXA,
  placeNote,
  taxonColor,
  taxonGroupLabel,
  taxonName,
} from "@/data/dataset";
import { geneticDistance, geneticWord } from "@/data/distances";
import { subscribeProjection, type ProjectionSnapshot } from "@/components/canis/projection";
import { useCanis } from "@/components/canis/store";

/**
 * Fix M10:
 * - Cache dei rettangoli dei pannelli via ResizeObserver (ZERO forced layout reflow a 60fps!).
 * - Breakpoint allineato a 900px.
 * - Nascosto quando hovered === selected (niente teleport in alto al centro).
 */
export function HoverCard() {
  const hovered = useCanis((s) => s.hovered);
  const selected = useCanis((s) => s.selected);
  const colorScheme = useCanis((s) => s.colorScheme);
  const viewMode = useCanis((s) => s.viewMode);
  const atlasCollapsed = useCanis((s) => s.atlasCollapsed);
  const lang = useCanis((s) => s.lang);

  const cardRef = useRef<HTMLDivElement>(null);
  const boundsRef = useRef({ minX: 18, maxRight: 900, cardW: 270, cardH: 88 });

  const isSameAsSelected = hovered != null && hovered === selected;
  const taxon = hovered != null && !isSameAsSelected ? TAXA[hovered] : undefined;
  const selectedTaxon = selected != null && !isSameAsSelected ? TAXA[selected] : undefined;
  const url = taxon?.foto?.file ?? null;

  useEffect(() => {
    const measure = () => {
      const railRect = document.querySelector(".timeline-rail")?.getBoundingClientRect();
      const atlasRect = document.querySelector(".panel-atlas")?.getBoundingClientRect();
      const cardRect = cardRef.current?.getBoundingClientRect();
      boundsRef.current = {
        minX: atlasRect && atlasRect.width > 0 ? atlasRect.right + 14 : 18,
        maxRight: railRect && railRect.width > 0 ? railRect.left - 14 : window.innerWidth - 18,
        cardW: cardRect && cardRect.width > 40 ? cardRect.width : 270,
        cardH: cardRect && cardRect.height > 40 ? cardRect.height : 88,
      };
    };
    measure();
    const ro = new ResizeObserver(measure);
    const rail = document.querySelector(".timeline-rail");
    const atlas = document.querySelector(".panel-atlas");
    if (rail) ro.observe(rail);
    if (atlas) ro.observe(atlas);
    if (cardRef.current) ro.observe(cardRef.current);
    window.addEventListener("resize", measure);
    const t = window.setTimeout(measure, 240);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.clearTimeout(t);
    };
  }, [selected, atlasCollapsed, viewMode, hovered]);

  useEffect(() => {
    if (!taxon || viewMode !== "3d") return;

    const place = (snap: ProjectionSnapshot) => {
      const el = cardRef.current;
      if (!el) return;
      const p = snap.hovered;
      if (p && p.index === hovered && p.inFront && p.insideViewport && window.innerWidth >= 900) {
        const { minX, maxRight, cardW, cardH } = boundsRef.current;
        const maxX = Math.max(minX, maxRight - cardW);
        let x = p.x + 18;
        if (x > maxX) x = p.x - cardW - 18;
        x = Math.min(maxX, Math.max(minX, x));
        const y = Math.min(Math.max(76, p.y - cardH / 2), snap.height - cardH - 16);
        el.style.left = `${x.toFixed(1)}px`;
        el.style.top = `${y.toFixed(1)}px`;
        el.style.transform = "none";
      } else {
        el.style.left = "50%";
        el.style.top = "74px";
        el.style.transform = "translateX(-50%)";
      }
    };

    return subscribeProjection(place);
  }, [taxon, hovered, viewMode]);

  if (!taxon || viewMode !== "3d") return null;

  const color = taxonColor(taxon, colorScheme);
  const distance = selectedTaxon ? geneticDistance(selectedTaxon.id, taxon.id) : null;
  return (
    <div
      ref={cardRef}
      className="hover-card"
      style={{ ["--hc-accent" as string]: color }}
      aria-hidden="true"
    >
      <div className="hc-thumb">
        {url ? (
          <img src={url} alt="" loading="eager" decoding="async" />
        ) : (
          <div className={"hc-fallback"}>
            {taxon.categoria === "paleogenomico" ? (
              <Bone size={26} strokeWidth={1.5} />
            ) : (
              <Dog size={26} strokeWidth={1.5} />
            )}
          </div>
        )}
      </div>
      <div className="hc-copy">
        <div className="hc-top">
          <i className="swatch" style={{ background: color }} />
          <strong>{taxonName(taxon, lang)}</strong>
        </div>
        <span className="hc-sub">{taxonGroupLabel(taxon, colorScheme, lang)}{placeNote(taxon, lang)}</span>
        <span className="hc-meta">
          {distance != null ? `DNA ${lang === "en" ? "compared with" : "rispetto a"} ${taxonName(selectedTaxon!, lang)}: ${geneticWord(distance, lang)}` : lang === "en" ? taxon.origin_en : taxon.origin}
        </span>
      </div>
    </div>
  );
}
