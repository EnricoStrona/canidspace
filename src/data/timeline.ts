import { EPOCHE } from "@/data/dataset";
import { LINE_ONLY, LINE_SPLIT, isPrehistoric } from "@/data/prehistoric";
import type { Lang } from "@/i18n/messages";
import type { EpochEntry, LineageAnchor, StandardAnchor, Taxon, TypeHistoryAnchor } from "@/data/types";

export type TimelineScaleMode = "log" | "linear-domestic" | "linear-full";

export const PRESENT_YEAR = 2027;
export const FULL_MIN_YEAR = -2900000;
export const DOMESTIC_MIN_YEAR = -25000;
const LOG_SHIFT = 80;

const LOG_MIN = Math.log10(LOG_SHIFT);
const LOG_MAX = Math.log10(PRESENT_YEAR - FULL_MIN_YEAR + LOG_SHIFT);

export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

export function yearToFraction(
  yearCE: number,
  mode: TimelineScaleMode,
  zoomedEpochId: string | null = null,
): { fraction: number; outOfRange: "above" | "below" | null } {
  if (zoomedEpochId) {
    const ep = EPOCHE.find((e) => e.id === zoomedEpochId);
    if (ep) {
      const span = ep.a_anno_ce - ep.da_anno_ce;
      if (span <= 0) return { fraction: 0.5, outOfRange: null };
      const outOfRange =
        yearCE < ep.da_anno_ce ? "above" : yearCE > ep.a_anno_ce ? "below" : null;
      if (span > 25000) {
        const aMax = Math.log10(ep.a_anno_ce - ep.da_anno_ce + 100);
        const cur = Math.log10(
          Math.max(0, ep.a_anno_ce - Math.max(ep.da_anno_ce, Math.min(ep.a_anno_ce, yearCE))) + 100,
        );
        const t = 1 - (cur - Math.log10(100)) / (aMax - Math.log10(100));
        return { fraction: 0.04 + clamp01(t) * 0.92, outOfRange };
      }
      const t = (yearCE - ep.da_anno_ce) / span;
      return { fraction: 0.04 + clamp01(t) * 0.92, outOfRange };
    }
  }

  if (mode === "linear-domestic") {
    const outOfRange = yearCE < DOMESTIC_MIN_YEAR ? "above" : null;
    const t = (yearCE - DOMESTIC_MIN_YEAR) / (PRESENT_YEAR - DOMESTIC_MIN_YEAR);
    return { fraction: clamp01(t), outOfRange };
  }

  if (mode === "linear-full") {
    const t = (yearCE - FULL_MIN_YEAR) / (PRESENT_YEAR - FULL_MIN_YEAR);
    return { fraction: clamp01(t), outOfRange: yearCE < FULL_MIN_YEAR ? "above" : null };
  }

  const age = Math.max(0, PRESENT_YEAR - yearCE);
  const lv = Math.log10(age + LOG_SHIFT);
  const fraction = 1 - (lv - LOG_MIN) / (LOG_MAX - LOG_MIN);
  return { fraction: clamp01(fraction), outOfRange: yearCE < FULL_MIN_YEAR ? "above" : null };
}

export function epochSpanFractions(
  epoch: EpochEntry,
  mode: TimelineScaleMode,
  zoomedEpochId: string | null,
): { top: number; bottom: number; visible: boolean } {
  if (zoomedEpochId && epoch.id !== zoomedEpochId) {
    return { top: 0, bottom: 0, visible: false };
  }
  if (mode === "linear-domestic" && !zoomedEpochId && epoch.a_anno_ce < DOMESTIC_MIN_YEAR) {
    return { top: 0, bottom: 0, visible: false };
  }
  const a = yearToFraction(epoch.da_anno_ce, mode, zoomedEpochId).fraction;
  const b = yearToFraction(epoch.a_anno_ce, mode, zoomedEpochId).fraction;
  // In linear-full, conserva una banda sottile visibile per l'era storica/moderna sul fondo (M6)
  if (mode === "linear-full" && !zoomedEpochId && epoch.id === "xxi-secolo") {
    return { top: 0.992, bottom: 1, visible: true };
  }
  return { top: Math.min(a, b), bottom: Math.max(a, b), visible: Math.abs(b - a) > 0.0005 };
}

export type ScaleTick = {
  yearCE: number;
  label: string;
};

export function getScaleTicks(
  mode: TimelineScaleMode,
  zoomedEpochId: string | null,
  lang: Lang = "it",
): ScaleTick[] {
  const nowLabel = lang === "en" ? "Today" : "Oggi";

  if (zoomedEpochId) {
    const ep = EPOCHE.find((e) => e.id === zoomedEpochId);
    if (!ep) return [];
    const span = ep.a_anno_ce - ep.da_anno_ce;
    const count = 6;
    const ticks: ScaleTick[] = [];
    if (span > 25000) {
      // Fix M6: genera tacche spaziate logaritmicamente per epoche geologiche lunghe!
      const logMin = Math.log10(100);
      const logMax = Math.log10(span + 100);
      for (let i = 0; i <= count; i++) {
        const f = i / count;
        const lv = logMax - f * (logMax - logMin);
        const ageFromEnd = Math.pow(10, lv) - 100;
        const y = Math.round(ep.a_anno_ce - ageFromEnd);
        ticks.push({ yearCE: y, label: formatYearCompact(y, lang) });
      }
      return ticks;
    }
    for (let i = 0; i <= count; i++) {
      const y = Math.round(ep.da_anno_ce + (span * i) / count);
      ticks.push({ yearCE: y, label: formatYearCompact(y, lang) });
    }
    return ticks;
  }

  const en = lang === "en";
  const bc = (n: number) => `${n.toLocaleString(en ? "en-US" : "it-IT")} ${en ? "BC" : "a.C."}`;
  const mln = (n: string) => `${n} ${en ? "million" : "mln"}`;
  if (mode === "linear-domestic") {
    return [...[25000, 20000, 15000, 10000, 5000].map((n) => ({ yearCE: -n, label: bc(n) })), { yearCE: 0, label: "0" }, { yearCE: 2027, label: nowLabel }];
  }
  if (mode === "linear-full") {
    return [
      { yearCE: -2900000, label: mln(en ? "2.9" : "2,9") },
      { yearCE: -2000000, label: mln("2") },
      { yearCE: -1000000, label: mln("1") },
      { yearCE: -400000, label: (400000).toLocaleString(en ? "en-US" : "it-IT") },
      { yearCE: 2027, label: nowLabel },
    ];
  }

  return [
    { yearCE: -2000000, label: mln("2") },
    { yearCE: -400000, label: (400000).toLocaleString(en ? "en-US" : "it-IT") },
    { yearCE: -100000, label: (100000).toLocaleString(en ? "en-US" : "it-IT") },
    { yearCE: -25000, label: bc(25000) },
    { yearCE: -9000, label: bc(9000) },
    { yearCE: -2000, label: bc(2000) },
    { yearCE: 0, label: "0" },
    { yearCE: 1000, label: "1000" },
    { yearCE: 1755, label: "1755" },
    { yearCE: 1873, label: "1873" },
    { yearCE: 1960, label: "1960" },
    { yearCE: 2027, label: nowLabel },
  ];
}

/** Anni in chiaro: 9.500 a.C., 1874, 2,9 milioni di anni fa. */
export function formatYearCompact(yearCE: number, lang: Lang = "it"): string {
  const en = lang === "en";
  const locale = en ? "en-US" : "it-IT";
  if (yearCE <= -1000000) return `${(-yearCE / 1000000).toLocaleString(locale, { maximumFractionDigits: 1 })} ${en ? "million years ago" : Math.round(-yearCE / 100000) === 10 ? "milione di anni fa" : "milioni di anni fa"}`;
  // stime molto antiche: un anno preciso sarebbe una precisione falsa
  if (yearCE <= -9000) return `${en ? "about " : "circa "}${(yearCE <= -100000 ? Math.round((2000 - yearCE) / 5000) * 5000 : Math.round((2000 - yearCE) / 500) * 500).toLocaleString(locale)} ${en ? "years ago" : "anni fa"}`;
  if (yearCE < 0) return `${Math.abs(yearCE).toLocaleString(locale)} ${en ? "BC" : "a.C."}`;
  return yearCE === 0 ? "0" : yearCE < 1000 ? `${yearCE} ${en ? "AD" : "d.C."}` : String(yearCE);
}

/** La data di un'ancora: quella scritta come nella fonte, altrimenti l'anno. */
export const anchorDate = (a: LineageAnchor | TypeHistoryAnchor | StandardAnchor, lang: Lang): string => a.quando?.[lang] ?? ("anno_ce" in a ? String(a.anno_ce) : formatYearCompact(a.anno_ce_approx, lang));
/** La testimonianza più antica, con il luogo in cui è stata trovata. */
export const evidenceDate = (a: TypeHistoryAnchor, lang: Lang): string => [anchorDate(a, lang), a.dove?.[lang]].filter(Boolean).join(", ");

export type ResolvedAnchorKind = "lignaggio" | "resti" | "tipo" | "standard";

export type ResolvedAnchor = {
  kind: ResolvedAnchorKind;
  shortLabel: string;
  yearCE: number;
  yearLabel: string;
  detail: string;
  provenContinuity?: boolean;
  verified?: boolean;
};

/** La data della voce è l'età dei resti trovati, non della separazione della linea. */
const datesRemains = (taxon: Taxon): boolean => isPrehistoric(taxon) && !LINE_ONLY[taxon.id];

/** Date della linea o dei resti. Se la voce non dice a che cosa si riferisce la data, la data non si mostra. */
export function lineageAnchors(taxon: Taxon, lang: Lang = "it"): ResolvedAnchor[] {
  const a = taxon.ancora_1_lignaggio;
  if (!a) return [];
  const en = lang === "en";
  const list: ResolvedAnchor[] = [];
  const split = LINE_SPLIT[taxon.id];
  if (split) list.push({ kind: "lignaggio", shortLabel: en ? "Split from wolves" : "Separazione dai lupi", yearCE: split.year, yearLabel: split.when[lang], detail: "" });
  if (!taxon.testi.it.ageKnown?.trim()) return list;
  const remains = datesRemains(taxon), only = LINE_ONLY[taxon.id];
  list.push({
    kind: remains ? "resti" : "lignaggio",
    shortLabel: only ? only.label[lang] : remains ? (en ? "Remains" : "Resti") : en ? "Genetic line" : "Linea genetica",
    yearCE: a.anno_ce_approx,
    yearLabel: only ? only.when[lang] : anchorDate(a, lang),
    detail: a.etichetta,
  });
  return list;
}

export function extractTaxonAnchors(taxon: Taxon, lang: Lang = "it"): ResolvedAnchor[] {
  const list = lineageAnchors(taxon, lang);
  if (taxon.ancora_2_tipo_storico) {
    list.push({
      kind: "tipo",
      shortLabel: lang === "en" ? "Earliest evidence" : "Testimonianza più antica",
      yearCE: taxon.ancora_2_tipo_storico.anno_ce_approx,
      yearLabel: evidenceDate(taxon.ancora_2_tipo_storico, lang),
      detail: taxon.ancora_2_tipo_storico.etichetta,
      provenContinuity: taxon.ancora_2_tipo_storico.continuita_genetica_provata,
    });
  }
  if (taxon.ancora_3_standard_moderno) {
    list.push({
      kind: "standard",
      shortLabel: taxon.ancora_3_standard_moderno.etichetta.startsWith("Fatto") ? (lang === "en" ? "Documented fact" : "Fatto documentato") : taxon.ancora_3_standard_moderno.etichetta.startsWith("Creazione") ? (lang === "en" ? "Created" : "Creata") : lang === "en" ? "Modern breed" : "Razza moderna",
      yearCE: taxon.ancora_3_standard_moderno.anno_ce,
      yearLabel: anchorDate(taxon.ancora_3_standard_moderno, lang),
      detail: taxon.ancora_3_standard_moderno.etichetta,
      verified: taxon.anno_standard_verificato,
    });
  }
  return list;
}

export const EPOCH_COLORS: Record<string, string> = {
  "plio-pleistocene": "#4b5263",
  "pleistocene-superiore": "#566177",
  "paleolitico-finale-mesolitico": "#647a87",
  neolitico: "#6c8c78",
  "eta-metalli": "#8f8b63",
  "antichita-classica": "#b08e5a",
  medioevo: "#c27d58",
  "eta-moderna": "#c77464",
  "ottocento-razze": "#cc6d7c",
  novecento: "#a870a8",
  "xxi-secolo": "#7892c4",
};
