"""Decide which links the data confirm and write links.json, read by build_catalogue.py.

A link is confirmed when all of these hold, in src/data/genetic-affinity.json:
  1. at least MIN_DOGS animals were analysed in both entries;
  2. the excess sharing of the pair stands at least MIN_Z robust standard deviations
     (median and MAD of that entry against all others) above the usual level of BOTH entries.
Drawn: every confirmed pair in which one entry is among the TOP closest of the other,
plus the hand-picked pairs of state.json. Hand-picked pairs that fail stay, unconfirmed.

Usage: python3 analysis/confirm_links.py   (needs numpy, takes seconds)
"""
import json
from pathlib import Path

import numpy as np

MIN_DOGS, MIN_Z, TOP = 3, 4.0, 3
here = Path(__file__).parent
data = json.loads((here.parent / "src/data/genetic-affinity.json").read_text())
picked = json.loads((here / "state.json").read_text())["bridges"]

ids, dogs = data["ids"], np.array(data["n"])
size = len(ids)
share = np.full((size, size), np.nan)
for i, row in enumerate(data["affinity"]):
    for j, value in enumerate(row[:i]):
        share[i, j] = share[j, i] = value
centre = np.nanmedian(share, axis=1)
spread = 1.4826 * np.nanmedian(np.abs(share - centre[:, None]), axis=1)
z = (share - centre[:, None]) / spread[:, None]
rank = np.argsort(np.argsort(-np.nan_to_num(share, nan=-1e9), axis=1), axis=1) + 1


def confirmed(i, j):
    return bool(min(dogs[i], dogs[j]) >= MIN_DOGS and min(z[i, j], z[j, i]) >= MIN_Z)


links, seen = [], set()
index = {k: i for i, k in enumerate(ids)}
for a, b, status, source in picked:
    i, j = index.get(a), index.get(b)
    if i is not None and j is not None and confirmed(i, j):
        status, source = "measured", None
    elif status == "measured":
        status = "estimate"
    links.append([a, b, status, source])
    seen.add(frozenset((a, b)))
for i in range(size):
    for j in range(i):
        pair = frozenset((ids[i], ids[j]))
        if pair not in seen and confirmed(i, j) and min(rank[i, j], rank[j, i]) <= TOP:
            links.append([ids[j], ids[i], "measured", None])

(here / "links.json").write_text("[\n" + ",\n".join(json.dumps(x) for x in links) + "\n]\n")
count = {s: sum(x[2] == s for x in links) for s in ("measured", "published", "estimate")}
print(len(links), "links", count)
for a, b, status, _ in links[: len(picked)]:
    print(f"  {status:9} {a} - {b}")
