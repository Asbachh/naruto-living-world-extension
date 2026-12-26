"""Build src/data/events.json from the two arc lorebooks.

usage: python -I scripts/build-events.py "<path to 05_Arcs_Part1_V3.3.json>" "<path to 06_Arcs_Shippuden_V3.3.json>"
arcs:     [LW_CURRENT token, name, first chapter, last chapter]
events:   [#7 code, title, token, first chapter, last chapter, codes it requires], in story order
branches: [#9 code, name, event it leaves from, events that no longer happen as written]
Naruto Gaiden's chapters 700+1 to 700+10 are 701 to 710. The film has no chapters: 0.
"""
import json, re, sys
from pathlib import Path

if len(sys.argv) != 3:
    sys.exit(__doc__)
entries = []
for path in sys.argv[1:]:
    book = json.loads(Path(path).read_text(encoding="utf-8"))["entries"]
    entries += book.values() if isinstance(book, dict) else book

FILM = "NS-FILM-RTN"
def token(code):
    return FILM if code[1:4] == "291" else f"NS-ARC-{code[2:4]}"
def chapters(text):
    text = re.sub(r"\([^()]*\)", "", text)
    found = [int(a) + int(b or 0) for a, b in re.findall(r"(\d{1,3})(?:\+(\d+))?", text)]
    return [min(found), max(found)] if found else [0, 0]
def codes(text):
    out = []
    for a, b in re.findall(r"#(7\d{6})(?:\s*[–-]\s*#(7\d{6}))?", text):
        out += [str(c) for c in range(int(a), int(b or a) + 1)]
    return sorted(set(out))

events, names, matrix, source = {}, {}, {}, {}
for e in entries:
    comment, text = e.get("comment") or "", e["content"]
    if m := re.match(r"\[(?:ARC|FILM) EVENT\] (.*?) (7\d{6})$", comment):
        title, code = m.groups()
        span = re.search(r"CANON SPAN:\s*([^\n|]*)", text)
        needs = re.search(r"REQUIRES:\s*([^\n|]*)", text)
        events[code] = [code, title, token(code), *(chapters(span[1]) if span and token(code) != FILM else [0, 0]), [c for c in codes(needs[1] if needs else "") if c != code]]
        for branch in re.findall(r"#(9\d{6})", text):
            source.setdefault(branch, code)
    elif m := re.match(r"\[(?:FILM )?ARC(?: \d+)?\] (.*?) \[(NS-[A-Z]+-\w+)\]$", comment):
        names[m[2]] = m[1]
        for code, name, gone in [(b[2], b[1], b[3] or "") for b in re.finditer(r"→ `Branch: (.*?) #(9\d{6})`\.?(?: Supersedes: (.*))?$", text, re.M)]:
            matrix[code] = [name.removeprefix("WHAT IF: "), gone]

rows = sorted(events.values(), key=lambda r: (r[2] == FILM, r[2], r[0]))
arcs = []
for t in sorted(names, key=lambda t: (t == FILM, t)):
    own = [r for r in rows if r[2] == t]
    arcs.append([t, names[t], min(r[3] for r in own), max(r[4] for r in own)])
branches = [[c, name, source.get(c, ""), codes(gone)] for c, (name, gone) in sorted(matrix.items())]
out = Path(__file__).resolve().parent.parent / "src" / "data" / "events.json"
block = lambda rows: "[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n]"
out.write_text(f'{{\n"arcs": {block(arcs)},\n"events": {block(rows)},\n"branches": {block(branches)}\n}}\n', encoding="utf-8", newline="\n")
print(len(arcs), "arcs,", len(rows), "events,", len(branches), "branches,", out.stat().st_size, "bytes;", sum(not b[2] for b in branches), "branches without a source")
