"""Build src/data/roads.json: how a change to the story reaches later arcs. Needs the V0.5.5 files or newer.

usage: python -I scripts/build-roads.py "<path to the card's .json>" "<path to 05_Arcs_Part1_V3.4.json>" "<path to 06_Arcs_Shippuden_V3.4.json>"
arcs:  token -> {question: facts its question rests on, facts: [[fact, #7 codes that stand on it, what is true instead]]}
roads: #9 code -> [name, facts no longer true, facts in doubt, [[#7 code, how it bends]]]
Every fact and code is checked. Nothing is written if one of them is unknown.
"""
import json, re, sys
from pathlib import Path

if len(sys.argv) != 4:
    sys.exit(__doc__)
data = Path(__file__).resolve().parent.parent / "src" / "data"
entries = []
for path in sys.argv[1:]:
    book = json.loads(Path(path).read_text(encoding="utf-8"))
    book = book["data"]["character_book"]["entries"] if "data" in book else book["entries"]
    entries += book.values() if isinstance(book, dict) else book
events = {e[0] for e in json.loads((data / "events.json").read_text(encoding="utf-8"))["events"]}

arcs, roads = {}, {}
for e in entries:
    comment, text = e.get("comment") or "", e["content"]
    if m := re.match(r"\[OTHER ROAD\].*\((NS-[A-Z]+-\w+)\)$", comment):
        facts = [[name, re.findall(r"7\d{6}", codes or ""), instead.strip()] for name, codes, instead in re.findall(r"^- \*\*([A-Z][^*]+)\*\*(?: \(carries ([^)]*)\))?\. If gone: (.+)$", text, re.M)]
        question = re.search(r"^Its question rests on (.+?)\. If ", text, re.M)
        names = [f[0] for f in facts]
        arcs[m[1]] = {"question": [n for n in names if question and re.search(rf"(?<![A-Z]){re.escape(n)}(?![A-Z])", question[1])], "facts": facts}
    elif m := re.match(r"\[(?:BRANCH BOOK|WHAT-IF CAMPAIGN)\] (?:Branch: )?(.*?) (9\d{6})$", comment):
        road = text.partition("## DOWN THE ROAD")[2]
        listed = lambda label: [x.strip() for x in (re.search(rf"^- \*\*{label}:\*\* (.+)$", road, re.M) or ["", ""])[1].split(" · ") if x.strip()]
        roads[m[2]] = [m[1].split(" — ")[0], listed("No longer true"), listed("In doubt, play decides"), [[c, t.strip()] for c, t in re.findall(r"^  - #(7\d{6}): (.+)$", road, re.M)]]

names = {f[0] for a in arcs.values() for f in a["facts"]}
bad = [f"{t}: no facts, or no question" for t, a in arcs.items() if not a["facts"] or not a["question"]]
bad += [f"{t}: unknown event {c}" for t, a in arcs.items() for f in a["facts"] for c in f[1] if c not in events]
bad += [f"{c}: unknown fact {n}" for c, r in roads.items() for n in r[1] + r[2] if n not in names]
bad += [f"{c}: unknown event {x}" for c, r in roads.items() for x, _ in r[3] if x not in events]
bad += [f"{c}: no road" for c, r in roads.items() if not any(r[1:])]
if bad or not arcs or not roads:
    sys.exit("Nothing written.\n" + "\n".join(bad or ["No OTHER ROAD or branch pages found: are these the V0.5.5 files?"]))
rows = lambda d: "{\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}" for k, v in sorted(d.items())) + "\n}"
out = data / "roads.json"
out.write_text(f'{{\n"arcs": {rows(arcs)},\n"roads": {rows(roads)}\n}}\n', encoding="utf-8", newline="\n")
print(len(arcs), "arcs,", len(names), "facts,", len(roads), "roads,", out.stat().st_size, "bytes")
