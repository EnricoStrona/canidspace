# CanidSpace 2.0: method / metodo

*English first; versione italiana sotto.*

## What the picture shows

| What you see | What it means | Status |
|---|---|---|
| Distance between two clouds | How similar their DNA is | Computed for 383 entries; approximate, because three dimensions cannot hold everything |
| Size of a cloud | How varied the DNA is inside that population | Computed |
| Wireframes | Vanished populations and ancient types, without DNA | Indicative: near their possible descendants |
| Band on the right | Time | Dated documents and studies. Time never enters the positions |

The axes have no meaning. Of the 409 entries, 384 are computed from DNA (383 in the common map plus the Jack Russell Terrier measured separately), 15 come from published studies, 3 are inferred from relatives and 7 are indicative; every card shows a badge right under the name explaining how its position was obtained.

## DNA data

Public genotypes of the studies listed in [SOURCES.md](SOURCES.md). Distances between populations are averages between every pair of animals. 242 blocks of the genome allow us to repeat the calculation 200 times and to see which comparisons are certain.

## Distance

1. **Between dogs**: kinship K measured from the average of all dogs, `d = sqrt(2 - 2K)`. Each population's own typical distance is removed; otherwise breeds that went through few founders would look far from everyone. Unrelated breeds are at about 1.42.
2. **Between dogs and wolves**: the first measure cancels this separation. We add it as a separate axis (mean distance from dogs minus mean distance from wolves). Its weight is not chosen by hand: it makes the ratio between wolf-dog and dog-dog distances equal to the one measured with Fst on the same data.
3. **Between wolves**: seen from the average of dogs, all wolves look almost the same. Between them we use Fst, brought to the same scale.

`public/distanze.bin` holds all these distances. **The list of relatives, the comparison and the sentences in the cards use them, not the map.** A breed with a single animal can be listed as a relative, and the card says so: keeping one dog at a time from breeds with at least three, distances from relatives change by about 0.03. Single village dogs (six countries) are not listed, because the same test gives about 0.07 and their internal variety is a borrowed value; the card names them when they would have been among the five.

## Three dimensions

`ricerca/spazio-3d-v2/calcola_spazio3d.py` looks for the positions that best respect, with the same rules for every entry:

1. close relatives stay close (t-SNE, perplexity 15);
2. certain orders stay right: "C is farther from A than B is", true in at least 97.5% of 200 repetitions;
3. false neighbours move away: entries that sit around a dog without being its relatives, while one of its five closest relatives is farther;
4. seen from a wolf, another wolf is closer than any dog, when the DNA is certain about it;
5. distances between wolves, and the wolf-dog ratio, stay those measured with Fst;
6. every entry keeps the right distance from ALL the others: the typical distance, on the map, of the pairs with the same DNA distance. Entries that are placed worst weigh more.

**Last step, one entry at a time.** Moving everything a little at a time can leave a dog shut in among strangers. Each entry with a flaw tries many places around its DNA relatives, and moves only if the whole map improves. An entry counts as *misplaced* when one of its two closest relatives (below 1.30) is beyond the 15th place on the map, or at most one of its five relatives is among its ten neighbours, or at least four of those ten are beyond the 100th place in the DNA. With this rule, set by an independent review, misplaced entries went from 35 to 3 of 383: São Miguel Cattle Dog, the village dogs of Costa Rica and the Toller, which depends on a tie for its fifth relative.

**Recent wolf-dog crosses** are recognised from the DNA alone: all their distances are those of another breed plus a share of wolf (at least 10%, with at least 95% of the profile explained). The rule finds two, the Czechoslovakian Wolfdog and the Saarloos. They do not shape the map: like the mutts, they are placed in the point that best respects their distances from all the other entries.

**Wolves, shepherds and wolfdogs.** One wolfdog cannot reach both its families if they are far apart in the wrong direction. The whole group of wolves therefore turns rigidly by 20° round the centre of the dogs, towards the German Shepherds and their relatives, which move 5% towards them; then every entry is refined with the same rules as before. The Czechoslovakian Wolfdog goes from 49 to 40 units from the wolves and from 12.3 to 10.5 from the German Shepherd. The price: the order of distances among the wolves themselves is slightly less faithful (correlation with Fst from 0.94 to 0.89).

**One animal, one place.** Nine regional groups of village dogs (African, American, Arctic, Central, East and South Asian, European, Middle Eastern, Pacific) were the same animals as the entries by country, so each dog was counted twice. They are now merged into the countries; searching for the old name finds them. One dog was also the same in two breeds (American Hairless and Teddy Roosevelt Terrier) and now counts only in the second.

Distances between two wolves and between a wolf and a dog come from two different measures, so they never share one ranking: the relatives of a wolf are looked for among wolves first, in the map and in the app.

The search is repeated from 8 slightly different starting points and the result with the fewest misplaced entries is kept. An entry has the "no faithful place" notice if it lacks one in the chosen result or in at least 2 of the 8, so the notice does not depend on a single run. The calculation uses fixed settings: with 16 or 6 processors it gives the same file, byte for byte. Another version of Python, numpy or scipy can still move some points a little; the published positions are the file `posizioni.json` (Python packages used: numpy 2.4.6, scipy 1.17.1).

### How faithful it is

Checked on comparisons not used to build it. 1 is perfect, 0.5 is chance.

| Check | Result |
|---|---|
| Near against others | 0.97 |
| Middle against far | 0.91 |
| Far against very far | 0.86 |
| Five closest relatives that stay among the ten nearest in the space | 85% |

Far away it is less reliable for some groups: Africa and the Middle East 0.55, Asia and the Arctic 0.56, Village dogs 0.68, Scandinavian spitz 0.70, German Shepherd and allies 0.71, Wolves and wild relatives 0.72.

89 entries are marked as uncertain, for one of two reasons: fewer than three animals, or no faithful place in three dimensions. The second happens when less than 80% of the certain orders hold, when at most one of the five relatives stays near, when a true close relative ends up far, or when the entry is misplaced as defined above. The Czechoslovakian Wolfdog is beside the German Shepherds but keeps the notice: no point in three dimensions respects all its distances from wolves, Nordic and far breeds.

### Populations without DNA

Past populations sit at the centre of their possible descendants. We tested the alternatives: ancestral profiles rebuilt from the descendants, weighted averages, positions nearer to the centre of the map or to the wolves. On 35 real populations hidden on purpose, and on 240 simulated ancestors, none was clearly better at respecting DNA distances, and the centre keeps close relatives nearer. Typical error of the centre: 5 map units (9 in one case out of ten), and only where the descent itself is well supported. Admixture graphs were left out because many different graphs usually fit the same data equally well (Maier et al. 2023, https://doi.org/10.7554/eLife.85492).

### Entries with DNA that are not on the scale

The Arabian, Indian and north-western wolves have one animal each, the golden jackal two and the Jack Russell ten, in another data set (Parker 2017) that cannot be compared with all the other entries. Their card says so, their place is an estimate, and their lines are dashed when they rest on a study.

## Mutts

`incroci.py` computes the expected DNA of a cross from the frequencies of the two breeds, then places it with the same method. It is not the average of two points. Taking away one breed at a time and placing it again gives a median error of about one tenth of the width of the space (the pale sphere). It holds for puppies of today's breeds, not for reconstructing historical breeds, and it says nothing about temperament, looks or health.

## What the words mean

- **Documented**: a source that is not a registry or an AI summary, names that breed or cross, and is not older than the event. General genetic studies of all breeds do not document a single cross.
- **Probable**: an old author or a picture shows dogs of that type, or the link is only supported by registries.
- **Only declared**: a registry states it, and no document shows the work.
- **Documented fact** in place of a birth year: for 23 breeds nobody documents the year of birth. We count from a dated fact and say which one.
- **Very close, close, about average, far**: DNA distance below 1.26, 1.37, 1.46 and above. The first two hold about 1% and 5% of all pairs.

## Limits

- Few animals stand for a whole breed: 28 entries have one, 29 have two.
- The markers were chosen mostly in European breeds, so they understate the variety of wolves and of Asian and African dogs.
- Ho, He and F_IS come from another set of animals. He and F_IS are shown only with five animals or more. For 23 Italian breeds the inbreeding value F comes from Table 2 of Talenti et al. 2018 (https://doi.org/10.1002/ece3.3842), checked against the article.
- No DNA of the past populations was analysed. No curve of past diversity is drawn.
- Registry dates can differ between registries. The card says which date we checked and whether the registries mention earlier facts.
- Historical books were checked for existence; not every passage was read again.

---

# In italiano

## Che cosa mostra l'immagine

- **Distanza fra due nubi:** quanto è simile il loro DNA. È calcolata per 383 voci e approssimata, perché tre dimensioni non bastano a contenere tutto.
- **Grandezza di una nube:** quanto è vario il DNA dentro quella popolazione.
- **Sagome vuote:** popolazioni scomparse e tipi antichi, senza DNA. Stanno vicino ai possibili discendenti, solo come indicazione.
- **Banda a destra:** il tempo, con documenti e studi datati. Il tempo non entra mai nelle posizioni.

Gli assi non hanno un significato. Delle 409 voci, 384 sono calcolate dal DNA (383 nella mappa comune più il Jack Russell Terrier misurato a parte), 15 vengono da uno studio pubblicato, 3 sono ipotizzate dai parenti e 7 sono indicative; ogni scheda mostra sotto il nome un'etichetta che spiega come è stata ottenuta la posizione.

## Distanza

1. **Fra cani:** parentela K misurata dalla media di tutti i cani, `d = sqrt(2 - 2K)`. A ogni popolazione si toglie la sua distanza tipica, altrimenti le razze nate da pochi fondatori sembrerebbero lontane da tutti. Due razze non parenti stanno a circa 1,42.
2. **Fra cani e lupi:** la prima misura cancella questa separazione, che si aggiunge come asse a parte. Il peso non è scelto a mano: riproduce il rapporto misurato con l'Fst sugli stessi dati.
3. **Fra lupi:** visti dalla media dei cani sembrano tutti uguali. Fra loro si usa l'Fst, portato alla stessa scala.

**L'elenco dei parenti, il confronto e le frasi delle schede usano queste distanze, non la mappa.** Una razza con un solo animale può comparire fra i parenti, e la scheda lo dice: tenendo un cane alla volta delle razze che ne hanno almeno tre, le distanze dai parenti cambiano di circa 0,03. I cani di villaggio con un solo animale (sei Paesi) non compaiono, perché la stessa prova dà circa 0,07 e la loro variabilità interna è un valore preso da altri; la scheda li nomina quando sarebbero entrati fra i cinque.

## Tre dimensioni

Il programma `calcola_spazio3d.py` cerca le posizioni che rispettano meglio, con le stesse regole per tutti: i parenti stretti vicini; gli ordini di distanza certi; i falsi vicini allontanati; visto da un lupo, un altro lupo più vicino di qualsiasi cane; le distanze fra lupi e il rapporto lupo-cane misurati con l'Fst; ogni voce alla distanza giusta da tutte le altre, con più peso a quelle messe peggio.

**Ultimo passo, una voce alla volta.** Spostando tutto di poco per volta, un cane può restare chiuso fra estranei. Ogni voce con un difetto prova molti posti attorno ai suoi parenti nel DNA e si sposta solo se migliora la mappa intera. Una voce è *fuori posto* se uno dei due parenti più stretti (sotto 1,30) è oltre il 15° posto in mappa, oppure se al massimo uno dei cinque parenti è fra i dieci vicini, oppure se almeno quattro dei dieci vicini sono oltre il 100° posto nel DNA. Con questa regola, scelta da una revisione indipendente, le voci fuori posto sono passate da 35 a 3 su 383: Fila de São Miguel, cani di villaggio del Costa Rica e Toller, che dipende da un pareggio sul quinto parente.

**Incroci recenti cane-lupo.** Si riconoscono solo dal DNA: tutte le loro distanze sono quelle di un'altra razza più una quota di lupo (almeno il 10%, con almeno il 95% del profilo spiegato). La regola ne trova due, Cane lupo cecoslovacco e Saarloos. Non formano la mappa: come i meticci, si posano nel punto che rispetta meglio le distanze da tutte le altre voci.

**Lupi, pastori e cani lupo.** Un cane lupo non può stare vicino a entrambe le sue famiglie se sono lontane dalla parte sbagliata. Perciò tutto il gruppo dei lupi ruota, senza deformarsi, di 20° attorno al centro dei cani, verso i Pastori tedeschi e i loro parenti, che si avvicinano del 5%; poi ogni voce si rifinisce con le regole di prima. Il Cane lupo cecoslovacco passa da 49 a 40 unità dai lupi e da 12,3 a 10,5 dal Pastore tedesco. Il prezzo: l'ordine delle distanze fra i lupi è un po' meno fedele (correlazione con l'Fst da 0,94 a 0,89).

**Un animale, un posto.** Nove gruppi regionali di cani di villaggio erano gli stessi animali delle voci per Paese, contati due volte. Ora sono uniti ai Paesi, e cercando il vecchio nome si trovano quelli. Anche un cane era uguale in due razze (American Hairless e Teddy Roosevelt Terrier) e ora conta solo nella seconda.

**Popolazioni senza DNA.** Stanno al centro dei possibili discendenti. Abbiamo provato le alternative su 35 popolazioni vere, nascoste apposta, e su 240 antenati simulati: nessuna rispetta chiaramente meglio le distanze, e il centro tiene più vicini i parenti stretti. Errore tipico: 5 unità della mappa (9 in un caso su dieci), e solo dove la discendenza è ben sostenuta. I grafi di mescolanza sono esclusi perché di solito molti grafi diversi spiegano ugualmente bene gli stessi dati (Maier e colleghi 2023).

**Voci con DNA fuori scala.** Lupo arabo, indiano e nordoccidentale hanno un animale ciascuno, lo sciacallo dorato due, il Jack Russell dieci, in un'altra raccolta (Parker 2017) che non si può confrontare con tutte le altre voci. La scheda lo dice, il posto è una stima e le linee sono tratteggiate quando poggiano su uno studio.

**Quanto è fedele** (1 è perfetto, 0,5 è il caso): vicino 0,97, a media distanza 0,91, lontano 0,86. Dei cinque parenti più stretti ne restano fra i dieci più vicini in mappa l'85%. Da lontano è meno affidabile per alcuni gruppi: Africa e Medio Oriente 0,55, Asia e Artico 0,56, Cani di villaggio 0,68, Spitz scandinavi 0,70, Pastore tedesco e affini 0,71, Lupi e parenti selvatici 0,72.

89 voci sono segnate come incerte, per uno di due motivi: meno di tre animali, oppure nessun posto fedele in tre dimensioni. Il Cane lupo cecoslovacco ora sta accanto ai Pastori tedeschi ma conserva l'avviso: in tre dimensioni nessun punto rispetta insieme le sue distanze da lupi, cani nordici e razze lontane.

La ricerca riparte da 8 punti un po' diversi e si tiene il risultato con meno voci fuori posto. L'avviso compare se il posto fedele manca nel risultato scelto o in almeno 2 prove su 8. Le impostazioni sono fisse: con 16 o 6 processori esce lo stesso file, identico. Le distanze fra due lupi e fra lupo e cane vengono da due misure diverse: i parenti di un lupo si cercano prima fra i lupi.

## Meticci

`incroci.py` calcola il DNA atteso dell'incrocio dalle frequenze delle due razze e lo colloca con lo stesso metodo. Non è la media di due punti. L'errore mediano di collocazione è circa un decimo della larghezza dello spazio (la sfera chiara). Vale per cuccioli delle razze di oggi, non per ricostruire razze storiche, e non dice nulla su carattere, aspetto o salute.

## Che cosa vogliono dire le parole

- **Documentato:** una fonte che non sia un registro o una sintesi dell'IA, che nomini quella razza o quell'incrocio e non sia più antica del fatto.
- **Probabile:** un autore antico o un'immagine mostra cani di quel tipo, oppure il legame poggia solo sui registri.
- **Solo dichiarato:** lo dice un registro, senza un documento che mostri il lavoro.
- **Fatto documentato** al posto dell'anno di nascita: per 23 razze nessuno documenta l'anno. Contiamo da un fatto con una data e diciamo quale.

## Limiti

Pochi animali rappresentano una razza intera. I marcatori sono stati scelti soprattutto in razze europee. Ho, He e F_IS vengono da un altro insieme di animali; la consanguineità F di 23 razze italiane viene da Talenti e colleghi 2018, Tabella 2. Delle popolazioni del passato non è stato analizzato il DNA. Dei libri storici è stata controllata l'esistenza, non ogni passo.
