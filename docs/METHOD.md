# CanidSpace: method / metodo

*English first; versione italiana sotto.*

## What the picture shows

| Dimension | Meaning | Status |
|---|---|---|
| Position on the plane | Genetic relatedness between entries | Computed from public genotypes |
| Cloud radius | Diversity inside the population (heterozygosity) | Computed |
| Height | Age in years, on a logarithmic scale | Age of the dog type from historical or archaeological sources for 252 entries (first evidence, not the beginning), from DNA for 20, year the breed was made for 99, **assumed** for 3 |

374 entries: 315 computed on at least 3 animals, 49 computed on 1 or 2 animals ("uncertain"), 10 with no data, placed by hand ("estimate"): Arabian, Indian, Himalayan, Arctic, north-western, Mexican and eastern wolves, New Guinea singing dog, Jack Russell Terrier, Labradoodle.

## Height: age in years

Ages run from 37 years (Labradoodle) to about 100,000 (Indian and Himalayan wolves), so a plain scale would flatten all modern breeds into one sheet. Height is therefore the logarithm of the age: `(ln age − ln 15) / (ln 120,000 − ln 15)`. Rising by the same distance multiplies the age by the same number; two ticks of the axis are a factor of ten.

**The date of a source is not the beginning of a breed.** A text, a picture or a bone says that this type of dog already existed then. When it began is a separate question, and for most breeds nobody knows. So each of the 252 profiles built on a type gives three dates, kept apart:

1. **First evidence**: the oldest source found for this type of dog. This is the height of the cloud, and it is a minimum.
2. **Origin**: unknown for 242 entries. For 10 a study dates the split of the lineage, or a minimum for it; the profile gives the figure and says that it is a split (see below).
3. **Modern breed**: the year of the first standard, club, stud book or registration, found for 234 of the 252. The kind of event is always named.

On the map a soft light rises from each of these clouds and fades: the type is older than the height shown, by an unknown amount. All lights have the same length, which is not a date. The 99 breeds whose making is dated have no light.

The type counts, not the date on which a kennel club recognised the breed. Until version 1.7.0 club dates decided the height of many breeds. That was wrong: it put the Maremmano at 102 years and the Greyhound at 150. The age is one of four kinds:

- **First evidence of the type** (252): the oldest source we found that describes this type of dog, with the same work and, where stated, the same look or region; or the first record of the breed itself, when it is older or when no source for the type fits. One rule for all: where a source for the type exists it gives the age even if the link with the breed is weak, and the profile says that it is weak and gives the first trace of the breed itself apart. Until version 1.13.0 ten entries did not follow it, among them Basenji, Borzoi, Whippet and Dogue de Bordeaux. It is a **minimum**: a type is older than its first description. "Oldest possible" in the table is our own estimate of an upper limit and does not affect the height.
- **Estimate from DNA** (20): only for populations that are not a type made by people. These are splits between populations, and the studies use different clocks, so they are not strictly comparable.
  - Northern wolves, about 25,000 years, interval 14,000 to 33,000 ([Loog et al. 2020](https://doi.org/10.1111/mec.15329), maternal DNA only; [Silva et al. 2020](https://doi.org/10.1098/rspb.2020.1206) give about 36,000 for Eurasian wolves from whole genomes). The Mexican wolf belongs to the same northern lineage ([Fan et al. 2016](https://doi.org/10.1101/gr.197517.115)), and so do the wolves of Central Asia ([Hennelly et al. 2025](https://doi.org/10.1038/s42003-025-09379-9)).
  - Indian and Himalayan wolves, more than 100,000 years (Hennelly et al. 2025, whole genomes). Loog et al. had left them out.
  - Eastern wolf, about 67,000 years, with a very wide interval, 20,000 to 281,000 ([Vilaça et al. 2023](https://doi.org/10.1093/molbev/msad055)).
  - Village dogs of Asia and the Middle East 11,000 ([Bergström et al. 2020](https://doi.org/10.1126/science.aba9572)); European village dogs 4,000, the age from which the European population has been stable ([Botigué et al. 2026](https://doi.org/10.1038/s41586-026-11383-w)).
- **Year the breed was made** (99): one rule for all. The year counts when a breed was made from known crosses, was rebuilt from few dogs or from other breeds, or was formed on another continent from imported dogs, *and* a date for this was found. Otherwise the age of the type is used. Many years are rounded: a decade counts from its first year, "mid-19th century" is 1850. The profile gives the certainty of the year. They come mostly from English Wikipedia articles.
- **Assumed** (3): no source gives an age. Carolina Dog 500 years, Zerdava 150, Grand Anglo-Français Tricolore 150 (the value of its white and orange sister breed).

**The split of a lineage is not the age of a type.** Until version 1.11.0 some breeds took their age from a genetic split: 8,300 years for Chow Chow, Akita and Shar-Pei, about 6,000 for the Tibetan Mastiff, 8,300 for the dingo. This was wrong for two reasons. The split says when two populations separated, not when a dog had that work or shape. And reading the papers again, [Yang et al. 2017](https://doi.org/10.1186/s12864-017-3525-9) date only the Chow Chow, from 9 dogs, and [Ahn et al. 2023](https://doi.org/10.1016/j.isci.2023.106982) give no date for the Japanese, Taiwanese, Thai and Balinese dogs. These entries now follow the same rule as all the others, so several are lower than before: the Tibetan Mastiff stands at Marco Polo, about 1298. Sled dogs keep their 9,500 years, because at Zhokhov there are dogs together with sled parts.

**Documented late does not mean recent.** A breed can stand low because nobody described it earlier, while its genetic branch has long been separate. This is the case of the Basenji in central Africa, described only from 1617. The profile says so under *Origin*; the height does not change. `analysis/separate_lineages.py` applies the same two rules to all entries and writes `analysis/lineages.tsv` (24 entries):

- *published* (14): highly divergent in the trees of [vonHoldt et al. 2010](https://doi.org/10.1038/nature08837) or among the 14 breeds of [Larson et al. 2012](https://doi.org/10.1073/pnas.1203005109). The New Guinea singing dog is one of them: the atlas has no DNA of its own for it, so here the studies are the only evidence. The dingo rests on one dog in our data. One breed of the vonHoldt list is left out, the American Eskimo Dog: it was made about 1900 from German spitz dogs, and in our data it is not separate (rank 80 of 357).
- *our data only* (10): traditional types with at least 3 dogs that share no more DNA with 188 European breeds, measured from the wolves, than the Samoyed does. The Samoyed is the published breed with the highest value except the Finnish Spitz, which in our data is less separate. Little sharing can also come from wolf ancestry, and chip markers were chosen in European breeds, so these are marked as less certain. The limit is a convention: the values run on without a gap. Azawakh, Tibetan Spaniel and Central Asian Shepherd are just inside it, Sarabi and Lhasa Apso just outside.

Separate does not mean older. Larson et al. conclude that these breeds look distinct because they were isolated and mixed little, not because they are closer to the first dogs.

**Studies that date an origin.** Read in full, except Botigué et al. A split between two lineages is not the birth of a breed, so these figures appear in the profiles only and never set a height:

| Study | What it dates | Caution |
|---|---|---|
| [Yang et al. 2017](https://doi.org/10.1186/s12864-017-3525-9) | Chow Chow from Chinese indigenous dogs, about 8,300 years | 9 dogs; the same model puts the dog-wolf split at 31,700 years |
| [Ahn et al. 2023](https://doi.org/10.1016/j.isci.2023.106982) | Tibetan Mastiff, about 6,000 years | about 13,900 if the dog-wolf split is set at 35,000 years instead of 15,000 |
| [Freedman et al. 2014](https://doi.org/10.1371/journal.pgen.1004016) | Basenji from Boxer, about 12,100 years (10,900 to 13,100) | depends on the assumed mutation rate |
| [Zhang et al. 2020](https://doi.org/10.1038/s41467-020-14515-6) | Dingo from Indonesian village dogs, about 8,300 years (5,400 to 11,200) | bones in Australia are about 3,300 years old: the split may predate the arrival |
| [Bergström et al. 2020](https://doi.org/10.1126/science.aba9572) | Five dog lineages already distinct at least 10,900 years ago, among them that of the New Guinea singing dog | a minimum shared by all five, not a date of its own |
| [Sinding et al. 2020](https://doi.org/10.1126/science.aaz8599) | Sled dogs, continuity for at least 9,500 years; Greenland dogs isolated for about 850 | strongest for the Greenland dog; Husky and Malamute are more mixed |
| [Smith et al. 2024](https://doi.org/10.1093/gbe/evae190) | Two modern Arctic lineages, about 12,800 years | a split between lineages, not the birth of the Husky |
| [Botigué et al. 2026](https://doi.org/10.1038/s41586-026-11383-w) | Precursors of today's European lineages, from about 1,000 years ago | abstract and press text only |

The age of ancient American dogs is not used for Chihuahua, Xoloitzcuintle, Peruvian hairless dog or Carolina Dog: European dogs replaced the pre-Columbian ones almost completely ([Ní Leathlobhair et al. 2018](https://doi.org/10.1126/science.aao4776)).

**The Basenji.** Up to version 1.13.0 the atlas had it at 1843, a painting made in Europe. That was wrong. Andrew Battell, a captive in Angola and Loango about 1600, described small prick-eared hunting dogs, "red and dun", that cannot bark and wear wooden clappers; the text came out in 1617 ([Ravenstein's edition of 1901](https://archive.org/details/strangeadventure00battrich), p. 55-56 and 74). Basenji-like dogs are also depicted in Egypt from the Twelfth Dynasty ([Edwards et al. 2021](https://doi.org/10.1186/s12864-021-07493-6), citing another work; we have not checked the images). By the rule above the type stands at about 1800 BC, the end of that dynasty. This is a likeness in images and the link is marked weak: no study shows that the Basenji descends from the dogs of Egypt.

**The Canaan Dog** stands at about 6000 BC for rock engravings of hunting dogs at Shuwaymis and Jubbah, in Arabia ([Guagnin et al. 2017](https://doi.org/10.1016/j.jaa.2017.10.003)). The authors see a close resemblance, date the engravings from their context to the 7th and possibly the 8th millennium BC, and leave open where those dogs came from. The link is marked weak.

**Entry-by-entry check.** A second Claude agent that had not done the work compared all 374 entries, not a sample, with their stated source, and then read the sources themselves in full wherever they could be opened. The second reading led to 36 corrections, applied in version 1.15.0; 23 change a height. Dropped because no text of the time supports them: the Dalmatian in 1375 (now an altarpiece of 1600-1630), the Prague Ratter in 1377 and the Polish Greyhound in 1250. No human expert has reviewed the atlas yet.

Texts that could not be opened, and the entries that rest on them:

| Text | Entries |
|---|---|
| Botigué et al. 2026, full article | European village dog, Dachshund; remarks on Greyhound and Galgo |
| Clutton-Brock 1989 and 2001 (Tell Brak), Allsen 2006 | Saluki, Afghan Hound, Azawakh, Sloughi, Tazi, Zağar |
| Johnson 1919, on the lost amphora with the word "Melita" | Maltese |
| Götz 1834 and Reichenbach 1836, original volumes (passages transcribed on a breeder's site) | Pinscher, Schnauzer and relatives |
| Statutes of Ribacôa, original text (cited by a study of 2023) | Podengo, small Podengo, Ibizan Hound |

Gotland Hound and Kintamani also rest on modern sources only, and so do most of the years a breed was made and many dates of modern breeds, which come from Wikipedia, club pages or studies.

**Two separate certainties.** Each entry with the age of a type has two. The profile puts them in words, under *Documented* and *Hypothesis*; the values are in the exported data:

1. *How well the source describes this type of dog* (well, in part, poorly): work, shape and region.
2. *Continuity up to today's breed*: `dna`, supported by ancient DNA for the last part of the way, with the number of years (8 entries); `plausible`, same work and region, not proven (137); `weak`, little evidence, a source from another region, or a line known to be broken or remade (107).

Where the source gives only the name or the work and not the look, as for terriers, British shepherd dogs or bulldogs, the first certainty is at most "in part".

Ancient DNA supports the sled dogs, above all the Greenland dog ([Sinding et al. 2020](https://doi.org/10.1126/science.aaz8599), [Ameen et al. 2019](https://doi.org/10.1098/rspb.2019.1929), [Feuerborn et al. 2025](https://doi.org/10.1126/science.adu1990)), the dingo ([Souilmi et al. 2024](https://doi.org/10.1073/pnas.2407584121)) and, for the last few centuries only, Galgo, Greyhound and Dachshund (Botigué et al. 2026). In that study of 51 ancient dogs from Spain, Germany and Hungary, the precursors of today's lineages stand apart only from about 1,000 years ago; Roman dogs varied in size but did not yet form those lineages. So for Europe a Roman or Celtic source dates the *type*, while the genetic line of a breed cannot at present be followed that far. The study has no Italian dogs, and we could read only its abstract and the university's press text. Cirneco, Podenco Ibicenco and Kelb tal-Fenek became separate breeds within the last 200 years, although their genetic foundations may be older ([Perini et al. 2023](https://doi.org/10.1016/j.rvsc.2023.01.010), citing [Talenti et al. 2018](https://doi.org/10.1002/ece3.3842)): their continuity is marked weak.

**How the sources were read.** Partly in the original or in translation, partly through Wikipedia or later books: `analysis/types.tsv` says which for each type, with the passage where we have it. `analysis/age_review.tsv` has one row per entry with age, source, kind of evidence, both certainties and caveats, so that an expert can check and correct it. The types are in `analysis/types.tsv`, the breeds assigned to them in `analysis/breed_types.tsv`.

<!-- types:en -->
| Type | Entries | Age | Oldest possible | Source |
|---|---|---|---|---|
| [Sled dogs of Zhokhov, Arctic Siberia, about 7500 BC](https://doi.org/10.1126/science.aaz8599) | 4 | 9,525 | 12,000 | clear |
| [Hunting dogs engraved at Shuwaymis and Jubbah, Arabia, before about 6000 BC](https://doi.org/10.1016/j.jaa.2017.10.003) | 1 | 8,025 | 10,000 | partial |
| [Dogs of Merimde, Egypt, before 4500 BC](https://doi.org/10.1080/0067270X.2015.1006441) | 1 | 6,525 | 7,000 | partial |
| [Dogs of Nanguanli, Taiwan, about 2850 BC](https://press-files.anu.edu.au/downloads/press/n2320/html/ch15.xhtml) | 1 | 4,875 | 7,000 | partial |
| [Slender running dogs in Syria and in Egyptian tombs, about 2000 BC](https://en.wikipedia.org/wiki/Saluki) | 6 | 4,025 | 6,000 | partial |
| [Basenji-like dogs in Egypt, Twelfth Dynasty, before about 1800 BC](https://doi.org/10.1186/s12864-021-07493-6) | 1 | 3,825 | 5,200 | partial |
| [Dingo bones from Madura Cave, Australia, about 1250 BC](https://doi.org/10.1038/s41598-018-28324-x) | 2 | 3,275 | 8,300 | clear |
| [Small "Melitaean" dog on a Greek amphora, about 500 BC](https://en.wikipedia.org/wiki/Maltese_dog) | 1 | 2,525 | 4,000 | partial |
| [Hunting dog on the coins of Segesta, about 450 BC](https://silver.kbr.be/Segesta,_silver,_didrachms_(dog/Aigeste)_(455-440_BCE)) | 2 | 2,475 | 4,000 | partial |
| [Hounds of Crete and Laconia named by Xenophon, about 390 BC](https://gutenberg.org/ebooks/1180) | 2 | 2,415 | 4,000 | clear |
| [Large flock-guarding dogs of Epirus described by Aristotle, about 350 BC](https://classics.mit.edu/Aristotle/history_anim.9.ix.html) | 9 | 2,375 | 6,000 | partial |
| [White flock-guarding dogs described by Varro, 37 BC](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Varro/De_Re_Rustica/2*.html) | 4 | 2,062 | 6,000 | clear |
| [White flock-guarding dogs described by Varro (37 BC) and Columella (1st century)](https://penelope.uchicago.edu/encyclopaedia_Romana/miscellanea/canes/canes.html) | 7 | 2,062 | 6,000 | partial |
| [Heavy farm guard dog described by Columella, 1st century AD](https://archive.org/details/onagriculturewit02coluuoft) | 2 | 1,966 | 2,500 | clear |
| [Gallic lapdog among Martial's gifts, AD 84](https://archive.org/details/epigramswithengl02martuoft) | 5 | 1,942 | 4,000 | partial |
| [Vertragus, the Celtic greyhound described by Arrian, about AD 150](https://gutenberg.org/ebooks/78013) | 10 | 1,876 | 4,000 | clear |
| [Celtic Segusian scent hounds described by Arrian, about AD 150](https://gutenberg.org/ebooks/78013) | 16 | 1,876 | 2,400 | clear |
| [Hairless dogs in Colima ceramics, by AD 200](https://eprints.whiterose.ac.uk/135572/) | 2 | 1,826 | 3,500 | clear |
| [Agassaeus, small tracking hound of the Britons, described by Oppian, about 215](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Oppian/Cynegetica/1*.html) | 1 | 1,811 | 2,500 | partial |
| [Guard dogs in Han dynasty tombs, by AD 220](https://www.cambridge.org/core/product/79DDAB4B90A4B3AED24AC88C34E4AC4C/core-reader) | 2 | 1,806 | 4,700 | partial |
| [Greyhounds in Han reliefs of Shandong, by AD 220](https://www.cambridge.org/core/product/79DDAB4B90A4B3AED24AC88C34E4AC4C/core-reader) | 1 | 1,806 | 3,000 | partial |
| [British dogs that break the necks of bulls, in Claudian, about 400](https://www.gutenberg.org/ebooks/51444) | 1 | 1,626 | 2,400 | partial |
| [Hairless dogs on pottery of the coast of Peru, by AD 600](https://doi.org/10.1016/j.jaa.2026.101767) | 1 | 1,426 | 3,500 | partial |
| [Terracotta dogs (haniwa) of Japan, 5th-6th century](https://www.brooklynmuseum.org/opencollection/objects/127093) | 6 | 1,426 | 3,000 | partial |
| [Two tiny dogs given to the Tang court in 624](https://archive.org/details/dogsofchinajapan00coll) | 4 | 1,402 | 2,200 | partial |
| [Catch dogs for boar, bear and bull in the law of the Alamans, about 730](https://archive.org/details/legesalamannoru00lehmgoog) | 5 | 1,296 | 2,400 | partial |
| ['spurihunt', the dog that follows the trail on a leash in the law of the Bavarians, about 748](https://legit.germ-ling.uni-bamberg.de/passages/170) | 1 | 1,278 | 2,000 | partial |
| ['bibarhunt', the dog that hunts underground in the law of the Bavarians, about 748](https://legit.germ-ling.uni-bamberg.de/passages/171) | 0 | 1,278 | 2,000 | poor |
| [Podengo in the town statutes of Ribacôa, Portugal, 1209-1237](https://www.ull.es/revistas/index.php/cemyr/article/view/16a) | 3 | 789 | 2,500 | partial |
| [Partridge dogs that 'set' game, described by Albertus Magnus, about 1260](https://archive.org/details/pointerhispredec00arkw) | 11 | 766 | 1,300 | clear |
| [Shepherd dog in the medieval Welsh laws, manuscript of about 1285](https://archive.org/details/welshmedievallaw00howeuoft) | 8 | 741 | 1,080 | partial |
| [Tibetan mastiffs described by Marco Polo, about 1298](https://gutenberg.org/ebooks/12410) | 1 | 728 | 6,000 | clear |
| [Sleuth-hound tracking Robert Bruce in Barbour's poem, 1375](https://www.gutenberg.org/ebooks/44292) | 1 | 651 | 1,300 | partial |
| [Shepherd's dog that stops the sheep, described by Jean de Brie, 1379](https://archive.org/details/lebonbergeroulev00brie) | 25 | 647 | 2,400 | partial |
| [Spaniels taught to couch for netting partridge, Gaston Phébus, 1387](https://gutenberg.org/ebooks/43452) | 4 | 639 | 1,000 | partial |
| ['hound for the hawk' or spaniel from Spain, described by Gaston Phébus, 1387](https://gutenberg.org/ebooks/43452) | 11 | 639 | 1,300 | clear |
| [Butchers' dogs that help bring the cattle, Gaston Phébus, 1387](https://www.gutenberg.org/ebooks/43452) | 3 | 639 | 2,000 | partial |
| [English running hounds called harriers, described in The Master of Game, about 1410](https://gutenberg.org/ebooks/43452) | 2 | 616 | 2,000 | partial |
| [Terriers named in The Master of Game, 1406-1413](https://www.gutenberg.org/ebooks/43452) | 19 | 616 | 1,300 | partial |
| [Otter-hounds of the King of England, document of 1410](https://gutenberg.org/ebooks/43452) | 1 | 616 | 1,000 | partial |
| [Small rough-haired dog in van Eyck's Arnolfini Portrait, 1434](https://nationalgallery.org.uk/paintings/catalogues/campbell-1998/the-arnolfini-portrait) | 2 | 592 | 1,000 | partial |
| [The word "Spitzhund" appears in 1450, as an insult](https://archive.org/details/geschichteundbes2beck) | 6 | 576 | 2,000 | poor |
| [Small dogs of the Aztecs mentioned by Hernán Cortés, 1520](https://en.wikipedia.org/wiki/Chihuahua_(dog)) | 1 | 506 | 1,520 | partial |
| [Toy spaniel in Titian's Venus of Urbino, 1538](https://en.wikipedia.org/wiki/King_Charles_Spaniel) | 1 | 488 | 1,000 | partial |
| [Scent hounds in the hunt of Vasili III, Herberstein, 1549](https://archive.org/details/notesuponrussiab02herbuoft) | 1 | 477 | 1,000 | partial |
| [Scandinavian elk-hunting dogs described by Olaus Magnus, 1555](https://distantreader.org/stacks/earlyprint/txt/B26436.txt) | 9 | 471 | 3,000 | partial |
| [Earth-going bassets of Flanders and Artois described by Jacques du Fouilloux, 1561](https://archive.org/details/lavnerie00fouigoog) | 4 | 465 | 1,000 | clear |
| [Curly-coated water dog described by John Caius, 1570](https://gutenberg.org/ebooks/27050) | 6 | 456 | 2,000 | clear |
| [Scent hounds brought to Sweden by returning soldiers, from 1611](https://www.skk.se/en/nku-home/nordic-dog-breeds/sweden/smaland-hound) | 1 | 415 | 1,000 | poor |
| [Spotted dog in the altarpiece of Veli Lošinj, 1600-1630](https://www.fci.be/Nomenclature/Standards/153g06-en.pdf) | 1 | 396 | 1,000 | partial |
| [Bulldogs requested in the letter of Prestwich Eaton, 1631-32](https://en.wikipedia.org/wiki/Bulldog) | 1 | 395 | 1,000 | partial |
| [Dogs of Acadia trained to lure ducks and fetch them, Nicolas Denys, 1672](https://archive.org/details/descriptionnatur00deny) | 1 | 354 | 1,000 | partial |
| [American dogs that trail a bear and bark until it trees, John Lawson, 1709](https://www.gutenberg.org/ebooks/1838) | 3 | 317 | 1,000 | partial |
| [Small Tibetan lion dogs sent to the Qing emperors, by 1722](https://archive.org/details/dogsofchinajapan00coll) | 3 | 304 | 1,500 | poor |
| [Newfoundland dog in the journal of Joseph Banks, 1766](https://en.wikipedia.org/wiki/Newfoundland_dog) | 1 | 260 | 500 | partial |
| ["Pinscherhund" pictured by Götz, 1834, and described by Reichenbach, 1836](https://www.wallenfels-pinscher.de/historie.html) | 7 | 192 | 1,000 | partial |
| [Swiss farm dog described by Tschudi, 1853](https://archive.org/details/10430809bsb) | 4 | 173 | 2,000 | clear |
<!-- /types:en -->

**What the type does not prove.** That white dogs guarded flocks in Roman Italy is documented. That the Maremmano descends from them without a break is plausible, but no DNA study we found shows it. So far genetics neither supports nor rules it out. In [Coutinho-Lima et al. 2024](https://doi.org/10.1016/j.isci.2024.110396) European guardians fit the ancestry of a 4,700-year-old dog from Germany, but so do the other European breeds; the two guardian lineages that evolved separately for millennia are those of East Asia and of the rest of Eurasia; and guardians of neighbouring regions exchanged many genes. Version 1.11.0 cited this study as partial support: that was a mistake. Sighthounds arose more than once ([study of 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10401622)). In a few cases genetics points to recent remaking: the present Maltese and its relatives may go back to a bottleneck about two centuries ago, and the Irish Wolfhound was rebuilt in the 19th century largely from the Deerhound. The assignment of a breed to a type is our judgement.

**Limits.** These dates do not measure the same event, and the DNA dates depend on the mutation rate and on the calibration: for the Tibetan Mastiff the same study gives about 6,000 or about 13,900 years, depending on whether dogs and wolves are taken to have split 15,000 or 35,000 years ago. Wolves are drawn at the age of the common ancestor of the northern ones, although some populations split later (the Italian, Iberian and Balkan ones about 10,500 years ago, [Silva et al. 2020](https://doi.org/10.1098/rspb.2020.1206)). A breed far apart in a genetic tree is not necessarily old: isolation and few founders have the same effect (Larson et al. 2012).

## Ancient types and descent

Fifteen dashed golden outlines among the breeds are types of dog known from historical or archaeological sources. They are drawings, not entries: they have no DNA, no distances and are not counted.

| Type | Breeds that may descend from it | Source |
|---|---|---|
| White flock guardians | Maremma, Abruzzese, Sila, Mannara | [Varro, De re rustica II, 9](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Varro/De_Re_Rustica/2*.html); Columella, through [Encyclopaedia Romana](https://penelope.uchicago.edu/encyclopaedia_Romana/miscellanea/canes/canes.html) |
| Eastern sighthounds | Saluki, Sloughi, Afghan Hound, Tazi | Clutton-Brock 1989 and Allsen 2006, through [Wikipedia](https://en.wikipedia.org/wiki/Saluki) |
| Vertragus, the Celtic greyhound | Greyhound, Galgo, Deerhound, Irish Wolfhound | [Arrian, On Coursing](https://gutenberg.org/ebooks/78013) |
| Mesopotamian shepherds' dogs | Kangal, Anatolian, Akbash, Kars | [Dumuzid's dream](https://etcsl.orinst.ox.ac.uk/section1/tr143.htm), lines 95 to 109; [tablet from Ur, 1900 to 1600 BC](https://cdli.earth/artifacts/346103) |
| British herding dogs | Border Collie, Rough Collie, Old English Sheepdog, Cardigan and Pembroke Corgi | [Welsh Medieval Law](https://archive.org/details/welshmedievallaw00howeuoft), Harleian MS 4353, about 1285; [Caius 1570](https://gutenberg.org/ebooks/27050); DNA support in [Barrios et al. 2022](https://doi.org/10.1371/journal.pgen.1010160) |
| Continental herding dogs | Bergamasco, Briard, Beauceron, Berger Picard | [Jean de Brie 1379](https://archive.org/details/lebonbergeroulev00brie); Albertini 1781, through [Wikipedia](https://en.wikipedia.org/wiki/Bergamasco_Shepherd) |
| Native American dogs | Chihuahua, Xoloitzcuintle, Peruvian Hairless | [Ní Leathlobhair et al. 2018](https://doi.org/10.1126/science.aao4776), [van Asch et al. 2013](https://doi.org/10.1098/rspb.2013.1142), [Manin et al. 2025](https://doi.org/10.1098/rspb.2024.2443) |
| Arctic sled dogs | Greenland Dog, Siberian Husky, Alaskan Malamute | [Sinding et al. 2020](https://doi.org/10.1126/science.aaz8599) |
| Celtic scent hounds | Segugio Italiano (both coats), Swiss Hound, Bruno Jura, Grand Bleu de Gascogne | [Arrian, On Coursing, ch. III](https://gutenberg.org/ebooks/78013) |
| Roman farm guard dog | Neapolitan Mastiff, Cane Corso | [Columella, De re rustica VII, 12](https://archive.org/details/onagriculturewit02coluuoft) |
| German earth dogs | Dachshund | [Lex Baiuvariorum XX, 4](https://legit.germ-ling.uni-bamberg.de/passages/171), about 748; [Botigué et al. 2026](https://doi.org/10.1038/s41586-026-11383-w) |
| Medieval pointing dogs | Bracco, Spinone, Braque Français, Perdigueiro, Pointer | Albertus Magnus, about 1260, in [Arkwright 1902](https://archive.org/details/pointerhispredec00arkw); [Botigué et al. 2026](https://doi.org/10.1038/s41586-026-11383-w) |
| British terriers | Border, Cairn, Scottish, Lakeland and Welsh Terrier | [The Master of Game](https://gutenberg.org/ebooks/43452), about 1410; [Caius 1570](https://gutenberg.org/ebooks/27050) |
| Melitaean lapdogs | Maltese, Bolognese, Bichon Frisé | [Wikipedia, Maltese dog](https://en.wikipedia.org/wiki/Maltese_dog); Martial, Epigrams XIV, 198 |
| Chinese court lapdogs | Pekingese, Shih Tzu, Pug, Japanese Chin | Gift of 624 told by later chronicles, in [Collier 1921](https://archive.org/details/dogsofchinajapan00coll) |

**Driving and guarding are different jobs.** Caius wrote in 1570 that the English dog moved the sheep, while in France, Flanders and Syria the sheep followed the shepherd. We therefore do not use his book for continental breeds. Jean de Brie, a French shepherd writing in 1379, does teach the dog to go and stop the sheep, but an earlier chapter speaks of a big mastiff with a spiked collar that defends the flock. For the Middle East we found old evidence of shepherds' dogs but none of driving, so the lines lead to today's guardians of nearby Anatolia, and this is the weakest connection.

**Native American dogs** left very little: van Asch et al. found pre-Columbian maternal lineages in the three breeds, but later genome studies put native ancestry at about 3 to 4% at most in the Chihuahua and the Xoloitzcuintle. Arctic breeds have a type of their own, and the Carolina Dog is left out because the evidence is uncertain.

The golden dotted lines mean possible descent: same work and same region according to historical sources. Published DNA supports them for the Native American dogs (a small trace) and the sled dogs; for the last centuries only, for Greyhound and Galgo and for the Dachshund; and for pointing dogs in part, since a medieval dog from Barcelona is close to pointing dogs and spaniels as a group, not to one breed. **They are not a result of our DNA data**, which measure kinship and not who descends from whom. For the other types we found no DNA study that dates an unbroken descent. The choice is ours and deliberately short: other breeds share the age of a type (see above) without a line, because the region differs or the source is weaker. The Irish Wolfhound was rebuilt in the 19th century, largely from the Deerhound.

The base of an outline is the first evidence found. The top is the "oldest possible" age of the table above, our estimate, except in two cases: British dogs (mid-10th century, when by tradition the laws were collected) and Native American dogs (common ancestor from DNA, 14,600 years). Its place on the plane is the mean of its descendants, moved slightly aside where two outlines would overlap.

## The hypothetical ancestor

The dashed ovoid beside the wolves is a drawing, not an entry. No published genome has been identified as the direct ancestor of dogs and wolves, and the ancient wolves analysed by [Bergström et al. 2022](https://doi.org/10.1038/s41586-022-04824-9) are not direct ancestors of dogs. It therefore has no distances, closest entries or links and is not in the exported data. Its position on the plane is symbolic. Its height is on the age scale: the ovoid is widest at 30,000 years, within the 25,000 to 33,000 favoured by [Koch et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6805234), and spans 15,000 to 40,000, where most point estimates fall; the full interval of Koch et al. is wider, 16,000 to 64,000. That span is the uncertainty of the date, not the lifetime of the population.

It is only a little above most wolves, and this is expected. The 25,000 years of the northern wolves are not the age of the species, which is far older, but the time when living wolf populations began to separate from a common population. [Freedman et al. 2014](https://doi.org/10.1371/journal.pgen.1004016) found that the wolf lineage went through a sharp bottleneck soon after it diverged from dogs, so the two events should be close, with the ancestor slightly older. The lower part of the ovoid falls below the wolves only because the dates come from different studies with different calibrations; it does not mean that the ancestor may be younger than those wolves. The Indian, Himalayan and eastern wolves stand higher because their branches left the other wolves earlier than the dogs did.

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

Share of heterozygous sites on three chromosomes (1, 12, 25) of the Dog10K genomes. For breeds known only from the chip the value is predicted from chip heterozygosity (correlation 0.88 over 266 breeds). The scale is relative: 1 = 0.105. The radius of a cloud follows this value, so a wider cloud means a more diverse population.

**Width of the ancient types: an estimate.** We have no samples of them. All have the same width, that of the median village dog of today (0.71 on our scale, against 0.56 for the median breed). The reasons:

- Village dogs breed freely, without closed registries. In one large study the share of the genome in long identical stretches is 0.09 in village dogs and 0.24 to 0.41 in breeds ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC13535439)).
- Seven medieval dogs from Lithuania had about 15% more heterozygosity than German Shepherds of before 1945, and few long identical stretches, as in a large population that breeds at random; much of the loss came in the 20th century, not when the breed was formed ([PNAS 2025](https://doi.org/10.1073/pnas.2421755122)).
- Italian guardians, from the inbreeding values F of [Talenti et al. 2018](https://doi.org/10.1002/ece3.3842): Maremmano 0.124 (14 dogs), Mastino Abruzzese 0.026 (2 dogs). An F of 0.05, our own hypothesis, corresponds to about 0.70 on our scale, practically the village-dog value. This is weak support: two dogs are too few, and the authors suspect they are modern Maremmani.

The rule may be wrong for small or isolated populations, such as the first dogs of the Americas or the Arctic: there diversity may have been lower.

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
- **Checking the ages.** Done by a second AI agent, not by human experts: see *Entry-by-entry check*, with the list of texts that could not be opened.

---

## Profile texts

Written for dog trainers, not for geneticists. Each profile says, in this order: what the dog is (source: the breed's Wikipedia page unless another is named), its closest relatives in the DNA, its age, its diversity. Under age, *Documented* is what a text, a find or a study says; *Hypothesis* is what is plausible but not proven. Words such as "very close" follow fixed thresholds on the shared DNA (`kin` in `analysis/profile_texts.py`): above 459 (×10,000) very close, 159 to 458 close, below 159 light. These are, in round terms, the upper quarter, the middle and the lower quarter of the breeds.

# In italiano

## Testi delle schede

Sono scritti per educatori cinofili, non per genetisti. Ogni scheda dice, in quest'ordine: che cane è (fonte: la pagina di Wikipedia, se non ne è indicata un'altra), i parenti più vicini nel DNA, l'età, la diversità. Sotto l'età, *Documentato* è ciò che dice un testo, un reperto o uno studio; *Ipotesi* è ciò che è plausibile ma non dimostrato. Parole come "parenti molto stretti" seguono soglie fisse sul DNA in comune (`kin` in `analysis/profile_texts.py`): da 459 (×10.000) molto stretti, da 159 a 458 vicini, sotto 159 legami leggeri.

## Che cosa mostra l'immagine

- **Posizione sul piano:** parentela genetica, calcolata da genotipi pubblici.
- **Raggio della nube:** diversità interna (eterozigosi), calcolata. Più la nube è larga, più la popolazione è varia.
- **Altezza:** età in anni, su scala logaritmica. Per 252 voci è la prima testimonianza del tipo di cane (non il suo inizio), per 20 una stima dal DNA, per 99 l'anno di creazione, per 3 un'**ipotesi**.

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

Le età vanno dai 37 anni del Labradoodle ai circa 100.000 dei lupi indiano e himalayano. Su una scala normale tutte le razze moderne sarebbero schiacciate in un solo strato, quindi l'altezza è il logaritmo dell'età: salire della stessa distanza moltiplica l'età per lo stesso numero, e ogni due tacche l'età diventa dieci volte più grande.

**La data di una fonte non è l'inizio di una razza.** Un testo, un'immagine o un osso dicono che in quel momento quel tipo di cane esisteva già. Quando sia cominciato è un'altra domanda, e per quasi tutte le razze nessuno lo sa. Le 252 schede basate su un tipo danno quindi tre date distinte:

1. **Prima testimonianza**: la fonte più antica trovata per quel tipo di cane. È l'altezza della nube, ed è un minimo.
2. **Origine**: sconosciuta per 242 voci. Per 10 uno studio data la separazione della linea, o un suo minimo; la scheda riporta la cifra e dice che è una separazione (vedi sotto).
3. **Razza moderna**: l'anno del primo standard, club, libro genealogico o riconoscimento, trovato per 234 delle 252. La scheda dice sempre di quale evento si tratta.

Sulla mappa da ognuna di queste nubi sale una luce che sfuma: il tipo è più antico dell'altezza mostrata, ma non sappiamo di quanto. Le luci sono tutte uguali e la lunghezza non è una data. Le 99 razze di cui si conosce la creazione non hanno la luce.

Conta il tipo, non la data in cui un registro come ENCI o FCI ha riconosciuto la razza. Fino alla versione 1.7.0 quelle date decidevano l'altezza di molte razze. Era sbagliato: il Maremmano risultava di 102 anni e il Greyhound di 150. L'età è di quattro tipi:

- **Prima testimonianza del tipo** (252 voci): la fonte più antica trovata che descrive quel tipo di cane, con lo stesso lavoro e, dove è detto, lo stesso aspetto o la stessa regione; oppure la prima testimonianza della razza, se è più antica o se nessuna fonte del tipo è adatta. Una regola sola per tutte: se esiste una fonte del tipo, dà l'età anche quando il legame con la razza è debole; la scheda lo dice e riporta a parte la prima traccia della razza. Fino alla versione 1.13.0 dieci voci non la seguivano, fra cui Basenji, Borzoi, Whippet e Dogue de Bordeaux. È un'età **minima**: un tipo è più antico della sua prima descrizione. "Al massimo", nella tabella, è una nostra stima del limite superiore e non cambia l'altezza.
- **Stima dal DNA** (20 voci): solo per popolazioni che non sono un tipo creato dall'uomo, cioè lupi e cani di villaggio. Sono separazioni fra popolazioni, calcolate con orologi diversi, quindi confrontabili solo in modo approssimativo. Lupi del Nord circa 25.000 anni, compresi il messicano e quelli dell'Asia centrale; lupi indiano e himalayano oltre 100.000 ([Hennelly e colleghi, 2025](https://doi.org/10.1038/s42003-025-09379-9)); lupo orientale circa 67.000, con un intervallo molto ampio, da 20.000 a 281.000 ([Vilaça e colleghi, 2023](https://doi.org/10.1093/molbev/msad055)). Le altre fonti sono nella sezione inglese.
- **Anno di creazione** (99 voci): una regola sola per tutte. L'anno conta quando una razza è nata da incroci noti, è stata ricostruita da pochi cani o da altre razze, o si è formata in un altro continente da cani importati, *e* ne abbiamo trovato la data. Altrimenti vale l'età del tipo. Molti anni sono arrotondati: un decennio conta dal primo anno, "metà Ottocento" è il 1850. La scheda dice quanto sono certi.
- **Ipotesi** (3 voci): nessuna fonte dà un'età. Carolina Dog 500 anni, Zerdava 150, Grand anglo-français tricolore 150 (il valore della razza sorella bianco e arancio).

**La separazione di una linea non è l'età di un tipo.** Fino alla versione 1.11.0 alcune razze avevano l'età di una separazione genetica: 8.300 anni per Chow Chow, Akita e Shar-Pei, circa 6.000 per il Mastino tibetano. Era sbagliato: la separazione dice quando due popolazioni si sono divise, non quando un cane aveva quel lavoro o quella forma. Inoltre, riletti gli studi, gli 8.300 anni riguardano solo il Chow Chow (9 cani), e per i cani giapponesi, taiwanesi, thailandesi e balinesi non c'è una data. Ora vale la stessa regola per tutti, e alcune voci scendono: il Mastino tibetano sta a Marco Polo, 1298 circa. I cani da slitta restano a 9.500 anni, perché a Zhokhov ci sono cani insieme a parti di slitte.

**Documentato tardi non vuol dire recente.** Una razza può stare in basso perché nessuno l'ha descritta prima, mentre il suo ramo genetico è separato da molto tempo. È il caso del Basenji nell'Africa centrale, descritto solo dal 1617. La scheda lo dice sotto *Origine*; l'altezza non cambia. Le stesse due regole valgono per tutte le voci (`analysis/separate_lineages.py`, 24 voci in `analysis/lineages.tsv`):

- *secondo studi pubblicati* (14): molto divergenti in [vonHoldt e colleghi, 2010](https://doi.org/10.1038/nature08837) o fra le 14 razze di [Larson e colleghi, 2012](https://doi.org/10.1073/pnas.1203005109). Per il cane canoro della Nuova Guinea non abbiamo DNA nostro e per il dingo un solo cane. Dalla lista di vonHoldt è escluso l'American Eskimo Dog: è nato intorno al 1900 da spitz tedeschi e nei nostri dati non è separato (posto 80 su 357);
- *solo secondo i nostri dati* (10): tipi tradizionali con almeno 3 cani che hanno in comune con 188 razze europee non più DNA del Samoiedo. È un risultato meno certo: può dipendere anche da antenati lupi e dai marcatori, scelti su razze europee. Il confine è convenzionale, perché i valori scorrono senza un salto: Azawakh, Tibetan Spaniel e Pastore dell'Asia centrale sono appena dentro, Sarabi e Lhasa Apso appena fuori.

Separato non vuol dire più antico: secondo Larson queste razze appaiono distinte perché sono rimaste isolate, non perché siano più vicine ai primi cani.

**Gli studi che datano un'origine.** Li abbiamo letti per intero, tranne Botigué. La separazione fra due linee non è la nascita di una razza: queste cifre compaiono solo nelle schede e non decidono l'altezza.

| Studio | Che cosa data | Cautela |
|---|---|---|
| [Yang 2017](https://doi.org/10.1186/s12864-017-3525-9) | Chow Chow dai cani indigeni cinesi, circa 8.300 anni | 9 cani; lo stesso modello mette la separazione cane-lupo a 31.700 anni |
| [Ahn 2023](https://doi.org/10.1016/j.isci.2023.106982) | Mastino tibetano, circa 6.000 anni | circa 13.900 se la separazione cane-lupo si pone a 35.000 anni invece che a 15.000 |
| [Freedman 2014](https://doi.org/10.1371/journal.pgen.1004016) | Basenji dal Boxer, circa 12.100 anni (10.900-13.100) | dipende dal ritmo di mutazione supposto |
| [Zhang 2020](https://doi.org/10.1038/s41467-020-14515-6) | Dingo dai cani di villaggio indonesiani, circa 8.300 anni (5.400-11.200) | le ossa in Australia hanno circa 3.300 anni: la separazione può precedere l'arrivo |
| [Bergström 2020](https://doi.org/10.1126/science.aba9572) | Cinque linee di cani già distinte almeno 10.900 anni fa, fra cui quella del cane canoro | è un minimo comune alle cinque, non una data propria |
| [Sinding 2020](https://doi.org/10.1126/science.aaz8599) | Cani da slitta, continuità da almeno 9.500 anni; groenlandesi isolati da circa 850 | vale soprattutto per il groenlandese; Husky e Malamute sono più mescolati |
| [Smith 2024](https://doi.org/10.1093/gbe/evae190) | Due linee artiche di oggi, circa 12.800 anni | separazione di linee, non nascita dell'Husky |
| [Botigué 2026](https://doi.org/10.1038/s41586-026-11383-w) | Precursori delle linee europee di oggi, da circa 1.000 anni | letti solo riassunto e comunicato |

L'età dei cani americani antichi non è usata per Chihuahua, Xoloitzcuintle, Cane nudo peruviano e Carolina Dog: i cani europei hanno sostituito quasi del tutto quelli precolombiani ([Ní Leathlobhair 2018](https://doi.org/10.1126/science.aao4776)).

**Il Basenji.** Fino alla versione 1.13.0 l'atlante lo metteva al 1843, un dipinto fatto in Europa: era sbagliato. Andrew Battell, prigioniero in Angola e nel Loango intorno al 1600, descrive piccoli cani da caccia rossicci con le orecchie dritte, che non abbaiano e portano battagli di legno; il testo esce nel 1617. Cani simili al Basenji sono raffigurati anche in Egitto dalla XII dinastia ([Edwards e colleghi, 2021](https://doi.org/10.1186/s12864-021-07493-6), che citano un altro lavoro: le immagini non le abbiamo controllate). Con la regola detta sopra il tipo sta al 1800 a.C. circa, la fine di quella dinastia. È una somiglianza nelle immagini e il legame è segnato come debole: nessuno studio mostra che il Basenji discenda dai cani dell'Egitto.

**Il Cane di Canaan** sta al 6000 a.C. circa per le incisioni di cani da caccia di Shuwaymis e Jubbah, in Arabia ([Guagnin e colleghi, 2017](https://doi.org/10.1016/j.jaa.2017.10.003)). Gli autori notano una forte somiglianza, datano le incisioni dal contesto e non sanno da dove venissero quei cani. Il legame è segnato come debole.

**Controllo voce per voce.** Un secondo agente Claude, che non aveva fatto il lavoro, ha confrontato tutte le 374 voci con la fonte dichiarata e poi ha letto per intero le fonti che si potevano aprire. La seconda lettura ha portato 36 correzioni, applicate nella versione 1.15.0; 23 cambiano l'altezza. Tolte perché nessun testo dell'epoca le sostiene: il Dalmata nel 1375 (ora una pala d'altare del 1600-1630), il Ratter di Praga nel 1377 e il Levriero polacco nel 1250. Nessun esperto umano ha ancora rivisto l'atlante.

Testi che non si sono potuti aprire, e voci che vi si appoggiano:

| Testo | Voci |
|---|---|
| Botigué e colleghi 2026, articolo completo | Cane di villaggio europeo, Bassotto; note su Greyhound e Galgo |
| Clutton-Brock 1989 e 2001 (Tell Brak), Allsen 2006 | Saluki, Levriero afgano, Azawakh, Sloughi, Tazi, Zağar |
| Johnson 1919, sull'anfora perduta con la parola «Melita» | Maltese |
| Götz 1834 e Reichenbach 1836, volumi originali (brani trascritti dal sito di un allevamento) | Pinscher, Schnauzer e affini |
| Statuti di Ribacôa, testo originale (citati da uno studio del 2023) | Podengo, Podengo piccolo, Podenco ibicenco |

Anche Segugio di Gotland e Kintamani si appoggiano solo a fonti moderne, e così la maggior parte degli anni di creazione e molte date delle razze moderne, che vengono da Wikipedia, club o studi.

**Due certezze separate.** Ogni voce con l'età di un tipo ne ha due. La scheda le dice a parole, sotto *Documentato* e *Ipotesi*; i valori sono nei dati esportati:

1. *Quanto la fonte descrive questo tipo di cane* (bene, in parte, poco): lavoro, forma, regione.
2. *Continuità fino alla razza di oggi*: sostenuta dal DNA antico per l'ultimo tratto, con il numero di anni (8 voci); plausibile, cioè stesso lavoro e stessa regione, ma non dimostrata (137); incerta, con prove scarse, una fonte di un'altra regione o una linea interrotta o ricostruita (107).

Se la fonte dà solo il nome o il lavoro e non l'aspetto, come per terrier, cani da pastore britannici e bulldog, la prima certezza è al massimo "in parte".

Il DNA antico sostiene i cani da slitta, soprattutto quello della Groenlandia, il dingo e, solo per gli ultimi secoli, Galgo, Greyhound e Bassotto. Secondo [Botigué e colleghi, 2026](https://doi.org/10.1038/s41586-026-11383-w), 51 cani antichi di Spagna, Germania e Ungheria, i precursori delle linee di oggi si distinguono solo da circa 1.000 anni; i cani romani avevano taglie diverse ma non formavano ancora quelle linee. In Europa quindi una fonte romana o celtica data il *tipo*, mentre la linea genetica di una razza per ora non si può seguire così indietro. Lo studio non ha cani italiani, e ne abbiamo letto solo il riassunto e il comunicato dell'università. Cirneco, Podenco ibicenco e Kelb tal-Fenek sono razze separate solo da meno di 200 anni, anche se le loro basi genetiche possono essere più antiche ([Perini e colleghi, 2023](https://doi.org/10.1016/j.rvsc.2023.01.010)).

**Come abbiamo letto le fonti.** In parte nell'originale o in traduzione, in parte tramite Wikipedia o libri più tardi: `analysis/types.tsv` lo dice per ogni tipo. `analysis/age_review.tsv` ha una riga per voce, con età, fonte, tipo di prova, le due certezze e le riserve, così che un esperto possa controllare e correggere.

<!-- types:it -->
| Tipo | Voci | Età | Al massimo | Fonte |
|---|---|---|---|---|
| [Cani da slitta di Zhokhov, Siberia artica, circa 7500 a.C.](https://doi.org/10.1126/science.aaz8599) | 4 | 9.525 | 12.000 | chiara |
| [Cani da caccia incisi a Shuwaymis e Jubbah, Arabia, prima del 6000 a.C. circa](https://doi.org/10.1016/j.jaa.2017.10.003) | 1 | 8.025 | 10.000 | parziale |
| [Cani di Merimde, Egitto, prima del 4500 a.C.](https://doi.org/10.1080/0067270X.2015.1006441) | 1 | 6.525 | 7.000 | parziale |
| [Cani di Nanguanli, Taiwan, circa 2850 a.C.](https://press-files.anu.edu.au/downloads/press/n2320/html/ch15.xhtml) | 1 | 4.875 | 7.000 | parziale |
| [Cani snelli da corsa in Siria e nelle tombe egizie, circa 2000 a.C.](https://en.wikipedia.org/wiki/Saluki) | 6 | 4.025 | 6.000 | parziale |
| [Cani simili al Basenji in Egitto, XII dinastia, prima del 1800 a.C. circa](https://doi.org/10.1186/s12864-021-07493-6) | 1 | 3.825 | 5.200 | parziale |
| [Ossa di dingo di Madura Cave, Australia, circa 1250 a.C.](https://doi.org/10.1038/s41598-018-28324-x) | 2 | 3.275 | 8.300 | chiara |
| [Cagnolino «di Melita» su un'anfora greca, circa 500 a.C.](https://en.wikipedia.org/wiki/Maltese_dog) | 1 | 2.525 | 4.000 | parziale |
| [Cane da caccia sulle monete di Segesta, circa 450 a.C.](https://silver.kbr.be/Segesta,_silver,_didrachms_(dog/Aigeste)_(455-440_BCE)) | 2 | 2.475 | 4.000 | parziale |
| [Segugi di Creta e di Laconia nominati da Senofonte, circa 390 a.C.](https://gutenberg.org/ebooks/1180) | 2 | 2.415 | 4.000 | chiara |
| [Grandi cani da gregge dell'Epiro descritti da Aristotele, circa 350 a.C.](https://classics.mit.edu/Aristotle/history_anim.9.ix.html) | 9 | 2.375 | 6.000 | parziale |
| [Cani bianchi da gregge descritti da Varrone, 37 a.C.](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Varro/De_Re_Rustica/2*.html) | 4 | 2.062 | 6.000 | chiara |
| [Cani bianchi da gregge descritti da Varrone (37 a.C.) e Columella (I secolo)](https://penelope.uchicago.edu/encyclopaedia_Romana/miscellanea/canes/canes.html) | 7 | 2.062 | 6.000 | parziale |
| [Cane da guardia della fattoria descritto da Columella, I secolo d.C.](https://archive.org/details/onagriculturewit02coluuoft) | 2 | 1.966 | 2.500 | chiara |
| [Cagnolina gallica nei doni di Marziale, 84 d.C.](https://archive.org/details/epigramswithengl02martuoft) | 5 | 1.942 | 4.000 | parziale |
| [Vertragus, il levriero dei Celti descritto da Arriano, circa 150 d.C.](https://gutenberg.org/ebooks/78013) | 10 | 1.876 | 4.000 | chiara |
| [Segugi celtici «segusi» descritti da Arriano, circa 150 d.C.](https://gutenberg.org/ebooks/78013) | 16 | 1.876 | 2.400 | chiara |
| [Cani nudi nelle ceramiche di Colima, entro il 200 d.C.](https://eprints.whiterose.ac.uk/135572/) | 2 | 1.826 | 3.500 | chiara |
| [«agasseo», piccolo segugio dei Britanni descritto da Oppiano, 215 circa](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Oppian/Cynegetica/1*.html) | 1 | 1.811 | 2.500 | parziale |
| [Cani da guardia nelle tombe Han, entro il 220 d.C.](https://www.cambridge.org/core/product/79DDAB4B90A4B3AED24AC88C34E4AC4C/core-reader) | 2 | 1.806 | 4.700 | parziale |
| [Levrieri nei rilievi Han dello Shandong, entro il 220 d.C.](https://www.cambridge.org/core/product/79DDAB4B90A4B3AED24AC88C34E4AC4C/core-reader) | 1 | 1.806 | 3.000 | parziale |
| [Cani britannici che spezzano il collo ai tori, in Claudiano, 400 circa](https://www.gutenberg.org/ebooks/51444) | 1 | 1.626 | 2.400 | parziale |
| [Cani nudi sulla ceramica della costa del Perù, entro il 600 d.C.](https://doi.org/10.1016/j.jaa.2026.101767) | 1 | 1.426 | 3.500 | parziale |
| [Cani di terracotta (haniwa) del Giappone, V-VI secolo](https://www.brooklynmuseum.org/opencollection/objects/127093) | 6 | 1.426 | 3.000 | parziale |
| [Due cani minuscoli donati alla corte Tang nel 624](https://archive.org/details/dogsofchinajapan00coll) | 4 | 1.402 | 2.200 | parziale |
| [Cani da presa per cinghiali, orsi e tori nella legge degli Alamanni, 730 circa](https://archive.org/details/legesalamannoru00lehmgoog) | 5 | 1.296 | 2.400 | parziale |
| [«spurihunt», cane che segue la traccia al guinzaglio nella legge dei Bavari, 748 circa](https://legit.germ-ling.uni-bamberg.de/passages/170) | 1 | 1.278 | 2.000 | parziale |
| [«bibarhunt», cane che caccia sotto terra nella legge dei Bavari, 748 circa](https://legit.germ-ling.uni-bamberg.de/passages/171) | 0 | 1.278 | 2.000 | debole |
| [Podengo negli statuti dei comuni di Ribacôa, Portogallo, 1209-1237](https://www.ull.es/revistas/index.php/cemyr/article/view/16a) | 3 | 789 | 2.500 | parziale |
| [Cani da pernice che «puntano», descritti da Alberto Magno, 1260 circa](https://archive.org/details/pointerhispredec00arkw) | 11 | 766 | 1.300 | chiara |
| [Cane da pastore delle leggi medievali gallesi, manoscritto del 1285 circa](https://archive.org/details/welshmedievallaw00howeuoft) | 8 | 741 | 1.080 | parziale |
| [Mastini tibetani descritti da Marco Polo, 1298 circa](https://gutenberg.org/ebooks/12410) | 1 | 728 | 6.000 | chiara |
| [«sleuth-hound» che segue le tracce di Robert Bruce nel poema di Barbour, 1375](https://www.gutenberg.org/ebooks/44292) | 1 | 651 | 1.300 | parziale |
| [Cane del pastore che ferma le pecore, descritto da Jean de Brie, 1379](https://archive.org/details/lebonbergeroulev00brie) | 25 | 647 | 2.400 | parziale |
| [Spaniel addestrati a coricarsi per la caccia con la rete, Gaston Phébus, 1387](https://gutenberg.org/ebooks/43452) | 4 | 639 | 1.000 | parziale |
| [«chien d'oisel» o spaniel venuto dalla Spagna, descritto da Gaston Phébus, 1387](https://gutenberg.org/ebooks/43452) | 11 | 639 | 1.300 | chiara |
| [Cani dei macellai che conducono il bestiame, Gaston Phébus, 1387](https://www.gutenberg.org/ebooks/43452) | 3 | 639 | 2.000 | parziale |
| [Cani correnti inglesi «harriers», descritti in The Master of Game, 1410 circa](https://gutenberg.org/ebooks/43452) | 2 | 616 | 2.000 | parziale |
| [Terrier nominati nel Master of Game, 1406-1413](https://www.gutenberg.org/ebooks/43452) | 19 | 616 | 1.300 | parziale |
| [Cani da lontra del re d'Inghilterra, documento del 1410](https://gutenberg.org/ebooks/43452) | 1 | 616 | 1.000 | parziale |
| [Cagnolino a pelo ruvido nel ritratto Arnolfini di van Eyck, 1434](https://nationalgallery.org.uk/paintings/catalogues/campbell-1998/the-arnolfini-portrait) | 2 | 592 | 1.000 | parziale |
| [La parola «Spitzhund» compare nel 1450, come insulto](https://archive.org/details/geschichteundbes2beck) | 6 | 576 | 2.000 | debole |
| [Piccoli cani degli Aztechi citati da Hernán Cortés, 1520](https://en.wikipedia.org/wiki/Chihuahua_(dog)) | 1 | 506 | 1.520 | parziale |
| [Piccolo spaniel nella Venere di Urbino di Tiziano, 1538](https://en.wikipedia.org/wiki/King_Charles_Spaniel) | 1 | 488 | 1.000 | parziale |
| [Cani che seguono la traccia nella caccia di Vasilij III, Herberstein, 1549](https://archive.org/details/notesuponrussiab02herbuoft) | 1 | 477 | 1.000 | parziale |
| [Cani da alce scandinavi descritti da Olao Magno, 1555](https://distantreader.org/stacks/earlyprint/txt/B26436.txt) | 9 | 471 | 3.000 | parziale |
| [Bassotti da tana di Fiandra e Artois descritti da Jacques du Fouilloux, 1561](https://archive.org/details/lavnerie00fouigoog) | 4 | 465 | 1.000 | chiara |
| [Cane da acqua a pelo riccio descritto da John Caius, 1570](https://gutenberg.org/ebooks/27050) | 6 | 456 | 2.000 | chiara |
| [Segugi portati in Svezia dai soldati, dal 1611](https://www.skk.se/en/nku-home/nordic-dog-breeds/sweden/smaland-hound) | 1 | 415 | 1.000 | debole |
| [Cane a macchie nella pala d'altare di Veli Lošinj, 1600-1630](https://www.fci.be/Nomenclature/Standards/153g06-en.pdf) | 1 | 396 | 1.000 | parziale |
| [Bulldog richiesti nella lettera di Prestwich Eaton, 1631-32](https://en.wikipedia.org/wiki/Bulldog) | 1 | 395 | 1.000 | parziale |
| [Cani dell'Acadia addestrati ad attirare le anatre e a riportarle, Nicolas Denys, 1672](https://archive.org/details/descriptionnatur00deny) | 1 | 354 | 1.000 | parziale |
| [Cani americani che seguono l'orso e abbaiano finché sale sull'albero, John Lawson, 1709](https://www.gutenberg.org/ebooks/1838) | 3 | 317 | 1.000 | parziale |
| [Piccoli cani leone tibetani donati agli imperatori Qing, entro il 1722](https://archive.org/details/dogsofchinajapan00coll) | 3 | 304 | 1.500 | debole |
| [Cane di Terranova nel diario di Joseph Banks, 1766](https://en.wikipedia.org/wiki/Newfoundland_dog) | 1 | 260 | 500 | parziale |
| [«Pinscherhund» raffigurato da Götz, 1834, e descritto da Reichenbach, 1836](https://www.wallenfels-pinscher.de/historie.html) | 7 | 192 | 1.000 | parziale |
| [Cane da cascina svizzero descritto da Tschudi, 1853](https://archive.org/details/10430809bsb) | 4 | 173 | 2.000 | chiara |
<!-- /types:it -->

**Che cosa il tipo non dimostra.** Che cani bianchi facessero la guardia alle greggi nell'Italia romana è documentato. Che il Maremmano discenda da loro senza interruzioni è plausibile, ma non abbiamo trovato uno studio del DNA che lo mostri. Per ora la genetica non lo sostiene e non lo smentisce. Nello studio di [Coutinho-Lima e colleghi, 2024](https://doi.org/10.1016/j.isci.2024.110396) i guardiani europei somigliano a un cane tedesco di 4.700 anni fa, ma come le altre razze europee; le due linee separate per millenni sono quella dell'Asia orientale e quella del resto dell'Eurasia; e i guardiani di regioni vicine si sono mescolati molto. La versione 1.11.0 lo citava come sostegno parziale: era un errore. Anche i levrieri sono nati più di una volta. In pochi casi il DNA o la storia indicano una ricostruzione recente, come per il Maltese e per l'Irish Wolfhound. L'assegnazione di una razza a un tipo è un nostro giudizio.

Queste date non misurano tutte lo stesso evento, e quelle dal DNA dipendono dalla taratura: per il Mastino tibetano lo stesso studio dà circa 6.000 o circa 13.900 anni, se la separazione tra cane e lupo si pone a 15.000 o a 35.000 anni fa. I lupi stanno all'età dell'antenato comune di quelli del Nord, anche se alcune popolazioni, come quella italiana, si sono separate dopo.

## Tipi antichi e discendenza

Le quindici sagome dorate e tratteggiate fra le razze sono tipi di cane noti da fonti storiche o archeologiche. Sono disegni, non voci: non hanno DNA né distanze e non entrano nel conteggio.

| Tipo | Razze che possono discenderne |
|---|---|
| Cani bianchi da gregge | Maremmano, Abruzzese, Sila, Mannara |
| Levrieri d'Oriente | Saluki, Sloughi, Levriero afgano, Tazi |
| Vertragus, levriero dei Celti | Greyhound, Galgo, Deerhound, Irish Wolfhound |
| Cani dei pastori mesopotamici | Kangal, Pastore dell'Anatolia, Akbash, Kars |
| Cani da conduzione britannici | Border Collie, Collie, Bobtail, Corgi Cardigan e Pembroke |
| Cani da pastore europei | Bergamasco, Briard, Beauceron, Berger Picard |
| Cani dei nativi americani | Chihuahua, Xoloitzcuintle, Cane nudo peruviano |
| Cani da slitta artici | Cane della Groenlandia, Siberian Husky, Alaskan Malamute |
| Segugi celtici | Segugio italiano a pelo raso e a pelo forte, Segugio svizzero, Bruno del Giura, Grand Bleu de Gascogne |
| Cane da guardia romano | Mastino napoletano, Cane Corso |
| Cani da tana tedeschi | Bassotto |
| Cani da ferma medievali | Bracco italiano, Spinone, Bracco francese, Bracco portoghese, Pointer |
| Terrier britannici | Border, Cairn, Scottish, Lakeland e Welsh Terrier |
| Cagnolini di Melita | Maltese, Bolognese, Bichon Frisé |
| Cagnolini della corte cinese | Pechinese, Shih Tzu, Carlino, Chin giapponese |

**Guidare e difendere sono lavori diversi.** Nel 1570 Caius scrive che il cane inglese muoveva le pecore, mentre in Francia, nelle Fiandre e in Siria erano le pecore a seguire il pastore. Per questo il suo libro non vale per le razze del continente. Jean de Brie, pastore francese, nel 1379 insegna sì al cane ad andare a fermare le pecore, ma il suo è un grosso mastino con il collare a punte, che difende anche il gregge. Per il Medio Oriente abbiamo trovato prove antiche di cani da pastore, ma non che guidassero il gregge: le linee portano ai guardiani della vicina Anatolia, ed è il collegamento più debole.

**Dei cani dei nativi americani è rimasto pochissimo:** nelle tre razze ci sono linee materne precedenti a Colombo, ma nel Chihuahua e nello Xoloitzcuintle l'ascendenza nativa è al massimo il 3–4% circa del genoma. Le razze artiche hanno un tipo a parte; il Carolina Dog resta fuori perché le prove sono incerte.

Le fonti sono nella sezione inglese. Le linee a puntini dorati indicano una discendenza possibile: stesso lavoro e stessa regione secondo le fonti storiche. Il DNA pubblicato le sostiene per i cani dei nativi americani (una piccola traccia) e per i cani da slitta; solo per gli ultimi secoli per Greyhound, Galgo e Bassotto; in parte per i cani da ferma, perché un cane medievale di Barcellona è vicino a cani da ferma e spaniel come gruppo, non a una razza. **Non sono un risultato dei nostri dati genetici**, che misurano la parentela e non chi discende da chi, e per gli altri tipi non abbiamo trovato uno studio del DNA che dati una discendenza continua. La scelta è nostra ed è volutamente breve: altre razze hanno l'età di un tipo senza una linea, perché la regione è diversa o la fonte è più debole. L'Irish Wolfhound è stato ricostruito nell'Ottocento, in gran parte dal Deerhound.

La base della sagoma è la prima testimonianza trovata. La cima è l'età "al massimo" della tabella sopra, una nostra stima, tranne in due casi: cani britannici (metà del X secolo, quando secondo la tradizione le leggi furono raccolte) e cani dei nativi americani (antenato comune dal DNA, 14.600 anni). La posizione sul piano è la media di quelle razze, spostata di poco dove due sagome si coprirebbero.

**La larghezza è una stima.** Di questi tipi non abbiamo campioni. Hanno tutti la larghezza del cane di villaggio mediano di oggi (0,71 sulla nostra scala, contro 0,56 della razza mediana), perché erano popolazioni senza registri chiusi. Lo sostengono sette cani medievali della Lituania, più vari dei Pastori tedeschi di prima del 1945 ([PNAS 2025](https://doi.org/10.1073/pnas.2421755122)). I valori F di [Talenti e colleghi, 2018](https://doi.org/10.1002/ece3.3842) sono 0,124 per il Maremmano (14 cani) e 0,026 per il Mastino Abruzzese (solo 2 cani, troppo pochi per una prova). Un F di 0,05, ipotesi nostra, darebbe circa 0,70, quasi il valore dei cani di villaggio. La regola può sbagliare per popolazioni piccole o isolate, come i primi cani delle Americhe o dell'Artico, dove la diversità era forse minore.

## Il progenitore ipotetico

L'ovoide tratteggiato accanto ai lupi è un disegno, non una voce. Nessun genoma pubblicato è stato riconosciuto come progenitore diretto di cane e lupo, e i lupi antichi analizzati da [Bergström et al. 2022](https://doi.org/10.1038/s41586-022-04824-9) non sono antenati diretti dei cani. Non ha quindi distanze, razze affini né legami, non compare nei dati esportati. La posizione sul piano è simbolica. L'altezza invece è sulla scala delle età: l'ovoide è più largo a 30.000 anni, dentro i 25.000–33.000 preferiti da [Koch et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6805234), e va da 15.000 a 40.000, dove cade la maggior parte delle stime (l'intervallo completo di Koch è più ampio, da 16.000 a 64.000). L'estensione è l'incertezza della data, non la durata della popolazione.

È solo poco sopra la maggior parte dei lupi, ed è quello che ci si aspetta. I 25.000 anni dei lupi del Nord non sono l'età della specie, molto più antica, ma il momento in cui i lupi di oggi hanno cominciato a separarsi da una popolazione comune. Secondo [Freedman et al. 2014](https://doi.org/10.1371/journal.pgen.1004016) la linea dei lupi si è ridotta bruscamente poco dopo la separazione dai cani: i due eventi dovrebbero quindi essere vicini, col progenitore un po' più antico. La parte bassa dell'ovoide scende sotto i lupi solo perché le date vengono da studi con tarature diverse; non vuol dire che il progenitore possa essere più giovane di quei lupi. I lupi indiano, himalayano e orientale stanno più in alto perché i loro rami si sono staccati dagli altri lupi prima dei cani.

## Gruppi, legami, limiti

- Una razza cambia gruppo quando i dati la avvicinano nettamente a un altro. La soglia è una nostra scelta. "Cani di villaggio" è un gruppo geografico.
- **Legami.** Un legame indica DNA in comune, non discendenza. È *confermato* (linea piena) solo se in entrambe le voci sono stati analizzati almeno 3 cani e se la condivisione supera di almeno 4 deviazioni standard robuste il livello abituale di entrambe (`analysis/confirm_links.py`). La soglia è una nostra scelta. Mostriamo le coppie confermate in cui una voce è fra le tre più affini dell'altra. Tutto il resto è tratteggiato e *non confermato*: legami trovati da altri studi ma non dai nostri dati, coppie con pochi cani o segnale debole, e la voce più affine del gruppo per chi non ha legami confermati.
- **Sila e Pastore tedesco** è un legame confermato: fra tutte le voci il Pastore tedesco è la più affine ai cani della Sila, anche se il piano non lo mostra.
- I marcatori del chip sono stati scelti su razze europee: sottostimano la diversità di lupi e cani asiatici e africani.
- Alcune razze sono rappresentate da pochissimi cani.
- I paesi d'origine sono testi descrittivi. Per 244 razze aggiunte li abbiamo controllati su documenti di club cinofili e articoli: 234 hanno una fonte, 10 no e riportano "origine non verificata" (`analysis/origins_checked.tsv`). Il sito fci.be non era raggiungibile: le origini FCI sono lette nelle pubblicazioni dei club membri rumeno e francese. Per le 120 voci della prima versione sono stati controllati origine e periodo: 1 origine e 6 periodi sono senza fonte e riportano "non verificato" (`analysis/first_version_checked.tsv`).
- **Controllo delle età.** Lo ha fatto un secondo agente di IA, non esperti umani: vedi *Controllo voce per voce*, con l'elenco dei testi che non si sono potuti aprire.
