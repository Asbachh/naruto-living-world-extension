/**
 * Terrain for the other four great villages: height, light and shadow, as raw pixels.
 * villages.py then builds the houses on it.
 *
 *     bun scripts/paint/villages.ts <work folder> [suna|kiri|iwa|kumo]
 */
const [work, ...only] = process.argv.slice(2);
export type RGB = [number, number, number];
export type P = [number, number];

const hash = (x: number, y: number, s: number) => {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const ease = (t: number) => t * t * (3 - 2 * t);
export const noise = (x: number, y: number, s: number) => {
  const a = Math.floor(x), b = Math.floor(y), u = ease(x - a), v = ease(y - b);
  return (hash(a, b, s) * (1 - u) + hash(a + 1, b, s) * u) * (1 - v) + (hash(a, b + 1, s) * (1 - u) + hash(a + 1, b + 1, s) * u) * v;
};
// each octave is turned, so the grid underneath doesn't show
const octaves = (shape: (v: number) => number) => (x: number, y: number, s: number, n = 5) => {
  let t = 0, k = .5;
  for (let i = 0; i < n; i++) { [x, y] = [(x * .8 - y * .6) * (i ? 2.03 : 1), (x * .6 + y * .8) * (i ? 2.03 : 1)]; t += k * shape(noise(x, y, s + i)); k /= 2; }
  return t;
};
export const fbm = octaves((v) => v);
export const ridge = octaves((v) => 1 - Math.abs(2 * v - 1));
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const step = (a: number, b: number, v: number) => ease(clamp((v - a) / (b - a)));
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const toLine = (pts: P[], x: number, y: number) => {
  let best = 1e9;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1]!, [bx, by] = pts[i]!, dx = bx - ax, dy = by - ay;
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
    best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return best;
};

/** Corners cut twice, for water that bends. */
export const bend = (pts: P[]): P[] => {
  for (let n = 0; n < 3; n++) pts = [pts[0]!, ...pts.slice(1).flatMap((b, i): P[] => { const a = pts[i]!; return [[a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]]; }), pts.at(-1)!];
  return pts;
};

export interface Village {
  height(x: number, y: number): number;
  colour(x: number, y: number, h: number, slope: number): RGB;
  /** Where houses may stand. */
  build(x: number, y: number, h: number, slope: number): boolean;
  /** How thick the mist or cloud lies over everything, 0 to 1. */
  fog?(x: number, y: number, h: number): number;
  water?(x: number, y: number, h: number): boolean;
  /** Strength of the light on slopes. */
  relief: number;
  data?: unknown;
}

/* ---------- Sunagakure: a canyon basin with one cleft ---------- */
const suna = (): Village => {
  const [cx, cy] = [700, 610];
  const rim = (x: number, y: number) => { // distance beyond the basin's edge
    const a = Math.atan2(y - cy, (x - cx) / 1.2);
    return Math.hypot((x - cx) / 1.2, y - cy) - 432 - 26 * Math.cos(5 * a + .6) - 74 * (fbm(x / 120, y / 120, 3) - .5) - 26 * (ridge(x / 38, y / 38, 7) - .5);
  };
  const cleft = (x: number, y: number) => (y < cy ? 1e3 : Math.abs(x - 700 - 26 * Math.sin((y - 1000) / 62) * step(1000, 1080, y)) - 17 - 7 * noise(x / 20, y / 20, 5));
  return {
    relief: 1.15,
    height(x, y) {
      const d = rim(x, y), dunes = 9 * Math.sin(y / 17 + 5 * fbm(x / 130, y / 130, 9)) * fbm(x / 90, y / 90, 4);
      const out = 150 - 120 * step(108 + 70 * noise(x / 100, y / 100, 6), 215, d);
      let wall = 0;
      for (const [at, up] of [[0, .4], [22, .3], [44, .3]] as const) wall += up * step(at, at + 9, d);
      const h = d < 0 ? 2.5 * fbm(x / 40, y / 40, 8) : wall * out + (d > 190 ? dunes * step(190, 240, d) : 14 * ridge(x / 46, y / 46, 12) * step(50, 90, d));
      const floor = 30 * step(108, 215, d); // the cleft comes out level with the desert
      return d > -5 ? floor + (h - floor) * step(0, 17, cleft(x, y)) : h;
    },
    colour(x, y, h, slope) {
      const grain = fbm(x / 7, y / 7, 21, 3) - .45, big = fbm(x / 150, y / 150, 22) - .5;
      let c = mix([214, 160, 98], [230, 186, 122], clamp(.5 + big * 1.6));
      if (rim(x, y) > 170) c = mix(c, [236, 196, 128], .6);
      const band = Math.sin(h / 5.2 + 2.4 * fbm(x / 60, y / 60, 23)) * .5 + .5;
      c = mix(c, mix([158, 82, 48], [206, 128, 78], band), step(.35, 1.5, slope) * .9);
      if (h > 90 && slope < .7) c = mix(c, [198, 126, 76], .45);
      return [c[0] + grain * 26, c[1] + grain * 24, c[2] + grain * 20];
    },
    build: (x, y) => rim(x, y) < -16,
  };
};

/* ---------- Kirigakure: a volcanic caldera, canals and sea fog ---------- */
const kiri = (): Village => {
  const [cx, cy] = [745, 655];
  const canals: P[][] = [
    [[120, 700], [330, 690], [450, 640], [590, 655], [760, 610], [905, 640], [1090, 575]],
    [[590, 655], [600, 520], [690, 400], [700, 330]], [[760, 610], [800, 760], [740, 890], [790, 1010]], [[450, 640], [470, 800], [590, 900], [740, 890]], [[905, 640], [960, 480], [860, 370], [690, 400]],
    [[800, 760], [960, 800], [1060, 740]],
  ].map((c) => bend(c as P[]));
  const width = [23, 9, 9, 8, 8, 7];
  const wet = (x: number, y: number) => {
    const wob = 7 * (noise(x / 22, y / 22, 31) - .5);
    let d = Math.hypot((x - 700) / 1.35, y - 325) - 50 + wob * 2; // the lake
    canals.forEach((c, i) => { d = Math.min(d, toLine(c, x, y) - width[i]! + wob * .6); });
    const coast = 232 + 90 * (fbm(x / 130, y / 130, 33) - .5) + (Math.abs(y - 700) / 470) ** 2 * -330 + 60;
    return Math.min(d, x - coast);
  };
  const ring = (x: number, y: number) => {
    const a = Math.atan2(y - cy, x - cx);
    return Math.hypot((x - cx) / 1.13, y - cy) - 440 - 60 * (fbm(x / 110, y / 110, 34) - .5) - 18 * Math.cos(4 * a);
  };
  const gap = (x: number, y: number) => 1 - step(300, 440, x) * 1 + 0 * y; // the sea side is open
  return {
    relief: 1, data: { canals, width },
    height(x, y) {
      const w = wet(x, y), d = ring(x, y);
      if (w < 0) return -4;
      const base = 3 + 3 * step(0, 8, w) + 3 * fbm(x / 60, y / 60, 35);
      const hill = step(0, 120, d) * (45 + 210 * ridge(x / 150, y / 150, 36) ** 1.6) * (.35 + .65 * (1 - gap(x, y))) + step(-6, 5, d) * 13;
      return base + hill * step(0, 40, w);
    },
    colour(x, y, h, slope) {
      const grain = fbm(x / 6, y / 6, 41, 3) - .45, big = fbm(x / 90, y / 90, 42);
      if (h < 0) { const s = clamp(-wet(x, y) / 90); return mix([84, 128, 138], [38, 74, 94], clamp(s + (big - .5) * .7)).map((v) => v + grain * 14) as RGB; }
      let c = mix([126, 132, 124], [146, 146, 134], big);
      if (ring(x, y) > -8) c = mix(mix([66, 96, 66], [88, 114, 76], big), mix([70, 74, 80], [112, 114, 116], fbm(x / 26, y / 26, 43)), clamp(step(.7, 1.5, slope) + step(120, 210, h) * .6));
      return [c[0] + grain * 24, c[1] + grain * 24, c[2] + grain * 22];
    },
    build: (x, y) => ring(x, y) < -14 && wet(x, y) > 5,
    water: (_x, _y, h) => h < 0,
    fog: (x, y, h) => clamp((fbm(x / 210 + 2 * fbm(x / 300, y / 300, 45), y / 120, 44) - .43) * 2.5) * (.42 + .4 * step(60, 330, Math.hypot(x - 745, y - 655) - 210)) + .5 * step(330, 40, x) * fbm(x / 100, y / 70, 46) - (h > 130 ? .1 : 0),
  };
};

/* ---------- Iwagakure: a round hollow in granite mountains ---------- */
const iwa = (): Village => {
  const [cx, cy] = [700, 655];
  const falls: P[][] = [[[470, 250], [505, 380], [590, 470], [660, 540]], [[960, 262], [905, 400], [830, 480], [745, 545]], [[705, 610], [690, 720], [560, 830], [520, 960], [455, 1062]]].map((f) => bend(f as P[]));
  const ring = (x: number, y: number) => Math.hypot((x - cx) / 1.18, y - cy) - 425 - 80 * (fbm(x / 100, y / 100, 51) - .5) - 20 * (ridge(x / 30, y / 30, 52) - .5);
  const pass = (x: number, y: number) => (y < cy + 200 ? 1e3 : Math.abs(x - 760 - 40 * Math.sin((y - 980) / 90)) - 30 - 14 * noise(x / 30, y / 30, 53));
  const wet = (x: number, y: number) => {
    const wob = 4 * (noise(x / 14, y / 14, 54) - .5);
    return Math.min(Math.hypot((x - 702) / 1.25, y - 575) - 44 + wob, ...falls.map((f) => toLine(f, x, y) - 5.5 + wob));
  };
  return {
    relief: 1.1, data: { falls },
    height(x, y) {
      const d = ring(x, y), w = wet(x, y);
      if (d < 0 && w < 0) return -3;
      const crag = 120 + 210 * ridge(x / 105, y / 105, 55) ** 1.5;
      const wall = (.42 * step(0, 10, d) + .2 * step(26, 38, d) + .38 * step(50, 130, d)) * crag;
      const h = 3 + 4 * fbm(x / 45, y / 45, 56) + wall * step(0, 24, pass(x, y));
      return d >= 0 && w < 0 ? h - 9 : h;
    },
    colour(x, y, h, slope) {
      const grain = fbm(x / 6, y / 6, 61, 3) - .45, big = fbm(x / 80, y / 80, 62), d = ring(x, y);
      if (wet(x, y) < 0 && d < 130) return d > -4 ? [226 + grain * 40, 238 + grain * 30, 240 + grain * 30] : mix([92, 150, 158], [132, 186, 186], clamp(grain + .5));
      let c = mix([168, 150, 118], [188, 172, 138], big);
      if (d > -4) c = mix(mix([140, 130, 114], [166, 156, 138], big), mix([98, 90, 82], [142, 132, 118], fbm(x / 20, y / 9, 63)), step(.5, 1.5, slope));
      if (h > 215) c = mix(c, [206, 202, 192], step(215, 290, h) * .7);
      if (d < 0) c = mix(c, [126, 136, 84], step(40, 8, wet(x, y)) * .6);
      return [c[0] + grain * 30, c[1] + grain * 28, c[2] + grain * 26];
    },
    build: (x, y) => ring(x, y) < -14 && wet(x, y) > 6,
    water: (x, y, h) => h < 0 || (wet(x, y) < 0 && ring(x, y) < 0),
  };
};

/* ---------- Kumogakure: pinnacles above the sea of clouds ---------- */
const kumo = (): Village => {
  // x, y, radius, height; the first is the tallest, with the Raikage's Office
  const spires: Array<[number, number, number, number]> = [
    [705, 560, 118, 330], [470, 470, 88, 250], [500, 700, 100, 235], [930, 455, 92, 255], [945, 700, 104, 240], [720, 830, 98, 225], [700, 300, 74, 245], [300, 590, 66, 220], [1130, 580, 70, 225], [330, 860, 74, 205], [545, 985, 72, 200], [900, 985, 78, 205], [1125, 845, 66, 200], [480, 255, 56, 225], [925, 245, 58, 230],
  ];
  const wild: Array<[number, number, number, number]> = [[120, 330, 26, 190], [180, 720, 22, 170], [130, 1010, 30, 180], [330, 1130, 24, 165], [720, 1150, 26, 175], [1100, 1110, 30, 180], [1290, 930, 26, 180], [1300, 690, 20, 165], [1275, 380, 32, 200], [1130, 215, 26, 190], [270, 130, 30, 200], [700, 90, 26, 190], [1010, 70, 22, 175], [1330, 130, 24, 180], [60, 560, 18, 160], [480, 60, 18, 170], [1230, 1230, 20, 165], [170, 1240, 20, 160], [500, 1240, 18, 160], [900, 1230, 22, 160]];
  const top = (x: number, y: number, list: typeof spires) => {
    let h = 0, inside = 1e3;
    const wob = 46 * (fbm(x / 46, y / 46, 71) - .5) + 18 * (ridge(x / 17, y / 17, 72, 3) - .5);
    for (const [a, b, r, up] of list) {
      const d = Math.hypot(x - a, (y - b) * 1.12) - r + wob * Math.min(1, r / 70);
      if (d > 190) continue;
      const v = list === wild ? up * Math.exp(-(((d + r) / (r * 2.1)) ** 1.5)) : up * (1 - .4 * step(0, 13, d) - .2 * step(20, 34, d) - .4 * step(34, 130, d));
      if (v > h) h = v;
      inside = Math.min(inside, d);
    }
    return { h, inside };
  };
  const sea = (x: number, y: number) => 34 + 88 * (.55 * fbm(x / 150 + 1.2 * fbm(x / 170, y / 170, 73, 3), y / 115, 74, 3) + .45 * fbm(x / 48, y / 40, 78, 3));
  const lie = (x: number, y: number) => { const a = top(x, y, spires), b = top(x, y, wild); return { h: Math.max(a.h, b.h) + 7 * fbm(x / 24, y / 24, 75), inside: a.inside }; };
  return {
    relief: 1.05, data: { spires },
    height(x, y) { return Math.max(lie(x, y).h, sea(x, y) * .24 + 57); },
    colour(x, y, h, slope) {
      const grain = fbm(x / 6, y / 6, 81, 3) - .45, big = fbm(x / 60, y / 60, 82), { h: rock, inside } = lie(x, y), c0 = sea(x, y);
      const cloud = mix([186, 204, 226], [255, 255, 255], step(62, 88, c0));
      let c = mix([112, 104, 108], [164, 152, 144], fbm(x / 16, y / 7, 83));
      if (inside < 2 && slope < .9) c = mix(mix([186, 172, 146], [204, 192, 166], big), [128, 142, 98], clamp((big - .47) * 5));
      else if (rock > 120 && slope < .8) c = mix(c, [120, 134, 104], .5);
      return mix(c, cloud, 1 - step(-6, 40, rock - c0 * .24 - 57)).map((v) => v + grain * 14 * step(0, 40, rock - c0)) as RGB;
    },
    build: (x, y, _h, slope) => lie(x, y).inside < -7 && slope < 1.1,
    fog: (x, y, h) => clamp((fbm(x / 170 + 2 * fbm(x / 260, y / 260, 76), y / 80, 77) - .5) * 3.2) * (h > 150 ? .22 : .75),
  };
};

const all: Record<string, () => Village> = { suna, kiri, iwa, kumo };
if (import.meta.main) for (const [name, make] of Object.entries(all)) if (!only.length || only.includes(name)) await paint(name, make(), 1400, 1300);

/** Works out the height of every point, lights it, and writes what the Python half needs. */
export async function paint(name: string, v: Village, W: number, H: number): Promise<void> {
  const h = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) h[y * W + x] = v.height(x, y);
  const rgb = new Uint8Array(W * H * 3), mask = new Uint8Array(W * H), wet = new Uint8Array(W * H), fog = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, z = h[i]!;
    const gx = (h[y * W + Math.min(W - 1, x + 1)]! - h[y * W + Math.max(0, x - 1)]!) / 2, gy = (h[Math.min(H - 1, y + 1) * W + x]! - h[Math.max(0, y - 1) * W + x]!) / 2;
    const slope = Math.hypot(gx, gy), n = Math.sqrt(1 + slope * slope);
    // light from the north-west, and what stands in its way
    let light = (.62 + .5 * v.relief * ((gx + gy) * .62 / n)) + .3 / n;
    let dark = 0;
    for (let k = 2; k < 130; k += k < 24 ? 2 : 5) {
      if (x < k || y < k) break;
      dark = Math.max(dark, h[(y - k) * W + x - k]! - z - k * 1.45);
      if (dark > 14) break;
    }
    light *= 1 - .4 * clamp(dark / 14);
    const c = v.colour(x, y, z, slope);
    for (let k = 0; k < 3; k++) rgb[i * 3 + k] = clamp(c[k]! * light + (light < .7 ? [0, 2, 7][k]! : 0), 0, 255);
    mask[i] = v.build(x, y, z, slope) ? 255 : 0;
    wet[i] = v.water?.(x, y, z) ? 255 : 0;
    fog[i] = 255 * clamp(v.fog?.(x, y, z) ?? 0);
  }
  await Promise.all([Bun.write(`${work}/${name}.rgb`, rgb), Bun.write(`${work}/${name}.build`, mask), Bun.write(`${work}/${name}.wet`, wet), Bun.write(`${work}/${name}.fog`, fog), Bun.write(`${work}/${name}.json`, JSON.stringify(v.data ?? {}))]);
}
