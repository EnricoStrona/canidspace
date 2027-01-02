// Scheda a destra: un cane, una popolazione del passato, un confronto o il meticcio.
// Prima ciò che serve a chi lavora con i cani; numeri, coordinate e metodo stanno in "Per approfondire".
import { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, GitCompare, X } from "lucide-react";
import { BreedOverTime } from "@/components/canis/BreedOverTime";
import { functionName } from "@/components/canis/FunctionFilter";
import { MuttPanel } from "@/components/canis/MuttPanel";
import { focusTaxonById } from "@/components/canis/navigate";
import { LINE_MEANING, linkOrigin, linkedTaxa } from "@/components/canis/focus";
import { useCanis } from "@/components/canis/store";
import {
  CLADI_PARKER,
  FUNCTIONAL_MATRIX,
  FONTI,
  GHOST_ENTITIES,
  LIGNAGGI_DUTROW,
  POPOLAZIONI_ANCESTRALI,
  TAXA,
  TAXON_INDEX,
  diversityWord,
  functionalCellsForTaxon,
  isMeasuredApart,
  misleadingNeighbour,
  nearestTaxa,
  parentsOf,
  prehistoricLinks,
  taxonColor,
  taxonGroupLabel,
  taxonName,
} from "@/data/dataset";
import { geneticDistance, geneticWord, pairSentence } from "@/data/distances";
import { PAST_BY_ID, casesOf, pastOf, periodText, relatedPast, type PastEntity, type Related } from "@/data/past";
import { PREHISTORIC_COLOR, SCIENTIFIC, isPrehistoric } from "@/data/prehistoric";
import { anchorDate, evidenceDate, formatYearCompact, lineageAnchors } from "@/data/timeline";
import { PLACE, placeOf } from "@/data/place";
import type { FunctionalCell, GhostEntity, Taxon } from "@/data/types";
import { MESSAGES, type Lang } from "@/i18n/messages";
import { tr } from "@/i18n/tr";

const api = useCanis.getState;

/** Toglie dalle note il giudizio interno di affidabilità: il livello si vede già da dove sta la voce. */
const tidy = (text: string) => text.replace(/;\s*(affidabilità|reliability)[^)]*\)/i, ")").replace(/;\s*[\w-]+ reliability\)/i, ")").replace(/\.?\s*\(\)/, "");
const endDot = (s: string) => { const t = s.trim(); return !t || /[.!?]$/.test(t) ? t : `${t}.`; };

/** Perché la voce sta lì, in una frase: si legge aprendo l'etichetta. */
function placeWhy(taxon: Taxon, lang: Lang): string {
  const en = lang === "en";
  if (taxon.scientific_coords.kind !== "calculated") return taxon.graphical_coords.motivo?.[lang] ?? (taxon.testi[lang] ?? taxon.testi.it).note;
  const n = taxon.animali;
  const animals = n ? ` (${n} ${n === 1 ? (en ? "animal" : "animale") : en ? "animals" : "animali"})` : "";
  if (taxon.posizione_incerta && taxon.posizione_motivo === "posto-non-fedele") return en ? `Computed from DNA${animals}, but three dimensions cannot give it a fully faithful place: trust its list of relatives more.` : `Calcolata dal DNA${animals}, ma in tre dimensioni non trova un posto del tutto fedele: conta di più l'elenco dei parenti.`;
  if (taxon.posizione_incerta) return en ? `Computed from DNA${animals}: with so few animals the margin is wider.` : `Calcolata dal DNA${animals}: con così pochi animali il margine è più ampio.`;
  return en ? `Computed from the DNA distances${animals} to the other entries on the map.` : `Calcolata dalle distanze nel DNA${animals} con le altre voci della mappa.`;
}

function PositionBadge({ entry, why, lang }: { entry: Taxon | GhostEntity; why: string; lang: Lang }) {
  const [open, setOpen] = useState(false);
  const place = PLACE[placeOf(entry)];
  return (
    <div className="pos-wrap" style={{ ["--pos-col" as string]: place.color }}>
      <button type="button" className={open ? "pos-badge is-open" : "pos-badge"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <i className="pos-dot" aria-hidden="true" />
        <span>{place[lang]}</span>
      </button>
      {open ? <p className="pos-why">{why}</p> : null}
    </div>
  );
}

function Chip({ index, lang }: { index: number; lang: Lang }) {
  const scheme = useCanis((s) => s.colorScheme);
  const t = TAXA[index]!;
  return (
    <button type="button" className="chip" onClick={() => focusTaxonById(t.id)}>
      <i className="swatch" style={{ background: taxonColor(t, scheme) }} /> {taxonName(t, lang)}
    </button>
  );
}

export function Sources({ ids, lang }: { ids: readonly string[]; lang: Lang }) {
  const list = [...new Set(ids)].map((id) => FONTI[id]).filter((f) => f && !f.sintesi);
  if (!list.length) return null;
  return (
    <ul className="source-list">
      {list.map((src) => {
        const href = src!.url_doi ?? src!.url_diretto;
        const body = <><strong>{tr(src!.titolo, lang)}</strong><small>{tr(src!.autori, lang)} ({src!.anno ?? (lang === "en" ? "n.d." : "s.d.")}){src!.sede ? ` · ${tr(src!.sede, lang)}` : ""}{href ? <ExternalLink size={11} className="inline-ico" /> : null}</small></>;
        return <li key={src!.id}>{href ? <a href={href} target="_blank" rel="noreferrer">{body}</a> : <div>{body}</div>}</li>;
      })}
    </ul>
  );
}

function Shell({ open, title, onClose, children, head }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode; head?: React.ReactNode }) {
  const lang = useCanis((s) => s.lang);
  return (
    <aside className={open ? "panel panel-dossier is-open" : "panel panel-dossier"} aria-label={title}>
      <div className="panel-head">
        {head ?? <h2>{title}</h2>}
        <button className="icon-btn-sm" type="button" aria-label={lang === "en" ? "Close" : "Chiudi"} onClick={onClose}><X size={16} /></button>
      </div>
      <div className="panel-scroll">{children}</div>
    </aside>
  );
}

function PastButton({ entity, text, lang }: { entity: PastEntity; text: string; lang: Lang }) {
  return (
    <li>
      <button type="button" style={{ ["--past" as string]: entity.color }} onClick={() => api().selectGhost(entity.id)}>
        <strong>{entity.name[lang]}</strong>
        <small>{periodText(entity, lang)}{text ? ` · ${text}` : ""}</small>
      </button>
    </li>
  );
}

/** Le voci del passato collegate fra loro: un caso particolare non è la stessa cosa di un precedente soltanto possibile. */
function RelatedPast({ list, cases, lang }: { list: Related[]; cases: number[]; lang: Lang }) {
  const en = lang === "en";
  const part = (kind: Related["kind"], up: boolean, title: string, text: string) => {
    const found = list.filter((r) => r.kind === kind && r.up === up);
    const dogs = kind === "caso-particolare" && !up ? cases : [];
    if (!found.length && !dogs.length) return null;
    return (
      <>
        <h4>{title}</h4>
        {found.length ? <ul className="past-list">{found.map((r) => <PastButton key={r.entity.id} entity={r.entity} text={text} lang={lang} />)}</ul> : null}
        {dogs.length ? <div className="mp-chips">{dogs.map((i) => <Chip key={i} index={i} lang={lang} />)}</div> : null}
      </>
    );
  };
  const open = en ? "possible, not proven" : "possibile, non provato";
  return (
    <>
      {part("caso-particolare", true, en ? "A particular case of" : "È un caso particolare di", "")}
      {part("caso-particolare", false, en ? "Particular cases" : "Casi particolari", "")}
      {part("precedente-possibile", true, en ? "It may come before" : "Forse viene prima di", open)}
      {part("precedente-possibile", false, en ? "What may have come before" : "Che cosa forse c'era prima", open)}
    </>
  );
}

function PastCard({ id, open }: { id: string; open: boolean }) {
  const lang = useCanis((s) => s.lang);
  const en = lang === "en";
  const entity = PAST_BY_ID.get(id)!;
  const ghost = GHOST_ENTITIES.find((g) => g.id === entity.id);
  const related = relatedPast(entity.id), cases = casesOf(entity.id);
  const sure = entity.children.filter((c) => c.sure);
  const maybe = entity.children.filter((c) => !c.sure);
  const pastWhy = ghost?.graphical_coords.motivo?.[lang] ?? (en ? "No DNA has been analysed: in the space it sits near its possible descendants, only as an indication." : "Non c'è DNA analizzato: nello spazio sta vicino ai possibili discendenti, solo come indicazione.");
  return (
    <Shell open={open} title={ghost?.tipo === "testimonianza-antica" ? (en ? "Ancient evidence" : "Testimonianza antica") : en ? "Population of the past" : "Popolazione del passato"} onClose={() => { api().select(null, false); api().setMobileSheet("none"); }}>
      <h3 className="breed-title">{entity.name[lang]}</h3>
      {ghost ? <PositionBadge key={entity.id} entry={ghost} why={pastWhy} lang={lang} /> : null}
      <p className="period" style={{ ["--past" as string]: entity.color }}>{periodText(entity, lang)}</p>
      <p className="quiet">{en ? "These are the years of the evidence we have, not the birth of the population." : "Sono gli anni delle testimonianze che abbiamo, non la nascita della popolazione."}</p>
      {ghost ? (
        <>
          <p>{tr(ghost.funzione_originaria, lang)}</p>
          <p className="meta">{tr(ghost.area_geografica, lang)}</p>
          <p className="quiet">{tr(ghost.nota_epistemologica, lang)}</p>
        </>
      ) : null}
      <RelatedPast list={related} cases={cases} lang={lang} />
      {sure.length ? <><h4>{en ? "Breeds with a documented link" : "Razze con un legame documentato"}</h4><div className="mp-chips">{sure.map((c) => <Chip key={c.index} index={c.index} lang={lang} />)}</div></> : null}
      {maybe.length ? <><h4>{en ? "Breeds with a probable link, not proven" : "Razze con un legame probabile, non provato"}</h4><div className="mp-chips">{maybe.map((c) => <Chip key={c.index} index={c.index} lang={lang} />)}</div></> : null}
      <h4>{en ? "Sources" : "Fonti"}</h4>
      {ghost ? <Sources ids={ghost.fonti} lang={lang} /> : null}
    </Shell>
  );
}

function Compare({ open, onDetail }: { open: boolean; onDetail: (() => void) | null }) {
  const lang = useCanis((s) => s.lang);
  const compared = useCanis((s) => s.compared);
  const limit = useCanis((s) => s.compareLimitHit);
  const scheme = useCanis((s) => s.colorScheme);
  const en = lang === "en";
  const t = MESSAGES[lang];
  const ready = useCanis((s) => s.distancesReady);
  const list = compared.map((i) => TAXA[i]!);
  return (
    <Shell
      open={open}
      title={t.tabCompare}
      onClose={() => { api().clearCompare(); api().select(null, false); api().setMobileSheet("none"); }}
      head={<div className="dossier-tabs" role="tablist">{onDetail ? <button type="button" role="tab" aria-selected={false} onClick={onDetail}>{t.tabDetail}</button> : null}<button type="button" role="tab" aria-selected className="is-on"><GitCompare size={13} /> {t.tabCompare} ({list.length})</button></div>}
    >
      <p className="quiet">{en ? "Add dogs with the + in the list, or Shift and click in the space. Up to five." : "Aggiungi cani con il + nell'elenco, oppure Maiusc e clic nello spazio. Fino a cinque."}</p>
      {limit ? <p className="cmp-warn">{en ? "Five is the limit: remove one to add another." : "Cinque è il massimo: togline uno per aggiungerne un altro."}</p> : null}
      <div className="cmp-cards">
        {list.map((x) => (
          <div key={x.id} className="cmp-card">
            <div className="cmp-card-head">
              <i className="swatch" style={{ background: taxonColor(x, scheme) }} />
              <button type="button" onClick={() => { api().select(TAXON_INDEX[x.id]!, true); onDetail?.(); }}><strong>{taxonName(x, lang)}</strong></button>
              <button type="button" className="cmp-chip-x" aria-label={`${en ? "Remove" : "Togli"} ${taxonName(x, lang)}`} onClick={() => api().removeCompare(TAXON_INDEX[x.id]!)}><X size={12} /></button>
            </div>
            <div className="cmp-card-meta">
              <span>{taxonGroupLabel(x, scheme, lang)}</span>
              <span>{(x.testi[lang] ?? x.testi.it).formed}</span>
              <span>{en ? "Genetic variety" : "Varietà genetica"}: {diversityWord(x, lang) ?? (en ? "not measured" : "non misurata")}</span>
            </div>
          </div>
        ))}
      </div>
      <h4>{en ? "How far apart in DNA" : "Quanto sono lontani nel DNA"}</h4>
      <ul className="cmp-pairs">
        {list.flatMap((x, i) => list.slice(i + 1).map((y) => {
          const d = geneticDistance(x.id, y.id);
          const noDna = [x, y].some((t) => t.scientific_coords.kind !== "calculated");
          return (
            <li key={`${x.id}-${y.id}`}>
              <div className="cmp-pair-names"><span>{taxonName(x, lang)}</span><em>↔</em><span>{taxonName(y, lang)}</span></div>
              <div className="cmp-pair-val">{d == null ? <small>{[x, y].some(isMeasuredApart) ? (en ? "Measured separately: see the closest relatives in its card" : "Misurato a parte: guarda i parenti più stretti nella sua scheda") : noDna ? (en ? "One of the two has no DNA we can compare" : "Di uno dei due non abbiamo un DNA confrontabile") : ready ? "–" : en ? "Distance table not loaded" : "Tabella delle distanze non caricata"}</small> : <><strong>{geneticWord(d, lang)}</strong><small>{pairSentence(d, lang)}</small></>}</div>
            </li>
          );
        }))}
      </ul>
      <p className="quiet">{en ? "These are DNA distances, not distances on the map. Most breeds are about equally far from each other." : "Sono distanze nel DNA, non sulla mappa. La maggior parte delle razze è più o meno alla stessa distanza dalle altre."}</p>
      <CompareFunctions list={list} lang={lang} />
    </Shell>
  );
}

/** Funzioni comuni a tutti i cani confrontati e, per ciascuno, quelle in più. */
function CompareFunctions({ list, lang }: { list: Taxon[]; lang: Lang }) {
  const en = lang === "en";
  const sets = list.map((t) => {
    const found = new Map<string, { sure: boolean; today: boolean }>();
    const cells = functionalCellsForTaxon(t.id);
    const ended = new Set(cells.filter((c) => c.value === 0).map((c) => c.function_id));
    for (const c of cells) {
      if (c.value !== 1) continue;
      const old = found.get(c.function_id);
      found.set(c.function_id, {
        sure: Boolean(old?.sure) || c.evidence_level === "documentato-storicamente" || c.evidence_level === "standard-moderno",
        today: !ended.has(c.function_id),
      });
    }
    return found;
  });
  const order = FUNCTIONAL_MATRIX.categories.map((c) => c.id);
  const shared = order.filter((f) => sets.every((s) => s.has(f)));
  const names = (ids: string[], marks: (id: string) => string) => <p className="fn-declared">{ids.map((f) => <span key={f}>{functionName(f, lang)}<small>{marks(f)}</small></span>)}</p>;
  const mark = (v: { sure: boolean; today: boolean }) => `${v.sure ? "" : en ? " (not proven)" : " (non provata)"}${v.today ? "" : en ? " in the past" : " in passato"}`;
  return (
    <>
      <h4>{en ? "What they were and are used for" : "Per che cosa si usavano e si usano"}</h4>
      <h5>{en ? "In common" : "In comune"}</h5>
      {shared.length ? names(shared, (f) => (sets.every((s) => s.get(f)!.sure) ? "" : en ? " (not proven for all)" : " (non provata per tutti)")) : <p className="quiet">{en ? "No shared function found." : "Nessuna funzione in comune trovata."}</p>}
      {list.map((t, i) => {
        const extra = order.filter((f) => sets[i]!.has(f) && !shared.includes(f));
        return (
          <div key={t.id}>
            <h5>{en ? "Different" : "Diverse"}: {taxonName(t, lang)}</h5>
            {extra.length ? names(extra, (f) => mark(sets[i]!.get(f)!)) : <p className="quiet">{sets[i]!.size ? (en ? "No other function." : "Nessun'altra funzione.") : en ? "No function documented yet." : "Nessuna funzione documentata per ora."}</p>}
          </div>
        );
      })}
      <p className="quiet">{en ? "A missing function may simply not be documented." : "Una funzione che manca può semplicemente non essere documentata."}</p>
    </>
  );
}

/** Da dove viene la notizia di una funzione. */
function CellSources({ cell, lang }: { cell: FunctionalCell; lang: Lang }) {
  const list = cell.fonti.map((id) => FONTI[id]).filter((f) => f && !f.sintesi);
  if (!list.length) return null;
  return (
    <small className="fn-src">
      {lang === "en" ? "Source: " : "Fonte: "}
      {list.map((f, i) => {
        const authors = tr(f!.autori, lang);
        const title = tr(f!.titolo, lang);
        const text = f!.id === "archivi-fci-kc-akc-enci" ? (lang === "en" ? "kennel club registries" : "registri cinofili") : `${authors.split(/[,(]/)[0]!.trim()}${f!.anno ? `, ${Number(f!.anno) < 0 ? formatYearCompact(Number(f!.anno), lang) : f!.anno}` : ""}`;
        const href = f!.url_doi ?? f!.url_diretto;
        return <span key={f!.id}>{i ? "; " : ""}{href ? <a href={href} target="_blank" rel="noreferrer" title={title}>{text}</a> : <span title={title}>{text}</span>}</span>;
      })}
    </small>
  );
}

const LEVEL = { documentato: ["documentata", "documented"], probabile: ["probabile", "probable"], dichiarato: ["solo dichiarata", "only declared"] } as const;
const levelOf = (c: FunctionalCell): keyof typeof LEVEL => (c.evidence_level === "probabile" ? "probabile" : c.evidence_level === "attitudine-dichiarata" ? "dichiarato" : "documentato");
const LEVEL_ORDER = Object.keys(LEVEL);

/** Le funzioni del cane scelto, un tempo e oggi, ognuna con quanto è sicura. Quelle solo dichiarate stanno in breve, in fondo al gruppo. */
function Functions({ taxon, lang }: { taxon: Taxon; lang: Lang }) {
  const en = lang === "en";
  const cells = functionalCellsForTaxon(taxon.id);
  // una riga per funzione, con la prova migliore
  const best = (list: FunctionalCell[]) => [...list].sort((a, b) => LEVEL_ORDER.indexOf(levelOf(a)) - LEVEL_ORDER.indexOf(levelOf(b))).filter((c, i, all) => all.findIndex((x) => x.function_id === c.function_id) === i);
  const ended = new Map(cells.filter((c) => c.value === 0 && c.esito !== "non-riuscita").map((c) => [c.function_id, c]));
  // provata e mai riuscita: non è un mestiere, né di ieri né di oggi
  const failed = [...new Map(cells.filter((c) => c.esito === "non-riuscita").sort((a, b) => Number(a.period === "storico") - Number(b.period === "storico")).map((c) => [c.function_id, c])).values()];
  const unknown = [...new Set(cells.filter((c) => c.value === "ND" && c.period === "moderno").map((c) => c.function_id))];
  const past = best(cells.filter((c) => c.value === 1 && c.period === "storico"));
  const endedOnly = [...ended.values()].filter((c) => !past.some((p) => p.function_id === c.function_id));
  const today = best(cells.filter((c) => c.value === 1 && c.period !== "storico" && !ended.has(c.function_id)));
  const copied = cells.find((c) => c.ripresa_da)?.ripresa_da;
  const wild = taxon.gruppo === "selvatico";
  const button = (c: FunctionalCell) => (
    <button type="button" className="fn-name" title={en ? "Show the dogs with this function" : "Mostra i cani con questa funzione"} onClick={() => { api().clearFunctions(); api().setFunctionTime(c.period === "storico" || c.value === 0 ? "passato" : "tutte"); api().toggleFunction(c.function_id); }}>{functionName(c.function_id, lang)}</button>
  );
  const proof = (c: FunctionalCell) => <>{c.note ? <p>{tidy(tr(c.note, lang))}</p> : null}<CellSources cell={c} lang={lang} /></>;
  const group = (title: string | null, list: FunctionalCell[]) => {
    const rows = list.filter((c) => levelOf(c) !== "dichiarato" || ended.has(c.function_id));
    const brief = list.filter((c) => !rows.includes(c));
    return list.length ? (
      <>
        {title ? <h5>{title}</h5> : null}
        {rows.length ? (
          <ul className="fn-list">
            {rows.map((c) => {
              const end = ended.get(c.function_id);
              return (
                <li key={c.function_id}>
                  {button(c)} <small className="fn-level">{LEVEL[levelOf(c)][en ? 1 : 0]}{end ? end.esito === "vietata" ? (en ? " · banned today" : " · oggi vietata") : (en ? " · no longer today" : " · oggi non più") : ""}</small>
                  {proof(c)}
                  {end && end !== c ? proof(end) : null}
                </li>
              );
            })}
          </ul>
        ) : null}
        {brief.length ? <p className="fn-declared">{wild ? null : <small>{en ? "Only declared, with no document:" : "Solo dichiarate, senza un documento:"}</small>}{brief.map((c) => <span key={c.function_id}>{button(c)}</span>)}</p> : null}
      </>
    ) : null;
  };
  return (
    <section className="edu">
      <h4>{wild ? (en ? "Way of life" : "Come vive") : en ? "Functions: what it was and is used for" : "Funzioni: per che cosa si usava e si usa"}</h4>
      {copied ? <p className="quiet">{en ? `Taken from the ${taxonName(TAXA[TAXON_INDEX[copied]!]!, lang)}: we found no sources about this breed alone.` : `Riprese dalla scheda di ${taxonName(TAXA[TAXON_INDEX[copied]!]!, lang)}: non abbiamo trovato fonti solo su questa razza.`}</p> : null}
      {wild ? group(null, best(cells)) : <>{group(en ? "In the past" : "Un tempo", [...past, ...endedOnly])}{group(en ? "Today" : "Oggi", today)}
        {unknown.length ? <p className="quiet">{en ? "We do not know whether it still does this today: " : "Non sappiamo se lo fa ancora oggi: "}{unknown.map((f) => functionName(f, lang)).join("; ")}.</p> : null}
        {failed.length ? <><h5>{en ? "Tried, without success" : "Tentata, non riuscita"}</h5><ul className="fn-list">{failed.map((c) => <li key={c.function_id}><strong>{functionName(c.function_id, lang)}</strong>{proof(c)}</li>)}</ul></> : null}</>}
      {cells.some((c) => c.evidence_level === "probabile") ? <p className="quiet">{en ? "Probable: authors or studies describe dogs of this type, not this breed." : "Probabile: autori o studi parlano di cani di questo tipo, non di questa razza."}</p> : null}
      {cells.length === 0 ? <p>{en ? "No documented function yet. It does not mean there was none." : "Nessuna funzione documentata per ora. Non vuol dire che non ne avesse."}</p> : null}
    </section>
  );
}

/** Tutte le linee che la voce ha sulla mappa, con da dove vengono (come nella scheda della 1.16). */
function MapLinks({ index, lang }: { index: number; lang: Lang }) {
  const en = lang === "en";
  const list = linkedTaxa(index).map((l) => ({ ...l, origin: linkOrigin(index, l.index) })).filter((l) => l.origin.kind !== "preistorico")
    .sort((a, b) => Number(b.sure) - Number(a.sure) || taxonName(TAXA[a.index]!, lang).localeCompare(taxonName(TAXA[b.index]!, lang), lang));
  if (!list.length) return null;
  const words = en
    ? { misurato: "confirmed by our DNA measures", studio: "from a study", stima: "not confirmed", vicino: "closest in the DNA within a group, not confirmed", storia: "from history, not confirmed by DNA", preistorico: "" }
    : { misurato: "confermato dalle nostre misure del DNA", studio: "da uno studio", stima: "non confermato", vicino: "il più vicino nel DNA dentro un gruppo, non confermato", storia: "dalla storia, non confermato dal DNA", preistorico: "" };
  return (
    <details className="fold">
      <summary>{en ? "Links on the map" : "Legami sulla mappa"} <em>{list.length}</em></summary>
      <p className="quiet">{LINE_MEANING[lang]}</p>
      <ul className="past-list">
        {list.map(({ index: i, sure, origin }) => (
          <li key={i}>
            <button type="button" style={{ ["--past" as string]: taxonColor(TAXA[i]!, "gruppi"), borderLeftStyle: sure ? "solid" : "dashed" }} onClick={() => focusTaxonById(TAXA[i]!.id)}>
              <strong>{taxonName(TAXA[i]!, lang)}</strong>
              <small>{words[origin.kind]}</small>
              {origin.motivo ? <small>{tr(origin.motivo, lang)}</small> : null}
            </button>
            {origin.studio ? <a className="edu-source" href={origin.studio.url} target="_blank" rel="noreferrer">{origin.studio.label}</a> : null}
          </li>
        ))}
      </ul>
    </details>
  );
}

/** I legami dei canidi preistorici, con quanto sono sicuri e che cosa indicano. */
function PrehistoricTies({ taxon, lang }: { taxon: Taxon; lang: Lang }) {
  const en = lang === "en";
  const list = prehistoricLinks(taxon.id);
  if (!list.length) return null;
  return (
    <section className="edu">
      <h4>{en ? "Prehistoric links" : "Legami con la preistoria"}</h4>
      <p className="quiet">{en ? "On the map: solid line, supported by DNA. Dashed line, hypothesis not proven." : "Sulla mappa: linea piena, lo dice il DNA. Linea tratteggiata, ipotesi non provata."}</p>
      <ul className="past-list">
        {list.map(({ index, sure, relation: r }) => (
          <li key={r.id}>
            <button type="button" style={{ ["--past" as string]: PREHISTORIC_COLOR, borderLeftStyle: sure ? "solid" : "dashed" }} onClick={() => focusTaxonById(TAXA[index]!.id)}>
              <strong>{taxonName(TAXA[index]!, lang)}</strong>
              <small>{en ? r.preistorico!.tipo_en : r.preistorico!.tipo} · {sure ? (en ? "supported by DNA" : "lo dice il DNA") : en ? "not proven" : "non provato"}</small>
            </button>
            <p>{en ? r.preistorico!.testo_en : r.note}</p>
            <details className="fold"><summary>{en ? "Sources" : "Fonti"} <em>{r.fonti.length}</em></summary><Sources ids={r.fonti} lang={lang} /></details>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PastOfBreed({ index, lang }: { index: number; lang: Lang }) {
  const en = lang === "en";
  const list = pastOf(index);
  const parents = parentsOf(TAXA[index]!.id);
  const sure = parents.filter((p) => p.sure), maybe = parents.filter((p) => !p.sure);
  if (!list.length && !parents.length) return null;
  return (
    <section className="edu">
      <h4>{en ? "Where it may come from" : "Da chi può venire"}</h4>
      {sure.length ? <><h5>{en ? "Starting breeds, documented" : "Razze di partenza documentate"}</h5><div className="mp-chips">{sure.map((p) => <Chip key={p.index} index={p.index} lang={lang} />)}</div></> : null}
      {maybe.length ? <><h5>{en ? "Starting breeds, probable" : "Razze di partenza probabili"}</h5><div className="mp-chips">{maybe.map((p) => <Chip key={p.index} index={p.index} lang={lang} />)}</div></> : null}
      {list.length && parents.length ? <h5>{en ? "Populations of the past" : "Popolazioni del passato"}</h5> : null}
      <ul className="past-list">
        {list.map(({ entity, sure }) => (
          <li key={entity.id}>
            <button type="button" style={{ ["--past" as string]: entity.color }} onClick={() => api().selectGhost(entity.id)}>
              <strong>{entity.name[lang]}</strong>
              <small>{periodText(entity, lang)} · {sure ? (en ? "documented link" : "legame documentato") : en ? "probable, not proven" : "probabile, non provato"}</small>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Texts({ taxon, lang }: { taxon: Taxon; lang: Lang }) {
  const x = taxon.testi[lang] ?? taxon.testi.it;
  const en = lang === "en";
  const block = (title: string, text: string | null | undefined) => (text ? <><h4>{title}</h4><p>{text}</p></> : null);
  return (
    <section className="edu">
      {block(en ? "What the DNA says" : "Cosa dice il DNA", x.note)}
      {taxon.posizione_incerta && !isMeasuredApart(taxon) ? (
        <p className="edu-warn">
          {taxon.posizione_motivo === "posto-non-fedele"
            ? en ? "Uncertain position: in three dimensions this dog finds no fully faithful place. Trust the list of its closest relatives more than the map." : "Posizione incerta: in tre dimensioni questo cane non trova un posto del tutto fedele. Fidati dell'elenco dei parenti più che della mappa."
            : taxon.scientific_coords.kind === "calculated"
            ? en ? `Uncertain position: only ${taxon.animali} ${taxon.animali === 1 ? "animal" : "animals"} analysed.` : `Posizione incerta: ${taxon.animali === 1 ? "un solo animale analizzato" : `solo ${taxon.animali} animali analizzati`}.`
            : taxon.graphical_coords.posto === "grafica"
            ? en ? "Place chosen only for display: it measures no kinship." : "Posto solo grafico: non misura parentele."
            : en ? "Estimated position: less certain than those computed from DNA." : "Posizione stimata: meno sicura di quelle calcolate dal DNA."}
        </p>
      ) : null}
      {block(en ? "Age: what is known" : "Età: cosa si sa", x.ageKnown)}
      {block(en ? "What is still a hypothesis" : "Cosa resta un'ipotesi", x.ageGuess)}
      {block(en ? "Origin of the type" : "Origine del tipo", x.startNote)}
      {block(en ? "Modern breed" : "Razza moderna", x.modernNote)}
      {taxon.fonte_eta ? <a className="edu-source" href={taxon.fonte_eta.url} target="_blank" rel="noreferrer">{taxon.fonte_eta.label}</a> : null}
      {block(en ? "Genetic variety" : "Varietà genetica", x.divNote)}
    </section>
  );
}

function Deeper({ taxon, lang }: { taxon: Taxon; lang: Lang }) {
  const en = lang === "en";
  const p = taxon.plink;
  const pop = taxon.popolazione_ancestrale ? POPOLAZIONI_ANCESTRALI[taxon.popolazione_ancestrale] : undefined;
  const line = (k: string, v: React.ReactNode) => <div><small>{k}</small><strong>{v}</strong></div>;
  const dates = lineageAnchors(taxon, lang);
  const a1 = taxon.ancora_1_lignaggio, a2 = taxon.ancora_2_tipo_storico, a3 = taxon.ancora_3_standard_moderno;
  return (
    <details className="fold">
      <summary>{en ? "Go deeper: dates, measures, method" : "Per approfondire: date, misure, metodo"}</summary>
      <h4>{en ? "Dates" : "Date"}</h4>
      <ul className="fn-list">
        {dates.map((d) => {
          const detail = d.detail ? tr(d.detail, lang) : "";
          const nota = d.detail && a1?.nota ? tr(a1.nota, lang) : "";
          const parts = d.kind === "resti" && detail ? [detail, nota] : [d.yearLabel, detail, nota];
          return <li key={`${d.kind}-${d.shortLabel}`}><b>{d.shortLabel}</b><p>{parts.filter(Boolean).map(endDot).map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join(" ")}</p></li>;
        })}
        {a2 ? <li><b>{en ? "Earliest evidence of the type" : "Testimonianza più antica del tipo"}</b><p>{[evidenceDate(a2, lang), tr(a2.etichetta, lang), a2.nota ? tr(a2.nota, lang) : "", a2.continuita_genetica_provata ? (en ? "Continuity supported by DNA" : "Continuità sostenuta dal DNA") : en ? "Continuity with today's breed is not proven" : "La continuità con la razza di oggi non è provata"].filter(Boolean).map(endDot).map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join(" ")}</p></li> : null}
        {a3 ? <li><b>{a3.etichetta.startsWith("Fatto") ? (en ? "Documented fact" : "Fatto documentato") : en ? "Modern breed" : "Razza moderna"}</b><p>{[anchorDate(a3, lang), tr(a3.ente_o_evento, lang)].filter(Boolean).map(endDot).map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join(" ")}</p></li> : null}
        {!dates.length && !a2 && !a3 ? <li><p>{en ? "No dated information." : "Nessuna notizia datata."}</p></li> : null}
      </ul>
      {p ? (
        <>
          <h4>{en ? "Genetic measures" : "Misure genetiche"}</h4>
          <div className="plink-grid">
            {line("Ho", p.ho_osservata.toFixed(3))}
            {(p.n_campioni ?? 0) >= 5 ? line("He", p.he_attesa_unbiased.toFixed(3)) : null}
            {(p.n_campioni ?? 0) >= 5 ? line("F_IS", p.fis_stimato.toFixed(3)) : null}
            {line(en ? "Animals" : "Animali", p.n_campioni)}
          </div>
          <p className="quiet">{(p.n_campioni ?? 0) < 5 ? (en ? "With fewer than five animals the other measures (He and F_IS) would mislead. " : "Con meno di cinque animali le altre misure (He e F_IS) ingannerebbero. ") : ""}{p.n_campioni !== taxon.animali && taxon.animali ? (en ? `The position uses another set of data, with ${taxon.animali} animals. ` : `La posizione usa un altro insieme di dati, con ${taxon.animali} ${taxon.animali === 1 ? "animale" : "animali"}. `) : ""}{en ? "Ho: how often an animal carries two different copies. He: how often it would if mating were random. F_IS: the gap between the two." : "Ho: quanto spesso un animale porta due copie diverse. He: quanto spesso succederebbe con accoppiamenti a caso. F_IS: lo scarto fra le due."}</p>
        </>
      ) : null}
      <h4>{en ? "Position" : "Posizione"}</h4>
      <p>{PLACE[placeOf(taxon)][lang]}. {endDot(placeWhy(taxon, lang))}{isMeasuredApart(taxon) ? (en ? " It is not in the table of distances between all entries." : " Non è nella tabella delle distanze fra tutte le voci.") : ""}</p>
      <p className="quiet">Parker 2017: {tr(CLADI_PARKER[taxon.clade_parker]?.nome ?? taxon.clade_parker, lang)}. Dutrow 2022: {tr(LIGNAGGI_DUTROW[taxon.lignaggio_dutrow]?.nome ?? taxon.lignaggio_dutrow, lang)}.{pop ? ` ${en ? "Old function" : "Funzione antica"}: ${tr(pop.nome, lang)}.` : ""}</p>
      <div className="mp-chips">
        <button type="button" className="chip" onClick={() => api().setViewMode("graph")}>{en ? "Link graph" : "Grafo dei legami"}</button>
        <button type="button" className="chip" onClick={() => api().setViewMode("diversity")}>{en ? "Genetic variety" : "Varietà genetica"}</button>
      </div>
    </details>
  );
}

const VERDICT = { dna: ["Il DNA dice altro", "DNA says otherwise"], aperto: ["Discendenza non dimostrata", "Descent not proven"], nome: ["In comune c'è il nome", "The name is what they share"] } as const;

function Traditions({ list, lang }: { list: NonNullable<Taxon["tradizioni"]>; lang: Lang }) {
  return (
    <details className="fold">
      <summary>{lang === "en" ? "Ancient images and legends" : "Immagini antiche e leggende"} <em>{list.length}</em></summary>
      {list.map((x) => (
        <div key={x.cosa.it}>
          <p><b>{x.cosa[lang]}</b> ({x.quando[lang]}). {VERDICT[x.esito][lang === "en" ? 1 : 0]}.</p>
          <p>{x.testo[lang]}</p>
          <Sources ids={x.fonti} lang={lang} />
        </div>
      ))}
    </details>
  );
}

function Detail({ index, open, onCompare }: { index: number; open: boolean; onCompare: (() => void) | null }) {
  const lang = useCanis((s) => s.lang);
  const scope = useCanis((s) => s.datasetScope);
  const scheme = useCanis((s) => s.colorScheme);
  const inCompare = useCanis((s) => s.compared.includes(index));
  const count = useCanis((s) => s.compared.length);
  const en = lang === "en";
  const t = MESSAGES[lang];
  const taxon = TAXA[index]!;
  const near = nearestTaxa(index, 5, scope);
  const ready = useCanis((s) => s.distancesReady);
  const misleading = useMemo(() => (ready ? misleadingNeighbour(index) : null), [ready, index]);
  const x = taxon.testi[lang] ?? taxon.testi.it;
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => { scroll.current?.parentElement?.scrollTo({ top: 0 }); }, [index]);

  return (
    <Shell
      open={open}
      title={taxonName(taxon, lang)}
      onClose={() => {
        // sul telefono la X chiude solo il foglio e lascia la scelta
        if (window.matchMedia("(max-width: 900px)").matches) api().setMobileSheet("none");
        else api().select(null, false);
      }}
      head={
        <div className="dossier-tabs">
          {onCompare ? <><button type="button" className="is-on">{t.tabDetail}</button><button type="button" onClick={onCompare}><GitCompare size={13} /> {t.tabCompare} ({count})</button></> : (
            <button type="button" className={inCompare ? "is-on" : ""} aria-pressed={inCompare} onClick={() => api().toggleCompare(index)}><GitCompare size={13} /> {inCompare ? t.btnInCompare : t.btnCompare}</button>
          )}
          <button type="button" onClick={() => api().frameLinks()}>{en ? "Frame its links" : "Inquadra i legami"}</button>
        </div>
      }
    >
      <div ref={scroll} />
      {taxon.foto ? (
        <figure className="dossier-photo">
          <img src={taxon.foto.file} alt={taxonName(taxon, lang)} width={taxon.foto.width} height={taxon.foto.height} loading="lazy" decoding="async" />
          <figcaption>
            {en ? "Photo: " : "Foto: "}<a href={taxon.foto.page} target="_blank" rel="noreferrer">{taxon.foto.author}</a>{", "}
            {taxon.foto.licenseUrl ? <a href={taxon.foto.licenseUrl} target="_blank" rel="noreferrer">{taxon.foto.license}</a> : taxon.foto.license}{", Wikimedia Commons"}{taxon.foto.luogo ? (en ? `. Dog photographed in: ${taxon.foto.luogo_en}` : `. Cane fotografato in questo posto: ${taxon.foto.luogo}`) : ""}
            {taxon.foto.didascalia ? <span>{". "}{taxon.foto.didascalia[lang]}</span> : "."}
            {taxon.foto.ritagliata ? (en ? " Cropped photo." : " Foto ritagliata.") : ""}
          </figcaption>
        </figure>
      ) : null}
      <h3 className="breed-title">{taxonName(taxon, lang)}</h3>
      <PositionBadge key={taxon.id} entry={taxon} why={placeWhy(taxon, lang)} lang={lang} />
      {SCIENTIFIC[taxon.id] ? <p className="meta"><i>{SCIENTIFIC[taxon.id]}</i></p> : null}
      <p className="meta">{en ? taxon.origin_en : taxon.origin}{x.formed ? ` · ${x.formed}` : ""}</p>
      <p className="group-line"><i className="swatch" style={{ background: taxonColor(taxon, scheme) }} /> {scheme === "ancestrale" || isPrehistoric(taxon) ? "" : en ? "DNA group: " : "Gruppo dal DNA: "}{taxonGroupLabel(taxon, scheme, lang)}</p>
      {taxon.foto ? null : <p className="quiet">{en ? "No reliable free photo yet." : "Per ora nessuna foto libera affidabile."}</p>}

      <section className="edu">
        <p className="lead">{x.about}</p>
        <a className="edu-source" href={taxon.fonte_testo.url} target="_blank" rel="noreferrer">{taxon.fonte_testo.label}</a>
      </section>
      {isPrehistoric(taxon) && taxon.gruppo === "selvatico" ? null : <Functions taxon={taxon} lang={lang} />}
      <Texts taxon={taxon} lang={lang} />
      {taxon.collegata_a ? <section className="edu"><h4>{en ? "A particular case of" : "È un caso particolare di"}</h4><ul className="past-list"><PastButton entity={PAST_BY_ID.get(taxon.collegata_a.id)!} text={en ? "this is one dog that was found, not the population" : "questo è il singolo cane trovato, non la popolazione"} lang={lang} /></ul></section> : null}
      <PrehistoricTies taxon={taxon} lang={lang} />
      <PastOfBreed index={index} lang={lang} />

      {near.length ? (
        <section className="edu">
          <h4>{en ? "Closest relatives in the DNA" : "Parenti più stretti nel DNA"}</h4>
          <ul className="near-list">
            {near.map((n) => {
              const o = TAXA[n.index]!;
              return <li key={o.id}><button type="button" onClick={() => focusTaxonById(o.id)}><i className="swatch" style={{ background: taxonColor(o, scheme) }} /><span>{taxonName(o, lang)}</span><em>{geneticWord(n.distance, lang)}{o.animali < 2 ? (en ? " · one dog" : " · un solo cane") : ""}</em></button></li>;
            })}
          </ul>
        </section>
      ) : null}
      {misleading != null ? <p className="edu-warn">{en ? `On the map it sits next to ${taxonName(TAXA[misleading]!, lang)}, but in the DNA they are not close relatives: three dimensions are not enough to keep them apart.` : `Sulla mappa sta accanto a ${taxonName(TAXA[misleading]!, lang)}, ma nel DNA non sono parenti stretti: tre dimensioni non bastano a tenerli lontani.`}</p> : null}
      <MapLinks key={`legami-${taxon.id}`} index={index} lang={lang} />

      <BreedOverTime taxon={taxon} lang={lang} />
      <Deeper taxon={taxon} lang={lang} />
      {taxon.tradizioni ? <Traditions list={taxon.tradizioni} lang={lang} /> : null}
      {taxon.fonti.some((f) => FONTI[f] && !FONTI[f]!.sintesi) ? (
        <details className="fold">
          <summary>{en ? "Sources" : "Fonti"} <em>{taxon.fonti.filter((f) => FONTI[f] && !FONTI[f]!.sintesi).length}</em></summary>
          <Sources ids={taxon.fonti} lang={lang} />
        </details>
      ) : null}
    </Shell>
  );
}

export function Dossier({ open }: { open: boolean }) {
  const selected = useCanis((s) => s.selected);
  const compared = useCanis((s) => s.compared.length);
  const past = useCanis((s) => s.selectedGhostId);
  const mutt = useCanis((s) => s.muttOpen);
  useCanis((s) => s.englishReady); // i testi inglesi arrivano dopo: la scheda si ridisegna
  const [tab, setTab] = useState<"detail" | "compare">("detail");
  const before = useRef(compared);
  // scegliere un altro cane riporta alla sua scheda; aggiungerne uno al confronto no
  useEffect(() => { if (selected != null && before.current === compared) setTab("detail"); }, [selected]);
  useEffect(() => {
    if (compared >= 2 && before.current < 2) setTab("compare");
    if (compared < 2) setTab("detail");
    before.current = compared;
  }, [compared]);

  if (mutt) return <MuttPanel open={open} />;
  if (past && selected == null) return <PastCard id={past} open={open} />;
  if (compared >= 2 && (tab === "compare" || selected == null)) return <Compare open={open} onDetail={selected == null ? null : () => setTab("detail")} />;
  if (selected == null) return null;
  return <Detail index={selected} open={open} onCompare={compared >= 2 ? () => setTab("compare") : null} />;
}
