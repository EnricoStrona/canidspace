import { tr } from "@/i18n/tr";
import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, ZoomIn, X, ExternalLink } from "lucide-react";
import { EPOCHE, FONTI, TAPPE, TAXA, TAXON_INDEX, taxonColor, taxonName } from "@/data/dataset";
import {
  EPOCH_COLORS,
  epochSpanFractions,
  extractTaxonAnchors,
  formatYearCompact,
  getScaleTicks,
  yearToFraction,
  type ResolvedAnchor,
  type ResolvedAnchorKind,
  type TimelineScaleMode,
} from "@/data/timeline";
import { MESSAGES, type Lang } from "@/i18n/messages";
import { subscribeProjection, type ProjectionSnapshot } from "@/components/canis/projection";
import { useCanis } from "@/components/canis/store";
import { PAST, activePast, periodText } from "@/data/past";

const SHORT_EPOCH_LABELS: Record<Lang, Record<string, string>> = {
  it: {
    "plio-pleistocene": "Plio-Pleistocene",
    "pleistocene-superiore": "Pleistocene sup.",
    "paleolitico-finale-mesolitico": "Paleol. fin. / Mesol.",
    neolitico: "Neolitico",
    "eta-metalli": "Età dei Metalli",
    "antichita-classica": "Antichità Classica",
    medioevo: "Medioevo",
    "eta-moderna": "Età Moderna",
    "ottocento-razze": "Ottocento (razze)",
    novecento: "Novecento",
    "xxi-secolo": "XXI secolo",
  },
  en: {
    "plio-pleistocene": "Plio-Pleistocene",
    "pleistocene-superiore": "Late Pleistocene",
    "paleolitico-finale-mesolitico": "Final Paleol. / Mesol.",
    neolitico: "Neolithic",
    "eta-metalli": "Metal Ages",
    "antichita-classica": "Classical Antiquity",
    medioevo: "Middle Ages",
    "eta-moderna": "Early Modern",
    "ottocento-razze": "19th c. (Breeds)",
    novecento: "20th century",
    "xxi-secolo": "21st century",
  },
};

const ANCHOR_STYLES: Record<ResolvedAnchorKind, { stroke: string; dash: string }> = {
  lignaggio: { stroke: "#e5b978", dash: "7 5" },
  resti: { stroke: "#8fe3ff", dash: "" },
  tipo: { stroke: "#cf8b5e", dash: "2 4" },
  standard: { stroke: "#f3f1ec", dash: "" },
};

/** Una linea dallo spazio alla banda: dalla razza scelta, o da una popolazione del passato. */
type RailLine = { key: string; origin: string | null; label: string; color: string; dash: string; width: number; fraction: number; displayY: number; outOfRange: "above" | "below" | null };

type PlacedAnchor = ResolvedAnchor & {
  fraction: number;
  outOfRange: "above" | "below" | null;
  displayY: number;
};

function layoutAnchors(
  anchors: ResolvedAnchor[],
  trackHeight: number,
  scale: TimelineScaleMode,
  zoomedEpoch: string | null,
): PlacedAnchor[] {
  const placed: PlacedAnchor[] = anchors.map((a) => {
    const res = yearToFraction(a.yearCE, scale, zoomedEpoch);
    return {
      ...a,
      fraction: res.fraction,
      outOfRange: res.outOfRange,
      displayY: res.fraction * trackHeight,
    };
  });

  placed.sort((a, b) => a.displayY - b.displayY);
  const minGap = 24;
  for (let i = 1; i < placed.length; i++) {
    const prev = placed[i - 1]!;
    const cur = placed[i]!;
    if (cur.displayY - prev.displayY < minGap) {
      cur.displayY = prev.displayY + minGap;
    }
  }
  const maxY = Math.max(24, trackHeight - 14);
  for (let i = placed.length - 1; i >= 0; i--) {
    const cur = placed[i]!;
    if (cur.displayY > maxY) cur.displayY = maxY;
    if (i > 0) {
      const prev = placed[i - 1]!;
      if (cur.displayY - prev.displayY < minGap) {
        prev.displayY = Math.max(14, cur.displayY - minGap);
      }
    }
  }
  return placed;
}

/** Le etichette non si coprono: almeno 24 pixel fra l'una e l'altra. */
function spread(list: RailLine[], height: number): RailLine[] {
  const gap = 24;
  const placed = list.map((l) => ({ ...l })).sort((a, b) => a.displayY - b.displayY);
  placed.forEach((l, i) => { l.displayY = Math.max(l.displayY, 14, i ? placed[i - 1]!.displayY + gap : 0); });
  for (let i = placed.length - 1; i >= 0; i--) placed[i]!.displayY = Math.min(placed[i]!.displayY, height - 14 - (placed.length - 1 - i) * gap);
  return placed;
}

export function TimelineRail({
  dossierOpen,
  mobileOpen,
  onSelectTaxonById,
}: {
  dossierOpen: boolean;
  mobileOpen: boolean;
  onSelectTaxonById: (id: string) => void;
}) {
  const lang = useCanis((s) => s.lang);
  const scale = useCanis((s) => s.timelineScale);
  const zoomedEpoch = useCanis((s) => s.zoomedEpoch);
  const activeEpochFilter = useCanis((s) => s.activeEpochFilter);
  const activeMilestoneId = useCanis((s) => s.activeMilestoneId);
  const selected = useCanis((s) => s.selected);
  const compared = useCanis((s) => s.compared);
  const hovered = useCanis((s) => s.hovered);
  const colorScheme = useCanis((s) => s.colorScheme);
  const viewMode = useCanis((s) => s.viewMode);
  const t = MESSAGES[lang];

  const trackRef = useRef<HTMLDivElement>(null);
  const [trackHeight, setTrackHeight] = useState(500);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const update = () => setTrackHeight(el.getBoundingClientRect().height || 500);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const selectedTaxon = selected != null ? TAXA[selected] : undefined;
  const hoveredTaxon = hovered != null && hovered !== selected ? TAXA[hovered] : undefined;
  const selectedColor = selectedTaxon ? taxonColor(selectedTaxon, colorScheme) : "#e7e2d8";

  const selectedAnchors = useMemo(() => {
    if (!selectedTaxon) return [];
    return layoutAnchors(extractTaxonAnchors(selectedTaxon, lang), trackHeight, scale, zoomedEpoch);
  }, [selectedTaxon, lang, trackHeight, scale, zoomedEpoch]);

  const selectedGhostId = useCanis((s) => s.selectedGhostId);
  const showHistoricalLayer = useCanis((s) => s.showHistoricalLayer);
  const past = useMemo(
    () =>
      activePast({ selected, selectedGhostId, showHistoricalLayer }).map(({ entity, sure }) => {
        const a = yearToFraction(entity.from, scale, zoomedEpoch);
        const b = yearToFraction(entity.to, scale, zoomedEpoch);
        return { entity, sure, a, b };
      }),
    [selected, selectedGhostId, showHistoricalLayer, scale, zoomedEpoch],
  );
  const lines = useMemo(() => {
    const list: RailLine[] = [
      ...selectedAnchors.map((a) => ({
        key: a.kind,
        origin: null,
        label: `${a.shortLabel}: ${a.yearLabel}`,
        color: a.kind === "standard" ? selectedColor : ANCHOR_STYLES[a.kind].stroke,
        dash: ANCHOR_STYLES[a.kind].dash,
        width: a.kind === "standard" ? 1.85 : 1.35,
        fraction: a.fraction,
        displayY: a.fraction * trackHeight,
        outOfRange: a.outOfRange,
      })),
      ...past.map(({ entity, sure, a, b }) => {
        const name = entity.name[lang];
        return {
          key: entity.id,
          origin: entity.id,
          label: `${name.length > 30 ? `${name.slice(0, 29)}…` : name}: ${periodText(entity, lang)}`,
          color: entity.color,
          dash: sure ? "" : "6 5",
          width: sure ? 1.9 : 1.4,
          // la linea arriva a metà del periodo
          fraction: (a.fraction + b.fraction) / 2,
          displayY: ((a.fraction + b.fraction) / 2) * trackHeight,
          outOfRange: a.outOfRange && b.outOfRange ? b.outOfRange : null,
        };
      }),
    ];
    return spread(list, trackHeight);
  }, [selectedAnchors, past, lang, selectedColor, trackHeight]);

  const hoveredAnchors = useMemo(() => {
    if (!hoveredTaxon) return [];
    return extractTaxonAnchors(hoveredTaxon, lang).map((a) => ({
      ...a,
      ...yearToFraction(a.yearCE, scale, zoomedEpoch),
    }));
  }, [hoveredTaxon, lang, scale, zoomedEpoch]);

  const comparedAnchors = useMemo(() => {
    const out: { key: string; fraction: number; title: string }[] = [];
    for (const idx of compared) {
      if (idx === selected) continue;
      const item = TAXA[idx];
      if (!item) continue;
      for (const a of extractTaxonAnchors(item, lang)) {
        const res = yearToFraction(a.yearCE, scale, zoomedEpoch);
        if (res.outOfRange) continue;
        out.push({
          key: `${item.id}-${a.kind}`,
          fraction: res.fraction,
          title: `${taxonName(item, lang)} · ${a.shortLabel}: ${a.yearLabel}`,
        });
      }
    }
    return out;
  }, [compared, selected, lang, scale, zoomedEpoch]);

  const ticks = useMemo(() => getScaleTicks(scale, zoomedEpoch, lang), [scale, zoomedEpoch, lang]);
  const activeMilestone = activeMilestoneId
    ? TAPPE.find((m) => m.id === activeMilestoneId)
    : undefined;
  const zoomedEpochObj = zoomedEpoch ? EPOCHE.find((e) => e.id === zoomedEpoch) : undefined;

  return (
    <>
      {viewMode === "3d" && lines.length > 0 ? <AnnotationLayer trackRef={trackRef} lines={lines} originColor={selectedColor} /> : null}

      <aside
        className={[
          "timeline-rail",
          dossierOpen ? "has-dossier" : "",
          mobileOpen ? "is-open" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-label={t.timeTitle}
      >
        <div className="tl-head">
          <div className="tl-title-row">
            <span className="tl-title">{t.timeTitle}</span>
            <button
              className="icon-x mobile-only"
              type="button"
              aria-label="Close"
              onClick={() => useCanis.getState().setMobileSheet("none")}
            >
              <X size={16} />
            </button>
          </div>
          <div className="tl-scale-seg" role="group" aria-label="Timeline scale">
            <button
              type="button"
              className={scale === "log" && !zoomedEpoch ? "is-on" : ""}
              aria-pressed={scale === "log" && !zoomedEpoch}
              onClick={() => useCanis.getState().setTimelineScale("log")}
            >
              {lang === "en" ? "All" : "Tutto"}
            </button>
            <button
              type="button"
              className={scale === "linear-domestic" && !zoomedEpoch ? "is-on" : ""}
              aria-pressed={scale === "linear-domestic" && !zoomedEpoch}
              onClick={() => useCanis.getState().setTimelineScale("linear-domestic")}
            >
              {lang === "en" ? "25,000 y" : "25.000 a"}
            </button>
            <button
              type="button"
              className={scale === "linear-full" && !zoomedEpoch ? "is-on" : ""}
              aria-pressed={scale === "linear-full" && !zoomedEpoch}
              onClick={() => useCanis.getState().setTimelineScale("linear-full")}
            >
              {lang === "en" ? "2.9 M y" : "2,9 mln"}
            </button>
          </div>
          {zoomedEpochObj ? (
            <button
              type="button"
              className="tl-zoom-reset"
              onClick={() => useCanis.getState().setZoomedEpoch(null)}
            >
              <RotateCcw size={12} />
              <span>Zoom: {SHORT_EPOCH_LABELS[lang][zoomedEpochObj.id] ?? zoomedEpochObj.label}</span>
            </button>
          ) : null}
          {activeEpochFilter ? (
            <button
              type="button"
              className="tl-filter-pill"
              onClick={() => useCanis.getState().setActiveEpochFilter(null)}
            >
              <span>{lang === "en" ? "Epoch filter" : "Filtro epoca"}</span>
              <X size={12} />
            </button>
          ) : null}
        </div>

        <div className="tl-body">
          <div className="tl-track" ref={trackRef}>
            {EPOCHE.map((ep) => {
              const span = epochSpanFractions(ep, scale, zoomedEpoch);
              if (!span.visible) return null;
              const pctTop = span.top * 100;
              const pctHeight = Math.max(0.45, (span.bottom - span.top) * 100);
              const isFilter = activeEpochFilter === ep.id;
              const isTall = (span.bottom - span.top) * trackHeight >= 22;
              return (
                <div
                  key={ep.id}
                  className={isFilter ? "tl-epoch is-active" : "tl-epoch"}
                  style={{
                    top: `${pctTop}%`,
                    height: `${pctHeight}%`,
                    ["--ep-color" as string]: EPOCH_COLORS[ep.id] ?? "#5a6270",
                  }}
                >
                  <button
                    type="button"
                    className="tl-epoch-btn"
                    aria-pressed={isFilter}
                    title={`${SHORT_EPOCH_LABELS[lang][ep.id] ?? ep.label} (${formatYearCompact(ep.da_anno_ce, lang)} – ${formatYearCompact(ep.a_anno_ce, lang)})`}
                    onClick={() =>
                      useCanis.getState().setActiveEpochFilter(isFilter ? null : ep.id)
                    }
                  >
                    {isTall ? (
                      <span className="tl-epoch-label">
                        {SHORT_EPOCH_LABELS[lang][ep.id] ?? ep.label}
                      </span>
                    ) : null}
                  </button>
                  {!zoomedEpoch && isTall ? (
                    <button
                      type="button"
                      className="tl-epoch-zoom"
                      title={`Zoom: ${SHORT_EPOCH_LABELS[lang][ep.id] ?? ep.label}`}
                      aria-label={`Zoom: ${SHORT_EPOCH_LABELS[lang][ep.id] ?? ep.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        useCanis.getState().setZoomedEpoch(ep.id);
                      }}
                    >
                      <ZoomIn size={11} />
                    </button>
                  ) : null}
                </div>
              );
            })}

            {ticks.map((tick) => {
              const pos = yearToFraction(tick.yearCE, scale, zoomedEpoch);
              if (pos.outOfRange) return null;
              return (
                <div
                  key={`${tick.yearCE}-${tick.label}`}
                  className="tl-tick"
                  style={{ top: `${pos.fraction * 100}%` }}
                >
                  <span className="tl-tick-line" />
                  <span className="tl-tick-text">{tick.label}</span>
                </div>
              );
            })}

            {TAPPE.map((m) => {
              const pos = yearToFraction(m.anno_ce, scale, zoomedEpoch);
              if (pos.outOfRange) return null;
              const isSelectedMilestone = activeMilestoneId === m.id;
              const relatedToSelected =
                selectedTaxon != null && m.taxa_correlati.includes(selectedTaxon.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  className={[
                    "tl-milestone",
                    isSelectedMilestone ? "is-active" : "",
                    relatedToSelected ? "is-related" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={{ top: `${pos.fraction * 100}%` }}
                  aria-pressed={isSelectedMilestone}
                  title={`${tr(m.etichetta_data, lang)}: ${lang === "en" ? m.titolo_en : m.titolo}`}
                  aria-label={`${tr(m.etichetta_data, lang)}: ${lang === "en" ? m.titolo_en : m.titolo}`}
                  onClick={() =>
                    useCanis
                      .getState()
                      .setActiveMilestoneId(isSelectedMilestone ? null : m.id)
                  }
                />
              );
            })}

            {/* Popolazioni del passato: una tacca all'inizio del periodo; il periodo intero per quelle attive */}
            {selected == null
              ? PAST.filter(() => showHistoricalLayer).map((e) => {
                  const pos = yearToFraction(e.from, scale, zoomedEpoch);
                  if (pos.outOfRange) return null;
                  const title = `${e.name[lang]} (${periodText(e, lang)})`;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      className="tl-past"
                      style={{ top: `${pos.fraction * 100}%`, ["--past" as string]: e.color }}
                      title={title}
                      aria-label={title}
                      onClick={() => useCanis.getState().selectGhost(e.id)}
                    />
                  );
                })
              : null}
            {/* margine dell'inizio: fra questi anni può cadere la prima testimonianza */}
            {past.map(({ entity }, i) => {
              if (!entity.margin || entity.margin[0] === entity.margin[1]) return null;
              const m0 = yearToFraction(entity.margin[0], scale, zoomedEpoch), m1 = yearToFraction(entity.margin[1], scale, zoomedEpoch);
              if (m0.outOfRange && m1.outOfRange) return null;
              const title = `${entity.name[lang]}: ${lang === "en" ? "start between" : "inizio fra"} ${formatYearCompact(entity.margin[0], lang)} ${lang === "en" ? "and" : "e"} ${formatYearCompact(entity.margin[1], lang)}`;
              return <span key={`mar-${entity.id}`} className="tl-margin" style={{ top: `${m0.fraction * 100}%`, height: `max(3px, ${(m1.fraction - m0.fraction) * 100}%)`, right: 4 + i * 9, ["--past" as string]: entity.color }} title={title} />;
            })}
            {past.map(({ entity, a, b }, i) => (
              <span
                key={`per-${entity.id}`}
                className={entity.openStart ? "tl-period is-open" : "tl-period"}
                style={{ top: `${a.fraction * 100}%`, height: `max(4px, ${(b.fraction - a.fraction) * 100}%)`, right: 2 + i * 9, ["--past" as string]: entity.color }}
                title={`${entity.name[lang]} (${periodText(entity, lang)})`}
              />
            ))}

            {comparedAnchors.map((c) => (
              <span
                key={`cmp-${c.key}`}
                className="tl-anchor-dot is-compared"
                style={{ top: `${c.fraction * 100}%` }}
                title={c.title}
              />
            ))}

            {hoveredAnchors.map((a) =>
              a.outOfRange ? null : (
                <span
                  key={`hov-${a.kind}`}
                  className={`tl-anchor-dot is-hover is-${a.kind}`}
                  style={{ top: `${a.fraction * 100}%` }}
                />
              ),
            )}

            {selectedAnchors.map((a) => (
              <div
                key={`sel-${a.kind}`}
                className={[
                  `tl-anchor-pin is-${a.kind}`,
                  a.outOfRange ? "is-out-of-range" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{
                  top: `${a.fraction * 100}%`,
                  ["--anchor-color" as string]:
                    a.kind === "standard" ? selectedColor : ANCHOR_STYLES[a.kind].stroke,
                }}
                title={`${a.shortLabel}: ${a.yearLabel}${a.outOfRange ? " ↕" : ""}. ${a.detail}`}
              />
            ))}
          </div>
        </div>

        <div className="tl-legend">
          <span className="tl-leg-item"><i className="tl-leg-line" /> {lang === "en" ? "documented" : "documentato"}</span>
          <span className="tl-leg-item"><i className="tl-leg-line is-tipo" /> {lang === "en" ? "probable" : "probabile"}</span>
          <span className="tl-leg-item"><i className="tl-leg-past" /> {lang === "en" ? "past population" : "popolazione del passato"}</span>
        </div>
      </aside>

      {activeMilestone ? (
        <div
          className={dossierOpen ? "milestone-popover has-dossier" : "milestone-popover"}
          role="dialog"
          aria-label={lang === "en" ? activeMilestone.titolo_en : activeMilestone.titolo}
        >
          <div className="mp-head">
            <span className="mp-date">{tr(activeMilestone.etichetta_data, lang)}</span>
            <button
              type="button"
              className="mp-close"
              aria-label="Close milestone"
              onClick={() => useCanis.getState().setActiveMilestoneId(null)}
            >
              <X size={15} />
            </button>
          </div>
          <h4>{lang === "en" ? activeMilestone.titolo_en : activeMilestone.titolo}</h4>
          <p>{lang === "en" ? activeMilestone.sintesi_en : activeMilestone.sintesi}</p>
          {activeMilestone.taxa_correlati.length > 0 ? (
            <div className="mp-taxa">
              <small>{lang === "en" ? "Linked entries:" : "Voci collegate:"}</small>
              <div className="mp-chips">
                {activeMilestone.taxa_correlati.map((id) => {
                  const idx = TAXON_INDEX[id];
                  const item = idx !== undefined ? TAXA[idx] : undefined;
                  if (!item) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      className="chip"
                      onClick={() => onSelectTaxonById(id)}
                    >
                      <i className="swatch" style={{ background: taxonColor(item, colorScheme) }} />
                      {taxonName(item, lang)}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
          {activeMilestone.fonti.length > 0 ? (
            <div className="mp-sources">
              {activeMilestone.fonti.map((fid) => {
                const src = FONTI[fid];
                if (!src || src.sintesi) return null;
                const href = src.url_doi ?? src.url_diretto;
                return href ? (
                  <a key={fid} href={href} target="_blank" rel="noreferrer" className="source-line">
                    {src.titolo} ({src.anno ?? "s.d."}) <ExternalLink size={10} />
                  </a>
                ) : (
                  <span key={fid} className="source-line">{src.titolo} ({src.anno ?? "s.d."})</span>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

/** Linee dallo spazio alla banda del tempo, aggiornate a ogni fotogramma senza passare da React. */
function AnnotationLayer({ trackRef, lines, originColor }: { trackRef: React.RefObject<HTMLDivElement | null>; lines: RailLine[]; originColor: string }) {
  const groups = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const place = (snap: ProjectionSnapshot) => {
      const rect = trackRef.current?.getBoundingClientRect();
      const usable = rect && rect.width >= 10 && rect.height >= 10 && window.innerWidth >= 900 && snap.width > 0;
      lines.forEach((line, i) => {
        const g = groups.current[i];
        if (!g) return;
        const from = line.origin == null ? snap.selected : snap.past[line.origin];
        if (!usable || !from) { g.style.opacity = "0"; return; }
        const maxX = Math.max(40, rect.left - 24);
        const x = Math.min(maxX, Math.max(24, from.inFront ? from.x : snap.width - from.x));
        const y = Math.min(snap.height - 24, Math.max(70, from.inFront ? from.y : snap.height - from.y));
        const clamped = !from.insideViewport || from.x > maxX;
        const tx = rect.left, ty = rect.top + line.fraction * rect.height;
        const dx = Math.max(48, tx - x);
        const [origin, path, end, label] = g.children as unknown as SVGElement[];
        origin!.setAttribute("transform", `translate(${x.toFixed(1)},${y.toFixed(1)})`);
        path!.setAttribute("d", `M ${x.toFixed(1)} ${y.toFixed(1)} C ${(x + dx * 0.48).toFixed(1)} ${y.toFixed(1)}, ${(tx - dx * 0.28).toFixed(1)} ${ty.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`);
        end!.setAttribute("transform", `translate(${tx.toFixed(1)},${ty.toFixed(1)})`);
        label!.setAttribute("transform", `translate(${(tx - 10).toFixed(1)},${(rect.top + line.displayY).toFixed(1)})`);
        path!.style.opacity = line.outOfRange || clamped ? "0.42" : "0.86";
        g.style.opacity = "1";
      });
    };
    return subscribeProjection(place);
  }, [trackRef, lines]);

  return (
    <svg className="annotation-svg" aria-hidden="true">
      {lines.map((l, i) => {
        const text = `${l.label}${l.outOfRange === "above" ? " ↑" : l.outOfRange === "below" ? " ↓" : ""}`;
        const w = Math.max(110, text.length * 5.9 + 18);
        return (
          <g key={l.key} ref={(el) => { groups.current[i] = el; }} style={{ opacity: 0 }}>
            <circle r={4} fill={l.origin == null ? originColor : l.color} stroke="#090a0c" strokeWidth={1.5} />
            <path fill="none" stroke={l.color} strokeWidth={l.width} strokeDasharray={l.outOfRange ? "3 5" : l.dash || undefined} strokeLinecap="round" />
            <circle r={3.5} fill={l.color} stroke="#090a0c" strokeWidth={1} />
            <g>
              <rect x={-w - 4} y={-11} width={w} height={22} rx={6} fill="#12141a" fillOpacity={0.94} stroke={l.color} strokeOpacity={0.68} strokeWidth={0.9} />
              <text x={-w / 2 - 4} y={3.5} textAnchor="middle" fill="#f3f1ec" fontSize={10.5} fontFamily="Outfit, sans-serif" fontWeight={500}>{text}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
