import { dice, path } from "./draw";
import { along, blob, brush, bundle, lit, outline, puffs, tube, type Knot, type Pt, type Tube } from "./figure";
import { claw } from "./flesh";
import type { Paint } from "./host";

/**
 * Eight tails: nothing of the host is left to see. A fox without its skin squats there on bent dog's legs,
 * knees out, heels in and feet out, long in the body and roaring, with its tails coiled all around it.
 * It is gaunt: cords of muscle over bone, deep hollows, bare vertebrae. Drawn on a sheet of its own, 1000 wide and 980 high.
 */
const SHEET = "translate(-486 -103) scale(.972)";
const MEAT = "url(#nlw-hmeat)", INK = "#160305", RAW = "#4a0910", DEEP = "#2a0408", SHEEN = "#f6c9bb", PALE = "url(#nlw-hbone)", GORE = "#120103", BONE = "#cfb592", OLD = "#7c5a40";
const seam = (pts: Pt[], w = 5) => brush(pts, w);
const at = (t: Tube, list: Array<[number, number]>): Pt[] => list.map(([u, k]) => t.at(u, k));

/** Flesh that runs between two guide lines: loose strands, with grooves at some shares of the way from the first line to the second. */
interface Cords { a: Pt[]; b: Pt[]; grooves: number[]; count: number }
function cords(id: number, list: Cords[], w = 3.500, light = 0.6): string {
  const r = dice(id);
  const spot = ({ a, b }: Cords, k: number, u: number): Pt => { const n = a.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i, p = (q: Pt[], j: 0 | 1) => q[i]![j] + (q[i + 1]![j] - q[i]![j]) * f; return [p(a, 0) + (p(b, 0) - p(a, 0)) * k, p(a, 1) + (p(b, 1) - p(a, 1)) * k]; };
  const run = (c: Cords, k: number, u: number, v: number, drift = 0) => [0, 1, 2, 3, 4].map((i) => spot(c, k + drift * i, u + ((v - u) * i) / 4));
  const loose = (c: Cords, count: number, wide: number) => Array.from({ length: count }, () => { const u = r() * 0.7, k = 0.02 + r() * 0.94; return brush(run(c, k, u, Math.min(1, u + 0.2 + r() * 0.45), (r() - 0.5) * 0.02), wide * (0.5 + r())); }).join("");
  const deep = list.map((c) => c.grooves.map((k, i) => brush(run(c, k, (i % 2) * 0.06, 1 - (i % 3) * 0.05, 0.004), w * 2.600)).join("")).join("");
  const wet = list.map((c) => [0, ...c.grooves].map((k, i) => { const u = 0.08 + r() * 0.3; return brush(run(c, k + 0.45 * ((c.grooves[i] ?? 1) - k), u, u + 0.3 + r() * 0.2), 13); }).join("")).join("");
  return `<g class="soft" opacity="${light}">${path(wet, SHEEN)}</g>${path(list.map((c) => loose(c, c.count, w)).join(""), RAW)}${path(list.map((c) => loose(c, Math.round(c.count * 0.4), w * 0.7)).join(""), SHEEN, ` opacity=".6"`)}${path(deep, DEEP)}`;
}

/* ---------- limbs ---------- */

/** Fingers: root, middle and end, where the claw points, and how it bends. */
type Digit = [Knot, Knot, Knot, Pt, number];
interface Leg { bone: Knot[]; seams: Array<[Array<[number, number]>, number]>; palm: Pt[]; toes: Digit[]; seed: number; sheen: number; /** Where each edge's outline begins (0-1); before that the limb is part of the body. */ from: [number, number] }
/** A limb with its paw. One line runs around both, so nothing shows where they join. */
function limb(id: string, l: Leg, fill = MEAT): string {
  const t = tube(l.bone, 7), r = dice(l.seed), all = l.toes.map(([a, b, c]) => tube([a, b, c], 5)), ends = l.palm.length ? [blob(l.palm), ...all.map((x) => x.d)] : [];
  const claws = l.toes.map(([, , [x, y, w], [u, v], bow]) => blob(claw(x, y, u, v, w * 0.95, bow)));
  const side = (i: 0 | 1): Pt[] => Array.from({ length: 19 }, (_, j) => t.at(l.from[i] + ((1 - l.from[i]) * j) / 18, i ? 1 : -1)), [ex, ey] = t.at(1, 0), h = t.angle(1), w = l.bone.at(-1)![2] * 0.65;
  const edge = ends.length ? [blob(side(0), true), blob(side(1), true)] : [blob([...side(0), [ex + Math.cos(h) * w, ey + Math.sin(h) * w], ...side(1).reverse()], true)];
  const light = [0.1, 0.2, 0.36, 0.56, 0.72].map((u, i) => brush([t.at(u, l.sheen), t.at(u + 0.07, l.sheen * 1.300), t.at(u + 0.17, l.sheen * 0.9)], 17 - i * 2)).join("");
  const folds = all.map((x) => seam(at(x, [[0.05, -0.1], [0.5, -0.2], [0.95, 0]]), 4) + seam(at(x, [[0.42, 0.9], [0.5, 0], [0.42, -0.9]]), 4)).join("");
  return `${outline([...claws, ...ends, ...edge], INK, 9)}${path(claws.join(""), PALE)}<clipPath id="nlw-h${id}">${[t.d, ...ends].map((d) => `<path d="${d}"/>`).join("")}</clipPath>${[t.d, ...ends].map((d) => path(d, fill)).join("")}<g clip-path="url(#nlw-h${id})">${ends.length ? `<g class="soft">${path(ends.join(""), RAW, ` opacity=".75"`)}</g>` : ""}${path(along(t, r, 150, 0.14, 2.200), RAW)}<g class="soft" opacity=".6">${path(light, SHEEN)}</g>${path(along(t, r, 46, 0.1, 1.800, [-0.7, 0.7]), SHEEN, ` opacity=".55"`)}${path(l.seams.map(([p, w]) => seam(at(t, p), w)).join("") + folds, DEEP)}<g class="soft" opacity=".85">${outline([...edge, ...ends], DEEP, 22)}</g></g>`;
}
const none = { palm: [], toes: [] };
/** Left and right are those of the picture. */
const LEFT_ARM: Leg = {
  from: [0.3, 0.1], sheen: 0.3, seed: 8, bone: [[446, 380, 14], [414, 412, 42], [398, 470, 35], [392, 522, 28], [362, 560, 23], [334, 578, 19]],
  seams: [[[[0.14, 0.9], [0.3, 0.4], [0.44, 0], [0.32, -0.6]], 7], [[[0.42, 0.1], [0.52, 0.2], [0.6, 0]], 6], [[[0.66, 0.2], [0.8, 0.1], [0.94, 0.2]], 6]],
  palm: [[348, 558], [352, 592], [328, 608], [298, 602], [288, 578], [308, 556]],
  toes: [[[332, 562, 11], [340, 536, 10], [332, 512, 7.500], [312, 482], -6], [[308, 566, 11], [286, 546, 10], [284, 520, 7.500], [300, 488], 6], [[298, 580, 11], [266, 568, 10], [252, 542, 7.500], [260, 506], 7], [[302, 596, 11], [268, 602, 10], [240, 584, 7.500], [230, 546], 8]],
};
const RIGHT_ARM: Leg = {
  from: [0.1, 0.3], sheen: 0.3, seed: 5, bone: [[556, 376, 14], [590, 408, 45], [622, 466, 37], [644, 516, 28], [668, 546, 23], [692, 566, 19]],
  seams: [[[[0.14, -0.9], [0.3, -0.4], [0.44, 0], [0.32, 0.6]], 7], [[[0.42, -0.1], [0.52, 0.1], [0.6, 0]], 6], [[[0.66, -0.2], [0.8, 0], [0.94, -0.1]], 6]],
  palm: [[676, 546], [706, 546], [726, 568], [716, 594], [690, 600], [670, 580]],
  toes: [[[680, 578, 11], [664, 598, 10], [660, 618, 7.500], [672, 650], -5], [[696, 594, 11], [704, 618, 10], [700, 642, 7.500], [682, 674], 7], [[712, 584, 11], [734, 602, 10], [738, 628, 7.500], [726, 662], 7], [[716, 564, 11], [746, 566, 10], [762, 588, 7.500], [764, 624], 6]],
};
const LEFT_THIGH: Leg = { ...none, from: [0.02, 0.47], sheen: 0.35, seed: 11, bone: [[503, 656, 14], [476, 650, 34], [440, 654, 54], [388, 686, 64], [340, 728, 47], [316, 754, 30]], seams: [[[[0.16, 0.3], [0.45, 0.35], [0.82, 0.4]], 9], [[[0.2, -0.2], [0.5, -0.2], [0.84, -0.1]], 8], [[[0.3, -0.65], [0.55, -0.6], [0.8, -0.5]], 7]] };
const RIGHT_THIGH: Leg = { ...none, from: [0.47, 0.02], sheen: -0.35, seed: 12, bone: [[501, 656, 14], [528, 650, 34], [564, 654, 54], [614, 684, 64], [662, 722, 47], [686, 748, 30]], seams: [[[[0.16, -0.3], [0.45, -0.35], [0.82, -0.4]], 9], [[[0.2, 0.2], [0.5, 0.2], [0.84, 0.1]], 8], [[[0.3, 0.65], [0.55, 0.6], [0.8, 0.5]], 7]] };
const LEFT_SHIN: Leg = {
  from: [0, 0], sheen: 0.3, seed: 13, bone: [[322, 736, 38], [362, 774, 33], [404, 806, 25], [418, 832, 21], [388, 868, 19], [352, 898, 20]], seams: [[[[0.12, 0], [0.28, 0.1], [0.42, 0]], 7], [[[0.62, 0.1], [0.78, 0], [0.92, 0.1]], 6]],
  palm: [[366, 878], [378, 906], [352, 926], [318, 924], [308, 902], [336, 880]],
  toes: [[[322, 902, 13], [292, 904, 12], [272, 912, 9], [240, 930], -5], [[328, 914, 13], [302, 926, 12], [286, 934, 9], [262, 958], -5], [[344, 918, 13], [332, 936, 12], [324, 946, 9], [310, 972], -4], [[362, 914, 13], [364, 934, 12], [362, 944, 9], [358, 972], -3]],
};
const RIGHT_SHIN: Leg = {
  from: [0, 0], sheen: -0.3, seed: 14, bone: [[680, 732, 38], [654, 772, 33], [620, 806, 25], [614, 834, 21], [650, 870, 19], [694, 900, 20]], seams: [[[[0.12, 0], [0.28, -0.1], [0.42, 0]], 7], [[[0.62, -0.1], [0.78, 0], [0.92, -0.1]], 6]],
  palm: [[682, 880], [670, 908], [696, 928], [730, 926], [740, 904], [712, 882]],
  toes: [[[726, 904, 13], [756, 906, 12], [776, 914, 9], [808, 932], 5], [[720, 916, 13], [746, 928, 12], [762, 936, 9], [786, 960], 5], [[704, 920, 13], [716, 938, 12], [724, 948, 9], [738, 974], 4], [[686, 916, 13], [684, 936, 12], [686, 946, 9], [690, 974], 3]],
};

/* ---------- body ---------- */

const NECK: Leg = { ...none, from: [0.42, 0.42], sheen: 0.3, seed: 24, bone: [[502, 470, 6], [504, 436, 36], [506, 396, 60], [502, 350, 54], [490, 300, 48], [480, 264, 44]], seams: [[[[0.1, 0.3], [0.45, 0.55], [0.9, 0.6]], 8], [[[0.12, -0.3], [0.45, -0.4], [0.9, -0.35]], 8], [[[0.3, 0.1], [0.6, 0.1], [0.95, 0]], 6]] };
const BODY: Pt[] = [[500, 398], [458, 366], [420, 384], [398, 432], [414, 500], [436, 556], [428, 604], [440, 636], [502, 664], [564, 636], [578, 604], [568, 552], [592, 498], [610, 432], [588, 382], [546, 364]];
/** The rib cage under the chest, slats of bone and flesh that sweep down from the breastbone. `k` is the side. */
const RIBS = [-1, 1].flatMap((k) => [0, 1, 2, 3].map((i): [Pt[], Pt[]] => { const x = (d: number) => 502 + k * d, y = 474 + i * 21; return [[[x(7), y], [x(40), y + 14], [x(72 - i * 4), y + 6], [x(92 - i * 9), y - 18]], [[x(7), y + 11], [x(40), y + 27], [x(74 - i * 4), y + 18], [x(94 - i * 9), y - 6]]]; }));
const TRUNK: Cords[] = [
  { a: [[508, 404], [540, 390], [574, 388], [604, 404]], b: [[508, 474], [544, 486], [578, 474], [606, 448]], grooves: [0.3, 0.62], count: 44 },
  { a: [[496, 404], [466, 390], [434, 390], [404, 408]], b: [[496, 474], [462, 486], [430, 474], [402, 448]], grooves: [0.3, 0.62], count: 44 },
  { a: [[440, 556], [434, 604], [448, 632], [498, 660]], b: [[492, 566], [488, 604], [494, 634], [502, 658]], grooves: [0.34, 0.7], count: 46 },
  { a: [[564, 556], [572, 604], [556, 632], [506, 660]], b: [[512, 566], [516, 604], [510, 634], [502, 658]], grooves: [0.34, 0.7], count: 46 },
];
/** Belly and hips over the top of the thighs: a hollow that narrows to a V. */
function loins(): string {
  const d = blob([[446, 570], [502, 552], [558, 570], [566, 602], [546, 634], [502, 676, 1], [458, 634], [438, 602]]), groin = [[[430, 600], [456, 634], [500, 680]], [[574, 600], [548, 634], [504, 680]]] as Pt[][];
  return `${lit("lo", d, MEAT, cords(22, TRUNK.slice(2), 3.200, 0.4))}<g class="soft" opacity=".6">${path(blob([[452, 556], [470, 536], [502, 548], [534, 536], [552, 556], [538, 606], [502, 644], [466, 606]]), DEEP)}${path(brush([[436, 548], [430, 590], [452, 634]], 16) + brush([[568, 548], [574, 590], [552, 634]], 16), DEEP)}</g>${path(groin.map((g) => brush(g, 9)).join("") + brush([[502, 560], [501, 620], [502, 668]], 5), DEEP)}`;
}
/** From the nape down between the shoulders. */
const SPINE = tube([[516, 214, 9], [538, 262, 12], [552, 312, 13], [566, 356, 13], [586, 388, 10]], 9);
/** Bare vertebrae, each with its spur. */
function spine(): string {
  const r = dice(4), parts = Array.from({ length: 9 }, (_, i) => { const u = i / 9, up = 1.700 + r() * 0.9, lean = 0.014 + r() * 0.024; return [blob([SPINE.at(u, -0.8), SPINE.at(u + 0.045, -1.150), SPINE.at(u + 0.1, -0.85), SPINE.at(u + 0.1, 0.8), SPINE.at(u + 0.045, 1.100), SPINE.at(u, 0.75)]), blob([[...SPINE.at(u + 0.01, -0.7), 1], SPINE.at(u + 0.014 + lean, -up * 0.8), SPINE.at(u + 0.03 + lean, -up), SPINE.at(u + 0.044 + lean, -up * 0.75), [...SPINE.at(u + 0.055, -0.7), 1]])]; });
  return `${outline(parts.flat(), INK, 7)}${path(parts.map((q) => q[1]).join(""), BONE)}${path(parts.map((q) => q[0]).join(""), BONE, ` stroke="${OLD}" stroke-width="3"`)}${path(parts.map((_, i) => { const u = i / 9; return seam([SPINE.at(u + 0.012, 0.5), SPINE.at(u + 0.034, 0.2), SPINE.at(u + 0.058, 0.5)], 4); }).join(""), OLD)}`;
}
/* ---------- head ---------- */

const HEAD = "translate(354 40) scale(.415) rotate(30 270 560)";
/** How far the lower jaw drops. */
const OPEN = "rotate(-15 384 600)";
const CROWN: Pt[] = [[384, 330], [306, 296], [228, 300], [168, 340], [132, 398], [114, 452], [126, 500], [122, 548], [106, 604], [90, 662], [92, 700], [112, 716], [168, 716], [206, 700], [240, 706], [286, 676], [336, 648, 1], [380, 630], [414, 588], [440, 520], [444, 440], [424, 372]];
/** The muscle that shuts the jaw, from the cheekbone to the bone below. */
const CHEEK: Pt[] = [[338, 640], [404, 580], [424, 640], [406, 720], [362, 794], [304, 850], [248, 884], [196, 888], [168, 868], [176, 846], [226, 840], [278, 804], [316, 748], [336, 700]];
/** Bare gums, drawn back from the teeth. */
const GUMS: Pt[][] = [[[108, 712], [164, 714], [208, 700], [242, 706], [288, 676], [334, 648]], [[146, 828], [172, 858], [222, 854], [276, 818], [314, 758], [334, 694]]];
const MAW: Pt[] = [[108, 706], [170, 712], [236, 704], [338, 646], [340, 700], [306, 780], [236, 850], [170, 856], [136, 810]];
const FAR_EAR: Pt[] = [[190, 322], [200, 246], [232, 164], [272, 92], [318, 22, 1], [304, 96], [312, 108], [294, 164], [300, 226], [298, 306]];
const EAR: Pt[] = [[326, 312], [366, 236], [440, 160], [536, 100], [650, 62, 1], [600, 118], [612, 126], [548, 184], [556, 198], [486, 262], [436, 380]];
const INNER: Pt[] = [[360, 304], [396, 240], [462, 176], [540, 122], [622, 82, 1], [556, 148], [484, 220], [426, 322]];
const tooth = ([x, y, u, v, w, bow]: number[]) => claw(x!, y!, u!, v!, w!, bow!);
const UPPER = [[112, 704, 118, 802, 11.500, 6], [136, 712, 137, 746, 7, 0], [155, 714, 154, 750, 7.500, 0], [174, 712, 172, 748, 7.500, 0], [191, 706, 189, 740, 7, 0], [220, 698, 206, 812, 15, -7], [250, 700, 240, 744, 9, -3], [269, 688, 258, 734, 9, -3], [287, 676, 276, 718, 8.500, -3], [304, 667, 295, 702, 8, -2], [320, 657, 313, 686, 7, -2]].map(tooth);
const LOWER = [[152, 846, 138, 776, 11, -5], [174, 862, 172, 830, 6.500, 0], [191, 864, 191, 832, 6.500, 0], [208, 862, 209, 830, 6.500, 0], [236, 850, 240, 760, 13.500, 6], [262, 830, 257, 782, 8.500, 2], [282, 808, 274, 760, 8.500, 2], [299, 782, 289, 738, 8, 2], [314, 754, 304, 718, 7, 2], [326, 724, 319, 696, 6, 2]].map(tooth);
const FACE: Cords[] = [
  { a: [[212, 470], [186, 410], [186, 350], [226, 302]], b: [[150, 470], [134, 430], [146, 384], [176, 336]], grooves: [0.5], count: 26 },
  { a: [[222, 462], [214, 400], [236, 340], [290, 300]], b: [[330, 446], [366, 420], [390, 380], [400, 344]], grooves: [0.2, 0.46, 0.74], count: 56 },
  { a: [[356, 470], [386, 440], [420, 410], [440, 400]], b: [[330, 560], [370, 580], [410, 570], [436, 530]], grooves: [0.3, 0.62], count: 36 },
  { a: [[242, 520], [220, 570], [204, 620], [200, 660]], b: [[342, 560], [330, 600], [290, 650], [244, 692]], grooves: [0.35, 0.68], count: 46 },
  { a: [[196, 530], [178, 570], [156, 620], [140, 650]], b: [[136, 530], [130, 570], [112, 624], [100, 680]], grooves: [0.5], count: 22 },
];
const JAW_FLESH: Cords[] = [{ a: [[398, 590], [418, 650], [394, 726], [330, 810], [240, 876]], b: [[346, 636], [348, 690], [328, 748], [290, 800], [222, 846]], grooves: [0.35, 0.68], count: 44 }];
function head(): string {
  const [crown, cheek, ear, far] = [CROWN, CHEEK, EAR, FAR_EAR].map((s) => blob(s)) as [string, string, string, string];
  const row = (list: Pt[][]) => { const d = list.map((t) => blob(t)); return `${outline(d, INK, 6)}${path(d.join(""), PALE)}${path(list.map(([a, , , , e]) => brush([a!, [(a![0] + e![0]) / 2, (a![1] + e![1]) / 2 + 2], e!], 7)).join(""), OLD, ` opacity=".8"`)}`; };
  const gum = (pts: Pt[]) => path(brush(pts, 15), "#7a1a22", ` stroke="${INK}" stroke-width="4"`);
  const snarl = [548, 570, 592, 614].map((y, i) => brush([[148 - i * 5, y + 10], [184 - i * 5, y - 4], [228 - i * 4, y + 14]], 7)).join("");
  // Small round lights set deep under a knotted brow.
  const eye = (x: number, y: number, rx: number, ry: number) => `<g class="lit"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fffaf6"/></g>`;
  return `<g transform="${HEAD}">
    ${outline([far], INK, 11)}${lit("ff", far, MEAT, path(bundle([[206, 300], [246, 170], [312, 34]], [[286, 300], [286, 170], [314, 40]], 4, 4).lines, RAW), DEEP, 20, 0.9)}
    <g transform="${OPEN}">${path(blob(MAW), GORE, ` stroke="${INK}" stroke-width="9"`)}</g>${path(blob(MAW), GORE)}<g class="soft" opacity=".8">${path(blob([[136, 750], [200, 744], [236, 772], [220, 826], [164, 832]]), "#7e0c10")}</g>${path(brush([[322, 664], [296, 716], [262, 776]], 8) + brush([[332, 672], [318, 716], [298, 754]], 7), "#8e2830")}
    <g transform="${OPEN}">${row(LOWER)}${gum(GUMS[1]!)}${outline([cheek], INK, 11)}${lit("fc", cheek, "url(#nlw-hmeat2)", cords(31, JAW_FLESH, 3.200, 0.45), DEEP, 16, 0.85)}</g>${outline([crown], INK, 11)}
    ${row(UPPER)}${gum(GUMS[0]!)}
    ${lit("fh", crown, MEAT, `<g class="soft" opacity=".75">${path(blob([[196, 430], [236, 416], [250, 520], [222, 556], [196, 520]]) + blob([[340, 520], [400, 560], [380, 616], [330, 640], [286, 640], [320, 590]]) + blob([[420, 420], [446, 430], [440, 540], [414, 560], [408, 480]]), RAW)}</g>${cords(32, FACE, 3.400, 0.55)}${path(snarl, DEEP)}`, DEEP, 22, 0.85)}
    <g class="soft">${path(blob([[250, 504], [284, 462], [344, 458], [354, 492], [318, 526], [274, 532]]) + blob([[128, 484], [164, 466], [198, 504], [190, 534], [150, 534], [126, 512]]), GORE)}</g>${eye(306, 498, 23, 18)}${eye(161, 505, 16, 17)}
    ${path(brush([[340, 462], [308, 466], [268, 488], [226, 556]], 32) + brush([[124, 466], [150, 474], [184, 498], [208, 556]], 26), "#1d0306")}${path(brush([[322, 424], [282, 434], [248, 456], [230, 492]], 10) + brush([[148, 442], [174, 450], [196, 470], [212, 498]], 8) + brush([[348, 524], [306, 542], [266, 556]], 8), DEEP)}
    ${path(blob([[114, 662], [150, 646], [192, 654], [204, 676], [182, 698], [146, 706], [118, 692]]), GORE)}${path(brush([[128, 668], [150, 658], [180, 660]], 5), "#b08a78", ` opacity=".7"`)}
    ${outline([ear], INK, 11)}${lit("fn", ear, MEAT, `${path(blob(INNER), RAW)}${path(bundle([[352, 290], [450, 170], [636, 68]], [[430, 340], [500, 226], [622, 92]], 6, 4).lines, DEEP)}${path(brush([[340, 296], [440, 170], [610, 76]], 7), SHEEN, ` opacity=".5"`)}`, DEEP, 16, 0.8)}
  </g>`;
}

/* ---------- tails ---------- */

/** Where each tail runs, root to tip. They leave the small of the back and coil around the body. */
const TAILS: Array<Array<[number, number]>> = [
  [[500, 610], [370, 610], [240, 588], [196, 510], [222, 400], [240, 264], [190, 150], [92, 78]],
  [[500, 600], [520, 540], [420, 500], [320, 420], [302, 310], [390, 226], [520, 226], [660, 236], [760, 170]],
  [[500, 600], [700, 580], [760, 510], [776, 390], [716, 270], [640, 160], [664, 28]],
  [[500, 590], [610, 480], [660, 380], [770, 324], [880, 284], [984, 214]],
  [[500, 620], [710, 650], [870, 650], [946, 580], [930, 464], [858, 344]],
  [[500, 640], [410, 680], [280, 730], [140, 780], [48, 716], [72, 580], [196, 460], [262, 322]],
  [[500, 630], [310, 676], [150, 640], [108, 720], [142, 850], [226, 962]],
  [[500, 590], [640, 520], [800, 530], [884, 640], [864, 780], [740, 826], [590, 856], [540, 946]],
  [[500, 590], [420, 460], [370, 370], [440, 280], [540, 190], [520, 60]],
];
function tails(n: number, hide: string, blood: string, light: string, mid: string): string {
  const r = dice(71), all = TAILS.slice(0, n).map((pts) => tube(pts.map(([x, y], i): Knot => { const t = i / (pts.length - 1); return [x, y, 44 * Math.min(1, 0.7 + t) * (t > 0.55 ? 1 - ((t - 0.55) / 0.45) ** 1.700 : 1) + 2]; }), 8));
  const smoke = all.flatMap((t) => Array.from({ length: 10 }, () => t.at(0.2 + r() * 0.78, r() < 0.5 ? -1.100 : 1.100)));
  return `<g class="soft" opacity=".45" filter="url(#nlw-hboil)">${path(puffs(smoke, 71, 18), mid)}</g>${all.map((t, i) => `<g class="tail">${outline([t.d], "#0c0303", 6)}${lit(`t${i}`, t.d, hide, `${path(along(t, r, 90, 0.13, 3), blood)}${path(along(t, r, 24, 0.26, 7, [-0.3, 0.8]), blood)}`, light, 11, 0.9)}</g>`).join("")}`;
}

/** The whole beast, with `n` tails behind it. */
export function bareFox(p: Paint, n: number, hide: string, blood: string): string {
  const body = blob(BODY), ribs = path(RIBS.map(([a, b]) => blob([...a, ...[...b].reverse()])).join(""), MEAT, ` stroke="${GORE}" stroke-width="5"`);
  const chest = path(brush([[502, 404], [504, 440], [502, 480]], 10) + brush([[498, 406], [462, 388], [418, 392]], 8) + brush([[506, 406], [544, 386], [590, 392]], 8), BONE, ` stroke="${DEEP}" stroke-width="3"`);
  return `<g transform="${SHEET}">${tails(n, hide, blood, p.light, p.mid)}
    <g class="soft" opacity=".8">${path(blob([[210, 930], [360, 900], [640, 900], [820, 930], [760, 976], [500, 985], [270, 976]]), "#050101")}</g>
    ${limb("ll", LEFT_SHIN)}${limb("lr", RIGHT_SHIN)}
    ${spine()}
    ${outline([body], INK, 9)}${lit("tk", body, MEAT, `${path(blob([[420, 470], [500, 480], [590, 470], [576, 560], [540, 580], [500, 560], [462, 580], [430, 560]]), DEEP)}${ribs}${path(RIBS.map(([a, b]) => brush(a.map(([x, y], i): Pt => [(x + b[i]![0]) / 2, (y + b[i]![1]) / 2 - 1]), 4)).join(""), SHEEN, ` opacity=".6"`)}${cords(21, TRUNK, 3.200, 0.5)}`, DEEP, 20, 0.85)}${limb("nk", NECK)}${chest}
    ${path(blob([[470, 640], [502, 632], [534, 640], [512, 662], [502, 668], [492, 662]]), INK)}${limb("tl", LEFT_THIGH)}${limb("tr", RIGHT_THIGH)}${loins()}${limb("al", LEFT_ARM)}${limb("ar", RIGHT_ARM)}
    ${head()}</g>`;
}
