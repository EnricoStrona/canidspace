import { AGE_TYPES, BREED_INDEX } from "@/data/breeds";

/**
 * Tipi antichi di cane, disegnati come sagome: solo i meglio documentati, e solo con le razze
 * della stessa regione e dello stesso lavoro. La discendenza si basa sulle fonti storiche o su studi
 * pubblicati, non sul nostro DNA: la nota di ogni tipo dice su che cosa. Per aggiungerne uno serve una
 * fonte che lo descriva.
 */
/** Colore delle sagome e delle linee di discendenza. */
export const DESCENT_COLOR = "#e8b64c";

type Text = { name: string; when: string; notes: readonly string[]; source: { label: string; url: string } };

export type AncientType = {
  id: string;
  /** Età minima e massima, in anni: la prima testimonianza e il limite più antico. */
  youngest: number;
  oldest: number;
  breeds: readonly string[];
  /** Spostamento sul piano, dove due sagome si coprirebbero. */
  aside?: readonly [number, number];
  note: { it: Text; en: Text };
};

const NOW = 2026;
/** Fra 1 a.C. e 1 d.C. non c'è l'anno zero. */
const span = (type: string) => {
  const { year, oldest } = AGE_TYPES[type]!;
  return { youngest: NOW - year - (year < 0 ? 1 : 0), oldest };
};

const BASIS = {
  it: "Le linee verso le razze di oggi si basano sulle fonti storiche: stesso lavoro e stessa regione. Che la discendenza sia continua è plausibile, ma non abbiamo trovato uno studio del DNA che la dati.",
  en: "The lines to living breeds rest on historical sources: same work and same region. Unbroken descent is plausible, but we found no DNA study that dates it.",
};
const SPAN = {
  it: "La base della sagoma è la prima descrizione trovata, la cima un limite stimato da noi. La posizione sul piano è quella delle razze derivate.",
  en: "The base of the outline is the first description found, the top a limit we estimated. Its place on the plane is that of the derived breeds.",
};

export const ANCIENT_TYPES: readonly AncientType[] = [
  {
    id: "white-guardians",
    ...span("guardian-italy"),
    breeds: ["maremma", "mastino-abruzzese", "pastore-sila", "mannara"],
    note: {
      it: {
        name: "Cani bianchi da gregge",
        when: "Italia romana. Descritti da Varrone nel 37 a.C.",
        notes: ["Per il gregge Varrone consiglia cani di buona taglia e di preferenza bianchi, così al buio si riconoscono meglio. Un secolo dopo Columella ripete il consiglio: così non si confondono con i lupi.", BASIS.it, SPAN.it],
        source: { label: "Varrone, De re rustica II, 9", url: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Varro/De_Re_Rustica/2*.html" },
      },
      en: {
        name: "White flock guardians",
        when: "Roman Italy. Described by Varro in 37 BC.",
        notes: ["For the flock Varro recommends dogs of good size, preferably white, so that they are easier to recognise in the dark. A century later Columella repeats the advice: so that they are not mistaken for wolves.", BASIS.en, SPAN.en],
        source: { label: "Varro, De re rustica II, 9", url: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Varro/De_Re_Rustica/2*.html" },
      },
    },
  },
  {
    id: "eastern-sighthounds",
    ...span("sighthound-east"),
    breeds: ["saluki", "sloughi", "afghan", "tazi"],
    note: {
      it: {
        name: "Levrieri d’Oriente",
        when: "Siria ed Egitto. Da circa il 2000 a.C.",
        notes: ["Cani snelli da corsa compaiono in uno scheletro di Tell Brak, in Siria, e nelle tombe egizie. Le due testimonianze sono citate da Wikipedia: non abbiamo letto gli originali.", BASIS.it, SPAN.it],
        source: { label: "Clutton-Brock 1989 e Allsen 2006, in Wikipedia", url: "https://en.wikipedia.org/wiki/Saluki" },
      },
      en: {
        name: "Eastern sighthounds",
        when: "Syria and Egypt. From about 2000 BC.",
        notes: ["Slender running dogs appear in a skeleton from Tell Brak, Syria, and in Egyptian tombs. Both are cited by Wikipedia: we have not read the originals.", BASIS.en, SPAN.en],
        source: { label: "Clutton-Brock 1989 and Allsen 2006, in Wikipedia", url: "https://en.wikipedia.org/wiki/Saluki" },
      },
    },
  },
  {
    id: "vertragus",
    ...span("sighthound-europe"),
    breeds: ["greyhound", "galgo", "deerhound", "wolfhound"],
    note: {
      it: {
        name: "Vertragus, levriero dei Celti",
        when: "Europa celtica. Descritto da Arriano verso il 150 d.C.",
        notes: ["Arriano lo descrive come un cane velocissimo che insegue la lepre a vista. L’Irish Wolfhound di oggi è stato ricostruito nell’Ottocento, in gran parte dal Deerhound.", BASIS.it, SPAN.it],
        source: { label: "Arriano, Cinegetico", url: "https://gutenberg.org/ebooks/78013" },
      },
      en: {
        name: "Vertragus, the Celtic greyhound",
        when: "Celtic Europe. Described by Arrian about AD 150.",
        notes: ["Arrian describes a very fast dog that courses hares by sight. Today’s Irish Wolfhound was rebuilt in the 19th century, largely from the Deerhound.", BASIS.en, SPAN.en],
        source: { label: "Arrian, On Coursing", url: "https://gutenberg.org/ebooks/78013" },
      },
    },
  },
  {
    id: "mesopotamian-shepherds",
    // Tavolette paleobabilonesi, 1900–1600 a.C.: si usa il 1750. Il limite è quello dei cani da gregge.
    youngest: 3775,
    oldest: 6000,
    breeds: ["kangal", "anatolian", "akbash", "kars"],
    aside: [-8, 0],
    note: {
      it: {
        name: "Cani dei pastori mesopotamici",
        when: "Mesopotamia. In tavolette del 1900–1600 a.C.",
        notes: [
          "Nel poema sumero «Il sogno di Dumuzi» il pastore ha un cane nero, «il tuo cane da pastore». Il testo non dice se guidava il gregge o lo difendeva. Nel 1570 John Caius scrive che in Siria le pecore seguivano il pastore, senza bisogno di un cane che le guidasse.",
          "Le linee portano ai cani dei pastori della vicina Anatolia, che oggi sono guardiani. È il collegamento più debole: stesso mestiere e regione vicina, senza una prova del DNA.",
          SPAN.it,
        ],
        source: { label: "Il sogno di Dumuzi, ETCSL, Università di Oxford", url: "https://etcsl.orinst.ox.ac.uk/section1/tr143.htm" },
      },
      en: {
        name: "Mesopotamian shepherds’ dogs",
        when: "Mesopotamia. On tablets of 1900–1600 BC.",
        notes: [
          "In the Sumerian poem “Dumuzid’s dream” the shepherd has a black dog, “your shepherd dog”. The text does not say whether it drove the flock or defended it. In 1570 John Caius wrote that in Syria the sheep followed the shepherd, with no need of a dog to drive them.",
          "The lines lead to the shepherds’ dogs of nearby Anatolia, which today are guardians. This is the weakest connection: same trade and a nearby region, with no DNA evidence.",
          SPAN.en,
        ],
        source: { label: "Dumuzid’s dream, ETCSL, University of Oxford", url: "https://etcsl.orinst.ox.ac.uk/section1/tr143.htm" },
      },
    },
  },
  {
    id: "british-herders",
    ...span("shepherd-britain"),
    breeds: ["border-collie", "rough-collie", "bobtail", "cardigan", "pembroke"],
    note: {
      it: {
        name: "Cani da conduzione britannici",
        when: "Galles e Inghilterra. In un manoscritto del 1285 circa.",
        notes: [
          "Le leggi medievali gallesi danno al cane da pastore il valore di un bue, se «precede il bestiame al mattino e ne custodisce la coda la sera». Nel 1570 John Caius descrive il cane inglese che muove le pecore al fischio del pastore.",
          "Le linee si basano su queste fonti. Anche uno studio del DNA indica che le razze da conduzione britanniche vengono da una stessa popolazione di cani da lavoro, prima dell’epoca vittoriana (Barrios et al., 2022).",
          "La base della sagoma è il manoscritto; la cima è la metà del X secolo, quando secondo la tradizione le leggi furono raccolte.",
        ],
        source: { label: "Harleian MS 4353, in Wade-Evans, Welsh Medieval Law, 1909", url: "https://archive.org/details/welshmedievallaw00howeuoft" },
      },
      en: {
        name: "British herding dogs",
        when: "Wales and England. In a manuscript of about 1285.",
        notes: [
          "Medieval Welsh law gives the shepherd dog the value of a steer, if it “goes before the cattle in the morning and guards the hindmost at the close of day”. In 1570 John Caius describes the English dog that moves the sheep at the shepherd’s whistle.",
          "The lines rest on these sources. A DNA study also indicates that British herding breeds come from one population of working dogs, before the Victorian age (Barrios et al., 2022).",
          "The base of the outline is the manuscript; the top is the mid-10th century, when by tradition the laws were collected.",
        ],
        source: { label: "Harleian MS 4353, in Wade-Evans, Welsh Medieval Law, 1909", url: "https://archive.org/details/welshmedievallaw00howeuoft" },
      },
    },
  },
  {
    id: "european-herders",
    ...span("shepherd-europe"),
    breeds: ["bergamasco", "briard", "beauceron", "berger-picard"],
    note: {
      it: {
        name: "Cani da conduzione europei",
        when: "Alpi e Francia. Descritti nel 1781 e nel 1782.",
        notes: [
          "Albertini descrive sullo Spluga grandi cani a pelo lungo che difendono e guidano le greggi. L’anno dopo Daubenton spiega ai pastori francesi come addestrare i cani a condurre le pecore. Li conosciamo attraverso Wikipedia e una traduzione inglese.",
          "Cani da pastore sul continente ci sono da molto prima, ma le fonti più antiche che abbiamo letto parlano di difesa dai lupi. Le linee si basano su lavoro e regione, non su una prova del DNA.",
          "La base della sagoma è il 1781; la cima è il 1305 circa, quando il bolognese Pietro de’ Crescenzi descrive il cane da pastore (Krause et al., 2023).",
        ],
        source: { label: "Albertini 1781, in Wikipedia", url: "https://en.wikipedia.org/wiki/Bergamasco_Shepherd" },
      },
      en: {
        name: "Continental herding dogs",
        when: "Alps and France. Described in 1781 and 1782.",
        notes: [
          "Albertini describes large long-haired dogs guarding and driving flocks on the Splügen. A year later Daubenton explains to French shepherds how to train dogs to drive sheep. We know them through Wikipedia and an English translation.",
          "Shepherds’ dogs on the continent are much older, but the earlier sources we read speak of defence against wolves. The lines rest on work and region, not on DNA evidence.",
          "The base of the outline is 1781; the top is about 1305, when Petrus de Crescentiis of Bologna describes the shepherd’s dog (Krause et al., 2023).",
        ],
        source: { label: "Albertini 1781, in Wikipedia", url: "https://en.wikipedia.org/wiki/Bergamasco_Shepherd" },
      },
    },
  },
  {
    id: "native-american-dogs",
    youngest: 9900,
    oldest: 14600,
    breeds: ["chihuahua", "xolo", "peruvian"],
    note: {
      it: {
        name: "Cani dei nativi americani",
        when: "Americhe. I resti più antichi confermati hanno circa 9.900 anni.",
        notes: [
          "Arrivarono dalla Siberia insieme alle persone. Dopo l’arrivo degli europei scomparvero quasi del tutto (Ní Leathlobhair et al., 2018).",
          "Le linee si basano sul DNA materno pubblicato: in Chihuahua, Xoloitzcuintle e Cane nudo peruviano restano linee precedenti a Colombo (van Asch et al., 2013). È una traccia piccola: nel Chihuahua e nello Xoloitzcuintle vale al massimo il 3–4% circa del genoma, il resto è soprattutto europeo.",
          "La base della sagoma sono i resti di Koster, in Illinois; la cima è l’antenato comune stimato dal DNA, circa 14.600 anni fa.",
        ],
        source: { label: "Ní Leathlobhair et al., Science, 2018", url: "https://doi.org/10.1126/science.aao4776" },
      },
      en: {
        name: "Native American dogs",
        when: "Americas. The oldest confirmed remains are about 9,900 years old.",
        notes: [
          "They came from Siberia together with people. After Europeans arrived they almost completely disappeared (Ní Leathlobhair et al., 2018).",
          "The lines rest on published maternal DNA: Chihuahua, Xoloitzcuintle and Peruvian hairless dog keep pre-Columbian lineages (van Asch et al., 2013). It is a small trace: at most about 3–4% of the genome in the Chihuahua and the Xoloitzcuintle, the rest being mostly European.",
          "The base of the outline is the remains from Koster, Illinois; the top is the common ancestor estimated from DNA, about 14,600 years ago.",
        ],
        source: { label: "Ní Leathlobhair et al., Science, 2018", url: "https://doi.org/10.1126/science.aao4776" },
      },
    },
  },
];

const MEMBERS = new Map(ANCIENT_TYPES.map(({ id, breeds }) => [id, breeds.map((breed) => BREED_INDEX[breed]!)]));
const NONE: readonly number[] = [];

/** Razze derivate da un tipo antico; vuoto per gli altri antenati disegnati. */
export function descendants(id: string | null): readonly number[] {
  return (id && MEMBERS.get(id)) || NONE;
}

/** Tipo antico da cui viene una razza, se è fra quelli disegnati. */
export function ancientTypeOf(index: number | null): AncientType | undefined {
  return index == null ? undefined : ANCIENT_TYPES.find(({ id }) => MEMBERS.get(id)!.includes(index));
}
