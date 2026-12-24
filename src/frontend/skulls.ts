import { path } from "./draw";
import { blob, brush, flipped, lit, outline, sym, type Pt } from "./figure";

/**
 * The skulls of Version 2: Kurama's from the sixth tail, and the Eight-Tails' ox. They are worn like a hood: the upper half tips back over the forehead and the lower jaw hangs
 * under the chin, so the host's face burns in the open mouth. Only the right half is given.
 */
interface Skull {
  /** Drawn upright, with 0,0 between the eyes. `tip` lays it back. */
  half: Pt[];
  eye: Pt[];
  nose: Pt[];
  cracks: Pt[][];
  /** Teeth around the face: distance from the middle, length, half width. */
  upper: Array<[number, number, number]>;
  lower: Array<[number, number, number]>;
  /** Lower jaw: half width, lowest point, thickness, half width of the chin. */
  jaw: [number, number, number, number];
  blunt?: boolean;
  /** Where the cheekbones come to rest; the muzzle hangs from there. */
  cheek: number;
}
const SKULLS: Record<number, Skull> = {
  // Gyuki, an ox: a flat broad forehead, a heavy muzzle with great nostrils, and grinding teeth.
  8: { half: [[0, -114], [52, -114], [90, -102], [98, -76], [84, -52], [94, -26], [82, 0], [62, 24], [54, 66], [62, 112], [56, 146], [30, 162], [0, 164]], eye: [[38, -12, 1], [54, -46], [92, -64, 1], [92, -32], [72, -8], [54, -2]], nose: [[5, 100, 1], [22, 88], [38, 112], [32, 140], [8, 132, 1]], cracks: [[[0, -108], [8, -70], [0, -30], [4, 30]], [[30, -108], [38, -84], [28, -66]], [[50, 20], [38, 50], [42, 80]]],
    upper: [[5, 10, 5], [16, 10, 5], [39, 9, 4.5], [49, 9, 4.5]], lower: [[5, 12, 5], [16, 12, 5], [27, 11, 4.5]], jaw: [65, 164, 18, 34], blunt: true, cheek: 5 },
  // Kurama, a fox: slanted eyes, a long snout and long fangs.
  9: { half: [[0, -112], [28, -112], [56, -98], [72, -70], [80, -44], [96, -20], [108, 14, 1], [84, 26], [58, 32], [42, 58], [34, 96], [30, 128], [18, 148], [0, 152]], eye: [[20, 2, 1], [34, -34], [80, -62, 1], [86, -30], [72, -4], [44, 12]], nose: [[3, 122, 1], [14, 124], [16, 138], [5, 144, 1]], cracks: [[[14, 14], [20, 56], [17, 104]], [[0, -100], [4, -62], [0, -20]], [[34, -104], [40, -86], [32, -74]], [[34, 44], [28, 70], [30, 92]]],
    upper: [[5, 7, 2.5], [13, 7, 2.5], [36, 27, 4.5], [46, 12, 3.5]], lower: [[5, 7, 2.5], [18, 18, 4], [28, 10, 3], [36, 8, 3]], jaw: [60, 164, 12, 13], cheek: -17 },
};
/** Lays a skull back over the head: its brow comes down to the hairline and the snout, now pointing at the viewer, turns short. The face starts at y 37. */
function tip(pts: Pt[], low: number, cheek: number): Pt[] {
  const snout = (35 - cheek) / (low - 34), dome = cheek < 0 ? 0.42 : 0.5;
  return pts.map(([x, y, c]) => { const at: [number, number] = [x * 0.62, y < 34 ? cheek + (y - 34) * dome : cheek + (y - 34) * snout]; return c ? [...at, c] : at; });
}
/** Both halves of the lower jaw in one piece, from hinge to hinge. */
function mandible([w, low, t, chin]: [number, number, number, number]): string {
  const outer: Pt[] = [[w - 9, -4], [w - 3, 14], [w - 1, 44], [w + 3, 68], [w - 9, low - 36], [chin, low - 4]], inner: Pt[] = [[chin - t * 0.5, low - t - 2], [w - 10 - t * 0.7, low - 46], [w - t * 0.55 - 2, 70], [w - t * 0.5 - 4, 44], [w - t * 0.5 - 7, 14]];
  return blob([...outer, [0, low], ...flipped([...outer].reverse(), 0), ...flipped([...inner].reverse(), 0), [0, low - t], ...inner]);
}

export function skull(kind: number, bone: string, dark: string, flesh: string, burning: boolean): string {
  const s = SKULLS[kind] ?? SKULLS[9]!, [ink, shade, rim, white] = burning ? ["#5a0f08", "#ff7a58", "#ff5a34", "#ffe6d8"] : ["#2a1714", "#a58a6c", "#b59a7a", "#f6efe0"];
  const low = Math.max(...s.half.map(([, y]) => y)), lay = (pts: Pt[]) => tip(pts, low, s.cheek), both = (one: string) => `<g transform="scale(-1 1)">${one}</g>${one}`;
  const tooth = (x: number, y: number, h: number, w: number) => s.blunt ? `M${x - w} ${y}L${x - w * 0.85} ${y + h}Q${x} ${y + h * 1.200} ${x + w * 0.85} ${y + h}L${x + w} ${y}z` : `M${x - w} ${y}Q${x - w * 0.8} ${y + h * 0.6} ${x - w * 0.3} ${y + h}Q${x + w * 0.9} ${y + h * 0.5} ${x + w} ${y}z`;
  const ivory = (d: string) => both(path(d, white, ` stroke="${ink}" stroke-width="1.600" stroke-linejoin="round"`)), [wide, chin, thick] = s.jaw;
  const top = sym(lay(s.half)), brim = sym([[0, -10], [52, -32], [59, -12], [55, 6], [36, 21], [0, 32]]), jaw = mandible(s.jaw);
  const strands = both(path(([[[14, 118], [16, 132], [22, chin - 10]], [[34, 100], [42, 110], [wide - 10, 108]], [[42, 74], [50, 80], [wide - 3, 74]]] satisfies Pt[][]).map((c) => brush(c, 5)).join(""), flesh));
  const under = ivory(s.lower.map(([x, h, w]) => tooth(x, chin - thick * 0.6 - (x / wide) ** 2 * 34, -h - thick * 0.4, w)).join(""));
  return `${strands}${under}${outline([jaw], ink, 5)}${lit("jw", jaw, bone, "", rim, 6, 0.8)}
    ${ivory(s.upper.map(([x, h, w]) => tooth(x, 28 - (x / 56) ** 2 * 20, h, w)).join(""))}${outline([brim], ink, 4.500)}${path(brim, bone)}${path(brim, shade, ` opacity=".75"`)}
    ${outline([top], ink, 4.500)}${lit("sk", top, bone, path(brush(lay(s.half.slice(1, -1)), 26), shade, ` opacity=".6"`), rim, 6, 0.75)}
    ${path(blob(lay(s.eye)) + blob(flipped(lay(s.eye), 0)), dark, ` stroke="${ink}" stroke-width="1.600"`)}${both(path(blob(lay(s.nose)), dark))}
    ${both(path(s.cracks.map((c) => brush(lay(c), 2.200)).join(""), ink, ` opacity=".7"`))}`;
}
