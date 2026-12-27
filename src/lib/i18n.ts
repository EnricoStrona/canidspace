import { create } from "zustand";
import { AGE_TYPES, CLADES, INSIGHTS, type Breed, type CladeId } from "@/data/breeds";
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
  locale: "it-IT",
  fieldKicker: "Campo genetico",
  distance: "Distanza",
  diversity: "Diversità",
  antiquity: "Età",
  distanceIntro: "Nel piano, le nubi vicine sono in genere razze geneticamente affini.",
  diversityIntro:
    "Il raggio è l’eterozigosi: una nube larga è una popolazione varia, un punto è un collo di bottiglia.",
  antiquityIntro:
    "La quota è l’età in anni, su scala compressa: ogni tacca vale circa tre volte quella sotto. In basso le razze create da poco, più in alto i tipi antichi come guardiani e levrieri, poi i lupi e il loro progenitore comune.",
  introDraft:
    "Versione provvisoria. Le posizioni nel piano e l’antichità sono stime inserite a mano, non calcolate da dati genetici. La diversità deriva da un valore misurato, la consanguineità F di Talenti et al. (Ecology and Evolution, 2018), solo per 22 razze italiane; per le altre è una stima. Studi di riferimento: Parker et al. (Cell Reports, 2017), Talenti et al. (2018), Bergström et al. (Nature, 2022; Science, 2020), Wang et al. (2016) e Shannon et al. (PNAS, 2015).",
  introCounts: (measured: number, uncertain: number, estimate: number) =>
    `Posizioni nel piano: ${measured} calcolate da dati genetici, ${uncertain} incerte (meno di 3 cani analizzati), ${estimate} stimate. L’età è quella del tipo di cane, da fonti storiche o dal DNA, o l’anno di creazione; se manca tutto è un’ipotesi. La scheda dice quale.`,
  planeLimits:
    "Il piano è affidabile soprattutto da vicino: conserva circa metà delle 10 voci più affini a ciascuna. Due nubi lontane non sono sempre le più distanti: per confrontarle usa la distanza genetica nella scheda.",
  introTotal: (breeds: number, particles: string) => `${breeds} voci, ${particles} particelle.`,
  sources: "Fonti",
  repoLink: "Codice, dati e segnalazione errori su GitHub",
  version: "Versione",
  versionHint: "Versione e modifiche",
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
  heightLegend: "età in anni, su scala logaritmica",
  antiquityScale: "Scala delle età (altezza)",
  diversityScale: "Scala della diversità",
  captionFlat: "Quota azzerata: resta solo la distanza nel piano.",
  captionPoint: "Le nubi collassano sul centroide di razza.",
  captionDefault: "Altezza e raggio non coincidono: una popolazione antica può essere geneticamente povera.",
  linksTitle: "Legami tra razze",
  linkModes: { nascosti: "Nascosti", discreti: "Discreti", evidenti: "Evidenti" },
  legendConfirmed: "confermato dai nostri dati genetici",
  legendUnconfirmed:
    "non confermato: da altri studi, da pochi campioni, dalla storia o solo perché è la più affine del suo gruppo",
  legendDescent: "possibile discendenza da un tipo antico, da fonti storiche o studi pubblicati",
  descendsFrom: "Tipo antico da cui può discendere",
  ancientTypes: "Tipi antichi",
  linksHint: "Scegli una razza o un tipo antico per mettere in evidenza solo i suoi legami.",
  groupsTitle: "Isola uno o più gruppi",
  all: "Tutti",
  dimOthers: "Mostra gli altri attenuati",
  frame: "Inquadra",
  search: "Cerca una razza",
  breedCount: (n: number) => `${n} ${n === 1 ? "voce" : "voci"}`,
  sort: "Ordina",
  sortName: "Nome",
  noResults: "Nessuna razza con questo filtro.",
  ancients: {
    ancestor: {
      name: "Progenitore di cane e lupo",
      when: "Ipotetico. Circa 15–40 mila anni fa.",
      notes: [
        "Il suo DNA non è mai stato sequenziato e i lupi antichi analizzati finora non sono suoi antenati diretti. Per questo non ha razze affini né distanze.",
        "L’ovoide copre l’incertezza delle stime, non quanto è vissuta quella popolazione. La posizione sul piano è simbolica.",
      ],
      source: { label: "Bergström et al., Nature, 2022", url: "https://doi.org/10.1038/s41586-022-04824-9" },
    },
  },
  atlasNote: [
    ["Età", "È l’età del tipo di cane, e quasi sempre un minimo: gli anni passati dalla prima fonte trovata che lo descrive. Il tipo può essere più antico. Le date dei registri come ENCI e FCI non contano. Le razze create, ricostruite o portate in un altro continente contano dall’anno di creazione, quando l’abbiamo trovato."],
    ["Altezza", "È l’età su scala logaritmica: salire della stessa distanza vuol dire moltiplicare gli anni per lo stesso numero. Così stanno insieme i 37 anni del Labradoodle, i 127 del Pastore tedesco, i 2.060 dei guardiani italiani, i 9.500 dei cani da slitta e i circa 25.000 dei lupi."],
    ["Discendenza", "Che le razze di oggi discendano senza interruzioni dai tipi antichi non è quasi mai dimostrato. La scheda lo dice razza per razza."],
    ["Tipi antichi", "Sono le sagome dorate. Scegliendone una compaiono, a puntini, le linee verso le razze che possono discenderne. La larghezza è una stima: quella dei cani di villaggio di oggi, che non hanno registri chiusi."],
    ["Lupi", "Stanno quasi tutti a circa 25.000 anni, quando le popolazioni di oggi hanno cominciato a separarsi: non è l’età della specie, molto più antica. I lupi indiano e himalayano sono linee molto più vecchie, disegnate alla stessa altezza per semplicità."],
    ["Progenitore", "L’ovoide accanto ai lupi è l’antenato ipotetico di cane e lupo. Il suo DNA non è mai stato sequenziato. Copre da 15 a 40 mila anni, dove cade la maggior parte delle stime. La posizione sul piano è simbolica."],
    ["Posizioni", "I cani di villaggio sono raggruppati per regione, non per affinità genetica. I guardiani italiani hanno due parentele, con i cani del Medio Oriente e, soprattutto Sila e Mannara, col Pastore tedesco: il piano mostra la prima."],
    ["Legami", "Un legame indica DNA in comune, non chi discende da chi. Sono linee piene quelli confermati dai nostri dati: almeno 3 cani analizzati per parte e una parentela molto sopra il livello abituale. Gli altri sono tratteggiati."],
  ] as readonly (readonly [string, string])[],
  dossier: "Scheda",
  position: "Posizione nel piano",
  lineageAntiquity: "Età",
  internalDiversity: "Diversità interna",
  status: { measured: "misurata", uncertain: "incerta, meno di 3 cani", estimate: "stima" },
  samples: (n: number) => `${n} ${n === 1 ? "cane analizzato" : "cani analizzati"}`,
  links: "Legami",
  noLinks: "Nessun legame in catalogo.",
  hiddenGroup: "gruppo nascosto",
  linkStatus: { measured: "confermato", published: "da uno studio", estimate: "non confermato" },
  frameLinks: "Inquadra i legami",
  comparedWith: (name: string) => `Rispetto a ${name}`,
  planeDistance: "Distanza nel piano",
  geneticDistance: "Distanza genetica",
  geneticNote: "Distanza genetica corretta: circa 0,31 per una coppia non imparentata, meno se le razze sono più affini.",
  fieldIndex: "Indice sul campo",
  antiquityGap: "Rapporto fra le età",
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
  years: (n: number) => `${n.toLocaleString("it-IT")} anni`,
  about: (text: string) => `circa ${text}`,
  atLeast: (text: string) => `almeno ${text}`,
  between: (low: string, high: string) => `tra ${low} e ${high}`,
  ageTimes: (n: string) => `${n} volte`,
  ageSame: "circa uguali",
  ageEvent: { std: "primo standard", club: "primo club", book: "libro genealogico", reg: "primo riconoscimento trovato", born: "nascita della razza" },
  ageKind: { founding: "anno di creazione", type: "età del tipo di cane", lineage: "stima dal DNA", assumed: "ipotesi, età non documentata" },
  ageSource: "Fonte dell’età",
  ageCertaintyLabel: "Quanto la fonte descrive questo tipo di cane",
  ageCertainty: { high: "bene", medium: "in parte", low: "poco" },
  ageContinuityLabel: "Continuità fino alla razza di oggi",
  ageContinuity: { plausible: "plausibile, non dimostrata", weak: "incerta: prove scarse, fonte di un’altra regione, o linea interrotta" },
  ageDna: (years: string) => `sostenuta dal DNA antico per circa gli ultimi ${years}`,
  yearCertaintyLabel: "Certezza dell’anno",
  yearCertainty: { high: "alta", medium: "media, può essere arrotondato", low: "bassa, solo indicativo" },
  papers: "Riconoscimento ufficiale (non conta per l’altezza)",
  firstRecord: (year: number) => `prima testimonianza trovata di questa razza: ${year}`,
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
  locale: "en-GB",
  fieldKicker: "Genetic field",
  distance: "Distance",
  diversity: "Diversity",
  antiquity: "Age",
  distanceIntro: "On the plane, nearby clouds are usually genetically close breeds.",
  diversityIntro: "The radius is heterozygosity: a wide cloud is a diverse population, a point is a bottleneck.",
  antiquityIntro:
    "Height is age in years on a compressed scale: each tick is about three times the one below. Newly made breeds are at the bottom, old types such as livestock guardians and sighthounds higher, then the wolves and the ancestor they share with dogs.",
  introDraft:
    "Provisional version. Positions on the plane and antiquity are estimates entered by hand, not computed from genetic data. Diversity derives from a measured value, the inbreeding coefficient F of Talenti et al. (Ecology and Evolution, 2018), for only 22 Italian breeds; for the others it is an estimate. Reference studies: Parker et al. (Cell Reports, 2017), Talenti et al. (2018), Bergström et al. (Nature, 2022; Science, 2020), Wang et al. (2016) and Shannon et al. (PNAS, 2015).",
  introCounts: (measured, uncertain, estimate) =>
    `Positions on the plane: ${measured} computed from genetic data, ${uncertain} uncertain (fewer than 3 dogs analysed), ${estimate} estimated. The age is that of the type of dog, from historical sources or DNA, or the year the breed was made; where nothing was found it is an assumption. The profile says which.`,
  planeLimits:
    "The plane is reliable mainly at close range: it keeps about half of each entry's 10 closest relatives. Two distant clouds are not always the most different: to compare them, use the genetic distance in the profile.",
  introTotal: (breeds, particles) => `${breeds} entries, ${particles} particles.`,
  sources: "Sources",
  repoLink: "Code, data and error reports on GitHub",
  version: "Version",
  versionHint: "Version and changes",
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
  heightLegend: "age in years, on a logarithmic scale",
  antiquityScale: "Age scale (height)",
  diversityScale: "Diversity scale",
  captionFlat: "Height set to zero: only distance on the plane remains.",
  captionPoint: "The clouds collapse onto the breed centroid.",
  captionDefault: "Height and radius are independent: an ancient lineage can be genetically poor.",
  linksTitle: "Links between breeds",
  linkModes: { nascosti: "Hidden", discreti: "Subtle", evidenti: "Strong" },
  legendConfirmed: "confirmed by our genetic data",
  legendUnconfirmed:
    "not confirmed: from other studies, few samples, history, or only the closest breed in its group",
  legendDescent: "possible descent from an ancient type, from historical sources or published studies",
  descendsFrom: "Ancient type it may descend from",
  ancientTypes: "Ancient types",
  linksHint: "Choose a breed or an ancient type to highlight only its links.",
  groupsTitle: "Isolate one or more groups",
  all: "All",
  dimOthers: "Show the others dimmed",
  frame: "Frame",
  search: "Search for a breed",
  breedCount: (n) => `${n} ${n === 1 ? "entry" : "entries"}`,
  sort: "Sort",
  sortName: "Name",
  noResults: "No breed matches this filter.",
  ancients: {
    ancestor: {
      name: "Ancestor of dogs and wolves",
      when: "Hypothetical. About 15–40 thousand years ago.",
      notes: [
        "Its DNA has never been sequenced and the ancient wolves analysed so far are not its direct ancestors. It therefore has no closest breeds and no distances.",
        "The ovoid spans the uncertainty of the estimates, not how long that population lived. Its position on the plane is symbolic.",
      ],
      source: { label: "Bergström et al., Nature, 2022", url: "https://doi.org/10.1038/s41586-022-04824-9" },
    },
  },
  atlasNote: [
    ["Age", "It is the age of the type of dog, and nearly always a minimum: the years since the first source found that describes it. The type may be older. The dates of registries such as ENCI and FCI do not count. Breeds that were made, rebuilt or formed on another continent count from the year they were made, where we found it."],
    ["Height", "It is the age on a logarithmic scale: rising by the same distance multiplies the years by the same number. This fits together the 37 years of the Labradoodle, the 127 of the German Shepherd, the 2,060 of the Italian guardians, the 9,500 of sled dogs and the roughly 25,000 of wolves."],
    ["Descent", "That today’s breeds descend from the ancient types without a break is hardly ever proven. The profile says so breed by breed."],
    ["Ancient types", "They are the golden outlines. Choosing one shows, as dots, the lines to the breeds that may descend from it. The width is an estimate: that of today’s village dogs, which have no closed registries."],
    ["Wolves", "Nearly all stand at about 25,000 years, when today’s populations began to separate: this is not the age of the species, which is far older. The Indian and Himalayan wolves are much older lineages, drawn at the same height for simplicity."],
    ["Ancestor", "The ovoid beside the wolves is the hypothetical ancestor of dogs and wolves. Its DNA has never been sequenced. It covers 15 to 40 thousand years, where most estimates fall. Its position on the plane is symbolic."],
    ["Positions", "Village dogs are grouped by region, not by genetic affinity. The Italian guardians have two sets of relatives, the dogs of the Middle East and, above all for Sila and Mannara, the German Shepherd: the plane shows the first."],
    ["Links", "A link means shared DNA, not who descends from whom. Solid lines are links confirmed by our data: at least 3 dogs analysed on each side and kinship far above the usual level. The others are dashed."],
  ],
  dossier: "Profile",
  position: "Position on the plane",
  lineageAntiquity: "Age",
  internalDiversity: "Internal diversity",
  status: { measured: "measured", uncertain: "uncertain, fewer than 3 dogs", estimate: "estimate" },
  samples: (n) => `${n} ${n === 1 ? "dog" : "dogs"} analysed`,
  links: "Links",
  noLinks: "No links in the catalogue.",
  hiddenGroup: "hidden group",
  linkStatus: { measured: "confirmed", published: "from a study", estimate: "not confirmed" },
  frameLinks: "Frame the links",
  comparedWith: (name) => `Compared with ${name}`,
  planeDistance: "Distance on the plane",
  geneticDistance: "Genetic distance",
  geneticNote: "Corrected genetic distance: about 0.31 for an unrelated pair, lower for closer breeds.",
  fieldIndex: "Field index",
  antiquityGap: "Ratio of the ages",
  diversityGap: "Diversity gap",
  nearestPlane: "Nearest on the plane",
  nearestGenetic: "Nearest in the genetic data",
  deselect: "Deselect",
  heightNote: (height) => `Current height ${height}. Hover over another breed to measure the distance.`,
  up: "Up",
  down: "Down",
  fast: "Fast",
  flightStick: "Flight direction",
  years: (n) => `${n.toLocaleString("en-GB")} years`,
  about: (text) => `about ${text}`,
  atLeast: (text) => `at least ${text}`,
  between: (low, high) => `between ${low} and ${high}`,
  ageTimes: (n) => `${n} times`,
  ageSame: "about the same",
  ageEvent: { std: "first standard", club: "first club", book: "studbook", reg: "earliest recognition found", born: "breed created" },
  ageKind: { founding: "year it was created", type: "age of the dog type", lineage: "estimate from DNA", assumed: "assumption, age not documented" },
  ageSource: "Source of the age",
  ageCertaintyLabel: "How well the source describes this type of dog",
  ageCertainty: { high: "well", medium: "in part", low: "poorly" },
  ageContinuityLabel: "Continuity up to today’s breed",
  ageContinuity: { plausible: "plausible, not proven", weak: "uncertain: little evidence, a source from another region, or a broken line" },
  ageDna: (years) => `supported by ancient DNA for about the last ${years}`,
  yearCertaintyLabel: "Certainty of the year",
  yearCertainty: { high: "high", medium: "medium, may be rounded", low: "low, only indicative" },
  papers: "Official recognition (does not count for the height)",
  firstRecord: (year: number) => `earliest record found of this breed: ${year}`,
};

export const DICTIONARIES: Record<Lang, Dictionary> = { it, en };

/** Le parole calcolate in breeds.ts (diversityWord, distanceWord). */
const WORDS_EN: Record<string, string> = {
  affine: "very close",
  vicina: "close",
  media: "medium",
  lontana: "distant",
  "Eterozigosi alta": "High heterozygosity",
  "Varianza buona": "Good variance",
  "Varianza ridotta": "Reduced variance",
  Scarsa: "Low",
  "Collo di bottiglia": "Bottleneck",
};

/** L’età di un tipo è un minimo, arrotondata per difetto alla decina. */
const isMinimum = ({ ageKind }: Breed) => ageKind === "type";
const isExact = ({ ageKind, ageCertainty }: Breed) => ageKind === "founding" && ageCertainty === "high";
const shownAge = (breed: Breed) => (isMinimum(breed) && breed.age >= 100 ? Math.floor(breed.age / 10) * 10 : breed.age);

/** Un anno documentato dà un’età esatta, la prima fonte di un tipo un’età minima; negli altri casi "circa". */
export function ageText(breed: Breed, t: Dictionary): string {
  const text = t.years(shownAge(breed));
  return isExact(breed) ? text : isMinimum(breed) ? t.atLeast(text) : t.about(text);
}

/** La stessa età in breve, per gli elenchi. */
export function ageShort(breed: Breed, t: Dictionary): string {
  return `${isExact(breed) ? "" : isMinimum(breed) ? "≥" : "~"}${shownAge(breed).toLocaleString(t.locale)}`;
}

/** Come sappiamo l'età: l'evento con l'anno, l'intervallo delle stime, o che è un'ipotesi. */
export function ageDetail(breed: Breed, t: Dictionary, lang: Lang): string {
  const event = breed.ageEvent && breed.ageYear ? `${t.ageEvent[breed.ageEvent]} ${breed.ageYear}` : "";
  const [low, high] = breed.ageRange ?? [];
  const range = low && high ? t.between(low.toLocaleString(t.locale), t.years(high)) : "";
  if (breed.ageKind === "founding") return event;
  const type = breed.ageType ? AGE_TYPES[breed.ageType]?.[lang] : "";
  const record = breed.ageRecord ? t.firstRecord(breed.ageRecord) : "";
  return [type, record, type ? "" : range].filter(Boolean).join(" · ");
}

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
