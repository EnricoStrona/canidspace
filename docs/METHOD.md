# CanidSpace: method / metodo

*English first; versione italiana sotto.*

## What the picture shows

| Dimension | Meaning | Status |
|---|---|---|
| Position on the plane | Genetic relatedness between entries | Computed from public genotypes |
| Cloud radius | Diversity inside the population (heterozygosity) | Computed |
| Height | Depth of the lineage | **Estimate**, for every entry |

374 entries: 315 computed on at least 3 animals, 49 computed on 1 or 2 animals ("uncertain"), 10 with no data, placed by hand ("estimate"): Arabian, Indian, Himalayan, Arctic, north-western, Mexican and eastern wolves, New Guinea singing dog, Jack Russell Terrier, Labradoodle.

## The hypothetical ancestor

The dashed outline above the wolves is a drawing, not an entry. No published genome has been identified as the direct ancestor of dogs and wolves, and the ancient wolves analysed by [Bergström et al. 2022](https://doi.org/10.1038/s41586-022-04824-9) are not direct ancestors of dogs. It therefore has no distances, closest entries or links, it is not in the exported data, and both its position on the plane (above the wolves) and its height are symbolic, not to scale. "About 15 to 40 thousand years ago" is a rough span of published estimates.

## Data

Dog10K whole-genome variants (Zenodo 8084059) merged with five GEO series of the 170K CanineHD chip: GSE121027, GSE90441, GSE83160, GSE70454, GSE96736. Chip positions (canFam2) were lifted to canFam4 with the UCSC chain files. Strand-ambiguous sites were removed and allele frequencies compared between platforms in shared breeds. Result: 123,218 markers. After removing 126 animals present in more than one study, unnamed or mixed dogs, jackals and coyotes, and two misplaced samples, 3,145 animals in 364 populations remain.

**Mislabelled samples in GSE121027.** In the genotype table deposited in GEO the column names do not match the animals: only 10% of the dogs had a nearest neighbour of their own breed, and 57 columns were duplicated. Each column was matched again to its sample through the raw intensity files, and the missing genotypes were called from the same files (over 99.9% agreement on held-out genotypes). After the fix, 95% of the dogs have a nearest neighbour of their own breed.

## Distance

1. Identity-by-state distance between every pair of animals, averaged between populations. It is not inflated by inbreeding inside a breed.
2. Correction: each population has its own typical distance from all dogs (lower for mixed or very diverse populations). Removing it leaves the *excess sharing* of a pair. The corrected distance is a constant minus the excess sharing: `distance = 0.311 − sharing`. It is about 0.31 for unrelated populations and smaller for related ones. `src/data/genetic-affinity.json` stores the sharing multiplied by 10,000; the constant (0.3109) is recovered from the listed closest entries.
3. The five closest entries listed for each breed use this distance, never the plane. For dogs, wolves are left out of the list, except for the Czechoslovakian and Saarloos wolfdogs.

Splitting the animals of the 225 populations with at least 6 animals into two halves gives the same distances (correlation 0.99); in 96% of cases the closest entry in one half is among the closest three in the other.

## Plane

t-SNE (perplexity 15) started from multidimensional scaling; the best of 20 runs by the measures below. Entries closer than 2.3 units were then pushed apart. This start was then corrected as described under "Misplaced breeds" (`analysis/refine_layout.py`).

| Measure | Hand-placed plane (110 shared entries) | Computed plane (same 110) | Computed plane (all 364) | Chance (364) |
|---|---|---|---|---|
| 5 closest entries that stay among the 5 nearest on the plane | 37% | 57% | 54% | 1% |
| 10 closest entries that stay among the 10 nearest | 44% | 62% | 55% | 3% |
| Rank correlation, plane distance vs genetic distance | 0.20 | 0.56 | 0.53 | 0 |

**No flat map can hold all these relations.** Neighbouring clouds are meaningful; the distance between two far groups, and the direction, are not. For a precise question use the listed closest entries.

## Misplaced breeds

t-SNE keeps close relatives together, but can put a small family beside the wrong neighbours. An entry counts as *misplaced* when its 10 neighbours on the plane hold less than half of the genetic sharing of its 10 closest relatives, or when more than 35% of its genetic order of the groups is reversed on the plane. Both thresholds are our choice. The first computed plane had 21 misplaced entries out of 364.

Each of them, alone and with its family, was tried at other places. A move was kept only when the fit of the whole plane to the genetic data improved. Now 10 are misplaced: Galgo Español, Hortaya Borzaya, Lundehund, Nova Scotia Duck Tolling Retriever, Peruvian Hairless Dog, Polish Greyhound, Portuguese Sheepdog, Russian Hound, Sealyham Terrier, Tosa Inu. No tested place solves all of them. Many are weakly related to every group, or have strong ties in two directions.

**Does a phylogeny help?** We built a neighbour-joining tree from the uncorrected distances. The tree comes from the same genotypes, so it is not independent evidence. Used as the only source of the plane it is worse: 5 closest entries kept 44%, against 50% for the direct distances with the same settings. A tree gives each breed a single ancestry, while many breeds are crosses. Mixed with the direct distances it did not improve the plane overall. It was useful in two ways: to define the families moved as one block, and to choose between places of almost equal fit.

**Italian livestock guardians.** The Maremma, the Mastino Abruzzese, the Pastore della Sila and Mannara's Dog have two almost equally good places: beside the German Shepherd family, where the first plane had them, or towards the Middle Eastern and eastern guardians. The tree and Talenti et al. 2018, who place them in a branch with Middle Eastern guardians and sighthounds, support the second, which is now used. The cost is that the real ties of Sila and Mannara with the German Shepherd are not visible on the plane. Mean excess sharing (x 10,000) with the German Shepherd and its derivatives / with the eastern guardians: Maremma 18 / 38; Mastino Abruzzese 55 / 55; Pastore della Sila 88 / 42; Mannara's Dog 54 / 40.

## Groups

Groups start from known breed families. A breed changes group when its average excess sharing with the four closest members of another group is higher by more than 0.0065. "Village dogs" is a geographic group, "Wolves" a taxonomic one. Continental herders, other European livestock guardians and companions are loose groups. The four Italian guardians are a group of their own: they share 65 with each other and 20 with the other European guardians (excess sharing x 10,000). The threshold is our choice; borderline breeds could sit elsewhere.

## Diversity

Share of heterozygous sites on three chromosomes (1, 12, 25) of the Dog10K genomes. For breeds known only from the chip the value is predicted from chip heterozygosity (correlation 0.88 over 266 breeds). The scale is relative: 1 = 0.105.

## Links

*Measured*: within the top 10% of all pairs by excess sharing (nearly all are in the top 5%). *Published*: shared haplotypes reported by Talenti et al. 2018; our average distance does not see such recent, small contributions. *Estimate*: no data. One link of the first version (Apennine wolf with European village dogs) was removed because the data do not support it.

## Limits

- The chip markers were chosen in European breeds, so they understate the diversity of wolves and of Asian and African dogs.
- Similarity between Asian or African breeds and wolves partly reflects the absence of European-breed ancestry, not recent crossing.
- Breed names follow the source studies; a few dogs represent a whole breed.
- Countries of origin are descriptive texts, not results. For 244 breeds added in this version they were checked against kennel-club documents and papers: 234 have a source, 10 do not and say "origin not verified" (`analysis/origins_checked.tsv`, one source per row). The fci.be site could not be reached, so FCI origins were read in the publications of its Romanian and French member clubs. For the 120 entries of the first version both origin and period were checked: 1 origin and 6 periods have no source and say "not verified" (`analysis/first_version_checked.tsv`). "Period not verified" marks missing dates.

---

# In italiano

## Che cosa mostra l'immagine

- **Posizione sul piano:** parentela genetica, calcolata da genotipi pubblici.
- **Raggio della nube:** diversità interna (eterozigosi), calcolata.
- **Altezza:** profondità del lignaggio. È sempre una **stima**.

374 voci: 315 calcolate su almeno 3 animali, 49 su 1 o 2 ("incerte"), 10 senza dati e messe a mano ("stima").

## Dati e distanza

Varianti Dog10K unite a cinque serie GEO: 123.218 marcatori, 3.145 animali, 364 popolazioni. Nella tabella dei genotipi di GSE121027 i nomi delle colonne non corrispondono ai cani: li abbiamo riabbinati con i file grezzi, e la quota di cani il cui vicino più stretto è della stessa razza è passata dal 10% al 95%.

La distanza è la differenza media fra i genotipi di due popolazioni, corretta per la distanza tipica di ciascuna da tutti i cani. In formula: distanza = 0,311 − condivisione in eccesso (nel file `genetic-affinity.json` la condivisione è moltiplicata per 10.000). Vale circa 0,31 fra popolazioni non imparentate e meno fra quelle affini. Le razze più affini elencate nella scheda usano questa distanza, non il piano.

## Quanto è fedele il piano

Sulle stesse 110 voci, le 5 razze più affini che restano fra le 5 più vicine sono passate dal 37% al 57%. **Nessuna mappa piatta può contenere tutte queste relazioni:** le nubi vicine hanno significato, la distanza fra due gruppi lontani e la direzione no.

## Razze mal collocate e filogenesi

- Una voce è *mal collocata* se le sue 10 vicine sul piano hanno meno di metà dell'affinità genetica delle 10 più affini, o se più del 35% dell'ordine genetico dei gruppi è rovesciato. Nel primo piano calcolato erano 21 su 364, ora sono 10: Galgo español, Chortaja, Lundehund, Nova Scotia Duck Tolling Retriever, Cane nudo peruviano, Levriero polacco, Pastore della Serra de Aires, Segugio russo, Sealyham Terrier, Tosa. Nessuna posizione provata le risolve tutte.
- Ogni voce mal collocata è stata provata altrove, da sola e con la sua famiglia. Uno spostamento resta solo se migliora l'accordo dell'intero piano con i dati genetici (`analysis/refine_layout.py`).
- **La filogenesi** (albero neighbour-joining dagli stessi genotipi) da sola dà un piano peggiore, perché assegna a ogni razza una sola origine mentre molte sono incroci. È servita a riconoscere le famiglie da spostare insieme e a scegliere fra posizioni quasi equivalenti.
- **Guardiani italiani:** due posizioni erano quasi equivalenti, accanto al Pastore tedesco o verso i cani del Medio Oriente. L'albero e Talenti et al. 2018 indicano la seconda. Il legame reale di Sila e Mannara col Pastore tedesco non si vede quindi sul piano.

## Il progenitore ipotetico

La sagoma tratteggiata sopra i lupi è un disegno, non una voce. Nessun genoma pubblicato è stato riconosciuto come progenitore diretto di cane e lupo, e i lupi antichi analizzati da [Bergström et al. 2022](https://doi.org/10.1038/s41586-022-04824-9) non sono antenati diretti dei cani. Non ha quindi distanze, razze affini né legami, non compare nei dati esportati, e posizione (sopra i lupi) e quota sono simboliche, non in scala. «Circa 15–40 mila anni fa» è un intervallo indicativo delle stime pubblicate.

## Gruppi, legami, limiti

- Una razza cambia gruppo quando i dati la avvicinano nettamente a un altro. La soglia è una nostra scelta. "Cani di villaggio" è un gruppo geografico.
- I legami sono *misurati* nei nostri dati, *pubblicati* da Talenti et al. 2018 (aplotipi condivisi, che la distanza media non vede) o *stimati*.
- I marcatori del chip sono stati scelti su razze europee: sottostimano la diversità di lupi e cani asiatici e africani.
- Alcune razze sono rappresentate da pochissimi cani.
- I paesi d'origine sono testi descrittivi. Per 244 razze aggiunte li abbiamo controllati su documenti di club cinofili e articoli: 234 hanno una fonte, 10 no e riportano "origine non verificata" (`analysis/origins_checked.tsv`). Il sito fci.be non era raggiungibile: le origini FCI sono lette nelle pubblicazioni dei club membri rumeno e francese. Per le 120 voci della prima versione sono stati controllati origine e periodo: 1 origine e 6 periodi sono senza fonte e riportano "non verificato" (`analysis/first_version_checked.tsv`).
