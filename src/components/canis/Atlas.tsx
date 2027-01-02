// Pannello principale: cerca, scegli per funzione, scegli il gruppo, decidi cosa mostrare, elenco. Il resto sta in "Opzioni avanzate".
import { LINE_MEANING } from "@/components/canis/focus";
import { useEffect, useMemo, useRef } from "react";
import { Check, ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react";
import { FunctionFilter } from "@/components/canis/FunctionFilter";
import { focusTaxonById } from "@/components/canis/navigate";
import { useCanis, type SortKey, type ViewMode } from "@/components/canis/store";
import {
  CLADI_PARKER,
  CLADI_PARKER_ORDER,
  GRUPPI,
  GRUPPI_ORDER,
  INSIGHTS,
  LIGNAGGI_DUTROW,
  LIGNAGGI_DUTROW_ORDER,
  POPOLAZIONI_ANCESTRALI,
  POPOLAZIONI_ANCESTRALI_ORDER,
  TAPPE,
  TAXA,
  functionLevel,
  diversityWord,
  nameMatch,
  taxonColor,
  taxonGroupLabel,
  placeNote,
  taxonName,
  taxonVisible,
} from "@/data/dataset";
import { geneticDistance } from "@/data/distances";
import { anchorDate } from "@/data/timeline";
import { PAST } from "@/data/past";
import { PREHISTORIC_COLOR } from "@/data/prehistoric";
import type { TaxonCategory } from "@/data/types";
import { MESSAGES } from "@/i18n/messages";
import { tr } from "@/i18n/tr";

const CATEGORY_ORDER: TaxonCategory[] = ["razza-moderna", "ibrido-recente", "villaggio", "selvatico", "paleogenomico"];

function Toggle({ on, onClick, children, title }: { on: boolean; onClick: () => void; children: React.ReactNode; title?: string }) {
  return <button type="button" className={on ? "chip is-on" : "chip"} aria-pressed={on} title={title} onClick={onClick}>{children}</button>;
}

export function Atlas({ open }: { open: boolean }) {
  const s = useCanis();
  const { lang, datasetScope, colorScheme, groupFilter, functionFilter, allFunctions, functionTime, onlyDocumented, distancesReady, query, categories, sort, selected, compared, activeEpochFilter, activeMilestoneId } = s;
  const api = useCanis.getState;
  const en = lang === "en";
  const t = MESSAGES[lang];
  const listRef = useRef<HTMLDivElement>(null);

  const rows = useMemo(() => {
    const milestone = TAPPE.find((m) => m.id === activeMilestoneId);
    const filters = { functions: functionFilter, allFunctions, functionTime, onlyDocumented, scope: datasetScope, colorScheme, groupFilter, query, categories, epochFilter: activeEpochFilter, milestoneTaxa: milestone ? new Set(milestone.taxa_correlati) : null };
    const sel = selected != null ? TAXA[selected] : undefined;
    const key = (x: { taxon: (typeof TAXA)[number]; index: number }): number => {
      if (sort === "diversity") return /^Sopra|^Sotto|^Nella|^Fra/.test(diversityWord(x.taxon) ?? "") ? -x.taxon.diversity : 9; // senza misura sicura: in fondo
      if (sort === "distance" && sel) return x.index === selected ? -1 : (geneticDistance(sel.id, x.taxon.id) ?? 99) + (sel.gruppo === "selvatico" && x.taxon.gruppo !== "selvatico" ? 10 : 0); // lupo-lupo e lupo-cane sono due misure diverse: prima i lupi
      if (sort === "standard-year") return x.taxon.ancora_3_standard_moderno?.anno_ce ?? 9999;
      if (sort === "lineage-year") return x.taxon.ancora_2_tipo_storico?.anno_ce_approx ?? 9999;
      return 0;
    };
    return TAXA.map((taxon, index) => ({ taxon, index, level: functionFilter ? functionLevel(taxon.id, functionFilter, allFunctions, functionTime) : 2, name: nameMatch(taxon, query) }))
      .filter(({ taxon }) => taxonVisible(taxon, filters))
      .sort((a, b) => b.level - a.level || a.name - b.name || (key(a) - key(b) || 0) || taxonName(a.taxon, lang).localeCompare(taxonName(b.taxon, lang), lang));
  }, [functionFilter, allFunctions, functionTime, onlyDocumented, distancesReady, datasetScope, colorScheme, groupFilter, query, categories, activeEpochFilter, activeMilestoneId, selected, sort, lang]);

  useEffect(() => {
    if (query.trim() && listRef.current) listRef.current.scrollTop = 0;
  }, [query]);

  useEffect(() => {
    const parent = listRef.current;
    const node = selected == null ? null : parent?.querySelector<HTMLElement>(`#taxon-${selected}`);
    // solo se l'elenco è già in vista: una scelta nello spazio non deve spostare il pannello
    if (!parent || !node) return;
    const pr = parent.getBoundingClientRect(), nr = node.getBoundingClientRect(), list = node.parentElement!.getBoundingClientRect();
    if (list.top > pr.bottom) return;
    if (nr.top < pr.top) parent.scrollTop -= pr.top - nr.top;
    else if (nr.bottom > pr.bottom) parent.scrollTop += nr.bottom - pr.bottom;
  }, [selected]);

  if (s.atlasCollapsed && !open) {
    return (
      <button type="button" className="atlas-expand-btn" onClick={() => api().toggleAtlasCollapsed()}>
        <ChevronRight size={16} /> <span>{en ? "Dogs" : "Cani"}</span>
      </button>
    );
  }

  const order = colorScheme === "gruppi" ? GRUPPI_ORDER : colorScheme === "dutrow" ? LIGNAGGI_DUTROW_ORDER : colorScheme === "parker" ? CLADI_PARKER_ORDER : POPOLAZIONI_ANCESTRALI_ORDER;
  const meta = (id: string) => {
    if (colorScheme === "gruppi") return GRUPPI[id] && { nome: en ? GRUPPI[id]!.nome_en : GRUPPI[id]!.nome, color: GRUPPI[id]!.color };
    const raw = colorScheme === "dutrow" ? LIGNAGGI_DUTROW[id] : colorScheme === "parker" ? CLADI_PARKER[id] : POPOLAZIONI_ANCESTRALI[id];
    return raw && { nome: tr(raw.nome, lang), color: raw.color };
  };
  const groupsOn = groupFilter === "tutti" ? [] : groupFilter.split(",");
  const hiddenKinds = CATEGORY_ORDER.filter((c) => !categories[c]).length;
  const documented = functionFilter ? rows.filter((r) => r.level === 2).length : 0;
  const isFiltered = Boolean(functionFilter || query || groupsOn.length || hiddenKinds || activeEpochFilter || activeMilestoneId);
  const view = (mode: ViewMode, label: string) => <button type="button" className="chip" onClick={() => api().setViewMode(mode)}>{label}</button>;

  return (
    <aside className={open ? "panel panel-atlas is-open" : "panel panel-atlas"} aria-label={en ? "Dogs" : "Cani"}>
      <div className="panel-head">
        <label className="search">
          <Search size={15} aria-hidden="true" />
          <input id="taxon-search" type="search" placeholder={en ? "Search by name, country or job" : "Cerca per nome, paese o mestiere"} value={query} onChange={(e) => api().setQuery(e.target.value)} autoComplete="off" />
        </label>
        <button className="icon-btn-sm desktop-only" type="button" aria-label={en ? "Collapse the panel" : "Riduci il pannello"} onClick={() => api().toggleAtlasCollapsed()}><ChevronLeft size={16} /></button>
        <button className="icon-btn-sm mobile-only" type="button" aria-label={en ? "Close" : "Chiudi"} onClick={() => api().setMobileSheet("none")}><X size={17} /></button>
      </div>

      <div className="panel-scroll" ref={listRef}>
        {/* durante una ricerca i risultati stanno subito sotto la casella */}
        <div style={{ display: query.trim() ? "none" : "contents" }}>
        <FunctionFilter />

        <details className="fold">
          <summary>{en ? "Groups from DNA" : "Gruppi dal DNA"} <em>{groupsOn.length || order.length}</em></summary>
          <div className="fn-chips">
            {order.map((id) => {
              const m = meta(id);
              return m ? (
                <Toggle key={id} on={groupsOn.includes(id)} title={m.nome} onClick={() => api().setGroupFilter(id)}>
                  <i className="swatch" style={{ background: m.color }} /> <span className="chip-truncate">{m.nome}</span>
                </Toggle>
              ) : null;
            })}
          </div>
          {groupsOn.length ? (
            <div className="row-inline">
              <label className="check"><input type="checkbox" checked={s.hideOthers} onChange={(e) => api().setHideOthers(e.target.checked)} /> {en ? "Hide the others" : "Nascondi gli altri"}</label>
              <button type="button" className="link-inline" onClick={() => api().setGroupFilter("tutti")}>{en ? "All groups" : "Tutti i gruppi"}</button>
            </div>
          ) : null}
        </details>

        <details className="fold">
          <summary>{en ? "What to show" : "Che cosa mostrare"}{hiddenKinds ? <em>{en ? `${hiddenKinds} hidden` : `${hiddenKinds} nascosti`}</em> : null}</summary>
          <div className="fn-chips">
            {CATEGORY_ORDER.map((c) => <Toggle key={c} on={categories[c]} onClick={() => api().toggleCategory(c)}>{c === "paleogenomico" ? <i className="swatch is-hollow" style={{ borderColor: PREHISTORIC_COLOR }} /> : null} {t.categories[c]}</Toggle>)}
          </div>
          <div className="fn-chips">
            <Toggle on={s.showHistoricalLayer} onClick={() => api().setShowHistoricalLayer(!s.showHistoricalLayer)}>
              <i className="swatch is-past" /> {en ? "Populations of the past" : "Popolazioni del passato"} <em>{PAST.length}</em>
            </Toggle>
            <Toggle on={s.showCladeLabels} onClick={() => api().setShowCladeLabels(!s.showCladeLabels)}>{en ? "Group names" : "Nomi dei gruppi"}</Toggle>
          </div>
          <p className="quiet"><i className="swatch is-hollow" style={{ borderColor: "#e0b870" }} /> {en ? "Dashed outline: position from a study or inferred." : "Contorno tratteggiato: posizione da uno studio o ipotizzata."} <i className="swatch is-hollow" style={{ borderColor: "#e0b870", borderStyle: "dotted" }} /> {en ? "Dotted: indicative position. Only the name may move aside, with a thin line to its point." : "Contorno a puntini: posizione indicativa. Si sposta solo il nome, con una linea sottile fino al suo punto."}</p>
          <p className="quiet">{en ? "Populations of the past have no DNA: where they sit is only indicative. Solid lines between them: a particular case. Dashed: a possible predecessor, not proven." : "Le popolazioni del passato non hanno il DNA: il posto che occupano è solo indicativo. Fra loro, linea piena: un caso particolare. Tratteggiata: un precedente possibile, non provato."}</p>
          <div className="seg seg-full" role="group" aria-label={en ? "Links" : "Legami"}>
            {(["nascosti", "discreti", "evidenti"] as const).map((mode) => (
              <button key={mode} type="button" className={s.linkMode === mode ? "is-on" : ""} aria-pressed={s.linkMode === mode} onClick={() => api().setLinkMode(mode)}>
                {en ? { nascosti: "No links", discreti: "Subtle", evidenti: "Strong" }[mode] : { nascosti: "Senza legami", discreti: "Discreti", evidenti: "Evidenti" }[mode]}
              </button>
            ))}
          </div>
          <p className="quiet">{LINE_MEANING[lang]}</p>
        </details>

        <details className="fold">
          <summary>{en ? "Advanced options" : "Opzioni avanzate"}</summary>
          <div className="block-label">{en ? "Other views" : "Altre viste"}</div>
          <div className="fn-chips">
            {view("graph", en ? "Link graph" : "Grafo dei legami")}
            {view("diversity", en ? "Genetic variety" : "Varietà genetica")}
          </div>
          <div className="block-label">{en ? "Colours and groups" : "Colori e gruppi"}</div>
          <div className="seg seg-full seg-2x2" role="group">
            {([["gruppi", en ? "DNA groups" : "Gruppi dal DNA"], ["parker", "Parker 2017"], ["dutrow", "Dutrow 2022"], ["ancestrale", en ? "Old functions" : "Funzioni antiche"]] as const).map(([id, label]) => (
              <button key={id} type="button" className={colorScheme === id ? "is-on" : ""} aria-pressed={colorScheme === id} onClick={() => { api().setColorScheme(id); api().setShowAncestralShells(id === "ancestrale"); }}>{label}</button>
            ))}
          </div>
          <div className="block-label">{en ? "Which entries" : "Quali voci"}</div>
          <div className="seg seg-full" role="group">
            {(["master-399", "plink-170", "storico-205"] as const).map((id) => (
              <button key={id} type="button" className={datasetScope === id ? "is-on" : ""} aria-pressed={datasetScope === id} title={t.scopeDesc[id]} onClick={() => api().setDatasetScope(id)}>
                {id === "master-399" ? t.scopeMaster : id === "plink-170" ? t.scopePlink : t.scopeStorico}
              </button>
            ))}
          </div>
          <div className="block-label">{en ? "In the space" : "Nello spazio"}</div>
          <div className="fn-chips">
            <Toggle on={s.navMode === "fly"} onClick={() => api().setNavMode(s.navMode === "fly" ? "orbit" : "fly")}>{en ? "Fly mode" : "Modalità volo"}</Toggle>
            <Toggle on={s.showAncestralShells} onClick={() => api().setShowAncestralShells(!s.showAncestralShells)}>{en ? "Envelopes of old functions" : "Involucri delle funzioni antiche"}</Toggle>
            <Toggle on={s.showPhyloLinks} onClick={() => api().setShowPhyloLinks(!s.showPhyloLinks)}>{en ? "Group branches" : "Rami dei gruppi"}</Toggle>
            <Toggle on={s.showBridgeLinks} onClick={() => api().setShowBridgeLinks(!s.showBridgeLinks)}>{en ? "Known crosses" : "Incroci noti"}</Toggle>
            <Toggle on={s.showReferenceAxes} onClick={() => api().setShowReferenceAxes(!s.showReferenceAxes)}>{en ? "Reference sphere" : "Sfera di riferimento"}</Toggle>
          </div>
          <label className="slider">
            <span>{en ? "Cloud size (genetic variety, where measured)" : "Grandezza delle nubi (varietà genetica, dove è misurata)"}<em>{s.diversityScale.toFixed(2)}</em></span>
            <input type="range" min={0.25} max={1.35} step={0.01} value={s.diversityScale} onChange={(e) => api().setDiversityScale(Number(e.target.value))} />
          </label>
          {s.showAncestralShells ? (
            <label className="slider">
              <span>{en ? "Envelope opacity" : "Opacità degli involucri"}<em>{Math.round(s.ancestralOpacity * 100)}%</em></span>
              <input type="range" min={0} max={1} step={0.02} value={s.ancestralOpacity} onChange={(e) => api().setAncestralOpacity(Number(e.target.value))} />
            </label>
          ) : null}
        </details>

        <details className="fold">
          <summary>{en ? "Good places to start" : "Da dove cominciare"}</summary>
          <ul className="starts">
            {INSIGHTS.map((ins) => (
              <li key={ins.id}>
                <button type="button" onClick={() => focusTaxonById(ins.id)}>
                  <strong>{en ? ins.detail_en : ins.detail_it}</strong>
                  <small>{en ? ins.label_en : ins.label_it}</small>
                </button>
              </li>
            ))}
          </ul>
        </details>
        </div>

        <div className="list-meta">
          <span>{rows.length === TAXA.length ? (en ? `${rows.length} dogs and wolves` : `${rows.length} fra cani e lupi`) : en ? `${rows.length} of ${TAXA.length}` : `${rows.length} su ${TAXA.length}`}</span>
          {isFiltered ? <button type="button" className="link-inline" onClick={() => api().resetFilters()}>{en ? "Reset" : "Azzera"}</button> : null}
          <select aria-label={en ? "Sort" : "Ordina"} value={sort} onChange={(e) => api().setSort(e.target.value as SortKey)}>
            <option value="name">{en ? "By name" : "Per nome"}</option>
            <option value="lineage-year">{en ? "By earliest evidence" : "Per testimonianza più antica"}</option>
            <option value="standard-year">{en ? "By modern breed" : "Per razza moderna"}</option>
            <option value="diversity">{en ? "By genetic variety" : "Per varietà genetica"}</option>
            {selected != null ? <option value="distance">{en ? "By DNA distance" : "Per distanza nel DNA"}</option> : null}
          </select>
        </div>

        {/^(metic|incroc|bastard|mutt|mongrel|crossbre|mixed)/i.test(query.trim()) ? (
          <button type="button" className="btn primary mutt-suggest" onClick={() => api().setMuttOpen(true)}>{en ? "Is your dog a mutt? Place it in the space" : "Il tuo cane è un meticcio? Trova il suo posto"}</button>
        ) : null}
        <ul className="breed-list">
          {rows.length === 0 ? <li className="empty">{onlyDocumented && functionFilter
            ? en ? "We have not found yet a document about a precise breed for this function. It does not mean that no dog did it: turn off the documents-only choice to see the others." : "Per questa funzione non abbiamo ancora trovato un documento su una razza precisa. Non vuol dire che nessun cane la svolgesse: togli «Solo con documenti» per vedere gli altri."
            : en ? "No dog with these choices." : "Nessun cane con queste scelte."}</li> : null}
          {rows.map(({ taxon, index, level }, n) => {
            const inCompare = compared.includes(index);
            return [
              functionFilter && (n === 0 || n === documented) ? (
                <li key={`h-${level}`} className="list-split">{level === 2 ? (en ? `Documented (${documented})` : `Documentate (${documented})`) : en ? `Probable or only declared (${rows.length - documented})` : `Probabili o solo dichiarate (${rows.length - documented})`}</li>
              ) : null,
              <li key={taxon.id} id={`taxon-${index}`} className={level === 1 ? "breed-item is-declared" : "breed-item"}>
                <button
                  className={index === selected ? "breed is-on" : "breed"}
                  type="button"
                  onMouseEnter={() => api().setHovered(index)}
                  onMouseLeave={() => { if (api().hovered === index) api().setHovered(null); }}
                  onClick={(e) => (e.shiftKey ? api().toggleCompare(index) : focusTaxonById(taxon.id, true))}
                >
                  <i className="swatch" style={{ background: taxonColor(taxon, colorScheme) }} />
                  <span className="breed-copy">
                    <strong>{taxonName(taxon, lang)}</strong>
                    <small>{taxonGroupLabel(taxon, colorScheme, lang)}{placeNote(taxon, lang)}</small>
                  </span>
                  {sort === "standard-year" || sort === "lineage-year" ? <span className="breed-nums"><b>{sort === "standard-year" ? (taxon.ancora_3_standard_moderno ? anchorDate(taxon.ancora_3_standard_moderno, lang) : "") : taxon.ancora_2_tipo_storico ? anchorDate(taxon.ancora_2_tipo_storico, lang) : ""}</b></span> : null}
                </button>
                <button type="button" className={inCompare ? "cmp-mini-btn is-on" : "cmp-mini-btn"} title={inCompare ? t.btnInCompare : t.btnCompare} aria-label={inCompare ? t.btnInCompare : t.btnCompare} aria-pressed={inCompare} onClick={() => api().toggleCompare(index)}>
                  {inCompare ? <Check size={13} /> : <Plus size={13} />}
                </button>
              </li>,
            ];
          })}
        </ul>
      </div>
    </aside>
  );
}
