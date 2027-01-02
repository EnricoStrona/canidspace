// Elenco: gli stessi cani e gli stessi filtri dello spazio, in una tabella.
import { useMemo } from "react";
import { Eye, RotateCcw, Search } from "lucide-react";
import { functionName } from "@/components/canis/FunctionFilter";
import { useCanis } from "@/components/canis/store";
import { FUNCTIONAL_MATRIX, TAPPE, TAXA, diversityWord, functionLevel, nameMatch, taxonColor, taxonGroupLabel, placeNote, taxonName, taxonVisible } from "@/data/dataset";
import { pastOf } from "@/data/past";
import { anchorDate, evidenceDate } from "@/data/timeline";

export function TableAtlas({ webglFailed, onInspectIn3D }: { webglFailed?: string | null; onInspectIn3D: (index: number) => void }) {
  const s = useCanis();
  const { lang, datasetScope, query, colorScheme, groupFilter, functionFilter, allFunctions, functionTime, onlyDocumented, categories, activeEpochFilter, activeMilestoneId, selected, compared } = s;
  const en = lang === "en";
  const functions = FUNCTIONAL_MATRIX.categories.filter((c) => TAXA.some((t) => functionLevel(t.id, c.id) > 0));
  const filtered = groupFilter !== "tutti" || functionFilter !== "" || activeEpochFilter !== null || activeMilestoneId !== null || Object.values(categories).some((v) => !v);

  const rows = useMemo(() => {
    const milestone = TAPPE.find((m) => m.id === activeMilestoneId);
    const filters = { functions: functionFilter, allFunctions, functionTime, onlyDocumented, scope: datasetScope, colorScheme, groupFilter, query, categories, epochFilter: activeEpochFilter, milestoneTaxa: milestone ? new Set(milestone.taxa_correlati) : null };
    return TAXA.map((taxon, index) => ({ taxon, index }))
      .filter(({ taxon }) => taxonVisible(taxon, filters))
      .sort((a, b) => nameMatch(a.taxon, query) - nameMatch(b.taxon, query) || taxonName(a.taxon, lang).localeCompare(taxonName(b.taxon, lang), lang));
  }, [functionFilter, allFunctions, functionTime, onlyDocumented, datasetScope, colorScheme, groupFilter, query, categories, activeEpochFilter, activeMilestoneId, lang]);

  const open = (index: number) => {
    const api = useCanis.getState();
    api.select(index, false);
    if (window.matchMedia("(max-width: 900px)").matches) api.setMobileSheet("dossier");
  };

  return (
    <section className={selected != null || compared.length >= 2 ? "table-atlas has-dossier" : "table-atlas"} aria-label={en ? "List" : "Elenco"}>
      <div className="ta-inner">
        <div className="ta-header">
          <div>
            <h2>{en ? "All the dogs and wolves" : "Tutti i cani e i lupi"}</h2>
            <p className="quiet">{en ? `${rows.length} of ${TAXA.length}` : `${rows.length} su ${TAXA.length}`}</p>
            {webglFailed ? <p className="ta-warn">{en ? "This device cannot show the 3D space, so here is the list." : "Questo dispositivo non riesce a mostrare lo spazio 3D: ecco l'elenco."}</p> : null}
          </div>
          <div className="ta-tools">
            <label className="search ta-search">
              <Search size={16} aria-hidden="true" />
              <input type="search" placeholder={en ? "Search a dog, a country or a job" : "Cerca un cane, un paese o un mestiere"} value={query} onChange={(e) => s.setQuery(e.target.value)} />
            </label>
            <select aria-label={en ? "Function" : "Funzione"} value={functionFilter.includes(",") ? "__multi__" : functionFilter} onChange={(e) => { s.clearFunctions(); if (e.target.value && e.target.value !== "__multi__") s.toggleFunction(e.target.value); }}>
              <option value="">{en ? "Any function" : "Ogni funzione"}</option>
              {functionFilter.includes(",") ? <option value="__multi__" disabled>{en ? `${functionFilter.split(",").length} functions selected` : `${functionFilter.split(",").length} funzioni scelte`}</option> : null}
              {functions.map((c) => <option key={c.id} value={c.id}>{functionName(c.id, lang)}</option>)}
            </select>
          </div>
        </div>
        {filtered ? (
          <div className="ta-filter-bar">
            <span>{en ? "Some choices are active." : "Ci sono scelte attive."}</span>
            <button type="button" className="chip is-on" onClick={() => s.resetFilters()}><RotateCcw size={12} /> {en ? "Show all" : "Mostra tutti"}</button>
          </div>
        ) : null}
        <div className="ta-table-wrap">
          <table className="ta-table">
            <thead>
              <tr>
                <th>{en ? "Name" : "Nome"}</th>
                <th>{en ? "DNA group" : "Gruppo dal DNA"}</th>
                <th>{en ? "Genetic variety" : "Varietà genetica"}</th>
                <th>{en ? "May come from" : "Può venire da"}</th>
                <th>{en ? "Earliest evidence" : "Testimonianza più antica"}</th>
                <th>{en ? "Modern breed" : "Razza moderna"}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map(({ taxon, index }) => (
                <tr key={taxon.id} className={index === selected ? "is-on" : ""} onClick={() => open(index)}>
                  <td>
                    <div className="ta-name">
                      <i className="swatch" style={{ background: taxonColor(taxon, colorScheme) }} />
                      <div>
                        <button type="button" className="ta-open" onClick={(e) => { e.stopPropagation(); open(index); }}>{taxonName(taxon, lang)}</button>
                        <small>{en ? taxon.origin_en : taxon.origin}{placeNote(taxon, lang)}</small>
                      </div>
                    </div>
                  </td>
                  <td data-label={en ? "DNA group" : "Gruppo dal DNA"}>{taxonGroupLabel(taxon, colorScheme, lang)}</td>
                  <td data-label={en ? "Genetic variety" : "Varietà genetica"}>{diversityWord(taxon, lang) ?? "–"}</td>
                  <td data-label={en ? "May come from" : "Può venire da"}>{pastOf(index).length ? null : "–"}{pastOf(index).map(({ entity, sure }) => <small key={entity.id} className="ta-past">{entity.name[lang]}{sure ? "" : " (?)"}</small>)}</td>
                  <td className="num" data-label={en ? "Earliest evidence" : "Testimonianza più antica"}>{taxon.ancora_2_tipo_storico ? evidenceDate(taxon.ancora_2_tipo_storico, lang) : "–"}</td>
                  <td className="num" data-label={en ? "Modern breed" : "Razza moderna"}>{taxon.ancora_3_standard_moderno ? anchorDate(taxon.ancora_3_standard_moderno, lang) : "–"}{taxon.ancora_3_standard_moderno?.etichetta.startsWith("Fatto") ? <small>{en ? "documented fact" : "fatto documentato"}</small> : null}</td>
                  <td>{webglFailed ? null : <button type="button" className="ta-3d-btn" title={en ? "Show in the space" : "Mostra nello spazio"} onClick={(e) => { e.stopPropagation(); onInspectIn3D(index); }}><Eye size={14} /> 3D</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="quiet">{en ? "(?) probable link, not proven. Genetic variety: compared with the breeds analysed; a dash means it was not measured." : "(?) legame probabile, non provato. Varietà genetica: rispetto alle razze analizzate; il trattino vuol dire che non è misurata."}</p>
      </div>
    </section>
  );
}
