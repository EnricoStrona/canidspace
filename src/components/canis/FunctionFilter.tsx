// Scelta per funzione nel pannello principale: le razze con un uso documentato restano piene, quelle solo dichiarate più tenui.
import { useState } from "react";
import { X } from "lucide-react";
import { useCanis } from "@/components/canis/store";
import { FUNCTIONAL_MATRIX, functionCounts } from "@/data/dataset";
import type { Lang } from "@/i18n/messages";

// "oggi" torna quando i dati diranno quali mestieri si fanno ancora: ora sono quasi tutti senza risposta e darebbero zeri falsi
const TIMES = ["tutte", "passato"] as const;
const CATEGORIES = FUNCTIONAL_MATRIX.categories.filter((c) => TIMES.some((time) => { const n = functionCounts(c.id, time); return n.documented + n.declared > 0; }));
const GROUPS = [...new Map(CATEGORIES.map((c) => [c.group_id, { id: c.group_id, it: c.group_it, en: c.group_en }])).values()];

export function functionName(id: string, lang: Lang): string {
  const c = FUNCTIONAL_MATRIX.categories.find((x) => x.id === id);
  return c ? (lang === "en" ? c.short_en : c.short_it) : id;
}

export function FunctionFilter() {
  const lang = useCanis((s) => s.lang);
  const filter = useCanis((s) => s.functionFilter);
  const onlyDocumented = useCanis((s) => s.onlyDocumented);
  const all = useCanis((s) => s.allFunctions);
  const time = useCanis((s) => s.functionTime);
  const en = lang === "en";
  const count = (id: string) => { const n = functionCounts(id, time), total = n.documented + n.declared; return onlyDocumented || n.documented === total ? `${n.documented}` : en ? `${n.documented} of ${total}` : `${n.documented} su ${total}`; };
  const some = (id: string) => { const n = functionCounts(id, time); return n.documented + n.declared > 0; };
  const [group, setGroup] = useState<string>(GROUPS[0]!.id);

  const chosen = filter ? filter.split(",") : [];

  return (
    <section className="fn-filter" aria-label={en ? "Choose by function" : "Scegli per funzione"}>
      <div className="section-title">
        <h3>{en ? "Choose by function" : "Scegli per funzione"}</h3>
        {chosen.length ? (
          <button type="button" className="link-inline" onClick={() => useCanis.getState().clearFunctions()}>{en ? "All dogs" : "Tutti i cani"}</button>
        ) : null}
      </div>
      <div className="seg seg-full" role="group" aria-label={en ? "When" : "Quando"}>
        {TIMES.map((x) => (
          <button key={x} type="button" className={time === x ? "is-on" : ""} aria-pressed={time === x} onClick={() => useCanis.getState().setFunctionTime(x)}>
            {en ? { tutte: "All", passato: "In the past" }[x] : { tutte: "Tutte", passato: "Un tempo" }[x]}
          </button>
        ))}
      </div>
      <p className="quiet">
        {en
          ? "\"5 of 24\": five with documents, out of 24. \"All\" leaves out the jobs we know have ended: they are under \"In the past\". Which jobs are still done today is not verified yet for most breeds."
          : "«5 su 24»: cinque con documenti, su 24. «Tutte» lascia fuori i mestieri che sappiamo finiti: sono in «Un tempo». Quali si fanno ancora oggi non è ancora verificato per la maggior parte delle razze."}
      </p>
      <div className="tabs" role="tablist">
        {GROUPS.map((g) => (
          <button key={g.id} type="button" role="tab" aria-selected={group === g.id} className={group === g.id ? "is-on" : ""} onClick={() => setGroup(g.id)}>
            {g[lang]}
            {CATEGORIES.some((c) => c.group_id === g.id && chosen.includes(c.id)) ? <i className="dot" /> : null}
          </button>
        ))}
      </div>
      <div className="fn-chips">
        {CATEGORIES.filter((c) => c.group_id === group && (some(c.id) || chosen.includes(c.id))).map((c) => (
          <button key={c.id} type="button" className={chosen.includes(c.id) ? "chip is-on" : "chip"} aria-pressed={chosen.includes(c.id)} title={en ? c.label_en : c.label_it} onClick={() => useCanis.getState().toggleFunction(c.id)}>
            {en ? c.short_en : c.short_it} <em>{count(c.id)}</em>
          </button>
        ))}
      </div>
      {chosen.length ? (
        <div className="fn-active">
          <div className="mp-chips">
            {chosen.map((id) => (
              <button key={id} type="button" className="chip is-on" onClick={() => useCanis.getState().toggleFunction(id)}>
                {functionName(id, lang)} <X size={11} />
              </button>
            ))}
          </div>
          {chosen.length > 1 ? (
            <div className="seg seg-full" role="group" aria-label={en ? "How to combine the functions" : "Come unire le funzioni"}>
              <button type="button" className={all ? "" : "is-on"} aria-pressed={!all} onClick={() => useCanis.getState().setAllFunctions(false)}>{en ? "At least one" : "Almeno una"}</button>
              <button type="button" className={all ? "is-on" : ""} aria-pressed={all} onClick={() => useCanis.getState().setAllFunctions(true)}>{en ? "All together" : "Tutte insieme"}</button>
            </div>
          ) : null}
          <label className="check">
            <input type="checkbox" checked={onlyDocumented} onChange={(e) => useCanis.getState().setOnlyDocumented(e.target.checked)} />
            {en ? "Only with documents or a working standard" : "Solo con documenti o uno standard di lavoro"}
          </label>
          <p className="quiet">
            {en
              ? "Full brightness: use found in documents. Dimmer: probable, or only declared, for example by a registry. A dog that is not listed may simply not be documented yet."
              : "Più luminose: uso trovato nei documenti. Più tenui: probabile, o solo dichiarato, per esempio da un registro. Un cane che manca può semplicemente non essere ancora documentato."}
          </p>
        </div>
      ) : null}
    </section>
  );
}
