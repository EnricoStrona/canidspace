/** La versione mostrata nell'app, quella di package.json e quella di CITATION.cff devono coincidere. */
import { readFileSync } from "node:fs";
import { RELEASES } from "../src/lib/changelog.ts";

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const citation = read("CITATION.cff");
const [{ version, date }] = RELEASES;
const found = {
  "package.json": JSON.parse(read("package.json")).version,
  "package-lock.json": JSON.parse(read("package-lock.json")).version,
  "CITATION.cff": citation.match(/^version: (\S+)/m)?.[1],
};
const wrong = Object.entries(found).filter(([, value]) => value !== version);
for (const [file, value] of wrong) console.error(`${file}: ${value}, atteso ${version} (src/lib/changelog.ts)`);
const released = citation.match(/^date-released: (\S+)/m)?.[1];
if (released !== date) console.error(`CITATION.cff: data ${released}, attesa ${date}`);
if (wrong.length > 0 || released !== date) process.exit(1);
console.log(`Versione ${version} (${date}) coerente.`);
