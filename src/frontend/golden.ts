import { dice, n1, path } from "./draw";
import { blob, brush, flipped, licks, lit, nail, outline, puffs, sym, tube, type Knot, type Pt } from "./figure";
import { CHEST, FINGERS, FOOT, FOREARM, HEAD_AT, LEG, NECK, PALM, SLEEVE, head, type Paint } from "./host";

/** Chakra mode: the same host, all pale fire with a burning edge, in a long coat of chakra. Dark seals run over the body. */
const mirrored = (inner: string) => `<g transform="scale(-1 1)">${inner}</g>`;
/** The coat hangs open and its hem blows to one side. */
const PANEL: Pt[] = [[22, 188], [58, 184], [98, 202], [112, 232], [103, 300], [100, 380], [116, 470], [146, 566], [196, 654], [262, 716, 1], [206, 712], [168, 726, 1], [132, 700], [98, 704, 1], [78, 610], [62, 500], [54, 400], [50, 310], [40, 240]];
const PANEL2: Pt[] = [[-22, 188], [-58, 184], [-98, 202], [-112, 232], [-104, 300], [-100, 380], [-110, 470], [-124, 566], [-150, 660], [-176, 742, 1], [-140, 720], [-110, 744, 1], [-86, 700], [-70, 610], [-60, 500], [-54, 400], [-50, 310], [-40, 240]];
const LINING: Pt[] = [[-86, 380], [-104, 520], [-140, 660], [-150, 720, 1], [-80, 690], [0, 676], [90, 690], [190, 706, 1], [140, 600], [106, 480], [86, 380]];
const WIDE: Knot[] = [[64, 208, 20], [94, 224, 32], [110, 266, 33], [128, 316, 33], [140, 350, 36]];
/** A curved bead, the mark on the chest. */
const BEAD = "M-9 0A9 9 0 1 1 7 5.500C5 13-1 18-10 19-3 14-1 11-1.500 8.800A9 9 0 0 1-9 0z";
const coil = (x: number, y: number, r: number, turns: number) => { const N = turns * 16; return `M${Array.from({ length: N + 1 }, (_, i) => { const a = (i / 16) * Math.PI * 2, d = (i / N) * r; return `${n1(x + d * Math.cos(a))} ${n1(y + d * Math.sin(a))}`; }).join("L")}`; };

export function chakraMode(p: Paint, orbs: boolean, ink: string): string {
  const seal = "#22120a", pale = "url(#nlw-hgold)", r = dice(17), lines = (list: Pt[][], w: number, c = p.deep, more = "") => path(list.map((l) => brush(l, w)).join(""), c, more);
  const mark = (d: string, w: number) => `<path d="${d}" fill="none" stroke="${seal}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const part = (id: string, shapes: string[], inner: string, w: number, strength = 0.95) => `${outline(shapes, ink, 3.500)}${lit(id, shapes, pale, inner, p.deep, w, strength)}`;
  const hand = [tube(FOREARM).d, blob(PALM), ...FINGERS.map((k) => tube(k).d)];
  const leg = (id: string) => `${part(`f${id}`, [blob(FOOT)], `${lines([[[30, 744], [52, 752], [78, 742]], [[30, 758], [52, 766], [78, 756]], [[28, 788], [60, 780], [94, 794]], [[44, 806], [45, 818]], [[56, 806], [57, 820]], [[68, 806], [70, 820]], [[79, 804], [82, 816]]], 3)}`, 9)}${part(`g${id}`, [blob(LEG)], `${lines([[[84, 470], [60, 480], [30, 474]], [[28, 630], [56, 642], [88, 632]], [[30, 654], [54, 662], [80, 654]], [[28, 702], [54, 712], [88, 702]], [[62, 560], [68, 600], [60, 630]]], 5)}`, 17)}${mark("M78 440C84 500 82 560 74 620 70 670 68 710 66 744M36 752C50 760 66 758 78 750", 7)}<circle cx="64" cy="752" r="7" fill="${seal}"/>`;
  const arm = (id: string) => `${path(FINGERS.map((k) => nail(k, 8)).join(""), p.light, ` stroke="${ink}" stroke-width="1.500"`)}${part(`w${id}`, hand, lines([[[143, 462], [145, 470]], [[151, 464], [152, 474]], [[159, 462], [161, 472]], [[147, 440], [150, 450], [149, 460]]], 2.200), 5, 0.75)}${mark("M133 420C146 428 160 426 169 416M150 426L155 446", 5)}<circle cx="156" cy="446" r="5" fill="${seal}"/>
    ${path(blob([[104, 356], [140, 372], [178, 340], [170, 352], [142, 386], [110, 372]]), p.deep)}${part(`s${id}`, [tube(WIDE).d], `${path(blob([[74, 240], [92, 290], [106, 350], [98, 400], [130, 392], [118, 330], [100, 262]]), p.mid, ` opacity=".9"`)}${lines([[[96, 300], [118, 312], [140, 306]], [[104, 330], [128, 340], [150, 332]], [[84, 240], [94, 262], [92, 284]]], 5)}`, 14)}${mark(coil(104, 238, 19, 2.5), 4.500)}${mark("M111 258C122 290 134 322 150 348", 5)}`;
  const at = (y: number) => (y > 690 ? 110 : y > 480 ? 112 : y > 190 ? 150 : 62), rise = (count: number, out: number, h: number): Array<[number, number, number, number]> => Array.from({ length: count }, (_, i) => { const y = 810 - (i / (count - 1)) * 790, side = i % 2 ? 1 : -1; return [side * (at(y) + r() * out), y + r() * 30, side * (6 + r() * 26), h * (0.55 + r() * 0.8)]; });
  const face = head("k", { skin: "url(#nlw-hface)", dusk: p.mid, hair: "url(#nlw-hgold)", night: p.mid, shine: "#fffdf0", white: "#fffdf4", iris: "#d8380a", ink, mouth: "set", whiskers: false, glow: p.deep, band: p.mid, plate: "url(#nlw-hface)" });
  return `<g class="haze" opacity=".85"><path d="${[sym(CHEST), blob(LEG), blob(flipped(LEG, 0)), tube(WIDE).d].join("")}" fill="${p.mid}" stroke="${p.mid}" stroke-width="90"/></g>
    <g filter="url(#nlw-hboil)"><g class="soft" opacity=".8">${path(licks(rise(44, 70, 210)), p.deep)}</g><g class="soft" opacity=".6">${path(puffs(rise(26, 60, 1).map(([x, y]) => [x, y] as const), 8, 26), p.mid)}</g><g class="fuzz" opacity=".9">${path(licks(rise(34, 34, 120)), p.mid)}</g><g class="fuzz" opacity=".75">${path(licks(rise(22, 14, 70)), p.light)}</g></g>
    ${orbs ? [[0, -66], ...[-16, 8, 31, 53].flatMap((a) => [1, -1].map((side) => [side * Math.cos((a * Math.PI) / 180) * 312, 330 - Math.sin((a * Math.PI) / 180) * 330]))].map(([x, y]) => `<circle cx="${n1(x!)}" cy="${n1(y!)}" r="21" fill="#0a0708" stroke="#77707e" stroke-width="2.500"/><path d="M${n1(x! - 11)} ${n1(y! - 6)}q4-9 14-9" fill="none" stroke="#b8b2c0" stroke-width="3" stroke-linecap="round" opacity=".7"/>`).join("") : ""}
    ${lit("ln", blob(LINING), p.deep, lines([[[-60, 480], [-80, 580], [-110, 690]], [[60, 480], [86, 580], [130, 690]], [[0, 500], [2, 600], [0, 680]]], 9, ink, ` opacity=".55"`), ink, 16, 0.5)}
    ${mirrored(leg("l"))}${leg("r")}
    ${part("ne", [sym(NECK)], path(blob([[-30, 140], [0, 172], [30, 140], [34, 178], [0, 186], [-34, 178]]), p.mid), 8)}
    ${part("to", [sym(CHEST)], `${lines([[[-46, 276], [-24, 288], [-4, 282]], [[46, 276], [24, 288], [4, 282]], [[-44, 420], [-20, 428], [0, 426]], [[44, 420], [20, 428], [0, 426]]], 5)}`, 13, 0.8)}
    ${mark("M0 262V306M0 306C-30 310-40 340-42 384L-46 446M0 306C30 310 40 340 42 384L46 446", 6)}${mark(coil(0, 362, 27, 3), 5)}${mark("M-6 398L0 424 8 398", 6)}
    ${mirrored(arm("l"))}${arm("r")}
    ${[PANEL2, PANEL].map((c, i) => `${part(`p${i}`, [blob(c)], `${path(blob((i ? [[96, 300], [92, 420], [116, 560], [170, 680], [270, 730], [200, 640], [150, 540], [118, 420], [120, 300]] : [[-92, 300], [-88, 420], [-104, 560], [-128, 740], [-190, 760], [-160, 640], [-130, 540], [-112, 420], [-120, 300]]) as Pt[]), p.mid, ` opacity=".85"`)}${lines((i ? [[[70, 330], [78, 440], [104, 560]], [[84, 420], [106, 540], [150, 650]], [[92, 600], [110, 650], [124, 690]]] : [[[-70, 330], [-76, 440], [-88, 560]], [[-86, 420], [-98, 540], [-124, 660]], [[-80, 600], [-92, 660], [-104, 710]]]) as Pt[][], 6)}`, 19)}`).join("")}
    ${mark("M44 232C54 300 56 400 66 500 74 590 86 650 98 700M-44 232C-54 300-56 400-62 500-68 590-78 650-88 700", 7)}
    ${lines([[[-24, 176], [-34, 206], [0, 226]], [[24, 176], [34, 206], [0, 226]]], 7)}${[[-78, 226], [-54, 242], [-27, 252], [27, 252], [54, 242], [78, 226]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i > 2 ? -24 : 24}) scale(${i > 2 ? "-.95" : ".95"} .95)">${path(BEAD, seal)}</g>`).join("")}
    ${mirrored(path(licks([[44, 44, 20, 136]]), p.deep, ` stroke="${ink}" stroke-width="3"`) + path(licks([[43, 44, 19, 92]]), p.light))}${path(licks([[44, 44, 20, 136]]), p.deep, ` stroke="${ink}" stroke-width="3"`)}${path(licks([[43, 44, 19, 92]]), p.light)}<g transform="${HEAD_AT}">${face}</g>
    ${path(licks([[-226, 560, -14, 40], [232, 500, 18, 46], [-196, 250, -10, 38], [204, 190, 14, 34], [-120, 60, -12, 34], [128, 40, 10, 40], [286, 640, 20, 36], [-236, 700, -16, 34]]), p.mid)}`;
}
