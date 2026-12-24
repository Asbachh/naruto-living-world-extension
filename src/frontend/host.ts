import { dice, ink, n1, path } from "./draw";
import type { Band } from "../shared/village";
import { plateMark } from "./crest";
import { BODY, large } from "./dummy";
import { licks, lit, outline, puffs } from "./figure";

/** A jinchūriki is the Status page's own body figure, wearing the beast's chakra, until Kurama's eighth tail (bare.ts). This file holds that figure and Version 1. */
export interface Paint { light: string; mid: string; deep: string }
export const LINE = "#120809";
export const mirrored = (inner: string) => `<g transform="scale(-1 1)">${inner}</g>`;

export const NECK = large(BODY.neck), HEAD = large(BODY.head), TORSO = large(BODY.torso), ARM = large(BODY.arm), LEG = large(BODY.leg);
const limbs = `<path d="${ARM}"/><path d="${LEG}"/>`;
/** The whole figure in one piece, for what goes around it. */
export const SHAPE = `<path d="${NECK}"/><path d="${HEAD}"/><path d="${TORSO}"/>${limbs}${mirrored(limbs)}`;
/** Points just outside the right arm and leg, for what boils off them. */
export const EDGE: Array<[number, number]> = [[126, 196], [140, 250], [150, 310], [160, 370], [174, 430], [174, 484], [96, 540], [86, 600], [78, 660], [76, 720], [92, 780]];

export interface Skin { fill: string; line: string; glow: string; w: number; strength: number; inside?: Partial<Record<"head" | "torso" | "arm" | "leg", string>> }
/** The figure in a skin of its own. `inside` is painted on a part and cut off at its edge. */
export function figure({ fill, line, glow, w, strength, inside = {} }: Skin): string {
  const part = (id: string, d: string, inner = "") => `${lit(id, d, fill, inner, glow, w, strength)}${outline([d], line, 6.400)}`;
  return `${part("ne", NECK)}${part("he", HEAD, inside.head)}${part("to", TORSO, inside.torso)}${mirrored(part("al", ARM, inside.arm))}${part("ar", ARM, inside.arm)}${mirrored(part("ll", LEG, inside.leg))}${part("lr", LEG, inside.leg)}`;
}
const thin = (d: string, color: string, opacity: number) => `<path d="${large(d)}" fill="none" stroke="${color}" stroke-width="5.200" stroke-linecap="round" opacity="${opacity}"/>`;
/** The faint folds of the body. */
export const folds = (color: string, opacity: number) => thin(BODY.folds, color, opacity);
/** The plate is left blank until the header says whose village it is. */
export const BLANK: Band = { village: null, struck: false };
/** The forehead protector; null is someone who hasn't earned one. */
export const headband = (fill: string, line: string, band: Band | null) => (band ? `${thin(BODY.strap, line, 0.5)}<path d="${large(BODY.plate)}" fill="${fill}" stroke="${line}" stroke-width="4" stroke-linejoin="round"/>${plateMark(band, 0, 34, 25, line, line)}` : "");

/* ---------- Version 1 ---------- */

export function versionOne(p: Paint, ears: string, seed: number, tails: string, band: Band | null = BLANK): string {
  return `${ears ? shroud(p, seed, SHAPE + ears, tails) : seep(p)}${figure({ fill: "#d8c596", line: "#4d2f16", glow: p.mid, w: 15, strength: 0.6 })}${folds("#6b4d22", 0.5)}${headband("#dfe3e6", "#4b5358", band)}`;
}
/** A bright torn rim, darker and clearer inside. */
function shroud(p: Paint, seed: number, shape: string, tails: string): string {
  const r = dice(seed), at = EDGE.flatMap(([x, y]) => [[x, y], [-x, y + 26]] as const).map(([x, y]) => [x + (r() - 0.5) * 16, y + (r() - 0.5) * 24] as const);
  const use = (w: number, c: string, more = "") => `<use href="#nlw-hshape" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${more}/>`;
  return `<defs><g id="nlw-hshape">${shape}</g></defs>${use(80, p.mid, ` class="haze" opacity=".8"`)}<g filter="url(#nlw-hboil)">${tails}${use(46, p.light)}${use(36, p.mid, ` class="soft"`)}${use(20, p.deep, ` class="soft"`)}</g><g class="soft" opacity=".55">${path(puffs(at, seed, 15), p.light)}</g>${ink(at.filter((_, i) => i % 4 < 2).map(([x, y]) => { const d = 5 + r() * 6; return `M${n1(x * 0.88)} ${n1(y)}a${n1(d)} ${n1(d * 1.200)} 0 1 1 ${n1(d)} ${n1(d)}`; }).join(""), p.light, 2.200, ` opacity=".7"`)}`;
}
/** Before the first tail the chakra only seeps out and rises. */
function seep(p: Paint): string {
  const r = dice(12), rise = (count: number, out: number, h: number): Array<[number, number, number, number]> => Array.from({ length: count }, (_, i) => { const y = 800 - (i / (count - 1)) * 760, side = i % 2 ? 1 : -1; return [side * ((y > 480 ? 72 : y > 190 ? 126 : 52) + r() * out), y + r() * 40, side * (8 + r() * 22), h * (0.6 + r() * 0.8)]; });
  return `<g class="haze" opacity=".6" fill="${p.mid}" stroke="${p.mid}" stroke-width="100">${SHAPE}</g><g filter="url(#nlw-hboil)"><g class="soft" opacity=".6">${path(licks(rise(34, 60, 150)), p.mid)}</g><g class="soft" opacity=".6">${path(licks(rise(22, 26, 84)), p.light)}</g></g>`;
}
