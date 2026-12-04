#!/usr/bin/env python3
"""Split characters.json into a small boot chunk plus lazy chunks.

Run after editing characters.json:  python3 tools/split_catalog.py
Writes catalog/core.json (shown on first paint) and catalog/rest-N.json
(loaded in the background). Every entry keeps its original position in "o"
so the app can restore the full order once everything is loaded.
"""
import json, os, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = json.load(open(os.path.join(ROOT, "characters.json"), encoding="utf-8"))["characters"]
stories = json.load(open(os.path.join(ROOT, "stories.json"), encoding="utf-8")).get("stories", [])
story_ids = {s.get("charId") for s in stories}
PER_PLACE = 14
core, rest, per_place = [], [], collections.Counter()
for i, c in enumerate(src):
    c = dict(c); c["o"] = i
    gen = str(c.get("id", "")).startswith("gen_")
    place = c.get("place") or ""
    if not gen or c.get("id") in story_ids or c.get("original") or c.get("polished"):
        core.append(c)
    elif per_place[place] < PER_PLACE:
        per_place[place] += 1; core.append(c)
    else:
        rest.append(c)
out = os.path.join(ROOT, "catalog"); os.makedirs(out, exist_ok=True)
for f in os.listdir(out):
    if f.startswith("rest-") and f.endswith(".json"): os.remove(os.path.join(out, f))
PARTS = 4
size = -(-len(rest) // PARTS)
parts = [rest[k:k + size] for k in range(0, len(rest), size)]
dump = lambda p, d: json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
dump(os.path.join(out, "core.json"), {"total": len(src), "parts": len(parts), "characters": core})
for n, p in enumerate(parts, 1):
    dump(os.path.join(out, f"rest-{n}.json"), {"characters": p})
print("core", len(core), "rest", len(rest), "parts", len(parts))
