// Scrive docs/SOURCES.md: studi da cui vengono i dati genetici e fonti citate nell'app. Uso: node scripts/fonti-md.mjs
import { readFileSync, writeFileSync } from "node:fs";
const at = (p) => new URL(`../${p}`, import.meta.url);
const d = JSON.parse(readFileSync(at("src/data/generated/canis-v2.json"), "utf8"));
const head = readFileSync(at("data-2.0/fonti-dati-genetici.md"), "utf8").trim();
const all = Object.values(d.fonti).filter((f) => !f.sintesi).sort((a, b) => a.autori.localeCompare(b.autori) || a.anno - b.anno);
const line = (f) => { const url = f.url_doi ?? f.url_diretto; return `- ${f.autori} (${f.anno ?? "s.d."}). *${f.titolo}*${f.sede ? `. ${f.sede}` : ""}. ${url ? `[link](<${url}>)` : "No link found / Nessun collegamento trovato."}`; };
const texts = new Map(d.taxa.flatMap((t) => [t.fonte_testo, t.fonte_eta]).filter((s) => s?.url).map((s) => [s.url, s.label]));
const list = [...texts].sort((a, b) => a[1].localeCompare(b[1])).map(([u, l]) => `- [${l}](<${u}>)`);
writeFileSync(at("docs/SOURCES.md"), `${head}\n\n## History and research sources / Fonti storiche e di ricerca (${all.length})\n\n${all.map(line).join("\n")}\n\n## Sources of the descriptions and ages / Fonti di descrizioni ed età (${list.length})\n\n${list.join("\n")}\n`);
console.log("docs/SOURCES.md:", all.length, "+", list.length);
