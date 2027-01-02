# CanidSpace

An interactive 3D atlas exploring genetic relationships and diversity among domestic dogs, village dogs and wolves.

**[Open the atlas](https://enricostrona.github.io/canidspace/?lang=en)** · [Read this in Italian](#in-italiano) · [Report an error or suggest a breed](https://github.com/EnricoStrona/canidspace/issues/new/choose)

![CanidSpace: coloured clouds of dog breeds and wolves in 3D space](public/og.jpg)

409 entries in English and Italian: 384 computed from DNA (383 in the common map plus the Jack Russell Terrier measured separately) and 25 placed from a published study, inferred from relatives or indicative. You can choose dogs by function, compare them, follow the populations of the past along a timeline, and see where the puppies of two breeds would fall.

## How to read it

| In the picture | Meaning |
|---|---|
| Distance between two clouds | How similar their DNA is. Approximate: three dimensions cannot hold everything, and the card says when a place is uncertain |
| Size of a cloud | Genetic diversity |
| Wireframes | Vanished populations, without DNA: their place is indicative |
| Band on the right | Time. It never changes the positions |

For a precise question use the closest relatives in the card or the comparison: they use the DNA distances, not the map.

This is an outreach project, not a breed test or veterinary advice, and it does not predict temperament or looks. Method and limits: [docs/METHOD.md](docs/METHOD.md). Data and licences: [docs/SOURCES.md](docs/SOURCES.md).

## Run it

Needs Node.js 22.12 or later.

```sh
npm ci
npm run dev        # local version
npm run build      # data, checks, static site in dist/
npm test
```

| Folder | Content |
|---|---|
| `src/` | The app (React, Three.js) |
| `data-1.16/`, `data-2.0/` | Texts, photos, sources, translations |
| `ricerca/` | Research inputs, and the code of the 3D space in `ricerca/spazio-3d-v2/` |
| `scripts/`, `controllo-regressioni/` | Data steps and checks. The build stops if something disappears without a written reason |
| `export/` | The dataset as CSV and JSON, in Italian, rebuilt at every build |
| `docs/` | Method, limits, sources |

To recompute the 3D space you need the public genotypes listed in [docs/SOURCES.md](docs/SOURCES.md): they are too large for this repository. The results are included.

Version 1.16, with the older map and its calculation, stays available under the tag [`v1.16.0`](https://github.com/EnricoStrona/canidspace/tree/v1.16.0).

## Improve it

Corrections are welcome, also from people who do not write code: [open an issue](https://github.com/EnricoStrona/canidspace/issues/new/choose) with a source. To change the project yourself, read [CONTRIBUTING.md](CONTRIBUTING.md).

## Sources we are looking for

Some works we could not read, so in the atlas they prove nothing yet:

- Albert Heim, *Die Schweizer Sennenhunde*, 1914: did Bernese, Appenzeller and Entlebucher dogs pull carts?
- Antonio Morsiani and others, *Il Lagotto Romagnolo*, 1996: since when did the Lagotto search for truffles?
- *Nassauisches Weisthum*, 1465: does it name a cattle dog?
- First bulletins of the Nihon Ken Hozonkai (Nippo), from 1928: what work did Japanese dogs do?
- R. and R. Menzel, *Pariahunde*, 1960: what was the Canaan Dog used for?

If you can read one, or see a mistake, [fill in this form](https://github.com/EnricoStrona/canidspace/issues/new?template=data.yml) with the page number and a short quotation. No scans, please. [Details and step-by-step help](docs/SOURCES-WANTED.md).

## Licence

Code: [MIT](LICENSE). Texts and derived values: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). If you reuse them, cite CanidSpace and the original studies. The breed photos in `public/photos/` are **not** covered: each keeps its author's licence, listed in [public/photos/CREDITS.md](public/photos/CREDITS.md).

---

# In italiano

**[Apri l'atlante](https://enricostrona.github.io/canidspace/?lang=it)** · [Segnala un errore o proponi una razza](https://github.com/EnricoStrona/canidspace/issues/new/choose)

Un atlante 3D interattivo delle relazioni genetiche e della diversità fra cani di razza, cani di villaggio e lupi. Ha 409 voci: 384 calcolate dal DNA (383 nella mappa comune più il Jack Russell Terrier misurato a parte) e 25 da uno studio, ipotizzate dai parenti o indicative. Puoi scegliere i cani per funzione, confrontarli, seguire le popolazioni del passato lungo la banda del tempo e vedere dove cadrebbero i cuccioli di due razze.

Le distanze sulla mappa sono approssimate. Per una domanda precisa usa i parenti più stretti nella scheda o il confronto, che partono dalle distanze nel DNA.

È un progetto di divulgazione, non un test di razza né un consiglio veterinario, e non prevede carattere o aspetto. Vedi [metodo e limiti](docs/METHOD.md) e [fonti e licenze](docs/SOURCES.md).

Le correzioni sono benvenute, anche da chi non programma: [apri una segnalazione](https://github.com/EnricoStrona/canidspace/issues/new/choose) indicando una fonte, oppure leggi [CONTRIBUTING.md](CONTRIBUTING.md#in-italiano). La versione 1.16 resta disponibile con l'etichetta [`v1.16.0`](https://github.com/EnricoStrona/canidspace/tree/v1.16.0).

## Fonti che cerchiamo

Alcune opere non siamo riusciti a leggerle, quindi per ora nell'atlante non provano nulla:

- Albert Heim, *Die Schweizer Sennenhunde*, 1914: Bovaro del Bernese, Appenzeller ed Entlebucher tiravano i carretti?
- Antonio Morsiani e altri, *Il Lagotto Romagnolo*, 1996: da quando il Lagotto cerca tartufi?
- *Nassauisches Weisthum*, 1465: nomina un cane dei bovari?
- Primi bollettini del Nihon Ken Hozonkai (Nippo), dal 1928: che lavoro facevano i cani giapponesi?
- R. e R. Menzel, *Pariahunde*, 1960: per che cosa si usava il Cane di Canaan?

Se puoi leggerne una, o hai visto un errore, [compila questo modulo](https://github.com/EnricoStrona/canidspace/issues/new?template=data.yml) con il numero di pagina e una citazione breve. Niente scansioni, per favore. [Dettagli e aiuto passo per passo](docs/SOURCES-WANTED.md#fonti-che-cerchiamo).

## Licenza

Codice con licenza [MIT](LICENSE); testi e valori derivati con licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it). Ogni foto resta con la licenza del suo autore.
