import { pointsOf, type Sketch, type Stamp, type Stroke } from "../shared/sketch";
import { n1 } from "./draw";

/** Draws a player's strokes. Everything in them was checked by `cleanSketch`: numbers, hex colours and known names. */

/** Each stamp on a sheet 100 wide, middle at 0, its top pointing up. */
export const STAMP: Record<Stamp, string> = {
  tomoe: "M4-46C28-46 40-28 38-10 36 14 12 34-26 46-8 28-2 16-4 6-22 6-34-6-34-20-34-36-18-46 4-46zM2-28a9 9 0 1 0 .1 0z",
  star: "M0-50L11.500-16 47.500-15.500 18.700 6 29.400 40.500 0 19.600-29.400 40.500-18.700 6-47.500-15.500-11.500-16z",
  petal: "M0-50C30-28 30 18 0 50-30 18-30-28 0-50z",
  blade: "M0-50L9-30 8 18 22 24 21 31 6 30 5 50-5 50-6 30-21 31-22 24-8 18-9-30z",
  flame: "M4-50C12-30 34-18 32 12 30 36 14 50-2 50-24 50-36 34-32 10-29-6-16-12-16-28-6-22-4-14-6-4 8-14 10-32 4-50z",
  bolt: "M14-50L-24 6-3 6-16 50 26-10 4-10 22-50z",
  leaf: "M0-50C28-34 34 2 5 32L4 50-4 50-5 32C-34 2-28-34 0-50zM0-38L-2 30 2 30z",
  moon: "M16-48C-22-46-42-20-38 8-34 36-8 50 20 46-2 38-14 20-14-2-14-22-4-40 16-48z",
  drop: "M0-50C16-22 32-4 32 18 32 37 18 50 0 50-18 50-32 37-32 18-32-4-16-22 0-50z",
  eye: "M-50 0C-30-26 30-26 50 0 30 26-30 26-50 0zM0-15a15 15 0 1 0 .1 0zM0-7a7 7 0 1 1-.1 0z",
  claw: "M-14 50C-22 14-10-26 26-50 14-22 14 14 18 40 8 32-4 36-14 50z",
  flake: "M-3-50H3V-34L14-43 18-38 3-24V-5L19-15 23-35 29-33 26-19 40-27 43-22 29-14 42-10 40-4 21-10 5 0 21 10 40 4 42 10 29 14 43 22 40 27 26 19 29 33 23 35 19 15 3 5V24L18 38 14 43 3 34V50H-3V34L-14 43-18 38-3 24V5L-19 15-23 35-29 33-26 19-40 27-43 22-29 14-42 10-40 4-21 10-5 0-21-10-40-4-42-10-29-14-43-22-40-27-26-19-29-33-23-35-19-15-3-5V-24L-18-38-14-43-3-34z",
  swirl: "M2 0C2-6 12-6 13 2 14 14-2 20-12 14-26 5-22-18-6-25 16-34 38-16 38 8 38 36 8 52-18 44-26 41-32 37-38 30-32 43-20 50-4 50 26 50 48 30 48 4 48-24 26-42 0-38-26-34-38-8-28 12-18 32 14 34 22 12 28-8 4-20-6-6-9 0-3 6 2 0z",
  scale: "M-30-44H30C44-6 26 34 0 50-26 34-44-6-30-44zM-18-32C-26-4-16 20 0 34 6 14 4-12-4-32z",
};
/** A smooth line through the points. */
function smooth(p: readonly number[], close: boolean): string {
  const pts = pointsOf(p), n = pts.length;
  if (n === 1) return `M${pts[0]![0]} ${pts[0]![1]}h.1`;
  if (n === 2) return `M${pts[0]!.join(" ")}L${pts[1]!.join(" ")}`;
  const at = (i: number) => (close ? pts[(i + n) % n]! : pts[Math.max(0, Math.min(n - 1, i))]!);
  let d = `M${pts[0]!.join(" ")}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    // A sharp corner stays sharp.
    const sharp = (u: readonly number[], v: readonly number[], w: readonly number[]) => { const x = [v[0]! - u[0]!, v[1]! - u[1]!], y = [w[0]! - v[0]!, w[1]! - v[1]!], l = Math.hypot(x[0]!, x[1]!) * Math.hypot(y[0]!, y[1]!); return !!l && (x[0]! * y[0]! + x[1]! * y[1]!) / l < 0.35; };
    const s = sharp(a, b, c) ? 0 : 1 / 6, t = sharp(b, c, e) ? 0 : 1 / 6;
    d += `C${n1(b[0] + (c[0] - a[0]) * s)} ${n1(b[1] + (c[1] - a[1]) * s)} ${n1(c[0] - (e[0] - b[0]) * t)} ${n1(c[1] - (e[1] - b[1]) * t)} ${c[0]} ${c[1]}`;
  }
  return close ? `${d}z` : d;
}
/** One stroke with all its copies. */
export function strokeSvg(s: Stroke, colour = s.c ?? "#000000"): string {
  let own: string;
  if (s.k === "stamp") {
    const [x, y, u, v] = s.p as [number, number, number, number], size = Math.max(10, Math.hypot(u - x, v - y)) / 50;
    own = `<path d="${STAMP[s.s!]}" fill-rule="evenodd" transform="translate(${x} ${y}) rotate(${n1((Math.atan2(v - y, u - x) * 180) / Math.PI + 90)}) scale(${size.toFixed(3)})"/>`;
  } else own = `<path d="${smooth(s.p, s.k === "fill")}"/>`;
  const [x, y] = s.a ?? [0, 0], n = s.n ?? 1;
  const pair = s.m ? `${own}<g transform="matrix(-1 0 0 1 ${2 * x} 0)">${own}</g>` : own;
  const all = n > 1 ? Array.from({ length: n }, (_, i) => `<g transform="rotate(${n1((360 / n) * i)} ${x} ${y})">${pair}</g>`).join("") : pair;
  const paint = s.k === "line" || s.k === "rub" ? `fill="none" stroke="${colour}" stroke-width="${s.w ?? 12}" stroke-linecap="round" stroke-linejoin="round"` : `fill="${colour}"`;
  return `<g ${paint}${s.o ? ` opacity="${s.o / 100}"` : ""}>${s.g ? `<g class="nlw-glow">${all}</g>` : ""}${all}</g>`;
}
/** All strokes in order. A rubber only takes off what was there before it, never the picture underneath. */
export function strokesSvg(list: readonly Stroke[], id: string): string {
  let out = "", rubs = 0;
  for (let i = 0; i < list.length; i++) {
    if (list[i]!.k !== "rub") { out += strokeSvg(list[i]!); continue; }
    let hole = "";
    for (; list[i]?.k === "rub"; i++) hole += strokeSvg(list[i]!, "#000");
    i--;
    if (out) { const m = `${id}-m${rubs++}`; out = `<mask id="${m}" maskUnits="userSpaceOnUse" x="-1000" y="-1000" width="3000" height="3000"><rect x="-1000" y="-1000" width="3000" height="3000" fill="#fff"/>${hole}</mask><g mask="url(#${m})">${out}</g>`; }
  }
  return out;
}
/** The sheet on a box `w` by `h` whose corner is at x, y. The player's picture fills the box without being stretched. */
export function sheetSvg(k: Sketch, id: string, x: number, y: number, w: number, h: number): string {
  return `${k.bg ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${k.bg}"/>` : ""}${k.img ? `<image href="${k.img}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>` : ""}${k.s ? `<g transform="translate(${x} 0) scale(${w / 1000})">${strokesSvg(k.s, id)}</g>` : ""}`;
}
/** Lays the player's drawing over a finished picture, or in its place when the sheet has a colour of its own. */
export function overlay(art: string, k: Sketch | undefined, id: string): string {
  const [, top, tall] = art.match(/^<svg viewBox="0 (-?[\d.]+) 340 ([\d.]+)"/) ?? [];
  if (!k || !tall) return art;
  const sheet = `<g class="nlw-own">${sheetSvg(k, id, 0, Number(top), 340, Number(tall))}</g>`;
  if (k.bg || k.img) return `${art.slice(0, art.indexOf(">") + 1)}${sheet}</svg>`;
  const end = art.lastIndexOf("</svg>");
  return `${art.slice(0, end)}${sheet}</svg>`;
}
/** Height of a picture against a width of 1000. */
export const tallOf = (art: string) => { const m = art.match(/^<svg viewBox="0 (-?[\d.]+) 340 ([\d.]+)"/); return m ? { top: (Number(m[1]) / 340) * 1000, tall: (Number(m[2]) / 340) * 1000 } : { top: 0, tall: 500 }; };
