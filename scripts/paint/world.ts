/**
 * Paints the ground of the world map: terrain by country, relief and sea.
 * Everything is generated here from the outline in map-data.ts and the country
 * list below. Writes raw RGB plus the marks (mountains, trees, dunes) that
 * finish.py draws on top.
 *
 *   bun scripts/paint/world.ts <work folder>
 */
import { MAP_PATHS } from "../../src/frontend/map-data";
import { PLACES } from "../../src/shared/places";

const out = process.argv[2]!;
const [W, H] = [2100, 1757];
type RGB = [number, number, number];
interface Biome { low: RGB; high: RGB; ridge: number; rough: number; tree: number; pine: number; peak: number; dune: number; reed: number; snow: number }
const biome = (low: RGB, high: RGB, o: Partial<Biome>): Biome => ({ low, high, ridge: 0.25, rough: 0.35, tree: 0, pine: 0, peak: 0, dune: 0, reed: 0, snow: 0, ...o });
const B = {
  forest: biome([92, 124, 62], [128, 152, 78], { tree: 1, ridge: 0.2 }),
  wood: biome([128, 148, 84], [162, 170, 104], { tree: 0.45, ridge: 0.28 }),
  grass: biome([158, 172, 98], [188, 190, 118], { tree: 0.12, ridge: 0.2 }),
  desert: biome([222, 190, 128], [238, 212, 156], { dune: 1, ridge: 0.22, rough: 0.2 }),
  rock: biome([176, 146, 104], [204, 176, 130], { peak: 0.8, ridge: 1, rough: 0.7 }),
  high: biome([158, 142, 116], [196, 180, 148], { peak: 1, ridge: 1.1, rough: 0.7, pine: 0.12 }),
  cold: biome([178, 178, 158], [212, 210, 194], { peak: 0.6, pine: 0.4, ridge: 0.8, snow: 0.35 }),
  snow: biome([224, 230, 232], [246, 248, 246], { peak: 0.45, pine: 0.16, ridge: 0.7, snow: 1 }),
  marsh: biome([104, 128, 84], [136, 150, 98], { reed: 1, tree: 0.3, ridge: 0.05, rough: 0.2 }),
  rain: biome([120, 134, 112], [148, 158, 132], { reed: 0.4, tree: 0.2, ridge: 0.3 }),
  isle: biome([142, 162, 96], [178, 182, 118], { tree: 0.4, ridge: 0.45, peak: 0.12 }),
};
/** Countries: where, and what the land is like there. */
const SEEDS: Array<[number, number, keyof typeof B]> = [
  [760, 640, "forest"], [640, 690, "forest"], [840, 740, "forest"], [700, 780, "forest"], [900, 650, "wood"], [650, 620, "forest"], [800, 830, "forest"],
  [150, 900, "desert"], [330, 850, "desert"], [270, 1050, "desert"], [420, 1000, "desert"], [120, 1180, "desert"], [380, 1220, "desert"], [450, 760, "desert"], [520, 1050, "grass"], [505, 1150, "desert"],
  [200, 250, "rock"], [330, 220, "rock"], [280, 420, "high"], [420, 340, "rock"], [380, 500, "rock"], [200, 480, "high"], [470, 520, "rock"], [70, 230, "cold"], [80, 400, "high"], [80, 500, "high"], [90, 590, "wood"], [230, 580, "grass"], [160, 570, "grass"],
  [350, 650, "grass"], [450, 650, "rain"], [510, 600, "grass"], [580, 480, "wood"], [600, 560, "wood"], [540, 740, "wood"], [580, 860, "wood"],
  [720, 400, "cold"], [680, 460, "cold"], [740, 530, "grass"], [800, 545, "wood"], [860, 600, "wood"], [840, 490, "cold"],
  [1100, 300, "high"], [1150, 400, "high"], [1050, 420, "rock"], [1200, 230, "cold"], [1080, 180, "snow"], [1250, 150, "snow"], [960, 460, "rock"], [1180, 480, "rock"], [1020, 500, "wood"],
  [600, 100, "snow"], [700, 180, "snow"], [820, 120, "snow"], [740, 260, "snow"], [850, 220, "snow"],
  [1240, 740, "isle"], [1210, 790, "rain"], [1160, 700, "isle"], [1000, 830, "grass"], [900, 870, "wood"],
  [760, 950, "rock"], [720, 1080, "rock"], [780, 1050, "wood"], [730, 1200, "grass"], [800, 1300, "grass"],
  [1150, 950, "isle"], [1220, 970, "rock"], [1320, 1080, "isle"], [1340, 1200, "isle"],
  [1000, 1540, "isle"], [1080, 1510, "isle"], [820, 1480, "grass"], [1390, 1590, "isle"], [1310, 1458, "isle"], [938, 792, "wood"], [1360, 230, "cold"],
  [1400, 470, "grass"], [1530, 470, "wood"], [1480, 600, "wood"], [1460, 720, "grass"], [1640, 480, "forest"], [1640, 600, "marsh"], [1580, 560, "marsh"], [1700, 640, "marsh"], [1640, 680, "marsh"], [1770, 460, "grass"], [1790, 640, "wood"], [1770, 700, "grass"], [1850, 740, "forest"], [1920, 560, "rock"], [1960, 650, "high"], [2030, 730, "grass"], [2030, 540, "rock"],
];
/** Mountains the World book places: the Three Wolves, the Cemetery's, and Kirigakure's ridges. x, y, size, snow. */
const PEAKS: Array<[number, number, number, number]> = [
  [694, 412, 44, 1], [752, 412, 44, 1], [722, 452, 48, 1], [682, 368, 24, 0.8], [730, 350, 27, 0.8], [755, 366, 24, 0.8],
  [1206, 742, 27, 0], [1240, 764, 30, 0], [1226, 802, 28, 0], [1266, 790, 28, 0], [1268, 742, 26, 0], [1150, 706, 22, 0], [1184, 798, 20, 0],
];
const RIVERS: Array<Array<[number, number]>> = [
  [[640, 505], [622, 560], [606, 600], [612, 650], [592, 700], [600, 760], [585, 820], [596, 880], [590, 925]],
  [[694, 700], [740, 712], [790, 744], [840, 770], [905, 775]], [[270, 215], [300, 280], [350, 300], [395, 360], [452, 375], [505, 385]],
  [[125, 1160], [150, 1110], [95, 1040], [60, 960]], [[265, 1170], [285, 1230], [300, 1308]], [[1120, 330], [1160, 380], [1165, 430], [1205, 490]],
  [[470, 640], [478, 700], [492, 740], [506, 800], [512, 870], [506, 930], [540, 1000], [568, 1020]], [[1580, 520], [1600, 580], [1660, 620], [1650, 690]], [[1640, 560], [1720, 590], [1740, 650], [1700, 690]], [[1890, 560], [1910, 620], [1960, 690], [2000, 700]],
  [[1060, 1480], [1040, 1520], [1010, 1560], [1000, 1598]],
];

let seed = 7;
const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const lattice = Float32Array.from({ length: 65536 }, rnd);
const cell = (x: number, y: number) => lattice[((x * 73856093) ^ (y * 19349663)) & 65535]!;
function noise(x: number, y: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = cell(xi, yi), b = cell(xi + 1, yi), c = cell(xi, yi + 1), d = cell(xi + 1, yi + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const fbm = (x: number, y: number, n: number) => { let v = 0, a = 0.5, s = 0; for (let i = 0; i < n; i++) { v += a * noise(x, y); s += a; a /= 2; x = x * 2.03 + 17; y = y * 2.03 + 31; } return v / s; };
const ridged = (x: number, y: number, n: number) => { let v = 0, a = 0.5, s = 0; for (let i = 0; i < n; i++) { const r = 1 - Math.abs(noise(x, y) * 2 - 1); v += a * r * r; s += a; a /= 2; x = x * 2.1 + 9; y = y * 2.1 + 5; } return v / s; };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

/* land, by even-odd fill */
const land = new Uint8Array(W * H);
const shapes = MAP_PATHS.world.land.split("M").filter(Boolean).map((s) => s.replace("Z", "").split("L").map((p) => p.split(" ").map(Number) as [number, number]));
for (let y = 0; y < H; y++) {
  const xs: number[] = [];
  for (const p of shapes) for (let i = 0; i < p.length; i++) {
    const [ax, ay] = p[i]!, [bx, by] = p[(i + 1) % p.length]!;
    if (ay <= y + 0.5 !== by <= y + 0.5) xs.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
  }
  xs.sort((a, b) => a - b);
  for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.round(xs[i]!)); x < Math.min(W, xs[i + 1]!); x++) land[y * W + x] = 1;
}
/* The outline stops at the source map's frame; carry the land on past it. */
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const u = Math.max(40, Math.min(2060, x)), v = Math.max(40, Math.min(1716, y));
  if (u !== x || v !== y) land[y * W + x] = land[v * W + u]!;
}
/* distance to the coast, on both sides */
function distance(from: (i: number) => boolean): Float32Array {
  const d = new Float32Array(W * H).fill(1e6);
  for (let i = 0; i < d.length; i++) if (from(i)) d[i] = 0;
  const near = (i: number, j: number, c: number) => { if (d[j]! + c < d[i]!) d[i] = d[j]! + c; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (x) near(i, i - 1, 1); if (y) { near(i, i - W, 1); if (x) near(i, i - W - 1, 1.414); if (x < W - 1) near(i, i - W + 1, 1.414); } }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (x < W - 1) near(i, i + 1, 1); if (y < H - 1) { near(i, i + W, 1); if (x < W - 1) near(i, i + W + 1, 1.414); if (x) near(i, i + W - 1, 1.414); } }
  return d;
}
const toSea = distance((i) => !land[i]);
const toLand = distance((i) => !!land[i]);

/* country blend on a coarse grid */
const G = 6, gw = Math.ceil(W / G) + 1, gh = Math.ceil(H / G) + 1;
const keys = ["ridge", "rough", "tree", "pine", "peak", "dune", "reed", "snow"] as const;
const N = 6 + keys.length;
const grid = new Float32Array(gw * gh * N);
for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
  const x = gx * G + (fbm(gx / 14, gy / 14, 3) - 0.5) * 130, y = gy * G + (fbm(gx / 14 + 50, gy / 14 + 90, 3) - 0.5) * 130;
  const ds = SEEDS.map(([sx, sy]) => Math.hypot(sx - x, sy - y));
  const min = Math.min(...ds);
  let sum = 0;
  const at = (gy * gw + gx) * N;
  SEEDS.forEach(([, , k], i) => {
    const w = Math.exp(-(ds[i]! - min) / 16);
    if (w < 0.01) return;
    sum += w;
    const b = B[k];
    [...b.low, ...b.high, ...keys.map((q) => b[q])].forEach((v, j) => (grid[at + j]! += v * w));
  });
  for (let j = 0; j < N; j++) grid[at + j]! /= sum;
}
const sample = new Float32Array(N);
function ground(x: number, y: number): Float32Array {
  const gx = Math.min(gw - 2, Math.floor(x / G)), gy = Math.min(gh - 2, Math.floor(y / G)), fx = x / G - gx, fy = y / G - gy, a = (gy * gw + gx) * N;
  for (let j = 0; j < N; j++) sample[j] = mix(mix(grid[a + j]!, grid[a + N + j]!, fx), mix(grid[a + gw * N + j]!, grid[a + gw * N + N + j]!, fx), fy);
  return sample;
}

const height = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x;
  if (!land[i]) continue;
  const g = ground(x, y);
  const rise = clamp(toSea[i]! / 40);
  height[i] = rise * (8 + g[6]! * 46 * ridged(x / 95, y / 95, 5) + g[7]! * 16 * fbm(x / 26, y / 26, 4) + g[11]! * 5 * Math.sin((x * 0.5 + y) / 9 + fbm(x / 60, y / 60, 2) * 14));
}

const rgb = new Uint8Array(W * H * 3);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x;
  const grain = (cell(x, y) - 0.5) * 7 + (fbm(x / 240, y / 240, 3) - 0.5) * 22;
  let c: RGB;
  if (land[i]) {
    const g = ground(x, y);
    const t = clamp(fbm(x / 38 + 200, y / 38, 4) * 1.7 - 0.35);
    c = [mix(g[0]!, g[3]!, t), mix(g[1]!, g[4]!, t), mix(g[2]!, g[5]!, t)];
    const white = clamp(g[13]! * 1.1 + (height[i]! - 34) / 30 * g[13]!);
    c = [mix(c[0], 244, white * 0.55), mix(c[1], 247, white * 0.55), mix(c[2], 246, white * 0.55)];
    const dx = height[Math.min(i + 2, y * W + W - 1)]! - height[Math.max(i - 2, y * W)]!, dy = height[Math.min(H - 1, y + 2) * W + x]! - height[Math.max(0, y - 2) * W + x]!;
    const shade = clamp(1 - (dx + dy) * -0.028, 0.62, 1.24);
    const beach = clamp(1 - toSea[i]! / 7) * 0.5 * (1 - g[13]!);
    c = [mix(c[0] * shade, 232, beach), mix(c[1] * shade, 212, beach), mix(c[2] * shade, 164, beach)];
  } else {
    const d = toLand[i]! + (fbm(x / 50, y / 50, 3) - 0.5) * 26;
    const deep = 1 - Math.exp(-Math.max(0, d) / 95);
    c = [mix(134, 38, deep), mix(182, 92, deep), mix(178, 112, deep)];
    const swell = Math.sin(y / 5.5 + fbm(x / 70, y / 40, 3) * 16) * 0.5 + 0.5;
    const lift = swell ** 6 * 13 * clamp(fbm(x / 120 + 9, y / 120, 2) * 2 - 0.6);
    // Rings along the shore, like an inked chart.
    const e = toLand[i]!;
    const ring = [9, 18, 30].reduce((n, r, k) => n + clamp(1 - Math.abs(e - r) / 1.1) * (26 - k * 8), 0);
    c = [c[0] + lift + ring, c[1] + lift + ring, c[2] + lift + ring];
  }
  const edge = clamp(1 - Math.min(x, y, W - x, H - y) / 170) ** 2 * 0.34;
  for (let k = 0; k < 3; k++) rgb[i * 3 + k] = clamp((c[k]! + grain) * (1 - edge), 0, 255);
}
await Bun.write(`${out}/world.rgb`, rgb);

/* marks, thinned so none crowd a town */
const towns = PLACES.world.filter((p) => p.kind === "hidden" || p.kind === "site");
const clear = (x: number, y: number, r: number) => towns.every((p) => Math.hypot(p.x - x, p.y - y) > r) && PEAKS.every(([px, py, s]) => Math.hypot(px - x, py - s * 0.35 - y) > s * 0.55);
const marks: Array<[string, number, number, number, number]> = PEAKS.map((p) => ["peak", ...p]);
function scatter(kind: string, gap: number, col: number, size: [number, number], margin: number, keep: (x: number, y: number) => number = () => 1): void {
  const s = gap / 1.42, cw = Math.ceil(W / s), cells = new Map<number, [number, number]>();
  for (let n = 0; n < (W * H) / (gap * gap) * 9; n++) {
    const x = rnd() * W, y = rnd() * H, i = Math.floor(y) * W + Math.floor(x);
    if (!land[i] || toSea[i]! < margin || rnd() > ground(x, y)[col]! * keep(x, y) || !clear(x, y, 9 + size[1] * 0.55)) continue;
    const cx = Math.floor(x / s), cy = Math.floor(y / s);
    let ok = true;
    for (let a = -2; a <= 2 && ok; a++) for (let b = -2; b <= 2; b++) { const q = cells.get((cy + a) * cw + cx + b); if (q && Math.hypot(q[0] - x, q[1] - y) < gap) { ok = false; break; } }
    if (!ok) continue;
    cells.set(cy * cw + cx, [x, y]);
    marks.push([kind, Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(mix(size[0], size[1], rnd()) * 10) / 10, Math.round(ground(x, y)[13]! * 100) / 100]);
  }
}
const clump = (x: number, y: number) => clamp(fbm(x / 55 + 40, y / 55, 3) * 3.4 - 1.1);
scatter("peak", 30, 10, [24, 46], 20, (x, y) => clamp(ridged(x / 95, y / 95, 3) * 2.6 - 0.9));
scatter("tree", 7.5, 8, [7, 11], 6, clump);
scatter("pine", 11, 9, [8, 12], 7, clump);
scatter("dune", 40, 11, [22, 40], 24);
scatter("reed", 17, 12, [6, 9], 8);
const rivers = RIVERS.map((r) => {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i + 1 < r.length; i++) for (let t = 0; t < 12; t++) {
    const p = [r[Math.max(0, i - 1)]!, r[i]!, r[i + 1]!, r[Math.min(r.length - 1, i + 2)]!], u = t / 12;
    const at = (k: 0 | 1) => 0.5 * (2 * p[1]![k] + (p[2]![k] - p[0]![k]) * u + (2 * p[0]![k] - 5 * p[1]![k] + 4 * p[2]![k] - p[3]![k]) * u * u + (3 * p[1]![k] - p[0]![k] - 3 * p[2]![k] + p[3]![k]) * u * u * u);
    const x = at(0) + (noise(i * 3 + t / 4, r[0]![0]) - 0.5) * 12, y = at(1) + (noise(i * 3 + t / 4, r[0]![1] + 7) - 0.5) * 12;
    if (land[Math.round(y) * W + Math.round(x)]) pts.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
  }
  return pts;
});
await Bun.write(`${out}/world.json`, JSON.stringify({ marks, rivers, shapes }));
console.log(marks.length, "marks", Object.fromEntries(["peak", "tree", "pine", "dune", "reed"].map((k) => [k, marks.filter((m) => m[0] === k).length])));
