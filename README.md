# CanidSpace

An interactive 3D atlas exploring genetic relationships and diversity among domestic dogs, village dogs and wolves.

**[Open the atlas](https://enricostrona.github.io/canidspace/)** · [Read this in Italian](#in-italiano) · [Report an error or suggest a breed](https://github.com/EnricoStrona/canidspace/issues/new/choose)

![CanidSpace: coloured clouds of dog breeds and wolves in 3D space](docs/screenshot.jpg)

374 entries in 22 groups, in English and Italian. Positions are computed from the public genotypes of 3,145 dogs and wolves.

## How to read it

| In the picture | Meaning | Status |
|---|---|---|
| Position on the plane | Genetic relatedness | Computed for 364 entries (49 of them from only 1 or 2 animals, "uncertain"); 10 are placed by hand, "estimate" |
| Cloud radius | Genetic diversity (heterozygosity) | Computed, or predicted from chip data |
| Height | Age in years, logarithmic scale | Age of the type of dog, from historical sources or DNA, or the year the breed was made: each profile says which |

Neighbouring clouds are meaningful. The distance between two far groups is not: no flat map can hold all the genetic relations. For a precise question use the closest entries listed for each breed.

This is an outreach project, not a breed test or veterinary advice. Method and limits: [docs/METHOD.md](docs/METHOD.md). Data and licences: [docs/SOURCES.md](docs/SOURCES.md).

## Run it

Needs Node.js 22.12 or later.

```sh
npm ci
npm run dev        # local version
npm run verify     # checks the catalogue against the genetic distances
npm run build      # static site in dist/
```

## Improve it

Corrections are welcome, also from people who do not write code: [open an issue](https://github.com/EnricoStrona/canidspace/issues/new/choose) with a source. To change the project yourself, read [CONTRIBUTING.md](CONTRIBUTING.md).

| Folder | Content |
|---|---|
| `src/` | The app (React, Three.js) and its generated data |
| `analysis/` | Inputs and code that generate the data, with one source per checked origin |
| `export/` | The dataset as CSV and JSON |
| `docs/` | Method, limits, sources |
| `scripts/` | Catalogue checks and dataset export |

## Licence

Code: [MIT](LICENSE). Texts and derived values in `src/data/`, `analysis/`, `export/` and `docs/`: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). If you reuse them, cite CanidSpace and the original studies in [docs/SOURCES.md](docs/SOURCES.md). The original genotypes are not included and keep their own terms.

The breed photos in `public/photos/` are **not** covered by these licences: they come from Wikimedia Commons and each keeps its author's licence. Credits: [public/photos/CREDITS.md](public/photos/CREDITS.md).

---

# In italiano

**[Apri l'atlante](https://enricostrona.github.io/canidspace/?lang=it)** · [Segnala un errore o proponi una razza](https://github.com/EnricoStrona/canidspace/issues/new/choose)

Un atlante 3D interattivo delle relazioni genetiche e della diversità fra cani di razza, cani di villaggio e lupi. Contiene 374 voci in 22 gruppi, in italiano e in inglese, con posizioni calcolate dai genotipi pubblici di 3.145 cani e lupi.

## Come si legge

- **Posizione sul piano:** parentela genetica. È calcolata per 364 voci (49 su 1 o 2 animali, "incerte"); 10 sono messe a mano, "stima".
- **Raggio della nube:** diversità genetica.
- **Altezza:** età del lignaggio. È sempre una stima.

Le nubi vicine hanno significato, la distanza fra due gruppi lontani no. Per una domanda precisa usa le razze più affini elencate nella scheda.

È un progetto di divulgazione, non un test di razza né un consiglio veterinario. Vedi [metodo e limiti](docs/METHOD.md) e [fonti e licenze](docs/SOURCES.md).

## Contribuire

Le correzioni sono benvenute, anche da chi non programma: [apri una segnalazione](https://github.com/EnricoStrona/canidspace/issues/new/choose) indicando una fonte. Per modificare il progetto leggi [CONTRIBUTING.md](CONTRIBUTING.md#in-italiano).

Codice con licenza [MIT](LICENSE); testi e valori derivati con licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it). Le foto delle razze in `public/photos/` **non** rientrano in queste licenze: vengono da Wikimedia Commons e ognuna resta con la licenza del suo autore. Crediti: [public/photos/CREDITS.md](public/photos/CREDITS.md).
