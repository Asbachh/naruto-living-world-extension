import { ink, n1, path } from "./draw";

/** Arms and legs for the drawn figures: straight bones, hard joints, one outline from shoulder to claws. */
type P = [number, number];
/** A joint of a limb: where its middle is, and half its width there. */
export type Joint = [number, number, number];
export interface Limb { joints: Joint[]; toes: Joint[][]; /** Where each edge's outline begins (0-1); before that the limb is part of the body. */ from: [number, number]; /** Which edge is in shadow. */ shade: 1 | -1; /** Shaggy stretch of the other or same edge. */ fur?: [1 | -1, number, number]; fill: string; dark: string; line?: string; /** 0 for none. */ claw?: number }

/** Straight bones from joint to joint with hard corners; only the thickness swells and narrows. Answers for points across it (-1 to 1 is edge to edge). */
export function sweep(joints: Joint[], fur?: Limb["fur"]) {
  const STEP = 8, last = joints.length - 1, J = (i: number) => joints[Math.max(0, Math.min(last, i))]!, mid: Joint[] = [];
  const bone = (i: number): P => { const a = J(Math.max(0, Math.min(last - 1, i))), b = J(Math.max(0, Math.min(last - 1, i)) + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let i = 0; i < last; i++) for (let k = 0; k < STEP; k++) {
    const t = k / STEP, [a, b, c, d] = [J(i - 1)[2], J(i)[2], J(i + 1)[2], J(i + 2)[2]];
    mid.push([J(i)[0] + (J(i + 1)[0] - J(i)[0]) * t, J(i)[1] + (J(i + 1)[1] - J(i)[1]) * t, 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)]);
  }
  mid.push(J(last));
  const N = mid.length - 1;
  // Where two bones meet: the way the corner points, how sharp it is, and which edge is inside the bend.
  const corner = (j: number) => { const [ux, uy] = bone(j - 1), [vx, vy] = bone(j), l = Math.hypot(ux + vx, uy + vy) || 1, cos = l / 2; return { nx: -(uy + vy) / l, ny: (ux + vx) / l, cos: Math.max(0.35, cos), inner: Math.sign(ux * vy - uy * vx) }; };
  const at = (i: number, share: number): string => {
    const [x, y, w] = mid[i]!, j = Math.round(i / STEP), near = J(j);
    if (j > 0 && j < last) {
      const c = corner(j), inside = Math.sign(share) === c.inner, reach = near[2] * Math.abs(share) * Math.sqrt(1 / c.cos ** 2 - 1);
      if (i === j * STEP || (inside && Math.hypot(x - near[0], y - near[1]) < reach)) { const k = near[2] * share * (inside ? 1 / c.cos : Math.min(1.300, 1 / c.cos)); return `${n1(near[0] + c.nx * k)} ${n1(near[1] + c.ny * k)}`; }
    }
    const [ux, uy] = bone(Math.floor(i / STEP)), k = w * share + (fur && share === fur[0] && i % 2 && i / N > fur[1] && i / N < fur[2] ? fur[0] * 8 : 0);
    return `${n1(x - uy * k)} ${n1(y + ux * k)}`;
  };
  const edge = (share: number | ((u: number) => number), a = 0, b = N) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => at(a + i, typeof share === "number" ? share : share((a + i) / N)));
  return { N, mid, at, edge };
}

/** One limb, shoulder to claws, as a single shape: it is outlined all at once and then filled, so no joint shows a seam. */
export function limb({ joints, toes, from, shade, fur, fill, dark, line = "#0d0709", claw = 24 }: Limb): string {
  const arm = sweep(joints, fur), fingers = toes.map((t) => sweep(t)), whole = (t: ReturnType<typeof sweep>) => `M${t.edge(1).join("L")}L${t.edge(-1).reverse().join("L")}z`;
  const claws = fingers.map((f) => { const [x, y, w] = f.mid[f.N]!, q = f.mid[f.N - 2]!, l = Math.hypot(x - q[0], y - q[1]), ux = (x - q[0]) / l, uy = (y - q[1]) / l, o = (a: number, b: number) => `${n1(x + ux * a - uy * b)} ${n1(y + uy * a + ux * b)}`; return `M${o(-3, w)}Q${o(claw * 0.5, w * 1.100)} ${o(claw, 0)}Q${o(claw * 0.4, -w * 0.6)} ${o(-3, -w)}z`; }).join("");
  const outline = `M${arm.edge(1, Math.round(from[0] * arm.N)).join("L")}L${arm.edge(-1, Math.round(from[1] * arm.N)).reverse().join("L")}`;
  const [px, py, pw] = arm.mid[arm.N]!, r = n1(pw * 0.92), palm = `M${n1(px - pw * 0.92)} ${n1(py)}a${r} ${r} 0 1 0 ${n1(pw * 1.840)} 0a${r} ${r} 0 1 0 ${n1(pw * -1.840)} 0z`;
  const shadow = (t: ReturnType<typeof sweep>, start: number) => { const a = Math.round(start * t.N); return `M${t.edge(shade, a).join("L")}L${t.edge((u) => shade * Math.min(1, 0.12 + 0.88 * Math.max(0, 1 - (u - start) / 0.22) ** 2 + 0.88 * Math.max(0, (u - 0.74) / 0.26) ** 1.500), a).reverse().join("L")}z`; };
  return `${claw ? path(claws, "#ece2d0", ` stroke="${line}" stroke-width="3" stroke-linejoin="round"`) : ""}${ink(outline, line, 7)}${ink(fingers.map(whole).join("") + palm, line, 7)}
    ${path(whole(arm), fill)}${path(palm, fill)}${fingers.map((f) => path(whole(f), fill)).join("")}${path(shadow(arm, Math.min(...from)), dark)}${fingers.map((f) => path(shadow(f, 0.25), dark)).join("")}${ink(fingers.map((f) => `M${f.at(3, shade)}L${f.at(8, shade)}M${f.at(9, -0.5)}L${f.at(10, 0.2)}`).join(""), line, 2, ` opacity=".7"`)}`;
}

/** The outline of a whole limb with its hand, for what surrounds it. */
export function hull({ joints, toes }: Pick<Limb, "joints" | "toes">): string {
  return [joints, ...toes].map((j) => { const t = sweep(j); return `M${t.edge(1).join("L")}L${t.edge(-1).reverse().join("L")}z`; }).join("");
}
