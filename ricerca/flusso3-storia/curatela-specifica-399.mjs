// curatela-specifica-399.mjs
// Base di conoscenza storica specifica del Flusso 3 (aggiornata dopo Audit Critico Indipendente).

export const DATAZIONI_GENOMICHE_PUBBLICATE = {
  greenland: { stima: "~9.500 BP (continuita' genomica da Zhokhov a Qimmeq)", fonte: "sinding-2018-2020" },
  "galgo-espanol": { stima: "~1.000 BP (~1000 d.C., divergenza precursori medievali)", fonte: "botigue-2026" },
  greyhound: { stima: "~1.000 BP (~1000 d.C., divergenza precursori medievali)", fonte: "botigue-2026" },
  dachshund: { stima: "~1.000 BP (~1000 d.C., divergenza precursori medievali)", fonte: "botigue-2026" },
  dalmata: { stima: "~515-1.459 anni fa (stima ROH; Ne=69)", fonte: "vasiliadis-2020" },
  pharaoh: { stima: "Separazione moderna negli ultimi ~200 anni", fonte: "perini-2023" },
  ibizan: { stima: "Separazione moderna negli ultimi ~200 anni", fonte: "perini-2023" },
  cirneco: { stima: "Separazione moderna ultimi ~200 anni; stacco aplotipico da Pharaoh ~1950", fonte: "perini-2023" },
  gsd: { stima: "Stock agrario condiviso con pastori italiani datato IBD 1859-1867", fonte: "talenti-2018" },
  bergamasco: { stima: "Stock agrario condiviso con GSD datato IBD 1859-1867", fonte: "talenti-2018" },
  "pastore-oropa": { stima: "Stock agrario condiviso con GSD datato IBD 1859-1867", fonte: "talenti-2018" },
  "lupino-gigante": { stima: "Stock agrario condiviso con GSD datato IBD 1859-1867", fonte: "talenti-2018" },
  "pastore-lessinia": { stima: "Stock agrario condiviso con GSD datato IBD 1859-1867", fonte: "talenti-2018" },
  "cane-paratore": { stima: "Stock agrario condiviso con GSD datato IBD 1859-1867", fonte: "talenti-2018" },
  volpino: { stima: "Stacco aplotipico da Pomerania datato IBD ~1876", fonte: "talenti-2018" },
  pomeranian: { stima: "Stacco aplotipico da Volpino Italiano datato IBD ~1876", fonte: "talenti-2018" },
  dingo: { stima: "Arrivo e isolamento in Australia ~8.000-3.500 BP", fonte: "wang-2016" },
  ngsd: { stima: "Ramo australasiatico antico (~8.000-3.500 BP)", fonte: "bergstrom-2020" },
};

// Razze sintetiche moderne create per incrocio programmato o singola mutazione nel XX-XXI sec. (senza "landrace regionale antica")
export const RAZZE_SINTETICHE_O_MUTAZIONE_MODERNA = new Set([
  "kromfohrlander", "biewer-terrier", "american-hairless-terrier", "cane-lupo-cecoslovacco",
  "saarloos", "eurasier", "elo", "tamaskan", "black-russian-terrier", "cavalier",
  "shiloh-shepherd", "silken-windhound", "lupo-italiano", "russian-tsvetnaya-bolonka",
  "labradoodle", "continental-bulldog", "olde-english-bulldogge", "cesky-terrier",
  "american-wolfdog", "doberman-pinscher", "chinook", "pudelpointer", "japanese-spitz",
]);

// Razze/varietà scisse principalmente per singolo carattere mendeliano o taglia da una razza sorella
export const RAZZE_SCISSE_PER_SINGOLO_TRATTO = new Set([
  "westie", "miniature-poodle", "toy-poodle", "segugio-raso", "norfolk-terrier",
  "old-german-shepherd", "white-swiss-shepherd-dog", "landseer", "brussels-griffon-smooth",
  "continental-toy-spaniel-phalene", "miniature-bull-terrier", "toy-manchester-terrier",
  "english-toy-terrier", "teddy-roosevelt-terrier",
]);

export const RELAZIONI_SPECIFICHE = {
  lagotto: [
    { target_kind: "entita_storica", target_id: "ghost-cane-palude-romagnolo", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XVII - inizio XX sec.", fonti: ["morsiani-lagotto-1996", "aldrovandi-1637"], nota: "Predecessore regionale diretto nelle Valli di Comacchio e Ravenna (can da paltan), riconvertito a cercatore di tartufi dopo le bonifiche.", visibilita_flusso2: "B" },
    { target_kind: "entita_storica", target_id: "doc-camera-sposi-mantegna-1474", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "basso", periodo: "1465-1474", fonti: ["mantegna-camera-sposi-1474"], nota: "Cane ricciuto negli affreschi dei Gonzaga a Mantova: indizio iconografico compatibile col tipo cane d'acqua padano, non prova genetica diretta.", visibilita_flusso2: "C" },
  ],
  bracco: [
    { target_kind: "entita_storica", target_id: "doc-segusius-gallo-romano", tipo_relazione: "denominazione_storica_condivisa", livello_attendibilita: "basso", periodo: "VI-VIII sec.", fonti: ["lex-salica-vi", "leggi-germaniche-vii"], nota: "Nota filologica: il termine altomedievale 'braccus' indicava segugi da pista; la specializzazione da ferma/rete e' attestata dal XIV-XVI sec.", visibilita_flusso2: "C" },
  ],
  labrador: [
    { target_kind: "entita_storica", target_id: "ghost-st-johns-water-dog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1814-1885", fonti: ["bondeson-2015", "rawdon-lee-1893"], nota: "Discende direttamente dai cani di St. John's importati in Inghilterra (conti di Malmesbury e duchi di Buccleuch) dal porto di Poole.", visibilita_flusso2: "B" },
  ],
  golden: [
    { target_kind: "entita_storica", target_id: "ghost-st-johns-water-dog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1868-1890", fonti: ["rawdon-lee-1893", "archivi-fci-kc-akc-enci"], nota: "Lo stallone fondatore giallo 'Nous' (1868) proveniva da ceppi Wavy-Coated/St. John's.", visibilita_flusso2: "B" },
    { target_kind: "entita_storica", target_id: "ghost-tweed-water-spaniel", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1868", fonti: ["stonehenge-1859", "rawdon-lee-1893"], nota: "La femmina fondatrice 'Belle' (Tweed Water Spaniel) nei registri manoscritti di Lord Tweedmouth a Guisachan (1868).", visibilita_flusso2: "B" },
    { target_kind: "canis_record", target_id: "irish-setter", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1870-1890", fonti: ["rawdon-lee-1893"], nota: "Incrocio documentato nei registri di Guisachan per fissare mantello e attitudine venatoria.", visibilita_flusso2: "A" },
  ],
  flatcoat: [
    { target_kind: "entita_storica", target_id: "ghost-st-johns-water-dog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1850-1880", fonti: ["stonehenge-1859", "rawdon-lee-1893"], nota: "Derivato dall'incrocio di St. John's Water Dog con Setter e Collie britannici (selezione Shirley).", visibilita_flusso2: "B" },
  ],
  "curly-coated-retriever": [
    { target_kind: "entita_storica", target_id: "ghost-st-johns-water-dog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1830-1860", fonti: ["stonehenge-1859", "rawdon-lee-1893"], nota: "Incrocio documentato di St. John's Water Dog con English Water Spaniel e Barbone/Irish Water Spaniel.", visibilita_flusso2: "B" },
  ],
  chesapeake: [
    { target_kind: "entita_storica", target_id: "ghost-st-johns-water-dog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1807-1870", fonti: ["archivi-fci-kc-akc-enci", "parker-2017"], nota: "Tradizione e archivi del Maryland: due cuccioli di Terranova/St. John's ('Sailor' e 'Canton', 1807) incrociati con retriever e cani da acqua locali.", visibilita_flusso2: "B" },
  ],
  toller: [
    { target_kind: "entita_storica", target_id: "ghost-st-johns-water-dog", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "moderato", periodo: "XIX sec.", fonti: ["archivi-fci-kc-akc-enci", "parker-2017"], nota: "Contributo dei retriever nordatlantici incrociati in Nuova Scozia con piccoli decoy/tolling spaniel rossicci, setter e collie.", visibilita_flusso2: "B" },
  ],
  terranova: [
    { target_kind: "entita_storica", target_id: "ghost-greater-newfoundland-pezzato", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1766-1890", fonti: ["bondeson-2015", "bewick-1790"], nota: "Deriva dal Terranova pezzato pre-vittoriano attraverso la rapidissima selezione dell'allele nero solido tra 1840 e 1890 (Bondeson 2015).", visibilita_flusso2: "B" },
  ],
  landseer: [
    { target_kind: "entita_storica", target_id: "ghost-greater-newfoundland-pezzato", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1766-1960", fonti: ["bondeson-2015", "archivi-fci-kc-akc-enci"], nota: "Conserva il fenotipo bianco-nero originario (MITF s^p) ritratto da Edwin Landseer (1838), separato in razza autonoma continentale FCI #226 nel 1960.", visibilita_flusso2: "B" },
    { target_kind: "canis_record", target_id: "terranova", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XIX-XX sec.", fonti: ["bondeson-2015"], nota: "Stesso bacino fondativo del Terranova, separato per colore e costruzione piu' leggera in Europa continentale.", visibilita_flusso2: "A" },
  ],
  "saint-bernard": [
    { target_kind: "entita_storica", target_id: "ghost-cane-ospizio-san-bernardo-antico", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1695-1855", fonti: ["heim-1914", "stonehenge-1859"], nota: "Discende dai cani a pelo corto dell'Ospizio (tipo Barry I, 1800-1814), profondamente trasformati dall'incrocio del 1855 col Terranova.", visibilita_flusso2: "B" },
    { target_kind: "canis_record", target_id: "terranova", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1855", fonti: ["heim-1914"], nota: "Incrocio documentato del 1855 all'Ospizio per contrastare consanguineita' e perdite da valanghe; introdusse il pelo lungo.", visibilita_flusso2: "A" },
  ],
  bulldog: [
    { target_kind: "entita_storica", target_id: "ghost-old-english-bulldog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XVII sec. - 1860", fonti: ["uk-cruelty-act-1835", "stonehenge-1859"], nota: "Derivato dall'Old English Bulldog da bull-baiting dopo il divieto del 1835, con radicale trasformazione espositiva verso brachicefalia estrema.", visibilita_flusso2: "B" },
  ],
  "american-bulldog": [
    { target_kind: "entita_storica", target_id: "ghost-old-english-bulldog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XVIII-XIX sec.", fonti: ["storia-concetto-razza-ottocento-xxi", "archivi-fci-kc-akc-enci"], nota: "Conserva in contesto rurale del Sud USA la morfologia piu' atletica dell'Old English Bulldog pre-vittoriano.", visibilita_flusso2: "B" },
  ],
  "french-bulldog": [
    { target_kind: "entita_storica", target_id: "ghost-old-english-bulldog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1840-1880", fonti: ["rawdon-lee-1893", "archivi-fci-kc-akc-enci"], nota: "Deriva dai Toy/Miniature Bulldog portati a Calais e Parigi dalle merlettaie di Nottingham a meta' Ottocento (con incroci terrier/carlini locali).", visibilita_flusso2: "B" },
  ],
  "olde-english-bulldogge": [
    { target_kind: "canis_record", target_id: "bulldog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1971", fonti: ["archivi-fci-kc-akc-enci"], nota: "Ricreazione moderna (David Leavitt, 1971): 50% English Bulldog + incroci Bullmastiff, American Bulldog e Pit Bull.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "bullmastiff", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1971", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato del programma di David Leavitt.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "american-bulldog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1971", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato del programma di David Leavitt.", visibilita_flusso2: "A" },
  ],
  "continental-bulldog": [
    { target_kind: "canis_record", target_id: "bulldog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "2001", fonti: ["storia-concetto-razza-ottocento-xxi", "archivi-fci-kc-akc-enci"], nota: "Incrocio programmato svizzero (Imelda Angehrn, 2001, supervisione SKG) tra English Bulldog e Olde English Bulldogge contro la BOAS.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "olde-english-bulldogge", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "2001", fonti: ["storia-concetto-razza-ottocento-xxi"], nota: "Secondo parentale del progetto zootecnico svizzero (FCI #369 provv. 2022).", visibilita_flusso2: "A" },
  ],
  "bull-terrier": [
    { target_kind: "entita_storica", target_id: "ghost-bull-and-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1850-1865", fonti: ["stonehenge-1859", "rawdon-lee-1893"], nota: "Selezionato da James Hinks a Birmingham (anni 1860) incrociando Bull-and-Terrier col White English Terrier e il Dalmata.", visibilita_flusso2: "B" },
    { target_kind: "entita_storica", target_id: "ghost-old-black-and-tan-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1860", fonti: ["rawdon-lee-1893"], nota: "Apporto del White English Terrier (varieta' bianca estinta) nella linea bianca di James Hinks.", visibilita_flusso2: "B" },
    { target_kind: "entita_storica", target_id: "ent-cani-maculati-carrozza-dalmata", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "moderato", periodo: "1860", fonti: ["rawdon-lee-1893"], nota: "Incrocio col Dalmata tradizionalmente documentato per raffinare costruzione e mantello bianco.", visibilita_flusso2: "A" },
  ],
  "miniature-bull-terrier": [
    { target_kind: "canis_record", target_id: "bull-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XIX-XX sec.", fonti: ["rawdon-lee-1893", "archivi-fci-kc-akc-enci"], nota: "Varieta' di taglia ridotta selezionata dallo stesso ceppo Bull-and-Terrier di James Hinks (FCI #359).", visibilita_flusso2: "A" },
  ],
  staffordshire: [
    { target_kind: "entita_storica", target_id: "ghost-bull-and-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1800-1935", fonti: ["stonehenge-1859", "archivi-fci-kc-akc-enci"], nota: "Discendenza diretta dai Bull-and-Terrier dei minatori del Black Country / Staffordshire.", visibilita_flusso2: "B" },
  ],
  "american-staffordshire-terrier": [
    { target_kind: "entita_storica", target_id: "ghost-bull-and-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1870-1936", fonti: ["parker-2017", "archivi-fci-kc-akc-enci"], nota: "Deriva dai Bull-and-Terrier britannici emigrati negli USA e separati dal registro da combattimento con il riconoscimento AKC del 1936.", visibilita_flusso2: "B" },
  ],
  "boston-terrier": [
    { target_kind: "entita_storica", target_id: "ghost-bull-and-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1865-1893", fonti: ["archivi-fci-kc-akc-enci", "parker-2017"], nota: "Fondato a Boston attorno allo stallone 'Hooper's Judge' (incrocio English Bulldog x White English Terrier, 1870).", visibilita_flusso2: "B" },
  ],
  boxer: [
    { target_kind: "entita_storica", target_id: "ghost-bullenbeisser", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1880-1895", fonti: ["strebel-1904", "parker-2017"], nota: "Nato a Monaco di Baviera dall'incrocio del Brabanter Bullenbeisser con l'English Bulldog.", visibilita_flusso2: "B" },
    { target_kind: "entita_storica", target_id: "ghost-old-english-bulldog", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "alto", periodo: "XIX sec.", fonti: ["strebel-1904"], nota: "Contributo dei ceppi Bulldog inglesi ottocenteschi usati per fissare presa e prognatismo.", visibilita_flusso2: "B" },
    { target_kind: "canis_record", target_id: "bulldog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1887-1895", fonti: ["strebel-1904"], nota: "Incrocio diretto documentato (maschio bianco 'Dr. Toneissen's Tom' -> 'Flocki', primo iscritto 1895).", visibilita_flusso2: "A" },
  ],
  "great-dane": [
    { target_kind: "entita_storica", target_id: "ghost-bullenbeisser", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XVII-XIX sec.", fonti: ["strebel-1904"], nota: "I grandi Danziger Bullenbeisser e Hatzrüde principeschi tedeschi (incrociati con Mastiff/Greyhound inglesi) confluirono nel 1878-1880 nella Deutsche Dogge.", visibilita_flusso2: "B" },
    { target_kind: "entita_storica", target_id: "ghost-alaunt-medievale", tipo_relazione: "relazione_storica_plausibile", livello_attendibilita: "moderato", periodo: "XIV-XVI sec.", fonti: ["gaston-phebus-1387"], nota: "Continuita' funzionale con i grandi cani da caccia al cinghiale delle corti europee.", visibilita_flusso2: "B" },
  ],
  dogue: [
    { target_kind: "entita_storica", target_id: "ghost-alaunt-medievale", tipo_relazione: "relazione_storica_plausibile", livello_attendibilita: "moderato", periodo: "XIV-XVIII sec.", fonti: ["gaston-phebus-1387", "megnin-1896"], nota: "Tradizione aquitana degli 'Alaunts de boucherie' e dogues da guardia e arena del Sud-Ovest francese.", visibilita_flusso2: "B" },
  ],
  bullmastiff: [
    { target_kind: "entita_storica", target_id: "ghost-old-english-bulldog", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "alto", periodo: "Metà XIX sec.", fonti: ["rawdon-lee-1893"], nota: "I primi incroci dei guardiacaccia attinsero ancora a Bulldog inglesi da lavoro ottocenteschi.", visibilita_flusso2: "B" },
    { target_kind: "canis_record", target_id: "mastiff", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1860-1924", fonti: ["rawdon-lee-1893", "archivi-fci-kc-akc-enci"], nota: "Creato dai guardiacaccia britannici incrociando ca. 60% English Mastiff e 40% Bulldog ('Gamekeeper's Night Dog').", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "bulldog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1860-1924", fonti: ["rawdon-lee-1893"], nota: "Secondo parentale documentato (ca. 40%) del Bullmastiff.", visibilita_flusso2: "A" },
  ],
  mastiff: [
    { target_kind: "entita_storica", target_id: "ghost-alaunt-medievale", tipo_relazione: "relazione_storica_plausibile", livello_attendibilita: "moderato", periodo: "XIV-XVI sec.", fonti: ["edward-norwich-1406", "caius-1570"], nota: "Continuita' funzionale coi grandi cani da presa medievali britannici; quasi estinto dopo la WWII (14 superstiti) e ricostruito con importazioni nordamericane.", visibilita_flusso2: "B" },
    { target_kind: "entita_storica", target_id: "doc-rilievi-assiri-ninive", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "smentito_geneticamente", periodo: "~645 a.C.", fonti: ["iconografia-mediterraneo-vicino-oriente", "archeozoologia-classica-sintesi"], nota: "Mito cinofilo privo di qualsiasi prova genetica di continuita' diretta.", visibilita_flusso2: "C" },
  ],
  neapolitan: [
    { target_kind: "entita_storica", target_id: "doc-rilievi-assiri-ninive", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "smentito_geneticamente", periodo: "Antichita'", fonti: ["archeozoologia-classica-sintesi", "talenti-2018"], nota: "La leggenda della discendenza diretta dai molossi assiri o romani non e' dimostrata; la razza moderna nasce nel 1946-49 dal recupero di Piero Scanziani su cani di masseria campani.", visibilita_flusso2: "C" },
  ],
  "cane-corso": [
    { target_kind: "entita_storica", target_id: "ghost-alaunt-medievale", tipo_relazione: "relazione_storica_plausibile", livello_attendibilita: "moderato", periodo: "XV-XIX sec.", fonti: ["talenti-2018", "archivi-fci-kc-akc-enci"], nota: "Affinita' funzionale coi cani da presa meridionali di eta' moderna.", visibilita_flusso2: "B" },
    { target_kind: "entita_storica", target_id: "doc-camera-sposi-mantegna-1474", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "basso", periodo: "1474", fonti: ["mantegna-camera-sposi-1474"], nota: "Il cane da presa Rubino di Mantegna documenta il morfotipo molossoide rinascimentale italiano, non una genealogia diretta.", visibilita_flusso2: "C" },
  ],
  "spanish-mastiff": [
    { target_kind: "entita_storica", target_id: "ent-guardiani-transumanza-eurasiatica", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XIII-XIX sec. (Mesta)", fonti: ["velazquez-las-meninas-1656", "archivi-fci-kc-akc-enci"], nota: "Guardiano ufficiale delle greggi transumanti della Mesta spagnola, ritratto da Velazquez in Las Meninas (1656).", visibilita_flusso2: "A" },
  ],
  leonberger: [
    { target_kind: "canis_record", target_id: "saint-bernard", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1846", fonti: ["strebel-1904", "archivi-fci-kc-akc-enci"], nota: "Creato da Heinrich Essig a Leonberg (1846) incrociando Terranova bianco-nero, San Bernardo e Cane da Montagna dei Pirenei.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "terranova", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1846", fonti: ["strebel-1904"], nota: "Parentale documentato del programma di Heinrich Essig.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "great-pyrenees", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1846", fonti: ["strebel-1904"], nota: "Parentale documentato del programma di Heinrich Essig.", visibilita_flusso2: "A" },
  ],
  hovawart: [
    { target_kind: "canis_record", target_id: "gsd", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1915-1937", fonti: ["strebel-1904", "archivi-fci-kc-akc-enci"], nota: "Ricostruito da Kurt Friedrich König (dal 1922) incrociando cani di fattoria dell'Harz/Foresta Nera con Pastore Tedesco, Terranova, Leonberger e Kuvasz.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "terranova", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1922-1937", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato nella ricostruzione di K. F. König.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "leonberger", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1922-1937", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato nella ricostruzione di K. F. König.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "kuvasz", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1922-1937", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato nella ricostruzione di K. F. König.", visibilita_flusso2: "A" },
  ],
  weimaraner: [
    { target_kind: "entita_storica", target_id: "ghost-leithund-tedesco", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "moderato", periodo: "XVIII-XIX sec.", fonti: ["strebel-1904", "storia-razze-moderne-sintesi"], nota: "Tradizionalmente ricondotto al Leithund della corte di Weimar riconvertito a cane da ferma; geneticamente clusterizza nei bracchi continentali (pointer-setter).", visibilita_flusso2: "B" },
  ],
  "hanoverian-scenthound": [
    { target_kind: "entita_storica", target_id: "ghost-leithund-tedesco", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XVIII-XIX sec.", fonti: ["strebel-1904", "archivi-fci-kc-akc-enci"], nota: "Erede diretto del Leithund delle cacce reali di Hannover, specializzato sulla traccia fredda di sangue.", visibilita_flusso2: "B" },
  ],
  "bavarian-mountain-scent-hound": [
    { target_kind: "canis_record", target_id: "hanoverian-scenthound", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1870-1885", fonti: ["strebel-1904", "archivi-fci-kc-akc-enci"], nota: "Creato negli anni 1870 incrociando l'Hanoverian Scenthound con leggeri segugi alpini bavaresi/tirolesi.", visibilita_flusso2: "A" },
  ],
  pudelpointer: [
    { target_kind: "canis_record", target_id: "poodle", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1881", fonti: ["strebel-1904", "archivi-fci-kc-akc-enci"], nota: "Incrocio programmato del 1881 in Germania (barone von Zedlitz) fra Barbone da caccia e Pointer Inglese.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "english-pointer", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1881", fonti: ["strebel-1904"], nota: "Secondo parentale fondativo del Pudelpointer.", visibilita_flusso2: "A" },
  ],
  pharaoh: [
    { target_kind: "entita_storica", target_id: "doc-tesem-egizio", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "smentito_geneticamente", periodo: "Antico Egitto", fonti: ["perini-2023", "brassard-2023"], nota: "Il nome 'Pharaoh Hound' e' un'invenzione moderna; Perini 2023 e Brassard 2023 escludono continuita' genetica faraonica (separazione ultimi ~200 anni).", visibilita_flusso2: "C" },
  ],
  ibizan: [
    { target_kind: "entita_storica", target_id: "doc-tesem-egizio", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "smentito_geneticamente", periodo: "Antico Egitto", fonti: ["perini-2023", "brassard-2023"], nota: "Mito fenicio-faraonico smentito da Perini 2023 (separazione recente dagli altri podenci mediterranei).", visibilita_flusso2: "C" },
  ],
  cirneco: [
    { target_kind: "entita_storica", target_id: "doc-monete-siceliote-segesta", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "smentito_geneticamente", periodo: "V-IV sec. a.C.", fonti: ["perini-2023", "talenti-2018"], nota: "Le monete di Segesta non provano continuita' genetica antica: Talenti 2018 data lo stacco aplotipico Cirneco/Pharaoh al ~1950.", visibilita_flusso2: "C" },
  ],
  saluki: [
    { target_kind: "entita_storica", target_id: "doc-tesem-egizio", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "basso", periodo: "Antichita'", fonti: ["brassard-2023", "archeozoologia-classica-sintesi"], nota: "Somiglianza morfologica con iconografia del Vicino Oriente antico, ma nessun aDNA collega il Saluki moderno all'Egitto faraonico.", visibilita_flusso2: "C" },
  ],
  "xigou-china": [
    { target_kind: "entita_storica", target_id: "doc-affreschi-tang-xigou-706", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "moderato", periodo: "706 d.C.", fonti: ["iconografia-est-asia-classica"], nota: "Affreschi Tang dello Shaanxi attestano levrieri da falconeria nell'area, senza provare continuita' genealogica chiusa di 1.300 anni.", visibilita_flusso2: "C" },
  ],
  canaan: [
    { target_kind: "entita_storica", target_id: "doc-incisioni-shuwaymis-jubbah", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "basso", periodo: "~9.000-8.000 BP", fonti: ["guagnin-perri-2017", "menzel-1960"], nota: "Le incisioni rupestri neolitiche mostrano un morfotipo pariah compatibile, ma la razza Canaan Dog e' stata selezionata nel 1934 da R. Menzel su pariah beduini moderni.", visibilita_flusso2: "C" },
  ],
  greyhound: [
    { target_kind: "entita_storica", target_id: "doc-vertragus-celtico-romano", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "basso", periodo: "I-VI sec. d.C.", fonti: ["arriano-ii-dc", "botigue-2026"], nota: "Convergenza funzionale antica; ponte genomico confermato solo dal Medioevo (~1.000 BP, Botigue 2026).", visibilita_flusso2: "C" },
  ],
  "galgo-espanol": [
    { target_kind: "entita_storica", target_id: "doc-vertragus-celtico-romano", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "basso", periodo: "I-VI sec. d.C.", fonti: ["arriano-ii-dc", "botigue-2026"], nota: "Ponte genomico confermato dal Medioevo (~1.000 BP, Botigue 2026), non dall'eta' romana.", visibilita_flusso2: "C" },
  ],
  "silken-windhound": [
    { target_kind: "canis_record", target_id: "borzoi", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1985", fonti: ["archivi-fci-kc-akc-enci"], nota: "Creato in Texas nel 1985 da Francie Stull incrociando Borzoi, Whippet (linee a pelo lungo) e Shetland Sheepdog.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "whippet", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1985", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato del Silken Windhound.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "sheltie", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1985", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato del Silken Windhound.", visibilita_flusso2: "A" },
  ],
  "segugio-forte": [
    { target_kind: "entita_storica", target_id: "doc-segusius-gallo-romano", tipo_relazione: "denominazione_storica_condivisa", livello_attendibilita: "basso", periodo: "II-VII sec. d.C.", fonti: ["arriano-ii-dc", "lex-salica-vi"], nota: "Condivide l'etimologia antica coi Segusii, senza prova di discendenza lineare continua.", visibilita_flusso2: "C" },
  ],
  "segugio-raso": [
    { target_kind: "entita_storica", target_id: "doc-segusius-gallo-romano", tipo_relazione: "denominazione_storica_condivisa", livello_attendibilita: "basso", periodo: "II-VII sec. d.C.", fonti: ["arriano-ii-dc", "lex-salica-vi"], nota: "Stesso pool genetico unico del Segugio Pelo Forte (Talenti 2018).", visibilita_flusso2: "C" },
  ],
  "lupo-italiano": [
    { target_kind: "canis_record", target_id: "gsd", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1966", fonti: ["talenti-2018", "storia-razze-moderne-sintesi"], nota: "Cluster genetico stretto col Pastore Tedesco (Talenti 2018, F=0.478).", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "lupo-appenninico", tipo_relazione: "relazione_non_determinabile", livello_attendibilita: "smentito_geneticamente", periodo: "1966 (dichiarato)", fonti: ["talenti-2018"], nota: "Incrocio dichiarato con lupa appenninica nel 1966, ma Talenti 2018 non rileva condivisione aplotipica significativa coi 7 lupi appenninici analizzati.", visibilita_flusso2: "C" },
  ],
  "cane-lupo-cecoslovacco": [
    { target_kind: "canis_record", target_id: "gsd", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1955-1983", fonti: ["storia-razze-moderne-sintesi", "archivi-fci-kc-akc-enci"], nota: "Parentale domestico principale nell'esperimento militare cecoslovacco (Karel Hartl, 1955-1983).", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "lupo-euroasiatico", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1958-1983", fonti: ["storia-razze-moderne-sintesi"], nota: "4 lupi carpatici fondatori (Brita 1958, Argo, Sarik 1972, Lejdy 1983).", visibilita_flusso2: "A" },
  ],
  saarloos: [
    { target_kind: "canis_record", target_id: "gsd", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1935-1963", fonti: ["storia-razze-moderne-sintesi", "frantz-2016"], nota: "Stallone fondatore Pastore Tedesco 'Gerard van der Fransenum' (Leendert Saarloos, Dordrecht).", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "lupo-euroasiatico", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1935 / 1963", fonti: ["frantz-2016"], nota: "Due lupe euroasiatiche dello zoo di Rotterdam ('Fleur' e 'Fleur II').", visibilita_flusso2: "A" },
  ],
  labradoodle: [
    { target_kind: "canis_record", target_id: "labrador", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1988-1989", fonti: ["storia-razze-moderne-sintesi"], nota: "Incrocio originario di Wally Conron (Royal Guide Dogs Australia) per ottenere un cane guida ipoallergenico.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "poodle", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1988-1989", fonti: ["storia-razze-moderne-sintesi"], nota: "Secondo parentale (Barbone Grande Mole) del programma di Wally Conron.", visibilita_flusso2: "A" },
  ],
  "american-wolfdog": [
    { target_kind: "canis_record", target_id: "lupo-nordoccidentale", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "Anni '50 - oggi", fonti: ["storia-razze-moderne-sintesi"], nota: "Incroci eterogenei nordamericani fra lupi grigi e razze nordiche/pastori (Husky, Malamute, GSD).", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "gsd", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "alto", periodo: "XX sec.", fonti: ["storia-razze-moderne-sintesi"], nota: "Uno dei principali parentali domestici insieme a Malamute e Husky.", visibilita_flusso2: "A" },
  ],
  "old-german-shepherd": [
    { target_kind: "canis_record", target_id: "gsd", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XX sec.", fonti: ["storia-razze-moderne-sintesi", "stephanitz-1901"], nota: "Linea a pelo lungo (gene FGF5) derivata direttamente dal Pastore Tedesco SV (distinta dai pre-1899 Altdeutsche Hutehunde).", visibilita_flusso2: "A" },
  ],
  "white-swiss-shepherd-dog": [
    { target_kind: "canis_record", target_id: "gsd", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1933-1991", fonti: ["stephanitz-1901", "archivi-fci-kc-akc-enci"], nota: "Discende dai Pastori Tedeschi bianchi esclusi dallo SV nel 1933, preservati in USA/Canada e standardizzati in Svizzera (FCI #347).", visibilita_flusso2: "A" },
  ],
  "east-european-shepherd": [
    { target_kind: "canis_record", target_id: "gsd", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1924-1964", fonti: ["archivi-fci-kc-akc-enci", "meadows-2023"], nota: "Selezionato in URSS dal Pastore Tedesco per taglia maggiore, resistenza al gelo e impiego militare/di frontiera (confermato da Flusso 1 Spatola: EESH vicino #1 GSD).", visibilita_flusso2: "A" },
  ],
  "shiloh-shepherd": [
    { target_kind: "canis_record", target_id: "gsd", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1974-1990", fonti: ["archivi-fci-kc-akc-enci"], nota: "Creato negli USA da Tina Barber partendo da Pastori Tedeschi di grande taglia con outcross mirati (Malamute/Sarplaninac).", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "malamute", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "alto", periodo: "Anni '70-'80", fonti: ["archivi-fci-kc-akc-enci"], nota: "Outcross impiegato per taglia e carattere docile.", visibilita_flusso2: "A" },
  ],
  "american-akita": [
    { target_kind: "canis_record", target_id: "akita", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1945-1999", fonti: ["nippo-1928", "archivi-fci-kc-akc-enci"], nota: "Discende direttamente dalle linee pesanti giapponesi (Dewa-go) portate negli USA dai militari americani dopo il 1945 e separate dallo standard giapponese nel 1999 (FCI #344).", visibilita_flusso2: "A" },
  ],
  xolo: [
    { target_kind: "entita_storica", target_id: "ghost-techichi-itzcuintli-precolombiani", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "alto", periodo: "Pre-1492 - oggi", fonti: ["sahagun-1577", "bergstrom-2020", "perri-2021-pnas"], nota: "Conserva l'allele FOXI3 della nudita' e tracce pre-contatto, ma il genoma nucleare moderno e' per >90% europeo post-coloniale.", visibilita_flusso2: "B" },
  ],
  "peruvian-hairless": [
    { target_kind: "entita_storica", target_id: "ghost-techichi-itzcuintli-precolombiani", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "alto", periodo: "Pre-1532 - oggi", fonti: ["bergstrom-2020", "perri-2021-pnas"], nota: "Continuita' dell'allele FOXI3 dai cani nudi Moche/Chimu, con >90% di sostituzione genomica nucleare europea post-coloniale.", visibilita_flusso2: "B" },
  ],
  chihuahua: [
    { target_kind: "entita_storica", target_id: "ghost-techichi-itzcuintli-precolombiani", tipo_relazione: "relazione_storica_plausibile", livello_attendibilita: "moderato", periodo: "XVI-XIX sec.", fonti: ["sahagun-1577", "bergstrom-2020"], nota: "Tracce minime (~4%) di lignaggio americano antico A2b in un genoma moderno prevalentemente europeo.", visibilita_flusso2: "B" },
  ],
  yorkshire: [
    { target_kind: "entita_storica", target_id: "ghost-paisley-clydesdale-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1850-1874", fonti: ["rawdon-lee-1893", "kc-stud-book-1874"], nota: "Portato dai tessitori scozzesi nello Yorkshire; stallone fondatore Huddersfield Ben (1865).", visibilita_flusso2: "B" },
  ],
  "skye-terrier": [
    { target_kind: "entita_storica", target_id: "ghost-paisley-clydesdale-terrier", tipo_relazione: "relazione_storica_plausibile", livello_attendibilita: "alto", periodo: "XIX sec.", fonti: ["rawdon-lee-1893"], nota: "Il Paisley/Clydesdale Terrier nacque proprio come varieta' a pelo setoso dello Skye Terrier in Scozia.", visibilita_flusso2: "B" },
  ],
  "silky-terrier": [
    { target_kind: "canis_record", target_id: "yorkshire", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1890-1909", fonti: ["archivi-fci-kc-akc-enci"], nota: "Nato in Australia dall'incrocio fra Yorkshire Terrier (eredi del Paisley) e Australian Terrier.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "australian-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1890-1909", fonti: ["archivi-fci-kc-akc-enci"], nota: "Secondo parentale documentato del Silky Terrier.", visibilita_flusso2: "A" },
    { target_kind: "entita_storica", target_id: "ghost-paisley-clydesdale-terrier", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "moderato", periodo: "Fine XIX sec.", fonti: ["rawdon-lee-1893"], nota: "Eredita' indiretta del mantello blu-focato setoso tramite Yorkshire/Clydesdale.", visibilita_flusso2: "B" },
  ],
  "biewer-terrier": [
    { target_kind: "canis_record", target_id: "yorkshire", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1984", fonti: ["archivi-fci-kc-akc-enci"], nota: "Nato nel 1984 in Germania da una mutazione recessiva piebald in due cuccioli di Yorkshire Terrier dei coniugi Biewer.", visibilita_flusso2: "A" },
  ],
  "american-hairless-terrier": [
    { target_kind: "canis_record", target_id: "rat-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1972", fonti: ["parker-2017", "archivi-fci-kc-akc-enci"], nota: "Mutazione recessiva SGK3 comparsa nel 1972 nella cucciola 'Josephine' nata da Rat Terrier in Louisiana.", visibilita_flusso2: "A" },
  ],
  "cesky-terrier": [
    { target_kind: "canis_record", target_id: "scottish", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1949", fonti: ["archivi-fci-kc-akc-enci"], nota: "Creato in Cecoslovacchia nel 1949 dal genetista Frantisek Horak incrociando Scottish Terrier e Sealyham Terrier.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "sealyham-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1949", fonti: ["archivi-fci-kc-akc-enci"], nota: "Secondo parentale documentato del Cesky Terrier.", visibilita_flusso2: "A" },
  ],
  kromfohrlander: [
    { target_kind: "canis_record", target_id: "fox-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1945", fonti: ["archivi-fci-kc-akc-enci"], nota: "Creato a Siegen nel 1945 da Ilse Schleifenbaum dall'accoppiamento di 'Fiffi' (tipo Wire Fox Terrier) e 'Peter' (tipo Griffon Vendeen).", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "petit-basset-griffon-vendeen", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "alto", periodo: "1945", fonti: ["archivi-fci-kc-akc-enci"], nota: "Il maschio fondatore 'Peter' lasciato dalle truppe alleate era un griffone vandeano/bretone.", visibilita_flusso2: "A" },
  ],
  "black-russian-terrier": [
    { target_kind: "canis_record", target_id: "giant-schnauzer", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1949-1955", fonti: ["archivi-fci-kc-akc-enci", "parker-2017"], nota: "Parentale principale (stallone 'Roy') nel programma militare sovietico Krasnaya Zvezda.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "airedale", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1949-1955", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato nel canile Krasnaya Zvezda.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "rottweiler", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1949-1955", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato nel canile Krasnaya Zvezda.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "terranova", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1949-1955", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato (Russian Water Dog / Terranova) nel canile Krasnaya Zvezda.", visibilita_flusso2: "A" },
  ],
  eurasier: [
    { target_kind: "canis_record", target_id: "chow", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1960-1973", fonti: ["archivi-fci-kc-akc-enci"], nota: "Creato da Julius Wipfel in Germania incrociando Chow Chow, Wolfsspitz/Keeshond e Samoiedo.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "keeshond", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1960", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale originario ('Wolf-Chow' 1960).", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "samoyed", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1972", fonti: ["archivi-fci-kc-akc-enci"], nota: "Terzo parentale introdotto nel 1972 prima del riconoscimento FCI #291 (1973).", visibilita_flusso2: "A" },
  ],
  elo: [
    { target_kind: "canis_record", target_id: "eurasier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1987", fonti: ["archivi-fci-kc-akc-enci"], nota: "Creato nel 1987 da Heinz e Marita Szobries incrociando Eurasier, Old English Sheepdog e Chow Chow (poi Samoiedo e Dalmata).", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "old-english-sheepdog", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1987", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale fondativo dell'Elo.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "chow", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1987", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale fondativo dell'Elo.", visibilita_flusso2: "A" },
    { target_kind: "entita_storica", target_id: "ent-cani-maculati-carrozza-dalmata", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "Anni '90", fonti: ["archivi-fci-kc-akc-enci"], nota: "Incrocio documentato col Dalmata per ampliare variabilita' e mantello pezzato.", visibilita_flusso2: "A" },
  ],
  tamaskan: [
    { target_kind: "canis_record", target_id: "husky", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1980-2006", fonti: ["archivi-fci-kc-akc-enci"], nota: "Selezionato in UK/Finlandia (anni '80-2006) da linee Siberian Husky, Alaskan Malamute e Pastore Tedesco per aspetto lupoide senza alto contenuto lupino.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "malamute", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1980-2006", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato del Tamaskan.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "gsd", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1980-2006", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato del Tamaskan.", visibilita_flusso2: "A" },
  ],
  "russian-tsvetnaya-bolonka": [
    { target_kind: "canis_record", target_id: "bolognese", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "alto", periodo: "1951-1966", fonti: ["archivi-fci-kc-akc-enci"], nota: "Selezionato a Leningrado dal 1951 incrociando piccoli Bichon/Bolognesi ('Franzuskaya Bolonka') con Toy Poodle, Shih Tzu e Lhasa Apso.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "toy-poodle", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1951-1966", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato della Bolonka colorata.", visibilita_flusso2: "A" },
    { target_kind: "canis_record", target_id: "shih-tzu", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1951-1966", fonti: ["archivi-fci-kc-akc-enci"], nota: "Parentale documentato della Bolonka colorata.", visibilita_flusso2: "A" },
  ],
  "russian-toy": [
    { target_kind: "canis_record", target_id: "english-toy-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XX sec. (ricostruzione anni '50)", fonti: ["archivi-fci-kc-akc-enci"], nota: "Discende direttamente dagli English Toy Terrier presenti in Russia prima del 1917 e selezionati in isolamento negli anni '50 (FCI #352).", visibilita_flusso2: "A" },
    { target_kind: "entita_storica", target_id: "ghost-old-black-and-tan-terrier", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "alto", periodo: "XIX sec.", fonti: ["rawdon-lee-1893"], nota: "Radice storica britannica comune ai toy terrier nero-focati.", visibilita_flusso2: "B" },
  ],
  maltese: [
    { target_kind: "entita_storica", target_id: "doc-melitaeus-classico", tipo_relazione: "denominazione_storica_condivisa", livello_attendibilita: "basso", periodo: "V sec. a.C. - II sec. d.C.", fonti: ["marziale-i-dc", "bartnik-2024"], nota: "Unico caso antico con nome esplicito (Melitaeus), ma il ponte genetico diretto col Maltese moderno non e' dimostrato (Bartnik 2024).", visibilita_flusso2: "C" },
  ],
  bolognese: [
    { target_kind: "entita_storica", target_id: "doc-melitaeus-classico", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "basso", periodo: "Antichita'", fonti: ["bartnik-2024", "aldrovandi-1637"], nota: "Richiamo erudito rinascimentale al Melitaeus; storia documentata certa dal Rinascimento (corti Gonzaga/Medici/Este).", visibilita_flusso2: "C" },
  ],
  "brussels-griffon": [
    { target_kind: "entita_storica", target_id: "doc-cane-arnolfini-1434", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "basso", periodo: "1434", fonti: ["van-eyck-arnolfini-1434"], nota: "Il cane dei coniugi Arnolfini attesta piccoli cani ispidi nelle Fiandre del XV sec., non un pedigree continuo del Griffone moderno (incrociato nell'800 con Carlino e King Charles).", visibilita_flusso2: "C" },
  ],
  chow: [
    { target_kind: "entita_storica", target_id: "doc-terrecotte-han-cina", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "moderato", periodo: "206 a.C. - 220 d.C.", fonti: ["iconografia-est-asia-classica"], nota: "Morfotipo spitz robusto attestato nelle terrecotte funerarie Han, senza prova di pedigree diretto.", visibilita_flusso2: "C" },
  ],
  "glen-of-imaal-terrier": [
    { target_kind: "entita_storica", target_id: "doc-turnspit-canis-vertigus", tipo_relazione: "somiglianza_morfologica_o_funzionale", livello_attendibilita: "ipotetico", periodo: "XVIII-XIX sec.", fonti: ["caius-1570", "archivi-fci-kc-akc-enci"], nota: "Tradizione locale irlandese sui cani da ruota da cucina (turnspit), non verificata geneticamente.", visibilita_flusso2: "C" },
  ],
  "manchester-terrier-standard": [
    { target_kind: "entita_storica", target_id: "ghost-old-black-and-tan-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1840-1860", fonti: ["stonehenge-1859", "rawdon-lee-1893"], nota: "Nato dall'incrocio dell'Old Black-and-Tan Terrier col Whippet nell'area di Manchester.", visibilita_flusso2: "B" },
  ],
  "toy-manchester-terrier": [
    { target_kind: "entita_storica", target_id: "ghost-old-black-and-tan-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1850-1890", fonti: ["rawdon-lee-1893"], nota: "Varieta' miniaturizzata dell'Old Black-and-Tan Terrier (corrispondente AKC di English Toy Terrier FCI #13).", visibilita_flusso2: "B" },
  ],
  "english-toy-terrier": [
    { target_kind: "entita_storica", target_id: "ghost-old-black-and-tan-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1850-1890", fonti: ["rawdon-lee-1893", "archivi-fci-kc-akc-enci"], nota: "Standard FCI #13 corrispondente al Toy Manchester Terrier AKC.", visibilita_flusso2: "B" },
  ],
  "welsh-terrier": [
    { target_kind: "entita_storica", target_id: "ghost-old-black-and-tan-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XVIII-XIX sec.", fonti: ["rawdon-lee-1893"], nota: "Conserva in Galles il tipo originario a pelo duro dell'Old English Black-and-Tan Terrier.", visibilita_flusso2: "B" },
  ],
  airedale: [
    { target_kind: "entita_storica", target_id: "ghost-old-black-and-tan-terrier", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1850-1879", fonti: ["rawdon-lee-1893"], nota: "Incrocio nella valle dell'Aire (Yorkshire) fra Old Black-and-Tan Terrier e Otterhound.", visibilita_flusso2: "B" },
    { target_kind: "canis_record", target_id: "otterhound", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1850-1879", fonti: ["rawdon-lee-1893"], nota: "Secondo parentale documentato dell'Airedale Terrier.", visibilita_flusso2: "A" },
  ],
  "great-anglo-french-tricolour-hound": [
    { target_kind: "canis_record", target_id: "english-foxhound", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XIX sec.", fonti: ["le-couteulx-1890"], nota: "Incrocio sistematico ottocentesco fra grandi segugi francesi (Poitevin/Billy) e Foxhound inglesi.", visibilita_flusso2: "A" },
  ],
  "great-anglo-french-white-and-orange-hound": [
    { target_kind: "canis_record", target_id: "english-foxhound", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "XIX sec.", fonti: ["le-couteulx-1890"], nota: "Incrocio ottocentesco fra Billy/segugi francesi bianco-arancio e Foxhound inglesi.", visibilita_flusso2: "A" },
  ],
  porcelaine: [
    { target_kind: "entita_storica", target_id: "ghost-talbot-chien-blanc", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "moderato", periodo: "XVIII-XIX sec.", fonti: ["du-fouilloux-1561", "le-couteulx-1890"], nota: "Riconducibile ai Chiens Blancs du Roi della Franca Contea, ricostruito in Svizzera dopo la Rivoluzione Francese.", visibilita_flusso2: "B" },
  ],
  billy: [
    { target_kind: "entita_storica", target_id: "ghost-talbot-chien-blanc", tipo_relazione: "predecessore_documentato", livello_attendibilita: "alto", periodo: "1880-1886", fonti: ["le-couteulx-1890"], nota: "Creato da Gaston Hublot du Rivault (Poitou) fondendo le ultime tre stirpi derivate dai Chiens Blancs du Roi (Montemboeuf, Ceris, Larrye).", visibilita_flusso2: "B" },
  ],
  "griffon-nivernais": [
    { target_kind: "entita_storica", target_id: "ghost-chien-gris-saint-louis", tipo_relazione: "relazione_storica_plausibile", livello_attendibilita: "moderato", periodo: "XVI-XX sec.", fonti: ["du-fouilloux-1561", "le-couteulx-1890"], nota: "Tradizionalmente accostato ai Chiens Gris de Saint-Louis; in realta' ricostruito nel 1925 da pochi soggetti del Morvan con Griffon Vendeen e Otterhound.", visibilita_flusso2: "B" },
  ],
  "grand-griffon-vendeen": [
    { target_kind: "entita_storica", target_id: "ghost-chien-gris-saint-louis", tipo_relazione: "contributo_ancestrale_probabile", livello_attendibilita: "moderato", periodo: "XVI-XIX sec.", fonti: ["du-fouilloux-1561", "le-couteulx-1890"], nota: "Ceppo vandeano a pelo ruvido storicamente collegato ai Chiens Gris e ai Chiens Blancs du Roi.", visibilita_flusso2: "B" },
  ],
};

export const VILLAGGI_REGIONALI_26 = {
  "villaggio-afghanistan": { area: "Afghanistan", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione libera centroasiatica campionata da Dog10K in area di crocevia eurasiatico; documentazione storica specifica pre-XX sec. non determinabile (ND), inserita nel continuum pariah centroasiatico.", tipo_stato: "ND" },
  "villaggio-alaska": { area: "Alaska (Stati Uniti d'America)", pred: "ent-continuum-artico-slitta", nota_storica: "Cani di villaggio rurali alaskani campionati in Dog10K: mescolanza storica fra ceppi indigeni artici da slitta e cani euro-americani importati dal XIX-XX secolo.", tipo_stato: "provvisorio" },
  "villaggio-azerbaijan": { area: "Azerbaigian (Caucaso)", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione commensale libera caucasica; coesiste storicamente con grandi landrace pastorali regionali senza libro genealogico.", tipo_stato: "ND" },
  "villaggio-belize": { area: "Belize (America Centrale)", pred: "ent-cani-villaggio-postcoloniali-americhe", nota_storica: "Popolazione di villaggio post-coloniale largamente derivata (>90%) da cani europei introdotti dopo il 1492.", tipo_stato: "ND" },
  "villaggio-bulgaria": { area: "Bulgaria (Balcani)", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione rurale libera balcanica; in Spatola 2022 (Flusso 1) mostra alta eterozigosi (Ho=0.3599) e forte vicinanza al substrato agrario dei pastori continentali europei.", tipo_stato: "ND" },
  "villaggio-cambodia": { area: "Cambogia", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione commensale libera del Sud-Est asiatico; parte del bacino antico est/sud-est asiatico ad alta diversita'.", tipo_stato: "ND" },
  "villaggio-china": { area: "Cina", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione rurale libera cinese (Tugou / cani di villaggio); in Spatola 2022 (Flusso 1) mostra Ho=0.3603 e forte affinita' genetica coi rami basali est-asiatici (Chow/Shar-Pei).", tipo_stato: "provvisorio" },
  "villaggio-congo": { area: "Bacino del Congo (Africa centrale)", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione libera centro-africana dello stesso contesto geografico da cui furono prelevati negli anni '30 i fondatori del Basenji occidentale.", tipo_stato: "ND" },
  "villaggio-costa-rica": { area: "Costa Rica (America Centrale)", pred: "ent-cani-villaggio-postcoloniali-americhe", nota_storica: "Popolazione di villaggio centroamericana post-coloniale (prevalente ascendenza europea post-1492).", tipo_stato: "ND" },
  "villaggio-cuba": { area: "Cuba (Caraibi)", pred: "ent-cani-villaggio-postcoloniali-americhe", nota_storica: "Popolazione libera caraibica moderna derivata da cani europei introdotti dal XVI secolo.", tipo_stato: "ND" },
  "villaggio-fiji": { area: "Isole Figi (Oceania)", pred: "ent-cani-austronesiani-polinesiani", nota_storica: "Popolazione insulare pacifica legata all'espansione austronesiana/polinesiana e fortemente rimescolata con cani europei dal XVIII-XIX sec.", tipo_stato: "provvisorio" },
  "villaggio-french-polynesia": { area: "Polinesia Francese (Oceania)", pred: "ent-cani-austronesiani-polinesiani", nota_storica: "Popolazione insulare polinesiana; storicamente i cani polinesiani ('uri'/'kuri') avevano ruoli commensali, rituali e alimentari prima della massiccia introgressione europea ottocentesca.", tipo_stato: "provvisorio" },
  "villaggio-iran": { area: "Iran", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione libera iranica nella fascia storica della Dual Ancestry vicino-orientale.", tipo_stato: "ND" },
  "villaggio-kenya": { area: "Kenya (Africa orientale)", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione libera dell'Africa orientale (cani di villaggio/boma rurali) ad alta eterozigosi.", tipo_stato: "ND" },
  "villaggio-liberia": { area: "Liberia (Africa occidentale)", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione commensale libera dell'Africa occidentale forestale/costiera.", tipo_stato: "ND" },
  "villaggio-mexico": { area: "Messico", pred: "ent-cani-villaggio-postcoloniali-americhe", nota_storica: "Popolazione libera messicana moderna; pur nello stesso areale degli antichi Itzcuintli, la genomica dimostra predominanza post-coloniale europea (>90%).", tipo_stato: "ND" },
  "villaggio-mongolian-bankhar-dog": { area: "Mongolia (steppe)", pred: "ent-do-khyi-guardiani-asiatici", nota_storica: "CASO SPECIALE: inserito in Dog10K nella categoria Village_Dogs, ma storicamente documentato come landrace pastorale guardiana nomade della Mongolia (Bankhar) usata per proteggere greggi e ger da lupi e leopardi delle nevi; decimato in epoca sovietica e oggetto di recupero contemporaneo.", tipo_stato: "verificato", isBankhar: true },
  "villaggio-myanmar": { area: "Myanmar (Birmania)", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione libera rurale del Sud-Est asiatico continentale.", tipo_stato: "ND" },
  "villaggio-nepal": { area: "Nepal (area himalayana)", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione libera himalayana/pedemontana; coesiste coi guardiani himalayani e coi cani di villaggio indiani.", tipo_stato: "ND" },
  "villaggio-peru": { area: "Perù", pred: "ent-cani-villaggio-postcoloniali-americhe", nota_storica: "Popolazione libera peruviana moderna, geneticamente segnata in larga maggioranza dall'apporto europeo post-1532.", tipo_stato: "ND" },
  "villaggio-philippines": { area: "Filippine ('Askal / Aspin')", pred: "ent-cani-austronesiani-polinesiani", nota_storica: "Popolazione libera filippina ('Askal'/'Aspin') con radici austronesiane e successiva mescolanza coloniale.", tipo_stato: "provvisorio" },
  "villaggio-sri-lanka": { area: "Sri Lanka", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione commensale libera sud-asiatica ('Sinhala Hound' / cane di villaggio locale).", tipo_stato: "ND" },
  "villaggio-tajikistan": { area: "Tagikistan", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione libera centroasiatica; in Spatola 2022 (Flusso 1) mostra alta eterozigosi (Ho=0.3488).", tipo_stato: "ND" },
  "villaggio-thailand": { area: "Thailandia", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione libera sud-est asiatica; in Spatola 2022 (Flusso 1) mostra Ho=0.3480 e affinita' coi ceppi basali est-asiatici.", tipo_stato: "ND" },
  "villaggio-turks-and-caicos-islands": { area: "Isole Turks e Caicos ('Potcake Dog')", pred: "ent-cani-villaggio-postcoloniali-americhe", nota_storica: "Popolazione libera insulare caraibica nota come 'Potcake Dog', formatasi in epoca coloniale da cani europei e nordamericani.", tipo_stato: "provvisorio" },
  "villaggio-uzbekistan": { area: "Uzbekistan", pred: "ent-cani-villaggio-pariah-eurasia-africa", nota_storica: "Popolazione libera centroasiatica lungo le storiche vie carovaniere dell'Asia centrale.", tipo_stato: "ND" },
};

// Allineamento 100% bidirezionale con tutte le cessazioni (1 -> 0) di 07 e 07b!
export const TRASFORMAZIONI_FUNZIONALI_DOCUMENTATE = [
  { canis_id: "lagotto", da: "caccia-riporto-acquatico", a: "rilevamento-tartufi", periodo: "Fine XIX - prima meta' XX sec.", area: "Valli di Comacchio e Romagna", causa: "Bonifiche idrauliche delle paludi romagnole e scomparsa della caccia in barchino", effetto: "Selezione mirata sull'olfatto ipogeo e perdita intenzionale dell'istinto venatorio acquatico (valore 0 nello standard moderno)", livello: "alto", fonti: ["morsiani-lagotto-1996", "talenti-2018"] },
  { canis_id: "bulldog", da: "combattimento-arena-baiting", a: "compagnia-familiare-moderna", periodo: "1835 - 1890", area: "Gran Bretagna", causa: "Divieto legale del bull-baiting (Cruelty to Animals Act 1835) e nascita delle esposizioni canine (1859)", effetto: "Cessazione documentata del combattimento (0) e riconversione estetica con brachicefalia estrema e BOAS", livello: "alto", fonti: ["uk-cruelty-act-1835", "stonehenge-1859", "storia-concetto-razza-ottocento-xxi"] },
  { canis_id: "bull-terrier", da: "combattimento-arena-baiting", a: "esposizione-conformazione", periodo: "1860 - 1920", area: "Birmingham / Gran Bretagna", causa: "Divieti legali e selezione di James Hinks per un cane bianco da esposizione", effetto: "Cessazione del combattimento (0), profilo cranico 'egg-head' progressivo e fortissima perdita di eterozigosi (Ho=0.1481 in Parker 2017)", livello: "alto", fonti: ["rawdon-lee-1893", "parker-2017"] },
  { canis_id: "miniature-bull-terrier", da: "combattimento-arena-baiting", a: "compagnia-familiare-moderna", periodo: "Fine XIX - XX sec.", area: "Inghilterra", causa: "Divieto dei rat-pits/dog-fighting e selezione in taglia ridotta da esposizione e compagnia", effetto: "Cessazione del combattimento (0) e fissazione come razza autonoma (Ho=0.1738 in Parker 2017)", livello: "alto", fonti: ["rawdon-lee-1893", "parker-2017"] },
  { canis_id: "staffordshire", da: "combattimento-arena-baiting", a: "compagnia-familiare-moderna", periodo: "1935 - presente", area: "Staffordshire / Gran Bretagna", causa: "Divieti legali e riconoscimento The Kennel Club (1935) con selezione su docilita' verso l'uomo", effetto: "Cessazione legale del combattimento (0) nel circuito standardizzato KC/FCI", livello: "alto", fonti: ["uk-cruelty-act-1835", "archivi-fci-kc-akc-enci"] },
  { canis_id: "american-staffordshire-terrier", da: "combattimento-arena-baiting", a: "esposizione-conformazione", periodo: "1936 - presente", area: "Stati Uniti d'America", causa: "Iscrizione AKC (1936) per separare ufficialmente le linee da esposizione/compagnia dai registri da pit-fighting", effetto: "Cessazione del combattimento (0) nello standard AKC/FCI #286", livello: "alto", fonti: ["archivi-fci-kc-akc-enci", "parker-2017"] },
  { canis_id: "boston-terrier", da: "combattimento-arena-baiting", a: "compagnia-familiare-moderna", periodo: "1870 - 1893", area: "Boston, Massachusetts (USA)", causa: "Incroci miniaturizzanti e selezione borghese ('American Gentleman') fino al riconoscimento AKC 1893", effetto: "Abbandono completo delle origini pit-fighting (0) a favore di taglia piccola da compagnia", livello: "alto", fonti: ["archivi-fci-kc-akc-enci", "parker-2017"] },
  { canis_id: "sharpei", da: "combattimento-arena-baiting", a: "compagnia-familiare-moderna", periodo: "1973 - presente", area: "Guangdong / Hong Kong -> USA", causa: "Salvataggio internazionale (Matgo Law 1973) orientato al mercato espositivo occidentale", effetto: "Cessazione dell'uso da combattimento (0) e selezione estrema sull'ipertipo rugoso (HAS2)", livello: "alto", fonti: ["parker-2017", "archivi-fci-kc-akc-enci"] },
  { canis_id: "akita", da: "caccia-presa-grossa", a: "combattimento-arena-baiting", periodo: "1868 - 1908 (epoca Meiji)", area: "Odate / Prefettura di Akita (Giappone)", causa: "Diffusione dei combattimenti organizzati a Odate e incroci con Tosa/molossi occidentali", effetto: "Aumento della mole e alterazione del tipo spitz Matagi originario", livello: "alto", fonti: ["nippo-1928", "iconografia-est-asia-classica"] },
  { canis_id: "akita", da: "combattimento-arena-baiting", a: "guardia-proprieta-insediamenti", periodo: "1908 - 1955", area: "Giappone", causa: "Divieto dei combattimenti e designazione a Monumento Naturale (1931), seguita dal recupero post-WWII", effetto: "Cessazione documentata dei combattimenti (0) e rifocalizzazione su guardia e compagnia", livello: "alto", fonti: ["nippo-1928", "archivi-fci-kc-akc-enci"] },
  { canis_id: "american-akita", da: "combattimento-arena-baiting", a: "compagnia-familiare-moderna", periodo: "1945 - 1972", area: "Giappone -> Stati Uniti d'America", causa: "Importazione post-bellica della linea Dewa negli USA come cane da compagnia e guardia", effetto: "Cessazione dei combattimenti (0) e fissazione AKC (1972) / FCI #344 (1999)", livello: "alto", fonti: ["nippo-1928", "archivi-fci-kc-akc-enci"] },
  { canis_id: "tosa-inu", da: "combattimento-arena-baiting", a: "guardia-proprieta-insediamenti", periodo: "Fine XX - XXI sec. (giurisdizioni FCI occidentali)", area: "Europa, Nord America, Australia", causa: "Legislazioni penali nazionali contro i combattimenti tra animali (mentre in alcune prefetture giapponesi persiste il token ritualizzato)", effetto: "Divieto legale del combattimento (0 nelle giurisdizioni occidentali) e restrizioni normative", livello: "alto", fonti: ["archivi-fci-kc-akc-enci"] },
  { canis_id: "poodle", da: "caccia-riporto-acquatico", a: "compagnia-familiare-moderna", periodo: "XVIII - XX sec.", area: "Francia, Germania, Europa", causa: "Diffusione dei Retriever britannici nella caccia in acqua e successo come cane da salotto, circo ed esposizione", effetto: "La tosatura funzionale da nuoto ('a leone') si trasforma in toelettatura estetica da ring", livello: "alto", fonti: ["buffon-1755", "archivi-fci-kc-akc-enci"] },
  { canis_id: "weimaraner", da: "caccia-pista-olfattiva", a: "caccia-ferma", periodo: "XIX sec. (consolidato 1890-1897)", area: "Turingia / Weimar (Germania)", causa: "Declino delle cacce feudali col Leithund e diffusione della caccia col fucile da piuma", effetto: "Riconversione a cane da ferma polivalente con libro genealogico chiuso dal 1897", livello: "alto", fonti: ["strebel-1904", "storia-razze-moderne-sintesi"] },
  { canis_id: "dalmata", da: "scorta-carrozze-carovane", a: "compagnia-familiare-moderna", periodo: "Inizio XX sec.", area: "Gran Bretagna, USA, Europa", causa: "Sostituzione delle carrozze a cavalli con i veicoli a motore", effetto: "Cessazione della funzione di coaching dog (0 moderno) e selezione sulle macchie (Ne=69, Vasiliadis 2020)", livello: "alto", fonti: ["bewick-1790", "vasiliadis-2020"] },
  { canis_id: "gsd", da: "cond-ovini-caprini", a: "difesa-personale-polizia-militare", periodo: "1899 - 1920", area: "Germania, poi mondiale", causa: "Industrializzazione, calo della pastorizia tedesca e scelta strategica di Max von Stephanitz (SV)", effetto: "Riconversione a cane di servizio militare/polizia/guida e frattura linee lavoro vs show", livello: "alto", fonti: ["stephanitz-1901", "storia-razze-moderne-sintesi"] },
  { canis_id: "saarloos", da: "difesa-personale-polizia-militare", a: "compagnia-familiare-moderna", periodo: "1935 - 1975", area: "Paesi Bassi", causa: "L'eredità comportamentale lupina (prudenza/evitamento dell'estraneo) rese la razza inadatta alla difesa aggressiva di polizia ipotizzata inizialmente", effetto: "Abbandono dell'uso di polizia/attacco (0) a favore di compagnia esperta (e temporaneo uso storico come cane guida)", livello: "alto", fonti: ["storia-razze-moderne-sintesi", "archivi-fci-kc-akc-enci"] },
  { canis_id: "lundehund", da: "caccia-tana", a: "compagnia-familiare-moderna", periodo: "Fine XIX - meta' XX sec.", area: "Isole Lofoten / Værøy (Norvegia)", causa: "Introduzione delle reti da uccellagione e tutela legale della pulcinella di mare", effetto: "Cessazione della caccia in falesia (0), bottleneck a 5-6 fondatori e outcrossing NKK dal 2014", livello: "alto", fonti: ["bovenkerk-2021-lundehund"] },
  { canis_id: "otterhound", da: "caccia-pista-olfattiva", a: "compagnia-familiare-moderna", periodo: "1978 - presente", area: "Gran Bretagna", causa: "Divieto legale della caccia alla lontra nel Regno Unito (1978)", effetto: "Cessazione della caccia specialistica alla lontra (0) e vulnerabilita' demografica", livello: "alto", fonti: ["archivi-fci-kc-akc-enci"] },
  { canis_id: "bouvier-des-flandres", da: "trazione-carretto-soma", a: "difesa-personale-polizia-militare", periodo: "WWI - meta' XX sec.", area: "Fiandre (Belgio)", causa: "Motorizzazione e divieto legale del traino canino su strada in Belgio, uniti all'impiego militare nella WWI", effetto: "Cessazione del traino di carretti/zangole (0) e selezione per difesa, polizia e compagnia", livello: "alto", fonti: ["archivi-fci-kc-akc-enci"] },
  { canis_id: "rottweiler", da: "cond-bovini-droving", a: "difesa-personale-polizia-militare", periodo: "1900 - 1914", area: "Germania", causa: "Divieto del trasporto su strada dei bovini e avvento della ferrovia", effetto: "Cessazione del traino carretto urbano (0) e rilancio dal 1910 come cane di polizia", livello: "alto", fonti: ["strebel-1904", "archivi-fci-kc-akc-enci"] },
  { canis_id: "yorkshire", da: "controllo-nocivi-ratting", a: "compagnia-familiare-moderna", periodo: "1870 - 1900", area: "Yorkshire / Gran Bretagna", causa: "Successo nelle esposizioni vittoriane e selezione per taglia toy e mantello lungo da salotto", effetto: "Miniaturizzazione estrema e abbandono della derattizzazione nelle filande", livello: "alto", fonti: ["rawdon-lee-1893", "kc-stud-book-1874"] },
  { canis_id: "saint-bernard", da: "soccorso-alpino-valanghe", a: "compagnia-familiare-moderna", periodo: "1855 - XX sec.", area: "Svizzera / Europa", causa: "Incrocio col Terranova (1855), trafori alpini e selezione espositiva sulla mole gigante", effetto: "Trasformazione dal cane agile da pista (Barry I) a gigante da compagnia ed esposizione", livello: "alto", fonti: ["heim-1914", "stonehenge-1859"] },
  { canis_id: "portuguese-water", da: "pesca-assistenza-reti", a: "compagnia-familiare-moderna", periodo: "1930 - 1970", area: "Algarve (Portogallo) -> USA", causa: "Meccanizzazione della pesca costiera portoghese", effetto: "Crollo numerico e salvataggio come cane da compagnia ed esposizione", livello: "alto", fonti: ["archivi-fci-kc-akc-enci", "parker-2017"] },
  { canis_id: "terranova", da: "pesca-assistenza-reti", a: "soccorso-acquatico", periodo: "1780 - 1890", area: "Terranova -> Gran Bretagna", causa: "Importazione nelle tenute britanniche e selezione vittoriana su mole e mantello nero solido", effetto: "Passaggio da ausiliario dei pescatori a cane da salvataggio nautico e compagnia", livello: "alto", fonti: ["bondeson-2015", "bewick-1790"] },
  { canis_id: "labrador", da: "pesca-assistenza-reti", a: "caccia-riporto-acquatico", periodo: "1814 - 1903", area: "Terranova -> Gran Bretagna", causa: "Importazione dello St. John's Dog nelle tenute venatorie britanniche", effetto: "Specializzazione come retriever venatorio e poi cane guida/rilevamento", livello: "alto", fonti: ["rawdon-lee-1893", "archivi-fci-kc-akc-enci"] },
  { canis_id: "husky", da: "trazione-slitta", a: "corse-cinodromo-sport", periodo: "1908 - 1930", area: "Chukotka -> Alaska (Nome)", causa: "Gare All-Alaska Sweepstakes (1908) e staffetta del siero di Nome (1925)", effetto: "Passaggio dal traino di sussistenza artico allo sleddog sportivo e alla compagnia", livello: "alto", fonti: ["feuerborn-2021", "archivi-fci-kc-akc-enci"] },
];

// Grandi colli di bottiglia storici qualitativi (senza numero unico di fondatori in 11b ma storicamente cruciali per 10)
export const COLLI_DI_BOTTIGLIA_STORICI_QUALITATIVI = [
  { canis_id: "wolfhound", periodo: "1862-1885", natura: "recupero_da_pochi_fondatori", meccanismo: "Ricostruzione ottocentesca del cap. George Augustus Graham incrociando gli ultimi rari soggetti irlandesi con Scottish Deerhound, Alano e Borzoi.", effetti: "Bassa eterozigosi moderna (Ho=0.1977 in Parker 2017).", fonti: ["rawdon-lee-1893", "parker-2017"] },
  { canis_id: "cavalier", periodo: "1926-1945", natura: "recupero_da_pochi_fondatori", meccanismo: "Premio di Roswell Eldridge al Crufts (1926) per ricreare il muso lungo dei ritratti Stuart a partire da un ristrettissimo nucleo di King Charles Spaniel (stallone 'Ann's Son').", effetti: "Elevata consanguineita' storica ed alta incidenza di patologie ereditarie (MVD, siringomielia; Ho=0.2072 in Parker 2017).", fonti: ["storia-concetto-razza-ottocento-xxi", "parker-2017"] },
  { canis_id: "neapolitan", periodo: "1946-1949", natura: "recupero_da_pochi_fondatori", meccanismo: "Individuazione di 8 soggetti campani alla mostra di Napoli del 1946 da parte di Piero Scanziani (capostipite 'Guaglione') e chiusura selettiva sull'ipertipo rugoso.", effetti: "Forte consanguineita' misurata in Talenti 2018 (F=0.318).", fonti: ["talenti-2018", "archivi-fci-kc-akc-enci"] },
  { canis_id: "sharpei", periodo: "1973-1980", natura: "recupero_da_pochi_fondatori", meccanismo: "Appello di Matgo Law da Hong Kong (1973) per salvare la razza con un piccolo nucleo esportato negli USA e intensa selezione sull'allele HAS2 delle rughe.", effetti: " Marcato effetto fondatore nella popolazione occidentale rispetto al tipo tradizionale 'bone-mouth'.", fonti: ["parker-2017", "archivi-fci-kc-akc-enci"] },
  { canis_id: "portuguese-water", periodo: "1930-1972", natura: "recupero_da_pochi_fondatori", meccanismo: "Salvataggio da due sole linee principali ('Leão' di Vasco Bensaude negli anni '30 e canile Alvalade di Conchita Cintrón, ~50 cani censiti nel 1970).", effetti: "Forte strutturazione genealogica moderna.", fonti: ["parker-2017", "archivi-fci-kc-akc-enci"] },
  { canis_id: "komondor", periodo: "1944-1948", natura: "crisi_bellica_o_demografica", meccanismo: "Decimazione durante l'occupazione e i combattimenti della Seconda Guerra Mondiale in Ungheria (uccisi mentre difendevano le fattorie).", effetti: "Ricostruzione postbellica da poche decine di esemplari (Ho=0.2211 in Parker 2017).", fonti: ["parker-2017", "archivi-fci-kc-akc-enci"] },
  { canis_id: "kuvasz", periodo: "1944-1948", natura: "crisi_bellica_o_demografica", meccanismo: "Quasi estinzione in Ungheria alla fine della Seconda Guerra Mondiale (<30 soggetti registrati superstiti).", effetti: "Ricostruzione postbellica su base genealogica ristretta.", fonti: ["parker-2017", "archivi-fci-kc-akc-enci"] },
  { canis_id: "dogue", periodo: "1940-1960", natura: "crisi_bellica_o_demografica", meccanismo: "Grave contrazione demografica in Francia durante e dopo la Seconda Guerra Mondiale, seguita dal recupero guidato da Raymond Triquet.", effetti: "Bassa eterozigosi moderna (Ho=0.2078 in Parker 2017).", fonti: ["parker-2017", "archivi-fci-kc-akc-enci"] },
  { canis_id: "basenji", periodo: "1936-1988", natura: "recupero_da_pochi_fondatori", meccanismo: "Popolazione occidentale fondata su pochissimi soggetti importati dall'Ituri/Congo negli anni '30-'50 (con riapertura mirata del registro AKC nel 1987-88 per 13 nuovi soggetti africani).", effetti: "Una delle eterozigosi piu' basse tra le razze moderne in Parker 2017 (Ho=0.1639).", fonti: ["parker-2017", "archivi-fci-kc-akc-enci"] },
  { canis_id: "volpino", periodo: "1965-1984", natura: "crisi_bellica_o_demografica", meccanismo: "Crollo delle iscrizioni ufficiali ENCI (5 soli soggetti iscritti nel 1965, zero per alcuni anni) seguito dal recupero su ceppi rurali laziali/toscani.", effetti: "CASO STUDIO: malgrado il crollo del libro ufficiale, il recupero da cani di fattoria non imparentati ha preservato altissima eterozigosi (Ho=0.3315 in Parker 2017!).", fonti: ["talenti-2018", "parker-2017", "archivi-fci-kc-akc-enci"] },
];
