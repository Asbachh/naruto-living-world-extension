import type { Atlas, Face } from "../shared/atlas";
import { PLACES, type Layer } from "../shared/places";
import { fill, INK, ink, inked, line, many, n, outline, oval, pick } from "./detail";

/**
 * What this story has built and broken, drawn over the paintings: they show an
 * ordinary day of Part I. Everything here is the same each time it's drawn.
 */
type Pt = [number, number];
const C: Pt = [743, 701];
const shut = (pts: Pt[]) => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;
const open = (pts: Pt[]) => shut(pts).slice(0, -1);
/** From -1 to 1, always the same for the same two numbers. */
const wob = (a: number, b: number) => pick(a, b) * 2 - 1;

/* ---------- Konohagakure ---------- */

let wall: Pt[] | null = null;
/** Closed along the foot of the rock, where there is no wall. */
const WALL = () => (wall ??= [...outline("konoha", "wall").split("M")[1]!.replace("Z", "").split("L").map((p) => p.split(" ").map(Number) as Pt), ...([[863, 194], [780, 190], [720, 188], [668, 200], [610, 226], [545, 238], [500, 244]] as Pt[])]);
/** The rock stands in front of the village's north side. */
const CLIFF = "M330 0L352 90L420 176L470 226L500 252L560 250L610 240L668 214L720 200L780 200L838 206L880 204L960 214L1030 150L1120 92L1240 0Z";
const BELOW = `<clipPath id="nlw-below"><path clip-rule="evenodd" d="M-60 -60H1470V1400H-60Z${CLIFF}"/></clipPath>`;
/** The wall's outline drawn in or out, with a broken edge. */
function rim(k: number, rough: number, seed: number): Pt[] {
  const w = WALL();
  return w.flatMap((p, i) => many(3, (j): Pt => {
    const q = w[(i + 1) % w.length]!, t = j / 3, u = p[0] + (q[0] - p[0]) * t - C[0], v = p[1] + (q[1] - p[1]) * t - C[1], by = k + wob(i * 3 + j, seed) * rough;
    return [C[0] + u * by, C[1] + v * by];
  }));
}
/** How far the wall is from the middle in a direction. */
function reach(a: number): number {
  let best = 480, off = 9;
  for (const [x, y] of WALL()) { const d = Math.abs(Math.atan2(Math.sin(Math.atan2(y - C[1], x - C[0]) - a), Math.cos(Math.atan2(y - C[1], x - C[0]) - a))); if (d < off) { off = d; best = Math.hypot(x - C[0], y - C[1]); } }
  return best;
}
const spot = (a: number, k: number): Pt => { const r = reach(a) * k; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; };
/** Whether the rock is there, so nothing else can be. */
const onRock = ([x, y]: Pt) => y < 262 && x > 400 && x < 1010 || y < 215;

const ROOFS = ["#bc5c3a", "#ca7042", "#96624a", "#70846a", "#667e94", "#cec4ac", "#a87c5c"], TIMBER = ["#d8ab68", "#cc9858", "#e0ba80", "#be8450"];
function rubble(count: number, from: number, to: number, seed: number): string {
  return many(count, (i) => {
    const p = spot(pick(i, seed) * Math.PI * 2, from + (to - from) * Math.sqrt(pick(seed, i))), s = 3 + pick(i, seed, 2) * 7, a = pick(i, seed, 3) * 180, kind = pick(i, seed, 4);
    if (onRock(p)) return "";
    const at = ` transform="translate(${n(p[0])} ${n(p[1])}) rotate(${n(a)})"`;
    if (kind < .42) return fill(`M${n(-s)} ${n(-s * .5)}L${n(s * .3)} ${n(-s * .6)}L${n(s * .9)} ${n(s * .1)}L${n(s * .2)} ${n(s * .55)}L${n(-s * .8)} ${n(s * .4)}Z`, ROOFS[Math.floor(pick(i, seed, 5) * ROOFS.length)]!, at + inked(.6));
    if (kind < .72) return line(`M${n(-s)} 0H${n(s)}M${n(-s * .4)} ${n(-s * .5)}L${n(s * .5)} ${n(s * .6)}`, "#6b4a2e", 1.7, at);
    return fill(`M${n(-s * .5)} ${n(s * .3)}L${n(-s * .2)} ${n(-s * .4)}L${n(s * .5)} ${n(-s * .2)}L${n(s * .4)} ${n(s * .4)}Z`, "#a79c8a", at + inked(.5));
  }).join("");
}
const tent = ([x, y]: Pt, s: number) => `${oval(x + 1.5, y + 1, s * 1.1, s * .3, "#2c3a1c", ` opacity=".35"`)}${fill(`M${n(x - s)} ${n(y)}L${n(x)} ${n(y - s * 1.15)}L${n(x + s)} ${n(y)}Z`, "#efe6d0", inked(.7))}${fill(`M${n(x)} ${n(y - s * 1.15)}L${n(x + s)} ${n(y)}H${n(x + s * .25)}Z`, "#c9bc9e")}${fill(`M${n(x - s * .28)} ${n(y)}L${n(x)} ${n(y - s * .7)}L${n(x + s * .25)} ${n(y)}Z`, "#5a4632")}`;
/** The camp on the open strip outside the wall, away from the roads. */
const camp = (count: number) => many(count, (i) => {
  const a = .12 + (i / count) * (Math.PI - .24) + wob(i, 5) * .03, p = spot(a, 1.075 + (i % 3) * .022);
  return Math.abs(p[0] - 749) < 22 || Math.abs(p[1] - 705) < 18 ? "" : tent(p, 6.5 + pick(i, 6) * 2.5);
}).join("");

const PIT = `<radialGradient id="nlw-pit" gradientUnits="userSpaceOnUse" cx="743" cy="701" r="500"><stop offset="0" stop-color="#5d452f"/><stop offset=".3" stop-color="#7a5c3c"/><stop offset=".68" stop-color="#a08152"/><stop offset=".93" stop-color="#c0a06c"/><stop offset="1" stop-color="#a98b5e"/></radialGradient>`;
/** One bowl from wall to wall, with everything that stood in it thrown to its edge. */
function crater(): string {
  const ring = (k: number, seed: number) => line(shut(rim(k, .012, seed)), "#4c3520", 1.2, ` opacity=".38"`) + line(shut(rim(k - .012, .012, seed)), "#e0c590", 1, ` opacity=".3"`);
  return `${fill(shut(rim(1.045, .014, 1)), "#8d6f47", inked(1.4))}${fill(shut(rim(.965, .01, 2)), "url(#nlw-pit)", inked(1.1))}${[.83, .67, .5, .33, .17].map((k, i) => ring(k, 3 + i)).join("")}`
    + line(many(54, (i) => { const a = (i / 54) * Math.PI * 2 + wob(i, 8) * .05; return open([spot(a, .2 + pick(i, 9) * .3), spot(a + wob(i, 10) * .03, .62), spot(a, .8 + pick(i, 11) * .14)]); }).join(""), "#4c3520", 1, ` opacity=".28"`)
    + line(outline("konoha", "river"), "#5a4429", 7.5, ` opacity=".7"`) + line(outline("konoha", "river"), "#6f9d9f", 5)
    + fill("M560 846L588 826L640 818L700 826L722 842L690 858L628 866L580 862Z", "#5f929b", inked(1)) + line("M600 842H650M636 852H694", "#b9d8da", .8, ` opacity=".6"`)
    + rubble(230, .12, .9, 21) + rubble(430, .86, 1.04, 22) + camp(46);
}
/** Fresh timber around what is left of the crater. */
function rebuilding(): string {
  const streets = [[[727, 262], [735, 420], [743, 701], [748, 950], [750, 1180]], [[246, 703], [743, 703], [1246, 703]]] as Pt[][];
  const homes = many(9, (r) => {
    const k = .47 + r * .055, count = Math.round(reach(0) * k * Math.PI * 2 / 25);
    return many(count, (i) => {
      const a = (i / count) * Math.PI * 2 + r * .13, p = spot(a, k), w = 12 + pick(i, r) * 6, h = 9 + pick(r, i) * 3, turn = n(a * 180 / Math.PI + 90), put = `transform="translate(${n(p[0])} ${n(p[1])}) rotate(${turn})"`, kind = pick(i, r, 7);
      if (onRock(p) || Math.abs(p[0] - 743) < 15 || Math.abs(p[1] - 703) < 14 || kind > .78) return "";
      if (kind > .6) return `<g ${put}>${fill(`M${n(-w / 2)} ${n(-h / 2)}h${n(w)}v${n(h)}h${n(-w)}Z`, "#b9965f", inked(.5))}${line(`${many(4, (j) => `M${n(-w / 2 + w * j / 3)} ${n(-h / 2)}v${n(h)}`).join("")}M${n(-w / 2)} 0h${n(w)}M${n(-w / 2)} ${n(-h / 2)}h${n(w)}M${n(-w / 2)} ${n(h / 2)}h${n(w)}`, "#6b4422", 1.1)}</g>`;
      const c = TIMBER[Math.floor(pick(i, r, 8) * TIMBER.length)]!;
      return `<g ${put}>${fill(`M${n(-w / 2)} ${n(-h / 2)}h${n(w)}v${n(h)}h${n(-w)}Z`, c, inked(.8))}${fill(`M${n(-w / 2 + .4)} 0h${n(w - .8)}v${n(h / 2 - .4)}h${n(.8 - w)}Z`, "#8a5c30", ` opacity=".42"`)}${line(`M${n(-w / 2)} 0h${n(w)}`, "#f4dcae", .9)}</g>`;
    }).join("");
  }).join("");
  const wood = many(16, (i) => { const [x, y] = spot(i * .41 + .3, .42 + pick(i, 12) * .05); return onRock([x, y]) ? "" : line(many(4, (j) => `M${n(x - 9)} ${n(y + j * 2.6)}h18`).join(""), "#7a4f28", 3) + line(many(4, (j) => `M${n(x - 9)} ${n(y + j * 2.6)}h18`).join(""), "#dba862", 2); }).join("");
  const river = outline("konoha", "river");
  return `${fill(shut(rim(.972, .003, 1)), "#cbab76")}${streets.map((s) => line(open(s), "#e4cb98", 14)).join("")}${homes}${line(river, "#5c4a2a", 15.5)}${line(river, "#5aa3b6", 13)}`
    + `${fill(shut(rim(.36, .02, 2)), "#8d6f47", inked(1))}${fill(shut(rim(.33, .016, 3)), "url(#nlw-pit)", inked(1))}${line(shut(rim(.2, .02, 5)), "#4c3520", 1, ` opacity=".4"`)}${rubble(110, .04, .36, 23)}${wood}${camp(18)}`;
}
/** After an attack: the wall broken through in places, roofs gone, smoke still rising. */
function hurt(): string {
  const breach = (a: number, seed: number) => { const [x, y] = spot(a, 1); return `<g transform="translate(${n(x)} ${n(y)})">${fill("M-26 -20L-6 -30L18 -24L30 -4L22 22L-4 30L-28 16Z", "#a78a58")}${many(16, (i) => fill(`M${n(wob(i, seed) * 26)} ${n(wob(seed, i) * 24)}l7 -2l3 5l-6 4z`, i % 3 ? "#8a5f38" : "#6b4a2e", inked(.6))).join("")}${line("M-30 -8L-14 6M12 -26L20 -8M-4 22L16 12", "#5a3c22", 3)}</g>`; };
  const burnt = many(22, (i) => {
    const p = spot(pick(i, 31) * Math.PI * 2, .3 + pick(31, i) * .62), s = 13 + pick(i, 32) * 12;
    if (onRock(p)) return "";
    const [x, y] = p;
    return oval(x, y, s, s * .72, "#3a2a1c", ` opacity=".62"`) + many(6, (j) => fill(`M${n(x + wob(i, j) * s * .8)} ${n(y + wob(j, i + 40) * s * .5)}l5 -1.6l2.4 3.4l-5 2.6z`, j % 2 ? "#6b4a2e" : "#8f4a34", inked(.5))).join("")
      + (i % 3 ? "" : line(`M${n(x)} ${n(y - 3)}q-7 -11 1 -20t0 -21`, "#e8e2d4", 5, ` opacity=".5"`) + line(`M${n(x + 3)} ${n(y - 5)}q7 -10 0 -20`, "#cfc8ba", 3, ` opacity=".45"`));
  }).join("");
  return breach(-.32, 33) + breach(2.72, 34) + breach(.9, 35) + burnt;
}
/** The village of the epilogue: high buildings behind the rock and among the roofs. */
function modern(): string {
  const tower = (x: number, y: number, w: number, h: number, c: string) => {
    const side = w * .32, rows = Math.floor(h / 7);
    return oval(x + w * .7, y + 2, w * .8, 4, "#1c2414", ` opacity=".35"`) + fill(`M${n(x)} ${n(y)}v${n(-h)}h${n(w)}v${n(h)}Z`, c, inked(.8)) + fill(`M${n(x + w)} ${n(y)}v${n(-h)}l${n(side)} ${n(-side * .6)}v${n(h)}Z`, ink([90, 100, 112]), inked(.8)) + fill(`M${n(x)} ${n(y - h)}l${n(side)} ${n(-side * .6)}h${n(w)}l${n(-side)} ${n(side * .6)}Z`, "#d8dcdc", inked(.8))
      + line(many(rows, (i) => `M${n(x + 2)} ${n(y - 5 - i * 7)}h${n(w - 4)}`).join(""), "#5f7f94", 2.6, ` stroke-dasharray="3 1.6" stroke-linecap="butt"`);
  };
  const LIGHT = ["#c6ccce", "#b7c1c6", "#d2cdc0", "#a9b6be"];
  const top = many(17, (i) => ({ x: 400 + i * 43 + wob(i, 51) * 9, y: 72 + pick(i, 52) * 22 - (i > 13 ? 26 : 0), w: 18 + pick(i, 53) * 9, h: 34 + pick(i, 54) * 48 }));
  const town = many(26, (i) => { const [x, y] = spot(i * 2.399, .2 + (i / 26) * .62); return { x: x - 9, y, w: 15 + pick(i, 55) * 7, h: 26 + pick(i, 56) * 34 }; }).filter((t) => !onRock([t.x, t.y - t.h]));
  return [...top, ...town].sort((a, b) => a.y - b.y).map((t, i) => tower(t.x, t.y, t.w, t.h, LIGHT[i % 4]!)).join("");
}

/* ---------- the Hokage Rock ---------- */

const PAINTED: Face[] = ["first", "second", "third", "fourth"];
const HAIR: Partial<Record<Face, string>> = {
  tsunade: "M-22 -8L-18 -28L-4 -35L4 -35L18 -28L22 -8L30 14L26 34L18 26L19 -6L6 -26L0 -30L-6 -26L-19 -6L-18 26L-26 34L-30 14Z",
  jiraiya: "M-25 34L-36 10L-27 0L-37 -18L-22 -22L-18 -40L-4 -30L8 -44L15 -27L32 -28L25 -8L37 4L27 12L33 34L20 28L20 -10L-20 -10L-20 28Z",
  kakashi: "M-23 4L-31 -10L-24 -16L-26 -34L-10 -30L4 -48L10 -34L28 -42L24 -20L33 -10L23 4L20 -12L-20 -12Z",
  naruto: "M-23 6L-35 -4L-25 -12L-32 -28L-15 -26L-10 -42L2 -30L15 -42L17 -25L32 -28L25 -11L35 -2L23 7L20 -10L-20 -10Z",
};
/** One more face beside the painted ones, in the same stone. */
function carve(who: Face, x: number, y: number): string {
  const dark = "#705030", l = (d: string, w = 1.3) => line(d, dark, w), stone = "#ceac78";
  const own = who === "kakashi" ? fill("M-19 6L0 2L19 6L18 16L10 31L0 36L-10 31L-18 16Z", "#b08e5c", ` stroke="${dark}" stroke-width=".8"`) + l("M-20 -13L20 -7", 4) : who === "naruto" ? l("M-17 9l9 2M-17 14l9 1M-16 19l8 0M17 9l-9 2M17 14l-9 1M16 19l-8 0", 1.1) : who === "jiraiya" ? l("M-12 7l-2 14M12 7l2 14", 1.8) : oval(0, -14, 2.2, 3, dark);
  return `<g transform="translate(${x} ${y})">${oval(2, 8, 27, 36, dark, ` opacity=".45"`)}${fill("M-19 -12L-10 -21L10 -21L19 -12L19 14L10 31L0 36L-10 31L-19 14Z", stone, ` stroke="${dark}" stroke-width="1"`)}${fill("M-18 -11L-9 -20L0 -20L-3 8L-6 28L-10 30L-18 13Z", "#eace9c", ` opacity=".6"`)}${fill(HAIR[who]!, "#a58860", ` stroke="${dark}" stroke-width="1"`)}`
    + `${l("M-15 -5L-4 -2M15 -5L4 -2", 2.2)}${oval(-9, 2.5, 4, 2.4, dark)}${oval(9, 2.5, 4, 2.4, dark)}${who === "kakashi" ? "" : l("M1 0L4 13L-2 14", 1.4) + l("M-7 22L0 21L7 22", 1.8)}${own}</g>`;
}
const ROCK = `<radialGradient id="nlw-rock"><stop offset=".7" stop-color="#b8945f"/><stop offset="1" stop-color="#b8945f" stop-opacity="0"/></radialGradient>`;
function rock(faces: Face[], cracked: boolean): string {
  const bare = PAINTED.map((f, k) => (faces.includes(f) ? "" : `<g transform="translate(${626 + k * 66} 150)">${oval(0, 0, 45, 60, "url(#nlw-rock)")}${line(many(13, (i) => `M${n(wob(i, k + 60) * 32)} ${n(wob(k + 60, i) * 42)}l${n(wob(i, 61) * 3)} ${n(12 + pick(i, 62) * 18)}`).join(""), "#8a6a40", 1.1, ` opacity=".6"`)}</g>`)).join("");
  const SPOT: Pt[] = [[890, 150], [956, 144], [1018, 106]];
  return bare + faces.filter((f) => HAIR[f]).map((f, i) => carve(f, ...SPOT[i]!)).join("") + (cracked ? line("M764 108l-4 16l7 11l-5 14l6 12l-3 20", "#3c2816", 2.2) + line("M767 135l9 6M762 149l-9 5", "#3c2816", 1.3) : "");
}

/* ---------- the world ---------- */

/** Open water where the painting has the bridge, with the two shores drawn again. */
const SEA = fill("M919.6 783.4L923.4 784.4L922.6 791.6L917.6 791Z", "#a3ac66") + fill("M898.6 776.6L920.8 783.2L918.4 792L898.4 787.6L895.8 782Z", "#82b3b0") + line("M906.6 778.8V790.4M914.2 781.4L914.6 791.4M900.6 779L902 788.4", "#a4cfcc", .7, ` opacity=".55"`)
  + line("M899.6 776.4L895.8 780.6L896.6 785.6L898.3 787.8V791", "#1f1a12", 1.5) + line("M922.4 782.6L920.4 784.6L918.6 788.6L918.2 793.4", "#1f1a12", 1.5);
/** From the island's shore to a little past the middle, then piers waiting for a deck. */
const HALF = `${many(3, (i) => fill(`M${n(903 + i * 2.6 - .7)} ${n(781.8 + i * .75)}h1.6v3h-1.6z`, "#a9a596", inked(.4))).join("")}${line("M921 787L910.4 783.9", INK, 5.4)}${line("M921 787L910.8 784", "#d4d0c2", 3.4)}${line(many(4, (i) => `M${n(912.6 + i * 2.3)} ${n(782.8 + i * .67)}l-.8 2.8`).join(""), "#8c867a", .6)}${line("M911 784.2l-2.4 -5.4l5 -1", "#7a5230", 1)}`;
/** A place brought low, seen from very far up: a bowl of bare earth, or a few broken walls. */
function low(x: number, y: number, r: number, pit: boolean, colours = ROOFS): string {
  const ring = (k: number, seed: number): string => shut(many(14, (i): Pt => { const a = (i / 14) * Math.PI * 2, d = r * k * (1 + wob(i, seed) * .1); return [x + d * Math.cos(a), y + d * .72 * Math.sin(a)]; }));
  const bits = many(pit ? 16 : 9, (i) => { const a = i * 2.4, d = r * (pit ? .95 : .3 + pick(i, 71) * .6); return fill(`M${n(x + d * Math.cos(a) - 1.4)} ${n(y + d * .72 * Math.sin(a) + 1)}l.6 -2.6l1.7 .5l.5 2.1z`, colours[i % colours.length]!, inked(.35)); }).join("");
  return pit ? fill(ring(1, 72), "#a98a5a", inked(.8)) + fill(ring(.76, 73), "#86673f", inked(.4)) + fill(ring(.42, 74), "#634930") + bits : fill(ring(1, 75), "#b3a27c", ` opacity=".8"`) + bits;
}
function world(a: Atlas): string {
  const out: string[] = [], bridge = a.places["Great Naruto Bridge"];
  if (bridge?.hidden || bridge?.look === "building" || bridge?.look === "ruin") out.push(SEA + (bridge.hidden ? "" : HALF));
  for (const p of PLACES.world) {
    const now = a.places[p.name], pit = p.name === "Konohagakure" && a.places["Konoha Hospital"]?.look !== undefined;
    if (now?.hidden || !now?.look || p.name === "Great Naruto Bridge" || p.kind === "great" || p.kind === "land") continue;
    if (/Valley of|Bridge/.test(p.name)) { if (now.look === "ruin") out.push(/Bridge/.test(p.name) ? line(`M${p.x - 9} ${p.y - 1}l5 1.4M${p.x + 9} ${p.y - 1}l-4.4 1.8`, INK, 4.6) + line(`M${p.x - 9} ${p.y - 1}l5 1.4M${p.x + 9} ${p.y - 1}l-4.4 1.8`, "#c4603e", 3) : low(p.x, p.y - 4, 7, false, ["#a8a092", "#8c8578", "#bdb5a5"])); continue; }
    if (now.look === "ruin") out.push(low(p.x, p.y - 3, pit ? 15 : p.kind === "hidden" ? 11 : 8, pit || now.day !== undefined));
    if (now.look === "rebuilding") out.push(low(p.x, p.y - 3, 14, true) + many(7, (i) => { const a = i * .9 + .3; return fill(`M${n(p.x + 12 * Math.cos(a) - 2)} ${n(p.y - 3 + 8.6 * Math.sin(a) + 1)}v-2.6l2 -1.7l2 1.7v2.6z`, TIMBER[i % 4]!, inked(.4)); }).join(""));
    if (now.look === "hurt") out.push(line(`M${p.x - 5} ${p.y - 7}q-4 -5 0 -9t0 -8M${p.x + 5} ${p.y - 6}q-3 -5 1 -9`, "#5a5048", 2.4, ` opacity=".55"`) + line(`M${p.x - 5} ${p.y - 7}q-4 -5 0 -9t0 -8`, "#e6dfd0", 1.1, ` opacity=".7"`));
  }
  return out.join("");
}

/* ---------- all of it ---------- */

/** What the drawing depends on. */
export const stateOf = (a: Atlas): string => `${a.age}|${a.faces.join()}|${Object.keys(a.places).sort().map((k) => `${k}:${a.places[k]!.hidden ? "-" : a.places[k]!.look ?? ""}`).join()}`;
let last = { key: "", art: "" };
export function changesOn(layer: Layer, a: Atlas): string {
  const key = `${layer}|${stateOf(a)}`;
  if (last.key === key) return last.art;
  let art = "";
  if (layer === "world") art = world(a);
  if (layer === "konoha") {
    const look = a.places.Konohagakure?.look, faces = rock(a.faces, look === "hurt" && !a.age);
    const ground = look === "ruin" ? crater() : look === "rebuilding" ? rebuilding() : look === "hurt" ? hurt() : "";
    art = `<defs>${BELOW}${PIT}${ROCK}</defs>${ground ? `<g clip-path="url(#nlw-below)">${ground}</g>` : ""}${look === "new" ? modern() : ""}${faces}`;
  }
  last = { key, art };
  return art;
}

/** What the close-up can leave out, since the ground it stood on is gone. */
export function buried(layer: Layer, a: Atlas): ((x: number, y: number) => boolean) | null {
  const look = a.places.Konohagakure?.look;
  if (layer !== "konoha" || (look !== "ruin" && look !== "rebuilding")) return null;
  return (x, y) => !onRock([x, y]) && Math.hypot(x - C[0], y - C[1]) < reach(Math.atan2(y - C[1], x - C[0])) * .95;
}
