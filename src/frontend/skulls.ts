import { path } from "./draw";
import { blob, brush, flipped, lit, outline, sym, type Pt } from "./figure";

/**
 * The skull each beast grows in Version 2. It is worn like a hood: the upper half tips back over the forehead and the lower jaw hangs
 * under the chin, so the host's face burns in the open mouth. Only the right half is given.
 */
interface Skull {
  /** Drawn upright, with 0,0 between the eyes. `tip` lays it back. */
  half: Pt[];
  eye: Pt[];
  nose?: Pt[];
  cracks: Pt[][];
  /** Teeth around the face: distance from the middle, length, half width. */
  upper?: Array<[number, number, number]>;
  lower?: Array<[number, number, number]>;
  /** Lower jaw: half width, lowest point, thickness, half width of the chin. */
  jaw?: [number, number, number, number];
  blunt?: boolean;
  slime?: boolean;
}
const SKULLS: Record<number, Skull> = {
  // Shukaku, a raccoon dog: broad and round, heavy cheeks, a short blunt snout.
  1: { half: [[0, -114], [46, -110], [82, -82], [98, -44], [103, -4], [94, 30, 1], [68, 44], [52, 60], [47, 92], [32, 116], [0, 122]], eye: [[16, 0], [30, -32], [62, -44], [80, -22], [66, 8], [36, 16]], nose: [[2, 54, 1], [18, 58], [16, 76], [3, 82, 1]], cracks: [[[56, 20], [62, 34], [54, 44]], [[30, -104], [24, -86], [34, -74]]],
    upper: [[6, 7, 3], [15, 7, 3], [37, 20, 4], [46, 10, 3]], lower: [[7, 8, 3], [17, 14, 3.5], [29, 9, 3]], jaw: [60, 152, 13, 20] },
  // Matatabi, a cat: a high dome, huge eyes, almost no snout and two long fangs.
  2: { half: [[0, -118], [42, -112], [72, -86], [82, -54], [98, -26], [106, 8], [94, 36, 1], [64, 44], [50, 60], [46, 88], [28, 104], [0, 106]], eye: [[10, 8, 1], [26, -30], [62, -58, 1], [88, -32], [74, 6], [40, 18]], nose: [[0, 48, 1], [12, 46], [7, 58], [0, 62, 1]], cracks: [[[4, 68], [6, 84], [2, 98]], [[34, -108], [40, -92], [30, -80]], [[58, 26], [44, 34], [38, 50]]],
    upper: [[5, 6, 2.5], [12, 6, 2.5], [37, 32, 4], [46, 8, 2.5]], lower: [[6, 7, 2.5], [18, 17, 3.5], [29, 7, 2.5]], jaw: [58, 148, 10, 18] },
  // Isobu, a turtle: a wide helmet with a hooked beak and no teeth.
  3: { half: [[0, -100], [40, -104], [80, -88], [106, -50], [110, -6], [104, 42], [94, 86, 1], [64, 76], [32, 82], [11, 122, 1], [0, 114]], eye: [[26, -2, 1], [40, -34], [82, -56, 1], [92, -30], [80, -2], [52, 10]], nose: [[5, 34, 1], [14, 34], [15, 46], [6, 48, 1]], cracks: [[[108, 0], [78, 22], [44, 30], [2, 22]], [[0, -100], [6, -66], [0, -34], [0, 20]], [[40, -102], [36, -78], [60, -64], [100, -66]], [[48, 34], [44, 54], [52, 70]]],
    jaw: [64, 156, 17, 9] },
  // Son Goku, an ape: one heavy brow, a flat nose, great canines and a jaw wider than the face.
  4: { half: [[0, -120], [26, -114], [54, -98], [76, -76], [100, -58, 1], [102, -34], [86, -10], [86, 24], [78, 50], [76, 84], [58, 108], [0, 114]], eye: [[10, -2, 1], [22, -28], [64, -42, 1], [74, -22], [62, 4], [30, 12]], nose: [[0, 28, 1], [15, 32], [19, 50], [0, 58, 1]], cracks: [[[2, -34], [34, -50], [72, -60], [100, -56]], [[4, -44], [36, -62], [70, -72]], [[0, -118], [4, -92], [0, -60]], [[36, 34], [44, 60], [36, 90]]],
    upper: [[5, 8, 4.5], [15, 8, 4.5], [37, 27, 5], [47, 9, 4]], lower: [[5, 9, 4.5], [15, 9, 4.5], [27, 19, 4.5], [38, 9, 4]], jaw: [68, 160, 19, 32], blunt: true },
  // Kokuo, a horse with a dolphin's brow: long and narrow, eyes far to the sides, blunt teeth.
  5: { half: [[0, -120], [38, -116], [68, -94], [84, -64], [88, -34], [68, -8], [50, 28], [40, 78], [44, 122], [38, 154], [18, 170], [0, 172]], eye: [[38, -28, 1], [52, -60], [84, -76, 1], [86, -44], [68, -24], [50, -16]], nose: [[4, 100, 1], [14, 92], [24, 118], [20, 144], [6, 138, 1]], cracks: [[[4, -70], [10, -20], [6, 40], [4, 84]], [[44, 8], [34, 40], [30, 76]]],
    upper: [[5, 9, 4.5], [15, 9, 4.5], [38, 8, 4], [47, 8, 4]], lower: [[5, 11, 4.5], [15, 11, 4.5]], jaw: [58, 162, 13, 24], blunt: true },
  // Saiken, a slug: a slick dome that runs down over the face. It has no jaw.
  6: { half: [[0, -114], [48, -108], [84, -80], [100, -36], [100, 14], [90, 50], [60, 74], [24, 84], [0, 86]], eye: [[12, 16, 1], [30, -30], [74, -58, 1], [88, -28], [72, 10], [40, 26]], cracks: [[[74, -78], [92, -44], [90, -4]], [[62, 40], [60, 66], [66, 92]], [[20, 44], [24, 70], [20, 96]], [[0, -110], [6, -80], [0, -50]]],
    upper: [[36, 44, 5.5], [48, 86, 6.5], [6, 8, 4]], slime: true },
  // Chomei, a beetle: a horned shield with long slanted eyes, and pincers for a jaw.
  7: { half: [[0, -130], [26, -118], [62, -98], [94, -68], [106, -26], [94, 16], [70, 42], [44, 54], [26, 82], [0, 94]], eye: [[28, 4, 1], [48, -44], [90, -66, 1], [96, -30], [74, 4], [48, 14]], cracks: [[[0, -128], [4, -70], [0, 0], [0, 80]], [[20, -110], [26, -70], [16, -30]], [[62, 26], [44, 34], [26, 32]]],
    upper: [[6, 7, 3], [16, 6, 3]] },
  // Gyuki, an ox: a flat broad forehead, a heavy muzzle with great nostrils, and grinding teeth.
  8: { half: [[0, -114], [52, -114], [90, -102], [98, -76], [84, -52], [94, -26], [82, 0], [62, 24], [54, 66], [62, 112], [56, 146], [30, 162], [0, 164]], eye: [[38, -12, 1], [54, -46], [92, -64, 1], [92, -32], [72, -8], [54, -2]], nose: [[5, 100, 1], [22, 88], [38, 112], [32, 140], [8, 132, 1]], cracks: [[[0, -108], [8, -70], [0, -30], [4, 30]], [[30, -108], [38, -84], [28, -66]], [[50, 20], [38, 50], [42, 80]]],
    upper: [[5, 10, 5], [16, 10, 5], [39, 9, 4.5], [49, 9, 4.5]], lower: [[5, 12, 5], [16, 12, 5], [27, 11, 4.5]], jaw: [65, 164, 18, 34], blunt: true },
  // Kurama, a fox: slanted eyes, a long snout and long fangs.
  9: { half: [[0, -126], [36, -121], [66, -100], [80, -72], [84, -46], [92, -20], [98, 12, 1], [80, 26], [54, 36], [40, 70], [34, 112], [24, 142], [0, 150]], eye: [[14, -4, 1], [34, -34], [74, -56, 1], [80, -26], [66, 2], [36, 14]], nose: [[3, 88, 1], [16, 100], [15, 122], [4, 116, 1]], cracks: [[[24, 14], [30, 40], [26, 70]], [[40, -112], [32, -96], [42, -82]], [[0, 20], [2, 50], [0, 80]]],
    upper: [[5, 7, 2.5], [13, 7, 2.5], [36, 27, 4.5], [46, 12, 3.5]], lower: [[5, 7, 2.5], [18, 18, 4], [28, 10, 3], [36, 8, 3]], jaw: [60, 156, 12, 20] },
  // The Ten-Tails: a single eye, no nose, and teeth of every length.
  10: { half: [[0, -132], [30, -124], [62, -102], [88, -64], [100, -18], [98, 32], [92, 78], [82, 112, 1], [54, 96], [26, 90], [0, 88]], eye: [[0, -46], [34, -48], [68, -40, 1], [44, -4], [0, 14]], cracks: [[[4, -62], [36, -66], [76, -52]], [[30, -122], [26, -96], [40, -80]], [[74, 6], [60, 32], [66, 60]], [[20, 28], [30, 52], [22, 78]]],
    upper: [[4, 9, 3.5], [35, 30, 5], [43, 18, 4], [51, 26, 4]], lower: [[4, 14, 4], [13, 20, 4.5], [23, 15, 4], [33, 22, 4.5], [42, 14, 4]], jaw: [67, 164, 16, 32] },
};
/** Pincers that close below the chin, for the beetle. */
const PINCER: Pt[] = [[50, 14], [62, 10], [74, 44], [70, 96], [44, 138], [8, 158, 1], [34, 128], [54, 92], [58, 48]];
/** Lays a skull back over the head: its brow comes down to the hairline and the snout, now pointing at the viewer, turns short. The face starts at y 37. */
function tip(pts: Pt[], low: number): Pt[] {
  const snout = 30 / (low - 34);
  return pts.map(([x, y, c]) => { const at: [number, number] = [x * 0.62, y < 34 ? 5 + (y - 34) * 0.5 : 5 + (y - 34) * snout]; return c ? [...at, c] : at; });
}
/** Both halves of the lower jaw in one piece, from hinge to hinge. */
function mandible([w, low, t, chin]: [number, number, number, number]): string {
  const outer: Pt[] = [[w - 9, -4], [w - 3, 14], [w - 1, 44], [w + 3, 68], [w - 9, low - 36], [chin, low - 4]], inner: Pt[] = [[chin - t * 0.5, low - t - 2], [w - 10 - t * 0.7, low - 46], [w - t * 0.55 - 2, 70], [w - t * 0.5 - 4, 44], [w - t * 0.5 - 7, 14]];
  return blob([...outer, [0, low], ...flipped([...outer].reverse(), 0), ...flipped([...inner].reverse(), 0), [0, low - t], ...inner]);
}

export function skull(kind: number, bone: string, dark: string, flesh: string, burning: boolean): string {
  const s = SKULLS[kind] ?? SKULLS[9]!, [ink, shade, rim, white] = burning ? ["#5a0f08", "#ff7a58", "#ff5a34", "#ffe6d8"] : ["#2a1714", "#a58a6c", "#b59a7a", "#f6efe0"];
  const low = Math.max(...s.half.map(([, y]) => y)), lay = (pts: Pt[]) => tip(pts, low), both = (one: string) => `<g transform="scale(-1 1)">${one}</g>${one}`;
  const tooth = (x: number, y: number, h: number, w: number) => {
    if (s.slime) return `M${x - w} ${y}C${x - w * 0.9} ${y + h * 0.5} ${x - w * 0.5} ${y + h * 0.6} ${x - w * 0.6} ${y + h * 0.88}Q${x} ${y + h * 1.120} ${x + w * 0.6} ${y + h * 0.88}C${x + w * 0.5} ${y + h * 0.6} ${x + w * 0.9} ${y + h * 0.5} ${x + w} ${y}z`;
    return s.blunt && Math.abs(h) < 13 ? `M${x - w} ${y}L${x - w * 0.85} ${y + h}Q${x} ${y + h * 1.200} ${x + w * 0.85} ${y + h}L${x + w} ${y}z` : `M${x - w} ${y}Q${x - w * 0.8} ${y + h * 0.6} ${x - w * 0.3} ${y + h}Q${x + w * 0.9} ${y + h * 0.5} ${x + w} ${y}z`;
  };
  const ivory = (d: string, fill = white) => both(path(d, fill, ` stroke="${ink}" stroke-width="1.600" stroke-linejoin="round"`));
  const top = sym(lay(s.half)), brim = sym([[0, -10], [52, -32], [59, -12], [55, 6], [36, 21], [0, 32]]), jaw = s.jaw ? [mandible(s.jaw)] : kind === 7 ? [blob(PINCER), blob(flipped(PINCER, 0))] : [];
  const strands = s.jaw ? both(path(([[[14, 118], [16, 132], [22, s.jaw[1] - 10]], [[34, 100], [42, 110], [s.jaw[0] - 10, 108]], [[42, 74], [50, 80], [s.jaw[0] - 3, 74]]] satisfies Pt[][]).map((c) => brush(c, 5)).join(""), flesh)) : "";
  const under = s.jaw ? ivory((s.lower ?? []).map(([x, h, w]) => tooth(x, s.jaw![1] - s.jaw![2] * 0.6 - (x / s.jaw![0]) ** 2 * 34, -h - s.jaw![2] * 0.4, w)).join("")) : "";
  return `${strands}${under}${jaw.length ? outline(jaw, ink, 5) + lit("jw", jaw, bone, "", rim, 6, 0.8) : ""}
    ${s.slime ? "" : ivory((s.upper ?? []).map(([x, h, w]) => tooth(x, 28 - (x / 56) ** 2 * 20, h, w)).join(""))}${outline([brim], ink, 4.500)}${path(brim, bone)}${path(brim, shade, ` opacity=".75"`)}${s.slime ? ivory((s.upper ?? []).map(([x, h, w]) => tooth(x, 14 - (x / 56) ** 2 * 20, h, w)).join(""), bone) : ""}
    ${outline([top], ink, 4.500)}${lit("sk", top, bone, path(brush(lay(s.half.slice(1, -1)), 26), shade, ` opacity=".6"`), rim, 6, 0.75)}
    ${path(s.eye[0]![0] === 0 ? sym(lay(s.eye)) : blob(lay(s.eye)) + blob(flipped(lay(s.eye), 0)), dark, ` stroke="${ink}" stroke-width="1.600"`)}${s.nose ? both(path(blob(lay(s.nose)), dark)) : ""}
    ${kind === 10 ? `<g fill="none" stroke="#e2452c" stroke-width="2.200"><circle cy="-23" r="2"/><circle cy="-23" r="7"/><circle cy="-23" r="12"/></g>` : ""}${both(path(s.cracks.map((c) => brush(lay(c), 2.200)).join(""), ink, ` opacity=".7"`))}`;
}
