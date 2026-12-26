"""Draw the marks on the painted ground and save the world map.

    python scripts/paint/finish.py <work folder>
"""
import json
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

from detail import Detail

WORK = Path(sys.argv[1])
W, H, S = 2100, 1757, 2  # drawn at twice the size, then reduced
INK = (58, 40, 24)
random.seed(4)
keep = Detail(WORK, "world")
walk = lambda pts: "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
coast = []
art = json.loads((WORK / "world.json").read_text())
im = Image.frombytes("RGB", (W, H), (WORK / "world.rgb").read_bytes()).resize((W * S, H * S), Image.BICUBIC)


def layer():
    return Image.new("RGBA", im.size, (0, 0, 0, 0))


def tint(c, k):
    return tuple(max(0, min(255, round(v * k))) for v in c)


up = lambda pts: [(x * S, y * S) for x, y in pts]

# rivers and coast
top = layer()
d = ImageDraw.Draw(top)
for r in art["rivers"]:
    n = len(r)
    for i in range(n - 1):
        w = 1.4 + 2.6 * i / n
        d.line(up(r[i:i + 2]), fill=(66, 104, 112, 255), width=round((w + 1.4) * S))
    for i in range(n - 1):
        w = 1.4 + 2.6 * i / n
        d.line(up(r[i:i + 2]), fill=(122, 176, 184, 255), width=round(w * S))
for p in art["shapes"]:  # where land runs off the source map's frame there is no coast to ink
    run = []
    for a, b in zip(p, p[1:] + p[:1]):
        run = run or [a]
        if any(a[k] == b[k] and (a[k] <= 36 or a[k] >= far - 36) for k, far in ((0, W), (1, H))):
            d.line(up(run), fill=INK + (235,), width=round(1.7 * S), joint="curve")
            coast.append(walk(run))
            run = []
        else:
            run.append(b)
    if run:
        d.line(up(run), fill=INK + (235,), width=round(1.7 * S), joint="curve")
        coast.append(walk(run))
im.paste(top, (0, 0), top)

# soft shadows under the marks
sh = layer()
d = ImageDraw.Draw(sh)
for kind, x, y, s, _ in art["marks"]:
    if kind == "peak":
        d.polygon(up([(x - s * .1, y - s * .5), (x + s * .85, y + s * .1), (x - s * .4, y + s * .1)]), fill=(40, 28, 16, 95))
    elif kind in ("tree", "pine"):
        d.ellipse([(x - s * .3) * S, (y - s * .22) * S, (x + s * .75) * S, (y + s * .28) * S], fill=(30, 34, 14, 110))
sh = sh.filter(ImageFilter.GaussianBlur(1.6 * S))
im.paste(sh, (0, 0), sh)

top = layer()
d = ImageDraw.Draw(top)
for kind, x, y, s, snow in sorted(art["marks"], key=lambda m: m[2]):
    r = lambda k: random.uniform(-k, k) * s
    if kind == "peak":
        h = s * random.uniform(.72, .98)
        tip = (x + r(.07), y - h)
        left, right = (x - s * .52, y + r(.03)), (x + s * .5, y + r(.03))
        foot = (x + s * .08 + r(.05), y + s * .05)
        a, b = (tip[0] - s * .2, y - h * .55 + r(.05)), (tip[0] + s * .22, y - h * .5 + r(.05))
        base = (206, 188, 158) if snow < .5 else (226, 228, 226)
        ridge = (tip[0] + s * .05, y - h * .45)
        keep.put("peak", *tip, *a, *left, *foot, *ridge, *right, *b, colours=[base], small=[snow > .12 or s > 38])
        d.polygon(up([tip, a, left, foot, ridge]), fill=base + (255,))
        d.polygon(up([tip, ridge, foot, right, b]), fill=tint(base, .62) + (255,))
        for k in (.3, .55, .78):  # hatching on the dark side
            px, py = tip[0] + (right[0] - tip[0]) * k, tip[1] + (right[1] - tip[1]) * k
            d.line(up([(px, py), (px - s * .1, min(y, py + h * .26))]), fill=tint(base, .4) + (200,), width=S)
        if snow > .12 or s > 38:
            m = lambda p, k: (tip[0] + (p[0] - tip[0]) * k, tip[1] + (p[1] - tip[1]) * k)
            d.polygon(up([tip, m(a, .62), m(ridge, .5), m(ridge, .85), m(b, .4), m(b, .66)]), fill=(250, 251, 248, 255))
        d.line(up([left, a, tip, b, right]), fill=INK + (255,), width=round(1.3 * S), joint="curve")
    elif kind == "tree":
        c = random.choice([(74, 108, 48), (86, 120, 54), (66, 98, 46), (98, 128, 58)])
        q = s / 2
        keep.put("tree", x, y - q, s, colours=[c])
        d.ellipse([(x - q) * S, (y - s) * S, (x + q) * S, y * S], fill=tint(c, .62) + (255,))
        d.ellipse([(x - q * .9) * S, (y - s * .97) * S, (x + q * .62) * S, (y - s * .22) * S], fill=c + (255,))
        d.ellipse([(x - q * .6) * S, (y - s * .88) * S, (x + q * .1) * S, (y - s * .5) * S], fill=tint(c, 1.28) + (255,))
    elif kind == "pine":
        c = (62, 88, 62) if snow < .5 else (104, 126, 116)
        keep.put("pine", x, y, s, colours=[c])
        for k, w in ((0, .42), (.3, .33), (.58, .22)):
            d.polygon(up([(x, y - s * (k + .5)), (x + s * w, y - s * k), (x - s * w, y - s * k)]), fill=tint(c, .8 + k * .6) + (255,))
    elif kind == "dune":
        keep.put("dune", x, y, s)
        pts = [(x + s * (t / 12 - .5), y - math.sin(t / 12 * math.pi) * s * .17 + (t / 12) * s * .07) for t in range(13)]
        d.line(up(pts), fill=(172, 130, 72, 190), width=round(1.5 * S), joint="curve")
        d.line(up([(a + 1, b - 1.6) for a, b in pts[2:9]]), fill=(252, 234, 190, 210), width=S, joint="curve")
    else:
        keep.put("reed", x, y, s)
        for k in (-.35, 0, .35):
            d.line(up([(x + k * s, y), (x + k * s * 1.7, y - s * (1 - abs(k)))]), fill=(64, 88, 48, 230), width=S)
        d.line(up([(x - s * .7, y + 1.5), (x + s * .7, y + 1.5)]), fill=(120, 170, 168, 220), width=S)
im.paste(top, (0, 0), top)

# the two bridges the World book names: Waves to the mainland, in stone, and Nagi to Ouza
top = layer()
d = ImageDraw.Draw(top)
for (ax, ay), (bx, by), deck, seam in (((897, 780), (921, 787), (212, 208, 194), (140, 134, 122)), ((1239, 988), (1266, 1000), (196, 104, 66), (120, 58, 38))):
    n = math.hypot(bx - ax, by - ay)
    ox, oy = -(by - ay) / n * 2.4, (bx - ax) / n * 2.4
    d.line(up([(ax, ay + 3), (bx, by + 3)]), fill=(20, 40, 50, 90), width=5 * S)
    d.line(up([(ax, ay), (bx, by)]), fill=INK + (255,), width=round(5.4 * S))
    d.line(up([(ax, ay), (bx, by)]), fill=deck + (255,), width=round(3.4 * S))
    for k in range(1, 8):
        x, y = ax + (bx - ax) * k / 8, ay + (by - ay) * k / 8
        d.line(up([(x - ox * .7, y - oy * .7), (x + ox * .7, y + oy * .7)]), fill=seam + (255,), width=S)
im.paste(top, (0, 0), top)

# compass rose, in open sea
top = layer()
d = ImageDraw.Draw(top)
cx, cy, R = 1880, 1010, 92
gold, dark = (232, 202, 122, 255), (44, 32, 20, 255)
for r, w in ((R * .74, 2.4), (R * .66, 1.2), (R * .3, 1.4)):
    d.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], outline=gold, width=round(w * S))
for step, reach in ((1, .6), (0, 1)):
    for i in range(4):
        a = math.radians(i * 90 + step * 45 - 90)
        tip = (cx + R * reach * math.cos(a), cy + R * reach * math.sin(a))
        for side, col in ((-1, gold), (1, dark)):
            q = a + side * math.pi / 4
            d.polygon(up([(cx, cy), (cx + R * .17 * math.cos(q), cy + R * .17 * math.sin(q)), tip]), fill=col, outline=dark)
im.paste(top, (0, 0), top)

im = im.resize((W, H), Image.LANCZOS)
im.save(WORK / "world.png")
im.save(WORK / "world.webp", quality=74, method=6)
print((WORK / "world.webp").stat().st_size // 1024, "KB")
# grass, stones and waves too small for the painting; they show up close
dice, look = random.Random(9), Image.frombytes("RGB", (W, H), (WORK / "world.rgb").read_bytes()).load()
land = Image.new("L", (W, H), 0)
d = ImageDraw.Draw(land)
for p in art["shapes"]:
    d.polygon([tuple(v) for v in p], fill=255)
near = land.filter(ImageFilter.MaxFilter(13)).load()
land = land.filter(ImageFilter.MinFilter(9)).load()
for y in range(40, 1718, 21):
    for x in range(40, 2062, 21):
        u, v = x + dice.uniform(-9, 9), y + dice.uniform(-9, 9)
        r, g, b = look[int(u), int(v)]
        if land[int(u), int(v)]:
            keep.put("tuft", u, v, small=[0 if g > r else 2 if min(r, g, b) > 196 else 1])
        elif not near[int(u), int(v)] and dice.random() < .5:
            keep.put("wave", u, v, small=[dice.randrange(256)])
# a river widens on its way to the sea, so it is kept in lengths of one width each
lengths = {}
for r in art["rivers"]:
    n = len(r)
    for i in range(0, n - 1, 8):
        lengths.setdefault(round(1.4 + 2.6 * (i + 4) / n, 1), []).append(walk(r[i:i + 9]))
keep.save(lines={"coast": "".join(coast), **{f"river {w}": "".join(p) for w, p in lengths.items()}})
