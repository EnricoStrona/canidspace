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
  locale: "it-IT",
  fieldKicker: "Campo genetico",
  distance: "Distanza",
  diversity: "Diversità",
  antiquity: "Età",
  distanceIntro: "Ogni nube è una razza. Se due nubi sono vicine, di solito quei cani hanno un DNA simile, cioè antenati in comune.",
  diversityIntro:
    "Una nube larga è una razza varia, con cani molto diversi tra loro nel DNA. Una nube piccola è una razza in cui i cani si somigliano molto, spesso perché gli antenati sono stati pochi.",
  antiquityIntro:
    "Più una nube è in alto, più quel tipo di cane è antico. In basso ci sono le razze create da poco, più su i guardiani del gregge e i levrieri, in cima i lupi e l’antenato che hanno in comune con il cane. Ogni tacca vale circa tre volte quella sotto.",
  introDraft:
    "Versione provvisoria. Le posizioni nel piano e l’antichità sono stime inserite a mano, non calcolate da dati genetici. La diversità deriva da un valore misurato, la consanguineità F di Talenti et al. (Ecology and Evolution, 2018), solo per 22 razze italiane; per le altre è una stima. Studi di riferimento: Parker et al. (Cell Reports, 2017), Talenti et al. (2018), Bergström et al. (Nature, 2022; Science, 2020), Wang et al. (2016) e Shannon et al. (PNAS, 2015).",
  introCounts: (measured: number, uncertain: number, estimate: number) =>
    `Non tutto è misurato allo stesso modo. La posizione viene dal DNA per ${measured} voci, è incerta per ${uncertain} (meno di 3 animali analizzati) ed è una stima per ${estimate}. L’età viene da documenti storici, dal DNA o dall’anno di creazione. Ogni scheda dice che cosa è documentato e che cosa è un’ipotesi.`,
  planeLimits:
    "La mappa è affidabile soprattutto da vicino, ma non è perfetta: mostra vicine circa metà delle 10 voci più simili a ciascuna. La distanza tra due nubi lontane dice poco. Per confrontare due razze guarda la distanza genetica nella scheda.",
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
  planeLegendData: "vicine = DNA simile",
  radiusLegendData: "largo = razza varia, stretto = cani molto simili tra loro",
  heightLegend: "in alto = tipo di cane più antico",
  antiquityScale: "Scala delle età (altezza)",
  diversityScale: "Scala della diversità",
  captionFlat: "Altezza azzerata: resta solo la vicinanza sulla mappa.",
  captionPoint: "Ogni nube si riduce a un punto, il centro della razza.",
  captionDefault: "Antico non vuol dire vario: un tipo di cane può essere molto vecchio e avere oggi poca diversità.",
  linksTitle: "Legami tra razze",
  linkModes: { nascosti: "Nascosti", discreti: "Discreti", evidenti: "Evidenti" },
  legendConfirmed: "parentela confermata dal nostro DNA",
  legendUnconfirmed:
    "non confermata: viene da altri studi, da pochi campioni o dalla storia, oppure è solo la più simile del gruppo",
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
        "Cane e lupo di oggi discendono da un lupo antico che non esiste più. Il cane quindi non viene dal lupo attuale: i due sono parenti, con questo antenato in comune.",
        "Nessuno ha mai letto il suo DNA, e i lupi antichi studiati finora non sono suoi antenati diretti. Per questo non mostriamo razze vicine né distanze.",
        "L’ovale non dice quanto è vissuto, ma quanto siamo incerti: le stime vanno da 15 a 40 mila anni fa. La posizione sulla mappa è simbolica.",
      ],
      source: { label: "Bergström et al., Nature, 2022", url: "https://doi.org/10.1038/s41586-022-04824-9" },
    },
  },
  atlasNote: [
    ["Che cosa vuol dire età", "Contiamo da quando esiste quel tipo di cane, non da quando esiste la razza sui registri. Un tipo è un insieme di cani con lo stesso lavoro e una forma simile, come i guardiani del gregge. L’età parte dal documento più vecchio che abbiamo trovato, quindi è quasi sempre un minimo: il tipo può essere più antico."],
    ["Documentato tardi non vuol dire recente", "Nell’Africa centrale il Basenji è descritto solo dal 1617, ma il suo ramo genetico è separato dagli altri da molto più tempo. Una luce che sale e sfuma segna le razze come lui. Non arriva a una data, perché le stime dal DNA sono molto incerte e non dicono quando è nato quel tipo di cane."],
    ["E le razze recenti", "Le razze create con incroci voluti, ricostruite o nate in un altro continente contano dall’anno di creazione. Le date dei registri, come ENCI e FCI, compaiono nella scheda ma non decidono l’altezza."],
    ["Perché la scala è compressa", "Se ogni anno avesse lo stesso spazio, il Pastore tedesco (127 anni) e i guardiani italiani (almeno 2.060) sarebbero schiacciati in basso, sotto i lupi. Per questo ogni salto uguale in altezza moltiplica gli anni per lo stesso numero."],
    ["Antico non vuol dire puro", "Che le razze di oggi discendano senza interruzioni dai cani antichi non è quasi mai dimostrato. Quando c’è una prova, o quando manca, la scheda lo dice."],
    ["Le sagome dorate", "Sono i tipi antichi. Scegliendone uno compaiono linee a puntini verso le razze che possono discenderne. La larghezza è una stima: quella dei cani di villaggio di oggi, che si accoppiano liberamente."],
    ["I lupi", "Stanno quasi tutti a circa 25.000 anni, quando i lupi di oggi hanno cominciato a separarsi tra loro. La specie è molto più antica. I lupi indiano e himalayano sono rami ancora più vecchi, disegnati alla stessa altezza per semplicità."],
    ["Come nasce la mappa", "Abbiamo confrontato il DNA di ogni razza con quello di tutte le altre e messo vicine quelle più simili. Una mappa piatta però non può rispettare tutte le parentele insieme. I guardiani italiani, per esempio, somigliano sia ai cani del Medio Oriente sia al Pastore tedesco, e la mappa mostra bene solo il primo legame. I cani di villaggio sono raggruppati per regione."],
    ["I legami", "Una linea dice che due razze hanno DNA in comune, non che una discende dall’altra. È piena se i nostri dati la confermano: almeno 3 cani per razza e una somiglianza molto sopra il normale. È tratteggiata negli altri casi."],
  ] as readonly (readonly [string, string])[],
  dossier: "Scheda",
  photoAlt: (name: string) => `Foto di un esemplare: ${name}`,
  photoBy: "Foto da Wikimedia Commons:",
  photoResized: "ridotta",
  photoNone: "Nessuna foto: non ne abbiamo trovata una con licenza libera e razza certa.",
  lineageAntiquity: "Età",
  documentedSince: "Documentato da",
  branch: "Ramo genetico",
  branchSeparate: "molto separato",
  sourceBranch: "Ramo genetico",
  legendBranch: "ramo genetico separato da molto tempo: una luce sale dalla nube e sfuma, perché l’altezza della nube dice solo da quando il tipo è documentato",
  internalDiversity: "Diversità interna",
  status: { measured: "misurato dal DNA", uncertain: "incerto: pochi campioni", estimate: "stima, non misurato" },
  samples: (n: number) => `${n} ${n === 1 ? "animale analizzato" : "animali analizzati"}`,
  links: "Legami",
  noLinks: "Nessun legame in catalogo.",
  hiddenGroup: "gruppo nascosto",
  linkStatus: { measured: "confermato", published: "da uno studio", estimate: "non confermato" },
  frameLinks: "Inquadra i legami",
  comparedWith: (name: string) => `Rispetto a ${name}`,
  planeDistance: "Distanza nel piano",
  geneticDistance: "Distanza genetica",
  geneticNote: "Più il numero è basso, più il DNA è simile. Circa 0,31 vuol dire nessuna parentela particolare.",
  fieldIndex: "Indice sul campo",
  antiquityGap: "Rapporto fra le età",
  diversityGap: "Divario di diversità",
  nearestPlane: "Più vicine nel piano",
  nearestGenetic: "Le cinque più simili nel DNA",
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
  ageKind: { founding: "anno di creazione", type: "età del tipo di cane", lineage: "stima dal DNA", assumed: "ipotesi, età non documentata" },
  relatives: "Parenti nel DNA",
  documented: "Documentato",
  fromDna: "Dal DNA",
  hypothesis: "Ipotesi",
  sourceAbout: "Che cane è",
  sourceAge: "Età",
  sourceDna: "DNA",
  glossaryTitle: "Parole tecniche in breve",
  glossary: [
    ["Tipo di cane e razza", "Il tipo sono cani con lo stesso lavoro e una forma simile, anche senza pedigree. La razza ha uno standard e un registro, e quasi sempre è più giovane del tipo."],
    ["Parenti nel DNA", "Due razze sono parenti se nel DNA si somigliano più di due razze qualsiasi. Vuol dire antenati in comune, non che una discende dall’altra."],
    ["Diversità interna", "Quanto variano i geni tra i cani della stessa razza. Il numero è l’eterozigosi: quante volte le due copie di un tratto di DNA, una dal padre e una dalla madre, sono diverse. Più è alto, più la razza è varia."],
    ["Consanguineità (F)", "Quanto sono imparentati i genitori di un cane. Zero vuol dire per niente, 0,25 è il valore atteso per i cuccioli di due fratelli."],
    ["Collo di bottiglia", "Un momento in cui sono rimasti pochissimi cani. Tutti i successivi discendono da loro, e la diversità persa non torna da sola."],
    ["Documentato e ipotesi", "Documentato: lo dice un testo, un reperto o uno studio. Ipotesi: è plausibile, ma nessuno l’ha dimostrato."],
  ] as readonly (readonly [string, string])[],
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
  distanceIntro: "Each cloud is a breed. If two clouds are close, those dogs usually have similar DNA, that is, ancestors in common.",
  diversityIntro: "A wide cloud is a diverse breed, with dogs that differ a lot in their DNA. A small cloud is a breed whose dogs are much alike, often because they had few ancestors.",
  antiquityIntro:
    "The higher a cloud, the older that type of dog. Newly made breeds are at the bottom, flock guardians and sighthounds higher up, and at the top the wolves and the ancestor they share with dogs. Each tick is about three times the one below.",
  introDraft:
    "Provisional version. Positions on the plane and antiquity are estimates entered by hand, not computed from genetic data. Diversity derives from a measured value, the inbreeding coefficient F of Talenti et al. (Ecology and Evolution, 2018), for only 22 Italian breeds; for the others it is an estimate. Reference studies: Parker et al. (Cell Reports, 2017), Talenti et al. (2018), Bergström et al. (Nature, 2022; Science, 2020), Wang et al. (2016) and Shannon et al. (PNAS, 2015).",
  introCounts: (measured, uncertain, estimate) =>
    `Not everything is measured in the same way. The position comes from DNA for ${measured} entries, is uncertain for ${uncertain} (fewer than 3 animals analysed) and is an estimate for ${estimate}. The age comes from historical documents, from DNA or from the year a breed was made. Each profile says what is documented and what is a hypothesis.`,
  planeLimits:
    "The map is reliable mainly at close range, but it is not perfect: it keeps close about half of the 10 entries most similar to each one. The distance between two far clouds says little. To compare two breeds, look at the genetic distance in the profile.",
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
  planeLegendData: "close = similar DNA",
  radiusLegendData: "wide = diverse breed, narrow = dogs much alike",
  heightLegend: "higher = older type of dog",
  antiquityScale: "Age scale (height)",
  diversityScale: "Diversity scale",
  captionFlat: "Height set to zero: only closeness on the map remains.",
  captionPoint: "Each cloud shrinks to a point, the centre of the breed.",
  captionDefault: "Ancient does not mean diverse: a type of dog can be very old and have little diversity today.",
  linksTitle: "Links between breeds",
  linkModes: { nascosti: "Hidden", discreti: "Subtle", evidenti: "Strong" },
  legendConfirmed: "kinship confirmed by our DNA data",
  legendUnconfirmed:
    "not confirmed: from other studies, few samples or history, or only the most similar in the group",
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
        "Today’s dogs and wolves descend from an ancient wolf that no longer exists. So the dog does not come from the living wolf: the two are relatives that share this ancestor.",
        "Nobody has ever read its DNA, and the ancient wolves studied so far are not its direct ancestors. That is why we show no close breeds and no distances.",
        "The oval does not show how long it lived but how uncertain we are: estimates range from 15 to 40 thousand years ago. Its position on the map is symbolic.",
      ],
      source: { label: "Bergström et al., Nature, 2022", url: "https://doi.org/10.1038/s41586-022-04824-9" },
    },
  },
  atlasNote: [
    ["What age means", "We count from when that type of dog existed, not from when the breed entered the registers. A type is a set of dogs with the same work and a similar shape, such as flock guardians. The age starts from the oldest document we found, so it is nearly always a minimum: the type may be older."],
    ["Documented late does not mean recent", "In central Africa the Basenji is described only from 1617, but its genetic branch has been separate from the others for far longer. A light that rises and fades marks breeds like it. It does not reach a date, because estimates from DNA are very uncertain and do not say when that type of dog appeared."],
    ["And recent breeds", "Breeds made by planned crosses, rebuilt, or born on another continent count from the year they were made. The dates of registers such as ENCI and FCI appear in the profile but do not decide the height."],
    ["Why the scale is compressed", "If every year took the same space, the German Shepherd (127 years) and the Italian guardians (at least 2,060) would be squashed at the bottom, far below the wolves. So each equal step in height multiplies the years by the same number."],
    ["Ancient does not mean pure", "That today’s breeds descend from ancient dogs without a break is hardly ever proven. The profile says when there is evidence and when there is none."],
    ["The golden outlines", "They are the ancient types. Choosing one shows dotted lines to the breeds that may descend from it. The width is an estimate: that of today’s village dogs, which mate freely."],
    ["Wolves", "Nearly all stand at about 25,000 years, when today’s wolves began to separate from each other. The species is far older. The Indian and Himalayan wolves are even older branches, drawn at the same height for simplicity."],
    ["How the map is made", "We compared the DNA of each breed with that of all the others and placed the most similar ones close together. A flat map, however, cannot respect every kinship at once. The Italian guardians, for example, resemble both the dogs of the Middle East and the German Shepherd, and the map shows only the first tie well. Village dogs are grouped by region."],
    ["Links", "A line says that two breeds share DNA, not that one descends from the other. It is solid if our data confirm it: at least 3 dogs per breed and a likeness far above normal. It is dashed in all other cases."],
  ],
  dossier: "Profile",
  photoAlt: (name) => `Photo of an individual: ${name}`,
  photoBy: "Photo from Wikimedia Commons:",
  photoResized: "resized",
  photoNone: "No photo: we found none with a free licence and a certain breed.",
  lineageAntiquity: "Age",
  documentedSince: "Documented for",
  branch: "Genetic branch",
  branchSeparate: "very separate",
  sourceBranch: "Genetic branch",
  legendBranch: "genetic branch long separate: a light rises from the cloud and fades, because the height of the cloud only says since when the type is documented",
  internalDiversity: "Internal diversity",
  status: { measured: "measured from DNA", uncertain: "uncertain: few samples", estimate: "estimate, not measured" },
  samples: (n) => `${n} ${n === 1 ? "animal" : "animals"} analysed`,
  links: "Links",
  noLinks: "No links in the catalogue.",
  hiddenGroup: "hidden group",
  linkStatus: { measured: "confirmed", published: "from a study", estimate: "not confirmed" },
  frameLinks: "Frame the links",
  comparedWith: (name) => `Compared with ${name}`,
  planeDistance: "Distance on the plane",
  geneticDistance: "Genetic distance",
  geneticNote: "The lower the number, the more similar the DNA. About 0.31 means no particular kinship.",
  fieldIndex: "Field index",
  antiquityGap: "Ratio of the ages",
  diversityGap: "Diversity gap",
  nearestPlane: "Nearest on the plane",
  nearestGenetic: "The five most similar in DNA",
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
  ageKind: { founding: "year it was created", type: "age of the dog type", lineage: "estimate from DNA", assumed: "assumption, age not documented" },
  relatives: "Relatives in the DNA",
  documented: "Documented",
  fromDna: "From DNA",
  hypothesis: "Hypothesis",
  sourceAbout: "What dog it is",
  sourceAge: "Age",
  sourceDna: "DNA",
  glossaryTitle: "Technical words in brief",
  glossary: [
    ["Type of dog and breed", "A type is a set of dogs with the same work and a similar shape, even without a pedigree. A breed has a standard and a register, and is almost always younger than the type."],
    ["Relatives in the DNA", "Two breeds are relatives if their DNA is more alike than that of any two breeds. It means shared ancestors, not that one descends from the other."],
    ["Internal diversity", "How much genes vary among dogs of the same breed. The number is heterozygosity: how often the two copies of a stretch of DNA, one from the father and one from the mother, differ. The higher it is, the more diverse the breed."],
    ["Inbreeding (F)", "How related a dog’s parents are. Zero means not at all, 0.25 is the value expected for puppies of two siblings."],
    ["Bottleneck", "A time when very few dogs were left. All later ones descend from them, and the lost diversity does not come back by itself."],
    ["Documented and hypothesis", "Documented: a text, a find or a study says so. Hypothesis: it is plausible, but nobody has proven it."],
  ],
};

export const DICTIONARIES: Record<Lang, Dictionary> = { it, en };

/** Le parole calcolate in breeds.ts (distanceWord). */
const WORDS_EN: Record<string, string> = {
  affine: "very close",
  vicina: "close",
  media: "medium",
  lontana: "distant",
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
