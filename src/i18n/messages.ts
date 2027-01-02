// Testi condivisi da più componenti. I testi usati una volta sola stanno accanto al loro componente.
import type { DatasetScope, TaxonCategory } from "@/data/types";

export type Lang = "it" | "en";

export const MESSAGES = {
  it: {
    scopePlink: "Con DNA",
    scopeStorico: "Con storia",
    scopeMaster: "Tutte",
    scopeDesc: {
      "plink-170": "Le voci con una posizione calcolata dal DNA",
      "storico-205": "Le voci con la scheda storica completa o antiche",
      "master-399": "Tutte le voci, anche quelle senza DNA in posizione indicativa",
    } as Record<DatasetScope, string>,
    timeTitle: "Tempo",
    tabDetail: "Scheda",
    tabCompare: "Confronto",
    btnCompare: "Confronta",
    btnInCompare: "Nel confronto",
    planes: { front: "Fronte", back: "Retro", right: "Destra", left: "Sinistra", top: "Alto", bottom: "Basso", iso: "3D" },
    categories: {
      selvatico: "Lupi e canidi selvatici",
      paleogenomico: "Lupi estinti e cani antichi",
      villaggio: "Cani di villaggio",
      "razza-moderna": "Razze di tipo più antico",
      "ibrido-recente": "Razze create negli ultimi 150 anni",
    } as Record<TaxonCategory, string>,
  },
  en: {
    scopePlink: "With DNA",
    scopeStorico: "With history",
    scopeMaster: "All",
    scopeDesc: {
      "plink-170": "Entries with a position computed from DNA",
      "storico-205": "Entries with a complete historical sheet, or ancient",
      "master-399": "All entries, including those without DNA in an indicative position",
    } as Record<DatasetScope, string>,
    timeTitle: "Time",
    tabDetail: "Profile",
    tabCompare: "Compare",
    btnCompare: "Compare",
    btnInCompare: "In the comparison",
    planes: { front: "Front", back: "Back", right: "Right", left: "Left", top: "Top", bottom: "Bottom", iso: "3D" },
    categories: {
      selvatico: "Wolves and wild canids",
      paleogenomico: "Extinct wolves and ancient dogs",
      villaggio: "Village dogs",
      "razza-moderna": "Breeds of older type",
      "ibrido-recente": "Breeds made in the last 150 years",
    } as Record<TaxonCategory, string>,
  },
} as const;
