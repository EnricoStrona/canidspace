import { create } from "zustand";
import { CLADES, INSIGHTS, type Breed, type CladeId } from "@/data/breeds";
import { BREEDS_EN, CLADES_EN, INSIGHTS_EN, type BreedText } from "@/data/breeds.en";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/app-info";

export type Lang = "it" | "en";
export const LANGS: readonly Lang[] = ["it", "en"];

const STORAGE_KEY = "canidspace-lang";

const it = {
  title: `${APP_NAME} — Campo genetico delle razze`,
  description:
    "Un atlante 3D interattivo per esplorare le relazioni genetiche e la diversità tra cani domestici, cani di villaggio e lupi.",
  language: "Lingua",
  close: "Chiudi",
  closePanel: "Chiudi il pannello",
  atlas: "Atlante",
  introKicker: "Atlante delle razze",
  fieldKicker: "Campo genetico",
  distance: "Distanza",
  diversity: "Diversità",
  antiquity: "Antichità",
  distanceIntro: "Nel piano, le nubi vicine sono in genere razze geneticamente affini.",
  diversityIntro:
    "Il raggio è l’eterozigosi: una nube larga è una popolazione varia, un punto è un collo di bottiglia.",
  antiquityIntro:
    "La quota non è la data del kennel club. I lignaggi basali stanno in alto, gli standard recenti in basso.",
  introDraft:
    "Versione provvisoria. Le posizioni nel piano e l’antichità sono stime inserite a mano, non calcolate da dati genetici. La diversità deriva da un valore misurato, la consanguineità F di Talenti et al. (Ecology and Evolution, 2018), solo per 22 razze italiane; per le altre è una stima. Studi di riferimento: Parker et al. (Cell Reports, 2017), Talenti et al. (2018), Bergström et al. (Nature, 2022; Science, 2020), Wang et al. (2016) e Shannon et al. (PNAS, 2015).",
  introCounts: (measured: number, uncertain: number, estimate: number) =>
    `Posizioni nel piano: ${measured} calcolate da dati genetici, ${uncertain} incerte (meno di 3 cani analizzati), ${estimate} stimate. L’antichità è una stima.`,
  planeLimits:
    "Il piano è affidabile soprattutto da vicino: conserva circa metà delle 10 voci più affini a ciascuna. Due nubi lontane non sono sempre le più distanti: per confrontarle usa la distanza genetica nella scheda.",
  introTotal: (breeds: number, particles: string) => `${breeds} voci, ${particles} particelle.`,
  sources: "Fonti",
  repoLink: "Codice, dati e segnalazione errori su GitHub",
  enter: "Entra nel campo",
  hintOrbit: "Trascina per ruotare · scroll o Q/E per lo zoom · WASD sposta · A sinistra, D destra",
  hintFly: "Mouse per guardare · WASD · A sinistra, D destra · Space sale · C scende",
  hintFlyUnlocked: "Clicca il campo per guardarti intorno",
  navigation: "Navigazione",
  orbit: "Orbita",
  fly: "Volo",
  wholeView: "Vista intera",
  howToRead: "Come si legge",
  plane: "Piano",
  radius: "Raggio",
  height: "Quota",
  planeLegend: "distanza genetica, per ora stimata",
  radiusLegend: "diversità interna, misurata solo per 22 razze italiane",
  planeLegendData: "distanza genetica; la scheda dice se è misurata o stimata",
  radiusLegendData: "diversità interna; la scheda dice se è misurata o stimata",
  heightLegend: "antichità del lignaggio, stimata",
  antiquityScale: "Quota dell’antichità",
  diversityScale: "Scala della diversità",
  captionFlat: "Quota azzerata: resta solo la distanza nel piano.",
  captionPoint: "Le nubi collassano sul centroide di razza.",
  captionDefault: "Altezza e raggio non coincidono: un lignaggio antico può essere geneticamente povero.",
  linksTitle: "Legami tra razze",
  linkModes: { nascosti: "Nascosti", discreti: "Discreti", evidenti: "Evidenti" },
  legendCatalog: "legame indicato nel catalogo, per ora senza fonte associata",
  legendDocumented: "legame misurato o pubblicato",
  legendEstimate: "legame stimato, senza conferma nei dati",
  legendNearPlane: "razza più vicina nel piano, stesso gruppo: non prova una parentela",
  legendNearGenetic: "razza più vicina secondo i dati genetici, stesso gruppo",
  linksHint: "Scegli una razza per mettere in evidenza solo i suoi legami.",
  groupsTitle: "Isola uno o più gruppi",
  all: "Tutti",
  dimOthers: "Mostra gli altri attenuati",
  frame: "Inquadra",
  search: "Cerca una razza",
  breedCount: (n: number) => `${n} ${n === 1 ? "voce" : "voci"}`,
  sort: "Ordina",
  sortName: "Nome",
  noResults: "Nessuna razza con questo filtro.",
  ancestorLabel: ["Progenitore ipotetico di cane e lupo", "DNA mai sequenziato, circa 15–40 mila anni fa", "posizione simbolica, non calcolata"],
  atlasNote:
    "In alto i lupi: la radice selvatica, non una razza. I cani di villaggio vivono liberi e sono raggruppati per regione, non per affinità genetica. Il mastino tibetano sta con i cani asiatici, non con i mastini europei. Il Cane Corso sta accanto al Mastino napoletano, non con i guardiani da gregge italiani. I guardiani italiani hanno due parentele: con i cani del Medio Oriente e, soprattutto Sila e Mannara, col Pastore tedesco. Il piano mostra la prima. Antichità e diversità sono indici da 0 a 1. Sopra i lupi, la sagoma tratteggiata è il progenitore ipotetico di cane e lupo: nessuno ha mai sequenziato il suo DNA, i lupi antichi analizzati finora non sono suoi antenati diretti (Bergström et al., Nature, 2022) e le stime sulla sua età vanno all’incirca da 15 a 40 mila anni fa. Posizione e quota sono simboliche, non in scala.",
  dossier: "Scheda",
  position: "Posizione nel piano",
  lineageAntiquity: "Antichità del lignaggio",
  internalDiversity: "Diversità interna",
  status: { measured: "misurata", uncertain: "incerta, meno di 3 cani", estimate: "stima" },
  samples: (n: number) => `${n} ${n === 1 ? "cane analizzato" : "cani analizzati"}`,
  links: "Legami",
  noLinks: "Nessun legame in catalogo.",
  hiddenGroup: "gruppo nascosto",
  linkInCatalog: "nel catalogo",
  linkStatus: { measured: "misurato", published: "pubblicato", estimate: "stima" },
  linkNearPlane: "vicina nel piano",
  linkNearGenetic: "vicina nei dati",
  frameLinks: "Inquadra i legami",
  comparedWith: (name: string) => `Rispetto a ${name}`,
  planeDistance: "Distanza nel piano",
  geneticDistance: "Distanza genetica",
  geneticNote: "Distanza genetica corretta: circa 0,31 per una coppia non imparentata, meno se le razze sono più affini.",
  fieldIndex: "Indice sul campo",
  antiquityGap: "Divario di antichità",
  diversityGap: "Divario di diversità",
  nearestPlane: "Più vicine nel piano",
  nearestGenetic: "Più vicine secondo i dati genetici",
  deselect: "Deseleziona",
  heightNote: (height: string) =>
    `Quota attuale ${height}. Passa su un’altra razza per misurare la distanza.`,
  up: "Sale",
  down: "Scende",
  fast: "Rapido",
  flightStick: "Direzione di volo",
  axis: ["Recente", "Età moderna", "Radice storica", "Lignaggi basali"],
};

export type Dictionary = typeof it;

const en: Dictionary = {
  title: `${APP_NAME} — Genetic field of dog breeds`,
  description: APP_DESCRIPTION,
  language: "Language",
  close: "Close",
  closePanel: "Close panel",
  atlas: "Atlas",
  introKicker: "Breed atlas",
  fieldKicker: "Genetic field",
  distance: "Distance",
  diversity: "Diversity",
  antiquity: "Antiquity",
  distanceIntro: "On the plane, nearby clouds are usually genetically close breeds.",
  diversityIntro: "The radius is heterozygosity: a wide cloud is a diverse population, a point is a bottleneck.",
  antiquityIntro:
    "Height is not the kennel club date. Basal lineages sit at the top, recent standards at the bottom.",
  introDraft:
    "Provisional version. Positions on the plane and antiquity are estimates entered by hand, not computed from genetic data. Diversity derives from a measured value, the inbreeding coefficient F of Talenti et al. (Ecology and Evolution, 2018), for only 22 Italian breeds; for the others it is an estimate. Reference studies: Parker et al. (Cell Reports, 2017), Talenti et al. (2018), Bergström et al. (Nature, 2022; Science, 2020), Wang et al. (2016) and Shannon et al. (PNAS, 2015).",
  introCounts: (measured, uncertain, estimate) =>
    `Positions on the plane: ${measured} computed from genetic data, ${uncertain} uncertain (fewer than 3 dogs analysed), ${estimate} estimated. Antiquity is an estimate.`,
  planeLimits:
    "The plane is reliable mainly at close range: it keeps about half of each entry's 10 closest relatives. Two distant clouds are not always the most different: to compare them, use the genetic distance in the profile.",
  introTotal: (breeds, particles) => `${breeds} entries, ${particles} particles.`,
  sources: "Sources",
  repoLink: "Code, data and error reports on GitHub",
  enter: "Enter the field",
  hintOrbit: "Drag to rotate · scroll or Q/E to zoom · WASD to move · A left, D right",
  hintFly: "Mouse to look · WASD · A left, D right · Space up · C down",
  hintFlyUnlocked: "Click the field to look around",
  navigation: "Navigation",
  orbit: "Orbit",
  fly: "Fly",
  wholeView: "Full view",
  howToRead: "How to read it",
  plane: "Plane",
  radius: "Radius",
  height: "Height",
  planeLegend: "genetic distance, estimated for now",
  radiusLegend: "internal diversity, measured for only 22 Italian breeds",
  planeLegendData: "genetic distance; each profile says if it is measured or estimated",
  radiusLegendData: "internal diversity; each profile says if it is measured or estimated",
  heightLegend: "antiquity of the lineage, estimated",
  antiquityScale: "Antiquity height",
  diversityScale: "Diversity scale",
  captionFlat: "Height set to zero: only distance on the plane remains.",
  captionPoint: "The clouds collapse onto the breed centroid.",
  captionDefault: "Height and radius are independent: an ancient lineage can be genetically poor.",
  linksTitle: "Links between breeds",
  linkModes: { nascosti: "Hidden", discreti: "Subtle", evidenti: "Strong" },
  legendCatalog: "link listed in the catalogue, with no source attached yet",
  legendDocumented: "measured or published link",
  legendEstimate: "estimated link, not confirmed by the data",
  legendNearPlane: "nearest breed on the plane, same group: not proof of kinship",
  legendNearGenetic: "nearest breed in the genetic data, same group",
  linksHint: "Choose a breed to highlight only its links.",
  groupsTitle: "Isolate one or more groups",
  all: "All",
  dimOthers: "Show the others dimmed",
  frame: "Frame",
  search: "Search for a breed",
  breedCount: (n) => `${n} ${n === 1 ? "entry" : "entries"}`,
  sort: "Sort",
  sortName: "Name",
  noResults: "No breed matches this filter.",
  ancestorLabel: ["Hypothetical ancestor of dogs and wolves", "DNA never sequenced, about 15–40 thousand years ago", "symbolic position, not computed"],
  atlasNote:
    "At the top, the wolves: the wild root, not a breed. Village dogs are free-ranging and grouped by region, not by genetic affinity. The Tibetan Mastiff sits with the Asian dogs, not with the European mastiffs. The Cane Corso sits next to the Neapolitan Mastiff, not with the Italian livestock guardians. The Italian guardians have two sets of relatives: the dogs of the Middle East and, above all for Sila and Mannara, the German Shepherd. The plane shows the first. Antiquity and diversity are indices from 0 to 1. Above the wolves, the dashed outline is the hypothetical ancestor of dogs and wolves: its DNA has never been sequenced, the ancient wolves analysed so far are not its direct ancestors (Bergström et al., Nature, 2022) and estimates of its age run from roughly 15 to 40 thousand years ago. Its position and height are symbolic, not to scale.",
  dossier: "Profile",
  position: "Position on the plane",
  lineageAntiquity: "Antiquity of the lineage",
  internalDiversity: "Internal diversity",
  status: { measured: "measured", uncertain: "uncertain, fewer than 3 dogs", estimate: "estimate" },
  samples: (n) => `${n} ${n === 1 ? "dog" : "dogs"} analysed`,
  links: "Links",
  noLinks: "No links in the catalogue.",
  hiddenGroup: "hidden group",
  linkInCatalog: "in catalogue",
  linkStatus: { measured: "measured", published: "published", estimate: "estimate" },
  linkNearPlane: "near on plane",
  linkNearGenetic: "near in data",
  frameLinks: "Frame the links",
  comparedWith: (name) => `Compared with ${name}`,
  planeDistance: "Distance on the plane",
  geneticDistance: "Genetic distance",
  geneticNote: "Corrected genetic distance: about 0.31 for an unrelated pair, lower for closer breeds.",
  fieldIndex: "Field index",
  antiquityGap: "Antiquity gap",
  diversityGap: "Diversity gap",
  nearestPlane: "Nearest on the plane",
  nearestGenetic: "Nearest in the genetic data",
  deselect: "Deselect",
  heightNote: (height) => `Current height ${height}. Hover over another breed to measure the distance.`,
  up: "Up",
  down: "Down",
  fast: "Fast",
  flightStick: "Flight direction",
  axis: ["Recent", "Modern era", "Historical root", "Basal lineages"],
};

export const DICTIONARIES: Record<Lang, Dictionary> = { it, en };

/** Le parole calcolate in breeds.ts (antiquityWord, diversityWord, distanceWord). */
const WORDS_EN: Record<string, string> = {
  affine: "very close",
  vicina: "close",
  media: "medium",
  lontana: "distant",
  "Lignaggio basale": "Basal lineage",
  "Radice profonda": "Deep root",
  "Standard storico": "Historical standard",
  "Età moderna": "Modern era",
  "Molto recente": "Very recent",
  "Eterozigosi alta": "High heterozygosity",
  "Varianza buona": "Good variance",
  "Varianza ridotta": "Reduced variance",
  Scarsa: "Low",
  "Collo di bottiglia": "Bottleneck",
};

export function word(value: string, lang: Lang): string {
  return lang === "en" ? (WORDS_EN[value] ?? value) : value;
}

/** Senza traduzione si mostra il testo italiano. */
export function breedText(breed: Breed, lang: Lang): BreedText {
  return (lang === "en" ? BREEDS_EN[breed.id] : undefined) ?? breed;
}

export function cladeLabel(id: CladeId, lang: Lang): string {
  return (lang === "en" ? CLADES_EN[id]?.label : undefined) ?? CLADES[id].label;
}

export function cladeHint(id: CladeId, lang: Lang): string {
  return (lang === "en" ? CLADES_EN[id]?.hint : undefined) ?? CLADES[id].hint;
}

export function insightText(insight: (typeof INSIGHTS)[number], lang: Lang): { label: string; detail: string } {
  return (lang === "en" ? INSIGHTS_EN[insight.id] : undefined) ?? insight;
}

function isLang(value: string | null): value is Lang {
  return value === "it" || value === "en";
}

/** Ordine: ?lang= nell'indirizzo, scelta precedente, lingua del browser; altrimenti inglese. */
function detectLang(): Lang {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (isLang(fromUrl)) return fromUrl;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* memoria non disponibile */
  }
  return navigator.language.toLowerCase().startsWith("it") ? "it" : "en";
}

function applyToDocument(lang: Lang): void {
  document.documentElement.lang = lang;
  document.title = DICTIONARIES[lang].title;
}

/** Parte in italiano perché il server non conosce la lingua: si corregge al montaggio. */
const useLangStore = create<{ lang: Lang }>(() => ({ lang: "it" }));

export function initLang(): void {
  const lang = detectLang();
  applyToDocument(lang);
  useLangStore.setState({ lang });
}

export function setLang(lang: Lang): void {
  applyToDocument(lang);
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* memoria non disponibile */
  }
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", lang);
      window.history.replaceState(window.history.state, "", url);
    }
  } catch {
    /* indirizzo non modificabile */
  }
  useLangStore.setState({ lang });
}

export function useLang(): Lang {
  return useLangStore((state) => state.lang);
}

export function useT(): Dictionary {
  return DICTIONARIES[useLang()];
}
