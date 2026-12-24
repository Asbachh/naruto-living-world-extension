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
/** The body on that sheet: small beside its tails. */
const FRAME = "translate(118 142) scale(.833)";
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
  const t = tube(l.bone, 7), r = dice(l.seed), fat = Math.max(...l.bone.map((k) => k[2])), fine = 0.6 + fat / 150, all = l.toes.map(([a, b, c]) => tube([a, b, c], 5)), ends = l.palm.length ? [blob(l.palm), ...all.map((x) => x.d)] : [];
  const claws = l.toes.map(([, , [x, y, w], [u, v], bow]) => blob(claw(x, y, u, v, w * 0.95, bow)));
  const side = (i: 0 | 1): Pt[] => Array.from({ length: 19 }, (_, j) => t.at(l.from[i] + ((1 - l.from[i]) * j) / 18, i ? 1 : -1)), [ex, ey] = t.at(1, 0), h = t.angle(1), w = l.bone.at(-1)![2] * 0.65;
  const edge = ends.length ? [blob(side(0), true), blob(side(1), true)] : [blob([...side(0), [ex + Math.cos(h) * w, ey + Math.sin(h) * w], ...side(1).reverse()], true)];
  const light = [0.1, 0.2, 0.36, 0.56, 0.72].map((u, i) => brush([t.at(u, l.sheen), t.at(u + 0.07, l.sheen * 1.300), t.at(u + 0.17, l.sheen * 0.9)], Math.min(17, fat * 0.4) * (1 - i * 0.11))).join("");
  const folds = all.map((x) => seam(at(x, [[0.05, -0.1], [0.5, -0.2], [0.95, 0]]), 4) + seam(at(x, [[0.42, 0.9], [0.5, 0], [0.42, -0.9]]), 4)).join("");
  return `${outline([...claws, ...ends, ...edge], INK, 9)}${path(claws.join(""), PALE)}<clipPath id="nlw-h${id}">${[t.d, ...ends].map((d) => `<path d="${d}"/>`).join("")}</clipPath>${[t.d, ...ends].map((d) => path(d, fill)).join("")}<g clip-path="url(#nlw-h${id})">${ends.length ? `<g class="soft">${path(ends.join(""), RAW, ` opacity=".75"`)}</g>` : ""}${path(along(t, r, Math.round(60 + fat * 1.400), 0.14, 2.200 * fine), RAW)}<g class="soft" opacity=".6">${path(light, SHEEN)}</g>${path(along(t, r, Math.round(16 + fat * 0.5), 0.1, 1.800 * fine, [-0.7, 0.7]), SHEEN, ` opacity=".55"`)}${path(l.seams.map(([p, w]) => seam(at(t, p), w * fine)).join("") + folds, DEEP)}<g class="soft" opacity=".85">${outline([...edge, ...ends], DEEP, Math.min(22, fat * 0.55))}</g></g>`;
}
const none = { palm: [], toes: [] };
/** Left and right are those of the picture. He is turned a little to the left, so the left arm comes out from behind the body. */
const LEFT_ARM: Leg = {
  from: [0, 0], sheen: 0.3, seed: 8, bone: [[452, 402, 14], [440, 440, 25], [436, 500, 24], [426, 540, 23], [396, 574, 19], [374, 585, 14]],
  seams: [[[[0.62, 0.2], [0.78, 0.1], [0.94, 0.2]], 5]],
  palm: [[374, 570], [376, 596], [355, 609], [332, 603], [325, 584], [342, 567]],
  toes: [[[362, 572, 9], [367, 551, 8], [359, 534, 6], [342, 513], -5], [[342, 572, 9], [326, 556, 8], [324, 537, 6], [337, 513], 5], [[334, 584, 9], [309, 577, 8], [299, 558, 6], [305, 531], 6], [[336, 597, 9], [311, 603, 8], [292, 590, 6], [286, 561], 6]],
};
const RIGHT_ARM: Leg = {
  from: [0.1, 0.34], sheen: 0.3, seed: 5, bone: [[530, 386, 10], [556, 407, 29], [572, 456, 26], [588, 502, 22], [604, 532, 19], [618, 560, 13]],
  seams: [[[[0.16, -0.9], [0.32, -0.4], [0.46, 0], [0.34, 0.6]], 6], [[[0.44, -0.1], [0.54, 0.1], [0.62, 0]], 5], [[[0.66, -0.2], [0.8, 0], [0.94, -0.1]], 5]],
  palm: [[614, 551], [638, 549], [654, 565], [647, 586], [626, 592], [610, 576]],
  toes: [[[620, 583, 8.500], [612, 600, 8], [612, 616, 6], [624, 640], -4], [[635, 587, 8.500], [642, 605, 8], [640, 621, 6], [628, 646], 5], [[646, 579, 8.500], [661, 592, 8], [665, 609, 6], [657, 635], 5], [[648, 562, 8.500], [668, 560, 8], [680, 571, 6], [682, 598], 5]],
};
const LEFT_THIGH: Leg = { ...none, from: [0.16, 0.28], sheen: 0.35, seed: 11, bone: [[500, 664, 20], [467, 662, 56], [386, 724, 74], [335, 754, 59], [305, 767, 45], [286, 774, 28]], seams: [[[[0.16, 0.3], [0.42, 0.4], [0.82, 0.4]], 9], [[[0.2, -0.1], [0.46, -0.1], [0.84, 0]], 8], [[[0.26, -0.6], [0.5, -0.55], [0.8, -0.5]], 7]] };
const RIGHT_THIGH: Leg = { ...none, from: [0.2, 0.16], sheen: -0.35, seed: 12, bone: [[508, 664, 20], [528, 664, 50], [600, 703, 63], [653, 736, 57], [692, 766, 42], [710, 776, 27]], seams: [[[[0.16, -0.3], [0.42, -0.4], [0.82, -0.4]], 9], [[[0.2, 0.1], [0.46, 0.1], [0.84, 0]], 8], [[[0.26, 0.6], [0.5, 0.55], [0.8, 0.5]], 7]] };
const LEFT_SHIN: Leg = {
  from: [0, 0], sheen: 0.3, seed: 13, bone: [[310, 768, 40], [358, 792, 36], [401, 817, 28], [417, 838, 25], [402, 862, 21], [377, 884, 20], [352, 908, 23]], seams: [[[[0.14, 0], [0.28, 0.1], [0.42, 0]], 7], [[[0.62, 0.1], [0.78, 0], [0.92, 0.1]], 6]],
  palm: [[366, 896], [381, 922], [370, 944], [336, 950], [306, 943], [301, 924], [326, 902]],
  toes: [[[318, 920, 12], [299, 925, 11], [288, 931, 8], [266, 943], -4], [[326, 932, 12], [309, 940, 11], [299, 946, 8], [279, 963], -4], [[342, 936, 12], [333, 949, 11], [327, 955, 8], [314, 974], -3], [[359, 933, 12], [359, 948, 11], [357, 955, 8], [353, 976], -3]],
};
const RIGHT_SHIN: Leg = {
  from: [0, 0], sheen: -0.3, seed: 14, bone: [[702, 772, 40], [660, 796, 36], [622, 818, 28], [609, 838, 25], [628, 861, 22], [654, 885, 21], [682, 912, 24]], seams: [[[[0.14, 0], [0.28, -0.1], [0.42, 0]], 7], [[[0.62, -0.1], [0.78, 0], [0.92, -0.1]], 6]],
  palm: [[668, 900], [664, 926], [682, 946], [712, 952], [738, 944], [741, 922], [704, 898]],
  toes: [[[726, 923, 12], [745, 929, 11], [756, 935, 8], [778, 948], 4], [[718, 936, 12], [735, 944, 11], [745, 950, 8], [764, 967], 4], [[702, 940, 12], [711, 952, 11], [717, 958, 8], [730, 976], 3], [[686, 936, 12], [686, 951, 11], [688, 958, 8], [692, 978], 3]],
};

/* ---------- body ---------- */

const NECK: Leg = { ...none, from: [0.42, 0.42], sheen: 0.3, seed: 24, bone: [[478, 466, 6], [484, 430, 26], [490, 392, 42], [488, 356, 33], [480, 330, 26], [472, 312, 23]], seams: [[[[0.1, 0.3], [0.45, 0.55], [0.9, 0.6]], 7], [[[0.12, -0.3], [0.45, -0.4], [0.9, -0.35]], 7], [[[0.3, 0.1], [0.6, 0.1], [0.95, 0]], 5]] };
const BODY: Pt[] = [[472, 366], [450, 384], [428, 402], [414, 424], [412, 448], [418, 474], [424, 500], [431, 530], [433, 560], [429, 590], [418, 612], [410, 632], [444, 662], [504, 690], [544, 662], [556, 628], [544, 596], [538, 562], [541, 522], [546, 486], [552, 448], [560, 404], [532, 372]];
/** The rib cage under the chest, slats of bone and flesh that sweep down from the breastbone. `k` is the side. */
const RIBS = [-1, 1].flatMap((k) => [0, 1, 2, 3].map((i): [Pt[], Pt[]] => { const y = 476 + i * 20, q = k < 0 ? 0.56 : 0.86, x = (d: number) => 470 + i * 1.500 + k * d * q; return [[[x(7), y], [x(38), y + 13], [x(68 - i * 2), y + 5], [x(86 - i * 5), y - 16]], [[x(7), y + 10], [x(38), y + 25], [x(70 - i * 2), y + 16], [x(88 - i * 5), y - 5]]]; }));
const TRUNK: Cords[] = [
  { a: [[472, 404], [502, 390], [532, 392], [556, 406]], b: [[474, 474], [504, 484], [532, 474], [548, 450]], grooves: [0.3, 0.62], count: 40 },
  { a: [[464, 404], [448, 396], [432, 406], [416, 426]], b: [[468, 474], [450, 482], [434, 476], [420, 462]], grooves: [0.3, 0.62], count: 26 },
  { a: [[432, 556], [424, 602], [446, 650], [498, 694]], b: [[472, 566], [478, 610], [488, 650], [502, 690]], grooves: [0.34, 0.7], count: 36 },
  { a: [[540, 556], [552, 604], [540, 650], [506, 694]], b: [[480, 566], [488, 610], [496, 650], [502, 690]], grooves: [0.34, 0.7], count: 46 },
];
/** Belly and hips over the top of the thighs: a hollow that narrows to a V. */
function loins(): string {
  const d = blob([[438, 574], [474, 556], [534, 574], [546, 606], [534, 648], [503, 700, 1], [446, 652], [422, 612]]), groin = [[[412, 624], [444, 660], [500, 704]], [[554, 620], [540, 656], [506, 704]]] as Pt[][];
  return `${lit("lo", d, MEAT, cords(22, TRUNK.slice(2), 3, 0.4))}<g class="soft" opacity=".6">${path(blob([[440, 558], [456, 540], [476, 550], [512, 540], [530, 558], [520, 610], [494, 656], [454, 610]]), DEEP)}${path(brush([[432, 548], [424, 596], [446, 648]], 14) + brush([[538, 548], [548, 596], [536, 650]], 14), DEEP)}</g>${path(groin.map((g) => brush(g, 9)).join("") + brush([[475, 562], [482, 624], [502, 690]], 5), DEEP)}`;
}
/** From the nape down between the shoulders. */
const SPINE = tube([[498, 300, 7], [518, 332, 9], [534, 364, 10], [558, 390, 8]], 9);
/** Bare vertebrae, each with its spur. */
function spine(): string {
  const r = dice(4), N = 7, s = 1 / N, parts = Array.from({ length: N }, (_, i) => { const u = i * s, up = 1.900 + r(), lean = (0.13 + r() * 0.2) * s; return [blob([SPINE.at(u, -0.8), SPINE.at(u + 0.4 * s, -1.150), SPINE.at(u + 0.9 * s, -0.85), SPINE.at(u + 0.9 * s, 0.8), SPINE.at(u + 0.4 * s, 1.100), SPINE.at(u, 0.75)]), blob([[...SPINE.at(u + 0.1 * s, -0.7), 1], SPINE.at(u + 0.14 * s + lean, -up * 0.8), SPINE.at(u + 0.28 * s + lean, -up), SPINE.at(u + 0.42 * s + lean, -up * 0.75), [...SPINE.at(u + 0.55 * s, -0.7), 1]])]; });
  return `${outline(parts.flat(), INK, 6)}${path(parts.map((q) => q[1]).join(""), BONE)}${path(parts.map((q) => q[0]).join(""), BONE, ` stroke="${OLD}" stroke-width="2.500"`)}`;
}

/* ---------- head ---------- */

const HEAD = "translate(378 184) scale(.235) rotate(42 270 560)";
/** How far the lower jaw drops. */
const OPEN = "rotate(-22 384 600)";
const CROWN: Pt[] = [[384, 330], [306, 296], [228, 300], [168, 340], [132, 398], [114, 452], [126, 500], [122, 548], [106, 604], [90, 662], [92, 700], [112, 716], [168, 716], [206, 700], [240, 706], [286, 676], [336, 648, 1], [380, 630], [414, 588], [440, 520], [444, 440], [424, 372]];
/** The muscle that shuts the jaw, from the cheekbone to the bone below. */
const CHEEK: Pt[] = [[338, 640], [404, 580], [424, 640], [406, 720], [362, 794], [304, 850], [248, 884], [196, 888], [168, 868], [176, 846], [226, 840], [278, 804], [316, 748], [336, 700]];
/** Bare gums, drawn back from the teeth. */
const GUMS: Pt[][] = [[[108, 712], [164, 714], [208, 700], [242, 706], [288, 676], [334, 648]], [[146, 828], [172, 858], [222, 854], [276, 818], [314, 758], [334, 694]]];
const MAW: Pt[] = [[108, 706], [170, 712], [236, 704], [338, 646], [340, 700], [306, 780], [236, 850], [170, 856], [136, 810]];
const FAR_EAR: Pt[] = [[190, 322], [196, 236], [226, 140], [268, 50], [322, -40, 1], [312, 44], [322, 58], [306, 130], [306, 216], [300, 306]];
const EAR: Pt[] = [[326, 312], [392, 236], [486, 150], [590, 44], [690, -90], [770, -240], [838, -400, 1], [806, -250], [820, -240], [756, -88], [766, -74], [668, 62], [556, 196], [436, 380]];
const INNER: Pt[] = [[372, 304], [440, 232], [530, 146], [632, 34], [726, -98], [822, -350, 1], [742, -90], [650, 40], [540, 170], [430, 322]];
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
    ${outline([ear], INK, 11)}${lit("fn", ear, MEAT, `${path(blob(INNER), RAW)}${path(bundle([[352, 300], [620, 40], [830, -380]], [[430, 340], [660, 60], [828, -370]], 5, 6).lines, DEEP)}${path(brush([[346, 300], [580, 60], [800, -300]], 11), SHEEN, ` opacity=".5"`)}`, DEEP, 16, 0.8)}
  </g>`;
}

/* ---------- tails ---------- */

/** Middle lines from base to tip, the one furthest back first. That one is the ninth. */
const TAILS: Array<Array<[number, number]>> = [
  [[488, 612], [362, 575], [310, 500], [328, 425], [400, 350], [475, 281], [519, 200], [512, 88]],
  [[550, 575], [588, 525], [605, 450], [644, 378], [719, 335], [800, 315], [888, 281], [966, 231]],
  [[500, 662], [375, 662], [250, 638], [156, 638], [106, 700], [115, 788], [169, 869], [244, 962]],
  [[500, 638], [362, 612], [262, 600], [200, 538], [212, 450], [248, 350], [256, 256], [225, 175], [181, 119], [112, 82]],
  [[550, 638], [675, 628], [788, 638], [875, 628], [922, 575], [922, 500], [885, 425], [844, 352]],
  [[550, 638], [662, 612], [731, 538], [754, 450], [744, 350], [694, 269], [638, 200], [619, 125], [631, 75], [648, 28]],
  [[500, 538], [412, 494], [338, 425], [318, 350], [356, 272], [431, 252], [538, 278], [650, 265], [700, 238], [741, 198]],
  [[550, 550], [625, 522], [700, 522], [788, 562], [835, 650], [810, 750], [738, 788], [638, 802], [569, 850], [531, 934]],
  [[500, 688], [400, 682], [300, 719], [200, 765], [119, 762], [72, 694], [88, 600], [162, 506], [231, 419], [272, 306]],
];
function tails(n: number, hide: string, blood: string, light: string, mid: string): string {
  const r = dice(71), all = TAILS.slice(-n).map((pts) => tube(pts.map(([x, y], i): Knot => { const t = i / (pts.length - 1); return [x, y, 44 * Math.min(1, 0.7 + t) * (t > 0.55 ? 1 - ((t - 0.55) / 0.45) ** 1.700 : 1) + 2]; }), 8));
  const smoke = all.flatMap((t) => Array.from({ length: 10 }, () => t.at(0.2 + r() * 0.78, r() < 0.5 ? -1.100 : 1.100)));
  return `<g class="soft" opacity=".45" filter="url(#nlw-hboil)">${path(puffs(smoke, 71, 18), mid)}</g>${all.map((t, i) => `<g class="tail">${outline([t.d], "#0c0303", 6)}${lit(`t${i}`, t.d, hide, `${path(along(t, r, 90, 0.13, 3), blood)}${path(along(t, r, 24, 0.26, 7, [-0.3, 0.8]), blood)}`, light, 11, 0.9)}</g>`).join("")}`;
}

/** The whole beast, with `n` tails behind it. */
export function bareFox(p: Paint, n: number, hide: string, blood: string): string {
  const body = blob(BODY), ribs = path(RIBS.map(([a, b]) => blob([...a, ...[...b].reverse()])).join(""), MEAT, ` stroke="${GORE}" stroke-width="5"`);
  const chest = path(brush([[467, 404], [469, 440], [470, 478]], 8) + brush([[463, 406], [446, 396], [420, 416]], 6) + brush([[471, 406], [506, 388], [550, 398]], 6), BONE, ` stroke="${DEEP}" stroke-width="3"`);
  return `<g transform="${SHEET}">${tails(n, hide, blood, p.light, p.mid)}
    <g class="soft" opacity=".8">${path(blob([[290, 916], [410, 892], [640, 892], [800, 916], [750, 962], [530, 970], [330, 962]]), "#050101")}</g>
    <g transform="${FRAME}">${limb("al", LEFT_ARM)}${limb("ll", LEFT_SHIN)}${limb("lr", RIGHT_SHIN)}
    ${spine()}
    ${outline([body], INK, 9)}${lit("tk", body, MEAT, `${path(blob([[418, 474], [470, 484], [546, 472], [538, 556], [512, 580], [474, 562], [444, 580], [432, 554]]), DEEP)}${ribs}${path(RIBS.map(([a, b]) => brush(a.map(([x, y], i): Pt => [(x + b[i]![0]) / 2, (y + b[i]![1]) / 2 - 1]), 4)).join(""), SHEEN, ` opacity=".6"`)}${cords(21, TRUNK, 3.200, 0.5)}`, DEEP, 20, 0.85)}${limb("nk", NECK)}${chest}
    ${limb("tl", LEFT_THIGH)}${limb("tr", RIGHT_THIGH)}${loins()}${limb("ar", RIGHT_ARM)}
    ${head()}</g></g>`;
}
