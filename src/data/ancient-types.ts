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

/** In Europa la linea genetica delle razze si riconosce solo dal Medioevo: prima parlano le fonti storiche. */
const BASIS = {
  it: "Le linee dorate uniscono cani con lo stesso lavoro e la stessa regione: la discendenza è possibile, non dimostrata. Il DNA antico finora non basta a deciderlo: in Europa si riconoscono i precursori di alcune razze solo da circa 1.000 anni (Botigué et al., 2026).",
  en: "The golden lines join dogs with the same work and the same region: descent is possible, not proven. Ancient DNA cannot settle it so far: in Europe the precursors of some breeds can be recognised only from about 1,000 years ago (Botigué et al., 2026).",
};
const BASIS_EAST = {
  it: "Le linee dorate uniscono cani con lo stesso lavoro e la stessa regione. La discendenza è possibile, ma non abbiamo trovato uno studio del DNA che la dimostri.",
  en: "The golden lines join dogs with the same work and the same region. Descent is possible, but we found no DNA study that proves it.",
};
const SPAN = {
  it: "Come leggere la sagoma: la base è la prima testimonianza che abbiamo trovato; la cima e la larghezza sono stime nostre.",
  en: "How to read the outline: its base is the first evidence we found; its top and width are our estimates.",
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
        notes: ["Sono i cani che vivono con le pecore e le difendono, senza guidarle. Varrone li consiglia di buona taglia e di preferenza bianchi, così al buio si riconoscono meglio. Un secolo dopo Columella ripete il consiglio: così non si confondono con i lupi.", BASIS.it, SPAN.it],
        source: { label: "Varrone, De re rustica II, 9", url: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Varro/De_Re_Rustica/2*.html" },
      },
      en: {
        name: "White flock guardians",
        when: "Roman Italy. Described by Varro in 37 BC.",
        notes: ["These are the dogs that live with the sheep and defend them, without driving them. Varro recommends dogs of good size, preferably white, so that they are easier to recognise in the dark. A century later Columella repeats the advice: so that they are not mistaken for wolves.", BASIS.en, SPAN.en],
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
        when: "Siria ed Egitto. Già raffigurati verso il 2000 a.C.",
        notes: ["Cani dal corpo snello, fatti per inseguire la preda correndo e guardandola. Li mostrano uno scheletro di Tell Brak, in Siria, e le tombe egizie. Le due testimonianze sono citate da Wikipedia: non abbiamo letto gli originali. In Egitto cani da caccia snelli, i «tesem», ci sono già verso il 3000 a.C., ma con orecchie dritte e coda arricciata: un tipo diverso.", BASIS_EAST.it, SPAN.it],
        source: { label: "Clutton-Brock 1989 e Allsen 2006, in Wikipedia", url: "https://en.wikipedia.org/wiki/Saluki" },
      },
      en: {
        name: "Eastern sighthounds",
        when: "Syria and Egypt. Already depicted about 2000 BC.",
        notes: ["Slender dogs, built to chase prey by running and watching it. A skeleton from Tell Brak, Syria, and Egyptian tombs show them. Both are cited by Wikipedia: we have not read the originals. In Egypt slender hunting dogs, the “tesem”, appear already about 3000 BC, but with upright ears and a curled tail: a different type.", BASIS_EAST.en, SPAN.en],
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
        notes: ["Arriano lo descrive come un cane velocissimo che insegue la lepre a vista. L’Irish Wolfhound di oggi è stato ricostruito nell’Ottocento, in gran parte dal Deerhound.", "Un cane di Barcellona del XII o XIII secolo è geneticamente vicino al Galgo e agli altri levrieri di questo tipo (Botigué et al., 2026).", BASIS.it, SPAN.it],
        source: { label: "Arriano, Cinegetico", url: "https://gutenberg.org/ebooks/78013" },
      },
      en: {
        name: "Vertragus, the Celtic greyhound",
        when: "Celtic Europe. Described by Arrian about AD 150.",
        notes: ["Arrian describes a very fast dog that courses hares by sight. Today’s Irish Wolfhound was rebuilt in the 19th century, largely from the Deerhound.", "A 12th or 13th century dog from Barcelona is genetically close to the Galgo and to other sighthounds of this kind (Botigué et al., 2026).", BASIS.en, SPAN.en],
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
          "Sono i cani che muovono e radunano il bestiame. Le leggi medievali gallesi danno al cane da pastore il valore di un bue, se «precede il bestiame al mattino e ne custodisce la coda la sera». Nel 1570 John Caius descrive il cane inglese che muove le pecore al fischio del pastore.",
          "Le linee si basano su queste fonti. Anche uno studio del DNA indica che le razze da conduzione britanniche vengono da una stessa popolazione di cani da lavoro, prima dell’epoca vittoriana (Barrios et al., 2022).",
          "La base della sagoma è il manoscritto; la cima è la metà del X secolo, quando secondo la tradizione le leggi furono raccolte.",
        ],
        source: { label: "Harleian MS 4353, in Wade-Evans, Welsh Medieval Law, 1909", url: "https://archive.org/details/welshmedievallaw00howeuoft" },
      },
      en: {
        name: "British herding dogs",
        when: "Wales and England. In a manuscript of about 1285.",
        notes: [
          "These are the dogs that move and gather livestock. Medieval Welsh law gives the shepherd dog the value of a steer, if it “goes before the cattle in the morning and guards the hindmost at the close of day”. In 1570 John Caius describes the English dog that moves the sheep at the shepherd’s whistle.",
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
    breeds: ["briard", "beauceron", "berger-picard", "bergamasco"],
    note: {
      it: {
        name: "Cani da pastore europei",
        when: "Francia. Descritti da Jean de Brie nel 1379.",
        notes: [
          "Il pastore Jean de Brie spiega come addestrare il cane ad «andare a fermare le pecore». In un capitolo precedente parla di un grosso mastino con il collare a punte che difende il gregge dai lupi.",
          "Condurre le pecore con il cane era forse raro sul continente: nel 1570 John Caius scrive che in Francia e nelle Fiandre le pecore seguivano il pastore. Sulle Alpi cani che guidano le greggi sono descritti nel 1781 (Albertini, in Wikipedia).",
          BASIS.it,
          SPAN.it,
        ],
        source: { label: "Jean de Brie, Le bon berger, cap. VIII e XLVII", url: "https://archive.org/details/lebonbergeroulev00brie" },
      },
      en: {
        name: "Continental shepherds’ dogs",
        when: "France. Described by Jean de Brie in 1379.",
        notes: [
          "The shepherd Jean de Brie explains how to train the dog to “go and stop the sheep”. An earlier chapter speaks of a big mastiff with a spiked collar that defends the flock from wolves.",
          "Driving sheep with a dog was perhaps rare on the continent: in 1570 John Caius wrote that in France and Flanders the sheep followed the shepherd. In the Alps, flock-driving dogs are described in 1781 (Albertini, in Wikipedia).",
          BASIS.en,
          SPAN.en,
        ],
        source: { label: "Jean de Brie, Le bon berger, ch. VIII and XLVII", url: "https://archive.org/details/lebonbergeroulev00brie" },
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
          "Le linee dorate si basano sul DNA materno: in Chihuahua, Xoloitzcuintle e Cane nudo peruviano restano linee precedenti a Colombo (van Asch et al., 2013). Il DNA materno passa solo dalla madre ai cuccioli e segue una sola linea di antenate. Nell’intero DNA la traccia è piccola: al massimo il 3–4% circa in Chihuahua e Xoloitzcuintle, il resto è soprattutto europeo.",
          "La base della sagoma sono i resti di Koster, in Illinois; la cima è l’antenato comune stimato dal DNA, circa 14.600 anni fa.",
        ],
        source: { label: "Ní Leathlobhair et al., Science, 2018", url: "https://doi.org/10.1126/science.aao4776" },
      },
      en: {
        name: "Native American dogs",
        when: "Americas. The oldest confirmed remains are about 9,900 years old.",
        notes: [
          "They came from Siberia together with people. After Europeans arrived they almost completely disappeared (Ní Leathlobhair et al., 2018).",
          "The golden lines rest on maternal DNA: Chihuahua, Xoloitzcuintle and Peruvian hairless dog keep pre-Columbian lineages (van Asch et al., 2013). Maternal DNA passes only from mother to puppies and follows a single line of ancestors. In the whole DNA the trace is small: at most about 3–4% in the Chihuahua and the Xoloitzcuintle, the rest being mostly European.",
          "The base of the outline is the remains from Koster, Illinois; the top is the common ancestor estimated from DNA, about 14,600 years ago.",
        ],
        source: { label: "Ní Leathlobhair et al., Science, 2018", url: "https://doi.org/10.1126/science.aao4776" },
      },
    },
  },
  {
    id: "sled-dogs",
    ...span("sled-dog"),
    breeds: ["greenland", "husky", "malamute"],
    note: {
      it: {
        name: "Cani da slitta artici",
        when: "Siberia artica. Resti di Zhokhov, circa 9.500 anni fa.",
        notes: ["Sono i cani che tiravano le slitte dei popoli dell’Artico. Sull’isola di Zhokhov i loro resti sono stati trovati insieme a parti di slitte.", "Qui la parentela è sostenuta dal DNA antico, ed è il caso più solido: un cane di Zhokhov è geneticamente simile ai cani da slitta di oggi, la cui ascendenza principale risale alla Siberia (Sinding et al., 2020). Il cane della Groenlandia lavora con gli Inuit da più di 800 anni (Feuerborn et al., 2025). È l’età della linea, non delle razze: Husky e Malamute sono nati nel Novecento da cani già in parte mescolati.", SPAN.it],
        source: { label: "Sinding et al., Science, 2020", url: "https://doi.org/10.1126/science.aaz8599" },
      },
      en: {
        name: "Arctic sled dogs",
        when: "Arctic Siberia. Remains from Zhokhov, about 9,500 years ago.",
        notes: ["These are the dogs that pulled the sleds of Arctic peoples. On Zhokhov Island their remains were found together with parts of sleds.", "Here ancient DNA supports the kinship, and this is the most solid case: a Zhokhov dog is genetically similar to today’s sled dogs, whose major ancestry traces back to Siberia (Sinding et al., 2020). The Greenland dog has worked with the Inuit for more than 800 years (Feuerborn et al., 2025). This is the age of the lineage, not of the breeds: Husky and Malamute were made in the 20th century from dogs already partly mixed.", SPAN.en],
        source: { label: "Sinding et al., Science, 2020", url: "https://doi.org/10.1126/science.aaz8599" },
      },
    },
  },
  {
    id: "celtic-hounds",
    ...span("hound-celtic"),
    breeds: ["segugio-raso", "segugio-forte", "swiss-hound", "bruno-jura", "grand-bleu"],
    note: {
      it: {
        name: "Segugi celtici",
        when: "Europa celtica. Descritti da Arriano verso il 150 d.C.",
        notes: ["Arriano li chiama «segusi», dal nome di un popolo celtico: cani che seguono la traccia con il naso, bravi ma lenti. La parola è rimasta nell’italiano «segugio».", BASIS.it, SPAN.it],
        source: { label: "Arriano, Cinegetico, cap. III", url: "https://gutenberg.org/ebooks/78013" },
      },
      en: {
        name: "Celtic scent hounds",
        when: "Celtic Europe. Described by Arrian about AD 150.",
        notes: ["Arrian calls them “Segusians”, after a Celtic people: dogs that follow a trail by scent, good but slow. The word survives in the Italian “segugio”.", BASIS.en, SPAN.en],
        source: { label: "Arrian, On Coursing, ch. III", url: "https://gutenberg.org/ebooks/78013" },
      },
    },
  },
  {
    id: "roman-molosser",
    ...span("molosser-italy"),
    breeds: ["neapolitan", "cane-corso"],
    note: {
      it: {
        name: "Cane da guardia romano",
        when: "Italia romana. Descritto da Columella nel I secolo.",
        notes: ["Per la fattoria Columella vuole un cane di grande mole, dal latrato forte e profondo, che spaventi il ladro prima con la voce e poi con l’aspetto.", BASIS.it, SPAN.it],
        source: { label: "Columella, De re rustica VII, 12", url: "https://archive.org/details/onagriculturewit02coluuoft" },
      },
      en: {
        name: "Roman farm guard dog",
        when: "Roman Italy. Described by Columella in the 1st century.",
        notes: ["For the farm Columella wants a dog of ample bulk with a loud, deep bark, which frightens the thief first by its voice and then by its looks.", BASIS.en, SPAN.en],
        source: { label: "Columella, De re rustica VII, 12", url: "https://archive.org/details/onagriculturewit02coluuoft" },
      },
    },
  },
  {
    id: "earth-dogs",
    ...span("earthdog-german"),
    breeds: ["dachshund"],
    note: {
      it: {
        name: "Cani da tana tedeschi",
        when: "Baviera. In una legge del 748 circa.",
        notes: ["La legge dei Bavari protegge il «bibarhunt», il cane «che caccia sotto terra». Il nome vuol dire «cane da castori», ma un antico studioso inglese lo identificava con il terrier che va sotto terra. La legge non dice se avesse le zampe corte.", "È quindi un antenato solo possibile. Il primo cane vicino al Bassotto per il DNA, con una variante delle zampe corte, è tedesco e del XVI o XVII secolo (Botigué et al., 2026): da lì parte l’età della razza.", SPAN.it],
        source: { label: "Lex Baiuvariorum XX, 4, Università di Bamberga", url: "https://legit.germ-ling.uni-bamberg.de/passages/171" },
      },
      en: {
        name: "German earth dogs",
        when: "Bavaria. In a law of about 748.",
        notes: ["The law of the Bavarians protects the “bibarhunt”, the dog “that hunts underground”. The name means “beaver dog”, but an old English scholar identified it with the terrier that goes underground. The law does not say whether its legs were short.", "It is therefore only a possible ancestor. The first dog close to the Dachshund by DNA, with a short-leg variant, is German and from the 16th or 17th century (Botigué et al., 2026): the age of the breed starts there.", SPAN.en],
        source: { label: "Lex Baiuvariorum XX, 4, University of Bamberg", url: "https://legit.germ-ling.uni-bamberg.de/passages/171" },
      },
    },
  },
  {
    id: "bird-dogs",
    ...span("bird-dog"),
    breeds: ["bracco", "spinone", "braque-francais", "perdigueiro", "pointer"],
    note: {
      it: {
        name: "Cani da ferma medievali",
        when: "Europa medievale. Descritti da Alberto Magno verso il 1260.",
        notes: ["Alberto Magno racconta come si addestrano i cani a trovare le pernici con il fiuto e a fermarsi davanti a loro. Forse li conosceva dall’Italia.", "Le linee indicano stesso lavoro. Un cane medievale di Barcellona è geneticamente vicino a cani da ferma e spaniel (Botigué et al., 2026).", SPAN.it],
        source: { label: "Alberto Magno, in Arkwright, The Pointer and his Predecessors, 1902", url: "https://archive.org/details/pointerhispredec00arkw" },
      },
      en: {
        name: "Medieval pointing dogs",
        when: "Medieval Europe. Described by Albertus Magnus about 1260.",
        notes: ["Albertus Magnus tells how dogs are trained to find partridges by scent and to stop before them. He may have known them from Italy.", "The lines mean same work. A medieval dog from Barcelona is genetically close to pointing dogs and spaniels (Botigué et al., 2026).", SPAN.en],
        source: { label: "Albertus Magnus, in Arkwright, The Pointer and his Predecessors, 1902", url: "https://archive.org/details/pointerhispredec00arkw" },
      },
    },
  },
  {
    id: "terriers",
    ...span("terrier"),
    breeds: ["border-terrier", "cairn", "scottish", "lakeland", "welsh-terrier"],
    note: {
      it: {
        name: "Terrier britannici",
        when: "Inghilterra. Nominati in un trattato di caccia del 1410 circa.",
        notes: ["The Master of Game nomina i «terrier» fra i cani piccoli. Nel 1570 John Caius descrive come entrano nelle tane di volpi e tassi.", BASIS.it, SPAN.it],
        source: { label: "The Master of Game, 1406–1413", url: "https://gutenberg.org/ebooks/43452" },
      },
      en: {
        name: "British terriers",
        when: "England. Named in a hunting treatise of about 1410.",
        notes: ["The Master of Game names “terriers” among the small dogs. In 1570 John Caius describes how they enter the dens of foxes and badgers.", BASIS.en, SPAN.en],
        source: { label: "The Master of Game, 1406–1413", url: "https://gutenberg.org/ebooks/43452" },
      },
    },
  },
  {
    id: "melitaean-lapdogs",
    ...span("lapdog-melita"),
    breeds: ["maltese", "bolognese", "bichon-frise"],
    note: {
      it: {
        name: "Cagnolini di Melita",
        when: "Grecia e Roma. Già noti verso il 500 a.C.",
        notes: ["Un piccolo cane «di Melita» era dipinto su un’anfora greca, oggi perduta. Verso l’84 d.C. Marziale dedica un epigramma a una cagnolina della Gallia.", "È un tipo antico, non una linea dimostrata: il Maltese di oggi non ha un legame documentato con quei cani e forse viene da pochi antenati di circa due secoli fa.", SPAN.it],
        source: { label: "Wikipedia, Maltese dog", url: "https://en.wikipedia.org/wiki/Maltese_dog" },
      },
      en: {
        name: "Melitaean lapdogs",
        when: "Greece and Rome. Already known about 500 BC.",
        notes: ["A small “Melitaean” dog was painted on a Greek amphora, now lost. About AD 84 Martial wrote an epigram on a little bitch from Gaul.", "This is an ancient type, not a proven line: today’s Maltese has no documented link to those dogs and may come from a few ancestors of about two centuries ago.", SPAN.en],
        source: { label: "Wikipedia, Maltese dog", url: "https://en.wikipedia.org/wiki/Maltese_dog" },
      },
    },
  },
  {
    id: "chinese-lapdogs",
    ...span("lapdog-china"),
    breeds: ["pekingese", "shih-tzu", "pug", "japanese-chin"],
    note: {
      it: {
        name: "Cagnolini della corte cinese",
        when: "Cina dei Tang. Un dono del 624, raccontato da cronache successive.",
        notes: ["Due cani alti circa 19 centimetri (sei pollici cinesi) furono donati all’imperatore. Venivano da Fu-lin, cioè da occidente. La cronaca descrive la taglia, non il muso corto.", BASIS_EAST.it, SPAN.it],
        source: { label: "Collier, Dogs of China and Japan, 1921", url: "https://archive.org/details/dogsofchinajapan00coll" },
      },
      en: {
        name: "Chinese court lapdogs",
        when: "Tang China. A gift of 624, told by later chronicles.",
        notes: ["Two dogs about 19 centimetres high (six Chinese inches) were given to the emperor. They came from Fu-lin, that is from the west. The chronicle describes their size, not a short face.", BASIS_EAST.en, SPAN.en],
        source: { label: "Collier, Dogs of China and Japan, 1921", url: "https://archive.org/details/dogsofchinajapan00coll" },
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
