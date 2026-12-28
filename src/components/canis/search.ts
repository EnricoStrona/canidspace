import { ALIASES, SEARCH_NOTES } from "@/data/aliases";
import { BREEDS, type Breed } from "@/data/breeds";
import { breedText, cladeLabel, type Lang } from "@/lib/i18n";

/** Minuscole, senza accenti né punteggiatura: "Épagneul", "epagneul" e "pit-bull" si trovano comunque. */
export function normalizeQuery(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ł/g, "l")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Quanto bene una voce risponde alla ricerca: più basso è meglio. */
const EXACT = 0;
const NAME_START = 1;
const NAME_WORDS = 2;
const NAME_PART = 3;
/** Il paese scritto per intero: "Turchia". */
const PLACE = 4;
const TYPO = 5;
const TEXT = 6;

type Entry = { names: string[]; groups: string[]; places: string; text: string };

const both = (get: (lang: Lang) => string) => [normalizeQuery(get("it")), normalizeQuery(get("en"))];

function indexed(breed: Breed): Entry {
  return {
    names: [...new Set([...both((lang) => breedText(breed, lang).name), ...(ALIASES[breed.id] ?? []).map(normalizeQuery)])],
    groups: both((lang) => cladeLabel(breed.clade, lang)),
    places: ` ${both((lang) => breedText(breed, lang).origin).join(" ")} `,
    text: both((lang) => {
      const { about, note, formed } = breedText(breed, lang);
      return `${formed} ${about} ${note}`;
    }).join(" "),
  };
}

let entries: Entry[] | null = null;

/** Lettere da cambiare per passare da una parola all'altra; oltre `limit` non serve saperlo. */
function editDistance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      let cost = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cost = Math.min(cost, before[j - 2]! + 1);
      next.push(cost);
    }
    before = row;
    row = next;
  }
  return row[b.length]!;
}

/** Ogni parola cercata somiglia a una parola del nome: un errore, due se la parola è lunga. */
function isTypo(name: string, words: readonly string[]): boolean {
  const own = name.split(" ");
  return words.every((word) => {
    const limit = word.length >= 8 ? 2 : word.length >= 5 ? 1 : 0;
    return own.some((candidate) => editDistance(word, candidate, limit) <= limit);
  });
}

function rank(entry: Entry, query: string, words: readonly string[]): number {
  let best = Infinity;
  for (const name of entry.names) {
    if (name === query) return EXACT;
    if (name.startsWith(query)) best = Math.min(best, NAME_START);
    else if (words.every((word) => ` ${name}`.includes(` ${word}`))) best = Math.min(best, NAME_WORDS);
    else if (name.replace(/ /g, "").includes(query.replace(/ /g, ""))) best = Math.min(best, NAME_PART);
  }
  // Il gruppo scritto per intero vale quanto un nome: "terrier", "lupi".
  if (entry.groups.includes(query)) best = Math.min(best, NAME_START);
  if (best < Infinity) return best;
  if (entry.places.includes(` ${query} `)) return PLACE;
  if (entry.names.some((name) => isTypo(name, words))) return TYPO;
  return words.every((word) => entry.text.includes(word)) ? TEXT : Infinity;
}

let last: { query: string; ranks: ReadonlyMap<number, number> } | null = null;

/**
 * Indice e posizione in classifica delle voci trovate. Se la ricerca corrisponde a nomi,
 * gruppi o paesi si mostrano solo quelli; gli errori di battitura e le parole
 * nel testo contano solo quando non c'è niente di meglio.
 */
export function searchRanks(raw: string): ReadonlyMap<number, number> {
  const query = normalizeQuery(raw);
  if (last?.query === query) return last.ranks;
  entries ??= BREEDS.map(indexed);
  const words = query.split(" ");
  const all = entries.map((entry, index) => [index, query ? rank(entry, query, words) : EXACT] as const);
  const best = all.reduce((min, [, value]) => Math.min(min, value), Infinity);
  const keep = (value: number) =>
    best <= PLACE ? value <= NAME_WORDS || value === PLACE || value === best : value === best && value < Infinity;
  last = { query, ranks: new Map(all.filter(([, value]) => keep(value))) };
  return last.ranks;
}

/** Spiegazione per una ricerca che non può avere una voce, se c'è. */
export function searchNote(raw: string, lang: Lang): string | null {
  const query = normalizeQuery(raw);
  if (query.length < 3) return null;
  return SEARCH_NOTES.find(({ terms }) => terms.some((term) => term === query))?.[lang] ?? null;
}
