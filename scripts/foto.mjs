// Passo finale: aggiunge alle voci le foto scelte il 2 gennaio 2027 (data-2.0/foto-nuove.json).
// Le foto della 1.16 restano in data-1.16/photos.ts. Una voce senza foto affidabile resta senza.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { APP } from "./percorsi.mjs";

const OUT = resolve(APP, "src/data/generated/canis-v2.json");
const d = JSON.parse(readFileSync(OUT, "utf8"));
const nuove = JSON.parse(readFileSync(resolve(APP, "data-2.0/foto-nuove.json"), "utf8")).foto;
const byId = new Map(d.taxa.map((t) => [t.id, t]));
for (const [id, f] of Object.entries(nuove)) {
  const t = byId.get(id), file = `photos/${id}.webp`;
  if (!t) throw new Error(`foto: voce sconosciuta ${id}`);
  if (!existsSync(resolve(APP, "public", file))) throw new Error(`foto: manca public/${file}`);
  if (!f.author || !f.license || !f.page) throw new Error(`foto: ${id} senza crediti`);
  const { originale, ...dati } = f;
  t.foto = { file, ...dati };
}
writeFileSync(OUT, JSON.stringify(d));
console.log("foto:", Object.keys(nuove).length, "aggiunte;", d.taxa.filter((t) => t.foto).length, "voci con foto,", d.taxa.filter((t) => !t.foto).length, "senza");
