import { dice, n1 } from "./draw";

/** Brushwork for the painted figures: smooth measured outlines, light that bleeds in from the edges, and tapered strokes. */
export type Pt = readonly [number, number, 1?];
/** A smooth outline through the points; a third value of 1 makes that point a sharp corner. */
export function blob(pts: readonly Pt[], open = false): string {
  const n = pts.length, P = (i: number) => (open ? pts[Math.max(0, Math.min(n - 1, i))]! : pts[(i + n) % n]!);
  let d = `M${n1(pts[0]![0])} ${n1(pts[0]![1])}`;
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)], k = 1 / 6;
    const p = b[2] ? b : [b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k], q = c[2] ? c : [c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k];
    d += `C${n1(p[0]!)} ${n1(p[1]!)} ${n1(q[0]!)} ${n1(q[1]!)} ${n1(c[0])} ${n1(c[1])}`;
  }
  return open ? d : `${d}z`;
}
/** The same shape seen in a mirror that stands at `x`. */
export const flipped = (pts: readonly Pt[], x: number): Pt[] => pts.map(([a, b, c]) => (c ? [2 * x - a, b, c] : [2 * x - a, b]));

/** Where the middle of a limb or tail runs, and half its width there. */
export type Knot = readonly [number, number, number];
export interface Tube { d: string; at: (t: number, share: number) => [number, number]; angle: (t: number) => number }
/** A round limb or tail along its knots. */
export function tube(knots: readonly Knot[], step = 7): Tube {
  const last = knots.length - 1, K = (i: number) => knots[Math.max(0, Math.min(last, i))]!, mid: number[][] = [];
  for (let i = 0; i <= last; i++) for (let s = 0; s < (i === last ? 1 : step); s++) {
    const t = s / step, [a, b, c, d] = [K(i - 1), K(i), K(i + 1), K(i + 2)];
    mid.push([0, 1, 2].map((j) => 0.5 * (2 * b[j]! + (c[j]! - a[j]!) * t + (2 * a[j]! - 5 * b[j]! + 4 * c[j]! - d[j]!) * t * t + (3 * b[j]! - a[j]! - 3 * c[j]! + d[j]!) * t ** 3)));
  }
  const N = mid.length - 1, near = (t: number) => Math.round(Math.max(0, Math.min(1, t)) * N);
  const angle = (t: number) => { const i = near(t), a = mid[Math.max(0, i - 1)]!, b = mid[Math.min(N, i + 1)]!; return Math.atan2(b[1]! - a[1]!, b[0]! - a[0]!); };
  const at = (t: number, share: number): [number, number] => { const m = mid[near(t)]!, h = angle(t), w = Math.max(0, m[2]!) * share; return [m[0]! - Math.sin(h) * w, m[1]! + Math.cos(h) * w]; };
  const side = (k: number) => mid.map((_, i) => at(i / N, k).map(n1).join(" ")), end = mid[N]!, h = angle(1), tip = `${n1(end[0]! + Math.cos(h) * end[2]! * 1.300)} ${n1(end[1]! + Math.sin(h) * end[2]! * 1.300)}`;
  return { d: `M${side(-1).join("L")}Q${tip} ${side(1).reverse().join("L")}z`, at, angle };
}
/** One brush stroke, thick in the middle and drawn out at both ends. */
export function stroke(x: number, y: number, u: number, v: number, w: number, bow = 0): string {
  const l = Math.hypot(u - x, v - y) || 1, nx = -(v - y) / l, ny = (u - x) / l, mx = (x + u) / 2, my = (y + v) / 2;
  return `M${n1(x)} ${n1(y)}Q${n1(mx + nx * (bow + w))} ${n1(my + ny * (bow + w))} ${n1(u)} ${n1(v)}Q${n1(mx + nx * (bow - w))} ${n1(my + ny * (bow - w))} ${n1(x)} ${n1(y)}z`;
}
/** Strokes that run along a limb or tail. `band` keeps them to part of its width. */
export function along(t: Tube, r: () => number, count: number, long: number, w: number, band: [number, number] = [-0.9, 0.9], span: [number, number] = [0.02, 0.98]): string {
  return Array.from({ length: count }, () => {
    const u = span[0] + r() * (span[1] - span[0]), k = band[0] + r() * (band[1] - band[0]), [a, b] = t.at(u, k), [c, d] = t.at(Math.min(1, u + long * (0.5 + r())), k + (r() - 0.5) * 0.12);
    return stroke(a, b, c, d, w * (0.5 + r()), (r() - 0.5) * 4);
  }).join("");
}
/** A line of ink that swells and thins, through the points. */
export function brush(pts: readonly Pt[], w: number): string {
  const n = pts.length - 1, side = (k: number) => pts.map(([x, y], i): Pt => { const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(n, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = Math.sin(Math.PI * (0.06 + 0.88 * (i / n))) * w * k; return [x - ((b[1] - a[1]) / l) * h, y + ((b[0] - a[0]) / l) * h]; });
  const [a, b] = [side(0.5), side(-0.5).reverse()];
  return blob([[...a[0]!.slice(0, 2), 1] as unknown as Pt, ...a.slice(1, -1), [...a[n]!.slice(0, 2), 1] as unknown as Pt, ...b.slice(1, -1)]);
}

/** Shapes filled and shaded inside their own outline, with light that bleeds in from the edge. */
export function lit(id: string, shape: string | string[], fill: string, inner: string, glow = "", w = 0, strength = 0.9): string {
  const all = [shape].flat(), each = (more: string) => all.map((d) => `<path d="${d}"${more}/>`).join("");
  return `<clipPath id="nlw-h${id}">${each("")}</clipPath>${each(` fill="${fill}"`)}<g clip-path="url(#nlw-h${id})">${inner}${glow ? `<g class="soft" opacity="${strength}">${each(` fill="none" stroke="${glow}" stroke-width="${w}"`)}</g>` : ""}</g>`;
}
/** A dark line around several shapes at once, so nothing shows where they overlap. */
export const outline = (shapes: string[], color: string, w: number, more = "") => `<g fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round"${more}>${shapes.map((d) => `<path d="${d}"/>`).join("")}</g>`;
/** Both halves of a shape given from the top middle to the bottom middle. */
export const sym = (half: readonly Pt[]): string => blob([...half, ...flipped([...half].reverse(), 0).filter(([x]) => x !== 0)]);
/** Muscle or cloth between two edges: `count` strokes that follow both. */
export function bundle(top: readonly Pt[], low: readonly Pt[], count: number, w: number): { d: string; lines: string } {
  const mix = (k: number): Pt[] => top.map(([x, y], i) => [x + (low[i]![0] - x) * k, y + (low[i]![1] - y) * k]);
  return { d: blob([...top.map(([x, y], i): Pt => (i === 0 || i === top.length - 1 ? [x, y, 1] : [x, y])), ...[...low].reverse().map(([x, y], i): Pt => (i === 0 || i === low.length - 1 ? [x, y, 1] : [x, y]))]), lines: Array.from({ length: count }, (_, i) => brush(mix((i + 1) / (count + 1)), w)).join("") };
}
/** Ragged licks of flame that leave an edge. Each spot is x, y, the way it leans in degrees, and its height. */
export const licks = (spots: ReadonlyArray<readonly [number, number, number, number]>): string => spots.map(([x, y, a, h]) => {
  const t = ((a - 90) * Math.PI) / 180, o = (u: number, v: number) => `${n1(x + Math.cos(t) * u - Math.sin(t) * v)} ${n1(y + Math.sin(t) * u + Math.cos(t) * v)}`, w = h * 0.2;
  return `M${o(0, -w)}C${o(h * 0.24, -w * 1.500)} ${o(h * 0.42, -w * 0.1)} ${o(h * 0.6, -w * 0.45)}C${o(h * 0.76, -w * 0.8)} ${o(h * 0.9, -w * 0.4)} ${o(h, w * 0.6)}C${o(h * 0.86, w * 0.4)} ${o(h * 0.76, w * 0.3)} ${o(h * 0.62, w * 0.8)}C${o(h * 0.46, w * 1.500)} ${o(h * 0.2, w * 1.500)} ${o(0, w * 0.9)}Q${o(-h * 0.14, 0)} ${o(0, -w)}z`;
}).join("");
/** Hooked spikes: claws, and hide or chakra torn outward. Each is x, y, the way it leans in degrees from straight up, and its length. */
export const shards = (spots: ReadonlyArray<readonly [number, number, number, number]>, fat = 0.2): string => spots.map(([x, y, a, h]) => {
  const t = ((a - 90) * Math.PI) / 180, w = h * fat, o = (u: number, v: number) => `${n1(x + Math.cos(t) * u - Math.sin(t) * v)} ${n1(y + Math.sin(t) * u + Math.cos(t) * v)}`;
  return `M${o(-h * 0.15, -w)}Q${o(h * 0.55, -w * 1.150)} ${o(h, w * 0.7)}Q${o(h * 0.45, w * 0.35)} ${o(-h * 0.15, w)}z`;
}).join("");
/** Jaws forced open: the corners pull down, never up, and the long teeth stand a little off the middle. */
export function maw(half: number, y: number, open: number, drop: number, count: number, tooth: string, throat: string): string {
  const lip = (u: number, k: number): [number, number] => [u * half, y + drop * u * u + k * open * 0.5 * Math.sqrt(1 - u * u)], N = 10, us = Array.from({ length: N + 1 }, (_, i) => (i / N) * 2 - 1);
  const edge: Pt[] = [...us.map((u, i): Pt => (i % N ? lip(u, -1) : [...lip(u, -1), 1])), ...us.slice(1, -1).reverse().map((u) => lip(u, 1))];
  const row = (k: number, n: number, fang: number) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.04) / n) * 1.840 - 0.92, b = ((i + 0.96) / n) * 1.840 - 0.92, m = (a + b) / 2, [x, v] = lip(a, k), [z, q] = lip(b, k), long = open * (Math.abs(Math.abs(m) - fang) < 0.92 / n ? 0.86 : 0.42) * (0.35 + 0.65 * Math.sqrt(1 - m * m)); return `M${n1(x)} ${n1(v)}L${n1((x + z) / 2 - m * 2)} ${n1((v + q) / 2 - k * long)} ${n1(z)} ${n1(q)}z`; }).join("");
  return `<path d="${blob(edge)}" fill="${throat}" stroke="${throat}" stroke-width="5"/><path d="${row(-1, count, 0.5)}${row(1, count - 1, 0.32)}" fill="${tooth}"/>`;
}
/** Soft torn clouds of chakra. */
export const puffs = (spots: ReadonlyArray<readonly [number, number]>, seed: number, size = 22): string => { const r = dice(seed); return spots.map(([x, y]) => { const s = size * (0.6 + r()); return blob(Array.from({ length: 8 }, (_, i): Pt => { const a = (i / 8) * Math.PI * 2, d = s * (0.4 + r() * 0.85); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 1.250]; })); }).join(""); };
/** A tile of short tapered flecks, like boiling blood. Those that cross the edge come back in on the other side. */
export function grain(seed: number, count: number, size: number, w: number): string {
  const r = dice(seed);
  return Array.from({ length: count }, () => {
    const x = r() * size, y = r() * size, a = (r() - 0.5) * 1.300 + Math.PI / 2, l = 7 + r() * 17, fat = w * (0.5 + r()), bow = (r() - 0.5) * 7;
    return [0, size, -size].flatMap((p) => [0, size, -size].map((q) => [x + p, y + q] as const)).filter(([p, q]) => p > -20 && p < size + 20 && q > -26 && q < size + 4).map(([p, q]) => stroke(p, q, p + Math.cos(a) * l, q + Math.sin(a) * l, fat, bow)).join("");
  }).join("");
}
