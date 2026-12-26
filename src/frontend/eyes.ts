import type { Sketch } from "../shared/sketch";
import { sheetSvg } from "./sketch";
import type { EyeKind } from "../shared/powers";
import { ink, linear, path, radial, ring, turn } from "./draw";
import { alike, covered, type EyeLook, tidyEye } from "../shared/looks";
import { chosen, hueOf, pattern, spoken, toned, type Hue } from "./own";

/**
 * A close-up of both eyes, the way the anime frames them: narrow, half under
 * the lid, the face in shadow and lit by the eyes themselves.
 */
export interface Look {
  kind: EyeKind | "plain";
  tomoe: number;
  name?: string;
  about?: string;
  mix?: EyeKind[];
  /** Changes on top: the mode's own, then the player's. */
  look?: EyeLook;
}

const INK = "#0a0405";
export const TOMOE = `<g transform="translate(0 -13.6)"><circle r="3.5" fill="${INK}"/>${path("M-3.5.2C-4-4.4-.8-7.6 4.6-7.4 1.6-6.2 1.4-4.2 2.4-2.4z", INK)}</g>`;

/** Three rings of three tomoe: the Rinne Sharingan, which is also the Ten-Tails' eye. */
export const NINE = `${[21, 14.500, 8.500].map((r) => `<circle r="${r}" fill="none" stroke="${INK}" stroke-width="1.100"/>`).join("")}${[21, 14.500, 8.500].map((r, i) => ring(3, `<g transform="translate(0 ${-r}) scale(${i === 2 ? 0.5 : 0.62}) translate(0 13.600)">${TOMOE}</g>`, i === 1 ? 60 : 0)).join("")}<circle r="3" fill="${INK}"/>`;

/**
 * Every Mangekyō belongs to one person and stays theirs after a transplant, so
 * "Shisui's" in the header outranks the wearer. An Eternal one keeps its
 * wearer's pattern. These are canon's; anyone else's is drawn by `pattern`.
 */
const CANON = /sasuke|kakashi|obito|tobi\b|itachi|madara|shisui/i;
function mangekyo(wearer: string, eternal: boolean, about = ""): string {
  const giver = eternal ? "" : about.match(CANON)?.[0] ?? about.match(/(\p{Lu}\p{L}+)['’]s\b/u)?.[1] ?? "";
  const name = giver || wearer;
  const dot = `<circle r="3.4" fill="#c8141a"/>`;
  if (/sasuke/i.test(name)) {
    const petals = [0, 60, 120];
    return `<circle r="25" fill="${INK}"/>${petals.map((a) => turn(a, path("M0-24C8.6-12 8.6 12 0 24-8.6 12-8.6-12 0-24z", "url(#nlw-red)"))).join("")}${petals.map((a) => turn(a, ink("M0-24C8.6-12 8.6 12 0 24-8.6 12-8.6-12 0-24z", INK, 1))).join("")}
      ${eternal ? `${ring(3, path("M0 22C3 12 3.500 6 7-2L-7-2C-3.500 6-3 12 0 22z", INK))}<circle r="6" fill="${INK}"/>${dot}` : `<circle r="4.4" fill="${INK}"/>`}`;
  }
  if (/kakashi|obito|tobi\b/i.test(name)) return `<circle r="16.500" fill="none" stroke="${INK}" stroke-width="1.700"/>${ring(3, path("M.5-24.500C-5-18-7.500-10-7 0L7 0C6.500-7 7-11 11-15 6-16 3-19 .5-24.500z", INK))}<circle r="7.500" fill="${INK}"/><circle r="4.400" fill="#c8141a"/>`;
  if (/itachi/i.test(name)) return `${ring(3, path("M4.500-24.400C-6-20-9-9-7.500 2L6.500-3C3.500-10 2-17 4.500-24.400z", INK))}<circle r="7.500" fill="${INK}"/>${dot}`;
  if (/madara/i.test(name)) return `${eternal ? ring(3, path("M-6-25L6-25 5-19-5-19z", INK), 60) : ""}<circle r="15.500" fill="none" stroke="${INK}" stroke-width="3.600"/>${ring(3, `<circle cy="-15" r="6.600" fill="${INK}"/><circle cy="-15" r="3.700" fill="#d0181d"/>`)}<circle r="4.800" fill="${INK}"/>`;
  if (/shisui/i.test(name)) return `${ring(4, path("M4-24.500L-2-16-8-12-6 0 6 0C5-6 3-15 4-24.500z", INK))}<circle r="8" fill="${INK}"/><circle r="5" fill="#c8141a"/><circle r="2" fill="${INK}"/>`;
  return pattern(name.split(" ")[0]!, about, INK, spoken(about)?.mid ?? "#c8141a", eternal);
}

/* An iris is built from parts, so eyes can be blended and a player can change any one part. */

const H = (light: string, mid: string, deep: string, glow: string): Hue => ({ light, mid, deep, glow });
const RED = H("#ff4a35", "#d3141a", "#5f0508", "#e0201c"), GOLD = H("#ffe27a", "#eba61f", "#7a3d06", "#e08a1c"), VIOLET = H("#c3b9de", "#a497cb", "#5f5288", "#8d76c9");
interface Parts {
  hue: Hue;
  /** Rinnegan: the rings run over the whole eye and there is no separate iris. */
  full?: boolean;
  motif?: string;
  rings: number[];
  tomoe: number;
  pupil: string;
  /** The pupil's size when nothing else fills the iris. */
  dot?: number;
  /** Colour for lines on a dark iris. */
  ink?: string;
  lit: boolean;
  /** The player's own drawing on the iris. */
  art?: Sketch;
}
const FILL: Record<number, number[]> = { 0: [], 1: [13.6], 2: [19, 11], 3: [21, 14.5, 8.5], 4: [21, 16.5, 12, 7.5] };

function partsOf(kind: Look["kind"], look: Look, wearer: string): Parts {
  const { tomoe, about = "", name = "" } = look;
  switch (kind) {
    case "sharingan": return { hue: RED, rings: [13.6], tomoe, pupil: "round", dot: 4.3, lit: true };
    case "mangekyo": case "eternal": return { hue: spoken(about) ?? RED, motif: mangekyo(wearer, kind === "eternal", about), rings: [], tomoe: 0, pupil: "", lit: true };
    case "byakugan": return { hue: H("#fbfaff", "#e2ddef", "#b3abc9", "#cfc8ee"), motif: `${ring(40, ink("M0-17L0-14.400", "#8f89a8", 0.8))}<circle r="6.500" fill="#dcd7ea" stroke="#5c5675" stroke-width="1.200"/>`, rings: [], tomoe: 0, pupil: "", lit: false };
    case "rinnegan": return { hue: VIOLET, full: true, rings: [62, 53, 44, 35.5, 27.5, 20, 13, 7], tomoe, pupil: "round", dot: 2.8, lit: false };
    case "rinnesharingan": return { hue: RED, rings: FILL[3]!, tomoe: 9, pupil: "round", dot: 3, lit: true };
    case "ketsuryugan": return { hue: RED, rings: FILL[4]!, tomoe: 0, pupil: "round", dot: 3.4, lit: true };
    case "tenseigan": return { hue: H("#e9ffff", "#55d0f5", "#0c5f95", "#3fc4ff"), motif: `${ring(12, path("M0-23L2.200-11 0-6-2.200-11z", "#f4ffff", ` opacity=".85"`))}${ring(12, path("M0-17L1.500-9 0-6-1.500-9z", "#bdf3ff"), 15)}<circle r="6" fill="#0f5f86"/><circle r="3" fill="#042235"/>`, rings: [], tomoe: 0, pupil: "", lit: true };
    case "toad": return { hue: GOLD, rings: [], tomoe: 0, pupil: "bar", lit: true };
    case "snake": return { hue: GOLD, rings: [], tomoe: 0, pupil: "slit", lit: true };
    case "sixpaths": return { hue: GOLD, rings: [], tomoe: 0, pupil: "cross", lit: true };
    case "own": {
      const hue = hueOf(about, name), dark = hue.mid === "#3a3344" ? "#d9d0ea" : undefined;
      // The card describes these two only as a glow in the iris, with no pattern.
      if (/ranmaru|shion|prophe/i.test(about)) return { hue, motif: ring(36, ink("M0-22L0-12", hue.light, 0.9, ` opacity=".6"`)), rings: [], tomoe: 0, pupil: "round", dot: 7, lit: true };
      if (tomoe) return { hue, rings: [13.6], tomoe, pupil: "round", dot: 4.3, ink: dark, lit: true };
      if (/ripple|rings?\b/i.test(about)) return { hue, rings: FILL[4]!, tomoe: 0, pupil: "round", dot: 2.8, ink: dark, lit: true };
      return { hue, motif: pattern(name, about, INK, hue.mid), rings: [], tomoe: 0, pupil: "", ink: dark, lit: true };
    }
    case "mix": return blend(look.mix ?? [], look, wearer);
    default: return { hue: H("#6b4a36", "#40291d", "#150c08", "#000000"), rings: [], tomoe: 0, pupil: "round", dot: 8, lit: false };
  }
}
/** One eye out of several: the first gives the colour, each adds what it is known for. */
function blend(kinds: EyeKind[], look: Look, wearer: string): Parts {
  const all = kinds.filter((k) => k !== "mix").map((k) => ({ k, p: partsOf(k, look, wearer) }));
  if (!all.length) return partsOf("plain", look, wearer);
  const first = all[0]!.p;
  const has = (...k: EyeKind[]) => all.some((x) => k.includes(x.k));
  const motif = all.find((x) => x.p.motif && x.k !== "byakugan")?.p.motif ?? first.motif;
  const sage = (["sixpaths", "toad", "snake"] as const).find((k) => has(k));
  return {
    ...first, motif,
    rings: first.full ? first.rings : has("rinnegan", "rinnesharingan", "ketsuryugan") ? FILL[motif ? 2 : 3]! : motif ? [] : has("sharingan") ? FILL[1]! : first.rings,
    tomoe: has("rinnesharingan") ? 9 : has("sharingan") ? look.tomoe || (has("rinnegan") ? 6 : 3) : first.tomoe,
    pupil: sage ? partsOf(sage, look, wearer).pupil : motif ? "" : "round", dot: sage ? undefined : first.dot ?? 3.4, lit: all.some((x) => x.p.lit),
  };
}
/** Up to three tomoe sit on a ring; more go on rings further out. */
function tomoeOn(n: number, full: boolean, crowded: boolean): string {
  if (!n) return "";
  if (n <= 3 && !crowded) return ring(n, TOMOE, n === 1 ? 140 : n === 2 ? 50 : 0);
  if (full && n <= 6) return ring(Math.min(3, n), `<g transform="translate(0 .600) scale(.95)">${TOMOE}</g>`) + (n > 3 ? ring(n - 3, `<g transform="translate(0 -6.500)">${TOMOE}</g>`, 60) : "");
  const rows = Math.ceil(n / 3), at = n <= 3 ? [20] : rows === 2 ? [12, 20.5] : [...FILL[3]!].reverse();
  return at.map((r, i) => ring(Math.min(3, n - i * 3), `<g transform="translate(0 ${-r}) scale(${r < 10 ? 0.5 : 0.62}) translate(0 13.600)">${TOMOE}</g>`, i % 2 ? 60 : 0)).join("");
}
function pupilOf(kind: string, dot: number, busy: boolean, hue: Hue, clear: boolean): string {
  const halo = hue.light;
  if (!kind || kind === "none") return "";
  if (kind === "round") return `<circle r="${dot}" fill="${INK}"/>`;
  const slit = "M0-20C4.600-8 4.600 8 0 20-4.600 8-4.600-8 0-20z", bar = "M-15-4Q0-5.500 15-4Q17 0 15 4Q0 5.500-15 4Q-17 0-15-4z";
  const d = kind === "slit" ? slit : kind === "bar" ? bar : slit + bar;
  // Over a pattern the pupil shrinks and gets a bright edge, or it would be lost in the lines.
  return `${clear ? `<circle r="12.500" fill="${hue.mid}" stroke="${INK}" stroke-width="1.200"/>` : ""}<g transform="scale(${clear ? 0.5 : busy ? 0.45 : 1})">${busy ? path(d, halo, ` stroke="${halo}" stroke-width="5" stroke-linejoin="round"`) : ""}${path(d, INK)}</g>`;
}
const SHAPED = new Set(["slit", "bar", "cross"]);
const dark = (hex: string) => [0.3, 0.59, 0.11].reduce((sum, w, i) => sum + w * parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16), 0) < 62;
/** The eyes a drawing is made of: the player's pick, or the header's. An original eye with tomoe has those in place of a pattern. */
export const baseOf = (look: Look): readonly string[] => look.look?.mix ?? (look.kind === "mix" ? look.mix ?? [] : look.kind === "own" && look.tomoe ? ["tomoe"] : [look.kind]);
/** The parts to draw, after the player's changes. */
function resolve(look: Look, wearer: string): Parts {
  const l = tidyEye(baseOf(look), look.look ?? {});
  const p = { ...(l.mix?.length ? blend(l.mix, look, wearer) : partsOf(look.kind, look, wearer)) };
  const was = p.hue;
  if (l.iris) Object.assign(p, { hue: toned(l.iris), lit: true });
  if (l.pattern) Object.assign(p, { motif: l.pattern === "none" ? "" : chosen(l.pattern, l.points ?? 3, INK, p.hue.mid), pupil: p.pupil || "round", dot: p.pupil ? p.dot : 5 });
  else if (l.iris && p.motif) p.motif = p.motif.replace(/#(?:c8141a|d0181d)/g, p.hue.mid).replaceAll("url(#nlw-red)", p.hue.mid).replaceAll(was.mid, p.hue.mid);
  if (l.pattern && l.pattern !== "none") Object.assign(p, { rings: [], tomoe: 0 });
  if (l.rings !== undefined) p.rings = p.full && l.rings ? Array.from({ length: l.rings * 2 }, (_, i) => 7 + (i * 55) / (l.rings! * 2 - 1)) : FILL[l.rings]!;
  if (l.tomoe !== undefined) p.tomoe = l.tomoe;
  if (l.pupil) Object.assign(p, { pupil: l.pupil, dot: p.pupil === "round" ? p.dot : p.rings.length > 1 ? 3 : 6 });
  // Black lines on a nearly black iris would vanish.
  if (l.ink && !alike(l.ink, p.hue.mid)) p.ink = l.ink;
  else if (l.iris && dark(l.iris)) p.ink = "#d9d0ea";
  if (l.art) p.art = l.art;
  // A sheet of its own colour clears the iris for the drawing.
  if (covered(l)) Object.assign(p, { hue: toned(l.art!.bg ?? p.hue.mid), full: false, motif: "", rings: [], tomoe: 0, pupil: "", ink: undefined, lit: true });
  return p;
}
/** A small round picture of one eye, for choosing from a list. */
export function thumb(look: EyeLook, wearer: string, id: string): string {
  const p = resolve({ kind: "plain", tomoe: 0, look }, wearer), h = p.hue;
  // Sasuke's pattern is painted with the red from the big drawing.
  const inner = iris(p, id).replaceAll("url(#nlw-red)", `url(#${id})`);
  return `<svg viewBox="-27 -27 54 54" aria-hidden="true"><defs>${radial(id, `cx=".5" cy=".68" r=".62"`, `0 ${h.light}`, `.45 ${h.mid}`, `1 ${h.deep}`)}<clipPath id="${id}-c"><circle r="26"/></clipPath></defs><g clip-path="url(#${id}-c)">${p.full ? `<circle r="26" fill="url(#${id})"/>` : ""}${inner}</g>${p.full ? `<circle r="25.500" fill="none" stroke="${INK}" stroke-width="1.600"/>` : ""}</svg>`;
}
/** The colours an eye is drawn in now. */
export function shadesOf(look: Look, wearer: string) {
  const p = resolve(look, wearer);
  return { iris: p.hue.mid, lost: look.look?.ink && !covered(look.look) && alike(look.look.ink, p.hue.mid) ? "1" : "", ink: p.ink ?? INK, white: look.look?.white ?? "#d8cfc8", skin: look.look?.skin ?? "#6b4d22" };
}
function iris(p: Parts, id: string): string {
  const busy = !!p.motif || p.tomoe > 0 || p.rings.length > 0;
  // A slit, bar or cross is as long as the innermost rings are wide, so those make room for it.
  const rings = SHAPED.has(p.pupil) ? p.rings.filter((r) => r > 10.9) : p.rings;
  const lines = `${p.motif ?? ""}${rings.map((r) => `<circle r="${r}" fill="none" stroke="${INK}" stroke-width="1.200"/>`).join("")}${tomoeOn(p.tomoe, !!p.full, !!p.motif || (p.rings.length > 1 && !p.full))}${pupilOf(p.pupil, p.dot ?? 8, busy, p.hue, !!p.motif)}`;
  const drawn = p.ink ? lines.replaceAll(INK, p.ink) : lines;
  // The sheet is 60 wide round the pupil; the rim cuts it off, unless the rings run over the whole eye.
  const own = p.art ? `<g clip-path="url(#${id}-i)"><g transform="translate(-30 -30)">${sheetSvg({ ...p.art, bg: undefined }, `${id}-k`, 0, 0, 60, 60)}</g></g>` : "";
  const cut = own ? `<clipPath id="${id}-i"><circle r="${p.full ? 60 : 25}"/></clipPath>` : "";
  return p.full ? `${drawn}${cut}${own}` : `${cut}<circle r="25" fill="url(#${id})"/>${drawn}${own}<circle r="25" fill="none" stroke="${INK}" stroke-width="2.400"/>`;
}
/** One iris alone on a square sheet, for drawing on. `bare` leaves out what the player has drawn. */
export function irisSheet(look: Look, wearer: string, id: string, bare: boolean): string {
  const p = resolve(look, wearer);
  if (bare) delete p.art;
  return `<svg viewBox="-30 -30 60 60" class="nlw-iris" aria-hidden="true"><defs>${radial("nlw-red", `cx=".5" cy=".68" r=".62"`, "0 #ff4a35", ".45 #d3141a", "1 #5f0508")}${radial(id, `cx=".5" cy=".68" r=".62"`, `0 ${p.hue.light}`, `.45 ${p.hue.mid}`, `1 ${p.hue.deep}`)}</defs>${p.full ? `<circle r="30" fill="url(#${id})"/>` : ""}${iris(p, id)}</svg>`;
}

const OPEN = "M-47-3C-36-13-18-17.500 2-16.500 20-14.500 34 1 45 15 34 20 18 23 2 21-18 19-36 10-47-3z";
const LID = "M-62-13C-47-15-24-27 2-24.500 25-21.500 39-3 50 18L45 15C34 1 20-13 2-14.500-18-16-36-11.500-47-2-52-3-57-6-62-13z";
const BROW = "M-68-36C-44-55-12-52 50-24L56-11C22-31-18-44-68-36z";
const VEINS = ["M-30-22C-46-26-50-38-66-42M-44-6C-58-8-62-20-80-22M-52-13C-62-28-72-28-84-38M-42 6C-56 8-60 20-78 20M-52 12C-60 24-68 28-82 40M-24 21C-34 28-38 40-54 46M-8 26C-12 36-20 40-26 50", "M-60-30C-60-42-56-46-58-56M-68-21C-74-16-78-16-88-14M-66 18C-72 12-80 12-88 8M-62 28C-62 38-68 42-70 52M-38 36C-30 42-32 48-36 54M-14 38C-6 42-4 46-4 52"];

const DEFS = `<defs>${radial("nlw-red", `cx=".5" cy=".68" r=".62"`, "0 #ff4a35", ".45 #d3141a", "1 #5f0508")}
  ${linear("nlw-white", `x1="0" y1="0" x2="0" y2="1"`, "0 #8d817d", ".5 #d8cfc8", "1 #efe8e0")}
  ${linear("nlw-skin", `x1="0" y1="0" x2="0" y2="1"`, "0 #6f5c39", ".4 #c9b585", ".7 #d8c596", "1 #9c8554")}${radial("nlw-vig", `cx=".5" cy=".58" r=".62"`, ".42 #1a1008 0", "1 #1a1008 .62")}<clipPath id="nlw-open"><path d="${OPEN}"/></clipPath></defs>`;

/** `right` is the character's right eye, which is on the viewer's left. `brow` is a third eye. */
export function eyePair(right: Look, left: Look, name: string, o: { dim?: boolean; blind?: boolean; brow?: Look; id?: string } = {}): string {
  const paints = (p: Parts, id: string, white?: string) => {
    const w = white ? toned(white) : p.full ? p.hue : null;
    return `<defs>${radial(id, `cx=".5" cy=".68" r=".62"`, `0 ${p.hue.light}`, `.45 ${p.hue.mid}`, `1 ${p.hue.deep}`)}${w ? linear(`${id}-w`, `x1="0" y1="0" x2="0" y2="1"`, `0 ${w.deep}`, `.55 ${w.mid}`, `1 ${white ? w.mid : w.light}`) : ""}</defs>`;
  };
  const one = (look: Look, x: number, flip: boolean) => {
    const p = resolve(look, name), id = `nlw-${o.id ?? "iris"}-${flip ? "l" : "r"}`, white = look.look?.white, skin = look.look?.skin;
    const f = flip ? ` transform="scale(-1 1)"` : "";
    const veins = look.kind !== "byakugan" ? "" : VEINS.map((d, i) => `${ink(d, "#6b4d22", i ? 2.800 : 4.600)}${ink(d, "#c4ae7c", i ? 1.900 : 3.600)}${ink(d, "#f3e7c4", i ? 0.5 : 0.9, ` transform="translate(-.4 -.9)" opacity=".7"`)}`).join("");
    return `<g transform="translate(${x} 88) scale(1.26)">${paints(p, id, white)}<ellipse class="cast" cx="0" cy="12" rx="56" ry="30" fill="${p.hue.glow}"/><g${f}>
      ${path("M-60-10C-40-32 0-36 30-20 44-10 54 4 58 20 40 2 20-22 0-24-24-26-46-14-60-10z", "#6b4d22", ` opacity=".5"`)}${skin ? path("M-68-15C-42-38 6-40 34-20 46-10 54 4 57 21 40 28 14 31-8 27-34 22-54 6-68-15z", skin) : ""}${veins}
      <path d="${OPEN}" fill="url(#${!o.blind && (white || p.full) ? `${id}-w` : "nlw-white"})"/></g>
      <g clip-path="url(#nlw-open)"${f}><g class="${p.lit ? "lit" : ""}" style="--lit:${p.hue.glow}" transform="translate(1 1.500)${flip ? " scale(-1 1)" : ""} scale(.9)"${o.blind ? ` opacity=".22"` : ""}>${iris(p, id)}</g>
        <path d="M-60-20L60-20 60 24 45 15C34 6 20-6 2-8-18-9.500-36-6-47-3z" fill="#050102" opacity=".3"/>${o.blind ? "" : `<ellipse cx="${flip ? 9 : -7}" cy="-4.500" rx="2.600" ry="2" fill="#fff" opacity=".9"/>`}</g>
      <g${f}>${path(LID, INK)}${path("M-50-9L-70-9-51-4zM-44-14L-60-24-37-17z", INK)}${ink("M-46-1C-36 10-18 19.500 2 21.800 14 23 26 21.500 36 18.500", "#1a0b0a", 1.800)}${ink("M-46-25C-26-37 6-36 28-22", "#4a3416", 1.500, ` opacity=".8"`)}${ink("M-14 30C4 35 24 33 40 25", "#4a3416", 1.300, ` opacity=".6"`)}${path(BROW, "#0b0607")}</g></g>`;
  };
  const top = o.brow ? -52 : 0, box = `y="${top}" width="340" height="${156 - top}"`;
  // A third eye opens upright in the middle of the brow, with the hair parted round it.
  let third = "";
  if (o.brow) {
    const p = resolve(o.brow, name), id = `nlw-${o.id ?? "iris"}-b`, { white, skin } = o.brow.look ?? {};
    third = `<g transform="translate(170 12)">${paints(p, id, white)}<ellipse class="cast" rx="34" ry="44" fill="${p.hue.glow}"/>${path("M0-42C21-22 21 20 0 42-21 20-21-22 0-42z", skin ?? "#6b4d22", skin ? "" : ` opacity=".7"`)}<clipPath id="nlw-brow"><path d="M0-35C16-18 16 17 0 35-16 17-16-18 0-35z"/></clipPath><g clip-path="url(#nlw-brow)"><rect x="-20" y="-40" width="40" height="80" fill="url(#${white || p.full ? `${id}-w` : "nlw-white"})"/><g class="${p.lit ? "lit" : ""}" style="--lit:${p.hue.glow}" transform="scale(.8)">${iris(p, id)}</g></g>${ink("M0-36C17-18 17 17 0 36-17 17-17-18 0-36z", INK, 3)}</g>`;
  }
  const hair = o.brow ? path("M0-52L340-52 340 50 331 92 324 40 312 14 302 48 292 6 266-10 246 14 232-20 212-34 200-10 192-44 150-44 142-8 128-34 110-20 98 14 76-8 50 6 40 48 28 12 16 40 10 92 0 50z", "#070405") : path("M0 0L340 0 340 60 331 96 325 48 312 30 303 58 294 24 262 14 236 40 226 12 196 10 184 62 172 98 169 52 158 16 128 10 112 34 100 10 66 14 48 46 40 20 24 34 13 92 9 50 0 66z", "#070405");
  return `<svg viewBox="0 ${top} 340 ${156 - top}" class="nlw-art nlw-eyes${o.dim ? " dim" : ""}" aria-hidden="true">${DEFS}<rect ${box} fill="url(#nlw-skin)"/>
    ${path("M156 74C163 66 177 66 184 74L190 156 150 156z", "#f0e2ba", ` opacity=".5"`)}${path("M150 60C158 84 154 120 146 156L132 156C146 120 148 90 142 66zM190 60C182 84 186 120 194 156L208 156C194 120 192 90 198 66z", "#6b4d22", ` opacity=".34"`)}
    <g class="look">${one(right, 88, false)}${one(left, 252, true)}${third}</g><rect ${box} fill="url(#nlw-vig)"/>
    ${hair}</svg>`;
}
