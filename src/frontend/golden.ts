import { dice, n1, path } from "./draw";
import { blob, brush, licks, lit, outline, puffs, tube, type Knot, type Pt } from "./figure";
import type { Band } from "../shared/village";
import { SHAPE, figure, folds, headband, mirrored, type Paint } from "./host";

/** Chakra mode: the figure turns to pale fire with a burning edge, and dark seals run over it. Once the beast lends its chakra freely, a long coat of it hangs open over the body. */
const PANEL: Pt[] = [[14, 158], [48, 154], [80, 168], [94, 200], [86, 270], [82, 360], [98, 460], [130, 562], [180, 650], [246, 712, 1], [192, 708], [154, 724, 1], [118, 698], [86, 704, 1], [68, 610], [54, 500], [46, 400], [42, 310], [30, 226]];
const PANEL2: Pt[] = [[-14, 158], [-48, 154], [-80, 168], [-94, 200], [-86, 270], [-82, 360], [-94, 460], [-108, 562], [-136, 656], [-162, 738, 1], [-126, 716], [-96, 740, 1], [-76, 696], [-64, 610], [-54, 500], [-46, 400], [-42, 310], [-30, 226]];
const LINING: Pt[] = [[-74, 370], [-92, 520], [-128, 656], [-136, 716, 1], [-70, 686], [0, 672], [84, 686], [180, 702, 1], [128, 600], [94, 480], [74, 370]];
const SLEEVE: Knot[] = [[78, 184, 18], [98, 208, 29], [112, 262, 31], [125, 314, 33], [134, 356, 37]];
/** A curved bead, the mark on the collar. */
const BEAD = "M-9 0A9 9 0 1 1 7 5.500C5 13-1 18-10 19-3 14-1 11-1.500 8.800A9 9 0 0 1-9 0z";
const SEAL = "#22120a";
/** One bead; a negative size turns it round. */
export const bead = (x: number, y: number, turn: number, size: number, color: string) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size} ${Math.abs(size)})">${path(BEAD, color)}</g>`;
const mark = (d: string, w: number) => `<path d="${d}" fill="none" stroke="${SEAL}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const coil = (x: number, y: number, r: number, turns: number) => { const N = turns * 16; return `M${Array.from({ length: N + 1 }, (_, i) => { const a = (i / 16) * Math.PI * 2, d = (i / N) * r; return `${n1(x + d * Math.cos(a))} ${n1(y + d * Math.sin(a))}`; }).join("L")}`; };
const lines = (list: Pt[][], w: number, c: string, more = "") => path(list.map((l) => brush(l, w)).join(""), c, more);
/** Nine black orbs, once the Six Paths are open too. */
export const ORBS = [[0, -66], ...[-16, 8, 31, 53].flatMap((a) => [1, -1].map((side) => [side * Math.cos((a * Math.PI) / 180) * 300, 330 - Math.sin((a * Math.PI) / 180) * 330]))]
  .map(([x, y]) => `<circle cx="${n1(x!)}" cy="${n1(y!)}" r="21" fill="#0a0708" stroke="#77707e" stroke-width="2.500"/><path d="M${n1(x! - 11)} ${n1(y! - 6)}q4-9 14-9" fill="none" stroke="#b8b2c0" stroke-width="3" stroke-linecap="round" opacity=".7"/>`).join("");

function flames(p: Paint, coat: boolean): string {
  const r = dice(17), at = (y: number) => (y > 480 ? (coat ? 108 : 74) : y > 190 ? 130 : 56);
  const rise = (count: number, out: number, h: number): Array<[number, number, number, number]> => Array.from({ length: count }, (_, i) => { const y = 810 - (i / (count - 1)) * 790, side = i % 2 ? 1 : -1; return [side * (at(y) + r() * out), y + r() * 30, side * (6 + r() * 26), h * (0.55 + r() * 0.8)]; });
  return `<g class="haze" opacity=".85" fill="${p.mid}" stroke="${p.mid}" stroke-width="90">${SHAPE}</g>
    <g filter="url(#nlw-hboil)"><g class="soft" opacity=".8">${path(licks(rise(44, coat ? 70 : 50, coat ? 210 : 170)), p.deep)}</g><g class="soft" opacity=".6">${path(puffs(rise(26, 50, 1).map(([x, y]) => [x, y] as const), 8, 24), p.mid)}</g><g class="fuzz" opacity=".9">${path(licks(rise(34, 30, coat ? 120 : 100)), p.mid)}</g><g class="fuzz" opacity=".75">${path(licks(rise(22, 12, 70)), p.light)}</g></g>`;
}
/** The seals: a row of beads round the neck, a coil on each shoulder and one over the stomach, and lines down every limb. */
function seals(coat: boolean): string {
  const limb = (coat ? "" : mark("M106 226C114 274 124 322 134 392", 6)) + mark("M117 418C130 426 146 424 157 412", 6) + `<circle cx="140" cy="450" r="6" fill="${SEAL}"/>` + mark("M55 444C60 500 58 566 50 640 46 690 44 724 42 762", 7) + mark("M14 768C26 776 40 776 51 768", 7) + `<circle cx="36" cy="796" r="7" fill="${SEAL}"/>` + mark(coil(101, 204, 14, 2), 4.500);
  return `${mirrored(limb)}${limb}${mark("M0 226V296M0 296C-28 300-38 330-39 366L-42 428M0 296C28 300 38 330 39 366L42 428", 6)}${mark(coil(0, 352, 24, 3), 5)}${mark("M-8 390L0 414 8 390", 6)}${coat ? "" : beads}`;
}
const beads = [[-54, 184], [-35, 198], [-13, 207], [13, 207], [35, 198], [54, 184]].map(([x, y], i) => bead(x!, y!, i > 2 ? -24 : 24, i > 2 ? -0.85 : 0.85, SEAL)).join("");

/** `crest` is set for every beast but Kurama: its own ears or horns in place of the fox's flames, and none of the fox's seals. */
export function chakraMode(p: Paint, coat: boolean, orbs: boolean, band: Band | null, ink: string, crest = ""): string {
  const part = (id: string, d: string, inner: string, w: number) => `${lit(id, d, "url(#nlw-hgold)", inner, p.deep, w, 0.95)}${outline([d], ink, 5)}`;
  const body = figure({ fill: coat ? "url(#nlw-hunder)" : "url(#nlw-hgold)", line: ink, glow: p.deep, w: 14, strength: 0.95 });
  const horn = path(licks([[30, 30, 20, 128]]), p.deep, ` stroke="${ink}" stroke-width="4"`) + path(licks([[29, 28, 19, 84]]), p.light);
  const sleeve = (id: string) => part(id, tube(SLEEVE).d, `${path(blob([[74, 230], [90, 280], [100, 340], [92, 400], [126, 392], [114, 330], [98, 256]]), p.mid, ` opacity=".9"`)}${lines([[[94, 296], [116, 308], [140, 300]], [[98, 326], [122, 338], [148, 328]]], 5, p.deep)}`, 14);
  const flap = (i: number) => part(`p${i}`, blob(i ? PANEL : PANEL2), `${path(blob((i ? [[82, 290], [78, 410], [100, 550], [154, 672], [256, 726], [186, 640], [136, 540], [104, 420], [104, 290]] : [[-80, 290], [-76, 410], [-90, 550], [-114, 736], [-178, 756], [-148, 640], [-116, 540], [-98, 420], [-104, 290]]) as Pt[]), p.mid, ` opacity=".85"`)}${lines((i ? [[[62, 320], [68, 430], [92, 550]], [[72, 410], [94, 530], [136, 640]], [[80, 594], [98, 646], [112, 686]]] : [[[-62, 320], [-66, 430], [-76, 550]], [[-74, 410], [-86, 530], [-110, 652]], [[-70, 594], [-82, 654], [-92, 704]]]) as Pt[][], 6, p.deep)}`, 17);
  const wear = !coat ? "" : `${mirrored(sleeve("sl"))}${sleeve("sr")}${flap(0)}${flap(1)}${mark("M36 212C44 290 46 396 58 500 64 590 74 646 88 694M-36 212C-44 290-46 396-56 500-60 590-68 646-78 698", 7)}${beads}`;
  return `${flames(p, coat)}${orbs ? ORBS : ""}${coat ? lit("ln", blob(LINING), p.deep, lines([[[-52, 480], [-70, 580], [-98, 684]], [[52, 480], [78, 580], [120, 684]]], 9, ink, ` opacity=".55"`), ink, 16, 0.5) : ""}
    ${crest ? `<g fill="${p.mid}" stroke="${ink}" stroke-width="11" stroke-linejoin="round">${crest}</g>` : mirrored(horn) + horn}${body}${crest ? folds(ink, 0.55) : seals(coat)}${headband(p.light, ink, band)}${wear}
    ${path(licks([[-206, 560, -14, 40], [214, 470, 18, 46], [-180, 250, -10, 38], [186, 190, 14, 34], [-104, 60, -12, 34], [112, 40, 10, 40], [264, 640, 20, 36], [-216, 700, -16, 34]].map(([x, y, a, h]) => [coat ? x! : x! * 0.96, y!, a!, h!] as const)), p.mid)}`;
}
