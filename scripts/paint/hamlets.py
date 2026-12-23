"""Build the smaller villages and towns on the ground hamlets.ts made, one picture each.

    python scripts/paint/hamlets.py <work folder> [name ...]
"""
import math
import random
import sys

import villages as v
from villages import INK, R, S, Town, boat, box, crag, tint, up
from PIL import Image, ImageDraw, ImageFilter

W, H = 900, 520
v.canvas(W, H, (1080, 624))
WOOD, PLASTER = (150, 112, 78), (226, 214, 190)
PINE, LEAF, BAMBOO = (52, 84, 62), (78, 112, 56), (112, 150, 66)


def spots(t, tries, lo, hi, gap=2):
    """Free ground, taken as it is handed out."""
    for _ in range(tries):
        x, y, r = R(10, W - 10), R(20, H - 6), R(lo, hi)
        if t.free(x, y, r + 1):
            t.take(x, y, r + gap)
            yield x, y, r


def homes(t, walls, roofs, tries=((500, 15, 19), (1500, 11, 14), (4000, 8, 10)), kind="gable"):
    for args in tries:
        for x, y, r in spots(t, *args):
            c, f = tint(random.choice(walls), R(.92, 1.07)), tint(random.choice(roofs), R(.9, 1.1))
            if kind == "gable":
                t.gable(x, y + r * .3, r * 1.65, r * 1.15, random.choice((0, 0, .25, -.25, math.pi / 2)), r * R(.55, .8), c, f)
            elif kind == "crag":
                crag(t, x, y, r * .95, r * R(1, 2), c, f, 1)
            else:
                t.drum(x, y, r * .92, r * R(.7, 1.4), c, f, random.choice(kind), 1 + (r > 13))


def woods(t, step, lo, hi, colours, keep=lambda x, y: True, pine=False):
    """Trees over all ground that isn't lived on, wet, or steep rock."""
    px, wet, room = t.im.resize((W, H)).load(), t.wet.load(), t.mask0.load()
    for y in range(4, H + 8, step):
        for x in range(0, W, step):
            a, b = min(W - 1, max(0, x + R(-step * .45, step * .45))), min(H - 1, max(0, y + R(-step * .45, step * .45)))
            if wet[int(a), int(b)] or room[int(a), int(b)] or not keep(a, b):
                continue
            (conifer if pine else t.tree)(*((t, a, b, R(lo, hi), random.choice(colours)) if pine else (a, b, R(lo, hi), random.choice(colours))))


def conifer(t, x, y, s, c, snow=False):
    def go():
        t.sd.polygon(up([(x - s * .3, y), (x + s * .3, y), (x + s * .9, y + s * .5)]), fill=130)
        for k in range(4):
            w, a, b = s * .42 * (1 - k * .22), y - s * .3 * k, y - s * (.3 * k + .55)
            t.d.polygon(up([(x - w, a), (x + w, a), (x, b)]), fill=tint(c, .7 + .13 * k) + (255,))
            t.d.polygon(up([(x - w, a), (x - w * .1, a), (x, b)]), fill=((236, 242, 248) if snow else tint(c, 1.05 + .13 * k)) + (255,))
    t.todo.append((y, go))


def stalk(t, x, y, s, c=BAMBOO):
    """A clump of bamboo."""
    def go():
        for _ in range(4):
            u, h = x + R(-s * .4, s * .4), s * R(1.3, 2.1)
            k = R(-.15, .15) * h
            t.d.line(up([(u, y), (u + k * .4, y - h * .6), (u + k, y - h)]), fill=tint(c, R(.7, 1)) + (255,), width=round(1.3 * S))
            for i in range(6):
                q = y - h * R(.45, 1.05); a = R(0, math.tau)
                t.d.polygon(up([(u + k * .7, q), (u + k * .7 + s * .5 * math.cos(a), q + s * .24 * math.sin(a) - 1), (u + k * .7 + s * .4 * math.cos(a + .3), q + s * .24 * math.sin(a + .3))]), fill=tint(c, R(.85, 1.35)) + (255,))
        t.sd.ellipse([(x - s * .4) * S, (y - s * .2) * S, (x + s) * S, (y + s * .4) * S], fill=100)
    t.todo.append((y, go))


def smoke(t, x, y, n=7, c=(238, 236, 232)):
    def go():
        for i in range(n):
            r = 2.4 + i * 1.25
            puff = Image.new("L", (int(r * 4 * S), int(r * 4 * S)), 0)
            ImageDraw.Draw(puff).ellipse([r * S, r * S, r * 3 * S, r * 3 * S], fill=int(150 * (1 - i / n)))
            puff = puff.filter(ImageFilter.GaussianBlur(r * .4 * S))
            t.top.paste(c + (255,), (int((x + i * i * .5 - r * 2) * S), int((y - i * 5 - r * 2) * S)), puff)
    t.todo.append((5000, go))


def field(t, pts, c, rows=8):
    t.d2 = ImageDraw.Draw(t.im); t.d2.polygon(up(pts), fill=c, outline=tint(c, .6))
    (a, b, e, f) = pts
    for i in range(1, rows):
        k = i / rows; t.d2.line(up([(a[0] + (f[0] - a[0]) * k, a[1] + (f[1] - a[1]) * k), (b[0] + (e[0] - b[0]) * k, b[1] + (e[1] - b[1]) * k)]), fill=tint(c, .78), width=2 * S)
    t.q.polygon(pts, fill=0)


def keep(t, x, y, w, h, n, wall, roof):
    """A castle: storeys that shrink, each with its own roof."""
    t.take(x, y, w * .75)
    for i in range(n):
        k = 1 - i * .24
        t.gable(x, y - i * h - i * .5, w * k, w * .62 * k, 0, h, wall, roof)
        for j in (-2, -1):
            pass
        t.todo[-2] = (y + 2 + i, t.todo[-2][1]); t.todo[-1] = (y + 2.5 + i, t.todo[-1][1])


def town(name):
    t = Town(name)
    t.mask0 = t.open.copy()
    return t


DIRT, EDGE = (222, 202, 160), (112, 92, 62)


def otogakure():
    t = town("otogakure")
    t.road([(190, 540), (200, 440), (330, 330), (440, 250), (470, 188)], 9, DIRT, EDGE)
    homes(t, [PLASTER, WOOD], [(140, 112, 72), (156, 128, 84)], ((300, 11, 14),))
    t.block(box(470, 178, 58, 26, 0), 24, (112, 110, 116), (134, 132, 136), 0)
    def door():
        t.d.rectangle([457 * S, 170 * S, 483 * S, 191 * S], fill=(20, 18, 26, 255), outline=INK + (255,))
        for i in range(5):
            t.d.rectangle([(456 - i) * S, (191 + i * 2.6) * S, (484 + i) * S, (193.6 + i * 2.6) * S], fill=tint((172, 170, 170), 1 - i * .04) + (255,), outline=INK + (255,))
        for x in (450, 490): t.d.line(up([(x, 192), (x, 176)]), fill=(70, 50, 40, 255), width=2 * S); t.d.ellipse([(x - 2.5) * S, 170 * S, (x + 2.5) * S, 177 * S], fill=(250, 178, 74, 255))
    t.todo.append((205, door))
    for _ in range(120):
        x, y = random.choice(((R(20, 150), R(30, 150)), (R(700, 890), R(180, 330)), (R(380, 440), R(120, 200)), (R(500, 580), R(120, 210)), (R(260, 420), R(440, 515))))
        stalk(t, x, y, R(11, 17))
    t.bridge((262, 366), (272, 398), 9, -4, WOOD, True)
    t.save()


def kusagakure():
    t = town("kusagakure")
    decks = []
    for x, y, r in spots(t, 3000, 20, 26, 7):
        decks.append((x, y, r))
        def deck(x=x, y=y, r=r):  # a platform high in the canopy
            t.sd.ellipse([(x - r + 16) * S, (y - r * .6 + 12) * S, (x + r + 16) * S, (y + r * .7 + 12) * S], fill=140)
            for u in (-.7, 0, .7): t.d.rectangle([(x + u * r - 1.6) * S, (y - 16) * S, (x + u * r + 1.6) * S, (y + r * .5) * S], fill=(92, 66, 44, 255))
            t.disc(x, y - 16, r, r * .7, (134, 100, 66)); t.disc(x, y - 18, r * .94, r * .64, (176, 138, 92))
        t.todo.append((y - 1, deck))
        t.drum(x - r * .2, y - 18, r * .5, r * .55, WOOD, random.choice([(108, 134, 62), (134, 118, 66), (92, 120, 72)]), "cone", 1, y)
        if r > 23.5: t.drum(x + r * .5, y - 14, r * .28, r * .35, WOOD, (124, 128, 66), "cone", 0, y + .1)
    done = set()
    for i, a in enumerate(decks):
        for j in sorted(range(len(decks)), key=lambda j: math.dist(a[:2], decks[j][:2]))[1:3]:
            b = decks[j]; L = math.dist(a[:2], b[:2])
            if (min(i, j), max(i, j)) in done or L > 150: continue
            done.add((min(i, j), max(i, j))); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            t.bridge((a[0] + ux * a[2] * .9, a[1] - 17 + uy * a[2] * .6), (b[0] - ux * b[2] * .9, b[1] - 17 - uy * b[2] * .6), 5, 6, (150, 110, 70), True)
    for x, y, r in spots(t, 260, 9, 13): # hollows under the grass, and giant mushrooms
        if random.random() < .35: t.todo.append((y, lambda x=x, y=y, r=r: (t.disc(x, y, r, r * .6, (92, 108, 48)), t.disc(x, y + 1, r * .7, r * .4, (26, 24, 20)))))
        else: t.drum(x, y, r * .3, r * 1.2, (222, 208, 176), (188, 92, 70), "dome", 0); t.drum(x, y - r * 1.1, r * .8, 1, (222, 208, 176), random.choice([(188, 92, 70), (196, 150, 92)]), "dome", 0, y + .1)
    wet = t.wet.load()
    for _ in range(1500):
        x, y = R(0, W - 1), R(6, H - 1)
        if not wet[int(x), int(y)] and (t.free(x, y, 6) or not t.mask0.getpixel((int(x), int(y)))): t.take(x, y, 7); stalk(t, x, y, R(12, 21), random.choice([BAMBOO, (128, 156, 70), (98, 138, 68)]))
    t.save()


def takigakure():
    t = town("takigakure")
    def fall():
        for _ in range(420):
            x = 457 + random.gauss(0, 14)
            if abs(x - 457) < 29: y = R(404, 448); t.d.line(up([(x, y), (x + R(-1, 1), y + R(18, 52))]), fill=random.choice([(255, 255, 255), (222, 238, 244), (160, 200, 214)]) + (230,), width=round(R(1, 2.6) * S))
    t.todo.append((0, fall))
    def giant():
        x, y = 450, 300
        t.sd.ellipse([400 * S, 258 * S, 560 * S, 352 * S], fill=150)
        for a in range(-60, 61, 20): t.d.polygon(up([(x - 9, y - 26), (x + 9, y - 26), (x + a * .8 + 5, y + 6 - abs(a) * .1), (x + a * .8 - 5, y + 8 - abs(a) * .1)]), fill=(112, 82, 56, 255), outline=INK + (255,))
        t.d.polygon(up([(x - 14, y), (x - 9, y - 60), (x + 9, y - 60), (x + 14, y)]), fill=(132, 98, 66, 255), outline=INK + (255,))
        for _ in range(170):
            a, q = R(0, math.tau), math.sqrt(R(0, 1)); u, w, r = x + 78 * q * math.cos(a), y - 88 + 46 * q * math.sin(a), R(8, 16)
            t.d.ellipse([(u - r) * S, (w - r * .8) * S, (u + r) * S, (w + r * .8) * S], fill=tint((72, 116, 62), 1.32 - .55 * (w - y + 134) / 92 - .2 * (u - x) / 78) + (255,))
    t.todo.append((304, giant))
    homes(t, [PLASTER, (206, 192, 160), WOOD], [(84, 116, 104), (106, 128, 86), (122, 96, 70)])
    t.bridge((312, 316), (384, 296), 8, -6, WOOD, True); t.bridge((516, 296), (592, 316), 8, -6, WOOD, True)
    woods(t, 13, 14, 22, [(58, 92, 48), (70, 106, 54), (50, 82, 50)], lambda x, y: y > 128 and (abs(x - 450) > 95 or y > 350))
    t.save()


def yugakure():
    t = town("yugakure")
    for p in ([(60, 300), (240, 250), (450, 270), (690, 300), (850, 260)], [(330, 60), (360, 200), (350, 380), (360, 500)], [(560, 80), (540, 240), (610, 330), (600, 500)]): t.road(p, 10, (218, 206, 176), EDGE)
    for x, y, w in ((285, 215, 54), (560, 215, 58), (620, 330, 54)): t.take(x, y, w * .55); t.gable(x, y, w, w * .5, 0, 20, PLASTER, (108, 70, 84)); t.gable(x, y - 21, w * .62, w * .32, 0, 11, PLASTER, (108, 70, 84)); t.todo[-2] = (y + 16, t.todo[-2][1]); t.todo[-1] = (y + 17, t.todo[-1][1])
    homes(t, [PLASTER, WOOD, (206, 182, 150)], [(128, 82, 92), (96, 88, 112), (152, 98, 78)])
    t.bridge((432, 268), (462, 272), 10, -5, (178, 72, 58), True); t.bridge((424, 385), (478, 385), 9, -5, (178, 72, 58), True)
    woods(t, 14, 13, 20, [LEAF, (92, 122, 62), (74, 104, 58), (66, 98, 52), (86, 114, 60), (228, 166, 184)])
    t.save()


def shimogakure():
    t = town("shimogakure")
    t.road([(420, 530), (440, 400), (410, 260), (430, 120)], 11, (196, 202, 210), (132, 142, 158)); t.road([(170, 230), (410, 250), (660, 220)], 10, (196, 202, 210), (132, 142, 158))
    keep(t, 420, 175, 62, 17, 3, (206, 206, 212), (232, 238, 246))
    homes(t, [(150, 124, 104), (176, 160, 144), (128, 108, 96)], [(228, 236, 244), (238, 243, 249), (214, 224, 236)])
    t.bridge((428, 386), (424, 424), 10, -4, WOOD, True)
    px = t.im.resize((W, H)).load(); wet = t.wet.load()
    for _ in range(900):
        x, y = R(0, W - 1), R(10, H - 1)
        if not wet[int(x), int(y)] and not t.mask0.getpixel((int(x), int(y))): conifer(t, x, y, R(15, 27), (64, 92, 92), True)
    t.save()


def hoshigakure():
    t = town("hoshigakure")
    t.road([(420, 330), (520, 300), (560, 225), (640, 250)], 10, DIRT, EDGE); t.road([(520, 300), (700, 340)], 10, DIRT, EDGE)
    t.todo.append((195, lambda: [t.disc(640, 192, 11, 8, (92, 78, 104)), t.disc(637, 189, 6, 4, (196, 170, 224), False)]))
    t.drum(545, 245, 34, 26, (206, 196, 178), (92, 84, 124), "cone", 2); t.take(545, 245, 42)
    t.sign(545, 250, "星", 13, (92, 60, 130), (244, 236, 216))
    homes(t, [PLASTER, (198, 182, 158)], [(92, 84, 124), (112, 96, 132), (132, 104, 92)])
    t.road([(420, 330), (290, 352)], 9, DIRT, EDGE); t.bridge((206, 360), (292, 350), 8, 3, WOOD, True)
    woods(t, 13, 14, 22, [(56, 88, 52), (68, 102, 56), (50, 80, 58)], lambda x, y: t.im.getpixel((int(x * S), int(y * S)))[2] < 105 and math.hypot((x - 640) / 1.35, y - 190) > 66)
    t.save()


def tanigakure():
    t = town("tanigakure")
    homes(t, [(206, 184, 146), (186, 164, 130), WOOD], [(142, 104, 76), (118, 124, 88), (164, 120, 84)])
    for a, b in (((250, 172), (262, 268)), ((440, 232), (420, 330)), ((590, 236), (585, 344)), ((712, 270), (690, 376))): t.bridge(a, b, 9, 0, (148, 100, 64), True)
    woods(t, 13, 14, 21, [LEAF, (66, 98, 52), (86, 116, 60)], lambda x, y: t.im.getpixel((int(x * S), int(y * S)))[1] > t.im.getpixel((int(x * S), int(y * S)))[0] + 8)
    t.save()


def tsukigakure():
    t = town("tsukigakure")
    t.drum(450, 100, 40, 14, (168, 172, 196), (196, 200, 220), order=90); t.drum(450, 98, 28, 44, (178, 182, 206), (228, 226, 200), "dome", 3); t.take(450, 100, 50); t.sign(450, 108, "月", 14, (70, 74, 120), (248, 242, 210))
    homes(t, [(168, 170, 192), (150, 154, 180), (186, 186, 204)], [(84, 92, 138), (70, 82, 122), (104, 104, 148)])
    lamps = [(x, y) for x, y, _ in spots(t, 500, 3, 4, 5)]
    woods(t, 13, 14, 21, [(38, 66, 74), (46, 76, 80), (34, 58, 74)])
    def light():
        for x, y in lamps: t.d.ellipse([(x - 2) * S, (y - 6) * S, (x + 2) * S, (y - 2) * S], fill=(255, 226, 140, 255))
    t.todo.append((900, light)); t.save()


def jomae():
    t = town("jomae")
    for i, m in enumerate(((282, 172), (180, 108))):  # walls within walls, each gate on another side
        a, b = m; g = 26
        gate = [(450 - a, 262 - b), (450 + a, 262 - b), (450 + a, 262 + b), (450 - a, 262 + b)]
        if i == 0: t.rampart([(450 - g, 262 + b), gate[3], gate[0], gate[1], gate[2], (450 + g, 262 + b)], 9, 14, (184, 176, 156))
        else: t.rampart([(450 - g, 262 - b), gate[0], gate[3], gate[2], gate[1], (450 + g, 262 - b)], 8, 13, (190, 182, 162))
    t.road([(450, 520), (450, 415), (232, 400), (232, 130), (450, 130), (450, 230)], 9, DIRT, EDGE)
    keep(t, 450, 268, 74, 20, 3, PLASTER, (72, 82, 96))
    homes(t, [PLASTER, (204, 194, 170)], [(78, 88, 102), (96, 98, 104), (112, 92, 84)])
    t.bridge((450, 462), (450, 496), 13, -4, WOOD, True)
    woods(t, 21, 12, 19, [(98, 122, 66), (112, 130, 72)], lambda x, y: random.random() < .55)
    t.save()


def ishigakure():
    t = town("ishigakure")
    homes(t, [(182, 170, 146), (166, 156, 136), (196, 184, 158)], [(196, 184, 160), (164, 118, 92), (146, 144, 126)], kind="crag")
    for _ in range(170): t.boulder(R(0, W), R(20, H), R(4, 13), (150, 142, 128))
    t.save()


def uzushiogakure():
    t = town("uzushiogakure")
    p = [(455 + (14 + 13.2 * a) * math.cos(a) * 1.35, 262 + (14 + 13.2 * a) * math.sin(a) * .85) for a in [i * .16 for i in range(76)]]
    t.road(p, 9, (220, 210, 184), (112, 104, 84))  # one street, wound like the clan's crest
    t.drum(455, 262, 26, 34, (206, 196, 176), (176, 66, 48), "dome", 2); t.take(455, 262, 30)
    homes(t, [(214, 206, 186), (196, 188, 168)], [(182, 74, 54), (162, 84, 62), (150, 116, 90)], kind=("dome", "cone", "flat"))
    for x, y in ((180, 300), (720, 215), (450, 455)): boat(t, x, y, 22, R(-.3, .3), True)
    woods(t, 15, 12, 18, [(84, 118, 62), (98, 130, 70)], lambda x, y: random.random() < .6)
    t.save()


def takumi():
    t = town("takumi")
    t.road([(-10, 290), (200, 270), (420, 265), (640, 300)], 12, DIRT, EDGE); t.road([(420, 110), (420, 430)], 11, DIRT, EDGE)
    for x, y in ((300, 200), (520, 190), (310, 350), (530, 370), (180, 200), (420, 120)):  # forges
        t.take(x, y, 27); t.gable(x, y, 48, 30, 0, 17, (138, 116, 98), (84, 80, 84)); t.drum(x + 16, y - 16, 5, 32, (120, 84, 68), (60, 50, 48), "flat", 0, y + 20); smoke(t, x + 16, y - 52, 8, (206, 202, 200))
        def fire(x=x, y=y): t.d.rectangle([(x - 14) * S, (y + 4) * S, (x + 2) * S, (y + 14.5) * S], fill=(250, 150, 54, 255), outline=INK + (255,)); t.d.rectangle([(x - 10) * S, (y + 9) * S, (x - 2) * S, (y + 14) * S], fill=(255, 226, 130, 255))
        t.todo.append((y + 21, fire))
    homes(t, [WOOD, (172, 150, 120), PLASTER], [(96, 88, 88), (118, 92, 76), (84, 96, 100)])
    woods(t, 13, 14, 21, [LEAF, (60, 92, 50), (88, 116, 58)], lambda x, y: t.im.getpixel((int(x * S), int(y * S)))[1] > t.im.getpixel((int(x * S), int(y * S)))[0] + 6)
    t.save()


def ceramic():
    t = town("ceramic")
    TILE = [(66, 122, 142), (196, 106, 66), (84, 142, 120), (212, 150, 84)]
    t.road([(450, 530), (450, 330)], 13, DIRT, EDGE); t.road([(130, 262), (770, 262)], 11, DIRT, EDGE)
    t.take(450, 240, 62); t.gable(450, 256, 104, 34, 0, 24, PLASTER, (66, 122, 142)); t.gable(450, 236, 58, 26, 0, 40, PLASTER, (66, 122, 142)); t.todo[-2] = (270, t.todo[-2][1]); t.todo[-1] = (270.5, t.todo[-1][1]); t.todo[-4] = (271, t.todo[-4][1]); t.todo[-3] = (272, t.todo[-3][1])
    for x, y, r in spots(t, 60, 17, 18, 3):  # kilns
        t.drum(x, y, r * .85, 12, (190, 116, 78), (174, 98, 66), "dome", 0); t.drum(x + r * .3, y - 8, 4.4, 40, (178, 108, 76), (96, 62, 50), "flat", 0, y + .5)
        if random.random() < .6: smoke(t, x + r * .3, y - 52, 7)
    homes(t, [(232, 208, 172), (220, 192, 152)], TILE)
    woods(t, 18, 14, 21, [(106, 128, 58), (124, 138, 66), (92, 116, 56)], lambda x, y: random.random() < .8)
    t.save()


def bamboo():
    t = town("bamboo")
    t.road([(450, 530), (440, 390), (450, 250), (420, 110)], 10, DIRT, EDGE)
    homes(t, [(190, 178, 112), (172, 164, 98), (202, 188, 128)], [(150, 152, 84), (168, 158, 92), (134, 140, 78)])
    t.bridge((442, 335), (442, 368), 10, -4, (168, 164, 92), True)
    wet = t.wet.load()
    for y in range(20, H + 14, 12):
        for x in range(0, W, 12):
            a, b = min(W - 1, max(0, x + R(-5, 5))), min(H - 1, y + R(-5, 5))
            if not wet[int(a), int(b)] and not t.mask0.getpixel((int(a), int(b))) and abs(a - 445) > 14: stalk(t, a, b, R(12, 20), random.choice([BAMBOO, (126, 160, 72), (98, 136, 60)]))
    t.save()


def nadeshiko():
    t = town("nadeshiko")
    WALL = (190, 172, 146)
    for (x, y), a, b in (((190, 285), 76, 98), ((450, 255), 88, 116), ((715, 290), 76, 98)):
        t.rampart([(x + a * math.cos(math.tau * i / 8 + .39), y + b * math.sin(math.tau * i / 8 + .39)) for i in range(9)], 8, 13, WALL)
        keep(t, x, y - 8, 52, 17, 3, (214, 198, 172), (184, 92, 112))
    homes(t, [(208, 190, 160), (196, 176, 148)], [(178, 96, 110), (196, 120, 126), (152, 92, 84)], ((400, 12, 15), (1600, 8, 11)))
    t.bridge((276, 292), (352, 276), 11, 8, (150, 96, 66), True); t.bridge((548, 276), (628, 292), 11, 8, (150, 96, 66), True)
    woods(t, 13, 14, 21, [(58, 92, 50), (72, 106, 54), (50, 82, 48)], lambda x, y: t.im.getpixel((int(x * S), int(y * S)))[1] > t.im.getpixel((int(x * S), int(y * S)))[0] + 6)
    t.save()


def roran():
    t = town("roran")
    for i in range(8): a = i * math.pi / 4; t.road([(450, 262), (450 + 330 * math.cos(a), 262 + 205 * math.sin(a))], 11, (242, 214, 160), (166, 116, 72))
    t.take(450, 262, 58); t.drum(450, 276, 46, 18, (226, 198, 152), (238, 212, 168), order=240); t.drum(450, 268, 30, 66, (234, 206, 160), (206, 160, 74), "dome", 4)
    for x, y in ((408, 276), (492, 276), (424, 298), (476, 298)): t.drum(x, y, 9, 46, (226, 196, 150), (196, 92, 62), "cone", 3)
    for x, y, r in spots(t, 260, 13, 17, 6): t.drum(x, y, r * .75, R(54, 92), tint((224, 188, 138), R(.88, 1.1)), random.choice([(206, 160, 84), (188, 94, 66), (112, 150, 150)]), random.choice(("dome", "cone")), 6)
    homes(t, [(230, 200, 150), (216, 180, 130)], [(236, 206, 156), (204, 124, 82)], ((1500, 9, 13), (3000, 7, 9)), ("flat", "dome"))
    t.rampart([(450 + 326 * math.cos(math.tau * i / 14), 262 + 212 * math.sin(math.tau * i / 14)) for i in range(15)], 9, 15, (206, 162, 112))
    t.save()


def degarashi():
    t = town("degarashi")
    t.road([(-10, 262), (260, 250), (500, 262)], 13, DIRT, EDGE); t.road([(520, 60), (500, 262), (480, 480)], 12, DIRT, EDGE)
    wet = t.wet.load()
    for y in (90, 165, 262, 345, 430):
        x = next(u for u in range(420, 899) if wet[u, y])
        t.block(box(x + 42, y, 96, 11, 0), 3, (112, 82, 58), (164, 128, 90), 0, False)
        for k in (-1, 1): boat(t, x + R(30, 78), y + 17 * k, R(24, 34), R(-.1, .1), random.random() < .7)
    for _ in range(6): boat(t, R(760, 880), R(60, 480), R(26, 40), R(-.4, .4), True)
    homes(t, [PLASTER, (212, 196, 168), WOOD], [(84, 110, 138), (170, 84, 64), (116, 104, 96), (92, 132, 122)])
    for x, y, r in spots(t, 200, 5, 6): t.block(box(x, y, 11, 7, 0), 6, (150, 104, 70), random.choice([(204, 66, 48), (232, 176, 78), (72, 134, 146), (236, 226, 204)]), 0, False)
    woods(t, 14, 13, 20, [LEAF, (88, 120, 60), (70, 104, 56)])
    t.save()


def otafuku():
    t = town("otafuku")
    t.road([(-10, 250), (200, 262), (450, 250), (700, 268), (910, 250)], 22, DIRT, EDGE); t.road([(450, 250), (470, 100), (450, -10)], 11, DIRT, EDGE)
    for i in range(24):
        x = 185 + i * 23
        for y in (234, 284):
            if t.free(x, y, 8): t.take(x, y, 9); t.block(box(x, y, 15, 9, 0), 8, (150, 108, 74), random.choice([(206, 66, 48), (236, 178, 76), (70, 130, 150), (238, 228, 206)]), 0, False)
    homes(t, [PLASTER, WOOD, (214, 190, 156)], [(168, 78, 62), (92, 98, 128), (132, 96, 74), (182, 118, 76)])
    woods(t, 12, 14, 21, [LEAF, (60, 94, 50), (84, 116, 56)])
    t.save()


def fire_capital():
    t = town("fire-capital")
    for x in (400, 560, 680): t.road([(x, 60), (x, 460)], 9, DIRT, EDGE)
    for y in (150, 255, 360): t.road([(150, y), (750, y)], 10, DIRT, EDGE)
    for p, c in (([(20, 40), (170, 30), (180, 110), (30, 120)], (150, 164, 84)), ([(760, 380), (890, 370), (895, 480), (770, 490)], (196, 176, 96)), ([(760, 30), (890, 40), (885, 130), (750, 120)], (164, 172, 92)), ([(20, 400), (150, 410), (140, 500), (20, 495)], (188, 170, 92))): field(t, p, c)
    # the Daimyō's palace, in a walled court of its own
    t.rampart([(388, 116), (612, 116), (612, 262), (388, 262), (388, 116)], 8, 12, (206, 194, 168))
    for x in (424, 576): keep(t, x, 226, 44, 15, 2, PLASTER, (150, 66, 50))
    keep(t, 500, 216, 96, 22, 4, (232, 220, 192), (158, 62, 46))
    homes(t, [PLASTER, (208, 192, 164), WOOD], [(112, 104, 100), (158, 92, 72), (92, 104, 124)])
    t.bridge((312, 150), (346, 150), 10, -4, WOOD, True); t.bridge((330, 255), (368, 255), 10, -4, WOOD, True); t.bridge((312, 360), (350, 360), 10, -4, WOOD, True)
    woods(t, 19, 13, 20, [LEAF, (92, 122, 60)], lambda x, y: random.random() < .6 and not (x < 185 and (y < 125 or y > 395)) and not (x > 745 and (y < 135 or y > 365)))
    t.save()


def kisaragi():
    t = town("kisaragi")
    t.road([(430, -10), (440, 120), (420, 250), (440, 390), (420, 530)], 10, DIRT, EDGE); t.road([(420, 250), (640, 262), (900, 250)], 9, DIRT, EDGE)
    homes(t, [PLASTER, WOOD], [(158, 134, 88), (146, 120, 78), (120, 98, 76)], ((400, 14, 17), (700, 10, 13)))
    t.bridge((598, 256), (640, 262), 10, -4, WOOD, True)
    woods(t, 26, 13, 20, [LEAF, (90, 120, 60)], lambda x, y: random.random() < .4)
    t.save()


ALL = dict(otogakure=otogakure, kusagakure=kusagakure, takigakure=takigakure, yugakure=yugakure, shimogakure=shimogakure, hoshigakure=hoshigakure, tanigakure=tanigakure, tsukigakure=tsukigakure, jomae=jomae, ishigakure=ishigakure, uzushiogakure=uzushiogakure, takumi=takumi, ceramic=ceramic, bamboo=bamboo, nadeshiko=nadeshiko, roran=roran, degarashi=degarashi, otafuku=otafuku, **{"fire-capital": fire_capital}, kisaragi=kisaragi)
for name in sys.argv[2:] or ALL:
    ALL[name]()
