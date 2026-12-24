import type { TailKind } from "../shared/looks";
import { tail, type BeastArt } from "./beasts";
import { dice, n1, path } from "./draw";
import { along, lit, outline, puffs, tube, type Knot, type Tube } from "./figure";
import { wing } from "./garb";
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
/** Shortens a tail that would leave the card. `p` is how late it bends, `w` the room its width needs. */
function fit(s: Sweep, p: number, w: number): Sweep {
  const N = 24; let [x, y, wide, high] = [s.dx ?? 0, 0, 1, 1];
  for (let i = 0; i < N; i++) {
    const t = i / N, h = ((s.a + s.bend * t ** p + s.wave * Math.sin(t * Math.PI * 2)) * Math.PI) / 180;
    x += (s.len / N) * Math.sin(h); y += (s.len / N) * Math.cos(h); wide = Math.max(wide, Math.abs(x)); high = Math.max(high, y);
  }
  return { ...s, len: s.len * Math.min(1, (480 - w) / wide, (ROOT.y + 96 - w) / high) };
}
/** Tails with a make of their own: tentacles, wings, blue fire, slug tails. */
function other(n: number, kind: TailKind, art: BeastArt): string {
  const U = 2.850, one = (k: TailKind, s: Sweep, w: number, fat = 1) => { const c = fit(s, k === "tentacle" ? 2.600 : 2, w); return `<g class="tail" transform="translate(${n1(c.dx ?? 0)} ${ROOT.y}) scale(${U})">${tail(k, c.a, c.bend, c.len / U, art, "nlw-htail", c.wave, fat)}</g>`; };
  const all = kind === "wing"
    // The beetle has wings in pairs and one true tail.
    ? [...(n % 2 ? [one("silk", { a: 146, bend: -150, wave: 8, len: 560, fat: 0 }, 20, 1.200)] : []), ...Array.from({ length: Math.floor(n / 2) }, (_, i) => [1, -1].map((side) => one("wing", { a: side * (n < 4 ? 62 : 34 + (i * 62) / (Math.floor(n / 2) - 1)), bend: side * 10, wave: 0, len: 440, fat: 0 }, 74, 0.66))).flat()]
    : sweeps(n).map((s, i) => one(kind, n === 1 ? { ...s, bend: -215, len: 700 } : { ...s, bend: s.bend * (kind === "flame" ? 0.8 : 1.100), wave: s.wave || (i % 2 ? 9 : -9) }, kind === "flame" ? 20 : 34));
  return all.join("").replaceAll("#1a0602", art.dark);
}

/** Version 1: tongues of clear chakra, bright at the rim and cloudy within. The shroud boils their edges along with its own. */
export function clearTails(n: number, kind: TailKind, art: BeastArt, p: Paint, seed: number): string {
  if (!n) return "";
  if (kind !== "fur") return other(n, kind, art);
  const all = sweeps(n).map((s) => tube(line(fit(s, 1.500, 16)), 6)), r = dice(seed);
  return `<g class="haze" opacity=".6">${path(all.map((t) => t.d).join(""), p.mid)}</g>${all.map((t, i) => `<g class="tail">${lit(`t${i}`, t.d, p.deep, `<g class="soft" opacity=".6">${path(puffs(Array.from({ length: 10 }, () => t.at(0.1 + r() * 0.75, r() * 1.300 - 0.65)), i + 3, 13), p.mid)}</g>`, p.light, 24, 1)}</g>`).join("")}`;
}
/** Version 2: black and red like the hide, with chakra burning off them. */
export function bloodTails(n: number, kind: TailKind, art: BeastArt, p: Paint, seed: number, hide: string, blood: string, shape = sweeps(n)): string {
  if (!n) return "";
  if (kind === "wing") {
    const pairs = Math.floor(n / 2), last: Sweep = { a: 150, bend: -118, wave: 6, len: 470, fat: 17 };
    return `${n % 2 ? bloodTails(1, "fur", art, p, seed, hide, blood, [last]) : ""}${Array.from({ length: pairs }, (_, i) => { const one = wing(i, pairs, p.light, p.mid); return `<g class="tail">${one}</g><g class="tail" transform="scale(-1 1)">${one}</g>`; }).join("")}`;
  }
  if (kind !== "fur") return other(n, kind, art);
  const r = dice(seed), all: Tube[] = shape.map((s) => tube(line(fit(s, 1.500, 16)), 6));
  const smoke = all.flatMap((t) => Array.from({ length: 12 }, () => t.at(0.08 + r() * 0.9, r() < 0.5 ? -1.150 : 1.150)));
  return `<g class="soft" opacity=".6" filter="url(#nlw-hboil)">${path(puffs(smoke, seed, 20), p.mid)}</g>${all.map((t, i) => `<g class="tail">${outline([t.d], "#0c0303", 5)}${lit(`t${i}`, t.d, hide, `${path(along(t, r, 90, 0.11, 2.600), blood)}${path(along(t, r, 26, 0.24, 5, [-0.35, 0.75]), blood)}`, p.light, 11, 0.9)}</g>`).join("")}`;
}
