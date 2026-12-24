import { dice, path } from "./draw";
import { blob, brush, bundle, flipped, lit, outline, puffs, sym, type Pt } from "./figure";
import { ARM, EDGE, HEAD, LEG, LINE, SHAPE, TORSO, figure, folds, mirrored, type Paint } from "./host";
import { garb, type Garb } from "./garb";
import { skull } from "./skulls";

/** The figure once the beast's chakra has eaten through the skin: Version 2. */
export const HIDE = "url(#nlw-hhide)", BLOOD = "#120203";
const BONE = "url(#nlw-hbone)", GRAIN = "url(#nlw-hgrain)";
export type Stage = "blood" | "bone" | "burning" | "meat";

/** Teeth of light, points up and down, the corners pulled low. */
const teeth = (half: number, y: number, drop: number, long: number, count: number) => { const r = dice(count), at = (i: number, up: boolean): Pt => { const u = (i / count) * 2 - 1, tall = (i % 2 === 0) === up ? long * (0.75 + r() * 0.5) : long * 0.12; return [u * half, y + drop * u * u + (up ? -tall : tall), 1]; }, all = Array.from({ length: count + 1 }, (_, i) => i); return blob([...all.map((i) => at(i, true)), ...[...all].reverse().map((i) => at(i, false))]); };
/** Nothing in the face but light: round eyes and a jagged mouth. */
const light = (mouth: string) => `<g class="lit">${[-1, 1].map((k) => `<ellipse cx="${k * 21}" cy="50" rx="9" ry="12.500" fill="#fffaf4" transform="rotate(${k * 8} ${k * 21} 50)"/>`).join("")}${mouth}</g>`;
const glare = light(path(teeth(30, 90, 13, 12, 11), "#fffaf4")), eyes = light("");

/** The Ten-Tails sees with one ringed eye. */
const oneEye = `<g class="lit"><ellipse cy="46" rx="31" ry="20" fill="#fffaf4"/></g><g fill="none" stroke="#a3120a" stroke-width="3"><circle cy="46" r="3"/><circle cy="46" r="9.500"/><circle cy="46" r="16"/></g><g class="lit">${path(teeth(32, 90, 13, 15, 11), "#fffaf4")}</g>`;
/** Version 2: feral flesh in the shape of the beast, that flesh under Kurama's skeleton, or bare muscle. `head` is the skull worn on top, if any. */
export function versionTwo(p: Paint, ears: string, stage: Stage, worn: Garb, head: number): string {
  const r = dice(9), smoke = [...EDGE, ...EDGE].flatMap(([x, y], i) => [[x + r() * 14, y + r() * 40], [-x - r() * 14, y + (i % 3) * 16]] as const);
  const air = `<g class="haze" opacity=".5" fill="${p.mid}">${SHAPE}</g><g class="soft" opacity=".6" filter="url(#nlw-hboil)">${path(puffs(smoke, 5, 15), p.mid)}</g>`;
  if (stage === "meat") return `${air}${ears}${muscle()}`;
  const core = (pts: Pt[]) => `<g class="soft">${path(blob(pts), BLOOD, ` opacity=".85"`)}</g>`;
  const body = figure({ fill: HIDE, line: LINE, glow: p.light, w: 10, strength: 0.8, inside: {
    head: `${path(HEAD, GRAIN)}<g class="soft">${path(blob([[-46, 38], [0, 46], [46, 38], [42, 66], [0, 62], [-42, 66]]), BLOOD)}${path(blob([[-30, 84], [0, 78], [30, 84], [28, 112], [0, 116], [-28, 112]]), BLOOD)}</g>`,
    torso: `${path(TORSO, GRAIN)}<g class="soft">${path(sym([[0, 206], [34, 212], [48, 260], [40, 350], [42, 420], [0, 430]]), BLOOD, ` opacity=".93"`)}</g>`,
    arm: `${path(ARM, GRAIN)}${core([[92, 230], [108, 250], [130, 350], [146, 440], [136, 450], [112, 360]])}`, leg: `${path(LEG, GRAIN)}${core([[0, 440], [26, 450], [30, 560], [26, 680], [30, 790], [10, 800]])}` } });
  const put = (layer: string, pieces: Garb["back"]) => garb(layer, pieces, HIDE, BLOOD, p.light), face = worn.face === "eyes" ? eyes : worn.face === "one" ? oneEye : glare, bony = stage !== "blood";
  return `${air}${put("gb", worn.back)}${head ? "" : ears}${body}${bony ? skeleton(stage === "burning") : folds(p.light, 0.3)}${put("gf", worn.front)}${face}${put("gh", worn.head)}${head ? ears + skull(head, BONE, BLOOD, HIDE, stage === "burning") : ""}`;
}

/* ---------- the skeleton that grows outside the flesh ---------- */

/** Flat bones with a chipped, shaded face. */
function bones(id: string, shapes: Pt[][], burning: boolean): string {
  const all = shapes.map((s) => blob(s)), ink = burning ? "#5a0f08" : "#2a1714";
  return `${outline(all, ink, 5)}${lit(id, all, BONE, `${shapes.map((s) => { const [xs, ys] = [s.map((q) => q[0]), s.map((q) => q[1])], x = Math.max(...xs), [y0, y1] = [Math.min(...ys), Math.max(...ys)]; return path(brush([[x, y0], [x - 1, (y0 + y1) / 2], [x, y1]], 8), burning ? "#ff7a58" : "#a58a6c", ` opacity=".6"`); }).join("")}`, burning ? "#ff5a34" : "#b59a7a", 5, 0.7)}`;
}
/** A long bone with a knuckle at each end. */
function shaft(x: number, y: number, u: number, v: number, w: number): Pt[] {
  const l = Math.hypot(u - x, v - y), [c, s] = [(u - x) / l, (v - y) / l], end = (at: number, k: number): Pt[] => [[at, -w * 1.050], [at + k * w * 0.25, 0], [at, w * 1.050]];
  const side = (k: number): Pt[] => [[w * 1.200, k * w * 1.050], [w * 2.600, k * w * 0.5], [l - w * 2.600, k * w * 0.5], [l - w * 1.200, k * w * 1.050]];
  return [...side(-1), ...end(l, -1), ...side(1).reverse(), ...end(0, 1).reverse()].map(([a, b]): Pt => [x + a * c - b * s, y + a * s + b * c]);
}
const RIBS: Pt[][] = [0, 1, 2, 3, 4].map((i) => { const y = 206 + i * 26, w = 60 - i * i * 0.9; return [[6, y - 4, 1], [w * 0.5, y - 16], [w, y - 9], [w + 5, y + 6, 1], [w - 4, y + 4], [w * 0.5, y - 5], [6, y + 6, 1]]; });
const COLLAR: Pt[] = [[8, 180], [36, 168], [66, 168], [84, 180], [66, 181], [38, 181], [11, 192]], PELVIS: Pt[] = [[6, 424], [20, 402], [46, 388], [58, 400], [50, 422], [32, 436], [8, 448]];
const LIMBS: Pt[][] = [shaft(94, 196, 116, 330, 10), shaft(110, 346, 134, 444, 6), shaft(126, 342, 150, 440, 6), ...[0, 1, 2, 3].map((i) => shaft(133 + i * 8, 454, 137 + i * 5, 484 - Math.abs(i - 1.500) * 3, 3)), shaft(36, 456, 36, 604, 12), shaft(28, 626, 29, 772, 8.500), shaft(46, 628, 44, 768, 5.500), ...[0, 1, 2, 3].map((i) => shaft(20 + i * 10, 788, 20 + i * 15, 822, 3.500))];
function skeleton(burning: boolean): string {
  const spine = Array.from({ length: 5 }, (_, i): Pt[] => { const y = 340 + i * 16; return [[-9, y - 6], [0, y - 8], [9, y - 6], [18, y - 2, 1], [9, y + 5], [0, y + 6], [-9, y + 5], [-18, y - 2, 1]]; });
  return `${bones("sp", spine, burning)}${bones("rb", [...RIBS, ...RIBS.map((s) => flipped(s, 0))], burning)}${bones("st", [[[-8, 182], [0, 179], [8, 182], [7, 270], [4, 318], [0, 332, 1], [-4, 318], [-7, 270]], PELVIS, flipped(PELVIS, 0), COLLAR, flipped(COLLAR, 0)], burning)}${mirrored(bones("bl", LIMBS, burning))}${bones("br", LIMBS, burning)}`;
}

/* ---------- eight tails: bare muscle ---------- */

const MEAT = "url(#nlw-hmeat)", RAW = "#4a1f1d";
/** Muscles of the right half, each between two edges, with the number of fibres. */
type Muscle = [Pt[], Pt[], number];
const TRUNK_MEAT: Muscle[] = [
  [[[4, 160], [30, 162], [58, 166], [78, 180]], [[4, 178], [32, 180], [56, 184], [76, 194]], 2],
  [[[74, 224], [66, 290], [58, 340], [55, 384]], [[42, 250], [43, 300], [40, 340], [38, 386]], 4],
  [[[4, 182], [38, 182], [66, 190], [76, 212]], [[4, 244], [34, 256], [60, 246], [74, 222]], 6],
  [[[5, 256], [20, 261], [38, 258]], [[5, 292], [20, 296], [38, 290]], 2], [[[5, 299], [20, 302], [38, 297]], [[5, 334], [20, 338], [37, 332]], 2], [[[5, 341], [20, 344], [37, 339]], [[5, 384], [18, 394], [35, 384]], 3],
  [[[37, 392], [52, 388], [61, 432]], [[6, 400], [20, 420], [34, 442]], 4],
];
const ARM_MEAT: Muscle[] = [
  [[[124, 256], [132, 296], [137, 334]], [[104, 262], [112, 300], [120, 338]], 3], [[[100, 252], [108, 300], [117, 340]], [[78, 240], [90, 290], [104, 346]], 3],
  [[[76, 168], [102, 172], [117, 212], [122, 250]], [[76, 200], [84, 226], [96, 246], [112, 260]], 5],
  [[[138, 342], [152, 392], [160, 440]], [[122, 346], [134, 396], [146, 446]], 4], [[[118, 348], [130, 396], [142, 448]], [[107, 356], [118, 404], [130, 454]], 3],
  [[[162, 452], [162, 474], [152, 488]], [[132, 460], [134, 470], [142, 484]], 3],
];
const LEG_MEAT: Muscle[] = [
  [[[61, 444], [65, 500], [63, 560], [55, 612]], [[42, 446], [46, 500], [48, 560], [46, 612]], 3], [[[40, 446], [43, 500], [45, 560], [43, 612]], [[22, 448], [24, 500], [28, 560], [32, 612]], 4], [[[20, 450], [21, 500], [25, 560], [30, 610]], [[7, 452], [7, 500], [9, 560], [14, 612]], 3],
  [[[13, 618], [34, 614], [55, 618]], [[14, 644], [34, 650], [54, 644]], 2],
  [[[54, 654], [54, 700], [50, 762]], [[35, 656], [35, 700], [34, 772]], 4], [[[33, 656], [33, 700], [32, 772]], [[15, 654], [14, 700], [15, 772]], 4],
  [[[15, 782], [40, 780], [53, 786]], [[15, 830], [46, 832], [74, 816]], 4],
];
const FACE_MEAT: Muscle[] = [
  [[[2, 6], [16, 8], [34, 20]], [[2, 34], [14, 34], [30, 34]], 3], [[[38, 26], [49, 50], [46, 78]], [[34, 44], [36, 62], [34, 80]], 3],
  [[[4, 40], [8, 56], [12, 76]], [[14, 62], [22, 68], [32, 78]], 3], [[[36, 86], [36, 104], [24, 122]], [[4, 116], [10, 120], [14, 128]], 2],
];
function muscle(): string {
  const sinew = (list: Muscle[]) => list.map(([a, b, n]) => { const m = bundle(a, b, n, 3); return `${path(m.d, MEAT, ` stroke="${RAW}" stroke-width="3" stroke-linejoin="round"`)}${path(m.lines, RAW, ` opacity=".75"`)}${path(brush(a.map(([x, y]): Pt => [x - 4, y + 3]), 4), "#e0b9a4", ` opacity=".55"`)}`; }).join("");
  const both = (list: Muscle[]) => { const one = sinew(list); return mirrored(one) + one; };
  return `${figure({ fill: RAW, line: LINE, glow: "#1c0808", w: 9, strength: 0.6, inside: { torso: both(TRUNK_MEAT), arm: sinew(ARM_MEAT), leg: sinew(LEG_MEAT), head: `${both(FACE_MEAT)}${path(blob([[-32, 82], [0, 74], [32, 82], [30, 112], [0, 118], [-30, 112]]), BLOOD)}` } })}${glare}`;
}
