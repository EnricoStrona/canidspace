export type Release = {
  version: string;
  /** AAAA-MM-GG */
  date: string;
  it: readonly string[];
  en: readonly string[];
};

/**
 * Versioni pubblicate, dalla più recente. La prima è quella mostrata nell'app:
 * package.json e CITATION.cff devono avere lo stesso numero (`npm run verify` lo controlla).
 * Terzo numero = correzioni, secondo = novità visibili o dati nuovi.
 */
export const RELEASES: readonly Release[] = [
  {
    version: "1.16.0",
    date: "2026-12-28",
    it: ["La schermata iniziale riporta l’autore del progetto, con il link al suo sito."],
    en: ["The opening screen names the author of the project, with a link to the author’s site."],
  },
  {
    version: "1.15.0",
    date: "2026-12-28",
    it: ["La data di una fonte non è più presentata come l’inizio di una razza. Ogni scheda separa la prima testimonianza, l’origine (quasi sempre sconosciuta) e la nascita della razza moderna.", "Sulla mappa una luce sfumata sale da ogni tipo di cane: esisteva già prima della data mostrata. Le razze di cui si conosce la creazione non ce l’hanno.", "Fonti lette per intero: 36 voci corrette, fra cui Dalmata, Ratter di Praga e cani di villaggio dell’Africa.", "Lupi alle loro età: indiano e himalayano oltre 100.000 anni, orientale circa 67.000."],
    en: ["The date of a source is no longer presented as the beginning of a breed. Each profile separates the first evidence, the origin (almost always unknown) and the birth of the modern breed.", "On the map a soft light rises from every type of dog: it already existed before the date shown. Breeds whose making is dated do not have it.", "Sources read in full: 36 entries corrected, among them Dalmatian, Prague Ratter and African village dogs.", "Wolves at their own ages: Indian and Himalayan over 100,000 years, eastern about 67,000."],
  },
  {
    version: "1.14.0",
    date: "2026-12-27",
    it: ["Tutte le 374 voci sono state confrontate una per una con la loro fonte. Corrette 23 schede; per altre 6 l’età ora è dichiarata come ipotesi.", "L’età segue una regola sola: conta la fonte più antica del tipo di cane, anche se il legame con la razza è debole, e la scheda lo dice. Cambiano così, fra gli altri, Basenji, Borzoi e Whippet.", "Una luce che sale segna 24 voci con un ramo genetico separato da molto tempo da quelli europei. Non indica una data: separato non vuol dire più antico."],
    en: ["All 374 entries were compared one by one with their source. 23 profiles corrected; for 6 more the age is now declared as an assumption.", "Age follows a single rule: the oldest source for the type of dog counts, even if the link with the breed is weak, and the profile says so. This changes Basenji, Borzoi and Whippet, among others.", "A rising light marks 24 entries whose genetic branch has long been separate from the European ones. It does not give a date: separate does not mean older."],
  },
  {
    version: "1.13.0",
    date: "2026-12-27",
    it: ["Schede riscritte per chi lavora con i cani: più ricche, con i termini tecnici spiegati. Ogni scheda distingue ciò che è misurato o documentato da ciò che è ipotesi.", "Una foto nella scheda per 359 voci su 374, da Wikimedia Commons, con autore, licenza e link. Dove non c’è una foto sicura, la scheda lo dice.", "Riviste anche le spiegazioni di gruppi, tipi antichi e antenato."],
    en: ["Profiles rewritten for people who work with dogs: richer, with technical terms explained. Each profile separates what is measured or documented from what is hypothesis.", "A photo in the profile for 359 of the 374 entries, from Wikimedia Commons, with author, licence and link. Where there is no reliable photo, the profile says so.", "Group, ancient type and ancestor explanations revised too."],
  },
  {
    version: "1.12.0",
    date: "2026-12-27",
    it: ["Le età vengono da fonti storiche per tutti i gruppi: cani da ferma, segugi, terrier, molossi, cani da slitta, cani da compagnia e razze asiatiche.", "La scheda separa due certezze: quanto la fonte descrive quel tipo di cane e quanto è sicura la continuità con la razza di oggi.", "Otto nuovi tipi antichi. Le sagome sono larghe come i cani di villaggio di oggi, perché non avevano registri chiusi: è una stima.", "Corretto: la separazione di una linea nel DNA non è più usata come età di una razza. Mastino tibetano, Chow Chow, Akita, Basenji e altri scendono.", "Controllo di un secondo revisore indipendente (un agente di IA): corrette le età di lupi, Bassotto e razze ricostruite. L’età di un tipo ora è scritta come minimo."],
    en: ["Ages come from historical sources for every group: pointing dogs, scent hounds, terriers, mastiffs, sled dogs, companions and Asian breeds.", "The profile separates two certainties: how well the source describes that type of dog, and how sure the continuity with today’s breed is.", "Eight new ancient types. The outlines are as wide as today’s village dogs, because they had no closed registries: this is an estimate.", "Corrected: the split of a lineage in DNA is no longer used as the age of a breed. Tibetan Mastiff, Chow Chow, Akita, Basenji and others move down.", "Checked by a second, independent reviewer (an AI agent): ages of wolves, Dachshund and rebuilt breeds corrected. The age of a type is now written as a minimum."],
  },
  {
    version: "1.11.0",
    date: "2026-12-27",
    it: ["Quattro nuovi tipi antichi: i cani dei pastori mesopotamici, i cani da conduzione britannici ed europei e i cani dei nativi americani.", "Le età dei cani da conduzione vengono da fonti della loro regione.", "Il lupo di Mosbach esce: tornerà se si aggiungeranno gli altri canidi."],
    en: ["Four new ancient types: Mesopotamian shepherds’ dogs, British and continental herding dogs, and Native American dogs.", "Ages of herding dogs come from sources of their own region.", "The Mosbach wolf is removed: it will return if the other canids are added."],
  },
  {
    version: "1.10.0",
    date: "2026-12-27",
    it: ["Il lupo di Mosbach, antenato probabile del lupo grigio secondo i fossili, molto in alto oltre un’interruzione dell’asse."],
    en: ["The Mosbach wolf, a likely ancestor of the grey wolf according to fossils, high above a break in the axis."],
  },
  {
    version: "1.9.0",
    date: "2026-12-27",
    it: ["Tre tipi antichi come sagome dorate: cani bianchi da gregge, levrieri d’Oriente e vertragus. Scegliendone uno si vedono le razze che ne discendono.", "Del progenitore di cane e lupo si vede solo il nome: le note si aprono con un clic."],
    en: ["Three ancient types as golden outlines: white flock guardians, eastern sighthounds and the vertragus. Choosing one shows the breeds that descend from it.", "Only the name of the ancestor of dogs and wolves is shown: its notes open with a click."],
  },
  {
    version: "1.8.0",
    date: "2026-12-27",
    it: ["L’altezza è l’età del tipo di cane, da fonti storiche o dal DNA: guardiani, levrieri e altri tipi antichi salgono.", "Le date di ENCI, FCI e altri registri restano solo nella scheda."],
    en: ["Height is the age of the type of dog, from historical sources or DNA: guardians, sighthounds and other old types move up.", "Kennel club dates are shown in the profile only."],
  },
  {
    version: "1.7.0",
    date: "2026-12-27",
    it: ["Il progenitore ipotetico è un ovoide verticale che copre l’intervallo delle stime, da 15 a 40 mila anni.", "Le note spiegano perché è vicino ai lupi."],
    en: ["The hypothetical ancestor is a vertical ovoid spanning the range of estimates, 15 to 40 thousand years.", "The notes explain why it is close to the wolves."],
  },
  {
    version: "1.6.0",
    date: "2026-12-27",
    it: ["Le razze non collegate restano visibili sullo sfondo durante una selezione.", "L’app mostra la versione e l’elenco delle modifiche."],
    en: ["Unrelated breeds stay visible in the background during a selection.", "The app shows its version and the list of changes."],
  },
  {
    version: "1.5.0",
    date: "2026-12-27",
    it: ["Altezza in anni, su scala logaritmica.", "Centinaia di legami confermati dai nostri dati."],
    en: ["Height in years, on a logarithmic scale.", "Hundreds of links confirmed by our data."],
  },
  {
    version: "1.4.0",
    date: "2026-12-27",
    it: ["Due stili per i legami: confermati dai nostri dati e non confermati."],
    en: ["Two link styles: confirmed by our data and not confirmed."],
  },
  {
    version: "1.3.0",
    date: "2026-12-27",
    it: ["Scritte leggibili a ogni zoom.", "Selezione e legami più evidenti."],
    en: ["Labels readable at every zoom.", "Selection and links stand out more."],
  },
  {
    version: "1.2.0",
    date: "2026-12-27",
    it: ["Sagoma simbolica del progenitore ipotetico di cane e lupo."],
    en: ["Symbolic outline of the hypothetical ancestor of dogs and wolves."],
  },
  {
    version: "1.1.0",
    date: "2026-12-27",
    it: ["Corretto il gruppo di alcune razze; i guardiani italiani hanno un gruppo proprio."],
    en: ["Corrected the group of some breeds; the Italian guardians have their own group."],
  },
  {
    version: "1.0.0",
    date: "2026-12-26",
    it: ["Prima pubblicazione."],
    en: ["First release."],
  },
];

export const VERSION = RELEASES[0]!.version;
