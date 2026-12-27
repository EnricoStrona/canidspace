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
  legendDescent: "discendenza da un tipo antico, secondo le fonti storiche",
  descendsFrom: "Discende da",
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
  mosbachTicks: ["400 mila anni", "1,4 milioni di anni"],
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
    mosbach: {
      name: "Lupo di Mosbach",
      when: "Canis mosbachensis. In Eurasia da circa 1,4 milioni a 400 mila anni fa.",
      notes: [
        "Molti lo considerano l’antenato del lupo grigio, e quindi alla lontana del cane, in base alla forma dei fossili. Non se ne conosce il DNA e alcuni studiosi dubitano che sia una specie distinta: per questo il collegamento è tratteggiato.",
        "L’ovoide copre il tempo in cui è vissuto. Sta oltre un’interruzione dell’asse: la sua quota non è in scala, è solo molto più in alto per dare l’idea di quanto è più antico.",
      ],
      source: { label: "Iurino et al., 2022", url: "https://iris.uniroma1.it/retrieve/e383532e-1e10-15e8-e053-a505fe0a3de9/Iurino_A%20Middle%20Pleistocene_2022.pdf" },
    },
  },
  atlasNote:
    "In alto i lupi: la radice selvatica, non una razza. I cani di villaggio vivono liberi e sono raggruppati per regione, non per affinità genetica. Il mastino tibetano sta con i cani asiatici, non con i mastini europei. Il Cane Corso sta accanto al Mastino napoletano, non con i guardiani da gregge italiani. I guardiani italiani hanno due parentele: con i cani del Medio Oriente e, soprattutto Sila e Mannara, col Pastore tedesco. Il piano mostra la prima. La diversità è un indice da 0 a 1. L’altezza è l’età in anni su scala logaritmica: salire della stessa distanza vuol dire moltiplicare l’età per lo stesso numero. Così stanno insieme i 37 anni del Labradoodle, i 127 del Pastore tedesco, i circa 6.000 del Mastino tibetano e i circa 25.000 dei lupi di oggi. Conta l’età del tipo di cane, non la data dei registri come ENCI e FCI: i guardiani italiani stanno a circa 2.060 anni perché Varrone descrive già cani bianchi da gregge nel 37 a.C., i levrieri europei a circa 1.880 per la descrizione di Arriano. È un’età minima: il tipo può essere più antico. Che le razze di oggi discendano senza interruzioni da quei cani è plausibile, ma non è dimostrato per ognuna. Le razze create di recente contano dall’anno di creazione; dove non abbiamo trovato nulla l’età è un’ipotesi, ed è scritto nella scheda. I lupi stanno tutti all’età del loro antenato comune; alcune popolazioni, come quella italiana, si sono separate dopo, circa 10.500 anni fa. Sono linee piene i legami confermati dai nostri dati: almeno 3 cani analizzati per parte e una parentela molto sopra il livello abituale di entrambe le razze. Le linee tratteggiate non superano questa prova. Un legame indica DNA in comune, non chi discende da chi. Le tre sagome tratteggiate fra le razze sono tipi antichi descritti da fonti storiche: i cani bianchi da gregge, i levrieri d’Oriente e il vertragus, il levriero dei Celti. Scegliendone una compaiono, a puntini dorati, le linee verso le razze che ne discendono secondo quelle fonti. Accanto ai lupi, l’ovoide tratteggiato è il progenitore ipotetico di cane e lupo: nessuno ha mai sequenziato il suo DNA, i lupi antichi analizzati finora non sono suoi antenati diretti (Bergström et al., Nature, 2022) e le stime sulla sua età vanno all’incirca da 15 a 40 mila anni fa. L’ovoide copre tutto l’intervallo ed è più largo a 30 mila anni, poco sopra i lupi. La sua altezza è l’incertezza delle stime, non quanto è vissuta quella popolazione. I 25 mila anni dei lupi non sono l’età della specie, molto più antica: dicono quando i lupi di oggi hanno cominciato a separarsi tra loro, poco dopo la separazione dai cani. Per questo le due quote sono vicine. La posizione sul piano è simbolica. Molto più in alto, oltre un’interruzione dell’asse, c’è il lupo di Mosbach, antenato probabile del lupo grigio secondo i fossili: la sua quota non è in scala.",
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
  between: (low: string, high: string) => `tra ${low} e ${high}`,
  ageTimes: (n: string) => `${n} volte`,
  ageSame: "circa uguali",
  ageEvent: { std: "primo standard", club: "primo club", book: "libro genealogico", reg: "primo riconoscimento trovato", born: "nascita della razza" },
  ageKind: { founding: "anno di creazione", type: "età del tipo di cane", lineage: "stima dal DNA", assumed: "ipotesi, età non documentata" },
  ageSource: "Fonte dell’età",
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
  legendDescent: "descent from an ancient type, by historical sources",
  descendsFrom: "Descends from",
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
  mosbachTicks: ["400 thousand years", "1.4 million years"],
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
    mosbach: {
      name: "Mosbach wolf",
      when: "Canis mosbachensis. In Eurasia from about 1.4 million to 400 thousand years ago.",
      notes: [
        "Many consider it the ancestor of the grey wolf, and so distantly of the dog, on the shape of its fossils. Its DNA is unknown and some researchers doubt it is a distinct species: this is why the link is dashed.",
        "The ovoid covers the time it lived. It sits beyond a break in the axis: its height is not to scale, it is only placed far higher to show how much older it is.",
      ],
      source: { label: "Iurino et al., 2022", url: "https://iris.uniroma1.it/retrieve/e383532e-1e10-15e8-e053-a505fe0a3de9/Iurino_A%20Middle%20Pleistocene_2022.pdf" },
    },
  },
  atlasNote:
    "At the top, the wolves: the wild root, not a breed. Village dogs are free-ranging and grouped by region, not by genetic affinity. The Tibetan Mastiff sits with the Asian dogs, not with the European mastiffs. The Cane Corso sits next to the Neapolitan Mastiff, not with the Italian livestock guardians. The Italian guardians have two sets of relatives: the dogs of the Middle East and, above all for Sila and Mannara, the German Shepherd. The plane shows the first. Diversity is an index from 0 to 1. Height is age in years on a logarithmic scale: rising by the same distance multiplies the age by the same number. This fits together the 37 years of the Labradoodle, the 127 of the German Shepherd, the roughly 6,000 of the Tibetan Mastiff and the roughly 25,000 of living wolves. What counts is the age of the type of dog, not the date of registries such as ENCI and FCI: the Italian guardians stand at about 2,060 years because Varro already describes white flock-guarding dogs in 37 BC, the European sighthounds at about 1,880 from Arrian’s description. It is a minimum age: the type may be older. That today’s breeds descend from those dogs without a break is plausible but not proven for each. Breeds made recently count from the year they were made; where nothing was found the age is an assumption, and the profile says so. All wolves stand at the age of their common ancestor; some populations, such as the Italian one, split later, about 10,500 years ago. Solid lines are links confirmed by our data: at least 3 animals analysed on each side and kinship far above the usual level of both entries. Dashed lines do not pass this test. A link means shared DNA, not who descends from whom. The three dashed outlines among the breeds are ancient types described by historical sources: the white flock guardians, the eastern sighthounds and the vertragus, the Celtic greyhound. Choosing one shows, in gold dots, the lines to the breeds that descend from it according to those sources. Beside the wolves, the dashed ovoid is the hypothetical ancestor of dogs and wolves: its DNA has never been sequenced, the ancient wolves analysed so far are not its direct ancestors (Bergström et al., Nature, 2022) and estimates of its age run from roughly 15 to 40 thousand years ago. The ovoid covers the whole range and is widest at 30 thousand years, just above the wolves. Its height is the uncertainty of the estimates, not how long that population lived. The 25 thousand years of the wolves are not the age of the species, which is far older: they say when living wolves began to separate from each other, soon after they separated from dogs. This is why the two heights are close. Its position on the plane is symbolic. Far higher, beyond a break in the axis, is the Mosbach wolf, a likely ancestor of the grey wolf on fossil evidence: its height is not to scale.",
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
  between: (low, high) => `between ${low} and ${high}`,
  ageTimes: (n) => `${n} times`,
  ageSame: "about the same",
  ageEvent: { std: "first standard", club: "first club", book: "studbook", reg: "earliest recognition found", born: "breed created" },
  ageKind: { founding: "year it was created", type: "age of the dog type", lineage: "estimate from DNA", assumed: "assumption, age not documented" },
  ageSource: "Source of the age",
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

/** Un anno documentato dà un'età esatta; negli altri casi "circa". */
export function ageText(breed: Breed, t: Dictionary): string {
  return breed.ageKind === "founding" ? t.years(breed.age) : t.about(t.years(breed.age));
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
