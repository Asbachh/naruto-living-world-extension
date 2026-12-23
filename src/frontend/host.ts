import { dice, n1, path } from "./draw";
import { BODY, large } from "./dummy";
import { blob, licks, lit, maw, outline, shards, type Pt } from "./figure";

/** A jinchūriki is the Status page's own body figure, wearing the beast's chakra. This file holds that figure and Version 1. */
export interface Paint { light: string; mid: string; deep: string }
export const LINE = "#120809";
export const mirrored = (inner: string) => `<g transform="scale(-1 1)">${inner}</g>`;

export const NECK = large(BODY.neck), HEAD = large(BODY.head), TORSO = large(BODY.torso), ARM = large(BODY.arm), LEG = large(BODY.leg);
const limbs = `<path d="${ARM}"/><path d="${LEG}"/>`;
/** The whole figure in one piece, for what goes around it. */
export const SHAPE = `<path d="${NECK}"/><path d="${HEAD}"/><path d="${TORSO}"/>${limbs}${mirrored(limbs)}`;
/** Points just outside the right arm and leg, for what boils off them. */
export const EDGE: Array<[number, number]> = [[126, 196], [140, 250], [150, 310], [160, 370], [174, 430], [174, 484], [96, 540], [86, 600], [78, 660], [76, 720], [92, 780]];

export interface Skin { fill: string; line: string; glow: string; w: number; strength: number; inside?: Partial<Record<"neck" | "head" | "torso" | "arm" | "leg", string>> }
/** The figure in a skin of its own. `inside` is painted on a part and cut off at its edge. */
export function figure({ fill, line, glow, w, strength, inside = {} }: Skin): string {
  const part = (id: string, d: string, inner = "") => `${lit(id, d, fill, inner, glow, w, strength)}${outline([d], line, 6.400)}`;
  return `${part("ne", NECK, inside.neck)}${part("he", HEAD, inside.head)}${part("to", TORSO, inside.torso)}${mirrored(part("al", ARM, inside.arm))}${part("ar", ARM, inside.arm)}${mirrored(part("ll", LEG, inside.leg))}${part("lr", LEG, inside.leg)}`;
}
const thin = (d: string, color: string, opacity: number) => `<path d="${large(d)}" fill="none" stroke="${color}" stroke-width="5.200" stroke-linecap="round" opacity="${opacity}"/>`;
/** The faint folds of the body. */
export const folds = (color: string, opacity: number) => thin(BODY.folds, color, opacity);
/** The forehead protector, its plate left blank: the header doesn't say whose village it is. */
export const headband = (fill: string, line: string) => `${thin(BODY.strap, line, 0.5)}<path d="${large(BODY.plate)}" fill="${fill}" stroke="${line}" stroke-width="4" stroke-linejoin="round"/>`;

/* ---------- what every stage of the cloak shares ---------- */

/** Where hide, bone or chakra tears outward: the right side of the head, the shoulder and the elbow. */
export const SPIKES: Array<[number, number, number, number]> = [[18, 8, 4, 46], [36, 20, 12, 48], [47, 44, 22, 44], [46, 74, 34, 34], [66, 170, 24, 58], [92, 180, 38, 72], [114, 208, 50, 62], [136, 312, 42, 64], [147, 358, 48, 44]];
/** Hooked nails on the right hand and foot. */
export const claws = (long: number): string => shards([[130, 468, 200, long * 0.8], [135, 482, 190, long], [143, 489, 180, long * 1.120], [151, 486, 170, long * 1.050], [157, 474, 158, long * 0.85]], 0.15) + shards([[18, 828, 188, long * 0.5], [34, 830, 180, long * 0.5], [50, 829, 172, long * 0.5], [66, 822, 150, long * 0.55]], 0.24);
/** A slit eye that burns under a hard brow. */
const EYE: Pt[] = [[8, 80, 1], [22, 70], [44, 60, 1], [37, 73], [23, 80]], BROW: Pt[] = [[3, 80, 1], [20, 64], [48, 50, 1], [44, 60], [22, 71]];
const both = (one: string) => mirrored(one) + one;

/* ---------- Version 1 ---------- */

const blend = (a: string, b: string, k: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")}`;
/** The more tails are out, the deeper the host sinks into the beast's shadow. */
export function versionOne(p: Paint, ears: string, n: number, seed: number, tails: string): string {
  const sunk = Math.min(0.8, 0.34 + n * 0.12), night = "#170505", shade = (d: string) => `<g class="soft" opacity="${n1(0.55 + n * 0.1)}">${path(d, night)}</g>`;
  const body = figure({ fill: blend("#d8c596", "#3a0f0a", sunk), line: "#1c0a07", glow: p.mid, w: 17, strength: 0.9, inside: {
    neck: shade("M-40 100H40V164H-40z"), head: `<g class="haze">${path(blob([[-60, 40], [0, 50], [60, 40], [52, 84], [0, 92], [-52, 84]]), night, ` opacity=".95"`)}</g>`, torso: `<g class="haze" opacity="${n1(0.6 + n * 0.1)}">${path(blob([[0, 214], [40, 262], [44, 330], [58, 420], [0, 450], [-58, 420], [-44, 330], [-40, 262]]), night)}</g>`,
    arm: shade(blob([[72, 220], [96, 240], [112, 330], [132, 400], [140, 500], [110, 480], [90, 360]])), leg: shade(blob([[-4, 430], [70, 430], [40, 500], [30, 600], [28, 700], [34, 840], [0, 840]])) } });
  const nails = `<g stroke="${LINE}" stroke-width="3" stroke-linejoin="round">${both(path(claws(n ? 34 + n * 3 : 22), n ? "#e9d9c4" : "#c9b394"))}</g>`;
  const face = `<g class="burn">${both(`${path(blob(EYE), "#ff2410")}${path(blob([[17, 77], [25, 71], [37, 65], [32, 72], [24, 77]]), "#ffc98a")}`)}</g>${both(`<ellipse cx="27" cy="72" rx="2.200" ry="7" fill="${night}" transform="rotate(16 27 72)"/>${path(blob(BROW), night)}`)}${n ? maw(24 + n * 2, 104, 11 + n * 3, 8, 7, "#fff3e2", "#1a0304") : ""}`;
  return `${ears ? shroud(p, seed, ears, n, tails) : seep(p)}${nails}${body}${folds("#120605", 0.65)}${face}${headband("#aeb6bf", "#23282c")}`;
}
/** A bright torn rim, darker and clearer inside, that throws off long flames. */
function shroud(p: Paint, seed: number, ears: string, n: number, tails: string): string {
  const r = dice(seed), rise = [...EDGE, [40, 40], [60, 100], [92, 160], [112, 180]].flatMap(([x, y], i): Array<[number, number, number, number]> => [[x! - 8, y! + 20, 12 + r() * 30, (58 + r() * 70) * (1 + n * 0.12)], [-x! + 8, y! + 30 - (i % 3) * 14, -12 - r() * 30, (58 + r() * 70) * (1 + n * 0.12)]]);
  const use = (w: number, c: string, more = "") => `<use href="#nlw-hshape" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${more}/>`, horn = (c: string, w: number, line = c) => `<g fill="${c}" stroke="${line}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="8">${ears}</g>`;
  return `<defs><g id="nlw-hshape">${SHAPE}</g></defs>${use(84, p.mid, ` class="haze" opacity=".8"`)}<g filter="url(#nlw-hboil)"><g class="fuzz">${path(licks(rise), p.mid, ` opacity=".85"`)}${path(licks(rise.filter((_, i) => i % 3 === 0).map(([x, y, a, h]) => [x, y, a, h * 0.6] as const)), p.light)}</g>${tails}${horn(p.light, 30)}${use(42, p.light)}${horn(p.deep, 12, p.mid)}${use(34, p.mid, ` class="soft"`)}${use(20, p.deep, ` class="soft"`)}</g>`;
}
/** Before the first tail the chakra only seeps out and rises. */
function seep(p: Paint): string {
  const r = dice(12), rise = (count: number, out: number, h: number): Array<[number, number, number, number]> => Array.from({ length: count }, (_, i) => { const y = 800 - (i / (count - 1)) * 760, side = i % 2 ? 1 : -1; return [side * ((y > 480 ? 72 : y > 190 ? 126 : 52) + r() * out), y + r() * 40, side * (8 + r() * 22), h * (0.6 + r() * 0.8)]; });
  return `<g class="haze" opacity=".6" fill="${p.mid}" stroke="${p.mid}" stroke-width="100">${SHAPE}</g><g filter="url(#nlw-hboil)"><g class="soft" opacity=".6">${path(licks(rise(30, 74, 210)), p.deep)}${path(licks(rise(34, 50, 160)), p.mid)}</g><g class="soft" opacity=".6">${path(licks(rise(22, 26, 84)), p.light)}</g></g>`;
}
