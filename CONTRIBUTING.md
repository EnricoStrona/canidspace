# Contributing

[Italiano](#in-italiano)

## Without code

[Open an issue](https://github.com/EnricoStrona/canidspace/issues/new/choose), in English or Italian. Say which entry is wrong, what it should say and where you read it. Step by step, and the works we could not read: [Sources we are looking for](docs/SOURCES-WANTED.md).

## Rules for the content

1. Every factual change needs a source that can be checked: a paper, a book, a document. Summaries written by an AI are not sources.
2. Kennel club registries prove what a registry says: a standard, a recognition, a declared use. They do not prove the age, the origin or the group of a breed.
3. The date of a source is not the birth of a breed.
4. "Documented" needs a source that names that breed, or that cross, and is not older than the event it proves. An old author who describes a type of dog makes a link or a use "probable". The build stops if something is called documented on registries alone.
5. No document does not mean no function.
6. Positions come from the DNA calculation. They are never moved by hand. Entries without DNA stay marked as indicative.
7. Nothing in the app predicts the temperament or the looks of a mutt.
8. Texts are short, in plain words, in Italian and English. Photos need a free licence and a credit.

## Change the data

`src/data/generated/` is rebuilt every time: edits made there are lost.

| To change | Edit |
|---|---|
| Name, description, age of an entry | `data-1.16/breeds.ts` and `breeds.en.ts` |
| Ancient dogs, fossil canids, two entries without DNA | `data-2.0/voci-antiche.json` |
| Breeds whose birth year is not documented | `data-2.0/date-non-nascita.json` |
| Sources | `data-2.0/fonti.json` |
| Timeline | `data-2.0/tappe.json` |
| Names and groups of the functions | `data-2.0/funzioni.json` |
| Populations of the past, documented functions | `data-2.0/storia.json` |
| Past and present uses, dates as given by the source | `data-2.0/funzioni-e-date.json` |
| Where the earliest evidence was found, corrected texts | `data-2.0/date-e-testi.json` |
| Links of extinct canids and ancient dogs | `data-2.0/legami-preistorici.json` |
| Links of wild canids, inbreeding values | `data-2.0/genetica.json` |
| Photos added after 1.16 | `data-2.0/foto-nuove.json` |
| Something removed on purpose | also `controllo-regressioni/rimozioni-ammesse.json`, with the reason |
| Corrections to the historical texts | `data-2.0/correzioni-testi.json` |
| English of the historical texts | `data-2.0/traduzioni-en.json` (the key is the exact Italian sentence) |
| What may be called documented, parent breeds, sentences on relatives | `scripts/revisione.mjs` |
| Positions, distances, crosses | `ricerca/spazio-3d-v2/`, explained in [docs/METHOD.md](docs/METHOD.md) |

Then, with Node.js 22.12 or later:

```sh
npm ci
npm run build    # data, checks, types, app in dist/
npm test
```

## Change the app

The interface is in `src/components/canis/`; `README.md` says what each file does. Try every change in both languages, on a computer and at phone width (375 px).

## Send the change

Fork the repository, work on a branch and open a pull request.

## Licences

Code: MIT ([LICENSE](LICENSE)). Data and texts: CC BY 4.0. Each photo keeps the licence of its author (`public/photos/CREDITS.md`).

---

# In italiano

**Senza programmare:** [apri una segnalazione](https://github.com/EnricoStrona/canidspace/issues/new/choose), in italiano o in inglese. Scrivi quale voce è sbagliata, che cosa dovrebbe dire e dove l'hai letto. Passo per passo, con le opere che non abbiamo potuto leggere: [Fonti che cerchiamo](docs/SOURCES-WANTED.md#fonti-che-cerchiamo).

**Regole per i contenuti**

1. Ogni fatto ha una fonte controllabile: un articolo, un libro, un documento. Le sintesi scritte da un'IA non sono fonti.
2. I registri cinofili provano ciò che dice un registro: uno standard, un riconoscimento, un uso dichiarato. Non provano età, origine o gruppo di una razza.
3. La data di una fonte non è la nascita di una razza.
4. "Documentato" richiede una fonte che nomini quella razza, o quell'incrocio, e che non sia più antica del fatto. Un autore antico che descrive un tipo di cane rende un legame o un uso "probabile". La costruzione si ferma se qualcosa è detto documentato solo sui registri.
5. Nessun documento non vuol dire nessuna funzione.
6. Le posizioni vengono dal calcolo sul DNA e non si spostano a mano. Le voci senza DNA restano segnate come indicative.
7. L'app non prevede mai il carattere o l'aspetto di un meticcio.
8. Testi brevi, in parole semplici, in italiano e in inglese. Foto solo con licenza libera e crediti.

**Con il codice:** i file in `src/data/generated/` si rifanno ogni volta, quindi si modificano quelli della tabella qui sopra. Poi `npm run build`, `npm test` e una pull request.
