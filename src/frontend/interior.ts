import type { Floor, Ground, Room } from "../shared/interiors";
import { esc } from "./html";

/** Floor plans, drawn from above. One unit is about half a metre, so a plan stays sharp however close you look. */
const n = (v: number) => String(Math.round(v * 100) / 100);
const INK = "#3a2314", WOOD = "#a9713d", DARK = "#7b4b27", PALE = "#cfa069", RED = "#b3372a", PAPER = "#f5ecd6", STONE = "#a39c90", GREEN = "#5f8048", BLUE = "#3f6f95", STEEL = "#b9c0c4", GOLD = "#d9a93c";
const BOOKS = ["#8c3a2c", "#3f6f95", "#5f8048", "#c08a35", "#6b4a7a", "#d9c79a", "#46505c"];
/** The same number for the same spot every time, so a repaint never reshuffles a shelf. */
const pick = (x: number, y: number, k: number) => { const s = Math.sin(x * 12.9 + y * 78.2 + k * 37.7) * 43758.5; return s - Math.floor(s); };

const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0, more = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${n(r)}"` : ""} fill="${fill}"${more}/>`;
const oval = (x: number, y: number, rx: number, ry: number, fill: string, more = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${more}/>`;
const dot = (x: number, y: number, r: number, fill: string, more = "") => oval(x, y, r, r, fill, more);
const path = (d: string, stroke: string, w = .08, fill = "none", more = "") => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"${more}/>`;
const edge = ` stroke="${INK}" stroke-width=".07"`;
const under = (x: number, y: number, w: number, h: number, r = .1, d = .2) => rect(x + d * .6, y + d, w, h, "#1c0f06", r, ` opacity=".28"`);
/** Something solid: its shadow, its top and the light along its far edge. */
const solid = (x: number, y: number, w: number, h: number, c: string, r = .1) => under(x, y, w, h, r) + rect(x, y, w, h, c, r, edge) + rect(x + .08, y + .06, w - .16, Math.min(.16, h / 4), "#fff", r / 2, ` opacity=".25"`);
const round = (x: number, y: number, r: number, c: string) => dot(x + .1, y + .18, r, "#1c0f06", ` opacity=".28"`) + dot(x, y, r, c, edge) + dot(x - r * .25, y - r * .3, r * .45, "#fff", ` opacity=".18"`);
const many = (count: number, f: (i: number) => string) => Array.from({ length: Math.max(0, Math.floor(count)) }, (_, i) => f(i)).join("");
const sign = (x: number, y: number, size: number, text: string, c = RED) => `<text class="ink" x="${n(x)}" y="${n(y + size * .36)}" text-anchor="middle" style="font-size:${n(size)}px;fill:${c}">${text}</text>`;
const leaf = (x: number, y: number, r: number, c: string) => dot(x, y, r, c) + dot(x - r * .3, y - r * .3, r * .5, "#fff", ` opacity=".14"`);
const paper = (x: number, y: number) => rect(x, y, .5, .38, PAPER, .03, ` stroke="#b9a67c" stroke-width=".03"`);
const steam = (x: number, y: number) => path(`M${n(x)} ${n(y)}q.35 -.35 0 -.7t0 -.7`, "#fff", .14, "none", ` opacity=".5"`);

type Draw = (x: number, y: number, w: number, h: number) => string;
/** What can stand in a room: its usual size, and how it looks from above. */
export const THINGS: Record<string, [w: number, h: number, draw: Draw]> = {
  /* tables and seats */
  desk: [3, 1.4, (x, y, w, h) => solid(x, y, w, h, WOOD) + paper(x + w * .15, y + h * .3) + paper(x + w * .42, y + h * .38) + dot(x + w - .4, y + h * .4, .13, INK)],
  bigdesk: [6, 2, (x, y, w, h) => solid(x, y, w, h, DARK, .15) + rect(x + .25, y + .25, w - .5, h - .5, WOOD, .1) + many(4, (i) => paper(x + .5 + i * (w - 1.4) / 3, y + .5 + pick(x, y, i) * .4)) + solid(x + w - 1.2, y + .35, .7, .7, PAPER, .04) + dot(x + .5, y + h - .5, .16, INK) + dot(x + w / 2, y + h - .45, .26, RED)],
  table: [2.4, 1.5, (x, y, w, h) => solid(x, y, w, h, PALE)],
  long: [10, 1.8, (x, y, w, h) => solid(x, y, w, h, WOOD, .15) + many(w / 1.4, (i) => (pick(x, y, i) > .35 ? paper(x + .5 + i * 1.35, y + h * .3 + pick(x, i, y) * .3) : dot(x + .7 + i * 1.35, y + h / 2, .14, RED)))],
  roundtable: [2, 2, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, PALE)],
  low: [3, 2, (x, y, w, h) => many(w / 1.4, (i) => cushion(x + .5 + i * 1.4, y - .75) + cushion(x + .5 + i * 1.4, y + h + .75)) + solid(x, y, w, h, DARK, .15) + dot(x + w * .3, y + h / 2, .2, PAPER, edge) + dot(x + w * .66, y + h * .45, .2, PAPER, edge)],
  chair: [.9, .9, (x, y, w, h) => solid(x, y, w, h, PALE, .15) + rect(x, y, w, .22, DARK, .08)],
  stool: [.8, .8, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, WOOD)],
  throne: [2, 1.6, (x, y, w, h) => solid(x, y, w, h, DARK, .3) + rect(x + .3, y + .4, w - .6, h - .6, RED, .2)],
  cushion: [.9, .9, (x, y, w) => cushion(x + w / 2, y + w / 2)],
  sofa: [3, 1.2, (x, y, w, h) => seat(x, y, w, h, "#a5352b")],
  greensofa: [3, 1.2, (x, y, w, h) => seat(x, y, w, h, GREEN)],
  bench: [3, .8, (x, y, w, h) => solid(x, y, w, h, PALE, .08) + (w > h ? path(`M${n(x + .1)} ${n(y + h / 2)}h${n(w - .2)}`, DARK, .04) : path(`M${n(x + w / 2)} ${n(y + .1)}v${n(h - .2)}`, DARK, .04))],
  redbench: [2.6, 1, (x, y, w, h) => solid(x, y, w, h, "#c0392e", .08)],
  parasol: [2.4, 2.4, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, "#c0392e") + many(8, (i) => path(`M${n(x + w / 2)} ${n(y + w / 2)}l${n(Math.cos(i * .785) * w / 2)} ${n(Math.sin(i * .785) * w / 2)}`, "#7d2018", .05)) + dot(x + w / 2, y + w / 2, .16, PAPER)],
  booth: [3, 3.4, (x, y, w, h) => seat(x, y, w, .9, GREEN) + seat(x, y + h - .9, w, .9, GREEN) + solid(x, y + 1.05, w, h - 2.1, PALE) + grill(x + w / 2, y + h / 2)],
  woodbooth: [3, 3.4, (x, y, w, h) => solid(x, y, w, .8, DARK) + solid(x, y + h - .8, w, .8, DARK) + solid(x, y + 1, w, h - 2, WOOD) + dot(x + w * .35, y + h / 2, .42, PAPER, edge) + dot(x + w * .7, y + h / 2, .2, "#8fb0b4", edge)],
  floortable: [2.6, 1.8, (x, y, w, h) => many(2, (i) => cushion(x + w * (.28 + i * .45), y - .55, GREEN) + cushion(x + w * (.28 + i * .45), y + h + .55, GREEN)) + solid(x, y, w, h, PALE) + grill(x + w / 2, y + h / 2)],
  /* sleep and washing */
  bed: [1.4, 2.6, (x, y, w, h) => solid(x, y, w, h, "#e9e4d8", .12) + rect(x + .15, y + .15, Math.min(w - .3, 1.1), .55, "#fff", .15, ` stroke="#b9b2a2" stroke-width=".04"`) + rect(x + .05, y + h * .4, w - .1, h * .56, "#9fc0c9", .1)],
  futon: [1.4, 2.6, (x, y, w, h) => under(x, y, w, h, .2, .1) + rect(x, y, w, h, "#efe6d0", .2, edge) + rect(x + .25, y + .15, w - .5, .5, "#fff", .15) + rect(x, y + h * .36, w, h * .64, ["#a5483c", "#4b6f8c", "#6b7f4c"][Math.floor(pick(x, y, 1) * 3)]!, .2)],
  basin: [1.2, .8, (x, y, w, h) => solid(x, y, w, h, "#dfe4e2", .1) + oval(x + w / 2, y + h / 2, w * .34, h * .3, "#86b7c2")],
  baskets: [4, .9, (x, y, w, h) => solid(x, y, w, h, DARK, .05) + many(w / .95, (i) => rect(x + .12 + i * .95, y + .12, .72, h - .24, "#d2a964", .1, edge) + rect(x + .24 + i * .95, y + .28, .48, h - .56, i % 3 ? PAPER : "#7fa3b5", .06))],
  hotpool: [8, 6, (x, y, w, h) => many((w + h) * 1.5, (i) => { const a = i / ((w + h) * 1.5) * Math.PI * 2; return round(x + w / 2 + Math.cos(a) * (w / 2 + .1), y + h / 2 + Math.sin(a) * (h / 2 + .1), .42 + pick(x, i, y) * .25, i % 3 ? STONE : "#8b857a"); }) + oval(x + w / 2, y + h / 2, w / 2 - .1, h / 2 - .1, "#6fb3bd") + oval(x + w * .44, y + h * .42, w * .32, h * .28, "#9fd2d4", ` opacity=".7"`) + many(5, (i) => steam(x + w * (.2 + i * .15), y + h * (.45 + pick(x, y, i) * .3)))],
  pool: [8, 6, (x, y, w, h) => rect(x, y, w, h, "#5d9fb4", .3, edge) + many(h / .9, (i) => path(`M${n(x + w * (.1 + pick(x, y, i) * .4))} ${n(y + .6 + i * .9)}q${n(w * .06)} -.25 ${n(w * .12)} 0t${n(w * .12)} 0t${n(w * .12)} 0`, "#d5eef0", .08, "none", ` opacity=".7"`))],
  pond: [4, 3, (x, y, w, h) => many(12, (i) => round(x + w / 2 + Math.cos(i * .524) * w / 2, y + h / 2 + Math.sin(i * .524) * h / 2, .34, STONE)) + oval(x + w / 2, y + h / 2, w / 2, h / 2, "#5d9fb4") + path(`M${n(x + w * .35)} ${n(y + h * .45)}q.4 -.3 .8 0l.25 -.18v.36z`, "none", 0, "#e2632f") + path(`M${n(x + w * .55)} ${n(y + h * .68)}q-.4 -.3 -.8 0l-.25 -.18v.36z`, "none", 0, PAPER)],
  /* storage */
  shelf: [4, .9, (x, y, w, h) => { const side = h > w, len = side ? h : w; return solid(x, y, w, h, DARK, .04) + many((len - .3) / .24, (i) => { const c = BOOKS[Math.floor(pick(x, y, i) * BOOKS.length)]!, d = pick(y, x, i) * .22; return side ? rect(x + .12 + d, y + .15 + i * .24, w - .24 - d, .2, c) : rect(x + .15 + i * .24, y + .12 + d, .2, h - .24 - d, c); }); }],
  scrolls: [4, .9, (x, y, w, h) => { const side = h > w, len = side ? h : w; return solid(x, y, w, h, DARK, .04) + many((len - .2) / .46, (i) => { const a = side ? x + w / 2 : x + .33 + i * .46, b = side ? y + .33 + i * .46 : y + h / 2; return dot(a, b, .19, PAPER, edge) + dot(a, b, .07, pick(x, y, i) > .5 ? RED : BLUE); }); }],
  cabinet: [2, .9, (x, y, w, h) => { const side = h > w; return solid(x, y, w, h, WOOD, .05) + many((side ? h : w) / .8, (i) => (side ? path(`M${n(x)} ${n(y + (i + 1) * .8)}h${n(w)}`, INK, .04) + dot(x + w * .75, y + .4 + i * .8, .06, GOLD) : path(`M${n(x + (i + 1) * .8)} ${n(y)}v${n(h)}`, INK, .04) + dot(x + .4 + i * .8, y + h * .75, .06, GOLD))); }],
  jars: [3, .9, (x, y, w, h) => solid(x, y, w, h, DARK, .04) + many(w / .55, (i) => dot(x + .32 + i * .55, y + h / 2, .2, ["#9db27a", "#c9b27a", "#a3624a", "#7fa3b5"][Math.floor(pick(x, y, i) * 4)]!, edge))],
  bottles: [4, .8, (x, y, w, h) => solid(x, y, w, h, DARK, .04) + many(w / .4, (i) => dot(x + .25 + i * .4, y + h / 2, .14, ["#5f8048", "#a9552f", "#dfe4e2", "#46505c"][Math.floor(pick(x, y, i) * 4)]!, edge))],
  crate: [1.1, 1.1, (x, y, w, h) => solid(x, y, w, h, PALE, .04) + path(`M${n(x)} ${n(y)}l${n(w)} ${n(h)}M${n(x + w)} ${n(y)}l${n(-w)} ${n(h)}`, DARK, .06)],
  barrel: [1.1, 1.1, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, WOOD) + dot(x + w / 2, y + w / 2, w * .34, PALE, edge)],
  sack: [1, .9, (x, y, w, h) => oval(x + w / 2, y + h / 2, w / 2, h / 2, "#d9c08d", edge) + dot(x + w / 2, y + h * .3, .12, DARK)],
  rack: [4, .8, (x, y, w, h) => { const side = h > w; return solid(x, y, w, h, DARK, .04) + many((side ? h : w) / .5 - 1, (i) => (side ? path(`M${n(x + .1)} ${n(y + .5 + i * .5)}h${n(w - .3)}`, STEEL, .12) + dot(x + w - .16, y + .5 + i * .5, .08, RED) : path(`M${n(x + .5 + i * .5)} ${n(y + .1)}v${n(h - .3)}`, STEEL, .12) + dot(x + .5 + i * .5, y + h - .16, .08, RED))); }],
  /* cooking and trade */
  counter: [6, 1.1, (x, y, w, h) => solid(x, y, w, h, PALE, .08) + rect(x + .08, y + h - .22, w - .16, .14, DARK)],
  bowls: [5, .8, (x, y, w, h) => many(w / 1.3, (i) => dot(x + .5 + i * 1.3, y + h / 2, .34, PAPER, edge) + dot(x + .5 + i * 1.3, y + h / 2, .24, "#d79a4a") + dot(x + .44 + i * 1.3, y + h / 2 - .06, .08, "#f3d9c9") + path(`M${n(x + .84 + i * 1.3)} ${n(y + .1)}v.6M${n(x + .94 + i * 1.3)} ${n(y + .1)}v.6`, RED, .04))],
  stove: [3, 1.2, (x, y, w, h) => solid(x, y, w, h, "#6c675f", .06) + many(w / 1.1, (i) => dot(x + .6 + i * 1.1, y + h / 2, .4, "#2c2825", edge) + dot(x + .6 + i * 1.1, y + h / 2, .28, i % 2 ? "#c98b3a" : "#e8d9b0") + steam(x + .6 + i * 1.1, y + h * .4))],
  grillbar: [3, 1, (x, y, w, h) => solid(x, y, w, h, "#4a443f", .06) + rect(x + .2, y + .2, w - .4, h - .4, "#d9572b") + many(w / .3 - 2, (i) => path(`M${n(x + .4 + i * .3)} ${n(y + .15)}v${n(h - .3)}`, "#2c2825", .05)) + many(w / .8 - 1, (i) => dot(x + .7 + i * .8, y + h / 2, .22, "#e6c07a", edge))],
  sink: [1.8, 1, (x, y, w, h) => solid(x, y, w, h, "#c9cfcd", .06) + rect(x + .25, y + .2, w - .5, h - .45, "#86b7c2", .1)],
  till: [1, .8, (x, y, w, h) => solid(x, y, w, h, DARK, .06) + many(3, (i) => dot(x + .25 + i * .25, y + h / 2, .09, GOLD))],
  sweets: [4, 1, (x, y, w, h) => solid(x, y, w, h, PALE, .06) + many(w / .7, (i) => many(3, (k) => dot(x + .4 + i * .7, y + .25 + k * .25, .13, ["#f0b8bd", "#f7efd8", "#8fae63"][k]!, ` stroke="${INK}" stroke-width=".03"`)))],
  crackers: [4, 1, (x, y, w, h) => solid(x, y, w, h, PALE, .06) + many(w / .6 - .5, (i) => dot(x + .45 + i * .6, y + h / 2, .24, i % 3 ? "#c98b45" : "#a9602c", edge))],
  weapons: [4, 1.2, (x, y, w, h) => solid(x, y, w, h, "#43566b", .06) + many(w / .8 - .4, (i) => (i % 3 === 2 ? path(`M${n(x + .6 + i * .8)} ${n(y + .25)}l.13 .2l.23 .12l-.2 .14l-.12 .23l-.14 -.2l-.24 -.12l.2 -.14z`, INK, .02, STEEL) : path(`M${n(x + .6 + i * .8)} ${n(y + .2)}l.12 .4l-.12 .12l-.12 -.12z`, INK, .02, STEEL) + path(`M${n(x + .6 + i * .8)} ${n(y + .7)}v.2`, RED, .08)))],
  flowers: [2, 1, (x, y, w, h) => solid(x, y, w, h, "#7d8f8c", .1) + many(w * h * 5, (i) => dot(x + .2 + pick(x, y, i) * (w - .4), y + .15 + pick(y, x, i) * (h - .3), .17, ["#d8494a", "#f0c23c", "#f4eef0", "#b56bb0", "#e88a9d", "#5f8048"][i % 6]!, ` stroke="#2f4a22" stroke-width=".04"`))],
  /* green and garden */
  plant: [1, 1, (x, y, w) => round(x + w / 2, y + w / 2, w * .36, "#a65a35") + many(5, (i) => leaf(x + w / 2 + Math.cos(i * 1.257) * w * .28, y + w / 2 + Math.sin(i * 1.257) * w * .28, w * .24, i % 2 ? "#5a8a42" : "#74a04f"))],
  tree: [4, 4, (x, y, w) => oval(x + w * .58, y + w * .62, w * .5, w * .46, "#1c0f06", ` opacity=".25"`) + many(9, (i) => leaf(x + w / 2 + Math.cos(i * .698) * w * .3, y + w / 2 + Math.sin(i * .698) * w * .3, w * .22, i % 2 ? "#4f7a38" : "#5f8d42")) + leaf(x + w / 2, y + w / 2, w * .27, "#74a04f")],
  bush: [1.2, 1.2, (x, y, w) => dot(x + w * .56, y + w * .62, w * .48, "#1c0f06", ` opacity=".22"`) + leaf(x + w / 2, y + w / 2, w * .46, "#5f8d42")],
  swing: [1.2, 1.6, (x, y, w, h) => path(`M${n(x + .2)} ${n(y)}V${n(y + h)}M${n(x + w - .2)} ${n(y)}V${n(y + h)}`, "#d9c08d", .08) + solid(x, y + h - .3, w, .4, WOOD, .05)],
  herbs: [5, 1.6, (x, y, w, h) => solid(x, y, w, h, "#6a4a2c", .1) + many(w / .6 - .3, (i) => many(h / .65 - .2, (k) => leaf(x + .42 + i * .6, y + .4 + k * .62, .22, ["#6f9a4a", "#8bb05c", "#4f7d4a"][(i + k) % 3]!) + (pick(x, i, k) > .7 ? dot(x + .42 + i * .6, y + .36 + k * .62, .08, pick(i, y, k) > .5 ? "#b56bb0" : "#f0d25a") : "")))],
  rock: [1.4, 1.1, (x, y, w, h) => oval(x + w / 2 + .1, y + h / 2 + .18, w / 2, h / 2, "#1c0f06", ` opacity=".25"`) + oval(x + w / 2, y + h / 2, w / 2, h / 2, STONE, edge) + oval(x + w * .4, y + h * .36, w * .24, h * .2, "#fff", ` opacity=".25"`)],
  steps: [3, 1.6, (x, y, w, h) => many(4, (i) => rect(x + i * .12, y + i * h / 4, w - i * .24, h / 4, ["#b8b0a2", "#a89f90"][i % 2]!, 0, ` stroke="${INK}" stroke-width=".04"`))],
  /* training */
  mat: [6, 6, (x, y, w, h) => rect(x, y, w, h, "#c8b06a", .1, edge) + rect(x + .5, y + .5, w - 1, h - 1, "none", .1, ` stroke="${RED}" stroke-width=".12"`)],
  target: [1.2, 1.2, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, PALE) + dot(x + w / 2, y + w / 2, w * .36, PAPER) + dot(x + w / 2, y + w / 2, w * .22, RED) + dot(x + w / 2, y + w / 2, w * .09, PAPER)],
  post: [.8, .8, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, WOOD) + path(`M${n(x + .2)} ${n(y + w / 2)}h${n(w - .4)}`, PAPER, .12)],
  dummy: [1.2, 1.2, (x, y, w) => path(`M${n(x)} ${n(y + w * .55)}h${n(w)}`, DARK, .2) + round(x + w / 2, y + w / 2, w * .34, "#dcc48e")],
  bag: [1, 1, (x, y, w) => path(`M${n(x + w / 2)} ${n(y + w / 2)}l-.8 -.5m.8 .5l.8 -.5`, "#6c675f", .07) + round(x + w / 2, y + w / 2, w / 2, "#8c3a2c")],
  ring: [8, 8, (x, y, w, h) => solid(x, y, w, h, "#d9d2c2", .1) + [.35, .65, .95].map((k) => rect(x + k, y + k, w - 2 * k, h - 2 * k, "none", 0, ` stroke="${[RED, PAPER, BLUE][Math.round((k - .35) / .3)]}" stroke-width=".1"`)).join("") + [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => round(x + .65 + a! * (w - 1.3), y + .65 + b! * (h - 1.3), .3, "#46505c")).join("")],
  stones: [6, 6, (x, y, w) => many(10, (i) => solid(x + w / 2 + Math.cos(i * .628) * w * .44 - .5, y + w / 2 + Math.sin(i * .628) * w * .44 - .35, 1, .75, i % 2 ? "#8b857a" : STONE, .12))],
  /* ninja, office and shrine */
  board: [6, .5, (x, y, w, h) => solid(x, y, w, h, "#2f4a3c", .04) + path(`M${n(x + .5)} ${n(y + h * .45)}h${n(w * .3)}m.4 0h${n(w * .2)}`, "#dfe9df", .05)],
  screens: [4, .7, (x, y, w, h) => solid(x, y, w, h, "#2b2f36", .05) + rect(x + .15, y + .12, w - .3, h - .24, "#e8a93a", .03) + path(`M${n(x + w / 2)} ${n(y + .1)}v${n(h - .2)}`, "#2b2f36", .08)],
  banner: [4, .4, (x, y, w, h) => rect(x, y, w, h, PAPER, .03, edge) + path(`M${n(x + .4)} ${n(y + h / 2)}h${n(w - .8)}`, RED, .1, "none", ` stroke-dasharray=".25 .15"`)],
  picture: [2, .35, (x, y, w, h) => rect(x, y, w, h, GOLD, .03, edge) + rect(x + .1, y + .08, w - .2, h - .16, "#8fb0a0")],
  map: [4, 2.6, (x, y, w, h) => solid(x, y, w, h, DARK, .08) + rect(x + .2, y + .2, w - .4, h - .4, "#e6d5a5") + path(`M${n(x + w * .2)} ${n(y + h * .35)}q${n(w * .15)} ${n(-h * .2)} ${n(w * .3)} 0t${n(w * .25)} ${n(h * .1)}q${n(-w * .1)} ${n(h * .3)} ${n(-w * .3)} ${n(h * .2)}t${n(-w * .25)} ${n(-h * .3)}z`, DARK, .06, "#a9bd84") + dot(x + w * .5, y + h * .45, .13, RED)],
  statue: [1.8, 1.6, (x, y, w, h) => solid(x, y, w, h, "#8b857a", .08) + oval(x + w / 2, y + h * .55, w * .36, h * .26, "#c4bcae", edge) + dot(x + w / 2, y + h * .42, w * .17, "#d6cfc2", edge)],
  hands: [5, 3, (x, y, w, h) => solid(x, y, w, h, "#8b857a", .2) + many(2, (i) => rect(x + w * (.24 + i * .28), y + h * .38, w * .24, h * .48, "#c9c0b0", .3, edge)) + many(2, (i) => rect(x + w * (.4 + i * .1), y + h * .08, w * .09, h * .5, "#ddd5c6", .2, edge)) + many(3, (i) => path(`M${n(x + w * (.29 + i * .065))} ${n(y + h * .6)}v${n(h * .2)}M${n(x + w * (.57 + i * .065))} ${n(y + h * .6)}v${n(h * .2)}`, "#7d7568", .06))],
  altar: [4, 1.6, (x, y, w, h) => solid(x, y, w, h, "#6d2f22", .06) + rect(x + .2, y + .2, w - .4, h - .7, GOLD, .04, edge) + round(x + w / 2, y + h * .42, .32, "#efe0a6") + [.18, .82].map((k) => dot(x + w * k, y + h * .7, .12, "#ffe9a0", edge)).join("")],
  offering: [2, 1, (x, y, w, h) => solid(x, y, w, h, WOOD, .06) + many(w / .3 - 1, (i) => path(`M${n(x + .3 + i * .3)} ${n(y + .15)}v${n(h - .3)}`, INK, .06))],
  torii: [5, 1, (x, y, w) => under(x, y, w, .5, .1, .3) + rect(x, y, w, .45, "#c8402c", .1, edge) + rect(x + .3, y + .1, w - .6, .14, "#e77b5a") + [.8, w - 1.25].map((k) => round(x + k + .2, y + .75, .3, "#a83222")).join("")],
  tablet: [2, 1, (x, y, w, h) => solid(x, y, w, h, "#7a756c", .1) + many(4, (i) => path(`M${n(x + .3)} ${n(y + .2 + i * .19)}h${n(w - .6 - pick(x, y, i) * .5)}`, "#d9d2c4", .05))],
  bigscroll: [3, 1, (x, y, w, h) => solid(x + .3, y + .1, w - .6, h - .2, PAPER, .1) + many(2, (i) => solid(x + i * (w - .35), y, .35, h, "#8c3a2c", .1)) + sign(x + w / 2, y + h / 2, .6, "封")],
  mirrorball: [4, 4, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, "#5d9fb4") + dot(x + w * .4, y + w * .38, w * .2, "#c9eaf0", ` opacity=".6"`)],
  puppet: [1.2, 2, (x, y, w, h) => path(`M${n(x)} ${n(y + h * .3)}L${n(x + w)} ${n(y + h * .3)}M${n(x + w / 2)} ${n(y + h * .55)}L${n(x + .1)} ${n(y + h)}M${n(x + w / 2)} ${n(y + h * .55)}L${n(x + w - .1)} ${n(y + h)}`, PALE, .16) + solid(x + w * .3, y + h * .22, w * .4, h * .4, WOOD, .1) + dot(x + w / 2, y + h * .1, .24, "#e2cfa2", edge)],
  cage: [1.3, 1.3, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, "#d9c08d") + bird(x + w / 2, y + w / 2) + many(6, (i) => path(`M${n(x + w / 2 + Math.cos(i * 1.047) * w * .5)} ${n(y + w / 2 + Math.sin(i * 1.047) * w * .5)}L${n(x + w / 2 + Math.cos(i * 1.047) * w * .3)} ${n(y + w / 2 + Math.sin(i * 1.047) * w * .3)}`, INK, .05))],
  perch: [7, 3, (x, y, w, h) => path(`M${n(x)} ${n(y)}V${n(y + h)}H${n(x + w)}V${n(y)}`, INK, .5) + path(`M${n(x)} ${n(y)}V${n(y + h)}H${n(x + w)}V${n(y)}`, WOOD, .36) + many(4, (i) => bird(x + w * (.15 + i * .24), y + h))],
  /* light, stairs and the like */
  lamp: [.8, .8, (x, y, w) => dot(x + w / 2, y + w / 2, 1.1, "#ffd98a", ` opacity=".28"`) + rect(x + .1, y + .1, w - .2, w - .2, "#fff0c4", .06, edge) + path(`M${n(x + w / 2)} ${n(y + .1)}v${n(w - .2)}M${n(x + .1)} ${n(y + w / 2)}h${n(w - .2)}`, DARK, .04)],
  torch: [.6, .6, (x, y, w) => dot(x + w / 2, y + w / 2, 1.5, "#ff9a3c", ` opacity=".25"`) + dot(x + w / 2, y + w / 2, .3, "#3a2314") + dot(x + w / 2, y + w / 2, .2, "#ffb84a") + dot(x + w / 2, y + w / 2, .1, "#fff0c4")],
  firepit: [2, 2, (x, y, w) => dot(x + w / 2, y + w / 2, w * .95, "#ff9a3c", ` opacity=".22"`) + round(x + w / 2, y + w / 2, w / 2, "#7a756c") + dot(x + w / 2, y + w / 2, w * .34, "#3a2314") + many(6, (i) => dot(x + w / 2 + Math.cos(i * 1.05) * w * .15, y + w / 2 + Math.sin(i * 1.05) * w * .15, w * .11, i % 2 ? "#ffb84a" : "#e2572b"))],
  hearth: [2.4, 2.4, (x, y, w) => solid(x, y, w, w, DARK, .06) + rect(x + .3, y + .3, w - .6, w - .6, "#d6ccba") + dot(x + w / 2, y + w / 2, w * .2, "#e2572b", ` opacity=".85"`) + round(x + w / 2, y + w / 2, w * .13, "#3a342f")],
  pillar: [1, 1, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, "#8c3a2c")],
  column: [1.2, 1.2, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, "#b9b1a3")],
  stairs: [3, 4, (x, y, w, h) => { const side = w > h, c = Math.round((side ? w : h) / .5); return under(x, y, w, h, .05) + rect(x, y, w, h, PALE, .05, edge) + many(c, (i) => (side ? rect(x + i * w / c, y, w / c, h, "#2a170a", 0, ` opacity="${n(.45 * i / c)}"`) + path(`M${n(x + i * w / c)} ${n(y)}v${n(h)}`, INK, .05) : rect(x, y + i * h / c, w, h / c, "#2a170a", 0, ` opacity="${n(.45 * (1 - i / c))}"`) + path(`M${n(x)} ${n(y + i * h / c)}h${n(w)}`, INK, .05))); }],
  spiral: [3, 3, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, PALE) + many(12, (i) => path(`M${n(x + w / 2)} ${n(y + w / 2)}l${n(Math.cos(i * .524) * w / 2)} ${n(Math.sin(i * .524) * w / 2)}`, INK, .05)) + round(x + w / 2, y + w / 2, w * .13, DARK)],
  ladder: [1, 2.4, (x, y, w, h) => rect(x, y, w, h, "#2a170a", .1, ` opacity=".55"`) + path(`M${n(x + .2)} ${n(y + .1)}v${n(h - .2)}M${n(x + w - .2)} ${n(y + .1)}v${n(h - .2)}${many(h / .4 - 1, (i) => `M${n(x + .2)} ${n(y + .35 + i * .4)}h${n(w - .4)}`)}`, PALE, .1)],
  rug: [6, 4, (x, y, w, h) => carpet(x, y, w, h, "#9c3528")],
  bluerug: [6, 4, (x, y, w, h) => carpet(x, y, w, h, "#3b638a")],
  tan: [6, 4, (x, y, w, h) => carpet(x, y, w, h, "#b98a4c")],
  tank: [4, 4, (x, y, w) => round(x + w / 2, y + w / 2, w / 2, "#b6bcbd") + dot(x + w / 2, y + w / 2, w * .4, "#d3d8d8", edge) + many(6, (i) => path(`M${n(x + w / 2)} ${n(y + w / 2)}l${n(Math.cos(i * 1.047) * w * .4)} ${n(Math.sin(i * 1.047) * w * .4)}`, "#8b9294", .05)) + dot(x + w * .62, y + w * .38, w * .08, "#8b9294", edge)],
  fence: [6, .2, (x, y, w, h) => { const side = h > w; return rect(x, y, w, h, "#8b9294") + many((side ? h : w) / 1.2 + 1, (i) => dot(side ? x + w / 2 : x + i * 1.2, side ? y + i * 1.2 : y + h / 2, .16, "#5d6466")); }],
  bamboo: [.6, 6, (x, y, w, h) => { const side = h > w; return under(x, y, w, h, .1, .3) + many((side ? h : w) / .4, (i) => (side ? rect(x, y + i * .4, w, .38, i % 2 ? "#b9a85c" : "#cbbb70", .1, ` stroke="#6f6330" stroke-width=".04"`) : rect(x + i * .4, y, .38, h, i % 2 ? "#b9a85c" : "#cbbb70", .1, ` stroke="#6f6330" stroke-width=".04"`))); }],
  sheets: [5, .5, (x, y, w) => path(`M${n(x)} ${n(y + .2)}h${n(w)}`, INK, .06) + many(w / 1.6, (i) => rect(x + .3 + i * 1.6, y + .15, 1.2, .5, "#fff", .05, ` stroke="#b9b2a2" stroke-width=".04"`))],
  noren: [4, .5, (x, y, w, h) => many(w / .95, (i) => rect(x + i * w / Math.floor(w / .95), y, w / Math.floor(w / .95) - .08, h, PAPER, .04, edge) + dot(x + (i + .5) * w / Math.floor(w / .95), y + h / 2, .12, RED))],
  bars: [6, .3, (x, y, w, h) => { const side = h > w; return rect(x, y, w, h, "#46505c") + many((side ? h : w) / .5, (i) => dot(side ? x + w / 2 : x + .25 + i * .5, side ? y + .25 + i * .5 : y + h / 2, .11, STEEL)); }],
  dice: [3.4, 2.2, (x, y, w, h) => solid(x, y, w, h, "#2f5a41", .2) + [[.35, .4], [.55, .58]].map(([a, b]) => rect(x + w * a!, y + h * b!, .36, .36, "#fff", .06, edge) + dot(x + w * a! + .18, y + h * b! + .18, .07, RED)).join("") + many(4, (i) => dot(x + w * (.18 + i * .2), y + h * .2, .13, i % 2 ? GOLD : PAPER, edge))],
  kanji: [4, 4, (x, y, w) => dot(x + w / 2, y + w / 2, w / 2, PAPER, ` stroke="${RED}" stroke-width=".2"`)],
  boat: [1.6, 4, (x, y, w, h) => path(`M${n(x + w / 2)} ${n(y)}Q${n(x + w * 1.1)} ${n(y + h * .35)} ${n(x + w * .85)} ${n(y + h)}H${n(x + w * .15)}Q${n(x - w * .1)} ${n(y + h * .35)} ${n(x + w / 2)} ${n(y)}z`, INK, .07, WOOD) + rect(x + w * .24, y + h * .4, w * .52, .3, PALE) + rect(x + w * .22, y + h * .68, w * .56, .3, PALE)],
};
function cushion(x: number, y: number, c = "#8a4a5c"): string { return rect(x - .4, y - .36, .86, .86, "#1c0f06", .15, ` opacity=".22"`) + rect(x - .43, y - .43, .86, .86, c, .18, ` stroke="${INK}" stroke-width=".05"`) + dot(x, y, .07, "#fff", ` opacity=".5"`); }
function seat(x: number, y: number, w: number, h: number, c: string): string { const side = h > w; return solid(x, y, w, h, c, .25) + many((side ? h : w) / 1.4 - .5, (i) => (side ? path(`M${n(x + .15)} ${n(y + (i + 1) * 1.4)}h${n(w - .3)}`, INK, .05, "none", ` opacity=".5"`) : path(`M${n(x + (i + 1) * 1.4)} ${n(y + .15)}v${n(h - .3)}`, INK, .05, "none", ` opacity=".5"`))); }
function grill(x: number, y: number): string { return dot(x, y, .5, "#3a342f", edge) + dot(x, y, .38, "#d9572b") + path(`M${n(x - .4)} ${n(y - .15)}h.8M${n(x - .4)} ${n(y + .15)}h.8`, "#3a342f", .06) + dot(x + .08, y, .16, "#b5654a"); }
function bird(x: number, y: number): string { return oval(x, y, .22, .32, "#7a5230", edge) + dot(x, y - .24, .13, "#e9dfc8") + path(`M${n(x)} ${n(y - .36)}v-.08`, GOLD, .08); }
function carpet(x: number, y: number, w: number, h: number, c: string): string { return rect(x, y, w, h, c, .1, ` stroke="${INK}" stroke-width=".05"`) + rect(x + .3, y + .3, w - .6, h - .6, "none", .05, ` stroke="${GOLD}" stroke-width=".09"`) + rect(x + .55, y + .55, w - 1.1, h - 1.1, "#fff", .05, ` opacity=".08"`); }

/** Floors and ground, as patterns in the plan's own units. */
const GROUND: Record<Ground, [size: [number, number], body: string]> = {
  boards: [[6, 2], rect(0, 0, 6, 2, "#c79561") + rect(0, 0, 6, 1, "#c08c58") + path("M0 0H6M0 1H6M2 0V1M5 1V2", "#8f6236", .06) + path("M.6 .4h1M3 .6h1.6M1.5 1.5h2", "#a87748", .04)],
  tatami: [[4, 4], rect(0, 0, 4, 4, "#c9c07f") + rect(0, 0, 4, 2, "#c2b976") + path("M0 0H4M0 2H4M2 2V4M0 0V2", "#5c6a3a", .14) + path("M.3 .7H3.7M.3 1.3H3.7M.6 2.3V3.7M1.3 2.3V3.7M2.6 2.3V3.7M3.3 2.3V3.7", "#aea560", .05)],
  stone: [[4, 3], rect(0, 0, 4, 3, "#aaa294") + rect(.1, .1, 1.9, 1.3, "#b4ac9e", .12) + rect(2.1, .1, 1.8, 1.3, "#a39b8c", .12) + rect(-.9, 1.6, 1.9, 1.3, "#a8a091", .12) + rect(1.1, 1.6, 1.9, 1.3, "#b8b0a2", .12) + rect(3.1, 1.6, 1.9, 1.3, "#a8a091", .12)],
  tiles: [[2, 2], rect(0, 0, 2, 2, "#dfe3dc") + rect(0, 0, 1, 1, "#d3d9d1") + rect(1, 1, 1, 1, "#d3d9d1") + path("M0 0H2M0 1H2M0 0V2M1 0V2", "#b5bdb4", .04)],
  earth: [[7, 5], rect(0, 0, 7, 5, "#d3b27a") + [[1, 1], [3.2, 3.6], [5.5, 1.8], [6.2, 4.2], [2.4, 2]].map(([a, b]) => oval(a!, b!, .18, .1, "#b18f58")).join("") + path("M4 .8h.6M.6 3.8h.7M4.6 2.9h.5", "#bd9b63", .07)],
  grass: [[6, 5], rect(0, 0, 6, 5, "#86a457") + [[.8, .9], [3, 2.2], [5, .8], [1.8, 3.9], [4.6, 3.8]].map(([a, b]) => path(`M${a} ${b}l-.12 -.4M${a} ${b}v-.5M${a} ${b}l.14 -.38`, "#5f7f3c", .07)).join("")],
  sand: [[8, 3], rect(0, 0, 8, 3, "#e3c48d") + path("M0 1q2 -.8 4 0t4 0M0 2.5q2 -.8 4 0t4 0", "#cda86a", .08)],
  water: [[8, 4], rect(0, 0, 8, 4, "#5d9fb4") + path("M0 1q1 -.5 2 0t2 0M4 3q1 -.5 2 0t2 0", "#a5d3da", .09)],
  rock: [[7, 6], rect(0, 0, 7, 6, "#7d7467") + path("M.5 1.5l1.6 -.6l1.2 .9M4 3.6l1.5 -.7l1 .8M1.2 4.8l1.4 .5", "#655d51", .12) + path("M.7 1.8l1.3 -.5M4.2 3.9l1.2 -.5", "#938a7c", .08)],
  roof: [[3, 2], rect(0, 0, 3, 2, "#b86a4b") + path("M0 0H3M0 1H3M1.5 0V1M0 1V2M3 1V2", "#8c4a33", .07)],
  concrete: [[6, 6], rect(0, 0, 6, 6, "#c4c4ba") + path("M0 0H6M0 0V6", "#a5a59b", .08) + oval(2, 3.4, .6, .3, "#b9b9ae") + oval(4.6, 1.5, .5, .25, "#b9b9ae")],
  snow: [[8, 6], rect(0, 0, 8, 6, "#e9eff2") + path("M1 2q1 -.4 2 0M5 4.6q1 -.4 2 0", "#cbd8df", .12)],
  cloud: [[10, 7], rect(0, 0, 10, 7, "#dce7f1") + [[2, 2, 2.1, .8], [7, 5, 2.4, .9], [6.5, 1.2, 1.3, .5]].map(([a, b, c, d]) => oval(a!, b!, c!, d!, "#f7fafc")).join("")],
  street: [[7, 5], rect(0, 0, 7, 5, "#dcc08c") + oval(1.2, 1.2, .3, .16, "#c5a570") + oval(4.8, 3.6, .35, .18, "#c5a570") + path("M2.6 3h.7M5.6 1.2h.6", "#c9aa75", .07)],
};

/** "chair 2 3 1 1 *4x2 3 2": a chair at 2,3 (its size is optional), in 4 columns and 2 rows, 3 and 2 apart. */
export function pieces(room: Pick<Room, "things">): Array<{ kind: string; x: number; y: number; w: number; h: number }> {
  return room.things.split(";").map((s) => s.trim()).filter(Boolean).flatMap((s) => {
    const [one, grid] = s.split("*");
    const [kind, ...at] = one!.trim().split(/\s+/);
    const [w0, h0] = THINGS[kind!] ?? (() => { throw new Error(`Nothing is called ${kind}`); })();
    const [x = 0, y = 0, w = w0, h = h0] = at.map(Number);
    const [, cols = "1", rows = "1", dx = "0", dy = "0"] = grid?.match(/^(\d+)x(\d+)\s+([\d.]+)\s*([\d.]*)/) ?? [];
    return Array.from({ length: +cols * +rows }, (_, i) => ({ kind: kind!, x: x + (i % +cols) * +dx, y: y + Math.floor(i / +cols) * +dy, w, h }));
  });
}

/** Openings: "18 10 h 3 gate". Where the middle is, along a level (h) or upright (v) wall, how wide, and what fills it. */
export interface Opening { x: number; y: number; flat: boolean; wide: number; what: "door" | "arch" | "gate" | "window" }
export const openings = (f: Pick<Floor, "doors">): Opening[] => f.doors.split(";").map((s) => s.trim()).filter(Boolean).map((s) => {
  const [x, y, way, wide, what = "door"] = s.split(/\s+/);
  return { x: +x!, y: +y!, flat: way === "h", wide: +(wide ?? 2), what: what as Opening["what"] };
});
function opening({ x, y, flat, wide, what }: Opening): string {
  const bar = (at: number, len: number, off: number, thick: number, c: string, more = "") => (flat ? rect(x + at, y + off, len, thick, c, 0, more) : rect(x + off, y + at, thick, len, c, 0, more));
  const a = -wide / 2;
  if (what === "window") return bar(a, wide, -.2, .4, "#bfe0e6", ` stroke="#5b6e72" stroke-width=".05"`) + many(wide / .9 - .3, (i) => bar(a + (i + 1) * wide / Math.round(wide / .9) - .03, .06, -.2, .4, "#5b6e72"));
  const gap = bar(a, wide, -.32, .64, "#d8b684");
  const jambs = bar(a - .12, .24, -.4, .8, INK) + bar(a + wide - .12, .24, -.4, .8, INK);
  if (what === "arch") return gap + jambs;
  if (what === "gate") return gap + bar(a + .1, wide / 2 - .15, -.16, .32, "#8c3a2c", ` stroke="${INK}" stroke-width=".05"`) + bar(a + wide / 2 + .05, wide / 2 - .15, -.16, .32, "#8c3a2c", ` stroke="${INK}" stroke-width=".05"`) + jambs;
  return gap + bar(a + .1, wide * .56, -.17, .17, PAPER, ` stroke="${INK}" stroke-width=".04"`) + bar(a + wide * .4, wide * .56, .02, .17, PAPER, ` stroke="${INK}" stroke-width=".04"`) + jambs;
}

/** In a round building, what's in the outer wall follows its curve; a long window becomes several short ones. */
function curved(o: Opening, f: Floor): string {
  const { x, y, w, h } = hull(f), cx = x + w / 2, cy = y + h / 2, u = (o.x - cx) / (w / 2), v = (o.y - cy) / (h / 2);
  if (!f.round || Math.hypot(u, v) < .86) return opening(o);
  const parts = o.what === "window" ? Math.max(1, Math.round(o.wide / 1.5)) : 1, mid = Math.atan2(v, u);
  return many(parts, (i) => {
    const pace = Math.hypot(w / 2 * Math.sin(mid), h / 2 * Math.cos(mid)), a = mid + (i - (parts - 1) / 2) * o.wide / parts / pace;
    const turn = Math.atan2(h / 2 * Math.cos(a), -w / 2 * Math.sin(a)) * 180 / Math.PI;
    return `<g transform="translate(${n(cx + w / 2 * Math.cos(a))} ${n(cy + h / 2 * Math.sin(a))}) rotate(${n(turn)})">${opening({ ...o, x: 0, y: 0, flat: true, wide: o.wide / parts - (parts > 1 ? .06 : 0) })}</g>`;
  });
}

const shape = (r: Room, more: string) => (r.round ? oval(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, "none", more).replace('fill="none"', "") : rect(r.x, r.y, r.w, r.h, "none", 0, more).replace('fill="none"', ""));
/** The outline a round building gives its rooms. */
export const hull = (f: Floor) => { const x = Math.min(...f.rooms.map((r) => r.x)), y = Math.min(...f.rooms.map((r) => r.y)); return { x, y, w: Math.max(...f.rooms.map((r) => r.x + r.w)) - x, h: Math.max(...f.rooms.map((r) => r.y + r.h)) - y }; };

/** One floor. Rooms are buttons; `here` is the one you're in, `on` the one tapped. */
export function drawFloor(f: Floor, rooms: Room[], here: string | null, on: string | null): string {
  const o = hull(f);
  const clip = f.round ? ` clip-path="url(#nlw-hull)"` : "";
  const used = [...new Set([f.out, ...rooms.map((r) => r.floor)])];
  const defs = used.map((g) => `<pattern id="nlw-g-${g}" patternUnits="userSpaceOnUse" width="${GROUND[g][0][0]}" height="${GROUND[g][0][1]}">${GROUND[g][1]}</pattern>`).join("")
    + (f.round ? `<clipPath id="nlw-hull">${oval(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, "#000")}</clipPath>` : "");
  const wall = (r: Room) => (r.open ? "" : shape(r, ` fill="none" stroke="${INK}" stroke-width=".56"`) + shape(r, ` fill="none" stroke="#ecdcb8" stroke-width=".26"`));
  const body = rooms.map((r) => shape(r, ` fill="url(#nlw-g-${r.floor})"`)
    + (r.open ? "" : r.round ? "" : rect(r.x, r.y, r.w, .75, "#1c0f06", 0, ` opacity=".2"`) + rect(r.x, r.y, .5, r.h, "#1c0f06", 0, ` opacity=".12"`))
    + (r.over ? wall(r) : "")
    + pieces(r).map((t) => THINGS[t.kind]![2](r.x + t.x, r.y + t.y, t.w, t.h)).join("")
    + (r.sign ? sign(r.x + r.sign[0], r.y + r.sign[1], r.sign[2], r.sign[3]) : "")).join("");
  const ringed = f.round ? [[.9, INK], [.5, "#ecdcb8"]].map(([w, c]) => oval(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, "none", ` stroke="${c}" stroke-width="${w}"`)).join("") : "";
  const cast = f.round ? oval(o.x + o.w / 2 + .5, o.y + o.h / 2 + .8, o.w / 2 + .3, o.h / 2 + .3, "#1c0f06", ` opacity=".25"`) : rooms.filter((r) => !r.open && !r.over).map((r) => (r.round ? oval(r.x + r.w / 2 + .5, r.y + r.h / 2 + .8, r.w / 2 + .3, r.h / 2 + .3, "#1c0f06", ` opacity=".25"`) : rect(r.x + .3, r.y + .6, r.w + .5, r.h + .5, "#1c0f06", .2, ` opacity=".25"`))).join("");
  const spot = (r: Room) => {
    const [x, y] = [r.x + (r.tag?.[0] ?? r.w / 2), r.y + (r.tag?.[1] ?? r.h / 2)];
    return `<g class="room${r.name === here ? " here" : ""}${r.name === on ? " on" : ""}" data-room="${esc(r.name)}" data-w="${r.w}" data-x="${n(x)}" data-y="${n(y)}" role="button" tabindex="0" aria-label="${esc(r.name)}"><g${r.over || r.round ? "" : clip}>${shape(r, ` class="hit"`)}</g><g transform="translate(${n(x)} ${n(y)})"><g class="s"><text text-anchor="middle"></text></g></g></g>`;
  };
  return `<defs>${defs}</defs><g class="fine">${rect(-20, -20, f.w + 40, f.h + 40, `url(#nlw-g-${f.out})`)}${cast}<g${clip}>${body}${rooms.filter((r) => !r.over).map(wall).join("")}</g>${ringed}${openings(f).map((o) => curved(o, f)).join("")}</g>${rooms.map(spot).join("")}`;
}

/** Room names keep their size on screen, so they wrap to the width their room has at this zoom. */
export function nameRooms(svg: SVGSVGElement, unit: number): void {
  for (const g of svg.querySelectorAll<SVGGElement>(".room")) {
    const room = Number(g.dataset.w) / unit / 6.5, lines: string[] = [];
    for (const word of g.dataset.room!.split(" ")) {
      const last = lines.at(-1);
      if (last !== undefined && `${last} ${word}`.length <= room) lines[lines.length - 1] = `${last} ${word}`; else lines.push(word);
    }
    const pin = g.classList.contains("here") ? 8 : 0;
    g.querySelector("text")!.innerHTML = lines.map((l, i) => `<tspan x="0" y="${4 + pin + (i - (lines.length - 1) / 2) * 13}">${esc(l)}</tspan>`).join("");
  }
}
