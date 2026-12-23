import type { TailKind } from "../shared/looks";
import { tail, type BeastArt } from "./beasts";
import { dice, n1, path } from "./draw";
import { along, lit, outline, puffs, tube, type Knot, type Tube } from "./figure";
import type { Paint } from "./host";

/** The tails behind a standing host. They leave the small of the back and spread to both sides. */
const ROOT = { x: 0, y: 420 };
interface Sweep { a: number; bend: number; wave: number; len: number; fat: number; dx?: number }
/** Knots along one tail: narrow at the root, swollen past the middle, drawn out to a curling tip. `a` is its first direction in degrees from straight up. */
function line({ a, bend, wave, len, fat, dx = 0 }: Sweep): Knot[] {
  const N = 12; let [x, y] = [ROOT.x + dx, ROOT.y];
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N, h = ((a + bend * t ** 1.500 + wave * Math.sin(t * Math.PI * 2)) * Math.PI) / 180;
    const k: Knot = [x, y, fat * (0.36 + 0.78 * Math.sin(Math.PI * Math.min(1, t * 0.92)) ** 1.100) * (t > 0.7 ? 1 - ((t - 0.7) / 0.3) ** 1.500 : 1)];
    x += (len / N) * Math.sin(h); y -= (len / N) * Math.cos(h); return k;
  });
}
const spread = (n: number) => Array.from({ length: n }, (_, i) => { const u = n === 1 ? 0.8 : (i / (n - 1)) * 2 - 1; return { i, u, k: Math.abs(u), side: Math.sign(u) || 1 }; }).sort((s, t) => t.k - s.k);
function sweeps(n: number): Sweep[] {
  if (n === 1) return [{ a: 104, bend: -196, wave: 0, len: 800, fat: 46 }];
  // The lowest tails swing out and up; the middle ones stand and curl away from the head.
const reach = Math.min(108, 58 + n * 7);
  return spread(n).map(({ i, u, k, side }) => k > 0.62 ? { a: side * (reach * k), bend: side * (i % 2 ? -104 : -78), wave: 0, len: 540, fat: 37, dx: u * 34 } : { a: u * reach + (k < 0.01 ? -34 : 0), bend: side * (n === 3 ? 60 : 62 - 58 * k), wave: i % 2 ? 12 : -12, len: 590, fat: n > 6 ? 30 : 35, dx: u * 34 });
}
/** Tails with a make of their own: tentacles, wings, blue fire, slug tails. */
function other(n: number, kind: TailKind, art: BeastArt): string {
  const wing = kind === "wing";
  return sweeps(n).map((s, i) => `<g class="tail" transform="translate(${n1(s.dx ?? 0)} ${ROOT.y}) scale(2.850)">${wing ? tail(kind, s.a, s.bend * 0.45, 158, art, "nlw-htail", 0, 0.74) : tail(kind, s.a, s.bend * (kind === "flame" ? 0.8 : 1.100), s.len / 2.850, art, "nlw-htail", s.wave || (i % 2 ? 9 : -9), 1)}</g>`).join("").replaceAll("#1a0602", art.dark);
}

/** Version 1: tongues of clear chakra, bright at the rim and cloudy within. The shroud boils their edges along with its own. */
export function clearTails(n: number, kind: TailKind, art: BeastArt, p: Paint, seed: number): string {
  if (!n) return "";
  if (kind !== "fur") return other(n, kind, art);
  const all = sweeps(n).map((s) => tube(line(s), 6)), r = dice(seed);
  return `<g class="haze" opacity=".6">${path(all.map((t) => t.d).join(""), p.mid)}</g>${all.map((t, i) => `<g class="tail">${lit(`t${i}`, t.d, p.deep, `<g class="soft" opacity=".6">${path(puffs(Array.from({ length: 10 }, () => t.at(0.1 + r() * 0.75, r() * 1.300 - 0.65)), i + 3, 13), p.mid)}</g>`, p.light, 24, 1)}</g>`).join("")}`;
}
/** Version 2: black and red like the hide, with chakra burning off them. */
export function bloodTails(n: number, kind: TailKind, art: BeastArt, p: Paint, seed: number, hide: string, blood: string): string {
  if (!n) return "";
  const r = dice(seed), all: Tube[] = kind === "fur" ? sweeps(n).map((s) => tube(line(s), 6)) : [];
  if (kind !== "fur") return other(n, kind, art);
  const smoke = all.flatMap((t) => Array.from({ length: 12 }, () => t.at(0.08 + r() * 0.9, r() < 0.5 ? -1.150 : 1.150)));
  return `<g class="soft" opacity=".6" filter="url(#nlw-hboil)">${path(puffs(smoke, seed, 20), p.mid)}</g>${all.map((t, i) => `<g class="tail">${outline([t.d], "#0c0303", 5)}${lit(`t${i}`, t.d, hide, `${path(along(t, r, 90, 0.11, 2.600), blood)}${path(along(t, r, 26, 0.24, 5, [-0.35, 0.75]), blood)}`, p.light, 11, 0.9)}</g>`).join("")}`;
}
