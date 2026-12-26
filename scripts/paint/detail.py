"""Keep what the painters draw as numbers, so the window can draw it again, sharp, when someone looks closely.

    python scripts/paint/detail.py <work folder>     gathers every map's record into src/frontend/detail-data.ts
"""
import base64
import json
import math
import random
import struct
import sys
from pathlib import Path

UNIT = 30  # steps to a map pixel
KINDS = ["house", "tree", "tower", "drum", "block", "gable", "bridge", "bit", "peak", "pine", "dune", "reed", "tuft", "wave", "lamp", "walker"]


def colour(c):
    r, g, b = (max(0, min(255, round(v))) for v in c[:3])
    return (r >> 3) << 11 | (g >> 2) << 5 | b >> 3


class Detail:
    """Every shape in the order it is drawn. Numbers go in as map pixels."""

    def __init__(self, work, name):
        self.path, self.data, self.bits, self.n = Path(work) / f"{name}.detail.json", bytearray(), [], 0
        self.fog = lambda x, y: 0
        self.edge = None  # how the picture darkens towards its sides: (width, height, inset, blur, strength, colour)
        self.dice = random.Random(7)  # its own, so the pictures come out the same

    def shade(self, c, x, y):
        if not self.edge:
            return c
        w, h, inset, blur, most, dark = self.edge
        clear = lambda v, far: .5 * (1 + math.erf((min(v, far - v) - inset) / blur / math.sqrt(2)))
        k = most * (1 - clear(x, w) * clear(y, h))
        return tuple(a + (b - a) * k for a, b in zip(c, dark))

    def along(self, pts, width, dry=lambda x, y: True):
        """People and lamps for a street, as (y, put) pairs to draw in order."""
        out, gone = [], self.dice.uniform(4, 14)
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            far = math.hypot(bx - ax, by - ay) or 1
            nx, ny = -(by - ay) / far, (bx - ax) / far
            while gone < far:
                x, y = ax + (bx - ax) * gone / far, ay + (by - ay) * gone / far
                side = self.dice.choice((-1, 1))
                lamp = self.dice.random() < .3
                k = side * (width / 2 - .6) if lamp else self.dice.uniform(-.34, .34) * width
                u, v = x + nx * k, y + ny * k
                if dry(u, v):
                    kind, coat = ("lamp", 0) if lamp else ("walker", self.dice.randrange(256))
                    out.append((v, lambda kind=kind, u=u, v=v, coat=coat: self.put(kind, u, v, small=[coat])))
                gone += self.dice.uniform(9, 21)
            gone -= far
        return out

    def put(self, kind, *numbers, colours=(), small=(), at=None):
        """Positions and sizes, then colours, then whole numbers under 256; `at` is where to ask how thick the mist is."""
        x, y = at or numbers[:2]
        place = [max(0, min(65535, round((v + 100) * UNIT))) for v in numbers]
        self.data += struct.pack("<BBB", KINDS.index(kind), self.fog(x, y) >> 4, len(place)) + struct.pack(f"<{len(place)}H", *place) + struct.pack(f"<{len(colours)}H", *(colour(self.shade(c, x, y)) for c in colours)) + bytes(small)
        self.n += 1

    def bit(self, box, svg):
        """Anything one of a kind, kept as it is."""
        self.bits.append(svg)
        self.put("bit", *box, small=divmod(len(self.bits) - 1, 256))

    def save(self, **more):
        self.path.write_text(json.dumps({"data": base64.b64encode(self.data).decode(), "bits": self.bits, **more}, ensure_ascii=False))
        print(self.path.stem, self.n, "shapes", len(self.data) // 1024, "KB")


class Pen:
    """An ImageDraw that also writes down what it draws, as SVG, unless it is told to be quiet."""

    def __init__(self, draw, scale, detail):
        self.draw, self.s, self.detail, self.quiet = draw, scale, detail, False

    def n(self, v):
        return f"{v / self.s:.1f}".removesuffix(".0")

    def look(self, fill, outline, width):
        ink = lambda c: "#%02x%02x%02x" % tuple(c[:3])
        thin = (fill or outline)
        return f' fill="{ink(fill) if fill else "none"}"' + (f' stroke="{ink(outline)}" stroke-width="{self.n(width)}"' if outline else "") + (f' opacity="{thin[3] / 255:.2f}"' if len(thin) > 3 and thin[3] < 250 else "")

    def note(self, pts, svg, width=0):
        if not self.quiet:
            xs, ys = [p[0] / self.s for p in pts], [p[1] / self.s for p in pts]
            self.detail.bit((min(xs), min(ys), max(xs), max(ys)), svg)

    def trail(self, pts):
        return "M" + "L".join(f"{self.n(x)} {self.n(y)}" for x, y in pts)

    def polygon(self, pts, fill=None, outline=None, width=1):
        self.draw.polygon(pts, fill=fill, outline=outline, width=width)
        self.note(pts, f'<path d="{self.trail(pts)}Z"{self.look(fill, outline, width)}/>')

    def line(self, pts, fill=None, width=1, joint=None):
        self.draw.line(pts, fill=fill, width=width, joint=joint)
        self.note(pts, f'<path d="{self.trail(pts)}"{self.look(None, fill, width)}/>')

    @staticmethod
    def corners(box):
        return [tuple(box[0]), tuple(box[1])] if len(box) == 2 else [tuple(box[:2]), tuple(box[2:])]

    def rectangle(self, box, fill=None, outline=None, width=1):
        self.draw.rectangle(box, fill=fill, outline=outline, width=width)
        (a, b), (c, d) = self.corners(box)
        self.note([(a, b), (c, d)], f'<path d="M{self.n(a)} {self.n(b)}H{self.n(c)}V{self.n(d)}H{self.n(a)}Z"{self.look(fill, outline, width)}/>')

    def ellipse(self, box, fill=None, outline=None, width=1):
        self.draw.ellipse(box, fill=fill, outline=outline, width=width)
        (a, b), (c, d) = self.corners(box)
        self.note([(a, b), (c, d)], f'<ellipse cx="{self.n((a + c) / 2)}" cy="{self.n((b + d) / 2)}" rx="{self.n((c - a) / 2)}" ry="{self.n((d - b) / 2)}"{self.look(fill, outline, width)}/>')

    def arc(self, box, start, end, fill=None, width=1):
        self.draw.arc(box, start, end, fill=fill, width=width)

    def text(self, at, text, font=None, fill=None, anchor=None):
        self.draw.text(at, text, font=font, fill=fill, anchor=anchor)
        size = font.size
        self.note([(at[0] - size / 2, at[1] - size / 2), (at[0] + size / 2, at[1] + size / 2)], f'<text class="ink" x="{self.n(at[0])}" y="{self.n(at[1] + size * .36)}" text-anchor="middle" style="font-size:{self.n(size)}px;fill:#%02x%02x%02x">{text}</text>' % tuple(fill[:3]))


def runs(pts, keep):
    """The parts of a line that pass a test, each as its own line."""
    out, run = [], []
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        steps = max(1, round(math.hypot(bx - ax, by - ay) / 6))
        for i in range(steps):
            p = (ax + (bx - ax) * i / steps, ay + (by - ay) * i / steps)
            if keep(*p):
                run.append(p)
            elif run:
                out.append(run); run = []
    out += [run] if run else []
    bend = lambda a, b, c: abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > .5  # only corners need keeping
    return [[p for i, p in enumerate(run) if i in (0, len(run) - 1) or bend(run[i - 1], p, run[i + 1])] for run in out if len(run) > 1]


def outline(mask, keep=lambda x, y: True):
    """The edges of a black and white picture as smooth lines."""
    w, h = mask.size
    at = mask.load()
    wet = lambda i, j: 0 <= i < w and 0 <= j < h and at[i, j] > 127
    follow = {}
    for j in range(h):
        for i in range(w):
            if wet(i, j):  # its four sides, walked with the water on the right
                for side, a, b in ((wet(i, j - 1), (i, j), (i + 1, j)), (wet(i + 1, j), (i + 1, j), (i + 1, j + 1)), (wet(i, j + 1), (i + 1, j + 1), (i, j + 1)), (wet(i - 1, j), (i, j + 1), (i, j))):
                    if not side:
                        follow.setdefault(a, []).append(b)
    out = []
    while follow:
        start = p = next(iter(follow)); loop = [p]
        while p in follow:
            q = follow[p].pop()
            if not follow[p]:
                del follow[p]
            loop.append(q); p = q
        if len(loop) < 24 or p != start:
            continue
        n = len(loop) - 1
        soft = [(sum(loop[(i + k) % n][0] for k in range(-5, 6)) / 11, sum(loop[(i + k) % n][1] for k in range(-5, 6)) / 11) for i in range(0, n, 5)]
        out += runs(soft + soft[:1], lambda x, y: 4 < x < w - 4 and 4 < y < h - 4 and keep(x, y))
    return [run for run in out if len(run) > 2]


if __name__ == "__main__":
    work = Path(sys.argv[1])
    maps = {n: json.loads((work / f"{n}.detail.json").read_text()) for n in ("world", "konoha", "suna", "kiri", "iwa", "kumo")}
    out = Path(__file__).resolve().parents[2] / "src/frontend/detail-data.ts"
    out.write_text("// Built by scripts/paint/detail.py: what stands on each map, for drawing it sharp up close.\nexport const DETAIL: Record<string, { data: string; bits: string[]; lines?: Record<string, string> }> = " + json.dumps(maps, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(out.stat().st_size // 1024, "KB")
