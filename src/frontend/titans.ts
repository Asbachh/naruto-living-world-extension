import { dice, ink, linear, mirror, n1, path } from "./draw";

/** Kurama and Gyūki as whole hunched figures: a low head in front of a huge back. */
export interface Titan { torso: string; head: string; eyes: string }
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

/* ---------- Kurama ---------- */

const FACE = "M0-50L12-47C26-38 38-32 48-28L72-40 64-25 83-24 69-12 80-5 64 0 70 11 55 9 57 20 46 17C41 36 33 56 24 73 17 85 8 90 0 90z";
const GUM: P[] = [[39, 19], [34.500, 33], [28.500, 47], [21, 60], [11, 68], [0, 70]];
const LIP: P[] = [[44, 23], [40, 41], [33.500, 58], [25, 73], [14, 82], [0, 84]];
const bite = fangs(GUM, LIP, 10, [6]);
const poly = (a: P[], b: P[]) => `M${a.map((p) => p.join(" ")).join("L")}L${[...b].reverse().map((p) => p.join(" ")).join("L")}z`;
export const KURAMA: Titan = {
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
export const GYUKI: Titan = {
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
