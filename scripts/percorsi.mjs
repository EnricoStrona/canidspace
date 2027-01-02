// Dove sta la cartella ricerca/: nel repository pubblico dentro la cartella dell'app, sul computer di lavoro accanto.
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
export const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const RICERCA = [resolve(APP, "ricerca"), resolve(APP, "../ricerca")].find(existsSync) ?? resolve(APP, "../ricerca");
