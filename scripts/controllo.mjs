// Avvia il controllo contro le perdite: la sua cartella sta accanto all'app sul computer di lavoro, dentro l'app nel repository pubblico.
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { APP } from "./percorsi.mjs";
const file = ["controllo-regressioni", "../controllo-regressioni"].map((d) => resolve(APP, d, "controlla.mjs")).find(existsSync);
if (!file) throw new Error("Manca la cartella controllo-regressioni");
await import(pathToFileURL(file).href);
