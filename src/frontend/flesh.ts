import { dice, path } from "./draw";
import { along, blob, brush, bundle, flipped, lit, nail, outline, puffs, stroke, sym, tube, type Knot, type Pt } from "./figure";
import { LINE, type Paint } from "./host";

/** The host once the beast's chakra has eaten through the skin: Version 2. The same standing build as host.ts, longer in the arm and clawed. */
export const HIDE = "url(#nlw-hhide)", BLOOD = "#120203";
const BONE = "url(#nlw-hbone)", GRAIN = "url(#nlw-hgrain)";
const mirrored = (inner: string) => `<g transform="scale(-1 1)">${inner}</g>`;
const both = (inner: (id: string) => string) => mirrored(inner("l")) + inner("r");

const TRUNK: Pt[] = [[0, 158], [30, 164], [62, 184], [96, 202], [108, 228], [98, 262], [88, 304], [74, 350], [70, 388], [82, 432], [74, 468], [0, 484]];
const ARM: Knot[] = [[70, 214, 24], [98, 226, 31], [118, 272, 27], [134, 326, 20], [150, 378, 21], [166, 436, 14], [170, 456, 12]];
const LEG: Knot[] = [[42, 436, 40], [54, 490, 43], [60, 552, 35], [62, 608, 25], [66, 656, 27], [64, 716, 17], [62, 756, 14]];
const FOOT: Pt[] = [[48, 746], [76, 746], [80, 778], [96, 802], [102, 822], [70, 828], [36, 824], [32, 804], [46, 780]];
const TOES: Knot[][] = [[[44, 806, 8], [38, 822, 6]], [[58, 808, 8], [56, 828, 6]], [[72, 808, 8], [74, 828, 6]], [[86, 804, 8], [94, 822, 6]]];
const PALM: Pt[] = [[157, 446], [182, 444], [192, 466], [186, 488], [166, 490], [152, 478], [150, 460]];
const CLAWS: Knot[][] = [[[160, 478, 8.500], [150, 506, 7.500], [156, 534, 4.500]], [[169, 482, 8.500], [166, 514, 7.500], [172, 544, 4.500]], [[178, 482, 8], [182, 512, 7], [188, 538, 4.500]], [[186, 474, 7.500], [200, 498, 6.500], [204, 522, 4]], [[156, 460, 8], [136, 478, 7], [132, 502, 4.500]]];
/** Spiked mane, no neck to speak of, jaw sunk between the shoulders. */
const MANE: Pt[] = [[-92, -34], [-132, -52, 1], [-100, -78], [-134, -118, 1], [-84, -118], [-96, -176, 1], [-46, -146], [-20, -200, 1], [14, -148], [58, -186, 1], [62, -134], [116, -156, 1], [94, -104], [140, -92, 1], [100, -58], [108, -14], [98, 40], [66, 86], [24, 108], [-24, 108], [-66, 86], [-98, 40], [-106, -10]];
const MANE_AT = "translate(0 112) scale(.6)";

/** Teeth of light, points up and down, the corners pulled low. */
const teeth = (half: number, y: number, drop: number, long: number, count: number) => { const r = dice(count), at = (i: number, up: boolean): Pt => { const u = (i / count) * 2 - 1, tall = (i % 2 === 0) === up ? long * (0.75 + r() * 0.5) : long * 0.12; return [u * half, y + drop * u * u + (up ? -tall : tall), 1]; }, all = Array.from({ length: count + 1 }, (_, i) => i); return blob([...all.map((i) => at(i, true)), ...[...all].reverse().map((i) => at(i, false))]); };

interface Look { p: Paint; ears: string; stage: "blood" | "bone" | "burning"; }
/** The dark flesh itself. */
function body({ p, stage }: Look): string {
  const r = dice(31), arm = tube(ARM), leg = tube(LEG), rim = p.light, dim = stage === "burning";
  const limb = (id: string) => {
    const toes = TOES.map((k) => tube(k).d), hand = [blob(PALM), ...CLAWS.map((k) => tube(k).d)], legs = [leg.d, blob(FOOT), ...toes], arms = [arm.d, ...hand];
    return { leg: `${path(TOES.map((k) => nail(k, 13)).join(""), "#efe6da", ` stroke="${LINE}" stroke-width="1.500"`)}${outline(legs, LINE, 5)}${lit(`g${id}`, legs, HIDE, `${path(along(leg, r, 90, 0.07, 2.600), BLOOD)}${path(blob([[0, 430], [44, 440], [52, 540], [50, 620], [58, 700], [44, 760], [10, 700], [0, 560]]), BLOOD, ` opacity=".9"`)}${path(along(leg, r, 26, 0.16, 5, [-0.2, 0.7]), BLOOD)}${path(`M20 770H110V836H20z`, GRAIN)}`, rim, 8, dim ? 0.8 : 0.7)}`,
      arm: `${path(CLAWS.map((k) => nail(k, 22)).join(""), "#efe6da", ` stroke="${LINE}" stroke-width="1.500"`)}${outline(arms, LINE, 5)}${lit(`m${id}`, arms, HIDE, `${path(along(arm, r, 130, 0.07, 2.600), BLOOD)}${path(along(arm, r, 24, 0.16, 5, [0.1, 0.9]), BLOOD)}${path(`M120 440H220V560H120z`, GRAIN)}${path(CLAWS.map((k) => { const t = tube(k), [x, y] = t.at(0.45, -0.6), [u, v] = t.at(0.45, 0.6); return stroke(x, y, u, v, 1.500); }).join(""), BLOOD)}`, rim, 9, dim ? 0.8 : 0.75)}` };
  };
  const [l, q] = [limb("l"), limb("r")];
  return `${mirrored(l.leg)}${q.leg}${mirrored(l.arm)}${q.arm}${outline([sym(TRUNK)], LINE, 5)}${lit("tr", sym(TRUNK), HIDE, `${path(sym(TRUNK), GRAIN)}<g class="soft">${path(sym([[0, 230], [40, 240], [62, 290], [54, 380], [50, 480], [0, 490]]), BLOOD, ` opacity=".93"`)}</g>${path(sym([[0, 160], [60, 180], [70, 206], [40, 232], [0, 240]]), BLOOD, ` opacity=".6"`)}${path(([[[14, 262], [44, 268], [74, 252]], [[8, 300], [10, 350], [6, 400]], [[62, 300], [56, 340], [60, 376]]] satisfies Pt[][]).flatMap((c) => [brush(c, 3), brush(flipped(c, 0), 3)]).join(""), rim, ` opacity=".5"`)}`, rim, 10, 0.75)}`;
}
/** The feral head: a mask of black with nothing in it but light. */
const mask = ({ p, ears }: Look) => `${ears}<g transform="${MANE_AT}">${outline([blob(MANE)], LINE, 8)}${lit("mn", blob(MANE), HIDE, `${path(blob(MANE), `url(#nlw-hgrain2)`)}<g class="soft">${path(blob([[-104, -34], [-60, -40], [0, -24], [60, -40], [104, -34], [92, 16], [60, 22], [30, 14], [0, 26], [-30, 14], [-60, 22], [-92, 16]]), BLOOD)}${path(sym([[0, 30], [50, 34], [72, 60], [40, 90], [0, 92]]), BLOOD, ` opacity=".85"`)}</g>${path(blob([[-12, 26, 1], [0, 18], [12, 26, 1], [5, 36], [-5, 36]]), BLOOD)}`, p.light, 16, 0.85)}
  <g class="lit">${[-1, 1].map((k) => `<ellipse cx="${k * 45}" cy="-8" rx="14.500" ry="19" fill="#fffaf4" transform="rotate(${k * 8} ${k * 45} -8)"/>`).join("")}${path(teeth(56, 48, 26, 21, 13), "#fffaf4")}</g></g>`;

/* ---------- the skeleton that grows outside the flesh ---------- */

/** A flat bone with a chipped, shaded face. */
function bones(id: string, shapes: Pt[][], burning: boolean): string {
  const all = shapes.map((s) => blob(s)), ink = burning ? "#5a0f08" : "#2a1714";
  return `${outline(all, ink, 4.500)}${lit(id, all, BONE, `${shapes.map((s) => { const [xs, ys] = [s.map((q) => q[0]), s.map((q) => q[1])], x = Math.max(...xs), [y0, y1] = [Math.min(...ys), Math.max(...ys)]; return path(brush([[x, y0], [x - 1, (y0 + y1) / 2], [x, y1]], 9), burning ? "#ff7a58" : "#a58a6c", ` opacity=".6"`); }).join("")}`, burning ? "#ff5a34" : "#b59a7a", 5, 0.7)}`;
}
const RIBS: Pt[][] = [0, 1, 2, 3, 4].map((i) => { const y = 226 + i * 29, w = 88 - i * i * 1.500; return [[6, y - 4, 1], [w * 0.5, y - 20], [w, y - 10], [w + 6, y + 6, 1], [w - 4, y + 4], [w * 0.5, y - 8], [6, y + 7, 1]]; });
const ARM_BONES: Pt[][] = [
  [[92, 200], [112, 198], [124, 212], [120, 230], [128, 270], [138, 310], [150, 322], [142, 336], [124, 332], [124, 314], [112, 272], [102, 236], [90, 222]],
  [[150, 338], [160, 340], [164, 372], [176, 412], [186, 438], [178, 446], [168, 416], [156, 376]], [[132, 342], [142, 340], [150, 378], [162, 420], [172, 446], [162, 450], [150, 424], [138, 382]],
];
const LEG_BONES: Pt[][] = [
  [[66, 450], [84, 440], [96, 454], [88, 474], [84, 530], [80, 580], [88, 598], [74, 612], [56, 604], [62, 584], [66, 530], [72, 478]],
  [[56, 618], [72, 612], [88, 620], [82, 640], [78, 690], [78, 730], [84, 746], [70, 754], [58, 746], [64, 728], [64, 690], [62, 642]],
];
const skull = (burning: boolean) => {
  const half: Pt[] = [[0, -126], [36, -121], [66, -100], [80, -72], [84, -46], [92, -20], [98, 12, 1], [80, 26], [54, 36], [40, 70], [34, 112], [24, 142], [0, 150]], ink = burning ? "#5a0f08" : "#2a1714", shade = burning ? "#ff7a58" : "#a58a6c";
  const pair = (c: Pt[]) => blob(c) + blob(flipped(c, 0));
  return `${path(sym([[0, 100], [44, 104], [58, 130], [44, 176], [20, 196], [0, 200]]), BLOOD, ` stroke="${ink}" stroke-width="5"`)}<g class="lit">${path(teeth(38, 160, 6, 12, 9), "#fff4e6")}</g>
    ${bones("jw", [[[60, 34], [74, 30], [72, 90], [52, 160], [22, 204], [8, 204], [40, 150], [58, 90]], flipped([[60, 34], [74, 30], [72, 90], [52, 160], [22, 204], [8, 204], [40, 150], [58, 90]], 0)], burning)}
    ${outline([sym(half)], ink, 6)}${lit("sk", sym(half), BONE, `${path(blob([[30, -140], [90, -110], [90, -40], [110, 10], [84, 36], [54, 46], [44, 150], [20, 150], [34, 90], [40, 30], [84, -10], [70, -70]]), shade, ` opacity=".75"`)}${path(pair([[14, -20], [22, 30], [20, 90], [12, 90], [8, 30]]), shade, ` opacity=".7"`)}`, burning ? "#ff5a34" : "#b59a7a", 10, 0.75)}
    ${path(pair([[14, -4, 1], [34, -34], [74, -56, 1], [80, -26], [66, 2], [36, 14]]), BLOOD)}${path(pair([[3, 88, 1], [16, 100], [15, 122], [4, 116, 1]]), BLOOD)}
    ${path(([[[0, -126], [-6, -108], [4, -92], [-2, -70]], [[40, -112], [32, -96], [42, -82]], [[-50, -100], [-42, -86], [-52, -72]], [[24, 14], [30, 40], [26, 70]], [[-24, 14], [-30, 40], [-26, 70]], [[0, 20], [1, 50], [0, 80]]] satisfies Pt[][]).map((c) => brush(c, 3.500)).join(""), ink, ` opacity=".75"`)}
    ${path("M33 118L30 168 20 140zM-33 118L-30 168-20 140zM18 142L14 164 8 146zM-18 142L-14 164-8 146zM37 88L37 110 30 96zM-37 88L-37 110-30 96z", burning ? "#ffe6d8" : "#f6efe0", ` stroke="${ink}" stroke-width="2.500" stroke-linejoin="round"`)}
    <g class="lit">${[-1, 1].map((k) => `<circle cx="${k * 50}" cy="-16" r="7" fill="#fff6ea"/>`).join("")}</g>`;
};
function skeleton(l: Look): string {
  const burning = l.stage === "burning", spine = Array.from({ length: 6 }, (_, i): Pt[] => { const y = 366 + i * 17; return [[-10, y - 7], [0, y - 9], [10, y - 7], [21, y - 2, 1], [10, y + 5], [0, y + 7], [-10, y + 5], [-21, y - 2, 1]]; });
  const pelvis: Pt[] = [[8, 462], [30, 440], [66, 424], [80, 436], [66, 460], [40, 480], [12, 490]], hand: Pt[][] = CLAWS.slice(0, 4).map((k) => { const [a, b, c] = k; return [[a![0] - 2.500, a![1] - 6], [a![0] + 2.500, a![1] - 6], [b![0] + 2.500, b![1]], [c![0] + 1.500, c![1]], [c![0] - 1.500, c![1]], [b![0] - 2.500, b![1]]]; });
  const cage = [...RIBS, ...RIBS.map((s) => flipped(s, 0))];
  return `${bones("sp", spine, burning)}${bones("rb", cage, burning)}${bones("st", [[[-9, 206], [0, 202], [9, 206], [8, 300], [4, 352], [0, 366, 1], [-4, 352], [-8, 300]], pelvis, flipped(pelvis, 0)], burning)}${bones("cl", [[[8, 204], [40, 190], [80, 190], [104, 200], [84, 204], [44, 202], [12, 216]], flipped([[8, 204], [40, 190], [80, 190], [104, 200], [84, 204], [44, 202], [12, 216]], 0)], burning)}${both((id) => bones(`a${id}`, [...ARM_BONES, ...LEG_BONES, ...hand], burning))}`;
}

/** Version 2: feral flesh, or that flesh under a skeleton of its own. */
export function versionTwo(p: Paint, ears: string, stage: Look["stage"]): string {
  const l: Look = { p, ears, stage }, r = dice(9), arm = tube(ARM), leg = tube(LEG);
  const smoke = [...Array.from({ length: 16 }, () => arm.at(r(), r() < 0.75 ? -1.300 : 1.200)), ...Array.from({ length: 14 }, () => leg.at(r(), r() < 0.75 ? -1.300 : 1.300))].flatMap(([x, y], i) => [[x, y], [-x, y + (i % 3) * 16]] as const);
  return `<g class="haze" opacity=".5">${path([arm.d, leg.d].join(""), p.mid)}${mirrored(path([arm.d, leg.d].join(""), p.mid))}</g><g class="soft" opacity=".6" filter="url(#nlw-hboil)">${path(puffs(smoke, 5, 15), p.mid)}</g>${body(l)}${stage === "blood" ? mask(l) : `${skeleton(l)}${ears}<g transform="translate(0 112) scale(.6)">${skull(stage === "burning")}</g>`}`;
}

/* ---------- eight tails: bare muscle ---------- */

const MEAT = "url(#nlw-hmeat)", RAW = "#4a1f1d", SINEW = "#d8b09c";
/** Muscles of the right half of the body, each between two edges, from the back to the front. */
const MUSCLES: Array<[Pt[], Pt[], number]> = [
  [[[8, 160], [34, 176], [72, 192], [100, 204]], [[4, 208], [40, 212], [74, 214], [100, 214]], 5],
  [[[96, 262], [90, 304], [78, 348], [72, 392]], [[48, 270], [50, 312], [46, 352], [46, 396]], 6],
  [[[4, 206], [44, 200], [82, 210], [104, 238]], [[4, 268], [38, 282], [74, 274], [100, 248]], 7],
  [[[6, 286], [24, 284], [42, 288]], [[6, 318], [24, 322], [44, 318]], 2], [[[6, 324], [24, 327], [44, 323]], [[6, 356], [24, 360], [42, 354]], 2], [[[6, 362], [24, 365], [42, 359]], [[6, 404], [22, 416], [42, 402]], 3],
  [[[44, 400], [66, 396], [80, 424]], [[6, 412], [24, 440], [40, 474]], 5],
];
const ARM_MEAT: Array<[Pt[], Pt[], number]> = [
  [[[132, 268], [146, 300], [150, 334]], [[108, 262], [120, 300], [130, 338]], 4], [[[106, 258], [118, 300], [132, 340]], [[92, 256], [104, 304], [118, 336]], 3],
  [[[88, 196], [122, 204], [142, 236], [134, 284]], [[82, 218], [94, 238], [108, 258], [124, 288]], 6],
  [[[150, 334], [172, 372], [180, 412], [182, 446]], [[136, 338], [150, 376], [164, 416], [172, 448]], 5], [[[134, 336], [148, 376], [162, 416], [170, 448]], [[116, 340], [132, 384], [148, 422], [158, 450]], 4],
];
const LEG_MEAT: Array<[Pt[], Pt[], number]> = [
  [[[82, 430], [100, 486], [98, 548], [84, 602]], [[56, 434], [62, 490], [68, 552], [70, 604]], 5], [[[54, 436], [60, 492], [66, 552], [68, 602]], [[24, 452], [30, 500], [46, 560], [56, 606]], 5], [[[22, 452], [28, 502], [44, 562], [54, 604]], [[4, 474], [10, 520], [26, 576], [42, 610]], 4],
  [[[46, 602], [62, 598], [84, 604]], [[46, 632], [64, 640], [84, 630]], 2],
  [[[84, 630], [96, 664], [88, 704], [80, 752]], [[64, 640], [68, 672], [66, 712], [66, 754]], 4], [[[62, 640], [66, 672], [64, 712], [64, 754]], [[44, 632], [40, 668], [46, 708], [50, 752]], 4],
];
/** The fox's own head, skinless, thrown to one side with the jaws wide open. Drawn from the throat at 0,0; the snout points right. */
function maw(): string {
  const upper: Pt[] = [[-70, -4], [-64, -44], [-36, -72], [4, -86], [40, -90], [66, -74], [104, -72], [146, -74], [180, -64], [190, -46], [178, -26, 1], [160, -38], [128, -36], [94, -26], [62, -8], [40, 14], [10, 22], [-30, 26]];
  const lower: Pt[] = [[-66, -14], [-34, 0], [14, 14], [40, 22], [58, 50], [80, 78], [108, 98], [120, 112], [106, 122], [76, 110], [42, 86], [6, 62], [-34, 48], [-70, 40]];
  const ear: Pt[] = [[-150, -150, 1], [-108, -136], [-60, -106], [-18, -78], [-34, -48], [-72, -72], [-116, -112]];
  const fang = (x: number, y: number, h: number, w: number, lean = 0) => `M${x - w} ${y}Q${x + lean * 0.3} ${y + h * 0.4} ${x + lean} ${y + h}Q${x + w * 0.9} ${y + h * 0.4} ${x + w} ${y}z`;
  return `${outline([blob(ear)], LINE, 5)}${lit("er", blob(ear), MEAT, path(blob([[-140, -144, 1], [-100, -124], [-40, -74], [-62, -80], [-106, -114]]), RAW), RAW, 6, 0.6)}
    ${path(blob([[26, 0], [66, -30], [130, -42], [182, -34], [118, 108], [84, 88], [46, 46]]), "#1c0405")}${lit("tg", blob([[36, 26], [64, 14], [92, 30], [106, 62], [100, 78], [80, 68], [56, 50]]), "#a8484e", path(brush([[50, 32], [76, 40], [98, 66]], 5), "#5c1c22"), "#5c1c22", 8)}
    ${path(fang(52, 42, -14, 4) + fang(62, 56, -17, 4.500, 2) + fang(74, 72, -19, 4.500, 3) + fang(87, 85, -20, 5, 4) + fang(103, 99, -38, 6.500, 8), "#f3e8d8", ` stroke="${LINE}" stroke-width="2"`)}
    ${outline([blob(lower)], LINE, 5)}${lit("lw", blob(lower), MEAT, `${path(([[[-50, 6], [0, 34], [44, 62], [96, 100]], [[-60, 24], [-8, 48], [36, 76], [80, 102]], [[-20, 10], [24, 36], [60, 66]]] satisfies Pt[][]).map((c) => brush(c, 5)).join(""), RAW, ` opacity=".85"`)}${path(brush([[-40, 2], [10, 24], [50, 50], [90, 84]], 6), SINEW, ` opacity=".5"`)}`, RAW, 9, 0.7)}
    ${path(fang(74, -16, 14, 4) + fang(88, -24, 15, 4.500) + fang(102, -30, 16, 4.500) + fang(117, -35, 17, 5) + fang(132, -38, 17, 5) + fang(147, -39, 17, 5) + fang(169, -33, 44, 7.500, -7), "#f3e8d8", ` stroke="${LINE}" stroke-width="2"`)}
    ${outline([blob(upper)], LINE, 5)}${lit("up", blob(upper), MEAT, `${path(([[[-56, -14], [-20, -30], [20, -34], [50, -24]], [[-50, 4], [-10, -8], [30, -8], [54, -2]], [[-40, -46], [-8, -62], [14, -74]], [[66, -72], [98, -62], [140, -54]], [[60, -52], [94, -46], [134, -44]], [[62, -34], [90, -34], [116, -36]], [[72, -64], [80, -54], [76, -44]], [[88, -64], [96, -54], [92, -42]], [[104, -62], [112, -52], [108, -42]]] satisfies Pt[][]).map((c) => brush(c, 5)).join(""), RAW, ` opacity=".85"`)}${path(brush([[-30, -72], [14, -86], [60, -82], [110, -66]], 6), SINEW, ` opacity=".55"`)}${path(blob([[166, -62], [182, -54], [176, -46], [164, -50]]), RAW)}`, RAW, 9, 0.7)}
    ${path(blob([[4, -66, 1], [34, -68], [70, -48, 1], [54, -34], [24, -38]]), "#160304")}<g class="lit">${path(blob([[18, -58, 1], [38, -58], [60, -47, 1], [44, -41], [26, -45]]), "#fff1dc")}</g><circle cx="42" cy="-50" r="6.500" fill="#d3180c"/><ellipse cx="42.500" cy="-50" rx="2" ry="5.500" fill="#160304"/>${path(blob([[-6, -76, 1], [30, -78], [78, -46, 1], [44, -58], [16, -64]]), RAW)}`;
}
export function skinless(p: Paint): string {
  const r = dice(18), arm = tube(ARM), leg = tube(LEG), line = `stroke="${RAW}" stroke-width="3" fill="none" stroke-linejoin="round"`;
  const sinew = (id: string, list: Array<[Pt[], Pt[], number]>) => list.map(([a, b, n], i) => { const m = bundle(a, b, n, 3.200); return `${lit(`${id}${i}`, m.d, MEAT, `${path(m.lines, RAW, ` opacity=".8"`)}<path d="${brush(a.map(([x, y]): Pt => [x - 5, y + 3]), 5)}" fill="${SINEW}" opacity=".5"/>`, RAW, 7, 0.6)}<path d="${m.d}" ${line}/>`; }).join("");
  const limb = (id: string) => {
    const hand = [blob(PALM), ...CLAWS.map((k) => tube(k).d)], foot = [blob(FOOT), ...TOES.map((k) => tube(k).d)];
    const end = (key: string, shapes: string[], nails: Knot[][], long: number) => `${path(nails.map((k) => nail(k, long)).join(""), "#efe6da", ` stroke="${LINE}" stroke-width="1.500"`)}${outline(shapes, LINE, 5)}${lit(`${key}${id}`, shapes, MEAT, path(nails.map((k) => { const t = tube(k); return along(t, r, 4, 0.5, 2, [-0.6, 0.6]); }).join(""), RAW, ` opacity=".8"`), RAW, 7, 0.7)}`;
    return `${outline([leg.d], LINE, 5)}${path(leg.d, RAW)}${end("ft", foot, TOES, 13)}${sinew(`q${id}`, LEG_MEAT)}|${outline([arm.d], LINE, 5)}${path(arm.d, RAW)}${end("hn", hand, CLAWS, 22)}${sinew(`b${id}`, ARM_MEAT)}`.split("|");
  };
  const [l, q] = [limb("l"), limb("r")], ridge = [[-96, 196], [-78, 182], [-60, 170], [-44, 156], [-32, 138]].map(([x, y], i) => `M${x! - 12} ${y! + 8}C${x! - 16} ${y! - 14 - i} ${x! + 2} ${y! - 20 - i} ${x! + 12} ${y! - 2}z`).join("");
  return `<g class="haze" opacity=".45">${path(sym(TRUNK), p.mid)}</g>${path(ridge, "#dcbd9c", ` stroke="${LINE}" stroke-width="3"`)}${mirrored(l[0]!)}${q[0]}${mirrored(l[1]!)}${q[1]}${outline([blob([[-34, 206], [-40, 150], [-28, 96], [20, 100], [44, 140], [40, 206], [0, 220]])], LINE, 5)}${sinew("nk", [[[[-34, 206], [-42, 150], [-28, 92]], [[-4, 214], [-12, 154], [0, 96]], 4], [[[-4, 214], [-12, 154], [0, 96]], [[38, 206], [42, 150], [30, 98]], 5]])}${outline([sym(TRUNK)], LINE, 5)}${path(sym(TRUNK), RAW)}${mirrored(sinew("ml", MUSCLES))}${sinew("mr", MUSCLES)}
    <g transform="translate(-16 112) scale(.8)">${maw()}</g>`;
}
