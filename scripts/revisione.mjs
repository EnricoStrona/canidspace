// Quinto passo (dopo rifiniture.mjs): regole nate dalla revisione indipendente del 2 gennaio 2027.
// Che cosa può dirsi "documentato", date che non sono nascite, fonti delle voci, parenti dal DNA.
import { RICERCA } from "./percorsi.mjs";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const json = (p) => JSON.parse(readFileSync(resolve(APP, p), "utf8"));
const OUT = "src/data/generated/canis-v2.json";
const d = json(OUT);
const byId = new Map(d.taxa.map((t) => [t.id, t]));
const need = (x, what) => { if (!x) throw new Error(`revisione: manca ${what}`); return x; };

// 1. Fonti. Le sintesi fatte con l'IA e i registri non bastano per dire "documentato".
const F = json("data-2.0/fonti.json");
for (const id of F.togliere) delete d.fonti[id];
Object.assign(d.fonti["rawdon-lee-1893"], { url_diretto: "https://archive.org/search?query=title%3A%28modern+dogs+of+great+britain%29+AND+creator%3Alee" }); // i tre volumi
for (const [id, item] of Object.entries({ "arriano-ii-dc": "arrianoncoursing00arri", "gaston-phebus-1387": "LaChasseDeGastonPhoebusLavallee", "marco-polo-1298": "bookofsermarcopo00polo", "lex-salica-vi": "lexsalicatentex02kerngoog" })) d.fonti[id].url_diretto ??= `https://archive.org/details/${item}`;
for (const [id, url] of Object.entries({ // pagine aperte o trovate il 2 gennaio 2027
  "uk-cruelty-act-1835": "https://statutes.org.uk/site/the-statutes/nineteenth-century/1835-5-6-william-4-c-59-cruelty-to-animals-act/",
  "stradano-1578": "https://donum.uliege.be/handle/2268.1/1899",
  "leggi-germaniche-vii": "https://www.dmgh.de/mgh_ll_nat_germ_5_2/index.htm",
  "mantegna-camera-sposi-1474": "https://smarthistory.org/andrea-mantegna-camera-picta-camera-degli-sposi",
  "menzel-1960": "https://www.deutsche-digitale-bibliothek.de/item/ETFW7ZMOSAPRMMWW2VXWN4TQRXNT53HO",
})) need(d.fonti[id], id).url_diretto ??= url;
for (const id of F.associazioni) need(d.fonti[id], id).registro = true; // registri, club e associazioni di razza
const weak = (id) => !d.fonti[id] || Boolean(d.fonti[id].sintesi || d.fonti[id].registro);
const GENERAL = new Set(["parker-2017", "frantz-2016", "meadows-2023"]); // studi su tutte le razze: non documentano un singolo incrocio

// 2. Legami.
const BETTER = { // prova più adatta di quella citata
  "lupo-euroasiatico>clc": ["caniglia-2018", "smetanova-2015"], "gsd>clc": ["caniglia-2018", "smetanova-2015"],
  "lupo-euroasiatico>saarloos": ["bacova-2025"], "gsd>saarloos": ["bacova-2025"],
  "ghost-tweed-water-spaniel>golden": ["guisachan-1868"], "ghost-old-black-and-tan-terrier>airedale": ["leighton-1910", "rawdon-lee-1893"], "otterhound>airedale": ["leighton-1910", "rawdon-lee-1893"],
  "ghost-old-english-bulldog>french-bulldog": ["leighton-1910"], "ghost-bull-and-terrier>bull-terrier": ["rawdon-lee-1893", "leighton-1910"],
  "ghost-cane-ospizio-san-bernardo-antico>saint-bernard": ["leighton-1910", "hamilton-smith-1840", "rawdon-lee-1893"], "newfoundland>saint-bernard": ["leighton-1910"],
  "lupo-nordoccidentale>american-wolfdog": ["caniglia-2018"], "gsd>american-wolfdog": ["caniglia-2018"],
  "labrador>labradoodle": ["ali-2020"], "poodle>labradoodle": ["ali-2020"],
  "saint-bernard>leonberger": ["strebel-1904", "shaw-1881"], "newfoundland>leonberger": ["shaw-1881"], "great-pyrenees>leonberger": ["shaw-1881"],
  "hanoverian>bavarian-hound": ["strebel-1904", "beckmann-1894"], "ghost-leithund-tedesco>hanoverian": ["strebel-1904", "beckmann-1894"],
  "ghost-old-black-and-tan-terrier>welsh-terrier": ["leighton-1910", "rawdon-lee-1893"], "ghost-old-black-and-tan-terrier>english-toy": ["leighton-1910", "shaw-1881"],
  "ghost-st-johns-water-dog>labrador": ["rawdon-lee-1893", "leighton-1910"], // Bondeson 2015 parla solo del mantello del Terranova
  // incroci recenti, 2 gennaio 2027: studi letti al posto dei registri di razza
  "mastiff>bullmastiff": ["hsu-2023"],
  "bulldog>bullmastiff": ["hsu-2023"],
  "chow>eurasier": ["gerber-2015"],
  "keeshond>eurasier": ["gerber-2015"],
  "samoyed>eurasier": ["gerber-2015"],
  "bulldog>continental-bulldog": ["pedersen-2016"],
  "olde-bulldogge>continental-bulldog": ["pedersen-2016"],
  "bulldog>olde-bulldogge": ["pedersen-2016"],
  "american-bulldog>olde-bulldogge": ["pedersen-2016"],
  "bullmastiff>olde-bulldogge": ["olde-bulldogge-wikipedia"],
  "ghost-old-english-bulldog>bulldog": ["pedersen-2016"],
  "ghost-old-english-bulldog>american-bulldog": ["pedersen-2016"],
  "bull-terrier>mini-bull": ["hadji-rasouliha-2019"],
  "akita>american-akita": ["klutsch-2010"],
  "husky>tamaskan": ["lin-2025"],
  "malamute>tamaskan": ["lin-2025"],
  "gsd>tamaskan": ["tamaskan-wikipedia"],
  "yorkshire>biewer": ["radko-2021"],
  "rat-terrier>american-hairless": ["parker-2017-nudi"],
  "gsd>white-swiss": ["beckers-2022"],
  "chow>elo": ["buckley-2025"],
  "scottish>cesky-terrier": ["dizionario-veterinario-2021"],
  "sealyham>cesky-terrier": ["dizionario-veterinario-2021"],
  "ghost-bull-and-terrier>staffordshire": ["pegram-2020"],
  "fox-terrier>kromfohrlander": ["segert-2019"],
  "pbgv>kromfohrlander": ["segert-2019"],
  "giant-schnauzer>black-russian": ["brt-wikipedia"],
  "airedale>black-russian": ["brt-wikipedia"],
  "rottweiler>black-russian": ["brt-wikipedia"],
  "newfoundland>black-russian": ["brt-wikipedia"],
  "gsd>hovawart": ["hovawart-wikipedia"],
  "newfoundland>hovawart": ["hovawart-wikipedia"],
  "leonberger>hovawart": ["hovawart-wikipedia"],
  "kuvasz>hovawart": ["hovawart-wikipedia"],
  "eurasier>elo": ["elo-wikipedia"],
  "bobtail>elo": ["elo-wikipedia"],
  "dalmatian>elo": ["elo-wikipedia"],
  "borzoi>silken": ["silken-wikipedia"],
  "gsd>east-european": ["east-european-wikipedia"],
};
// La fonte mostra un cane simile, non una discendenza; per i cani americani il DNA trova pochissimo degli antichi (Ní Leathlobhair 2018).
const ONLY_PROBABLE = new Set(["ent-guardiani-transumanza-eurasiatica>spanish-mastiff", "ghost-techichi-itzcuintli-precolombiani>xolo", "ghost-techichi-itzcuintli-precolombiani>peruvian",
  // letta la fonte: nomina le razze solo in generale, non ne parla affatto o lo dà come opinione
  "lupo-nordoccidentale>american-wolfdog", "gsd>american-wolfdog", "ghost-st-johns-water-dog>golden", "irish-setter>golden",
  "ghost-old-english-bulldog>bullmastiff", "ghost-st-johns-water-dog>curly", "ghost-paisley-clydesdale-terrier>yorkshire", "skye>ghost-paisley-clydesdale-terrier",
  // riletti il 2 gennaio 2027: la fonte non nomina la razza, o dice una cosa diversa
  "ghost-bullenbeisser>great-dane", "ghost-talbot-chien-blanc>billy", "english-foxhound>anglo-francais-tricolore", "english-foxhound>anglo-francais-orange",
  "ghost-cane-ospizio-san-bernardo-antico>saint-bernard", // le fonti dicono che i vecchi cani quasi sparirono
  // la fonte lo dà come ipotesi, oppure c'è soltanto Wikipedia
  "bullmastiff>olde-bulldogge",
  "gsd>tamaskan",
  "ghost-bull-and-terrier>staffordshire",
  "fox-terrier>kromfohrlander",
  "pbgv>kromfohrlander",
  "giant-schnauzer>black-russian",
  "airedale>black-russian",
  "rottweiler>black-russian",
  "newfoundland>black-russian",
  "gsd>hovawart",
  "newfoundland>hovawart",
  "leonberger>hovawart",
  "kuvasz>hovawart",
  "eurasier>elo",
  "bobtail>elo",
  "dalmatian>elo",
  "borzoi>silken",
  "gsd>east-european",
]);
const NOTES = { // la nota diceva più della fonte
  "ghost-bull-and-terrier>bull-terrier": "James Hinks, a Birmingham, lo ottenne dai primi anni Cinquanta dell'Ottocento incrociando il Bull-and-Terrier con il White English Terrier.",
  "lupo-euroasiatico>saarloos": "La prima lupa veniva dallo zoo di Rotterdam. Altre, probabilmente quattro, furono aggiunte dopo, l'ultima nel 1963.",
  "ghost-cane-ospizio-san-bernardo-antico>saint-bernard": "Discendenza possibile, non dimostrata. Hamilton Smith (1840) riporta che i vecchi cani furono quasi distrutti da una malattia prima del 1820 e che allora fu introdotta la razza nuova. Lee (1893) parla di un solo cane sopravvissuto, ma qualche decennio più tardi.",
  "newfoundland>saint-bernard": "Incrocio fatto all'Ospizio per ricostituire i cani dopo una malattia e una valanga, secondo Leighton (1910), che nomina anche i cani dei Pirenei. Le fonti non concordano sulla data: il 1855 è quello indicato di solito, ma nessuna delle fonti lette lo dice.",
  "saint-bernard>leonberger": "Strebel lo dice nato da San Bernardo incrociati con cani simili a pelo lungo. Una lettera riportata da Shaw (1881) dice che lo stesso Essig dichiarava San Bernardo, Terranova e cane dei Pirenei. L'anno 1846 è quello indicato di solito: le fonti lette non lo danno.",
  "newfoundland>leonberger": "Lo dichiarava Essig, che creò la razza, secondo una lettera riportata da Shaw (1881). Chi scrive la lettera non considerava il Leonberger una vera razza.",
  "great-pyrenees>leonberger": "Lo dichiarava Essig, che creò la razza, secondo una lettera riportata da Shaw (1881). Un'altra lettera dice che i cani dei Pirenei furono aggiunti dopo.",
  "hanoverian>bavarian-hound": "Segugi di Hannover portati in Baviera e incrociati con i cani da traccia locali. Strebel nomina prima il principe Thurn und Taxis, verso il 1860, poi il barone von Karg-Bebenburg.",
  "ghost-leithund-tedesco>hanoverian": "Nasce dalla fusione di tre ceppi: in quello del Solling Strebel vede gli ultimi resti del vecchio Leithund.",
  "ghost-bullenbeisser>great-dane": "Non verificato. Strebel lega l'Alano ai grandi cani da caccia chiamati Hatzrüden e vede il Bullenbeisser come una forma più piccola della stessa Dogge, non come suo antenato.",
  "ghost-bullenbeisser>boxer": "Strebel (1904) presenta il Boxer come il vecchio Bullenbeisser tedesco riportato in vita, con l'uso di bulldog inglesi.",
  "bulldog>boxer": "Strebel scrive che all'inizio si usarono bulldog inglesi per ricostruire il Boxer.",
  "ghost-talbot-chien-blanc>billy": "Non verificato. Si racconta che Gaston Hublot du Rivault lo creò a fine Ottocento dalle ultime stirpi dei cani bianchi del re. Le Couteulx (1890) non nomina il Billy e dà la stirpe Céris per scomparsa.",
  "english-foxhound>anglo-francais-tricolore": "Le Couteulx (1890) elenca incroci già abituali tra Foxhound e segugi francesi, compreso quello del Poitou. Non nomina questa razza, che prese nome più tardi.",
  "english-foxhound>anglo-francais-orange": "Le Couteulx (1890) elenca incroci già abituali tra Foxhound e segugi francesi. Non parla di cani bianco-arancio né di questa razza: il legame preciso non è verificato.",
  "ghost-old-black-and-tan-terrier>manchester": "Lee (1893) lo dice nato dal vecchio terrier nero focato, incrociato tra il 1850 e il 1860 con un cane più leggero. Pensa a un piccolo levriero, ma non ne è certo.",
  "ghost-old-black-and-tan-terrier>english-toy": "È la forma piccola del terrier nero focato: Shaw (1881) e Leighton (1910) danno a tutte e due lo stesso standard.",
  "ghost-old-black-and-tan-terrier>welsh-terrier": "Per Leighton (1910) è lo stesso cane del vecchio terrier nero focato a pelo duro. Lee (1893) è d'accordo sul tipo, ma lo ricorda anche nel nord dell'Inghilterra e dubita che sia solo gallese.",
  "poodle>pudelpointer": "Strebel (1904) lo descrive come incrocio voluto tra Barbone e Pointer. L'anno 1881 è quello indicato di solito: Strebel non lo dà.",
  "ghost-st-johns-water-dog>labrador": "Lee (1893) usa «St. John» e «Labrador» come due nomi dello stesso cane arrivato da Terranova. I nomi dei nobili che lo importarono non sono nelle fonti lette.",
  "mastiff>bullmastiff": "Uno studio genetico del 2023 lo descrive come incrocio fra Mastiff (60%) e Bulldog (40%), nato in Gran Bretagna a metà Ottocento e usato dai guardiacaccia. La razza chiusa di oggi parte dal 1924.",
  "bulldog>bullmastiff": "È l'altro genitore, con una quota indicata al 40%. Lo studio dice Bulldog, senza precisare se fosse il tipo antico o quello di oggi.",
  "chow>eurasier": "Uno studio genetico sull'Eurasier (2015) dice che la razza fu fondata negli anni Sessanta incrociando Wolfsspitz, Chow Chow e Samoiedo. Secondo Wikipedia il Samoiedo arrivò per ultimo, circa dodici anni dopo.",
  "keeshond>eurasier": "Uno studio genetico sull'Eurasier (2015) dice che la razza fu fondata negli anni Sessanta incrociando Wolfsspitz, Chow Chow e Samoiedo. Secondo Wikipedia il Samoiedo arrivò per ultimo, circa dodici anni dopo.",
  "samoyed>eurasier": "Uno studio genetico sull'Eurasier (2015) dice che la razza fu fondata negli anni Sessanta incrociando Wolfsspitz, Chow Chow e Samoiedo. Secondo Wikipedia il Samoiedo arrivò per ultimo, circa dodici anni dopo.",
  "bulldog>continental-bulldog": "Uno studio sul Bulldog inglese (2016) racconta che allevatori svizzeri lo incrociarono con l'Olde English Bulldogge, per avere cani più sani. Secondo Wikipedia i primi nacquero nel 2001 da Imelda Angehrn.",
  "olde-bulldogge>continental-bulldog": "Uno studio sul Bulldog inglese (2016) racconta che allevatori svizzeri lo incrociarono con l'Olde English Bulldogge, per avere cani più sani. Secondo Wikipedia i primi nacquero nel 2001 da Imelda Angehrn.",
  "bulldog>olde-bulldogge": "Ricostruzione moderna del vecchio bulldog: lo studio del 2016 elenca Bulldog inglese, American Bulldog, American Pit Bull Terrier e Mastiff.",
  "american-bulldog>olde-bulldogge": "Ricostruzione moderna del vecchio bulldog: lo studio del 2016 elenca Bulldog inglese, American Bulldog, American Pit Bull Terrier e Mastiff.",
  "bullmastiff>olde-bulldogge": "Non confermato: Wikipedia indica un sesto di Bullmastiff, mentre uno studio del 2016 scrive Mastiff.",
  "ghost-old-english-bulldog>bulldog": "Dopo il divieto dei combattimenti del 1835 la razza rischiò di sparire. Pochi appassionati la tennero viva e la cambiarono molto: muso più corto, corpo più basso, carattere più mite.",
  "ghost-old-english-bulldog>american-bulldog": "Uno studio del 2016 lo considera una razza costruita, che ha una parte dei suoi antenati nel vecchio bulldog inglese. Non dice quanta.",
  "bull-terrier>mini-bull": "All'inizio la razza non aveva limiti di taglia e i cani più piccoli erano una varietà del Bull Terrier. Poi i due gruppi si sono separati.",
  "akita>american-akita": "Deriva dall'Akita giapponese ed è diventato più grande. L'arrivo negli Stati Uniti con i militari dopo il 1945 è il racconto abituale: la fonte letta non ne parla.",
  "husky>tamaskan": "Uno studio genetico del 2025 lo dice nato nel Regno Unito negli anni Ottanta da Husky, Malamute e altre razze, scelti per farlo somigliare a un lupo.",
  "malamute>tamaskan": "Uno studio genetico del 2025 lo dice nato nel Regno Unito negli anni Ottanta da Husky, Malamute e altre razze, scelti per farlo somigliare a un lupo.",
  "gsd>tamaskan": "Lo dice Wikipedia, che avverte: i registri di allora erano tenuti male e gli antenati di molti cani non si conoscono.",
  "yorkshire>biewer": "Nato in Germania nel 1984 scegliendo cuccioli con il bianco. In uno studio del 2021 il suo DNA sta nello stesso gruppo dello Yorkshire Terrier.",
  "rat-terrier>american-hairless": "Il Rat Terrier è il suo predecessore. Si ritiene che il primo cucciolo nudo sia nato nel 1972; lo stesso studio ha trovato il gene della mancanza di pelo.",
  "gsd>white-swiss": "Nasce dai Pastori tedeschi bianchi. Secondo Wikipedia lo standard tedesco escluse il mantello bianco nel 1933, e la varietà continuò negli Stati Uniti e in Canada.",
  "chow>elo": "Uno studio genetico del 2025 conferma che l'Elo ha antenati Chow Chow.",
  "scottish>cesky-terrier": "Razza cecoslovacca nata da Scottish Terrier e Sealyham Terrier, secondo un dizionario veterinario del 2021. Wikipedia aggiunge il nome di chi la creò, František Horák, e l'anno 1948.",
  "sealyham>cesky-terrier": "Razza cecoslovacca nata da Scottish Terrier e Sealyham Terrier, secondo un dizionario veterinario del 2021. Wikipedia aggiunge il nome di chi la creò, František Horák, e l'anno 1948.",
  "ghost-bull-and-terrier>staffordshire": "Uno studio del 2020 riporta l'origine come ipotesi: incroci fra bulldog e terrier inglesi, a Birmingham e nello Staffordshire, per i combattimenti.",
  "fox-terrier>kromfohrlander": "La razza parte da due soli cani, dopo la Seconda guerra mondiale. Erano probabilmente un Fox Terrier e un Griffon vandeano, ma lo studio del 2019 dice che le razze esatte restano incerte.",
  "pbgv>kromfohrlander": "La razza parte da due soli cani, dopo la Seconda guerra mondiale. Erano probabilmente un Fox Terrier e un Griffon vandeano, ma lo studio del 2019 dice che le razze esatte restano incerte.",
  "giant-schnauzer>black-russian": "Wikipedia lo elenca fra le razze usate nel canile militare sovietico Stella Rossa, insieme a cani da pastore del Caucaso e della Russia meridionale. Non abbiamo trovato una seconda fonte adatta.",
  "airedale>black-russian": "Wikipedia lo elenca fra le razze usate nel canile militare sovietico Stella Rossa, insieme a cani da pastore del Caucaso e della Russia meridionale. Non abbiamo trovato una seconda fonte adatta.",
  "rottweiler>black-russian": "Wikipedia lo elenca fra le razze usate nel canile militare sovietico Stella Rossa, insieme a cani da pastore del Caucaso e della Russia meridionale. Non abbiamo trovato una seconda fonte adatta.",
  "newfoundland>black-russian": "Wikipedia lo elenca fra le razze usate nel canile militare sovietico Stella Rossa, insieme a cani da pastore del Caucaso e della Russia meridionale. Non abbiamo trovato una seconda fonte adatta.",
  "gsd>hovawart": "Wikipedia in tedesco lo elenca fra le razze che König incrociò dal 1922 con cani di fattoria locali. Non abbiamo trovato una seconda fonte adatta.",
  "newfoundland>hovawart": "Wikipedia in tedesco lo elenca fra le razze che König incrociò dal 1922 con cani di fattoria locali. Non abbiamo trovato una seconda fonte adatta.",
  "leonberger>hovawart": "Wikipedia in tedesco lo elenca fra le razze che König incrociò dal 1922 con cani di fattoria locali. Non abbiamo trovato una seconda fonte adatta.",
  "kuvasz>hovawart": "Wikipedia in tedesco lo elenca fra le razze che König incrociò dal 1922 con cani di fattoria locali. Non abbiamo trovato una seconda fonte adatta.",
  "eurasier>elo": "Wikipedia in tedesco: progetto iniziato nel 1987 con Eurasier, Bobtail e Chow Chow; Samoiedo e Dalmata furono aggiunti dopo. Solo il Chow Chow ha anche la conferma del DNA.",
  "bobtail>elo": "Wikipedia in tedesco: progetto iniziato nel 1987 con Eurasier, Bobtail e Chow Chow; Samoiedo e Dalmata furono aggiunti dopo. Solo il Chow Chow ha anche la conferma del DNA.",
  "dalmatian>elo": "Wikipedia in tedesco: progetto iniziato nel 1987 con Eurasier, Bobtail e Chow Chow; Samoiedo e Dalmata furono aggiunti dopo. Solo il Chow Chow ha anche la conferma del DNA.",
  "borzoi>silken": "Wikipedia dice che Francie Stull usò le sue linee di Borzoi e di Lurcher; la prima cucciolata è del 1985. Non abbiamo trovato una seconda fonte adatta.",
  "gsd>east-european": "Selezionato in Unione Sovietica da Pastori tedeschi importati negli anni Venti, secondo Wikipedia. Il DNA va d'accordo: il Pastore tedesco è il suo vicino più stretto.",
};
const PERIODS = { "newfoundland>saint-bernard": "XIX sec.", "gsd>lupo-italiano": "metà degli anni '60", "saint-bernard>leonberger": "prima del 1876", "newfoundland>leonberger": "prima del 1876", "great-pyrenees>leonberger": "prima del 1876", "hanoverian>bavarian-hound": "1860-1885", "poodle>pudelpointer": "fine XIX sec.", "pointer>pudelpointer": "fine XIX sec." };
const ROMAN = { XIII: 13, XIV: 14, XV: 15, XVI: 16, XVII: 17, XVIII: 18, XIX: 19, XX: 20, XXI: 21 };
const startYear = (label) => {
  const y = /\d{4}/.exec(label ?? "")?.[0], s = /\b(X[XVI]*)\b/.exec(label ?? "")?.[1], dec = /Anni '(\d0)/i.exec(label ?? "")?.[1];
  return y ? +y : dec ? 1900 + +dec : s ? (ROMAN[s] - 1) * 100 + 1 : null;
};
/** Fine del periodo del legame: una fonte uscita prima non può raccontarlo tutto. Per un secolo si prende la metà, "oggi" non conta. */
const endYear = (label) => {
  const s = (label ?? "").replace(/\([^)]*\)/g, ""), y = (s.match(/\d{4}/g) ?? []).map(Number), c = (s.match(/\bX[XVI]*\b/g) ?? []).map((r) => (ROMAN[r] - 1) * 100 + 50);
  return Math.max(...y, ...c, -Infinity);
};
const SURE = new Set(["certo", "documentato-storicamente"]);
d.relations = d.relations.filter((r) => !/^rel-(bridge|hyb)-/.test(r.id) && r.id !== "rel-0068");
const paisley = need(d.relations.find((r) => r.id === "rel-0434"), "rel-0434");
Object.assign(paisley, { source_id: "skye", source_kind: "taxon", target_id: "ghost-paisley-clydesdale-terrier", target_kind: "ghost" });
Object.assign(need(d.relations.find((r) => r.id === "rel-0320"), "rel-0320"), { source_id: "dalmatian", source_kind: "taxon" });
let lowered = 0;
// anno da cui la razza esiste, quando è noto: una fonte più vecchia non può parlare di lei
const facts = json("data-2.0/date-non-nascita.json");
const born = (t) => facts[t?.id]?.anno ?? (t?.testi.it.formed?.startsWith("Razza creata") ? t.ancora_3_standard_moderno?.anno_ce : null) ?? null;
for (const r of d.relations) {
  const key = `${r.source_id}>${r.target_id}`;
  if (BETTER[key]) r.fonti = BETTER[key];
  if (NOTES[key]) r.note = NOTES[key];
  if (PERIODS[key]) r.period_label = PERIODS[key];
  if (key === "lupo-euroasiatico>clc") r.note = r.note.replace("Sarik 1972", "Šarik 1974");
  if (!SURE.has(r.certainty)) continue;
  const from = Math.max(startYear(r.period_label) ?? -Infinity, endYear(r.period_label), born(byId.get(r.target_id)) ?? -Infinity);
  const ok = r.fonti.some((f) => !weak(f) && !GENERAL.has(f) && d.fonti[f].anno >= from);
  if (!ok || ONLY_PROBABLE.has(key)) { r.certainty = "apparente-probabile"; r.nature = "storica-probabile"; lowered++; }
  else r.fonti = r.fonti.filter((f) => !weak(f) && d.fonti[f].anno >= from); // restano solo le fonti che possono reggere il legame
}
// le popolazioni del passato seguono i legami
const DROP = new Set(["ghost-paisley-clydesdale-terrier>skye", "ghost-old-black-and-tan-terrier>bull-terrier", "ent-cani-maculati-carrozza-dalmata>elo"]);
const RANK = { certo: 3, "documentato-storicamente": 3, "apparente-probabile": 2 };
for (const g of d.ghost_entities) {
  g.relazioni_derivate = g.relazioni_derivate.filter((r) => !DROP.has(`${g.id}>${r.target_taxon_id}`));
  for (const x of g.relazioni_derivate) {
    const r = d.relations.filter((q) => q.source_id === g.id && q.target_id === x.target_taxon_id).sort((a, b) => (RANK[b.certainty] ?? 1) - (RANK[a.certainty] ?? 1))[0];
    if (r) Object.assign(x, { certainty: r.certainty, nature: r.nature });
    else if (SURE.has(x.certainty)) { x.certainty = "apparente-probabile"; x.nature = "storica-probabile"; }
  }
  g.relazioni_derivate.sort((a, b) => (RANK[b.certainty] ?? 1) - (RANK[a.certainty] ?? 1));
  g.grado_certezza = g.relazioni_derivate.every((r) => SURE.has(r.certainty)) ? "documentato-storicamente" : "apparente-probabile";
}

// 3. Funzioni. Un autore che descrive un tipo di cane non documenta la razza di oggi: "probabile".
const TYPES = new Set(["columella-i-dc", "crescenzi-1300", "gaston-phebus-1387", "arriano-ii-dc", "buffon-1755", "marco-polo-1298", "nassauisches-weisthum-1465"]);
// la fonte non parla di quell'uso in quella razza (Bondeson studia il mantello fra Sette e Ottocento; Heim i quattro bovari svizzeri)
// (Bondeson non parla di reti, traino o salvataggio; Bewick e Lee non parlano di cani che recuperano reti)
const OFF_TOPIC = { "bondeson-2015": ["compagnia-familiare-moderna", "esposizione-conformazione", "pesca-assistenza-reti", "trazione-carretto-soma", "soccorso-acquatico"], "bewick-1790": ["pesca-assistenza-reti"], "rawdon-lee-1893": ["pesca-assistenza-reti"] };
// l'American Akita nasce dopo il 1945: gli usi giapponesi di prima non sono suoi
d.functional_matrix.cells = d.functional_matrix.cells.filter((c) => !(c.taxon_id === "american-akita" && c.fonti.includes("nippo-1928")));
const cells = d.functional_matrix.cells;
for (const c of cells) {
  if (c.evidence_level === "attitudine-dichiarata") continue;
  const strong = c.fonti.filter((f) => !weak(f) && !OFF_TOPIC[f]?.includes(c.function_id));
  if (c.period === "moderno" && !(c.value === 0 && strong.length)) { if (!strong.some((f) => d.fonti[f].anno >= 1900)) c.evidence_level = "attitudine-dichiarata"; continue; }
  if (!strong.length) c.evidence_level = "attitudine-dichiarata";
  else if (strong.every((f) => TYPES.has(f)) || (["peruvian", "xolo"].includes(c.taxon_id) && strong.includes("sahagun-1577")) || (!["bernese", "greater-swiss", "appenzeller", "entlebucher"].includes(c.taxon_id) && strong.every((f) => f === "heim-1914"))) c.evidence_level = "probabile";
  if (c.evidence_level !== "attitudine-dichiarata") c.fonti = strong;
}
for (const c of cells) if (c.taxon_id === "xolo" && c.fonti.includes("sahagun-1577")) c.note = "Ruolo rituale e alimentare nel Messico del Cinquecento, descritto da Sahagún per i cani di allora. Lo Xoloitzcuintle di oggi ha soprattutto antenati europei. (Epoca precolombiana - XVI sec.)";
// funzioni prese da una razza vicina: nella scheda si dice
if (!cells.some((c) => c.taxon_id === "wire-fox")) cells.push(...cells.filter((c) => c.taxon_id === "fox-terrier").map((c) => ({ ...c, taxon_id: "wire-fox" })));
for (const [id, from] of Object.entries({ "wire-fox": "fox-terrier", "mini-bull": "bull-terrier", "american-akita": "akita", landseer: "newfoundland" })) for (const c of cells) if (c.taxon_id === id) c.ripresa_da = from;

// 4. Ventitré date: un fatto documentato, non la nascita della razza.
for (const [id, v] of Object.entries(json("data-2.0/date-non-nascita.json"))) {
  const t = need(byId.get(id), id);
  Object.assign(t.testi.it, { formed: "Razza moderna: l'anno di nascita non è documentato", ageKnown: v.it, ageGuess: "" });
  Object.assign(t.testi.en, { formed: "Modern breed: the year it was born is not documented", ageKnown: v.en, ageGuess: "" });
  t.ancora_3_standard_moderno = { anno_ce: v.anno, etichetta: `Fatto documentato: ${v.anno}`, ente_o_evento: "Fatto da cui contiamo l'età, non la nascita della razza" };
  t.anno_principale = v.anno;
}
// quando i registri riportano una data più antica di quella verificata, si dice
const SAID = [
  [/^Il primo riconoscimento ufficiale trovato è del/, "Il riconoscimento che abbiamo verificato è del", /^The earliest official recognition we found dates to/, "The recognition we checked dates to"],
  [/^Il primo standard è del/, "Lo standard che abbiamo verificato è del", /^The first standard dates to/, "The standard we checked dates to"],
  [/^Il primo club di razza è del/, "Il club di razza che abbiamo verificato è del", /^The first breed club dates to/, "The breed club we checked dates to"],
  [/^Il primo libro genealogico è del/, "Il libro genealogico che abbiamo verificato è del", /^The first studbook dates to/, "The studbook we checked dates to"],
];
let older = 0;
for (const t of d.taxa) {
  const a = t.ancora_3_standard_moderno;
  if (!a || a.etichetta.startsWith("Fatto")) continue;
  const years = (t.storia?.eventi ?? []).filter((e) => e.libro).flatMap((e) => e.testo.match(/\b(1[789]\d\d|20\d\d)\b/g) ?? []).map(Number);
  const first = Math.min(...years);
  if (t.id === "newfoundland" || !years.length || first > a.anno_ce - 5) continue;
  for (const [it, itTo, en, enTo] of SAID) { if (t.testi.it.modernNote) t.testi.it.modernNote = t.testi.it.modernNote.replace(it, itTo); if (t.testi.en.modernNote) t.testi.en.modernNote = t.testi.en.modernNote.replace(en, enTo); }
  const add = (l, s) => { t.testi[l].modernNote = [t.testi[l].modernNote, s].filter(Boolean).join(" "); };
  add("it", `Le note dei registri riportano anche fatti più antichi, dal ${first}: sono più sotto, in «Cosa succede alla razza nel tempo».`);
  add("en", `Registry notes also mention earlier facts, from ${first} on: see below, under "What happens to the breed over time".`);
  older++;
}

// 5. Cani di villaggio per Paese: non sono razze.
for (const t of d.taxa) if (t.gruppo === "villaggio" && t.testi.it.formed === "Razza moderna") {
  t.testi.it.formed = "Popolazione libera, non una razza"; t.testi.en.formed = "Free-ranging population, not a breed"; t.status_cinofilo = t.testi.it.formed;
}

// 6. Cani antichi, canidi fossili e due voci senza DNA: testi con una fonte pubblicata.
const link = (id) => { const f = need(d.fonti[id], id); return { label: `${f.autori.split(",")[0].replace(/ et al\.$/, "")}${/,| et al/.test(f.autori) ? " et al." : ""} ${f.anno}, ${f.sede ?? f.titolo}`, url: f.url_doi ?? f.url_diretto ?? "" }; };
for (const [id, v] of Object.entries(json("data-2.0/voci-antiche.json"))) {
  const t = need(byId.get(id), id), known = t.testi;
  Object.assign(t, { nome: v.nome, nome_en: v.nome_en, origin: v.origin, origin_en: v.origin_en, note: v.about, note_extra: v.about, fonte_testo: link(v.fonte) });
  t.testi = {
    it: { ...known.it, about: v.about, note: "Non abbiamo il suo DNA in questo spazio: la posizione è solo indicativa e non misura distanze.", ageKnown: v.eta, ageGuess: "" },
    en: { ...known.en, about: v.about_en, note: "We do not have its DNA in this space: the position is only indicative and measures no distance.", ageKnown: v.eta_en, ageGuess: "" },
  };
  if (t.ancora_1_lignaggio) Object.assign(t.ancora_1_lignaggio, { etichetta: v.eta || v.about, nota: null });
  if (!t.fonti.includes(v.fonte)) t.fonti.unshift(v.fonte);
}

// 7. Fonti delle voci: via le sintesi, dentro lo studio da cui viene il DNA e la fonte dell'età.
const byUrl = new Map(Object.values(d.fonti).filter((f) => f.url_doi).map((f) => [f.url_doi.toLowerCase(), f.id]));
const SPECIFIC = {
  clc: ["caniglia-2018", "smetanova-2015"], saarloos: ["caniglia-2018"], labradoodle: ["ali-2020"], "lupo-italiano": ["talenti-2018"], "american-wolfdog": ["caniglia-2018"],
  "cane-villaggio-mediorientale": ["bergstrom-2020"], "cane-villaggio-americano": ["leathlobhair-2018"], xolo: ["leathlobhair-2018"], "cane-villaggio-pacifico": ["greig-2018"], "cane-villaggio-artico": ["sinding-2018-2020"],
};
for (const t of d.taxa) {
  const list = new Set([...(SPECIFIC[t.id] ?? []), ...t.fonti.filter((f) => d.fonti[f] && !d.fonti[f].sintesi)]);
  for (const s of [t.fonte_testo, t.fonte_eta]) { const id = byUrl.get(s?.url?.toLowerCase()); if (id) list.add(id); }
  if (t.scientific_coords.kind === "calculated") list.add(["bearded-collie", "komondor"].includes(t.id) ? "parker-2017" : "meadows-2023");
  if (t.gruppo === "selvatico" && /^lupo-/.test(t.id) && !list.size) list.add("loog-2020");
  t.fonti = [...list];
}

// 8. Tappe: voci collegate che c'entrano, testo del Dalmata.
const stage = (id) => need(d.tappe.find((m) => m.id === id), id);
stage("migrazioni-steppe-4000bp").taxa_correlati = ["cane-villaggio-europeo"];
stage("leggi-germaniche-vii").taxa_correlati = [];
Object.assign(stage("dalmata-formazione-xiv-xv"), {
  sintesi: "Il DNA indica una formazione di almeno 500 anni fa. Il margine è ampio: le stime vanno da circa 500 a quasi 1.500 anni.",
  sintesi_en: "DNA points to a formation at least 500 years ago. The margin is wide: estimates range from about 500 to almost 1,500 years.",
});

// 9. Parenti più stretti dalle distanze corrette (le stesse dello spazio 3D), frasi comprese.
const space = json(`${RICERCA}/spazio-3d-v2/posizioni.json`).voci;
const meta = json(`${RICERCA}/spazio-3d-v2/distanze.json`), rank = new Map(meta.voci.map((id, i) => [id, i]));
const raw = readFileSync(resolve(APP, `${RICERCA}/spazio-3d-v2/distanze.bin`));
const dna = (a, b) => { const x = rank.get(a), y = rank.get(b), i = Math.min(x, y), j = Math.max(x, y); return raw.readUInt16LE(2 * (i * meta.voci.length - (i * (i + 1)) / 2 + (j - i - 1))) / meta.scala; };
// Una razza con un solo animale si propone come parente, e la scheda lo dice: tenendo un cane solo delle razze che ne hanno almeno tre, le distanze dai parenti cambiano di circa 0,03.
// Un cane di villaggio da solo no: fra loro la stessa prova dà circa 0,07, e la sua variabilità interna nel calcolo è un valore preso da altri. La scheda lo dice se sarebbe entrato fra i cinque.
const lone = (id) => space[id].animali < 2, strayAlone = (id) => lone(id) && byId.get(id).gruppo === "villaggio";
// Fra lupi la distanza è l'Fst, fra lupo e cane un'altra misura: non si mettono nella stessa graduatoria. Per un lupo vengono prima gli altri lupi.
const isWolf = (id) => byId.get(id).gruppo === "selvatico";
const ranked = (id) => meta.voci.filter((o) => o !== id).map((o) => ({ id: o, distanza: dna(id, o), altra: isWolf(id) && !isWolf(o) })).sort((a, b) => a.altra - b.altra || a.distanza - b.distanza);
const relatives = (id) => ranked(id).filter((o) => !strayAlone(o.id)).slice(0, 5).map(({ id: o, distanza }) => ({ id: o, distanza }));
const names = (list, l) => list.map((o) => byId.get(o)[l === "it" ? "nome" : "nome_en"].replace(/^(Cani di villaggio|Village dogs): /, strayAlone(o) ? "" : "$&")).join(", ").replace(/, ([^,]+)$/, l === "it" ? " e $1" : " and $1");
// Avvertenze dopo la frase sui parenti: un solo cane analizzato e cani di villaggio lasciati fuori.
function caveats(t) {
  const all = ranked(t.id).map((o) => o.id), alone = t.vicini.slice(0, 3).map((v) => v.id).filter(lone), out = all.slice(0, 5).filter(strayAlone);
  const village = {
    it: out.length ? ` Alcuni cani di villaggio sarebbero fra i primi cinque parenti, ma con un solo cane analizzato per Paese non li contiamo: ${names(out, "it")}.` : "",
    en: out.length ? ` Some village dogs would be among the five closest relatives, but with only one dog analysed per country we do not count them: ${names(out, "en")}.` : "",
  };
  return {
    village,
    it: `${alone.length ? ` Un solo cane analizzato per ${names(alone, "it")}: il posto in questo elenco è meno sicuro.` : ""}${village.it}`,
    en: `${alone.length ? ` Only one dog was analysed for ${names(alone, "en")}: the place in this list is less certain.` : ""}${village.en}`,
  };
}

const WILD = (t) => ["selvatico", "villaggio"].includes(t.gruppo);
const LEADS = {
  it: [/^Ha parenti molto stretti\. In ordine: .+?\.(?= [A-ZÈ]|$)/, /^Un parente spicca su tutti: .+?\. Seguono, .+?\.(?= [A-ZÈ]|$)/, /^I parenti più vicini nel DNA sono, in ordine, .+?\.(?= [A-ZÈ]|$)/, /^Le voci più simili nel DNA sono .+?\. Sono però legami leggeri, non parentele strette\./, /^Non ha parenti davvero stretti: .+? ma la somiglianza è poca\./, /^I parenti più vicini nel DNA sono: .+?\.(?= [A-ZÈ]|$)/],
  en: [/^It has very close relatives\. In order: .+?\.(?= [A-Z]|$)/, /^One relative stands out from all others: .+?\. Far behind come .+?\.(?= [A-Z]|$)/, /^Its closest relatives in the DNA are, in order, .+?\.(?= [A-Z]|$)/, /^The most similar entries in the DNA are .+?\. These ties are light, though, not close kinship\./, /^It has no really close relatives: .+? but the likeness is small\./, /^Closest relatives in DNA: .+?\.(?= [A-Z]|$)/],
};
const WHO = { it: / Nessuna di queste è del suo stesso gruppo: .+? resta lontana\./, en: / None of them is in its own group: .+? end up far away\./ };
let rewritten = 0;
for (const t of d.taxa) {
  const v = space[t.id];
  if (!v) { t.vicini = []; t.posizione_motivo = "senza-dna"; continue; }
  v.parenti = relatives(t.id);
  t.vicini = v.parenti.map((p) => ({ id: p.id, distance: p.distanza }));
  t.posizione_incerta = v.incerta; t.posizione_motivo = v.motivo;
  t.scientific_coords.uncertainty_note = v.motivo === "pochi-animali" ? "Posizione incerta: pochi animali analizzati." : v.motivo ? "Posizione incerta: in tre dimensioni non trova un posto del tutto fedele." : null;
  const k = v.parenti.map((p) => 1 - p.distanza ** 2 / 2), rel = t.vicini.slice(0, 3).map((n) => need(byId.get(n.id), n.id));
  const [a, b, c] = rel.map((r) => r.nome), [A, B, C] = rel.map((r) => r.nome_en);
  const kind = k[0] < 0.07 ? 4 : k[0] >= 0.17 && k[0] >= 2 * k[1] ? 1 : k[0] >= 0.33 ? 0 : k[0] >= 0.15 ? 2 : 3;
  const it = [`Ha parenti molto stretti. In ordine: ${a}, ${b} e ${c}.`, `Un parente spicca su tutti: ${a}. Seguono, molto più indietro, ${b} e ${c}.`, `I parenti più vicini nel DNA sono, in ordine, ${a}, ${b} e ${c}.`, `Le voci più simili nel DNA sono ${a}, ${b} e ${c}. Sono però legami leggeri, non parentele strette.`, `Non ha parenti davvero stretti: nel DNA si distingue da tutte le altre voci. Le meno lontane sono ${a}, ${b} e ${c}, ma la somiglianza è poca.`][kind];
  const en = [`It has very close relatives. In order: ${A}, ${B} and ${C}.`, `One relative stands out from all others: ${A}. Far behind come ${B} and ${C}.`, `Its closest relatives in the DNA are, in order, ${A}, ${B} and ${C}.`, `The most similar entries in the DNA are ${A}, ${B} and ${C}. These ties are light, though, not close kinship.`, `It has no really close relatives: its DNA stands apart from every other entry. The least distant are ${A}, ${B} and ${C}, but the likeness is small.`][kind];
  const apart = !WILD(t) && kind !== 4 && k[0] >= 0.085 && rel.every((r) => r.gruppo !== t.gruppo);
  const extra = caveats(t);
  for (const [l, lead, who] of [["it", it, " Nessuna di queste è del suo stesso gruppo: sulla mappa un cane può stare in un posto solo, e qualche parentela resta lontana."], ["en", en, " None of them is in its own group: on the map a dog can only be in one place, so some relatives end up far away."]]) {
    let n = t.testi[l].note.replace(WHO[l], "");
    const re = LEADS[l].find((x) => x.test(n));
    if (!re && v.animali > 1) { n = `${lead}${extra[l]} ${n}`; rewritten++; }
    if (!re && v.animali < 2) n += extra.village[l];
    if (re) { n = n.replace(re, () => lead + (apart ? who : "") + extra[l]); rewritten++; }
    t.testi[l].note = n;
  }
  t.note = t.testi.it.note;
}
// i due incroci cane-lupo: come si trova il loro posto
for (const id of ["clc", "saarloos"]) {
  const t = byId.get(id);
  t.testi.it.note += " È un incrocio: nel DNA ha circa un quarto di lupo. Il suo posto sulla mappa viene dalle distanze da tutti i cani e da tutti i lupi.";
  t.testi.en.note += " It is a cross: about a quarter of its DNA is wolf. Its place on the map comes from its distances to all the dogs and all the wolves.";
}

// 10. Due foto mostrano un cane di un posto preciso.
for (const [id, it, en] of [["cane-villaggio-estasiatico", "Filippine", "Philippines"], ["cane-villaggio-americano", "Bahamas", "Bahamas"]]) { const f = need(byId.get(id)?.foto, `foto ${id}`); f.luogo = it; f.luogo_en = en; }

// 11. Nomi comuni per la ricerca.
const ALIAS = { "lupo-appenninico": "italian wolf lupo italico", amstaff: "pitbull pit bull", staffordshire: "staffy staffi pitbull", gsd: "lupo alsaziano alsatian", bobtail: "old english sheepdog", dachshund: "bassotto salsiccia sausage wiener", "jrt": "jack russel", "parson-russell": "jack russell jack russel", dobermann: "doberman", poodle: "barboncino barbone poodle", "poodle-small": "barboncino toy poodle", husky: "siberian husky", clc: "lupo cecoslovacco vlcak", xolo: "xoloitzcuintle cane nudo messicano", "rough-collie": "lassie collie", chihuahua: "ciuaua", "pomeranian": "volpino di pomerania", "french-bulldog": "bouledogue bulldog francese", "great-dane": "alano", labrador: "labrador lab", golden: "golden" };
for (const [id, s] of Object.entries(ALIAS)) if (byId.has(id)) byId.get(id).altri_nomi = s;

// Caniglia 2018: il lupo Šarik fu usato nel 1974
for (const t of [byId.get("clc")]) t.storia = JSON.parse(JSON.stringify(t.storia).replaceAll("Šarik 1972", "Šarik 1974").replaceAll("Sarik 1972", "Šarik 1974"));

// 11b. Immagini, nomi e leggende antiche (livello C del Flusso 3): solo nella scheda, mai come legami.
const miti = json("data-2.0/miti-e-immagini.json");
for (const v of miti.voci) {
  for (const f of v.fonti) need(d.fonti[f], `fonte ${f}`);
  (need(byId.get(v.razza), v.razza).tradizioni ??= []).push({ ...need(miti.immagini[v.immagine], v.immagine), esito: v.esito, testo: v.testo, fonti: v.fonti });
}

// 12. Date in parole semplici: "anni fa" al posto di BP e Ma.
const DATE = {
  "17.410–17.096 BP": "circa 17.400–17.100 anni fa", "15.800–14.000 BP": "15.800–14.000 anni fa", "~11.000 BP": "circa 11.000 anni fa", "9.000–8.000 BP": "9.000–8.000 anni fa",
  "9.000–4.800 BP": "9.000–4.800 anni fa", "4.700–3.100 BP": "4.700–3.100 anni fa", "~1,8 Ma (2,9–1,5 Ma)": "circa 1,8 milioni di anni fa (fra 2,9 e 1,5)", "1,4–0,4 Ma": "fra 1,4 milioni e 400.000 anni fa",
  "~10.000 BP - XVI sec. d.C. (quasi totale sostituzione genomica dopo il 1492)": "da circa 10.000 anni fa al XVI secolo (quasi scomparsi dopo il 1492)",
  "~8.000-3.500 BP - oggi": "da 8.000-3.500 anni fa a oggi", "~9.500 BP (Zhokhov) - XIX/XX sec.": "da circa 9.500 anni fa (Zhokhov) al XIX-XX secolo",
};
const plain = (s) => DATE[s] ?? s?.replace(/~?([\d.]+) BP - presente/g, "da circa $1 anni fa a oggi").replace(/~([\d.]+) BP/g, "circa $1 anni fa");
for (const m of d.tappe) m.etichetta_data = plain(m.etichetta_data);
for (const g of d.ghost_entities) { g.epoca_etichetta = plain(g.epoca_etichetta); g.funzione_originaria = plain(g.funzione_originaria); }
for (const r of d.relations) r.period_label = plain(r.period_label);
for (const c of cells) c.note = plain(c.note);

// 13. Popolazioni del passato: il posto si calcola qui, per ultimo, dai legami definitivi e dalla mappa di oggi.
const measured = d.taxa.filter((t) => t.scientific_coords.kind === "calculated");
const size = Math.sqrt(measured.reduce((s, t) => s + t.x ** 2 + t.y ** 2 + t.z ** 2, 0) / measured.length);
for (const g of d.ghost_entities) {
  const near = g.relazioni_derivate.map((r) => byId.get(r.target_taxon_id)).filter((t) => t?.scientific_coords.kind === "calculated");
  if (!near.length) throw new Error(`revisione: ${g.id} senza razze con DNA`);
  const c = ["x", "y", "z"].map((k) => near.reduce((s, t) => s + t[k], 0) / near.length);
  const spread = Math.sqrt(near.reduce((s, t) => s + (t.x - c[0]) ** 2 + (t.y - c[1]) ** 2 + (t.z - c[2]) ** 2, 0) / near.length);
  g.graphical_coords.xyz = [c[0], c[1] - 2, c[2]].map((v) => +v.toFixed(3));
  g.graphical_coords.transform_note = `${near.length === 1 ? `Posizione indicativa: accanto a ${near[0].nome}.` : `Posizione indicativa: centro delle ${near.length} popolazioni collegate che hanno il DNA.`}${spread > size * 0.6 ? " Sono molto sparse: il punto ha poco significato." : ""}`;
}

d.functional_matrix.cells = cells;
d.counts.relazioni_tipizzate = d.relations.length;
writeFileSync(resolve(APP, OUT), JSON.stringify(d));
for (const f of ["distanze.bin", "distanze.json", "incroci.bin", "incroci.json"]) copyFileSync(resolve(APP, `${RICERCA}/spazio-3d-v2`, f), resolve(APP, "public", f));
const n = (l) => cells.filter((c) => c.evidence_level === l).length;
console.log("revisione:", lowered, "legami portati a probabile,", d.relations.filter((r) => SURE.has(r.certainty)).length, "documentati; funzioni:", n("documentato-storicamente"), "documentate,", n("probabile"), "probabili,", n("standard-moderno"), "in uno standard;", older, "voci con data di registro più antica;", rewritten, "frasi sui parenti; senza fonti:", d.taxa.filter((t) => !t.fonti.length).map((t) => t.id).join(" ") || "nessuna");
