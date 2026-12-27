import { AGE_TYPES, BREED_INDEX } from "@/data/breeds";

/**
 * Tipi antichi di cane, disegnati come sagome: solo i meglio documentati, e solo con le razze
 * della stessa regione e dello stesso lavoro. La discendenza si basa sulle fonti storiche, non sul
 * nostro DNA. Per aggiungerne uno servono una fonte che lo descriva e la sua riga in analysis/types.tsv.
 */
/** Colore delle sagome e delle linee di discendenza. */
export const DESCENT_COLOR = "#e8b64c";

type Text = { name: string; when: string; notes: readonly string[]; source: { label: string; url: string } };

export type AncientType = {
  id: string;
  /** Età minima e massima, in anni: la prima descrizione e il limite in analysis/types.tsv. */
  youngest: number;
  oldest: number;
  breeds: readonly string[];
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
