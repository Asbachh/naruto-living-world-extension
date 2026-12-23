/**
 * Terrain for the smaller villages and towns, one picture each. hamlets.py builds on it.
 *
 *     bun scripts/paint/hamlets.ts <work folder> [name ...]
 */
import { bend, clamp, fbm, mix, noise, paint, ridge, step, toLine, type P, type RGB, type Village } from "./villages";

const [work, ...only] = process.argv.slice(2);
export const W = 900, H = 520;

interface Land {
  soil: [RGB, RGB];
  town?: [RGB, RGB];
  rock?: [RGB, RGB];
  sea?: [RGB, RGB];
  /** Distance outside the water's edge; negative is water. */
  wet?(x: number, y: number): number;
  /** Distance outside the settled ground; negative may be built on. */
  in(x: number, y: number): number;
  /** Where the plain itself lies; water follows it. */
  base?(x: number, y: number): number;
  /** Height above the plain. */
  up?(x: number, y: number): number;
  tint?(c: RGB, x: number, y: number, h: number, slope: number): RGB;
  fog?: Village["fog"];
  relief?: number;
}

const wob = (x: number, y: number, k: number, s = 9) => k * (fbm(x / 70, y / 70, s) - .5);
const oval = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry);
const stream = (pts: P[], w: number) => { const line = bend(pts); return (x: number, y: number) => toLine(line, x, y) - w + 5 * (noise(x / 18, y / 18, 77) - .5); };

const land = (l: Land): Village => {
  const wet = l.wet ?? (() => 1e3);
  const rock = l.rock ?? [[96, 92, 86], [150, 144, 132]], sea = l.sea ?? [[104, 164, 172], [48, 104, 126]], town = l.town ?? [[186, 166, 124], [204, 184, 142]];
  return {
    relief: l.relief ?? 1,
    height: (x, y) => { const w = wet(x, y), b = l.base?.(x, y) ?? 0; return w < 0 ? b - 3 : b + 3 * step(0, 9, w) + 3 * fbm(x / 40, y / 40, 5) + (l.up?.(x, y) ?? 0) * step(0, 22, w); },
    colour(x, y, h, slope) {
      const g = fbm(x / 6, y / 6, 91, 3) - .45, big = fbm(x / 80, y / 80, 92), w = wet(x, y);
      if (w < 0) return mix(sea[0], sea[1], clamp(-w / 60 + (big - .5) * .6)).map((v) => v + g * 14) as RGB;
      let c = mix(l.soil[0], l.soil[1], clamp((big - .3) * 2.2));
      c = mix(c, mix(town[0], town[1], big), step(6, -10, l.in(x, y)) * .9);
      c = mix(c, mix(rock[0], rock[1], fbm(x / 18, y / 10, 93)), step(.55, 1.25, slope));
      if (w < 7) c = mix(c, [150, 132, 98], .5);
      if (l.tint) c = l.tint(c, x, y, h, slope);
      return [c[0] + g * 26, c[1] + g * 25, c[2] + g * 22];
    },
    build: (x, y, _h, slope) => l.in(x, y) < -8 && wet(x, y) > 6 && slope < .8,
    water: (x, y) => wet(x, y) < 0,
    fog: l.fog,
  };
};

const GRASS: [RGB, RGB] = [[92, 122, 60], [126, 146, 78]], DEEP: [RGB, RGB] = [[66, 96, 50], [92, 120, 60]], PALE: [RGB, RGB] = [[142, 150, 92], [170, 170, 112]], SNOW: [RGB, RGB] = [[214, 224, 234], [240, 245, 250]], SAND: [RGB, RGB] = [[214, 168, 106], [234, 194, 130]];

/** Rice terraces: level steps, each with a wet, shining floor. */
const terrace = (z: number, by: number) => Math.floor(z / by) * by + by * step(.72, 1, (z / by) % 1);
const paddies = (at: (x: number, y: number) => number, by: number): Land["tint"] => (c, x, y) => {
  const z = at(x, y), k = (z / by) % 1, n = Math.floor(z / by);
  return z < by * .4 ? c : k < .72 ? mix([128, 164, 92], [150, 186, 168], ((n * 37) % 5) / 6) : mix(c, [92, 104, 54], .5);
};

const hills = (x: number, y: number) => 175 * step(.4, .8, fbm(x / 230, y / 190, 15)) + 40 * step(330, 40, y) * step(.3, .6, fbm(x / 200, y / 200, 16));
const three: P[] = [[190, 285], [450, 255], [715, 290]]; // Nadeshiko's hills, in a line
const nade = (x: number, y: number) => Math.min(...three.map(([a, b], i) => oval(x, y, a, b, [108, 122, 108][i]!, [138, 158, 138][i]!))) + wob(x, y, 40, 61);
const isle = (x: number, y: number) => oval(x, y, 455, 262, 300, 176) + wob(x, y, 120, 62);

export const HAMLETS: Record<string, () => Village> = {
  // terraced rice country; the only sign of the village is a door in the hill
  otogakure: () => land({ soil: GRASS, up: (x, y) => terrace(hills(x, y), 13), in: (x, y) => Math.min(oval(x, y, 190, 420, 105, 52), oval(x, y, 660, 440, 90, 46)), wet: stream([[-10, 330], [160, 345], [330, 400], [470, 372], [620, 385], [910, 330]], 9), tint: paddies(hills, 13) }),
  kusagakure: () => land({ soil: [[104, 132, 58], [142, 162, 78]], town: [[142, 140, 82], [160, 154, 96]], in: (x, y) => oval(x, y, 450, 262, 300, 178) + wob(x, y, 70), wet: stream([[-10, 90], [150, 130], [260, 250], [400, 300], [560, 290], [690, 380], [910, 420]], 15), up: (x, y) => 40 * step(270, 420, Math.hypot((x - 450) / 1.4, y - 262)) * ridge(x / 90, y / 90, 17), fog: (x, y) => .8 * clamp((fbm(x / 170, y / 90, 18) - .52) * 3) }),
  // on a wooded shelf, behind the great waterfall its lake spills over
  takigakure: () => { const lip = (x: number, y: number) => y - 418 - wob(x, y, 34, 22), lake = (x: number, y: number) => Math.min(oval(x, y, 450, 240, 215, 122) + wob(x, y, 40, 20), stream([[450, 330], [458, 400], [456, 490], [430, 540]], 24)(x, y), oval(x, y, 454, 492, 92, 20) + wob(x, y, 16, 26)), islet = (x: number, y: number) => oval(x, y, 450, 284, 82, 46) + wob(x, y, 16, 21);
    return land({ soil: DEEP, wet: (x, y) => Math.max(lake(x, y), -islet(x, y)), in: (x, y) => Math.max(Math.min(oval(x, y, 190, 280, 130, 108), oval(x, y, 715, 280, 130, 108)) + wob(x, y, 40), y - 392), base: (x, y) => -120 * step(0, 34, lip(x, y)), up: (x, y) => 120 * step(100 + wob(x, y, 60, 22), 40 + wob(x, y, 60, 22), y) * (.6 + .4 * ridge(x / 70, y / 70, 23)) + 90 * step(330, 440, Math.abs(x - 450)) * step(20, -30, lip(x, y)) * ridge(x / 90, y / 90, 24), fog: (x, y) => .85 * Math.exp(-(((x - 456) / 80) ** 2) - ((y - 472) / 13) ** 2) + .25 * clamp((fbm(x / 150, y / 90, 25) - .5) * 3) }); },
  yugakure: () => { const pools: Array<[number, number, number]> = [[240, 180, 34], [330, 130, 22], [610, 160, 40], [700, 235, 26], [180, 330, 28], [560, 400, 32], [680, 380, 24], [410, 420, 20]], r = stream([[450, -10], [470, 110], [420, 220], [480, 330], [440, 430], [470, 530]], 13);
    return land({ soil: GRASS, town: [[178, 164, 132], [198, 184, 150]], sea: [[150, 210, 206], [96, 172, 176]], wet: (x, y) => Math.min(r(x, y), ...pools.map(([a, b, q]) => oval(x, y, a, b, q * 1.25, q * .8) + wob(x, y, 9, 26))), in: (x, y) => oval(x, y, 450, 275, 330, 190) + wob(x, y, 60), up: (x, y) => 130 * step(330, 470, Math.hypot((x - 450) / 1.15, (y - 280) * 1.5)) * ridge(x / 110, y / 110, 27), fog: (x, y) => Math.max(...pools.map(([a, b, q]) => .62 * Math.exp(-(((x - a) / q / 1.5) ** 2) - ((y - b + q * .8) / q / 1.3) ** 2) * (.5 + fbm(x / 26, y / 20, 28)))) }); },
  shimogakure: () => land({ soil: SNOW, town: [[204, 212, 222], [224, 230, 238]], rock: [[104, 112, 128], [160, 170, 184]], sea: [[178, 208, 222], [136, 178, 202]], wet: stream([[-10, 420], [170, 380], [330, 420], [520, 390], [640, 300], [910, 250]], 17), in: (x, y) => oval(x, y, 420, 245, 270, 140) + wob(x, y, 60), up: (x, y) => 200 * step(250, 440, Math.hypot((x - 420) / 1.3, y - 290)) * ridge(x / 120, y / 120, 29) ** 1.4 }),
  // beside the crater its star made, with the ravine of gas all around it
  hoshigakure: () => { const rav = bend([[226, 250], [262, 120], [400, 48], [580, 30], [760, 52], [872, 150], [890, 290], [830, 412], [680, 478], [490, 482], [320, 436], [244, 350], [226, 250]]), gas = (x: number, y: number) => toLine(rav, x, y) - 24 + wob(x, y, 30, 30);
    return land({ soil: DEEP, rock: [[88, 82, 96], [138, 128, 138]], in: (x, y) => Math.max(oval(x, y, 560, 250, 245, 170) + wob(x, y, 50), -oval(x, y, 640, 190, 92, 68)), up: (x, y) => { const d = oval(x, y, 640, 190, 66, 48); return -58 * step(26, -8, gas(x, y)) + 60 + (d < 26 ? 20 * step(26, 6, d) - 46 * step(6, -34, d) : 0) + 80 * step(120, 0, x) * ridge(x / 80, y / 80, 31); }, tint: (c, x, y) => gas(x, y) < 6 ? mix(c, [130, 92, 164], .6) : oval(x, y, 640, 190, 66, 48) < 4 ? mix(c, [120, 104, 112], .7) : c }); },
  tanigakure: () => { const g = bend([[-10, 200], [150, 240], [320, 210], [470, 300], [640, 290], [780, 350], [910, 330]]), gorge = (x: number, y: number) => toLine(g, x, y) - 44 + wob(x, y, 40, 32);
    return land({ soil: DEEP, rock: [[120, 100, 78], [176, 150, 116]], wet: (x, y) => toLine(g, x, y) - 13 + 5 * noise(x / 18, y / 18, 33), in: (x, y) => Math.max(oval(x, y, 450, 262, 330, 200) + wob(x, y, 60), -gorge(x, y) - 2), up: (x, y) => 105 * (.55 * step(0, 10, gorge(x, y)) + .45 * step(-22, -14, gorge(x, y))) }); },
  tsukigakure: () => { const moon = (x: number, y: number) => Math.max(oval(x, y, 450, 262, 128, 118), -oval(x, y, 505, 240, 112, 104)) + wob(x, y, 8, 34);
    return land({ soil: [[44, 66, 78], [62, 86, 92]], town: [[92, 100, 122], [112, 118, 138]], rock: [[54, 58, 80], [88, 92, 116]], sea: [[176, 200, 222], [92, 128, 170]], wet: moon, in: (x, y) => oval(x, y, 450, 262, 270, 195) + wob(x, y, 50), up: (x, y) => 130 * step(235, 380, Math.hypot((x - 450) / 1.4, y - 262)) * ridge(x / 100, y / 100, 35) }); },
  jomae: () => land({ soil: PALE, town: [[186, 174, 146], [204, 192, 164]], in: (x, y) => Math.max(Math.abs(x - 450) - 300, Math.abs(y - 262) - 190), wet: (x, y) => Math.abs(Math.max(Math.abs(x - 450) - 322, Math.abs(y - 262) - 212)) - 9 + 3 * noise(x / 16, y / 16, 36) }),
  ishigakure: () => land({ soil: [[152, 142, 108], [176, 166, 130]], rock: [[118, 110, 100], [172, 162, 148]], in: (x, y) => oval(x, y, 450, 265, 330, 195) + wob(x, y, 70), up: (x, y) => { const c = Math.hypot((x - 450) / 1.4, y - 265); return 62 * step(.6, .7, fbm(x / 62, y / 62, 37)) * (.4 + .6 * step(60, 200, c)) + 130 * step(230, 340, c) * ridge(x / 90, y / 90, 38); } }),
  uzushiogakure: () => { const swirl: Array<[number, number, number]> = [[96, 110, 62], [820, 420, 70], [110, 440, 48], [800, 90, 44]];
    return land({ soil: [[112, 138, 74], [140, 158, 92]], town: [[180, 172, 150], [196, 188, 166]], sea: [[104, 176, 184], [36, 92, 122]], wet: (x, y) => -isle(x, y), in: (x, y) => isle(x, y) + 34, up: (x, y) => 60 * step(60, 170, -isle(x, y)) * ridge(x / 90, y / 90, 39), relief: 1.1, fog: (x, y) => { let f = 0; for (const [a, b, r] of swirl) { const d = Math.hypot(x - a, (y - b) * 1.25), t = Math.atan2((y - b) * 1.25, x - a); if (d < r) f = Math.max(f, (.5 + .5 * Math.sin(2 * t + d / 4.2)) * .62 * step(r, r * .6, d) * step(2, 10, d)); } return Math.max(f, isle(x, y) > 0 && isle(x, y) < 9 ? .5 * fbm(x / 9, y / 9, 40) : 0); } }); },
  takumi: () => land({ soil: DEEP, rock: [[108, 92, 78], [158, 138, 114]], town: [[164, 146, 112], [182, 164, 128]], wet: stream([[560, -10], [600, 100], [700, 190], [690, 320], [780, 430], [800, 530]], 14), in: (x, y) => oval(x, y, 420, 265, 270, 180) + wob(x, y, 50), up: (x, y) => 140 * step(225, 330, Math.hypot((x - 440) / 1.35, y - 265)) * (.4 + .6 * ridge(x / 80, y / 80, 41)) }),
  ceramic: () => land({ soil: [[150, 146, 84], [186, 170, 106]], town: [[204, 170, 122], [220, 188, 140]], rock: [[168, 116, 74], [206, 150, 100]], in: (x, y) => oval(x, y, 450, 262, 310, 185) + wob(x, y, 50), up: (x, y) => 45 * step(280, 420, Math.hypot((x - 450) / 1.3, y - 262)) * ridge(x / 110, y / 110, 42) }),
  bamboo: () => land({ soil: [[98, 130, 58], [126, 154, 74]], wet: stream([[-10, 360], [180, 330], [330, 370], [500, 330], [640, 400], [910, 380]], 9), in: (x, y) => oval(x, y, 450, 240, 225, 135) + wob(x, y, 50) }),
  nadeshiko: () => land({ soil: DEEP, rock: [[112, 100, 88], [162, 148, 128]], town: [[178, 164, 128], [194, 180, 144]], in: (x, y) => nade(x, y) + 24, up: (x, y) => 165 * (.6 * step(24, 2, nade(x, y)) + .4 * step(50, 28, nade(x, y))) + 120 * step(235, 268, Math.abs(y - 270) + 20) * ridge(x / 100, y / 100, 43), fog: (x, y) => .3 * step(10, 50, nade(x, y)) * clamp((fbm(x / 120, y / 80, 44) - .45) * 3) }),
  roran: () => land({ soil: SAND, town: [[222, 186, 134], [236, 202, 152]], rock: [[172, 104, 64], [210, 144, 92]], in: (x, y) => oval(x, y, 450, 262, 310, 196), up: (x, y) => 16 * step(330, 390, Math.hypot((x - 450) / 1.2, y - 262)) * (1 + Math.sin(y / 13 + 6 * fbm(x / 120, y / 120, 45))) }),
  degarashi: () => land({ soil: GRASS, town: [[196, 180, 146], [212, 196, 162]], wet: (x, y) => 560 - x + 70 * Math.sin(y / 105 + .4) + wob(x, y, 60, 46), in: (x, y) => Math.max(oval(x, y, 420, 262, 300, 215), x - 620) + wob(x, y, 30), up: (x, y) => 90 * step(190, 60, x) * ridge(x / 90, y / 90, 47) }),
  otafuku: () => land({ soil: DEEP, in: (x, y) => oval(x, y, 450, 262, 285, 160) + wob(x, y, 50), wet: stream([[-10, 470], [240, 450], [420, 490], [660, 450], [910, 480]], 10) }),
  "fire-capital": () => land({ soil: GRASS, in: (x, y) => oval(x, y, 450, 255, 330, 205) + wob(x, y, 40), wet: stream([[330, -10], [300, 120], [350, 260], [320, 400], [360, 530]], 13), up: (x, y) => 45 * step(330, 470, Math.hypot(x - 450, (y - 262) * 1.4)) * ridge(x / 120, y / 120, 48) }),
  kisaragi: () => { const f = (x: number, y: number) => 60 * step(150, 330, Math.hypot((x - 430) / 1.1, (y - 250) * 1.2)); return land({ soil: GRASS, in: (x, y) => oval(x, y, 430, 250, 180, 118) + wob(x, y, 30), up: (x, y) => terrace(f(x, y) * fbm(x / 300, y / 260, 49) * 2, 9), tint: paddies((x, y) => f(x, y) * fbm(x / 300, y / 260, 49) * 2, 9), wet: stream([[640, -10], [660, 110], [610, 230], [670, 360], [640, 530]], 10) }); },
};
if (import.meta.main) for (const [name, make] of Object.entries(HAMLETS)) if (!only.length || only.includes(name)) await paint(name, make(), W, H);
