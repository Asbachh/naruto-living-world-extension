"""Paint a view of each marked place inside the villages.

    python scripts/paint/places.py <work folder> [name ...]
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from scenes import H, S, W, Layer, R, glow, haze, land, mirror, mix, paint, pine, ragged, sky, tint

CREAM, WOOD, STONE = (228, 214, 186), (146, 104, 72), (150, 146, 138)
RED, BLUE, GREEN, SLATE, BROWN = (176, 70, 52), (74, 98, 134), (92, 128, 88), (84, 90, 104), (122, 84, 62)
LEAF, DARK = (86, 124, 62), (52, 84, 56)
FONTS = ("C:/Windows/Fonts/YuGothB.ttc", "C:/Windows/Fonts/msgothic.ttc", "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", "/System/Library/Fonts/ヒラギノ角ゴシック W6.ttc")
FONT = next((f for f in FONTS if Path(f).exists()), None)
if not FONT:
    raise SystemExit("needs a font with Japanese characters")


# ---- the kit ----

def on(im, draw, blur=0):
    l = Layer(); draw(l); l.onto(im, blur)


def text(l, x, y, t, size, c, ring=None):
    if ring: l.oval(x, y, size * .8, size * .8, tint(c, .7)); l.oval(x, y, size * .74, size * .74, ring)
    l.d.text((x * S, y * S), t, font=ImageFont.truetype(FONT, round(size * S)), fill=c + (255,), anchor="mm")


def clouds(im, n=6, y=70, c=(255, 255, 255)):
    l = Layer()
    for _ in range(n):
        x, v, w = R(-20, W), R(y - 45, y + 35), R(40, 110)
        for _ in range(14): u = R(-1, 1); l.oval(x + u * w, v - (1 - u * u) * R(0, 16), R(12, 30), R(6, 13), c, 150)
    l.onto(im, 3)


def ground(im, y, c, path=None, at=450, w=22):
    l = Layer()
    for i in range(24): t = i / 24; l.rect(-5, y + (H - y) * t, W + 5, H + 5, tint(c, .86 + .24 * t))
    if path: l.poly([(at - w, y), (at + w, y), (450 + (at - 450) * .4 + w * 9, H + 5), (450 + (at - 450) * .4 - w * 9, H + 5)], path)
    for _ in range(420): t = random.random(); x, v = R(0, W), y + 3 + (H - y) * t; l.line([(x, v), (x + 3 + 22 * t * random.random(), v)], tint(c, R(.7, 1.25)), .6 + t, 110)
    l.onto(im)


def tree(l, x, y, s, c=LEAF, trunk=(98, 72, 52)):
    l.oval(x + s * .1, y, s * .5, s * .07, (30, 40, 30), 70)
    l.poly([(x - s * .06, y - s * .5), (x + s * .05, y - s * .5), (x + s * .1, y), (x - s * .1, y)], trunk)
    blobs = sorted(((R(-1, 1), R(-1, 1)) for _ in range(46)), key=lambda p: -p[1])
    for u, v in blobs:
        if u * u + v * v < 1: q = s * R(.1, .19); l.oval(x + u * s * .4, y - s * .78 + v * s * .32, q, q * .82, tint(c, 1.02 - .22 * v - .16 * u + R(-.06, .06)))


def bush(l, x, y, s, c=LEAF):
    for _ in range(9): q = s * R(.3, .55); l.oval(x + R(-s, s), y - R(0, s * .5), q * 1.2, q, tint(c, R(.75, 1.2)))


def woods(im, y, c, lo=26, hi=56, step=13, pines=False):
    l = Layer()
    l.rect(-5, y - 3, W + 5, y + 16, tint(c, .62))
    for x in range(-20, W + 30, step): (pine(l, x + R(-5, 5), y + R(-3, 5), R(lo, hi), tint(c, R(.88, 1.12))) if pines else tree(l, x + R(-5, 5), y + R(-3, 5), R(lo, hi), tint(c, R(.88, 1.12))))
    l.onto(im)


def panes(l, x0, y0, x1, y1, nx, ny, c=(70, 84, 98), lit=0):
    dx, dy = (x1 - x0) / nx, (y1 - y0) / ny
    for i in range(nx):
        for j in range(ny):
            a, b = x0 + dx * (i + .22), y0 + dy * (j + .24)
            k = (250, 210, 124) if random.random() < lit else c
            l.rect(a - 1, b - 1, a + dx * .56 + 1, b + dy * .5 + 1, tint(c, .6)); l.rect(a, b, a + dx * .56, b + dy * .5, k); l.rect(a, b, a + dx * .56, b + dy * .12, tint(k, 1.35))


def roof(l, x, y, w, h, c, over=.12):
    """A tiled roof seen from the front; y is its eaves."""
    a, b = w * (.5 + over), w * .36
    l.poly([(x - a, y), (x + a, y), (x + b, y - h), (x - b, y - h)], c); l.poly([(x + a * .3, y), (x + a, y), (x + b, y - h), (x + b * .4, y - h)], tint(c, .84))
    for i in range(1, max(5, int(w / 9))): t = i / max(5, int(w / 9)); l.line([(x - a + 2 * a * t, y), (x - b + 2 * b * t, y - h)], tint(c, .74), .8)
    l.poly([(x - a - 3, y - 2), (x + a + 3, y - 2), (x + a, y + 3), (x - a, y + 3)], tint(c, .62)); l.line([(x - b - 3, y - h), (x + b + 3, y - h)], tint(c, 1.3), max(2, h * .12))


def house(l, x, y, w, h, wall=CREAM, top=RED, kind="gable", nx=3, ny=1, door=True, lit=0):
    l.poly([(x + w * .5, y - h * .4), (x + w * .5 + h * .4, y + 3), (x - w * .4, y + 5), (x - w * .5, y)], (20, 24, 34), 60)
    round_ = kind in ("drum", "dome", "cone")
    if round_:
        for i in range(24): t = i / 24; k = 1.14 - .5 * t ** 1.5; l.rect(x - w / 2 + w * t, y - h, x + w / 2, y, tint(wall, k))
        l.oval(x, y, w / 2, w * .07, tint(wall, .7))
    else:
        l.rect(x - w / 2, y - h, x + w / 2, y, wall); l.rect(x + w * .24, y - h, x + w / 2, y, tint(wall, .8)); l.rect(x - w / 2, y - h * .1, x + w / 2, y, tint(wall, .72))
    if nx: panes(l, x - w * .46, y - h * .97, x + w * .46, y - h * (.3 if ny == 1 else .2), nx, ny, lit=lit)
    if door: q = min(w * .13, h * .24, 13); l.rect(x - q, y - q * 2.1, x + q, y, tint(BROWN, .7)); l.line([(x, y - q * 2.1), (x, y)], tint(BROWN, .45), 1.2)
    t = y - h
    if kind == "gable": roof(l, x, t + 2, w, min(h * .6, w * .32), top)
    elif kind == "flat": l.rect(x - w * .53, t - 5, x + w * .53, t + 3, top); l.rect(x - w * .53, t - 5, x + w * .53, t - 3, tint(top, 1.3))
    elif kind == "drum": l.oval(x, t, w * .54, w * .1, tint(top, .8)); l.oval(x, t - 3, w * .53, w * .095, top)
    elif kind == "dome":
        for i in range(14): k = 1 - i / 14; l.d.pieslice([(x - w * .52 * k - w * .12 * (1 - k)) * S, (t - w * .42 * k) * S, (x + w * .52 * k - w * .12 * (1 - k)) * S, (t + w * .42 * k) * S], 180, 360, fill=tint(top, .82 + .4 * (1 - k)) + (255,))
        l.line([(x - w * .54, t), (x + w * .54, t)], tint(top, .6), 3)
    else:
        l.poly([(x - w * .62, t + 4), (x + w * .62, t + 4), (x, t - w * .5)], top); l.poly([(x + w * .1, t + 4), (x + w * .62, t + 4), (x, t - w * .5)], tint(top, .76)); l.line([(x - w * .62, t + 4), (x + w * .62, t + 4)], tint(top, .6), 3)


def fence(l, x0, x1, y, h, c=CREAM, cap=SLATE):
    """A plastered wall with a tiled top."""
    l.rect(x0, y - h, x1, y, c); l.rect(x0, y - h * .22, x1, y, tint(c, .74)); l.poly([(x0 - 4, y - h + 3), (x1 + 4, y - h + 3), (x1, y - h - 8), (x0, y - h - 8)], cap); l.line([(x0 - 4, y - h + 4), (x1 + 4, y - h + 4)], tint(cap, .6), 2); l.line([(x0, y - h - 8), (x1, y - h - 8)], tint(cap, 1.35), 2)
    for u in range(int(x0), int(x1), 8): l.line([(u, y - h - 7), (u - 1, y - h + 3)], tint(cap, .75), .8)


def bamboo_fence(l, x0, x1, y, h, c=(176, 160, 96)):
    for u in range(int(x0), int(x1), 6): l.rect(u, y - h + R(-2, 2), u + 5, y, tint(c, R(.85, 1.1))); l.line([(u + 5.4, y - h), (u + 5.4, y)], tint(c, .55), .8)
    for v in (.25, .75): l.rect(x0, y - h * v - 2, x1, y - h * v + 2, tint(c, .62))


def gateway(l, x, y, w, h, c=(150, 62, 48), top=SLATE):
    """A roofed gate, standing open."""
    l.rect(x - w * .36, y - h * .8, x + w * .36, y, (66, 60, 58))
    for s in (-1, 1): l.rect(x + s * w * .4 - w * .05, y - h * .84, x + s * w * .4 + w * .05, y, c); l.rect(x + s * w * .4 - w * .05, y - h * .84, x + s * w * .4 - w * .02, y, tint(c, 1.25))
    l.rect(x - w * .5, y - h * .86, x + w * .5, y - h * .74, tint(c, .9)); roof(l, x, y - h * .84, w, h * .24, top)


def lantern(l, x, y, s, c=(226, 74, 48)): l.line([(x, y - s * 1.8), (x, y)], (50, 40, 36), 1); l.oval(x, y, s, s * 1.3, tint(c, .8)); l.oval(x - s * .15, y, s * .75, s * 1.15, c); l.oval(x - s * .2, y, s * .4, s * .8, (255, 190, 120)); l.rect(x - s * .5, y - s * 1.4, x + s * .5, y - s * 1.1, (40, 34, 32)); l.rect(x - s * .5, y + s * 1.1, x + s * .5, y + s * 1.4, (40, 34, 32))


def beast(l, x, y, s, f=1, c=(150, 104, 68), kind="deer"):
    P = lambda pts, k=1: l.poly([(x + f * a * s, y - b * s) for a, b in pts], tint(c, k))
    l.oval(x, y, s * .8, s * .08, (20, 30, 20), 70)
    for a, k in ((-.42, .7), (-.3, .95), (.26, .7), (.38, .95)): P([(a - .06, .5), (a + .06, .5), (a + .035, 0), (a - .035, 0)], k)
    P([(-.55, .52), (-.5, .82), (-.2, .88), (.3, .84), (.5, .92), (.48, .5), (.1, .44), (-.3, .46)])
    if kind == "deer":
        P([(.3, .8), (.5, .56), (.68, 1.14), (.54, 1.24)]); P([(.5, 1.26), (.72, 1.3), (.94, 1.14), (.88, 1.06), (.6, 1.08)], 1.06); P([(.5, 1.24), (.34, 1.34), (.46, 1.14)], .8)
        for q in (0, .1): l.line([(x + f * (.58 + q) * s, y - 1.28 * s), (x + f * (.5 + q) * s, y - 1.56 * s), (x + f * (.62 + q) * s, y - 1.8 * s)], (214, 196, 158), .05 * s); l.line([(x + f * (.5 + q) * s, y - 1.54 * s), (x + f * (.36 + q) * s, y - 1.7 * s)], (214, 196, 158), .04 * s)
        P([(-.55, .8), (-.68, .7), (-.55, .62)], 1.5)
    else:
        P([(.32, .84), (.5, .6), (.66, 1.0), (.5, 1.12)]); P([(.42, 1.16), (.68, 1.16), (.92, 1.0), (.88, .9), (.5, .88)], 1.06); P([(.44, 1.12), (.42, 1.36), (.58, 1.16)], .75); P([(-.5, .8), (-.82, 1.12), (-.72, 1.16), (-.42, .84)], 1.1)


def rocks(l, n, x0, x1, y0, y1, lo, hi, c=STONE):
    for _ in range(n):
        x, y, q = R(x0, x1), R(y0, y1), R(lo, hi)
        l.poly([(x - q, y), (x - q * .7, y - q * .7), (x + q * .1, y - q), (x + q * .8, y - q * .5), (x + q, y)], tint(c, .8)); l.poly([(x - q, y), (x - q * .7, y - q * .7), (x + q * .1, y - q), (x - q * .1, y - q * .2)], tint(c, 1.15))


def water(im, y0, y1, c, bank=None, seed=3):
    a, b = ragged(y0, 5, seed), ragged(y1, 7, seed + 1)
    l = Layer()
    if bank: l.poly([(x, v - 5) for x, v in a] + [(x, v + 5) for x, v in reversed(b)], bank)
    l.poly(a + b[::-1], c)
    for _ in range(170): t = random.random(); x, v = R(0, W), y0 + 8 + (y1 - y0 - 14) * t; l.line([(x, v), (x + R(10, 60), v)], random.choice([tint(c, 1.4), tint(c, .76), (236, 246, 246)]), .6 + t, 130)
    l.onto(im)


def flowers(l, n, x0, x1, y0, y1, colours, s=2.6):
    for _ in range(n): x, y = R(x0, x1), R(y0, y1); q = s * (.5 + (y - y0) / max(1, y1 - y0)); l.oval(x, y, q, q * .8, random.choice(colours)); l.oval(x, y, q * .35, q * .3, (250, 226, 120))


def faces(im, cx, y, s, c=(176, 142, 106), who="1234"):
    """The rock of the Hokage, four faces wide or more. `who` has a letter a face: 1 to 4, t for Tsunade, j for Jiraiya, k for Kakashi, n for Naruto."""
    l = Layer(); pts = ragged(y - 96 * s, 7 * s, 12, 7); wide = max(4, len(who)) / 4
    l.poly([(cx - 330 * s * wide, y)] + [(cx + (-300 * s + 600 * s * i / (len(pts) - 1)) * wide, v) for i, (_, v) in enumerate(pts)] + [(cx + 330 * s * wide, y)], c)
    for _ in range(int(300 * s * wide)): x, v = cx + R(-300, 300) * s * wide, y - R(0, 88) * s; l.line([(x, v), (x + R(-3, 3), min(y, v + R(5, 22) * s))], tint(c, R(.68, 1.2)), .9, 150)
    for i, k in enumerate("1234tjkn".index(w) for w in who):
        x, v = cx + (-168 + 112 * (i - max(0, len(who) - 4) / 2)) * s, y - 44 * s; P = lambda p, q: l.poly([(x + a * s, v + b * s) for a, b in p], tint(c, q))
        P([[(-36, 34), (-38, -14), (-26, -40), (0, -46), (26, -40), (38, -14), (36, 34)], [(-40, 6), (-46, -20), (-34, -26), (-34, -44), (-16, -40), (0, -54), (14, -40), (34, -46), (34, -26), (46, -20), (40, 6)], [(-34, -6), (-36, -28), (-18, -44), (0, -48), (18, -44), (36, -28), (34, -6)], [(-38, 18), (-48, -8), (-38, -18), (-44, -38), (-22, -36), (-8, -56), (8, -40), (26, -52), (30, -32), (46, -30), (38, -12), (44, 14)], [(-30, -10), (-25, -38), (-6, -47), (6, -47), (25, -38), (30, -10), (41, 19), (35, 46), (24, 35), (26, -8), (-26, -8), (-24, 35), (-35, 46), (-41, 19)],
           [(-34, 46), (-48, 14), (-36, 0), (-50, -24), (-30, -30), (-24, -54), (-6, -40), (10, -58), (20, -36), (43, -38), (34, -11), (50, 6), (36, 16), (45, 46), (28, 38), (-28, 38)],
           [(-31, 6), (-42, -13), (-32, -22), (-35, -46), (-13, -40), (5, -62), (14, -46), (38, -54), (32, -27), (45, -13), (31, 6)],
           [(-31, 8), (-47, -5), (-34, -16), (-43, -38), (-20, -35), (-13, -56), (3, -40), (20, -56), (23, -34), (43, -38), (34, -15), (47, -3), (31, 9)]][k], .62)
        P([(-25, -18), (-10, -26), (10, -26), (25, -18), (26, 10), (15, 32), (0, 40), (-15, 32), (-26, 10)], 1.16); P([(8, -26), (25, -18), (26, 10), (15, 32), (0, 40), (8, 10)], .9)
        for e in (-1, 1): P([(e * 5, -5), (e * 18, -8), (e * 18, -3), (e * 6, 0)], .42); P([(e * 4, -10), (e * 20, -15), (e * 20, -11), (e * 5, -7)], .56)
        P([(0, -4), (6, 11), (-5, 11)], .74); P([(-9, 19), (9, 19), (7, 22), (-7, 22)], .5)
        if k == 2: P([(-6, 32), (6, 32), (0, 50)], .6)
        if k in (1, 6): P([(-28, -22), (28, -22), (28, -15), (-28, -15)], .78)
        if k == 4: P([(-3, -18), (0, -23), (3, -18), (0, -13)], .5)
        if k == 5: [l.line([(x + e * 13 * s, v + 1 * s), (x + e * 15 * s, v + 20 * s)], tint(c, .56), 1.6 * s) for e in (-1, 1)]
        if k == 6: P([(-25, 5), (0, -1), (25, 5), (25, 12), (15, 32), (0, 40), (-15, 32), (-25, 12)], .84)
        if k == 7: [l.line([(x + e * 11 * s, v + q * s), (x + e * 22 * s, v + (q - 2) * s)], tint(c, .56), 1.3 * s) for e in (-1, 1) for q in (9, 14, 19)]
    l.onto(im)


# ---- Konohagakure ----

KW, KR = [CREAM, (216, 190, 150), (198, 206, 196), (222, 200, 172), (190, 168, 138)], [RED, BLUE, GREEN, (190, 120, 66), SLATE, (150, 90, 74)]


def leaf(y=286, rock=.55, at=450, houses=True, c=(204, 184, 142), path=(222, 204, 164), trees=True):
    im = sky((112, 164, 208), (172, 206, 222), (226, 232, 214)); clouds(im)
    land(im, 190, 24, 71, (140, 170, 156))
    if rock: faces(im, at, 232, rock); haze(im, 214, 26, (214, 226, 212), 90)
    if trees: woods(im, 246, (98, 138, 88), 24, 46)
    if houses:
        l = Layer()
        for y0, s in ((y - 22, .7), (y - 6, 1)):
            x = R(-20, 10)
            while x < W + 30:
                w, h = R(34, 62) * s, R(28, 62) * s; house(l, x, y0 + 8, w, h, random.choice(KW), random.choice(KR), random.choice(("gable", "gable", "flat", "drum", "cone")), 3, 1 + (h > 42), False)
                if random.random() < .2: l.rect(x - 5, y0 - h - 16 * s, x + 5, y0 - h + 6, (170, 160, 146))
                x += w * R(1.0, 1.5)
        l.onto(im); haze(im, y - 24, 40, (220, 226, 206), 95)
    ground(im, y, c, path); return im


def meadow(y=270, c=(122, 154, 80), path=None, pines=False):
    im = sky((112, 164, 208), (172, 206, 222), (228, 234, 212)); clouds(im); land(im, 186, 26, 77, (138, 170, 156)); haze(im, 206, 30, (218, 230, 214), 120)
    woods(im, y + 2, (74, 112, 66), 52, 96, 15, pines); haze(im, y - 30, 30, (200, 220, 180), 60); ground(im, y, c, path); return im


def shop(im, x, y, w, wall, top, cloth, sign, wares=None, ink=(250, 244, 226)):
    """A shop front, near enough to read."""
    l = Layer(); h = w * .52
    l.oval(x, y + 3, w * .62, 11, (30, 26, 24), 80); l.rect(x - w / 2, y - h, x + w / 2, y, wall); l.rect(x - w * .44, y - h * .62, x + w * .44, y, (74, 52, 42)); l.rect(x - w * .44, y - h * .62, x + w * .44, y - h * .4, (116, 78, 52))
    for u in (-.47, -.16, .16, .47): l.rect(x + u * w - 4, y - h, x + u * w + 4, y, tint(WOOD, .72))
    if wares: wares(l, x, y, w, h)
    roof(l, x, y - h + 3, w, w * .19, top)
    n = 6
    for i in range(n): a = x - w * .43 + w * .86 * i / n; l.rect(a + 1.5, y - h * .7, a + w * .86 / n - 1.5, y - h * .46 + R(-1, 2), cloth); l.rect(a + 1.5, y - h * .7, a + 7, y - h * .47, tint(cloth, 1.12)); 
    for i, t in enumerate(sign): text(l, x + (i - (len(sign) - 1) / 2) * w * .86 / n * (2 if len(sign) < 4 else 1), y - h * .585, t, w * .075, ink)
    l.rect(x - w * .43, y - h * .73, x + w * .43, y - h * .7, tint(WOOD, .6))
    for s in (-1, 1): lantern(l, x + s * w * .5, y - h * .6, w * .038)
    l.onto(im); glow(im, [(x - w * .25, y - h * .5), (x + w * .25, y - h * .5)], (70, 44, 16), w * .14, 110); return im


def hokage_tower():
    im = leaf(296, .98, 450)
    l = Layer()
    for x, w, h in ((330, 92, 92), (570, 92, 92)): house(l, x, 314, w, h, (206, 88, 62), (150, 52, 42), "drum", 6, 2, False)
    house(l, 450, 324, 190, 116, (214, 92, 64), (158, 56, 44), "drum", 9, 2); house(l, 450, 206, 142, 44, (222, 104, 74), (158, 56, 44), "cone", 8, 1, False)
    for x in (398, 502): l.poly([(x - 5, 164), (x + 5, 164), (x + (x - 450) * .22, 118)], (238, 214, 160))
    text(l, 450, 244, "火", 30, (178, 40, 30), (246, 234, 206)); l.onto(im)
    on(im, lambda l: [tree(l, x, 336, 62) for x in (150, 214, 690, 756)]); return im


def academy():
    im = leaf(292, .5, 640); l = Layer()
    house(l, 540, 318, 330, 74, (222, 190, 138), (190, 96, 60), "gable", 11, 2, False); house(l, 540, 236, 116, 48, (226, 198, 150), (190, 96, 60), "cone", 4, 1, False); text(l, 540, 262, "忍", 22, (176, 44, 34), (248, 238, 212)); l.rect(516, 288, 564, 318, (92, 62, 48))
    l.onto(im); l = Layer(); tree(l, 190, 356, 230, (92, 134, 66))
    l.line([(214, 214), (266, 216)], (98, 72, 52), 8)
    for x in (238, 258): l.line([(x, 216), (x, 324)], (190, 160, 110), 1.8)
    l.rect(233, 322, 263, 327, (150, 104, 66))
    for x in (760, 806, 852): l.rect(x - 2, 316, x + 2, 354, BROWN); [l.oval(x, 316, q, q, k) for q, k in ((15, (246, 238, 220)), (10, (196, 58, 44)), (5, (246, 238, 220)))]
    l.onto(im); return im


def hospital():
    im = leaf(290, .45, 200); l = Layer(); w = (238, 240, 236)
    for x, h in ((262, 92), (638, 92)): house(l, x, 326, 190, h, w, (190, 198, 200), "flat", 8, 3, False)
    house(l, 450, 330, 210, 138, (246, 247, 244), (186, 196, 200), "flat", 8, 4)
    for x in (230, 300, 610, 676): l.rect(x - 14, 206, x + 14, 228, (176, 186, 188)); l.oval(x, 206, 14, 4, (212, 220, 220)); l.line([(x - 9, 228), (x - 9, 234)], SLATE, 2); l.line([(x + 9, 228), (x + 9, 234)], SLATE, 2)
    text(l, 450, 216, "医", 24, (190, 44, 40), (252, 250, 244)); l.onto(im); on(im, lambda l: [tree(l, x, 344, 58) for x in (110, 344, 560, 790)]); return im


def ichiraku():
    im = leaf(300, 0)
    def wares(l, x, y, w, h):
        l.rect(x - w * .45, y - h * .3, x + w * .45, y - h * .22, (186, 134, 86)); l.rect(x - w * .45, y - h * .22, x + w * .45, y, (128, 86, 58))
        for i in range(4): u = x - w * .3 + i * w * .2; l.oval(u, y + 2, 12, 4, (170, 120, 78)); l.rect(u - 2, y + 2, u + 2, y + 34, (96, 66, 46)); l.poly([(u - 12, y - h * .37), (u + 12, y - h * .37), (u + 7, y - h * .3), (u - 7, y - h * .3)], (208, 70, 50)); l.oval(u, y - h * .37, 12, 3, (244, 214, 140))
    return shop(im, 450, 340, 330, (206, 178, 136), (128, 86, 66), (246, 242, 230), "一楽", wares, (184, 44, 34))


def gate(k, side):
    def go():
        im = leaf(300, .42 if side == 0 else .3, 450 + side * 250, c=(206, 186, 146)); l = Layer()
        wall = (214, 198, 166)
        l.poly([(-5, 340), (300, 322), (300, 170), (-5, 130)], wall); l.poly([(W + 5, 340), (600, 322), (600, 170), (W + 5, 130)], tint(wall, .84))
        for i in range(1, 6): t = i / 6; l.line([(-5, 130 + 210 * t), (300, 170 + 152 * t)], tint(wall, .82), 1.2); l.line([(W + 5, 130 + 210 * t), (600, 170 + 152 * t)], tint(wall, .7), 1.2)
        for x in (310, 590): l.rect(x - 17, 128, x + 17, 330, (176, 72, 52)); l.rect(x - 17, 128, x - 8, 330, (212, 100, 74))
        l.poly([(326, 146), (368, 162), (368, 312), (326, 328)], (86, 132, 96)); l.poly([(574, 146), (532, 162), (532, 312), (574, 328)], (70, 112, 82)); text(l, 347, 232, "あ", 34, (196, 48, 40)); text(l, 553, 232, "ん", 34, (184, 42, 36))
        l.rect(286, 120, 614, 146, (190, 80, 58)); roof(l, 450, 124, 330, 40, (96, 128, 96)); text(l, 450, 134, k, 22, (250, 238, 206))
        house(l, 700, 352, 78, 42, CREAM, GREEN, "gable", 2, 1); l.onto(im); return im
    return go


def compound(crest, wall, cap, main, top, trees=LEAF, extra=None, c=(198, 186, 152)):
    im = leaf(282, 0, houses=False, c=c, path=(224, 212, 178)); l = Layer()
    house(l, 220, 292, 150, 44, main, top, "gable", 6, 1, False); house(l, 690, 292, 160, 44, main, top, "gable", 6, 1, False); house(l, 450, 296, 220, 60, main, top, "gable", 8, 1, False); house(l, 450, 236, 120, 26, main, top, "gable", 5, 1, False)
    for x in (90, 330, 580, 812): tree(l, x, 304, R(66, 92), trees)
    fence(l, -5, 372, 340, 38, wall, cap); fence(l, 528, W + 5, 340, 38, wall, cap); gateway(l, 450, 344, 150, 92, tint(WOOD, .8), cap)
    if crest: crest(l)
    l.onto(im)
    if extra: on(im, extra)
    return im


hyuga = lambda: compound(None, (244, 242, 234), (96, 100, 112), (240, 236, 222), (92, 98, 114), extra=lambda l: [l.line([(x, 352 + k * 7), (x + 250, 352 + k * 7)], (232, 226, 206), 1.4) for x in (30, 620) for k in range(6)] + [rocks(l, 3, a, a + 90, 372, 388, 8, 17) for a in (90, 700)])


def uchiha():
    def fan(l):
        for x in (190, 710):
            l.rect(x - 2.4, 320, x + 2.4, 336, (246, 240, 226)); l.oval(x, 313, 12, 12, (246, 240, 226)); l.d.pieslice([(x - 12) * S, 301 * S, (x + 12) * S, 325 * S], 180, 360, fill=(204, 46, 38, 255))
    return compound(fan, (206, 200, 190), (58, 62, 82), (214, 200, 178), (62, 68, 92))


def inuzuka():
    im = meadow(262); l = Layer()
    for x, w in ((170, 120), (330, 96), (720, 130)): house(l, x, 292, w, 44, (206, 178, 138), (150, 92, 64), "gable", 4)
    for x in (470, 520, 570): house(l, x, 300, 32, 20, WOOD, RED, "gable", 0, 1, False); l.oval(x, 294, 7, 8, (40, 30, 28))
    l.onto(im); water(im, 324, 366, (94, 150, 172), (150, 144, 100))
    on(im, lambda l: (beast(l, 420, 316, 24, 1, (236, 232, 222), "dog"), beast(l, 634, 318, 27, -1, (146, 108, 78), "dog"), beast(l, 250, 392, 38, 1, (92, 84, 82), "dog"), beast(l, 700, 394, 34, -1, (226, 214, 194), "dog"))); return im


def akimichi():
    return compound(lambda l: text(l, 450, 282, "食", 15, (246, 236, 210)), (226, 204, 164), (150, 74, 56), (226, 196, 150), (184, 84, 60), extra=lambda l: [(l.oval(x, 372, 24, 16, (70, 66, 70)), l.oval(x, 360, 24, 6, (110, 104, 104)), l.oval(x, 360, 20, 4, (238, 224, 184)), [l.oval(x + R(-9, 9), 344 - k * 9, 6 + k, 5 + k, (255, 255, 255), 70) for k in range(5)]) for x in (160, 740)])


nara = lambda: compound(None, (196, 178, 146), (86, 104, 82), (206, 186, 150), (90, 112, 88), DARK, lambda l: (beast(l, 170, 384, 38, 1), beast(l, 735, 388, 42, -1), beast(l, 650, 372, 26, 1, (170, 122, 80))), (150, 164, 104))
yamanaka = lambda: compound(None, (232, 220, 196), (112, 88, 128), (232, 216, 186), (124, 98, 142), extra=lambda l: [flowers(l, 420, a, b, 348, 398, [(240, 120, 150), (250, 214, 96), (168, 120, 206), (248, 246, 240), (232, 84, 74)], 4) for a, b in ((0, 330), (570, W))])


def aburame():
    im = meadow(256, (100, 132, 74)); l = Layer()
    for x, w in ((250, 130), (450, 180), (660, 120)): house(l, x, 290, w, 50, (184, 176, 150), (82, 98, 86), "gable", 5)
    l.onto(im); water(im, 326, 362, (88, 134, 142), (124, 124, 84)); l = Layer()
    for x in (50, 130, 350, 560, 770, 860): tree(l, x, 306 + R(-4, 4), R(110, 150), (66, 100, 56))
    for x in (40, 300, 620, 850): bush(l, x, 398, 26, (64, 98, 54))
    for _ in range(90): x, y = R(60, 840), R(170, 320); l.oval(x, y, 1.3, 1, (28, 28, 34))
    l.onto(im); return im


def monument(who="1234"):
    im = sky((104, 158, 206), (166, 204, 224), (228, 232, 214)); clouds(im, 7, 44); faces(im, 450, 312, 2.1 * 4 / max(4, len(who)), who=who); l = Layer()
    x = -10
    while x < W + 20: w, h = R(40, 66), R(28, 58); house(l, x, 356, w, h, random.choice(KW), random.choice(KR), random.choice(("gable", "flat", "cone", "drum")), 3, 1 + (h > 44), False); x += w * 1.12
    l.onto(im); ground(im, 352, (196, 178, 136)); on(im, lambda l: [tree(l, x, 392, 62) for x in (60, 170, 330, 560, 720, 850)]); return im


def hot_springs():
    im = leaf(270, .4, 720, houses=False); l = Layer(); house(l, 270, 312, 330, 72, (190, 146, 104), (96, 112, 104), "gable", 9, 1); house(l, 270, 236, 150, 28, (198, 154, 112), (96, 112, 104), "gable", 5, 1, False); text(l, 270, 288, "ゆ", 26, (250, 246, 232), (60, 92, 136)); bamboo_fence(l, 440, W + 5, 312, 74); l.onto(im)
    water(im, 328, 392, (120, 192, 196), (138, 132, 122)); on(im, lambda l: (rocks(l, 34, 0, W, 326, 336, 10, 24), rocks(l, 22, 0, W, 398, 404, 14, 30)))
    on(im, lambda l: [l.oval(x := R(0, W), y := R(250, 360), R(20, 60), R(10, 24), (255, 255, 255), 46) for _ in range(46)], 7); return im


def stadium():
    im = leaf(230, .5, 450); l = Layer(); wall = (212, 188, 146)
    l.oval(450, 290, 430, 130, tint(wall, .7)); 
    for k in range(6): l.oval(450, 292 + k * 5, 410 - k * 24, 116 - k * 9, tint(wall, 1.08 - (k % 2) * .16))
    random_ = random.Random(3)
    for k in range(5):
        for i in range(170): a = random_.uniform(math.pi, math.tau); l.oval(450 + (398 - k * 24) * math.cos(a), 289 + k * 5 + (111 - k * 9) * math.sin(a), 2, 2.6, random_.choice([RED, BLUE, (240, 232, 214), (70, 60, 60), GREEN]))
    l.oval(450, 326, 282, 64, tint(wall, .6)); l.oval(450, 334, 276, 60, (206, 176, 126)); house(l, 450, 212, 130, 34, (196, 80, 58), (140, 50, 42), "gable", 5, 1, False)
    for _ in range(9): tree(l, R(230, 350), R(306, 336), R(44, 62), DARK)
    l.onto(im); return im


def market():
    im = leaf(296, .62); l = Layer()
    for s in (-1, 1):
        for x, w, h, c, r in ((100, 130, 104, (216, 178, 132), RED), (232, 104, 84, (206, 196, 168), BLUE), (330, 78, 62, (222, 190, 146), GREEN)): house(l, 450 + s * (450 - x), 330 - (x - 100) * .09, w, h, c, r, "gable" if x != 232 else "flat", 4, 2)
        for x, w in ((60, 74), (160, 62), (244, 50)):
            u, y = 450 + s * (450 - x), 372 - x * .12; l.rect(u - w / 2, y - 22, u + w / 2, y, WOOD); l.poly([(u - w * .6, y - 40), (u + w * .6, y - 40), (u + w * .5, y - 58), (u - w * .5, y - 58)], (236, 228, 206))
            for i in range(0, 6, 2): l.poly([(u - w * .6 + w * .2 * i, y - 40), (u - w * .4 + w * .2 * i, y - 40), (u - w * .33 + w * .167 * i, y - 58), (u - w * .5 + w * .167 * i, y - 58)], (204, 70, 52))
            for _ in range(16): l.oval(u + R(-w * .45, w * .45), y - 23 + R(-3, 2), 3.4, 3.4, random.choice([(222, 82, 54), (242, 184, 70), (122, 164, 70), (232, 130, 60)]))
    l.onto(im); return im


def flower_shop():
    im = leaf(300, 0); l = Layer(); wall = (244, 212, 116); l.oval(450, 340, 250, 12, (30, 26, 24), 80)
    l.rect(220, 176, 680, 336, wall); l.rect(220, 318, 680, 336, (206, 164, 84)); roof(l, 450, 180, 460, 46, (206, 92, 58)); [l.line([(450 + u * 520, 178), (450 + u * 420, 136)], (170, 70, 46), 1.6) for u in [q / 22 - .5 for q in range(23)]]
    l.oval(450, 236, 44, 44, (92, 70, 84)); l.rect(406, 236, 494, 336, (92, 70, 84)); l.oval(450, 238, 36, 38, (58, 46, 62)); l.rect(414, 238, 486, 336, (58, 46, 62))
    for x in (300, 600): l.rect(x - 52, 212, x + 52, 268, (140, 88, 58)); l.rect(x - 47, 217, x + 47, 263, (150, 190, 200)); l.line([(x, 217), (x, 263)], (140, 88, 58), 3); l.line([(x - 40, 258), (x - 8, 222)], (206, 228, 230), 3, 150)
    l.rect(520, 112, 664, 160, (170, 74, 104)); l.rect(524, 116, 660, 156, (246, 178, 200)); text(l, 552, 136, "花", 32, (190, 44, 70)); text(l, 616, 136, "やまなか", 17, (120, 40, 70)); l.onto(im)
    def pots(l):
        for i in range(16):
            x = 236 + i * 28.5
            if 400 < x < 500: continue
            y = 344 + (i % 2) * 14; flowers(l, 34, x - 14, x + 14, y - 32, y - 10, [[(240, 110, 140), (250, 190, 200)], [(250, 214, 86)], [(168, 120, 210), (210, 180, 236)], [(250, 248, 240)], [(228, 70, 62)]][i % 5], 4); l.poly([(x - 11, y - 10), (x + 11, y - 10), (x + 8, y + 8), (x - 8, y + 8)], (182, 104, 70))
    on(im, pots); return im


def big_hall(sign, wall, top, kind="gable", ring=(250, 240, 214), ink=(120, 40, 32), rock=.45, at=720, extra=None, rows=2, w=330):
    im = leaf(290, rock, at); l = Layer()
    for s in (-1, 1): house(l, 450 + s * w * .58, 326, w * .44, 66, wall, top, kind, 4, rows, False)
    house(l, 450, 332, w * .82, 104, tint(wall, 1.05), top, kind, 8, rows); text(l, 450, 300 - 74, sign, 23, ink, ring)
    for x in (110, 176, 724, 790): tree(l, x, 344, R(58, 74))
    if extra: extra(l)
    l.onto(im); return im


library = lambda: big_hall("本", (224, 204, 168), (92, 120, 112))
research = lambda: big_hall("研", (206, 216, 216), (110, 130, 146), "flat", rows=3, extra=lambda l: [(l.rect(x - 9, 180, x + 9, 222, (170, 180, 184)), l.oval(x, 180, 9, 3, (214, 222, 222))) for x in (380, 520)])
police = lambda: big_hall("警", (196, 190, 186), (62, 70, 98), "gable", ink=(40, 52, 96), rock=0, extra=lambda l: (fence(l, -5, 330, 366, 24, (206, 200, 190), (62, 70, 98)), fence(l, 570, W + 5, 366, 24, (206, 200, 190), (62, 70, 98))))
standby = lambda: big_hall("上", (222, 198, 154), (112, 140, 104), "drum", ring=(74, 132, 78), ink=(250, 246, 226), rock=.6, at=250, w=290, extra=lambda l: (l.rect(414, 252, 486, 270, (112, 74, 48)), [l.rect(422 + 16 * i, 257, 432 + 16 * i, 265, (238, 224, 190)) for i in range(4)]) and [(l.rect(x - 24, 356, x + 24, 361, WOOD), l.rect(x - 20, 361, x - 16, 372, BROWN), l.rect(x + 16, 361, x + 20, 372, BROWN)) for x in (290, 610)])


def archive():
    im = sky((104, 158, 206), (166, 204, 224)); l = Layer(); c = (172, 138, 102); l.rect(-5, -5, W + 5, H, c)
    for _ in range(900): x, y = R(0, W), R(-10, 330); l.line([(x, y), (x + R(-7, 7), y + R(12, 70))], tint(c, R(.7, 1.2)), R(.8, 3), 130)
    l.poly([(300, 340), (316, 120), (450, 84), (584, 120), (600, 340)], tint(c, .62)); l.rect(338, 146, 562, 340, (44, 34, 32))
    for r in range(4):
        y = 184 + r * 40; l.rect(338, y, 562, y + 5, (120, 82, 56))
        for x in range(342, 556, 9): h = R(18, 30); k = random.choice([(206, 184, 140), (160, 70, 52), (84, 108, 96), (92, 96, 130), (226, 212, 176)]); l.rect(x, y - h, x + 7, y, k); l.rect(x, y - h, x + 2, y, tint(k, 1.25))
    for x in (330, 562): l.rect(x - 8, 130, x + 10, 344, (150, 74, 54))
    roof(l, 450, 138, 270, 30, SLATE); text(l, 450, 122, "書", 20, (250, 238, 206)); l.onto(im); ground(im, 336, (168, 142, 108), (196, 172, 134), w=60)
    on(im, lambda l: [lantern(l, x, 190, 11, (240, 160, 70)) for x in (300, 600)]); glow(im, [(300, 190), (600, 190)], (120, 72, 24), 50, 130); return im


def zoo():
    im = meadow(262, (132, 158, 86), (222, 204, 164)); l = Layer()
    for x in (150, 740): house(l, x, 288, 130, 40, CREAM, GREEN, "gable", 4, 1, False)
    beast(l, 250, 322, 30); beast(l, 330, 316, 24, -1); beast(l, 640, 322, 40, 1, (118, 100, 84), "dog"); beast(l, 780, 324, 32, -1, (214, 172, 104))
    for x in range(-4, W, 13):
        if abs(x - 450) > 76: l.rect(x, 306, x + 3, 350, (92, 96, 92)); 
    for y in (310, 344): l.rect(-5, y, 374, y + 3, (110, 114, 108)); l.rect(526, y, W + 5, y + 3, (110, 114, 108))
    gateway(l, 450, 354, 150, 106, (92, 132, 92), RED); text(l, 450, 272, "動物園", 15, (250, 240, 210)); l.onto(im); return im


def fire_plaza():
    im = leaf(286, .7); l = Layer(); house(l, 450, 296, 90, 60, (214, 92, 64), (158, 56, 44), "cone", 5, 1, False)
    for s in (-1, 1):
        for x, w, h, c, r, k in ((74, 140, 142, (220, 186, 140), RED, "gable"), (206, 112, 112, (198, 206, 196), BLUE, "flat"), (310, 86, 84, (226, 200, 158), (190, 120, 66), "gable")):
            u = 450 + s * (450 - x); house(l, u, 338 - x * .1, w, h, c, r, k, 4, 3); lantern(l, u - w * .4, 296 - x * .1, 7); lantern(l, u + w * .4, 296 - x * .1, 7); l.rect(u + w * .22, 338 - x * .1 - h * .84, u + w * .34, 338 - x * .1 - h * .4, random.choice([(196, 58, 44), (60, 92, 136)]))
    l.oval(450, 362, 92, 20, (178, 168, 150)); l.oval(450, 358, 84, 17, (108, 168, 188)); l.rect(444, 326, 456, 358, (190, 180, 162)); l.oval(450, 326, 26, 6, (204, 196, 178)); l.oval(450, 324, 21, 4, (132, 190, 206)); l.onto(im); return im


def dango():
    im = leaf(300, 0)
    def wares(l, x, y, w, h):
        l.rect(x - w * .44, y - h * .3, x + w * .44, y, (168, 118, 78)); l.rect(x - w * .44, y - h * .32, x + w * .44, y - h * .28, (206, 160, 110))
        for i in range(12):
            u = x - w * .38 + i * w * .069; l.line([(u, y - h * .28), (u, y - h * .46)], (226, 200, 150), 1.4)
            for k, c in enumerate(((236, 150, 160), (250, 244, 226), (150, 180, 100))): l.oval(u, y - h * (.33 + .045 * k), 4.6, 4.3, c)
    shop(im, 450, 336, 320, (238, 214, 160), (92, 134, 84), (62, 82, 132), "だんご", wares)
    on(im, lambda l: [(l.rect(x - 44, 362, x + 44, 368, (190, 60, 48)), l.rect(x - 38, 368, x - 34, 386, BROWN), l.rect(x + 34, 368, x + 38, 386, BROWN), l.line([(x, 368), (x, 276)], BROWN, 3), l.poly([(x - 56, 292), (x + 56, 292), (x, 262)], (206, 62, 48)), l.poly([(x, 292), (x + 56, 292), (x, 262)], (166, 46, 38))) for x in (180, 720)]); return im


def cemetery():
    im = meadow(256, (122, 146, 88), (206, 198, 170)); l = Layer()
    for r in range(4):
        y, s = 280 + r * r * 9 + r * 14, .62 + r * .26
        for i in range(-9, 10):
            x = 450 + i * 62 * s
            if abs(x - 450) > 60 * s + 24: l.rect(x - 10 * s, y - 5 * s, x + 10 * s, y, (128, 128, 122)); l.rect(x - 6 * s, y - 27 * s, x + 6 * s, y - 4 * s, (176, 176, 168)); l.rect(x + 2 * s, y - 27 * s, x + 6 * s, y - 4 * s, (142, 142, 136))
    l.rect(400, 330, 500, 344, (140, 138, 130)); l.rect(414, 318, 486, 331, (164, 162, 152))
    l.poly([(450, 196), (470, 232), (486, 222), (492, 270), (476, 306), (450, 319), (424, 306), (408, 270), (416, 240), (430, 252)], (150, 92, 66)); l.poly([(452, 226), (466, 256), (478, 254), (474, 290), (452, 312), (430, 296), (424, 268), (438, 276)], (196, 126, 82)); l.poly([(451, 262), (462, 284), (454, 306), (440, 296), (440, 282)], (232, 176, 118)); l.onto(im); return im


def intelligence():
    im = sky((30, 38, 66), (62, 76, 112), (128, 132, 146)); land(im, 190, 24, 71, (52, 64, 86)); woods(im, 262, (42, 62, 62), 30, 60); ground(im, 280, (92, 92, 100), (124, 122, 124)); l = Layer(); c = (112, 118, 132)
    for x, w, h in ((292, 130, 86), (608, 130, 86)): house(l, x, 326, w, h, c, (62, 68, 86), "flat", 6, 2, False, .3)
    house(l, 450, 332, 196, 150, tint(c, 1.08), (62, 68, 86), "drum", 9, 4, True, .36)
    for x in (410, 450, 500): l.line([(x, 182), (x, 120)], (150, 156, 166), 2.2); [l.line([(x - q, 128 + k * 11), (x + q, 128 + k * 11)], (150, 156, 166), 1.4) for k, q in enumerate((5, 9, 13))]
    text(l, 450, 208, "秘", 20, (70, 60, 90), (222, 216, 200)); fence(l, -5, 370, 362, 32, (120, 124, 134), (58, 64, 82)); fence(l, 530, W + 5, 362, 32, (120, 124, 134), (58, 64, 82)); l.onto(im); glow(im, [(450, 318), (292, 300), (608, 300)], (70, 50, 18), 40, 110); return im


def weaponry():
    im = leaf(300, 0)
    def wares(l, x, y, w, h):
        steel = (196, 204, 212)
        for i in range(11): u = x - w * .39 + i * w * .078; l.poly([(u, y - h * .4), (u + 4, y - h * .3), (u, y - h * .16), (u - 4, y - h * .3)], steel); l.poly([(u, y - h * .4), (u + 4, y - h * .3), (u, y - h * .16)], tint(steel, .72)); l.line([(u, y - h * .16), (u, y - h * .08)], (60, 48, 44), 2.6); l.oval(u, y - h * .06, 2.6, 2.6, steel)
    shop(im, 450, 336, 320, (190, 172, 146), (72, 78, 94), (92, 44, 42), "武具", wares)
    def rack(l):
        for s in (-1, 1):
            x = 450 + s * 234; l.rect(x - 46, 340, x + 46, 345, BROWN); l.rect(x - 46, 306, x + 46, 310, BROWN)
            for i in range(5): u = x - 36 + i * 18; l.line([(u, 372), (u, 262)], (150, 108, 72), 3); l.poly([(u - 4, 264), (u + 4, 264), (u, 236)], (204, 212, 218))
    on(im, rack); return im


def supplies():
    im = leaf(300, 0)
    def wares(l, x, y, w, h):
        for i in range(8): u = x - w * .38 + i * w * .108; c = random.choice([(122, 134, 84), (166, 116, 72), (92, 112, 132), (176, 82, 60)]); l.rect(u - 11, y - h * .3, u + 11, y - 4, c); l.rect(u - 11, y - h * .3, u + 11, y - h * .22, tint(c, .7)); l.oval(u, y - h * .33, 13, 6, tint(c, 1.2))
    shop(im, 450, 336, 320, (216, 196, 158), (96, 124, 92), (74, 106, 134), "旅用品", wares)
    def crates(l):
        for x, y, q in ((214, 368, 46), (250, 372, 36), (232, 326, 34), (690, 370, 48), (738, 372, 34)): l.rect(x - q / 2, y - q, x + q / 2, y, (178, 134, 88)); l.line([(x - q / 2, y - q), (x + q / 2, y)], (122, 86, 58), 3); l.line([(x - q / 2, y), (x + q / 2, y - q)], (122, 86, 58), 3); l.rect(x - q / 2, y - q, x + q / 2, y - q + 4, (206, 164, 112))
    on(im, crates); return im


def lake_park():
    im = meadow(250, (126, 160, 82)); water(im, 270, 366, (92, 152, 180), (170, 160, 112)); l = Layer()
    for x, y, q in ((190, 300, 60), (430, 292, 42), (640, 318, 76), (330, 340, 54), (810, 292, 40)): l.oval(x, y + 3, q * 1.05, q * .2, (170, 160, 112)); l.oval(x, y, q, q * .17, (128, 162, 84)); [tree(l, x + k * q * .5, y, R(44, 64)) for k in (-.8, .1, .9)]
    for x in (70, 160, 760, 850): tree(l, x, 396, R(90, 110))
    l.onto(im); return im


def river_park():
    im = meadow(254, (130, 162, 84)); water(im, 284, 352, (94, 154, 178), (170, 160, 112)); l = Layer(); l.oval(450, 322, 150, 25, (170, 160, 112)); l.oval(450, 318, 144, 22, (130, 164, 84)); [tree(l, x, 318, R(70, 92)) for x in (360, 420, 540)]; house(l, 482, 318, 46, 30, (206, 172, 124), RED, "cone", 0, 1, False)
    l.line([(196 + i * 6, 286 - 14 * math.sin(math.pi * i / 20) + i * 1.4) for i in range(21)], (178, 74, 54), 7); l.line([(196 + i * 6, 272 - 14 * math.sin(math.pi * i / 20) + i * 1.4) for i in range(21)], (206, 96, 70), 2.6)
    for i in range(0, 21, 4): l.line([(196 + i * 6, 286 - 14 * math.sin(math.pi * i / 20) + i * 1.4), (196 + i * 6, 272 - 14 * math.sin(math.pi * i / 20) + i * 1.4)], (206, 96, 70), 2)
    beast(l, 700, 382, 34, -1, (228, 220, 204), "dog"); beast(l, 150, 386, 30, 1, (150, 110, 76), "dog"); l.onto(im); return im


def ground3():
    im = meadow(256, (126, 160, 82)); water(im, 270, 304, (94, 154, 178), (170, 160, 112)); l = Layer()
    for x in (370, 450, 530): l.oval(x + 16, 374, 24, 5, (40, 50, 30), 80); l.rect(x - 9, 296, x + 9, 374, (164, 122, 82)); l.rect(x + 3, 296, x + 9, 374, (124, 88, 60)); l.oval(x, 296, 9, 3, (212, 176, 128)); [l.line([(x - 9, v), (x + 9, v)], (112, 80, 56), 1) for v in (318, 340, 356)]
    l.poly([(716, 340), (720, 306), (738, 288), (756, 306), (760, 340)], (74, 96, 122)); l.poly([(738, 288), (756, 306), (760, 340), (744, 340)], (52, 70, 94)); l.rect(700, 340, 776, 348, STONE); tree(l, 110, 372, 130); tree(l, 850, 384, 110); l.onto(im); return im


def ground7():
    im = meadow(260, (136, 166, 88), pines=True); water(im, 350, 386, (94, 154, 178), (170, 160, 112)); l = Layer()
    for x in (250, 380, 520, 650):  # straw targets; the three stumps stand at Training Ground 3
        l.oval(x, 342, 26, 5, (40, 56, 34), 90); [l.line([(x + s * 4, 284), (x + s * 20, 342)], (122, 88, 60), 4) for s in (-1, 1)]; l.oval(x, 288, 25, 25, (176, 142, 86)); [l.oval(x, 288, r, r, c) for r, c in ((22, (226, 200, 142)), (15, (244, 236, 214)), (9, (196, 62, 48)), (3, (244, 236, 214)))]
    flowers(l, 150, 0, W, 276, 344, [(250, 246, 226), (246, 214, 96)], 2); l.onto(im); return im


def nara_forest():
    im = sky((150, 184, 150), (206, 220, 160)); l = Layer(); l.rect(-5, 250, W + 5, H, (104, 136, 74)); l.onto(im)
    for n, (c, y, lo, hi) in enumerate((((120, 146, 112), 262, 8, 14), ((92, 112, 84), 284, 13, 22), ((62, 74, 58), 318, 22, 36))):
        l = Layer()
        for i in range(20 - n * 5): x = (i + R(.1, .9)) * W / (20 - n * 5); w = R(lo, hi); l.poly([(x - w * .4, -5), (x + w * .4, -5), (x + w * .5, y - 6), (x + w, y + 4), (x - w, y + 4), (x - w * .5, y - 6)], c); l.rect(x - w * .4, 0, x - w * .1, y - 6, tint(c, 1.2))
        for _ in range(110): l.oval(R(-20, W), R(-20, 60 - n * 8), R(16, 34), R(10, 20), tint((84, 122, 66), R(.7, 1.25) - n * .12))
        for _ in range(60): bush(l, R(0, W), y + 6, 10 + n * 4, tint((96, 132, 68), 1 - n * .14))
        l.onto(im); haze(im, y - 40, 60, (214, 226, 160), 110 - 40 * n)
    on(im, lambda l: (beast(l, 420, 344, 46, 1), beast(l, 590, 336, 34, -1, (170, 122, 80)), beast(l, 250, 326, 26, 1, (160, 114, 76)))); return im


# ---- the other great villages ----

SANDY = (224, 184, 130)


def suna(y=292, rock=True):
    im = sky((120, 170, 204), (222, 214, 182), (244, 214, 156)); l = Layer(); c = (206, 150, 100)
    if rock:
        for s, k in ((-1, 1), (1, .84)): l.poly([(450 + s * 470, 60), (450 + s * 300, 84), (450 + s * 230, 130), (450 + s * 180, 250), (450 + s * 470, 260)], tint(c, k)); [l.line([(450 + s * (470 - q * 1.2), 84 + q), (450 + s * (240 - q * .25), 104 + q)], tint(c, .84 * k), 2.4, 170) for q in range(10, 150, 17)]
    l.onto(im); haze(im, 220, 40, (246, 218, 166), 130); l = Layer()
    for y0, s in ((y - 22, .7), (y - 6, 1)):
        x = R(-20, 10)
        while x < W + 30: w, h = R(32, 58) * s, R(26, 60) * s; house(l, x, y0 + 8, w, h, tint(SANDY, R(.9, 1.1)), tint((222, 192, 144), R(.85, 1.05)), random.choice(("dome", "dome", "flat", "drum")), 3, 1 + (h > 42), False); x += w * R(1.05, 1.6)
    l.onto(im); haze(im, y - 26, 36, (244, 216, 164), 100); ground(im, y, (226, 190, 136), (238, 208, 158)); return im


def ball(l, x, y, rx, ry, c, k=22):
    """A round adobe building, lit from the left."""
    for i in range(k): t = i / k; l.oval(x - rx * .26 * t, y - ry * .2 * t, rx * (1 - t * .86), ry * (1 - t * .86), tint(c, .74 + .4 * t))


def holes(l, x, y, w, n, r=4, c=(92, 62, 40)):
    """A rim with a row of round openings, bent to the wall."""
    p = [(x + w * math.sin(a), y + w * .07 * math.cos(a)) for a in [(-.5 + i / 20) * math.pi for i in range(21)]]; l.line(p, (236, 188, 116), r * 3.4); l.line([(a, b + r * 1.8) for a, b in p], (150, 100, 56), 1.6)
    for i in range(n): a = ((i + .5) / n - .5) * 2.7; l.oval(x + w * math.sin(a), y + w * .07 * math.cos(a), r * max(.3, math.cos(a)), r, c)


def adobe_tower(l, x, y, w, h, c):
    for i in range(18): t = i / 18; l.rect(x - w + 2 * w * t, y - h, x + w, y, tint(c, 1.12 - .5 * t ** 1.4))
    l.oval(x, y - h, w, w * .5, tint(c, 1.05)); l.oval(x, y - h - w * .42, w * .34, w * .26, tint(c, .94)); [holes(l, x, y - h * q, w, 7, 3.4) for q in (.94, .6, .26)]


def kazekage():
    im = suna(); l = Layer(); c = (222, 160, 82)
    adobe_tower(l, 180, 366, 66, 200, tint(c, .9)); adobe_tower(l, 730, 366, 74, 230, tint(c, .86)); l.oval(450, 352, 214, 26, (60, 40, 26), 80); l.rect(262, 322, 638, 350, tint(c, .84)); l.oval(450, 350, 188, 20, tint(c, .78)); l.oval(450, 322, 188, 22, tint(c, 1.08))
    ball(l, 450, 226, 142, 116, c); l.oval(450, 128, 74, 15, tint(c, .78)); l.oval(450, 123, 72, 14, tint(c, 1.14)); [l.oval(x, 112, 12, 9, tint(c, .98)) for x in (424, 474)]; holes(l, 450, 146, 86, 11, 3.4)
    for x, y, w in ((352, 176, 30), (548, 176, 30), (336, 262, 28), (566, 262, 28)): l.rect(x - w, y - 6, x + w, y + 6, (240, 196, 124)); [l.oval(x - w + 8 + k * (2 * w - 16) / 3, y, 4.4, 3.6, (92, 62, 40)) for k in range(4)]
    l.oval(450, 230, 60, 60, (168, 112, 58)); l.oval(450, 230, 55, 55, (244, 208, 142)); l.oval(450, 230, 49, 49, (206, 170, 112)); text(l, 450, 229, "風", 66, (96, 42, 26)); l.rect(434, 316, 466, 340, (84, 54, 38)); l.onto(im); return im


def suna_hospital():
    im = suna(); l = Layer(); c = (222, 156, 86); l.oval(450, 350, 220, 22, (60, 40, 26), 80)
    adobe_tower(l, 294, 346, 56, 88, tint(c, .92)); adobe_tower(l, 626, 350, 44, 54, tint(c, .84)); [ball(l, x, 88, 25, 24, c, 14) for x in (412, 490)]
    for y, w, h in ((352, 160, 88), (268, 128, 78), (194, 108, 62)):
        for i in range(24): t = i / 24; l.rect(450 - w + 2 * w * t, y - h, 450 + w, y - 8, tint(c, 1.14 - .5 * t ** 1.4))
        l.oval(450, y - 8, w, w * .1, tint(c, .8)); l.oval(450, y - h, w, w * .13, tint(c, 1.12))
    [l.d.pieslice([(450 - 108 * k) * S, (134 - 48 * k) * S, (450 + 108 * k - 20 * (1 - k)) * S, (134 + 48 * k) * S], 180, 360, fill=tint(c, .9 + .3 * (1 - k)) + (255,)) for k in [1 - q / 18 for q in range(14)]]
    holes(l, 450, 138, 108, 13, 4); holes(l, 450, 212, 124, 14, 4); holes(l, 450, 288, 156, 16, 4.4); l.rect(432, 318, 468, 352, (84, 54, 38))
    l.oval(450, 172, 36, 36, (170, 112, 62)); l.oval(450, 172, 32, 32, (252, 248, 238)); text(l, 450, 171, "医", 40, (186, 44, 52)); l.onto(im); return im


def greenhouse():
    im = suna(); l = Layer(); g = (176, 222, 214)
    l.poly([(250, 338), (250, 240), (450, 176), (650, 240), (650, 338)], tint(g, .82))
    for _ in range(150): x = R(262, 638); y = R(256, 336); l.oval(x, y, R(6, 16), R(5, 11), tint(random.choice([(92, 146, 76), (70, 122, 66), (128, 168, 84)]), R(.8, 1.2)))
    flowers(l, 90, 262, 638, 262, 330, [(228, 90, 110), (250, 214, 96), (180, 130, 210)], 4); l.poly([(250, 338), (250, 240), (450, 176), (650, 240), (650, 338)], (220, 246, 240), 70); f = (238, 244, 238)
    for i in range(11): x = 250 + i * 40; t = 1 - abs(x - 450) / 200; l.line([(x, 338), (x, 240 - 64 * t)], f, 2.4)
    for y in (240, 272, 305, 338): l.line([(250, y), (650, y)], f, 2.4)
    l.line([(246, 241), (450, 175), (654, 241)], f, 4); l.poly([(290, 338), (330, 338), (520, 200), (490, 190)], (255, 255, 255), 46); l.rect(432, 296, 468, 338, (120, 170, 160)); l.onto(im); return im


def bird(l, x, y, s, c=(92, 66, 50)): l.poly([(x, y + s * .2), (x - s * .5, y - s * .35), (x - s * 1.5, y - s * .1), (x - s * .6, y + s * .02)], c); l.poly([(x, y + s * .2), (x + s * .5, y - s * .35), (x + s * 1.5, y - s * .1), (x + s * .6, y + s * .02)], tint(c, .8)); l.poly([(x - s * .14, y - s * .1), (x + s * .14, y - s * .1), (x + s * .2, y + s * .6), (x - s * .2, y + s * .6)], tint(c, 1.2))


def aviary():
    im = suna(); l = Layer(); house(l, 450, 340, 130, 210, SANDY, (196, 92, 62), "dome", 0, 1)
    for r in range(4):
        for i in range(4): x, y = 408 + i * 28, 156 + r * 36; l.rect(x - 8, y, x + 8, y + 20, (66, 46, 40)); l.oval(x, y, 8, 8, (66, 46, 40)); l.rect(x - 11, y + 20, x + 11, y + 23, BROWN)
    for x, y, s in ((250, 120, 30), (640, 90, 36), (720, 180, 22), (320, 60, 18), (180, 200, 18)): bird(l, x, y, s)
    for x, y in ((436, 172), (492, 208), (408, 244)): l.oval(x, y, 5, 8, (120, 84, 60)); l.oval(x, y - 8, 4, 4, (150, 110, 80))
    l.onto(im); return im


def cleft():
    im = sky((140, 184, 208), (244, 226, 176)); l = Layer(); c = (204, 142, 92); l.rect(-5, 330, W + 5, H, (228, 188, 132)); l.poly([(410, 340), (490, 340), (470, 250), (440, 250)], (242, 214, 160)); l.onto(im); glow(im, [(455, 180)], (90, 74, 40), 60, 170)
    for d, k in ((0, 1.16), (1, .98), (2, .78)):
        l = Layer()
        for s in (-1, 1):
            e = [(450 + s * (18 + d * 62 + 14 * math.sin(i * .9 + d + s)), -5 + i * 34) for i in range(13)]; q = tint(c, k * (1 if s < 0 else .84)); l.poly(e + [(450 + s * 480, H + 5), (450 + s * 480, -5)], q)
            for y in range(8, H, 16): x0 = 450 + s * (24 + d * 62 + 14 * math.sin(y / 34 * .9 + d + s)); l.line([(x0, y), (x0 + s * 200, y + 12 + 6 * math.sin(y)), (450 + s * 470, y + 20)], tint(q, R(.78, 1.12)), R(1.4, 5), 150)
        l.onto(im)
    on(im, lambda l: l.poly([(330, H + 5), (570, H + 5), (494, 332), (420, 332)], (236, 200, 146))); haze(im, 336, 24, (244, 214, 160), 110); return im


def kiri(y=292, wet=False):
    im = sky((132, 152, 164), (178, 194, 198), (206, 214, 208)); land(im, 130, 40, 91, (142, 162, 166)); haze(im, 160, 40, (206, 216, 214), 200); land(im, 196, 24, 92, (112, 136, 134)); woods(im, 236, (88, 116, 108), 26, 46); haze(im, 222, 30, (206, 216, 214), 190); l = Layer()
    for y0, s in ((y - 22, .8), (y - 6, 1.1)):
        x = R(-20, 10)
        while x < W + 30: w, h = R(32, 56) * s, R(40, 84) * s; house(l, x, y0 + 8, w, h, tint((178, 186, 184), R(.9, 1.1)), random.choice([(92, 124, 104), (108, 136, 112), (110, 122, 132)]), "drum", 3, 2, False); [bush(l, x + R(-w * .3, w * .3), y0 + 5 - h, 6, (84, 124, 84)) for _ in range(3)]; x += w * R(1.1, 1.7)
    l.onto(im); haze(im, y - 34, 40, (204, 214, 212), 170); ground(im, y, (150, 160, 150), None if wet else (184, 188, 178)); return im


def mizukage():
    im = kiri(); l = Layer()
    for x in (270, 630): house(l, x, 330, 100, 96, (184, 192, 190), (92, 128, 106), "drum", 5, 3, False); [bush(l, x + R(-40, 40), 234, 9, (84, 126, 84)) for _ in range(6)]
    house(l, 450, 340, 230, 172, (196, 204, 200), (92, 128, 106), "drum", 11, 6); [bush(l, 450 + R(-100, 100), 164, 12, (84, 126, 84)) for _ in range(16)]; text(l, 450, 226, "水", 42, (48, 82, 128), (238, 242, 236)); l.onto(im); haze(im, 344, 14, (214, 222, 220), 130); haze(im, 180, 20, (214, 222, 220), 90); return im


def kiri_academy():
    im = kiri(wet=True); l = Layer(); [house(l, x, 312, w, h, (190, 198, 194), (92, 124, 116), "drum", n, 2, x == 450) for x, w, h, n in ((300, 120, 64, 5), (600, 120, 64, 5), (450, 170, 100, 8))]; text(l, 450, 230, "忍", 20, (48, 82, 128), (238, 242, 236)); l.onto(im); water(im, 326, 398, (104, 142, 154), (140, 146, 138)); l = Layer()
    for x, y in ((170, 356), (290, 374), (430, 352), (560, 380), (690, 358), (800, 376)): l.oval(x, y + 4, 26, 4, (220, 230, 230), 120); l.rect(x - 4, y - 44, x + 4, y + 3, (120, 92, 70)); l.rect(x - 18, y - 36, x + 18, y - 31, (140, 108, 82)); l.oval(x, y - 48, 7, 8, (206, 186, 146))
    l.onto(im); haze(im, 340, 20, (214, 222, 220), 120); return im


def memorial_park():
    im = sky((132, 154, 184), (206, 206, 216), (238, 224, 206)); clouds(im, 5, 80, (240, 226, 222)); l = Layer(); l.rect(-5, 246, W + 5, H + 5, (120, 154, 172)); [l.line([(x := R(0, W), y := R(250, 300)), (x + R(8, 40), y)], (208, 224, 228), 1, 120) for _ in range(120)]; l.onto(im); haze(im, 246, 22, (226, 230, 230), 200); l = Layer()
    l.poly([(-5, 284), (600, 280), (706, 296), (760, 330), (744, H + 5), (-5, H + 5)], (128, 158, 92)); l.poly([(706, 296), (760, 330), (744, H + 5), (672, H + 5), (704, 340)], (118, 110, 104)); l.poly([(388, 326), (412, 326), (330, H + 5), (230, H + 5)], (214, 204, 172)); [l.line([(x := R(0, 680), y := R(292, 398)), (x + R(3, 14), y)], (104, 134, 76), 1.2, 130) for _ in range(300)]
    l.rect(324, 308, 476, 326, (206, 200, 190)); l.rect(324, 320, 476, 326, (150, 144, 140)); l.rect(342, 296, 458, 308, (226, 220, 210)); w = (240, 234, 220)
    for s, k in ((-1, 1), (1, .84)):  # two white blades that lean together under a gold spire
        P = [(400 + s * d, y) for d, y in ((50, 296), (58, 240), (44, 180), (40, 130), (22, 78), (0, 48))]; Q = [(400 + s * d, y) for d, y in ((6, 74), (22, 112), (24, 150), (26, 186), (38, 240), (30, 296))]; l.poly(P + Q, tint(w, k)); l.line(P, tint(w, .7 * k), 1.6)
    l.line([(400, 78), (400, 208)], (176, 170, 160), 1.6); [l.oval(400, y, 8, 8, (232, 206, 140)) for y in (110, 146, 182)]; l.poly([(392, 52), (408, 52), (403, 34), (400, 12), (397, 34)], (222, 176, 74)); l.oval(400, 48, 9, 6, (222, 176, 74))
    for x in (300, 500): l.rect(x - 2, 250, x + 2, 322, (150, 140, 132)); l.poly([(x + 2, 252), (x + 22, 258), (x + 2, 268)], (226, 226, 222))
    l.rect(560, 336, 650, 344, STONE); l.poly([(576, 336), (578, 290), (590, 280), (620, 280), (632, 290), (634, 336)], (122, 132, 144)); l.poly([(614, 280), (620, 280), (632, 290), (634, 336), (622, 336)], (92, 100, 114)); [l.line([(586, 294 + k * 7), (614, 294 + k * 7)], (86, 96, 108), 1.3) for k in range(5)]; flowers(l, 30, 564, 648, 338, 350, [(246, 246, 242), (190, 150, 206)], 3); [tree(l, x, 306 + R(-5, 5), R(76, 110), (92, 124, 88)) for x in (30, 96, 176)]; l.onto(im); haze(im, 384, 24, (224, 228, 224), 80); return im


def sealing():
    im = sky((40, 62, 104), (78, 108, 146), (150, 172, 178)); on(im, lambda l: [l.oval(R(0, W), R(0, 130), .9, .9, (232, 238, 244), 200) for _ in range(70)]); woods(im, 268, (44, 72, 72), 60, 110, 16); haze(im, 240, 36, (130, 154, 164), 110); ground(im, 284, (92, 116, 110), (142, 156, 154), w=30); l = Layer(); c = (104, 130, 146)
    for x in (418, 486): l.rect(x - 12, 46, x + 12, 126, tint(c, 1.16)); l.rect(x + 3, 46, x + 12, 126, tint(c, .74))
    top = [(204, 344), (216, 250), (236, 172), (290, 130), (380, 108), (520, 106), (612, 132), (668, 176), (690, 256), (704, 344)]; l.poly(top, c); l.poly([(520, 106), (612, 132), (668, 176), (690, 256), (704, 344), (580, 344), (566, 220)], tint(c, .8))
    for _ in range(520):
        x = R(212, 696); y0 = 112 + abs(x - 450) ** 2 / 720; y = R(y0 + 6, 336); l.line([(x, y), (x + R(-4, 4), min(342, y + R(10, 46)))], tint(c, R(.56, 1.2) * (1 if x < 566 else .8)), R(1, 3), 170)
    l.line([(222, 224), (330, 212), (450, 218), (580, 210), (684, 226)], tint(c, .6), 5); l.line([(222, 219), (330, 207), (450, 213), (580, 205), (684, 221)], (84, 122, 92), 4)
    for _ in range(46): x = R(270, 630); bush(l, x, 122 + abs(x - 450) ** 2 / 900 + R(-3, 5), R(9, 16), (64, 104, 78))
    l.rect(414, 236, 486, 304, tint(c, 1.24)); l.rect(426, 248, 474, 304, (18, 24, 38))
    for k in range(8): y = 304 + k * 7; w = 34 + k * 4; l.rect(450 - w, y, 450 + w, y + 7, tint(c, 1.36 - .03 * k)); l.rect(450 - w, y + 5, 450 + w, y + 7, tint(c, .66))
    for x, y, s in ((226, 346, 22), (276, 354, 18), (640, 352, 20), (694, 346, 24)): bush(l, x, y, s, (60, 98, 76))
    l.onto(im); haze(im, 372, 26, (150, 172, 178), 90); return im


def skiff(l, x, y, s, sail=False):
    l.poly([(x - s, y - s * .12), (x + s, y - s * .16), (x + s * .75, y + s * .18), (x - s * .75, y + s * .18)], (104, 74, 56)); l.poly([(x - s * .85, y - s * .08), (x + s * .85, y - s * .11), (x + s * .7, y), (x - s * .7, y)], (64, 46, 38))
    if sail: l.line([(x, y), (x, y - s * 1.7)], (90, 66, 50), s * .06); l.poly([(x + 2, y - s * 1.65), (x + s * .85, y - s * .9), (x + s * .75, y - s * .2), (x + 2, y - s * .2)], (226, 222, 204))
    l.line([(x - s, y + s * .24), (x + s, y + s * .24)], (230, 238, 238), 1, 150)


def canal_docks():
    im = kiri(270, True); water(im, 280, H + 10, (100, 134, 146)); l = Layer()
    for x, w, y in ((150, 190, 318), (480, 230, 306), (770, 170, 322)):
        for u in range(int(x - w / 2) + 8, int(x + w / 2), 30): l.rect(u - 3, y, u + 3, y + 28, (74, 58, 48))
        l.rect(x - w / 2, y - 7, x + w / 2, y + 3, (150, 118, 88)); l.rect(x - w / 2, y + 1, x + w / 2, y + 4, (98, 74, 56)); lantern(l, x + w / 2 - 6, y - 24, 6, (240, 170, 80))
    for x, y, s, q in ((300, 344, 38, False), (620, 354, 44, False), (420, 382, 34, False), (190, 380, 30, False), (800, 380, 36, False)): skiff(l, x, y, s, q)
    l.onto(im); haze(im, 290, 26, (208, 218, 216), 170); haze(im, 360, 18, (208, 218, 216), 80); return im


def iwa():
    im = sky((146, 160, 168), (206, 198, 172), (226, 204, 160)); land(im, 130, 60, 101, (172, 156, 134)); haze(im, 180, 40, (220, 204, 168), 150); l = Layer()
    for n, (c, y, s) in enumerate((((158, 138, 112), 280, .8), ((142, 120, 94), 300, 1.1))):
        for i in range(17 - 5 * n):
            x = (i + R(.1, .9)) * W / (17 - 5 * n); w, h = R(22, 42) * s, R(60, 160) * s
            if n and 260 < x < 640: continue
            l.poly([(x - w, y), (x - w * .62, y - h * .7), (x - w * .3, y - h), (x + w * .2, y - h * .94), (x + w * .7, y - h * .5), (x + w, y)], c); l.poly([(x + w * .1, y), (x + w * .06, y - h * .6), (x + w * .2, y - h * .94), (x + w * .7, y - h * .5), (x + w, y)], tint(c, .76)); panes(l, x - w * .45, y - h * .66, x + w * .3, y - h * .12, 2, 4, (70, 58, 48))
    l.onto(im); haze(im, 262, 34, (218, 200, 164), 110); ground(im, 296, (182, 158, 122), (206, 184, 146)); return im


def tsuchikage():
    im = iwa(); l = Layer(); c = (178, 152, 118); l.poly([(270, 334), (300, 230), (330, 176), (372, 150), (396, 96), (440, 70), (486, 78), (516, 118), (548, 156), (584, 190), (606, 250), (634, 334)], c); l.poly([(470, 334), (478, 200), (486, 78), (516, 118), (548, 156), (584, 190), (606, 250), (634, 334)], tint(c, .78))
    for y, a, b in ((286, 288, 616), (232, 302, 598), (180, 332, 574)): l.rect(a, y, b, y + 6, tint(c, .6)); l.rect(a, y - 2, b, y + 1, tint(c, 1.24))
    panes(l, 316, 238, 590, 284, 11, 1, (72, 58, 48)); panes(l, 340, 188, 566, 230, 9, 1, (72, 58, 48)); panes(l, 390, 132, 520, 176, 5, 1, (72, 58, 48)); l.rect(430, 294, 470, 334, (74, 54, 44)); text(l, 450, 116, "土", 32, (140, 62, 36), (246, 232, 202)); l.onto(im); return im


def stone_monument():
    im = iwa(); water(im, 318, 388, (112, 148, 152), (150, 132, 106)); l = Layer(); c = (196, 188, 172)
    for x, y, q in ((180, 354, 24), (270, 372, 32), (640, 372, 30), (730, 350, 24), (830, 368, 28), (90, 374, 26)): l.oval(x, y + 3, q * 1.2, q * .2, (220, 230, 228), 110); l.oval(x, y - q * .3, q * .7, q * .8, tint(c, .84)); l.oval(x - q * .16, y - q * .44, q * .45, q * .55, tint(c, 1.06))
    for w, y in ((96, 368), (78, 354), (62, 340), (46, 326)): l.rect(450 - w, y - 14, 450 + w, y, tint((164, 136, 102), .8 + (368 - y) * .008)); l.rect(450 - w, y - 14, 450 + w, y - 11, (214, 188, 146)); [l.rect(u, y - 9, u + 4, y - 3, (112, 88, 64)) for u in range(int(450 - w) + 5, int(450 + w) - 5, 10)]
    l.oval(450, 246, 56, 74, tint(c, .8)); l.oval(444, 243, 48, 68, c); l.oval(432, 226, 26, 40, tint(c, 1.14)); l.onto(im); return im


def kumo(y=300):
    im = sky((74, 118, 176), (150, 188, 218), (232, 222, 204)); clouds(im, 5, 60); l = Layer()
    for n, (c, b, s) in enumerate((((128, 146, 168), 300, .8), ((108, 112, 124), 330, 1.1))):
        for i in range(8 - n * 2):
            x = (i + R(.2, .8)) * W / (8 - n * 2); h, w = R(100, 190) * s, R(34, 54) * s
            if n and 230 < x < 670: continue
            l.poly([(x - w, b), (x - w * .5, b - h * .7), (x - w * .14, b - h), (x + w * .3, b - h * .8), (x + w, b)], c); l.poly([(x, b), (x - w * .14, b - h), (x + w * .3, b - h * .8), (x + w, b)], tint(c, .74)); l.poly([(x - w * .38, b - h * .78), (x - w * .14, b - h), (x + w * .24, b - h * .82), (x - w * .06, b - h * .84)], (226, 234, 240))
            if n: house(l, x, b - h * .84, w * .9, 26, (216, 214, 206), (74, 106, 158), "drum", 3, 1, False)
    l.onto(im); return im


def cloud_sea(im, y, n=170):
    l = Layer()
    for _ in range(n): v = y + R(0, H - y + 10); l.oval(R(-30, W + 30), v, R(26, 76), R(9, 24), tint((240, 244, 248), R(.9, 1.06)), 200)
    l.onto(im, 3)


def raikage():
    im = kumo(); cloud_sea(im, 316); l = Layer(); rock = (158, 128, 96); b, y_ = (74, 88, 146), (232, 192, 62)
    for s, k in ((-1, 1), (1, .76)):  # the mountain that holds it
        l.poly([(450 + s * 270, H + 5), (450 + s * 236, 300), (450 + s * 196, 236), (450 + s * 168, 262), (450 + s * 120, 330), (450 + s * 40, H + 5)], tint(rock, k)); [l.line([(x := 450 + s * R(130, 240), y := R(286, 372)), (x + R(-4, 4), y + R(10, 26))], tint(rock, k * R(.7, 1.16)), 2, 160) for _ in range(50)]
    l.poly([(330, H + 5), (356, 300), (544, 300), (570, H + 5)], tint(rock, .84)); l.poly([(470, H + 5), (480, 300), (544, 300), (570, H + 5)], tint(rock, .62))
    for i in range(26): t = i / 26; l.oval(450 - 40 * t, 222 - 22 * t, 166 * (1 - .8 * t), 92 * (1 - .8 * t), tint(b, .62 + .72 * t))
    [l.line([(450 + 166 * math.sin(a) * math.cos(v / 10), 222 + 92 * math.sin(v / 10)) for v in range(-8, 13)], (48, 58, 104), 1.1, 130) for a in [(-.5 + q / 18) * math.pi for q in range(19)]]
    curve = lambda y, w, d: [(450 + w * math.sin(a), y + d * math.cos(a)) for a in [(-.5 + i / 30) * math.pi for i in range(31)]]
    A, B = curve(186, 158, 20), curve(224, 166, 26); l.poly(A + B[::-1], (44, 50, 66)); l.line(A, y_, 5); l.line(B, y_, 8); [l.line([A[i], B[i]], y_, 3) for i in range(1, 30, 2)]
    l.oval(450, 144, 178, 26, tint(b, .56)); l.oval(450, 138, 178, 25, (150, 140, 96)); l.oval(450, 136, 168, 21, (74, 104, 64))
    for x in (416, 484): l.rect(x - 14, 44, x + 14, 130, (206, 206, 200)); l.rect(x + 4, 44, x + 14, 130, (150, 152, 154)); l.line([(x, 44), (x, 26)], (90, 90, 96), 2)
    for _ in range(80): x = R(296, 604); bush(l, x, 134 + R(-10, 9) - 8 * (1 - ((x - 450) / 160) ** 2), R(11, 21), random.choice([(74, 112, 62), (90, 130, 70), (60, 96, 58)]))
    l.poly([(394, 262), (406, 206), (428, 184), (472, 184), (494, 206), (506, 262)], y_); l.oval(450, 224, 38, 38, (70, 104, 164)); l.oval(450, 224, 31, 31, (248, 246, 236)); text(l, 450, 223, "雷", 40, (34, 34, 44)); l.onto(im); cloud_sea(im, 372, 50)
    m = Layer(); [m.oval(450 + s * R(170, 300), R(262, 316), R(24, 54), R(8, 17), (244, 247, 250), 190) for s in (-1, 1) for _ in range(12)]; m.onto(im, 3); return im


def kumo_training():
    im = kumo(); cloud_sea(im, 280, 200); l = Layer(); c = (176, 168, 156); l.poly([(60, 330), (840, 330), (900, H + 5), (0, H + 5)], c); l.poly([(60, 330), (840, 330), (846, 338), (54, 338)], tint(c, 1.18)); house(l, 220, 334, 190, 66, (216, 208, 194), (74, 106, 158), "gable", 6, 1); text(l, 220, 284, "剣", 16, (60, 80, 130), (246, 240, 222)); house(l, 690, 334, 180, 66, (216, 208, 194), (74, 106, 158), "gable", 6, 1); text(l, 690, 284, "拳", 16, (60, 80, 130), (246, 240, 222))
    for s in (-1, 1): l.line([(450 + s * 90, 392), (450 + s * 70, 352)], (90, 70, 60), 5)
    l.poly([(380, 352), (520, 352), (544, 388), (356, 388)], (228, 220, 202)); [l.line([(380 - k, 340 - k * .2 + v), (520 + k, 340 - k * .2 + v)], (196, 62, 48), 1.8) for k, v in ((0, 0), (0, 8))]; [l.rect(x - 2.6, 330, x + 2.6, 354, (90, 70, 60)) for x in (380, 520)]
    for x in (330, 570): l.line([(x, 300), (x, 316)], (70, 60, 56), 1.6); l.rect(x - 9, 316, x + 9, 352, (150, 74, 56)); l.rect(x + 3, 316, x + 9, 352, (112, 52, 42)); l.line([(x - 22, 300), (x + 22, 300)], BROWN, 4); l.line([(x + 22, 300), (x + 22, 366)], BROWN, 4)
    l.onto(im); return im


ALL = {
    "hokage-tower": hokage_tower, "academy": academy, "hospital": hospital, "ichiraku": ichiraku, "east-gate": gate("東", 1), "south-gate": gate("南", 0), "west-gate": gate("西", -1),
    "hyuga": hyuga, "uchiha": uchiha, "inuzuka": inuzuka, "akimichi": akimichi, "nara": nara, "yamanaka": yamanaka, "aburame": aburame, "monument": monument, "hot-springs": hot_springs,
    "stadium": stadium, "market": market, "flower-shop": flower_shop, "library": library, "archive": archive, "zoo": zoo, "fire-plaza": fire_plaza, "research": research, "standby": standby,
    "dango": dango, "cemetery": cemetery, "intelligence": intelligence, "police": police, "weaponry": weaponry, "supplies": supplies, "lake-park": lake_park, "river-park": river_park,
    "ground-3": ground3, "ground-7": ground7, "nara-forest": nara_forest,
    "kazekage": kazekage, "suna-hospital": suna_hospital, "greenhouse": greenhouse, "aviary": aviary, "eye-of-the-sand": cleft,
    "mizukage": mizukage, "kiri-academy": kiri_academy, "memorial-park": memorial_park, "sealing-chamber": sealing, "canal-docks": canal_docks,
    "tsuchikage": tsuchikage, "stone-monument": stone_monument, "raikage": raikage, "kumo-training": kumo_training,
}
if __name__ == "__main__":
    paint(ALL)
