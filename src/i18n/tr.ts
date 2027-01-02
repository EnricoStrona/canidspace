// Testi storici scritti solo in italiano: in inglese si leggono da un dizionario caricato al bisogno.
import type { Lang } from "@/i18n/messages";

let dictionary: Record<string, string> = {};
let loading: Promise<void> | null = null;

export function loadEnglish(): Promise<void> {
  loading ??= import("@/data/generated/traduzioni-en.json").then((m) => {
    dictionary = m.default as Record<string, string>;
  });
  return loading;
}

export function tr(text: string | null | undefined, lang: Lang): string {
  if (!text) return "";
  return lang === "en" ? (dictionary[text] ?? text) : text;
}
