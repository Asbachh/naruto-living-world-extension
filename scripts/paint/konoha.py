"""Paint Konohagakure from the World book's district map, on the source map's coordinates.

    python scripts/paint/konoha.py <work folder>
"""
import math
import random
import re
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

from detail import Detail, Pen, runs

WORK = Path(sys.argv[1])
W, H, S = 1409, 1336, 3  # drawn at three times the size
OUT = (2114, 2004)
random.seed(11)
keep = Detail(WORK, "konoha")
keep.edge = (W, H, 56, 56, .5, (18, 22, 8))
pen = lambda im: Pen(ImageDraw.Draw(im), S, keep)
source = (Path(__file__).resolve().parents[2] / "src/frontend/map-data.ts").read_text(encoding="utf-8")


def shapes(name):
    d = re.search(rf'"{name}": "([^"]*)"', source.split('"konoha"')[1])[1]
    return [[tuple(map(float, p.split())) for p in part.replace("Z", "").split("L")] for part in d.split("M") if part]


up = lambda pts: [(x * S, y * S) for x, y in pts]
tint = lambda c, k: tuple(max(0, min(255, round(v * k))) for v in c)
BIG = (W * S, H * S)
WALL = shapes("wall")[0]
RIVER = shapes("river")[0]
DISTRICTS = shapes("districts")
C = (743, 701)
INK = (52, 34, 20)


def noise(size, amount):
    im = Image.effect_noise((W // size + 2, H // size + 2), amount)
    return im.resize(BIG, Image.BICUBIC)


def ground(a, b, *layers):
    t = layers[0]
    for n in layers[1:]:
        t = ImageChops.blend(t, n, .5)
    t = t.point(lambda v: max(0, min(255, (v - 128) * 2 + 128)))
    return Image.composite(Image.new("RGB", BIG, a), Image.new("RGB", BIG, b), t)


def mask(draw_it, blur=0):
    m = Image.new("L", BIG, 0)
    draw_it(ImageDraw.Draw(m))
    return m.filter(ImageFilter.GaussianBlur(blur * S)) if blur else m


def line(d, pts, w, fill):
    d.line(up(pts), fill=fill, width=round(w * S), joint="curve")
    for x, y in (pts[0], pts[-1]):
        d.ellipse([(x - w / 2) * S, (y - w / 2) * S, (x + w / 2) * S, (y + w / 2) * S], fill=fill)


coarse, fine = noise(26, 60), noise(5, 50)
im = ground((92, 122, 56), (66, 96, 44), coarse, fine)
# a mown strip around the wall
im.paste(ground((166, 172, 92), (146, 156, 78), coarse, fine), (0, 0), mask(lambda d: (d.polygon(up(WALL), fill=255), d.line(up(WALL + WALL[:1]), fill=255, width=74 * S, joint="curve")), 9))

STREET = [
    ([(727, 262), (735, 420), (743, 701), (748, 950), (750, 1180)], 13), ([(246, 703), (743, 703), (1246, 703)], 13),
    ([(743, 701), (640, 545), (560, 440), (440, 330)], 9), ([(743, 701), (840, 590), (935, 470), (1012, 318)], 9), ([(743, 701), (560, 700), (380, 560), (285, 470)], 7),
    ([(743, 701), (905, 860), (1090, 1035)], 8), ([(560, 440), (735, 430), (905, 470)], 7), ([(300, 560), (450, 590), (640, 545)], 6), ([(262, 705), (420, 820), (500, 940)], 7),
]
for r, w in ((92, 7), (212, 8), (345, 7)):  # polygonal ring roads
    STREET.append(([(C[0] + r * math.cos(math.radians(a)), C[1] + r * math.sin(math.radians(a))) for a in range(22, 383, 45)], w))
STREET += [(p, 7) for p in shapes("streets")]

inside = mask(lambda d: d.polygon(up(WALL), fill=255))
im.paste(ground((206, 176, 122), (190, 158, 104), coarse, fine), (0, 0), inside)
d = ImageDraw.Draw(im)
for road in ([(0, 690), (120, 695), (250, 703)], [(1240, 703), (1330, 706), (W, 708)], [(750, 1175), (749, 1260), (747, H)]):
    line(d, road, 15, (150, 116, 70)); line(d, road, 11, (208, 176, 120))
streets = mask(lambda q: [line(q, p, w, 255) for p, w in STREET])
im.paste((226, 200, 148), (0, 0), ImageChops.multiply(streets, inside))

# parks, river, lake
PARKS = [
    [(482, 850), (500, 826), (560, 806), (600, 786), (690, 796), (732, 830), (720, 856), (640, 862), (634, 892), (560, 910), (505, 915), (484, 890)],
    [(880, 800), (900, 735), (930, 714), (968, 722), (976, 748), (940, 768), (912, 822), (890, 832)], [(1146, 590), (1140, 565), (1152, 548), (1168, 552), (1170, 580), (1160, 598)],
]
im.paste(ground((112, 146, 66), (90, 124, 54), coarse, fine), (0, 0), mask(lambda q: [q.polygon(up(p), fill=255) for p in PARKS], 1.2))
GRAVES = [(440, 1050), (470, 1016), (540, 1072), (520, 1104), (486, 1094)]
im.paste(ground((98, 108, 62), (80, 92, 54), coarse, fine), (0, 0), mask(lambda q: q.polygon(up(GRAVES), fill=255), 1))
LAKE = [(496, 866), (520, 872), (560, 862), (592, 822), (640, 804), (712, 826), (722, 846), (660, 842), (618, 850), (612, 880), (560, 890), (508, 898)]
water = mask(lambda q: (line(q, RIVER, 13, 255), q.polygon(up(LAKE), fill=255), [q.ellipse([(x - r) * S, (y - r * .7) * S, (x + r) * S, (y + r * .7) * S], fill=255) for x, y, r in ((528, 268, 24), (558, 472, 12), (410, 518, 17), (537, 622, 13), (877, 452, 13), (903, 982, 14), (640, 1086, 12), (1153, 806, 0))]), .6)
im.paste((92, 74, 42), (0, 0), water.filter(ImageFilter.MaxFilter(9)))
im.paste(ground((104, 178, 190), (74, 146, 168), coarse, fine), (0, 0), water)

# taken ground, so no house stands on a road or in the river
SITES = {"tower": (720, 227, 44), "academy": (648, 268, 30), "hospital": (639, 342, 24), "arena": (542, 413, 27), "library": (479, 369, 18), "zoo": (414, 336, 26), "plaza": (725, 268, 24), "market": (743, 703, 34),
         "police": (697, 378, 17), "chobu": (697, 335, 14), "research": (787, 342, 18), "hotel": (800, 226, 26), "ramen": (690, 686, 9), "spring": (528, 268, 32), "shop": (637, 941, 9), "travel": (770, 1130, 9)}
taken = ImageChops.lighter(ImageChops.invert(mask(lambda q: q.polygon(up([(C[0] + (x - C[0]) * .968, C[1] + (y - C[1]) * .968) for x, y in WALL]), fill=255))), streets.filter(ImageFilter.MaxFilter(5)))
taken = ImageChops.lighter(taken, water.filter(ImageFilter.MaxFilter(13)))
taken = taken.resize((W, H), Image.BILINEAR).point(lambda v: 255 if v > 40 else 0)
q = ImageDraw.Draw(taken)
for p in PARKS + [GRAVES]:
    q.polygon(p, fill=255)
for x, y, r in SITES.values():
    q.ellipse([x - r, y - r, x + r, y + r], fill=255)
CLIFF = [(330, 0), (352, 90), (420, 176), (470, 226), (500, 252), (560, 250), (610, 240), (668, 214), (720, 200), (780, 200), (838, 206), (880, 204), (960, 214), (1030, 150), (1120, 92), (1240, 0)]
q.polygon(CLIFF, fill=255)
UCHIHA = [(1146, 722), (1228, 722), (1220, 800), (1196, 868), (1152, 868), (1148, 770)]

shadow = Image.new("L", BIG, 0)
sd = ImageDraw.Draw(shadow)
top = Image.new("RGBA", BIG, (0, 0, 0, 0))
d = pen(top)


def tree(x, y, s):
    c = random.choice([(66, 104, 44), (80, 118, 50), (58, 92, 42), (94, 128, 56)])
    r = s / 2
    keep.put("tree", x, y, s, colours=[c])
    d.quiet = True
    sd.ellipse([(x - r * .5) * S, (y - r * .4) * S, (x + r * 1.5) * S, (y + r * 1.2) * S], fill=120)
    d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=tint(c, .62) + (255,))
    d.ellipse([(x - r * .92) * S, (y - r * .95) * S, (x + r * .6) * S, (y + r * .55) * S], fill=c + (255,))
    d.ellipse([(x - r * .62) * S, (y - r * .7) * S, (x + r * .08) * S, (y - r * .05) * S], fill=tint(c, 1.27) + (255,))
    d.quiet = False


def rect(x, y, w, h, a):
    ca, sa = math.cos(a), math.sin(a)
    return [(x + u * ca - v * sa, y + u * sa + v * ca) for u, v in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]


def house(x, y, w, h, a, c):
    p = rect(x, y, w, h, a)
    keep.put("house", x, y, w, h, a % math.tau, colours=[c])
    d.quiet = True
    sd.polygon(up([(u + 2.4, v + 2.8) for u, v in p]), fill=165)
    m1, m2 = ((p[0][0] + p[3][0]) / 2, (p[0][1] + p[3][1]) / 2), ((p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2)
    lit = (p[0][1] + p[1][1]) <= (p[2][1] + p[3][1])
    d.polygon(up([p[0], p[1], m2, m1]), fill=tint(c, 1.16 if lit else .72) + (255,))
    d.polygon(up([m1, m2, p[2], p[3]]), fill=tint(c, .72 if lit else 1.16) + (255,))
    d.line(up([m1, m2]), fill=tint(c, 1.4) + (255,), width=S)
    d.line(up(p + p[:1]), fill=INK + (255,), width=round(.8 * S))
    d.quiet = False


def round_tower(x, y, r, c):
    keep.put("tower", x, y, r, colours=[c])
    d.quiet = True
    sd.ellipse([(x - r + 3) * S, (y - r + 4) * S, (x + r + 4) * S, (y + r + 5) * S], fill=170)
    for k, t in ((1, .7), (.82, 1), (.5, 1.2), (.2, .75)):
        d.ellipse([(x - r * k) * S, (y - r * k) * S, (x + r * k) * S, (y + r * k) * S], fill=tint(c, t) + (255,), outline=INK + (255,), width=round(.8 * S))
    d.quiet = False


def free(p):
    x0, y0 = min(u for u, _ in p), min(v for _, v in p)
    x1, y1 = max(u for u, _ in p), max(v for _, v in p)
    box = (int(x0) - 1, int(y0) - 1, int(x1) + 2, int(y1) + 2)
    if box[0] < 0 or box[1] < 0 or box[2] > W or box[3] > H:
        return False
    m = Image.new("L", (box[2] - box[0], box[3] - box[1]), 0)
    ImageDraw.Draw(m).polygon([(u - box[0], v - box[1]) for u, v in p], fill=255)
    return ImageChops.multiply(m, taken.crop(box)).getbbox() is None


def build(x, y, w, h, a, c, gap=1.6):
    if not free(rect(x, y, w, h, a)):
        return
    q.polygon(rect(x, y, w + gap, h + gap, a), fill=255)
    house(x, y, w, h, a, c)


def within(poly, x, y):
    hit = False
    for (ax, ay), (bx, by) in zip(poly, poly[1:] + poly[:1]):
        if (ay > y) != (by > y) and x < ax + (y - ay) / (by - ay) * (bx - ax):
            hit = not hit
    return hit


# forest outside the wall
ringed = mask(lambda k: (k.polygon(up(WALL), fill=255), k.line(up(WALL + WALL[:1]), fill=255, width=78 * S, joint="curve"), k.polygon(up(CLIFF), fill=255), [line(k, p, 34, 255) for p in ([(0, 692), (250, 703)], [(1240, 703), (W, 708)], [(750, 1175), (747, H)])], line(k, RIVER, 34, 255),
                          [k.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=255) for x, y, r in ((1325, 335, 44), (1330, 455, 36))])).resize((W, H)).load()
for y in range(-4, H + 14, 11):
    for x in range(-4, W + 14, 11):
        u, v = x + random.uniform(-5, 5), y + random.uniform(-5, 5)
        if not (0 <= u < W and 0 <= v < H) or not ringed[int(u), int(v)]:
            tree(u, v, random.uniform(15, 25))

# clan quarters first: each walled, with its own roofs
CLAN = {0: (196, 190, 176), 1: (108, 122, 96), 2: (178, 132, 170), 3: (112, 130, 92), 4: (190, 104, 66), 5: (150, 112, 82)}
quarters = [p for p in DISTRICTS if not (sum(x for x, _ in p) / len(p) < 420 and sum(y for _, y in p) / len(p) < 600)] + [UCHIHA]
for n, p in enumerate(quarters):
    xs, ys = [x for x, _ in p], [y for _, y in p]
    cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
    c = (128, 126, 128) if p is UCHIHA else CLAN[n % 6]
    a = math.atan2(cy - C[1], cx - C[0])
    d.line(up(p + p[:1]), fill=(238, 226, 200, 255), width=round(3.6 * S), joint="curve")
    d.line(up(p + p[:1]), fill=(120, 84, 52, 255), width=round(1.5 * S), joint="curve")
    q.line(p + p[:1], fill=255, width=5)
    for i in range(-14, 15):
        for j in range(-14, 15):
            u, v = i * 25, j * 21
            x, y = cx + u * math.cos(a) - v * math.sin(a), cy + u * math.sin(a) + v * math.cos(a)
            if within(p, x, y):
                if random.random() < .8:
                    build(x, y, random.uniform(16, 21), random.uniform(11, 14), a, tint(c, random.uniform(.88, 1.12)))
                elif free(rect(x, y, 11, 11, 0)):
                    tree(x, y, 11)
    q.polygon(p, fill=255)

# the town, in rings around Market Square II
ROOF = [(188, 92, 58), (202, 112, 66), (174, 78, 54), (150, 98, 70), (196, 138, 82), (112, 132, 106), (102, 126, 148), (206, 196, 172), (168, 124, 92), (184, 84, 72)]
r = 44
while r < 520:
    size = random.uniform(9.5, 12.5)
    a = random.uniform(0, .2)
    while a < math.tau + .1:
        w = random.uniform(10, 18)
        build(C[0] + r * math.cos(a), C[1] + r * math.sin(a), w, size, a + math.pi / 2, tint(random.choice(ROOF), random.uniform(.9, 1.1)))
        a += (w + 2.4) / r
    r += size + 2.6
for _ in range(5200):  # fill the gaps with small houses and trees
    x, y = random.uniform(250, 1240), random.uniform(205, 1180)
    if random.random() < .5:
        build(x, y, random.uniform(8, 11), random.uniform(7, 9), random.choice((0, math.pi / 2)) + math.atan2(y - C[1], x - C[0]), tint(random.choice(ROOF), random.uniform(.9, 1.1)))
    elif free(rect(x, y, 7, 7, 0)):
        tree(x, y, random.uniform(6, 9))
        q.ellipse([x - 4, y - 4, x + 4, y + 4], fill=255)
for p, n in ((PARKS[0], 95), (PARKS[1], 34), (PARKS[2], 14), (GRAVES, 26)):
    xs, ys = [x for x, _ in p], [y for _, y in p]
    wet = water.resize((W, H)).load()
    for _ in range(n * 3):
        x, y = random.uniform(min(xs), max(xs)), random.uniform(min(ys), max(ys))
        if within(p, x, y) and not wet[int(x), int(y)] and not wet[int(x) - 5, int(y)] and not wet[min(W - 1, int(x) + 5), int(y)]:
            tree(x, y, random.uniform(8, 13))
for i in range(5):  # gravestones
    for j in range(7):
        x, y = 462 + j * 10 + i * 3, 1040 + i * 9 + j * 3.4
        if within(GRAVES, x, y):
            d.rectangle([x * S, y * S, (x + 3) * S, (y + 4.5) * S], fill=(214, 212, 200, 255), outline=INK + (255,))
for x, y in ((598, 838), (560, 878), (664, 826)):  # islands on the lake
    tree(x, y, 11); tree(x + 7, y + 3, 9)

# bridges
for x, y, a in ((743, 847, 0), (826, 858, 0), (1030, 703, .1), (1131, 615, .7), (494, 914, .7)):
    p = rect(x, y, 15, 19, a)
    d.polygon(up(p), fill=(168, 74, 48, 255), outline=INK + (255,))
    d.line(up([p[0], p[3]]), fill=(224, 148, 96, 255), width=S * 2); d.line(up([p[1], p[2]]), fill=(224, 148, 96, 255), width=S * 2)

# landmarks
house(648, 262, 46, 17, 0, (206, 108, 58)); house(634, 281, 18, 16, 0, (206, 108, 58)); round_tower(666, 280, 9, (214, 140, 74))
house(639, 334, 38, 14, 0, (226, 224, 214)); house(639, 350, 16, 15, 0, (226, 224, 214))
d.rectangle([(637 * S), 329 * S, 641 * S, 339 * S], fill=(196, 44, 36, 255)); d.rectangle([634 * S, 332 * S, 644 * S, 336 * S], fill=(196, 44, 36, 255))
sd.ellipse([518 * S, 392 * S, 572 * S, 442 * S], fill=170)
for k, c in ((25, (186, 148, 102)), (21, (150, 108, 72)), (18, (196, 160, 112)), (14, (228, 204, 150))):
    d.ellipse([(542 - k) * S, (413 - k * .9) * S, (542 + k) * S, (413 + k * .9) * S], fill=c + (255,), outline=INK + (255,), width=S)
house(479, 366, 28, 15, .5, (120, 104, 156)); house(697, 378, 24, 17, 0, (92, 108, 140)); house(697, 335, 19, 14, 0, (128, 100, 82)); house(787, 342, 28, 18, .4, (120, 140, 132))
for x, y, a in ((782, 220, .3), (802, 224, .9), (815, 240, 1.3)):
    house(x, y, 21, 13, a, (198, 66, 46))
for x, y in ((404, 330), (424, 344), (416, 324), (400, 348)):
    house(x, y, 11, 9, .6, (150, 128, 84)); tree(x + 9, y - 6, 9)
house(690, 686, 15, 9, 0, (214, 64, 44)); d.rectangle([683 * S, 690 * S, 697 * S, 692.5 * S], fill=(250, 244, 226, 255))
house(637, 941, 14, 10, 0, (214, 120, 150)); house(770, 1130, 14, 10, 0, (196, 138, 82)); house(552, 262, 17, 10, .3, (170, 110, 78)); house(505, 258, 15, 10, -.3, (170, 110, 78))
for k, c in ((29, (222, 196, 146)), (27, (236, 216, 170)), (9, (196, 160, 112)), (6, (110, 180, 190))):  # Market Square II
    d.ellipse([(743 - k) * S, (701 - k) * S, (743 + k) * S, (701 + k) * S], fill=c + (255,), outline=(150, 112, 70, 255), width=S)
for i in range(14):
    a = i / 14 * math.tau + .2
    house(743 + 21 * math.cos(a), 701 + 21 * math.sin(a), 6, 5, a, random.choice([(204, 58, 40), (226, 160, 60), (70, 130, 150), (240, 232, 210)]))
for i in range(9):
    a = i / 9 * math.pi
    house(725 + 25 * math.cos(a), 262 + 14 * math.sin(a), 6, 5, a, random.choice([(204, 58, 40), (226, 160, 60), (240, 232, 210)]))
for x, y in ((1312, 330), (1325, 326), (1338, 330)):  # training posts and the stone
    d.rectangle([(x - 1.6) * S, (y - 9) * S, (x + 1.6) * S, y * S], fill=(140, 96, 58, 255), outline=INK + (255,))
d.polygon(up([(1325, 340), (1331, 346), (1325, 352), (1319, 346)]), fill=(120, 130, 140, 255), outline=INK + (255,))
for x, y in ((1318, 452), (1330, 448), (1342, 452)):
    d.rectangle([(x - 1.6) * S, (y - 9) * S, (x + 1.6) * S, y * S], fill=(140, 96, 58, 255), outline=INK + (255,))

shadow = shadow.filter(ImageFilter.GaussianBlur(1.1 * S)).point(lambda v: v * 6 // 10)
im.paste((34, 24, 14), (0, 0), shadow)
im.paste(top, (0, 0), top)

# palisade
over = Image.new("RGBA", BIG, (0, 0, 0, 0))
d = ImageDraw.Draw(over)
d.line(up([(x + 4, y + 5) for x, y in WALL + WALL[:1]]), fill=(20, 14, 8, 110), width=10 * S, joint="curve")
for w, c in ((11, INK), (8.6, (122, 84, 50)), (4.4, (166, 122, 76)), (1.2, (212, 172, 116))):
    d.line(up(WALL + WALL[:1]), fill=c + (255,), width=round(w * S), joint="curve")

# Hokage Rock
rock = ground((204, 168, 112), (170, 134, 86), noise(18, 70), noise(4, 60))
face = Image.new("L", BIG, 0)
fd = ImageDraw.Draw(face)
for n in range(260):  # weathering
    x = random.uniform(340, 1200); y = random.uniform(0, 215)
    fd.line(up([(x, y), (x + random.uniform(-3, 3), y + random.uniform(14, 48))]), fill=random.randint(40, 110), width=random.randint(1, 2) * S)
rock.paste((104, 76, 46), (0, 0), face.filter(ImageFilter.GaussianBlur(1.2)))
steep = mask(lambda k: k.line(up(CLIFF[1:-1]), fill=190, width=62 * S, joint="curve"), 11)
rock.paste((118, 86, 52), (0, 0), steep.point(lambda v: v // 2))
im.paste((24, 16, 8), (0, 0), mask(lambda k: k.polygon(up([(x + 5, y + 11) for x, y in CLIFF]), fill=150), 5))
im.paste(rock, (0, 0), mask(lambda k: k.polygon(up(CLIFF), fill=255)))
# the cliff stands in for the wall along the north
im.paste(over, (0, 0), ImageChops.multiply(over.getchannel("A"), ImageChops.invert(mask(lambda k: (k.polygon(up(CLIFF), fill=255), k.rectangle([470 * S, 0, 880 * S, 262 * S], fill=255))))))
top = Image.new("RGBA", BIG, (0, 0, 0, 0))
d = pen(top)
d.line(up(CLIFF), fill=INK + (255,), width=2 * S, joint="curve")
stone, dark, light = (206, 172, 120), (112, 80, 48), (234, 206, 156)
for k, hair in enumerate(("long", "spiky", "helmet", "wild")):  # First to Fourth
    x, y = 626 + k * 66, 143 + (3 if k in (1, 2) else 9)
    e = lambda x0, y0, x1, y1, **o: d.ellipse([(x + x0) * S, (y + y0) * S, (x + x1) * S, (y + y1) * S], **o)
    l = lambda pts, w=1.3, c=dark: d.line(up([(x + u, y + v) for u, v in pts]), fill=c + (255,), width=round(w * S), joint="curve")
    poly = lambda pts, c: d.polygon(up([(x + u, y + v) for u, v in pts]), fill=c + (255,), outline=dark + (255,))
    e(-24, -28, 28, 44, fill=dark + (120,))
    if hair == "long": poly([(-25, 34), (-26, -10), (-16, -30), (0, -35), (16, -30), (26, -10), (25, 34)], tint(stone, .74))
    if hair == "spiky": poly([(-24, 6), (-34, -6), (-24, -12), (-30, -27), (-14, -25), (-8, -40), (3, -29), (16, -39), (17, -24), (31, -25), (24, -10), (33, -3), (24, 7)], tint(stone, .8))
    if hair == "helmet": poly([(-25, 12), (-26, -12), (-14, -29), (0, -33), (14, -29), (26, -12), (25, 12)], tint(stone, .72))
    if hair == "wild": poly([(-25, 24), (-34, 6), (-25, -2), (-33, -18), (-19, -20), (-17, -37), (-3, -28), (9, -41), (14, -25), (30, -26), (24, -8), (34, 2), (25, 10), (28, 24)], tint(stone, .82))
    poly([(-19, -12), (-10, -21), (10, -21), (19, -12), (19, 14), (10, 31), (0, 36), (-10, 31), (-19, 14)], stone)
    d.polygon(up([(x + u, y + v) for u, v in ((-18, -11), (-9, -20), (0, -20), (-3, 8), (-6, 28), (-10, 30), (-18, 13))]), fill=light + (150,))
    l([(-15, -5), (-4, -2)], 2.2); l([(15, -5), (4, -2)], 2.2)
    e(-13, 0, -5, 5, fill=dark + (255,)); e(5, 0, 13, 5, fill=dark + (255,))
    l([(1, 0), (4, 13), (-2, 14)], 1.4); l([(-7, 22), (0, 21), (7, 22)], 1.8)
    if hair == "helmet": l([(-19, -11), (0, -14), (19, -11)], 3); l([(-14, 9), (-12, 18)]); l([(14, 9), (12, 18)]); poly([(-4, 27), (4, 27), (0, 42)], tint(stone, .8))
    if hair == "spiky": l([(-14, 9), (-9, 12)], 1.6); l([(14, 9), (9, 12)], 1.6); l([(0, 27), (0, 33)], 1.6)
    if hair == "wild": l([(-23, -8), (-26, 26)], 2); l([(23, -8), (26, 26)], 2); l([(-12, -20), (-7, -9), (-3, -20), (3, -10), (7, -20)], 1.5)
    if hair == "long": l([(0, -21), (0, -34)], 1.4); l([(-21, -8), (-21, 32)], 1.4); l([(21, -8), (21, 32)], 1.4)
im.paste(top, (0, 0), top)
top, shadow = Image.new("RGBA", BIG, (0, 0, 0, 0)), Image.new("L", BIG, 0)
d, sd = pen(top), ImageDraw.Draw(shadow)
for _ in range(210):  # trees on the plateau
    x, y = random.uniform(345, 1200), random.uniform(4, 150)
    if within(CLIFF, x, y + 16) and not (555 < x < 880 and y > 82):
        tree(x, y, random.uniform(11, 19))
for dx in (-23, 23):
    round_tower(720 + dx, 226, 13, (206, 92, 58))
round_tower(720, 224, 25, (204, 58, 40))
d.ellipse([(720 - 8) * S, (224 - 8) * S, (720 + 8) * S, (224 + 8) * S], fill=(246, 236, 208, 255), outline=INK + (255,), width=S)
d.line(up([(716, 221), (720, 229), (724, 221)]), fill=(204, 58, 40, 255), width=S * 2)
# the three gates
for x, y, a in ((246, 703, math.pi / 2), (1244, 703, math.pi / 2), (750, 1178, 0)):
    house(x, y, 38, 15, a, (200, 52, 36))
    for k in (-1, 1):
        round_tower(x + (22 * k if a == 0 else 0), y + (0 if a == 0 else 22 * k), 7, (200, 52, 36))
im.paste((30, 20, 10), (0, 0), shadow.filter(ImageFilter.GaussianBlur(3)).point(lambda v: v * 6 // 10))
im.paste(top, (0, 0), top)

edge = Image.new("L", (W // 4, H // 4), 0)
ImageDraw.Draw(edge).rectangle([14, 14, W // 4 - 14, H // 4 - 14], fill=255)
im = Image.composite(im, Image.blend(im, Image.new("RGB", BIG, (18, 22, 8)), .5), edge.filter(ImageFilter.GaussianBlur(14)).resize(BIG, Image.BICUBIC))
im = im.resize(OUT, Image.LANCZOS)
im.save(WORK / "konoha.png")
im.save(WORK / "konoha.webp", quality=62, method=5)
print((WORK / "konoha.webp").stat().st_size // 1024, "KB")
wet = water.resize((W, H)).load()
for p, w in STREET:
    for _, put in keep.along(p, w, lambda x, y: within(WALL, x, y) and not any(within(g, x, y) for g in PARKS + [GRAVES]) and not wet[int(x), int(y)] and math.dist((x, y), (743, 701)) > 30):
        put()
walk = lambda pts: "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
keep.save(lines={
    **{f"street {w}": "".join(walk(r) for p, v in STREET if v == w for r in runs(p + p[-1:], lambda x, y: within(WALL, x, y) and not any(within(g, x, y) for g in PARKS + [GRAVES]))) for w in sorted({v for _, v in STREET}, reverse=True)},
    "river": walk(RIVER), "lake": walk(LAKE) + "Z",
    "wall": "".join(walk(p) for p in runs(WALL + WALL[:1], lambda x, y: not within(CLIFF, x, y) and not (470 < x < 880 and y < 262))),
})
