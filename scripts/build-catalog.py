"""Build src/data/jutsu.json from the 04_Jutsu lorebook.

usage: python -I scripts/build-catalog.py "<path to 04_Jutsu_V3.3.json>"
Row: [name, rank letter or "", nature or "", classification, hand seals or ""]
"""
import json, re, sys
from pathlib import Path

if len(sys.argv) != 2:
    sys.exit(__doc__)
book = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
entries = book["entries"].values() if isinstance(book["entries"], dict) else book["entries"]

def field(text, name):
    m = re.search(r"(?:^|\|)[ \t*-]*" + name + r":\**[ \t]*([^|\n]+)", text, re.M)
    return m.group(1).strip().rstrip(".") if m else ""

rows = {}
for e in entries:
    m = re.match(r"\[JUTSU: ([^\]]*)\]\s*(.+)", e.get("comment") or "")
    if not m:
        continue
    tag, title = m.groups()
    text = e["content"]
    name = re.sub(r"\s*\([^()]*(?:\([^()]*\)[^()]*)*\)\s*$", "", title).strip()
    rank = re.search(r"\b([EDCBAS])-rank", tag, re.I) or re.search(r"\b([EDCBAS])-rank", field(text, "Rank"), re.I)
    cls = field(text, "Classification") or tag.split("·")[0].strip()
    seals = field(text, "Hand Seals")
    row = [name, rank.group(1).upper() if rank else "", field(text, "Nature"), cls[:80], seals[:200]]
    old = rows.get(name.lower())
    if not old or sum(map(bool, row)) > sum(map(bool, old)):
        rows[name.lower()] = row
out = Path(__file__).resolve().parent.parent / "src" / "data" / "jutsu.json"
data = sorted(rows.values(), key=lambda r: r[0].lower())
out.write_text("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in data) + "\n]\n", encoding="utf-8", newline="\n")
print(len(data), "jutsu,", out.stat().st_size, "bytes,", sum(1 for r in data if r[1]), "ranked,", sum(1 for r in data if r[4]), "with seals")
