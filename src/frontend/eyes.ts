import type { EyeKind } from "../shared/powers";
import { ink, linear, path, radial, ring, turn } from "./draw";
import { hueOf, pattern, spoken, type Hue } from "./own";

/**
 * A close-up of both eyes, the way the anime frames them: narrow, half under
 * the lid, the face in shadow and lit by the eyes themselves.
 */
export interface Look { kind: EyeKind | "plain" | "toad" | "snake"; tomoe: number; name?: string; about?: string }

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

const RED = (inner: string, fill = "nlw-red") => `<circle r="25" fill="url(#${fill})"/>${inner}<circle r="25" fill="none" stroke="${INK}" stroke-width="2.600"/>`;
/** An original eye's colour, or a Mangekyō's when the header names one. */
const tint = (l: Look): Hue | null => l.kind === "own" ? hueOf(l.about ?? "", l.name ?? "") : l.kind === "mangekyo" || l.kind === "eternal" ? spoken(l.about ?? "") : null;
function iris(look: Look, name: string, own: string): string {
  const { kind, tomoe, about = "" } = look;
  switch (kind) {
    case "sharingan": return RED(`<circle r="13.600" fill="none" stroke="${INK}" stroke-width="1.100" opacity=".85"/>${tomoe ? ring(tomoe, TOMOE, tomoe === 1 ? 140 : tomoe === 2 ? 50 : 0) : ""}<circle r="4.300" fill="${INK}"/>`);
    case "mangekyo": return RED(mangekyo(name, false, about), tint(look) ? own : undefined);
    case "eternal": return RED(mangekyo(name, true, about), tint(look) ? own : undefined);
    case "byakugan": return `<circle r="28" fill="url(#nlw-pearl)" stroke="#3d3850" stroke-width="1.500"/>${ring(40, ink("M0-17L0-14.400", "#8f89a8", 0.8))}<circle r="6.500" fill="#dcd7ea" stroke="#5c5675" stroke-width="1.200"/>`;
    case "rinnegan": return `${[62, 53, 44, 35.500, 27.500, 20, 13, 7].map((r) => `<circle r="${r}" fill="none" stroke="#1c1630" stroke-width="1.200"/>`).join("")}<circle r="2.800" fill="#120d20"/>${tomoe ? ring(3, `<g transform="translate(0 .600) scale(.95)">${TOMOE}</g>`) + (tomoe > 3 ? ring(3, `<g transform="translate(0 -6.500)">${TOMOE}</g>`, 60) : "") : ""}`;
    case "rinnesharingan": return RED(NINE);
    case "ketsuryugan": return RED(`${[21, 16.500, 12, 7.500].map((r) => `<circle r="${r}" fill="none" stroke="${INK}" stroke-width="1.500"/>`).join("")}<circle r="3.400" fill="${INK}"/>`);
    case "own": {
      const hue = tint(look)!, k = hue.mid === "#3a3344" ? "#d9d0ea" : INK;
      // The card describes these two only as a glow in the iris, with no pattern.
      const plain = /ranmaru|shion|prophe/i.test(about);
      return RED(plain ? `${ring(36, ink("M0-22L0-12", hue.light, 0.9, ` opacity=".6"`))}<circle r="7" fill="${INK}"/>` : tomoe ? `<circle r="13.600" fill="none" stroke="${k}" stroke-width="1.100"/>${ring(tomoe, TOMOE.replaceAll(INK, k))}<circle r="4.300" fill="${k}"/>` : /ripple|rings?\b/i.test(about) ? `${[21, 16, 11, 6.500].map((r) => `<circle r="${r}" fill="none" stroke="${k}" stroke-width="1.300"/>`).join("")}<circle r="2.800" fill="${k}"/>` : pattern(look.name ?? "", about, k, hue.mid), own);
    }
    case "tenseigan": return `<circle r="25" fill="url(#nlw-moon)" stroke="#06263a" stroke-width="2.200"/>${ring(12, path("M0-23L2.200-11 0-6-2.200-11z", "#f4ffff", ` opacity=".85"`))}${ring(12, path("M0-17L1.500-9 0-6-1.500-9z", "#bdf3ff"), 15)}<circle r="6" fill="#0f5f86"/><circle r="3" fill="#042235"/>`;
    case "toad": return `<circle r="24" fill="url(#nlw-gold)" stroke="#2b1503" stroke-width="2.200"/><rect x="-14.500" y="-4" width="29" height="8" rx="2.600" fill="#140a02"/>`;
    case "snake": return `<circle r="24" fill="url(#nlw-gold)" stroke="#1c1203" stroke-width="2.200"/>${path("M0-21C4.400-8 4.400 8 0 21-4.400 8-4.400-8 0-21z", "#0c0702")}`;
    default: return `<circle r="23" fill="url(#nlw-dark)" stroke="#070403" stroke-width="2.200"/><circle r="8" fill="#050303"/>`;
  }
}

const CAST: Record<Look["kind"], string> = { rinnesharingan: "#e0201c", ketsuryugan: "#e0201c", own: "#000", sharingan: "#e0201c", mangekyo: "#e0201c", eternal: "#e0201c", byakugan: "#cfc8ee", rinnegan: "#8d76c9", tenseigan: "#3fc4ff", toad: "#e08a1c", snake: "#8b52b0", plain: "#000" };
const GLOWS = new Set<Look["kind"]>(["sharingan", "mangekyo", "eternal", "tenseigan", "toad", "snake", "rinnesharingan", "ketsuryugan", "own"]);

const OPEN = "M-47-3C-36-13-18-17.500 2-16.500 20-14.500 34 1 45 15 34 20 18 23 2 21-18 19-36 10-47-3z";
const LID = "M-62-13C-47-15-24-27 2-24.500 25-21.500 39-3 50 18L45 15C34 1 20-13 2-14.500-18-16-36-11.500-47-2-52-3-57-6-62-13z";
const BROW = "M-68-36C-44-55-12-52 50-24L56-11C22-31-18-44-68-36z";
const VEINS = ["M-30-22C-46-26-50-38-66-42M-44-6C-58-8-62-20-80-22M-52-13C-62-28-72-28-84-38M-42 6C-56 8-60 20-78 20M-52 12C-60 24-68 28-82 40M-24 21C-34 28-38 40-54 46M-8 26C-12 36-20 40-26 50", "M-60-30C-60-42-56-46-58-56M-68-21C-74-16-78-16-88-14M-66 18C-72 12-80 12-88 8M-62 28C-62 38-68 42-70 52M-38 36C-30 42-32 48-36 54M-14 38C-6 42-4 46-4 52"];

const DEFS = `<defs>${radial("nlw-red", `cx=".5" cy=".68" r=".62"`, "0 #ff4a35", ".45 #d3141a", "1 #5f0508")}${radial("nlw-pearl", `cx=".5" cy=".62" r=".6"`, "0 #fbfaff", ".7 #e2ddef", "1 #b3abc9")}${radial("nlw-moon", `cx=".5" cy=".5" r=".5"`, "0 #e9ffff", ".5 #55d0f5", "1 #0c5f95")}${radial("nlw-gold", `cx=".5" cy=".7" r=".62"`, "0 #ffe27a", ".5 #eba61f", "1 #7a3d06")}${radial("nlw-dark", `cx=".5" cy=".75" r=".6"`, "0 #6b4a36", "1 #150c08")}
  ${linear("nlw-white", `x1="0" y1="0" x2="0" y2="1"`, "0 #8d817d", ".5 #d8cfc8", "1 #efe8e0")}${linear("nlw-violet", `x1="0" y1="0" x2="0" y2="1"`, "0 #5f5288", ".55 #a497cb", "1 #c3b9de")}
  ${linear("nlw-skin", `x1="0" y1="0" x2="0" y2="1"`, "0 #6f5c39", ".4 #c9b585", ".7 #d8c596", "1 #9c8554")}${radial("nlw-vig", `cx=".5" cy=".58" r=".62"`, ".42 #1a1008 0", "1 #1a1008 .62")}<clipPath id="nlw-open"><path d="${OPEN}"/></clipPath></defs>`;

/** `right` is the character's right eye, which is on the viewer's left. */
export function eyePair(right: Look, left: Look, name: string, o: { dim?: boolean; blind?: boolean; pigment?: string; third?: boolean } = {}): string {
  const one = (look: Look, x: number, flip: boolean) => {
    const hue = tint(look), own = `nlw-own-${flip ? "l" : "r"}`;
    const f = flip ? ` transform="scale(-1 1)"` : "";
    const veins = look.kind !== "byakugan" ? "" : VEINS.map((d, i) => `${ink(d, "#6b4d22", i ? 2.800 : 4.600)}${ink(d, "#c4ae7c", i ? 1.900 : 3.600)}${ink(d, "#f3e7c4", i ? 0.5 : 0.9, ` transform="translate(-.4 -.9)" opacity=".7"`)}`).join("");
    return `<g transform="translate(${x} 88) scale(1.26)"><ellipse class="cast" cx="0" cy="12" rx="56" ry="30" fill="${hue?.glow ?? CAST[look.kind]}"/>${hue ? `<defs>${radial(own, `cx=".5" cy=".68" r=".62"`, `0 ${hue.light}`, `.45 ${hue.mid}`, `1 ${hue.deep}`)}</defs>` : ""}<g${f}>
      ${path("M-60-10C-40-32 0-36 30-20 44-10 54 4 58 20 40 2 20-22 0-24-24-26-46-14-60-10z", "#6b4d22", ` opacity=".5"`)}${o.pigment ? path("M-68-15C-42-38 6-40 34-20 46-10 54 4 57 21 40 28 14 31-8 27-34 22-54 6-68-15z", o.pigment) : ""}${veins}
      <path d="${OPEN}" fill="url(#${o.blind ? "nlw-white" : look.kind === "rinnegan" ? "nlw-violet" : "nlw-white"})"/></g>
      <g clip-path="url(#nlw-open)"${f}><g class="${GLOWS.has(look.kind) ? "lit" : ""}"${hue ? ` style="--lit:${hue.glow}"` : ""} transform="translate(1 1.500)${flip ? " scale(-1 1)" : ""} scale(.9)"${o.blind ? ` opacity=".22"` : ""}>${iris(look, name, own)}</g>
        <path d="M-60-20L60-20 60 24 45 15C34 6 20-6 2-8-18-9.500-36-6-47-3z" fill="#050102" opacity=".3"/>${o.blind ? "" : `<ellipse cx="${flip ? 9 : -7}" cy="-4.500" rx="2.600" ry="2" fill="#fff" opacity=".9"/>`}</g>
      <g${f}>${path(LID, INK)}${path("M-50-9L-70-9-51-4zM-44-14L-60-24-37-17z", INK)}${ink("M-46-1C-36 10-18 19.500 2 21.800 14 23 26 21.500 36 18.500", "#1a0b0a", 1.800)}${ink("M-46-25C-26-37 6-36 28-22", "#4a3416", 1.500, ` opacity=".8"`)}${ink("M-14 30C4 35 24 33 40 25", "#4a3416", 1.300, ` opacity=".6"`)}${path(BROW, "#0b0607")}</g></g>`;
  };
  const top = o.third ? -52 : 0, box = `y="${top}" width="340" height="${156 - top}"`;
  // The Rinne Sharingan opens upright in the middle of the brow, with the hair parted round it.
  const third = !o.third ? "" : `<g transform="translate(170 12)"><ellipse class="cast" rx="34" ry="44" fill="#e0201c"/>${path("M0-42C21-22 21 20 0 42-21 20-21-22 0-42z", "#6b4d22", ` opacity=".7"`)}<clipPath id="nlw-brow"><path d="M0-35C16-18 16 17 0 35-16 17-16-18 0-35z"/></clipPath><g clip-path="url(#nlw-brow)"><rect x="-20" y="-40" width="40" height="80" fill="url(#nlw-white)"/><g class="lit" transform="scale(.8)">${RED(NINE)}</g></g>${ink("M0-36C17-18 17 17 0 36-17 17-17-18 0-36z", INK, 3)}</g>`;
  const hair = o.third ? path("M0-52L340-52 340 50 331 92 324 40 312 14 302 48 292 6 266-10 246 14 232-20 212-34 200-10 192-44 150-44 142-8 128-34 110-20 98 14 76-8 50 6 40 48 28 12 16 40 10 92 0 50z", "#070405") : path("M0 0L340 0 340 60 331 96 325 48 312 30 303 58 294 24 262 14 236 40 226 12 196 10 184 62 172 98 169 52 158 16 128 10 112 34 100 10 66 14 48 46 40 20 24 34 13 92 9 50 0 66z", "#070405");
  return `<svg viewBox="0 ${top} 340 ${156 - top}" class="nlw-art nlw-eyes${o.dim ? " dim" : ""}" aria-hidden="true">${DEFS}<rect ${box} fill="url(#nlw-skin)"/>
    ${path("M156 74C163 66 177 66 184 74L190 156 150 156z", "#f0e2ba", ` opacity=".5"`)}${path("M150 60C158 84 154 120 146 156L132 156C146 120 148 90 142 66zM190 60C182 84 186 120 194 156L208 156C194 120 192 90 198 66z", "#6b4d22", ` opacity=".34"`)}
    <g class="look">${one(right, 88, false)}${one(left, 252, true)}${third}</g><rect ${box} fill="url(#nlw-vig)"/>
    ${hair}</svg>`;
}
