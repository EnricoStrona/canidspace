"""Writes age_review.tsv, one row per entry with its age, source, kind of evidence and certainty,
and refreshes the two tables of types in docs/METHOD.md. Run after `npm run export`:
    python3 analysis/age_review.py
"""
import csv, json, pathlib, re
here = pathlib.Path(__file__).parent; root = here.parent
rows = lambda name: list(csv.DictReader(open(here / name), delimiter="\t", quoting=csv.QUOTE_NONE))
types = {r["type"]: r for r in rows("types.tsv")}
breeds = {r["id"]: r for r in rows("breed_types.tsv")}
entries = json.load(open(root / "export/canis-dataset.json"))["razze"]
EVIDENCE = {"founding": "year the breed was made", "lineage": "DNA study", "assumed": "none: assumption"}
HOW = {"original": "original text", "translation": "text in translation", "paper": "published paper", "wikipedia": "through Wikipedia", "other": "secondary source or image"}
FIELDS = "id name group age kind evidence type type_year record_year source url how_read source_certainty continuity caveat quote".split()
out = []
for e in entries:
    k, t = breeds.get(e["id"], {}), types.get(e.get("tipo_antico"), {})
    source = e.get("fonte_eta") or {}
    from_type = bool(t) and source.get("url") == t["source_url"]
    url = source.get("url", "")
    how = HOW.get(t.get("how_read"), "") if from_type else "through Wikipedia" if "wikipedia.org" in url else ""
    caveat = " ".join(filter(None, [k.get("caveat", ""), t.get("caveat", "") if from_type and t.get("caveat") not in k.get("caveat", "") else ""]))
    out.append(dict(id=e["id"], name=e["nome"], group=e["clade"], age=e["eta_anni"], kind=e["tipo_eta"],
        evidence=EVIDENCE.get(e["tipo_eta"], "oldest source for the type" if from_type else "first record of the breed"),
        type=t.get("type", ""), type_year=t.get("year", ""), record_year=k.get("record_year", ""), source=source.get("label", ""), url=url,
        how_read=how, source_certainty=e.get("certezza_fonte", ""), continuity=e.get("continuita", ""), caveat=caveat, quote=t.get("quote", "") if from_type else ""))
with open(here / "age_review.tsv", "w") as f:
    f.write("\t".join(FIELDS) + "\n")
    for r in out: f.write("\t".join(str(r[c]) for c in FIELDS) + "\n")

since = lambda y: 2026 - y - (1 if y < 0 else 0)
def table(lang):
    head = "| Type | Entries | Age | Oldest possible | Source |" if lang == "en" else "| Tipo | Voci | Età | Al massimo | Fonte |"
    num = (lambda n: f"{n:,}") if lang == "en" else (lambda n: f"{n:,}".replace(",", "."))
    word = {"en": {"high": "clear", "medium": "partial", "low": "poor"}, "it": {"high": "chiara", "medium": "parziale", "low": "debole"}}[lang]
    lines = [head, "|---|---|---|---|---|"]
    for t in sorted(types.values(), key=lambda t: int(t["year"])):
        n = sum(e.get("tipo_antico") == t["type"] for e in entries)
        label = t[f"label_{lang}"]
        lines.append(f"| [{label[0].upper() + label[1:]}]({t['source_url']}) | {n} | {num(since(int(t['year'])))} | {num(int(t['oldest']))} | {word[t['certainty']]} |")
    return "\n".join(lines)
method = root / "docs/METHOD.md"
text = method.read_text()
for lang in ("en", "it"):
    text, n = re.subn(rf"(<!-- types:{lang} -->\n).*?(\n<!-- /types:{lang} -->)", lambda m: m[1] + table(lang) + m[2], text, flags=re.S)
    assert n == 1, lang
method.write_text(text)
print(len(out), "entries,", len(types), "types")
