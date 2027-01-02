// "Il tuo meticcio": due razze di partenza, una generazione alla volta. Il punto nello spazio è la media attesa,
// calcolata dalle frequenze genetiche delle due razze; non è il punto di un cane preciso.
import { RotateCcw, Undo2, X } from "lucide-react";
import { functionName } from "@/components/canis/FunctionFilter";
import { useCrossesReady } from "@/components/canis/MuttMarker";
import { focusTaxonById } from "@/components/canis/navigate";
import { useCanis, type MuttStep } from "@/components/canis/store";
import { MUTT_PARENTS, crossPosition, nearestToPoint, shareOfA } from "@/data/crosses";
import { FUNCTIONAL_MATRIX, TAXA, TAXON_INDEX, functionLevel, taxonColor, taxonName } from "@/data/dataset";

const pct = (v: number) => `${+(v * 100).toFixed(1)}%`;

export function MuttPanel({ open }: { open: boolean }) {
  const lang = useCanis((s) => s.lang);
  const scheme = useCanis((s) => s.colorScheme);
  const a = useCanis((s) => s.muttA);
  const b = useCanis((s) => s.muttB);
  const steps = useCanis((s) => s.muttSteps);
  const ready = useCrossesReady();
  const en = lang === "en";
  const { setMutt, setMuttOpen } = useCanis.getState();
  const sorted = [...MUTT_PARENTS].sort((x, y) => taxonName(x, lang).localeCompare(taxonName(y, lang), lang));
  const nameOf = (id: string) => taxonName(TAXA[TAXON_INDEX[id]!]!, lang);
  const share = shareOfA(steps);
  const same = a === b;

  const label = (list: readonly MuttStep[]) => {
    if (list.length === 0) return "F1";
    return list.every((k) => k === "f") ? `F${list.length + 1}` : en ? `Generation ${list.length + 1}` : `Generazione ${list.length + 1}`;
  };
  const add = (k: MuttStep) => setMutt({ muttSteps: [...steps, k] });
  const at = ready === true && !same ? crossPosition(a, b, share) : null;
  const near = at ? nearestToPoint(at, 5) : [];
  const functions = (id: string) => FUNCTIONAL_MATRIX.categories.filter((c) => c.group_id !== "compagnia" && functionLevel(id, c.id) > 0).map((c) => functionName(c.id, lang));

  const pick = (which: "muttA" | "muttB", value: string, title: string) => (
    <label className="mutt-pick">
      <small><i className="swatch" style={{ background: taxonColor(TAXA[TAXON_INDEX[value]!]!, scheme) }} /> {title}</small>
      <select value={value} onChange={(e) => setMutt({ [which]: e.target.value, muttSteps: [] })}>
        {sorted.map((t) => <option key={t.id} value={t.id}>{taxonName(t, lang)}</option>)}
      </select>
    </label>
  );

  return (
    <aside className={open ? "panel panel-dossier is-open" : "panel panel-dossier"} aria-label={en ? "Your mutt" : "Il tuo meticcio"}>
      <div className="panel-head">
        <h2>{en ? "Your mutt" : "Il tuo meticcio"}</h2>
        <button className="icon-btn-sm" type="button" aria-label={en ? "Close" : "Chiudi"} onClick={() => setMuttOpen(false)}><X size={16} /></button>
      </div>
      <div className="panel-scroll mutt-panel">
        <p>{en ? "Choose two breeds: the gold dot shows where their puppies fall on average." : "Scegli due razze: il punto dorato mostra dove cadono in media i loro cuccioli."}</p>
        {pick("muttA", a, en ? "First breed" : "Prima razza")}
        {pick("muttB", b, en ? "Second breed" : "Seconda razza")}
        {same ? <p className="edu-warn">{en ? "Choose two different breeds." : "Scegli due razze diverse."}</p> : (
          <>
            <div className="mutt-now">
              <strong>{label(steps)}</strong>
              <span>{pct(share)} {nameOf(a)}</span>
              <span>{pct(1 - share)} {nameOf(b)}</span>
            </div>
            <div className="mutt-bar" style={{ background: taxonColor(TAXA[TAXON_INDEX[b]!]!, scheme) }}><i style={{ width: pct(share), background: taxonColor(TAXA[TAXON_INDEX[a]!]!, scheme) }} /></div>

            <h4>{en ? "Next generation: who does the puppy mate with?" : "Generazione seguente: con chi si accoppia?"}</h4>
            <div className="mutt-steps">
              <button type="button" className="btn ghost" disabled={steps.length >= 6} onClick={() => add("f")}>{en ? "With one like itself" : "Con uno come lui"}</button>
              <button type="button" className="btn ghost" disabled={steps.length >= 6} onClick={() => add("a")}>{en ? "With a" : "Con un"} {nameOf(a)}</button>
              <button type="button" className="btn ghost" disabled={steps.length >= 6} onClick={() => add("b")}>{en ? "With a" : "Con un"} {nameOf(b)}</button>
            </div>
            {steps.length ? (
              <>
                <ol className="mutt-history">
                  <li><b>F1</b> {nameOf(a)} × {nameOf(b)}</li>
                  {steps.map((k, i) => {
                    const before = steps.slice(0, i);
                    return <li key={i}><b>{label(steps.slice(0, i + 1))}</b> {label(before)} × {k === "f" ? label(before) : nameOf(k === "a" ? a : b)} <em>{pct(shareOfA(steps.slice(0, i + 1)))} {nameOf(a)}</em></li>;
                  })}
                </ol>
                <div className="row-inline">
                  <button type="button" className="link-inline" onClick={() => setMutt({ muttSteps: steps.slice(0, -1) })}><Undo2 size={13} /> {en ? "One step back" : "Un passo indietro"}</button>
                  <button type="button" className="link-inline" onClick={() => setMutt({ muttSteps: [] })}><RotateCcw size={13} /> {en ? "Back to F1" : "Torna alla F1"}</button>
                </div>
              </>
            ) : null}

            {ready === "error" ? <p className="edu-warn">{en ? "The table of crosses could not be loaded, so there is no dot for now." : "La tabella degli incroci non si è caricata: per ora il punto non c'è."}</p> : null}
            {near.length ? (
              <>
                <h4>{en ? "Closest to the dot" : "Le più vicine al punto"}</h4>
                <p className="edu-warn">{en ? "Closeness here is not kinship: these breeds are not in your dog." : "Qui vicino non vuol dire parente: queste razze non sono nel tuo cane."}</p>
                <ul className="near-list">
                  {near.map(({ index }) => {
                    const t = TAXA[index]!;
                    return <li key={t.id}><button type="button" onClick={() => focusTaxonById(t.id)}><i className="swatch" style={{ background: taxonColor(t, scheme) }} /><span>{taxonName(t, lang)}</span></button></li>;
                  })}
                </ul>
              </>
            ) : null}

            <h4>{en ? "How to read it" : "Come si legge"}</h4>
            <p>
              {en
                ? `The dot is an expected average, computed from the DNA of the two breeds. ${steps.length ? "From the second generation on, littermates can differ: each one inherits a different mix." : "In the F1 every puppy gets half its DNA from each parent."} The pale sphere shows how precise the map is: the real spot is likely to be in or near it.`
                : `Il punto è una media attesa, calcolata dal DNA delle due razze. ${steps.length ? "Dalla seconda generazione anche i fratelli possono essere diversi: ognuno eredita una mescolanza sua." : "Nella F1 ogni cucciolo riceve metà del DNA da ciascun genitore."} La sfera chiara dice quanto è precisa la mappa: il posto vero sta probabilmente lì dentro o poco fuori.`}
            </p>
            <p className="edu-warn">{en ? "It says nothing about temperament, behaviour, looks or health." : "Non dice nulla su carattere, comportamento, aspetto o salute."}</p>

            <details className="fold">
              <summary>{en ? "What the two breeds were used for" : "Per che cosa si usavano le due razze"}</summary>
              {[a, b].map((id) => <p key={id}><b>{nameOf(id)}:</b> {functions(id).join(", ") || (en ? "no data" : "nessun dato")}.</p>)}
              <p className="quiet">{en ? "This is information about the parents, not a forecast for the puppies." : "È un'informazione sui genitori, non una previsione sui cuccioli."}</p>
            </details>
          </>
        )}
      </div>
    </aside>
  );
}
