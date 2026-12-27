"""Build src/data/scenes.json from the manga scene book.

usage: python -I scripts/build-scenes.py "<path to 07_Manga_Scenes_V2.2.json>"
how:   the paragraph that every page opens with, once
pages: [numbers of the arcs that play the chapter, its title, the page without that paragraph], Ch. 1 first
Naruto Gaiden's chapters 700+1 to 700+10 are 701 to 710.
"""
import json, re, sys
from pathlib import Path

if len(sys.argv) != 2:
    sys.exit(__doc__)
entries = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))["entries"]
how, pages = set(), {}
for e in entries.values() if isinstance(entries, dict) else entries:
    a, b, title = re.fullmatch(r"\[SCENE BEAT\] Ch\. (\d+)(?:\+(\d+))?: (.+)", e["comment"]).groups()
    line = re.search(r"^HOW TO STAGE IT:.*\n", e["content"], re.M)[0]
    how.add(line.strip())
    arcs = sorted({m[1] for k in e["key"] if (m := re.fullmatch(r"NS-ARC-(\d\d)", k))})
    text = e["content"].replace(line, "", 1).strip()
    # What src/shared/scenes.ts reads.
    assert arcs and re.match(r"# SCENE STAGING: CH\. [\d+]+ — .+\n", text) and re.search(r"^EVENT: .*#7\d{6}", text, re.M) and re.search(r"^## OPENINGS FOR \{\{user\}\}\n.+", text, re.M), e["comment"]
    assert all(" — " in h for h in re.findall(r"^## (?!OPENINGS)(.*)$", text, re.M)), e["comment"]
    pages[int(a) + int(b or 0)] = [" ".join(arcs), title, text]
assert len(how) == 1 and sorted(pages) == list(range(1, len(pages) + 1))
out = Path(__file__).resolve().parent.parent / "src" / "data" / "scenes.json"
rows = ",\n".join(json.dumps(pages[n], ensure_ascii=False) for n in sorted(pages))
out.write_text(f'{{\n"how": {json.dumps(how.pop(), ensure_ascii=False)},\n"pages": [\n{rows}\n]\n}}\n', encoding="utf-8", newline="\n")
print(len(pages), "chapters,", out.stat().st_size, "bytes")
