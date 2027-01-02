// Ultimo passo di data:build: il posto delle voci senza una posizione misurata nella mappa (data-2.0/posizioni.json, deciso dalla genetica).
// Dopo questo passo nessuno script e nessun file dell'app sposta una voce.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(APP, "src/data/generated/canis-v2.json");
const d = JSON.parse(readFileSync(OUT, "utf8"));
const P = JSON.parse(readFileSync(resolve(APP, "data-2.0/posizioni.json"), "utf8")).voci;
const open = new Map([...d.taxa.filter((t) => t.scientific_coords.kind !== "calculated"), ...d.ghost_entities].map((e) => [e.id, e]));
const measured = new Set(d.taxa.filter((t) => t.scientific_coords.kind === "calculated").map((t) => t.id));
const TIPI = ["misurata", "studio", "ipotizzata", "grafica"];
const METHOD = {
  misurata: "DNA misurato a parte",
  studio: "da distanze o risultati pubblicati in uno studio",
  ipotizzata: "ipotizzata dai parenti o dai discendenti",
  grafica: "nessuna misura: posizione indicativa",
};
const fail = (why) => { throw new Error(`posizioni: ${why}`); };

for (const v of P) {
  const e = open.get(v.id) ?? fail(`${v.id} non esiste, è doppia o ha già una posizione misurata nella mappa`);
  open.delete(v.id);
  if (v.xyz?.length !== 3 || !v.xyz.every(Number.isFinite)) fail(`${v.id}: xyz non valido`);
  if (!TIPI.includes(v.tipo)) fail(`${v.id}: tipo «${v.tipo}»`);
  if (!v.motivo?.it || !v.motivo?.en) fail(`${v.id}: manca il motivo in italiano o in inglese`);
  if (v.vicini && (v.tipo !== "misurata" || !("x" in e))) fail(`${v.id}: i parenti nel DNA vanno solo su una voce misurata dell'elenco`);
  if (v.tipo === "misurata") {
    // distanze sulla stessa scala di public/distanze.bin, altrimenti "vicini" e "lontani" nella scheda sarebbero falsi
    if (!v.vicini?.length) fail(`${v.id}: misurata, ma senza parenti nel DNA`);
    for (const n of v.vicini) if (!measured.has(n.id) || !(n.distance > 0 && n.distance < 3)) fail(`${v.id}: parente non valido ${n.id} (${n.distance})`);
    e.vicini = [...v.vicini].sort((a, b) => a.distance - b.distance);
  }
  Object.assign(e.graphical_coords, { xyz: v.xyz, posto: v.tipo, motivo: v.motivo, transform_note: v.motivo.it });
  if (v.fonte) { if (!d.fonti[v.fonte]) fail(`${v.id}: fonte sconosciuta ${v.fonte}`); if (!e.fonti.includes(v.fonte)) e.fonti.push(v.fonte); }
  if (e.scientific_coords) Object.assign(e.scientific_coords, { method: METHOD[v.tipo], uncertainty_note: v.motivo.it });
  if ("x" in e) [e.x, e.y, e.z] = v.xyz;
}
if (open.size) fail(`manca il posto di ${[...open.keys()].join(", ")}`);
writeFileSync(OUT, JSON.stringify(d));
console.log("posizioni:", P.length, "voci;", TIPI.map((k) => `${P.filter((v) => v.tipo === k).length} ${k}`).join(", "));
