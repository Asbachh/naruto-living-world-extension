import { dice, ink, linear, n1, path, radial } from "./draw";
import type { BeastLook, TailKind } from "../shared/looks";
import { brush, licks } from "./figure";
import { ownBeast, toned } from "./own";
import { TITANS } from "./titans";

/**
 * The ten tailed beasts, looming out of the dark and lit by their own eyes
 * and chakra. Each has its canon head, build and tails. Tails show the pool:
 * one goes dark for every share of chakra spent. An original beast is drawn by own.ts.
 */
export interface BeastArt { name: string; tail: TailKind; color: string; dark: string; tip: string; glow?: string }
const K = "#0b0605";
export const BEASTS: Record<number, BeastArt> = {
  1: { name: "One-Tail", tail: "sand", color: "#a58c63", dark: "#5c4a30", tip: "#26305e" },
  2: { name: "Two-Tails", tail: "flame", color: "#2c7fe6", dark: "#0c2c78", tip: "#9fe0ff" },
  3: { name: "Three-Tails", tail: "shrimp", color: "#7f8791", dark: "#3a4049", tip: "#8e2a36" },
  4: { name: "Four-Tails", tail: "spike", color: "#b3261a", dark: "#4d0a08", tip: "#e0c08c" },
  5: { name: "Five-Tails", tail: "silk", color: "#c9d5e8", dark: "#4c607e", tip: "#8d6a47" },
  6: { name: "Six-Tails", tail: "slug", color: "#a59fcd", dark: "#443e6b", tip: "#e4e1f8" },
  7: { name: "Seven-Tails", tail: "wing", color: "#a85208", dark: "#4d4a12", tip: "#a9cf6a" },
  8: { name: "Eight-Tails", tail: "tentacle", color: "#9a7080", dark: "#3b222d", tip: "#dcc3ca" },
  9: { name: "Nine-Tails", tail: "fur", color: "#ea7a1e", dark: "#a33410", tip: "#f7a04a" },
  10: { name: "Ten-Tails", tail: "leaf", color: "#a89a86", dark: "#5a4e43", tip: "#c9bba6", glow: "#b3323c" },
};

/** One tail along a bending line: `a` is its angle from straight up, `bend` how far it turns on the way. */
export function tail(kind: TailKind, a: number, bend: number, len: number, b: BeastArt, id: string, wave: number, fat = 1): string {
  const N = kind === "tentacle" || kind === "fur" ? 34 : 22;
  const wide = { fur: 13, sand: 44, flame: 15, shrimp: 13, spike: 14, silk: 12, slug: 17, wing: 40, tentacle: 19, leaf: 16 }[kind] * fat;
  const width = (t: number) => {
    if (kind === "fur") return wide * (0.4 + 0.6 * Math.sin((Math.PI / 2) * Math.min(1, t / 0.6))) * (t > 0.6 ? 1 - ((t - 0.6) / 0.4) ** 1.8 : 1);
    if (kind === "leaf") return wide * (0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, t * 1.150))) * (1 - t ** 3.500);
    if (kind === "tentacle") return wide * (1 - 0.82 * t ** 0.8);
    if (kind === "silk") return wide * (0.5 + 0.8 * Math.sin(Math.PI * Math.min(1, t + 0.1))) * (1 - t ** 4);
    if (kind === "wing") return 2.500 + (wide - 2.500) * t ** 0.95;
    if (kind === "slug") return wide * (1 - 0.4 * t) * Math.sqrt(Math.max(0, 1 - t ** 9));
    if (kind === "shrimp") return t > 0.86 ? wide * (0.5 + (t - 0.86) * 7) : wide * (1 - 0.5 * t);
    return wide * (1 - t * 0.97);
  };
  const L: number[][] = [], R: number[][] = [], C: number[][] = [];
  let [x, y] = [0, 0];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const h = ((a + bend * t ** (kind === "tentacle" ? 2.600 : 2) + wave * Math.sin(t * Math.PI * 2)) * Math.PI) / 180;
    const w = width(t) * (kind === "flame" && i % 3 === 1 && i < N ? 1.5 : 1);
    C.push([x, y, h]);
    L.push([x - w * Math.cos(h), y - w * Math.sin(h)]);
    R.push([x + w * Math.cos(h), y + w * Math.sin(h)]);
    x += (len / N) * Math.sin(h);
    y -= (len / N) * Math.cos(h);
  }
  const at = (p: number[]) => `${n1(p[0]!)} ${n1(p[1]!)}`;
  const line = (pts: number[][]) => pts.map(at).join("L");
  const shape = (left: number[][], from = 0) => `M${line(left.slice(from))}L${line([...R.slice(from)].reverse())}z`;
  const side = (i: number, s: number, share: number): number[] => { const [cx, cy, h] = C[i]!, w = width(i / N) * share; return [cx! + s * w * Math.cos(h!), cy! + s * w * Math.sin(h!)]; };
  const strand = (share: number, from: number, to: number) => `M${line(C.slice(from, to).map((_, i) => side(i + from, Math.sign(share), Math.abs(share))))}`;
  const steps = (from: number, step: number, to = N) => Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step);
  const more = {
    fur: `${path(`${strand(-0.05, 4, N)}L${line([...R.slice(4)].reverse())}z`, b.dark, ` opacity=".75"`)}${ink(steps(8, 5, N - 6).flatMap((i, j) => [0, 1, 2].map((m) => [i + m, (j % 2 ? 0.5 : -0.75) + m * 0.16] as const)).map(([i, k]) => { const e = k + 0.14; return `M${at(side(i, Math.sign(k), Math.abs(k)))}Q${at(side(i + 2, Math.sign(k), Math.abs(k)))} ${at(side(i + 4, Math.sign(e), Math.abs(e)))}`; }).join(""), "#1a0602", 1.100, ` opacity=".5"`)}${ink(strand(-0.92, 6, N - 1), b.tip, 1.3, ` opacity=".6"`)}${ink(strand(0.45, 8, N - 4), "#1a0602", 1, ` opacity=".6"`)}`,
    silk: `${path(`M${at(L[16]!)}L${at(C[18]!)}L${at(R[16]!)}L${line(R.slice(17))}L${line([...L.slice(17)].reverse())}z`, b.tip)}${ink([-0.7, -0.4, -0.12, 0.35, 0.65].map((k, i) => strand(k, 3 + i, 14 + (i % 3))).join(""), b.dark, 0.9, ` opacity=".65"`)}${ink(strand(-0.86, 4, 18), "#fff", 1.300, ` opacity=".6"`)}${ink(strand(0.5, 17, 21), "#5c3a18", 1, ` opacity=".7"`)}`,
    flame: `${ink(strand(-0.8, 2, 20), b.tip, 1.8, ` opacity=".85"`)}${ink(strand(-0.1, 4, 19), "#e4faff", 1, ` opacity=".5"`)}${steps(3, 3, 19).map((i) => { const w = width(i / N), [px, py] = side(i, i % 2 ? 1 : -1, 0.15), h = (C[i]![2]! * 180) / Math.PI; return `<path transform="translate(${n1(px!)} ${n1(py!)}) rotate(${n1(h)}) scale(${(w / 24).toFixed(2)})" d="M-2 26C-16 18-18-6-2-14 12-20 22-6 14 4 8 10-2 6 0-2 6 4 10-2 6-6 0-10-10-4-8 8-7 16-2 20 4 24z" fill="#04060f"/>`; }).join("")}`,
    slug: `${ink(strand(-0.62, 3, 20), b.tip, 2.4, ` opacity=".7"`)}${ink(strand(-0.3, 8, 17), b.tip, 1.2, ` opacity=".5"`)}${ink(steps(5, 4, 20).map((i) => `M${at(side(i, 1, 0.2))}Q${at(side(i + 1, 1, 0.6))} ${at(side(i, 1, 0.9))}`).join(""), b.dark, 1.2)}${steps(6, 5, 21).map((i) => { const [px, py] = side(i, a < 0 ? -1 : 1, 0.95); return path(`M${n1(px! - 3)} ${n1(py!)}v7q3 7 6 0v-8z`, b.color, ` stroke="${b.dark}" stroke-width=".8"`); }).join("")}`,
    sand: `${ink(steps(1, 1, 20).map((i) => [-0.75, -0.25, 0.25, 0.75].map((k) => { const e = k + (i % 2 ? 0.25 : 0); return Math.abs(e) > 0.95 ? "" : `M${at(side(i, Math.sign(e - 0.2) || 1, Math.abs(e - 0.2)))}L${at(side(Math.min(N, i + 2), Math.sign(e) || 1, Math.abs(e)))} ${at(side(i, Math.sign(e + 0.2) || 1, Math.abs(e + 0.2)))}`; }).join("")).join(""), "#33261a", 1.300, ` opacity=".8"`)}${ink(steps(2, 3, 20).map((i) => `M${at(side(i, -1, 0.7))}Q${at(side(i + 1, 1, 0.1))} ${at(side(i, 1, 0.55))}`).join(""), b.tip, 2.400)}`,
    shrimp: `${steps(3, 2, 18).map((i) => [-1, 1].map((k) => { const p = side(i, k, 0.9), q = side(i + 1, k, 0.9), e = side(i + 1, k, 1.750); return path(`M${at(p)}L${at(e)}L${at(q)}z`, "#99a0aa", ` stroke="#1d2127" stroke-width=".8"`); }).join("")).join("")}${ink(steps(1, 1, 19).map((i) => `M${at(L[i]!)}Q${at(C[i - 1]!)} ${at(R[i]!)}`).join(""), "#1d2127", 1.500)}${ink(strand(-0.55, 1, 18), "#d5dae0", 1.300, ` opacity=".55"`)}${path(shape(L, 18), b.tip)}${ink([-0.6, -0.2, 0.2, 0.6].map((k) => strand(k, 18, N + 1)).join(""), "#3d0c14", 1.200)}`,
    spike: `${ink([-0.6, -0.25, 0.2, 0.55].map((k, i) => strand(k, 2 + i, 17 + i)).join(""), "#3a0602", 1.100, ` opacity=".7"`)}${ink(strand(-0.8, 2, 20), "#ff7a45", 1.200, ` opacity=".6"`)}` + steps(5, 3, 21).map((i) => [-1, 1].map((s) => { const tip = side(Math.min(N, i + 2), s, 1).map((v, k) => v + (k ? s * Math.sin(C[i]![2]!) : s * Math.cos(C[i]![2]!)) * 8); const p = side(i - 1, s, 0.55), q = side(i + 1, s, 0.55); const mid = (u: number[]) => [(u[0]! + tip[0]!) / 2, (u[1]! + tip[1]!) / 2]; return path(`M${at(p)}L${at(tip)}L${at(q)}z`, b.tip, ` stroke="${K}" stroke-width=".8"`) + path(`M${at(mid(p))}L${at(tip)}L${at(mid(q))}z`, "#1d1614"); }).join("")).join(""),
    wing: (() => {
      const rib = a < 0 ? 1 : -1, r = dice(Math.round(a) + 900);
      // Veins run from the thick green rib to the ragged far edge and split on the way.
      const cells = steps(4, 1, 21).map((i) => { const m = side(Math.min(N, i + 1), -rib, r() * 0.3), e = side(Math.min(N, i + 2), -rib, 0.96); return `M${at(side(i, rib, 0.95))}L${at(side(i, rib, 0.3 + r() * 0.3))}L${at(m)}L${at(e)}M${at(m)}L${at(side(Math.max(3, i - 1), -rib, 0.6 + r() * 0.3))}`; }).join("");
      const torn = steps(5, 2, 21).map((i) => `M${at(side(i, -rib, 1.020))}L${at(side(i + 1, -rib, 0.72 + r() * 0.16))}L${at(side(Math.min(N, i + 1), -rib, 1.020))}z`).join("");
      return `${ink(cells, "#4a1e05", 0.9, ` opacity=".8"`)}${path(torn, "#070403")}${ink(strand(rib * 0.93, 0, 23), "#26381a", 6)}${ink(strand(rib * 0.93, 0, 23), b.tip, 3.8)}${ink(strand(rib * 0.97, 0, 23), "#eaf6b8", 1.200, ` opacity=".7"`)}`;
    })(),
    // Long plates laid over each other, each ending in a point.
    leaf: `${ink(steps(2, 3, 19).map((i, j) => { const k = j % 2 ? 1 : -1; return `M${at(side(i, k, 0.98))}Q${at(side(i + 2, k, 0.35))} ${at(side(Math.min(N, i + 4), -k, 0.55))}`; }).join(""), "#1a1411", 1.200, ` opacity=".85"`)}${ink(strand(-0.8, 2, 20), b.tip, 1.300, ` opacity=".6"`)}${ink(strand(0.35, 6, 17), b.dark, 1, ` opacity=".7"`)}`,
    tentacle: `${ink(steps(3, 2, N - 3).map((i) => `M${at(side(i, a < 0 ? -1 : 1, 0.96))}Q${at(side(i + 1, a < 0 ? -1 : 1, 0.5))} ${at(side(i, 0, 0))}`).join(""), b.dark, 1, ` opacity=".7"`)}${steps(4, 2, N).map((i) => { const w = width(i / N), [px, py] = side(i, a < 0 ? 1 : -1, 0.62), h = (C[i]![2]! * 180) / Math.PI; return `<g transform="translate(${n1(px!)} ${n1(py!)}) rotate(${n1(h)})"><ellipse rx="${n1(w * 0.36)}" ry="${n1(w * 0.42)}" fill="${b.dark}"/><ellipse rx="${n1(w * 0.23)}" ry="${n1(w * 0.29)}" fill="${b.tip}"/></g>`; }).join("")}`,
  }[kind];
  return `${path(shape(L), `url(#${id})`, kind === "wing" ? ` opacity=".88"` : ` stroke="${K}" stroke-width=".8"`)}${kind === "wing" ? "" : path(shape(C), "#000", ` opacity=".28"`)}${more}`;
}

/** Where the tails grow from, how far they fan (degrees either side of `tilt`) and how each one bends. */
interface Fan { x: number; y: number; dx: number; tilt?: number; spread: number; bend: (s: number) => number; wave: number; len: number }
const SHAPE: Record<TailKind, Fan> = {
  sand: { x: 214, y: 150, dx: 0, tilt: 66, spread: 0, bend: () => -118, wave: 0, len: 226 },
  flame: { x: 170, y: 128, dx: 60, spread: 58, bend: (s) => s * -70, wave: 20, len: 200 },
  shrimp: { x: 170, y: 118, dx: 64, spread: 58, bend: (s) => s * -50, wave: 6, len: 138 },
  spike: { x: 170, y: 128, dx: 56, spread: 66, bend: (s) => s * -58, wave: 12, len: 186 },
  silk: { x: 170, y: 124, dx: 58, spread: 76, bend: (s) => (s || 0.3) * -64, wave: 18, len: 190 },
  slug: { x: 170, y: 140, dx: 60, spread: 82, bend: (s) => s * -76, wave: 10, len: 168 },
  wing: { x: 170, y: 210, dx: 6, spread: 78, bend: (s) => s * 6, wave: 0, len: 290 },
  tentacle: { x: 170, y: 128, dx: 46, spread: 84, bend: (s) => Math.sign(s) * (Math.round(Math.abs(s) * 7) % 4 === 1 ? 330 : -330), wave: 12, len: 232 },
  leaf: { x: 170, y: 122, dx: 96, spread: 50, bend: (s) => s * -46, wave: 9, len: 116 },
  fur: { x: 170, y: 128, dx: 46, spread: 80, bend: (s) => (s || 0.2) * (Math.round(Math.abs(s) * 4) % 2 ? 85 : -60), wave: 14, len: 200 },
};

/** Kurama's tails sweep and curl one by one, left to right: angle from straight up, turn on the way, length, wave. */
const NINE_TAILS: Array<[number, number, number, number]> = [[-124, -60, 205, 0], [-112, 100, 225, 8], [-82, -84, 205, 0], [-50, -96, 200, 0], [-10, 70, 160, 0], [42, 104, 190, 0], [78, 88, 190, 0], [106, -100, 200, 8], [124, 50, 190, 0]];

/** Fire that rises around the avatar. */
function blaze(): string {
  const r = dice(40), spots = Array.from({ length: 40 }, (_, i): [number, number, number, number] => { const u = (i / 39) * 2 - 1; return [170 + u * 165, 190 - (1 - u * u) * 120 + r() * 30, u * 26 + (r() - 0.5) * 30, 46 + r() * 60]; });
  return `<g class="fire">${path(licks(spots), "#e8640c", ` opacity=".55"`)}${path(licks(spots.filter((_, i) => i % 2).map(([x, y, a, h]) => [x, y, a, h * 0.6] as const)), "#ffb636", ` opacity=".5"`)}</g>`;
}
/** The dark seal that runs down each tail of Kurama's avatar. */
function stripe([a, bend, len, wave]: [number, number, number, number]): string {
  const N = 34, mid: Array<[number, number]> = []; let [x, y] = [0, 0];
  for (let i = 0; i <= N; i++) { const t = i / N, h = ((a + bend * t * t + wave * Math.sin(t * Math.PI * 2)) * Math.PI) / 180; if (t > 0.2 && t < 0.84 && i % 3 === 0) mid.push([x, y]); x += (len / N) * Math.sin(h); y -= (len / N) * Math.cos(h); }
  return path(brush(mid, 5), "#5c2405", ` opacity=".8"`);
}

/** Repaints a drawing in tones of one colour and keeps its shading. */
function dye(id: string, hex: string): string {
  const { light, mid, deep } = toned(hex);
  const at = (i: number) => ["#060304", deep, mid, light].map((c) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");
  return `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".36 .5 .14 0 0 .36 .5 .14 0 0 .36 .5 .14 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues="${at(1)}"/><feFuncG type="table" tableValues="${at(3)}"/><feFuncB type="table" tableValues="${at(5)}"/></feComponentTransfer></filter>`;
}

/** `avatar` is drawn over a beast made all of chakra, which glows. `now` and `max` are the beast's pool, or null while it sleeps behind its seal. `own` names a beast that isn't canon's. */
export function beastArt(n: number, pool: { now: number; max: number } | null, own = "", look: BeastLook = {}, avatar = ""): string {
  // A new body for a canon beast is drawn the way an original one is.
  own ||= look.shape ? BEASTS[n]!.name : "";
  const base = own ? ownBeast(own, look) : { art: BEASTS[n]!, body: TITANS[n]! };
  const { body } = base, hide = !own && look.hide ? toned(look.hide) : null;
  const art: BeastArt = { ...base.art, ...(look.tails ? { tail: look.tails } : {}), ...(hide ? { glow: hide.glow, color: hide.mid, dark: hide.deep, tip: hide.light } : {}), ...(avatar ? { color: "#ffa62e", dark: "#e8780f", tip: "#ffe79a" } : {}) };
  const coat = hide ? ` filter="url(#nlw-dye)"` : "", gaze = look.eyes ? ` filter="url(#nlw-gaze)"` : "";
  const per = pool ? pool.max / Math.max(1, n) : 1;
  const is = (...list: number[]) => !own && list.includes(n);
  const sand = art.tail === "sand" && n > 1; // the One-Tail's single tail curls to one side
  const form: Fan = sand ? { ...SHAPE.sand, x: 170, dx: 50, tilt: 0, spread: 64, bend: (s) => (s || 0.3) * -70, len: 190 } : SHAPE[art.tail];
  const swirl = is(9) && art.tail === "fur" ? NINE_TAILS : null;
  const order = [...Array(n).keys()].sort((p, q) => Math.abs(p - (n - 1) / 2) - Math.abs(q - (n - 1) / 2) || p - q);
  const gid = own ? "nlw-tx" : `nlw-t${n}`;
  const tails = Array.from({ length: n }, (_, i) => {
    const s = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    // Chakra leaves the outer tails first, so the fan empties evenly.
    const lit = pool ? Math.max(0, Math.min(1, pool.now / per - order.indexOf(i))) : 0;
    const last = is(7) && art.tail === "wing" && s === 0; // the beetle's one true tail
    const a = (form.tilt ?? 0) + s * form.spread;
    const own9 = swirl?.[i];
    if (own9) return { z: Math.abs(s), svg: `<g class="tail${lit ? " lit" : ""}" transform="translate(184 54)" opacity="${(0.13 + 0.87 * lit).toFixed(2)}">${tail("fur", own9[0], own9[1], own9[2], art, gid, own9[3], 1.350)}${avatar && stripe(own9)}</g>` };
    return { z: Math.abs(s), svg: `<g class="tail${lit ? " lit" : ""}" transform="translate(${n1(form.x + s * form.dx)} ${form.y})" opacity="${(0.13 + 0.87 * lit).toFixed(2)}">${last ? tail("silk", 58, 60, 170, { ...art, tip: "#a6e07c" }, "nlw-t7b", 8) : tail(art.tail, a, form.bend(s), form.len + (art.tail === "leaf" ? 44 : 16) * Math.abs(s), art, gid, form.wave * (i % 2 ? 1 : -1))}</g>` };
  }).sort((p, q) => q.z - p.z).map((t) => t.svg).join("");
  const roll = dice(n);
  const embers = Array.from({ length: 26 }, () => `<circle cx="${n1(roll() * 340)}" cy="${n1(20 + roll() * 170)}" r="${n1(0.4 + roll() * 1.3)}" opacity="${n1(0.2 + roll() * 0.7)}"/>`).join("");
  const at = `translate(170 122) scale(.98)`;
  const cage = pool ? "" : is(9)
    ? `<g class="cage">${[20, 63, 106, 149, 191, 234, 277, 320].map((x) => `<rect x="${x - 4}" y="0" width="8" height="206"/><rect x="${x - 2.5}" y="0" width="1.600" height="206" class="hi"/>`).join("")}<rect x="0" y="22" width="340" height="7"/><rect x="0" y="178" width="340" height="7"/></g>` : "";
  return `<svg viewBox="0 0 340 206" class="nlw-art nlw-beast${pool ? "" : " asleep"}${avatar && " avatar"}" style="--glow:${art.glow ?? art.color}${is(9) ? ";--lum:1" : ""}" aria-hidden="true"><defs>${radial(gid, `gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${art.tail === "wing" ? 270 : 168}"`, `0 ${avatar ? "#b9480a" : hide ? "#0a0504" : is(5) ? "#4c607e" : is(9) ? "#8a2a0c" : "#0a0504"}`, `.38 ${art.dark}`, `${is(5) ? ".6" : ".78"} ${art.color}`, `1 ${art.tail === "flame" || art.tail === "fur" ? art.tip : art.color}`)}${is(7) ? radial("nlw-t7b", `gradientUnits="userSpaceOnUse" cx="0" cy="0" r="150"`, "0 #0a0504", ".5 #26481a", "1 #6fae4c") : ""}
    ${linear("nlw-fall", `x1="0" y1="0" x2="0" y2="1"`, `${is(9) ? ".9" : ".58"} #050303 0`, `1 #050303 ${is(9) ? ".45" : ".8"}`)}${radial("nlw-side", `cx=".5" cy=".5" r=".5"`, "0 #020101 .78", ".5 #020101 .5", "1 #020101 0")}${radial("nlw-edge", `cx=".5" cy=".55" r=".62"`, ".5 #000 0", `1 #000 ${is(9) ? ".4" : ".8"}`)}${hide ? dye("nlw-dye", hide.mid) : ""}${look.eyes ? dye("nlw-gaze", look.eyes) : ""}</defs>
    <ellipse class="halo" cx="170" cy="110" rx="120" ry="70"/>${avatar && blaze()}${tails}<g class="embers">${embers}</g>
    <g class="torso" transform="translate(170 140)"><g${coat}>${body.torso}</g></g><g class="hd" transform="${at}"><g${coat}>${body.head}</g></g>${own || is(3, 7, 9, 10) ? "" : `<ellipse cx="212" cy="132" rx="58" ry="84" fill="url(#nlw-side)"/>`}<rect width="340" height="206" fill="url(#nlw-fall)"/><rect width="340" height="206" fill="url(#nlw-edge)"/>
    <g class="eyes" transform="${at}"><g${gaze}>${body.eyes}</g></g>${body.front ? `<g class="front" transform="translate(170 140)"><g${is(2) ? coat : ""}>${body.front}</g></g>` : ""}${cage}${pool ? "" : `<g transform="translate(170 ${is(9) ? 52 : 166})"><path d="M-14-25L14-24 13 25-13 24z" fill="#d8c8a0" stroke="#5c421d" stroke-width="1.300"/><text y="9" text-anchor="middle" font-size="24" font-weight="700" fill="#7c1812">封</text></g>`}${avatar}</svg>`;
}
