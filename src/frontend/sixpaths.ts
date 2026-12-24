import { dice, linear, n1, path } from "./draw";
import { blob, brush, lit, outline, puffs, type Pt } from "./figure";
import { ORBS, bead } from "./golden";
import { figure, mirrored } from "./host";

/**
 * The Ten-Tails gives its host no cloaks. The skin turns chalk white, and there are two states: the beast still has the upper hand,
 * with scales, spikes and a torn skirt, or the host has mastered it and wears the horns, coat, staff and black orbs of the Six Paths.
 */
export interface Chalk { light: string; mid: string; deep: string }
export const CHALK: Chalk = { light: "#eef0e4", mid: "#cfd5c3", deep: "#8b9683" };
const INK = "#1b1f1b", SKIN = "url(#nlw-hskin)", CLOTH = "url(#nlw-hcloth)";
export const chalkDefs = (c: Chalk) => linear("nlw-hskin", `gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="836"`, `0 ${c.light}`, `1 ${c.mid}`) + linear("nlw-hcloth", `gradientUnits="userSpaceOnUse" x1="0" y1="360" x2="0" y2="836"`, "0 #3a3a3d", "1 #1c1c1f");

const lines = (list: Pt[][], w: number, more = "") => path(list.map((l) => brush(l, w)).join(""), INK, more);
/** The bare chest: collarbones, breast and belly. */
const CHEST: Pt[][] = [[[10, 178], [34, 184], [60, 172]], [[5, 252], [30, 264], [56, 254], [68, 228]], [[7, 284], [23, 289], [34, 280]], [[7, 314], [22, 319], [33, 310]], [[7, 346], [20, 350], [30, 343]], [[45, 272], [49, 308], [43, 350]], [[88, 206], [98, 236], [96, 268]]];
const body = (c: Chalk) => { const half = lines(CHEST, 3.600, ` opacity=".7"`); return `${figure({ fill: SKIN, line: INK, glow: c.deep, w: 20, strength: 0.75 })}${mirrored(half)}${half}${lines([[[0, 196], [1, 226], [0, 252]], [[0, 276], [1, 316], [0, 356]]], 3.600, ` opacity=".7"`)}`; };
/** An edge torn into points, from one end to the other. */
function torn(from: Pt, to: Pt, count: number, deep: number, seed: number): Pt[] {
  const r = dice(seed);
  return Array.from({ length: count * 2 + 1 }, (_, i): Pt => { const t = (i + (i % 2 ? (r() - 0.5) * 0.7 : 0)) / (count * 2); return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + (i % 2 ? deep * (0.45 + r() * 0.75) : -deep * r() * 0.25), 1]; });
}
/** The black skirt, ragged at the waist and the hem. `left` and `right` are how far it swings out. */
function skirt(left: number, right: number, fold: Pt[][]): string {
  const d = blob([...torn([-90, 366], [88, 366], 8, -22, 5), [94, 430], [96, 500], [96 + right * 0.4, 610], [96 + right * 0.8, 720], ...torn([96 + right, 792], [-96 - left, 792], 11, 34, 9), [-96 - left * 0.7, 700], [-96 - left * 0.3, 590], [-96, 500], [-94, 430]]);
  return `${outline([d], INK, 11)}${lit("sr", d, CLOTH, path(fold.map((f) => blob(f)).join(""), "#070708", ` opacity=".85"`), "#5b5d63", 7, 0.5)}`;
}

/* ---------- uncontrolled ---------- */

/** Long six-sided plates in staggered rows, wherever `on` says so. */
function plates(w: number, h: number, tilt: number, on: (x: number, y: number) => boolean): string {
  const a = (tilt * Math.PI) / 180, [c, s] = [Math.cos(a), Math.sin(a)], out: string[] = [];
  for (let i = -4; i < 14; i++) for (let j = -2; j < 26; j++) {
    const u = i * w * 0.98, v = j * h * 0.74, x0 = u + (j % 2 ? w / 2 : 0), [cx, cy] = [x0 * c + v * s, v * c - x0 * s];
    if (!on(cx, cy)) continue;
    out.push(`M${([[0, -h / 2], [w / 2, -h / 4], [w / 2, h / 4], [0, h / 2], [-w / 2, h / 4], [-w / 2, -h / 4]] as const).map(([p, q]) => `${n1(cx + p * c + q * s)} ${n1(cy + q * c - p * s)}`).join("L")}z`);
  }
  return out.join("");
}
const spike = (x: number, y: number, u: number, v: number, w: number): Pt[] => { const l = Math.hypot(u - x, v - y), [p, q] = [(-(v - y) / l) * w, ((u - x) / l) * w], at = (t: number, k: number): Pt => [x + (u - x) * t + p * k, y + (v - y) * t + q * k]; return [at(0, 0.7), at(0.55, 1), [u, v, 1], at(0.55, -1), at(0, -0.7)]; };
export function feral(c: Chalk): string {
  const spikes = [spike(-60, 220, -232, 126, 9), spike(-56, 200, -172, 30, 10), spike(-40, 190, -104, -14, 9.5), spike(50, 190, 124, 34, 8.5), spike(60, 206, 192, 96, 9), spike(64, 240, 222, 190, 8), spike(-50, 330, -214, 404, 9), spike(56, 330, 192, 386, 8)].map((s) => blob(s));
  // The scales creep over one side: arm, shoulder, ribs, throat and cheek. They are drawn on the mirrored half.
  const scales = (clip: string, d: string, w = 3.400) => `<g clip-path="url(#nlw-h${clip})"><path d="${d}" fill="${c.light}" fill-opacity=".35" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/></g>`;
  const arm = scales("al", plates(25, 54, 13, (x, y) => y > 140 && y < 402 && x > 40 && (y < 350 || (Math.round(x) + Math.round(y)) % 3 > 0)));
  const side = plates(25, 46, 4, (x, y) => y > 130 && y < 380 && x > 34 + Math.max(0, (y - 240) * 0.1) + (y < 200 ? -18 : 0)), cheek = plates(13, 23, 8, (x, y) => y > 50 && y < 126 && x > 20 + Math.abs(y - 88) * 0.2);
  const r = dice(31), shards = Array.from({ length: 24 }, () => { const x = (r() - 0.5) * 900, y = -80 + r() * 860, a = (r() - 0.5) * 2.600, l = 16 + r() * 34; return Math.abs(x) < 170 && y > -20 ? "" : blob(spike(x, y, x + Math.sin(a) * l, y + Math.cos(a) * l, 3 + r() * 5)); }).filter(Boolean);
  return `${path(shards.join(""), c.light, ` stroke="${INK}" stroke-width="2" opacity=".9"`)}${outline(spikes, INK, 8)}${lit("sp", spikes, c.light, "", c.deep, 7, 0.8)}${body(c)}
    ${mirrored(`${arm}${scales("to", side)}${scales("ne", cheek)}${scales("he", cheek, 2.600)}`)}
    ${skirt(168, 34, [[[14, 410], [22, 520], [44, 660], [60, 800], [-34, 806], [-12, 660], [4, 520]], [[-40, 470], [-70, 590], [-130, 720], [-168, 800], [-196, 800], [-136, 690], [-80, 580]], [[66, 520], [82, 640], [92, 790], [76, 790], [72, 650]]])}`;
}

/* ---------- controlled: the Six Paths ---------- */

const RIGHT: Pt[] = [[28, 176], [58, 164], [88, 176], [98, 214], [90, 300], [92, 392], [102, 476], [142, 572], [184, 676], [216, 752], [240, 826, 1], [190, 786], [148, 736], [112, 660], [84, 562], [66, 470], [56, 380], [52, 290], [46, 224]];
const LEFT: Pt[] = [[-28, 176], [-58, 164], [-88, 176], [-98, 214], [-90, 300], [-92, 392], [-102, 476], [-148, 572], [-200, 676], [-262, 756, 1], [-220, 738], [-226, 828, 1], [-166, 780], [-120, 684], [-86, 566], [-66, 470], [-56, 380], [-52, 290], [-46, 224]];
const FRONT: Pt[] = [[18, 212], [60, 138], [142, 46, 1], [120, 126], [84, 184], [46, 224]], BACK: Pt[] = [[40, 172], [56, 96], [100, 0, 1], [100, 92], [80, 172]];
/** The side of a blade that turns away from the light. */
const DIM: Pt[] = [[44, 226], [92, 142], [144, 44, 1], [130, 130], [90, 194], [52, 236]];
const HORN: Pt[] = [[13, 31], [12, 8], [20, -14], [45, -40, 1], [38, -12], [40, 10], [38, 30], [26, 36]];
/** Broken cracks down one side, where the scales were. */
const CRACKS: Pt[][] = [[[-104, 190], [-112, 214], [-106, 236]], [[-118, 236], [-128, 262], [-122, 284]], [[-98, 262], [-108, 292], [-104, 312]], [[-126, 316], [-138, 344]], [[-114, 346], [-126, 372], [-122, 390]], [[-142, 372], [-150, 402]], [[-134, 410], [-142, 432]], [[-84, 262], [-76, 296]], [[-70, 320], [-78, 356]], [[-80, 400], [-88, 440], [-80, 462]], [[-104, 520], [-122, 566]], [[-136, 590], [-128, 632], [-146, 660]], [[-168, 660], [-186, 704]], [[-150, 710], [-166, 748]], [[-32, 280], [-20, 288], [-30, 300]], [[-34, 322], [-22, 330]], [[-44, 72], [-28, 78]], [[-46, 88], [-26, 90]], [[-42, 104], [-24, 100]]];
/** The staff stands in the hand on the left of the picture: a wide ring with six small ones through it. */
const STAFF = (() => {
  const x = -152, y = -36, R = 46, rod = (w: number, k: string) => `<path d="M${x} ${y + R}V842" stroke="${k}" stroke-width="${w}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${R}" stroke="${k}" stroke-width="${w}"/>`;
  const small = [18, 46, 74, 106, 134, 162].map((d) => { const a = (d * Math.PI) / 180; return `<ellipse cx="${n1(x + Math.cos(a) * (R + 17))}" cy="${n1(y + Math.sin(a) * (R + 17))}" rx="7" ry="20" transform="rotate(${d - 90} ${n1(x + Math.cos(a) * (R + 17))} ${n1(y + Math.sin(a) * (R + 17))})"/>`; }).join("");
  return `<g fill="none"><g stroke="#8d9194" stroke-width="8">${small}</g>${rod(18, "#8d9194")}<g stroke="#141416" stroke-width="5">${small}</g>${rod(14, "#141416")}<path d="M${x - 3} 20V830" stroke="#4c4e53" stroke-width="2.500"/></g>`;
})();
const FIST = [0, 1, 2, 3].map((i) => blob([[-167 + i, 450 + i * 11], [-152, 446 + i * 11], [-136, 450 + i * 11], [-134, 458 + i * 11], [-152, 457 + i * 11], [-166 + i, 460 + i * 11]]));
export function mastered(c: Chalk, smoke: string): string {
  const skin = (id: string, d: string[], w = 12, inner = "") => `${outline(d, INK, 9)}${lit(id, d, SKIN, inner, c.deep, w, 0.8)}`, dim = (d: string) => path(d, c.deep, ` opacity=".7"`);
  const swirl = (pts: Pt[], w: number, o: number) => `<g class="soft" opacity="${o}">${path(brush(pts, w), smoke)}</g>`;
  const horn = (id: string) => skin(id, [blob(HORN)], 8, dim(blob([[26, 40], [27, 6], [46, -42, 1], [48, 10], [46, 36]]))), r = dice(4), clouds = Array.from({ length: 34 }, (_, i) => [(i % 2 ? 1 : -1) * (90 + r() * 250), 30 + r() * 780] as const);
  return `<g class="haze" opacity=".42">${path(puffs(clouds, 6, 54), smoke)}</g>${swirl([[-330, 330], [-120, 268], [160, 262], [350, 214]], 40, 0.7)}${ORBS}${skin("bk", [blob(BACK), blob(BACK.map(([x, y, k]): Pt => (k ? [-x, y, k] : [-x, y])))])}${body(c)}
    ${skirt(44, 44, [[[6, 420], [14, 540], [34, 700], [44, 806], [-30, 806], [-18, 690], [-4, 540]], [[60, 560], [84, 680], [100, 790], [84, 790], [70, 680]], [[-60, 560], [-84, 680], [-104, 790], [-86, 790], [-70, 680]]])}
    ${skin("cl", [blob(LEFT)], 16)}${skin("cr", [blob(RIGHT)], 16)}${lines([[[74, 300], [78, 400], [96, 500]], [[128, 600], [160, 690], [204, 780]], [[-74, 300], [-78, 400], [-96, 500]]], 4, ` opacity=".55"`)}${lines(CRACKS, 4, ` opacity=".85"`)}
    ${skin("fb", [blob(FRONT), blob(FRONT.map(([x, y, k]): Pt => (k ? [-x, y, k] : [-x, y])))], 12, mirrored(dim(blob(DIM))) + dim(blob(DIM)))}${mirrored(horn("hl"))}<g transform="translate(5 6) scale(.84)">${horn("hr")}</g>
    ${[[-80, 226], [-50, 242], [-18, 250], [18, 250], [50, 242], [80, 226]].map(([x, y], i) => bead(x!, y!, i > 2 ? -10 : 10, 1, INK)).join("")}
    ${STAFF}${outline(FIST, INK, 6)}${path(FIST.join(""), c.mid)}${swirl([[-300, 640], [-120, 600], [110, 628], [330, 560]], 34, 0.62)}${swirl([[-250, 760], [-60, 770], [150, 742], [300, 690]], 30, 0.55)}`;
}
