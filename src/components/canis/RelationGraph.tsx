import { useMemo, useState } from "react";
import { Box, ExternalLink, Network, ShieldAlert } from "lucide-react";
import {
  FONTI,
  GHOST_ENTITIES,
  RELATIONS,
  TAXA,
  TAXON_INDEX,
  taxonColor,
  taxonName,
} from "@/data/dataset";
import type { RelationNature, RelationRecord } from "@/data/types";
import { tr } from "@/i18n/tr";
import { useCanis } from "@/components/canis/store";

const CERTAINTY: Record<string, { it: string; en: string }> = {
  certo: { it: "certo", en: "certain" },
  "documentato-storicamente": { it: "scritto nei documenti", en: "written in documents" },
  "apparente-probabile": { it: "probabile, non provato", en: "probable, not proven" },
};

const NATURE_META: Record<
  RelationNature,
  { label_it: string; label_en: string; color: string; dash: string }
> = {
  genetica: { label_it: "Provata dal DNA", label_en: "Shown by DNA", color: "#5eead4", dash: "none" },
  "genealogica-documentata": {
    label_it: "Scritta nei documenti",
    label_en: "Written in documents",
    color: "#f59e0b",
    dash: "none",
  },
  "storica-probabile": {
    label_it: "Probabile",
    label_en: "Probable",
    color: "#a78bfa",
    dash: "6 4",
  },
  apparente: {
    label_it: "Solo somiglianza",
    label_en: "Likeness only",
    color: "#fb7185",
    dash: "3 4",
  },
  morfologica: { label_it: "Stesso aspetto", label_en: "Same looks", color: "#93c5fd", dash: "4 4" },
  funzionale: { label_it: "Stesso lavoro", label_en: "Same work", color: "#86efac", dash: "2 3" },
  "nominale-culturale": {
    label_it: "Solo il nome",
    label_en: "Name only",
    color: "#fca5a5",
    dash: "2 5",
  },
};

const ALL_NATURES: RelationNature[] = [
  "genetica",
  "genealogica-documentata",
  "storica-probabile",
  "apparente",
  "morfologica",
  "funzionale",
  "nominale-culturale",
];

type GraphNode = {
  id: string;
  kind: "taxon" | "predecessor" | "ghost";
  label: string;
  color: string;
  x: number;
  y: number;
  center?: boolean;
};

export function RelationGraph() {
  const lang = useCanis((s) => s.lang);
  const selected = useCanis((s) => s.selected);
  const colorScheme = useCanis((s) => s.colorScheme);
  const select = useCanis((s) => s.select);
  const setViewMode = useCanis((s) => s.setViewMode);

  const [activeNatures, setActiveNatures] = useState<Record<RelationNature, boolean>>({
    genetica: true,
    "genealogica-documentata": true,
    "storica-probabile": true,
    apparente: true,
    morfologica: true,
    funzionale: true,
    "nominale-culturale": true,
  });
  const [selectedRel, setSelectedRel] = useState<RelationRecord | null>(null);
  const [predFocus, setPredFocus] = useState<string | null>(null);

  const focalTaxon = selected != null ? TAXA[selected] : TAXA[TAXON_INDEX["gsd"] ?? 0]!;

  const { nodes, edges, totalMatching } = useMemo(() => {
    const centerPredId =
      predFocus;

    const allRelevant = RELATIONS.filter((r) => {
      if (!activeNatures[r.nature]) return false;
      if (predFocus) {
        return r.source_id === predFocus || r.target_id === predFocus;
      }
      return (
        r.source_id === focalTaxon.id ||
        r.target_id === focalTaxon.id ||
        (centerPredId && (r.source_id === centerPredId || r.target_id === centerPredId))
      );
    });
    const relevant = allRelevant.slice(0, 64);

    const nodeMap = new Map<string, GraphNode>();
    const addNode = (id: string, kind: "taxon" | "predecessor" | "ghost", center = false) => {
      if (nodeMap.has(id)) return;
      if (kind !== "taxon") {
        const g = GHOST_ENTITIES.find((x) => x.id === id);
        nodeMap.set(id, {
          id,
          kind,
          label: g ? (lang === "en" ? g.nome_breve_en : g.nome_breve) : id,
          color: "#c4b5fd",
          x: 0,
          y: 0,
          center,
        });
      } else {
        const idx = TAXON_INDEX[id];
        const t = idx !== undefined ? TAXA[idx] : undefined;
        nodeMap.set(id, {
          id,
          kind: "taxon",
          label: t ? taxonName(t, lang) : id,
          color: t ? taxonColor(t, colorScheme) : "#cbd5e1",
          x: 0,
          y: 0,
          center,
        });
      }
    };

    if (predFocus) {
      addNode(predFocus, "predecessor", true);
    } else {
      addNode(focalTaxon.id, "taxon", true);
    }

    for (const r of relevant) {
      addNode(r.source_id, r.source_kind);
      addNode(r.target_id, r.target_kind);
    }

    // Disposizione reticolare radiale a 2 anelli (predecessori al centro/alto, taxa derivati e ponti attorno)
    const all = [...nodeMap.values()];
    const cx = 420;
    const cy = 260;
    const centerNode = all.find((n) => n.center) ?? all[0];
    if (centerNode) {
      centerNode.x = cx;
      centerNode.y = cy;
    }

    const others = all.filter((n) => n !== centerNode);
    const preds = others.filter((n) => n.kind !== "taxon");
    const taxaNodes = others.filter((n) => n.kind === "taxon");

    preds.forEach((n, i) => {
      const angle = -Math.PI / 2 + ((i - (preds.length - 1) / 2) * 0.7);
      n.x = cx + Math.cos(angle) * 140;
      n.y = cy + Math.sin(angle) * 125;
    });

    taxaNodes.forEach((n, i) => {
      const ring = i < 14 ? 0 : 1;
      const countInRing = ring === 0 ? Math.min(14, taxaNodes.length) : taxaNodes.length - 14;
      const idxInRing = ring === 0 ? i : i - 14;
      const rx = ring === 0 ? 235 : 345;
      const ry = ring === 0 ? 170 : 215;
      const angle = (idxInRing / Math.max(1, countInRing)) * Math.PI * 2 + (ring === 1 ? 0.22 : 0);
      n.x = cx + Math.cos(angle) * rx;
      n.y = cy + Math.sin(angle) * ry;
    });

    return { nodes: all, edges: relevant, totalMatching: allRelevant.length };
  }, [focalTaxon, predFocus, activeNatures, lang, colorScheme]);

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const toggleNature = (nature: RelationNature) => {
    setActiveNatures((prev) => ({ ...prev, [nature]: !prev[nature] }));
  };

  return (
    <section className="explorer-view" aria-label={lang === "en" ? "Relation graph" : "Grafo delle relazioni"}>
      <div className="explorer-head">
        <div>
          <h2 className="explorer-title">
            <Network size={18} aria-hidden="true" />
            <span>
              {lang === "en"
                ? "Links between breeds and past populations"
                : "Legami fra razze e popolazioni del passato"}
            </span>
          </h2>
          <p className="explorer-sub">
            {lang === "en"
              ? "Diamonds are past populations. Solid lines are documented, dashed lines are probable: being linked does not mean the kinship is proven by DNA."
              : "I rombi sono popolazioni del passato. Le linee piene sono documentate, quelle tratteggiate probabili: un legame non vuol dire che la parentela sia provata dal DNA."}
          </p>
        </div>

        <div className="explorer-actions">
          <select
            className="select"
            aria-label={lang === "en" ? "Focus shared predecessor" : "Esplora predecessore condiviso"}
            value={predFocus ?? ""}
            onChange={(e) => {
              setPredFocus(e.target.value || null);
              setSelectedRel(null);
            }}
          >
            <option value="">
              {lang === "en"
                ? `Focus: ${taxonName(focalTaxon, lang)}`
                : `Centro: ${taxonName(focalTaxon, lang)}`}
            </option>
            {GHOST_ENTITIES.map((g) => (
              <option key={g.id} value={g.id}>
                ◆ {lang === "en" ? g.nome_breve_en : g.nome_breve} ({g.relazioni_derivate.length})
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn ghost"
            onClick={() => setViewMode("3d")}
          >
            <Box size={14} aria-hidden="true" />
            <span>{lang === "en" ? "Back to 3D" : "Torna al 3D"}</span>
          </button>
        </div>
      </div>

      <div className="explorer-filters">
        {ALL_NATURES.map((nat) => {
          const m = NATURE_META[nat];
          return (
            <button
              key={nat}
              type="button"
              className={`chip ${activeNatures[nat] ? "is-on" : ""}`}
              onClick={() => toggleNature(nat)}
            >
              <span className="swatch" style={{ background: m.color }} />
              <span>{lang === "en" ? m.label_en : m.label_it}</span>
            </button>
          );
        })}
      </div>

      <div className="graph-layout">
        <div className="graph-canvas-wrap">
          <svg viewBox="0 0 840 520" className="graph-svg" role="img" aria-label="Relation graph SVG">
            {edges.map((e) => {
              const s = nodeById.get(e.source_id);
              const t = nodeById.get(e.target_id);
              if (!s || !t) return null;
              const meta = NATURE_META[e.nature];
              const active = selectedRel?.id === e.id;
              return (
                <g key={e.id} className="graph-edge" onClick={() => setSelectedRel(e)}>
                  <line
                    x1={s.x}
                    y1={s.y}
                    x2={t.x}
                    y2={t.y}
                    stroke={meta.color}
                    strokeWidth={active ? 3.2 : 1.7}
                    strokeDasharray={meta.dash === "none" ? undefined : meta.dash}
                    strokeOpacity={active ? 1 : 0.72}
                  />
                  <line
                    x1={s.x}
                    y1={s.y}
                    x2={t.x}
                    y2={t.y}
                    stroke="transparent"
                    strokeWidth={12}
                  />
                </g>
              );
            })}

            {nodes.map((n) => {
              const isPred = n.kind !== "taxon";
              return (
                <g
                  key={n.id}
                  transform={`translate(${n.x}, ${n.y})`}
                  className="graph-node"
                  onClick={() => {
                    if (isPred) {
                      setPredFocus(n.id);
                    } else {
                      const idx = TAXON_INDEX[n.id];
                      if (idx !== undefined) {
                        setPredFocus(null);
                        select(idx, true);
                      }
                    }
                  }}
                >
                  {isPred ? (
                    <polygon
                      points="0,-13 13,0 0,13 -13,0"
                      fill={n.center ? "#c4b5fd" : "rgba(184,156,240,0.22)"}
                      stroke="#d8b4fe"
                      strokeWidth={n.center ? 2.4 : 1.6}
                    />
                  ) : (
                    <circle
                      r={n.center ? 11 : 7}
                      fill={n.color}
                      stroke={n.center ? "#ffffff" : "rgba(255,255,255,0.45)"}
                      strokeWidth={n.center ? 2.4 : 1.2}
                    />
                  )}
                  <text
                    y={isPred ? -18 : n.center ? -16 : 19}
                    textAnchor="middle"
                    className={`graph-label ${n.center ? "is-center" : ""}`}
                  >
                    {n.label.length > 26 ? `${n.label.slice(0, 24)}…` : n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <aside className="graph-inspector">
          {selectedRel ? (
            <div className="graph-card">
              <div className="graph-card-kicker">
                <span
                  className="swatch"
                  style={{ background: NATURE_META[selectedRel.nature].color }}
                />
                <span>
                  {lang === "en"
                    ? NATURE_META[selectedRel.nature].label_en
                    : NATURE_META[selectedRel.nature].label_it}
                </span>
              </div>
              <h3>
                {nodeById.get(selectedRel.source_id)?.label ?? selectedRel.source_id} →{" "}
                {nodeById.get(selectedRel.target_id)?.label ?? selectedRel.target_id}
              </h3>
              <p className="muted-sm">
                <strong>{lang === "en" ? "How sure:" : "Quanto è sicuro:"}</strong>{" "}
                {CERTAINTY[selectedRel.certainty]?.[lang] ?? selectedRel.certainty}
                {selectedRel.period_label ? ` · ${tr(selectedRel.period_label, lang)}` : ""}
              </p>
              <p>{selectedRel.preistorico ? `${lang === "en" ? selectedRel.preistorico.tipo_en : selectedRel.preistorico.tipo}. ${lang === "en" ? selectedRel.preistorico.testo_en : selectedRel.note}` : tr(selectedRel.note, lang)}</p>
              {selectedRel.fonti.length > 0 ? (
                <ul className="source-mini-list">
                  {selectedRel.fonti.map((fid) => {
                    const src = FONTI[fid];
                    if (!src) return <li key={fid}>{fid}</li>;
                    const href = src.url_doi ?? src.url_diretto;
                    return (
                      <li key={fid}>
                        {href ? (
                          <a href={href} target="_blank" rel="noreferrer">
                            {src.autori} ({src.anno ?? "s.d."}) <ExternalLink size={11} />
                          </a>
                        ) : (
                          <span>
                            {src.autori} ({src.anno ?? "s.d."})
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          ) : (
            <div className="graph-card">
              <div className="graph-card-kicker">
                <ShieldAlert size={14} aria-hidden="true" />
                <span>{lang === "en" ? "About a link" : "Il legame scelto"}</span>
              </div>
              <p className="muted-sm">
                {lang === "en"
                  ? "Click a line to read what kind of link it is, how sure it is and where we read it. Click a name to put it at the centre."
                  : "Clicca una linea per leggere che legame è, quanto è sicuro e da dove viene la notizia. Clicca un nome per metterlo al centro."}
              </p>
              <p className="muted-sm">
                <strong>{edges.length}</strong>
                {totalMatching > edges.length ? ` / ${totalMatching}` : ""}{" "}
                {lang === "en" ? "links" : "legami"} ·{" "}
                <strong>{nodes.length}</strong> {lang === "en" ? "dogs and populations" : "fra cani e popolazioni"}
              </p>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
