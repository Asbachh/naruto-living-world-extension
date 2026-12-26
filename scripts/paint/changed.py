"""Paint places as the story, or an earlier age, has them.

    python scripts/paint/changed.py <work folder> [name ...]
"""
import math
import random

from lands import tenchi
from places import CREAM, KR, KW, clouds, faces, ground, house, monument, on, rocks, woods
from scenes import H, W, Layer, R, bridge, glow, haze, heap, land, paint, sky, tanzaku, tint, valley

TIMBER = ((216, 170, 104), (204, 152, 88), (224, 186, 128), (190, 132, 80))


def tent(l, x, y, s):
    l.oval(x + s * .2, y, s * 1.2, s * .16, (40, 34, 26), 90); l.poly([(x - s, y), (x - s * .1, y - s * .95), (x + s, y)], (236, 226, 202)); l.poly([(x - s * .1, y - s * .95), (x + s, y), (x + s * .3, y)], (196, 182, 152)); l.poly([(x - s * .34, y), (x - s * .1, y - s * .62), (x + s * .1, y)], (86, 68, 52))


def rock(im, y=196, s=.62):
    """The Hokage Rock from across the village."""
    land(im, 176, 22, 71, (140, 164, 152)); faces(im, 450, y, s, who="1234t"); haze(im, y - 6, 24, (222, 216, 196), 90); woods(im, y + 6, (98, 132, 86), 16, 30, 11)


def crater():
    im = sky((126, 150, 172), (186, 194, 192), (226, 214, 190)); clouds(im, 8, 60, (214, 210, 204)); rock(im); earth = (150, 118, 80); l = Layer()
    l.rect(-5, 200, W + 5, H + 5, tint(earth, 1.12))
    for i in range(30):  # a bowl, darker towards its floor
        t = i / 29; l.oval(450, 268 + 14 * t, 520 * (1 - t * .78), 64 * (1 - t * .8), tint(earth, 1.06 - .5 * t))
    for i in range(90):  # furrows running down to the middle
        a = i / 90 * math.tau + R(-.03, .03); p = lambda k: (450 + 505 * k * math.cos(a), 268 + 14 * (1 - k) + 62 * k * math.sin(a)); l.line([p(R(.3, .5)), p(R(.75, .97))], tint(earth, R(.5, .8)), R(.8, 1.8), 130)
    l.oval(452, 283, 84, 8, (96, 140, 148)); l.line([(410, 281), (470, 281)], (204, 224, 224), 1, 150); l.onto(im)
    l = Layer()
    for x in range(-10, W + 20, 34): heap(l, x - 24, x + 34, 220 + abs(x - 450) * .045 + R(-3, 3), R(8, 15), random.choice((*KR, (150, 140, 124), (120, 88, 62))), 16)
    house(l, 742, 226, 34, 20, CREAM, (112, 96, 84), "gable", 2, 1, True); l.onto(im); haze(im, 232, 26, (216, 200, 172), 80)
    ground(im, 330, (142, 118, 80)); l = Layer()
    for _ in range(9): x = R(0, W); heap(l, x - 60, x + 60, R(338, 352), R(16, 28), random.choice((*KR, (150, 140, 124))), 34)
    for _ in range(46): x, y, a, q = R(0, W), R(328, 372), R(-.9, .9), R(12, 34); l.line([(x, y), (x + q * math.cos(a), y - abs(q * math.sin(a)))], random.choice(((98, 68, 46), (126, 90, 60), (74, 54, 42))), R(2, 4.5))
    rocks(l, 40, 0, W, 336, 392, 4, 11, (150, 138, 118))
    for x, y, s in ((96, 384, 40), (186, 376, 32), (704, 380, 34), (806, 390, 44)): tent(l, x, y, s)
    l.onto(im); return im


def rebuilding():
    im = sky((112, 164, 208), (172, 206, 222), (230, 230, 208)); clouds(im); rock(im); ground(im, 214, (204, 178, 128)); l = Layer()
    def frame(x, y, w, h):
        c = random.choice(TIMBER); n = max(3, round(w / 16))
        for i in range(n + 1): u = x - w / 2 + w * i / n; l.line([(u, y), (u, y - h)], tint(c, R(.66, .9)), 2.6)
        for v in (0, .5, 1): l.line([(x - w / 2, y - h * v), (x + w / 2, y - h * v)], tint(c, .8), 2.4)
        l.line([(x - w * .58, y - h), (x, y - h - w * .3), (x + w * .58, y - h)], tint(c, .92), 2.8)
        for i in range(1, n): u = i / n; l.line([(x - w / 2 + w * u, y - h), (x - w / 2 + w * u, y - h - w * .3 * (1 - abs(2 * u - 1)))], tint(c, .72), 1.6)
    for y, s in ((236, .55), (264, .8), (300, 1.1), (346, 1.55)):
        x = R(-24, 8)
        while x < W + 30:
            w, h = R(46, 78) * s, R(30, 54) * s; kind = random.random()
            if abs(x - 450) < 30 * s + w / 2: x += w; continue
            if kind < .5: house(l, x, y, w, h, random.choice(TIMBER), random.choice(((170, 118, 70), (154, 100, 60), *KR[:1])), "gable", 3, 1 + (h > 46), s > 1)
            elif kind < .86: frame(x, y, w, h)
            else:
                for i in range(5): l.line([(x - w * .4, y - i * 4 * s), (x + w * .4, y - i * 4 * s)], TIMBER[i % 4], 3.4 * s)
            x += w * R(1.1, 1.5)
        l.onto(im); l = Layer(); haze(im, y - 6, 24, (226, 212, 176), 60)
    for x, y, c in ((410, 372, (84, 98, 132)), (436, 360, (96, 122, 88)), (512, 378, (160, 92, 66))): l.poly([(x - 7, y), (x + 7, y), (x + 5, y - 24), (x - 5, y - 24)], c); l.oval(x, y - 29, 5, 5.6, (222, 184, 148)); l.oval(x, y - 32, 5.4, 4, (58, 44, 40))
    l.line([(396, 350), (452, 338)], (214, 170, 108), 5); tent(l, 90, 388, 34); l.onto(im); return im


ALL = {
    "bridge-unfinished": lambda: bridge(58), "tenchi-broken": lambda: tenchi(True), "valley-broken": lambda: valley(True), "tanzaku-ruin": lambda: tanzaku(True),
    "konoha-crater": crater, "konoha-rebuilding": rebuilding,
    **{f"monument-{who}": (lambda who=who: monument(who)) for who in ("12", "123", "1234t", "1234tk", "1234tkn", "1234j", "1234jk", "1234jkn", "1234k", "1234kn")},
}
if __name__ == "__main__":
    paint(ALL)
