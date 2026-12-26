"""Paint places as the story, or an earlier age, has them.

    python scripts/paint/changed.py <work folder> [name ...]
"""
import math
import random

from lands import tenchi
from places import CREAM, KR, KW, beast, clouds, faces, ground, hospital, house, monument, nara_forest, on, rocks, text, woods
from scenes import H, W, Layer, R, bridge, glow, haze, heap, iron, land, paint, pine, sky, tanzaku, tint, valley, waves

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


def smoke(im, x, y, h, w=26, c=(70, 64, 62), a=110):
    l = Layer()
    for i in range(46): t = i / 46; l.oval(x + math.sin(t * 5 + x) * w * .5 + t * w * 1.6 + R(-4, 4), y - h * t, w * (.3 + t * .9), w * (.24 + t * .6), tint(c, R(.85, 1.25)), round(a * (1 - t * .8)))
    l.onto(im, 3)


def root(l, pts, w, c=(150, 132, 108)):
    """A root through these points, thick at the start and thin at the end."""
    run = []
    for i in range(len(pts) - 1):
        a, b, d, e = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
        for k in range(90): t = k / 90; run.append(tuple(.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t ** 3) for j in (0, 1)))
    run.append(pts[-1]); n = len(run)
    for k, dx, s in ((.42, 0, 1.24), (1, 0, 1), (1.24, -.18, .5)):
        for i, (x, y) in enumerate(run): q = w * (1 - .72 * i / n) * s / 2; l.oval(x + dx * w, y + dx * w, q, q, tint(c, k))
    for v in (-.24, .02, .22): [l.line([(x, y + w * (1 - .72 * i / n) * v) for i, (x, y) in enumerate(run) if a <= i < a + n // 7], tint(c, .7), max(.8, w * .035)) for a in range(int((v + .3) * n * .2), n, n // 5)]


def cocoon(l, x, y, s, k=1.):
    """Somebody wrapped from head to foot, hanging from the roots."""
    c = tint((206, 192, 164), k); l.line([(x, y - s * 2.3), (x, y - s)], tint((120, 104, 84), k), s * .16)
    l.poly([(x - s * .12, y - s * 1.2), (x + s * .12, y - s * 1.2), (x + s * .44, y - s * .5), (x + s * .4, y + s * .4), (x + s * .14, y + s * 1.2), (x - s * .14, y + s * 1.2), (x - s * .4, y + s * .4), (x - s * .44, y - s * .5)], c)
    l.poly([(x + s * .08, y - s * 1.2), (x + s * .12, y - s * 1.2), (x + s * .44, y - s * .5), (x + s * .4, y + s * .4), (x + s * .14, y + s * 1.2), (x + s * .1, y - s * .2)], tint(c, .74))
    for i in range(7): v = -.86 + i * .29; q = .42 - abs(v) * .16; l.line([(x - s * q, y + s * v), (x + s * q, y + s * (v + .13))], tint(c, .58), s * .07)


def red_moon(im, x, y, r):
    glow(im, [(x, y)], (150, 26, 30), r * 1.9, 190); l = Layer(); l.oval(x, y, r, r, (206, 44, 44)); l.oval(x - r * .1, y - r * .1, r * .86, r * .86, (222, 62, 56))
    for k in (.36, .66, .95): l.d.ellipse([(x - r * k) * l.im.width / W, (y - r * k) * l.im.height / H, (x + r * k) * l.im.width / W, (y + r * k) * l.im.height / H], outline=(70, 8, 16, 255), width=max(2, round(r * .02 * l.im.width / W)))
    for i, k in enumerate((.36, .66, .95)):
        for j in range(3): a = j * math.tau / 3 + i * .7 - .5; u, v, q = x + r * k * math.cos(a), y + r * k * math.sin(a), r * .075; l.oval(u, v, q, q, (40, 4, 12)); l.line([(u + q * .8 * math.cos(a), v + q * .8 * math.sin(a)), (u + q * 1.6 * math.cos(a + 1), v + q * 1.6 * math.sin(a + 1))], (40, 4, 12), q * .7)
    l.oval(x, y, r * .09, r * .09, (40, 4, 12)); l.onto(im, .5)


def temple_ruin():
    im = sky((134, 150, 160), (196, 196, 182), (226, 214, 184)); clouds(im, 6, 60, (208, 206, 200)); woods(im, 214, (92, 124, 82), 40, 74); woods(im, 236, (76, 108, 68), 44, 70, 5); ground(im, 246, (150, 136, 98), (190, 178, 150)); l = Layer()
    wall, tile, wood = (222, 210, 184), (84, 98, 92), (146, 62, 46)
    # the hall behind: half its roof is gone
    l.rect(322, 214, 580, 268, tint(wall, .8)); l.poly([(300, 218), (420, 218), (432, 196), (418, 176), (352, 176)], tile); l.poly([(420, 218), (470, 262), (520, 218), (604, 218), (580, 268), (322, 268), (322, 214)], tint(wood, .5))
    for x in range(330, 584, 28): h = R(20, 56) if x > 410 else 52; l.rect(x - 4, 268 - h, x + 4, 268, wood); l.poly([(x - 4, 268 - h), (x + 1, 262 - h), (x + 4, 268 - h)], tint(wood, .7))
    for x, a in ((470, -.5), (520, .7), (560, -.9)): l.line([(x - 40 * math.cos(a), 236 - 40 * math.sin(a)), (x + 40 * math.cos(a), 236 + 40 * math.sin(a))], tint(wood, .62), 6)
    heap(l, 430, 610, 274, 26, tile, 50)
    # the outer wall, broken in two places, and what is left of the gate
    for x0, x1 in ((-5, 196), (704, W + 5)):
        n = 14; top = [(x0 + (x1 - x0) * i / n, 276 + (R(4, 44) if (i > n - 5 if x0 < 0 else i < 5) else R(-1, 1))) for i in range(n + 1)]
        l.poly(top + [(x1, 338), (x0, 338)], wall); [l.line([(u, v), (p, q)], tile, 9) for (u, v), (p, q) in zip(top, top[1:]) if abs(v - q) < 6]; l.rect(x0, 326, x1, 338, tint(wall, .66))
    for x, h in ((250, 128), (650, 78)): l.rect(x - 15, 344 - h, x + 15, 344, wood); l.rect(x + 4, 344 - h, x + 15, 344, tint(wood, .72)); l.poly([(x - 15, 344 - h), (x - 6, 330 - h), (x + 2, 340 - h), (x + 9, 326 - h), (x + 15, 344 - h)], tint(wood, .9)); l.rect(x - 20, 338, x + 20, 348, (150, 144, 134))
    l.poly([(196, 222), (330, 238), (316, 214), (232, 198)], tile); l.poly([(196, 222), (330, 238), (328, 244), (196, 230)], tint(tile, .6))
    l.poly([(372, 356), (530, 330), (536, 344), (378, 372)], tint(wood, .84)); l.poly([(372, 356), (530, 330), (528, 326), (372, 350)], tint(wood, 1.2))  # the crossbeam, down across the way
    for x in (404, 494): l.poly([(x - 34, 372), (x + 30, 362), (x + 36, 318), (x - 26, 326)], tint(wood, .6 + .1 * (x > 450))); [l.oval(x - 16 + 16 * i, 340 + 14 * j, 2, 2, (196, 160, 84)) for i in range(3) for j in range(2)]
    heap(l, 180, 372, 352, 30, (176, 166, 146), 70); heap(l, 560, 730, 354, 34, (176, 166, 146), 74)
    # the guardian statue is in pieces
    l.poly([(786, 372), (792, 318), (806, 300), (828, 306), (838, 324), (842, 372)], (142, 140, 132)); l.poly([(820, 372), (824, 306), (838, 324), (842, 372)], (108, 106, 102)); l.rect(772, 368, 858, 382, (128, 124, 116)); l.oval(730, 372, 18, 15, (150, 148, 140)); l.line([(720, 368), (728, 370)], (70, 68, 66), 2.4); l.line([(733, 370), (741, 367)], (70, 68, 66), 2.4)
    rocks(l, 44, 0, W, 344, 396, 3, 10, (160, 152, 134)); l.onto(im); smoke(im, 540, 214, 190, 24); smoke(im, 372, 176, 150, 16); haze(im, 256, 40, (210, 200, 178), 90); return im


def iron_ruin():
    im = iron(); l = Layer(); c = (92, 92, 108); l.poly([(330, 352), (330, 300), (360, 270), (420, 230), (450, 226), (540, 262), (574, 300), (574, 352)], (150, 164, 182), 255); l.onto(im, 9); haze(im, 296, 40, (206, 216, 226), 150); l = Layer()
    l.rect(322, 324, 578, 352, tint(c, .84)); l.poly([(340, 326), (340, 288), (352, 296), (360, 280), (374, 300), (374, 326)], c); l.poly([(534, 326), (534, 270), (546, 280), (556, 268), (564, 292), (564, 326)], tint(c, .9)); l.poly([(328, 292), (390, 298), (376, 284), (346, 278)], (56, 60, 78)); l.line([(346, 278), (376, 284)], (244, 248, 252), 3)
    for x, y, q, a in ((400, 312, 52, -.6), (438, 306, 64, .5), (476, 300, 58, -.9), (508, 312, 48, .7), (454, 320, 70, .1)): l.line([(x - q * math.cos(a) / 2, y - q * math.sin(a) / 2), (x + q * math.cos(a) / 2, y + q * math.sin(a) / 2)], (66, 54, 56), 6)
    heap(l, 366, 546, 340, 46, c, 120); heap(l, 390, 520, 344, 30, (62, 66, 84), 50); heap(l, 300, 610, 362, 16, (196, 206, 218), 60); l.onto(im); smoke(im, 440, 296, 220, 26, (78, 80, 92)); smoke(im, 506, 300, 180, 20, (92, 94, 106))
    l = Layer()
    for x, s in ((330, 1), (372, 1.1), (560, 1.1), (604, 1)): y = 374; l.poly([(x - 6 * s, y), (x + 6 * s, y), (x + 5 * s, y - 19 * s), (x - 5 * s, y - 19 * s)], (86, 92, 120)); l.oval(x, y - 23 * s, 4.4 * s, 5 * s, (206, 176, 146)); l.poly([(x - 7 * s, y - 24 * s), (x + 7 * s, y - 24 * s), (x, y - 32 * s)], (52, 54, 70)); l.line([(x + 4 * s, y - 9 * s), (x + 14 * s, y - 3 * s)], (40, 40, 50), 1.8)
    for _ in range(500): q = R(.5, 2); l.oval(R(0, W), R(0, H), q, q, (255, 255, 255), 190)
    l.onto(im, .2); return im


def allied_hq(gone=False):
    im = sky((104, 128, 158), (168, 184, 196), (220, 216, 200)); clouds(im, 10, 120); land(im, 210, 60, 23, (134, 150, 168)); haze(im, 214, 40, (214, 220, 222), 200); l = Layer(); rock_ = (138, 122, 104)
    for x, w, h, k in ((90, 190, 250, .9), (256, 150, 190, 1), (650, 160, 200, .96), (820, 210, 270, .86)): l.poly([(x - w / 2, 405), (x - w * .4, 405 - h * .7), (x - w * .2, 405 - h), (x + w * .16, 405 - h * .96), (x + w * .36, 405 - h * .6), (x + w / 2, 405)], tint(rock_, k)); l.poly([(x + w * .02, 405), (x + w * .06, 405 - h * .97), (x + w * .16, 405 - h * .96), (x + w * .36, 405 - h * .6), (x + w / 2, 405)], tint(rock_, k * .74)); [l.line([(u := x + R(-.4, .4) * w, v := 405 - h * R(.1, .8)), (u + R(-4, 4), v + R(14, 46))], tint(rock_, k * R(.6, 1.1)), 1.8, 150) for _ in range(40)]; l.poly([(x - w * .27, 405 - h * .9), (x - w * .2, 405 - h), (x + w * .16, 405 - h * .96), (x + w * .2, 405 - h * .88)], (122, 142, 92))
    l.onto(im); haze(im, 330, 46, (222, 222, 212), 170); l = Layer()
    if gone:
        earth = (128, 106, 84); l.rect(-5, 322, W + 5, H + 5, tint(earth, 1.1))
        for i in range(26): t = i / 25; l.oval(450, 352 + 10 * t, 400 * (1 - t * .75), 46 * (1 - t * .75), tint(earth, 1.05 - .62 * t))
        for i in range(80): a = i / 80 * math.tau; p = lambda k: (450 + 392 * k * math.cos(a), 354 + 45 * k * math.sin(a)); l.line([p(R(.35, .5)), p(R(.8, .98))], tint(earth, R(.45, .75)), R(1, 2), 140)
        for x0, x1, h in ((40, 170, 34), (740, 880, 38), (190, 300, 16), (620, 720, 18)): heap(l, x0, x1, 344, h, (170, 160, 142), 60)
        for x, a in ((120, -1.1), (150, .5), (790, 1.2), (832, -.6)): l.line([(x, 340), (x + 46 * math.cos(a), 340 - abs(46 * math.sin(a)))], (92, 66, 50), 5)
        l.poly([(84, 330), (168, 318), (156, 304), (104, 312)], (56, 82, 124)); l.line([(812, 338), (822, 284)], (84, 62, 48), 3); l.poly([(822, 284), (858, 292), (846, 300), (856, 310), (819, 304)], (170, 52, 42)); l.onto(im)
        for x, h, w in ((450, 330, 60), (380, 250, 34), (536, 270, 38)): smoke(im, x, 362, h, w, (84, 76, 72), 130)
        haze(im, 330, 40, (214, 198, 172), 130); return im
    stone, tile = (226, 214, 188), (62, 88, 132)
    l.poly([(210, 405), (236, 318), (300, 300), (600, 300), (664, 318), (690, 405)], tint(rock_, .9)); [l.line([(u := R(226, 674), R(312, 340)), (u + R(-5, 5), 400)], tint(rock_, R(.6, .8)), 2, 150) for _ in range(50)]
    for w, y, h, n in ((330, 318, 62, 11), (250, 254, 50, 8), (170, 202, 44, 5), (96, 156, 38, 3)):
        l.rect(450 - w / 2, y - h, 450 + w / 2, y, stone); l.rect(450 + w * .22, y - h, 450 + w / 2, y, tint(stone, .8)); l.rect(450 - w / 2, y - 7, 450 + w / 2, y, tint(stone, .64))
        for i in range(n): u = 450 - w / 2 + w * (i + .5) / n; l.rect(u - 6, y - h * .66, u + 6, y - h * .3, (74, 58, 50)); l.line([(u, y - h * .66), (u, y - h * .3)], (236, 196, 116), 2)
        l.poly([(450 - w * .58 - 10, y - h + 6), (450 + w * .58 + 10, y - h + 6), (450 + w * .46, y - h - 14), (450 - w * .46, y - h - 14)], tile); l.poly([(450 + w * .16, y - h + 6), (450 + w * .58 + 10, y - h + 6), (450 + w * .46, y - h - 14), (450 + w * .2, y - h - 14)], tint(tile, .76)); l.line([(450 - w * .58 - 10, y - h + 6), (450 + w * .58 + 10, y - h + 6)], tint(tile, .5), 2.4)
    l.rect(424, 276, 476, 318, (70, 46, 36)); l.line([(450, 276), (450, 318)], (40, 26, 22), 2); l.poly([(396, 280), (504, 280), (486, 262), (414, 262)], (150, 52, 42))
    for i, (c, m) in enumerate((((192, 56, 42), "火"), ((216, 166, 74), "風"), ((70, 126, 172), "水"), ((222, 186, 66), "雷"), ((140, 106, 78), "土"))):
        x = (216, 296, 372, 520, 604)[i]; y = 356; l.line([(x, y + 22), (x, y - 62)], (70, 50, 40), 3.4); l.poly([(x + 2, y - 60), (x + 38, y - 56), (x + 34, y - 36), (x + 38, y - 16), (x + 2, y - 20)], c); text(l, x + 18, y - 38, m, 17, (252, 246, 230))
    l.poly([(400, 405), (430, 320), (470, 320), (500, 405)], (206, 190, 156)); [l.line([(430 - 30 * t, 320 + 85 * t), (470 + 30 * t, 320 + 85 * t)], (150, 134, 106), 1.6) for t in (i / 12 for i in range(13))]
    for _ in range(26): x = random.choice((R(232, 392), R(508, 668))); y = R(368, 396); l.poly([(x - 4, y), (x + 4, y), (x + 3, y - 14), (x - 3, y - 14)], random.choice(((76, 98, 70), (92, 88, 96), (70, 84, 118)))); l.oval(x, y - 17, 3, 3.4, (222, 184, 148)); l.line([(x - 3, y - 18), (x + 3, y - 18)], (206, 214, 220), 1.4)
    l.onto(im); return im


def trunk(im, x, base, top, w, c, bloom):
    l = Layer(); n = 160
    for s, y, d, h in ((-1, .36, 150, 92), (1, .28, 170, 104), (-1, .16, 96, 74), (1, .1, 110, 84)): v = top + (base - top) * y; root(l, [(x, v + 16), (x + s * d * .4, v - h * .1), (x + s * d * .8, v - h * .5), (x + s * d, v - h)], w * .34, c)
    for i in range(n):
        t = i / n; y = base - (base - top) * t; q = w * ((1 - t) ** 2.2 * .9 + .3 + .06 * math.sin(t * 20)); u = x + math.sin(t * 6) * w * .1
        for k in range(12): v = k / 12; l.rect(u - q + 2 * q * v, y - (base - top) / n - 1.5, u - q + 2 * q * (v + 1 / 12) + .6, y, tint(c, 1.2 - .74 * v + .07 * math.sin(k * 5 + t * 14)))
    for i in range(7):  # it twists
        run = []
        for j in range(40): t = j / 39; q = w * ((1 - t) ** 2.2 * .9 + .3); run.append((x + math.sin(t * 6) * w * .1 + q * .92 * math.sin(i * .9 + t * 5), base - (base - top) * t))
        l.line(run, tint(c, .5 + .1 * (i % 3)), 2.2, 170)
    if bloom:
        for i in range(9): a = math.radians(-172 + i * 20.5); q = 86 if i % 2 else 96; p = lambda r, da: (x + r * math.cos(a + da), top + r * .86 * math.sin(a + da)); f = (226, 214, 226) if i % 2 else (196, 178, 200); l.poly([(x, top + 6), p(q * .5, -.2), p(q * .86, -.12), p(q, 0), p(q * .86, .12), p(q * .5, .2)], f); l.line([(x, top + 6), p(q * .9, 0)], tint(f, .72), 1.6)
        l.oval(x, top - 6, 27, 27, (150, 22, 38)); l.oval(x - 3, top - 9, 21, 21, (188, 40, 50)); [l.d.ellipse([(x - q) * l.im.width / W, (top - 6 - q) * l.im.height / H, (x + q) * l.im.width / W, (top - 6 + q) * l.im.height / H], outline=(50, 4, 14, 255), width=4) for q in (9, 17, 25)]; l.oval(x, top - 6, 4, 4, (40, 4, 12))
    else:
        bud = lambda k: [(x + k * u, top + 12 + v) for u, v in ((-10, 0), (-34, -26), (-38, -52), (-24, -82), (0, -112), (24, -82), (38, -52), (34, -26), (10, 0))]; l.poly(bud(1), (196, 180, 198)); l.poly(bud(.5), (226, 214, 226)); [l.line([(x, top + 10), (x + u, top - 34), (x, top - 98)], (134, 116, 140), 2) for u in (-26, -10, 12, 27)]
        for s in (-1, 1): l.poly([(x, top + 16), (x + s * 40, top - 10), (x + s * 46, top - 36), (x + s * 26, top - 14)], tint(c, .9))
    l.onto(im)


def god_tree(bloom=False):
    if bloom: im = sky((44, 10, 22), (98, 22, 32), (150, 52, 48)); red_moon(im, 700, 92, 74)
    else: im = sky((66, 74, 92), (128, 124, 124), (188, 166, 138)); clouds(im, 12, 120, (106, 108, 118))
    c = (150, 128, 108) if bloom else (156, 140, 116); land(im, 262, 30, 13, (86, 34, 40) if bloom else (124, 116, 112)); haze(im, 268, 40, (140, 50, 50) if bloom else (190, 172, 150), 170); land(im, 300, 12, 17, (74, 40, 38) if bloom else (124, 104, 82))
    l = Layer()
    for s, x1, y1, w in ((-1, 440, 344, 40), (1, 450, 350, 44), (-1, 300, 376, 44), (1, 310, 384, 46), (-1, 120, 398, 40), (1, 150, 404, 38)): root(l, [(450 + s * 30, 316), (450 + s * x1 * .34, 312 + (y1 - 316) * .3), (450 + s * x1 * .66, y1 - 34), (450 + s * x1, y1), (450 + s * (x1 + 90), y1 + 26)], w, c)
    l.onto(im); trunk(im, 450, 348, 128, 78, c, bloom); l = Layer()
    if bloom: [cocoon(l, x, y, s, .86) for x, y, s in ((92, 330, 15), (150, 352, 17), (232, 346, 14), (300, 366, 16), (612, 364, 16), (676, 346, 14), (756, 356, 17), (828, 334, 15))]
    else:
        for _ in range(30): x = random.choice((R(20, 330), R(570, 880))); y = R(350, 394); s = .6 + (y - 350) / 90; l.poly([(x - 4 * s, y), (x + 4 * s, y), (x + 3 * s, y - 15 * s), (x - 3 * s, y - 15 * s)], (62, 66, 74)); l.oval(x, y - 18 * s, 3 * s, 3.4 * s, (200, 166, 134))
        rocks(l, 50, 0, W, 340, 398, 4, 12, (132, 116, 98))
    l.onto(im); return im


def asleep():
    im = sky((36, 8, 20), (92, 20, 32), (156, 54, 50)); red_moon(im, 612, 104, 92); land(im, 236, 26, 19, (70, 24, 34)); haze(im, 244, 30, (142, 46, 48), 150); l = Layer()
    for _ in range(26): x = R(-10, W); y = R(262, 288); w = R(30, 56); house(l, x, y, w, w * .6, (122, 66, 62), (62, 26, 36), random.choice(("gable", "gable", "drum")), 2, 1, False)
    l.onto(im); haze(im, 286, 26, (120, 38, 44), 150); far = Layer()
    for x, y, s in ((120, 220, 12), (190, 236, 13), (262, 214, 12), (352, 232, 13), (430, 218, 12), (520, 238, 13), (700, 232, 13), (770, 214, 12), (838, 234, 13)): cocoon(far, x, y, s, .56)
    root(far, [(-20, 150), (180, 192), (400, 178), (640, 204), (930, 172)], 26, (96, 60, 60)); far.onto(im, .6); haze(im, 250, 60, (128, 40, 44), 90); l = Layer()
    for x, y, s, k in ((88, 268, 30, .9), (206, 290, 34, 1), (330, 262, 29, .88), (470, 300, 36, 1), (590, 272, 30, .9), (716, 292, 34, .98), (838, 262, 30, .88)): cocoon(l, x, y, s, k)
    root(l, [(-30, 60), (120, 176), (300, 198), (480, 214), (690, 206), (940, 130)], 52, (138, 108, 92)); root(l, [(930, 420), (760, 372), (520, 392), (280, 372), (-30, 404)], 50, (122, 92, 80)); root(l, [(-30, 300), (40, 340), (120, 384), (180, 420)], 34, (128, 98, 86)); l.onto(im); return im


def hospital_roof():
    im = hospital(); l = Layer()
    for i, x in enumerate((230, 300, 610, 676)):
        if i not in (1, 2): continue
        l.poly([(x - 7, 217), (x - 3, 211), (x + 1, 213), (x + 6, 210), (x + 7, 217), (x + 3, 223), (x - 4, 222)], (46, 50, 56))
        for q in range(9): u = -5 + q * 1.25; l.line([(x + u, 219), (x + u * 1.6, 238 + R(-3, 5)), (x + u * 1.9, 262 + R(0, 26))], random.choice(((198, 226, 236), (150, 196, 216), (232, 244, 246))), R(1.2, 2.6), 210)
        l.oval(x, 236, 26, 3.4, (150, 196, 216), 200)
    for x0, x1, y in ((352, 392, 196), (508, 546, 196)): l.poly([(x0, y - 9), (x0 + 9, y + 3), (x0 + 17, y - 1), (x0 + 24, y + 9), (x1, y - 9)], (120, 126, 128))
    for _ in range(16): x, y = R(240, 660), R(334, 350); q = R(2, 5); l.poly([(x - q, y), (x, y - q), (x + q, y)], (190, 192, 188))
    l.onto(im); return im


def samurai_bridge(broken=False):
    im = sky((112, 134, 156), (176, 190, 198), (224, 222, 208)); clouds(im, 8, 90); land(im, 176, 44, 29, (156, 172, 188)); haze(im, 190, 30, (222, 226, 226), 200); land(im, 224, 20, 33, (124, 140, 142)); l = Layer(); c = (112, 104, 98)
    for s, k in ((-1, 1), (1, .8)): l.poly([(450 + s * 470, 226), (450 + s * 372, 232), (450 + s * 340, 250), (450 + s * 330, 330), (450 + s * 290, H + 5), (450 + s * 470, H + 5)], tint(c, k)); [l.line([(x := 450 + s * R(330, 450), y := R(250, 380)), (x + R(-4, 4), y + R(12, 44))], tint(c, R(.6, 1.1) * k), 2, 150) for _ in range(90)]
    l.onto(im); haze(im, 392, 60, (214, 220, 222), 240); l = Layer(); stone = (178, 172, 160)
    hole = lambda x: abs(x - 470) < 92 if broken else False
    for x in range(140, 800, 110):  # piers that go down into the mist
        if hole(x): continue
        l.poly([(x - 22, 262), (x + 22, 262), (x + 30, H + 5), (x - 30, H + 5)], tint(stone, .74)); l.poly([(x + 4, 262), (x + 22, 262), (x + 30, H + 5), (x + 8, H + 5)], tint(stone, .56)); [l.line([(x - 26, y), (x + 26, y)], tint(stone, .5), 1.4, 150) for y in range(280, 400, 18)]
    bite = lambda y: math.sqrt(96 ** 2 - (y - 244) ** 2 * 6) if broken else 0  # as round as a ball
    for y in range(222, 266): k = (1.14 if y < 228 else 1 if y < 256 else .66); [l.rect(x0, y, x1, y + 1, tint(stone, k)) for x0, x1 in ((60, 470 - bite(y)), (470 + bite(y), 840)) if not 228 <= y < 236]
    for x in range(64, 832, 26):
        if not broken or abs(x + 4 - 470) > 98: l.rect(x, 226, x + 8, 238, tint(stone, .9))
        if not broken or abs(x + 6 - 470) > 98: l.line([(x + 6, 238), (x + 6, 265)], tint(stone, .72), 1.2)
    if broken:
        for s in (-1, 1): l.line([(470 + s * bite(y), y) for y in range(236, 267)], tint(stone, .4), 3)
        for _ in range(24): x, y = 470 + R(-120, 120), R(290, 350); q = R(2, 7); l.poly([(x - q, y), (x, y - q), (x + q, y + 1), (x, y + q * .6)], tint(stone, R(.5, .8)), 190)
    l.onto(im)
    l = Layer(); red = (138, 58, 46)
    for x in (104,):
        for u in (-34, 34): l.rect(x + u - 7, 122, x + u + 7, 238, red); l.rect(x + u + 2, 122, x + u + 7, 238, tint(red, .7)); l.rect(x + u - 11, 230, x + u + 11, 240, tint(stone, .8))
        l.rect(x - 54, 146, x + 54, 156, tint(red, .9)); l.poly([(x - 72, 126), (x + 72, 126), (x + 50, 100), (x - 50, 100)], (62, 70, 84)); l.poly([(x + 10, 126), (x + 72, 126), (x + 50, 100), (x + 18, 100)], (46, 52, 64)); l.line([(x - 52, 100), (x + 52, 100)], (92, 102, 118), 4)
    for _ in range(34): x = random.choice((R(-6, 90), R(812, W))); y = R(226, 250); pine(l, x, y, R(30, 66), (62, 88, 84))
    l.onto(im); haze(im, 372, 40, (218, 224, 226), 210); return im


def nara_pit():
    im = nara_forest(); l = Layer(); soil = (112, 84, 58); l.oval(470, 366, 262, 40, tint(soil, 1.24)); l.oval(470, 366, 236, 33, soil); l.oval(470, 370, 206, 26, tint(soil, .6)); heap(l, 300, 640, 388, 30, (146, 138, 124), 150); [l.line([(x := 470 + q * R(.6, 1) * 220, 372), (x + R(-10, 10), 372 + R(8, 18))], tint(soil, .5), 2) for q in (-1, 1) for _ in range(12)]; rocks(l, 26, 240, 700, 372, 398, 5, 12, (150, 142, 128)); l.onto(im); on(im, lambda l: (beast(l, 176, 366, 58, 1), beast(l, 776, 360, 50, -1, (170, 122, 80)))); return im


def waves_held():
    im = waves(); haze(im, 120, 120, (112, 122, 130), 120); l = Layer(); hull, sail = (54, 44, 48), (44, 42, 54)
    def ship(x, y, s):
        l.poly([(x - 70 * s, y - 16 * s), (x + 78 * s, y - 20 * s), (x + 60 * s, y + 14 * s), (x - 56 * s, y + 14 * s)], hull); l.poly([(x - 70 * s, y - 16 * s), (x + 78 * s, y - 20 * s), (x + 76 * s, y - 13 * s), (x - 67 * s, y - 9 * s)], (150, 48, 42)); l.rect(x + 26 * s, y - 40 * s, x + 62 * s, y - 18 * s, tint(hull, 1.5)); l.poly([(x + 18 * s, y - 38 * s), (x + 70 * s, y - 38 * s), (x + 58 * s, y - 50 * s), (x + 30 * s, y - 50 * s)], (90, 52, 50)); l.line([(x - 12 * s, y - 14 * s), (x - 12 * s, y - 118 * s)], (40, 32, 34), 3.4 * s)
        l.poly([(x - 50 * s, y - 112 * s), (x + 24 * s, y - 112 * s), (x + 20 * s, y - 34 * s), (x - 46 * s, y - 34 * s)], sail); [l.line([(x - 49 * s, y - v * s), (x + 23 * s, y - v * s)], tint(sail, 1.6), 1.6 * s) for v in (96, 80, 64, 48)]; l.oval(x - 13 * s, y - 74 * s, 13 * s, 13 * s, (176, 48, 42)); l.line([(x - 64 * s, y + 15 * s), (x + 64 * s, y + 15 * s)], (224, 234, 232), 1.6, 170)
    ship(250, 268, .62); ship(690, 262, .8); ship(180, 324, 1.15); l.onto(im)
    l = Layer()
    for x, y, s in ((318, 336, 1.1), (372, 333, 1.1), (438, 331, 1.05)): l.poly([(x - 8 * s, y), (x + 8 * s, y), (x + 9 * s, y - 28 * s), (x - 9 * s, y - 28 * s)], (58, 54, 66)); l.oval(x, y - 35 * s, 6.4 * s, 7 * s, (206, 166, 132)); l.oval(x, y - 39 * s, 6.8 * s, 4.4 * s, (44, 36, 36)); l.line([(x + 8 * s, y - 16 * s), (x + 24 * s, y - 34 * s)], (196, 202, 206), 2)
    l.onto(im); return im


ALL = {
    "waves-held": waves_held, "hospital-roof": hospital_roof, "nara-pit": nara_pit, "fire-temple-ruin": temple_ruin, "iron-ruin": iron_ruin, "samurai-bridge": samurai_bridge, "samurai-bridge-broken": lambda: samurai_bridge(True),
    "allied-hq": allied_hq, "allied-hq-gone": lambda: allied_hq(True), "god-tree": god_tree, "god-tree-bloom": lambda: god_tree(True), "asleep": asleep,
    "bridge-unfinished": lambda: bridge(58), "tenchi-broken": lambda: tenchi(True), "valley-broken": lambda: valley(True), "tanzaku-ruin": lambda: tanzaku(True),
    "konoha-crater": crater, "konoha-rebuilding": rebuilding,
    **{f"monument-{who}": (lambda who=who: monument(who)) for who in ("12", "123", "1234t", "1234tk", "1234tkn", "1234j", "1234jk", "1234jkn", "1234k", "1234kn")},
}
if __name__ == "__main__":
    paint(ALL)
