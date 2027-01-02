# CanidSpace 2.0

An interactive 3D atlas exploring genetic relationships and diversity among domestic dogs, village dogs and wolves.

Guida tecnica per chi sviluppa. Presentazione pubblica del progetto: `pubblicazione/README.md`, che nel repository diventa il `README.md`.
Stack: Vite 6, React 19, TypeScript, Three.js con React Three Fiber 9, Zustand, Tailwind 4.

## Comandi

```powershell
npm install
npm run build      # dati, verifica, controllo dei tipi, app in dist/
npm test           # prove automatiche sui dati
npx vite preview --host 127.0.0.1 --port 4199
```

Se cambia solo l'interfaccia basta `npx vite build`.

## Dati: `npm run data:build`, dodici passi in ordine

1. `build-dataset.mjs`: legge `ricerca/` in sola lettura (accanto all'app o dentro, vedi `percorsi.mjs`) e crea il dataset di base.
2. `unisci-1.16.mjs`: aggiunge testi, foto con crediti ed età della 1.16 (`data-1.16/`) e le posizioni di `ricerca/spazio-3d-v2/`.
3. `flusso3.mjs`: aggiunge funzioni, eventi, trasformazioni e popolazioni scomparse.
4. `rifiniture.mjs`: corregge fonti e tappe, riunisce i doppioni, assegna i periodi, pulisce i testi. Legge `data-2.0/`:
   `tappe.json`, `fonti.json`, `funzioni.json` (nomi brevi e gruppi), `predecessori.json`, `inizio.json` ("Da dove cominciare"), `traduzioni-en.json`.

5. `revisione.mjs`: regole su che cosa si può dire documentato, date di nascita non documentate, voci antiche, parenti dalle distanze del DNA. Legge `data-2.0/voci-antiche.json` e `date-non-nascita.json` e copia in `public/` distanze e incroci.
6. `storia.mjs`: popolazioni del passato in una sola raccolta, date con margine, funzioni documentate. Legge `data-2.0/storia.json`.
7. `preistoria.mjs`: legami dei canidi preistorici. Legge `data-2.0/legami-preistorici.json`.
8. `foto.mjs`: foto aggiunte dopo la 1.16. Legge `data-2.0/foto-nuove.json`.
9. `genetica.mjs`: legami dei canidi selvatici, testi sul DNA, consanguineità (`data-2.0/genetica.json`); unisce le voci fatte con gli stessi animali (`ricerca/spazio-3d-v2/ingressi/escluse.json`).
10. `funzioni-e-date.mjs`: funzioni di ieri e di oggi, date scritte come nella fonte. Legge `data-2.0/funzioni-e-date.json`.
11. `date-e-testi.mjs`: luoghi delle testimonianze, anni indicativi, testi corretti. Legge `data-2.0/date-e-testi.json`.
12. `posizioni.mjs`: ultima parola sul posto delle 81 voci fuori dalla mappa comune (`data-2.0/posizioni.json`). I posti provvisori messi dai passi 2-11 vengono tutti sostituiti qui.

`npm run build` si ferma se `npm run controllo` trova un pezzo sparito senza un motivo scritto.

Risultato: `src/data/generated/`, più `export/` (CSV e JSON, solo per chi li cerca su GitHub). Non modificarlo a mano: si corregge `data-2.0/` o lo script.

**Traduzioni**: la chiave è la frase italiana esatta. Se una frase cambia, `npm test` segnala quelle mancanti nelle note sulle funzioni.

## Interfaccia: `src/components/canis/`

| File | Cosa fa |
|---|---|
| `Overlay.tsx` | Cornice, barra in alto, viste e volo |
| `Atlas.tsx`, `FunctionFilter.tsx` | Pannello di sinistra: ricerca, scelta per funzione, gruppi, elenco |
| `Dossier.tsx`, `BreedOverTime.tsx` | Scheda del cane o della popolazione del passato, confronto |
| `MuttPanel.tsx`, `MuttMarker.tsx` | Meticcio: incroci e punto nello spazio |
| `Field.tsx`, `geometry.ts`, `SelectionFocus.tsx`, `focus.ts` | Scena 3D, nubi, colori, attenuazione alla selezione |
| `PastLayer.tsx` | Sagome e linee delle popolazioni del passato |
| `PrehistoricLayer.tsx` | Canidi estinti e cani antichi, col nome sempre in vista |
| `TimelineRail.tsx` | Banda del tempo e linee verso le date |
| `About.tsx` | Introduzione, spiegazione sui lupi, glossario, crediti, fonti |
| `TableAtlas.tsx`, `RelationGraph.tsx`, `DiversityTimeline.tsx` | Elenco, grafo dei legami, varietà e storia |

Altro: `src/data/distances.ts` (distanze vere nel DNA, da `public/distanze.bin`), `src/data/past.ts` (popolazioni del passato), `src/data/crosses.ts` (posizioni attese da `public/incroci.bin`), `src/i18n/messages.ts` (testi dell'interfaccia), `src/i18n/tr.ts` (testi storici in inglese).

Coordinate: `scientific_coords` solo se calcolate dal DNA; `graphical_coords` sono posizioni indicative e non vanno usate per dire chi è parente di chi.

Metodo: `docs/METHOD.md`. Fonti: `docs/SOURCES.md`, rifatto da `node scripts/fonti-md.mjs`. Opere che nessuno ha potuto leggere: `docs/SOURCES-WANTED.md`. Regole per contribuire: `CONTRIBUTING.md`.

## Pubblicazione

`node scripts/prepara-pubblicazione.mjs <cartella vuota>` prepara in locale il contenuto del repository: app, file di `pubblicazione/` e solo i file di `ricerca/` che servono. Non usa git. `base: "./"` funziona su qualsiasi sottocartella. Si pubblica solo con il consenso del responsabile del progetto.
