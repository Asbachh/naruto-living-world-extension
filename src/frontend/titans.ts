import { dice, ink, linear, mirror, n1, path, radial } from "./draw";

/** The nine beasts as whole figures, posed as the anime shows them: torso, then head, then glowing eyes. */
interface Titan { torso: string; head: string; eyes: string }
type P = [number, number];

/** A point part-way along a line of points. */
function along(line: P[], u: number): P {
  const k = Math.min(line.length - 1.001, Math.max(0, u * (line.length - 1)));
  const i = Math.floor(k), f = k - i, a = line[i]!, b = line[i + 1]!;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}
/** Interlocking fangs between an upper and a lower gum line. */
function fangs(up: P[], low: P[], n: number, long: number[]): { top: string; bottom: string } {
  const spike = (from: P[], to: P[], u: number, w: number, reach: number) => {
    const a = along(from, u - w), b = along(from, u + w), m = along(from, u), t = along(to, u);
    return `M${n1(a[0])} ${n1(a[1])}L${n1(m[0] + (t[0] - m[0]) * reach)} ${n1(m[1] + (t[1] - m[1]) * reach)} ${n1(b[0])} ${n1(b[1])}z`;
  };
  const row = (from: P[], to: P[], shift: number, big: number[]) => Array.from({ length: n }, (_, i) => spike(from, to, (i + shift) / n, 0.5 / n, big.includes(i) ? 1.250 : 0.72)).join("");
  return { top: row(up, low, 0.5, long), bottom: row(low, up, 0.98, []) };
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
    ${veins(4)}<ellipse cx="0" cy="26" rx="58" ry="62" fill="#120c07" opacity=".55"/>`,
  head: `<defs>${linear("nlw-sand-h", `gradientUnits="userSpaceOnUse" x1="0" y1="-50" x2="0" y2="70"`, "0 #dcc498", ".55 #b89d72", "1 #5a4630")}</defs>
    ${mirror(`${path("M22-38L64-66C64-46 58-32 46-18z", "#c2a87c")}${path("M30-38L64-66C62-48 57-36 47-24 42-32 37-36 30-38z", NAVY)}${path("M0-48C14-50 32-46 42-32 50-20 52-6 54 8 56 30 46 50 30 62 18 70 6 72 0 72z", "url(#nlw-sand-h)")}
      ${path("M50 6L58 24 50 28 54 42 43 44 42 58 30 58 26 70 16 64 10 74 0 70 0 34 34 20z", "#4b3a27")}${ink("M10 52L8 66M20 48L20 60M30 42L32 54M39 34L42 46", "#241910", 2)}
      ${path("M0 40L6 52 12 39 18 50 24 37 30 47 36 30 42 36 42 20 0 20z", "#0d0705")}${path("M0 8C10 4 26 4 36 12 42 18 40 26 36 32L31 42 25 32 18 45 12 34 6 47 0 35z", "#e2cda2")}${path("M20 12C30 12 38 16 38 24L36 32 31 42 25 32 22 38C28 28 28 18 20 12z", "#a08660")}
      ${path("M41 16L49 40 52 10zM35 26L40 44 44 22z", "#d9c396")}${path("M0 20L9 19C11 24 6 29 0 30z", "#0d0908")}
      ${path("M0 0C8 3 14 1 20-5 28-12 38-16 44-36 45-20 52-10 50 4 49 14 47 20 45 24 42 13 35 6 26 6 16 6 8 10 0 8z", "#11142a")}${ink("M2-8C8-2 16-6 22-12M4 12L10 14M5-16L6-8", "#7d6747", 1.500)}
      ${ink("M12-14C10-26 20-36 27-31 31-25 23-20 21-26M34-38C38-32 36-26 32-22M4-46C2-38 8-34 6-26M46-14C52-10 52-4 56 0", NAVY, 3)}`)}`,
  eyes: mirror(`<circle cx="31" cy="-3" r="3.900" fill="#ffd23c"/><circle cx="31" cy="-3" r="1.200" fill="#120a02"/>`),
};

/* ---------- Matatabi ---------- */

const NIGHT = "#04060f";
const swirl = (x: number, y: number, k: number, turnBy = 0) => `<g transform="translate(${x} ${y}) rotate(${turnBy}) scale(${k})">${path("M-2 26C-16 18-18-6-2-14 12-20 22-6 14 4 8 10-2 6 0-2 6 4 10-2 6-6 0-10-10-4-8 8-7 16-2 20 4 24z", NIGHT)}</g>`;
const MATATABI: Titan = {
  torso: `<defs>${linear("nlw-cat-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-90" x2="0" y2="80"`, "0 #3f98f0", ".4 #1c5cc4", "1 #040a22")}${radial("nlw-cat-p", `cx=".5" cy=".5" r=".5"`, "0 #8fd4ff .7", "1 #8fd4ff 0")}</defs>
    ${mirror(`${path("M0-72L10-88 18-74 34-86 38-70 56-76 58-58 78-66 76-46 96-46 90-28 112-22 102-6 122 6 108 18 126 34 112 44 126 62 116 72 128 110L76 110C80 70 72 44 58 30L0 40z", "url(#nlw-cat-b)")}<ellipse cx="74" cy="-22" rx="30" ry="22" fill="url(#nlw-cat-p)"/><ellipse cx="102" cy="42" rx="18" ry="28" fill="url(#nlw-cat-p)"/><ellipse cx="22" cy="-62" rx="26" ry="14" fill="url(#nlw-cat-p)"/>
      ${swirl(70, -28, 0.9, 10)}${swirl(100, 26, 0.75, -20)}${swirl(34, -58, 0.6, 40)}${path("M0-70L6-54 0-34zM50-62L48-44 58-50zM88-40L84-24 94-28zM112 40L98 58 110 56zM92 62L84 92 96 80z", NIGHT)}`)}
    <ellipse cx="0" cy="40" rx="66" ry="54" fill="#02030a" opacity=".7"/>`,
  head: `<defs>${linear("nlw-cat-h", `gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="86"`, "0 #2e86ea", ".5 #58b0ff", "1 #1746a0")}</defs>
    ${mirror(`${path("M0-42L8-56 14-43 24-50 44-94 52-52 58-30 80-38 68-16 88-12 70 2 80 14 60 16 62 30 48 28C44 44 36 60 28 74 20 84 8 88 0 88z", "url(#nlw-cat-h)")}${path("M30-48L43-80 47-46 40-34z", NIGHT)}${path("M58-30L80-38 68-16 88-12 70 2 80 14 60 16 62 30 48 28C44 44 36 60 28 74L30 50 44 18 48-8z", "#123c96")}
      ${path("M0-36L2.500-20 0-6zM8-42Q12-28 7-12 7-26 8-42zM17-42Q20-28 13-13 15-28 17-42zM27-38Q27-24 19-13 24-26 27-38zM36-30Q34-20 26-12 32-20 36-30zM50 1Q62-6 74-7 62 0 53 5zM48 10Q60 10 68 13 58 14 50 14zM44 19Q52 21 58 27 50 25 43 23zM20 13Q28 12 36 14 28 16 22 16z", NIGHT)}
      ${path("M4 3C14 8 24 2 32-5L50-22C50-6 42 9 28 12 18 14 8 11 4 3z", NIGHT)}${ink("M0-4L4 2M2 8L6 14", "#0d2f7d", 1.600)}
      ${path("M0 17L9 16C13 18 11 24 7 26L0 27z", "#3d3048")}${path("M0 28C12 33 26 29 42 16 42 38 32 64 20 81L0 86z", "#d5707c")}${path("M0 34C12 38 25 34 36 26 35 42 27 62 16 76L0 80z", "#2a0611")}${path("M0 50C9 46 15 52 14 62L9 75 0 78z", "#c0506a")}${ink("M0 54L0 70", "#7d2440", 1.600)}
      ${teeth("37 24,31 48,27 32;27 33,24 42,21 35;21 35,18 43,15 36;15 36,12.500 43,9 36.500;9 36.500,7 42,4 35.500;4 35.500,2 40,0 35;17 75,20 56,11 77;11 77,10 69,6 79;6 79,4 72,1 80", "#f3ead8")}`)}`,
  eyes: `<circle cx="-28" cy="2" r="4.300" fill="#ffd84a"/><circle cx="28" cy="2" r="4.300" fill="#2fe08a"/>`,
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
    <ellipse cx="0" cy="26" rx="50" ry="56" fill="#0a0305" opacity=".6"/>`,
  head: `<defs>${linear("nlw-turt", `gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="80"`, "0 #d3d8df", ".5 #9aa1ac", "1 #50565f")}</defs>
    ${mirror(`${path("M0-34C24-38 42-24 46-2L40 26 0 36z", "#7f868f")}${ink("M10 12L18 16M12 18L22 22M28 14L36 10", "#33373e", 1.600)}`)}
    ${path("M-46-2L-40 26 0 36 40 26 46-2 34-12 0 4-34-12z", "#23262c", ` opacity=".2"`)}${path("M-40-7L-24 1-8 10-10 13-26 5-41-3z", "#121317")}${ink("M-34-12L-26-2-30 10-22 20M-38 8L-28 9M-36 14L-26 14M-18-2L-12 3", "#2a2d33", 1.700)}
    <circle cx="23" cy="5" r="11.500" fill="#1c0508"/><circle cx="23" cy="5" r="9.800" fill="#8c1a20"/><circle cx="23" cy="5" r="6.800" fill="none" stroke="#4d0a10" stroke-width="1.300"/>
    ${mirror(path("M0-50L8-70 16-51 30-66 32-46 54-60 48-38 78-42 58-22 80-10 54-8 50 6 42-12 35-7 27-18 18-10 10-20 0 22", "url(#nlw-turt)", ` stroke="#22252b" stroke-width="1.300" stroke-linejoin="round"`))}${mirror(ink("M8-62L9-44M30-58L28-42M50-54L42-38M70-38L52-28M4-36L2-10M20-36L18-18M36-32L34-14", "#5b626d", 1.500))}
    ${mirror(`${path("M0 22L8 34 15 14 23 32 33 12 40 30 60 20 52 38 74 42 54 52 64 70 44 64 36 82 22 68 10 86 0 72", "url(#nlw-turt)", ` stroke="#22252b" stroke-width="1.300" stroke-linejoin="round"`)}${path("M40 30L60 20 52 38 74 42 54 52 64 70 44 64 36 82 22 68 10 86 0 72 0 60 24 54 40 44z", "#3b4049", ` opacity=".6"`)}${ink("M14 24L15 40M32 22L31 40M52 28L44 38", "#5b626d", 1.500)}`)}`,
  eyes: `<circle cx="23" cy="5" r="6" fill="#e0262a"/><circle cx="23" cy="5" r="3.400" fill="#ffd23c"/><circle cx="23" cy="5" r="1.200" fill="#2a0508"/>${path("M8-9L38-18 38-6 24-1 10 6z", "#34373d")}${ink("M10 6L24-1 37-6", "#0e0f12", 2.200)}`,
};

/* ---------- Son Gokū ---------- */

const SON: Titan = {
  torso: `<defs>${linear("nlw-ape-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-90" x2="0" y2="80"`, "0 #c22d0e", ".42 #7a1405", "1 #160302")}</defs>${mirror(`${path("M0-76L14-84 24-74 40-80 48-68 64-70 70-58 86-58 90-46 106-44 108-32 122-26 122-14 134-4 132 8 142 22 138 34 148 50 144 64 152 80 148 110 0 110z", "url(#nlw-ape-b)")}
    ${path("M58-40C84-44 110-26 116 2 118 24 106 40 88 42 96 20 90-14 58-40z", "#2c0502", ` opacity=".6"`)}${path("M116 2C132 24 140 60 140 110L96 110C104 84 104 60 88 42 106 40 118 24 116 2z", "#2c0502", ` opacity=".5"`)}${path("M0 40L34 44 54 62 50 110 0 110z", "#70806a")}${path("M34 44L54 62 50 110 30 110z", "#38432f")}
    ${ink("M52-46C80-48 108-30 114 0M62-34L74-22M80-20L92-6M70 54L78 72M100 60L108 82", "#2c0502", 1.700)}${ink("M24-74L40-80 48-68 64-70 70-58 86-58 90-46 106-44 108-32 122-26", "#ff7a45", 1.300, ` opacity=".55"`)}`)}`,
  head: `<defs>${linear("nlw-ape-h", `gradientUnits="userSpaceOnUse" x1="0" y1="-66" x2="0" y2="92"`, "0 #e23a14", ".5 #c42a0c", "1 #5a0f04")}${linear("nlw-ape-n", `gradientUnits="userSpaceOnUse" x1="0" y1="-112" x2="0" y2="-8"`, "0 #1a1412", ".2 #2a211d", ".26 #e6c793", "1 #c79f68")}</defs>
    ${mirror(`${path("M56-10L78-24C86-10 82 10 66 24z", "#b4c6ac", ` stroke="#1c0c06" stroke-width="1.300"`)}${ink("M62-4L76-14M64 4L76-2M66 12L72 8", "#5d6d55", 1.600)}
      ${path("M0-62L10-70 18-60 32-64 38-52 52-50 54-36 64-26 62-12 68 0 62 14 66 28 58 40 60 54 48 62 46 76 34 80 26 92 12 88 0 94z", "url(#nlw-ape-h)")}${path("M52-50L54-36 64-26 62-12 68 0 62 14 66 28 58 40 60 54 48 62 46 76 34 80 26 92 12 88 0 94 0 86 24 82 40 62 46 34 44 0z", "#701206")}
      ${path("M4-16L48-22 44 2 32 18 24 26 0 28z", "#a8bb9f")}${path("M44-16L44 2 32 18 24 26 18 20 30 8 38-8z", "#73866b")}
      ${path("M0 30L22 30 38 22C46 44 42 68 28 82L0 86z", "#22040f")}${path("M0 46C12 42 23 50 22 64L14 78 0 80z", "#8d3f68")}<ellipse cx="0" cy="62" rx="7" ry="10" fill="#1a0310"/>
      ${path("M0 31L7 31 7 42 4 44 0 43zM8 31L15 31 15 42 11.500 45 8 42zM16 31L23 30 22 40 18.500 43 16 40z", "#dcbf8e")}${path("M0 86L0 76 4 73 7 76 7 85zM8 85L8 75 11.500 72 15 75 15 84z", "#c5a674")}
      ${path("M24 29L37 24C42 42 41 58 36 74L27 72C31 58 30 42 24 29z", "#ecd1a0")}${path("M33 26L37 24C42 42 41 58 36 74L32 73C37 58 37 42 33 26z", "#a07d4d")}${path("M30.500 56L40.500 57C39.500 64 38 69 36 75L27 72C29 66 30 61 30.500 56z", "#1d1614")}
      ${path("M0-6L9-8 14 4C25 8 28 20 18 25L0 26z", "#c6d5bc")}${path("M10 15C15 13 19 16 18 20 14 22 10 20 10 15z", "#1c2616")}${ink("M2-2L8 2M22 24L30 14M0 8L6 10", "#5d6d55", 1.400)}${path("M0 25L20 26 40 16 44 26 26 33 0 32z", "#d8330f")}
      ${path("M12-5L42-14C42-4 36 5 26 6 18 6 14 1 12-5z", "#150a06")}
      ${path("M0-20C0-31 9-36 18-32 32-26 45-32 49-46 53-60 51-76 46-92L52-112 62-94C70-70 69-44 58-28 46-13 28-9 14-11 5-11 0-13 0-20", "url(#nlw-ape-n)", ` stroke="#1c0c06" stroke-width="1.300"`)}${path("M62-94C70-70 69-44 58-28 46-13 28-9 14-11 34-17 50-28 56-46 60-62 58-78 54-92z", "#5c3f20", ` opacity=".55"`)}${ink("M16-31C7-30 5-20 13-15M46-84L63-86M47-79L64-81M22-24L30-20", "#4a3018", 1.500)}
      ${ink("M10-62L12-50M30-58L30-46M44-44L42-36M58 20L52 30M54 44L46 52", "#5a0f04", 1.600)}`)}`,
  eyes: mirror(`${path("M15-4L41-12C40-3 34 3 26 4 20 4 17 0 15-4z", "#ffa21f")}<ellipse cx="28" cy="-3.500" rx="3.400" ry="2.700" fill="#fff6d8"/>${path("M10-6L43-18 43-12C32-10 22-6 14-1z", "#8a6638")}`),
};

/* ---------- Kokuō ---------- */

const TAN = "#c99a62";
const KOKUO: Titan = {
  torso: `<defs>${linear("nlw-horse-b", `gradientUnits="userSpaceOnUse" x1="20" y1="-120" x2="90" y2="70"`, "0 #eef2fb", ".45 #a9b9cf", ".8 #3f5570", "1 #0b131e")}</defs>
    ${path("M-30-54C-4-92 40-112 84-104L90-112 96-101 104-107 107-96 116-99 117-86C134-70 142-40 138-8 134 20 132 60 134 110L98 110C100 76 98 48 84 30 74 50 72 80 72 110L36 110C40 76 40 50 30 34 14 60 8 84 6 110L-24 110C-20 76-10 40-8 10z", "url(#nlw-horse-b)")}
    ${path("M117-86C134-70 142-40 138-8 134 20 132 60 134 110L118 110C112 60 120 10 114-30zM30 34C50 40 70 38 84 30 74 50 72 80 72 110L56 110C58 80 52 54 30 34z", "#2c4058", ` opacity=".6"`)}${ink("M96-60C88-36 90-10 84 28M52-20C46 0 40 18 30 34M108-52C112-30 108-10 100 6", "#3a4c63", 1.500)}${ink("M20-88L38-94 30-86 52-94M84-92L96-80M70-98L88-88", "#7f97b5", 3, ` opacity=".7"`)}${ink("M-28-56C-4-92 40-111 84-103", "#ffffff", 1.500, ` opacity=".8"`)}`,
  head: `<defs>${linear("nlw-horse-h", `gradientUnits="userSpaceOnUse" x1="-60" y1="-30" x2="-10" y2="90"`, "0 #ffffff", ".5 #dfe7f4", "1 #7d93b2")}${linear("nlw-horse-n", `gradientUnits="userSpaceOnUse" x1="-60" y1="-90" x2="-30" y2="10"`, "0 #ffffff", "1 #a4b6cf")}</defs>
    ${path("M-46-8C-46-46-38-78-16-104-14-76-20-46-24-16z", "url(#nlw-horse-n)", ` stroke="#5b6d86" stroke-width="1.200"`)}${path("M-34-78C-29-88-23-96-16-104-15-92-16-82-18-72z", TAN)}${path("M-74 12C-78-14-74-38-60-60-54-42-52-22-54-4z", "url(#nlw-horse-n)", ` stroke="#5b6d86" stroke-width="1.200"`)}${path("M-71-38C-68-46-65-53-60-60-57-52-55-44-54-36z", TAN)}
    ${path("M-112 66C-108 54-95 46-87 36-82 26-83 16-74 7-62-8-47-16-30-22-12-36 8-54 34-68L64-6C44 28 14 60-14 74-42 86-74 88-98 85-110 83-115 76-112 66z", "url(#nlw-horse-h)", ` stroke="#5b6d86" stroke-width="1.300"`)}
    ${path("M64-6C44 28 14 60-14 74-42 86-74 88-98 85-108 83-113 78-113 72-92 80-60 76-36 66-6 52 24 20 50-34z", "#7a91b2", ` opacity=".75"`)}${ink("M-111 68C-94 75-68 70-40 54", "#46587a", 1.700)}${ink("M-92 47L-86 44M0-10L8-24M6-6L14-18M-20-10C-10-20 0-28 14-34", "#5b6d86", 1.400)}
    ${path("M-46 0C-38-22-22-38 2-46-4-28-16-14-26 2z", "url(#nlw-horse-n)", ` stroke="#5b6d86" stroke-width="1.200"`)}${path("M-22-34C-15-40-7-44 2-46-1-38-6-31-11-25z", TAN)}${path("M-14 6C2-34 26-64 62-88 56-56 32-24 10 10z", "url(#nlw-horse-n)", ` stroke="#5b6d86" stroke-width="1.200"`)}${path("M36-68C44-76 52-82 62-88 59-75 53-62 46-50z", TAN)}${path("M-14 6C-6-14 4-32 16-47 14-26 4-6-4 8z", "#8fa5c2", ` opacity=".7"`)}
    ${path("M-80 36C-70 24-56 16-39 9-34 20-38 34-51 40-61 44-73 42-80 36z", "#c4283a")}${path("M-75 34C-66 25-55 19-43 15-41 24-45 31-53 34-61 38-69 37-75 34z", "#ccd8ec")}${path("M-80 34C-70 21-56 13-38 6L-40 13C-55 18-66 25-75 34z", "#1b2740")}`,
  eyes: `<circle cx="-57" cy="27.500" r="6.200" fill="#3fa9d6"/><circle cx="-57" cy="27.500" r="2.900" fill="#06121f"/><circle cx="-59" cy="25.500" r="1.200" fill="#fff"/>${path("M-77 32C-68 20-55 13-39 7L-41 15C-52 18-62 23-70 29z", "#1b2740")}`,
};

/* ---------- Saiken ---------- */

const SAIKEN: Titan = {
  torso: `<defs>${linear("nlw-slug-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-30" x2="0" y2="80"`, "0 #a9a3cc", ".5 #655e8c", "1 #110e1e")}</defs>${mirror(`${path("M44-4C60-14 72-34 82-52 90-64 106-60 106-46 106-20 104 14 92 36L88 60 82 40C70 46 56 42 48 34z", "url(#nlw-slug-b)", ` stroke="#2a2543" stroke-width="1.300"`)}${path("M0-10C40-14 66 6 78 36 90 56 100 84 102 110L0 110", "url(#nlw-slug-b)", ` stroke="#2a2543" stroke-width="1.300"`)}${path("M64 10C76 30 96 70 102 110L74 110C80 74 74 40 64 10z", "#2a2543", ` opacity=".6"`)}`)}
    ${path("M-66 34C-34 50 34 50 66 34 36 60-36 60-66 34z", "#2a2543", ` opacity=".8"`)}${ink("M-90-46C-88-30-90-14-94 0M88-40L86-22M-50 14L-50 26M46 10L46 24", "#eeecff", 1.800, ` opacity=".6"`)}`,
  head: `<defs>${radial("nlw-slug-h", `gradientUnits="userSpaceOnUse" cx="0" cy="-30" r="100"`, "0 #f1effc", ".45 #c5bfe2", "1 #6b6396")}</defs>
    ${mirror(`${path("M20-44C24-60 28-70 32-82L41-79C39-66 38-56 38-40z", "#b9b2da", ` stroke="#3a3459" stroke-width="1.200"`)}<ellipse cx="38" cy="-84" rx="6.600" ry="7.400" fill="#c6c0e2" stroke="#3a3459" stroke-width="1.200"/><ellipse cx="38.500" cy="-85" rx="3.200" ry="4.400" fill="#140f26"/>`)}
    ${mirror(path("M0-56C36-56 62-36 68-4 72 22 58 46 38 56 22 62 8 63 0 63", "url(#nlw-slug-h)", ` stroke="#3a3459" stroke-width="1.300"`))}${path("M36-46C58-34 70-14 69 8 68 30 56 48 38 56 20 62-20 62-38 56 0 52 40 34 44 0 46-18 42-34 36-46z", "#5a5284", ` opacity=".55"`)}
    ${[-46, -36, -25, -13, 0, 13, 25, 36, 46].map((x, i) => `<ellipse cx="${x}" cy="${n1(-1 + (x * x) / 170)}" rx="${[2.8, 3.6, 4.2, 4.8, 4.4, 5, 4.2, 3.4, 2.8][i]}" ry="${[4, 5, 6, 6.600, 6.200, 6.800, 5.600, 5, 3.800][i]}" fill="#17112c" stroke="#8880b0" stroke-width="1"/>`).join("")}
    ${path("M-54 28C-30 46 30 46 54 28 34 56-34 56-54 28z", "#3a3363", ` opacity=".75"`)}${path("M-6 42C-4 50-5 58-3 66-1 72 4 72 5 66 6 58 5 50 8 42zM-30 40C-29 46-30 50-28 55-26 58-23 58-22 54-22 48-23 44-20 40z", "#cfcae8")}
    ${ink("M-34-30C-36-20-30-14-34-4M-12-44C-14-36-10-32-12-24M14 10C12 20 16 26 13 36M-22 12L-23 26M36-26C34-18 38-12 36-6M44 14L42 24", "#ffffff", 1.900, ` opacity=".75"`)}`,
  eyes: `${mirror(`<circle cx="39" cy="-83.500" r="1.200" fill="#b7a2ff"/>`)}<circle cx="78" cy="38" r="27" fill="#d8e6ff" opacity=".07"/><circle cx="78" cy="38" r="27" fill="none" stroke="#a9f0d8" stroke-width="1.500" opacity=".7"/><circle cx="78" cy="38" r="25.300" fill="none" stroke="#f3a9d4" stroke-width="1.300" opacity=".55"/>${ink("M60 28C63 20 69 16 76 15", "#ffffff", 2.400, ` opacity=".7"`)}`,
};

/* ---------- Chōmei ---------- */

const STEEL = "url(#nlw-bug)";
const EDGE = ` stroke="#141b30" stroke-width="1.400" stroke-linejoin="round"`;
const limb = (d: string) => `${ink(d, "#141b30", 7)}${ink(d, "#5f74a3", 4.600)}${ink(d, "#93a8d2", 1.200, ` opacity=".7"`)}`;
const CHOMEI: Titan = {
  torso: `<defs>${linear("nlw-bug", `gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="50"`, "0 #90a5d0", ".5 #6379ab", "1 #34446e")}${linear("nlw-bug-a", `gradientUnits="userSpaceOnUse" x1="0" y1="-10" x2="0" y2="66"`, "0 #465a88", ".5 #3f6a58", "1 #33502a")}</defs>
    ${mirror(`${limb("M44 6L88-6 106 14 120 10")}${limb("M40 12L82 16 96 40 108 44")}${limb("M34 18L64 34 72 60 82 70")}`)}
    ${mirror(`${path("M0-6L22-4C26 20 22 50 18 110L0 110", "url(#nlw-bug-a)", EDGE)}${path("M15 2L23 6 23 14 16 12zM15 18L23 22 22 30 15 28zM14 34L22 38 21 46 14 44zM13 50L21 54 20 62 13 60z", "#9aa582")}`)}${ink("M-14 10Q0 18 14 10M-14 24Q0 32 14 24M-14 38Q0 46 14 38M-13 52Q0 60 13 52", "#14251c", 1.700)}`,
  head: `${path("M-14-14C-20-34-20-52-24-74-14-60-8-40-4-18z", STEEL, EDGE)}${ink("M-20-54L-14-56M-19-42L-11-45M-18-30L-8-33", "#24305a", 1.400)}
    ${mirror(`${path("M0-18L10-20C13-44 8-58 13-72 22-78 30-90 34-108L27-103 21-108C18-98 9-91 0-90", STEEL, EDGE)}${path("M10-20C13-44 8-58 13-72 22-78 30-90 34-108 27-92 16-86 7-74 5-56 8-40 6-20z", "#2b3b66", ` opacity=".7"`)}
      ${path("M46-32C44-56 50-76 62-94 64-74 70-54 66-32z", STEEL, EDGE)}${path("M58-32C60-52 60-74 62-94 64-74 70-54 66-32z", "#24305a", ` opacity=".7"`)}${path("M18-26C34-44 62-46 74-28L88 10C74 26 48 30 30 22L18 4z", STEEL, EDGE)}${path("M30 22C46 18 70 18 88 10 74 26 48 30 30 22z", "#0d1224")}${path("M74-28L88 10C82 16 74 20 66 23 70 4 68-14 60-36z", "#24305a", ` opacity=".6"`)}
      ${[0, 1, 2, 3].map((i) => path(`M${30 + i * 12} ${-10 - i}L${34 + i * 12} ${-11 - i} ${37 + i * 13} ${8 - i} ${33 + i * 13} ${9 - i}z`, "#0d1224")).join("")}${ink("M24-26C38-38 58-40 70-28", "#c3d2f0", 1.500, ` opacity=".7"`)}`)}
    ${mirror(`${path("M0-32L12-26 27-14 26 12 16 30 0 34", STEEL, EDGE)}${path("M0-12L20-17 22 6 14 13 0 14z", "#080b16")}${path("M0-32L12-26 27-14 21-13 0-8z", "#a0b3da")}${ink("M0 20L13 18M0 25L11 23M5 17L5 30M10 17L9 27", "#141b30", 1.500)}`)}`,
  eyes: mirror([1.500, 7.300, 13.100].map((x, i) => path(`M${x} ${n1(-6 - i * 1.300)}L${n1(x + 3.400)} ${n1(-7 - i * 1.300)} ${n1(x + 3.600)} ${n1(9.500 - i * 1.500)} ${n1(x + 0.200)} ${n1(10.500 - i * 1.300)}z`, "#ff9a3c")).join("")),
};

/* ---------- Kurama ---------- */

const FACE = "M0-50L12-47C26-38 38-32 48-28L72-40 64-25 83-24 69-12 80-5 64 0 70 11 55 9 57 20 46 17C41 36 33 56 24 73 17 85 8 90 0 90z";
const GUM: P[] = [[39, 19], [34.500, 33], [28.500, 47], [21, 60], [11, 68], [0, 70]];
const LIP: P[] = [[44, 23], [40, 41], [33.500, 58], [25, 73], [14, 82], [0, 84]];
const bite = fangs(GUM, LIP, 10, [6]);
const poly = (a: P[], b: P[]) => `M${a.map((p) => p.join(" ")).join("L")}L${[...b].reverse().map((p) => p.join(" ")).join("L")}z`;
const KURAMA: Titan = {
  torso: `<defs>${linear("nlw-fox-b", `gradientUnits="userSpaceOnUse" x1="0" y1="-76" x2="0" y2="74"`, "0 #a8460d", ".45 #63200a", "1 #100402")}</defs>${mirror(`${path("M0-70C24-74 44-62 56-44 66-40 74-36 80-30L88-32 91-27 101-27 104-21 113-20 114-14 122-11 121-5 128 1 125 7 131 14 127 19 131 29 127 34C124 56 124 80 128 110L88 110C94 76 92 52 80 38 56 48 26 50 0 50z", "url(#nlw-fox-b)")}
    ${path("M0 14C30 18 58 12 80-2L98-8C100 14 92 30 80 38 56 48 26 50 0 50z", "#220803", ` opacity=".85"`)}${path("M113-20L114-14 122-11 121-5 128 1 125 7 131 14 127 19 131 29 127 34C124 56 124 80 128 110L112 110C108 70 114 20 108-6z", "#220803", ` opacity=".6"`)}
    ${ink("M56-44C68-36 82-28 98-22M72-14C86-20 98-20 108-14M104-24C112-10 112 8 106 22M0-64C2-54 1-46 0-40", "#220803", 1.500, ` opacity=".75"`)}${ink("M10-71C28-71 44-60 56-44M66-38L79-31M91-28L99-25M104-22L111-18M113-15L119-10", "#f08a3a", 1.300, ` opacity=".5"`)}`)}`,
  head: `<defs>${linear("nlw-fox-h", `gradientUnits="userSpaceOnUse" x1="0" y1="-56" x2="0" y2="92"`, "0 #7d2c08", ".45 #d9681c", ".8 #c2560f", "1 #6a2206")}${linear("nlw-fox-e", `gradientUnits="userSpaceOnUse" x1="100" y1="-104" x2="20" y2="-10"`, "0 #f59345", "1 #93380a")}</defs>
    ${mirror(`${path("M6-34C22-60 50-88 106-108 102-76 80-44 54-16z", "url(#nlw-fox-e)")}${path("M101-102C93-74 73-46 53-22L45-8 37 9 18 12C19 2 25-8 33-20 47-50 68-80 101-102z", "#0d0a16")}${path(FACE, "url(#nlw-fox-h)")}
      ${path("M46 17C41 36 33 56 24 73 17 85 8 90 0 90L0 83 14 81 25 72 33 57 40 40z", "#571b05")}${path("M37-31L48-28 72-40 64-25 83-24 69-12 80-5 64 0 70 11 55 9 57 20 46 17 42 2z", "#8a3209")}
      ${path("M101-102C93-74 73-46 53-22L46-6 40 6 30 12 14 15 8 22C10 8 20-4 31-17 47-50 68-80 101-102z", "#0d0a16")}
      ${path("M0-14L5-3 11 4 6 12 4 26 0 28z", "#7a2406")}${path("M0 28L4 26 12 34 17 50 14 60 0 64z", "#ef8a3a", ` opacity=".55"`)}${path("M12 60L19 48 25 32 34 22 29 44 21 57z", "#6d2407", ` opacity=".55"`)}
      ${path(poly(GUM.map(([x, y]) => [x - 1.500, y - 2.500] as P), LIP), "#110306")}${path(bite.bottom, "#b7a88f")}${path(bite.top, "#efe4cd")}${ink(`M${GUM.map((p) => `${p[0]} ${p[1] - 1.500}`).join("L")}`, "#0d0406", 2.400)}${ink(`M${LIP.map((p) => p.join(" ")).join("L")}`, "#0d0406", 2)}
      ${path("M0 52L6 50 11 52 8 58 3 60 0 66z", "#0d0709")}${ink("M2 53.500L6 52", "#8a7f86", 0.900)}${ink("M3-34L5-22M13-36L17-26M0-40L0-30M8 14L13 22M6 24L11 30M18 22L27 21M20 28L29 28", "#3c1003", 1.500)}`)}
    ${mirror(`${path("M50-24L64-27 53-19zM52-14L70-18 55-9zM52-4L68-8 54 1zM49 6L62 5 51 11z", "#2a0c04", ` opacity=".8"`)}${path("M9-47L12-36 6-44zM20-41L21-31 16-38zM30-34L30-25 26-32z", "#4a1604", ` opacity=".8"`)}${ink("M50-28L70-38M63-24L80-23M67-11L77-5M62 1L68 9", "#ffa04c", 1, ` opacity=".6"`)}`)}`,
  eyes: mirror(`${path("M17 11C20 3 28-4 40-9 40 0 35 9 27 12 23 13 19 13 17 11z", "#b89a8a")}<circle cx="28.500" cy="3.600" r="6.400" fill="#e3170f"/><circle cx="28.500" cy="3.600" r="6.400" fill="none" stroke="#5d0505" stroke-width="1.200"/>${path("M29.500-3C31.200 1 30.600 7 27.800 10.500 26.400 6 27 0 29.500-3z", "#120203")}${path("M12 13C17 0 27-9 45-16L42-8C30-4 22 3 18 11z", "#0d0a16")}${ink("M17 12C22 15 30 13 36 7", "#0d0a16", 1.500)}`),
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

export const TITANS: Record<number, Titan> = { 1: SHUKAKU, 2: MATATABI, 3: ISOBU, 4: SON, 5: KOKUO, 6: SAIKEN, 7: CHOMEI, 8: GYUKI, 9: KURAMA };
