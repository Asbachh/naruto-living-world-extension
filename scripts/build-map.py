"""Rebuild src/frontend/map-data.ts from the player's map folder.

    python scripts/build-map.py <folder>

Only a simplified outline is taken from the world picture; no artwork is copied.
Needs Pillow. Place names and aliases live in src/shared/places.ts.
"""
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

FOLDER = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "src" / "frontend" / "map-data.ts"
# The frame, legend, compass and a blurred patch are not land.
NOT_LAND = [(0, 0, 2100, 34), (0, 1722, 2100, 1757), (0, 0, 34, 1757), (2066, 0, 2100, 1757), (1690, 1195, 2100, 1757), (1810, 60, 2030, 285), (1435, 1300, 1625, 1390)]
# Labels pasted over land.
LAND = [(1490, 450, 1576, 500), (150, 985, 260, 1070), (292, 608, 418, 686), (172, 574, 280, 604), (458, 806, 512, 842), (543, 868, 595, 914), (120, 540, 200, 570)]
# Coast hidden behind lettering, joined up by eye.
PATCH = [
    [(1182, 745), (1250, 745), (1250, 815), (1228, 812), (1207, 792), (1184, 775)], [(1108, 772), (1150, 772), (1150, 794), (1112, 798)],
    [(1066, 965), (1170, 965), (1170, 1012), (1142, 1008), (1100, 996), (1078, 988)],
]
# Where the World book contradicts the picture, the book wins: Waves is an island behind a strait, only a bridge
# joins Nagi to Ouza, the Moon lies east-north-east of the Sea, and a long barrier island guards Lightning's coast.
CUT = [[(906, 758), (925, 752), (965, 752), (965, 815), (894, 815), (901, 785)], [(1251, 954), (1267, 958), (1252, 1032), (1236, 1028)], [(1100, 1640), (1196, 1640), (1196, 1722), (1100, 1722)]]
arc = lambda x, y, r, a, b, n=14: [(x + r * math.cos(math.radians(a + (b - a) * i / n)), y + r * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]
RAISE = [
    [(917, 795), (921, 783), (931, 775), (944, 772), (956, 780), (959, 794), (951, 806), (936, 812), (923, 806)],
    arc(1308, 1458, 44, -128, 150) + arc(1292, 1452, 33, 128, -108),
    [(1346, 150), (1356, 152), (1372, 200), (1369, 250), (1345, 300), (1306, 336), (1300, 330), (1332, 294), (1354, 248), (1358, 202)],
]
LAKES = [(122, 1175), (280, 222)]
SEA = ("ocean", "sea", "gulf", "bay", "strai")


def simplify(p, e):
    keep, todo = {0, len(p) - 1}, [(0, len(p) - 1)]
    while todo:
        i, j = todo.pop()
        (ax, ay), (bx, by) = p[i], p[j]
        size = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
        best, at = 0, 0
        for n in range(i + 1, j):
            x, y = p[n]
            d = abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / size if size else ((x - ax) ** 2 + (y - ay) ** 2) ** 0.5
            if d > best:
                best, at = d, n
        if best > e:
            keep.add(at)
            todo += [(i, at), (at, j)]
    return [p[i] for i in sorted(keep)]


def area(p):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2


def coast():
    im = Image.open(FOLDER / "naruto_map_detailed.png").convert("RGB")
    w, h = im.size
    px = im.tobytes()
    # Land is warm or green; the sea is blue-grey, with a faint green glow by the shore.
    mask = Image.frombytes("L", (w, h), bytes(255 if px[i] - px[i + 2] > 10 or px[i + 1] - px[i + 2] > 22 else 0 for i in range(0, len(px), 3)))
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(5))
    draw = ImageDraw.Draw(mask)
    for box in NOT_LAND:
        draw.rectangle(box, fill=0)
    for box in LAND:
        draw.rectangle(box, fill=255)
    for shape in PATCH:
        draw.polygon(shape, fill=255)
    for shapes, fill in ((CUT, 0), (RAISE, 255)):
        for shape in shapes:
            draw.polygon(shape, fill=fill)
    mask = mask.filter(ImageFilter.MedianFilter(7))
    dots = mask.load()
    on = lambda x, y: 0 <= x < w and 0 <= y < h and dots[x, y] > 127
    edge = {}
    for y in range(h):
        for x in range(w):
            if on(x, y):
                if not on(x, y - 1): edge.setdefault((x, y), []).append((x + 1, y))
                if not on(x + 1, y): edge.setdefault((x + 1, y), []).append((x + 1, y + 1))
                if not on(x, y + 1): edge.setdefault((x + 1, y + 1), []).append((x, y + 1))
                if not on(x - 1, y): edge.setdefault((x, y + 1), []).append((x, y))
    shapes = []
    while edge:
        start = at = next(iter(edge))
        loop = []
        while at in edge:
            loop.append(at)
            step = edge[at].pop()
            if not edge[at]: del edge[at]
            at = step
            if at == start: break
        size = area(loop)
        lake = any(min(x for x, _ in loop) < x < max(x for x, _ in loop) and min(y for _, y in loop) < y < max(y for _, y in loop) for x, y in LAKES)
        if size > 90 or (size < 0 and lake):  # other holes are lettering
            half = len(loop) // 2
            shapes.append(simplify(loop[:half + 1], 1.3)[:-1] + simplify(loop[half:] + loop[:1], 1.3)[:-1])
    return shapes


def lines(name):
    for row in (FOLDER / f"{name}_lines.txt").read_text(encoding="utf-8").splitlines():
        if row.startswith("#") or "=" not in row or ":" not in row:
            continue
        title, rest = row.split("=", 1)
        pts = [tuple(round(float(v)) for v in q.split(",")) for q in rest.split("#")[0].split(":", 1)[1].split(";") if q.strip()]
        if len(pts) > 1:
            yield title.strip(), simplify(pts, 1.5)


def path(shapes, close):
    return "".join("M" + "L".join(f"{x} {y}" for x, y in p) + ("Z" if close else "") for p in shapes)


borders = [p for n, p in lines("naruto_map_detailed2") if not any(s in n.lower() for s in SEA) and not n.endswith(" Land") and "Bridge" not in n]
village = list(lines("Konohagakure"))
pick = lambda test: [p for n, p in village if test(n)]
data = {
    "world": {"land": path(coast(), True), "borders": path(borders, False)},
    "konoha": {
        "wall": path(pick(lambda n: n == "Konoha Protective Wall"), True),
        "districts": path(pick(lambda n: "Clan District" in n), True),
        "streets": path(pick(lambda n: n.endswith(("Street", "Avenue"))), False),
        "river": path(pick(lambda n: n == "Naka River"), False),
        "buildings": path(pick(lambda n: n.startswith(("Hokage Tower", "Battle Arena", "Konohagakure Hotel", "Keibu", "Uchiha Police")) and not n.endswith(("Walkway", "Entrance", "ft"))), True),
    },
}
OUT.write_text("// Built by scripts/build-map.py. Outlines only, in the source map's pixels.\n" + f"export const BORDERS = {json.dumps(data['world']['borders'])};\n/** Used by the painters only. */\nexport const MAP_PATHS = {json.dumps(data, indent=2)} as const;\n", encoding="utf-8", newline="\n")
for n, p in village:
    if n != "a" and not n.endswith(("Street", "Avenue")):
        print(n[:42], round(sum(x for x, _ in p) / len(p)), round(sum(y for _, y in p) / len(p)), end=" ; ")
print("\n", OUT.stat().st_size, "bytes,", data["world"]["land"].count("M"), "shapes")
