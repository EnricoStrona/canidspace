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
    version: "1.9.0",
    date: "2026-12-27",
    it: ["Il lupo di Mosbach, antenato probabile del lupo grigio secondo i fossili, molto in alto oltre un’interruzione dell’asse.", "Degli antenati si vede solo il nome: le note si aprono con un clic."],
    en: ["The Mosbach wolf, a likely ancestor of the grey wolf according to fossils, high above a break in the axis.", "Ancestors show only their name: notes open with a click."],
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
