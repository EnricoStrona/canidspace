# CanidSpace: method / metodo

*English first; versione italiana sotto.*

## What the picture shows

| Dimension | Meaning | Status |
|---|---|---|
| Position on the plane | Genetic relatedness between entries | Computed from public genotypes |
| Cloud radius | Diversity inside the population (heterozygosity) | Computed |
| Height | Age in years, on a logarithmic scale | Documented for 142 entries, estimated from DNA by published studies for 45, **assumed** for 187 |

374 entries: 315 computed on at least 3 animals, 49 computed on 1 or 2 animals ("uncertain"), 10 with no data, placed by hand ("estimate"): Arabian, Indian, Himalayan, Arctic, north-western, Mexican and eastern wolves, New Guinea singing dog, Jack Russell Terrier, Labradoodle.

## Height: age in years

Ages run from 37 years (Labradoodle) to about 25,000 (living wolves), so a plain scale would flatten all modern breeds into one sheet. Height is therefore the logarithm of the age: `(ln age − ln 15) / (ln 40,000 − ln 15)`. Rising by the same distance multiplies the age by the same number; two ticks of the axis are a factor of ten.

"Age" means how long a population has been separate from the others, by the best evidence we found. It is one of three kinds, shown in every profile (`analysis/ages.tsv`, one source per row):

- **Documented date** (142): the first dated cross, breed standard, club, studbook or recognition. Many of these dates come from English Wikipedia articles read on 27 December 2026; they were not checked against the original documents. The date is that of the breed, not of the tradition behind it: working dogs like the Maremmano are older than their standard, but nothing we found dates their separation.
- **Estimate from DNA** (45): the split of that population or of its lineage in a published study. Living wolves, about 25,000 years, interval 14,000 to 33,000 ([Loog et al. 2020](https://doi.org/10.1111/mec.15329)); dingo and New Guinea singing dog 8,300 ([Zhang et al. 2020](https://doi.org/10.1038/s41467-020-14515-6)); sled dogs 9,500 ([Sinding et al. 2020](https://doi.org/10.1126/science.aaz8599)); Chow Chow 8,300, used also for Shar-Pei and Akita, which that study groups with it ([Yang et al. 2017](https://doi.org/10.1186/s12864-017-3525-9)); Tibetan Mastiff about 6,000 ([Ahn et al. 2023](https://doi.org/10.1016/j.isci.2023.106982)); other village dogs 11,000 (Bergström et al. 2020), European ones 10,000 ([Wang et al. 2016](https://doi.org/10.1038/cr.2015.147)); African dogs between 7,000 ([Bergström et al. 2020](https://doi.org/10.1126/science.aba9572)) and 14,000 ([Liu et al. 2018](https://www.documentation.ird.fr/hor/fdi:010072064)). Where only an interval exists we use its geometric middle: 2,000 to 11,000 for native East Asian dogs (Ahn et al. 2023), 500 to 11,000 for Saluki, Afghan Hound, Canaan Dog and Samoyed ([vonHoldt et al. 2010](https://doi.org/10.1038/nature08837) for the lower end, Bergström et al. 2020 for the upper).
- **Assumed** (187): no date found. Modern breeds are put at 150 years, because most were made in the Victorian era or later ([vonHoldt et al. 2010](https://doi.org/10.1038/nature08837); [Larson et al. 2012](https://doi.org/10.1073/pnas.1203005109)); breeds known to be recent at 60 or 20; undated populations of Asia, Africa and the Middle East at 2,300, the middle of 500 to 11,000. For 31 traditional breeds recognised only after 1950 the recognition is shown but not used as an age.

**Limits.** These dates do not measure the same event, and the DNA dates depend on the mutation rate and on the calibration: the Tibetan Mastiff figure becomes about 13,900 years if dogs and wolves are taken to have split 35,000 rather than 15,000 years ago. All wolves are drawn at the age of their common ancestor, although some populations split later (the Italian, Iberian and Balkan ones about 10,500 years ago, [Silva et al. 2020](https://doi.org/10.1098/rspb.2020.1206)). A breed far apart in a genetic tree is not necessarily old: isolation and few founders have the same effect (Larson et al. 2012).

## The hypothetical ancestor

The dashed ovoid beside the wolves is a drawing, not an entry. No published genome has been identified as the direct ancestor of dogs and wolves, and the ancient wolves analysed by [Bergström et al. 2022](https://doi.org/10.1038/s41586-022-04824-9) are not direct ancestors of dogs. It therefore has no distances, closest entries or links and is not in the exported data. Its position on the plane is symbolic. Its height is on the age scale: the ovoid is widest at 30,000 years, within the 25,000 to 33,000 favoured by [Koch et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6805234), and spans the rough range of published estimates, 15,000 to 40,000. That span is the uncertainty of the date, not the lifetime of the population.

It is only a little above the wolves, and this is expected. The 25,000 years of the wolves are not the age of the species, which is far older, but the time when living wolf populations began to separate from a common population. [Freedman et al. 2014](https://doi.org/10.1371/journal.pgen.1004016) found that the wolf lineage went through a sharp bottleneck soon after it diverged from dogs, so the two events should be close, with the ancestor slightly older. The lower part of the ovoid falls below the wolves only because the dates come from different studies with different calibrations; it does not mean that the ancestor may be younger than the wolves drawn here.

## The Mosbach wolf

The dashed ovoid high above a break in the age axis is *Canis mosbachensis*, a drawing and not an entry. It lived in Eurasia from about 1.4 million to 400 thousand years ago (dates as summarised by [Wikipedia](https://en.wikipedia.org/wiki/Canis_mosbachensis)). It is widely taken to be the ancestor of the grey wolf, on the shape of its fossils only: [Iurino et al. 2022](https://iris.uniroma1.it/retrieve/e383532e-1e10-15e8-e053-a505fe0a3de9/Iurino_A%20Middle%20Pleistocene_2022.pdf) treat it as the likely ancestor and also question whether it is a distinct species. The ovoid covers that time span; a dashed line, meaning unconfirmed kinship, joins it to the hypothetical ancestor. Its height is off the age scale and its position on the plane is symbolic.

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

A link means shared DNA, not descent. `analysis/confirm_links.py` tests every pair and calls it **confirmed** when both conditions hold:

1. at least 3 animals were analysed in both entries;
2. the excess sharing of the pair is at least 4 robust standard deviations (median and MAD against all other entries) above the usual level of *both* entries.

The threshold is our choice; 1.7% of the pairs between different groups and 43% of those within a group pass it. All confirmed pairs in which one entry is among the three closest of the other are drawn as solid lines (447 with the hand-picked ones). Sharing is averaged over the whole genome, and the uncertainty from which animals were sampled was not computed.

Everything else is dashed and *not confirmed*: links published by other studies that our data do not confirm (12, for example the haplotypes shared by Bergamasco and Bernese in Talenti et al. 2018, a recent and small contribution that an average distance does not see), links with too few animals or too weak a signal (7), and the closest entry of the same group for entries without any confirmed link. Pastore della Sila and German Shepherd are confirmed: among all entries the German Shepherd is the closest to the Sila dogs, although the plane does not show it. Maremmano with Akbash and Great Pyrenees fall below the threshold.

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
- **Altezza:** età in anni, su scala logaritmica. Per 142 voci è una data documentata, per 45 una stima dal DNA, per 187 un'**ipotesi**.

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

## L'altezza: età in anni

Le età vanno dai 37 anni del Labradoodle ai circa 25.000 dei lupi di oggi. Su una scala normale tutte le razze moderne sarebbero schiacciate in un solo strato, quindi l'altezza è il logaritmo dell'età: salire della stessa distanza moltiplica l'età per lo stesso numero, e ogni due tacche l'età diventa dieci volte più grande.

"Età" vuol dire da quanto tempo una popolazione è separata dalle altre, secondo la prova migliore che abbiamo trovato. La scheda dice sempre di che tipo è (`analysis/ages.tsv`, una fonte per riga):

- **Data documentata** (142 voci): il primo incrocio, standard, club, libro genealogico o riconoscimento con un anno. Molte date vengono dalle voci inglesi di Wikipedia lette il 27 dicembre 2026 e non sono state controllate sui documenti originali. È la data della razza, non della tradizione: cani da lavoro come il Maremmano sono più antichi del loro standard, ma non abbiamo trovato nulla che dati la loro separazione.
- **Stima dal DNA** (45 voci): la separazione di quella popolazione o della sua linea in uno studio pubblicato. Le fonti e i valori sono nella sezione inglese.
- **Ipotesi** (187 voci): nessuna data trovata. Le razze moderne sono messe a 150 anni, quelle note come recenti a 60 o 20, le popolazioni non datate di Asia, Africa e Medio Oriente a 2.300. Per 31 razze tradizionali riconosciute solo dopo il 1950 il riconoscimento è riportato ma non usato come età.

Queste date non misurano tutte lo stesso evento, e quelle dal DNA dipendono dalla taratura: i circa 6.000 anni del Mastino tibetano diventano circa 13.900 se la separazione tra cane e lupo si pone a 35.000 anni fa invece che a 15.000. I lupi stanno tutti all'età del loro antenato comune, anche se alcune popolazioni, come quella italiana, si sono separate dopo.

## Il progenitore ipotetico

L'ovoide tratteggiato accanto ai lupi è un disegno, non una voce. Nessun genoma pubblicato è stato riconosciuto come progenitore diretto di cane e lupo, e i lupi antichi analizzati da [Bergström et al. 2022](https://doi.org/10.1038/s41586-022-04824-9) non sono antenati diretti dei cani. Non ha quindi distanze, razze affini né legami, non compare nei dati esportati. La posizione sul piano è simbolica. L'altezza invece è sulla scala delle età: l'ovoide è più largo a 30.000 anni, dentro i 25.000–33.000 preferiti da [Koch et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6805234), e copre l'intervallo indicativo delle stime, da 15.000 a 40.000. L'estensione è l'incertezza della data, non la durata della popolazione.

È solo poco sopra i lupi, ed è quello che ci si aspetta. I 25.000 anni dei lupi non sono l'età della specie, molto più antica, ma il momento in cui i lupi di oggi hanno cominciato a separarsi da una popolazione comune. Secondo [Freedman et al. 2014](https://doi.org/10.1371/journal.pgen.1004016) la linea dei lupi si è ridotta bruscamente poco dopo la separazione dai cani: i due eventi dovrebbero quindi essere vicini, col progenitore un po' più antico. La parte bassa dell'ovoide scende sotto i lupi solo perché le date vengono da studi con tarature diverse; non vuol dire che il progenitore possa essere più giovane dei lupi disegnati qui.

## Il lupo di Mosbach

L'ovoide tratteggiato molto sopra l'interruzione dell'asse delle età è *Canis mosbachensis*, un disegno e non una voce. Visse in Eurasia da circa 1,4 milioni a 400 mila anni fa (date riassunte da [Wikipedia](https://en.wikipedia.org/wiki/Canis_mosbachensis)). È considerato da molti l'antenato del lupo grigio, solo in base alla forma dei fossili: [Iurino et al. 2022](https://iris.uniroma1.it/retrieve/e383532e-1e10-15e8-e053-a505fe0a3de9/Iurino_A%20Middle%20Pleistocene_2022.pdf) lo trattano come antenato probabile e insieme dubitano che sia una specie distinta. L'ovoide copre quell'intervallo di tempo; una linea tratteggiata, cioè parentela non confermata, lo unisce al progenitore ipotetico. La quota è fuori scala e la posizione sul piano è simbolica.

## Gruppi, legami, limiti

- Una razza cambia gruppo quando i dati la avvicinano nettamente a un altro. La soglia è una nostra scelta. "Cani di villaggio" è un gruppo geografico.
- **Legami.** Un legame indica DNA in comune, non discendenza. È *confermato* (linea piena) solo se in entrambe le voci sono stati analizzati almeno 3 cani e se la condivisione supera di almeno 4 deviazioni standard robuste il livello abituale di entrambe (`analysis/confirm_links.py`). La soglia è una nostra scelta. Mostriamo le coppie confermate in cui una voce è fra le tre più affini dell'altra. Tutto il resto è tratteggiato e *non confermato*: legami trovati da altri studi ma non dai nostri dati, coppie con pochi cani o segnale debole, e la voce più affine del gruppo per chi non ha legami confermati.
- **Sila e Pastore tedesco** è un legame confermato: fra tutte le voci il Pastore tedesco è la più affine ai cani della Sila, anche se il piano non lo mostra.
- I marcatori del chip sono stati scelti su razze europee: sottostimano la diversità di lupi e cani asiatici e africani.
- Alcune razze sono rappresentate da pochissimi cani.
- I paesi d'origine sono testi descrittivi. Per 244 razze aggiunte li abbiamo controllati su documenti di club cinofili e articoli: 234 hanno una fonte, 10 no e riportano "origine non verificata" (`analysis/origins_checked.tsv`). Il sito fci.be non era raggiungibile: le origini FCI sono lette nelle pubblicazioni dei club membri rumeno e francese. Per le 120 voci della prima versione sono stati controllati origine e periodo: 1 origine e 6 periodi sono senza fonte e riportano "non verificato" (`analysis/first_version_checked.tsv`).
