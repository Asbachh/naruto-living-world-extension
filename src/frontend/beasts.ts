import { dice, ink, linear, mirror, n1, path, radial } from "./draw";

/**
 * The nine tailed beasts, looming out of the dark and lit by their own eyes
 * and chakra. Each has its canon head, build and tails. Tails show the pool:
 * one goes dark for every share of chakra spent.
 */
type TailKind = "fur" | "sand" | "flame" | "shrimp" | "spike" | "silk" | "slug" | "wing" | "tentacle";
interface BeastArt { name: string; tail: TailKind; color: string; dark: string; tip: string; head: string; eyes: string; body?: string }
const K = "#0b0605";
/** Teeth from a list of "x y, tip x y, x y" triangles. */
const teeth = (list: string, color = "#e9dcc0") => list.split(";").map((t) => path(`M${t}z`, color)).join("");

const SHOULDERS = "M0-14C30-20 52-8 72 6 98 18 116 44 124 90L0 90z";
export const BEASTS: Record<number, BeastArt> = {
  1: { name: "One-Tail", tail: "sand", color: "#b8935a", dark: "#5e4522", tip: "#1d2a63",
    head: mirror(`${path("M24-34L40-62 58-34 50-14z", "#a07c47")}${path("M35-36L41-53 52-33 47-22z", "#1b2654")}${path("M0-44L22-44 44-34 58-12 64 14 58 38 42 54 20 62 0 64z", "#b8935a")}${path("M44-34L58-12 64 14 58 38 42 54 20 62 0 64 0 56 26 48 44 26 48-2z", "#7d5f34")}
      ${path("M4-4L20-9 48-22 46-2 30 8 10 6z", K)}${path("M0 21L9 20 14 26 22 20 29 27 37 23 43 31 51 32 50 42 40 54 20 60 0 61z", "#1a0806")}${teeth("2 61,8 40,15 61;17 60,24 38,31 57;33 56,39 37,46 49;10 20,14 31,18 21;25 23,30 35,34 25", "#bda06a")}${path("M0 11L8 9 6 15 0 17z", K)}
      ${ink("M5-40Q14-36 10-27 18-24 14-17M24-40Q32-36 28-28 38-28 36-21M50-14Q44-8 52-3M56 4Q50 10 57 16M50 30Q42 30 40 38M0-32Q5-30 3-22M34 46Q28 44 24 52", "#1b2654", 3)}`),
    eyes: mirror(`<circle cx="28" cy="-5" r="6.600" fill="#ffcf33"/>${path("M28-10.500L29.300-6.300 33.500-5 29.300-3.700 28 .5 26.700-3.700 22.500-5 26.700-6.300z", K)}${path("M2-10L22-15 50-29 48-19 26-8 4-4z", "#8e6d3d")}`) },
  2: { name: "Two-Tails", tail: "flame", color: "#2c7fe6", dark: "#0c2c78", tip: "#9fe0ff",
    head: mirror(`${path("M10-36L30-60 32-78 42-64 52-74 52-52 60-22 40-10z", "#2368c9")}${path("M24-40L37-64 46-34z", "#071026")}${path("M0-40L20-40 40-30 58-40 54-18 74-20 60 0 78 8 60 16 66 36 48 34 40 50 22 60 0 64z", "#2c7fe6")}${path("M58-40L54-18 74-20 60 0 78 8 60 16 66 36 48 34 40 50 22 60 0 64 0 58 20 50 36 26 40-4z", "#1549a4")}
      ${path("M4-2L20-7 44-23 40-3 24 7 9 6z", "#050a1a")}${path("M0 13L8 11 6 18 0 21z", "#050a1a")}${path("M0 25L12 24 28 13 31 34 20 53 0 57z", "#23040f")}${path("M0 41Q10 38 14 49L0 54z", "#a8405c")}${teeth("3 25,6 31,8 25;10 25,15 41,19 20;22 18,25 27,28 14;9 56,13 42,18 53;3 57,5 50,8 56")}
      ${ink("M4-34Q14-28 7-18M20-36Q30-32 24-22 34-24 34-16M50-8Q42-2 50 6M54 22Q46 18 44 28M34 38Q28 34 27 44M6 8Q14 12 22 10", "#071026", 3)}${ink("M62-30Q68-42 62-52M72 14Q84 14 86 4", "#58b2ff", 2.400)}`),
    eyes: `${path("M-11 0L-38-15-33-2Q-22 5-11 0z", "#ffe14d")}${path("M11 0L38-15 33-2Q22 5 11 0z", "#58f07a")}` },
  3: { name: "Three-Tails", tail: "shrimp", color: "#7f8791", dark: "#3a4049", tip: "#8e2a36",
    head: `${mirror(`${path("M3-42L9-74 17-41zM22-39L36-68 38-32zM44-28L68-46 58-14zM56-8L84-10 60 4z", "#9aa1aa")}${path("M0-12L24-14 48-6 54 16 30 26 0 26z", "#5e1720")}${ink("M6-4Q14 4 10 18M20-6Q28 6 22 20M34-4Q42 6 38 18", "#34090f", 2.400)}${path("M0-46L16-44 38-36 56-18 74-20 60-3 40-2 22-10 0-6z", "#7f8791")}${path("M38-36L56-18 74-20 60-3 40-2 22-10 0-6 0-13 22-18 40-12z", "#4b525c")}
      ${path("M0 24L16 23 34 15 50 6 72 18 58 25 68 42 48 42 38 58 26 50 16 68 7 56 0 62z", "#737a85")}${path("M50 6L72 18 58 25 68 42 48 42 38 58 26 50 16 68 7 56 0 62 0 52 24 42 42 26z", "#414750")}${ink("M10-38L14-20M28-34L30-18M44-24L42-12M12 32L10 44M28 28L30 40", "#2c3139", 1.800)}${path("M0 23L16 22 34 14 32 20 16 28 0 29z", K)}`)}
      ${ink("M-38-2Q-26 6-12 5", "#1b0306", 4)}${path("M8 1L38-8 33 6 16 10z", "#120203")}`,
    eyes: `${path("M13 2L34-4 30 5Q21 9 13 2z", "#ff2d22")}${path("M24-2L25.800 2 24 6 22.200 2z", "#ffe14d")}` },
  4: { name: "Four-Tails", tail: "spike", color: "#b3261a", dark: "#4d0a08", tip: "#e6c393",
    head: mirror(`${path("M9-40Q-2-66 20-94 15-68 28-40z", "#d9c596")}${path("M20-94Q8-79 6.500-63L17-65Q16-78 20-94z", "#2a1711")}${path("M0-48L9-56 14-47 26-54 30-43 45-46 44-32 60-29 53-16 69-5 57 4 70 18 55 22 60 40 45 39 44 56 30 51 20 66 10 58 0 66z", "#b3261a")}${path("M45-46L44-32 60-29 53-16 69-5 57 4 70 18 55 22 60 40 45 39 44 56 30 51 20 66 10 58 0 66 0 50 24 46 36 22 40-8z", "#6e120d")}
      ${path("M0-16L18-20 34-12 37 6 33 28 22 47 0 51z", "#66785a")}${path("M34-12L37 6 33 28 22 47 0 51 0 45 18 38 28 14z", "#414f38")}${path("M4 0L16-3 36-11 31 5 14 9z", K)}${path("M2 13L10 10 9 16z", K)}${ink("M12 8Q18 14 16 20M22 10Q28 14 27 20M4-14L2-4", "#2c3826", 1.800)}
      ${path("M0 21L15 20 31 11 31 32 18 45 0 48z", "#210506")}<ellipse cx="0" cy="38" rx="9" ry="7" fill="#ff7a1c"/>${teeth("11 46,17 9,24 41;1 21,4 28,8 21;22 17,25 25,28 13")}`),
    eyes: mirror(`<ellipse cx="22" cy="-1" rx="6.400" ry="4.600" fill="#ffc928"/><circle cx="22" cy="-1" r="1.900" fill="#fff"/>${path("M0-14L12-11 42-25 42-10 24-5 8-1 0-4z", "#7f160f")}`) },
  5: { name: "Five-Tails", tail: "silk", color: "#dfe5f0", dark: "#5f6d8c", tip: "#c49a68",
    head: mirror(`${path("M9-36Q15-72 46-100 35-66 24-28z", "#dfe5f0")}${path("M46-100Q32-87 23.500-72L33-65Q39-82 46-100z", "#c49a68")}${path("M20-26L58-44 34-6z", "#aab6cc")}${path("M0-44L12-42 25-27 32-6 28 16 20 40 13 58 0 65z", "#dfe5f0")}${path("M25-27L32-6 28 16 20 40 13 58 0 65 0 57 8 48 14 22 18-2z", "#8b99b5")}${path("M0-42L5-42 0-68zM8-40L15-38 21-62z", "#c49a68")}
      ${path("M7-3L30-15 28-1 17 6z", "#071820")}${path("M8 1L17 8 28 2 19 21z", "#a81f2c")}${ink("M0 51L8 47 16 36M4 40L7 34", "#46536e", 2)}${ink("M6-30L10-14M0-24L2 0M16-24L20-14", "#a3b0c8", 1.600)}`),
    eyes: mirror(`${path("M11-3L28-11 26-3Q19 2 11-3z", "#35d0cc")}<ellipse cx="20.500" cy="-5.500" rx="1.700" ry="3" fill="${K}"/>`) },
  6: { name: "Six-Tails", tail: "slug", color: "#9f9bcb", dark: "#3c3763", tip: "#dcdcf5",
    head: mirror(`${path("M10-18Q4-46 17-64 31-68 31-54 21-40 27-10z", "#c3c4e4")}${path("M0-24L15-25Q32-18 36 4 48 24 52 74L0 74z", "#c3c4e4")}${path("M15-25Q32-18 36 4 48 24 52 74L22 74Q32 36 20-4z", "#7d79ac")}${path("M36 10Q41 30 39 46 44 50 43 34zM22 40Q25 58 22 68 29 66 27 48z", "#e8e8fa")}
      ${path("M-4 6C-4 0 4 0 4 6 4 14-4 14-4 6zM8 5C8 0 14-1 14 4 15 10 9 12 8 5zM18 3C18-1 23-2 23 2 24 7 19 8 18 3zM3 20C3 17 8 17 8 20 8 24 3 24 3 20zM13 17C13 14 17 14 17 17 17 20 13 20 13 17z", "#0d0920")}${path("M-34-20L34-20 30-10 0-16-30-10z", "#4d4878", ` opacity=".35"`)}${path("M13-62C15-68 30-70 31-58 31-48 16-46 13-62z", "#1a1535")}${ink("M27 2Q31 16 31 30M12 30Q18 36 18 46", "#ecebfb", 1.600, ` opacity=".45"`)}`),
    eyes: mirror(path("M16-63L28-56 25-53 18-57z", "#a892ff")) },
  7: { name: "Seven-Tails", tail: "wing", color: "#a85c14", dark: "#2c1204", tip: "#6fae4c",
    body: "M0 0L28 8 50-4 54 12 76 4 72 20 94 22 82 38 100 48 88 90 0 90z",
    head: mirror(`${path("M0-30L9-32 6-56 9-68 20-98 21-78 34-90 27-66 15-52 13-34z", "#34517f")}${path("M0-30L4-31 2-56 0-60z", "#7a9acb")}${path("M9-68L20-98 21-78 15-60z", "#1b2b4d")}${path("M34 24L54 34 62 56 50 78 50 56 38 42z", "#2a4270")}
      ${path("M0-38L13-38 34-28 47-10 62-18 53 8 42 27 27 40 11 50 0 45z", "#3f5f96")}${path("M34-28L47-10 62-18 53 8 42 27 27 40 11 50 0 45 0 34 26 26 40 6z", "#1c2c50")}${path("M0-30L14-30 32-20 43-9 14 1 0 5z", "#5a7bb3")}${ink("M8-30L9 1M20-27L23-3M33-19L34-6", "#24396a", 1.600)}
      ${path("M7 10L45-13 44 5 38 13 12 17z", "#020409")}${path("M0 0L6 4 49-21 47-13 7 11 0 30z", "#4a6aa3")}${path("M0 30L7 11 12 17 9 30 4 38 0 38z", "#24396a")}${ink("M14 24L36 20M12 31L30 28", "#0b1328", 1.800)}${path("M7 48L22 40 35 47 31 67 13 86 20 66 11 57z", "#34517f")}${path("M22 40L35 47 31 67 13 86 25 62z", "#162342")}${path("M0 45L7 48 4 60 0 64z", "#24396a")}`),
    eyes: mirror([[12.500, 8.600, 15.200], [19, 4.600, 14.400], [25.500, 0.700, 13.400], [32, -3.200, 12.400], [38.500, -7, 10]].map(([x, t, b]) => path(`M${x} ${t}L${x! + 3.600} ${t! - 2.200} ${x! + 3.600} ${b! - 0.500} ${x} ${b}z`, "#ff7a14")).join("")) },
  8: { name: "Eight-Tails", tail: "tentacle", color: "#9a7080", dark: "#3b222d", tip: "#d6b4c0",
    head: `${mirror(`${path("M20-36Q26-72 66-86 50-64 46-22z", "#bda996")}${path("M66-86Q46-79 35-62L49-53Q54-72 66-86z", "#6d5750")}${path("M0-46L12-52 16-43 32-38 46-22 50 0 44 24 34 46 18 60 0 62z", "#9a7080")}${path("M46-22L50 0 44 24 34 46 18 60 0 62 0 54 20 46 34 18 38-6z", "#5a3b48")}${path("M6 0L24-3 44-13 38 5 20 10z", K)}${path("M0 9L13 9 20 18 14 22 0 22z", "#6f4b59")}${path("M5 14L13 13 11 19z", K)}
      ${path("M0 25L16 25 31 31 36 42 28 50 14 53 0 53z", "#140509")}${path("M0 27L7 27 7 37.500 0 38zM8.500 27L15 27.500 15 37 8.500 37.500zM16.500 28L22 30 22 37.500 16.500 37zM23.500 31L29 33.500 28.500 39 23.500 38zM0 40.500L7 40 7 51 0 51.500zM8.500 40L15 39.500 14.500 50.500 8.500 51zM16.500 39.500L22 40 21 48.500 16.500 50zM23.500 40.500L28 41.500 26.500 47 23.500 48z", "#b8a98c")}${ink("M16 24L32 30 38 42M20 20L36 27", "#3b222d", 2)}${ink("M2-34L4-16M14-36L16-20M28-30L28-20M36 8L30 14M40 18L34 24", "#4a2d39", 2)}${path("M0 60L12 59 5 82 0 84z", "#4a2d39")}`)}
      ${path("M-44-16Q-76-28-88 8-68-8-46 8z", "#bda996")}${path("M-88 8Q-84-10-72-18L-66-7Q-78-4-88 8z", "#6d5750")}${path("M44-16L60-19 56-11 63-7 54-2 46 8z", "#bda996")}`,
    eyes: mirror(`${path("M13 3L36-6 31 4Q22 9 13 3z", "#fff1d0")}<circle cx="26" cy="1.200" r="1.900" fill="${K}"/>${path("M0-12L16-9 47-26 46-12 26-3 8 2 0 1z", "#6a4656")}`) },
  9: { name: "Nine-Tails", tail: "fur", color: "#e25f16", dark: "#5a1604", tip: "#ffb066",
    head: mirror(`${path("M12-30L34-94 46-76 54-46 44-16z", "#c9500f")}${path("M23-34L37-78 47-48 39-24z", "#120605")}${path("M0-40L14-37 36-28 52-10 70 6 56 8 66 24 50 22 54 38 39 34 33 46 21 58 10 66 0 68z", "#e25f16")}${path("M36-28L52-10 70 6 56 8 66 24 50 22 54 38 39 34 33 46 21 58 10 66 0 68 0 60 18 48 27 24 40 2z", "#8c2f07")}${path("M0-6L7 6 10 27 0 30z", "#f58a3c")}
      ${path("M5 3L14-7 32-17 47-36 45-15 36 0 21 10 10 10z", "#120605")}${path("M0 29L10 26 8 34 0 38z", "#120605")}${path("M0 42Q11 38 20 33L36 21 32 40 19 53 8 60 0 61z", "#240504")}${teeth("4 41,7 49,10 39;12 38,17 54,22 31;24 30,27 39,31 24;4 60,7 51,11 58;13 56,17 46,21 51")}
      ${ink("M5-32L10-15M0-24L4-10M16-32L22-20M12 14L15 24", "#8c2f07", 2)}${ink("M30 12L66 2M32 17L70 16M31 22L62 32", "#120605", 1.300)}`),
    eyes: mirror(`${path("M12 4L34-10 29 2Q21 8 12 4z", "#ff2416")}${path("M23-5L24.600 0 23 6 21.400 0z", "#160302")}`) },
};

/** One tail along a bending line: `a` is its angle from straight up, `bend` how far it turns on the way. */
function tail(kind: TailKind, a: number, bend: number, len: number, b: BeastArt, id: string, wave: number): string {
  const N = 22;
  const wide = { fur: 13, sand: 40, flame: 13, shrimp: 12, spike: 13, silk: 10, slug: 11, wing: 40, tentacle: 14 }[kind];
  const width = (t: number) => {
    if (kind === "fur" || kind === "silk") return wide * (0.5 + 0.8 * Math.sin(Math.PI * Math.min(1, t + 0.1))) * (1 - t ** 4);
    if (kind === "wing") return 2.500 + (wide - 2.500) * t ** 0.95;
    if (kind === "slug") return wide * (1 - 0.4 * t) * Math.sqrt(Math.max(0, 1 - t ** 9));
    if (kind === "shrimp") return t > 0.86 ? wide * (0.5 + (t - 0.86) * 7) : wide * (1 - 0.5 * t);
    return wide * (1 - t * 0.97);
  };
  const L: number[][] = [], R: number[][] = [], C: number[][] = [];
  let [x, y] = [0, 0];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const h = ((a + bend * t * t + wave * Math.sin(t * Math.PI * 2)) * Math.PI) / 180;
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
    fur: `${ink(strand(-0.45, 5, 19), b.tip, 1.1, ` opacity=".5"`)}${ink(strand(0.2, 3, 17), b.dark, 1.4, ` opacity=".7"`)}${ink(strand(-0.1, 9, 21), b.tip, 0.9, ` opacity=".45"`)}`,
    silk: `${path(shape(L, 17), b.tip)}${ink(strand(-0.4, 4, 18), "#fff", 1, ` opacity=".5"`)}${ink(strand(0.2, 4, 18), b.dark, 1.2, ` opacity=".6"`)}`,
    flame: `${ink(strand(-0.35, 3, 20), b.tip, 1.6, ` opacity=".75"`)}${ink(strand(0.3, 2, 16), "#050d26", 2.2, ` opacity=".8"`)}`,
    slug: `${ink(strand(-0.5, 3, 20), b.tip, 2, ` opacity=".65"`)}`,
    sand: ink(steps(3, 3).map((i) => `M${at(side(i, -1, 1))}Q${at(side(Math.min(N, i + 1), 0, 0))} ${at(side(i, 1, 0.5))}`).join(""), b.tip, 2.6),
    shrimp: `${ink(steps(2, 2, 19).map((i) => `M${at(L[i]!)}Q${at(C[i - 1]!)} ${at(R[i]!)}`).join(""), "#1d2127", 1.8)}${path(shape(L, 18), b.tip)}`,
    spike: steps(4, 2, 21).map((i) => [-1, 1].map((s) => path(`M${at(side(i - 1, s, 0.7))}L${at(side(Math.min(N, i + 1), s, 1).map((v, k) => v + (k ? -s * -Math.sin(C[i]![2]!) : s * Math.cos(C[i]![2]!)) * 6))}L${at(side(i + 1, s, 0.7))}z`, b.tip)).join("")).join(""),
    wing: `${ink([-0.72, -0.44, -0.18, 0.18, 0.44, 0.72].map((s) => strand(s, 5, 23)).join(""), "#4a1e05", 0.9, ` opacity=".75"`)}${ink(strand(a < 0 ? 1 : -1, 0, 23), b.tip, 2.4)}`,
    tentacle: steps(3, 2, 21).map((i) => { const w = width(i / N), [px, py] = side(i, a < 0 ? 1 : -1, 0.5); return `<ellipse cx="${n1(px!)}" cy="${n1(py!)}" rx="${n1(w * 0.3 + 0.4)}" ry="${n1(w * 0.24 + 0.4)}" fill="${b.tip}" stroke="${b.dark}" stroke-width=".8"/>`; }).join(""),
  }[kind];
  return `${path(shape(L), `url(#${id})`, kind === "wing" ? ` opacity=".88"` : ` stroke="${K}" stroke-width=".8"`)}${kind === "wing" ? "" : path(shape(C), "#000", ` opacity=".28"`)}${more}`;
}

const SHAPE: Record<TailKind, { spread: number; bend: (s: number) => number; wave: number; len: number }> = {
  fur: { spread: 88, bend: (s) => s * -30, wave: 11, len: 150 }, silk: { spread: 80, bend: (s) => s * 34, wave: 16, len: 148 }, slug: { spread: 88, bend: (s) => s * -58, wave: 10, len: 146 },
  tentacle: { spread: 84, bend: (s) => Math.sign(s) * (Math.abs(s) > 0.6 ? -150 : 130), wave: 16, len: 168 }, wing: { spread: 82, bend: (s) => s * 8, wave: 0, len: 220 },
  spike: { spread: 74, bend: (s) => s * -52, wave: 12, len: 156 }, shrimp: { spread: 66, bend: (s) => s * -46, wave: 6, len: 142 }, flame: { spread: 54, bend: (s) => s * -40, wave: 20, len: 152 }, sand: { spread: 0, bend: () => -100, wave: 0, len: 176 },
};

/** `now` and `max` are the beast's pool, or null while it sleeps behind its seal. */
export function beastArt(n: number, pool: { now: number; max: number } | null): string {
  const art = BEASTS[n]!;
  const per = pool ? pool.max / n : 1;
  const form = SHAPE[art.tail];
  const order = [...Array(n).keys()].sort((p, q) => Math.abs(p - (n - 1) / 2) - Math.abs(q - (n - 1) / 2) || p - q);
  const gid = `nlw-t${n}`;
  const tails = Array.from({ length: n }, (_, i) => {
    const s = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    // Chakra leaves the outer tails first, so the fan empties evenly.
    const lit = pool ? Math.max(0, Math.min(1, pool.now / per - order.indexOf(i))) : 0;
    const last = art.tail === "wing" && s === 0; // the beetle's one true tail
    const a = n === 1 ? 74 : s * form.spread;
    return { z: Math.abs(s), svg: `<g class="tail${lit ? " lit" : ""}" transform="translate(${n1(170 + s * 22)} 156)" opacity="${(0.13 + 0.87 * lit).toFixed(2)}">${last ? tail("tentacle", 97, -70, 150, { ...art, tip: "#a6e07c" }, "nlw-t7b", 8) : tail(art.tail, a, form.bend(s), form.len + 16 * Math.abs(s), art, gid, form.wave * (i % 2 ? 1 : -1))}</g>` };
  }).sort((p, q) => q.z - p.z).map((t) => t.svg).join("");
  const roll = dice(n);
  const embers = Array.from({ length: 26 }, () => `<circle cx="${n1(roll() * 340)}" cy="${n1(20 + roll() * 170)}" r="${n1(0.4 + roll() * 1.3)}" opacity="${n1(0.2 + roll() * 0.7)}"/>`).join("");
  const at = `translate(170 122) scale(.98)`;
  const cage = pool ? "" : n === 9
    ? `<g class="cage">${[20, 63, 106, 149, 191, 234, 277, 320].map((x) => `<rect x="${x - 4}" y="0" width="8" height="206"/><rect x="${x - 2.5}" y="0" width="1.600" height="206" class="hi"/>`).join("")}<rect x="0" y="22" width="340" height="7"/><rect x="0" y="178" width="340" height="7"/></g>` : "";
  return `<svg viewBox="0 0 340 206" class="nlw-art nlw-beast${pool ? "" : " asleep"}" style="--glow:${art.color}" aria-hidden="true"><defs>${radial(gid, `gradientUnits="userSpaceOnUse" cx="0" cy="0" r="168"`, "0 #0a0504", `.38 ${art.dark}`, `.78 ${art.color}`, `1 ${art.tail === "flame" || art.tail === "fur" ? art.tip : art.color}`)}${n === 7 ? radial("nlw-t7b", `gradientUnits="userSpaceOnUse" cx="0" cy="0" r="150"`, "0 #0a0504", ".5 #26481a", "1 #6fae4c") : ""}
    ${linear(`nlw-b${n}`, `x1="0" y1="0" x2="0" y2="1"`, `0 ${art.dark}`, "1 #050303")}${linear("nlw-fall", `x1="0" y1="0" x2="0" y2="1"`, ".5 #050303 0", "1 #050303 .92")}${radial("nlw-side", `cx=".5" cy=".5" r=".5"`, "0 #020101 .78", ".5 #020101 .5", "1 #020101 0")}${radial("nlw-edge", `cx=".5" cy=".55" r=".62"`, ".5 #000 0", "1 #000 .8")}</defs>
    <ellipse class="halo" cx="170" cy="110" rx="120" ry="70"/>${tails}<g class="embers">${embers}</g>
    <g transform="translate(170 140)">${mirror(path(art.body ?? SHOULDERS, `url(#nlw-b${n})`))}</g><g class="hd" transform="${at}">${art.head}</g><ellipse cx="212" cy="132" rx="58" ry="84" fill="url(#nlw-side)"/><rect width="340" height="206" fill="url(#nlw-fall)"/><rect width="340" height="206" fill="url(#nlw-edge)"/>
    <g class="eyes" transform="${at}">${art.eyes}</g>${cage}${pool ? "" : `<g transform="translate(170 ${n === 9 ? 74 : 166})"><path d="M-14-25L14-24 13 25-13 24z" fill="#d8c8a0" stroke="#5c421d" stroke-width="1.300"/><text y="9" text-anchor="middle" font-size="24" font-weight="700" fill="#7c1812">封</text></g>`}</svg>`;
}
