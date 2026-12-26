/**
 * Pictures the player draws. A drawing is kept as strokes, not pixels: it stays
 * small, scales to any size, and can be put into words for the AI.
 *
 * Points are pairs of whole numbers. 1000 is the width of the sheet, across and down.
 */

export const STAMPS = {
  tomoe: ["tomoe", "tomoe"], star: ["star", "stars"], petal: ["petal", "petals"], blade: ["blade", "blades"], flame: ["flame", "flames"], bolt: ["lightning bolt", "lightning bolts"],
  leaf: ["leaf", "leaves"], moon: ["crescent", "crescents"], drop: ["drop", "drops"], eye: ["eye", "eyes"], claw: ["claw", "claws"], flake: ["snowflake", "snowflakes"], swirl: ["spiral", "spirals"], scale: ["scale", "scales"],
} as const;
export type Stamp = keyof typeof STAMPS;

export interface Stroke {
  /** A brush line, a filled shape, a stamp, or the rubber. */
  k: "line" | "fill" | "stamp" | "rub";
  /** A stamp has two points: its middle, and where its top points to. */
  p: number[];
  c?: string;
  /** Width of a line. */
  w?: number;
  /** Opacity, 10 to 100. */
  o?: number;
  /** Copies turned round `a`. */
  n?: number;
  /** Mirrored left to right at `a`. */
  m?: true;
  a?: [number, number];
  /** Glows. */
  g?: true;
  s?: Stamp;
}
export interface Sketch {
  /** The picture underneath is hidden and the sheet has this colour. */
  bg?: string;
  /** The player's own picture, under the strokes. */
  img?: string;
  /** Its main colours, noted when it was added. */
  tones?: string[];
  s?: Stroke[];
}

export const MAX_STROKES = 400, MAX_PICTURE = 90_000;
const MAX_NUMBERS = 600, MAX_TOTAL = 24_000;

const HEX = /^#[0-9a-f]{6}$/i;
export const hex = (v: unknown) => (typeof v === "string" && HEX.test(v) ? v.toLowerCase() : undefined);
const PICTURE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const whole = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : undefined);

function cleanStroke(raw: unknown): Stroke | null {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const k = (["line", "fill", "stamp", "rub"] as const).find((x) => x === r.k);
  if (!k || !Array.isArray(r.p)) return null;
  const p = r.p.slice(0, MAX_NUMBERS).map((v) => whole(v, -1000, 2000));
  if (p.length < 2 || p.length % 2 || p.some((v) => v === undefined)) return null;
  const s = k === "stamp" ? (Object.keys(STAMPS) as Stamp[]).find((x) => x === r.s) : undefined;
  const c = hex(r.c);
  if ((k === "stamp" && (!s || p.length < 4)) || (k !== "rub" && !c)) return null;
  const n = whole(r.n, 1, 12), a = Array.isArray(r.a) ? r.a.slice(0, 2).map((v) => whole(v, -1000, 2000)) : [];
  const out: Stroke = { k, p: p as number[] };
  if (k !== "rub") out.c = c;
  if (k === "line" || k === "rub") out.w = whole(r.w, 1, 300) ?? 12;
  const o = whole(r.o, 10, 100);
  if (o !== undefined && o < 100 && k !== "rub") out.o = o;
  if (((n ?? 1) > 1 || r.m === true) && a.length === 2 && a.every((v) => v !== undefined)) Object.assign(out, n! > 1 ? { n } : {}, r.m === true ? { m: true } : {}, { a });
  if (r.g === true && k !== "rub") out.g = true;
  if (s) out.s = s;
  return out;
}
/** Keeps only what can be drawn safely. Null when the sheet is empty. */
export function cleanSketch(raw: unknown): Sketch | null {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  let room = MAX_TOTAL;
  const s = (Array.isArray(r.s) ? r.s : []).slice(0, MAX_STROKES).map(cleanStroke).filter((x): x is Stroke => !!x && (room -= x.p.length) >= 0);
  const img = typeof r.img === "string" && r.img.length <= MAX_PICTURE && PICTURE.test(r.img) ? r.img : undefined;
  const tones = img && Array.isArray(r.tones) ? r.tones.map(hex).filter((x): x is string => !!x).slice(0, 3) : [];
  const bg = hex(r.bg);
  return s.length || img || bg ? { ...(bg ? { bg } : {}), ...(img ? { img } : {}), ...(tones.length ? { tones } : {}), ...(s.length ? { s } : {}) } : null;
}

/* ---------- geometry ---------- */

type Pt = readonly [number, number];
export const pointsOf = (p: readonly number[]): Pt[] => Array.from({ length: p.length >> 1 }, (_, i) => [p[i * 2]!, p[i * 2 + 1]!] as const);
const gap = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const fromLine = (p: Pt, a: Pt, b: Pt) => { const l = gap(a, b); return l ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l : gap(p, a); };
/** The same line with fewer points; none of those left out lay further than `slack` from it. */
export function thin(pts: readonly Pt[], slack: number): Pt[] {
  if (pts.length < 3) return [...pts];
  const keep = new Set([0, pts.length - 1]), todo: Array<[number, number]> = [[0, pts.length - 1]];
  while (todo.length) {
    const [from, to] = todo.pop()!;
    let at = 0, far = slack;
    for (let i = from + 1; i < to; i++) { const d = fromLine(pts[i]!, pts[from]!, pts[to]!); if (d > far) [at, far] = [i, d]; }
    if (at) { keep.add(at); todo.push([from, at], [at, to]); }
  }
  return pts.filter((_, i) => keep.has(i));
}
/** Every copy of a stroke, as points. */
export function copiesOf(s: Stroke): Pt[][] {
  const own = pointsOf(s.p), [x, y] = s.a ?? [0, 0];
  const sides = s.m ? [own, own.map(([a, b]) => [2 * x - a, b] as const)] : [own];
  return Array.from({ length: s.n ?? 1 }, (_, i) => { const t = (Math.PI * 2 * i) / (s.n ?? 1), c = Math.cos(t), d = Math.sin(t); return sides.map((l) => l.map(([a, b]) => [x + (a - x) * c - (b - y) * d, y + (a - x) * d + (b - y) * c] as const)); }).flat();
}

/* ---------- into words ---------- */

/** The everyday name of a colour. */
export function colourName(value: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255) as [number, number, number];
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  if (l < 0.09) return "black";
  if (l > 0.95) return "white";
  if (s < 0.13 || d < 0.06) return l < 0.24 ? "black" : l < 0.42 ? "dark grey" : l < 0.68 ? "grey" : l < 0.86 ? "silver" : "white";
  const h = 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4);
  const deep = l < 0.3, pale = l > 0.76;
  if (h < 12 || h >= 346) return deep ? "dark red" : pale ? "pale pink" : l > 0.62 ? "coral" : "red";
  if (h < 40) return deep || (s < 0.55 && l < 0.55) ? "brown" : pale ? "cream" : h > 34 ? "amber" : "orange";
  if (h < 66) return deep ? "dark gold" : pale ? "pale gold" : "gold";
  const name = h < 160 ? "green" : h < 192 ? "teal" : h < 250 ? "blue" : h < 292 ? "violet" : "pink";
  return deep ? `dark ${name}` : pale ? `pale ${name}` : name;
}

type Shape = "dot" | "line" | "curve" | "wave" | "zigzag" | "spiral" | "ring" | "oval" | "loop" | "disc" | "triangle" | "diamond" | "star" | "patch" | Stamp;
const SHAPE: Record<Exclude<Shape, Stamp>, [string, string]> = {
  dot: ["dot", "dots"], line: ["straight line", "straight lines"], curve: ["curved stroke", "curved strokes"], wave: ["wavy line", "wavy lines"], zigzag: ["jagged line", "jagged lines"], spiral: ["spiral", "spirals"],
  ring: ["ring", "rings"], oval: ["oval", "ovals"], loop: ["loop", "loops"], disc: ["disc", "discs"], triangle: ["triangle", "triangles"], diamond: ["diamond", "diamonds"], patch: ["patch", "patches"],
};
const box = (pts: readonly Pt[]) => { const x = pts.map((p) => p[0]), y = pts.map((p) => p[1]); return { x: Math.min(...x), y: Math.min(...y), w: Math.max(...x) - Math.min(...x), h: Math.max(...y) - Math.min(...y) }; };
const middle = (pts: readonly Pt[]): Pt => { const b = box(pts); return [b.x + b.w / 2, b.y + b.h / 2]; };
const lengthOf = (pts: readonly Pt[]) => pts.slice(1).reduce((n, p, i) => n + gap(pts[i]!, p), 0);

/** What somebody would call the shape of one stroke. */
export function shapeOf(s: Stroke): Shape {
  if (s.k === "stamp") return s.s!;
  const pts = pointsOf(s.p), b = box(pts), size = Math.max(b.w, b.h), fill = s.k === "fill";
  if (size < Math.max(28, (s.w ?? 0) * 0.8)) return "dot";
  const long = lengthOf(pts), ends = gap(pts[0]!, pts.at(-1)!);
  const shut = fill || (ends < size * 0.25 && long > size * 2);
  const bends = thin(pts, size * 0.07);
  const turns = bends.slice(1, -1).map((p, i) => { const a = Math.atan2(p[1] - bends[i]![1], p[0] - bends[i]![0]), z = Math.atan2(bends[i + 2]![1] - p[1], bends[i + 2]![0] - p[0]); return Math.atan2(Math.sin(z - a), Math.cos(z - a)); });
  const total = Math.abs(turns.reduce((n, t) => n + t, 0));
  if (!fill && total > Math.PI * 2.7) return "spiral";
  if (shut) {
    const mid = middle(pts), away = pts.map((p) => gap(p, mid)), mean = away.reduce((n, v) => n + v, 0) / away.length;
    const uneven = Math.sqrt(away.reduce((n, v) => n + (v - mean) ** 2, 0) / away.length) / mean;
    const round = Math.min(b.w, b.h) / size;
    const corners = thin([...pts, pts[0]!], size * 0.1).length - 1;
    if (uneven < 0.1 && pts.length > 6) return fill ? "disc" : "ring";
    if (corners === 3) return "triangle";
    if (corners === 4) return "diamond";
    const side = [...pts, pts[0]!], tips = thin(side, size * 0.06).slice(0, -1).map((p) => gap(p, mid));
    if (tips.length >= 8 && tips.filter((v, i) => (v - mean) * (tips[(i + 1) % tips.length]! - mean) < 0).length >= tips.length * 0.8 && uneven > 0.15) return "star";
    if (uneven < 0.28 && round > 0.35 && pts.length > 6) return "oval";
    return fill ? "patch" : "loop";
  }
  if (long < ends * 1.08) return "line";
  const flips = turns.filter((t, i) => i && t * turns[i - 1]! < 0).length;
  if (flips >= 2) return turns.filter((t) => Math.abs(t) > 1.05).length >= turns.length * 0.7 ? "zigzag" : "wave";
  return "curve";
}

const NUMBER = ["", "a", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
export const joined = (list: readonly string[]) => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`);
export const withA = (text: string) => `${/^[aeio]/i.test(text) ? "an" : "a"} ${text}`;
const area = (pts: readonly Pt[]) => Math.abs(pts.reduce((n, p, i) => { const q = pts[(i + 1) % pts.length]!; return n + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

/** What the drawing shows, biggest things first. `iris` words it for an eye, whose middle is the pupil. */
export function sketchWords(k: Sketch, where: "iris" | "sheet" = "sheet", tall = 1000): string {
  const strokes = k.s ?? [];
  const found = new Map<string, { count: number; weight: number; colour: string; shape: Shape; size: string; place: string; glow: boolean }>();
  strokes.forEach((s, i) => {
    if (s.k === "rub") return;
    const copies = copiesOf(s), all = copies.flat();
    // Rubbed out later: most of it lies under the rubber.
    const rubbed = strokes.slice(i + 1).filter((r) => r.k === "rub").flatMap((r) => copiesOf(r).map((pts) => ({ pts, w: r.w! / 2 + 4 })));
    if (rubbed.length && all.filter((p) => rubbed.some((r) => r.pts.some((q, j) => (j ? near(p, r.pts[j - 1]!, q) : gap(p, q)) < r.w))).length > all.length * 0.6) return;
    const shape = shapeOf(s), own = s.k === "stamp" ? [copies[0]![0]!] : copies[0]!, mid = middle(own);
    const reach = s.k === "stamp" ? gap(copies[0]![0]!, copies[0]![1]!) * 2 : Math.max(box(own).w, box(own).h);
    const about = s.a ?? [500, where === "iris" ? 500 : tall / 2];
    const centred = gap(mid, about) < 60;
    // Copies of something round its own middle lie on top of each other.
    const count = centred && ["ring", "disc", "dot", "oval", "star", "spiral"].includes(shape) ? 1 : copies.length;
    const off: Pt = [mid[0] - about[0], mid[1] - about[1]], away = Math.hypot(...off);
    const round = ["ring", "oval", "loop"].includes(shape);
    const place = where === "iris"
      ? centred ? (round ? (reach > 780 ? "round the rim" : "round the pupil") : reach > 700 ? "across the iris" : "at the centre") : (s.n ?? 1) > 2 ? "round the pupil" : s.m ? "on both sides" : Math.abs(off[0]) > Math.abs(off[1]) ? (off[0] < 0 ? "to the left" : "to the right") : off[1] < 0 ? "above the pupil" : "below the pupil"
      : centred ? "in the middle" : (s.n ?? 1) > 2 ? "round the middle" : s.m ? "on both sides" : away < 160 ? "near the middle" : Math.abs(off[0]) / 1000 > Math.abs(off[1]) / tall ? (off[0] < 0 ? "on the left" : "on the right") : off[1] < 0 ? "at the top" : "at the bottom";
    const size = s.k === "stamp" || s.k === "fill" ? (reach < 110 ? "small" : reach > 520 && !centred ? "large" : "") : shape === "dot" ? "" : (s.w ?? 12) <= 9 ? "thin" : (s.w ?? 12) >= 40 ? "thick" : "";
    const colour = colourName(s.c!), key = [colour, shape, place, size, !!s.g].join("|");
    const weight = count * (s.k === "fill" ? area(own) : s.k === "stamp" ? (reach * reach) / 3 : Math.max(lengthOf(own), s.w ?? 12) * (s.w ?? 12));
    const was = found.get(key);
    if (was) { was.count += count; was.weight += weight; } else found.set(key, { count, weight, colour, shape, size, place, glow: !!s.g });
  });
  const things = [...found.values()].sort((a, b) => b.weight - a.weight);
  const said = things.slice(0, 6).map((t) => {
    const [one, many] = t.shape in STAMPS ? STAMPS[t.shape as Stamp] : SHAPE[t.shape as Exclude<Shape, Stamp>];
    const what = [t.size, t.glow ? "glowing" : "", t.colour, t.count === 1 ? one : many].filter(Boolean).join(" ");
    return `${t.count === 1 ? withA(what) : `${NUMBER[t.count] ?? "many"} ${what}`} ${t.place}`;
  });
  const rest = [...new Set(things.slice(6).map((t) => t.colour))].slice(0, 3);
  if (rest.length) said.push(`finer marks in ${joined(rest)}`);
  const tones = [...new Set((k.tones ?? []).map(colourName))];
  if (k.img) said.unshift(`a picture of the player's own${tones.length ? ` in ${joined(tones)}` : ""}`);
  return `${joined(said)}${k.bg && where === "sheet" && !k.img ? `${said.length ? " on " : ""}${withA(`${colourName(k.bg)} background`)}` : ""}`;
}
function near(p: Pt, a: Pt, b: Pt): number {
  const l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l)) : 0;
  return gap(p, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
}
