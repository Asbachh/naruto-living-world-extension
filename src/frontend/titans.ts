import { dice, ink, linear, mirror, n1, path, radial } from "./draw";
import { NINE } from "./eyes";

/** The ten beasts as whole figures, posed as the anime shows them: torso, then head, then glowing eyes. */
export interface Titan { torso: string; head: string; eyes: string; front?: string }
type P = [number, number];

/** Many short hairs or scratches in one path. `at` gives a start, a direction in degrees and a length. */
function hairs(seed: number, count: number, at: (r: () => number) => [number, number, number, number]): string {
  const r = dice(seed);
  return Array.from({ length: count }, () => {
    const [x, y, deg, len] = at(r), a = (deg * Math.PI) / 180;
    return `M${n1(x)} ${n1(y)}q${n1(Math.cos(a - 0.3) * len * 0.5)} ${n1(Math.sin(a - 0.3) * len * 0.5)} ${n1(Math.cos(a) * len)} ${n1(Math.sin(a) * len)}`;
  }).join("");
}
/** Specks of grit, pores or spray: zero-length strokes with round ends. */
const specks = (seed: number, count: number, at: (r: () => number) => P) => { const r = dice(seed); return Array.from({ length: count }, () => { const [x, y] = at(r); return `M${n1(x)} ${n1(y)}h.1`; }).join(""); };
/** A point on a dome-shaped back, `lo` to `hi` of the way out from its middle. */
const onDome = (r: () => number, rx: number, ry: number, cy: number, lo: number, hi: number): P => { const a = Math.PI * (1.02 + r() * 0.96), d = lo + r() * (hi - lo); return [Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d]; };
/** A point part-way along a line of points. */
function along(line: P[], u: number): P {
  const k = Math.min(line.length - 1.001, Math.max(0, u * (line.length - 1)));
  const i = Math.floor(k), f = k - i, a = line[i]!, b = line[i + 1]!;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

/** Teeth from a list of "x y, tip x y, x y" triangles. */
const teeth = (list: string, color: string) => list.split(";").map((t) => path(`M${t}z`, color)).join("");

/* ---------- Shukaku ---------- */

const NAVY = "#26305e";
/** Curse marks: wavy lines that flow down the hide, each with a fork. */
function veins(seed: number): string {
  const r = dice(seed);
  let out = "";
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 8 + ring * 3; i++) {
    const t = Math.PI * (1.03 + (0.94 * (i + r() * 0.6)) / (8 + ring * 3)), d = 0.5 + ring * 0.16 + r() * 0.06;
    const x = Math.cos(t) * 124 * d, y = 36 + Math.sin(t) * 122 * d, a = t + Math.PI + (r() - 0.5) * 0.9, l = 17 + r() * 10, k = (i % 2 ? 1 : -1) * 1.500;
    const at = (f: number, side: number) => `${n1(x + Math.cos(a) * l * f - Math.sin(a) * side * k)} ${n1(y + Math.sin(a) * l * f + Math.cos(a) * side * k)}`;
    out += path(`M${at(0, 0)}Q${at(0.3, 6)} ${at(0.6, 0.5)}Q${at(0.8, -3)} ${at(1.3, 2)}Q${at(0.85, 0.5)} ${at(0.68, 2.6)}Q${at(0.75, 6)} ${at(0.55, 10)}Q${at(0.62, 5)} ${at(0.5, 3.4)}Q${at(0.25, 8.500)} ${at(0, 0)}z`, NAVY);
  }
  return out;
}
const SHUKAKU: Titan = {
  torso: `<defs>${linear("nlw-sand-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-88" x2="0" y2="70"`, "0 #b59c74", ".45 #7d6747", "1 #1c140c")}</defs>${mirror(path("M0-84C48-86 88-66 106-28 124-8 134 30 140 110L0 110z", "url(#nlw-sand-b)"))}
    ${mirror(`${path("M106-28C124-8 134 30 140 110L96 110C104 60 104 14 92-14z", "#3a2c1c", ` opacity=".55"`)}${ink("M96-10C106 20 104 60 98 100M60 30C76 34 88 30 96 18", "#33261a", 1.800, ` opacity=".8"`)}${ink("M8-84C50-84 86-64 104-28", "#e3cfa4", 1.400, ` opacity=".55"`)}`)}
    ${veins(4)}<ellipse cx="0" cy="26" rx="58" ry="62" fill="#120c07" opacity=".55"/>
    ${ink(specks(11, 150, (r) => onDome(r, 128, 118, 34, 0.5, 0.97)), "#3a2c1c", 1.400, ` opacity=".6"`)}${ink(specks(12, 70, (r) => onDome(r, 128, 118, 32, 0.5, 0.95)), "#f0dcae", 1.100, ` opacity=".5"`)}
    ${mirror(`${ink("M70-54C84-46 94-34 100-20M78-34C88-28 94-18 96-8M64 6C74 12 86 12 94 6M66 18C76 24 86 24 93 18", "#33261a", 1.300, ` opacity=".7"`)}`)}`,
  head: `<defs>${linear("nlw-sand-h", `gradientUnits="userSpaceOnUse" x1="0" y1="-50" x2="0" y2="70"`, "0 #dcc498", ".55 #b89d72", "1 #5a4630")}</defs>
    ${mirror(`${path("M22-38L64-66C64-46 58-32 46-18z", "#c2a87c")}${path("M30-38L64-66C62-48 57-36 47-24 42-32 37-36 30-38z", NAVY)}${path("M0-48C14-50 32-46 42-32 50-20 52-6 54 8 56 30 46 50 30 62 18 70 6 72 0 72z", "url(#nlw-sand-h)")}
      ${path("M50 6L58 24 50 28 54 42 43 44 42 58 30 58 26 70 16 64 10 74 0 70 0 34 34 20z", "#4b3a27")}${ink("M10 52L8 66M20 48L20 60M30 42L32 54M39 34L42 46", "#241910", 2)}
      ${path("M0 40L6 52 12 39 18 50 24 37 30 47 36 30 42 36 42 20 0 20z", "#0d0705")}${path("M0 8C10 4 26 4 36 12 42 18 40 26 36 32L31 42 25 32 18 45 12 34 6 47 0 35z", "#e2cda2")}${path("M20 12C30 12 38 16 38 24L36 32 31 42 25 32 22 38C28 28 28 18 20 12z", "#a08660")}
      ${path("M41 16L49 40 52 10zM35 26L40 44 44 22z", "#d9c396")}${path("M0 20L9 19C11 24 6 29 0 30z", "#0d0908")}
      ${path("M0 0C8 3 14 1 20-5 28-12 38-16 44-36 45-20 52-10 50 4 49 14 47 20 45 24 42 13 35 6 26 6 16 6 8 10 0 8z", "#11142a")}${ink("M2-8C8-2 16-6 22-12M4 12L10 14M5-16L6-8", "#7d6747", 1.500)}
      ${ink("M12-14C10-26 20-36 27-31 31-25 23-20 21-26M34-38C38-32 36-26 32-22M4-46C2-38 8-34 6-26M46-14C52-10 52-4 56 0", NAVY, 3)}`)}
    ${ink(specks(13, 60, (r) => [(r() - 0.5) * 84, -44 + r() * 40]), "#6b5534", 1.200, ` opacity=".6"`)}${mirror(`${ink("M10-6C14-10 20-12 26-18M14 2C20-2 26-8 32-14M34-28L42-24M26 9L34 13M8 9L12 11M22 18L29 20", "#6b5534", 1.300, ` opacity=".85"`)}${path("M52-4Q58 0 56 8 62 6 64 12 58 14 54 20 56 10 52-4z", NAVY)}${path("M36-40L58-58 50-38z", "#46549a", ` opacity=".6"`)}${ink("M34 24L38 34M44 24L46 34M4 54L3 70M15 54L13 66M25 50L24 62M34 44L36 56M46 34L48 44", "#1b130b", 1.600)}${ink("M5 30L6 40M15 32L15 40M25 32L26 38", "#a08660", 1.300)}`)}${ink("M-4 21.500L4 21.500", "#8a8078", 1.200)}`,
  eyes: mirror(`<circle cx="31" cy="-3" r="3.900" fill="#ffd23c"/><circle cx="31" cy="-3" r="1.200" fill="#120a02"/>`),
  front: `<g class="mist">${path("M-210 62C-120 34-90 58-50 50-10 42 30 62 70 50 110 40 140 56 210 44V100H-210z", "#c7a56a", ` opacity=".5"`)}</g>${ink(specks(14, 90, (r) => [(r() - 0.5) * 330, 30 + r() * 36]), "#e8c98c", 1.500, ` opacity=".6"`)}`,
};

/* ---------- Matatabi ---------- */

const NIGHT = "#04060f";
const swirl = (x: number, y: number, k: number, turnBy = 0) => `<g transform="translate(${x} ${y}) rotate(${turnBy}) scale(${k})">${path("M-2 26C-16 18-18-6-2-14 12-20 22-6 14 4 8 10-2 6 0-2 6 4 10-2 6-6 0-10-10-4-8 8-7 16-2 20 4 24z", NIGHT)}</g>`;
/** Loose tongues of flame, each leaning its own way. */
const licks = (list: Array<[number, number, number, number]>, fill: string, more = "") => list.map(([x, y, k, deg]) => `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${k})">${path("M-3 12C-7 2-3-6-1-14 0-22-4-28 2-42 1-30 7-24 5-14 4-8 7-6 9-14 11-4 6 6 3 12z", fill, more)}</g>`).join("");
const MATATABI: Titan = {
  torso: `<defs>${linear("nlw-cat-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-90" x2="0" y2="80"`, "0 #3f98f0", ".4 #1c5cc4", "1 #040a22")}${radial("nlw-cat-p", `cx=".5" cy=".5" r=".5"`, "0 #8fd4ff .7", "1 #8fd4ff 0")}</defs>
    ${mirror(`${path("M0-72L10-88 18-74 34-86 38-70 56-76 58-58 78-66 76-46 96-46 90-28 112-22 102-6 122 6 108 18 126 34 112 44 126 62 116 72 128 110L76 110C80 70 72 44 58 30L0 40z", "url(#nlw-cat-b)")}<ellipse cx="74" cy="-22" rx="30" ry="22" fill="url(#nlw-cat-p)"/><ellipse cx="102" cy="42" rx="18" ry="28" fill="url(#nlw-cat-p)"/><ellipse cx="22" cy="-62" rx="26" ry="14" fill="url(#nlw-cat-p)"/>
      ${swirl(70, -28, 0.9, 10)}${swirl(100, 26, 0.75, -20)}${swirl(34, -58, 0.6, 40)}${path("M0-70L6-54 0-34zM50-62L48-44 58-50zM88-40L84-24 94-28zM112 40L98 58 110 56zM92 62L84 92 96 80z", NIGHT)}`)}
    <ellipse cx="0" cy="40" rx="66" ry="54" fill="#02030a" opacity=".7"/>
    ${mirror(`${licks([[30, -84, 0.9, 6], [64, -74, 1, 20], [88, -50, 1.100, 36], [106, -24, 1, 50], [120, 10, 1.100, 64], [126, 42, 0.9, 70], [50, -62, 0.7, 12]], "#7fd0ff", ` opacity=".75"`)}
      ${path("M60-46Q74-44 78-32 70-40 60-46zM96-14Q108-6 106 8 102-4 96-14zM82 12Q92 20 88 34 84 22 82 12zM108 60Q116 70 112 84 108 72 108 60zM22-66Q30-58 28-48 24-58 22-66z", NIGHT)}${ink("M84-40C92-34 98-24 100-14M112 20C116 30 116 40 114 48M46-66C54-62 60-56 64-48", "#a9e4ff", 1.300, ` opacity=".7"`)}`)}`,
  head: `<defs>${linear("nlw-cat-h", `gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="86"`, "0 #2e86ea", ".5 #58b0ff", "1 #1746a0")}</defs>
    ${mirror(`${path("M0-42L8-56 14-43 24-50 44-94 52-52 58-30 80-38 68-16 88-12 70 2 80 14 60 16 62 30 48 28C44 44 36 60 28 74 20 84 8 88 0 88z", "url(#nlw-cat-h)")}${path("M30-48L43-80 47-46 40-34z", NIGHT)}${path("M58-30L80-38 68-16 88-12 70 2 80 14 60 16 62 30 48 28C44 44 36 60 28 74L30 50 44 18 48-8z", "#123c96")}
      ${path("M0-36L2.500-20 0-6zM8-42Q12-28 7-12 7-26 8-42zM17-42Q20-28 13-13 15-28 17-42zM27-38Q27-24 19-13 24-26 27-38zM36-30Q34-20 26-12 32-20 36-30zM50 1Q62-6 74-7 62 0 53 5zM48 10Q60 10 68 13 58 14 50 14zM44 19Q52 21 58 27 50 25 43 23zM20 13Q28 12 36 14 28 16 22 16z", NIGHT)}
      ${path("M4 3C14 8 24 2 32-5L50-22C50-6 42 9 28 12 18 14 8 11 4 3z", NIGHT)}${ink("M0-4L4 2M2 8L6 14", "#0d2f7d", 1.600)}
      ${path("M0 17L9 16C13 18 11 24 7 26L0 27z", "#3d3048")}${path("M0 28C12 33 26 29 42 16 42 38 32 64 20 81L0 86z", "#d5707c")}${path("M0 34C12 38 25 34 36 26 35 42 27 62 16 76L0 80z", "#2a0611")}${path("M0 50C9 46 15 52 14 62L9 75 0 78z", "#c0506a")}${ink("M0 54L0 70", "#7d2440", 1.600)}
      ${teeth("37 24,31 48,27 32;27 33,24 42,21 35;21 35,18 43,15 36;15 36,12.500 43,9 36.500;9 36.500,7 42,4 35.500;4 35.500,2 40,0 35;17 75,20 56,11 77;11 77,10 69,6 79;6 79,4 72,1 80", "#f3ead8")}`)}
    ${mirror(`${licks([[16, -50, 0.500, 4], [30, -56, 0.550, 10], [62, -30, 0.700, 48], [76, -8, 0.700, 66], [70, 14, 0.600, 84], [58, 30, 0.550, 110]], "#a5e2ff", ` opacity=".7"`)}${path("M38-52L43-72 45-50 41-42z", "#2b62c4")}${ink("M37-50L41-64M41-46L44-60", "#8fd4ff", 1)}${ink("M14 22C24 24 38 20 52 24M14 25C26 28 38 28 50 34", "#d9f4ff", 1, ` opacity=".75"`)}
      ${ink("M6-10L10 0M12-14L16-3M38 14C36 18 34 20 30 22M10 13L16 16M2 12L4 16", "#0d2f7d", 1.400)}${path("M12-2C18-4 26-10 34-18 28-14 18-10 10-6z", "#a5e2ff", ` opacity=".6"`)}${ink("M29 30L23 60M40 22L36 44", "#8a3040", 1.200)}${ink("M5 54Q8 58 6 64M10 54Q12 60 9 66", "#8d2f4a", 1)}`)}${ink("M-5 18L5 18", "#9a88ac", 1.200)}`,
  eyes: `<circle cx="-28" cy="2" r="4.300" fill="#ffd84a"/><circle cx="28" cy="2" r="4.300" fill="#2fe08a"/>`,
  front: `${licks([[-146, 40, 0.8, -6], [-122, 58, 0.6, 6], [148, 44, 0.75, 6], [124, 60, 0.6, -6]], "#4fb0ff", ` opacity=".6"`)}<g class="mist">${path("M-210 70C-130 40-110 64-80 52-50 66-30 60 0 66 30 60 50 66 80 52 110 64 130 40 170 70z", "#2f8cff", ` opacity=".5"`)}</g>`,
};

/* ---------- Isobu ---------- */

/** Spikes standing on an arc: centre 0,cy with the given radii, from angle a to b in degrees. */
function spikes(n: number, rx: number, ry: number, cy: number, a: number, b: number, long: number, fill: string): string {
  return Array.from({ length: n }, (_, i) => {
    const t = ((a + ((b - a) * i) / (n - 1)) * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t), h = long * (i % 2 ? 0.7 : 1);
    const [x, y] = [c * rx, cy + s * ry];
    return path(`M${n1(x + s * 6)} ${n1(y - c * 6)}L${n1(x + c * h + 2)} ${n1(y + s * h)} ${n1(x - s * 6)} ${n1(y + c * 6)}z`, fill, ` stroke="#1d2026" stroke-width="1"`);
  }).join("");
}
const ISOBU: Titan = {
  torso: `<defs>${linear("nlw-shell", `gradientUnits="userSpaceOnUse" x1="0" y1="-80" x2="0" y2="90"`, "0 #a3a9b2", ".4 #636a75", "1 #14161b")}${linear("nlw-flesh", `gradientUnits="userSpaceOnUse" x1="0" y1="-50" x2="0" y2="80"`, "0 #8e3444", ".5 #571a26", "1 #12050a")}</defs>
    ${spikes(15, 134, 88, 14, 184, 356, 17, "#8b929c")}${mirror(`${path("M0-74C54-76 100-56 124-18 138 6 146 40 150 110L128 110C124 60 112 22 92 0 66-26 34-38 0-38z", "url(#nlw-shell)")}${path("M0-42C36-42 68-28 94-2 114 22 126 60 130 110L0 110z", "url(#nlw-flesh)")}
      ${ink("M0-56C44-58 86-40 110-6 126 20 136 60 140 104", "#2c3038", 2)}${ink("M0-42C36-42 68-28 94-2 114 22 126 60 130 106", "#1a1c21", 2.600)}${ink("M8-72C54-72 96-54 120-18", "#d5dae0", 1.300, ` opacity=".6"`)}
      ${ink("M8-40C22-20 30 0 32 30M24-38C44-18 54 6 58 40M42-32C66-10 78 16 84 50M62-22C86 2 98 28 106 70", "#2c0a12", 2.200)}
      ${path("M52 36C68 18 92 20 100 38 108 56 108 80 112 110L70 110C74 86 66 66 54 54z", "url(#nlw-shell)", ` stroke="#1d2026" stroke-width="1.500"`)}${path("M74 26L84 2 92 26zM98 40L118 34 104 54z", "#99a0aa", ` stroke="#1d2026" stroke-width="1"`)}${ink("M62 52C76 58 92 56 102 48M72 74C84 78 96 76 106 70", "#23262d", 1.600)}`)}
    <ellipse cx="0" cy="26" rx="50" ry="56" fill="#0a0305" opacity=".6"/>
    ${mirror(`${ink("M20-73L22-57M42-69L38-52M63-61L56-44M83-48L73-32M100-31L89-17M114-11L102 1M124 12L112 20M131 38L119 42", "#2c3038", 1.500)}${[[31, -64, 5], [52, -57, 6], [72, -46, 5], [90, -31, 6], [105, -12, 5], [117, 11, 6], [125, 36, 5]].map(([x, y, q]) => `<ellipse cx="${x}" cy="${y}" rx="${q}" ry="${q! * 0.7}" fill="#7d858f" stroke="#2c3038" stroke-width="1"/><ellipse cx="${x! - 1}" cy="${y! - 1.200}" rx="${q! * 0.450}" ry="${q! * 0.250}" fill="#dfe4ea" opacity=".7"/>`).join("")}
      ${ink("M16-40C28-22 38-4 42 20M34-36C54-16 66 4 72 24M52-28C76-6 90 14 98 40", "#b04a5a", 1, ` opacity=".6"`)}${ink("M60 40L68 44M84 44L94 42M88 62L98 60M70 84L80 86", "#c3c9d1", 1.300, ` opacity=".6"`)}`)}${ink(specks(31, 110, (r) => onDome(r, 142, 92, 18, 0.82, 0.98)), "#23262d", 1.500, ` opacity=".7"`)}`,
  head: `<defs>${linear("nlw-turt", `gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="80"`, "0 #d3d8df", ".5 #9aa1ac", "1 #50565f")}</defs>
    ${mirror(`${path("M0-34C24-38 42-24 46-2L40 26 0 36z", "#7f868f")}${ink("M10 12L18 16M12 18L22 22M28 14L36 10", "#33373e", 1.600)}`)}
    ${path("M-46-2L-40 26 0 36 40 26 46-2 34-12 0 4-34-12z", "#23262c", ` opacity=".2"`)}${path("M-40-7L-24 1-8 10-10 13-26 5-41-3z", "#121317")}${ink("M-36 11L-24 14M-32 17L-22 18M-20-6L-12 1", "#2a2d33", 1.700)}
    <circle cx="23" cy="5" r="11.500" fill="#1c0508"/><circle cx="23" cy="5" r="9.800" fill="#8c1a20"/><circle cx="23" cy="5" r="6.800" fill="none" stroke="#4d0a10" stroke-width="1.300"/>
    ${mirror(path("M0-50L8-70 16-51 30-66 32-46 54-60 48-38 78-42 58-22 80-10 54-8 50 6 42-12 35-7 27-18 18-10 10-20 0 22", "url(#nlw-turt)", ` stroke="#22252b" stroke-width="1.300" stroke-linejoin="round"`))}${mirror(ink("M8-62L9-44M30-58L28-42M50-54L42-38M70-38L52-28M4-36L2-10M20-36L18-18M36-32L34-14", "#5b626d", 1.500))}
    ${mirror(`${path("M0 22L8 34 15 14 23 32 33 12 40 30 60 20 52 38 74 42 54 52 64 70 44 64 36 82 22 68 10 86 0 72", "url(#nlw-turt)", ` stroke="#22252b" stroke-width="1.300" stroke-linejoin="round"`)}${path("M40 30L60 20 52 38 74 42 54 52 64 70 44 64 36 82 22 68 10 86 0 72 0 60 24 54 40 44z", "#3b4049", ` opacity=".6"`)}${ink("M14 24L15 40M32 22L31 40M52 28L44 38", "#5b626d", 1.500)}`)}
    ${mirror(`${ink("M10-60L12-50M32-60L31-50M54-54L48-45M74-39L62-33M74-12L62-12", "#f4f7fa", 1.500, ` opacity=".8"`)}${path("M16-51L30-66 32-46 27-18 18-10 20-34zM48-38L78-42 58-22 80-10 54-8 50 6 42-12 46-26z", "#3b4049", ` opacity=".4"`)}${ink("M8 40L7 56M23 38L22 56M34 24L36 42M44 44L52 48M30 58L34 70M14 62L11 74", "#33373e", 1.300)}${ink("M15 18L16 26M33 16L34 24M58 24L52 32", "#f4f7fa", 1.300, ` opacity=".6"`)}`)}${ink(specks(32, 50, (r) => [(r() - 0.5) * 100, -46 + r() * 26]), "#4a505a", 1.200, ` opacity=".7"`)}${ink("M14 14C18 18 28 18 34 13M12 18C18 22 28 22 36 17", "#2a2d33", 1.200)}`,
  eyes: `<circle cx="23" cy="5" r="6" fill="#e0262a"/><circle cx="23" cy="5" r="3.400" fill="#ffd23c"/><circle cx="23" cy="5" r="1.200" fill="#2a0508"/>${path("M11.800 8.500A11.700 11.700 0 0 1 33.300-1.500z", "#3a3e45")}${ink("M10 9L35-2.500", "#0e0f12", 2.600)}`,
  front: `${ink("M-60-6L-60 4M-22-44L-22-38M52 2L52 12M80 22L80 30M-96 20L-96 30M34 56L34 64", "#bfe3f5", 1.500, ` opacity=".6"`)}${ink(specks(33, 60, (r) => [(r() - 0.5) * 320, 10 + r() * 56]), "#cfeaf7", 1.400, ` opacity=".5"`)}<g class="mist">${path("M-210 60C-130 44-90 62-50 54-10 48 30 62 70 54 110 46 140 60 210 52V100H-210z", "#6f9fb8", ` opacity=".5"`)}</g>`,
};

/* ---------- Son Gokū ---------- */

const SON: Titan = {
  torso: `<defs>${linear("nlw-ape-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-90" x2="0" y2="80"`, "0 #c22d0e", ".42 #7a1405", "1 #160302")}</defs>${mirror(`${path("M0-76L14-84 24-74 40-80 48-68 64-70 70-58 86-58 90-46 106-44 108-32 122-26 122-14 134-4 132 8 142 22 138 34 148 50 144 64 152 80 148 110 0 110z", "url(#nlw-ape-b)")}
    ${path("M58-40C84-44 110-26 116 2 118 24 106 40 88 42 96 20 90-14 58-40z", "#2c0502", ` opacity=".6"`)}${path("M116 2C132 24 140 60 140 110L96 110C104 84 104 60 88 42 106 40 118 24 116 2z", "#2c0502", ` opacity=".5"`)}${path("M0 40L34 44 54 62 50 110 0 110z", "#70806a")}${path("M34 44L54 62 50 110 30 110z", "#38432f")}
    ${ink("M52-46C80-48 108-30 114 0M62-34L74-22M80-20L92-6M70 54L78 72M100 60L108 82", "#2c0502", 1.700)}${ink("M24-74L40-80 48-68 64-70 70-58 86-58 90-46 106-44 108-32 122-26", "#ff7a45", 1.300, ` opacity=".55"`)}`)}
    ${ink(hairs(41, 130, (r) => { const k = r() > 0.5 ? 1 : -1, x = 44 + r() * 92; return [k * x, -58 + (x - 44) * 0.55 + r() * 84, k > 0 ? 62 + r() * 30 : 118 - r() * 30, 7 + r() * 8]; }), "#2c0502", 1.100, ` opacity=".65"`)}${ink(hairs(42, 60, (r) => { const k = r() > 0.5 ? 1 : -1, x = 44 + r() * 80; return [k * x, -60 + (x - 44) * 0.55 + r() * 40, k > 0 ? 62 + r() * 30 : 118 - r() * 30, 6 + r() * 7]; }), "#ff8a55", 0.9, ` opacity=".5"`)}`,
  head: `<defs>${linear("nlw-ape-h", `gradientUnits="userSpaceOnUse" x1="0" y1="-66" x2="0" y2="92"`, "0 #e23a14", ".5 #c42a0c", "1 #5a0f04")}${linear("nlw-ape-n", `gradientUnits="userSpaceOnUse" x1="0" y1="-112" x2="0" y2="-8"`, "0 #1a1412", ".2 #2a211d", ".26 #e6c793", "1 #c79f68")}</defs>
    ${mirror(`${path("M56-10L78-24C86-10 82 10 66 24z", "#b4c6ac", ` stroke="#1c0c06" stroke-width="1.300"`)}${ink("M62-4L76-14M64 4L76-2M66 12L72 8", "#5d6d55", 1.600)}
      ${path("M0-62L10-70 18-60 32-64 38-52 52-50 54-36 64-26 62-12 68 0 62 14 66 28 58 40 60 54 48 62 46 76 34 80 26 92 12 88 0 94z", "url(#nlw-ape-h)")}${path("M52-50L54-36 64-26 62-12 68 0 62 14 66 28 58 40 60 54 48 62 46 76 34 80 26 92 12 88 0 94 0 86 24 82 40 62 46 34 44 0z", "#701206")}
      ${path("M4-16L48-22 44 2 32 18 24 26 0 28z", "#a8bb9f")}${path("M44-16L44 2 32 18 24 26 18 20 30 8 38-8z", "#73866b")}
      ${path("M0 30L22 30 38 22C46 44 42 68 28 82L0 86z", "#22040f")}${path("M0 44L14 44 26 50 25 66 0 72z", "#0b0106")}${path("M0 64C9 60 20 63 24 74L0 80z", "#6b2338")}${path("M0 66C7 63 15 65 18 71 12 70 6 70 0 72z", "#a34a52", ` opacity=".6"`)}${ink("M0 66L0 78", "#3a0d1c", 1.400)}
      ${path("M0 31L7 31 7 42 4 44 0 43zM8 31L15 31 15 42 11.500 45 8 42zM16 31L23 30 22 40 18.500 43 16 40z", "#dcbf8e")}${path("M0 86L0 76 4 73 7 76 7 85zM8 85L8 75 11.500 72 15 75 15 84z", "#c5a674")}
      ${path("M24 29L37 24C42 42 41 58 36 74L27 72C31 58 30 42 24 29z", "#ecd1a0")}${path("M33 26L37 24C42 42 41 58 36 74L32 73C37 58 37 42 33 26z", "#a07d4d")}${path("M30.500 56L40.500 57C39.500 64 38 69 36 75L27 72C29 66 30 61 30.500 56z", "#1d1614")}
      ${path("M0-6L9-8 14 4C25 8 28 20 18 25L0 26z", "#c6d5bc")}${path("M10 15C15 13 19 16 18 20 14 22 10 20 10 15z", "#1c2616")}${ink("M2-2L8 2M22 24L30 14M0 8L6 10", "#5d6d55", 1.400)}${path("M0 25L20 26 40 16 44 26 26 33 0 32z", "#d8330f")}
      ${path("M12-5L42-14C42-4 36 5 26 6 18 6 14 1 12-5z", "#150a06")}
      ${path("M0-20C0-31 9-36 18-32 32-26 45-32 49-46 53-60 51-76 46-92L52-112 62-94C70-70 69-44 58-28 46-13 28-9 14-11 5-11 0-13 0-20", "url(#nlw-ape-n)", ` stroke="#1c0c06" stroke-width="1.300"`)}${path("M62-94C70-70 69-44 58-28 46-13 28-9 14-11 34-17 50-28 56-46 60-62 58-78 54-92z", "#5c3f20", ` opacity=".55"`)}${ink("M16-31C7-30 5-20 13-15M46-84L63-86M47-79L64-81M22-24L30-20", "#4a3018", 1.500)}
      ${ink("M10-62L12-50M30-58L30-46M44-44L42-36M58 20L52 30M54 44L46 52", "#5a0f04", 1.600)}`)}
    ${ink(hairs(43, 60, (r) => [(r() - 0.5) * 70, -62 + r() * 24, 70 + r() * 40, 5 + r() * 7]), "#7a1405", 1, ` opacity=".8"`)}${mirror(`${ink(hairs(44, 46, (r) => [46 + r() * 18, -24 + r() * 84, 78 + r() * 50, 6 + r() * 7]), "#3a0602", 1.100, ` opacity=".8"`)}${ink(hairs(45, 22, (r) => [46 + r() * 16, -28 + r() * 70, 80 + r() * 40, 5 + r() * 6]), "#ff8a55", 0.9, ` opacity=".55"`)}
      ${ink("M52-56L68-58M51-64L67-68M49-72L66-76M56-40L64-32M40-28L46-20M30-27L34-18", "#6b4a26", 1.200)}${ink("M50-90L56-92M20-29C28-26 38-28 44-34", "#fff0cf", 1.400, ` opacity=".6"`)}
      ${ink("M14 6C18 9 26 9 33 5M20-1L16-8M40 0L45-6M30 12L38 8M2 14L8 16M4-12L8-14M26 20L31 17", "#4c5a45", 1.300)}${ink("M3 33L3 41M11 33L11 42M19 32L19 40M4 76L4 84M11.500 75L11.500 83", "#8a6a40", 1.100)}${ink("M29 32C33 42 34 52 32 62", "#fff5dc", 1.500, ` opacity=".7"`)}${path("M15 80C14 68 17 58 22 50 25 60 26 70 24 80z", "#e6cb9b", ` stroke="#4a3018" stroke-width="1"`)}${path("M22 50C25 60 26 70 24 80L20.500 80C23 70 23 60 22 50z", "#8f6d42", ` opacity=".7"`)}${path("M8-6L44-20 44-11C33-9 22-4 14 1z", "#7a5830")}${ink("M12 0C22-5 32-9 43-11", "#1c0c06", 1.600)}${ink("M2 20C8 28 18 28 24 22M20 28C28 27 36 22 41 15", "#3a0602", 1.700)}`)}`,
  eyes: mirror(`${path("M15-1C22-5 32-9 41-10.500 40-3 34 2 26 3 20 3 17 1 15-1z", "#ff9410")}<circle cx="28" cy="-2.500" r="3.400" fill="#ffe28a"/><circle cx="28" cy="-2.500" r="1.500" fill="#2a0a02"/>`),
  front: `<g class="mist">${path("M-210 66C-120 48-80 64-40 58 0 50 40 64 80 56 120 50 150 62 210 54V100H-210z", "#ff5a14", ` opacity=".6"`)}</g>${ink(specks(46, 60, (r) => [(r() - 0.5) * 320, -40 + r() * 104]), "#ffb04a", 1.700, ` opacity=".7"`)}`,
};

/* ---------- Kokuō ---------- */

const TAN = "#8d6a47";
const WHITE = "url(#nlw-horse-h)";
const LINE = ` stroke="#3f5069" stroke-width="1.300" stroke-linejoin="round"`;
const KOKUO: Titan = {
  torso: `<defs>${linear("nlw-horse-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-84" x2="0" y2="80"`, "0 #dfe8f6", ".4 #8ea3c0", ".75 #34475f", "1 #0b131e")}</defs>
    ${mirror(`${path("M0-80L8-88 14-78 24-84 30-73 42-76 46-64C64-58 82-42 92-20 104 4 108 40 108 110L62 110C64 84 60 60 52 44 36 52 18 56 0 56z", "url(#nlw-horse-b)", LINE)}${path("M92-20C104 4 108 40 108 110L90 110C92 70 92 30 78-2z", "#1f2f45", ` opacity=".6"`)}${path("M0 20C20 20 40 30 52 44 36 52 18 56 0 56z", "#1f2f45", ` opacity=".7"`)}
      ${ink("M46-64C58-46 64-28 64-8M58-52C72-34 80-14 80 8M52 44C58 30 60 16 58 2M70 20C74 40 76 60 74 84", "#3a4c63", 1.500)}${ink("M12-72L16-60M24-74L30-62M38-68L44-56M20-56L24-46M36-54L42-44M54-40L60-32M84-14L88-2M88 14L90 26", "#5f7694", 2, ` opacity=".7"`)}${ink("M46-64C64-58 82-42 92-20M100 4C104 20 106 40 106 60", "#ffffff", 1.400, ` opacity=".6"`)}`)}
    ${ink(hairs(51, 80, (r) => { const k = r() > 0.5 ? 1 : -1, x = 46 + r() * 50; return [k * x, -46 + (x - 46) * 0.8 + r() * 80, k > 0 ? 70 + r() * 25 : 110 - r() * 25, 5 + r() * 7]; }), "#4d6280", 0.9, ` opacity=".7"`)}<ellipse cx="0" cy="24" rx="52" ry="50" fill="#0a111c" opacity=".55"/>`,
  head: `<defs>${linear("nlw-horse-h", `gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="92"`, "0 #ffffff", ".5 #e6edf8", "1 #8296b4")}${linear("nlw-horse-n", `gradientUnits="userSpaceOnUse" x1="0" y1="-112" x2="0" y2="-20"`, "0 #f4f8ff", "1 #a9bad2")}${radial("nlw-horse-m", `gradientUnits="userSpaceOnUse" cx="0" cy="70" r="42"`, "0 #6d3f9e", ".5 #2c1548", "1 #0b0614")}</defs>
    ${mirror(`${path("M36-28C54-40 78-58 108-92 104-64 86-32 54-8z", "url(#nlw-horse-n)", LINE)}${path("M80-64C89-72 99-82 108-92 107-80 102-66 94-52L90-60 86-54 84-63z", TAN)}${path("M54-8C74-24 90-44 100-68 96-42 80-18 56-2z", "#5f7694", ` opacity=".7"`)}${ink(specks(52, 14, (r) => [74 + r() * 14, -56 + r() * 14]), TAN, 1.700)}
      ${path("M0-56C16-58 32-54 44-42 56-30 62-14 59 0 56 14 47 24 41 38 35 54 33 70 23 82 15 91 6 94 0 94", WHITE, LINE)}${path("M44-42C56-30 62-14 59 0 56 14 47 24 41 38 35 54 33 70 23 82 15 91 6 94 0 94L0 88C12 87 20 80 25 68 30 52 32 40 40 26 48 12 52-10 44-42z", "#6f86a6", ` opacity=".75"`)}
      ${path("M0-48C9-46 11-28 11-8 12 14 20 34 21 54 21 68 12 76 0 76z", "#ffffff", ` opacity=".75"`)}${path("M11-8C12 14 20 34 21 54 21 60 19 66 16 70 15 50 9 26 7 4z", "#8fa5c4", ` opacity=".8"`)}${path("M22-46C30-40 34-30 32-20 26-16 20-18 14-10 14-26 16-38 22-46z", "#b9c8de", ` opacity=".6"`)}
      ${path("M8-52C10-78 22-100 48-118 44-94 38-70 26-46z", "url(#nlw-horse-n)", LINE)}${path("M20-88C27-100 36-110 48-118 46-106 43-94 39-82L34-91 31-82 27-91 24-84z", TAN)}${path("M48-118C44-94 38-70 26-46L21-49C33-72 42-96 48-118z", "#5f7694", ` opacity=".65"`)}${ink(specks(53, 16, (r) => [18 + r() * 14, -80 + r() * 16]), TAN, 1.700)}
      ${path("M50 12C44 26 37 38 33 54 30 68 20 80 0 82L0 94C6 94 15 91 23 82 33 70 35 54 41 38 45 30 50 22 54 14z", "#3f526d", ` opacity=".6"`)}${([[40, 29, 43, 38], [36.500, 38, 39, 47], [33.500, 47, 35.500, 56], [31, 56, 32, 65], [27, 64.500, 27, 73.500], [21, 71.500, 19.500, 80], [13.500, 76.500, 11.500, 84.500], [5, 78.500, 4, 86]] as number[][]).map(([x, y, u, v], i) => path(`M${x! + (i > 4 ? 3 : 1.600)} ${y! - (i > 4 ? 1 : 4)}L${u} ${v} ${x! - (i > 4 ? 3 : 1.600)} ${y! + (i > 4 ? 1.500 : 4)}z`, "#f6f3ea", ` stroke="#26344a" stroke-width=".7"`)).join("")}${ink("M0 79C16 78 26 70 30 58 34 42 40 30 47 20 50 15 55 13 56 18", "#1b2740", 2.200)}
      ${path("M7 60C10 54 16 54 17 61 15 65 10 66 7 60z", "#1b2740")}${ink("M6 56C9 50 16 49 19 56M52-4L58-6M52 2L58 2M50-26L43-30M53-18L47-21M12 24L15 32M9 34L11 42M4-30L4-20M0-44L0-34M14 88L12 82M22 80L19 75", "#4d6280", 1.300)}
      ${path("M20 5C24 14 33 17 41 12 48 8 53-2 52-14L47-10C46-1 41 6 34 8.500 29 9.500 24 9 20 5z", "#a82a38")}${path("M20 5C27-1 37-7 49-12 49-2 43 5 35 7.500 29 9 24 8.500 20 5z", "#c3d0e4")}`)}`,
  eyes: mirror(`<circle cx="37" cy="0" r="5" fill="#3a9ad0"/><circle cx="37" cy="0" r="5" fill="none" stroke="#0e2f4a" stroke-width="1.200"/><circle cx="37" cy="0" r="2.100" fill="#06121f"/><circle cx="35.300" cy="-1.400" r="1" fill="#fff"/>${path("M14 8C24-3 37-13 55-20L53-12C40-8 29-2 20 8z", "#111a2a")}`),
  front: `<g class="mist">${ink("M-44 58C-70 46-74 30-96 26-112 22-120 8-116-6M44 58C70 46 74 30 96 26 112 22 120 8 116-6M-30 62C-50 66-80 56-110 62M30 62C50 66 80 56 110 62", "#e8f1ff", 9, ` opacity=".28"`)}${path("M-210 66C-120 50-80 66-40 60 0 54 40 66 80 58 120 52 150 64 210 56V100H-210z", "#c9d9ee", ` opacity=".4"`)}</g>`,
};

/* ---------- Saiken ---------- */

const SAIKEN: Titan = {
  torso: `<defs>${linear("nlw-slug-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-40" x2="0" y2="80"`, "0 #8f88b6", ".45 #524b78", "1 #0d0a18")}</defs>${mirror(`${path("M50 2C62-8 74-30 84-50 92-62 106-58 107-44 108-22 106 10 98 32L99 52Q97 60 94 52L92 42 88 62Q85 70 83 61L82 46C70 50 58 46 50 38z", "url(#nlw-slug-b)", ` stroke="#1d1833" stroke-width="1.400"`)}${path("M0-20C44-22 74-4 88 28 100 52 112 80 116 110L0 110z", "url(#nlw-slug-b)")}${ink("M0-20C44-22 74-4 88 28 100 52 112 80 116 110", "#1d1833", 1.400)}
    ${path("M62-6C82 18 104 66 116 110L80 110C86 74 80 32 62-6z", "#1a1530", ` opacity=".65"`)}${path("M0 34C34 40 66 34 86 22 92 32 90 40 82 44 54 58 24 56 0 54z", "#1a1530", ` opacity=".6"`)}${path("M0 62C36 68 72 62 98 46 104 56 100 64 92 68 60 80 28 80 0 78z", "#1a1530", ` opacity=".6"`)}
    ${ink("M8 57C34 61 62 57 84 46M58 14C70 22 80 22 90 14M62-2C74 6 86 4 98-4M70-18C80-12 92-14 103-22", "#b9b2dc", 1.300, ` opacity=".4"`)}${ink("M90-48C86-34 80-20 72-10M98-44C100-26 99-8 95 8M94 40C102 56 106 70 109 84M70 58C76 64 82 66 90 62", "#ffffff", 1.700, ` opacity=".45"`)}`)}
    ${ink(specks(62, 70, (r) => [(r() - 0.5) * 190, -4 + r() * 70]), "#1d1833", 1.700, ` opacity=".5"`)}`,
  head: `<defs>${radial("nlw-slug-h", `gradientUnits="userSpaceOnUse" cx="-12" cy="-40" r="112"`, "0 #d3cde9", ".35 #a199c8", ".7 #5f5789", "1 #241e3e")}</defs>
    ${mirror(`${path("M18-42C22-60 27-74 33-90 36-97 46-96 46-88 45-74 41-58 41-36z", "url(#nlw-slug-h)", ` stroke="#1d1833" stroke-width="1.300"`)}${path("M41-92C46-92 46-84 45-76 43-60 41-50 41-36L33-38C38-56 42-74 41-92z", "#3a3363", ` opacity=".7"`)}<ellipse cx="39.500" cy="-90" rx="4" ry="3" fill="#0d0918"/>${ink("M24-60Q31-57 39-60M27-70Q34-67 42-70M30-79Q36-77 43-79", "#3a3363", 1.200, ` opacity=".8"`)}`)}
    ${mirror(`${path("M0-54C32-55 58-40 66-12 73 10 70 32 60 44L60 60Q57 69 54 60L52 50 45 55 44 73Q41 81 38 72L36 58 25 61 24 70Q22 76 20 69L18 62 0 63z", "url(#nlw-slug-h)")}${ink("M0-54C32-55 58-40 66-12 73 10 70 32 60 44L60 60Q57 69 54 60L52 50 45 55 44 73Q41 81 38 72L36 58 25 61 24 70Q22 76 20 69L18 62 0 63", "#1d1833", 1.300)}`)}
    ${path("M34-46C56-36 68-14 70 8 72 28 68 38 60 44 48 56 24 62 2 62 34 48 48 28 48 0 48-20 42-34 34-46z", "#2a2348", ` opacity=".6"`)}
    ${path("M-58-14C-44-24-20-18 0-20 20-18 44-24 58-14 58 0 44 14 20 15 8 15-8 15-20 15-44 14-58 0-58-14z", "#2a2348", ` opacity=".5"`)}
    ${mirror(`${ink("M4-30C22-36 42-32 56-20M8-38C22-42 36-40 48-32", "#3a3363", 1.700, ` opacity=".7"`)}${ink("M8 24C26 30 46 24 60 10M12 34C28 38 46 32 58 22", "#2a2348", 1.800, ` opacity=".7"`)}`)}
    ${[-48, -37, -25, -12.500, 0, 12.500, 25, 37, 48].map((x, i) => { const y = -5 + (x * x) / 210, w = [3.6, 4.4, 5, 5.4, 5.2, 5.4, 5, 4.4, 3.6][i]!, h = [5, 6.4, 7.6, 8.4, 8, 8.6, 7.4, 6.6, 5][i]!; return `<g transform="rotate(${n1(x * 0.35)} ${x} ${n1(y)})"><ellipse cx="${x}" cy="${n1(y)}" rx="${w}" ry="${h}" fill="#090612" stroke="#7f77a8" stroke-width="1.200"/><path d="M${n1(x - w)} ${n1(y + 1)}Q${x} ${n1(y + h * 1.700)} ${n1(x + w)} ${n1(y + 1)}" fill="none" stroke="#cbc4e6" stroke-width="1" opacity=".5"/></g>`; }).join("")}
    ${path("M-46 36C-30 45-14 42 0 44 14 42 30 45 46 36 42 50 24 56 0 56-24 56-42 50-46 36z", "#0c0817")}${path("M-34 41C-33 50-34 56-32 62-30 66-27 65-26 60-25 52-26 47-24 43zM-15 42L-14 54Q-12 58-10 54L-8 43zM-2 43C0 54-2 66 1 76 3 82 8 81 8 74 8 62 6 52 10 43zM18 43L19 58Q21 63 23 58L26 42zM32 41L33 50Q35 53 37 49L39 39z", "#a199c8", ` stroke="#1d1833" stroke-width=".8"`)}
    ${ink("M-32 45L-30 60M1 47L4 74M20.500 46L21 56", "#ffffff", 1.400, ` opacity=".65"`)}${ink("M-42-34C-46-24-40-18-44-8M-20-48C-22-40-17-36-20-28M8 18C6 25 11 30 8 37M-30 14C-28 20-33 26-30 33M40-32C38-24 43-20 41-14M52 12C54 20 50 26 53 34M-54 8C-57 18-52 26-55 36", "#ffffff", 1.700, ` opacity=".55"`)}
    ${path("M-46-26C-36-42-18-50-4-49-16-44-30-36-40-22-43-18-48-20-46-26z", "#ffffff", ` opacity=".5"`)}${path("M14-48C24-46 34-42 40-36 32-38 22-42 13-44z", "#ffffff", ` opacity=".3"`)}${ink("M-37-84C-34-74-31-64-29-54M35-86C32-76 29-66 27-56", "#ffffff", 1.500, ` opacity=".6"`)}
    ${ink(specks(61, 80, (r) => { const a = r() * 6.28, d = Math.sqrt(r()); return [Math.cos(a) * 58 * d, -6 + Math.sin(a) * 42 * d]; }), "#3a3363", 1.700, ` opacity=".6"`)}`,
  eyes: mirror(`<ellipse cx="39.500" cy="-90" rx="1.800" ry="1.300" fill="#c9b2ff"/>`),
  front: `${[[-128, 8, 13], [-104, -58, 6], [122, -62, 8], [-146, -34, 4], [138, 14, 16]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#bfd0e8" opacity=".06"/><circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#93c9bd" stroke-width="1" opacity=".4"/><circle cx="${x}" cy="${y}" r="${q! - 1.100}" fill="none" stroke="#c98fb4" stroke-width=".8" opacity=".35"/>${ink(`M${n1(x! - q! * 0.6)} ${n1(y! - q! * 0.3)}q${n1(q! * 0.15)} ${n1(-q! * 0.35)} ${n1(q! * 0.5)} ${n1(-q! * 0.4)}`, "#fff", 1.200, ` opacity=".5"`)}`).join("")}<g class="mist">${path("M-210 62C-120 48-80 62-40 56 0 52 40 62 80 56 120 50 150 60 210 54V100H-210z", "#8f86c4", ` opacity=".45"`)}</g>`,
};

/* ---------- Chōmei ---------- */

const STEEL = "url(#nlw-bug)";
const EDGE = ` stroke="#141b30" stroke-width="1.400" stroke-linejoin="round"`;
/** An insect's leg: hard segments that swell and pinch at every joint, ending in hooked claws. */
function leg(points: P[], w: number): string {
  const seg = points.slice(1).map((q, i) => {
    const p = points[i]!, dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, a = w * (1 - i * 0.22), nx = (-dy / d) * a, ny = (dx / d) * a;
    const at = (t: number, k: number) => `${n1(p[0] + dx * t + nx * k)} ${n1(p[1] + dy * t + ny * k)}`;
    return `${path(`M${at(0, -0.45)}L${at(0.3, -1)} ${at(0.96, -0.5)} ${at(1.040, 0)} ${at(0.96, 0.5)} ${at(0.3, 1)} ${at(0, 0.45)}z`, STEEL, EDGE)}${path(`M${at(0.05, 0.1)}L${at(0.3, 0.2)} ${at(0.95, 0.1)} ${at(0.96, 0.5)} ${at(0.3, 1)} ${at(0, 0.45)}z`, "#1b2543", ` opacity=".75"`)}${ink(`M${at(0.16, -0.6)}L${at(0.86, -0.36)}`, "#c3d2f0", 1, ` opacity=".6"`)}`;
  }).reverse().join("");
  const [x, y] = points[points.length - 1]!;
  return `${path(`M${x} ${y - 2}q8 0 11 7-6-3-11-2zM${x - 1} ${y}q5 4 4 12-4-6-7-8z`, "#aebfe2", EDGE)}${seg}`;
}
const CHOMEI: Titan = {
  torso: `<defs>${linear("nlw-bug", `gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="50"`, "0 #8296c2", ".5 #50659a", "1 #263459")}${linear("nlw-bug-a", `gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="74"`, "0 #3c4f7c", ".45 #3f6a58", "1 #2c4622")}</defs>
    ${mirror(`${leg([[40, 6], [84, -16], [112, 4], [126, 34]], 6)}${leg([[36, 14], [76, 8], [98, 32], [106, 58]], 5.600)}${leg([[30, 24], [58, 28], [74, 52], [78, 76]], 5.200)}`)}
    ${mirror(path("M0-8L30-6C38 8 40 26 36 44 33 66 26 90 20 110L0 110z", "url(#nlw-bug-a)", EDGE))}
    ${[8, 22, 36, 50, 64].map((y, i) => { const w = 36 - Math.abs(i - 1) * 2.600 - i; return `${path(`M${-w} ${y - 5}Q0 ${y + 12} ${w} ${y - 5}L${w - 2} ${y + 6}Q0 ${y + 22} ${-w + 2} ${y + 6}z`, i % 2 ? "#6f8f7a" : "#59796c", ` stroke="#101c18" stroke-width="1.300" opacity=".85"`)}${ink(`M${-w + 5} ${y - 1}Q0 ${y + 14} ${w - 14} ${y + 1}`, "#c3dcc0", 1.100, ` opacity=".5"`)}`; }).join("")}
    ${mirror(path("M22-6L34-4C42 16 42 40 34 60 30 78 24 96 20 110L12 110C24 70 30 30 22-6z", "#0d1424", ` opacity=".6"`))}
    ${mirror(`${path("M0-14L34-18 46 0 36 18 18 26 0 30z", STEEL, EDGE)}${path("M34-18L46 0 36 18 18 26 0 30 0 24 16 18 30 8z", "#1b2543", ` opacity=".75"`)}`)}`,
  head: `${path("M-14-14C-20-34-20-52-24-74-14-60-8-40-4-18z", STEEL, EDGE)}${ink("M-20-54L-14-56M-19-42L-11-45M-18-30L-8-33", "#24305a", 1.400)}
    ${mirror(`${path("M0-18L10-20C13-44 8-58 13-72 22-78 30-90 34-108L27-103 21-108C18-98 9-91 0-90", STEEL, EDGE)}${path("M10-20C13-44 8-58 13-72 22-78 30-90 34-108 27-92 16-86 7-74 5-56 8-40 6-20z", "#1b2543", ` opacity=".75"`)}
      ${path("M46-32C44-56 52-78 68-98 68-76 72-54 67-32z", STEEL, EDGE)}${path("M58-32C60-54 63-78 68-98 68-76 72-54 67-32z", "#1b2543", ` opacity=".75"`)}
      ${path("M15-20C28-44 60-50 78-30 90-16 96 0 92 14L82 9 78 21 67 14 60 25 50 16 40 24 32 14 20 14z", STEEL, EDGE)}${path("M78-30C90-16 96 0 92 14L82 9 78 21 67 14 60 25 50 16 40 24 32 14 20 14 18 6C40 12 62 8 74-2 80-10 80-20 78-30z", "#1b2543", ` opacity=".7"`)}
      ${[0, 1, 2, 3].map((i) => path(`M${30 + i * 11.500} ${-15 + i * i * 0.6}Q${33 + i * 11.500} ${-18 + i * i * 0.6} ${36 + i * 11.500} ${-15 + i * i * 0.8}L${37 + i * 12.500} ${3 + i * i * 0.3}Q${35 + i * 12.500} ${5 + i * i * 0.3} ${33 + i * 12.500} ${3 + i * i * 0.3}z`, "#070a14", ` stroke="#7f94c2" stroke-width=".8"`)).join("")}
      ${path("M24-26C36-42 58-44 71-30 56-37 40-36 28-22z", "#c3d2f0", ` opacity=".5"`)}${ink("M50-40C50-56 55-72 63-86", "#c3d2f0", 1.500, ` opacity=".6"`)}${ink("M49-42Q57-39 67-42M50-54Q58-51 68-54M53-66Q60-63 68-66M57-78Q62-76 68-78", "#1b2543", 1.300)}`)}
    ${mirror(`${path("M0-34L13-28 28-14 26 10 18 24 0 28", STEEL, EDGE)}${path("M0-12L22-18 23 6 14 13 0 14z", "#05070e")}${path("M0-34L13-28 28-14 21-14 0-9z", "#93a7d2")}${path("M0-14L6-13 30-20 27-12 0-6z", "#1b2543")}${path("M28-14L26 10 18 24 0 28 0 22 14 17 22 7z", "#1b2543", ` opacity=".7"`)}
      ${path("M4 20L15 17C24 24 25 38 13 50 15 40 12 33 4 30z", STEEL, EDGE)}${path("M15 17C24 24 25 38 13 50 18 38 18 28 11 22z", "#1b2543", ` opacity=".7"`)}${path("M18 28L12 31 18 34z", "#c3d2f0")}
      ${ink("M2-86C10-88 18-96 22-103M4-70L8-72M3-56L8-57M3-42L9-42", "#24305a", 1.300)}${ink("M2-84L2-34", "#c3d2f0", 1.300, ` opacity=".6"`)}${ink("M4-29L11-25M24-11L24 8", "#e2eafb", 1.200, ` opacity=".7"`)}`)}${ink(specks(72, 60, (r) => { const k = r() > 0.5 ? 1 : -1; return [k * (26 + r() * 56), -30 + r() * 40]; }), "#141b30", 1.300, ` opacity=".6"`)}`,
  eyes: mirror([1.500, 7.300, 13.100].map((x, i) => path(`M${x} ${n1(-6 - i * 1.300)}L${n1(x + 3.400)} ${n1(-7 - i * 1.300)} ${n1(x + 3.600)} ${n1(9.500 - i * 1.500)} ${n1(x + 0.200)} ${n1(10.500 - i * 1.300)}z`, "#ff8a26")).join("")),
  front: `${ink(specks(71, 110, (r) => [(r() - 0.5) * 330, -130 + r() * 190]), "#ffdf8a", 1.300, ` opacity=".6"`)}<g class="mist">${path("M-210 66C-120 54-80 66-40 62 0 58 40 66 80 60 120 56 150 66 210 58V100H-210z", "#7d8a2c", ` opacity=".45"`)}</g>`,
};

/* ---------- Kurama ---------- */

const INK = "#0d0709";
/**
 * Kurama's head is turned and lowered, so he glares up from under his brow and
 * the jaw is one straight line along the snout. Seen square from the front, any
 * mouth full of teeth turns into a grin. Drawn on its own, larger scale.
 */
const TURNED = `<g transform="translate(-51.700 -68.600) scale(.13)">`;
/** The gritted side teeth sit between these two lines, front to back. */
const BITE: [P[], P[]] = [[[226, 585], [262, 565], [302, 538], [338, 510], [364, 492], [382, 489]], [[229, 599], [268, 576], [308, 549], [345, 521], [369, 505], [385, 502]]];
const BROW = "M252 362C272 384 328 368 372 325 412 288 456 242 502 194 590 70 680-160 760-330";
/** Pointed tufts of fur in one path. `at` gives a root, a direction in degrees and a length. */
function tufts(seed: number, count: number, at: (r: () => number) => [number, number, number, number]): string {
  const r = dice(seed);
  return Array.from({ length: count }, () => {
    const [x, y, deg, len] = at(r), a = (deg * Math.PI) / 180, c = Math.cos(a), d = Math.sin(a), w = 0.7 + len * 0.07;
    const mid = (k: number) => `${n1(x + c * len * 0.42 - d * w * k)} ${n1(y + d * len * 0.42 + c * w * k)}`;
    return `M${n1(x)} ${n1(y)}Q${mid(2.200)} ${n1(x + c * len)} ${n1(y + d * len)}Q${mid(-0.6)} ${n1(x)} ${n1(y)}z`;
  }).join("");
}
/** A joint of a limb: where its middle is, and half its width there. */
type Joint = [number, number, number];
interface Limb { joints: Joint[]; toes: Joint[][]; /** Where each edge's outline begins (0-1); before that the limb is part of the body. */ from: [number, number]; /** Which edge is in shadow. */ shade: 1 | -1; /** Shaggy stretch of the other or same edge. */ fur?: [1 | -1, number, number]; fill?: string; dark?: string; claw?: number }

/** Straight bones from joint to joint with hard corners; only the thickness swells and narrows. Answers for points across it (-1 to 1 is edge to edge). */
function sweep(joints: Joint[], fur?: Limb["fur"]) {
  const STEP = 8, last = joints.length - 1, J = (i: number) => joints[Math.max(0, Math.min(last, i))]!, mid: Joint[] = [];
  const bone = (i: number): P => { const a = J(Math.max(0, Math.min(last - 1, i))), b = J(Math.max(0, Math.min(last - 1, i)) + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let i = 0; i < last; i++) for (let k = 0; k < STEP; k++) {
    const t = k / STEP, [a, b, c, d] = [J(i - 1)[2], J(i)[2], J(i + 1)[2], J(i + 2)[2]];
    mid.push([J(i)[0] + (J(i + 1)[0] - J(i)[0]) * t, J(i)[1] + (J(i + 1)[1] - J(i)[1]) * t, 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)]);
  }
  mid.push(J(last));
  const N = mid.length - 1;
  // Where two bones meet: the way the corner points, how sharp it is, and which edge is inside the bend.
  const corner = (j: number) => { const [ux, uy] = bone(j - 1), [vx, vy] = bone(j), l = Math.hypot(ux + vx, uy + vy) || 1, cos = l / 2; return { nx: -(uy + vy) / l, ny: (ux + vx) / l, cos: Math.max(0.35, cos), inner: Math.sign(ux * vy - uy * vx) }; };
  const at = (i: number, share: number): string => {
    const [x, y, w] = mid[i]!, j = Math.round(i / STEP), near = J(j);
    if (j > 0 && j < last) {
      const c = corner(j), inside = Math.sign(share) === c.inner, reach = near[2] * Math.abs(share) * Math.sqrt(1 / c.cos ** 2 - 1);
      if (i === j * STEP || (inside && Math.hypot(x - near[0], y - near[1]) < reach)) { const k = near[2] * share * (inside ? 1 / c.cos : Math.min(1.300, 1 / c.cos)); return `${n1(near[0] + c.nx * k)} ${n1(near[1] + c.ny * k)}`; }
    }
    const [ux, uy] = bone(Math.floor(i / STEP)), k = w * share + (fur && share === fur[0] && i % 2 && i / N > fur[1] && i / N < fur[2] ? fur[0] * 8 : 0);
    return `${n1(x - uy * k)} ${n1(y + ux * k)}`;
  };
  const edge = (share: number | ((u: number) => number), a = 0, b = N) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => at(a + i, typeof share === "number" ? share : share((a + i) / N)));
  return { N, mid, at, edge };
}

/** One limb, shoulder to claws, as a single shape: it is outlined all at once and then filled, so no joint shows a seam. */
function limb({ joints, toes, from, shade, fur, fill = PELT, dark = DEEP, claw = 24 }: Limb): string {
  const arm = sweep(joints, fur), fingers = toes.map((t) => sweep(t)), whole = (t: ReturnType<typeof sweep>) => `M${t.edge(1).join("L")}L${t.edge(-1).reverse().join("L")}z`;
  const claws = fingers.map((f) => { const [x, y, w] = f.mid[f.N]!, q = f.mid[f.N - 2]!, l = Math.hypot(x - q[0], y - q[1]), ux = (x - q[0]) / l, uy = (y - q[1]) / l, o = (a: number, b: number) => `${n1(x + ux * a - uy * b)} ${n1(y + uy * a + ux * b)}`; return `M${o(-3, w)}Q${o(claw * 0.5, w * 1.100)} ${o(claw, 0)}Q${o(claw * 0.4, -w * 0.6)} ${o(-3, -w)}z`; }).join("");
  const outline = `M${arm.edge(1, Math.round(from[0] * arm.N)).join("L")}L${arm.edge(-1, Math.round(from[1] * arm.N)).reverse().join("L")}`;
  const [px, py, pw] = arm.mid[arm.N]!, r = n1(pw * 0.92), palm = `M${n1(px - pw * 0.92)} ${n1(py)}a${r} ${r} 0 1 0 ${n1(pw * 1.840)} 0a${r} ${r} 0 1 0 ${n1(pw * -1.840)} 0z`;
  const shadow = (t: ReturnType<typeof sweep>, start: number) => { const a = Math.round(start * t.N); return `M${t.edge(shade, a).join("L")}L${t.edge((u) => shade * Math.min(1, 0.12 + 0.88 * Math.max(0, 1 - (u - start) / 0.22) ** 2 + 0.88 * Math.max(0, (u - 0.74) / 0.26) ** 1.500), a).reverse().join("L")}z`; };
  return `${path(claws, "#ece2d0", ` stroke="${INK}" stroke-width="3" stroke-linejoin="round"`)}${ink(outline, INK, 7)}${ink(fingers.map(whole).join("") + palm, INK, 7)}
    ${path(whole(arm), fill)}${path(palm, fill)}${fingers.map((f) => path(whole(f), fill)).join("")}${path(shadow(arm, Math.min(...from)), dark)}${fingers.map((f) => path(shadow(f, 0.25), dark)).join("")}${ink(fingers.map((f) => `M${f.at(3, shade)}L${f.at(8, shade)}M${f.at(9, -0.5)}L${f.at(10, 0.2)}`).join(""), INK, 2, ` opacity=".7"`)}`;
}
const PELT = "url(#nlw-fox-b)", DEEP = "#9c2c0c", LINED = ` stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"`;
const KURAMA: Titan = {
  // Lean and long-limbed: high back, narrow waist, one foreleg reaching out. Drawn on a 640-wide sheet, facing the other way.
  torso: `<defs>${linear("nlw-fox-b", `gradientUnits="userSpaceOnUse" x1="0" y1="260" x2="0" y2="800"`, "0 #f08a1e", ".5 #e87a14", "1 #d6660e")}</defs><g transform="matrix(-.3 0 0 .3 101 -186)">
    ${limb({ joints: [[596, 462, 30], [622, 498, 25], [650, 540, 16], [694, 562, 18]], toes: [[[684, 558, 9], [718, 560, 10], [742, 578, 6]], [[688, 566, 10], [712, 584, 10], [730, 606, 6]], [[680, 570, 10], [688, 596, 10], [690, 620, 6]]], from: [0, 0], shade: 1, fill: "#b8460e", dark: "#741d07", claw: 20 })}
    ${path("M232 314C246 284 272 264 304 263 346 265 376 290 402 306 454 308 502 346 524 396L500 440 458 480C420 470 340 470 300 482L262 440z", PELT, LINED)}${path("M286 446C340 424 420 440 470 408L524 396 500 440 458 480C420 470 340 470 300 482z", DEEP)}${path("M402 306C426 330 442 362 446 402L462 404C462 366 446 330 424 308z", DEEP, ` opacity=".85"`)}
    ${ink("M330 290C326 320 330 350 340 380M372 300C380 330 380 356 374 380M296 284C288 300 286 316 288 330M470 330C490 346 502 366 506 388", "#8a2a0a", 4, ` opacity=".7"`)}
    ${limb({ joints: [[430, 420, 50], [510, 414, 46], [598, 408, 34], [588, 450, 38], [560, 560, 19], [548, 598, 27]], toes: [[[562, 590, 11], [606, 600, 12], [638, 624, 7]], [[556, 602, 12], [588, 632, 12], [604, 662, 7]], [[546, 606, 12], [554, 644, 12], [558, 676, 7]], [[534, 598, 11], [516, 626, 11], [508, 654, 7]]], from: [0.02, 0.13], shade: 1, fur: [-1, 0.41, 0.7] })}
    ${limb({ joints: [[272, 342, 50], [212, 382, 60], [132, 428, 38], [136, 460, 36], [150, 546, 17], [118, 560, 19], [82, 570, 20]], toes: [[[94, 556, 10], [52, 548, 11], [20, 562, 6]], [[86, 564, 11], [46, 570, 11], [16, 588, 6]], [[90, 572, 11], [58, 592, 11], [34, 612, 6]], [[108, 572, 10], [92, 598, 10], [78, 618, 6]]], from: [0, 0.22], shade: -1 })}
    ${limb({ joints: [[288, 356, 50], [262, 446, 50], [238, 540, 36], [270, 574, 43], [368, 680, 25], [412, 722, 37]], toes: [[[430, 712, 13], [474, 716, 14], [502, 742, 8]], [[428, 726, 13], [470, 744, 14], [498, 780, 8]], [[416, 736, 14], [440, 768, 14], [452, 804, 8]], [[398, 736, 14], [396, 770, 14], [390, 810, 8]], [[384, 726, 13], [362, 756, 13], [348, 794, 8]]], from: [0.1, 0.28], shade: 1, fur: [1, 0.41, 0.64], claw: 32 })}
    ${ink("M508 374C532 384 548 398 554 418M552 470C552 496 546 520 540 540M196 350C172 376 160 398 156 424M128 474C132 498 138 516 142 530M262 566C288 598 316 630 344 658", "#8a2a0a", 4, ` opacity=".75"`)}${ink("M372 716L370 742M394 712L396 736M418 710L430 736M436 708L456 726", DEEP, 4)}${ink("M300 560C326 588 350 622 376 656", "#8a2a0a", 3, ` opacity=".6"`)}
    ${path(tufts(81, 16, (r) => [244 + r() * 60, 420 + r() * 26, 84 + r() * 16, 20 + r() * 14]), DEEP, ` opacity=".75"`)}${path(tufts(82, 18, (r) => [258 + r() * 130, 280 + r() * 60, 62 + r() * 50, 20 + r() * 20]), "#b04a10", ` opacity=".8"`)}${path(tufts(83, 14, (r) => { const u = r(); return [232 + u * 110 + r() * 20, 550 + u * 100 + r() * 16, 40 + r() * 14, 22 + r() * 18]; }), "#b04a10", ` opacity=".85"`)}${path(tufts(84, 12, (r) => [150 + r() * 50, 372 + r() * 76, 104 + r() * 16, 20 + r() * 16]), "#b04a10", ` opacity=".85"`)}${path(tufts(85, 10, (r) => [470 + r() * 100, 400 + r() * 16, 8 + r() * 10, 20 + r() * 18]), "#b04a10", ` opacity=".85"`)}</g>`,
  head: `<defs>${linear("nlw-fox-h", `gradientUnits="userSpaceOnUse" x1="120" y1="40" x2="330" y2="600"`, "0 #d86a12", ".4 #f08c1e", "1 #d4620f")}${linear("nlw-fox-e", `gradientUnits="userSpaceOnUse" x1="560" y1="-60" x2="330" y2="260"`, "0 #a8400a", ".6 #e27a18", "1 #f08c1e")}${linear("nlw-fox-r", `gradientUnits="userSpaceOnUse" x1="230" y1="500" x2="560" y2="340"`, "0 #c4380c", ".5 #a02708", "1 #560f04")}${linear("nlw-fox-t", `gradientUnits="userSpaceOnUse" x1="215" y1="0" x2="390" y2="0"`, "0 #d9d2c6", ".4 #8f8a84", "1 #57504c")}</defs>
    ${TURNED}
      ${path("M320 132L352 104 344 100 392 70 386 50 470 4 562-102 670-230 760-330 700-195 640-50 570 90 502 196 420 290 330 330 270 240z", "url(#nlw-fox-e)")}${path("M450 62L500 10 580-90 690-240C630-110 560 30 490 124 450 150 408 158 380 158 412 132 446 100 450 62z", "#7a1d06", ` opacity=".8"`)}${ink("M320 132L352 104 344 100 392 70 386 50 470 4 562-102 670-230 760-330", INK, 5)}
      ${path("M-90-330L0-80 84 60 146 160 150 300 200 380 330 380 420 290 330 130 362 72 345 60 330 68 316 54 300 62 286 48 270 58 254 46 240 56 180-20 85-134 0-240z", "url(#nlw-fox-h)")}${path("M112 184L103 202 109 216 97 230 104 244 91 260 99 274 87 292 98 302 89 320 102 327 95 344 108 352 103 372 111 388 108 440 109 500 114 545 121 574 150 592 200 596 262 566 330 500 380 440 400 380 300 372 190 372 134 300z", "url(#nlw-fox-h)")}
      ${path("M30-190L100-96 175-4 240 84 262 130 276 182 263 218C244 200 226 168 206 124 160 44 96-70 30-190z", "#8f2206")}${path("M96-72L170 20 228 96 258 140 270 190 264 206C246 180 232 152 210 120 170 60 130-10 96-72z", "#3a0a03", ` opacity=".7"`)}
      ${path("M218 214L224 238 229 214 237 246 245 240C247 290 243 326 246 350 262 372 262 386 240 394 222 400 204 392 200 378 216 368 212 338 210 306 209 268 212 240 218 214z", "#8f2608")}${path("M222 262L228 300 232 262 236 310 240 356C236 376 222 384 206 380 220 366 218 330 218 300z", "#4a0f04", ` opacity=".7"`)}${path("M338 236L308 260 312 266 288 282 276 292 262 322 286 312 304 288 316 272z", "#9c2c08")}${path("M330 244L300 274 276 304 290 298 310 270z", "#4a0f04", ` opacity=".6"`)}
      ${path("M207 484C226 452 246 420 272 402 310 392 352 394 386 384 408 366 416 334 442 312 480 298 530 280 580 236L560 290 600 288 556 326 596 340 546 360 580 388 524 392 552 428 496 424 508 456 456 450 440 486 414 520 404 494 390 480 372 480 354 487 330 505 290 536 250 562 214 584 197 580 196 546C190 524 194 504 207 484z", "url(#nlw-fox-r)")}
      ${path("M208 484C224 474 250 452 280 432 262 462 236 486 214 526 206 520 202 502 208 484z", "#f0801c", ` opacity=".85"`)}${path("M300 410C340 404 372 402 398 392 380 414 350 430 330 452 326 436 316 420 300 410z", "#e0480e", ` opacity=".6"`)}${path("M112 390C120 440 122 500 122 536L114 545 109 500 108 440z", "#a8380a", ` opacity=".8"`)}${path("M176 418C182 452 178 494 166 530 150 528 138 530 128 534 140 500 150 456 176 418z", "#ffb14a", ` opacity=".45"`)}
      ${path("M140 610L150 622 159 617 167 629 177 622 187 632 197 624 208 630 224 617 264 595 324 550 368 516 382 514 404 530 436 490 414 540 330 584 260 622 214 644 180 646 150 634z", "#8a1f06")}${path("M140 610L150 622 159 617 167 629 177 622 187 632 197 624 208 630 224 617 264 595 324 550 368 516 382 514 392 526 380 540 330 574 270 604 224 622z", "#e0600f")}
      ${path("M119 572L125 594 135 607 150 615 206 618 220 612 262 589 304 561 344 532 368 516 382 514 392 526 404 530 410 516 404 494 390 480 372 480 354 487 330 505 290 536 249 562 215 582 194 588 150 584z", INK)}${ink("M412 506C420 512 424 522 424 534M400 470C410 474 418 482 424 492M352 474C362 468 374 466 384 468", INK, 6.500)}
      ${Array.from({ length: 13 }, (_, i) => { const at = (u: number, k: number) => { const a = along(BITE[0], u), b = along(BITE[1], u); return `${n1(a[0] + (b[0] - a[0]) * k)} ${n1(a[1] + (b[1] - a[1]) * k)}`; }; const u = i / 13; return path(`M${at(u + 0.004, 0)}L${at(u + 0.018, 0.86)} ${at(u + 0.052, 1)} ${at(u + 0.07, 0.02)}z`, "url(#nlw-fox-t)"); }).join("")}
      ${path("M127 583L150 591 205 597 222 589 214 604 210 612 150 609 138 602z", "#e9e3d8")}${path("M204 596L213 622 224 588zM128 583L137 608 146 590z", "#fffaf0", ` stroke="${INK}" stroke-width="2"`)}${ink("M146 591L152 606 160 593 168 608 177 595 185 609 193 597 201 610 205 598", INK, 5)}
      ${path("M121 552C120 536 132 529 148 535 164 541 182 541 194 543 198 550 197 562 194 571 184 580 164 578 148 574 132 570 122 564 121 552z", INK)}${path("M130 541C142 536 156 544 172 547 160 552 142 551 130 541z", "#5a4348")}${ink("M150 580C146 584 140 584 134 582", INK, 6.500)}
      ${path("M-90-330L-52-220 2-86 66 80 117 208 133 226 134 262 129 290 134 330 145 352 167 378 170 410 163 440 177 415 187 386 184 366 161 330 150 290 146 160 102 50 48-70-18-200z", INK)}
      ${path("M207 484L216 450 234 412 252 386 246 366 252 362C272 384 328 368 372 325 412 288 456 242 502 194 590 70 680-160 760-330L722-200 672-48 616 110 562 236C520 276 470 296 440 312 418 334 410 366 386 386 352 394 310 392 272 402 246 420 226 452 207 484z", INK)}
      ${path("M700-170C645 0 540 180 436 280 490 262 560 190 604 100 645 10 676-80 700-170z", "#2e2430")}
      ${ink(BROW, INK, 6.500)}${ink("M246 352C240 340 252 326 266 312M163 332C172 352 184 366 200 366 210 364 216 352 214 338M205 400C214 392 226 396 232 404M236 404C240 398 248 394 254 396M196 404C202 410 206 420 206 430M152 462C154 470 153 478 152 484", INK, 5)}
      ${ink("M-90-330L0-240 85-134 180-20 240 56M112 184L103 202 109 216 97 230 104 244 91 260 99 274 87 292 98 302 89 320 102 327 95 344 108 352 103 372 111 388 108 440 109 500 114 545 121 574M240 56L254 46 270 58 286 48 300 62 316 54 330 68 345 60 362 72M580 236L560 290 600 288 556 326 596 340 546 360 580 388 524 392 552 428 496 424 508 456 456 450 440 486M141 611L150 622 159 617 167 629 177 622 187 632 197 624 208 630 224 617", INK, 6.500)}
      ${path(tufts(93, 11, (r) => [336 + r() * 56, 176 + r() * 40, 132 + r() * 10, 22 + r() * 18]), "#5a1204")}${path(tufts(94, 12, (r) => [430 + r() * 70, 96 + r() * 60, 128 + r() * 12, 24 + r() * 20]), "#4a0d03")}${path(tufts(95, 16, (r) => { const u = r(); return [418 + u * 90, 330 + r() * 100, -16 + r() * 34, 34 + r() * 34]; }), "#2a0602", ` opacity=".85"`)}${path(tufts(96, 9, (r) => [430 + r() * 70, 336 + r() * 90, -14 + r() * 30, 30 + r() * 26]), "#f0641a", ` opacity=".7"`)}${path(tufts(97, 12, (r) => [104 + r() * 14, 230 + r() * 130, 78 + r() * 20, 20 + r() * 18]), "#8a2606")}${path(tufts(98, 9, (r) => [176 + r() * 30, 40 + r() * 170, 82 + r() * 14, 24 + r() * 22]), "#a83c0a", ` opacity=".8"`)}
    </g>`,
  eyes: `${TURNED}<clipPath id="nlw-fox-l"><path d="M147 311C151 306 156 308 160 318 166 332 171 346 171 361 160 358 148 342 147 311z"/></clipPath><clipPath id="nlw-fox-i"><path d="M312 379C324 364 340 346 356 335 364 331 372 332 379 333 379 350 370 368 354 377 340 383 324 382 312 379z"/></clipPath>
    <g clip-path="url(#nlw-fox-l)"><path d="M140 300H180V370H140z" fill="#f4eeea"/><ellipse cx="163" cy="343" rx="11" ry="17" fill="#f0160e"/><ellipse cx="165" cy="343" rx="3" ry="11" fill="#5a0204"/></g><g clip-path="url(#nlw-fox-i)"><path d="M300 320H390V390H300z" fill="#f4eeea"/><circle cx="350" cy="355" r="20" fill="#f0160e"/><circle cx="350" cy="355" r="20" fill="none" stroke="#6d0305" stroke-width="3.500"/><circle cx="350" cy="356" r="11" fill="#ff4326" opacity=".8"/><ellipse cx="350" cy="353" rx="3.600" ry="13" fill="#3a0103"/></g>${ink("M312 379C326 362 342 344 360 333 368 329 374 330 380 331", INK, 6.500)}${ink("M147 310C151 304 157 307 161 317 166 331 171 346 172 362", INK, 5)}</g>`,
};

/* ---------- Gyūki ---------- */

const HORN = "M31-28C48-44 72-40 78-18 82 2 72 26 58 44 61 22 60 4 48-5L33-4z";
const STUB = "M31-28C48-44 72-40 78-18 80-8 79 0 77 8L55 7C56 2 53-2 48-5L33-4z";
const GRAIN = "#32202a";
const tooth = (x: number, y: number, w: number, h: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.300" fill="${c}"/>`;
const back = (seed: number, side: number) => { const r = dice(seed); return Array.from({ length: 13 }, (_, i) => { const y = -60 + i * 11, x = 16 + i * 2.500; return `M${side * x} ${n1(y + 14)}C${n1(side * (x + 30))} ${n1(y + 2)} ${n1(side * (x + 56))} ${n1(y + 12 + r() * 8)} ${n1(side * (x + 74 + r() * 20))} ${n1(y + 40 + r() * 14)}`; }).join(""); };
const GYUKI: Titan = {
  torso: `<defs>${linear("nlw-ox-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-92" x2="0" y2="84"`, "0 #8a606f", ".42 #553542", "1 #0e070b")}</defs>${mirror(path("M0-80C34-84 60-68 78-46 104-38 124-18 130 14 135 44 134 78 138 110L0 110z", "url(#nlw-ox-b)"))}
    ${ink(back(8, 1) + back(18, -1), "#23131b", 1.500, ` opacity=".8"`)}${mirror(`${ink("M10-79C40-80 62-64 78-45 104-37 123-17 129 14", "#c696a6", 1.500, ` opacity=".6"`)}${path("M94 0C110 10 120 40 118 110L100 110C104 70 102 30 94 0z", "#1c0f16", ` opacity=".7"`)}`)}<ellipse cx="0" cy="8" rx="56" ry="70" fill="#0b0508" opacity=".72"/>`,
  head: `<defs>${linear("nlw-ox-h", `gradientUnits="userSpaceOnUse" x1="0" y1="-48" x2="0" y2="76"`, "0 #73505d", ".4 #a37484", "1 #4a2f3a")}${linear("nlw-ox-n", `gradientUnits="userSpaceOnUse" x1="0" y1="-112" x2="0" y2="40"`, "0 #b98e9b", ".5 #7d5764", "1 #4a303a")}${linear("nlw-ox-l", `gradientUnits="userSpaceOnUse" x1="0" y1="-44" x2="0" y2="46"`, "0 #d0a5b2", ".5 #9a7080", "1 #6a4653")}</defs>
    ${mirror(`${path("M9-40C12-68 24-92 52-114 49-88 45-62 33-30z", "url(#nlw-ox-n)")}${path("M52-114C49-88 45-62 33-30L25-34C36-62 42-88 52-114z", "#2b1922", ` opacity=".75"`)}${ink("M14-52L31-46M17-64L36-57M22-76L40-70M29-88L44-83", GRAIN, 1.200)}`)}
    <g transform="scale(-1 1)">${path(HORN, "url(#nlw-ox-l)", ` stroke="#12080c" stroke-width="1.500"`)}${path("M78-18C82 2 72 26 58 44 61 22 60 4 48-5 62-6 68 0 70 4 74-4 76-10 78-18z", "#2b1922", ` opacity=".7"`)}${ink("M42-34L43-6M54-37L52-4M66-33L58 2M75-22L62 10", GRAIN, 1.200)}</g>
    ${path(STUB, "url(#nlw-ox-l)", ` stroke="#12080c" stroke-width="1.500"`)}${ink("M42-34L43-6M54-37L52-4M66-33L57 0", GRAIN, 1.200)}<ellipse cx="66" cy="7.500" rx="11" ry="4.200" fill="#c9a9a6" stroke="${GRAIN}" stroke-width="1.200"/><ellipse cx="66" cy="7.500" rx="5.500" ry="1.900" fill="none" stroke="#7a5560" stroke-width="1"/>
    ${mirror(`${path("M0-46L13-45C26-40 35-28 36-12L33 6 34 24 29 46 20 66 9 76 0 77z", "url(#nlw-ox-h)")}${path("M36-12L33 6 34 24 29 46 20 66 9 76 0 77 0 70 14 66 22 48 25 26 26 8z", "#3a232d", ` opacity=".8"`)}
      ${ink("M3-44L2-20M8-44L8-22M14-43L15-22M20-39L22-22M26-34L29-20M31-25L33-14M30 14L27 34M33 22L29 40M26 14L25 28", GRAIN, 1.300)}
      ${path("M5-6C8-13 26-17 33-9 35 3 28 12 17 12 9 11 5 4 5-6z", "#070305")}${path("M0-24L10-20 35-19 37-8C27-14 16-11 8-1L0 4z", "#83596a")}${ink("M8-1C16-11 27-13 36-8", "#12080c", 2)}${ink("M12-18L12-7M19-19L20-10M27-20L28-12", GRAIN, 1.200)}${ink("M14 15C22 17 28 14 32 8", "#c08d9d", 1.100, ` opacity=".6"`)}
      ${path("M0-8L6 2 13 18 17 30 12 36 0 37z", "#7d5866")}${ink("M3-2L4 20M7 6L10 22", GRAIN, 1.200)}${path("M0 23L10 24 16 31 11 37 0 38z", "#b8a48c")}${path("M4 30L10 29 11 33 5 34z", "#1c1013")}
      ${path("M0 39L17 37 27 33 27 48 19 66 0 70z", "#080205")}${tooth(0.300, 40, 5.200, 10, "#cfc3ab")}${tooth(6, 39.600, 5, 10, "#c2b59d")}${tooth(11.500, 38.800, 4.600, 9.500, "#ab9e88")}${tooth(16.600, 37.500, 4, 8.500, "#8d816e")}${tooth(21, 36, 3.200, 7, "#6b6154")}
      ${tooth(0.300, 58, 5, 9.500, "#b9ad96")}${tooth(5.800, 57.500, 4.600, 9, "#a89b86")}${tooth(10.900, 56, 4.200, 8.500, "#8d816e")}${tooth(15.600, 53.500, 3.600, 8, "#6b6154")}${ink("M25 34L24 48 18 62M29 32L27 48 20 65", "#5a3a47", 1.800)}
      ${path("M0 76L8 76C10 86 5 94 0 100z", "#4a2f3a")}${ink("M2 78L2 94M6 78L5 88", "#23131b", 1)}`)}`,
  eyes: mirror(`${path("M14.500-4C18-8 23-9.500 26.500-9 28-3 25 4 20.500 4.200 16.500 4 14 0 14.500-4z", "#5a1014")}${path("M16.300-4.200C19-7 22.500-8 25-7.800 26 -3 24 2.400 20.600 2.600 17.500 2.500 15.900-.500 16.300-4.200z", "#ff8370")}<circle cx="20.800" cy="-2.200" r="1.900" fill="#fff3e6"/>`),
};

/* ---------- The Ten-Tails: one eye, a pit of needles, arms like dead branches ---------- */

const BARK = ` stroke="#1d1713" stroke-width="1.300" stroke-linejoin="round"`;
/** Half of each lip, from the corner to the middle. The jaw hangs open like a trap, never round. */
const TOP: P[] = [[62, 6], [48, -5], [33, -13], [17, -19], [0, -8]], LOW: P[] = [[62, 6], [52, 33], [38, 57], [22, 76], [0, 83]];
/** Long uneven fangs along a lip. `aim` is how far each reaches towards the other lip. */
function tusks(from: P[], to: P[], count: number, seed: number, aim: number, w: number, shift: number): string {
  const r = dice(seed);
  return Array.from({ length: count }, (_, i) => {
    const u = (i + shift) / count, a = along(from, u - w), b = along(from, u + w), m = along(from, u), t = along(to, u + 0.03);
    const far = aim * (0.62 + r() * 0.62) * (u < 0.2 ? 0.75 : 1), sway = (r() - 0.5) * 5;
    const tip: P = [m[0] + (t[0] - m[0]) * far + sway, m[1] + (t[1] - m[1]) * far], mid: P = [(b[0] + tip[0]) / 2 + 1.500, (b[1] + tip[1]) / 2];
    return `M${n1(a[0])} ${n1(a[1])}L${n1(tip[0])} ${n1(tip[1])}Q${n1(mid[0])} ${n1(mid[1])} ${n1(b[0])} ${n1(b[1])}z`;
  }).join("");
}
/** The dead wood growing out of its head and back: x, y, height, width, lean. */
const CROWN: number[][] = [[0, -58, 74, 9, 2], [15, -56, 56, 9, 7], [29, -50, 48, 9, 14], [43, -42, 38, 9, 20], [58, -36, 40, 9, 24], [22, -46, 30, 8, 6], [8, -48, 36, 8, 3], [74, -32, 26, 8, 20], [38, -36, 22, 7, 12]];
const JUBI: Titan = {
  torso: `<defs>${linear("nlw-ten-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-76" x2="0" y2="76"`, "0 #a39584", ".45 #6d6054", "1 #171210")}${linear("nlw-ten-a", `gradientUnits="userSpaceOnUse" x1="60" y1="-70" x2="150" y2="50"`, "0 #6d6054", ".5 #a89a88", "1 #5a4e44")}</defs>
    ${mirror(`${CROWN.map(([x, y, h, w, l]) => path(`M${x! - w!} ${y! + 14}L${x! - w! * 0.5 + l! * 0.3} ${y! - h! * 0.5}L${x! + l!} ${y! - h!}L${x! + w! * 0.6 + l! * 0.3} ${y! - h! * 0.45}L${x! + w!} ${y! + 14}z`, "url(#nlw-ten-b)", BARK) + ink(`M${x} ${y! + 6}L${x! + l! * 0.8} ${y! - h! * 0.8}`, "#2b221c", 1)).join("")}
      ${path("M0-62C44-64 78-48 92-22 104 6 100 50 84 110L0 110z", "url(#nlw-ten-b)", BARK)}${path("M92-22C104 6 100 50 84 110L58 110C76 60 82 14 70-24z", "#1d1713", ` opacity=".5"`)}
      ${path("M62-46C84-66 112-80 140-78 154-76 158-62 150-52 130-52 108-40 92-10 80-14 68-28 62-46z", "url(#nlw-ten-a)", BARK)}${path("M150-52C130-52 108-40 92-10L84-14C96-42 118-58 146-62z", "#1d1713", ` opacity=".45"`)}
      ${path("M136-76C152-82 164-70 163-54 162-28 158-8 158 22L141 24C142 0 136-26 134-52z", "url(#nlw-ten-a)", BARK)}${path("M163-54C162-28 158-8 158 22L151 23C152-6 156-30 154-56z", "#1d1713", ` opacity=".45"`)}
      ${[[-22, 40], [-12, 50], [0, 54], [11, 50], [20, 40]].map(([x, y]) => path(`M${148 + x! * 0.2} 14L${n1(149 + x! * 0.75 - 4)} ${y! - 14}L${149 + x!} ${y! + 6}L${n1(149 + x! * 0.75 + 4)} ${y! - 15}L${n1(151 + x! * 0.35)} 16z`, "#8d7f6f", BARK)).join("")}
      ${ink("M72-44C92-60 114-68 136-68M142-66C150-50 150-24 149 6M146-40L154-38M144-20L154-18M100-52L106-44M118-62L122-54M48-46C62-30 70-8 70 16M36-50C50-30 58-6 58 22M78-10L88-6M76 12L90 16M72 34L88 40", "#2b221c", 1.300)}${ink("M66-48C86-64 112-76 138-74M4-60C40-62 72-48 88-24", "#d5c8b6", 1.300, ` opacity=".6"`)}`)}`,
  head: `<defs>${linear("nlw-ten-h", `gradientUnits="userSpaceOnUse" x1="0" y1="-66" x2="0" y2="84"`, "0 #cbbda9", ".45 #a59682", "1 #564a40")}${radial("nlw-ten-m", `gradientUnits="userSpaceOnUse" cx="0" cy="26" r="46"`, "0 #050203", ".6 #1c0708", "1 #4a1512")}${radial("nlw-ten-e", `cx=".5" cy=".6" r=".6"`, "0 #ff5a45", ".5 #c4141a", "1 #4a0508")}</defs>
    ${mirror(`${path("M0-66C12-68 24-60 32-48 46-38 64-24 74-4 74 14 64 36 50 60 38 80 24 94 12 100L0 101z", "url(#nlw-ten-h)", BARK)}${path("M32-48C46-38 64-24 74-4 74 14 64 36 50 60 38 80 24 94 12 100L0 101 0 92C20 88 38 66 52 40 62 20 66 4 60-6 48-20 36-32 26-46z", "#2b221c", ` opacity=".5"`)}${path("M0-58C10-58 18-52 24-44L14-50 0-52z", "#efe4d2", ` opacity=".6"`)}`)}
    ${mirror(`${path("M0-14L6-20 18-26 35-19 50-11 70 4 57 36 43 61 26 82 0 90z", "#5a211d")}${path("M0-8L17-19 33-13 48-5 62 6 52 33 38 57 22 76 0 83z", "url(#nlw-ten-m)")}${path(tusks(TOP, LOW, 9, 4, 0.42, 0.045, 0.6), "#6d5c46")}${path(tusks(LOW, TOP, 9, 9, 0.36, 0.045, 0.6), "#5d4e3b")}${path(tusks(LOW, TOP, 8, 21, 0.42, 0.056, 0.28), "#c9b994", ` stroke="#2b1c12" stroke-width=".7"`)}${path(tusks(TOP, LOW, 8, 12, 0.5, 0.058, 0.28), "#eadfc4", ` stroke="#2b1c12" stroke-width=".7"`)}
      ${ink("M0-14L6-20 18-26 35-19 50-11 70 4 57 36 43 61 26 82 0 90", "#1d1310", 2.200)}${ink("M59 1C55 9 53 17 54 27M53-3C48 7 46 18 48 36M46-6C43 2 42 8 42 14", "#1d1310", 3.400)}${ink("M59 1C55 9 53 17 54 27M53-3C48 7 46 18 48 36M46-6C43 2 42 8 42 14", "#8e4a40", 1.800)}${ink("M16-31L14-26M30-27L28-22M46-19L42-15M64-8L59-4M66 22L61 20M56 46L51 44M44 68L39 65M30 87L26 82", "#2b1c12", 1.400)}`)}
    ${path("M0-26C10-28 22-34 34-48 28-44 22-43 17-43L26-58 11-50 5-66 0-53-5-66-11-50-26-58-17-43C-22-43-28-44-34-48-22-34-10-28 0-26z", "#140c0b")}${path("M-22-41C-14-52 14-52 22-41 14-31-14-31-22-41z", "#5f1a1c")}
    ${mirror(ink("M38-36L46-30M48-24L55-17M36-44L40-52M30-32C40-26 50-14 55-4M24-30C32-26 38-20 42-14", "#3a2f27", 1.300))}`,
  eyes: `<clipPath id="nlw-ten-c"><path d="M-22-41C-14-52 14-52 22-41 14-31-14-31-22-41z"/></clipPath><g clip-path="url(#nlw-ten-c)"><g transform="translate(0 -41) scale(.56)"><circle r="25" fill="url(#nlw-ten-e)"/>${NINE}</g></g>${ink("M-22-41C-14-52 14-52 22-41 14-31-14-31-22-41z", "#0a0405", 2.200)}`,
  front: `<g class="mist">${path("M-210 66C-150 40-110 62-70 52-30 44 10 64 50 54 90 44 130 60 210 44V100H-210z", "#5f7268", ` opacity=".6"`)}</g>`,
};

export const TITANS: Record<number, Titan> = { 10: JUBI, 1: SHUKAKU, 2: MATATABI, 3: ISOBU, 4: SON, 5: KOKUO, 6: SAIKEN, 7: CHOMEI, 8: GYUKI, 9: KURAMA };
