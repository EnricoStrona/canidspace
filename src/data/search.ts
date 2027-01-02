// Ricerca: nomi comuni, accenti e trattini non contano, mestieri compresi. Senza dipendenze, così lo provano anche i test.
import type { Taxon } from "./types";

/** Minuscole, senza accenti; trattini e segni diventano spazi. */
export const fold = (s: string): string =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/ı/g, "i").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Nomi d'uso comune, in italiano e in inglese, e grafie frequenti che mancano nei dati. */
const ALIASES: Record<string, string> = {
  afghan: "levriero afghano",
  akita: "akita inu",
  "american-akita": "akita inu americano, great japanese dog",
  "american-cocker": "cocker americano",
  aussie: "aussie, pastore australiano",
  beauceron: "pastore di beauce, berger de beauce, bas rouge",
  bernese: "bovaro bernese, berner sennenhund",
  bloodhound: "cane di sant'uberto, chien de saint hubert",
  bobtail: "antico cane da pastore inglese, pastore inglese",
  borzoi: "levriero russo",
  briard: "pastore di brie, berger de brie",
  brittany: "spaniel bretone",
  bullmastiff: "bull mastiff",
  "ca-de-bou": "mastino di maiorca, perro de presa mallorquin",
  "cattle-dog": "heeler, blue heeler, bovaro australiano",
  cocker: "cocker inglese",
  dachshund: "salsicciotto, teckel",
  deerhound: "levriero scozzese, scottish deerhound",
  "dogo-canario": "presa canario",
  dogue: "mastino di bordeaux, dog de bordeaux",
  "epagneul-bleu": "spaniel di piccardia",
  "french-bulldog": "frenchie, frenchbull",
  "german-pinscher": "pincher",
  "giant-spitz": "volpino tedesco",
  "great-dane": "alano tedesco, deutsche dogge",
  "great-pyrenees": "patou",
  greyhound: "galgo inglese",
  gsd: "lupo tedesco, cane lupo, schaferhund",
  lundehund: "norwegian lundehund",
  malinois: "pastore belga malinois, belgian malinois, belga",
  maltese: "bichon maltese",
  maremma: "pastore maremmano abruzzese",
  mastiff: "mastino inglese, english mastiff",
  "mini-pinscher": "pincher, zwergpinscher, pinscher miniatura",
  "mini-schnauzer": "zwergschnauzer, schnauzer miniatura",
  papillon: "épagneul nano continentale",
  pomeranian: "spitz nano",
  poodle: "caniche, barbone gigante",
  "poodle-small": "caniche, barbone toy",
  pug: "mops",
  "rough-collie": "pastore scozzese, rough collie",
  "saint-bernard": "sanbernardo, st bernard",
  sharpei: "sharpei",
  sheltie: "sheltie, pastore delle shetland",
  "shih-tzu": "shihtzu",
  amstaff: "amstaff",
  toller: "toller, duck toller",
  vizsla: "magyar vizsla",
  weimaraner: "bracco di weimar",
  westie: "westie",
  whippet: "piccolo levriero inglese",
  "white-swiss": "pastore bianco svizzero, pastore tedesco bianco",
  yorkshire: "yorkie, yorky",
  chihuahua: "chiwawa, cihuahua",
  dobermann: "pincher",
  "tibetan-mastiff": "do khyi",
};

/** Parole che si cercano e che il nome di una funzione non contiene. */
export const FUNCTION_WORDS: Record<string, string> = {
  "assistenza-guida-terapia": "ciechi, blind", "soccorso-alpino-valanghe": "valanghe, avalanche", "rilevamento-sostanze-forense": "droga, antidroga, drugs", "commensale-villaggio-libero": "randagio, stray",
};

const cache = new Map<string, string[]>();
/** I nomi di una voce, pronti per il confronto. */
function namesOf(t: Taxon, scientific: string): string[] {
  let names = cache.get(t.id);
  if (!names) cache.set(t.id, (names = [t.nome, t.nome_en, t.altri_nomi ?? "", scientific, ...(ALIASES[t.id] ?? "").split(",")].map(fold).filter(Boolean)));
  return names;
}

/** 0 = un nome comincia così, 1 = i nomi contengono il testo, 2 = tutte le parole si trovano fra nomi, paese, gruppo e mestieri, null = niente. */
export function searchRank(t: Taxon, query: string, scientific: string, rest: string): 0 | 1 | 2 | null {
  const q = fold(query);
  if (!q) return 0;
  const names = namesOf(t, scientific);
  if (names.some((n) => n.startsWith(q))) return 0;
  const words = q.split(" ");
  const all = names.join(" ");
  if (words.every((w) => all.includes(w))) return 1;
  const text = ` ${rest}`;
  // fuori dal nome vale solo l'inizio di una parola
  return words.every((w) => all.includes(w) || text.includes(` ${w}`)) ? 2 : null;
}
