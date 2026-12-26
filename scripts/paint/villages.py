"""Build Sunagakure, Kirigakure, Iwagakure and Kumogakure on the ground villages.ts made.

    python scripts/paint/villages.py <work folder> [suna|kiri|iwa|kumo ...]

What stands where follows the World book; the rest of each layout is our own.
"""
import json
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

from detail import Detail, outline, Pen

WORK = Path(sys.argv[1])
S = 3


def canvas(w, h, out):
    global W, H, BIG, OUT
    W, H, BIG, OUT = w, h, (w * S, h * S), out


canvas(1400, 1300, (1680, 1560))
INK = (46, 34, 26)
tint = lambda c, k: tuple(max(0, min(255, round(v * k))) for v in c)
blend = lambda a, b, t: tuple(round(x + (y - x) * t) for x, y in zip(a, b))
up = lambda pts: [(x * S, y * S) for x, y in pts]
R = random.uniform


class Town:
    def __init__(self, name):
        self.name = name
        random.seed(name)
        raw = lambda ext, mode: Image.frombytes(mode, (W, H), (WORK / f"{name}.{ext}").read_bytes())
        self.im = raw("rgb", "RGB").resize(BIG, Image.BICUBIC)
        self.open, self.wet, self.fog = raw("build", "L"), raw("wet", "L"), raw("fog", "L")
        self.data = json.loads((WORK / f"{name}.json").read_text())
        self.q = ImageDraw.Draw(self.open)
        self.top, self.shade = Image.new("RGBA", BIG, (0, 0, 0, 0)), Image.new("L", BIG, 0)
        self.keep = Detail(WORK, name)
        mist = self.fog.load()
        self.keep.fog = lambda x, y: mist[max(0, min(W - 1, int(x))), max(0, min(H - 1, int(y)))]
        self.keep.edge = (W, H, 40, 48, .38, (24, 20, 20))
        self.ways = []
        self.d, self.sd = Pen(ImageDraw.Draw(self.top), S, self.keep), ImageDraw.Draw(self.shade)
        self.todo = []  # (south edge, how to draw it): the nearer building is drawn later

    def know(self, *what, **more):
        """This one is kept as numbers, so its lines needn't be."""
        self.keep.put(*what, **more)
        self.d.quiet = True

    # ---- room
    def free(self, x, y, r):
        box = (int(x - r), int(y - r), int(x + r) + 1, int(y + r) + 1)
        if box[0] < 0 or box[1] < 0 or box[2] > W or box[3] > H:
            return False
        m = Image.new("L", (box[2] - box[0], box[3] - box[1]), 0)
        ImageDraw.Draw(m).ellipse([0, 0, box[2] - box[0] - 1, box[3] - box[1] - 1], fill=255)
        return ImageChops.multiply(m, ImageChops.invert(self.open.crop(box))).getbbox() is None

    def take(self, x, y, r):
        self.q.ellipse([x - r, y - r, x + r, y + r], fill=0)

    def road(self, pts, w, c, edge=None):
        layer = Image.new("L", BIG, 0)
        k = ImageDraw.Draw(layer)
        k.line(up(pts), fill=255, width=round(w * S), joint="curve")
        for x, y in (pts[0], pts[-1]):
            k.ellipse([(x - w / 2) * S, (y - w / 2) * S, (x + w / 2) * S, (y + w / 2) * S], fill=255)
        layer = ImageChops.multiply(layer, ImageChops.invert(self.wet.resize(BIG, Image.BILINEAR)))
        if edge:
            self.im.paste(edge, (0, 0), layer.filter(ImageFilter.GaussianBlur(2 * S)).point(lambda v: v * 5 // 10))
        self.im.paste(c, (0, 0), layer.filter(ImageFilter.GaussianBlur(.7 * S)).point(lambda v: v * 7 // 10))
        self.q.line(pts, fill=0, width=round(w + 2), joint="curve")
        self.ways.append((pts, w))

    # ---- shapes; every one stands on (x, y) and rises h up the page
    def wall(self, x0, x1, base, top, ry, c):
        """A round wall, lit from the left."""
        n = 14
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n
            a0, a1 = math.pi * (1 - t0), math.pi * (1 - t1)
            cx, rx = (x0 + x1) / 2, (x1 - x0) / 2
            u0, u1 = cx + rx * math.cos(a0), cx + rx * math.cos(a1)
            v0, v1 = ry * math.sin(a0), ry * math.sin(a1)
            self.d.polygon(up([(u0, top + v0), (u1, top + v1), (u1, base + v1), (u0, base + v0)]), fill=tint(c, 1.1 - .55 * abs(t0 - .25) - .2 * t0) + (255,))
        self.d.line(up([(x0, top), (x0, base)]), fill=INK + (255,), width=S)
        self.d.line(up([(x1, top), (x1, base)]), fill=INK + (255,), width=S)
        self.d.arc([x0 * S, (base - ry) * S, x1 * S, (base + ry) * S], 0, 180, fill=INK + (255,), width=S)

    def disc(self, x, y, r, ry, c, line=True):
        self.d.ellipse([(x - r) * S, (y - ry) * S, (x + r) * S, (y + ry) * S], fill=c + (255,), outline=INK + (255,) if line else None, width=S)

    def cast(self, x, y, r, h):
        self.sd.polygon(up([(x - r * .7, y + r * .6), (x + r * .7, y - r * .6), (x + r * .7 + h * .6, y - r * .5 + h * .42), (x - r * .4 + h * .6, y + r * .8 + h * .42)]), fill=150)
        self.sd.ellipse([(x - r + h * .55) * S, (y - r * .8 + h * .42) * S, (x + r + h * .6) * S, (y + r * .8 + h * .42) * S], fill=150)

    def windows(self, x, y, r, h, rows, c=(48, 36, 30), n=None):
        n = n or max(3, int(r / 2.6))
        for j in range(rows):
            for i in range(n):
                a = math.pi * (i + .5 + .5 * (j % 2)) / n
                if a >= math.pi - .15:
                    continue
                u, v = x - r * math.cos(a), y - h * (j + .75) / (rows + .4) + r * .72 * math.sin(a)
                w = max(.5, .95 * math.sin(a))
                self.d.rectangle([(u - w) * S, (v - 1.5) * S, (u + w) * S, (v + 1.3) * S], fill=c + (255,))

    def drum(self, x, y, r, h, c, roof, kind="flat", rows=1, order=None):
        """A round building: flat, domed, or with a cone roof."""
        def go():
            self.know("drum", x, y, r, h, colours=[c, roof], small=[["flat", "dome", "cone"].index(kind), rows])
            ry = r * .78
            self.cast(x, y, r, h)
            self.wall(x - r, x + r, y, y - h, ry, c)
            if rows:
                self.windows(x, y, r, h, rows)
            t = y - h
            if kind == "flat":
                self.disc(x, t, r, ry, tint(roof, 1.1)); self.disc(x, t + .4, r * .82, ry * .82, tint(roof, .86), False); self.disc(x - r * .1, t - ry * .08, r * .62, ry * .6, roof, False)
            elif kind == "dome":
                rise = r * .75
                self.disc(x, t, r, ry, tint(roof, .8))
                for i in range(9):
                    k = i / 8
                    self.d.ellipse([(x - r * (1 - k) * .98 - r * .28 * k) * S, (t - rise * k - ry * (1 - k * .9)) * S, (x + r * (1 - k) * .98 - r * .28 * k) * S, (t - rise * k + ry * (1 - k * .9)) * S], fill=blend(tint(roof, .74), tint(roof, 1.3), k ** .8) + (255,))
                self.d.arc([(x - r) * S, (t - ry) * S, (x + r) * S, (t + ry) * S], 20, 160, fill=INK + (255,), width=S)
                self.d.ellipse([(x - r * .3 - 1) * S, (t - rise - 1.6) * S, (x - r * .3 + 1) * S, (t - rise + .4) * S], fill=INK + (255,))
            else:
                e, tip = r * 1.16, (x, t - r * 1.05)
                self.disc(x, t, e, ry * 1.16, tint(roof, .6))
                n = 16
                for i in range(n):
                    a, b = math.tau * i / n, math.tau * (i + 1) / n
                    m = (a + b) / 2
                    if math.sin(m) < -.55:
                        continue
                    self.d.polygon(up([tip, (x + e * math.cos(a), t + ry * 1.16 * math.sin(a)), (x + e * math.cos(b), t + ry * 1.16 * math.sin(b))]), fill=tint(roof, .98 - .32 * math.cos(m - .3)) + (255,))
                self.d.arc([(x - e) * S, (t - ry * 1.16) * S, (x + e) * S, (t + ry * 1.16) * S], 0, 180, fill=INK + (255,), width=S)
        self.todo.append((order or y, go))

    def block(self, pts, h, c, roof, rows=1, rim=True, order=None):
        """Any outline, raised."""
        base = max(y for _, y in pts)
        def go():
            self.know("block", h, *(v for p in pts for v in p), colours=[c, roof], small=[rows, rim], at=pts[0])
            lift = [(x, y - h) for x, y in pts]
            self.sd.polygon(up(pts), fill=150)
            for a, b in zip(pts, pts[1:] + pts[:1]):
                self.sd.polygon(up([a, b, (b[0] + h * .6, b[1] + h * .42), (a[0] + h * .6, a[1] + h * .42)]), fill=150)
            self.sd.polygon(up([(x + h * .6, y + h * .42) for x, y in pts]), fill=150)
            n = len(pts)
            cx, cy = sum(x for x, _ in pts) / n, sum(y for _, y in pts) / n
            for (ax, ay), (bx, by) in sorted(zip(pts, pts[1:] + pts[:1]), key=lambda e: e[0][1] + e[1][1]):
                nx, ny = (by - ay), -(bx - ax)
                if nx * ((ax + bx) / 2 - cx) + ny * ((ay + by) / 2 - cy) < 0:
                    nx, ny = -nx, -ny
                if ny <= 0:
                    continue
                L = math.hypot(nx, ny) or 1
                self.d.polygon(up([(ax, ay), (bx, by), (bx, by - h), (ax, ay - h)]), fill=tint(c, .86 - .3 * nx / L) + (255,), outline=INK + (255,))
                k = int(L / 5)
                for j in range(rows if L > 6 else 0):
                    for i in range(k):
                        t = (i + .5) / k
                        u, v = ax + (bx - ax) * t, ay + (by - ay) * t - h * (j + .7) / (rows + .3)
                        self.d.rectangle([(u - .8) * S, (v - 1.4) * S, (u + .8) * S, (v + 1.2) * S], fill=(46, 36, 32, 255))
            self.d.polygon(up(lift), fill=tint(roof, 1.1) + (255,), outline=INK + (255,))
            if rim:
                self.d.polygon(up([(cx + (x - cx) * .8, cy - h + (y + h - cy) * .8 + .4) for x, y in lift]), fill=tint(roof, .9) + (255,))
        self.todo.append((order or base, go))

    def gable(self, x, y, w, l, a, h, c, roof):
        """A pitched roof."""
        ca, sa = math.cos(a), math.sin(a)
        P = lambda u, v, z=0: (x + u * ca - v * sa, y + u * sa + v * ca - z)
        base = [P(-w / 2, -l / 2), P(w / 2, -l / 2), P(w / 2, l / 2), P(-w / 2, l / 2)]
        self.block(base, h, c, roof, 1, False)
        def go():
            self.know("gable", x, y, w, l, a % math.tau, h, colours=[roof])
            e = 1.12
            A, B, C, D = P(-w / 2 * e, -l / 2 * e, h), P(w / 2 * e, -l / 2 * e, h), P(w / 2 * e, l / 2 * e, h), P(-w / 2 * e, l / 2 * e, h)
            m1, m2 = P(-w / 2 * e, 0, h + l * .42), P(w / 2 * e, 0, h + l * .42)
            for face, k in (((A, B, m2, m1), 1.14), ((D, C, m2, m1), .8 if ca > 0 else 1), ((B, C, m2), .66), ((A, D, m1), 1.02)):
                self.d.polygon(up(face), fill=tint(roof, k) + (255,), outline=INK + (255,))
        self.todo.append((max(v for _, v in base) + .01, go))

    def tree(self, x, y, s, c=(66, 100, 56)):
        def go():
            k = tint(c, R(.85, 1.15)); r = s / 2
            self.know("tree", x, y - r * .6, s, colours=[k])
            self.sd.ellipse([(x - r * .4) * S, (y - r * .5) * S, (x + r * 1.7) * S, (y + r * 1.0) * S], fill=130)
            for g, (u, v, w) in ((.6, (0, 0, 1)), (.95, (-.1, -.14, .82)), (1.3, (-.26, -.34, .42))):
                self.d.ellipse([(x + (u - w) * r) * S, (y - r * .6 + (v - w) * r) * S, (x + (u + w) * r) * S, (y - r * .6 + (v + w) * r) * S], fill=tint(k, g) + (255,))
        self.todo.append((y, go))

    def boulder(self, x, y, r, c):
        n = random.randint(6, 8)
        self.block([(x + r * R(.75, 1.1) * math.cos(math.tau * i / n), y + r * .75 * R(.75, 1.1) * math.sin(math.tau * i / n)) for i in range(n)], r * R(.5, .9), c, tint(c, 1.12), 0)

    def bridge(self, a, b, w=5, sag=9, c=(134, 92, 56), late=False):
        def go():
            self.know("bridge", *a, *b, w, sag + 50, colours=[c])
            n = max(6, int(math.dist(a, b) / 3))
            L = math.dist(a, b) or 1
            nx, ny = -(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2
            at = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t))
            for i in range(n):
                (x0, y0), (x1, y1) = at(i / n), at((i + .8) / n)
                self.sd.line(up([(x0 + 9, y0 + 12), (x1 + 9, y1 + 12)]), fill=110, width=round(w * S))
                self.d.polygon(up([(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)]), fill=tint(c, R(.85, 1.15)) + (255,), outline=INK + (255,))
            for k in (-1, 1):
                self.d.line(up([(at(i / n)[0] + nx * k * 1.15, at(i / n)[1] + ny * k * 1.15 - 2.4) for i in range(n + 1)]), fill=tint(c, .5) + (255,), width=round(1.1 * S), joint="curve")
            for x, y in (a, b):
                for k in (-1, 1):
                    self.d.rectangle([(x + nx * k * 1.2 - 1) * S, (y + ny * k * 1.2 - 5) * S, (x + nx * k * 1.2 + 1) * S, (y + ny * k * 1.2) * S], fill=tint(c, .7) + (255,), outline=INK + (255,))
        self.todo.append((9999 if late else max(a[1], b[1]), go))

    def rampart(self, pts, w, h, c, every=74):
        for a, b in zip(pts, pts[1:]):
            L = math.dist(a, b); nx, ny = -(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2
            self.block([(a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny), (b[0] - nx, b[1] - ny), (a[0] - nx, a[1] - ny)], h, c, tint(c, 1.1), 0)
        for x, y in pts:
            self.drum(x, y + 3, w * .95, h * 1.5, c, tint(c, .95))
        self.q.line(pts, fill=0, width=round(w * 2.4))

    def sign(self, x, y, text, size, c=(160, 36, 24), ring=None):
        """A character painted on a wall."""
        def go():
            for f in ("C:/Windows/Fonts/YuGothB.ttc", "C:/Windows/Fonts/msgothic.ttc", "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", "/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf", "/System/Library/Fonts/ヒラギノ角ゴシック W6.ttc"):
                if Path(f).exists():
                    font = ImageFont.truetype(f, size * S)
                    break
            else:
                raise SystemExit("needs a font with Japanese characters")
            if ring:
                self.disc(x, y, size * .78, size * .78, ring)
            self.d.text((x * S, y * S), text, font=font, fill=c + (255,), anchor="mm")
        self.todo.append((9000, go))

    def save(self):
        wet = self.wet.load()
        for pts, w in self.ways:
            self.todo += self.keep.along(pts, w, lambda x, y: 0 <= x < W and 0 <= y < H and not wet[int(x), int(y)])
        for _, go in sorted(self.todo, key=lambda t: t[0]):
            self.d.quiet = False
            go()
        self.keep.save(lines={"bank": "".join("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in run) for run in outline(self.wet, lambda x, y: self.keep.fog(x, y) < 110))})
        soft = self.shade.filter(ImageFilter.GaussianBlur(1.2 * S)).point(lambda v: v * 6 // 10)
        self.im.paste((26, 20, 26), (0, 0), soft)
        self.im.paste(self.top, (0, 0), self.top)
        self.im.paste((236, 241, 245), (0, 0), self.fog.resize(BIG, Image.BICUBIC))
        edge = Image.new("L", (W // 4, H // 4), 0)
        ImageDraw.Draw(edge).rectangle([10, 10, W // 4 - 10, H // 4 - 10], fill=255)
        self.im = Image.composite(self.im, Image.blend(self.im, Image.new("RGB", BIG, (24, 20, 20)), .38), edge.filter(ImageFilter.GaussianBlur(12)).resize(BIG, Image.BICUBIC))
        im = self.im.resize(OUT, Image.LANCZOS)
        im.save(WORK / f"{self.name}.png")
        im.save(WORK / f"{self.name}.avif", quality=45, speed=5, max_threads=1)
        print(self.name, (WORK / f"{self.name}.avif").stat().st_size // 1024, "KB")


def box(x, y, w, l, a):
    ca, sa = math.cos(a), math.sin(a)
    return [(x + u * ca - v * sa, y + u * sa + v * ca) for u, v in ((-w / 2, -l / 2), (w / 2, -l / 2), (w / 2, l / 2), (-w / 2, l / 2))]


def suna():
    t = Town("suna")
    C = (700, 610)
    ADOBE = [(222, 184, 132), (210, 168, 116), (232, 200, 152), (198, 150, 100), (216, 176, 128)]
    sand, edge = (240, 208, 150), (150, 98, 54)
    for i in range(8):  # avenues out from the citadel, the southern one to the cleft
        a = math.pi / 2 + i * math.pi / 4
        t.road([C, (C[0] + 1.2 * 330 * math.cos(a), C[1] + 330 * math.sin(a))], 20 if i % 4 == 0 else 13, sand, edge)
    def bed(y):  # the cleft's own bends, from villages.ts
        k = max(0, min(1, (y - 1000) / 80))
        return 700 + 26 * math.sin((y - 1000) / 62) * k * k * (3 - 2 * k)
    t.road([(bed(y), y) for y in range(930, 1320, 10)], 18, sand, edge)
    for r, w in ((92, 16), (205, 10), (318, 9)):
        t.road([(C[0] + 1.2 * r * math.cos(math.tau * i / 60), C[1] + r * math.sin(math.tau * i / 60)) for i in range(61)], w, sand, edge)
    # the citadel, the hospital with its greenhouse, the aviary under the north-eastern cliff
    t.take(*C, 84)
    t.drum(700, 632, 66, 20, (204, 160, 108), (226, 192, 140), order=600)
    t.drum(700, 624, 50, 62, (226, 184, 130), (214, 168, 118), "dome", 4)
    for a in (25, 155, 205, 335):
        t.drum(700 + 72 * math.cos(math.radians(a)), 628 + 54 * math.sin(math.radians(a)), 10, 34, (216, 174, 122), (178, 92, 56), "dome")
    t.sign(700, 634, "風", 22, (150, 40, 26), (240, 212, 164))
    t.take(868, 588, 44); t.drum(868, 596, 31, 13, (234, 206, 162), (236, 206, 160), "dome", 2)
    t.sign(868, 602, "医", 13, (150, 40, 26), (248, 232, 200))
    G = (985, 720)
    t.take(*G, 32)
    t.block(box(*G, 48, 26, 0), 13, (150, 196, 178), (170, 214, 194), 0, False)
    def glass():
        x, y = G
        for i in range(9):
            t.d.line(up([(x - 24 + i * 6, y + 13), (x - 24 + i * 6, y - 26)]), fill=(238, 248, 240, 255), width=S)
        for v in (-19.5, -13, -6, 6):
            t.d.line(up([(x - 24, y + v), (x + 24, y + v)]), fill=(238, 248, 240, 255), width=S)
        for i in range(26):
            u, v = x + R(-21, 21), y + R(-24, -15); t.d.ellipse([(u - 2) * S, (v - 1.6) * S, (u + 2) * S, (v + 1.6) * S], fill=random.choice([(74, 128, 70), (96, 150, 76), (178, 92, 96)]) + (200,))
    t.todo.append((G[1] + 14, glass))
    t.take(980, 385, 26); t.drum(980, 392, 15, 46, (214, 172, 120), (176, 96, 60), "cone", 3)
    for i in range(9):
        x, y = 980 + R(-46, 46), 330 + R(-18, 30)
        t.todo.append((9000, lambda x=x, y=y: t.d.line(up([(x - 4, y - 2), (x, y), (x + 4, y - 2.4)]), fill=(60, 40, 30, 255), width=round(1.3 * S))))
    # houses in rings
    r = 112
    while r < 500:
        size, a = R(8, 11), R(0, .3)
        while a < math.tau:
            w = R(5.5, 9.5) * (1.25 if r < 200 else 1)
            x, y = C[0] + 1.2 * r * math.cos(a) + R(-2, 2), C[1] + r * math.sin(a) + R(-2, 2)
            if t.free(x, y, w):
                t.take(x, y, w + 1)
                c, h = tint(random.choice(ADOBE), R(.92, 1.08)), R(6, 15) * (1.3 if random.random() < .12 else 1)
                k = random.random()
                if k < .34: t.drum(x, y, w * .95, h * .7, c, tint(c, 1.06), "dome")
                elif k < .55: t.drum(x, y, w * .95, h, c, tint(c, 1.06), "flat", 1 + (h > 12))
                else: t.block(box(x, y, w * 1.65, w * 1.4, a + math.pi / 2), h, c, tint(c, 1.08), 1 + (h > 12))
                if random.random() < .1:
                    t.block(box(x, y + w * 1.2 + 1.5, 6, 3.4, 0), 3, (190, 70, 48), random.choice([(196, 70, 48), (70, 126, 134), (224, 172, 84)]), 0, False)
            a += (w * 2 + R(.5, 3)) / (r * 1.1)
        r += size * 1.75
    for n in range(9000):
        x, y = R(150, 1250), R(130, 1080)
        if n < 5000 and t.free(x, y, 8.5):
            w = R(6, 8); t.take(x, y, 8.6); c = random.choice(ADOBE); t.block(box(x, y, w * 1.6, w * 1.4, random.choice((0, .4, -.4))), R(6, 12), c, tint(c, 1.08))
        elif n >= 5000 and t.free(x, y, 5):
            t.take(x, y, 6); t.drum(x, y, R(4, 5), R(4, 8), random.choice(ADOBE), random.choice(ADOBE), "dome", 0)
    # the Eye of the Sand: guard towers either side of the cleft
    for x in (662, 738):
        t.drum(x, 1030, 13, 34, (196, 134, 88), (150, 62, 42), "cone", 2)
    t.bridge((672, 1006), (730, 1006), 6, -3, (140, 92, 60), True)
    for i in range(34):  # wind turbines on the canyon rim
        a = math.tau * i / 34 + R(-.05, .05); q = R(470, 505)
        x, y = 700 + 1.2 * q * math.cos(a), 610 + q * math.sin(a)
        if 640 < x < 770 and y > 900: continue
        def mill(x=x, y=y, s=R(12, 17), k=R(0, 2)):
            t.sd.line(up([(x, y), (x + s, y + s * .6)]), fill=130, width=2 * S)
            t.d.line(up([(x, y), (x, y - s)]), fill=(92, 62, 44, 255), width=2 * S)
            for j in range(4):
                b = k + j * math.pi / 2
                t.d.polygon(up([(x, y - s), (x + s * .6 * math.cos(b), y - s + s * .6 * math.sin(b)), (x + s * .6 * math.cos(b + .42), y - s + s * .6 * math.sin(b + .42))]), fill=(238, 222, 190, 255), outline=INK + (255,))
        t.todo.append((y, mill))
    for _ in range(70):
        x, y = random.choice(((R(0, 110), R(0, H)), (R(1290, W), R(0, H)), (R(0, W), R(1190, H)), (R(0, 300), R(0, 110)), (R(1150, W), R(0, 200))))
        t.boulder(x, y, R(6, 19), (176, 104, 66))
    t.save()


def kiri():
    t = Town("kiri")
    C = (700, 742)
    STONE = [(142, 152, 160), (124, 138, 150), (160, 164, 162), (112, 126, 138), (150, 144, 136)]
    ROOF = [(96, 122, 98), (108, 130, 92), (82, 108, 104), (74, 104, 126), (124, 132, 118), (88, 116, 84)]
    slate, edge = (176, 180, 176), (74, 84, 86)
    for p in ([(745, 640), (745, 560), (800, 440), (790, 270)], [(430, 560), (620, 590), (900, 560), (1130, 520)], [(745, 640), (725, 700)], [(420, 720), (600, 740), (720, 742), (900, 700), (1170, 690)], [(700, 760), (690, 800), (640, 980)], [(900, 700), (950, 860), (900, 1010)], [(560, 810), (740, 842), (1080, 850)], [(480, 420), (620, 440), (800, 440), (1040, 420)]):
        t.road(p, 10, slate, edge)
    t.road([(C[0] + 74 * math.cos(math.tau * i / 40), C[1] + 60 * math.sin(math.tau * i / 40)) for i in range(41)], 12, slate, edge)
    wet = t.wet.load()
    # the Mizukage's Office: the widest and largest, in the middle
    t.take(*C, 72)
    t.drum(700, 758, 56, 16, (120, 134, 146), (132, 146, 150), order=700)
    t.drum(700, 752, 43, 54, (152, 166, 176), (84, 122, 134), "dome", 4)
    for x, y in ((649, 758), (751, 758)):
        t.drum(x, y, 16, 34, (138, 152, 162), (92, 126, 112), "dome", 2)
    t.sign(700, 764, "水", 19, (40, 74, 104), (224, 232, 232))
    # the Academy by the lake, where they train on the water
    t.take(560, 330, 46)
    t.drum(560, 334, 27, 22, (156, 160, 158), (88, 118, 98), "flat", 2); t.drum(528, 346, 15, 16, (140, 150, 156), (96, 124, 98), "dome", 1); t.drum(590, 350, 14, 17, (140, 150, 156), (96, 124, 98), "dome", 1)
    for x, y in ((672, 316), (700, 336), (728, 312), (694, 296)):
        t.todo.append((y, lambda x=x, y=y: (t.d.ellipse([(x - 5) * S, (y - 2.5) * S, (x + 5) * S, (y + 2.5) * S], outline=(214, 230, 232, 255), width=S), t.d.line(up([(x, y), (x, y - 6)]), fill=(40, 44, 60, 255), width=round(2.2 * S)))))
    # Memorial Park at the edge of the eastern cliff
    PARK = [(1128, 560), (1200, 545), (1232, 610), (1218, 690), (1140, 680), (1116, 620)]
    m = Image.new("L", BIG, 0); ImageDraw.Draw(m).polygon(up(PARK), fill=255)
    t.im.paste((92, 124, 82), (0, 0), m.filter(ImageFilter.GaussianBlur(3 * S)).point(lambda v: v * 8 // 10)); t.q.polygon(PARK, fill=0)
    t.block(box(1176, 622, 34, 22, 0), 3, (130, 136, 140), (170, 176, 176), 0); t.block(box(1176, 620, 11, 7, 0), 24, (112, 124, 138), (150, 162, 172), 0, False)
    for i in range(16):
        a = math.tau * i / 16; t.tree(1172 + 48 * math.cos(a) + R(-4, 4), 622 + 52 * math.sin(a) + R(-4, 4), R(10, 15), (70, 104, 72))
    # the Sealing Chamber: a stone temple in a forest clearing
    m = Image.new("L", BIG, 0); ImageDraw.Draw(m).ellipse([1040 * S, 1030 * S, 1200 * S, 1150 * S], fill=255)
    t.im.paste((118, 126, 100), (0, 0), m.filter(ImageFilter.GaussianBlur(6 * S)))
    t.block(box(1120, 1085, 74, 44, 0), 22, (120, 122, 122), (142, 144, 140), 0, order=1060)
    for x in (1097, 1143): t.block(box(x, 1080, 15, 14, 0), 48, (128, 130, 130), (150, 152, 148), 0)
    def steps():
        for i in range(8):
            t.d.rectangle([(1109 - i * .5) * S, (1088 + i * 3.2) * S, (1131 + i * .5) * S, (1091.4 + i * 3.2) * S], fill=tint((190, 190, 184), .8 + .03 * i) + (255,), outline=INK + (255,))
        t.d.rectangle([1114 * S, 1078 * S, 1126 * S, 1088 * S], fill=(28, 28, 34, 255))
    t.todo.append((1108, steps))
    # round houses
    for tries, lo, hi in ((420, 14, 19), (1500, 10, 14), (5000, 7, 10), (6000, 5, 7)):
        for _ in range(tries):
            a, q = R(0, math.tau), math.sqrt(R(0, 1)) * 490
            x, y, r = 745 + 1.13 * q * math.cos(a), 655 + q * math.sin(a), R(lo, hi)
            if not t.free(x, y, r + 1): continue
            t.take(x, y, r + 1.6)
            c, f = tint(random.choice(STONE), R(.92, 1.1)), tint(random.choice(ROOF), R(.9, 1.12))
            h = r * R(.8, 1.9)
            t.drum(x, y, r * .95, h, c, f, random.choices(("flat", "dome", "cone"), (5, 3, 3))[0], 1 + (h > 14) + (h > 24))
            if random.random() < .25 and r > 9:
                t.drum(x + r * .5, y + r * .4, r * .45, h * .6, tint(c, .95), f, "dome", 0)
    # bridges over the canals
    for a, b in (((745, 594), (745, 634)), ((597, 628), (600, 674)), ((900, 616), (902, 664)), ((478, 610), (482, 662)), ((1020, 588), (1030, 622)), ((590, 560), (612, 556)), ((786, 720), (812, 714)), ((640, 884), (642, 906)), ((458, 716), (478, 712)), ((930, 540), (956, 546)), ((770, 372), (772, 394)), ((950, 784), (950, 808)), ((748, 948), (776, 944))):
        t.bridge(a, b, 9, -5, (150, 66, 52), True)
    # docks and skiffs in the boat basin
    for y in (656, 684, 712):
        x = next((u for u in range(200, 420) if wet[u, y]), 280)
        t.block(box(x + 17, y, 40, 7, 0), 2, (112, 82, 58), (150, 116, 84), 0, False)
        boat(t, x + R(24, 34), y + 11, R(15, 18), R(-.1, .1), False)
    for x, y in ((372, 668), (384, 704), (350, 722)): boat(t, x, y, 16, R(-.5, .5), False)
    for c in t.data["canals"]:
        for _ in range(3):
            x, y = random.choice(c[4:-3]); boat(t, x, y, 11, R(-.6, .6), False)
    # forest on the slopes
    px = t.im.resize((W, H)).load(); wet = t.wet.load()
    for y in range(6, H, 11):
        for x in range(4, W, 12):
            u, v = min(W - 1, max(0, x + R(-5, 5))), min(H - 1, max(0, y + R(-5, 5)))
            d = math.hypot((u - 745) / 1.13, v - 655)
            g = px[int(u), int(v)]
            if wet[int(u), int(v)] or d < 478 or abs(u - 1120) < 78 and abs(v - 1090) < 60: continue
            if g[1] > g[0] + 5 and g[1] > g[2] + 4 or (u > 850 and v > 900 and random.random() < .75): t.tree(u, v, R(11, 19), random.choice([(58, 92, 62), (66, 100, 60), (50, 82, 62)]))
    t.save()


def boat(t, x, y, s, a, sail):
    def go():
        ca, sa = math.cos(a), math.sin(a)
        P = lambda u, v: (x + (u * ca - v * sa) * s, y + (u * sa + v * ca) * s)
        t.sd.polygon(up([P(-.5, .1), P(.5, .1), P(.4, .5), P(-.4, .5)]), fill=90)
        t.d.polygon(up([P(-.55, 0), P(-.38, -.17), (P(.3, -.17)), P(.6, 0), P(.3, .17), P(-.38, .17)]), fill=(122, 80, 52, 255), outline=INK + (255,))
        t.d.polygon(up([P(-.4, 0), P(-.3, -.09), P(.26, -.09), P(.4, 0), P(.26, .09), P(-.3, .09)]), fill=(176, 132, 90, 255))
        if sail:
            t.d.polygon(up([(x, y - s * .85), (x + s * .42, y - s * .7), (x + s * .38, y - s * .12), (x - s * .05, y - s * .15)]), fill=(232, 226, 208, 255), outline=INK + (255,))
    t.todo.append((y, go))


def crag(t, x, y, r, h, c, roof, rows=2):
    """A house cut out of a standing stone."""
    n = random.randint(7, 9)
    k = [R(.8, 1.1) for _ in range(n)]
    ring = lambda q, z: [(x + r * q * k[i] * math.cos(math.tau * i / n + .3), y - z + r * .8 * q * k[i] * math.sin(math.tau * i / n + .3)) for i in range(n)]
    t.block(ring(1, 0), h * .55, c, tint(c, 1.05), 1, False)
    t.block(ring(.76, h * .5), h * .55, tint(c, 1.05), roof, rows, order=max(v for _, v in ring(1, 0)) + .02)


def iwa():
    t = Town("iwa")
    STONE = [(176, 156, 124), (160, 144, 118), (190, 170, 136), (148, 132, 112), (170, 146, 112)]
    gravel, edge = (214, 200, 166), (110, 92, 68)
    for p in ([(728, 1310), (733, 1240), (768, 1160), (772, 1100), (752, 1040), (738, 860), (716, 640)], [(270, 640), (430, 660), (640, 650), (1000, 660), (1130, 640)], [(716, 520), (712, 330)], [(400, 420), (520, 520), (690, 500), (880, 520), (1010, 410)], [(360, 870), (560, 850), (740, 860), (930, 850), (1060, 880)]):
        t.road(p, 13 if p[0][0] == 728 else 9, gravel, edge)
    # the great hall against the northern cliff
    t.take(712, 330, 86)
    for w, l, h, y, rows in ((150, 84, 24, 334, 2), (112, 62, 52, 330, 0), (76, 42, 82, 326, 0), (38, 24, 112, 322, 0)):
        t.block(box(712, y, w, l, 0), h, (178, 158, 126), (198, 178, 144), rows, order=370 + h / 100)
    def stair():
        for i in range(20):
            t.d.rectangle([(700 - i * .25) * S, (268 + i * 5.4) * S, (724 + i * .25) * S, (274 + i * 5.4) * S], fill=tint((214, 196, 162), .84 + .015 * (i % 2) * 6) + (255,), outline=tint(INK, 1.6) + (255,))
    t.todo.append((380, stair))
    for x in (600, 824):
        t.take(x, 356, 28); t.drum(x, 362, 21, 30, (176, 158, 128), (84, 146, 140), "dome", 2)
    # the Stone Monument on its pedestal in the pool
    t.block(box(702, 577, 36, 24, 0), 6, (150, 142, 128), (186, 176, 156), 0); t.block(box(702, 576, 22, 14, 0), 13, (158, 148, 132), (200, 190, 168), 0)
    def stone():
        t.d.ellipse([(691) * S, (546) * S, (713) * S, (564) * S], fill=(120, 116, 112, 255), outline=INK + (255,), width=S); t.d.ellipse([694 * S, 547.5 * S, 706 * S, 556 * S], fill=(176, 172, 166, 255))
    t.todo.append((590, stone))
    for i in range(17):
        a = math.tau * i / 17; t.boulder(702 + 46 * math.cos(a), 577 + 34 * math.sin(a), R(2, 4), (134, 130, 126))
    # water mills on the streams
    for x, y in ((566, 446), (872, 438), (640, 762), (536, 874)):
        t.take(x, y, 17); t.gable(x, y, 22, 15, 0, 11, (160, 140, 108), (120, 84, 62))
        def wheel(x=x, y=y):
            t.d.ellipse([(x - 20) * S, (y - 8) * S, (x - 6) * S, (y + 8) * S], outline=(84, 56, 36, 255), width=2 * S)
            for j in range(4):
                b = j * math.pi / 4; t.d.line(up([(x - 13 - 7 * math.cos(b), y - 8 * math.sin(b)), (x - 13 + 7 * math.cos(b), y + 8 * math.sin(b))]), fill=(84, 56, 36, 255), width=S)
        t.todo.append((y + 9, wheel))
    # towers cut from standing stone, tallest first, then linked by bridges
    tall = []
    for tries, lo, hi, tower in ((500, 17, 23, True), (900, 12, 16, True), (4500, 8, 11, False), (6500, 5.5, 8, False)):
        for _ in range(tries):
            a, q = R(0, math.tau), math.sqrt(R(0, 1)) * 440
            x, y, r = 700 + 1.18 * q * math.cos(a), 655 + q * math.sin(a), R(lo, hi)
            if tower and any(math.hypot(x - u, y - v) < 62 + r for u, v, *_ in tall) or not t.free(x, y, r + 1): continue
            t.take(x, y, r + 1.5)
            c = tint(random.choice(STONE), R(.9, 1.1))
            if tower:
                h = r * R(2.4, 3.4); tall.append((x, y, r, h)); crag(t, x, y, r, h, c, random.choice([tint(c, 1.15), (120, 138, 96), (150, 92, 68)]), 3)
            elif random.random() < .5: crag(t, x, y, r, r * R(1, 1.9), c, tint(c, 1.12), 1)
            else: t.block(box(x, y, r * 1.55, r * 1.35, random.choice((0, .3, -.3, .8))), r * R(.7, 1.3), c, random.choice([tint(c, 1.12), (150, 100, 76), (196, 178, 144)]), 1)
    seen = set()
    for i, (x, y, r, h) in enumerate(tall):
        for j, (u, v, s, g) in sorted(enumerate(tall), key=lambda e: math.hypot(e[1][0] - x, e[1][1] - y))[1:3]:
            if (min(i, j), max(i, j)) in seen or math.hypot(u - x, v - y) > 150: continue
            seen.add((min(i, j), max(i, j)))
            L = math.hypot(u - x, v - y); f = lambda p, q, rr, hh, k: (p + k * (u - x) / L * rr * .7, q - hh * .58 + k * (v - y) / L * rr * .5)
            t.bridge(f(x, y, r, h, 1), f(u, v, s, g, -1), 4.4, 7, (142, 104, 68), True)
    # the gate and its rampart across the pass
    t.rampart([(640, 1075), (700, 1092)], 13, 22, (164, 146, 118)); t.rampart([(800, 1090), (868, 1066)], 13, 22, (164, 146, 118))
    t.gable(750, 1096, 78, 22, 0, 32, (170, 150, 120), (140, 74, 54))
    t.todo.append((1108, lambda: t.d.rectangle([734 * S, 1086 * S, 766 * S, 1107 * S], fill=(44, 34, 28, 255))))
    for _ in range(170):
        x, y = R(0, W), R(0, H)
        if math.hypot((x - 700) / 1.18, y - 655) > 540 and not 690 < x < 830: t.boulder(x, y, R(5, 15), (150, 142, 130))
    for _ in range(420):
        x, y = R(180, 1220), R(210, 1100)
        if t.free(x, y, 4): t.tree(x, y, R(6, 9), (112, 124, 76)); t.take(x, y, 6)
    t.save()


def kumo():
    t = Town("kumo")
    sp = t.data["spires"]
    WHITE = [(236, 234, 228), (226, 226, 226), (242, 236, 222), (220, 224, 230)]
    CAP = [(96, 124, 156), (118, 140, 160), (206, 204, 198), (180, 86, 66), (226, 222, 212), (106, 132, 116)]
    # the Raikage's Office: a great blue house on the tallest peak
    x, y, r, _ = sp[0]
    t.take(x, y, 66)
    t.drum(x, y + 14, 58, 14, (150, 146, 148), (176, 172, 168), order=y - 40)
    t.drum(x, y + 6, 45, 40, (76, 116, 168), (120, 156, 196), "flat", 3)
    t.drum(x, y + 6.5, 32, 70, (84, 126, 180), (64, 104, 160), "dome", 2)
    for a in (150, 30): t.drum(x + 50 * math.cos(math.radians(a)), y + 14 + 20 * math.sin(math.radians(a)), 11, 46, (92, 134, 186), (226, 190, 92), "cone", 2)
    t.sign(x, y + 17, "雷", 18, (168, 44, 32), (246, 240, 222))
    # open-air training on the south-eastern terrace
    x, y, r, _ = sp[4]
    for u, v in ((x - 32, y - 10), (x + 30, y + 14)):
        t.q.rectangle([u - 27, v - 20, u + 27, v + 20], fill=0)
        def ring(u=u, v=v):
            t.d.rectangle([(u - 24) * S, (v - 17) * S, (u + 24) * S, (v + 17) * S], fill=(224, 206, 164, 255), outline=INK + (255,), width=S); t.d.rectangle([(u - 19) * S, (v - 12.5) * S, (u + 19) * S, (v + 12.5) * S], outline=(170, 60, 44, 255), width=S)
            for k in range(4):
                p = u - 14 + k * 9; t.d.line(up([(p, v + 3), (p, v - 7)]), fill=(110, 72, 46, 255), width=round(2.4 * S)); t.d.line(up([(p - 3, v - 4), (p + 3, v - 4)]), fill=(110, 72, 46, 255), width=round(1.4 * S))
        t.todo.append((v, ring))
    # bridges between the peaks
    links = [(0, 1), (0, 2), (0, 3), (0, 4), (0, 5), (0, 6), (1, 7), (2, 7), (1, 13), (6, 13), (6, 14), (3, 14), (3, 8), (4, 8), (4, 12), (4, 11), (5, 11), (5, 10), (2, 10), (2, 9), (7, 9), (9, 10), (11, 12), (1, 2), (3, 4)]
    for i, j in links:
        (a, b, r1, _), (c, d, r2, _) = sp[i], sp[j]
        L = math.hypot(c - a, d - b); ux, uy = (c - a) / L, (d - b) / L
        p, q = (a + ux * (r1 - 7), b + uy * (r1 / 1.12 - 6)), (c - ux * (r2 - 7), d - uy * (r2 / 1.12 - 6))
        t.take(*p, 11); t.take(*q, 11)
        t.bridge(p, q, 7, 5 if abs(uy) > .7 else 13, (156, 84, 58), True)
    for tries, lo, hi in ((900, 14, 18), (2200, 10, 13), (5000, 7, 9.5), (6000, 5, 6.5)):
        for _ in range(tries):
            a, b, r1, _ = random.choice(sp); g, q = R(0, math.tau), math.sqrt(R(0, 1)) * r1
            x, y, r = a + q * math.cos(g), b + q * math.sin(g) / 1.12, R(lo, hi)
            if not t.free(x, y, r + 1): continue
            t.take(x, y, r + 2.2)
            if lo < 7 and random.random() < .45: t.tree(x, y, r * 1.9, (84, 116, 72)); continue
            c = tint(random.choice(WHITE), R(.94, 1.03)); h = r * R(.8, 1.7)
            t.drum(x, y, r * .95, h, c, tint(random.choice(CAP), R(.94, 1.08)), random.choices(("dome", "flat", "cone"), (5, 2, 3))[0], 1 + (h > 13) + (h > 22))
            if r > 10 and random.random() < .5: t.drum(x + r * .7, y + r * .3, r * .5, h * .6, c, random.choice(CAP), "dome", 1)
    t.save()


if __name__ == "__main__":
    for name in sys.argv[2:] or ["suna", "kiri", "iwa", "kumo"]:
        {"suna": suna, "kiri": kiri, "iwa": iwa, "kumo": kumo}[name]()
