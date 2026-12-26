import { PLACES, type Layer, type Place } from "../shared/places";
import { DETAIL } from "./detail-data";

/**
 * The maps up close. The paintings blur once they're enlarged, so everything
 * standing on them is drawn again here as shapes, from the painters' own record
 * of where each roof, tree and peak went. Only what's in view is drawn.
 */
const KINDS = ["house", "tree", "tower", "drum", "block", "gable", "bridge", "bit", "peak", "pine", "dune", "reed", "tuft", "wave", "lamp", "walker"] as const;
type Kind = (typeof KINDS)[number];
type Rgb = [number, number, number];
interface Shape { kind: Kind; /** How thick the mist over it is, from 0 to 15. */ fog: number; p: number[]; c: Rgb[]; k: number[]; box: Box }
type Box = [x0: number, y0: number, x1: number, y1: number];
interface Line { name: string; pts: number[][]; box: Box }

const COLOURS: Record<Kind, number> = { house: 1, tree: 1, tower: 1, drum: 2, block: 2, gable: 1, bridge: 1, bit: 0, peak: 1, pine: 1, dune: 0, reed: 0, tuft: 0, wave: 0, lamp: 0, walker: 0 };
const SMALL: Record<Kind, number> = { house: 0, tree: 0, tower: 0, drum: 2, block: 2, gable: 0, bridge: 0, bit: 2, peak: 1, pine: 0, dune: 0, reed: 0, tuft: 1, wave: 1, lamp: 1, walker: 1 };
/** These only show very close, where there's room for them. */
const FINE = new Set<Kind>(["lamp", "walker"]);

/** How far in the drawing starts, as the width of map in view, and how far in it gets its small parts. */
export const NEAR: Record<Layer, number> = { world: 720, konoha: 640, suna: 760, kiri: 760, iwa: 760, kumo: 760 };
export const CLOSE = 360;

const known = new Map<Layer, { shapes: Shape[]; lines: Line[]; bits: string[] }>();
function read(layer: Layer) {
  const had = known.get(layer);
  if (had) return had;
  const { data, bits, lines = {} } = DETAIL[layer]!;
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const shapes: Shape[] = [];
  let i = 0;
  const pair = () => bytes[i++]! | (bytes[i++]! << 8);
  while (i < bytes.length) {
    const kind = KINDS[bytes[i++]!]!, fog = bytes[i++]!, n = bytes[i++]!;
    const p = Array.from({ length: n }, () => pair() / 30 - 100);
    const c = Array.from({ length: COLOURS[kind] }, (): Rgb => { const v = pair(); return [(v >> 11) * 8.2, ((v >> 5) & 63) * 4.05, (v & 31) * 8.2]; });
    const k = Array.from({ length: SMALL[kind] }, () => bytes[i++]!);
    shapes.push({ kind, fog, p, c, k, box: reach(kind, p) });
  }
  const all = { shapes, bits, lines: Object.entries(lines).flatMap(([name, d]) => split(name, d)) };
  known.set(layer, all);
  return all;
}

const around = (pts: number[][], by = 0): Box => {
  const xs = pts.map((p) => p[0]!), ys = pts.map((p) => p[1]!);
  return [Math.min(...xs) - by, Math.min(...ys) - by, Math.max(...xs) + by, Math.max(...ys) + by];
};
const pairs = (p: number[]) => Array.from({ length: p.length >> 1 }, (_, i) => [p[i * 2]!, p[i * 2 + 1]!]);
function reach(kind: Kind, p: number[]): Box {
  if (kind === "peak" || kind === "bit") return around(pairs(p), 2);
  if (kind === "bridge") return around(pairs(p.slice(0, 4)), 20);
  if (kind === "block") { const b = around(pairs(p.slice(1)), 2); b[1] -= p[0]!; return b; }
  const [x = 0, y = 0, a = 3, b = 0] = p, r = kind === "drum" ? a * 1.3 : kind === "house" || kind === "gable" ? Math.hypot(a, b) : a * 1.2;
  return [x - r, y - r - (kind === "drum" ? b + a : kind === "gable" ? p[5]! + b : 0), x + r, y + r];
}
/** Long lines come in short lengths, so that only those in view are drawn. */
function split(name: string, d: string): Line[] {
  return d.split("M").filter(Boolean).flatMap((run) => {
    const shut = run.endsWith("Z"), pts = run.replace("Z", "").split("L").map((p) => p.split(" ").map(Number));
    if (shut) return [{ name, pts: [...pts, pts[0]!], box: around(pts, 8) }];
    return Array.from({ length: Math.ceil((pts.length - 1) / 24) }, (_, i) => pts.slice(i * 24, i * 24 + 25)).map((part) => ({ name, pts: part, box: around(part, 8) }));
  });
}

/** One of a map's outlines, as path data. */
export const outline = (layer: Layer, name: string): string => Object.entries(DETAIL[layer]?.lines ?? {}).find(([k]) => k.split(" ")[0] === name)?.[1] ?? "";

export const n = (v: number) => String(Math.round(v * 100) / 100);
export const ink = (c: Rgb, by = 1) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v * by))).toString(16).padStart(2, "0")).join("")}`;
export const INK = "#34221a";
const at = (pts: number[][]) => `M${pts.map((p) => `${n(p[0]!)} ${n(p[1]!)}`).join("L")}`;
export const fill = (d: string, c: string, more = "") => `<path d="${d}" fill="${c}"${more}/>`;
export const line = (d: string, c: string, w: number, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}"${more}/>`;
export const oval = (x: number, y: number, rx: number, ry: number, c: string, more = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${c}"${more}/>`;
export const many = <T>(count: number, make: (i: number) => T) => Array.from({ length: Math.max(0, Math.round(count)) }, (_, i) => make(i));
export const inked = (w = .5) => ` stroke="${INK}" stroke-width="${w}"`;
/** Always the same number, from 0 to 1, for the same spot. */
export const pick = (x: number, y: number, i = 0) => { const v = Math.sin(x * 12.9898 + y * 78.233 + i * 37.719) * 43758.5453; return v - Math.floor(v); };

/** A leafy crown from above, ten across: a ring of rounded lobes, then lit ones. */
function crown(c: Rgb, turn: number, close: boolean): string {
  const x = 0, y = 0, r = 5;
  const lobes = (cx: number, cy: number, r: number, count: number) => {
    const p = many(count, (i) => { const a = turn + (i / count) * Math.PI * 2; return [cx + r * .84 * Math.cos(a), cy + r * .84 * Math.sin(a)]; }), b = n(r * Math.PI / count * .98);
    return `M${n(p[0]![0]!)} ${n(p[0]![1]!)}${[...p.slice(1), p[0]!].map((q) => `A${b} ${b} 0 0 1 ${n(q[0]!)} ${n(q[1]!)}`).join("")}Z`;
  };
  return fill(lobes(x, y, r, 8), ink(c, .6), close ? ` stroke="${ink(c, .34)}" stroke-width=".35"` : "") + fill(lobes(x - r * .13, y - r * .16, r * .74, 7), ink(c)) + fill(lobes(x - r * .26, y - r * .34, r * .36, 5), ink(c, 1.28))
    + (close ? line(many(4, (i) => { const u = (pick(turn, i) - .4) * r, v = (pick(i, turn) - .4) * r; return `M${n(u)} ${n(v)}q${n(r * .1)} ${n(-r * .12)} ${n(r * .2)} 0`; }).join(""), ink(c, .5), .3) : "");
}

/** Woods are thousands of trees, so each sort is drawn once and then only placed. */
const sorts = new Map<string, string>();
function tree(x: number, y: number, s: number, c: Rgb, close: boolean): string {
  const near = c.map((v) => Math.round(v / 14) * 14) as Rgb, turn = Math.floor(pick(x, y) * 3), id = `nlw-t${ink(near).slice(1)}${turn}`;
  sorts.set(id, sorts.get(id) ?? `<g id="${id}">${crown(near, turn + .4, close)}</g>`);
  return `<use href="#${id}" transform="translate(${n(x)} ${n(y)}) scale(${n(s / 10)})"/>`;
}

const draw: Record<Exclude<Kind, "bit">, (s: Shape, close: boolean) => string> = {
  /** A pitched roof from straight above. */
  house({ p: [x, y, w, h, a], c: [c] }, close) {
    const W = w! / 2, H = h! / 2, lit = Math.cos(a!) >= 0, up = ink(c!, lit ? 1.16 : .74), down = ink(c!, lit ? .74 : 1.16), odd = pick(x!, y!);
    const placed = `<g transform="translate(${n(x!)} ${n(y!)}) rotate(${Math.round(a! * 180 / Math.PI)})">`;
    if (!close) return `${placed}<path d="M${n(-W)} ${n(-H)}H${n(W)}V${n(H)}H${n(-W)}Z" fill="${down}"${inked(.75)}/>${fill(`M${n(.3 - W)} ${n(.3 - H)}H${n(W - .3)}V0H${n(.3 - W)}Z`, up)}</g>`;
    const tiles = line(many(3, (i) => { const v = H * (i + 1) / 3.6; return `M${n(-W)} ${n(v)}H${n(W)}M${n(-W)} ${n(-v)}H${n(W)}`; }).join(""), ink(c!, .5), .22, ` opacity=".7"`)
      + line(many(w! / 1.7 - 1, (i) => { const u = n(-W + (i + 1) * 1.7); return `M${u} ${n(-H)}V${n(H)}`; }).join(""), ink(c!, .5), .16, ` opacity=".6"`);
    const top = w! < 8.5 ? "" : odd < .2 ? `<path d="M${n(W * .4)} ${n(-H * .62)}h1.9v1.9h-1.9z" fill="#8a5a42" stroke="${INK}" stroke-width=".3"/><path d="M${n(W * .4 + .5)} ${n(-H * .62 + .5)}h.9v.9h-.9z" fill="#2c1e18"/>`
      : odd < .3 ? oval(-W * .45, H * .4, 1.7, 1.7, "#cfd4d2", inked(.3)) + oval(-W * .45, H * .4, .8, .8, "#9fb0b4") : odd < .45 ? fill(`M${n(-W * .3)} ${n(H * .28)}h2.4v1.6h-2.4z`, "#bfe0e8", inked(.3)) : "";
    return `${placed}${fill(`M${n(-W)} ${n(-H)}H${n(W)}V0H${n(-W)}Z`, up)}${fill(`M${n(-W)} 0H${n(W)}V${n(H)}H${n(-W)}Z`, down)}${tiles}${line(`M${n(-W)} 0H${n(W)}`, ink(c!, 1.42), .9)}${line(`M${n(-W)} 0H${n(W)}`, ink(c!, .55), .2)}<path d="M${n(-W)} ${n(-H)}H${n(W)}V${n(H)}H${n(-W)}Z" fill="none"${inked(.75)}/>${top}</g>`;
  },
  tree: ({ p: [x, y, s], c: [c] }, close) => tree(x!, y!, s!, c!, close),
  tower({ p: [x, y, r], c: [c] }, close) {
    const ring = (k: number, by: number) => oval(x!, y!, r! * k, r! * k, ink(c!, by), inked(.7));
    const ribs = (a: number, b: number, count: number) => line(many(count, (i) => { const t = (i / count) * Math.PI * 2, u = Math.cos(t) * r!, v = Math.sin(t) * r!; return `M${n(x! + u * a)} ${n(y! + v * a)}L${n(x! + u * b)} ${n(y! + v * b)}`; }).join(""), ink(c!, .5), .25);
    return ring(1, .7) + (close ? ribs(.82, 1, r! * 3) : "") + ring(.82, 1) + (close ? ribs(.5, .82, r! * 2) : "") + ring(.5, 1.2) + ring(.2, .75);
  },
  drum({ p: [x, y, r, h], c: [c, roof], k: [kind, rows] }, close) {
    const ry = r! * .78, t = y! - h!, bow = (from: number, to: number, by: number) => {
      const p = many(9, (i) => Math.PI * (1 - (from + (to - from) * i / 8))).map((a) => [x! + r! * Math.cos(a), ry * Math.sin(a)]);
      return fill(at([...p.map(([u, v]) => [u!, t + v!]), ...p.reverse().map(([u, v]) => [u!, y! + v!])]) + "Z", ink(c!, by));
    };
    const wall = bow(0, 1, .84) + bow(0, .5, 1.02) + bow(.72, 1, .66) + line(`M${n(x! - r!)} ${n(t)}V${n(y!)}A${n(r!)} ${n(ry)} 0 0 0 ${n(x! + r!)} ${n(y!)}V${n(t)}`, INK, .6);
    const across = Math.max(3, Math.floor(r! / 2.6));
    const holes = many(rows!, (j) => many(across, (i) => {
      const a = Math.PI * (i + .5 + .5 * (j % 2)) / across, u = x! - r! * Math.cos(a), v = y! - h! * (j + .75) / (rows! + .4) + r! * .72 * Math.sin(a), w = Math.max(.5, .95 * Math.sin(a));
      return a >= Math.PI - .15 ? "" : `M${n(u - w)} ${n(v - 1.5)}h${n(w * 2)}v2.8h${n(-w * 2)}z`;
    }).join("")).join("");
    // up close: a frame round each window, a course of stone or two, and a door
    const parts = holes ? fill(holes, "#30241e", close ? ` stroke="${ink(c!, .55)}" stroke-width=".35"` : "") : "";
    const bands = !close || h! < 6 ? "" : line([.34, .68].map((k) => `M${n(x! - r!)} ${n(t + h! * k)}A${n(r!)} ${n(ry)} 0 0 0 ${n(x! + r!)} ${n(t + h! * k)}`).join(""), ink(c!, .6), .25, ` opacity=".7"`);
    const door = close && r! > 6 && h! > 5 ? `<path d="M${n(x! - 1.2)} ${n(y! + ry)}v-3a1.2 1.2 0 0 1 2.4 0v3z" fill="#6b3f22"${inked(.3)}/>` : "";
    let top: string;
    if (kind === 0) {
      top = oval(x!, t, r!, ry, ink(roof!, 1.1), inked()) + oval(x!, t + .4, r! * .82, ry * .82, ink(roof!, .86)) + oval(x! - r! * .1, t - ry * .08, r! * .62, ry * .6, ink(roof!));
      if (close && r! > 5) top += pick(x!, y!) < .5 ? oval(x! + r! * .3, t + ry * .1, r! * .16, ry * .16, "#cfd4d2", inked(.3)) + oval(x! + r! * .3, t + ry * .06, r! * .08, ry * .08, "#8fa2a6") : fill(`M${n(x! - r! * .34)} ${n(t)}h${n(r! * .3)}v${n(ry * .26)}h${n(-r! * .3)}z`, ink(roof!, .5), inked(.3));
    } else if (kind === 1) {
      const rise = r! * .75;
      top = oval(x!, t, r!, ry, ink(roof!, .78), inked()) + many(6, (i) => { const k = (i + .4) / 6.4, by = .74 + .56 * k ** .8; return oval(x! - r! * .28 * k, t - rise * k, r! * (1 - k) * .98, ry * (1 - k * .9), ink(roof!, by)); }).join("")
        + (close ? line(many(5, (i) => { const u = (i - 2) / 2.4; return `M${n(x! - r! * .28)} ${n(t - rise)}Q${n(x! + u * r! * .9 - r! * .1)} ${n(t - rise * .5)} ${n(x! + u * r!)} ${n(t + ry * Math.sqrt(1 - u * u))}`; }).join(""), ink(roof!, .5), .25, ` opacity=".7"`) : "") + oval(x! - r! * .28, t - rise - .6, 1, 1, INK);
    } else {
      const e = r! * 1.16, f = ry * 1.16, tip = [x!, t - r! * 1.05], rim = (a: number) => [x! + e * Math.cos(a), t + f * Math.sin(a)];
      top = oval(x!, t, e, f, ink(roof!, .6), inked()) + many(12, (i) => { const a = (i / 12) * Math.PI * 2, b = ((i + 1) / 12) * Math.PI * 2, m = (a + b) / 2; return Math.sin(m) < -.6 ? "" : fill(`${at([tip, rim(a), rim(b)])}Z`, ink(roof!, .98 - .32 * Math.cos(m - .3))); }).join("")
        + (close ? line(many(9, (i) => at([tip, rim((i / 8) * Math.PI)])).join("") + [.45, .75].map((k) => `M${n(x! - e * k)} ${n(t - r! * 1.05 * (1 - k))}A${n(e * k)} ${n(f * k)} 0 0 0 ${n(x! + e * k)} ${n(t - r! * 1.05 * (1 - k))}`).join(""), ink(roof!, .45), .25, ` opacity=".75"`) : "")
        + line(`M${n(x! - e)} ${n(t)}A${n(e)} ${n(f)} 0 0 0 ${n(x! + e)} ${n(t)}`, INK, .6) + oval(x!, tip[1]!, .9, .9, "#e2b84a", inked(.3));
    }
    return wall + bands + parts + door + top;
  },
  /** Any outline, raised: the sides that face you, then the top. */
  block({ p: [h, ...rest], c: [c, roof], k: [rows, rim] }, close) {
    const pts = pairs(rest), cx = pts.reduce((a, p) => a + p[0]!, 0) / pts.length, cy = pts.reduce((a, p) => a + p[1]!, 0) / pts.length;
    const sides = pts.map((a, i) => [a, pts[(i + 1) % pts.length]!] as const).sort((a, b) => a[0][1]! + a[1][1]! - b[0][1]! - b[1][1]!).map(([[ax, ay], [bx, by]]) => {
      let nx = by! - ay!, ny = ax! - bx!;
      if (nx * ((ax! + bx!) / 2 - cx) + ny * ((ay! + by!) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
      if (ny <= 0) return "";
      const far = Math.hypot(nx, ny) || 1, on = (t: number, up: number) => [ax! + (bx! - ax!) * t, ay! + (by! - ay!) * t - h! * up];
      const across = Math.floor(far / 5);
      const holes = many(far > 6 ? rows! : 0, (j) => many(across, (i) => { const [u, v] = on((i + .5) / across, (j + .7) / (rows! + .3)); return `M${n(u! - .8)} ${n(v! - 1.4)}h1.6v2.6h-1.6z`; }).join("")).join("");
      return fill(`${at([[ax!, ay!], [bx!, by!], on(1, 1), on(0, 1)])}Z`, ink(c!, .86 - .3 * nx / far), inked(.45))
        + (close && h! > 5 ? line([.36, .7].map((k) => at([on(0, k), on(1, k)])).join("") + (rows ? "" : many(far / 7, (i) => at([on((i + .6) / (far / 7 + .6), .36), on((i + .6) / (far / 7 + .6), .7)])).join("")), ink(c!, .55), .25, ` opacity=".55"`) : "")
        + (holes ? fill(holes, "#2e2420", close ? ` stroke="${ink(c!, 1.2)}" stroke-width=".3"` : "") : "");
    }).join("");
    const top = pts.map(([x, y]) => [x!, y! - h!]);
    return sides + fill(`${at(top)}Z`, ink(roof!, 1.1), inked(.45)) + (rim ? fill(`${at(top.map(([x, y]) => [cx + (x! - cx) * .8, cy - h! + (y! + h! - cy) * .8 + .4]))}Z`, ink(roof!, .9)) : "");
  },
  gable({ p: [x, y, w, l, a, h], c: [roof] }, close) {
    const ca = Math.cos(a!), sa = Math.sin(a!), e = 1.12, P = (u: number, v: number, z: number) => [x! + (u * w! * ca - v * l! * sa) * e / 2, y! + (u * w! * sa + v * l! * ca) * e / 2 - z];
    const eave = h!, top = h! + l! * .42, A = P(-1, -1, eave), B = P(1, -1, eave), C = P(1, 1, eave), D = P(-1, 1, eave), m1 = P(-1, 0, top), m2 = P(1, 0, top);
    const face = (pts: number[][], by: number) => fill(`${at(pts)}Z`, ink(roof!, by), inked(.45));
    const mix = (p: number[], q: number[], t: number) => [p[0]! + (q[0]! - p[0]!) * t, p[1]! + (q[1]! - p[1]!) * t];
    const tiles = !close ? "" : line(many(3, (i) => at([mix(m1, D, (i + 1) / 4), mix(m2, C, (i + 1) / 4)])).join("") + many(w! / 2 - 1, (i) => at([mix(m1, m2, (i + 1) * 2 / w!), mix(D, C, (i + 1) * 2 / w!)])).join(""), ink(roof!, .5), .2, ` opacity=".7"`);
    return face([A, B, m2, m1], 1.14) + face([D, C, m2, m1], ca > 0 ? .8 : 1) + tiles + face([B, C, m2], .66) + face([A, D, m1], 1.02) + (close ? line(at([m1, m2]), ink(roof!, 1.35), .6) : "");
  },
  /** Planks between two banks, with a rope either side. */
  bridge({ p: [ax, ay, bx, by, w, slack], c: [c] }) {
    const far = Math.hypot(bx! - ax!, by! - ay!) || 1, nx = -(by! - ay!) / far * w! / 2, ny = (bx! - ax!) / far * w! / 2, count = Math.max(6, Math.floor(far / 3));
    const on = (t: number) => [ax! + (bx! - ax!) * t, ay! + (by! - ay!) * t + (slack! - 50) * 4 * t * (1 - t)];
    const planks = many(count, (i) => { const [u, v] = on(i / count), [s, t] = on((i + .8) / count); return fill(`${at([[u! + nx, v! + ny], [s! + nx, t! + ny], [s! - nx, t! - ny], [u! - nx, v! - ny]])}Z`, ink(c!, .85 + .3 * pick(u!, v!)), inked(.25)); }).join("");
    const ropes = [-1, 1].map((k) => line(at(many(count + 1, (i) => { const [u, v] = on(i / count); return [u! + nx * k * 1.15, v! + ny * k * 1.15 - 2.4]; })), ink(c!, .5), .9)).join("");
    return planks + ropes + fill([[ax!, ay!], [bx!, by!]].flatMap(([x, y]) => [-1, 1].map((k) => `M${n(x! + nx * k * 1.2 - 1)} ${n(y! + ny * k * 1.2 - 5)}h2v5h-2z`)).join(""), ink(c!, .7), inked(.35));
  },
  peak({ p, c: [base], k: [capped] }, close) {
    const [tip, a, left, foot, ridge, right, b] = pairs(p) as [number[], number[], number[], number[], number[], number[], number[]];
    const s = right[0]! - left[0]!, m = (q: number[], k: number) => [tip[0]! + (q[0]! - tip[0]!) * k, tip[1]! + (q[1]! - tip[1]!) * k];
    const strokes = many(close ? 7 : 3, (i) => { const k = close ? .2 + i * .1 : .3 + i * .24, q = m(right, k); return `M${n(q[0]!)} ${n(q[1]!)}l${n(-s * .1)} ${n(s * .16)}`; }).join("");
    const cracks = close ? line(many(5, (i) => { const k = .35 + i * .12, q = m(left, k), j = pick(tip[0]!, tip[1]!, i); return `M${n(q[0]! + s * (.06 + j * .06))} ${n(q[1]! + s * .02)}l${n(s * .03)} ${n(s * (.06 + j * .05))}l${n(-s * .02)} ${n(s * .05)}`; }).join(""), ink(base!, .7), .35) + fill(many(3, (i) => { const u = left[0]! + s * (.16 + i * .26 + pick(tip[0]!, i) * .08), v = foot[1]! + s * .015; return `M${n(u - 1.3)} ${n(v)}l.8 -1.5l1.2 -.2l.8 1.7z`; }).join(""), ink(base!, .82), inked(.25)) : "";
    return fill(`${at([tip, a, left, foot, ridge])}Z`, ink(base!)) + fill(`${at([tip, ridge, foot, right, b])}Z`, ink(base!, .62)) + cracks + line(strokes, ink(base!, .4), close ? .5 : .8, ` opacity=".8"`)
      + (capped ? fill(`${at([tip, m(a, .62), m(ridge, .5), m(ridge, .85), m(b, .4), m(b, .66)])}Z`, "#fafbf8") : "") + line(at([left, a, tip, b, right]), INK, 1.1);
  },
  pine: ({ p: [x, y, s], c: [c] }, close) => fill(`M${n(x! - s! * .05)} ${n(y!)}h${n(s! * .1)}v${n(s! * .1)}h${n(-s! * .1)}z`, "#4c3420") + [[0, .42], [.3, .33], [.58, .22]].map(([k, w]) => fill(`${at([[x!, y! - s! * (k! + .5)], [x! + s! * w!, y! - s! * k!], [x!, y! - s! * (k! - .05)], [x! - s! * w!, y! - s! * k!]])}Z`, ink(c!, .8 + k! * .6), close ? ` stroke="${ink(c!, .45)}" stroke-width=".3"` : "")).join(""),
  dune({ p: [x, y, s] }, close) {
    const on = (t: number, d = 0) => [x! + s! * (t - .5), y! - Math.sin(t * Math.PI) * s! * .17 + t * s! * .07 + d];
    return line(at(many(13, (i) => on(i / 12))), "#ac8248", 1.2, ` opacity=".75"`) + line(at(many(7, (i) => on((i + 2) / 12, -1.4))), "#fceabe", .8, ` opacity=".8"`) + (close ? line([2.2, 4].map((d) => at(many(6, (i) => on((i + 3) / 12, d)))).join(""), "#b88f54", .35, ` opacity=".7"`) : "");
  },
  reed: ({ p: [x, y, s] }, close) => line([-.35, 0, .35].map((k) => `M${n(x! + k * s!)} ${n(y!)}L${n(x! + k * s! * 1.7)} ${n(y! - s! * (1 - Math.abs(k)))}`).join(""), "#405830", .8) + line(`M${n(x! - s! * .7)} ${n(y! + 1.5)}h${n(s! * 1.4)}`, "#78aaa8", .8) + (close ? fill([-.35, 0, .35].map((k) => `M${n(x! + k * s! * 1.7 - .5)} ${n(y! - s! * (1 - Math.abs(k)) - .8)}h1v2h-1z`).join(""), "#7a5230") : ""),
  /** Grass and flowers, stones, or a hump of snow. */
  tuft({ p: [x, y], k: [what] }, close) {
    const odd = pick(x!, y!);
    if (what === 2) return line(`M${n(x! - 2)} ${n(y!)}q2 -1.8 4 0`, "#a9bcc8", .5);
    if (what === 1) return odd < .3 && x! < 620 && y! > 760 ? line(`M${n(x!)} ${n(y!)}v-4M${n(x! - 1.5)} ${n(y! - 3)}v1.2h1.5M${n(x! + 1.5)} ${n(y! - 3.6)}v1.4h-1.5`, "#5f7a40", .9) : fill(`M${n(x! - 1.5)} ${n(y!)}l.7 -1.5l1.4 -.1l.9 1.6z`, "#a88c60", inked(.2)) + line(`M${n(x! + 3)} ${n(y! + 1)}h3M${n(x! - 5)} ${n(y! + 2)}h2`, "#b3925c", .3);
    return line(`M${n(x! - 1.3)} ${n(y! - 1.7)}L${n(x! - .4)} ${n(y!)}M${n(x!)} ${n(y! - 2.4)}V${n(y!)}M${n(x! + 1.4)} ${n(y! - 1.6)}L${n(x! + .4)} ${n(y!)}`, "#4f7030", .45) + (close && odd < .35 ? many(3, (i) => oval(x! + 2.4 + i * 1.3, y! - .4 + (i % 2) * 1.1, .45, .45, odd < .12 ? "#f3c64a" : odd < .24 ? "#f6eee0" : "#d8658a")).join("") : "");
  },
  wave({ p: [x, y], k: [what] }) {
    if (what! < 5) return fill(`M${n(x! - 5)} ${n(y!)}q5 3 10 0l-1.6 2.6h-6.8z`, "#8a5630", inked(.35)) + line(`M${n(x!)} ${n(y!)}v-8`, "#4c3420", .5) + fill(`M${n(x! + .4)} ${n(y! - 7.8)}q4.4 3 .2 6.6z`, "#f4ead0", inked(.3));
    return line(`M${n(x! - 3.4)} ${n(y!)}q1.7 -1.5 3.4 0t3.4 0${what! > 150 ? `M${n(x! + .6)} ${n(y! + 2.6)}q1.2 -1.1 2.4 0t2.4 0` : ""}`, "#b9dbe0", .45, ` opacity=".55"`);
  },
  lamp: ({ p: [x, y] }) => oval(x!, y! - 3.4, 2.4, 2.4, "#ffd98a", ` opacity=".28"`) + line(`M${n(x!)} ${n(y!)}v-3`, "#3a2618", .4) + `<path d="M${n(x! - .7)} ${n(y! - 4.6)}h1.4v1.7h-1.4z" fill="#d8432c"${inked(.2)}/>`,
  walker({ p: [x, y], k: [coat] }) {
    const COATS = ["#3d5f8a", "#a63d2f", "#4d7a45", "#7a5c92", "#c98a3c", "#4b4a55", "#d9cdb2", "#8a4a5e"], HAIR = ["#2a1c14", "#5c3b22", "#1c1c22", "#a87b3a", "#6e6a66"];
    return oval(x!, y! + .1, 1, .45, "#2a1a10", ` opacity=".3"`) + `<path d="M${n(x! - .75)} ${n(y!)}q0 -2 .75 -2t.75 2z" fill="${COATS[coat! % 8]}"${inked(.14)}/>` + oval(x!, y! - 2.3, .62, .62, "#f0cda4") + `<path d="M${n(x! - .66)} ${n(y! - 2.25)}a.66 .66 0 0 1 1.32 0q-.66 -.4 -1.32 0z" fill="${HAIR[coat! % 5]}"/>`;
  },
};

/** Roads, water and walls, under everything that stands. */
function under(layer: Layer, lines: Line[], close: boolean): string {
  const runs = (name: string) => lines.filter((l) => l.name === name).map((l) => at(l.pts)).join("");
  const names = [...new Set(lines.map((l) => l.name))], wide = (name: string) => Number(name.split(" ")[1]);
  if (layer === "world") {
    const rivers = names.filter((name) => name.startsWith("river")).map((name) => ({ d: runs(name), w: wide(name) }));
    return rivers.map((r) => line(r.d, "#426870", r.w + 1.4)).join("") + rivers.map((r) => line(r.d, "#7ab0b8", r.w)).join("") + (close ? rivers.map((r) => line(r.d, "#d6eef0", .3, ` stroke-dasharray="2.5 4" opacity=".8"`)).join("") : "")
      + line(runs("coast"), "#3a2818", 1.5);
  }
  if (layer !== "konoha") return line(runs("bank"), "#26383c", 1.7, ` opacity=".8"`) + (close ? line(runs("bank"), "#cfe6e6", .35, ` opacity=".5"`) : "");
  const streets = names.filter((name) => name.startsWith("street")).map((name) => ({ d: runs(name), w: wide(name) })).filter((s) => s.d);
  const river = runs("river"), lake = runs("lake"), wall = runs("wall");
  return (close ? streets.map((s) => line(s.d, "#b08a56", s.w + .5)).join("") : "") + streets.map((s) => line(s.d, "#e2c894", s.w)).join("")
    + (close ? streets.map((s) => line(s.d, "#c9a870", s.w - 1.6, ` stroke-dasharray=".5 3.4" stroke-linecap="butt" opacity=".45"`) + line(s.d, "#eedcb0", s.w * .4, ` stroke-dasharray="1.6 6.1" stroke-linecap="butt" opacity=".5"`)).join("") : "")
    + (river ? line(river, "#5c4a2a", 15.5) + line(river, "#5aa3b6", 13) + (close ? line(river, "#d5eef0", .5, ` stroke-dasharray="5 9" opacity=".7"`) : "") : "")
    + (lake ? fill(`${lake}Z`, "#5aa3b6", ` stroke="#5c4a2a" stroke-width="1.4"`) : "")
    + (wall ? [[11, "#34221a"], [8.6, "#7a5432"], [4.4, "#a67a4c"], [1.2, "#d4ac74"]].map(([w, c]) => line(wall, c as string, w as number)).join("") + (close ? line(wall, "#4e3420", 8.2, ` stroke-dasharray=".4 3.2" stroke-linecap="butt" opacity=".6"`) : "") : "");
}

/** A bridge on the world map: a deck with rails and cross-pieces. */
function deck([ax, ay]: [number, number], [bx, by]: [number, number], c: string, seam: string): string {
  const far = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / far * 1.9, ny = (bx - ax) / far * 1.9, on = (t: number, k: number) => [ax + (bx - ax) * t + nx * k, ay + (by - ay) * t + ny * k];
  return line(at([on(0, 0), on(1, 0)]), INK, 5.2) + line(at([on(0, 0), on(1, 0)]), c, 3.8) + line(many(far / 1.7 - 1, (i) => at([on((i + 1) * 1.7 / far, -.8), on((i + 1) * 1.7 / far, .8)])).join(""), seam, .3) + line([-1, 1].map((k) => at([on(0, k), on(1, k)])).join(""), seam, .55);
}

/** What stands at a place marked on the world map, drawn small above its mark. */
function site(p: Place): string {
  const { x, y } = p, roof = (u: number, v: number, w: number, c: string) => `<path d="M${n(x + u - w / 2)} ${n(y + v)}h${n(w)}v${n(-w * .5)}h${n(-w)}z" fill="#ecd9b0"${inked(.35)}/><path d="M${n(x + u - w * .68)} ${n(y + v - w * .42)}L${n(x + u - w * .3)} ${n(y + v - w * .95)}h${n(w * .6)}L${n(x + u + w * .68)} ${n(y + v - w * .42)}z" fill="${c}"${inked(.35)}/><path d="M${n(x + u - w * .1)} ${n(y + v)}v${n(-w * .3)}h${n(w * .2)}v${n(w * .3)}z" fill="#5a3820"/>`;
  const RED = "#b8523a", BLUE = "#5f7a92", GREEN = "#6f8258";
  const town = (rows: Array<[number, number, number, string]>) => rows.map((r) => roof(...r)).join("");
  const gate = (u: number, v: number, s: number) => line(`M${n(x + u - s * .4)} ${n(y + v)}v${n(-s)}M${n(x + u + s * .4)} ${n(y + v)}v${n(-s)}M${n(x + u - s * .5)} ${n(y + v - s * .72)}h${n(s)}`, "#c03a26", s * .13) + line(`M${n(x + u - s * .66)} ${n(y + v - s * 1.02)}q${n(s * .66)} ${n(s * .14)} ${n(s * 1.32)} 0`, "#8c2418", s * .17);
  if (/Shrine|Temple/.test(p.name)) return town([[-5, -3, 6, GREEN], [5, -3, 6, GREEN], [0, -5, 9, RED]]) + gate(0, 1, 5);
  if (/Port/.test(p.name)) return town([[-8, -4, 5, RED], [-2, -5, 6, BLUE], [5, -4, 5, RED]]) + line(`M${n(x - 2)} ${n(y)}v7M${n(x + 4)} ${n(y)}v6`, "#7a5230", 1.2) + fill(`M${n(x + 5.5)} ${n(y + 4)}q3 1.8 6 0l-1 1.8h-4z`, "#8a5630", inked(.3));
  if (/Castle/.test(p.name)) return `<path d="M${n(x - 8)} ${n(y - 1)}l1.5 -7h13l1.5 7z" fill="#8d8a84"${inked(.4)}/>` + town([[0, -7, 9, "#4c5a66"], [0, -11, 6, "#4c5a66"]]);
  if (/Cemetery/.test(p.name)) return line(many(4, (i) => `M${n(x - 9 + i * 5)} ${n(y - 1)}q${i < 2 ? -2 : 3} -7 ${i < 2 ? 3 : -2} -10`).join(""), "#efe8d6", 1.5) + line(`M${n(x - 11)} ${n(y - .6)}h23`, "#8a7c64", .5);
  if (/Valley of/.test(p.name)) return [-7, 7].map((u) => `<path d="M${n(x + u - 2.6)} ${n(y - 1)}v-9l1.2 -1.4a1.8 1.8 0 1 1 2.8 0l1.2 1.4v9z" fill="#a39a88"${inked(.4)}/>`).join("") + `<path d="M${n(x - 3)} ${n(y - 11)}h6l1 11h-8z" fill="#a9d6de"${inked(.3)}/>` + line(`M${n(x - 1.6)} ${n(y - 10.6)}l-.6 10M${n(x + 1.2)} ${n(y - 10.6)}l.5 10`, "#f2fbfc", .5);
  if (/God Tree|HQ$/.test(p.name)) return ""; // drawn with what the story has changed
  if (/Naruto Bridge/.test(p.name)) return deck([897, 780], [921, 787], "#d4d0c2", "#8c867a");
  if (/Samurai Bridge/.test(p.name)) return deck([p.x - 9, p.y - 1], [p.x + 9, p.y - 1], "#b4aea0", "#5f5a50");
  if (/Bridge/.test(p.name)) return deck([x - 8, y - 1], [x + 8, y - 1], "#c4603e", "#7a3220");
  if (/Island/.test(p.name)) return (/Nagi/.test(p.name) ? deck([1239, 988], [1266, 1000], "#c46842", "#783a26") : "") + line(`M${n(x - 5)} ${n(y - 1)}q.4 -5 2 -7M${n(x + 6)} ${n(y - 1)}q-.4 -4 -1.4 -6`, "#7a5230", .9) + line([[-3, -8], [4.6, -7]].map(([u, v]) => `M${n(x + u!)} ${n(y + v!)}q-2.4 -1.6 -4 .6M${n(x + u!)} ${n(y + v!)}q2.4 -1.6 4 .6M${n(x + u!)} ${n(y + v!)}q-.4 -2.4 -2.6 -2.6`).join(""), "#4f7a38", 1) + town([[0, -2, 4.4, RED]]);
  if (/Rōran/.test(p.name)) return [[-7, 9], [-2.4, 13], [2.4, 11], [7, 8]].map(([u, h]) => `<path d="M${n(x + u! - 1.9)} ${n(y - 1)}v${-h!}q1.9 -3 3.8 0v${h}z" fill="#d9c08a"${inked(.35)}/>`).join("");
  if (p.kind === "hidden" && villages.has(p.name)) return `<path d="M${n(x - 15)} ${n(y - 6)}a15 7.5 0 0 0 30 0a15 7.5 0 0 0 -30 0z" fill="#d8bd86"${inked(.5)}/>` + town([[-8, -7, 5, BLUE], [-2.5, -9, 5, RED], [3.5, -9, 5, GREEN], [9, -7, 5, RED], [-10, -3.4, 5, RED], [10.4, -3.4, 5, BLUE]]) + `<path d="M${n(x - 3)} ${n(y - 3.6)}v-7h6v7z" fill="#e8d6ae"${inked(.4)}/><path d="M${n(x - 4.4)} ${n(y - 9.6)}l1.6 -3h5.6l1.6 3z" fill="#c0392b"${inked(.4)}/>` + oval(x, y - 7.2, 1.5, 1.5, "#fff6e8", ` stroke="#c0392b" stroke-width=".4"`);
  if (p.kind === "hidden") return town([[-6, -4, 5, BLUE], [6, -4, 5, GREEN], [0, -6, 6.4, RED], [-2.8, -1.6, 4.4, GREEN], [3.4, -1.6, 4.4, BLUE]]);
  return p.kind === "site" ? town([[-5, -3.6, 5, RED], [5, -3.6, 5, BLUE], [0, -5, 6, GREEN], [0, -1.4, 4.6, RED]]) : "";
}
const villages = new Set(["Konohagakure", "Sunagakure", "Kirigakure", "Iwagakure", "Kumogakure"]);

/** Everything on a map within a box, back to front. `buried` tells what no longer stands, and `gone` which marked places have nothing to show. */
export function detailIn(layer: Layer, box: Box, wide: number, buried: ((x: number, y: number) => boolean) | null = null, gone: (name: string) => boolean = () => false): string {
  if (wide > NEAR[layer]) return "";
  const { shapes, lines, bits } = read(layer), close = wide <= CLOSE;
  sorts.clear();
  const seen = (b: Box) => b[0] < box[2] && b[2] > box[0] && b[1] < box[3] && b[3] > box[1];
  const shown = shapes.filter((s) => seen(s.box) && s.fog < 12 && (close || !FINE.has(s.kind)) && !buried?.((s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2)).map((s) => {
    const art = s.kind === "bit" ? bits[s.k[0]! * 256 + s.k[1]!]! : draw[s.kind](s, close);
    return s.fog > 1 ? `<g opacity="${n(1 - s.fog / 16)}">${art}</g>` : art;
  }).join("");
  const marks = layer === "world" ? PLACES.world.filter((p) => !gone(p.name) && p.x > box[0] - 16 && p.x < box[2] + 16 && p.y > box[1] - 10 && p.y < box[3] + 20).sort((a, b) => a.y - b.y).map(site).join("") : "";
  return `<defs>${[...sorts.values()].join("")}</defs>` + under(layer, lines.filter((l) => seen(l.box)), close) + shown + marks;
}
