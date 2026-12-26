import type { Atlas, Face, Look } from "../shared/atlas";
import { PLACES, VILLAGE, type Layer } from "../shared/places";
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
/** One piece of what stood here: roof, beam or stone. */
function shard(p: Pt, i: number, seed: number, colours = ROOFS): string {
  const s = 3 + pick(i, seed, 2) * 7, a = pick(i, seed, 3) * 180, kind = pick(i, seed, 4), at = ` transform="translate(${n(p[0])} ${n(p[1])}) rotate(${n(a)})"`;
  if (kind < .42) return fill(`M${n(-s)} ${n(-s * .5)}L${n(s * .3)} ${n(-s * .6)}L${n(s * .9)} ${n(s * .1)}L${n(s * .2)} ${n(s * .55)}L${n(-s * .8)} ${n(s * .4)}Z`, colours[Math.floor(pick(i, seed, 5) * colours.length)]!, at + inked(.6));
  if (kind < .72) return line(`M${n(-s)} 0H${n(s)}M${n(-s * .4)} ${n(-s * .5)}L${n(s * .5)} ${n(s * .6)}`, "#6b4a2e", 1.7, at);
  return fill(`M${n(-s * .5)} ${n(s * .3)}L${n(-s * .2)} ${n(-s * .4)}L${n(s * .5)} ${n(-s * .2)}L${n(s * .4)} ${n(s * .4)}Z`, "#a79c8a", at + inked(.5));
}
function rubble(count: number, from: number, to: number, seed: number): string {
  return many(count, (i) => { const p = spot(pick(i, seed) * Math.PI * 2, from + (to - from) * Math.sqrt(pick(seed, i))); return onRock(p) ? "" : shard(p, i, seed); }).join("");
}
/** A burnt patch with broken roofs in it, and smoke from some. */
const burnt = ([x, y]: Pt, i: number, s: number, smoke: boolean) => oval(x, y, s, s * .72, "#3a2a1c", ` opacity=".62"`) + many(6, (j) => fill(`M${n(x + wob(i, j) * s * .8)} ${n(y + wob(j, i + 40) * s * .5)}l5 -1.6l2.4 3.4l-5 2.6z`, j % 2 ? "#6b4a2e" : "#8f4a34", inked(.5))).join("")
  + (smoke ? line(`M${n(x)} ${n(y - 3)}q-7 -11 1 -20t0 -21`, "#e8e2d4", 5, ` opacity=".5"`) + line(`M${n(x + 3)} ${n(y - 5)}q7 -10 0 -20`, "#cfc8ba", 3, ` opacity=".45"`) : "");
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
  const fires = many(22, (i) => { const p = spot(pick(i, 31) * Math.PI * 2, .3 + pick(31, i) * .62); return onRock(p) ? "" : burnt(p, i, 13 + pick(i, 32) * 12, i % 3 === 0); }).join("");
  return breach(-.32, 33) + breach(2.72, 34) + breach(.9, 35) + fires;
}
/** Where the One-Tail came in: the east side under sand. */
function sanded(): string {
  const edge = (k: number, seed: number) => many(23, (i) => spot(-.62 + i * .06, k + wob(i, seed) * .035)), tongue = (k: number, seed: number) => many(23, (i) => spot(-.62 + i * .06, Math.min(1.12, k + Math.abs(i / 11 - 1) ** 2.4 * .62) + wob(i, seed) * .035)), lobe = (k: number, seed: number) => shut([...edge(1.12, seed), ...tongue(k, seed + 1).reverse()]);
  return fill(lobe(.46, 81), "#d9b777", inked(1)) + fill(lobe(.6, 83), "#e6c98d") + many(6, (r) => line(open(edge(.64 + r * .08, 85 + r).slice(5 - r > 0 ? 5 - r : 0, 18 + r)), "#b08a4e", 1.6, ` opacity=".6"`)).join("")
    + many(120, (i) => { const a = -.56 + pick(i, 91) * 1.18, k = .5 + Math.abs(a / .62) ** 2.4 * .5; return shard(spot(a, k + pick(91, i) * (1.08 - k)), i, 92); }).join("");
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

/* ---------- the other great villages ---------- */

/** The ground each is built on, as ovals. Kumogakure's is many. */
const GROUND: Record<Exclude<Layer, "world" | "konoha">, Array<[x: number, y: number, rx: number, ry: number]>> = {
  suna: [[735, 578, 512, 452]], kiri: [[758, 655, 492, 448]], iwa: [[690, 672, 470, 400]],
  kumo: [[478, 252, 92, 62], [705, 285, 92, 72], [933, 252, 88, 62], [490, 462, 118, 84], [707, 548, 124, 92], [950, 455, 108, 84], [292, 576, 88, 62], [478, 700, 118, 86], [950, 704, 124, 88], [1150, 576, 86, 66], [331, 858, 92, 68], [716, 828, 118, 82], [1136, 845, 86, 66], [560, 975, 90, 62], [898, 998, 92, 66]],
};
type Other = keyof typeof GROUND;
function patch(layer: Other, i: number, seed: number, to = .94): Pt {
  const all = GROUND[layer], [x, y, rx, ry] = all[i % all.length]!, a = pick(i, seed) * Math.PI * 2, r = Math.sqrt(pick(seed, i)) * to;
  return [x + rx * r * Math.cos(a), y + ry * r * Math.sin(a)];
}
const SANDY = ["#d8b27c", "#c79a62", "#e2c493", "#b9885a", "#a9714a"];
/** Where the streets ran. */
const streets = (layer: Other, c: string, w: number): string => GROUND[layer].map(([x, y, rx, ry]) => (rx < 200 ? line(`M${n(x - rx * .8)} ${y}h${n(rx * 1.6)}M${x} ${n(y - ry * .8)}v${n(ry * 1.6)}`, c, w * .5) : [.3, .56, .8].map((k) => `<ellipse cx="${x}" cy="${y}" rx="${n(rx * k)}" ry="${n(ry * k)}" fill="none" stroke="${c}" stroke-width="${w}"/>`).join("") + line(many(8, (i) => { const a = i * Math.PI / 4 + .2, p = (k: number): string => `${n(x + rx * k * Math.cos(a))} ${n(y + ry * k * Math.sin(a))}`; return `M${p(.12)}L${p(.94)}`; }).join(""), c, w))).join("");
function beaten(layer: Other, look: "hurt" | "ruin" | "rebuilding"): string {
  const colours = layer === "suna" || layer === "iwa" ? SANDY : ROOFS;
  if (look === "hurt") return many(24, (i) => burnt(patch(layer, i, 101), i, 13 + pick(i, 102) * 13, i % 3 === 0)).join("");
  const bare = GROUND[layer].map(([x, y, rx, ry], k) => fill(shut(many(30, (i): Pt => { const a = (i / 30) * Math.PI * 2, r = .97 + wob(i, 103 + k) * .045; return [x + rx * r * Math.cos(a), y + ry * r * Math.sin(a)]; })), look === "ruin" ? "#7d6548" : "#bfa273", inked(1))).join("");
  if (look === "ruin") return bare + streets(layer, "#8f7857", 11) + many(900, (i) => shard(patch(layer, i, 104), i, 105, colours)).join("") + many(22, (i) => burnt(patch(layer, i, 106), i, 16 + pick(i, 107) * 16, i % 4 === 0)).join("");
  return bare + streets(layer, "#e2cb9c", 13) + many(150, (i) => shard(patch(layer, i, 108), i, 109, colours)).join("") + many(420, (i) => {
    const [x, y] = patch(layer, i, 110), w = 13 + pick(i, 111) * 8, h = w * .62;
    return pick(i, 112) > .4 ? fill(`M${n(x - w / 2)} ${n(y)}v${n(-h)}l${n(w / 2)} ${n(-h * .55)}l${n(w / 2)} ${n(h * .55)}v${n(h)}z`, TIMBER[i % 4]!, inked(.7)) : line(`M${n(x - w / 2)} ${n(y)}v${n(-h)}h${n(w)}v${n(h)}M${n(x)} ${n(y)}v${n(-h)}M${n(x - w / 2)} ${n(y - h)}l${n(w / 2)} ${n(-h * .5)}l${n(w / 2)} ${n(h * .5)}`, "#8a5c30", 1.5);
  }).join("");
}
/** The night Akatsuki came: sand set down along the cliffs, and what the blast did reach. */
const raided = (): string => {
  const side = (k: number, seed: number, rough: number) => many(41, (i): Pt => { const g = Math.PI * (1.08 + i * .0205), q = 1.04 - (1.04 - k - wob(i, seed) * rough) * Math.sin(Math.PI * i / 40) ** .7; return [735 + 512 * q * Math.cos(g), 578 + 452 * q * Math.sin(g)]; });
  const drift = (inner: number, seed: number) => shut([...side(1.04, seed, 0), ...side(inner, seed + 1, .04).reverse()]);
  return fill(drift(.9, 121), "#d6ad6c", inked(.8)) + fill(drift(.95, 123), "#e6c48a") + [.94, .975, 1.01].map((k, i) => line(open(side(k, 126 + i, .012)), "#b58a4c", 1.4, ` opacity=".55"`)).join("")
  + many(6, (i) => burnt([560 + i * 58 + wob(i, 123) * 24, 300 + pick(i, 124) * 130], i, 17 + pick(i, 125) * 9, i % 2 === 0)).join("");
};

/* ---------- the night of the red moon ---------- */

/** Somebody wrapped up in the roots. */
const cocoon = (x: number, y: number, s: number, lean = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(lean)})">${line(`M0 ${n(-s * 1.9)}V${n(-s * .8)}`, "#4a382a", s * .16)}${fill(`M0 ${n(-s)}q${n(s * .62)} ${n(s * .1)} ${n(s * .5)} ${n(s)}q${n(-s * .06)} ${n(s * .8)} ${n(-s * .5)} ${n(s)}q${n(-s * .44)} ${n(-s * .2)} ${n(-s * .5)} ${n(-s)}q${n(-s * .12)} ${n(-s * .9)} ${n(s * .5)} ${n(-s)}z`, "#d8cbb0", inked(s * .08))}${line(`M${n(-s * .4)} ${n(-s * .4)}l${n(s * .84)} ${n(s * .3)}M${n(-s * .48)} ${n(s * .1)}l${n(s * .92)} ${n(s * .24)}M${n(-s * .4)} ${n(s * .56)}l${n(s * .72)} ${n(s * .14)}`, "#8d7a5e", s * .09)}</g>`;
/** A root that wanders from one spot to another. */
function root(a: Pt, b: Pt, w: number, seed: number): string {
  const far = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / far, ny = (b[0] - a[0]) / far, at = (t: number, k: number): string => `${n(a[0] + (b[0] - a[0]) * t + nx * k * far)} ${n(a[1] + (b[1] - a[1]) * t + ny * k * far)}`;
  const d = `M${at(0, 0)}Q${at(.2, wob(seed, 131) * .16)} ${at(.42, wob(seed, 132) * .05)}T${at(.74, wob(seed, 133) * .06)}T${at(1, 0)}`;
  return line(d, "#2c1f1a", w + 1.6, ` opacity=".7"`) + line(d, "#a58f73", w) + line(d, "#d6c4a4", w * .3, ` opacity=".7"`);
}
/** The light of the eye in the moon: rings, and the marks on them. */
function eye(x: number, y: number, r: number): string {
  const tomoe = (a: number, k: number) => `<g transform="translate(${n(x + k * r * Math.cos(a))} ${n(y + k * r * Math.sin(a))}) rotate(${n(a * 180 / Math.PI + 90)}) scale(${n(r / 420)})">${fill("M0 -24a24 24 0 1 1 -20 38c14 6 30 -2 30 -18c0 -8 -4 -15 -10 -20z", "#1a0508")}</g>`;
  return `<g opacity=".3">${[.34, .67, 1].map((k, i) => `<circle cx="${x}" cy="${y}" r="${n(r * k)}" fill="none" stroke="#1a0508" stroke-width="${n(r / 85)}"/>${many(3, (j) => tomoe(j * Math.PI * 2 / 3 + i * .7 - .5, k)).join("")}`).join("")}</g>`;
}
const RED = (w: number, h: number) => `<rect width="${w}" height="${h}" fill="#7a0f1c" opacity=".34"/>`;
/** A village under it: roots over the walls, and everyone hanging from them. */
const dreaming = (w: number, h: number): string => RED(w, h) + eye(w / 2, h * .49, w * .4)
  + many(17, (i) => { const a = (i / 17) * Math.PI * 2 + wob(i, 141) * .12; return root([w / 2 + w * .72 * Math.cos(a), h / 2 + h * .72 * Math.sin(a)], [w / 2 + w * (.1 + pick(i, 142) * .16) * Math.cos(a + .3), h / 2 + h * (.1 + pick(i, 143) * .16) * Math.sin(a + .3)], 6 + pick(i, 144) * 6, i); }).join("")
  + many(120, (i) => { const a = i * 2.399, k = .08 + .34 * Math.sqrt(i / 120); return cocoon(w / 2 + w * k * Math.cos(a) + wob(i, 145) * 12, h / 2 + h * k * Math.sin(a) + wob(i, 146) * 12, 8 + pick(i, 147) * 3, wob(i, 148) * 12); }).join("");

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
/** Somebody's colours on a pole. */
const flag = (x: number, y: number, c: string, h = 11) => line(`M${n(x)} ${n(y)}v${n(-h)}`, INK, 1) + fill(`M${n(x + .4)} ${n(y - h)}l6.4 1.5l-1.6 1.6l1.6 1.8l-6.4 .5z`, c, inked(.4));
const fire = (x: number, y: number) => line(`M${n(x)} ${n(y - 4)}q-3 -4 .4 -8t0 -6`, "#6a6058", 1.8, ` opacity=".5"`) + fill(`M${n(x - 2.6)} ${n(y)}q-1 -3.6 1.6 -6.4q.2 1.8 1.4 2.4q.6 -2 .2 -4q3.6 3.4 2 8z`, "#e8702a", inked(.4)) + fill(`M${n(x - 1)} ${n(y)}q-.4 -2 .8 -3.4q1.6 1.6 1 3.4z`, "#ffd45e");
const smoke = (x: number, y: number) => line(`M${x - 5} ${y - 7}q-4 -5 0 -9t0 -8M${x + 5} ${y - 6}q-3 -5 1 -9`, "#5a5048", 2.4, ` opacity=".55"`) + line(`M${x - 5} ${y - 7}q-4 -5 0 -9t0 -8`, "#e6dfd0", 1.1, ` opacity=".7"`);
/** A tycoon's ship, with a dark sail. */
const ship = (x: number, y: number, f = 1) => fill(`M${n(x - 6 * f)} ${n(y - 1.6)}q${n(6 * f)} 2.4 ${n(12.4 * f)} -.6l${n(-2 * f)} 4.2h${n(-8.4 * f)}z`, "#4a2f20", inked(.4)) + line(`M${n(x)} ${n(y)}v-11`, INK, .8) + fill(`M${n(x - 3.6)} ${n(y - 10.4)}h7.4l-.6 7.4h-6.2z`, "#2f2a34", inked(.4)) + line(`M${n(x - 3.4)} ${n(y - 7.8)}h7M${n(x - 3.2)} ${n(y - 5.4)}h6.6`, "#8d2a22", .7);
/** The Alliance's fortress on its cliff: tiers, and a flag for each village. */
const fortress = (x: number, y: number): string => fill(`M${x - 17} ${y - 1}l4 -9l6 -3h14l6 3l4 9z`, "#8c8274", inked(.6)) + line(`M${x - 9} ${y - 2}l2 -7M${x + 2} ${y - 2}l1 -8M${x + 10} ${y - 2}l-2 -6`, "#5f574c", .7)
  + [[13, -12, 6], [10, -18, 5], [6.6, -23, 4.4]].map(([w, v, h]) => fill(`M${n(x - w!)} ${y + v!}h${n(w! * 2)}v${-h!}h${n(-w! * 2)}z`, "#e6dcc4", inked(.45)) + fill(`M${n(x - w! - 2.4)} ${y + v! - h! + 1}l2.6 -2.6h${n(w! * 2 - .4)}l2.6 2.6z`, "#3f5a86", inked(.45)) + line(many(4, (i) => `M${n(x - w! * .7 + i * w! * .47)} ${y + v! - 1}v${n(-h! * .46)}`).join(""), "#5a4632", 1.1)).join("")
  + ["#c0392b", "#d8a23a", "#3d7fb0", "#e6c33c", "#8a6b4c"].map((c, i) => flag(x - 15 + i * 7.2, y - (i % 4 ? 11 : 7), c, 9)).join("");
/** The God Tree, over everything else on the land. */
function godTree(x: number, y: number, bloom: boolean): string {
  const bark = "#8f7a62", limbs = many(9, (i) => { const a = Math.PI * (.06 + i * .11); return root([x + 8 * Math.cos(a), y - 3], [x + (44 + pick(i, 151) * 26) * Math.cos(a) * (i % 2 ? 1 : 1.2), y + 2 + 26 * Math.sin(a)], 3.4 - pick(i, 152) * 1.4, i + 20); }).join("");
  const arm = (d: string, w: number) => line(d, INK, w + 1.2) + line(d, bark, w);
  const head = bloom ? many(7, (i) => `<g transform="translate(${x + 1} ${y - 88}) rotate(${-78 + i * 26})">${fill("M0 2q-7 -11 0 -25q7 14 0 25z", i % 2 ? "#e9dfe6" : "#cfc0cf", inked(.6))}</g>`).join("") + oval(x + 1, y - 90, 6.4, 6.4, "#a3162a", inked(.6)) + `<circle cx="${x + 1}" cy="${y - 90}" r="3.6" fill="none" stroke="#1a0508" stroke-width=".8"/>` + oval(x + 1, y - 90, 1.4, 1.4, "#1a0508")
    : fill(`M${x + 1} ${y - 84}q-12 -8 -7 -20q3 -7 7 -11q4 4 7 11q5 12 -7 20z`, "#d9cbd6", inked(.7)) + line(`M${x + 1} ${y - 85}v-28M${x - 3} ${y - 87}q-4 -9 3 -22M${x + 5} ${y - 87}q4 -9 -3 -22`, "#8d7a8c", .8);
  return oval(x, y + 6, 40, 13, "#2a2018", ` opacity=".35"`) + limbs + arm(`M${x - 3} ${y - 52}q-16 -5 -24 -20M${x + 3} ${y - 44}q17 -4 25 -22M${x - 1} ${y - 66}q-9 -5 -12 -14M${x + 3} ${y - 62}q8 -4 11 -13`, 3)
    + fill(`M${x - 13} ${y + 5}q8 -9 7 -30q-1 -30 4 -60h6q4 32 2 60q0 21 8 30q-13 6 -27 0z`, bark, inked(.8)) + fill(`M${x + 2} ${y + 7}q5 -10 4 -34q0 -30 -2 -58h1.6q4 32 2 60q0 21 8 30q-6 3 -13.600 2z`, "#6a5846", ` opacity=".7"`) + line(`M${x - 5} ${y - 2}q3 -20 2 -40M${x} ${y + 2}q2 -30 1 -62`, "#c2ab8c", .9) + head;
}
/** What a look adds beside a place that keeps standing. */
function sign(look: Look, x: number, y: number): string {
  if (look === "busy") return flag(x - 11, y - 3, "#d8432c") + flag(x - 2, y - 9, "#e6b83c") + flag(x + 8, y - 4, "#3d7fb0");
  if (look === "alert") return fire(x - 12, y - 1) + fire(x + 12, y - 2);
  if (look === "held") return flag(x - 10, y - 3, "#2f2a34", 13) + flag(x + 8, y - 5, "#2f2a34", 13);
  if (look === "asleep") return root([x - 19, y - 6], [x + 19, y - 10], 1.8, x) + many(4, (i) => cocoon(x - 12 + i * 8, y - 3 + (i % 2) * 2.4, 3.6)).join("");
  return "";
}
function world(a: Atlas): string {
  const out: string[] = [], bridge = a.places["Great Naruto Bridge"];
  if (bridge?.hidden || bridge?.look === "building" || bridge?.look === "ruin") out.push(SEA + (bridge.hidden ? "" : HALF));
  if (a.dream) out.push(RED(2100, 1757) + eye(1050, 760, 640) + many(15, (i) => { const g = Math.PI * 2 * i / 15 + .1, r = 260 + pick(i, 161) * 420; return root([800, 486], [800 + r * 1.25 * Math.cos(g), 486 + r * Math.sin(g)], 3.2, i + 40); }).join(""));
  for (const p of PLACES.world) {
    const now = a.places[p.name], flat = p.name === "Konohagakure" && a.places["Ichiraku Ramen"]?.look === now?.look;
    if (now?.hidden) continue;
    if (p.name === "God Tree") { out.push(now?.look === "ruin" ? low(p.x, p.y, 17, false, ["#8f7a62", "#6a5846", "#b9a48a"]) + root([p.x - 6, p.y - 4], [p.x + 62, p.y - 20], 8, 3) : godTree(p.x, p.y, !!a.dream)); continue; }
    if (p.name === "Allied Shinobi HQ" && now?.look !== "ruin") { out.push(fortress(p.x, p.y)); continue; }
    if (!now?.look || p.name === "Great Naruto Bridge") continue;
    if (p.name === "Land of Waves" && now.look === "held") { out.push(ship(p.x + 26, p.y + 13) + ship(p.x + 30, p.y - 14, -1) + ship(p.x - 2, p.y + 27)); continue; }
    if (p.kind === "great" || p.kind === "land") { out.push(now.look === "hurt" ? smoke(p.x, p.y - 5) : sign(now.look, p.x, p.y - 10)); continue; }
    if (/Valley of|Bridge/.test(p.name)) {
      const deck = p.name === "Samurai Bridge" ? "#9a958a" : "#c4603e";
      if (now.look === "ruin") out.push(/Bridge/.test(p.name) ? line(`M${p.x - 9} ${p.y - 1}l5 1.4M${p.x + 9} ${p.y - 1}l-4.4 1.8`, INK, 4.6) + line(`M${p.x - 9} ${p.y - 1}l5 1.4M${p.x + 9} ${p.y - 1}l-4.4 1.8`, deck, 3) : low(p.x, p.y - 4, 7, false, ["#a8a092", "#8c8578", "#bdb5a5"]));
      continue;
    }
    if (now.look === "ruin") out.push(low(p.x, p.y - 3, flat ? 15 : p.kind === "hidden" ? 11 : p.name === "Allied Shinobi HQ" ? 14 : 8, flat || (now.day !== undefined && p.name !== "Fire Temple") || p.name === "Allied Shinobi HQ"));
    if (now.look === "rebuilding") out.push(low(p.x, p.y - 3, 14, true) + many(7, (i) => { const g = i * .9 + .3; return fill(`M${n(p.x + 12 * Math.cos(g) - 2)} ${n(p.y - 3 + 8.6 * Math.sin(g) + 1)}v-2.6l2 -1.7l2 1.7v2.6z`, TIMBER[i % 4]!, inked(.4)); }).join(""));
    if (now.look === "hurt") out.push(smoke(p.x, p.y));
    out.push(sign(now.look, p.x, p.y));
  }
  return out.join("");
}

/* ---------- all of it ---------- */

/** What the drawing depends on. */
export const stateOf = (a: Atlas): string => `${a.age}|${a.dream ? "dream" : ""}${a.cracked ? "cracked" : ""}|${a.faces.join()}|${Object.keys(a.places).sort().map((k) => `${k}:${a.places[k]!.hidden ? "-" : `${a.places[k]!.look ?? ""}${a.places[k]!.tag ?? ""}`}`).join()}`;
let last = { key: "", art: "" };
export function changesOn(layer: Layer, a: Atlas): string {
  const key = `${layer}|${stateOf(a)}`;
  if (last.key === key) return last.art;
  let art = "";
  if (layer === "world") art = world(a);
  else if (layer === "konoha") {
    const { look, tag } = a.places.Konohagakure ?? {};
    const ground = look === "ruin" ? crater() : look === "rebuilding" ? rebuilding() : look === "hurt" ? hurt() + (tag === "Badly damaged" ? sanded() : "") : "";
    art = `<defs>${BELOW}${PIT}${ROCK}</defs>${ground ? `<g clip-path="url(#nlw-below)">${ground}</g>` : ""}${look === "new" ? modern() : ""}${rock(a.faces, !!a.cracked)}${a.dream ? dreaming(1409, 1336) : ""}`;
  } else {
    const { look, tag } = a.places[VILLAGE[layer]] ?? {};
    art = (look === "hurt" || look === "ruin" || look === "rebuilding" ? beaten(layer, look) : layer === "suna" && tag === "Attacked" ? raided() : "") + (a.dream ? dreaming(1400, 1300) : "");
  }
  last = { key, art };
  return art;
}

/** What the close-up can leave out, since the ground it stood on is gone. */
export function buried(layer: Layer, a: Atlas): ((x: number, y: number) => boolean) | null {
  if (layer === "world") return null;
  const look = a.places[VILLAGE[layer]]?.look;
  if (look !== "ruin" && look !== "rebuilding") return null;
  if (layer !== "konoha") return (x, y) => GROUND[layer].some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1);
  return (x, y) => !onRock([x, y]) && Math.hypot(x - C[0], y - C[1]) < reach(Math.atan2(y - C[1], x - C[0])) * .95;
}
