import { useMemo } from "react";
import { Activity, AlertTriangle, Box } from "lucide-react";
import {
  POPOLAZIONI_ANCESTRALI,
  TAPPE,
  TAXA,
  TAXON_INDEX,
  taxonColor,
  taxonName,
} from "@/data/dataset";
import { anchorDate, evidenceDate, formatYearCompact, lineageAnchors } from "@/data/timeline";
import { pastOf } from "@/data/past";
import { tr } from "@/i18n/tr";
import { useCanis } from "@/components/canis/store";

/** Hanno un valore F nei dati, ma non stanno nella Tabella 2 di Talenti 2018: non si mostra come pubblicato. */
const NOT_IN_TALENTI = new Set(["american-wolfdog", "altdeutsche-hutehunde", "sciacallo-dorato"]);

export function DiversityTimeline() {
  const lang = useCanis((s) => s.lang);
  const selected = useCanis((s) => s.selected);
  const compared = useCanis((s) => s.compared);
  const colorScheme = useCanis((s) => s.colorScheme);
  const setViewMode = useCanis((s) => s.setViewMode);

  const focalTaxon = selected != null ? TAXA[selected] : TAXA[TAXON_INDEX["dalmatian"] ?? 0]!;

  const activeTaxa = useMemo(() => {
    const indices = compared.length >= 2 ? compared : [TAXON_INDEX[focalTaxon.id] ?? 0];
    return indices.map((i) => TAXA[i]).filter((t): t is NonNullable<typeof t> => t != null);
  }, [compared, focalTaxon]);

  const ancestralPool = focalTaxon.popolazione_ancestrale
    ? POPOLAZIONI_ANCESTRALI[focalTaxon.popolazione_ancestrale]
    : null;
  const ancestors = pastOf(TAXON_INDEX[focalTaxon.id] ?? 0);

  const historicalEvents = useMemo(() => {
    const list: Array<{
      year: number | null;
      when?: string;
      label: string;
      kind: string;
      detail: string;
      isGeneticEvidence: boolean;
    }> = [];

    for (const a of lineageAnchors(focalTaxon, lang)) {
      list.push({ year: a.yearCE, when: a.yearLabel, label: a.detail || a.shortLabel, kind: a.shortLabel, detail: a.detail ? focalTaxon.ancora_1_lignaggio?.nota ?? "" : "", isGeneticEvidence: a.kind === "lignaggio" });
    }
    for (const { entity, sure } of ancestors) {
      list.push({
        year: entity.from,
        when: entity.when?.[lang],
        label: entity.name[lang],
        kind: lang === "en" ? "Past population" : "Popolazione del passato",
        detail: sure ? (lang === "en" ? "Documented link" : "Legame documentato") : lang === "en" ? "Probable link" : "Legame probabile",
        isGeneticEvidence: false,
      });
    }
    if (focalTaxon.ancora_2_tipo_storico) {
      list.push({
        year: focalTaxon.ancora_2_tipo_storico.anno_ce_approx,
        when: evidenceDate(focalTaxon.ancora_2_tipo_storico, lang),
        label: focalTaxon.ancora_2_tipo_storico.etichetta,
        kind: lang === "en" ? "Earliest evidence" : "Testimonianza più antica",
        detail: focalTaxon.ancora_2_tipo_storico.nota ?? "",
        isGeneticEvidence: focalTaxon.ancora_2_tipo_storico.continuita_genetica_provata,
      });
    }
    if (focalTaxon.ancora_3_standard_moderno) {
      list.push({
        year: focalTaxon.ancora_3_standard_moderno.anno_ce,
        when: focalTaxon.ancora_3_standard_moderno.quando?.[lang],
        label: focalTaxon.ancora_3_standard_moderno.etichetta,
        kind:
          lang === "en"
            ? "Modern breed"
            : "Razza moderna",
        detail: focalTaxon.ancora_3_standard_moderno.ente_o_evento,
        isGeneticEvidence: false,
      });
    }
    for (const m of TAPPE) {
      if (m.taxa_correlati.includes(focalTaxon.id)) {
        list.push({
          year: m.anno_ce,
          label: tr(m.etichetta_data, lang),
          kind: lang === "en" ? m.titolo_en : m.titolo,
          detail: lang === "en" ? m.sintesi_en : m.sintesi,
          isGeneticEvidence: m.livello_temporale === "divergenza-genetica",
        });
      }
    }
    list.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
    return list;
  }, [focalTaxon, ancestors, lang]);

  return (
    <section
      className="explorer-view"
      aria-label={lang === "en" ? "Internal diversity & transformations" : "Diversità interna e trasformazioni"}
    >
      <div className="explorer-head">
        <div>
          <h2 className="explorer-title">
            <Activity size={18} aria-hidden="true" />
            <span>
              {lang === "en"
                ? "Genetic variety and history"
                : "Varietà genetica e storia"}
            </span>
          </h2>
          <p className="explorer-sub">
            {lang === "en"
              ? "On the left, today's DNA measures. On the right, dated events. Nobody measured the DNA of the past, so no curve joins them."
              : "A sinistra le misure sul DNA di oggi, a destra i fatti con una data. Il DNA del passato non è stato misurato, quindi non c'è una curva che li unisca."}
          </p>
        </div>
        <div className="explorer-actions">
          <button type="button" className="btn ghost" onClick={() => setViewMode("3d")}>
            <Box size={14} aria-hidden="true" />
            <span>{lang === "en" ? "Back to 3D" : "Torna al 3D"}</span>
          </button>
        </div>
      </div>

      <div className="diversity-grid">
        {/* Pannello 1: Misure genetiche discrete verificate */}
        <div className="div-panel">
          <h3>
            {lang === "en"
              ? "Measured today"
              : "Misurato oggi"}
          </h3>
          <div className="div-cards">
            {activeTaxa.map((t) => (
              <div key={t.id} className="div-card">
                <div className="div-card-head">
                  <span className="swatch" style={{ background: taxonColor(t, colorScheme) }} />
                  <strong>{taxonName(t, lang)}</strong>
                </div>
                {t.plink ? (
                  <div className="div-metrics">
                    {(t.plink.n_campioni ?? 0) >= 5 ? <div className="div-metric-row">
                      <span>{lang === "en" ? "Expected variety (He)" : "Varietà attesa (He)"}</span>
                      <div className="div-bar-track">
                        <div
                          className="div-bar-fill"
                          style={{ width: `${Math.min(100, t.plink.he_attesa_unbiased * 250)}%` }}
                        />
                      </div>
                      <strong>{t.plink.he_attesa_unbiased.toFixed(3)}</strong>
                    </div> : null}
                    <div className="div-metric-row">
                      <span>{lang === "en" ? "Observed variety (Ho)" : "Varietà osservata (Ho)"}</span>
                      <div className="div-bar-track">
                        <div
                          className="div-bar-fill is-teal"
                          style={{ width: `${Math.min(100, t.plink.ho_osservata * 250)}%` }}
                        />
                      </div>
                      <strong>{t.plink.ho_osservata.toFixed(3)}</strong>
                    </div>
                    {(t.plink.n_campioni ?? 0) >= 5 ? <div className="div-metric-row">
                      <span>{lang === "en" ? "Inbreeding (F_IS)" : "Accoppiamenti fra parenti (F_IS)"}</span>
                      <div className="div-bar-track">
                        <div
                          className="div-bar-fill is-warn"
                          style={{ width: `${Math.min(100, Math.max(0, t.plink.fis_stimato) * 200)}%` }}
                        />
                      </div>
                      <strong>{t.plink.fis_stimato.toFixed(3)}</strong>
                    </div> : <p className="muted-sm">{lang === "en" ? "Too few animals for the other measures." : "Troppo pochi animali per le altre misure."}</p>}
                    <p className="muted-sm">{lang === "en" ? `Measured on ${t.plink.n_campioni} animals.` : `Misurato su ${t.plink.n_campioni} ${t.plink.n_campioni === 1 ? "animale" : "animali"}.`}</p>
                  </div>
                ) : t.inbreeding_F != null && !NOT_IN_TALENTI.has(t.id) ? (
                  <p className="muted-sm">
                    {lang === "en"
                      ? `Published genomic inbreeding coefficient F = ${t.inbreeding_F.toFixed(3)} (Talenti 2018).`
                      : `Coefficiente di consanguineità F pubblicato = ${t.inbreeding_F.toFixed(3)} (Talenti 2018).`}
                  </p>
                ) : (
                  <p className="muted-sm">
                    {lang === "en"
                      ? "No further measures for this entry."
                      : "Nessun’altra misura per questa voce."}
                  </p>
                )}
              </div>
            ))}
          </div>

          {ancestralPool ? (
            <div className="ancestral-box">
              <div className="ancestral-box-title">
                {lang === "en"
                  ? "The wider working population it comes from (not a DNA measure)"
                  : "La popolazione di lavoro più ampia da cui viene (non è una misura del DNA)"}
              </div>
              <p>
                <strong>{tr(ancestralPool.nome, lang)}</strong> ({tr(ancestralPool.epoca_attiva, lang)})
              </p>
              <p className="muted-sm">{tr(ancestralPool.fenotipi_tollerati_in_origine, lang)}</p>
              <p className="muted-sm">
                <strong>{lang === "en" ? "How it narrowed:" : "Come si è ristretta:"}</strong>{" "}
                {tr(ancestralPool.meccanismo_restrizione, lang)}
              </p>
            </div>
          ) : null}
        </div>

        {/* Pannello 2: Linea temporale qualitativa degli eventi storici */}
        <div className="div-panel">
          <h3>
            {lang === "en"
              ? `Dated events: ${taxonName(focalTaxon, lang)}`
              : `Fatti con una data: ${taxonName(focalTaxon, lang)}`}
          </h3>
          <div className="epistemic-banner">
            <AlertTriangle size={14} aria-hidden="true" />
            <span>
              {lang === "en"
                ? "A war or a closed studbook may have reduced variety, but that has to be measured: the date alone does not prove it."
                : "Una guerra o un libro genealogico chiuso possono aver ridotto la varietà, ma va misurato: la data da sola non lo prova."}
            </span>
          </div>

          <ol className="event-timeline">
            {historicalEvents.map((ev, i) => (
              <li key={i} className="event-item">
                <div className="event-year">
                  {ev.when ? ev.when : ev.year != null ? formatYearCompact(ev.year, lang) : "–"}
                </div>
                <div className="event-body">
                  <div className="event-head">
                    <strong>{ev.kind}</strong>
                    <span className={`ev-tag ${ev.isGeneticEvidence ? "is-gen" : "is-hist"}`}>
                      {ev.isGeneticEvidence
                        ? lang === "en"
                          ? "From DNA"
                          : "Dal DNA"
                        : lang === "en"
                          ? "From documents"
                          : "Dai documenti"}
                    </span>
                  </div>
                  <div className="event-label">{tr(ev.label, lang)}</div>
                  {ev.detail ? <p className="muted-sm">{tr(ev.detail, lang)}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
