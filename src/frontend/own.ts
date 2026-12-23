import type { BeastArt } from "./beasts";
import { dice, ink, linear, mirror, n1, path, ring } from "./draw";
import { type BeastLook, type PATTERNS, SHAPES } from "../shared/looks";
import type { Titan } from "./titans";

/**
 * Looks for eyes and beasts that aren't canon's. Words in the header choose the
 * colour and shape; whatever they leave open comes from the name, so the same
 * character always gets the same design and two characters rarely share one.
 */

/** A number from a name, for `dice`. */
function seedOf(name: string): number {
  let h = 2166136261;
  for (const c of name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "")) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/* ---------- colour ---------- */

export interface Hue { light: string; mid: string; deep: string; glow: string }
const HUES: Record<string, Hue> = {
  red: { light: "#ff5a45", mid: "#c9161c", deep: "#4f0609", glow: "#e0201c" },
  orange: { light: "#ffb057", mid: "#d9661a", deep: "#5a1f05", glow: "#f07a22" },
  gold: { light: "#ffe58a", mid: "#dc9c1e", deep: "#5f3405", glow: "#f0b42c" },
  green: { light: "#a5f0a0", mid: "#2f9a4c", deep: "#0a3a1c", glow: "#3fd06a" },
  teal: { light: "#a8f5ea", mid: "#1f9c95", deep: "#063c40", glow: "#35d6c8" },
  blue: { light: "#9fd2ff", mid: "#2769d0", deep: "#0a1f56", glow: "#3a8cff" },
  violet: { light: "#dcb8ff", mid: "#7a3fc0", deep: "#260c4a", glow: "#a05cf0" },
  pink: { light: "#ffc4de", mid: "#d44a8a", deep: "#560f35", glow: "#ff6cae" },
  white: { light: "#ffffff", mid: "#b9c0d2", deep: "#434a60", glow: "#cdd6ee" },
  black: { light: "#8d8498", mid: "#3a3344", deep: "#0c0910", glow: "#8a78a8" },
};
/** A full set of tones from one colour. */
export function toned(hex: string): Hue {
  const at = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const to = (goal: number, share: number) => `#${at.map((c) => Math.round(c + (goal - c) * share).toString(16).padStart(2, "0")).join("")}`;
  return { light: to(255, 0.55), mid: hex, deep: to(0, 0.68), glow: to(255, 0.18) };
}
const COLOURS: Array<[RegExp, string]> = [
  [/\b(?:red|crimson|scarlet|ruby|blood|akai)\b|\bkurenai/i, "red"], [/\b(?:orange|amber|copper|bronze)\b/i, "orange"], [/\b(?:gold(?:en)?|yellow)\b/i, "gold"], [/\b(?:green|emerald|jade)\b|\bmidori/i, "green"], [/\b(?:teal|cyan|turquoise)\b/i, "teal"],
  [/\b(?:blue|azure|sapphire|indigo|cobalt)\b/i, "blue"], [/\b(?:violet|purple|amethyst)\b|\bmurasaki/i, "violet"], [/\b(?:pink|rose)\b/i, "pink"], [/\b(?:white|silver|pale|gr[ae]y|ashen)\b|\bshiro/i, "white"], [/\b(?:black|obsidian|dark|kokugan)\b|\bkuro/i, "black"],
];
const HINTS: Array<[RegExp, string]> = [
  [/fire|flame|blaze|inferno|ember|phoenix|lava|magma/i, "orange"], [/sun\b|solar|thunder|lightning|storm|raij[uū]/i, "gold"], [/forest|moss|venom|poison|serpent|snake/i, "green"], [/wind|gale|sky|\bkaze/i, "teal"],
  [/water|ocean|\bsea\b|tide|\bice\b|frost|snow|rain|\bmizu|\byuki/i, "blue"], [/shadow|void|night|dream|curse/i, "violet"], [/blossom|sakura|cherry/i, "pink"], [/moon|lunar|bone|ghost|spirit|star|\btsuki|\bhoshi/i, "white"], [/demon|\boni\b/i, "red"],
];
/** The first colour the text names, or null. */
export const spoken = (text: string): Hue | null => HUES[COLOURS.map(([re, k]) => [text.search(re), k] as const).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0])[0]?.[1] ?? ""] ?? null;
export function hueOf(text: string, name: string): Hue {
  const hint = HINTS.find(([re]) => re.test(text))?.[1];
  const all = Object.values(HUES);
  return spoken(text) ?? (hint ? HUES[hint]! : all[Math.floor(dice(seedOf(name))() * all.length)]!);
}

/* ---------- eyes ---------- */

/** One arm of each pattern, pointing up from the pupil to the rim at 25. */
const ARMS: Array<[RegExp, (k: string, gap: string) => string, (typeof PATTERNS)[number]]> = [
  [/pinwheel|windmill|shuriken|wheel|fan/i, (k) => path("M-9-23C2-22 9-13 6 0L-6 0C-6-6-3-10-2-14-3-18-5-21-9-23z", k), "pinwheel"],
  [/\bstar|\bhoshi|point|spike|thorn|sun\b/i, (k) => path("M0-24.500L5.600-7 0 0-5.600-7z", k), "star"],
  [/petal|flower|lotus|blossom|rose|lily/i, (k, gap) => path("M0-24C8.500-17 8.500-7 0-1-8.500-7-8.500-17 0-24z", k) + path("M0-19.500C4-15 4-10 0-6.500-4-10-4-15 0-19.500z", gap), "petals"],
  [/scythe|sickle|crescent|moon|\btsuki|claw|hook|fang/i, (k) => path("M-2.600 0L-2.800-13C-7-13-11-10-13-5-13.500-15-7-23 5-24 1.500-20 2.800-9 2.600 0z", k), "crescents"],
  [/spiral|swirl|vortex|whirl|wave/i, (k) => path("M-3.200-2C9-3 13-13 2-24.500 19-18 18 2 1.500 3z", k), "spiral"],
  [/diamond|rhomb|crystal|gem/i, (k) => path("M0-24.500L6-16 0-7.500-6-16zM-1.300-9H1.300V0H-1.300z", k), "diamonds"],
  [/trident|snowflake|\bice\b|frost|branch|web/i, (k) => path("M-1.800 0L-1.800-10-7.500-15-6.500-22-1.900-15.500 0-24.500 1.900-15.500 6.500-22 7.500-15 1.800-10 1.800 0z", k), "trident"],
  [/blade|sword|cross|dagger/i, (k) => path("M0-24.500L3-19 2.600-9 7-6.500 6.500-4 2.200-4.500 2.200 0-2.200 0-2.200-4.500-6.500-4-7-6.500-2.600-9-3-19z", k), "blades"],
];
const COUNT: Array<[RegExp, number]> = [[/\b(?:two|2|double|twin)\b/i, 2], [/\b(?:three|3|triple|tri)\b/i, 3], [/\b(?:four|4|quad)\b|\bcross\b/i, 4], [/\b(?:five|5)\b/i, 5], [/\b(?:six|6)\b/i, 6], [/\b(?:seven|7)\b/i, 7], [/\b(?:eight|8)\b/i, 8]];

const spin = (n: number, inner: string, flip = 1, from = 0) => ring(n, `<g transform="scale(${(Math.min(1, 4 / n) * flip).toFixed(2)} 1)">${inner}</g>`, from);
/** A pattern the player picked, with `n` arms. */
export function chosen(name: string, n: number, k: string, gap: string): string {
  const arm = ARMS.find((a) => a[2] === name)?.[1];
  return arm ? spin(n, arm(k, gap)) : "";
}
/** `k` draws the pattern and `gap` shows through it. `eternal` lays a second set of arms over the first. */
export function pattern(name: string, about: string, k: string, gap: string, eternal = false): string {
  const r = dice(seedOf(name));
  const [a, b, c, d, e, f] = [r(), r(), r(), r(), r(), r()];
  const arm = ARMS.find(([re]) => re.test(about))?.[1] ?? ARMS[Math.floor(a! * ARMS.length)]![1];
  const n = COUNT.find(([re]) => re.test(about.replace(/\b\w+[ -]tomoe\b|\b(?:stage|level)\s*\w+/gi, "")))?.[1] ?? [3, 3, 4, 4, 5, 6][Math.floor(b! * 6)]!;
  const flip = f! > 0.5 ? -1 : 1;
  const band = ["", `<circle r="14" fill="none" stroke="${k}" stroke-width="1.500"/>`, `<circle r="18.500" fill="none" stroke="${k}" stroke-width="2.200"/>`, `<circle r="11" fill="none" stroke="${k}" stroke-width="3"/>`][Math.floor(c! * 4)]!;
  const between = ["", ring(n, `<circle cy="-18" r="2.200" fill="${k}"/>`, 180 / n), ring(n, path("M-3.500-25L3.500-25 0-17z", k), 180 / n), ring(n, ink("M0-24L0-9", k, 1.200), 180 / n)][Math.floor(d! * 4)]!;
  const heart = [`<circle r="6" fill="${k}"/><circle r="2.400" fill="${gap}"/>`, `<circle r="5" fill="${k}"/>`, `<circle r="7.500" fill="${k}"/><circle r="4.600" fill="${gap}"/><circle r="2" fill="${k}"/>`][Math.floor(e! * 3)]!;
  return `${band}${between}${spin(n, arm(k, gap), flip)}${eternal ? `${ring(n, path("M0-24.500L3.200-16.500 0-10-3.200-16.500z", k), 180 / n)}<circle r="22" fill="none" stroke="${k}" stroke-width="1.300"/>` : ""}${heart}`;
}

/* ---------- beasts ---------- */

type Form = "fang" | "horn" | "hood" | "wing" | "shroud";
const SHAPED: Record<(typeof SHAPES)[number], Form> = { wolf: "fang", dragon: "horn", serpent: "hood", bird: "wing", shade: "shroud" };
const FORMS: Array<[RegExp, Form]> = [
  [/wol(?:f|ves)|fox|dog|hound|cat\b|lion|tiger|panther|leopard|jaguar|bear\b|weasel|badger|jackal|hyena|wolverine|raij[uū]|[oō]kami|neko|\btora\b/i, "fang"],
  [/dragon|\box\b|bull|\bram\b|goat|deer|stag|\belk\b|\boni\b|demon|kirin|unicorn|boar|rhino|ry[uū]+\b/i, "horn"],
  [/snake|serpent|cobra|viper|python|\beel\b|hydra|orochi|naga|hebi|leviathan|lizard/i, "hood"],
  [/bird|crow|raven|hawk|falcon|eagle|phoenix|\bowl\b|crane|heron|karasu|tengu|suzaku|vulture/i, "wing"],
];

/** A beast nobody has described in full: a shape in chakra, with only its eyes and teeth clear. */
export function ownBeast(name: string, look: BeastLook = {}): { art: BeastArt; body: Titan } {
  const hue = look.hide ? toned(look.hide) : hueOf(name, name);
  const form: Form = look.shape ? SHAPED[look.shape] : FORMS.find(([re]) => re.test(name))?.[1] ?? "shroud";
  const r = dice(seedOf(name));
  const edge = ` stroke="${hue.mid}" stroke-width="1.100" stroke-opacity=".8" stroke-linejoin="round"`;
  const B = "url(#nlw-own-b)", H = "url(#nlw-own-h)", N = "#060406";
  // A ragged mane of chakra; each beast's is its own.
  const mane = Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (1.03 + (0.94 * i) / 16), w = 0.085, long = 1.120 + r() * 0.2, lean = (r() - 0.5) * 0.12; const at = (t: number, k: number) => `${n1(Math.cos(t) * 118 * k)} ${n1(36 + Math.sin(t) * 112 * k)}`; return path(`M${at(a - w, 0.96)}L${at(a + lean, long)}L${at(a + w, 0.96)}z`, B, edge); }).join("");
  const scales = Array.from({ length: 5 }, (_, j) => Array.from({ length: 7 }, (_, i) => `M${20 + i * 13 + (j % 2) * 6} ${-40 + j * 20 + i * 6}q6 9 12 3`).join("")).join("");
  const fur = Array.from({ length: 46 }, () => { const x = 18 + r() * 92, y = -52 + r() * 92 + x * 0.25; return `M${n1(x)} ${n1(y)}q3 5 ${n1(2 + r() * 4)} ${n1(9 + r() * 6)}`; }).join("");
  const torso = `<defs>${linear("nlw-own-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-86" x2="0" y2="60"`, `0 ${hue.mid}`, `.45 ${hue.deep}`, "1 #050305")}${linear("nlw-own-h", `gradientUnits="userSpaceOnUse" x1="0" y1="-90" x2="0" y2="66"`, `0 ${hue.light}`, `.4 ${hue.mid}`, `1 ${hue.deep}`)}</defs>
    ${mane}${mirror(`${path("M0-76C56-76 104-40 118 36L124 110 0 110z", B)}${path("M118 36C108-8 84-40 50-58 82-28 96 20 92 110L124 110z", hue.mid, ` opacity=".28"`)}${ink(form === "horn" || form === "hood" ? scales : fur, form === "shroud" ? hue.deep : hue.mid, 1.100, ` opacity=".6"`)}`)}<ellipse cx="0" cy="36" rx="62" ry="52" fill="#040204" opacity=".6"/>`;
  const jaw = (y: number, wide: number, deep: number) => `${path(`M0 ${y}L${wide} ${y - 8}L${wide - 5} ${y + deep * 0.55}L${wide * 0.45} ${y + deep}L0 ${y + deep + 2}z`, N)}${[0.12, 0.36, 0.6, 0.82].map((u, i) => path(`M${n1(wide * u - 3)} ${n1(y - 8 * u - 0.5)}L${n1(wide * u)} ${n1(y + (i === 2 ? 17 : 9))} ${n1(wide * u + 3.200)} ${n1(y - 8 * u - 1)}z`, "#efe8d8")).join("")}${[0.2, 0.44, 0.66].map((u) => path(`M${n1(wide * u - 2.600)} ${n1(y + deep - u * 8)}L${n1(wide * u + 0.500)} ${n1(y + deep - 11 - u * 7)} ${n1(wide * u + 3)} ${n1(y + deep - 1.500 - u * 9)}z`, "#c9bfae")).join("")}`;
  const brow = path("M4-2L16-10 50-26 46-10 34 2 16 6z", N, ` opacity=".85"`);
  const head = {
    fang: mirror(`${path("M10-46C18-66 28-86 46-104 54-82 54-60 46-34z", H, edge)}${path("M24-50C28-66 36-80 44-90 48-72 47-58 42-42z", N, ` opacity=".7"`)}${path("M0-52L8-46 16-52 26-46 42-38 52-20 66-12 54-4 62 10 48 12 50 28 36 28 24 58 10 68 0 68", H, edge)}${path("M52-20L66-12 54-4 62 10 48 12 50 28 36 28 40 6z", hue.deep, ` opacity=".6"`)}${brow}${path("M0 6L11 10 15 24 0 32z", hue.light, ` opacity=".35"`)}${path("M0 20L9 21 5 28 0 30z", N)}${jaw(36, 30, 24)}${ink("M5-40L4-22M14-42L12-26M24-38L20-26M16 14L26 18M14 22L26 26M34 14L46 18", hue.deep, 1.500)}`),
    horn: mirror(`${path("M18-42C34-56 40-78 34-112 58-94 64-62 46-30z", "#8f8672", ` stroke="#1c1712" stroke-width="1.200"`)}${ink("M27-52L47-42M34-64L53-56M38-78L55-74M38-92L50-92", "#2b241b", 1.500)}${path("M0-54L12-60 20-46 40-36 50-16 68-14 56 0 60 18 46 18 40 42 24 60 0 66", H, edge)}${path("M50-16L68-14 56 0 60 18 46 18 40 42 24 60 32 24z", hue.deep, ` opacity=".6"`)}${brow}${path("M0 2L14 8 20 26 0 32z", hue.light, ` opacity=".28"`)}${path("M7 22L15 18 14 26z", N)}${jaw(38, 33, 22)}${ink("M4-46L4-18M13-48L11-22M24-40L20-24M20 12L30 16M22 20L34 24M44-6L54-6", hue.deep, 1.500)}`),
    hood: mirror(`${path("M0-98C22-100 40-88 52-66 68-54 78-34 76-12 72 14 54 30 38 52 30 64 14 72 0 72", H, edge)}${path("M52-66C68-54 78-34 76-12 72 14 54 30 38 52 30 64 14 72 0 72 26 50 52 14 54-20 54-40 50-56 44-72z", hue.deep, ` opacity=".7"`)}${ink("M12-90C24-88 34-80 42-68M10-80C22-78 32-70 40-58M56-52L68-40M60-36L74-26M61-20L75-12M58-2L70 4M50 16L60 22", hue.deep, 1.800)}
      ${path("M0-62L14-62 30-50 44-36 50-22 44-8 38 6 32 26 22 48 10 60 0 62", H, edge)}${path("M50-22L44-8 38 6 32 26 22 48 10 60 0 62 14 40 28 12 36-8z", hue.deep, ` opacity=".65"`)}${path("M4-6L16-14 48-30 45-14 34-2 16 4z", N)}${path("M0-60L8-52 6-30 0-20z", hue.light, ` opacity=".4"`)}${path("M7 14L13 11 11 19z", N)}
      ${path("M0 24L10 22 30 14 26 36 16 54 0 60z", N)}${path("M0 40L12 38 18 50 10 58 0 60z", hue.deep)}${path("M13 21L22 17 17 47z", "#efe8d8", ` stroke="${N}" stroke-width=".8"`)}${path("M3 23.500L6 23 4.500 31zM7.500 22.700L10.500 22 9 30z", "#c9bfae")}${path("M8 56L11 55 9 44z", "#c9bfae")}${ink("M12-54L18-46 12-38M22-50L28-42 22-34M32-42L37-35 32-28M12-34L17-27M38-20L46-22M34 6L40 2M30 18L35 16", hue.deep, 1.400)}`),
    wing: mirror(`${path("M6-48C10-70 8-92 2-114 22-96 28-72 24-46zM24-44C36-60 44-78 46-98 58-76 54-52 42-32zM42-30C56-38 66-50 74-64 76-44 66-24 52-14z", B, edge)}${path("M0-50C26-52 46-36 50-14 50 4 40 16 26 22 14 28 6 30 0 30", H, edge)}${path("M50-14C50 4 40 16 26 22 14 28 6 30 0 30 20 20 38 4 40-16z", hue.deep, ` opacity=".6"`)}${brow}${path("M0-4C14 0 20 12 18 24 14 42 8 58 0 70z", "#c9b27a", ` stroke="#241a0a" stroke-width="1.200"`)}${path("M18 24C14 42 8 58 0 70L0 36C8 34 14 30 18 24z", "#5f4a24")}${ink("M6 10L10 13M0 30C8 30 14 28 18 24", "#241a0a", 1.500)}${ink("M8-42L12-28M18-42L22-28M30-36L32-24M42 4L50 10M36 12L42 20", hue.deep, 1.500)}`),
    shroud: mirror(`${path("M0-84L8-70 16-92 22-64 38-78 38-52 58-58 50-34 72-30 56-12 74 0 54 8 62 28 44 24 40 48 26 44 14 66 0 60", H, edge)}${path("M0-60C24-58 44-38 46-10 44 20 24 44 0 50z", N, ` opacity=".72"`)}${ink("M8-50C22-46 32-34 36-20M44-40L56-42M50 0L62 2M42 20L52 22", hue.light, 1.300, ` opacity=".5"`)}${jaw(22, 32, 18)}`),
  }[form];
  const eyes = mirror(`${path("M11-2C20-12 32-17 45-19 42-8 33-1 22 0z", hue.light)}${path("M28-14.500L31.500-7.500 28-1.500 25-7z", N)}${path("M9-1C18-14 32-21 49-23L46-17C33-16 21-10 13 0z", N)}`);
  const kind = /fire|flame|blaze|inferno|phoenix/i.test(name) ? "flame" as const : ({ fang: "fur", horn: "leaf", hood: "leaf", wing: "silk", shroud: "flame" } as const)[form];
  return { art: { name, tail: kind, color: hue.mid, dark: hue.deep, tip: hue.light, glow: hue.glow }, body: { torso, head, eyes } };
}
/** Colour of the chakra round the body for an original beast. */
export const glowOf = (name: string, look: BeastLook = {}) => (look.hide ? toned(look.hide) : hueOf(name, name)).glow;
