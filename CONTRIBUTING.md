# Contributing

[Italiano](#in-italiano)

## Without code

[Open an issue](https://github.com/EnricoStrona/canidspace/issues/new/choose), in English or Italian. Say which entry is wrong, what it should say and where you read it.

## Rules for the content

1. Every factual change needs a source: a kennel-club document, a breed club or a scientific paper.
2. An estimate is labelled as an estimate. If something has no source, it says "not verified".
3. Positions come from the genetic calculation. They are not moved by hand to look better.
4. Texts are in both English and Italian.

## Change the data

`src/data/breeds.ts` and `src/data/breeds.en.ts` are generated: edits made there are lost. Edit these files instead.

| To change | Edit |
|---|---|
| Origin or period of a breed | `analysis/origins_checked.tsv` or `analysis/first_version_checked.tsv` |
| Age of a breed (height) | `analysis/types.tsv` (types of dog and their oldest source) and `analysis/breed_types.tsv` (which breed belongs to which type); `analysis/ages.tsv` holds DNA dates and kennel club dates |
| Ancient types drawn as outlines, and their descendants | `src/data/ancient-types.ts` |
| Links | `analysis/confirm_links.py` (the test) and `analysis/state.json` (hand-picked pairs); run the script, then `npm run catalogue` |
| Name of a breed | `analysis/new_entries.txt`, or `old_it.json` and `old_en.json` |
| Text of a profile | `analysis/profiles/*.txt` (Italian line, then English line; the format is explained in `analysis/profile_texts.py`) |
| What the oldest source says about a type of dog | `analysis/type_texts.txt` |
| Sentences on kinship, age and diversity | composed from the data by `analysis/profile_texts.py`, so they always match it |
| Positions, distances, diversity | `analysis/state.json`, produced by the genetic calculation |

Then, with Node.js 22.12 or later and Python 3.8 or later:

```sh
npm ci
npm run catalogue   # regenerates the data
npm run verify      # must report 0 errors
npm run export      # updates the CSV and JSON files
```

`analysis/compute_distances.py` is the record of the genetic calculation. Its input paths must be adapted before it runs on another computer, and the public genotypes must be downloaded from the addresses in [docs/SOURCES.md](docs/SOURCES.md).

## Change the app

```sh
npm run dev         # local version that updates as you edit
npm run typecheck
npm run lint
npm run build
```

The interface is in `src/components/canis/`, its texts in `src/lib/i18n.ts`.

Every change that reaches the public page gets a version number. Add an entry on top of `src/lib/changelog.ts`, in Italian and English, and put the same number in `package.json`, `package-lock.json` and `CITATION.cff`. `npm run verify` checks that they match.

## Send the change

Fork the repository, work on a branch and open a pull request. The checks run by themselves. Once a change is merged into `main`, the public page updates in a few minutes.

---

# In italiano

**Senza programmare:** [apri una segnalazione](https://github.com/EnricoStrona/canidspace/issues/new/choose), in italiano o in inglese. Scrivi quale voce è sbagliata, che cosa dovrebbe dire e dove l'hai letto.

**Regole per i contenuti**

1. Ogni modifica di fatto ha una fonte: un documento di un club cinofilo, un club di razza o un articolo scientifico.
2. Una stima è segnata come stima. Ciò che non ha fonte riporta "non verificato".
3. Le posizioni vengono dal calcolo genetico. Non si spostano a mano.
4. I testi sono in inglese e in italiano.

**Con il codice:** i file `src/data/breeds.ts` e `breeds.en.ts` sono generati, quindi si modificano i file in `analysis/` indicati nella tabella qui sopra. Poi si eseguono `npm run catalogue`, `npm run verify` e `npm run export`, e si apre una pull request. Quando la modifica entra in `main`, la pagina pubblica si aggiorna in pochi minuti.
