import { create } from "zustand";
import { BREEDS, CLADES, INSIGHTS, type Breed, type CladeId } from "@/data/breeds";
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
  antiquity: "Età minima",
  distanceIntro: "Ogni nube è una razza. Se due nubi sono vicine, di solito quei cani hanno un DNA simile, cioè antenati in comune.",
  diversityIntro:
    "Una nube larga è una razza varia, con cani molto diversi tra loro nel DNA. Una nube piccola è una razza in cui i cani si somigliano molto, spesso perché gli antenati sono stati pochi.",
  antiquityIntro:
    "L’altezza dice da quando sappiamo che quel tipo di cane esisteva, non quando è nato. La luce che sale da una nube vuol dire questo: l’inizio è più indietro. In basso, senza luce, ci sono le razze create da poco; in cima i lupi e l’antenato che hanno in comune con il cane. Ogni tacca vale circa tre volte quella sotto.",
  introDraft:
    "Versione provvisoria. Le posizioni nel piano e l’antichità sono stime inserite a mano, non calcolate da dati genetici. La diversità deriva da un valore misurato, la consanguineità F di Talenti et al. (Ecology and Evolution, 2018), solo per 22 razze italiane; per le altre è una stima. Studi di riferimento: Parker et al. (Cell Reports, 2017), Talenti et al. (2018), Bergström et al. (Nature, 2022; Science, 2020), Wang et al. (2016) e Shannon et al. (PNAS, 2015).",
  introCounts: (measured: number, uncertain: number, estimate: number) =>
    `Non tutto è misurato allo stesso modo. La posizione viene dal DNA per ${measured} voci, è incerta per ${uncertain} (meno di 3 animali analizzati) ed è una stima per ${estimate}. L’altezza viene dalla prima testimonianza storica, dal DNA o dall’anno di creazione. Ogni scheda tiene separate la prima testimonianza, l’origine e la nascita della razza moderna.`,
  planeLimits:
    "La mappa è affidabile soprattutto da vicino, ma non è perfetta: mostra vicine circa metà delle 10 voci più simili a ciascuna. La distanza tra due nubi lontane dice poco. Per confrontare due razze guarda la distanza genetica nella scheda.",
  introTotal: (breeds: number, particles: string) => `${breeds} voci, ${particles} particelle.`,
  sources: "Fonti",
  madeBy: "Un progetto di",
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
  findBreed: "Trova una razza",
  find: "Cerca",
  clearSearch: "Cancella la ricerca",
  howToRead: "Come si legge la mappa",
  startFrom: "Curiosità da cui partire",
  adjustView: "Regola la vista",
  chosenGroups: (n: number) => `${n} ${n === 1 ? "scelto" : "scelti"}`,
  plane: "Piano",
  radius: "Raggio",
  height: "Quota",
  planeLegend: "distanza genetica, per ora stimata",
  radiusLegend: "diversità interna, misurata solo per 22 razze italiane",
  planeLegendData: "vicine = DNA simile",
  radiusLegendData: "largo = razza varia, stretto = cani molto simili tra loro",
  heightLegend: "da quando sappiamo che esisteva",
  antiquityScale: "Scala del tempo (altezza)",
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
  groupsTitle: "Gruppi di razze",
  all: "Tutti",
  dimOthers: "Mostra gli altri attenuati",
  frame: "Inquadra",
  search: "Nome della razza o del gruppo",
  breedCount: (n: number) => `${n} ${n === 1 ? "voce" : "voci"}`,
  sort: "Ordina",
  sortName: "Nome",
  noResults: "Nessuna razza trovata. Prova con un altro nome, con il paese o con il gruppo.",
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
    ["Tre date diverse", "Prima testimonianza: il documento o il reperto più vecchio che abbiamo trovato. Dice che quel tipo di cane esisteva già, non che è nato allora. Origine: quando è comparso. Quasi sempre non si sa; se uno studio la stima, la scheda lo riporta. Razza moderna: quando sono arrivati lo standard o il club."],
    ["Che cosa mostra l’altezza", "La prima testimonianza del tipo, cioè dei cani con lo stesso lavoro e una forma simile, come i guardiani del gregge. Una luce sale dalla nube e sfuma: l’inizio è più indietro, non sappiamo quanto. La luce è lunga uguale per tutti, perché non indica una data."],
    ["E le razze recenti", "Le razze create con incroci voluti, ricostruite o nate in un altro continente contano dall’anno di creazione, e non hanno la luce. I registri non contano: dicono quando una razza è stata iscritta, non da quando esiste né di chi è parente."],
    ["Perché la scala è compressa", "Se ogni anno avesse lo stesso spazio, il Pastore tedesco (127 anni) e i guardiani italiani (già presenti 2.060 anni fa) sarebbero schiacciati in basso, sotto i lupi. Per questo ogni salto uguale in altezza moltiplica gli anni per lo stesso numero."],
    ["Antico non vuol dire puro", "Che le razze di oggi discendano senza interruzioni dai cani antichi non è quasi mai dimostrato. Quando c’è una prova, o quando manca, la scheda lo dice."],
    ["Le sagome dorate", "Sono i tipi antichi. Scegliendone uno compaiono linee a puntini verso le razze che possono discenderne. La larghezza è una stima: quella dei cani di villaggio di oggi, che si accoppiano liberamente."],
    ["I lupi", "I lupi del Nord stanno a circa 25.000 anni, quando hanno cominciato a separarsi tra loro. I lupi indiano e himalayano (oltre 100.000 anni) e quello orientale (circa 67.000, stima molto incerta) si sono staccati prima, e per questo stanno più in alto anche dell’antenato di cane e lupo. La specie è più antica ancora."],
    ["Come nasce la mappa", "Abbiamo confrontato il DNA di ogni razza con quello di tutte le altre e messo vicine quelle più simili. Una mappa piatta però non può rispettare tutte le parentele insieme. I guardiani italiani, per esempio, somigliano sia ai cani del Medio Oriente sia al Pastore tedesco, e la mappa mostra bene solo il primo legame. I cani di villaggio sono raggruppati per regione."],
    ["I legami", "Una linea dice che due razze hanno DNA in comune, non che una discende dall’altra. È piena se i nostri dati la confermano: almeno 3 cani per razza e una somiglianza molto sopra il normale. È tratteggiata negli altri casi."],
  ] as readonly (readonly [string, string])[],
  dossier: "Scheda",
  photoAlt: (name: string) => `Foto di un esemplare: ${name}`,
  photoBy: "Foto da Wikimedia Commons:",
  photoResized: "ridotta",
  photoNone: "Nessuna foto: non ne abbiamo trovata una con licenza libera e razza certa.",
  lineageAntiquity: "Età",
  existedAlready: "Esisteva già",
  firstEvidence: "Prima testimonianza",
  start: "Origine",
  modernBreed: "Razza moderna",
  legendEarlier: "luce che sale: questo tipo di cane esisteva già, l’inizio è più indietro",
  internalDiversity: "Diversità interna",
  status: { measured: "misurato dal DNA", uncertain: "incerto: pochi campioni", estimate: "stima, non misurato" },
  samples: (n: number) => `${n} ${n === 1 ? "animale analizzato" : "animali analizzati"}`,
  links: "Legami disegnati",
  noLinks: "Nessun legame in catalogo.",
  hiddenGroup: "gruppo nascosto",
  linkStatus: { measured: "confermato", published: "da uno studio", estimate: "non confermato" },
  frameLinks: "Inquadra i legami",
  comparedWith: (name: string) => `Rispetto a ${name}`,
  planeDistance: "Distanza nel piano",
  geneticDistance: "Distanza genetica",
  geneticNote: "Il numero è la distanza genetica: più è basso, più il DNA è simile. Circa 0,31 vuol dire nessuna parentela particolare.",
  kinship: { close: "parente stretto", relative: "parente", light: "legame leggero", none: "nessuna parentela particolare" },
  onMap: (units: string, closeness: string, share: string) => `${units} · ${closeness} (${share} su 100)`,
  diversityWords: ["molto poco varia", "poco varia", "nella media", "varia", "molto varia"] as readonly string[],
  diversityOf: (value: string) => `diversità ${value}`,
  moreDiverse: (value: string, name: string) => `${value} · più varia: ${name}`,
  scaleWord: { off: "azzerata", less: "ridotta", normal: "normale", more: "ampliata" },
  antiquityGap: "Rapporto fra le età minime",
  diversityGap: "Divario di diversità",
  nearestPlane: "Più vicine nel piano",
  nearestGenetic: "Le cinque più simili nel DNA",
  deselect: "Deseleziona",
  heightNote: (height: string, age: string) =>
    `Altezza sulla mappa: ${height} (${age}).`,
  compareHint: "Con il mouse, passa su un’altra razza per confrontarla con questa.",
  up: "Sale",
  down: "Scende",
  fast: "Rapido",
  flightStick: "Direzione di volo",
  years: (n: number) => `${n.toLocaleString("it-IT")} anni`,
  about: (text: string) => `circa ${text}`,
  yearsAgo: (text: string) => `${text} fa`,
  already: (text: string) => `Esisteva già ${text} fa`,
  between: (low: string, high: string) => `tra ${low} e ${high}`,
  ageTimes: (n: string) => `${n} volte`,
  ageSame: "circa uguali",
  ageKind: { founding: "anno di creazione", type: "prima testimonianza, non l’inizio", lineage: "stima dal DNA", assumed: "ipotesi, età non documentata" },
  relatives: "Parenti nel DNA",
  documented: "Documentato",
  fromDna: "Dal DNA",
  hypothesis: "Ipotesi",
  sourceAbout: "Che cane è",
  sourceAge: "Prima testimonianza o età",
  sourceDna: "DNA",
  glossaryTitle: "Parole tecniche in breve",
  glossary: [
    ["Tipo di cane e razza", "Il tipo sono cani con lo stesso lavoro e una forma simile, anche senza pedigree. La razza è allevata a parte, secondo uno standard, e quasi sempre è più giovane del tipo."],
    ["Parenti nel DNA", "Due razze sono parenti se nel DNA si somigliano più di due razze qualsiasi. Vuol dire antenati in comune, non che una discende dall’altra."],
    ["Diversità interna", "Quanto variano i geni tra i cani della stessa razza. Il numero è l’eterozigosi: quante volte le due copie di un tratto di DNA, una dal padre e una dalla madre, sono diverse. Più è alto, più la razza è varia."],
    ["Consanguineità (F)", "Quanto sono imparentati i genitori di un cane. Zero vuol dire per niente, 0,25 è il valore atteso per i cuccioli di due fratelli."],
    ["Collo di bottiglia", "Un momento in cui sono rimasti pochissimi cani. Tutti i successivi discendono da loro, e la diversità persa non torna da sola."],
    ["Prima testimonianza, origine, razza moderna", "La prima testimonianza è il testo, l’immagine o il reperto più vecchio che abbiamo trovato: quel tipo di cane c’era già. L’origine è quando è comparso, e quasi sempre non si conosce. La razza moderna nasce con lo standard o il club."],
    ["Documentato, confermato, ipotesi", "Documentato: lo dice un testo, un reperto o uno studio. Confermato, per un legame: lo mostra il nostro DNA, con almeno 3 cani per razza e una somiglianza molto sopra il normale. Ipotesi: è plausibile, ma nessuno l’ha dimostrato."],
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
  antiquity: "Minimum age",
  distanceIntro: "Each cloud is a breed. If two clouds are close, those dogs usually have similar DNA, that is, ancestors in common.",
  diversityIntro: "A wide cloud is a diverse breed, with dogs that differ a lot in their DNA. A small cloud is a breed whose dogs are much alike, often because they had few ancestors.",
  antiquityIntro:
    "Height tells since when we know that this type of dog existed, not when it began. That is what the light rising from a cloud means: the beginning lies further back. At the bottom, without a light, are newly made breeds; at the top the wolves and the ancestor they share with dogs. Each tick is about three times the one below.",
  introDraft:
    "Provisional version. Positions on the plane and antiquity are estimates entered by hand, not computed from genetic data. Diversity derives from a measured value, the inbreeding coefficient F of Talenti et al. (Ecology and Evolution, 2018), for only 22 Italian breeds; for the others it is an estimate. Reference studies: Parker et al. (Cell Reports, 2017), Talenti et al. (2018), Bergström et al. (Nature, 2022; Science, 2020), Wang et al. (2016) and Shannon et al. (PNAS, 2015).",
  introCounts: (measured, uncertain, estimate) =>
    `Not everything is measured in the same way. The position comes from DNA for ${measured} entries, is uncertain for ${uncertain} (fewer than 3 animals analysed) and is an estimate for ${estimate}. The height comes from the first historical evidence, from DNA or from the year a breed was made. Each profile keeps the first evidence, the origin and the birth of the modern breed apart.`,
  planeLimits:
    "The map is reliable mainly at close range, but it is not perfect: it keeps close about half of the 10 entries most similar to each one. The distance between two far clouds says little. To compare two breeds, look at the genetic distance in the profile.",
  introTotal: (breeds, particles) => `${breeds} entries, ${particles} particles.`,
  sources: "Sources",
  madeBy: "A project by",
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
  findBreed: "Find a breed",
  find: "Search",
  clearSearch: "Clear the search",
  howToRead: "How to read the map",
  startFrom: "Curiosities to start from",
  adjustView: "Adjust the view",
  chosenGroups: (n) => `${n} chosen`,
  plane: "Plane",
  radius: "Radius",
  height: "Height",
  planeLegend: "genetic distance, estimated for now",
  radiusLegend: "internal diversity, measured for only 22 Italian breeds",
  planeLegendData: "close = similar DNA",
  radiusLegendData: "wide = diverse breed, narrow = dogs much alike",
  heightLegend: "since when we know it existed",
  antiquityScale: "Time scale (height)",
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
  groupsTitle: "Groups of breeds",
  all: "All",
  dimOthers: "Show the others dimmed",
  frame: "Frame",
  search: "Name of the breed or group",
  breedCount: (n) => `${n} ${n === 1 ? "entry" : "entries"}`,
  sort: "Sort",
  sortName: "Name",
  noResults: "No breed found. Try another name, the country or the group.",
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
    ["Three different dates", "First evidence: the oldest document or find we located. It says that this type of dog already existed, not that it began then. Origin: when it appeared. This is nearly always unknown; where a study estimates it, the profile reports it. Modern breed: when the standard or the club came."],
    ["What height shows", "The first evidence of the type, that is, of dogs with the same work and a similar shape, such as flock guardians. A light rises from the cloud and fades: the beginning lies further back, we do not know how far. The light has the same length for all, because it does not mark a date."],
    ["And recent breeds", "Breeds made by planned crosses, rebuilt, or born on another continent count from the year they were made, and have no light. Registers do not count: they say when a breed was entered, not since when it exists or whose relative it is."],
    ["Why the scale is compressed", "If every year took the same space, the German Shepherd (127 years) and the Italian guardians (already there 2,060 years ago) would be squashed at the bottom, far below the wolves. So each equal step in height multiplies the years by the same number."],
    ["Ancient does not mean pure", "That today’s breeds descend from ancient dogs without a break is hardly ever proven. The profile says when there is evidence and when there is none."],
    ["The golden outlines", "They are the ancient types. Choosing one shows dotted lines to the breeds that may descend from it. The width is an estimate: that of today’s village dogs, which mate freely."],
    ["Wolves", "Northern wolves stand at about 25,000 years, when they began to separate from each other. The Indian and Himalayan wolves (over 100,000 years) and the eastern wolf (about 67,000, a very uncertain estimate) split off earlier, so they stand even above the ancestor of dogs and wolves. The species is older still."],
    ["How the map is made", "We compared the DNA of each breed with that of all the others and placed the most similar ones close together. A flat map, however, cannot respect every kinship at once. The Italian guardians, for example, resemble both the dogs of the Middle East and the German Shepherd, and the map shows only the first tie well. Village dogs are grouped by region."],
    ["Links", "A line says that two breeds share DNA, not that one descends from the other. It is solid if our data confirm it: at least 3 dogs per breed and a likeness far above normal. It is dashed in all other cases."],
  ],
  dossier: "Profile",
  photoAlt: (name) => `Photo of an individual: ${name}`,
  photoBy: "Photo from Wikimedia Commons:",
  photoResized: "resized",
  photoNone: "No photo: we found none with a free licence and a certain breed.",
  lineageAntiquity: "Age",
  existedAlready: "Already existed",
  firstEvidence: "First evidence",
  start: "Origin",
  modernBreed: "Modern breed",
  legendEarlier: "rising light: this type of dog already existed, its beginning lies further back",
  internalDiversity: "Internal diversity",
  status: { measured: "measured from DNA", uncertain: "uncertain: few samples", estimate: "estimate, not measured" },
  samples: (n) => `${n} ${n === 1 ? "animal" : "animals"} analysed`,
  links: "Links drawn",
  noLinks: "No links in the catalogue.",
  hiddenGroup: "hidden group",
  linkStatus: { measured: "confirmed", published: "from a study", estimate: "not confirmed" },
  frameLinks: "Frame the links",
  comparedWith: (name) => `Compared with ${name}`,
  planeDistance: "Distance on the plane",
  geneticDistance: "Genetic distance",
  geneticNote: "The number is the genetic distance: the lower it is, the more similar the DNA. About 0.31 means no particular kinship.",
  kinship: { close: "close relative", relative: "relative", light: "light tie", none: "no particular kinship" },
  onMap: (units, closeness, share) => `${units} · ${closeness} (${share} out of 100)`,
  diversityWords: ["very little diversity", "little diversity", "average", "diverse", "very diverse"],
  diversityOf: (value) => `diversity ${value}`,
  moreDiverse: (value, name) => `${value} · more diverse: ${name}`,
  scaleWord: { off: "set to zero", less: "reduced", normal: "normal", more: "enlarged" },
  antiquityGap: "Ratio of the minimum ages",
  diversityGap: "Diversity gap",
  nearestPlane: "Nearest on the plane",
  nearestGenetic: "The five most similar in DNA",
  deselect: "Deselect",
  heightNote: (height, age) => `Height on the map: ${height} (${age}).`,
  compareHint: "With the mouse, hover over another breed to compare it with this one.",
  up: "Up",
  down: "Down",
  fast: "Fast",
  flightStick: "Flight direction",
  years: (n) => `${n.toLocaleString("en-GB")} years`,
  about: (text) => `about ${text}`,
  yearsAgo: (text) => `${text} ago`,
  already: (text) => `Already existed ${text} ago`,
  between: (low, high) => `between ${low} and ${high}`,
  ageTimes: (n) => `${n} times`,
  ageSame: "about the same",
  ageKind: { founding: "year it was created", type: "first evidence, not the beginning", lineage: "estimate from DNA", assumed: "assumption, age not documented" },
  relatives: "Relatives in the DNA",
  documented: "Documented",
  fromDna: "From DNA",
  hypothesis: "Hypothesis",
  sourceAbout: "What dog it is",
  sourceAge: "First evidence or age",
  sourceDna: "DNA",
  glossaryTitle: "Technical words in brief",
  glossary: [
    ["Type of dog and breed", "A type is a set of dogs with the same work and a similar shape, even without a pedigree. A breed is bred apart, to a standard, and is almost always younger than the type."],
    ["Relatives in the DNA", "Two breeds are relatives if their DNA is more alike than that of any two breeds. It means shared ancestors, not that one descends from the other."],
    ["Internal diversity", "How much genes vary among dogs of the same breed. The number is heterozygosity: how often the two copies of a stretch of DNA, one from the father and one from the mother, differ. The higher it is, the more diverse the breed."],
    ["Inbreeding (F)", "How related a dog’s parents are. Zero means not at all, 0.25 is the value expected for puppies of two siblings."],
    ["Bottleneck", "A time when very few dogs were left. All later ones descend from them, and the lost diversity does not come back by itself."],
    ["First evidence, origin, modern breed", "The first evidence is the oldest text, image or find we located: that type of dog was already there. The origin is when it appeared, and it is nearly always unknown. The modern breed begins with the standard or the club."],
    ["Documented, confirmed, hypothesis", "Documented: a text, a find or a study says so. Confirmed, for a link: our DNA data show it, with at least 3 dogs per breed and a likeness far above normal. Hypothesis: it is plausible, but nobody has proven it."],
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

/** La prima fonte di un tipo dice solo che esisteva già; un anno documentato dà un’età esatta; negli altri casi "circa". */
export function ageText(breed: Breed, t: Dictionary): string {
  const text = t.years(shownAge(breed));
  return isExact(breed) ? text : isMinimum(breed) ? t.already(text) : t.about(text);
}

/** Quanti anni fa è la prima testimonianza, per la scheda. */
export function firstSeen(breed: Breed, t: Dictionary): string {
  return t.yearsAgo(t.years(shownAge(breed)));
}

/** La stessa età in breve, per gli elenchi. */
export function ageShort(breed: Breed, t: Dictionary): string {
  return `${isExact(breed) ? "" : isMinimum(breed) ? "≥" : "~"}${t.years(shownAge(breed))}`;
}

/** Decimali con la virgola o il punto, secondo la lingua. */
export function decimal(value: number, digits: number, t: Dictionary): string {
  return value.toLocaleString(t.locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

const DIVERSITIES = BREEDS.map(({ diversity }) => diversity).sort((a, b) => a - b);

/** La parola viene dal confronto con tutte le voci, divise in cinque parti uguali. */
export function diversityWord(diversity: number, t: Dictionary): string {
  const below = DIVERSITIES.filter((value) => value < diversity).length;
  return t.diversityWords[Math.min(4, Math.floor((below / DIVERSITIES.length) * 5))]!;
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
