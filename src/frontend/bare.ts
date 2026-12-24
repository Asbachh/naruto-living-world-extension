import { dice, n1, path } from "./draw";
import { along, blob, brush, bundle, flipped, lit, outline, puffs, sym, tube, type Knot, type Pt, type Tube } from "./figure";
import { claw } from "./flesh";
import { mirrored, type Paint } from "./host";

/** Eight tails: nothing of the host is left to see. The fox stands there in bare muscle, all but its skin, and roars. */

const MEAT = "url(#nlw-hmeat)", INK = "#1c0508", RAW = "#4a0a10", DEEP = "#2c0509", SHEEN = "#f3bfb0", PALE = "url(#nlw-hbone)", GORE = "#160204";
/** A muscle between two edges, with the number of its fibres. */
type Muscle = [Pt[], Pt[], number];
const meat = ([a, b, n]: Muscle, w = 3) => { const m = bundle(a, b, n, w); return `${path(m.d, MEAT, ` stroke="${DEEP}" stroke-width="4" stroke-linejoin="round"`)}${path(m.lines, RAW, ` opacity=".85"`)}`; };
const seam = (pts: Pt[], w = 5) => brush(pts, w);

/* ---------- limbs ---------- */

const ARM = tube([[88, 190, 8], [104, 204, 32], [128, 238, 45], [150, 296, 34], [172, 346, 26], [190, 390, 31], [206, 436, 22], [214, 478, 15]] as Knot[], 7);
const LEG = tube([[70, 402, 12], [58, 440, 42], [76, 500, 60], [96, 560, 49], [107, 614, 33], [111, 656, 30], [104, 708, 20], [98, 758, 16], [100, 800, 18]] as Knot[], 7);
/** A limb with fibres that run its length, a sheen down its lit side, and dark edges. */
function limb(id: string, t: Tube, seams: string, seed: number): string {
  const r = dice(seed), sheen = [0.18, 0.36, 0.5].map((u, i) => brush([t.at(u, -0.3), t.at(u + 0.08, -0.42), t.at(u + 0.2, -0.3)], 20 - i * 4)).join("");
  return `${lit(id, t.d, MEAT, `<g class="soft" opacity=".5">${path(sheen, SHEEN)}</g>${path(along(t, r, 120, 0.13, 1.500), RAW)}${path(along(t, r, 34, 0.1, 1.300, [-0.6, 0.2]), SHEEN, ` opacity=".6"`)}${path(seams, DEEP)}`, DEEP, 20, 0.85)}`;
}
const at = (t: Tube, list: Array<[number, number]>): Pt[] => list.map(([u, k]) => t.at(u, k));
const ARM_SEAMS = [seam(at(ARM, [[0.18, 1], [0.32, 0.55], [0.45, 0.05], [0.35, -0.5], [0.22, -1]]), 7), seam(at(ARM, [[0.43, 0.05], [0.52, 0.2], [0.61, 0.1]])), seam(at(ARM, [[0.57, 1], [0.62, 0.3], [0.59, -1]]), 6), seam(at(ARM, [[0.62, -0.5], [0.76, -0.25], [0.95, 0.1]])), seam(at(ARM, [[0.64, 0.5], [0.76, 0.45], [0.91, 0.5]]), 4)].join("");
const LEG_SEAMS = [seam(at(LEG, [[0.08, -0.2], [0.3, -0.45], [0.49, -0.55]]), 6), seam(at(LEG, [[0.08, 0.35], [0.3, 0.3], [0.47, 0.5]]), 6), seam(at(LEG, [[0.25, 0], [0.37, 0.02], [0.49, 0.1]]), 4), seam(at(LEG, [[0.47, 0.9], [0.52, 0], [0.47, -0.9]]), 6), seam(at(LEG, [[0.58, 0.9], [0.6, 0], [0.58, -0.9]]), 6), seam(at(LEG, [[0.61, -0.1], [0.74, 0.05], [0.91, 0]]))].join("");
/** Fingers or toes: root, middle and end, how thick, and where the claw points. */
type Digit = [Knot, Knot, Knot, Pt, number];
const FINGERS: Digit[] = [[[202, 492, 12], [172, 520, 11], [158, 560, 8], [172, 618], 11], [[212, 502, 12], [198, 548, 11], [194, 586, 8], [208, 644], 10], [[226, 502, 12], [234, 548, 11], [238, 584, 8], [232, 642], -10], [[234, 490, 12], [262, 520, 11], [274, 556, 8], [264, 612], -11]];
const TOES: Digit[] = [[[88, 796, 13], [72, 808, 12], [60, 818, 9], [44, 848], 3], [[98, 800, 13], [90, 814, 12], [85, 826, 9], [78, 852], 3], [[110, 800, 13], [115, 814, 12], [119, 826, 9], [124, 852], -3], [[118, 796, 13], [135, 808, 12], [146, 818, 9], [160, 848], -3]];
/** An arm or a leg with its paw. One line runs around both, so nothing shows where they join. */
function member(id: string, t: Tube, seams: string, seed: number, digits: Digit[], palm: Pt[]): string {
  const all = digits.map(([a, b, c]) => tube([a, b, c], 5)), shapes = [blob(palm), ...all.map((x) => x.d)], claws = digits.map(([, , [x, y, w], [u, v], bow]) => blob(claw(x, y, u, v, w * 0.95, bow)));
  const cords = all.map((x) => seam(at(x, [[0.1, 0.9], [0.5, 1], [0.95, 0.9]]), 6) + seam(at(x, [[0.05, -0.1], [0.5, -0.2], [0.9, 0]]), 3)).join(""), folds = all.map((x) => seam(at(x, [[0.44, 0.8], [0.52, 0], [0.44, -0.8]]), 4)).join("");
  return `${outline([...claws, ...shapes, t.d], INK, 7)}${path(claws.join(""), PALE)}${lit(`${id}w`, shapes, "#96343a", `${path(cords, RAW)}${path(folds, DEEP)}`, DEEP, 9, 0.8)}${limb(id, t, seams, seed)}`;
}
const PALM: Pt[] = [[202, 458], [228, 458], [242, 486], [236, 510], [218, 518], [198, 510], [192, 486]], SOLE: Pt[] = [[84, 770], [118, 770], [130, 800], [114, 818], [94, 818], [76, 800]];

/* ---------- trunk ---------- */

const TRUNK: Pt[] = [[0, 200], [40, 190], [80, 188], [116, 200], [126, 236], [118, 290], [104, 346], [84, 396], [94, 438], [62, 480], [0, 512]];
/** What slopes from the neck to the shoulders, behind both. */
const YOKE: Pt[] = [[0, 84], [44, 92], [64, 138], [98, 170], [134, 194], [120, 236], [0, 250]];
const YOKE_FLOW: Muscle = [[[52, 100], [70, 146], [130, 196]], [[10, 110], [30, 190], [90, 226]], 7];
const MUSCLES: Muscle[] = [
  ...[0, 1, 2, 3].map((i): Muscle => [[[118 - i * 6, 262 + i * 30], [92 - i * 4, 284 + i * 28], [58 - i * 2, 298 + i * 28]], [[112 - i * 7, 292 + i * 30], [88 - i * 4, 310 + i * 28], [56 - i * 2, 322 + i * 28]], 3]),
  [[[4, 434], [3, 470], [2, 508]], [[52, 420], [40, 462], [10, 504]], 6],
  ...[0, 1, 2, 3].map((i): Muscle => { const y = 288 + i * 36, w = 55 - i * 4; return [[[5, y], [4, y + 17], [5, y + 34]], [[w, y - 6], [w + 3, y + 14], [w - 3, y + 32]], 5]; }),
  [[[6, 206], [46, 203], [86, 210], [118, 230]], [[6, 276], [40, 294], [84, 286], [116, 252]], 9],
];
const NECK = tube([[0, 240, 62], [0, 190, 64], [0, 130, 62], [0, 60, 56]] as Knot[], 7);

/* ---------- head, seen from the front ---------- */

/** Right halves, from the top middle to the bottom middle. The head hangs low between the shoulders. */
const HEAD = "translate(0 36) scale(.84)";
const FACE: Pt[] = [[0, -82], [32, -86], [66, -72], [92, -40], [118, 2], [130, 38, 1], [106, 52], [108, 80, 1], [88, 100], [78, 144], [54, 194], [30, 222, 1], [0, 226]];
const MOUTH: Pt[] = [[0, 58], [34, 60], [58, 84], [74, 116, 1], [60, 152], [40, 190, 1], [20, 200], [0, 200]];
const MUZZLE: Pt[] = [[0, -14], [15, -8], [24, 16], [46, 38], [64, 70], [78, 120, 1], [58, 96], [44, 78], [30, 68], [14, 77], [0, 86]];
const EAR: Pt[] = [[20, -76], [56, -124], [106, -150], [172, -158, 1], [152, -122], [140, -120], [130, -84], [118, -84], [96, -28]];
const INNER: Pt[] = [[46, -78], [74, -114], [112, -136], [158, -152, 1], [128, -112], [104, -76], [82, -48]];
/** The lower lip, from the corner of the mouth to the chin. */
const LIP: Pt[] = [[76, 110], [70, 134], [62, 158], [44, 190], [22, 206]];
const tooth = ([x, y, u, v, w, bow]: number[]) => claw(x!, y!, u!, v!, w!, bow!);
const UPPER = [[6, 74, 6, 92, 5, 0], [16, 72, 16, 94, 5.500, 0], [31, 68, 34, 134, 10, -3], [46, 78, 47, 104, 6.500, -2], [56, 90, 56, 118, 7, -2], [65, 104, 63, 128, 6, -2]].map(tooth);
const LOWER = [[7, 208, 7, 184, 5.500, 0], [17, 208, 17, 180, 6, 0], [33, 206, 41, 140, 10.500, 4], [49, 184, 54, 156, 6.500, 2], [59, 160, 62, 136, 6, 2]].map(tooth);
const FLOWS: Muscle[] = [
  [[[3, -82], [4, -50], [6, -18]], [[66, -66], [50, -52], [22, -22]], 6],
  [[[80, -56], [112, 2], [116, 40], [96, 98], [80, 150], [42, 220]], [[66, -6], [64, 26], [76, 70], [80, 112], [66, 156], [28, 208]], 8],
];
const SNOUT: Muscle = [[[12, -4], [18, 22], [16, 44]], [[24, 16], [58, 62], [74, 120]], 6];
function head(): string {
  const [face, mouth, muzzle] = [FACE, MOUTH, MUZZLE].map((h) => sym(h)) as [string, string, string], [ear, inner] = [blob(EAR), blob(INNER)];
  const both = (one: string) => one + mirrored(one), row = (list: Pt[][]) => { const d = list.map((t) => blob(t)); return `${outline(d, INK, 5)}${path(d.join(""), PALE)}`; };
  // The lip is drawn up off the fangs, so the bridge of the nose folds.
  const snarl = [-2, 9, 20].map((y, i) => brush([[-15 - i * 4, y - 6], [0, y + 3], [15 + i * 4, y - 6]], 5)).join("");
  const eye = `${path(blob([[14, 6, 1], [28, -22], [58, -36], [90, -40, 1], [80, -8], [48, 10]]), GORE)}<g class="lit">${path(blob([[25, 0, 1], [40, -16], [80, -30, 1], [68, -10], [46, 1]]), "#fff6ee")}</g>${path(brush([[92, -50], [54, -38], [28, -20], [10, 8]], 17), INK)}${path(brush([[84, -64], [50, -54], [22, -34], [7, -10]], 6) + brush([[34, 16], [62, 8], [84, -8]], 6), DEEP)}`;
  return `<g transform="${HEAD}">
    ${both(`${outline([ear], INK, 9)}${path(ear, "#a83e44")}${path(inner, RAW)}${path(brush([[34, -92], [84, -134], [160, -156]], 7), SHEEN, ` opacity=".5"`)}${path(bundle([[40, -84], [90, -132], [160, -154]], [[84, -46], [108, -84], [152, -144]], 5, 3).lines, DEEP)}`)}
    ${outline([face], INK, 9)}${lit("fh", face, MEAT, `<g class="soft" opacity=".5">${path(both2([[70, -8], [104, 6], [110, 34], [84, 40]]) + both2([[20, -76], [54, -66], [40, -50], [14, -52]]), SHEEN)}</g>${both(path(FLOWS.map(([a, b, n]) => bundle(a, b, n, 3.400).lines).join(""), RAW))}`, DEEP, 24, 0.9)}
    ${path(mouth, GORE, ` stroke="${INK}" stroke-width="6" stroke-linejoin="round"`)}<g class="soft" opacity=".8">${path(sym([[0, 92], [40, 100], [58, 130], [44, 176], [0, 190]]), "#5a0a14")}${path(sym([[0, 100], [24, 104], [28, 136], [0, 150]]), GORE)}</g>
    ${path(sym([[0, 150], [12, 144], [23, 156], [24, 186], [10, 204], [0, 206]]), "#7f1822", ` stroke="${INK}" stroke-width="4"`)}${path(brush([[0, 146], [1, 172], [0, 200]], 5), "#4a0a10")}
    ${both(path(brush([[72, 112], [62, 132], [64, 162]], 10) + brush([[64, 98], [52, 126], [56, 172]], 7), "#a13c40", ` stroke="${INK}" stroke-width="3"`))}
    ${both(row(LOWER))}${path(brush([...LIP, [0, 209], ...flipped([...LIP].reverse(), 0)], 20), "#8b2a33", ` stroke="${INK}" stroke-width="4"`)}${both(row(UPPER))}
    ${outline([muzzle], INK, 7)}${lit("fm", muzzle, MEAT, `<g class="soft" opacity=".55">${path(sym([[0, -6], [8, 0], [10, 30], [0, 36]]) + both2([[30, 40], [48, 54], [56, 78], [40, 66]]), SHEEN)}</g>${both(path(bundle(...SNOUT, 3).lines, RAW))}${path(snarl, DEEP)}`, DEEP, 13, 0.85)}
    ${path(sym([[0, 34], [16, 32], [25, 42], [18, 56], [6, 62], [0, 72]]), GORE)}${path(brush([[-14, 38], [0, 35], [14, 38]], 4), "#a35a58", ` opacity=".8"`)}
    ${both(eye)}
  </g>`;
}
/** One shape on each side of the face. */
const both2 = (pts: Pt[]) => blob(pts) + blob(flipped(pts, 0));

/** The whole fox, with the chakra that burns off it. */
export function bareFox(p: Paint): string {
  const r = dice(9), trunk = sym(TRUNK), yoke = sym(YOKE), all = [NECK.d, trunk], limbs = path(ARM.d + LEG.d, p.mid);
  const smoke = [...[ARM, LEG].flatMap((t) => Array.from({ length: 11 }, (_, i) => t.at(i / 11, -1.200))), ...[ARM, LEG].flatMap((t) => Array.from({ length: 11 }, (_, i) => { const [x, y] = t.at(i / 11, -1.200); return [-x, y + 14] as [number, number]; }))].map(([x, y]) => [x + (r() - 0.5) * 20, y + (r() - 0.5) * 20] as const);
  const half = MUSCLES.map((m) => meat(m)).join(""), sheen = path(blob([[20, 216], [70, 214], [100, 232], [70, 250], [24, 246]]) + [0, 1, 2, 3].map((i) => `M${n1(14)} ${n1(296 + i * 36)}h${n1(24 - i * 2)}v14h-${n1(24 - i * 2)}z`).join(""), SHEEN);
  const cord = path(brush([[4, 204], [44, 193], [98, 202]], 7) + brush([[0, 200], [2, 236], [0, 286]], 5), "#e0ab98", ` stroke="${DEEP}" stroke-width="3"`);
  const leg = (k: string) => member(`l${k}`, LEG, LEG_SEAMS, 4, TOES, SOLE), arm = (k: string) => member(`a${k}`, ARM, ARM_SEAMS, 6, FINGERS, PALM);
  return `<g class="haze" opacity=".5">${limbs}${mirrored(limbs)}${path(all.join(""), p.mid)}</g><g class="soft" opacity=".6" filter="url(#nlw-hboil)">${path(puffs(smoke, 5, 15), p.mid)}</g>
    ${outline([yoke], INK, 8)}${lit("yk", yoke, MEAT, [bundle(...YOKE_FLOW, 3.500).lines].map((d) => { const one = path(d, RAW); return one + mirrored(one); }).join(""), DEEP, 18, 0.9)}
    ${outline([NECK.d], INK, 8)}${lit("nk", NECK.d, MEAT, `${path(along(NECK, dice(3), 90, 0.2, 1.800), RAW)}${path(seam([[-50, 80], [-34, 150], [-6, 214]], 7) + seam([[50, 80], [34, 150], [6, 214]], 7), DEEP)}`, DEEP, 24, 0.9)}
    ${outline([trunk], INK, 8)}${lit("tk", trunk, RAW, `${mirrored(half)}${half}<g class="soft" opacity=".4">${sheen}${mirrored(sheen)}</g>${mirrored(cord)}${cord}`, DEEP, 20, 0.75)}
    ${mirrored(leg("l"))}${leg("r")}${mirrored(arm("l"))}${arm("r")}${head()}`;
}
