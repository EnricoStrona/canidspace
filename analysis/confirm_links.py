"""Decide which links the data confirm and write links.json, read by build_catalogue.py.

A link is confirmed when all of these hold:
  1. at least MIN_DOGS animals were analysed in both entries;
  2. the kinship of the pair (kinship.py) stays above MIN_KIN also in the lower end of its margin of error
     (kinship_low.json: 97.5% of the draws of the genome). More than nine pairs of dog entries out of ten are below MIN_KIN.
Drawn: every confirmed pair in which one entry is among the TOP closest of the other,
plus the hand-picked pairs of state.json. Hand-picked pairs that fail stay, unconfirmed.

Usage: python3 analysis/confirm_links.py   (takes a second)
"""
import json
from pathlib import Path

MIN_DOGS, MIN_KIN, TOP = 3, 500, 3
here = Path(__file__).parent
state = json.loads((here / "state.json").read_text())
low = json.loads((here / "kinship_low.json").read_text())
ids, rows, entries = low["ids"], low["low"], state["entries"]
index = {k: i for i, k in enumerate(ids)}


def confirmed(a, b):
    if a not in index or b not in index: return False
    i, j = sorted((index[a], index[b]), reverse=True)
    return min(entries[a]["n"], entries[b]["n"]) >= MIN_DOGS and rows[i][j] >= MIN_KIN


links, seen = [], set()
for a, b, status, source in state["bridges"]:
    if confirmed(a, b): status, source = "measured", None
    elif status == "measured": status = "estimate"
    links.append([a, b, status, source])
    seen.add(frozenset((a, b)))
picked = len(links)
for a in ids:
    for b in entries[a]["near"][:TOP]:
        if frozenset((a, b)) not in seen and confirmed(a, b):
            seen.add(frozenset((a, b)))
            links.append([a, b, "measured", None])

(here / "links.json").write_text("[\n" + ",\n".join(json.dumps(x) for x in links) + "\n]\n")
count = {s: sum(x[2] == s for x in links) for s in ("measured", "published", "estimate")}
print(len(links), "links", count)
for a, b, status, _ in links[:picked]:
    print(f"  {status:9} {a} - {b}")
