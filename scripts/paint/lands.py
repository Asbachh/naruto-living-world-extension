"""Paint a view of every land, and of the sites that stand outside the villages.

    python scripts/paint/lands.py <work folder> [name ...]

A land the World book describes is painted from that; one it only names is painted from its name.
"""
import math
import random

from places import (BLUE, BROWN, CREAM, DARK, GREEN, LEAF, RED, SLATE, STONE, WOOD, beast, bird, bush, cloud_sea, clouds, fence, flowers, gateway, ground, house, lantern,
                    on, rocks, roof, skiff, text, tree, water, woods)
from scenes import H, W, Layer, R, glow, haze, land, mirror, mix, paint, pine, ragged, sky, tint

DAY = ((112, 164, 208), (172, 206, 222), (228, 234, 212))


def peak(l, x, y, w, h, c, snow=None, lean=0):
    top = (x + lean, y - h); L = [(x - w, y), (x - w * .62, y - h * .34), (x - w * .4, y - h * .52), (x - w * .16, y - h * .82), top]; Q = [top, (x + w * .2, y - h * .76), (x + w * .36, y - h * .5), (x + w * .66, y - h * .3), (x + w, y)]
    l.poly(L + Q[1:], c); l.poly([top, (x + w * .04, y - h * .7), (x - w * .06, y - h * .42), (x + w * .1, y)] + Q[::-1][:-1], tint(c, .76))
    if snow: l.poly([(x - w * .3, y - h * .64), (x - w * .16, y - h * .82), top, (x + w * .2, y - h * .76), (x + w * .28, y - h * .62), (x + w * .14, y - h * .7), (x + w * .02, y - h * .58), (x - w * .1, y - h * .7), (x - w * .2, y - h * .58)], snow)


def range_(im, y, n, w, h, c, snow=None, mist=(222, 228, 226), a=140):
    l = Layer(); l.rect(-5, y - 1, W + 5, H + 5, tint(c, .9))
    for i in sorted(range(n), key=lambda _: random.random()): peak(l, (i + R(.2, .8)) * W / n, y, w * R(.8, 1.3), h * R(.65, 1.15), tint(c, R(.93, 1.07)), snow, R(-9, 9))
    l.onto(im)
    if a: haze(im, y - 8, 30, mist, a)


def far(im, c=(140, 170, 156), y=190, rough=26, seed=77): land(im, y, rough, seed, c); haze(im, y + 18, 28, (220, 230, 218), 120)


def bamboo(l, x, y, h, c=(120, 158, 74), leaves=1):
    k = R(-.05, .05) * h; w = h * .018 + .8
    l.line([(x, y), (x + k * .4, y - h * .6), (x + k, y - h)], tint(c, .92), w * 1.5); l.line([(x - w * .3, y), (x + k * .4 - w * .3, y - h * .6), (x + k, y - h)], tint(c, 1.22), w * .5)
    for i in range(1, 8): t = i / 8; l.rect(x + k * t * t - w, y - h * t, x + k * t * t + w, y - h * t + 1, tint(c, .6))
    for _ in range(int(9 * leaves)):
        t = R(.5, 1.03); u, v, s = x + k * t * t, y - h * t, random.choice((-1, 1)); q = h * R(.06, .12); l.poly([(u, v), (u + s * q * .6, v - q * .05), (u + s * q * 1.3, v + q * .45), (u + s * q * .5, v + q * .28)], tint(c, R(.8, 1.3)))


def grove(im, y, n, lo, hi, c=(120, 158, 74), keep=lambda x: True):
    l = Layer(); [bamboo(l, x, y + R(-4, 6), R(lo, hi), tint(c, R(.8, 1.1))) for x in (R(-10, W + 10) for _ in range(n)) if keep(x)]; l.onto(im)


def hamlet(l, spots, walls=(CREAM, (214, 190, 150)), roofs=(RED, BLUE, GREEN, BROWN)):
    for x, y, w in spots: house(l, x, y, w, w * .42, random.choice(walls), random.choice(roofs), "gable", 3, 1)


def rows(im, y, colours, n=9, at=450, top=None):
    """Planted rows running away to the horizon."""
    l = Layer(); m = n * 2
    for i in range(-m, m):
        a, b = at + i * 26, at + (i + .62) * 26; c = colours[i % len(colours)]; l.poly([(a, y), (b, y), (450 + (b - 450) * 4.2, H + 5), (450 + (a - 450) * 4.2, H + 5)], c); l.poly([(b - 5, y), (b, y), (450 + (b - 450) * 4.2, H + 5), (450 + (b - 5 - 450) * 4.2, H + 5)], tint(c, .76))
        if top:
            for _ in range(26): t = random.random() ** .7; u = a + (b - a) * random.random(); q = 1.4 + 5 * t; l.oval(450 + (u - 450) * (1 + 3.2 * t), y + (H - y) * t, q, q * .8, random.choice(top))
    l.onto(im)


def sea(im, y, c, far_c=None):
    l = Layer(); [l.rect(-5, y + (H - y) * i / 20, W + 5, H + 5, mix(far_c or tint(c, 1.3), c, i / 19)) for i in range(20)]
    for _ in range(360): t = random.random() ** .8; v = y + 2 + (H - y) * t; x = R(-20, W); l.line([(x, v), (x + 5 + 46 * t * random.random(), v)], random.choice([(240, 248, 248), tint(c, .7)]), .5 + t * 1.3, 90)
    l.onto(im)


def isle(l, x, y, w, h, c=(112, 146, 80), trees=8, tc=LEAF, pines=False):
    l.oval(x, y + 2, w * 1.05, w * .075, (232, 244, 242), 150); l.poly([(x - w, y + 2), (x - w * .9, y - h * .3), (x - w * .45, y - h * .8), (x, y - h), (x + w * .5, y - h * .72), (x + w * .92, y - h * .3), (x + w, y + 2)], (152, 134, 108)); l.poly([(x - w * .96, y - h * .22), (x - w * .45, y - h * .8), (x, y - h), (x + w * .5, y - h * .72), (x + w * .96, y - h * .22), (x + w * .4, y - h * .34), (x - w * .3, y - h * .26)], c)
    for _ in range(trees): u = R(-.72, .72); v = y - h * (1 - abs(u)) * .72 - h * .1; (pine(l, x + u * w, v, h * R(.5, .8), tc) if pines else tree(l, x + u * w, v, h * R(.45, .75) + 8, tc))


def steps(l, x, y0, y1, w0, w1, c, n=16):
    for i in range(n): t, q = i / n, (i + 1) / n; a = w0 + (w1 - w0) * t; l.rect(x - a, y0 + (y1 - y0) * t, x + a, y0 + (y1 - y0) * q, tint(c, 1.15)); l.rect(x - a, y0 + (y1 - y0) * (q - .35 / n), x + a, y0 + (y1 - y0) * q, tint(c, .7))


def torii(l, x, y, w, h, c=(196, 66, 48)):
    for s in (-1, 1): l.poly([(x + s * w * .34 - w * .05, y - h), (x + s * w * .34 + w * .05, y - h), (x + s * w * .4 + w * .05, y), (x + s * w * .4 - w * .05, y)], c if s < 0 else tint(c, .84))
    l.poly([(x - w * .6, y - h * 1.08), (x + w * .6, y - h * 1.08), (x + w * .54, y - h * .94), (x - w * .54, y - h * .94)], tint(c, .92)); l.rect(x - w * .62, y - h * 1.12, x + w * .62, y - h * 1.05, (52, 50, 58)); l.rect(x - w * .45, y - h * .8, x + w * .45, y - h * .71, c)


def castle(l, x, y, w, n, wall, top, lit=0):
    for k in range(n): q = w * (1 - .2 * k); h = w * .2; house(l, x, y - k * h * 1.42, q, h, wall, top, "gable", max(2, int(q / 16)), 1, k == 0, lit)


def fire():
    im = sky(*DAY); clouds(im); far(im); woods(im, 246, (84, 122, 72), 50, 80, 14); ground(im, 252, (138, 168, 84)); water(im, 268, 292, (94, 154, 178)); l = Layer()
    for x, w, c in ((90, 160, (206, 184, 92)), (330, 150, (150, 176, 84)), (640, 170, (216, 194, 104)), (830, 130, (140, 170, 78))):
        l.poly([(x - w * .5, 304), (x + w * .5, 304), (x + w * .72, 352), (x - w * .66, 352)], c); [l.line([(x - w * .5 + w * i / 9, 304), (x - w * .66 + w * 1.38 * i / 9, 352)], tint(c, .8), 1.4) for i in range(10)]
    hamlet(l, ((200, 306, 56), (500, 308, 60), (738, 304, 50))); [tree(l, x, 396, q) for x, q in ((40, 190), (150, 120), (770, 130), (870, 200))]; l.onto(im); return im


def wind():
    im = sky((104, 160, 204), (226, 214, 178), (246, 212, 150)); glow(im, [(660, 80)], (90, 74, 40), 46, 180); l = Layer()
    for x, w, h, c in ((120, 130, 96, (208, 146, 98)), (300, 70, 60, (216, 158, 110)), (800, 150, 120, (200, 138, 92))):
        l.poly([(x - w, 250), (x - w * .8, 250 - h * .8), (x - w * .7, 250 - h), (x + w * .6, 250 - h), (x + w * .78, 250 - h * .7), (x + w, 250)], c); l.poly([(x + w * .3, 250), (x + w * .34, 250 - h), (x + w * .6, 250 - h), (x + w * .78, 250 - h * .7), (x + w, 250)], tint(c, .8)); [l.line([(x - w * .84, 250 - h * t), (x + w * .8, 250 - h * t)], tint(c, .84), 2) for t in (.2, .42, .6, .8)]
    l.onto(im); haze(im, 240, 26, (246, 218, 166), 170)
    for i, y in enumerate((252, 282, 318, 356)):
        c = tint((232, 184, 120), 1.06 - i * .05); pts = [(x, y + (12 + i * 5) * math.sin(x / (96 + 26 * i) + i * 1.9)) for x in range(-10, W + 20, 10)]; l = Layer(); l.poly(pts + [(W + 5, H + 5), (-5, H + 5)], c); d = [(x, v + max(0, 9 + 5 * i) * (1 + math.cos(x / (96 + 26 * i) + i * 1.9)) * .5) for x, v in pts]; l.poly(pts + d[::-1], tint(c, 1.12)); [l.line([(x, v + 14 + 5 * k) for x, v in pts], tint(c, .95), .9) for k in range(1, 5)]; l.onto(im)
    return im


def earth():
    im = sky((140, 158, 172), (204, 200, 180), (228, 208, 166)); range_(im, 238, 9, 100, 150, (164, 150, 132), None, (222, 208, 176)); l = Layer(); c = (160, 134, 106)
    for x, w, h in ((60, 150, 190), (850, 160, 210), (270, 56, 96), (640, 60, 110)): l.poly([(x - w, 330), (x - w * .8, 330 - h * .7), (x - w * .66, 330 - h), (x + w * .6, 330 - h * .96), (x + w * .74, 330 - h * .6), (x + w, 330)], c); l.poly([(x + w * .24, 330), (x + w * .2, 330 - h * .97), (x + w * .6, 330 - h * .96), (x + w * .74, 330 - h * .6), (x + w, 330)], tint(c, .76)); [l.line([(x + R(-.7, .6) * w, 330 - h * R(.4, .9)), (x + R(-.7, .6) * w, 330)], tint(c, R(.7, .9)), 1.6, 120) for _ in range(7)]
    l.onto(im); haze(im, 306, 26, (222, 204, 170), 100); ground(im, 318, (176, 152, 118), (200, 178, 140)); on(im, lambda l: rocks(l, 40, 0, W, 330, 398, 5, 22, (156, 134, 108))); return im


def lightning():
    im = sky((44, 52, 86), (94, 108, 146), (168, 172, 186)); clouds(im, 12, 50, (70, 78, 108)); range_(im, 290, 7, 100, 200, (92, 100, 128), (206, 214, 228), a=0); l = Layer()
    for x, y, s in ((280, 60, 1), (690, 40, 1.2)): p = [(x, y), (x - 16 * s, y + 42 * s), (x + 6 * s, y + 46 * s), (x - 18 * s, y + 104 * s), (x + 2 * s, y + 108 * s), (x - 20 * s, y + 168 * s)]; l.line(p, (170, 180, 250), 7, 90); l.line(p, (250, 250, 230), 2.4)
    l.onto(im); glow(im, [(270, 130), (690, 120)], (60, 64, 110), 60, 130); range_(im, 352, 5, 130, 190, (66, 70, 92), None, a=0)
    on(im, lambda l: (l.poly([(444, 200), (458, 200), (466, 352), (436, 352)], (196, 214, 232)), [l.line([(R(444, 458), y := R(200, 330)), (R(440, 462), y + 22)], (244, 250, 252), 1.4) for _ in range(30)])); cloud_sea(im, 344); return im


def volcano(l, x, y, w, h, c=(96, 112, 116)):
    l.poly([(x - w, y), (x - w * .16, y - h), (x + w * .14, y - h * .97), (x + w, y)], c); l.poly([(x + w * .05, y), (x + w * .02, y - h * .6), (x + w * .14, y - h * .97), (x + w, y)], tint(c, .76)); l.poly([(x - w * .16, y - h), (x - w * .04, y - h * .94), (x + w * .06, y - h * .95), (x + w * .14, y - h * .97), (x, y - h * 1.01)], tint(c, .5))


def water_land():
    im = sky((128, 152, 166), (184, 202, 206), (212, 222, 216)); sea(im, 226, (76, 128, 146), (150, 180, 186)); l = Layer(); [(volcano(l, x, 232, w * .72, h * 1.75, (128, 146, 150)), isle(l, x, 236, w, h * .7, (104, 136, 104), 7, (76, 112, 88))) for x, w, h in ((170, 120, 70), (470, 90, 56), (760, 140, 96))]; l.onto(im); haze(im, 226, 24, (216, 226, 224), 220); l = Layer(); volcano(l, 300, 306, 120, 190); isle(l, 300, 318, 170, 74, (92, 134, 84), 15, (62, 104, 72)); volcano(l, 690, 336, 86, 128); isle(l, 690, 344, 130, 56, (92, 134, 84), 11, (62, 104, 72)); skiff(l, 510, 372, 34, True)
    for x, y, q in ((120, 366, 46), (850, 296, 28)): [l.line([(x + (3 + a * 3) * math.cos(a + b) * q / 46, y + (3 + a * 3) * .3 * math.sin(a + b) * q / 46) for a in [i * .3 for i in range(44)]], (232, 244, 246), 1.8, 170) for b in (0, math.pi)]
    l.onto(im); haze(im, 300, 26, (216, 226, 224), 130); return im


def snow():
    im = sky((108, 134, 170), (178, 200, 220), (228, 234, 238)); range_(im, 256, 8, 110, 170, (142, 160, 188), (244, 248, 252), (232, 240, 246)); land(im, 262, 12, 5, (222, 232, 242)); l = Layer(); [pine(l, x := R(0, W), y := R(272, 300), q := R(24, 48), (86, 114, 124)) or l.poly([(x - q * .12, y - q * .66), (x + q * .12, y - q * .66), (x, y - q * 1.1)], (246, 250, 253)) for _ in range(60)]; hamlet(l, ((380, 306, 60), (470, 300, 50), (550, 310, 64)), ((150, 122, 104), (172, 150, 130)), ((236, 242, 248),)); l.onto(im); land(im, 326, 10, 8, (238, 244, 250)); water(im, 344, 376, (150, 190, 214), (222, 234, 244)); on(im, lambda l: [l.oval(R(0, W), R(0, H), q := R(.5, 2), q, (255, 255, 255), 210) for _ in range(500)]); return im


def paddies(im, y, n, c=(140, 176, 92), at=450):
    """Terraces of wet rice stepping down a slope."""
    l = Layer()
    for i in range(n):
        t = (i / n) ** 1.3; v = y + (H - y) * t; q = tint(c, .92 + .16 * t); f = lambda x, k=0: v + (6 + 12 * t) * math.sin((x - at) / (90 + 90 * t) + i * .9) + k
        xs = range(-10, W + 20, 12); l.poly([(x, f(x)) for x in xs] + [(W + 10, H + 5), (-10, H + 5)], (158, 196, 196)); l.poly([(x, f(x, 5 + 10 * t)) for x in xs] + [(W + 10, H + 5), (-10, H + 5)], q)
        l.line([(x, f(x)) for x in xs], (112, 112, 66), 1.6 + 2 * t); [l.line([(x := R(0, W), f(x, R(1, 4 + 9 * t))), (x + 1, f(x) - 1 - 3 * t)], (92, 142, 62), .8 + t) for _ in range(90)]
    l.onto(im)


def sound():
    im = sky(*DAY); clouds(im); far(im); grove(im, 252, 150, 60, 120); paddies(im, 250, 9); on(im, lambda l: (hamlet(l, ((210, 292, 58), (660, 284, 50)), roofs=((158, 134, 88), (140, 116, 78))), )); grove(im, 404, 26, 130, 220, keep=lambda x: x < 150 or x > 760); return im


def hot_water():
    im = sky((150, 176, 200), (222, 214, 208), (240, 224, 202)); range_(im, 238, 6, 130, 130, (150, 150, 150), None, (238, 230, 222)); woods(im, 262, (108, 140, 92), 34, 56); ground(im, 268, (150, 162, 108)); l = Layer(); hamlet(l, ((250, 290, 84), (640, 286, 76), (360, 284, 54)), roofs=((108, 78, 96), RED)); l.onto(im); l = Layer()
    for x, y, q in ((170, 330, 90), (450, 322, 80), (720, 342, 110), (330, 376, 100), (590, 388, 80)): l.oval(x, y + 2, q * 1.08, q * .24, (168, 156, 132)); l.oval(x, y, q, q * .19, (128, 198, 200)); l.oval(x - q * .2, y - 2, q * .5, q * .07, (184, 226, 222)); rocks(l, 9, x - q, x + q, y + q * .2, y + q * .26, 6, 13)
    [tree(l, x, y, q, (232, 164, 186)) for x, y, q in ((60, 352, 120), (850, 330, 110), (520, 306, 64))]; l.onto(im); on(im, lambda l: [l.oval(x + R(-60, 60), y - R(0, 110), R(14, 40), R(10, 26), (255, 255, 255), 56) for x, y in ((170, 326), (450, 318), (720, 338), (330, 372), (590, 384)) for _ in range(11)], 7); return im


def frost():
    im = sky((132, 156, 184), (202, 214, 224), (234, 232, 226)); range_(im, 244, 7, 120, 130, (152, 164, 182), (240, 245, 250), (228, 234, 240)); woods(im, 262, (150, 170, 172), 40, 74, 14, True); ground(im, 268, (196, 208, 206), (222, 226, 226)); l = Layer(); hamlet(l, ((300, 300, 64), (610, 296, 58)), roofs=((206, 216, 226), (190, 202, 214)))
    for x, q in ((90, 150), (210, 110), (760, 170), (860, 120)):
        l.line([(x, 372), (x, 372 - q)], (104, 100, 104), 5); [l.line([(x, 372 - q * t), (x + s * q * .36 * (1.1 - t), 372 - q * (t + .22))], (120, 116, 122), 2.4) or l.line([(x, 371 - q * t), (x + s * q * .36 * (1.1 - t), 370 - q * (t + .22))], (240, 246, 250), 1.2) for t in (.35, .5, .65, .8) for s in (-1, 1)]
    l.onto(im); haze(im, 330, 40, (232, 238, 242), 90); return im


def waterfalls():
    im = sky(*DAY); clouds(im, 4, 40); l = Layer(); c = (122, 120, 104); pts = ragged(120, 20, 44); l.poly(pts + [(W + 5, 330), (-5, 330)], c); [l.line([(x := R(0, W), y := R(120, 320)), (x + R(-4, 4), y + R(10, 50))], tint(c, R(.66, 1.2)), 2, 150) for _ in range(420)]; l.onto(im); l = Layer()
    for x, w, t in ((130, 40, 112), (300, 26, 118), (470, 74, 108), (660, 30, 120), (800, 50, 112)): l.rect(x - w / 2, t, x + w / 2, 330, (204, 224, 232)); [l.line([(u := x + R(-w / 2, w / 2), y := R(t, 300)), (u, y + R(16, 60))], random.choice([(255, 255, 255), (158, 194, 208)]), 1.6) for _ in range(int(w * 2))]
    [tree(l, x, 128 + R(-6, 6), R(40, 60)) for x in (40, 210, 240, 370, 560, 600, 730, 880)]; [bush(l, R(0, W), R(170, 300), R(6, 13)) for _ in range(40)]; l.onto(im); sea(im, 324, (84, 144, 164)); haze(im, 324, 17, (246, 250, 250), 235); on(im, lambda l: [tree(l, x, 398, 110, DARK) for x in (30, 870)]); return im


def grass():
    im = sky(*DAY); clouds(im); far(im); grove(im, 268, 210, 100, 200, (128, 160, 80)); ground(im, 262, (134, 168, 72)); l = Layer()
    for x, y, q in ((190, 316, 46), (700, 308, 40), (620, 340, 26)): l.rect(x - q * .14, y - q * 1.1, x + q * .14, y, (230, 218, 188)); l.d.pieslice([(x - q * .8) * 3, (y - q * 1.7) * 3, (x + q * .8) * 3, (y - q * .5) * 3], 180, 360, fill=(188, 92, 70, 255)); [l.oval(x + R(-.5, .5) * q, y - q * R(1.16, 1.5), q * .08, q * .06, (240, 226, 200)) for _ in range(6)]
    l.oval(430, 326, 60, 15, (92, 116, 50)); l.oval(430, 328, 48, 10, (30, 34, 24))
    for _ in range(1500): t = random.random(); x, y = R(0, W), 276 + 132 * t; h = 9 + 40 * t; l.line([(x, y), (x + R(-6, 6), y - h)], tint((130, 166, 68), R(.7, 1.3)), .8 + t)
    l.onto(im); return im


def rain():
    im = sky((56, 66, 80), (96, 108, 118), (132, 140, 142)); clouds(im, 14, 50, (74, 84, 98)); land(im, 210, 20, 51, (86, 98, 104)); haze(im, 226, 26, (142, 150, 152), 190); sea(im, 250, (74, 92, 100), (110, 124, 128)); l = Layer(); c = (122, 126, 132)
    for y, x0, x1, q in ((236, -10, W + 10, 8), (300, -10, 610, 18), (330, 420, W + 10, 13)):
        l.rect(x0, y - q, x1, y + q, tint(c, .7)); l.rect(x0, y - q, x1, y + q * .2, c); l.rect(x0, y - q * .7, x1, y - q * .4, tint(c, 1.35)); [(l.rect(x, y - q * 1.2, x + q * .6, y + q * 1.2, tint(c, .84)), l.rect(x + q, y + q, x + q * 1.7, y + q * 5, tint(c, .5))) for x in range(int(x0) + 40, int(x1), 118)]
    [l.oval(x := R(0, W), y := R(300, 398), q := R(16, 60), q * .2, (84, 94, 76)) or [l.line([(x + u, y), (x + u + 2, y - 15)], (112, 122, 88), 1.2) for u in range(-12, 13, 5)] for _ in range(17)]; l.onto(im); on(im, lambda l: [l.line([(x := R(0, W + 40), y := R(-20, H)), (x - 5, y + R(12, 28))], (206, 218, 228), .8, 100) for _ in range(900)]); return im


def gorge(rock=(140, 126, 104), leaf_=LEAF, bridge=None):
    im = sky(*DAY); clouds(im, 4, 40); far(im, y=170); woods(im, 214, tint(leaf_, 1.1), 40, 66); l = Layer(); l.poly([(300, 200), (600, 200), (640, H + 5), (260, H + 5)], (92, 150, 170))
    for s, k in ((-1, 1), (1, .8)):
        for d, y in ((0, 200), (60, 262), (130, 330)): l.poly([(450 + s * (110 + d), y), (450 + s * 470, y - 10), (450 + s * 470, H + 5), (450 + s * (60 + d * .9), H + 5), (450 + s * (84 + d), y + 60)], tint(rock, k * (.84 + d / 500))); l.poly([(450 + s * (108 + d), y), (450 + s * 470, y - 10), (450 + s * 470, y + 5), (450 + s * (112 + d), y + 9)], tint(leaf_, 1.2 * (k + .1)))
    [l.line([(x := 450 + random.choice((-1, 1)) * R(150, 440), y := R(220, 380)), (x + R(-3, 3), y + R(9, 34))], tint(rock, R(.6, 1.1)), 1.6, 140) for _ in range(260)]; [l.line([(x := 450 + R(-70, 70), y := R(206, 396)), (x + R(8, 30), y)], (230, 242, 244), 1.2, 150) for _ in range(110)]; [tree(l, 450 + s * x, y, q, leaf_) for s in (-1, 1) for x, y, q in ((190, 200, 64), (290, 262, 84), (400, 256, 96), (380, 334, 110))]
    if bridge: bridge(l)
    l.onto(im); return im


def rivers(): return gorge(bridge=lambda l: [l.oval(x, 372, 26, 20, (36, 40, 40)) for x in (214, 700)])
def valleys():
    im = sky(*DAY); clouds(im)
    for i, (c, y) in enumerate((((150, 176, 170), 170), ((128, 160, 136), 200), ((108, 146, 104), 236), ((92, 132, 78), 280))): l = Layer(); s = 1 if i % 2 else -1; l.poly([(-5, y + 60 * (s < 0) - 50), (300, y + 20 * s), (460 + 60 * s, y + 44), (640, y - 20 * s), (W + 5, y + 60 * (s > 0) - 60), (W + 5, H + 5), (-5, H + 5)], c); l.onto(im); haze(im, y + 40, 24, (222, 232, 218), 90)
    l = Layer(); pts = [(470 + 40 * math.sin(i * .7), 300 + i * 9, 3 + i * 3.4) for i in range(13)]; l.poly([(x - w, y) for x, y, w in pts] + [(x + w, y) for x, y, w in reversed(pts)], (104, 162, 182)); hamlet(l, ((330, 336, 46), (640, 346, 54))); [tree(l, x, y, q) for x, y, q in ((60, 350, 120), (180, 330, 80), (780, 344, 100), (880, 372, 130), (250, 390, 90))]; l.onto(im); return im


def tea():
    im = sky(*DAY); clouds(im); far(im, y=170); sea(im, 206, (92, 156, 184), (170, 204, 214)); on(im, lambda l: (isle(l, 620, 216, 90, 36, trees=5), isle(l, 800, 220, 60, 26, trees=4))); land(im, 244, 14, 9, (118, 158, 78)); rows(im, 262, [(92, 140, 62)], top=[(110, 162, 70), (84, 130, 56), (128, 178, 84)]); on(im, lambda l: (house(l, 190, 292, 130, 46, CREAM, (96, 124, 92), "gable", 5), text(l, 190, 262, "茶", 14, (60, 96, 56), (246, 240, 216)), lantern(l, 124, 268, 6), lantern(l, 256, 268, 6), tree(l, 60, 304, 96), tree(l, 820, 300, 90))); return im


def birds():
    im = sky((126, 160, 196), (222, 210, 190), (246, 214, 160)); far(im, (164, 158, 142)); ground(im, 250, (184, 172, 112)); water(im, 276, 340, (134, 176, 186), (160, 146, 100)); l = Layer()
    for _ in range(110): t = random.random(); s = 3 + 15 * t * t; bird(l, 480 + R(-430, 420), 30 + 190 * (1 - t) * random.random() + 40 * t, s, (74, 70, 78) if t < .6 else (96, 84, 84))
    for x, y in ((250, 318), (290, 326), (640, 312), (690, 330), (560, 322)): l.line([(x - 2, y), (x - 2, y - 18)], (190, 90, 60), 1.4); l.line([(x + 3, y), (x + 3, y - 18)], (190, 90, 60), 1.4); l.oval(x, y - 24, 12, 7, (250, 248, 242)); l.line([(x + 9, y - 27), (x + 13, y - 42)], (250, 248, 242), 3); l.oval(x + 14, y - 43, 4, 3, (250, 248, 242)); l.poly([(x + 17, y - 44), (x + 25, y - 42), (x + 17, y - 41)], (70, 60, 60))
    l.onto(im); return im


def bears():
    im = sky((122, 158, 190), (190, 208, 210), (222, 226, 206)); range_(im, 224, 7, 130, 150, (134, 148, 156), (240, 244, 246)); [(woods(im, y, c, lo, hi, 13, True), haze(im, y - 6, 18, (196, 214, 200), a)) for y, c, lo, hi, a in ((246, (92, 128, 104), 40, 70, 110), (282, (70, 106, 80), 60, 96, 70))]; ground(im, 290, (98, 128, 72)); l = Layer(); b = (84, 60, 48)
    for x, y, s, f in ((420, 362, 1, 1), (530, 372, .6, 1)): [l.rect(x + u * s - 8 * s, y - 28 * s, x + u * s + 8 * s, y, tint(b, k)) for u, k in ((-30, .8), (-14, 1), (22, .8), (36, 1))]; l.oval(x, y - 40 * s, 52 * s, 27 * s, b); l.oval(x + 20 * s, y - 50 * s, 27 * s, 22 * s, tint(b, 1.08)); l.oval(x + 56 * s, y - 48 * s, 19 * s, 17 * s, tint(b, 1.14)); l.oval(x + 71 * s, y - 43 * s, 10 * s, 7 * s, (150, 116, 88)); l.oval(x + 79 * s, y - 45 * s, 3 * s, 2.4 * s, (30, 24, 24)); [l.oval(x + u * s, y - 64 * s, 6 * s, 6 * s, tint(b, .9)) for u in (45, 62)]; l.oval(x + 60 * s, y - 52 * s, 2 * s, 2 * s, (20, 18, 18))
    [pine(l, x, 398, q, (48, 78, 60)) for x, q in ((40, 210), (120, 160), (790, 180), (870, 230))]; l.onto(im); return im


def streams():
    im = sky(*DAY); clouds(im, 4, 40); range_(im, 250, 7, 130, 170, (132, 144, 140), (242, 246, 248)); woods(im, 268, (84, 122, 86), 34, 62, 14, True); ground(im, 270, (124, 152, 84)); l = Layer()
    for x0, k in ((300, 1), (470, -1), (640, 1)): p = [(x0 + k * 26 * math.sin(i * .9), 272 + i * 11, 2 + i * 2) for i in range(13)]; l.poly([(x - w - 4, y) for x, y, w in p] + [(x + w + 4, y) for x, y, w in reversed(p)], (156, 150, 128)); l.poly([(x - w, y) for x, y, w in p] + [(x + w, y) for x, y, w in reversed(p)], (112, 170, 190)); [l.line([(x + R(-.7, .4) * w, y), (x + R(0, .8) * w, y + 1)], (240, 248, 250), 1.6) for x, y, w in p for _ in range(3)]
    rocks(l, 44, 200, 780, 300, 398, 4, 14); l.onto(im); return im


def silence():
    im = sky((120, 142, 170), (204, 204, 200), (236, 220, 188)); range_(im, 246, 11, 100, 150, (140, 146, 156), (236, 240, 244), (232, 222, 200)); woods(im, 262, (112, 136, 96), 28, 46); ground(im, 266, (156, 160, 100), (206, 192, 150)); l = Layer(); castle(l, 450, 288, 120, 3, (232, 226, 210), (64, 70, 88)); hamlet(l, ((230, 302, 60), (310, 294, 48), (610, 296, 50), (690, 306, 64)), roofs=((110, 96, 88), SLATE)); fence(l, 330, 570, 300, 12, (222, 214, 196))
    for x in (110, 200, 700, 790): l.line([(x, 382), (x, 290)], (90, 70, 58), 2.6); l.poly([(x + 2, 292), (x + 26, 292), (x + 25, 352), (x + 2, 352)], (60, 74, 110)); l.oval(x + 14, 312, 7, 7, (240, 234, 216))
    l.onto(im); return im


def haze_land():
    im = sky((176, 184, 190), (208, 212, 210), (222, 222, 212))
    for i, (y, c) in enumerate(((180, (166, 178, 182)), (222, (146, 162, 162)), (264, (122, 144, 136)), (306, (98, 124, 106)))): woods(im, y, c, 40 + 14 * i, 66 + 18 * i, 22, i % 2 == 0); on(im, lambda l: l.rect(-5, y, W + 5, H + 5, c)); haze(im, y + 6, 34, (222, 226, 222), 235 - 20 * i)
    on(im, lambda l: hamlet(l, ((360, 332, 70), (560, 340, 80)))); haze(im, 334, 22, (222, 226, 222), 170); on(im, lambda l: l.rect(-5, 372, W + 5, H + 5, (108, 130, 98))); haze(im, 384, 22, (222, 226, 222), 180); return im


def vegetables():
    im = sky(*DAY); clouds(im); range_(im, 236, 6, 140, 130, (128, 152, 134)); woods(im, 254, (92, 132, 76), 28, 46); ground(im, 256, (150, 118, 82)); rows(im, 264, [(124, 94, 66)], top=[(104, 152, 66), (128, 176, 84), (92, 138, 60), (224, 120, 56)]); l = Layer(); hamlet(l, ((170, 280, 74), (720, 278, 66)))
    x, y = 640, 372; l.rect(x - 58, y - 30, x + 58, y - 6, (160, 114, 74)); l.rect(x - 58, y - 30, x + 58, y - 25, (196, 150, 104)); [l.oval(x + R(-50, 50), y - R(30, 44), 8, 7, random.choice([(228, 122, 54), (112, 160, 72), (206, 66, 54), (240, 232, 214), (118, 70, 124)])) for _ in range(46)]; [l.oval(u, y, 17, 17, (74, 52, 42)) or l.oval(u, y, 12, 12, (150, 108, 72)) or l.oval(u, y, 4, 4, (74, 52, 42)) for u in (x - 34, x + 34)]; l.line([(x + 58, y - 18), (x + 104, y - 8)], (110, 78, 54), 4); l.onto(im); return im


def flowers_land():
    im = sky(*DAY); clouds(im); far(im); woods(im, 246, (100, 142, 82), 26, 44); ground(im, 250, (120, 158, 76)); l = Layer(); bands = [(236, 116, 150), (250, 214, 92), (166, 122, 210), (244, 242, 236), (232, 86, 72), (244, 168, 90)]
    for i, c in enumerate(bands): y = 258 + 3.6 * i * (i + 2); h = 8 + i * 6.4; pts = [(x, y + (3 + 2 * i) * math.sin(x / 150 + i)) for x in range(-10, W + 20, 15)]; l.poly(pts + [(x, v + h) for x, v in pts[::-1]], tint(c, .84)); [l.oval(x := R(0, W), y + (3 + 2 * i) * math.sin(x / 150 + i) + R(0, h), q := 1.5 + .8 * i, q * .8, tint(c, R(.85, 1.15))) for _ in range(700)]
    hamlet(l, ((200, 268, 60), (690, 266, 54))); l.onto(im); return im


def stone_land():
    im = sky((130, 158, 184), (206, 208, 196), (230, 216, 184)); range_(im, 236, 8, 120, 130, (160, 150, 136)); ground(im, 254, (174, 160, 130), (204, 190, 156)); l = Layer(); [rocks(l, 9, a, b, 262, 300, 18, 46, (158, 146, 128)) for a, b in ((0, 220), (680, W))]
    for x, y, w, n in ((450, 312, 130, 3), (250, 300, 86, 2), (650, 300, 86, 2)): l.rect(x - w * .6, y, x + w * .6, y + 14, STONE); castle(l, x, y, w, n, (222, 204, 172), (112, 72, 62)); steps(l, x, y, y + 22, w * .14, w * .2, STONE, 4)
    torii(l, 450, 384, 110, 60); [(l.rect(x - 5, 350, x + 5, 376, STONE), l.rect(x - 10, 338, x + 10, 350, tint(STONE, .8)), l.rect(x - 5, 341, x + 5, 348, (250, 206, 120)), l.poly([(x - 14, 338), (x + 14, 338), (x, 328)], tint(STONE, .7))) for x in (340, 560)]; rocks(l, 26, 0, W, 350, 398, 5, 16, (158, 146, 128)); l.onto(im); return im


def bean():
    im = sky(*DAY); clouds(im); far(im); woods(im, 252, (96, 136, 80), 26, 44); ground(im, 256, (140, 108, 80)); rows(im, 262, [(118, 90, 66)], top=[(108, 148, 70), (92, 132, 62), (146, 52, 56)]); l = Layer(); hamlet(l, ((150, 284, 80), (260, 276, 56), (740, 280, 70))); [l.poly([(x - q, y), (x - q * .9, y - q * .9), (x - q * .4, y - q * 1.2), (x + q * .4, y - q * 1.2), (x + q * .9, y - q * .9), (x + q, y)], (206, 178, 132)) or l.oval(x, y - q * 1.12, q * .72, q * .22, (128, 44, 50)) or [l.oval(x + R(-.6, .6) * q, y - q * R(1.05, 1.24), 3, 2.6, (162, 62, 66)) for _ in range(12)] for x, y, q in ((400, 386, 34), (480, 392, 40), (556, 384, 32))]; l.onto(im); return im


def neck():
    im = sky(*DAY); clouds(im); sea(im, 206, (82, 146, 178), (170, 206, 216)); l = Layer(); p = [(450 + 22 * math.sin(i * .8), 206 + i * 10, w) for i, w in enumerate((330, 210, 110, 60, 40, 36, 40, 52, 76, 110, 160, 220, 290, 370, 450, 540, 640, 740, 820, 900))]; l.poly([(x - w - 7, y) for x, y, w in p] + [(x + w + 7, y + 3) for x, y, w in reversed(p)], (220, 202, 156)); l.poly([(x - w, y) for x, y, w in p] + [(x + w, y) for x, y, w in reversed(p)], (122, 158, 84)); l.line([(x, y) for x, y, _ in p], (216, 198, 156), 6); [tree(l, 450 + R(-1, 1) * 300, 212 + R(-5, 3), R(22, 36)) for _ in range(40)]; hamlet(l, ((330, 352, 60), (560, 346, 54))); [tree(l, x, y, q) for x, y, q in ((120, 392, 110), (780, 390, 120), (250, 380, 70), (640, 386, 80))]; skiff(l, 180, 290, 26, True); skiff(l, 740, 276, 22, True); l.onto(im); return im


def honey():
    im = sky((134, 172, 200), (236, 216, 168), (250, 216, 140)); glow(im, [(250, 90)], (90, 70, 24), 60, 150); far(im, (176, 172, 126)); woods(im, 252, (140, 150, 76), 30, 52); ground(im, 256, (196, 178, 84)); l = Layer(); flowers(l, 900, 0, W, 268, 398, [(250, 210, 84), (250, 232, 150), (246, 178, 70)], 4)
    for x, y, s in ((230, 336, 1), (330, 350, 1.15), (560, 340, 1.05), (670, 354, 1.2)): [l.rect(x + u * s - 3, y - 10, x + u * s + 3, y + 6, BROWN) for u in (-18, 18)]; [l.rect(x - 24 * s, y - (28 + 20 * k) * s, x + 24 * s, y - (10 + 20 * k) * s, tint((222, 178, 104), 1 - .08 * k)) for k in range(3)]; [l.rect(x - 8 * s, y - (16 + 20 * k) * s, x + 8 * s, y - (13 + 20 * k) * s, (70, 48, 34)) for k in range(3)]; l.rect(x - 29 * s, y - 75 * s, x + 29 * s, y - 68 * s, (150, 100, 62)); [l.oval(x + R(-60, 60), y - R(20, 110), 2, 1.5, (60, 44, 30)) for _ in range(12)]
    tree(l, 90, 380, 180, (150, 160, 72)); tree(l, 840, 384, 160, (150, 160, 72)); l.onto(im); return im


def noodles():
    im = sky(*DAY); clouds(im); far(im); ground(im, 250, (212, 184, 104), (228, 210, 170)); l = Layer(); [l.line([(x := R(0, W), y := 254 + 140 * (t := random.random())), (x + R(-3, 3), y - 5 - 16 * t)], tint((222, 190, 100), R(.8, 1.2)), .8 + t) for _ in range(1300) if True]; l.onto(im); l = Layer(); hamlet(l, ((170, 306, 110), (740, 306, 110)), roofs=(RED, BROWN))
    for x, w in ((330, 130), (570, 130)):
        l.rect(x - w / 2, 262, x + w / 2, 267, (120, 84, 58)); [l.rect(x + s * w / 2 - 3, 258, x + s * w / 2 + 3, 366, (120, 84, 58)) for s in (-1, 1)]; [l.line([(u := x - w * .44 + w * .88 * i / 40, 266), (u + R(-1, 1), 346 + R(-3, 3))], (250, 238, 200) if i % 3 else (226, 206, 158), 1.8) for i in range(41)]
    l.onto(im); return im


def mountains():
    im = sky((104, 150, 196), (178, 206, 222), (228, 232, 220)); clouds(im, 4, 40); range_(im, 260, 8, 130, 200, (150, 164, 180), (246, 249, 252)); range_(im, 312, 6, 160, 200, (118, 128, 136), (238, 243, 248), a=120); range_(im, 372, 5, 190, 150, (92, 110, 92), None, a=60); woods(im, 392, (62, 96, 70), 40, 72, 15, True); on(im, lambda l: l.rect(-5, 390, W + 5, H + 5, (70, 100, 66))); return im


def bamboo_land():
    im = sky((150, 192, 180), (210, 226, 180)); ground(im, 280, (130, 158, 76), (212, 200, 150)); [(grove(im, y, n, 230, 330, c, lambda x, q=q: abs(x - 450) > q), haze(im, y - 70, 70, (214, 230, 178), a)) for y, n, c, q, a in ((284, 170, (150, 180, 110), 30, 120), (306, 100, (128, 164, 82), 70, 60), (350, 60, (108, 148, 66), 170, 0))]; on(im, lambda l: hamlet(l, ((450, 306, 70),), ((196, 180, 116),), ((160, 156, 84),))); return im


def fangs():
    im = sky((94, 104, 136), (190, 160, 150), (236, 190, 140)); range_(im, 250, 9, 70, 130, (150, 132, 138), None, (230, 194, 160)); l = Layer(); c = (112, 98, 104)
    for x, h, f in ((70, 190, 1), (180, 130, 1), (290, 90, 1), (610, 96, -1), (720, 140, -1), (830, 200, -1)): w = h * .32; l.poly([(x - w, 330), (x - w * .5 * f - w * .2, 330 - h * .6), (x + w * .9 * f, 330 - h), (x + w * .5 * f + w * .3, 330 - h * .45), (x + w, 330)], c); l.poly([(x + w * .1, 330), (x + w * .3, 330 - h * .5), (x + w * .9 * f, 330 - h), (x + w * .5 * f + w * .3, 330 - h * .45), (x + w, 330)], tint(c, .72))
    l.onto(im); haze(im, 312, 24, (228, 190, 156), 110); ground(im, 324, (138, 122, 98), (176, 156, 122)); on(im, lambda l: rocks(l, 26, 0, W, 330, 346, 5, 16, c)); water(im, 350, H + 10, (98, 112, 142), (186, 164, 140)); on(im, lambda l: rocks(l, 12, 0, W, 362, 392, 8, 22, c)); return im


def sky_land():
    """Towns on lone summits, high over the clouds."""
    im = sky((84, 146, 206), (164, 206, 232), (240, 236, 220)); clouds(im, 9, 60); range_(im, 330, 7, 90, 110, (150, 166, 188), (244, 248, 252), (236, 240, 244)); cloud_sea(im, 300, 90); l = Layer(); c = (136, 122, 112)
    for x, y, w in ((170, 206, 84), (750, 190, 92), (450, 236, 170)):
        l.poly([(x - w, y), (x + w, y), (x + w * 1.2, y + 70), (x + w * 1.5, H + 5), (x - w * 1.5, H + 5), (x - w * 1.16, y + 60)], c); l.poly([(x + w * .4, y), (x + w, y), (x + w * 1.2, y + 70), (x + w * 1.5, H + 5), (x + w * .5, H + 5)], tint(c, .78)); [l.line([(u := x + R(-1, 1) * w, v := R(y + 14, 330)), (u + R(-4, 4), v + R(14, 50))], tint(c, R(.66, 1.12)), 1.8, 150) for _ in range(int(w * .5))]
        l.oval(x, y, w, w * .1, (124, 166, 90)); [tree(l, x + R(-.85, .85) * w, y + R(-3, 4), w * R(.24, .36)) for _ in range(6)]
    castle(l, 450, 236, 100, 3, (236, 232, 220), (76, 120, 164)); hamlet(l, ((342, 240, 44), (558, 240, 44), (170, 210, 42), (750, 194, 46)), roofs=(BLUE,)); [bird(l, R(60, 840), R(30, 120), R(5, 10), (250, 250, 250)) for _ in range(12)]; l.onto(im); cloud_sea(im, 350, 110); return im


def forests():
    im = sky((132, 172, 186), (200, 220, 200)); [(woods(im, y, c, lo, hi, 13), haze(im, y - 8, 18, (204, 222, 196), a)) for y, c, lo, hi, a in ((210, (120, 156, 124), 50, 80, 120), (244, (94, 136, 88), 70, 104, 80), (280, (72, 114, 64), 90, 130, 30))]; water(im, 282, H + 14, (82, 138, 140), (92, 104, 60)); l = Layer(); [bush(l, x, 290 + R(-4, 6), R(10, 18), (70, 110, 60)) for x in range(0, W, 26)]; skiff(l, 420, 344, 46); skiff(l, 610, 322, 26); [tree(l, x, 404, q, (54, 90, 52)) for x, q in ((30, 260), (870, 270), (140, 170), (770, 160))]; l.onto(im); return im


def swamps():
    im = sky((112, 128, 116), (166, 172, 136), (194, 188, 146)); woods(im, 236, (110, 124, 96), 44, 76); haze(im, 226, 34, (190, 192, 158), 190); sea(im, 244, (84, 100, 70), (134, 142, 104)); l = Layer()
    for x, y, h in ((110, 330, 190), (250, 284, 110), (400, 270, 80), (560, 290, 120), (720, 316, 170), (850, 350, 220)):
        l.poly([(x - h * .05, y - h), (x + h * .03, y - h), (x + h * .07, y - h * .2), (x + h * .2, y + 3), (x - h * .2, y + 3), (x - h * .08, y - h * .2)], (78, 68, 56)); [l.line([(x, y - h * t), (x + s * h * .3, y - h * (t + .16)), (x + s * h * .42, y - h * (t + .12))], (78, 68, 56), h * .025) for t, s in ((.55, 1), (.68, -1), (.82, 1))]; [l.line([(u := x + R(-.4, .4) * h, y - h * R(.7, .95)), (u + R(-2, 2), y - h * R(.4, .62))], (118, 130, 84), 2, 190) for _ in range(16)]; l.oval(x, y + 5, h * .3, h * .035, (178, 184, 146), 90)
    [l.oval(R(0, W), y := R(262, 396), q := 5 + (y - 250) * .1, q * .3, tint((112, 146, 72), R(.8, 1.2))) for _ in range(130)]; [l.line([(x := R(0, W), y := R(300, 402)), (x + R(-6, 6), y - R(16, 40))], (106, 122, 66), 1.6) for _ in range(150)]; l.onto(im); haze(im, 300, 26, (190, 194, 158), 90); return im


def demons():
    im = sky((60, 44, 70), (138, 80, 92), (216, 136, 104)); range_(im, 250, 8, 100, 150, (96, 72, 92), None, (196, 122, 108)); l = Layer(); c = (70, 56, 70); l.poly([(270, 330), (330, 210), (380, 176), (520, 176), (570, 210), (630, 330)], c); l.poly([(480, 330), (500, 176), (520, 176), (570, 210), (630, 330)], tint(c, .72)); castle(l, 450, 180, 120, 3, (206, 186, 176), (88, 44, 56), .6); steps(l, 450, 186, 330, 12, 34, (150, 128, 128), 18); torii(l, 450, 344, 130, 70, (182, 50, 44)); l.onto(im); ground(im, 330, (106, 82, 82), (150, 122, 112)); l = Layer(); torii(l, 450, 372, 200, 100, (182, 50, 44)); lamps = [(x, 344) for x in (110, 210, 690, 790)]
    [(l.rect(x - 4, y + 10, x + 4, y + 36, (104, 96, 100)), l.rect(x - 9, y - 7, x + 9, y + 10, (84, 76, 82)), l.rect(x - 5, y - 4, x + 5, y + 7, (255, 206, 120)), l.poly([(x - 14, y - 6), (x + 14, y - 6), (x, y - 17)], (64, 56, 64))) for x, y in lamps]; l.onto(im); glow(im, lamps, (130, 76, 30), 20, 160); return im


def woods_land():
    im = sky((132, 172, 150), (206, 218, 156)); l = Layer(); l.rect(-5, 268, W + 5, H + 5, (104, 128, 66)); l.onto(im)
    for n, (c, y, lo, hi, k) in enumerate((((132, 140, 110), 276, 8, 14, 20), ((112, 96, 74), 304, 15, 24, 13), ((86, 66, 52), 350, 26, 40, 6))):
        l = Layer()
        for i in range(k): x = (i + R(.1, .9)) * W / k; w = R(lo, hi); l.poly([(x - w * .4, -5), (x + w * .4, -5), (x + w * .5, y - w), (x + w * 1.3, y + 5), (x - w * 1.3, y + 5), (x - w * .5, y - w)], c); l.rect(x - w * .4, 0, x - w * .12, y - w, tint(c, 1.24)); [l.line([(u := x + R(-.36, .36) * w, v := R(0, y - w - 20)), (u, v + R(8, 26))], tint(c, .72), 1.4) for _ in range(int(w * .7))]
        [l.oval(R(-20, W), R(-20, 80 - n * 12), R(18, 40), R(10, 22), tint((108, 144, 66), R(.7, 1.25) - n * .13)) for _ in range(130)]; [bush(l, R(0, W), y + 8, 9 + 5 * n, tint((112, 142, 62), 1 - .12 * n)) for _ in range(34)]; l.onto(im); haze(im, y - 60, 70, (222, 226, 160), 110 - 45 * n)
    on(im, lambda l: [l.poly([(x, -5), (x + 50, -5), (x - 60, 330), (x - 150, 330)], (255, 250, 196), 34) for x in (280, 520, 760)], 4); return im


def keys():
    im = sky((38, 46, 84), (92, 98, 138), (196, 168, 156)); on(im, lambda l: [l.oval(R(0, W), R(0, 150), .9, .9, (255, 250, 226)) for _ in range(90)]); land(im, 206, 28, 63, (78, 82, 112)); woods(im, 258, (56, 70, 82), 30, 52); ground(im, 264, (104, 104, 104), (150, 142, 130)); l = Layer(); hamlet(l, ((200, 296, 80), (690, 296, 80), (310, 288, 60), (590, 288, 60)), ((176, 164, 156),), ((62, 70, 98), (84, 66, 78))); fence(l, -5, 366, 344, 58, (166, 158, 150), (62, 68, 88)); fence(l, 534, W + 5, 344, 58, (166, 158, 150), (62, 68, 88)); g = (110, 74, 54); l.rect(358, 236, 542, 350, tint(g, .7)); l.rect(366, 244, 448, 350, g); l.rect(452, 244, 534, 350, tint(g, .88)); [l.rect(366, y, 534, y + 6, (70, 72, 84)) for y in (262, 322)]; roof(l, 450, 238, 200, 34, (62, 68, 88)); l.d.arc([430 * 3, 266 * 3, 470 * 3, 312 * 3], 180, 360, fill=(188, 188, 196, 255), width=18); l.rect(420, 288, 480, 334, (206, 164, 76)); l.rect(420, 288, 480, 294, (238, 204, 120)); l.oval(450, 306, 7, 7, (56, 44, 36)); l.poly([(446, 308), (454, 308), (457, 325), (443, 325)], (56, 44, 36)); [lantern(l, x, 296, 8, (240, 170, 80)) for x in (344, 556)]; l.onto(im); glow(im, [(344, 296), (556, 296)], (120, 74, 26), 30, 140); return im


def sea_land():
    im = sky(*DAY); clouds(im); sea(im, 210, (58, 126, 164), (160, 202, 216)); l = Layer(); isle(l, 180, 232, 80, 40, trees=6); isle(l, 730, 228, 70, 34, trees=5); isle(l, 860, 262, 60, 34, trees=4); isle(l, 460, 306, 270, 90, trees=16); hamlet(l, ((360, 300, 44), (420, 304, 48), (500, 304, 46), (560, 300, 40)), ((186, 164, 134),), ((120, 104, 92), (104, 116, 120))); l.rect(440, 304, 446, 340, BROWN); l.poly([(430, 306), (470, 306), (490, 344), (440, 344)], (150, 112, 78)); skiff(l, 300, 360, 34, True); skiff(l, 640, 372, 40, True); skiff(l, 540, 350, 22); l.onto(im); return im


def moon():
    im = sky((30, 36, 84), (92, 86, 142), (236, 172, 150)); l = Layer(); [l.oval(R(0, W), R(0, 160), .9, .9, (255, 250, 230)) for _ in range(140)]; l.oval(700, 78, 38, 38, (252, 244, 214)); l.oval(716, 70, 34, 34, (56, 56, 106)); l.onto(im); glow(im, [(690, 84)], (54, 50, 40), 60, 130); im.paste((92, 92, 146), (0, 236 * 3, W * 3, H * 3)); l = Layer(); l.oval(450, 252, 340, 36, (150, 128, 110)); l.oval(450, 249, 330, 31, (96, 118, 96)); l.oval(450, 274, 236, 23, (150, 128, 110)); l.oval(450, 277, 232, 22, (84, 86, 142)); gold = (232, 190, 96); white = (238, 226, 214)
    for x, w, h, k in ((450, 96, 76, "dome"), (360, 50, 60, "dome"), (540, 50, 60, "dome"), (300, 26, 92, "cone"), (600, 26, 92, "cone")): house(l, x, 248, w, h, white, gold if k == "dome" else (92, 108, 170), k, max(2, w // 16), 2, w > 60, .7)
    [house(l, x, 260, 34, 20, white, (92, 108, 170), "dome", 2, 1, False, .8) for x in (150, 196, 246, 654, 704, 750)]
    for x in (128, 222, 330, 566, 678, 772): l.line([(x, 250), (x + 5, 204)], (110, 84, 70), 3); [l.line([(x + 5, 204), (x + 5 + 17 * math.cos(a), 204 - 8 * math.sin(a) + 7)], (74, 116, 84), 3.4) for a in (.2, .9, 1.6, 2.3, 3)]
    l.onto(im); mirror(im, 284, (64, 70, 128), 120); on(im, lambda l: (skiff(l, 210, 344, 38, True), skiff(l, 700, 366, 46, True))); return im


# ---- sites ----

def rope(l, a, b, sag, c=(140, 102, 70), w=16, n=46):
    p = [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n + sag * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for x, y in p: l.poly([(x - 4, y), (x + 4, y), (x + 5, y + w * .45), (x - 5, y + w * .45)], tint(c, R(.78, 1.14)))
    for d in (-w * 1.7, -w * 1.3): l.line([(x, y + d) for x, y in p], tint(c, .6 if d < -w * 1.5 else .74), 1.8)
    for x, y in p[::3]: l.line([(x, y + 2), (x, y - w * 1.7)], tint(c, .62), 1.2)
    for x, y in (a, b): l.rect(x - 4, y - w * 2.2, x + 4, y + 8, tint(c, .66))


def kannabi():
    """A long road bridge on stone piers, wide enough for carts."""
    def deck(l):
        stone, wood = (150, 144, 132), (142, 104, 70)
        for x, w in ((372, 15), (450, 17), (528, 15)):
            l.poly([(x - w, 246), (x + w, 246), (x + w * 1.5, 372), (x - w * 1.5, 372)], stone); l.poly([(x + w * .2, 246), (x + w, 246), (x + w * 1.5, 372), (x + w * .3, 372)], tint(stone, .74))
            for y in range(262, 372, 16): l.line([(x - w * 1.3, y), (x + w * 1.3, y)], tint(stone, .66), 1.2)
            l.line([(x - w * 2, 373), (x + w * 2, 373)], (226, 238, 240), 2, 180)
        l.poly([(262, 236), (638, 236), (638, 252), (262, 252)], tint(wood, .7)); l.poly([(262, 224), (638, 224), (638, 240), (262, 240)], wood); l.line([(262, 224), (638, 224)], tint(wood, 1.4), 2)
        [l.line([(x, 225), (x, 240)], tint(wood, .8), 1.2) for x in range(266, 638, 9)]
        for y in (206, 214): l.line([(262, y), (638, y)], tint(wood, .84), 2.2)
        [l.line([(x, 202), (x, 226)], tint(wood, .74), 3) for x in range(264, 640, 25)]
        for x in (420, 452, 484): l.rect(x - 11, 208, x + 11, 220, (170, 140, 98)); l.oval(x - 7, 222, 4.5, 4.5, (70, 52, 42)); l.oval(x + 7, 222, 4.5, 4.5, (70, 52, 42)); l.rect(x - 20, 210, x - 15, 224, (96, 74, 62)); l.oval(x - 17.5, 207, 3, 3.4, (214, 176, 142))
    return gorge((132, 128, 112), (98, 142, 78), deck)


def tenchi(broken=False):
    im = sky((74, 144, 204), (142, 194, 226), (206, 226, 224)); clouds(im, 6, 90); far(im, (132, 168, 150), 236, 20); l = Layer(); c = (142, 104, 96)
    for s, k in ((-1, 1), (1, .8)): l.poly([(450 + s * 470, 190), (450 + s * 290, 196), (450 + s * 262, 206), (450 + s * 270, 280), (450 + s * 232, H + 5), (450 + s * 470, H + 5)], tint(c, k)); l.poly([(450 + s * 470, 184), (450 + s * 290, 192), (450 + s * 260, 206), (450 + s * 470, 212)], (112, 148, 78))
    [l.line([(x := 450 + random.choice((-1, 1)) * R(276, 450), y := R(214, 370)), (x + R(-4, 4), y + R(10, 50))], tint(c, R(.62, 1.12)), 2, 150) for _ in range(260)]
    [tree(l, 450 + s * x, y, q, (96, 142, 70)) for s in (-1, 1) for x, y, q in ((330, 198, 100), (392, 202, 140), (446, 206, 126), (424, 330, 90))]
    deck = lambda x: 196 - 26 * (1 - ((x - 450) / 270) ** 2); arch = lambda x: 262 - 78 * (1 - ((x - 450) / 270) ** 2); X = list(range(180, 721, 6)); red = (172, 72, 54)
    if broken:  # two stumps, and planks hanging from them
        for s, k in ((-1, 1), (1, .84)):
            e = [(450 + s * x, y) for x, y in ((276, 194), (236, 186), (222, 190), (228, 197), (214, 203), (232, 208), (246, 206), (270, 268))]; l.poly(e, tint(red, .74 * k)); l.poly(e[:5] + [(450 + s * 276, 204)], tint(red, k)); l.line(e[:3], tint(red, 1.3 * k), 2)
            for x, y in ((262, 188), (246, 184)): l.line([(450 + s * x, y), (450 + s * x, y - 26)], (128, 78, 70), 1.8)
            l.line([(450 + s * 276, 172), (450 + s * 246, 164), (450 + s * 230, 192), (450 + s * 226, 236)], (128, 78, 70), 1.8)
            for x, q in ((224, 40), (236, 58), (230, 24)): l.line([(450 + s * x, 200), (450 + s * (x - 4), 200 + q)], tint(red, .6 * k), 4)
            for _ in range(26): x, y = 450 + s * R(236, 300), R(206, 330); l.line([(x, y), (x + R(-6, 6), y + R(5, 16))], (74, 54, 52), 2.4, 170)
        l.onto(im); haze(im, 380, 50, (214, 230, 230), 230); return im
    l.poly([(x, deck(x) + 6) for x in X] + [(x, arch(x) + 10) for x in X[::-1]], tint(red, .74)); l.line([(x, arch(x) + 10) for x in X], tint(red, .5), 3); l.line([(x, arch(x) + 4) for x in X], tint(red, .94), 2.4); [l.line([(x, deck(x) + 8), (x, arch(x) + 8)], tint(red, .56), 2) for x in X[::5]]
    l.poly([(x, deck(x) - 3) for x in X] + [(x, deck(x) + 8) for x in X[::-1]], red); l.line([(x, deck(x) - 3) for x in X], tint(red, 1.3), 2)
    for d in (-28, -16): l.line([(x, deck(x) + d) for x in X], (128, 78, 70), 1.8)
    [l.line([(x, deck(x) - 3), (x, deck(x) - 29)], (128, 78, 70), 1.8) for x in X[::3]]; l.onto(im); haze(im, 380, 50, (214, 230, 230), 230); return im


def prison():
    im = sky((48, 52, 66), (98, 100, 114), (158, 156, 158)); clouds(im, 16, 76, (76, 80, 94)); range_(im, 280, 7, 100, 80, (78, 82, 96), None, (120, 122, 130)); ground(im, 300, (66, 78, 66), (112, 110, 106)); l = Layer(); w = (124, 122, 130)
    tower = lambda x0, x1, y0, y1, n, k=1: (l.rect(x0, y0, x1, y1, tint(w, k)), l.rect(x0 + (x1 - x0) * .68, y0, x1, y1, tint(w, .7 * k)), l.rect(x0 - 4, y0 - 5, x1 + 4, y0 + 3, tint(w, .62 * k)), [l.rect(x0 + 8 + i * (x1 - x0 - 12) / n, y, x0 + 13 + i * (x1 - x0 - 12) / n, y + 5, (44, 44, 54)) for i in range(n) for y in range(int(y0) + 14, int(y1) - 6, 15)])
    tower(236, 322, 52, 290, 5); tower(322, 420, 168, 290, 6, .92); tower(396, 442, 136, 200, 3, .86); tower(640, 684, 200, 290, 2, .86)
    l.poly([(130, 340), (166, 262), (770, 262), (806, 340)], (106, 104, 112)); l.poly([(620, 340), (610, 262), (770, 262), (806, 340)], (74, 74, 84)); [l.line([(130 + 36 * t, 340 - 78 * t), (806 - 36 * t, 340 - 78 * t)], (78, 78, 88), 1.6) for t in (.2, .4, .6, .8)]; [l.line([(x := R(150, 780), y := random.choice((324, 309, 293, 277))), (x, y - 14)], (78, 78, 88), 1.4, 180) for _ in range(120)]; l.rect(160, 256, 776, 266, (64, 66, 80))
    castle(l, 536, 262, 176, 4, (134, 132, 142), (58, 64, 84), 6); l.rect(424, 292, 476, 342, (52, 50, 58)); l.rect(430, 298, 470, 342, (24, 24, 30)); [l.line([(x, 298), (x, 342)], (104, 102, 110), 1.8) for x in range(434, 470, 6)]; roof(l, 450, 294, 66, 15, (58, 64, 84)); l.onto(im); haze(im, 344, 24, (110, 114, 122), 120); l = Layer()
    for x in list(range(10, 300, 24)) + list(range(610, W, 24)): bush(l, x + R(-6, 6), 382 + R(-12, 10), R(15, 25), (52, 74, 56)); [(l.line([(u := x + R(-18, 18), v := 366 + R(-8, 22)), (u, v + 7)], (70, 90, 60), 1.4), l.oval(u, v + 11, 4.2, 5.4, random.choice([(214, 88, 48), (232, 116, 56)]))) for _ in range(2)]  # the lantern plants it is named after
    l.onto(im); return im


def bones():
    im = sky((92, 146, 200), (156, 194, 216), (212, 222, 208)); clouds(im, 5, 60); range_(im, 236, 4, 110, 60, (126, 152, 150), None, (206, 220, 214), 160); on(im, lambda l: [peak(l, 130, 262, 74, 196, (156, 136, 104)), peak(l, 846, 262, 80, 120, (150, 130, 100))]); l = Layer(); b = (222, 218, 200); moss = (110, 138, 78); l.rect(-5, 250, W + 5, H + 5, (64, 98, 58)); l.onto(im)
    def canopy(y0, y1, n, lo, hi, c): on(im, lambda l: [bush(l, R(-10, W + 10), y, R(lo, hi), tint(c, R(.84, 1.16))) for y in sorted(R(y0, y1) for _ in range(n))])
    def ribs(l, x0, y, s, n, k=1):
        for i in range(n):
            f = -1 if i < n / 2 else 1; x = x0 + i * 40 * s; h = (128 - 9 * abs(i - n / 2)) * s; p = [(x + f * 30 * s * math.sin(t * 2.7), y - h * t) for t in [q / 14 for q in range(15)]]
            for j in range(14): l.line(p[j:j + 2], tint(b, k), (12 - .74 * j) * s); l.line([(p[j][0] + 3 * s, p[j][1]), (p[j + 1][0] + 3 * s, p[j + 1][1])], tint(b, .7 * k), (5 - .3 * j) * s)
            [l.oval(p[j][0] + R(-3, 3) * s, p[j][1], 4 * s, 7 * s, moss, 190) for j in range(0, 8, 2)]
    canopy(246, 270, 150, 13, 22, (90, 128, 74)); on(im, lambda l: ribs(l, 600, 278, .66, 6, .9)); canopy(270, 292, 130, 15, 24, (84, 124, 68)); on(im, lambda l: ribs(l, 250, 312, 1.12, 7)); canopy(300, 334, 140, 18, 28, (76, 116, 62))
    def skull(l):
        x, y = 610, 366; l.poly([(x - 104, y), (x - 110, y - 46), (x - 70, y - 84), (x - 6, y - 90), (x + 50, y - 62), (x + 118, y - 42), (x + 128, y - 14), (x + 60, y)], b); l.poly([(x - 104, y), (x - 106, y - 22), (x + 10, y - 28), (x + 124, y - 24), (x + 128, y - 14), (x + 60, y)], tint(b, .76)); l.oval(x - 26, y - 50, 22, 18, (40, 44, 40)); l.oval(x + 86, y - 34, 8, 5, (40, 44, 40)); [l.oval(x + R(-90, 30), y - R(60, 84), R(8, 18), 5, moss, 200) for _ in range(9)]
    on(im, skull); canopy(362, 408, 130, 20, 34, (68, 106, 56))
    def rib(l):  # one near rib, hung with moss
        p = [(-20 + 250 * t ** 1.5, 400 - 390 * t ** .8) for t in [q / 20 for q in range(21)]]
        for j in range(20): l.line(p[j:j + 2], b, 40 - 1.3 * j); l.line([(p[j][0] + 9, p[j][1] + 3), (p[j + 1][0] + 9, p[j + 1][1] + 3)], tint(b, .72), 14 - .5 * j)
        for j in (6, 9, 11, 14, 17): u, v = p[j]; q = R(40, 90); l.line([(u, v), (u + 3, v + q)], moss, 5); l.oval(u, v, 17, 9, moss, 220)
    on(im, rib); return im


def shrine(l, x, y, w, c=(178, 62, 48)): l.rect(x - w * .62, y - w * .06, x + w * .62, y, STONE); house(l, x, y - w * .06, w, w * .34, (238, 226, 204), (74, 96, 92), "gable", 0); [l.rect(x + u * w - w * .02, y - w * .4, x + u * w + w * .02, y - w * .06, c) for u in (-.48, -.24, .24, .48)]; l.rect(x - w * .5, y - w * .42, x + w * .5, y - w * .37, c); l.line([(x - w * .24, y - w * .32), (x, y - w * .27), (x + w * .24, y - w * .32)], (226, 206, 150), w * .03)


def todoroki():
    im = sky(*DAY); clouds(im); sea(im, 208, (78, 146, 178), (170, 206, 216)); land(im, 262, 8, 9, (124, 158, 84)); ground(im, 266, (130, 162, 88), (214, 204, 178)); l = Layer(); shrine(l, 450, 304, 230); [(l.rect(x - 5, 330, x + 5, 356, STONE), l.rect(x - 11, 316, x + 11, 330, tint(STONE, .84)), l.poly([(x - 16, 316), (x + 16, 316), (x, 304)], tint(STONE, .7))) for x in (300, 600)]; torii(l, 450, 384, 230, 118); [tree(l, x, y, q, DARK) for x, y, q in ((90, 330, 150), (200, 300, 100), (710, 300, 100), (820, 334, 156))]; l.onto(im); return im


def modoroki():
    im = sky(*DAY); clouds(im, 5, 40); sea(im, 300, (78, 146, 178), (150, 196, 210)); l = Layer(); c = (140, 126, 104); l.poly([(120, 372), (210, 270), (300, 170), (360, 116), (540, 116), (610, 176), (700, 280), (790, 372)], c); l.poly([(120, 372), (210, 270), (300, 170), (360, 116), (540, 116), (610, 176), (700, 280), (790, 372), (520, 350), (380, 350)], (104, 140, 76)); [tree(l, 450 + s * (d + R(-16, 16)), y, 64, DARK) for y, ds in ((160, (118,)), (206, (110, 160)), (256, (116, 170, 214)), (310, (126, 186, 246)), (362, (140, 210, 280))) for d in ds for s in (-1, 1)]; steps(l, 450, 118, 366, 20, 66, (190, 184, 168), 34); shrine(l, 450, 118, 140); torii(l, 450, 384, 190, 84); l.onto(im); on(im, lambda l: l.rect(-5, 382, W + 5, H + 5, (222, 204, 160))); return im


def isles(which):
    def go():
        im = sky(*DAY); clouds(im); sea(im, 206, (68, 138, 172), (168, 206, 216)); l = Layer(); f = 1 if which == "nagi" else -1; big, small = 450 - f * 150, 450 + f * 300; isle(l, small, 268, 170, 80, trees=9); isle(l, big, 330, 300, 130, trees=20); a, b = (big + f * 262, 292), (small - f * 142, 250); rope(l, a, b, 14, w=9, n=26)
        if which == "nagi": steps(l, big - 60, 222, 324, 8, 22, (196, 190, 174), 14); shrine(l, big - 60, 224, 70); torii(l, big - 60, 334, 60, 32)
        else: shrine(l, big + 40, 318, 96); torii(l, big + 40, 338, 74, 36)
        skiff(l, 450 + f * 250, 356, 32, True); l.onto(im); return im
    return go


def jiro():
    im = sky((120, 158, 190), (190, 212, 218), (226, 230, 214)); clouds(im); sea(im, 212, (62, 124, 156), (164, 200, 212)); l = Layer(); isle(l, 200, 226, 70, 30, trees=5); isle(l, 760, 222, 56, 24, trees=4); isle(l, 460, 318, 230, 116, trees=20, tc=DARK); rocks(l, 16, 250, 680, 318, 328, 8, 22); l.rect(560, 312, 566, 344, BROWN); l.poly([(552, 314), (596, 314), (640, 350), (590, 350)], (150, 112, 78)); skiff(l, 690, 360, 34); l.onto(im); return im


ALL = {
    "naka": lambda: gorge((134, 130, 122), (88, 132, 70)),
    "land-of-fire": fire, "land-of-wind": wind, "land-of-earth": earth, "land-of-lightning": lightning, "land-of-water": water_land, "land-of-snow": snow, "land-of-sound": sound, "land-of-hot-water": hot_water,
    "land-of-frost": frost, "land-of-waterfalls": waterfalls, "land-of-grass": grass, "land-of-rain": rain, "land-of-rivers": rivers, "land-of-tea": tea, "land-of-birds": birds, "land-of-bears": bears,
    "land-of-mountain-streams": streams, "land-of-silence": silence, "land-of-haze": haze_land, "land-of-valleys": valleys, "land-of-vegetables": vegetables, "land-of-flowers": flowers_land,
    "land-of-stone": stone_land, "land-of-bean-jam": bean, "land-of-neck": neck, "land-of-honey": honey, "land-of-noodles": noodles, "land-of-mountains": mountains, "land-of-bamboo": bamboo_land,
    "land-of-fangs": fangs, "land-of-the-sky": sky_land, "land-of-forests": forests, "land-of-swamps": swamps, "land-of-demons": demons, "land-of-woods": woods_land, "land-of-keys": keys,
    "land-of-the-sea": sea_land, "land-of-the-moon": moon,
    "tenchi-bridge": tenchi, "kannabi-bridge": kannabi, "hozuki-castle": prison, "cemetery-of-the-mountains": bones, "todoroki-shrine": todoroki, "modoroki-shrine": modoroki, "nagi-island": isles("nagi"), "ouza-island": isles("ouza"), "jiro-island": jiro,
}
if __name__ == "__main__":
    paint(ALL)
