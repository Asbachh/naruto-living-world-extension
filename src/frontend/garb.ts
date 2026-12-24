import { n1, path } from "./draw";
import { blob, brush, flipped, lit, outline, sym, type Pt } from "./figure";
import { LINE, mirrored } from "./host";

/**
 * What a beast adds to its host's flesh in Version 2: a turtle's shell, an ape's arms, a beetle's horn. All of it is the same dark hide,
 * and it hangs on the standing figure. Shapes with `half` are given from the top middle to the bottom middle, the others on the right side only.
 */
interface Piece { half?: Pt[]; side?: Pt[][]; /** Grooves and folds, right side only. */ marks?: Pt[][]; /** The edge that lies in shadow. */ shade?: Pt[]; /** The black middle of the trunk, right half. */ core?: Pt[]; /** Wet light, right side only. */ shine?: Pt[][] }
export interface Garb {
  /** Behind the body, over it, and on top of the head. Nothing on the head reaches lower than the eyes, which start at y 37. */
  back?: Piece[]; front?: Piece[]; head?: Piece[];
  /** The usual ears or horns are left out when the beast brings its own. */
  bare?: boolean;
  face?: "eyes" | "one";
}
/** A curved thorn. */
const thorn = (x: number, y: number, lean: number, long: number, w: number): Pt[] => {
  const a = (lean * Math.PI) / 180, at = (u: number, v: number): [number, number] => [x + Math.sin(a) * u + Math.cos(a) * v, y - Math.cos(a) * u + Math.sin(a) * v];
  return [[...at(0, -w), 1], at(long * 0.5, -w * 0.75), [...at(long, w * 0.3), 1], at(long * 0.45, w * 0.55), [...at(0, w), 1]];
};
/** Tufts of hide that stand off an edge. */
const tufts = (spots: Array<[number, number, number, number]>): Piece => ({ side: spots.map(([x, y, lean, long]) => thorn(x, y, lean, long, long * 0.24)) });
const MANE = tufts([[46, 48, 74, 54], [48, 72, 96, 82], [44, 98, 114, 96], [36, 122, 128, 92], [92, 172, 62, 58], [116, 194, 84, 50]]);
/** The figure's own arm, and the arm of an ape: from the neck over the shoulder to the fist, and back up the inside. */
const SLIM: Pt[] = [[66, 166], [92, 162], [114, 186], [122, 228], [130, 284], [140, 330], [152, 384], [164, 436], [168, 458], [166, 480], [156, 494], [140, 490], [130, 472], [126, 458], [112, 406], [98, 340], [82, 284], [74, 240]];
const HEAVY: Pt[] = [[22, 150], [90, 140], [142, 168], [160, 226], [152, 284], [162, 326], [192, 376], [198, 430], [184, 464], [206, 488], [202, 526], [166, 542], [136, 520], [138, 470], [122, 412], [112, 342], [92, 288], [74, 240]];
/** A heavy arm over the figure's own. `k` runs from its own weight, 0, to an ape's, 1. */
const arm = (k: number): Piece => {
  const at = (a: Pt[], b: Pt[]): Pt[] => a.map(([x, y], i) => [x + (b[i]![0] - x) * k, y + (b[i]![1] - y) * k]);
  return { side: [at(SLIM, HEAVY)], shade: at([[78, 250], [94, 330], [112, 404], [128, 466]], [[80, 252], [106, 340], [126, 412], [142, 476]]), marks: [at([[112, 200], [116, 232], [112, 262]], [[116, 186], [138, 222], [128, 270]]), at([[104, 318], [118, 330], [134, 326]], [[118, 324], [138, 334], [158, 322]]), at([[138, 474], [140, 484], [141, 490]], [[150, 504], [150, 522], [154, 538]]), at([[146, 474], [149, 484], [149, 493]], [[166, 504], [168, 522], [170, 540]]), at([[154, 472], [158, 480], [158, 491]], [[182, 502], [186, 516], [188, 532]])] };
};

const GARB: Record<number, Garb> = {
  // Shukaku: rotund, with great sand arms.
  1: { front: [{ half: [[0, 168], [50, 166], [84, 220], [104, 310], [98, 396], [62, 452], [0, 466]], core: [[0, 262], [44, 268], [66, 330], [62, 400], [34, 436], [0, 442]], marks: [[[0, 206], [34, 214], [66, 204]], [[92, 286], [76, 300], [66, 326]], [[98, 352], [82, 360], [70, 378]]] }, arm(0.72)] },
  // Matatabi: slim, a cat's ears and cheeks.
  2: { back: [tufts([[44, 74, 118, 50], [38, 98, 136, 50]])] },
  // Isobu: a great shell with a thorned rim, its lip over the brow.
  3: { back: [{ side: [thorn(120, 104, 26, 66, 19), thorn(164, 148, 48, 62, 18), thorn(194, 214, 70, 50, 16)] }, { half: [[0, 62], [62, 68], [130, 102], [182, 172], [208, 268], [202, 364], [160, 440], [90, 482], [0, 490]], marks: [[[0, 84], [58, 92], [112, 124], [156, 188], [176, 270], [170, 350], [134, 418]], [[104, 122], [122, 112], [132, 102]], [[152, 188], [172, 178], [184, 176]], [[174, 270], [192, 268], [208, 270]], [[166, 356], [186, 360], [202, 364]]], shade: [[208, 330], [180, 420], [96, 482]] }],
    front: [arm(0.6), { side: [thorn(96, 170, 20, 58, 16), thorn(124, 190, 44, 54, 15)] }], head: [{ side: [thorn(34, -2, 22, 34, 10), thorn(52, 16, 48, 34, 10)] }, { half: [[0, -20], [32, -15], [56, 8], [66, 48, 1], [46, 28], [26, 26], [0, 38, 1]], marks: [[[0, -16], [3, 6], [0, 26]], [[22, -14], [30, 4], [28, 20]]] }], face: "eyes" },
  // Son Goku: an ape's shoulders, chest and fists.
  4: { back: [tufts([[46, 52, 78, 40], [48, 78, 100, 46], [42, 104, 124, 46]])], front: [{ half: [[0, 154], [36, 154], [84, 172], [108, 226], [102, 300], [80, 372], [68, 436], [0, 446]], core: [[0, 270], [50, 272], [62, 330], [46, 420], [0, 432]], marks: [[[0, 176], [2, 220], [0, 262]], [[8, 266], [46, 274], [88, 244]], [[90, 300], [78, 312], [70, 334]]] }, arm(1)], head: [{ half: [[0, 12], [22, 8], [46, 12], [60, 28], [54, 44], [38, 32], [18, 34], [0, 28]], marks: [[[4, 20], [26, 17], [48, 24]]] }] },
  // Kokuo: a wide swept brow under the horns.
  5: { head: [{ half: [[0, -16], [30, -10], [66, 14], [108, 44, 1], [68, 40], [34, 32], [0, 35]], marks: [[[4, 6], [34, 10], [84, 36]]], shade: [[92, 42], [46, 34], [0, 33]] }] },
  // Saiken: a slick mantle that runs off the shoulders and arms.
  6: { front: [{ side: [[[148, 462], [168, 466], [180, 514], [178, 552], [168, 558], [160, 520]], [[116, 300], [132, 304], [138, 350], [132, 384], [124, 384], [122, 344]]] }, { half: [[0, 128], [26, 121], [42, 98], [50, 74], [60, 92], [66, 132], [96, 154], [128, 190], [142, 252], [144, 330], [136, 346], [128, 330], [122, 268], [104, 250], [92, 282], [84, 290], [74, 262], [56, 256], [50, 330], [44, 366], [34, 366], [30, 320], [24, 274], [10, 266], [0, 292]], shine: [[[52, 92], [56, 128], [78, 158], [112, 194]], [[14, 142], [30, 138], [44, 124]], [[128, 240], [134, 280], [136, 316]], [[40, 270], [42, 310], [40, 346]]] }],
    head: [{ half: [[0, -20], [32, -13], [50, 10], [53, 40], [49, 58], [45, 38], [40, 22], [31, 20], [25, 31], [17, 18], [6, 17], [0, 26]], shine: [[[18, -10], [36, 0], [45, 18]]] }] },
  // Chomei: a helmet with one tall horn, and a hooked carapace over the shoulders.
  7: { bare: true, back: [{ half: [[0, 96], [54, 104], [104, 136], [0, 176]] }], front: [{ half: [[0, 140], [50, 136], [104, 146], [146, 172], [172, 160], [176, 118, 1], [204, 152], [202, 204], [168, 238], [116, 254], [58, 296], [0, 318]], marks: [[[0, 150], [3, 230], [0, 306]], [[28, 156], [84, 166], [140, 200]], [[36, 296], [62, 252], [120, 226]]], shade: [[176, 236], [118, 252], [56, 294], [0, 314]] }],
    head: [{ half: [[0, -84], [14, -78], [38, -88, 1], [32, -64], [13, -56], [12, -34], [22, -10], [0, -4]] }, { half: [[0, -20], [32, -14], [56, 12], [70, 50, 1], [44, 31], [22, 30], [0, 40, 1]], marks: [[[0, -14], [2, 8], [0, 28]], [[24, -10], [38, 6], [44, 24]]] }] },
  // Gyuki: a bull's neck and arms. The ox skull comes on top of this.
  8: { back: [{ half: [[0, 60], [58, 74], [108, 124], [130, 180], [0, 220]], marks: [[[58, 92], [90, 124], [108, 168]]] }], front: [{ half: [[0, 156], [40, 156], [82, 174], [100, 226], [90, 310], [70, 384], [64, 436], [0, 444]], core: [[0, 268], [44, 270], [54, 330], [42, 420], [0, 430]], marks: [[[0, 178], [2, 220], [0, 258]], [[8, 262], [44, 268], [80, 240]]] }, arm(0.82)] },
  // The Ten-Tails: thorns, and a single eye.
  10: { back: [{ side: [thorn(92, 176, 18, 124, 25), thorn(122, 196, 46, 104, 23), thorn(134, 244, 72, 72, 19)] }], front: [arm(0.45)], face: "one" },
};
/** Original beasts take after the nearest build: a mane, thorns or a slick mantle. */
const OWN: Record<string, Garb> = { wolf: { back: [MANE] }, bird: { back: [MANE] }, dragon: { back: GARB[10]!.back!, front: [arm(0.5)] }, serpent: { head: GARB[7]!.head!.slice(1), front: [tufts([[92, 178, 40, 50], [112, 204, 62, 46]])] }, shade: GARB[6]! };
export const garbOf = (tails: number, own: string): Garb => (own ? OWN[own] ?? OWN.wolf! : GARB[tails] ?? {});

/** Paints one layer of it in the host's hide. */
export function garb(layer: string, pieces: Piece[] | undefined, hide: string, blood: string, glow: string): string {
  return (pieces ?? []).map(({ half, side, marks = [], shine = [], shade, core }, i) => {
    const inner = path("M-260-120H260V620H-260z", "url(#nlw-hgrain)"), dark = (d: string) => path(d, blood), lines = marks.map((m) => brush(m, 4.500)).join("");
    const one = (id: string, d: string[], more: string) => `${outline(d, LINE, 11)}${lit(id, d, hide, `${inner}${more}`, glow, 9, 0.8)}`;
    if (half) { const low = shade || core ? `<g class="soft" opacity=".9">${dark((shade ? brush(shade, 44) + brush(flipped(shade, 0), 44) : "") + (core ? sym(core) : ""))}</g>` : "", wet = path(shine.map((m) => brush(m, 6)).join(""), glow, ` opacity=".75"`), more = dark(lines) + wet; return one(`${layer}${i}`, [sym(half)], low + more + mirrored(more)); }
    const part = (k: string) => one(`${layer}${i}${k}`, side!.map((s) => blob(s)), `${shade ? `<g class="soft" opacity=".9">${dark(brush(shade, 40))}</g>` : ""}${dark(lines)}`);
    return mirrored(part("l")) + part("r");
  }).join("");
}
/** Wings that beat too fast to see: clear, veined blades from the shoulder. `at` counts them from the lowest. */
export function wing(at: number, of: number, light: string, mid: string): string {
  const turn = of < 2 ? -26 : 20 - (at * 66) / (of - 1), long = at === of - 1 ? 1 : 0.84;
  const blade: Pt[] = [[0, -6], [90, -26], [230, -44], [350, -30], [416, 6, 1], [340, 26], [210, 30], [80, 14], [0, 6]];
  const veins: Pt[][] = [[[10, -4], [170, -26], [390, -2]], [[40, -4], [190, -2], [350, 14]], [[60, 2], [150, 14], [250, 24]], [[120, -18], [146, -28], [170, -36]], [[210, -24], [236, -34], [262, -40]], [[180, -2], [198, -14], [214, -24]], [[260, 4], [280, -8], [296, -20]], [[120, 10], [136, 4], [150, -2]]];
  const beat = [-9, -4.500, 5, 10].map((k, i) => `<g transform="rotate(${k})" opacity="${i % 3 ? 0.14 : 0.07}">${path(blob(blade), light)}</g>`).join("");
  return `<g transform="translate(60 216) rotate(${n1(turn)}) scale(${long})">${beat}<g opacity=".85">${path(blob(blade), mid, ` opacity=".34"`)}${outline([blob(blade)], light, 2.600, ` opacity=".8"`)}${path(veins.map((v) => brush(v, 3)).join(""), light, ` opacity=".75"`)}</g></g>`;
}
