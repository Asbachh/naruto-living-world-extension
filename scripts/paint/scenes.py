"""Paint a view of places the World book describes closely but that have no map of their own.

    python scripts/paint/scenes.py <work folder> [ame|valley|bridge|death|iron|tanzaku|waves ...]
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

WORK = Path(sys.argv[1])
W, H, S = 900, 400, 3
BIG = (W * S, H * S)
R = random.uniform
tint = lambda c, k: tuple(max(0, min(255, round(v * k))) for v in c)
mix = lambda a, b, t: tuple(round(x + (y - x) * t) for x, y in zip(a, b))
up = lambda pts: [(x * S, y * S) for x, y in pts]


def sky(*stops):
    im = Image.new("RGB", (1, H))
    for y in range(H):
        t = y / (H - 1) * (len(stops) - 1)
        i = min(int(t), len(stops) - 2)
        im.putpixel((0, y), mix(stops[i], stops[i + 1], t - i))
    return im.resize(BIG, Image.BICUBIC)


class Layer:
    def __init__(self):
        self.im = Image.new("RGBA", BIG, (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def _put(self, shape, pts, pad, c, a, **how):
        """Solid paint goes straight on; thin paint is blended with what the layer already holds."""
        if a >= 255:
            getattr(self.d, shape)(pts, fill=c + (255,), **how); return
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        x0, y0 = max(0, int(min(xs) - pad)), max(0, int(min(ys) - pad))
        x1, y1 = min(BIG[0], int(max(xs) + pad) + 1), min(BIG[1], int(max(ys) + pad) + 1)
        if x1 <= x0 or y1 <= y0: return
        thin = Image.new("RGBA", (x1 - x0, y1 - y0), c + (0,))
        getattr(ImageDraw.Draw(thin), shape)([(x - x0, y - y0) for x, y in pts], fill=c + (a,), **how)
        self.im.alpha_composite(thin, (x0, y0))

    def poly(self, pts, c, a=255): self._put("polygon", up(pts), 1, c, a)
    def line(self, pts, c, w, a=255): w = max(1, round(w * S)); self._put("line", up(pts), w, c, a, width=w, joint="curve")
    def oval(self, x, y, rx, ry, c, a=255): self._put("ellipse", up([(x - rx, y - ry), (x + rx, y + ry)]), 1, c, a)
    def rect(self, x0, y0, x1, y1, c, a=255): self._put("rectangle", up([(x0, y0), (x1, y1)]), 1, c, a)

    def onto(self, im, blur=0):
        if not blur:
            im.paste(self.im, (0, 0), self.im); return
        soft = ImageFilter.GaussianBlur(blur * S)
        a = self.im.getchannel("A")
        colour = Image.composite(self.im.convert("RGB"), Image.new("RGB", BIG), a).filter(soft)
        behind = ImageChops.multiply(im, Image.merge("RGB", [ImageChops.invert(a.filter(soft))] * 3))
        im.paste(ImageChops.add(colour, behind))


def ragged(y, rough, seed, n=9):
    """A skyline that wanders by midpoints."""
    rnd = random.Random(seed)
    p = [y + rnd.uniform(-rough, rough), y + rnd.uniform(-rough, rough)]
    for _ in range(n):
        q = []
        for a, b in zip(p, p[1:]):
            q += [a, (a + b) / 2 + rnd.uniform(-rough, rough)]
        p, rough = q + [p[-1]], rough * .53
    return [(-5 + (W + 10) * i / (len(p) - 1), v) for i, v in enumerate(p)]


def land(im, y, rough, seed, c, base=H + 5, a=255):
    l = Layer(); pts = ragged(y, rough, seed); l.poly(pts + [(W + 5, base), (-5, base)], c, a); l.onto(im); return pts


def haze(im, y, h, c, a):
    m = Image.new("L", (1, H), 0)
    for v in range(H):
        m.putpixel((0, v), round(a * math.exp(-((v - y) / h) ** 2)))
    n = Image.effect_noise((30, 14), 90).resize(BIG, Image.BICUBIC).filter(ImageFilter.GaussianBlur(9 * S))
    im.paste(c, (0, 0), ImageChops.multiply(m.resize(BIG), n.point(lambda v: min(255, max(0, (v - 128) * 2 + 190)))))


def glow(im, spots, c, r, a):
    l = Image.new("L", BIG, 0); d = ImageDraw.Draw(l)
    for x, y in spots:
        d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=a)
    l = l.filter(ImageFilter.GaussianBlur(r * .7 * S))
    im.paste(ImageChops.add(im, Image.composite(Image.new("RGB", BIG, c), Image.new("RGB", BIG), l)))


def grain(im, k=9):
    n = Image.effect_noise((W * 2, H * 2), 60).resize(BIG)
    return Image.blend(im, Image.merge("RGB", [ImageChops.overlay(ch, n) for ch in im.split()]), k / 100)


def mirror(im, line, c, a=90):
    """Water below `line` that shows what is above it."""
    top = im.crop((0, max(0, (2 * line - H) * S), W * S, line * S)).transpose(Image.FLIP_TOP_BOTTOM)
    top = top.resize((W * S, (H - line) * S)).filter(ImageFilter.GaussianBlur(1.6 * S))
    im.paste(Image.blend(top, Image.new("RGB", top.size, c), a / 255), (0, line * S))
    l = Layer()
    for _ in range(420):
        t = random.random() ** .7; y = line + (H - line) * t; w = 6 + 60 * t
        x = R(-20, W); l.line([(x, y), (x + w * R(.4, 1), y)], random.choice([(255, 255, 255), (0, 0, 0)]), .5 + t * .7, 26)
    l.onto(im)


def pine(l, x, y, h, c):
    for k in range(6):
        t = k / 6; w = h * .24 * (1 - t) + 1
        l.poly([(x - w, y - h * t), (x + w, y - h * t), (x, y - h * (t + .34))], tint(c, .82 + .3 * t))


def ame():
    im = sky((38, 48, 62), (74, 90, 106), (112, 126, 136))
    windows = []
    def tower(l, x, w, h, c, lit, gap=6):
        top = 330 - h
        l.rect(x - w / 2, top, x + w / 2, 345, c); l.rect(x - w / 2, top, x - w * .2, 345, tint(c, 1.16)); l.rect(x + w * .28, top, x + w / 2, 345, tint(c, .74))
        for y in range(int(top) + 14, 330, 26): l.rect(x - w / 2 - 2, y, x + w / 2 + 2, y + 3, tint(c, .62))
        k = random.random()
        if k < .4: l.poly([(x - w / 2 - 3, top), (x + w / 2 + 3, top), (x + w * .18, top - w * .55), (x - w * .18, top - w * .55)], tint(c, .8))
        elif k < .75: l.oval(x, top, w / 2, w * .34, tint(c, .92))
        for _ in range(random.randint(1, 3)):
            u = x + R(-w * .35, w * .35); l.line([(u, top), (u, top - R(12, 42))], tint(c, .7), 1.6)
        for _ in range(2):
            u = x + R(-w * .4, w * .4); l.line([(u, top + 8), (u, 330)], tint(c, .56), 2.4); l.line([(u + 1, top + 8), (u + 1, 330)], tint(c, 1.3), .6)
        for y in range(int(top) + 8, 322, gap + 3):
            for u in range(int(x - w / 2) + 4, int(x + w / 2) - 3, gap):
                if random.random() < lit: l.rect(u, y, u + 2.2, y + 3.2, (240, 206, 122)); windows.append((u + 1, y + 1.5))
    for depth, (c, n, lo, hi, lit) in enumerate((((92, 106, 118), 34, 70, 190, .0), ((70, 82, 94), 26, 80, 215, .05), ((50, 60, 72), 17, 60, 170, .11))):
        l = Layer()
        for i in range(n):
            x = (i + R(.1, .9)) * W / n
            if depth == 2 and 360 < x < 540: continue
            tower(l, x, R(20, 44), R(lo, hi) * (1 + .25 * math.exp(-((x - 450) / 170) ** 2)), tint(c, R(.9, 1.1)), lit)
        for _ in range(9):  # pipes and cables between them
            x, y = R(0, W), R(180, 300); l.line([(x, y), (x + R(40, 120), y)], tint(c, .66), 3.4); l.line([(x, y - 1), (x + 60, y - 1)], tint(c, 1.25), .7)
            x, y = R(0, W), R(110, 240); q = R(80, 170); l.line([(x + q * t / 12, y + 22 * math.sin(math.pi * t / 12)) for t in range(13)], tint(c, .5), .8)
        l.onto(im); haze(im, 300, 90, (120, 134, 144), 110 - 30 * depth)
    l = Layer(); c = (56, 64, 76)  # the tallest tower, with its two lower ones and the stone faces
    for x, w, t in ((392, 34, 150), (508, 34, 162)):
        l.rect(x - w / 2, t, x + w / 2, 345, c); l.rect(x - w / 2, t, x - w / 5, 345, tint(c, 1.2)); l.poly([(x - w / 2 - 3, t), (x + w / 2 + 3, t), (x, t - 34)], tint(c, .72))
        for y in range(t + 12, 330, 20): l.rect(x - w / 2 - 2, y, x + w / 2 + 2, y + 2.5, tint(c, .66))
        l.line([(x, t + 60), (450, t + 66)], tint(c, .8), 8)
    l.poly([(414, 345), (420, 96), (432, 58), (468, 58), (480, 96), (486, 345)], c); l.poly([(414, 345), (420, 96), (432, 58), (443, 58), (438, 345)], tint(c, 1.24)); l.poly([(470, 345), (470, 80), (480, 96), (486, 345)], tint(c, .7))
    for u, h in ((430, 34), (441, 46), (450, 56), (459, 46), (470, 34)): l.poly([(u - 4.5, 62), (u + 4.5, 62), (u, 62 - h)], tint(c, .82))
    for y in range(190, 330, 17): l.rect(413, y, 487, y + 2.6, tint(c, .62))
    f = tint(c, 1.42); l.poly([(428, 92), (472, 92), (474, 128), (462, 160), (438, 160), (426, 128)], f)
    for s in (-1, 1): l.poly([(450 + s * 5, 113), (450 + s * 18, 107), (450 + s * 17, 118)], (28, 32, 40)); l.line([(450 + s * 4, 109), (450 + s * 20, 101)], tint(c, .5), 2.4)
    l.poly([(450, 112), (455, 131), (445, 131)], tint(f, .76)); l.poly([(436, 138), (464, 138), (460, 156), (440, 156)], (28, 32, 40)); l.poly([(443, 144), (457, 144), (459, 172), (441, 172)], tint(c, 1.1))
    for _ in range(44):
        u, v = R(424, 476), R(182, 322); l.rect(u, v, u + 2, v + 3, (240, 206, 122)); windows.append((u, v))
    l.onto(im); glow(im, random.sample(windows, min(170, len(windows))), (120, 84, 30), 5, 120)
    haze(im, 330, 26, (140, 152, 160), 120); mirror(im, 338, (44, 58, 72), 95)
    l = Layer()
    for _ in range(1500):
        x, y, q = R(-20, W + 40), R(-20, H), R(9, 26); l.line([(x, y), (x - q * .2, y + q)], (206, 220, 232), R(.4, .9), random.randint(40, 120))
    l.onto(im); return im


def heap(l, x0, x1, y, h, c, n=70):
    """Broken stone in a pile, highest in the middle."""
    for t in sorted(random.random() for _ in range(n)):
        u = R(-1, 1); x, v, q = (x0 + x1) / 2 + u * (x1 - x0) / 2, y - h * (1 - u * u) * (1 - t) * R(.7, 1), R(.1, .24) * h * (.6 + t * .7)
        l.poly([(x - q, v + q * .5), (x - q * .8, v - q * .5), (x + q * .1, v - q * .9), (x + q * .9, v - q * .3), (x + q, v + q * .5)], tint(c, R(.6, .8))); l.poly([(x - q, v + q * .5), (x - q * .8, v - q * .5), (x + q * .1, v - q * .9), (x - q * .1, v + q * .1)], tint(c, R(1, 1.2)))


def valley(broken=False):
    im = sky((96, 140, 178), (170, 200, 214), (222, 226, 212))
    haze(im, 70, 50, (250, 250, 246), 170); land(im, 122, 40, 5, (128, 156, 160)); haze(im, 150, 40, (214, 226, 224), 150)
    l = Layer()
    for x in range(-10, W + 10, 9): pine(l, x + R(-4, 4), 176 + R(-6, 6), R(24, 44), (64, 98, 82))
    l.onto(im)
    rock = (124, 116, 106)
    l = Layer(); l.rect(-5, 160, W + 5, H, tint(rock, .82)); l.onto(im)
    l = Layer()  # the fall
    l.rect(352, 158, 548, 380, (206, 224, 230))
    for _ in range(460):
        x = R(350, 550); y = R(150, 350); l.line([(x, y), (x + R(-2, 2), y + R(20, 90))], random.choice([(255, 255, 255), (232, 242, 246), (150, 186, 200)]), R(.6, 2.2), 170)
    l.onto(im, .5)
    l = Layer()
    for side in (-1, 1):
        ex = lambda d: 450 + side * d
        pts = [(ex(96), 152), (ex(104), 210), (ex(96), 262), (ex(112), 330), (ex(118), H + 5), (ex(470), H + 5), (ex(470), 148)]
        l.poly(pts, tint(rock, 1.04 if side < 0 else .8))
    for _ in range(520):
        s = random.choice((-1, 1)); x, y = 450 + s * R(102, 450), R(152, 380); q = R(8, 46); l.line([(x, y), (x + R(-5, 5), y + q)], tint(rock, R(.5, 1.25)), R(.6, 2.4), 150)
    l.onto(im)
    def statue(cx, face, hair, armour):
        l = Layer(); c = (168, 160, 146); f = face
        P = lambda pts, k, a=255: l.poly([(cx + f * x, y) for x, y in pts], tint(c, k), a)
        P([(-66, 372), (-58, 250), (-46, 190), (-30, 168), (28, 168), (44, 196), (52, 260), (64, 372)], .9)
        P([(-66, 372), (-58, 250), (-46, 190), (-30, 168), (-12, 168), (-20, 260), (-26, 372)], .64)
        for u, v in ((-6, 0), (14, 4), (34, 10)): l.line([(cx + f * u, 250), (cx + f * (u + v), 372)], tint(c, .56), 2)
        for y in (262, 286, 310): P([(-30, y), (44, y), (47, y + 16), (-33, y + 16)], .78 if armour else .86); l.line([(cx + f * -30, y), (cx + f * 44, y)], tint(c, .5), 1.4)
        P([(-34, 242), (46, 242), (48, 256), (-36, 256)], .56)
        P([(-10, 170), (12, 170), (12, 152), (-10, 152)], .74)
        if hair == "long":
            P([(-36, 256), (-34, 160), (-28, 122), (-20, 102), (2, 94), (22, 102), (24, 120), (12, 116), (0, 166), (-12, 258)], .5)
        else:
            P([(-44, 226), (-42, 160), (-50, 150), (-36, 130), (-40, 112), (-24, 108), (-18, 88), (-2, 98), (14, 86), (20, 102), (32, 108), (24, 122), (8, 116), (0, 168), (-14, 228)], .46)
        P([(-14, 114), (16, 110), (22, 126), (26, 134), (21, 138), (20, 148), (8, 158), (-8, 154), (-14, 138)], 1.1); P([(-14, 114), (-2, 112), (-2, 156), (-8, 154), (-14, 138)], .8)
        l.line([(cx + f * 9, 124), (cx + f * 21, 125)], tint(c, .4), 2.4); l.line([(cx + f * 11, 129), (cx + f * 19, 129)], tint(c, .5), 1.4); l.line([(cx + f * 12, 146), (cx + f * 20, 145)], tint(c, .5), 1.4)
        P([(20, 178), (42, 190), (72, 206), (70, 222), (36, 218), (16, 204)], 1.0); P([(66, 206), (76, 204), (74, 224), (64, 224)], 1.12)
        for v in (-1, 3): l.line([(cx + f * (72 + v), 208), (cx + f * (76 + v), 182)], tint(c, 1.16), 3.2)
        l.onto(im)
        m = Layer()
        for _ in range(36): m.oval(cx + R(-58, 58), R(290, 372), R(3, 9), R(1.5, 4), (92, 116, 74), 120)
        m.onto(im, .8)
    if broken:  # nothing left of either but the hem of a robe, and what fell
        l = Layer(); c = (168, 160, 146)
        for cx, f in ((262, 1), (638, -1)):
            P = lambda pts, k: l.poly([(cx + f * x, y) for x, y in pts], tint(c, k))
            for _ in range(200): x, y = cx + R(-62, 62), R(166, 300); q = R(6, 30); l.line([(x, y), (x + R(-3, 3), y + q)], tint((156, 148, 134), R(.62, 1.12)), R(1, 5), 120)  # where it stood, the rock is raw
            P([(-68, 372), (-62, 274), (-46, 252), (-36, 276), (-20, 238), (-6, 262), (10, 250), (24, 292), (42, 276), (54, 306), (66, 372)], .92); P([(-68, 372), (-62, 274), (-46, 252), (-36, 276), (-22, 372)], .62)
            for a, b, e, g in ((-46, 252, -36, 276), (-20, 238, -6, 262), (10, 250, 24, 292), (42, 276, 54, 306)): l.line([(cx + f * a, b), (cx + f * e, g)], tint(c, 1.24), 2)
            for u, v in ((-6, 0), (14, 4), (34, 10)): l.line([(cx + f * u, 300), (cx + f * (u + v), 372)], tint(c, .56), 2)
            heap(l, cx - 118, cx + 118, 372, 62, c, 110)
        heap(l, 372, 528, 376, 30, c, 50); l.onto(im)
    else: statue(262, 1, "wild", True); statue(638, -1, "long", True)  # Madara on the Sound side, Hashirama on the Fire side
    haze(im, 362, 30, (246, 250, 250), 255); haze(im, 366, 18, (250, 252, 252), 255)
    im.paste((86, 132, 142), (0, 372 * S, W * S, H * S)); haze(im, 372, 10, (240, 248, 248), 200)
    l = Layer()
    for _ in range(240): x, y = R(0, W), R(372, H); l.line([(x, y), (x + R(10, 44), y)], random.choice([(224, 240, 240), (52, 96, 110)]), 1, 120)
    l.onto(im)
    l = Layer()
    for x in list(range(-6, 150, 11)) + list(range(750, W + 8, 11)): pine(l, x + R(-4, 4), 168 + R(-8, 8), R(34, 62), (44, 78, 58))
    l.onto(im); return im


def bridge(start=-6):
    """The show's bridge: a long, wide, flat stone deck on close-set piers, with a roofed gate at the island's end. With a `start` past the first pier it is still being built, from the island outwards."""
    done = start < 0
    im = sky((104, 150, 184), (178, 206, 214), (230, 232, 220)); glow(im, [(230, 84)], (70, 64, 40), 60, 150)
    land(im, 140, 12, 8, (152, 178, 186), 240); haze(im, 152, 18, (226, 234, 232), 230)
    im.paste((84, 134, 156), (0, 156 * S, W * S, H * S)); mirror(im, 156, (84, 134, 156), 170); haze(im, 160, 16, (226, 234, 232), 200)
    # ground plan in paces, seen from a boat's masthead: `at` is a spot `s` along the bridge, `u` across it, `h` above the sea
    ax, az, dx, dz, long = -44, 27, .775, .632, 134
    def spot(x, z, h): return 450 + 400 * x / z, 146 + 400 * (24 - h) / z
    def at(s, u, h): return spot(ax + dx * s + dz * u, az + dz * s - dx * u, h)
    size = lambda s: 400 / (az + dz * s)
    stone = (190, 188, 176)
    # the island, its wood and its houses
    l = Layer(); shore = [(618, 214), (660, 222), (704, 236), (752, 243), (812, 262), (850, 290), (W + 5, 306)]
    l.poly([(x - 8, y + 5) for x, y in shore] + [(W + 5, 200)], (222, 236, 234), 170); l.poly(shore + [(W + 5, 170), (640, 200)], (206, 190, 154)); l.poly([(x + 26, y - 11) for x, y in shore] + [(W + 5, 170), (690, 196)], (110, 136, 88))
    def tree(x, y, q):
        c = random.choice([(74, 118, 72), (88, 132, 76), (64, 104, 68)]); l.rect(x - q * .06, y - q * .4, x + q * .06, y, (92, 68, 52))
        for u, v, r in ((0, -.6, .4), (-.24, -.5, .28), (.24, -.48, .28)): l.oval(x + u * q, y + v * q, r * q, r * q * .84, tint(c, .8))
        for u, v, r in ((-.06, -.7, .28), (-.26, -.56, .18)): l.oval(x + u * q, y + v * q, r * q, r * q * .8, tint(c, 1.12))
    edge = lambda x: 196 + max(0, x - 690) * .16
    for x, y, q in sorted(((x := R(684, W + 10), edge(x) + R(-26, 6), R(28, 46)) for _ in range(120)), key=lambda t: t[1]): tree(x, y, q)
    for x, y, q in ((726, 224, 15), (764, 234, 17), (806, 242, 19), (850, 262, 23), (786, 253, 18), (884, 280, 25)):
        l.rect(x - q, y - q * .7, x + q, y, (206, 184, 148)); l.rect(x + q * .3, y - q * .7, x + q, y, (166, 142, 112)); l.rect(x - q * .5, y - q * .5, x - q * .1, y, (84, 60, 48)); l.poly([(x - q * 1.3, y - q * .62), (x + q * 1.3, y - q * .62), (x + q * .8, y - q * 1.3), (x - q * .8, y - q * 1.3)], (186, 92, 62)); l.poly([(x + q * .3, y - q * .62), (x + q * 1.3, y - q * .62), (x + q * .8, y - q * 1.3), (x + q * .36, y - q * 1.3)], (150, 70, 50))
    l.onto(im); haze(im, 206, 20, (226, 234, 230), 110)
    # piers, far to near, each with its shadow on the water
    l = Layer()
    for i in range(18, -1, -1):
        s = 4 + i * 7; face = -1.2 if s > 20 else 1.2
        if s < start - 26: continue
        l.poly([at(s - 1.6, 7, 0), at(s + 1.6, 7, 0), at(s + 1.6, 12, 0), at(s - 1.6, 12, 0)], (30, 62, 80), 90)
        l.poly([at(s + face, -6, 0), at(s + face, 6, 0), at(s + face, 6, 9), at(s + face, -6, 9)], tint(stone, .5))
        l.poly([at(s - 1.2, 6, 0), at(s + 1.2, 6, 0), at(s + 1.2, 6, 9), at(s - 1.2, 6, 9)], tint(stone, .82))
        l.poly([at(s - 1.8, 6.4, -.2), at(s + 1.8, 6.4, -.2), at(s + 1.8, 6.4, 1.3), at(s - 1.8, 6.4, 1.3)], tint(stone, .6))
        l.poly([at(s - 3.4, 6, 9), at(s + 3.4, 6, 9), at(s + 1.2, 6, 6.8), at(s - 1.2, 6, 6.8)], tint(stone, .74))
        l.line([at(s - 2.4, 6.6, 0), at(s + 2.4, 6.6, 0)], (230, 240, 240), max(.6, size(s) * .1), 170)
    # the deck: underside, roadway, slabs, parapets
    band = lambda u, lo, hi, c, v=None: l.poly([at(start, u, lo), at(long, u, lo), at(long, u if v is None else v, hi), at(start, u if v is None else v, hi)], c)
    if not done:  # the raw end of the deck, with its iron sticking out
        l.poly([at(start, -6.4, 8.8), at(start, 6.4, 8.8), at(start, 6.4, 10.4), at(start, -6.4, 10.4)], tint(stone, .56))
        for u in range(-6, 7): l.line([at(start, u, 9.6), at(start - 1.6, u, 9.7)], (92, 72, 60), 1.2)
    band(6.4, 8.8, 10.4, tint(stone, .7)); band(6.4, 10, 10.4, tint(stone, .92)); band(6.4, 10.4, 10.4, tint(stone, 1.12), -6.4)
    for i in range(48 if done else 0): l.line([at(-5 + i * 2.9, -6, 10.4), at(-5 + i * 2.9, 6, 10.4)], tint(stone, .96), max(.4, size(i * 2.9) * .06))
    band(-6.4, 10.4, 11.9, tint(stone, .86)); band(-6.4, 11.9, 11.9, tint(stone, 1.24), -7)
    people = [(17, -2.6, (74, 92, 120), 0), (19, -1, (150, 92, 70), 1), (31, 1.6, (96, 112, 84), 1), (48, -2, (128, 84, 96), 0), (50, -.6, (84, 86, 96), 1), (74, 1, (150, 120, 80), 0)]
    for s, u, c, hat in sorted(people if done else [(start + 4, -2, (96, 112, 84), 1), (start + 7, 2, (150, 120, 80), 1), (start + 15, 0, (84, 86, 96), 0)], reverse=True):
        x, y = at(s, u, 10.4); k = size(s); l.oval(x + k * .4, y, k * .8, k * .16, tint(stone, .7)); l.poly([(x - k * .42, y), (x + k * .42, y), (x + k * .26, y - k * 1.5), (x - k * .26, y - k * 1.5)], c); l.oval(x, y - k * 1.78, k * .27, k * .3, (222, 184, 148))
        if hat: l.poly([(x - k * .62, y - k * 1.8), (x + k * .62, y - k * 1.8), (x, y - k * 2.35)], (206, 176, 112))
        else: l.oval(x, y - k * 1.92, k * .29, k * .22, (58, 44, 40))
    band(6.4, 10.4, 11.9, tint(stone, .98)); band(6.4, 11.9, 11.9, tint(stone, 1.26), 5.8)
    for i in range(20):
        s = .5 + i * 7
        if s < start: continue
        l.poly([at(s - .5, 6.5, 10), at(s + .5, 6.5, 10), at(s + .5, 6.5, 12.5), at(s - .5, 6.5, 12.5)], tint(stone, .88)); l.poly([at(s - .7, 6.5, 12.4), at(s + .7, 6.5, 12.4), at(s + .7, 6.5, 12.9), at(s - .7, 6.5, 12.9)], tint(stone, 1.2))
    if not done:  # scaffolding round the next pier, and a crane at the edge
        pole = (150, 106, 64)
        for s in (start - 14, start - 7):
            for u in (-7, 7):
                for d in (-2.4, 2.4): l.line([at(s + d, u, 0), at(s + d, u, 13)], pole, 2)
            for h in (3, 6.5, 10, 12.6): l.line([at(s - 2.4, 7, h), at(s + 2.4, 7, h)], pole, 1.6); l.line([at(s - 2.4, -7, h), at(s - 2.4, 7, h)], tint(pole, .8), 1.6)
            l.line([at(s - 2.4, 7, 3), at(s + 2.4, 7, 10)], pole, 1.3)
        a, b, tip = at(start + 3, 3, 10.4), at(start + 3, -3, 10.4), at(start - 5, 0, 27)
        l.line([a, tip, b], tint(pole, .8), 3); l.line([tip, at(start + 14, 0, 10.4)], (70, 58, 50), 1.2); foot = at(start - 5, 0, 13); l.line([tip, foot], (70, 58, 50), 1.2); l.rect(foot[0] - 9, foot[1], foot[0] + 9, foot[1] + 9, tint(stone, .94))
        for i in range(6): x, y = at(start + 6 + i * 1.6, -4.6, 10.4); l.rect(x - 5, y - 4, x + 5, y, tint(stone, R(.8, 1.1)))
        l.onto(im); haze(im, 238, 20, (228, 236, 234), 70); return im
    # the gate
    s = long; x, y = at(s, 0, 10.4); k = size(s) * 1.25; wood, tile = (176, 96, 58), (196, 108, 62)
    l.rect(x - 9.5 * k, y + 1, x + 9.5 * k, y + 5 * k, tint(stone, .8)); l.rect(x - 7 * k, y - 9 * k, x + 7 * k, y, (104, 74, 58)); l.rect(x - 2.4 * k, y - 8 * k, x + 2.4 * k, y, (150, 172, 122)); l.poly([(x - 2.4 * k, y), (x + 2.4 * k, y), (x + 1.2 * k, y - 3.4 * k), (x - 1.2 * k, y - 3.4 * k)], (216, 202, 168))
    for u in (-7.6, -3, 2, 6.6): l.rect(x + u * k, y - 9.4 * k, x + (u + 1.1) * k, y + k * .4, wood); l.rect(x + (u + .7) * k, y - 9.4 * k, x + (u + 1.1) * k, y + k * .4, tint(wood, .7))
    l.rect(x - 8.4 * k, y - 10.4 * k, x + 8.4 * k, y - 8.8 * k, tint(wood, 1.12))
    for w, h0, h1, top in ((11.4, 10, 13.2, 7), (8.2, 14.4, 18, 3.6)):
        if h0 > 12: l.rect(x - 5.6 * k, y - 14.8 * k, x + 5.6 * k, y - 13 * k, (222, 204, 168))
        l.poly([(x - w * k, y - (h0 + .5) * k), (x - (w - .8) * k, y - h0 * k), (x + (w - .8) * k, y - h0 * k), (x + w * k, y - (h0 + .5) * k), (x + top * k, y - h1 * k), (x - top * k, y - h1 * k)], tile); l.poly([(x + w * .3 * k, y - h0 * k), (x + (w - .8) * k, y - h0 * k), (x + w * k, y - (h0 + .5) * k), (x + top * k, y - h1 * k), (x + top * .4 * k, y - h1 * k)], tint(tile, .76)); l.line([(x - top * k, y - h1 * k), (x + top * k, y - h1 * k)], tint(tile, .6), .7 * k)
    l.onto(im); haze(im, 238, 20, (228, 236, 234), 70); haze(im, 330, 26, (228, 236, 234), 60)
    l = Layer()
    for x, y, s in ((640, 330, 44), (664, 268, 17), (770, 366, 34)):  # fishing boats, sculled from the stern
        l.poly([(x - s * 1.3, y - s * .16), (x + s * 1.3, y - s * .2), (x + s * .9, y + s * .2), (x - s * .9, y + s * .2)], (104, 74, 56)); l.poly([(x - s * 1.1, y - s * .1), (x + s * 1.1, y - s * .13), (x + s * .9, y), (x - s * .9, y)], (64, 46, 38)); l.line([(x + s * .5, y), (x + s * 1.5, y - s * .9)], (90, 62, 46), s * .05)
        l.poly([(x + s * .2, y), (x + s * .62, y), (x + s * .52, y - s * .62), (x + s * .3, y - s * .62)], (80, 92, 112)); l.poly([(x + s * .12, y - s * .68), (x + s * .7, y - s * .68), (x + s * .41, y - s * .94)], (206, 176, 112)); l.line([(x - s, y + s * .26), (x + s, y + s * .26)], (226, 238, 234), 1.2, 150)
    for _ in range(7): x, y = R(330, 560), R(44, 104); l.line([(x - 7, y - 3), (x, y), (x + 7, y - 4)], (236, 240, 240), 1.4)
    l.onto(im); return im


def death():
    im = sky((44, 74, 58), (92, 128, 88), (132, 156, 102))
    glow(im, [(450, 110)], (80, 84, 40), 90, 200)
    l = Layer(); c = (96, 118, 96)  # the tower at the centre
    for w, y0, y1 in ((56, 150, 250), (42, 112, 150), (30, 80, 112)):
        l.rect(450 - w, y0, 450 + w, y1, c); l.rect(450 - w, y0, 450 - w * .5, y1, tint(c, 1.14)); l.poly([(450 - w - 14, y0 + 4), (450 + w + 14, y0 + 4), (450 + w - 2, y0 - 12), (450 - w + 2, y0 - 12)], tint(c, .72))
        for u in range(int(450 - w) + 8, int(450 + w) - 4, 12): l.rect(u, y0 + 13, u + 4, y0 + 22, tint(c, .55))
    l.poly([(424, 74), (476, 74), (450, 48)], tint(c, .72)); l.onto(im); haze(im, 190, 70, (150, 172, 120), 150)
    for depth, (col, n, lo, hi) in enumerate((((70, 98, 68), 24, 9, 20), ((48, 72, 50), 15, 16, 34), ((28, 44, 34), 9, 34, 62))):
        l = Layer()
        for i in range(n):
            x = (i + R(.1, .9)) * W / n; w = R(lo, hi)
            if abs(x - 450) < (75, 120, 200)[depth]: continue
            b = 262 + depth * 34; lean = R(-14, 14)
            l.poly([(x + lean - w * .36, -5), (x + lean + w * .36, -5), (x + w * .5, b - w), (x + w * 1.5, b + 10), (x - w * 1.5, b + 10), (x - w * .5, b - w)], col)
            l.poly([(x + lean - w * .36, -5), (x + lean - w * .1, -5), (x - w * .16, b - w), (x - w * .7, b + 10), (x - w * 1.5, b + 10), (x - w * .5, b - w)], tint(col, 1.28))
            for _ in range(int(w / 2)): u = x + R(-w * .4, w * .4); y = R(0, b - 30); l.line([(u + lean * .5, y), (u + lean * .4, y + R(10, 50))], tint(col, .62), 1.1)
            for _ in range(3):
                y, s = R(10, 150), random.choice((-1, 1)); l.line([(x, y + 22), (x + s * w * 1.1, y + 6), (x + s * w * 2.4, y - 14)], col, w * .22)
        for _ in range((130, 110, 80)[depth]):
            x = R(-20, W + 20); y = R(-20, 34 + 14 * depth) * (1 + .9 * abs(x - 450) / 450); q = R(14, 34); l.oval(x, y, q, q * .6, tint(col, R(.75, 1.2)))
        for _ in range(60): x = R(0, W); l.oval(x, 268 + depth * 34, R(14, 40), R(8, 18), tint(col, R(.8, 1.15)))
        l.rect(-5, 268 + depth * 34, W + 5, H, tint(col, .94))
        l.onto(im); haze(im, 236 + depth * 24, 30, (146, 170, 118), (150, 90, 30)[depth])
    l = Layer(); wire = (150, 158, 150)  # the fence and one of its forty-four gates
    for x in range(-24, W + 30, 10):
        l.line([(x, 250), (x + 120, 392)], wire, .7, 150); l.line([(x + 120, 250), (x, 392)], wire, .7, 150)
    for y in (250, 392): l.line([(-5, y), (W + 5, y)], wire, 3)
    for x in range(30, W, 120): l.rect(x - 3, 240, x + 3, 400, tint(wire, .8)); l.rect(x - 3, 240, x - 1, 400, tint(wire, 1.2))
    l.rect(392, 234, 508, 400, (62, 70, 66)); l.rect(398, 240, 448, 400, (112, 120, 112)); l.rect(452, 240, 502, 400, (100, 108, 102))
    for y in (272, 340): l.rect(398, y, 502, y + 7, (76, 84, 78))
    l.rect(424, 288, 476, 326, (222, 208, 170)); l.poly([(382, 236), (518, 236), (510, 224), (390, 224)], (126, 58, 44))
    for x in (434, 453):  # 44
        l.line([(x + 9, 319), (x + 9, 295), (x, 311), (x + 14, 311)], (140, 34, 26), 3)
    for x in (120, 640, 800): l.rect(x - 24, 300, x + 24, 326, (206, 176, 70)); l.poly([(x, 304), (x + 10, 321), (x - 10, 321)], (50, 40, 26)); 
    l.onto(im); return im


def iron():
    im = sky((92, 116, 150), (160, 182, 204), (220, 228, 232))
    def wolf(cx, base, s, f, c):
        """A peak shaped like a howling wolf's head and shoulders."""
        P = lambda pts: [(cx + f * x * s, base - y * s) for x, y in pts]
        body = [(-150, 0), (-112, 40), (-92, 74), (-66, 104), (-48, 142), (-34, 168), (-30, 196), (-20, 176), (-10, 184), (-2, 206), (8, 178), (28, 186), (52, 204), (62, 200), (58, 190), (40, 172), (54, 176), (58, 168), (36, 154), (28, 128), (40, 96), (62, 62), (96, 34), (130, 0)]
        l = Layer(); l.poly(P(body), c)
        l.poly(P([(28, 186), (52, 204), (62, 200), (58, 190), (40, 172), (54, 176), (58, 168), (36, 154), (28, 128), (40, 96), (62, 62), (96, 34), (130, 0), (30, 0), (14, 70), (8, 130), (6, 168)]), tint(c, .72 if f > 0 else 1.1))
        l.poly(P([(-112, 40), (-92, 74), (-66, 104), (-48, 142), (-34, 168), (-30, 196), (-20, 176), (-10, 184), (-2, 206), (8, 178), (28, 186), (52, 204), (40, 188), (14, 170), (6, 150), (-6, 160), (-14, 128), (-28, 140), (-38, 96), (-56, 92), (-70, 54), (-86, 58)]), (246, 249, 252))
        l.line(P([(13, 180), (22, 183)]), tint(c, .4), 2 * s); l.onto(im)
    land(im, 214, 40, 12, (170, 190, 208)); haze(im, 220, 40, (224, 232, 238), 190)
    wolf(190, 300, .98, 1, (124, 140, 162)); wolf(712, 300, .98, -1, (120, 136, 158)); haze(im, 290, 34, (222, 230, 238), 170); wolf(450, 318, 1.32, 1, (100, 114, 138)); haze(im, 306, 26, (228, 236, 242), 150)
    land(im, 316, 10, 14, (214, 224, 234))
    l = Layer(); c = (92, 92, 108); lit = []
    for x, w, h in ((352, 30, 46), (396, 40, 62), (450, 58, 84), (504, 40, 62), (548, 30, 46)):
        for k in range(3):
            ww, y = w * (1 - .24 * k), 338 - h * k / 3
            l.rect(x - ww / 2, y - h / 3, x + ww / 2, y, c); l.rect(x - ww / 2, y - h / 3, x - ww / 4, y, tint(c, 1.2)); l.poly([(x - ww * .68, y - h / 3 + 3), (x + ww * .68, y - h / 3 + 3), (x + ww * .36, y - h / 3 - 7), (x - ww * .36, y - h / 3 - 7)], (56, 60, 78)); l.line([(x - ww * .5, y - h / 3 - 5), (x + ww * .5, y - h / 3 - 5)], (244, 248, 252), 3)
            for u in range(int(x - ww / 2) + 5, int(x + ww / 2) - 3, 8): l.rect(u, y - h / 5, u + 3, y - h / 5 + 5, (250, 206, 116)); lit.append((u + 1, y - h / 5 + 2))
    l.rect(322, 326, 578, 348, tint(c, .84)); l.line([(322, 326), (578, 326)], (246, 250, 253), 3); l.rect(438, 328, 462, 348, (40, 38, 48)); l.onto(im); glow(im, lit, (110, 74, 24), 6, 130)
    land(im, 354, 9, 15, (234, 240, 246))
    l = Layer()
    for _ in range(90):
        x = R(0, W)
        if abs(x - 450) > 110: y = 362 + R(-6, 30); q = R(22, 52); pine(l, x, y, q, (70, 92, 104)); l.poly([(x - q * .1, y - q * .7), (x + q * .1, y - q * .7), (x, y - q * 1.12)], (244, 248, 252))
    l.onto(im); land(im, 390, 5, 16, (246, 249, 252))
    l = Layer()
    for _ in range(900): q = R(.5, 2); l.oval(R(0, W), R(0, H), q, q, (255, 255, 255), random.randint(120, 240))
    l.onto(im, .2); return im


def tanzaku(ruin=False):
    im = sky((36, 34, 78), (112, 70, 112), (226, 132, 96))
    l = Layer()
    for _ in range(110): q = R(.4, 1.1); l.oval(R(0, W), R(0, 150), q, q, (255, 244, 220), 200)
    l.oval(170, 70, 24, 24, (252, 240, 208)); l.onto(im); glow(im, [(170, 70)], (60, 54, 40), 46, 130)
    land(im, 196, 30, 22, (112, 74, 110)); haze(im, 214, 30, (222, 136, 110), 120)
    l = Layer(); l.poly([(420, 300), (500, 226), (560, 196), (610, 172), (760, 172), (810, 200), (870, 244), (W + 5, 300)], (58, 48, 78))
    for _ in range(110): x = R(440, W); y = 176 + abs(x - 685) * .32 + R(0, 50); l.oval(x, y, R(8, 16), R(6, 12), tint((64, 62, 84), R(.75, 1.25)))
    l.poly([(600, 178), (612, 150), (758, 150), (770, 178)], (128, 118, 130))
    lit = []
    for k in range(1 if ruin else 5):  # Tanzaku Castle
        w, y = 128 - 22 * k, 150 - 25 * k
        l.rect(685 - w / 2, y - 17, 685 + w / 2, y, (226, 214, 214)); l.rect(685 + w * .2, y - 17, 685 + w / 2, y, (182, 168, 184)); l.poly([(685 - w / 2 - 14, y - 14), (685 + w / 2 + 14, y - 14), (685 + w / 2 - 8, y - 27), (685 - w / 2 + 8, y - 27)], (52, 58, 92)); l.line([(685 - w / 2 - 15, y - 15), (685 + w / 2 + 15, y - 15)], (98, 106, 144), 1.4)
        if k % 2 == 0: l.poly([(685 - 17, y - 15), (685 + 17, y - 15), (685, y - 31)], (74, 82, 120))
        for u in range(int(685 - w / 2) + 8, int(685 + w / 2) - 5, 13): l.rect(u, y - 11, u + 4, y - 4, (255, 212, 124)); lit.append((u + 2, y - 7))
    if ruin:  # one storey, half of it, under what came down
        lit = []; l.poly([(596, 172), (600, 118), (640, 126), (668, 108), (700, 134), (764, 122), (774, 172)], (58, 48, 78), 0)
        l.poly([(618, 150), (618, 128), (634, 134), (650, 116), (664, 138), (690, 130), (706, 150)], (206, 190, 192)); l.poly([(664, 138), (690, 130), (706, 150), (670, 150)], (160, 146, 164))
        for a, b in (((640, 150), (662, 104)), ((694, 150), (726, 112)), ((716, 152), (704, 118)), ((744, 154), (770, 128))): l.line([a, b], (74, 56, 62), 3)
        heap(l, 600, 780, 158, 34, (120, 108, 122), 90)
    else:
        for s in (-1, 1): l.line([(685 + s * 14, 23), (685 + s * 18, 14)], (232, 190, 90), 2.6)
    l.onto(im); glow(im, lit, (100, 66, 24), 7, 120); haze(im, 262, 30, (206, 116, 104), 90)
    for row, (y, s, c, n) in enumerate(((272, .8, (92, 64, 84), 19), (312, 1.1, (74, 50, 68), 13), (372, 1.7, (52, 36, 52), 8))):
        l = Layer(); lit, lamps = [], []
        for i in range(n):
            x, w, h = (i + .5) * W / n + R(-8, 8), R(48, 66) * s, R(30, 46) * s
            l.rect(x - w / 2, y - h, x + w / 2, H, c); roof = random.choice([(58, 62, 96), (112, 52, 58), (72, 60, 88)])
            l.poly([(x - w * .64, y - h + 4 * s), (x + w * .64, y - h + 4 * s), (x + w * .42, y - h - 15 * s), (x - w * .42, y - h - 15 * s)], tint(roof, 1 - .12 * row)); l.line([(x - w * .64, y - h + 4 * s), (x + w * .64, y - h + 4 * s)], tint(roof, 1.5), 1.2 * s)
            l.rect(x - w * .42, y - h * .62, x + w * .42, y - h * .28, (255, 204, 118)); lit.append((x, y - h * .45))
            for u in range(1, 6): l.line([(x - w * .42 + w * .84 * u / 6, y - h * .62), (x - w * .42 + w * .84 * u / 6, y - h * .28)], c, 1.3 * s)
            for u in (-.5, 0, .5): lamps.append((x + w * u, y - h * .1))
        for x, v in lamps: l.oval(x, v, 3.6 * s, 4.8 * s, (240, 84, 52)); l.oval(x, v, 2 * s, 3.4 * s, (255, 176, 96))
        l.onto(im); glow(im, lit + lamps, (120, 62, 24), 11 * s, 105)
    l = Layer(); strung = []
    for y0, a, b in ((210, -10, 330), (236, 300, 640), (222, 610, W + 10)):
        for i in range(25): t = i / 24; strung.append((a + (b - a) * t, y0 + 26 * math.sin(math.pi * t)))
        l.line(strung[-25:], (40, 30, 44), 1)
    for x, y in strung[::2]: l.oval(x, y + 6, 4.6, 6, (238, 82, 50)); l.oval(x, y + 6, 2.6, 4.2, (255, 188, 104))
    l.onto(im); glow(im, [(x, y + 6) for x, y in strung[::2]], (120, 56, 22), 13, 120); return im


def waves():
    im = sky((122, 158, 172), (190, 210, 206), (232, 226, 200))
    glow(im, [(250, 120)], (70, 60, 30), 80, 150); land(im, 176, 22, 41, (138, 164, 162), 260); haze(im, 206, 30, (222, 230, 220), 210)
    l = Layer()
    for _ in range(80): x = R(430, W); pine(l, x, 226 + R(-6, 6), R(30, 74) * (.5 + (x - 430) / 800), (74, 106, 92))
    for _ in range(26): x = R(0, 300); pine(l, x, 220 + R(-4, 4), R(16, 34), (112, 142, 130))
    l.onto(im); haze(im, 222, 20, (224, 232, 222), 200); mirror(im, 232, (98, 140, 142), 120)
    l = Layer(); wood, dark = (142, 104, 74), (84, 58, 44)
    def hut(x, y, s, roof):
        for u in range(-60, 70, 24): l.rect(x + u * s - 2.4 * s, y, x + u * s + 2.4 * s, y + 46 * s, dark)
        for u in range(-60, 40, 48): l.line([(x + u * s, y + 34 * s), (x + (u + 24) * s, y + 4 * s)], dark, 1.8 * s)
        l.rect(x - 78 * s, y - 4 * s, x + 78 * s, y + 4 * s, tint(wood, .8)); l.line([(x - 78 * s, y - 4 * s), (x + 78 * s, y - 4 * s)], tint(wood, 1.3), 1.4 * s)
        l.rect(x - 58 * s, y - 46 * s, x + 58 * s, y - 4 * s, wood); l.rect(x + 22 * s, y - 46 * s, x + 58 * s, y - 4 * s, tint(wood, .76))
        for u in range(-54, 58, 9): l.line([(x + u * s, y - 45 * s), (x + u * s, y - 5 * s)], tint(wood, .7), .8 * s)
        l.rect(x - 14 * s, y - 36 * s, x + 6 * s, y - 4 * s, (64, 44, 36)); l.rect(x - 48 * s, y - 34 * s, x - 24 * s, y - 18 * s, (250, 216, 140)); l.line([(x - 36 * s, y - 34 * s), (x - 36 * s, y - 18 * s)], dark, 1.4 * s)
        l.poly([(x - 76 * s, y - 42 * s), (x + 76 * s, y - 42 * s), (x + 48 * s, y - 82 * s), (x - 48 * s, y - 82 * s)], roof); l.poly([(x + 20 * s, y - 42 * s), (x + 76 * s, y - 42 * s), (x + 48 * s, y - 82 * s), (x + 24 * s, y - 82 * s)], tint(roof, .78)); l.line([(x - 50 * s, y - 82 * s), (x + 50 * s, y - 82 * s)], tint(roof, 1.4), 3 * s)
        for v in (52, 62, 72): l.line([(x - (76 - (v - 42) * .7) * s, y - v * s), (x + (76 - (v - 42) * .7) * s, y - v * s)], tint(roof, .72), 1 * s)
    hut(196, 226, .5, (112, 98, 96)); hut(330, 238, .62, (124, 88, 76)); hut(790, 246, .8, (98, 104, 104)); hut(560, 300, 1.35, (118, 78, 66))
    l.poly([(-5, 336), (470, 318), (470, 326), (-5, 350)], tint(wood, .92)); l.poly([(-5, 350), (470, 326), (470, 331), (-5, 358)], dark)
    for x in range(10, 470, 13): l.line([(x, 336 - x * .037), (x + 3, 349 - x * .05)], tint(wood, .6), .9)
    for x in range(20, 470, 62): l.rect(x - 3, 326 - x * .03, x + 3, 392 - x * .06, dark)
    l.onto(im)
    l = Layer()
    for x, y, s in ((716, 356, 44), (416, 372, 38), (70, 262, 18)):
        l.poly([(x - s * 1.3, y - s * .16), (x + s * 1.3, y - s * .2), (x + s * .9, y + s * .2), (x - s * .9, y + s * .2)], (104, 74, 56)); l.poly([(x - s * 1.1, y - s * .1), (x + s * 1.1, y - s * .13), (x + s * .9, y), (x - s * .9, y)], (64, 46, 38)); l.line([(x + s * .5, y), (x + s * 1.5, y - s * .9)], (90, 62, 46), 1.8); l.line([(x - s, y + s * .26), (x + s, y + s * .26)], (226, 238, 234), 1.2, 150)
    for x in range(620, W, 7):  # reeds
        if random.random() < .7: h = R(16, 50); l.line([(x, 402), (x + R(-6, 6), 402 - h)], random.choice([(66, 96, 70), (90, 116, 74), (48, 74, 60)]), 1.7)
    l.onto(im); haze(im, 262, 24, (228, 234, 226), 100); return im


ALL = dict(ame=ame, valley=valley, bridge=bridge, death=death, iron=iron, tanzaku=tanzaku, waves=waves)


def paint(scenes):
    for name in sys.argv[2:] or scenes:
        random.seed(name)
        im = grain(scenes[name]()).resize((W, H), Image.LANCZOS)
        im.save(WORK / f"{name}.png")
        im.save(WORK / f"{name}.avif", quality=48, speed=5, max_threads=1)
        print(name, (WORK / f"{name}.avif").stat().st_size // 1024, "KB")


if __name__ == "__main__":
    paint(ALL)
