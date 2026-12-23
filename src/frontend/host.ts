import { dice, ink, n1, path } from "./draw";
import { blob, brush, flipped, licks, lit, nail, outline, puffs, stroke, sym, tube, type Knot, type Pt } from "./figure";

/** The host while they are still themselves: Version 1's clear shroud and chakra mode. */
export interface Paint { light: string; mid: string; deep: string }
export const LINE = "#120809";

/* ---------- the head, seen from the front; 0,0 lies between the eyes ---------- */

export const FACE: Pt[] = [[-90, -60], [-94, -8], [-80, 36], [-44, 76], [-14, 96], [14, 96], [44, 76], [80, 36], [94, -8], [90, -60]];
export const HAIR: Pt[] = [[-90, 26, 1], [-106, -36], [-102, -70], [-146, -80, 1], [-112, -114], [-152, -158, 1], [-94, -156], [-104, -214, 1], [-50, -184], [-24, -248, 1], [18, -192], [72, -236, 1], [78, -174], [142, -186, 1], [110, -130], [154, -106, 1], [106, -76], [106, -40], [94, 30, 1], [82, -26], [86, -60], [50, -70], [0, -74], [-50, -70], [-86, -60], [-80, -26]];
const TIPS: Array<[number, number, number, number]> = [[-96, -96, -138, -84], [-88, -128, -142, -154], [-64, -140, -98, -206], [-14, -150, -22, -240], [42, -146, 70, -226], [80, -130, 134, -180], [94, -104, 146, -108], [-94, -80, -92, 16], [94, -80, 95, 18], [-40, -84, -60, -150], [20, -84, 22, -170], [62, -84, 90, -130], [-10, -84, -30, -140]];
/** Hair that falls over the headband. */
const BANGS: Pt[][] = [[[-84, -82, 1], [-74, -50], [-62, -22, 1], [-58, -52], [-60, -84, 1]], [[62, -84, 1], [64, -52], [72, -18, 1], [78, -52], [86, -82, 1]], [[-58, -84, 1], [-52, -58], [-40, -38, 1], [-38, -60], [-36, -86, 1]]];
export interface Face { skin: string; dusk: string; hair: string; night: string; shine: string; white: string; iris: string; ink: string; mouth: "snarl" | "set"; whiskers: boolean; glow: string; band: string; plate: string }
export function head(id: string, f: Face): string {
  const pair = (d: (k: number) => string) => d(1) + d(-1), side = (pts: Pt[], k: number) => (k > 0 ? pts : flipped(pts, 0));
  const eye = (k: number) => {
    const white = blob(side([[17, 9, 1], [36, -2], [64, -9, 1], [58, 9], [38, 15]], k));
    return `<clipPath id="nlw-h${id}e${k > 0 ? 1 : 0}"><path d="${white}"/></clipPath>${path(white, f.white)}<g clip-path="url(#nlw-h${id}e${k > 0 ? 1 : 0})"><circle cx="${k * 40}" cy="3" r="12.500" fill="${f.iris}"/><circle cx="${k * 40}" cy="3" r="12.500" fill="none" stroke="${f.ink}" stroke-width="2.500" opacity=".7"/><ellipse cx="${k * 40}" cy="3" rx="3" ry="11" fill="${f.ink}"/>${path(blob(side([[14, 8, 1], [36, -6], [66, -12, 1], [60, -1], [36, 6]], k)), f.ink, ` opacity=".45"`)}</g>
      ${path(blob(side([[11, 11, 1], [32, -5], [56, -12], [74, -15, 1], [62, -5], [38, 2], [20, 9]], k)), f.ink)}${path(brush(side([[26, 17], [40, 19], [58, 12]], k), 3), f.ink)}${path(blob(side([[7, -3, 1], [26, -20], [52, -31], [80, -34, 1], [58, -22], [30, -9]], k)), f.ink)}`;
  };
  const mouth = f.mouth === "snarl"
    ? `${path(blob([[-30, 60, 1], [-14, 52], [12, 52], [32, 59, 1], [27, 76], [6, 82], [-20, 79]]), "#2a0606")}${path(blob([[-27, 60, 1], [-12, 55], [12, 55], [29, 60, 1], [18, 64], [-16, 64]]), "#efe2d0")}${path(blob([[-19, 77, 1], [-6, 73], [10, 73], [23, 75, 1], [5, 81]]), "#d9c7b2")}${path("M-23 59L-18 74-12 60zM15 60L21 74 26 59zM-14 77L-10 67-6 76zM8 76L12 67 16 76z", "#fffaf0")}${path("M-7 56V64M2 55V64M10 56V64", "none", ` stroke="#8a6a58" stroke-width="1.500"`)}${path(brush([[-31, 61], [-14, 51], [0, 53], [12, 51], [33, 60]], 5), f.ink)}${path(brush([[-34, 48], [-41, 58], [-38, 72]], 3) + brush([[37, 48], [43, 58], [40, 72]], 3), f.ink, ` opacity=".7"`)}`
    : `${path(brush([[-20, 67], [-6, 64], [8, 64], [22, 66]], 4), f.ink)}${path(brush([[-8, 77], [2, 79], [11, 77]], 2.500), f.ink, ` opacity=".5"`)}`;
  return `${lit(`${id}f`, blob(FACE), f.skin, `${path(blob([[94, -60], [100, 20], [60, 90], [10, 100], [40, 66], [64, 30], [72, -10], [70, -60]]), f.dusk, ` opacity=".75"`)}${path(blob([[-100, -70], [-92, -4], [-64, -20], [-44, 2], [-22, -36], [-8, 12], [12, -40], [38, 6], [56, -30], [76, 10], [100, -40], [90, -90]]), f.dusk, ` opacity=".8"`)}${path(blob([[-14, 96], [-30, 84], [0, 88], [30, 84], [14, 98]]), f.dusk, ` opacity=".6"`)}`, f.glow, 16, 0.55)}
    ${path(blob([[-3, 22, 1], [6, 38], [2, 45], [-7, 43, 1], [-1, 38]]), f.dusk)}${path(brush([[-7, 44], [0, 47], [8, 43]], 3), f.ink)}${path(brush([[-7, -8], [-4, 2], [-8, 10]], 3) + brush([[7, -9], [4, 1], [8, 9]], 3), f.ink, ` opacity=".7"`)}${pair(eye)}
    ${f.whiskers ? path(pair((k) => [brush(side([[52, 34], [68, 30], [84, 28]], k), 5), brush(side([[50, 46], [64, 46], [78, 46]], k), 5), brush(side([[44, 57], [56, 61], [66, 64]], k), 5)].join("")), f.ink, ` opacity=".8"`) : ""}${mouth}
    ${path(blob(FACE.slice(1, 9), true), "none", ` stroke="${f.ink}" stroke-width="4"`)}
    ${band(id, f)}
    ${lit(`${id}h`, [blob(HAIR), ...BANGS.map((b) => blob(b))], f.hair, `${path(blob([[-120, 30], [-104, -70], [-60, -104], [0, -112], [60, -104], [104, -70], [120, 30], [80, -20], [70, -66], [0, -66], [-70, -66], [-80, -20]]), f.night, ` opacity=".65"`)}${path(TIPS.map(([x, y, u, v], i) => stroke(x, y, u, v, 7, i % 2 ? 6 : -6) + stroke(x + 13, y + 5, u + 4, v + (v > y ? -14 : 16), 3.500, i % 2 ? -4 : 5)).join(""), f.night)}${path(TIPS.map(([x, y, u, v], i) => stroke(x - 9, y - 2, u - 4 + (i % 2) * 6, v + (v > y ? -26 : 26), 3, 4)).join(""), f.shine, ` opacity=".75"`)}`, f.glow, 13, 0.75)}${path([blob(HAIR), ...BANGS.map((b) => blob(b))].join(""), "none", ` stroke="${f.ink}" stroke-width="4.500" stroke-linejoin="round"`)}`;
}

/** The forehead protector, its plate left blank: the header doesn't say whose village it is. */
function band(id: string, f: Face): string {
  const strip = blob([[-97, -68, 1], [-50, -80], [0, -83], [50, -80], [97, -68, 1], [98, -30, 1], [50, -40], [0, -43], [-50, -40], [-98, -30, 1]]), plate = blob([[-50, -80, 1], [0, -84], [50, -80, 1], [50, -40, 1], [0, -44], [-50, -40, 1]]);
  return `${outline([strip], f.ink, 5)}${path(strip, f.band)}${lit(`${id}p`, plate, f.plate, `${path(blob([[-52, -84], [-20, -86], [-34, -40], [-54, -36]]), "#fff", ` opacity=".5"`)}${path(blob([[24, -90], [56, -84], [56, -34], [8, -38]]), f.ink, ` opacity=".22"`)}`, "", 0)}${outline([plate], f.ink, 3)}${[-42, 42].map((x) => [-72, -60, -48].map((y) => `<circle cx="${x}" cy="${y}" r="2.200" fill="${f.ink}" opacity=".7"/>`).join("")).join("")}`;
}

/* ---------- the standing figure: the same build as the body on the Status page. x 0 is the middle, y runs from 0 to 830. ---------- */

export const NECK: Pt[] = [[0, 138], [23, 140], [24, 172], [52, 190], [0, 206]];
export const CHEST: Pt[] = [[0, 184], [26, 178], [60, 188], [94, 202], [108, 228], [98, 268], [88, 314], [81, 358], [83, 400], [90, 442], [0, 450]];
export const LEG: Pt[] = [[-6, 436], [88, 430], [99, 478], [102, 530], [97, 590], [89, 642], [88, 684], [88, 726], [80, 748], [54, 754], [30, 748], [25, 704], [23, 650], [18, 590], [9, 520], [1, 476]];
export const FOOT: Pt[] = [[34, 736], [74, 736], [73, 768], [82, 790], [95, 808], [92, 824], [62, 830], [32, 824], [28, 806], [34, 772]];
export const SLEEVE: Knot[] = [[66, 208, 20], [92, 224, 30], [106, 262, 29], [121, 312, 24], [130, 348, 23]];
export const FOREARM: Knot[] = [[125, 336, 19], [138, 376, 19], [149, 416, 14], [152, 432, 13]];
export const PALM: Pt[] = [[139, 424], [164, 422], [172, 442], [168, 462], [150, 466], [137, 456], [134, 438]];
export const FINGERS: Knot[][] = [[[143, 452, 8], [136, 472, 7.500], [139, 492, 5]], [[151, 456, 8], [149, 480, 7.500], [152, 503, 5]], [[159, 456, 8], [162, 479, 7], [164, 500, 5]], [[166, 450, 7], [174, 470, 6.500], [177, 489, 4.500]], [[140, 438, 8], [124, 452, 7.500], [120, 472, 5]]];
const mirrored = (inner: string) => `<g transform="scale(-1 1)">${inner}</g>`;
export const HEAD_AT = "translate(0 108) scale(.52)";

/** The host in ninja clothes. `f` is the face; `light` colours what bleeds in from the edges. */
function standing(light: string, face: string): string {
  const cloth = "url(#nlw-hcloth)", dim = "#140d13", pale = "#80687a", skin = "url(#nlw-hskin)", wrap = "#c4b6a4";
  const hand = [tube(FOREARM).d, blob(PALM), ...FINGERS.map((k) => tube(k).d)], sleeve = tube(SLEEVE).d;
  const lines = (list: Pt[][], w: number, c = dim) => path(list.map((l) => brush(l, w)).join(""), c);
  const leg = (id: string, holster: boolean) => `${outline([blob(FOOT), blob(LEG)], LINE, 5)}${lit(`${id}f`, blob(FOOT), skin, `${path(blob([[24, 730, 1], [84, 730, 1], [80, 776, 1], [30, 776, 1]]), wrap)}${lines([[[30, 742], [52, 750], [78, 740]], [[30, 756], [52, 764], [78, 754]], [[30, 770], [54, 777], [80, 768]]], 3, "#6f5f58")}${path(blob([[24, 786], [60, 780], [94, 792], [94, 806], [60, 798], [26, 802]]), "#241a24")}${path(blob([[24, 818], [60, 822], [98, 816], [98, 836], [24, 836]]), "#1a1218")}${lines([[[44, 806], [45, 818]], [[56, 806], [57, 820]], [[68, 806], [70, 820]], [[79, 804], [82, 816]]], 2.500, "#5a2416")}`, light, 9, 0.7)}
    ${lit(id, blob(LEG), cloth, `${path(blob([[-8, 440], [40, 470], [44, 540], [40, 620], [46, 690], [44, 760], [16, 760], [10, 600], [-10, 480]]), dim, ` opacity=".7"`)}${path(blob([[82, 440], [92, 500], [90, 570], [80, 640], [74, 600], [78, 520], [72, 460]]), pale, ` opacity=".5"`)}${lines([[[84, 470], [60, 478], [30, 470]], [[10, 494], [34, 500], [54, 492]], [[30, 630], [56, 642], [86, 632]], [[28, 654], [52, 660], [78, 652]], [[86, 610], [70, 620], [60, 632]], [[30, 700], [54, 710], [86, 700]], [[30, 722], [56, 732], [84, 722]], [[60, 500], [66, 540], [62, 580]]], 4.500)}${holster ? `${path(blob([[4, 540, 1], [54, 550], [106, 540, 1], [104, 574, 1], [56, 584], [8, 574, 1]]), wrap)}${lines([[[8, 552], [56, 562], [104, 552]], [[8, 563], [56, 573], [104, 563]]], 3, "#6f5f58")}${path(blob([[70, 526, 1], [102, 524, 1], [104, 584, 1], [74, 588, 1]]), "#2b2029")}${lines([[[72, 542], [88, 546], [102, 540]]], 3, "#7d6a78")}` : ""}`, light, 13, 0.85)}`;
  const arm = (id: string) => `${path(FINGERS.map((k) => nail(k, 13)).join(""), "#efe3d2", ` stroke="${LINE}" stroke-width="1.500"`)}${outline(hand, LINE, 5)}${lit(`${id}w`, hand, skin, `${path(blob([[112, 330], [126, 380], [138, 430], [128, 480], [146, 470], [152, 420], [142, 370], [134, 330]]), "#8a4530", ` opacity=".75"`)}${path(blob([[110, 378, 1], [162, 368, 1], [172, 418, 1], [130, 430, 1]]), wrap)}${path(blob([[110, 378], [130, 374], [148, 426], [128, 430]]), "#6f5d56", ` opacity=".7"`)}${lines([[[116, 388], [140, 392], [162, 380]], [[120, 400], [142, 405], [166, 393]], [[126, 413], [146, 418], [168, 406]]], 2.800, "#4a3a38")}${lines([[[143, 462], [145, 470]], [[151, 464], [152, 474]], [[159, 462], [161, 472]], [[147, 440], [150, 450], [149, 460]]], 2, "#5a2416")}`, light, 5, 0.45)}
    ${outline([sleeve], LINE, 5)}${lit(id, sleeve, cloth, `${path(blob([[70, 230], [84, 280], [100, 330], [104, 380], [124, 370], [112, 310], [98, 250]]), dim, ` opacity=".85"`)}${path(blob([[96, 196], [124, 232], [136, 280], [146, 330], [134, 320], [122, 270], [106, 226]]), pale, ` opacity=".65"`)}${lines([[[100, 304], [120, 312], [144, 302]], [[102, 320], [122, 326], [146, 318]], [[92, 270], [108, 280], [124, 276]], [[84, 234], [94, 256], [92, 280]]], 4)}${path(blob([[96, 338, 1], [128, 348], [156, 334, 1], [160, 372, 1], [104, 380, 1]]), "#6b5562")}${lines([[[100, 340], [128, 348], [154, 336]]], 4)}`, light, 11, 0.85)}`;
  return `${mirrored(leg("la", false))}${leg("lb", true)}${outline([sym(NECK)], LINE, 5)}${path(sym(NECK), skin)}${path(blob([[-30, 146], [0, 176], [30, 146], [40, 196], [0, 206], [-40, 196]]), "#6d3322", ` opacity=".9"`)}
    ${mirrored(arm("aa"))}${arm("ab")}${outline([sym(CHEST)], LINE, 5)}
    ${lit("to", sym(CHEST), cloth, `${path(blob([[-110, 220], [-84, 250], [-60, 330], [-54, 450], [-110, 460], [-120, 300]]), dim, ` opacity=".6"`)}${path(blob([[56, 262], [40, 320], [44, 380], [60, 450], [104, 450], [96, 330], [112, 240], [84, 262]]), dim, ` opacity=".7"`)}${path(blob([[-70, 196], [-36, 200], [-18, 240], [-20, 300], [-34, 262], [-66, 232]]), pale, ` opacity=".55"`)}${path(blob([[24, 214], [60, 204], [86, 214], [66, 236], [34, 246]]), pale, ` opacity=".4"`)}${lines([[[0, 212], [1, 330], [0, 446]], [[-84, 252], [-66, 262], [-40, 262]], [[84, 250], [66, 262], [40, 262]], [[-80, 340], [-56, 352], [-30, 348]], [[80, 330], [60, 344], [34, 344]], [[-82, 372], [-60, 380], [-40, 376]], [[82, 362], [62, 374], [44, 372]], [[-70, 300], [-60, 320], [-62, 340]]], 4)}${path(blob([[-94, 414, 1], [0, 424], [94, 414, 1], [94, 434, 1], [0, 444], [-94, 434, 1]]), "#6b5562")}${lines([[[-90, 414], [0, 424], [90, 414]], [[-90, 434], [0, 444], [90, 434]]], 3.500)}`, light, 13, 0.85)}
    ${outline([blob([[-44, 184, 1], [-30, 164], [0, 200], [30, 164], [44, 184, 1], [30, 214], [0, 224], [-30, 214]])], LINE, 5)}${path(blob([[-44, 184, 1], [-30, 164], [0, 200], [30, 164], [44, 184, 1], [30, 214], [0, 224], [-30, 214]]), "#6b5562")}${lines([[[0, 200], [1, 212], [0, 222]], [[-36, 196], [-20, 210], [0, 220]], [[36, 196], [20, 210], [0, 220]]], 3)}
    <g transform="${HEAD_AT}">${face}</g>`;
}
/** Everything the shroud goes around. */
const silhouette = (ears: string) => { const limbs = [blob(LEG), blob(FOOT), tube(SLEEVE).d, tube(FOREARM).d, blob(PALM), ...FINGERS.map((k) => tube(k).d)].map((d) => `<path d="${d}"/>`).join(""); return `<path d="${sym(CHEST)}"/>${limbs}${mirrored(limbs)}<path d="${blob(FACE)}" transform="${HEAD_AT}"/><path d="${blob(HAIR)}" transform="${HEAD_AT}"/>${ears}`; };

/* ---------- Version 1 ---------- */

export function versionOne(p: Paint, ears: string, whiskers: boolean, seed: number, tails: string): string {
  const face = head("v", { skin: "url(#nlw-hskin)", dusk: "#8f4630", hair: "url(#nlw-hhair)", night: "#1b0f10", shine: "#a88468", white: "#fff1e0", iris: "#e8200c", ink: LINE, mouth: "snarl", whiskers, glow: p.mid, band: "#2a2134", plate: "url(#nlw-hsteel)" });
  return `${ears ? shroud(p, seed, silhouette(ears), tails) : seep(p, silhouette(""))}${standing(p.mid, face)}`;
}
/** A bright torn rim, darker and clearer inside. */
function shroud(p: Paint, seed: number, shape: string, tails: string): string {
  const r = dice(seed), edge: Array<[number, number]> = [[118, 190], [150, 240], [164, 300], [176, 360], [194, 420], [204, 480], [130, 520], [134, 580], [122, 640], [120, 700], [120, 760]], at = edge.flatMap(([x, y]) => [[x, y], [-x, y + 26]] as const).map(([x, y]) => [x + (r() - 0.5) * 16, y + (r() - 0.5) * 24] as const);
  const use = (w: number, c: string, more = "") => `<use href="#nlw-hshape" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${more}/>`;
  return `<defs><g id="nlw-hshape">${shape}</g></defs>${use(80, p.mid, ` class="haze" opacity=".8"`)}<g filter="url(#nlw-hboil)">${tails}${use(46, p.light)}${use(36, p.mid, ` class="soft"`)}${use(20, p.deep, ` class="soft"`)}</g><g class="soft" opacity=".55">${path(puffs(at, seed, 15), p.light)}</g>${ink(at.filter((_, i) => i % 4 < 2).map(([x, y]) => { const d = 5 + r() * 6; return `M${n1(x * 0.88)} ${n1(y)}a${n1(d)} ${n1(d * 1.200)} 0 1 1 ${n1(d)} ${n1(d)}`; }).join(""), p.light, 2.200, ` opacity=".7"`)}`;
}
/** Before the first tail the chakra only seeps out and rises. */
function seep(p: Paint, shape: string): string {
  const r = dice(12), rise = (count: number, out: number, h: number): Array<[number, number, number, number]> => Array.from({ length: count }, (_, i) => { const y = 800 - (i / (count - 1)) * 760, side = i % 2 ? 1 : -1; return [side * ((y > 480 ? 84 : y > 190 ? 130 : 56) + r() * out), y + r() * 40, side * (8 + r() * 22), h * (0.6 + r() * 0.8)]; });
  return `<defs><g id="nlw-hshape">${shape}</g></defs><use href="#nlw-hshape" fill="${p.mid}" stroke="${p.mid}" stroke-width="100" class="haze" opacity=".6"/><g filter="url(#nlw-hboil)"><g class="soft" opacity=".6">${path(licks(rise(34, 60, 150)), p.mid)}</g><g class="soft" opacity=".6">${path(licks(rise(22, 26, 84)), p.light)}</g></g>`;
}
