import type { Beast } from "../shared/powers";
import type { BeastLook, TailKind } from "../shared/looks";
import { BEASTS, dye, tail, type BeastArt } from "./beasts";
import { dice, ink, linear, n1, path, radial } from "./draw";
import { hull, limb, sweep, type Joint, type Limb } from "./limb";
import { glowOf, toned } from "./own";
import { CROUCH, TITANS } from "./titans";

/** A jinchūriki wearing the beast's chakra. Drawn on a sheet 1134 wide, then scaled onto the card. */

const LINE = "#0d0709";
const flip = (inner: string) => `<g transform="matrix(-1 0 0 1 1134 0)">${inner}</g>`;
const both = (inner: string) => inner + flip(inner);
interface Paint { light: string; mid: string; deep: string }
/** The chakra of each stage. A beast the player recoloured, or an original one, brings its own. */
function chakraOf(b: Beast, look: BeastLook): Paint & { own: boolean } {
  if (b.name || look.hide) { const t = toned(look.hide ?? glowOf(b.name)); return { light: t.light, mid: t.mid, deep: t.deep, own: true }; }
  if (b.form === "mode") return b.tails === 9 || !BEASTS[b.tails] ? { light: "#fff3b0", mid: "#ffc62e", deep: "#d9730c", own: false } : { ...toned(BEASTS[b.tails]!.color), own: false };
  // Two-Tails burns blue; every other cloak is crimson.
  return b.tails === 2 ? { light: "#bfeaff", mid: "#2f86ee", deep: "#0f2f86", own: false } : { light: "#ff6424", mid: "#dc2a12", deep: "#3d0805", own: false };
}

/** Tongues of chakra that rise around the host. */
function flames(k: number, count: number, seed: number): string {
  const r = dice(seed);
  return Array.from({ length: count }, (_, i) => {
    const u = (i / (count - 1)) * 2 - 1, x = 567 + u * 400 * k, y = 720 - (1 - u * u) * 120, h = (420 + r() * 250) * (1 - Math.abs(u) * 0.4) * k, lean = u * 150 + (r() - 0.5) * 80, w = 84 + r() * 40;
    return `M${n1(x - w)} ${n1(y)}C${n1(x - w * 0.9)} ${n1(y - h * 0.4)} ${n1(x + lean * 0.3)} ${n1(y - h * 0.55)} ${n1(x + lean)} ${n1(y - h)}C${n1(x + lean * 0.6 + w * 0.6)} ${n1(y - h * 0.55)} ${n1(x + w * 1.200)} ${n1(y - h * 0.4)} ${n1(x + w)} ${n1(y)}z`;
  }).join("");
}

/* ---------- the head, for every stage that still has a face ---------- */

const HAIR = "M500 196L488 158 470 150 484 128 462 108 492 106 468 34 516 74 522 40 544 72 567 34 590 72 612 40 618 74 666 34 642 106 672 108 650 128 664 150 646 158 634 196 624 150 606 166 598 134 582 156 567 128 552 156 536 134 528 166 510 150z";
const FACE = "M567 92C526 94 508 124 510 166 512 200 526 224 552 240L567 244 582 240C608 224 622 200 624 166 626 124 608 94 567 92z";
interface Features { skin: string; hair: string; line: string; edge: string; shade: string; white: string; iris: string; brow: string; mouth: string }
const head = (f: Features) => `${path(FACE, f.skin, ` stroke="${f.line}" stroke-width="5"`)}${path("M624 166C622 200 608 224 582 240L567 244 566 236C590 226 604 204 606 176z", f.shade, ` opacity=".6"`)}
    ${both(`${path("M580 186L618 174C617 192 604 200 586 197z", f.white)}<circle cx="600" cy="186" r="8.500" fill="${f.iris}"/><ellipse cx="600" cy="186" rx="2.400" ry="8" fill="${LINE}"/>${ink("M576 184L622 170", f.brow, 6)}${ink("M590 199L610 194", f.shade, 3)}`)}${ink("M567 192L563 208 570 209", f.shade, 4)}${f.mouth}
    ${path(HAIR, f.hair, ` stroke="${f.edge}" stroke-width="5" stroke-linejoin="round"`)}${ink("M486 62L516 112M648 62L618 112M546 84L550 122M588 84L584 122M520 88L530 126M614 88L604 126", f.shade, 5, ` opacity=".8"`)}`;

/* ---------- on all fours, hands planted: both cloaks ---------- */

type Stance = Omit<Limb, "fill" | "dark">;
/** Right half of the crouch, seen from the front: long arms wide apart, the legs behind and between them. */
const ARM: Stance = {
  joints: [[672, 326, 50], [796, 440, 33], [814, 466, 36], [850, 596, 22], [858, 626, 30]],
  toes: [[[876, 622, 11], [926, 624, 12], [966, 640, 7]], [[874, 636, 12], [918, 652, 12], [950, 672, 7]], [[860, 642, 12], [882, 668, 12], [894, 690, 7]], [[840, 634, 11], [818, 656, 11], [806, 680, 7]]],
  from: [0.12, 0.04], shade: 1, claw: 24,
};
const LEG: Stance = {
  joints: [[612, 420, 56], [712, 494, 40], [720, 516, 38], [690, 606, 21], [700, 628, 24]],
  toes: [[[714, 624, 10], [748, 630, 11], [774, 644, 7]], [[708, 634, 11], [734, 650, 11], [752, 668, 6]], [[694, 636, 10], [700, 660, 10], [704, 676, 6]]],
  from: [0.1, 0.1], shade: -1, claw: 18,
};
const TRUNK = "M567 236C498 236 438 266 420 328 428 402 468 452 504 478 536 494 598 494 630 478 666 452 706 402 714 328 696 266 636 236 567 236z";
/** Chakra ears, horns or feelers over the head, right half, by number of tails. */
const CREST: Record<number, string> = {
  1: "M594 96C602 46 640 24 672 40 694 60 684 112 636 150z", 2: "M588 88L668-14C682 40 676 100 636 150z", 3: "M584 88L612 18 622 74 666 30 652 96 694 84 632 156z",
  4: "M584 88C628 72 648 26 628-30 676 6 690 78 636 150z", 5: "M578 84L632-54C640-4 634 50 604 102zM608 100C650 76 680 68 708 76 690 110 666 132 636 150z", 6: "M588 86C596 36 622-10 666-36 688-40 690-16 672-10 640 10 622 48 624 110z",
  7: "M584 88L640 12 646-50C674-4 674 50 636 128z", 8: "M600 98C666 98 712 58 708-22 748 50 724 130 636 164z", 9: "M584 88L694-76C706 0 692 88 636 158z", 10: "M584 88L630-24 640 60 694 26 636 154z",
};
const crestOf = (b: Beast, look: BeastLook) => CREST[look.shape ? { wolf: 2, dragon: 8, serpent: 3, bird: 7, shade: 9 }[look.shape] : b.name ? 2 : b.tails] ?? CREST[9]!;

interface Plume { x: number; y: number; a: number; bend: number; len: number; wave: number; fat: number }
/** One tail of chakra: narrow at the root, swollen in the middle, drawn out to a curling tip. Answers for points on it (0-1 along, -1 to 1 across). */
function plume(q: Plume, lumps: number, seed: number) {
  const N = 40, r = dice(seed), turnAt = r() * 6, mid: Array<[number, number, number, number]> = [];
  let [x, y] = [q.x, q.y];
  for (let i = 0; i <= N; i++) {
    const t = i / N, h = ((q.a + q.bend * t * t + q.wave * Math.sin(t * Math.PI * 2)) * Math.PI) / 180;
    mid.push([x, y, h, q.fat * Math.sin(Math.PI * (0.13 + 0.87 * t)) ** 0.9 * (1 + lumps * Math.sin(t * 19 + turnAt) * (1 - t))]);
    x += (q.len / N) * Math.sin(h); y -= (q.len / N) * Math.cos(h);
  }
  const at = (t: number, share: number, less = 0) => { const [cx, cy, h, w] = mid[Math.round(Math.max(0, Math.min(1, t)) * N)]!, k = Math.max(0, w - less) * share; return [cx + k * Math.cos(h), cy + k * Math.sin(h)] as const; };
  const pt = (t: number, share: number, less = 0) => at(t, share, less).map(n1).join(" ");
  const shape = (less = 0) => { const all = mid.map((_, i) => i / N); return `M${all.map((t) => pt(t, -1, less)).join("L")}L${all.reverse().map((t) => pt(t, 1, less)).join("L")}z`; };
  return { at, pt, shape, r };
}
/** How the tails stand: one curls over the host's back, more of them spread like a fan. */
function fan(n: number, x: number, y: number): Plume[] {
  if (n === 1) return [{ x: x - 40, y: y + 20, a: -84, bend: 236, len: 800, wave: 0, fat: 70 }];
  const span = Math.min(104, 34 + n * 11);
  return Array.from({ length: n }, (_, i) => { const u = (i / (n - 1)) * 2 - 1, side = Math.sign(u) || 1, k = Math.abs(u); return { x: x + u * 46, y, a: u * span, bend: side * (i % 2 ? 62 : -58 * k - 12), len: 380 + 130 * k, wave: i % 2 ? 9 : -9, fat: n > 6 ? 42 : 52, k }; }).sort((p, q) => q.k - p.k);
}
/** Ragged puffs of chakra that burn off an edge. */
const puffs = (spots: ReadonlyArray<readonly [number, number]>, r: () => number) => spots.map(([x, y]) => { const size = 12 + r() * 20; return `M${Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2, d = size * (0.35 + r() * 0.9); return `${n1(x + Math.cos(a) * d)} ${n1(y + Math.sin(a) * d * 1.300)}`; }).join("L")}z`; }).join("");
/** The tails of either cloak. The first is clear with a burning rim, the second black and red like the hide. */
function tails(b: Beast, n: number, kind: TailKind, art: BeastArt, p: Paint, dark: boolean, x = 567, y = 300): string {
  if (!n) return "";
  if (kind !== "fur") return Array.from({ length: n }, (_, i) => { const u = n === 1 ? 0.6 : (i / (n - 1)) * 2 - 1, side = Math.sign(u) || 1; return { k: Math.abs(u), svg: `<g class="tail" transform="translate(${n1(x + u * 50)} ${y}) scale(3)">${tail(kind, u * Math.min(100, 34 + n * 11), side * (i % 2 ? 78 : -52), 150 + (i % 2) * 14, art, "nlw-htail", i % 2 ? 9 : -9, kind === "wing" ? 0.7 : 1.250)}</g>` }; }).sort((s, t) => t.k - s.k).map((t) => t.svg).join("").replaceAll("#1a0602", art.dark);
  const all = fan(n, x, y).map((q, i) => plume(q, dark ? 0 : 0.05, b.tails * 31 + i));
  if (!dark) return `<g class="soft" opacity=".6">${path(all.map((t) => t.shape(-12)).join(""), p.mid)}</g>${all.map((t) => `<g class="tail">${path(t.shape(), p.light)}${path(t.shape(11), p.mid)}<g class="soft">${path(t.shape(17), p.deep)}</g>${ink(Array.from({ length: 7 }, () => { const [cx, cy] = t.at(0.18 + t.r() * 0.55, t.r() * 1.200 - 0.6), d = 5 + t.r() * 6; return `M${n1(cx)} ${n1(cy)}a${n1(d)} ${n1(d * 1.300)} 0 1 1 ${n1(d)} ${n1(d * 1.200)}`; }).join(""), p.light, 3, ` opacity=".75"`)}</g>`).join("")}`;
  const wisps = all.flatMap((t) => Array.from({ length: 11 }, () => t.at(0.1 + t.r() * 0.85, t.r() < 0.5 ? -1.200 : 1.200)));
  return `${path(puffs(wisps, dice(b.tails + n)), p.mid, ` class="soft" opacity=".6"`)}${all.map((t) => `<g class="tail">${path(t.shape(), HIDE, ` stroke="${p.light}" stroke-width="6" stroke-linejoin="round"`)}${path(t.shape(6), "none", ` stroke="${BLOOD}" stroke-width="7" opacity=".55"`)}${ink(Array.from({ length: 74 }, () => { const u = t.r() * 0.86, k = t.r() * 1.700 - 0.85, l = 0.04 + t.r() * 0.08; return `M${t.pt(u, k)}L${t.pt(u + l / 2, k * 1.040)} ${t.pt(u + l, k)}`; }).join(""), BLOOD, 5)}</g>`).join("")}`;
}
const TAIL_OF: Record<number, TailKind> = { 2: "flame", 6: "slug", 7: "wing", 8: "tentacle" };

/* ---------- Version 1: the host inside a clear, boiling shroud ---------- */

const SNARL = `${path("M543 222C556 212 578 212 591 222L586 236C575 228 559 228 548 236z", "#f6e6d2", ` stroke="${LINE}" stroke-width="4" stroke-linejoin="round"`)}${path("M546 220L551 237 558 219zM588 220L583 237 576 219z", "#fffaf0", ` stroke="${LINE}" stroke-width="2"`)}${ink("M567 215V228", LINE, 2.500)}`;
const SLEEVE: Joint[] = [[668, 322, 55], [796, 440, 42], [816, 472, 44], [830, 524, 38]];
/** The host keeps their own clothes and skin; the chakra is only laid over them. Before the first tail it just seeps out. */
function shroud(b: Beast, look: BeastLook, p: Paint): string {
  const cloth = "url(#nlw-hcloth)", dark = "#120d12", crest = crestOf(b, look), near = (inner: string) => `<g transform="translate(-28.350 168) scale(1.050)">${inner}</g>`;
  const shape = `<g id="nlw-hshape">${both(`<path d="${hull(ARM)}${hull(LEG)}"/>`)}<path d="${TRUNK}"/>${near(`<path d="${HAIR}"/><path d="${FACE}"/>${b.out ? both(`<path d="${crest}" transform="translate(66 44)"/>`) : ""}`)}</g>`;
  const coat = (w: number, c: string, more = "") => `<use href="#nlw-hshape" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${more}/>`;
  const marks = b.tails === 9 && !b.name ? both(ink("M602 200L620 195M601 209L619 210M596 218L612 225", "#3a1410", 4)) : "";
  const aura = b.out ? `${coat(74, p.mid, ` class="soft" opacity=".7"`)}${coat(58, p.light)}${coat(46, p.mid)}${coat(34, p.deep, ` class="soft"`)}${near(both(ink(crest, p.light, 5, ` opacity=".8" transform="translate(66 44)"`)))}` : `<g class="blaze">${path(flames(0.92, 11, 5), p.mid, ` opacity=".5"`)}${path(flames(0.6, 9, 6), p.light, ` opacity=".34"`)}</g>`;
  return `<defs>${shape}</defs>${aura}
    ${both(limb({ ...LEG, fill: cloth, dark, claw: 0 }))}${path(TRUNK, cloth, ` stroke="${LINE}" stroke-width="7"`)}${path("M430 372C446 424 474 456 504 478 536 494 598 494 630 478 660 456 688 424 704 372 660 420 474 420 430 372z", dark, ` opacity=".85"`)}
    ${both(`${limb({ ...ARM, fill: "url(#nlw-hskin)", dark: "#7a3a24" })}${limb({ joints: SLEEVE, toes: [], from: [0.16, 0.06], shade: 1, fill: cloth, dark, claw: 0 })}${ink("M794 516C808 526 838 524 862 508", dark, 6)}${ink("M690 300C706 318 716 336 720 356", dark, 5)}`)}
    ${near(`${head({ skin: "url(#nlw-hskin)", hair: "url(#nlw-hhair)", line: LINE, edge: LINE, shade: "#6a3626", white: "#fff4e4", iris: "#f0200e", brow: LINE, mouth: SNARL })}${marks}`)}${b.out ? coat(8, p.mid, ` opacity=".24"`) : `<use href="#nlw-hshape" fill="${p.mid}" opacity=".1"/>`}`;
}

/* ---------- Version 2: blood for skin ---------- */

const HIDE = "url(#nlw-hhide)", BLOOD = "#120203";
const WILD = "M567 212C556 212 548 214 540 218L518 190 517 224 482 206 492 238 456 238 476 262C466 282 464 306 468 330L450 346 474 356C482 394 512 426 542 436L567 440 592 436C622 426 652 394 660 356L684 346 666 330C670 306 668 282 658 262L678 238 642 238 652 206 617 224 616 190 594 218C586 214 578 212 567 212z";
/** Glowing teeth, points both ways, the corners pulled down. */
const fangs = (y: number, half: number, drop: number, h: number, count = 13) => { const at = (i: number, up: number) => { const u = (i / count) * 2 - 1, long = i % 2 === up ? h : h * 0.2; return `${n1(567 + u * half)} ${n1(y + drop * u * u + (up ? -long : long))}`; }, all = Array.from({ length: count + 1 }, (_, i) => i); return `M${all.map((i) => at(i, 1)).join("L")}L${all.reverse().map((i) => at(i, 0)).join("L")}z`; };
/** A long bone with a knob at each end. */
function bone(x: number, y: number, u: number, v: number, w: number): string {
  const l = Math.hypot(u - x, v - y), nx = (-(v - y) / l) * w, ny = ((u - x) / l) * w, mx = (x + u) / 2, my = (y + v) / 2, o = (a: number, b: number, k: number) => `${n1(a + nx * k)} ${n1(b + ny * k)}`;
  return `M${o(x, y, 1)}Q${o(mx, my, 0.3)} ${o(u, v, 1)}A${w} ${w} 0 0 0 ${o(u, v, -1)}Q${o(mx, my, -0.3)} ${o(x, y, -1)}A${w} ${w} 0 0 0 ${o(x, y, 1)}z`;
}
/** Kurama's host is feral flesh from the fourth tail and grows a skeleton at the sixth, which burns through at the seventh. Other beasts show their bones at once. */
function flesh(b: Beast, look: BeastLook, p: Paint): string {
  const kurama = b.tails === 9 && !b.name, bare = !kurama || b.out >= 6, burning = kurama && b.out === 7, crest = crestOf(b, look);
  const BONE = "url(#nlw-hbone)", edge = ` stroke="${burning ? p.deep : "#1c0806"}" stroke-width="4" stroke-linejoin="round"`, curve = (d: string, w: number) => ink(d, "#1c0806", w + 7) + ink(d, burning ? "#ff9c80" : "#e6dac2", w);
  const skin = { fill: HIDE, dark: BLOOD, line: p.light }, hide = (l: Stance) => limb({ ...l, ...skin }) + path(hull(l), "url(#nlw-hstreak)");
  const r = dice(4), arm = sweep(ARM.joints), smoke = Array.from({ length: 16 }, () => { const [x, y] = arm.at(Math.round(r() * arm.N), r() < 0.7 ? -1.300 : 1.300).split(" ").map(Number); return [x!, y!] as const; });
  const over = `translate(-56.700 128) scale(1.100)`, ears = both(`<path d="${crest}" transform="${over}" fill="${bare && !kurama ? BONE : HIDE}" stroke="${bare && !kurama ? "#1c0806" : p.light}" stroke-width="5" stroke-linejoin="round"/>${bare && !kurama ? "" : `<path d="${crest}" transform="${over}" fill="url(#nlw-hstreak)"/>`}`);
  const arch = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - i / 12), x = 500 + Math.cos(a) * 66, y = 262 - Math.sin(a) * 122; return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1((Math.atan2(-Math.cos(a) * 122, -Math.sin(a) * 66) * 180) / Math.PI + 90)})">${path("M-20-12C-8-16 8-16 20-12L30-3 20 13C8 16-8 16-20 13L-26-2z", BONE, edge)}</g>`; }).join("");
  const skull = `${path("M532 430L602 430 616 470 594 498 567 508 540 498 518 470z", BLOOD, ` stroke="${p.mid}" stroke-width="5"`)}<g class="lit">${path(fangs(472, 36, 8, 13, 9), "#fff4e6")}</g>${both(`${path("M566 194C606 194 636 214 642 250L668 288 656 320 630 338 616 376 606 428 592 450 566 456z", BONE)}${ink("M567 194C606 194 636 214 642 250L668 288 656 320 630 338 616 376 606 428 592 450 567 456", "#1c0806", 5)}${path("M582 296L640 266C648 300 632 328 602 332 588 324 582 310 582 296z", BLOOD)}${path("M567 380L582 396 578 424 567 414z", BLOOD)}${path("M604 424L598 486 584 448z", BONE, edge)}${ink("M582 250L604 232 600 214M622 344L608 362M590 342L588 372", "#8a6a4c", 4)}<g class="lit"><circle cx="608" cy="304" r="8" fill="#fff8ee"/></g>`)}`;
  const face = `<g class="soft">${path("M567 270C516 268 488 286 490 322 498 382 526 412 567 414 608 412 636 382 644 322 646 286 618 268 567 270z", BLOOD, ` opacity=".85"`)}</g><g class="lit">${both(`<ellipse cx="607" cy="304" rx="14" ry="17" fill="#fffaf4"/>`)}${path(fangs(354, 60, 36, 21), "#fffaf4")}</g>`;
  return `${path(puffs([...smoke, ...smoke.map(([x, y]) => [1134 - x, y] as const)], r), p.mid, ` class="soft" opacity=".55"`)}${both(limb({ ...LEG, ...skin, fill: "#2a0504" }))}
    ${path(TRUNK, HIDE, ` stroke="${p.light}" stroke-width="7"`)}${path(TRUNK, "url(#nlw-hstreak)")}${path("M426 360C444 420 474 456 504 478 536 494 598 494 630 478 660 456 690 420 708 360 650 400 484 400 426 360z", BLOOD, ` opacity=".9"`)}${bare ? both(curve("M626 388C660 384 690 392 700 408M622 418C650 414 672 422 680 438M612 446C632 444 648 450 654 462", 10)) : ""}
    ${both(`${hide(ARM)}${bare ? `${path("M628 262L700 282 734 330 706 344 664 318z", BONE, edge)}${path(bone(690, 334, 792, 432, 15), BONE, edge)}${path(bone(806, 470, 842, 586, 10) + bone(830, 462, 864, 584, 10), BONE, edge)}${curve("M876 624L924 625M874 638L914 651M860 646L880 667M842 638L820 657", 7)}` : ""}`)}
    ${ears}${bare && kurama ? arch : ""}${path(WILD, HIDE, ` stroke="${p.light}" stroke-width="6" stroke-linejoin="round"`)}${path(WILD, "url(#nlw-hstreak)")}${bare ? skull : face}`;
}

/** At the eighth tail the fox is whole but for its skin: Kurama's own body in bare muscle, on the card's own scale. */
function skinless(): string {
  const fox = TITANS[9]!, place = `transform="translate(170 140) matrix(-.3 0 0 .3 101 -186)"`;
  const fibres = (l: Stance, count: number) => { const t = sweep(l.joints); return Array.from({ length: count }, (_, i) => `M${t.edge(((i + 0.5) / count) * 1.700 - 0.85, 2, t.N - 2).join("L")}`).join(""); };
  const ridge = Array.from({ length: 13 }, (_, i) => { const u = i / 12, x = 238 + u * 280, y = 304 - Math.sin(Math.min(1, u * 2.400) * Math.PI / 2) * 40 + Math.max(0, u - 0.35) * 176; return `M${n1(x - 14)} ${n1(y + 12)}C${n1(x - 12)} ${n1(y - 20)} ${n1(x + 12)} ${n1(y - 22)} ${n1(x + 14)} ${n1(y + 12)}z`; }).join("");
  return `<g ${place}>${path(ridge, "#dcbda4", ` stroke="#3a1a18" stroke-width="4"`)}</g><g filter="url(#nlw-hmeat)"><g transform="translate(170 140)">${fox.torso}</g></g><g ${place}>${ink([CROUCH.farArm, CROUCH.leg, CROUCH.arm].map((l) => fibres(l, 5)).join(""), "#4a2422", 4, ` opacity=".7"`)}${ink("M250 330C290 300 350 300 400 330M246 356C300 326 360 330 430 366M256 384C310 356 380 364 456 400M270 412C330 388 390 396 450 430", "#4a2422", 4, ` opacity=".65"`)}</g><g transform="translate(170 122) scale(.98)"><g filter="url(#nlw-hmeat)">${fox.head}</g>${fox.eyes}</g>`;
}

/* ---------- upright: chakra mode ---------- */

const SIDE_ARM: Omit<Limb, "fill" | "dark"> = {
  joints: [[684, 320, 50], [804, 456, 38], [812, 486, 42], [806, 584, 27], [804, 618, 29]],
  toes: [[[820, 610, 10], [838, 644, 11], [830, 676, 8]], [[810, 624, 11], [816, 666, 11], [806, 694, 8]], [[798, 624, 11], [794, 664, 11], [786, 690, 8]], [[786, 612, 10], [768, 640, 11], [770, 668, 8]]],
  from: [0.14, 0.04], shade: 1, claw: 0,
};
/** A curved bead, the mark on the collar. */
const BEAD = "M-9 0A9 9 0 1 1 7 5.500C5 13-1 18-10 19-3 14-1 11-1.500 8.800A9 9 0 0 1-9 0z";
function shining(p: Paint, orbs: boolean, line: string): string {
  const K = "#1c0d05", paint = { fill: "url(#nlw-hgold)", dark: p.deep, line };
  // The coat hangs open: a panel each side, its hem and shoulders burning.
  const coat = "M640 262L706 268C742 286 764 320 776 372L804 470 850 556 900 620 884 640 930 704H690C676 620 664 540 652 470 646 400 640 330 622 282z";
  const trim = "M622 272C642 330 650 400 656 470 666 540 680 620 694 704";
  const swirl = Array.from({ length: 46 }, (_, i) => { const a = i * 0.36, d = 4 + i * 0.95; return `${n1(567 + d * Math.cos(a))} ${n1(478 + d * Math.sin(a))}`; }).join("L");
  return `<g class="blaze">${path(flames(1, 13, 9), p.mid, ` opacity=".55"`)}${path(flames(0.74, 11, 10), p.light, ` opacity=".6"`)}</g>${orbs ? Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.080 + i * 0.105); return `<circle cx="${n1(567 + Math.cos(a) * 300)}" cy="${n1(330 + Math.sin(a) * 280)}" r="19" fill="#0b0708" stroke="#6d6470" stroke-width="3"/>`; }).join("") : ""}
    ${path("M600 540L486 560 470 704H664L648 560z", "url(#nlw-hgold)")}${path("M567 560L552 704H582z", p.deep)}
    ${path("M500 270C452 282 444 300 452 340L478 440 474 540 480 580H654L660 540 656 440 682 340C690 300 682 282 634 270z", "url(#nlw-hgold)", ` stroke="${line}" stroke-width="6"`)}${path("M548 226H586L590 262 634 272 567 300 500 272 544 262z", p.deep)}${path("M656 440L660 540 654 580H600C626 540 634 480 632 400L682 340z", p.deep, ` opacity=".55"`)}
    ${ink("M567 318V438M520 352C536 366 552 370 567 370 582 370 598 366 614 352M522 420C532 430 544 434 552 434M612 420C602 430 590 434 582 434", p.deep, 5)}
    ${both(`${path(coat, "url(#nlw-hcoat)", ` stroke="${line}" stroke-width="5" stroke-linejoin="round"`)}${path("M776 372L804 470 850 556 900 620 884 640 930 704H850C826 610 792 480 744 384z", p.mid, ` opacity=".8"`)}${ink(trim, K, 13)}${limb({ ...SIDE_ARM, ...paint, fill: "url(#nlw-hcoat)" })}${ink("M782 566C794 574 812 576 834 570M782 580C794 588 812 590 834 584", K, 6)}${ink("M724 330C748 340 768 356 782 378", K, 6)}`)}
    ${ink(`M${swirl}`, K, 8)}${ink("M567 420V432M567 524V552M513 446L526 454M621 446L608 454M513 512L526 503M621 512L608 503", K, 7)}
    ${path("M504 262C520 292 544 306 567 306 590 306 614 292 630 262L644 274C628 312 598 328 567 328 536 328 506 312 490 274z", K)}${[-62, -38, -13, 13, 38, 62].map((a, i) => { const t = (a * Math.PI) / 180; return `<g transform="translate(${n1(567 + Math.sin(t) * 86)} ${n1(272 + Math.cos(t) * 74)}) rotate(${-a}) scale(${i > 2 ? "-1.150" : "1.150"} 1.150)">${path(BEAD, K)}</g>`; }).join("")}
    ${head({ skin: "url(#nlw-hface)", hair: "url(#nlw-hcoat)", line, edge: line, shade: p.deep, white: "#fffaf0", iris: "#e0480a", brow: K, mouth: ink("M551 223C560 221 574 221 583 223", line, 5) })}`;
}

/** The host in the stage the header names. */
export function hostArt(b: Beast, look: BeastLook = {}, orbs = false): string {
  const p = chakraOf(b, look), mode = b.form === "mode", dark = b.form === "flesh", kurama = b.tails === 9 && !b.name, meat = dark && kurama && !look.shape && b.out >= 8, burning = dark && kurama && b.out === 7;
  const art: BeastArt = { name: "", tail: "fur", color: dark ? "#7a120a" : p.mid, dark: dark ? "#2a0504" : p.deep, tip: dark ? p.mid : p.light };
  const kind = look.tails ?? (b.name ? "fur" : TAIL_OF[b.tails] ?? "fur");
  const n = b.out || (dark ? (kurama ? 4 : b.tails) : 0);
  const roll = dice(21), embers = Array.from({ length: 24 }, () => `<circle cx="${n1(roll() * 340)}" cy="${n1(10 + roll() * 180)}" r="${n1(0.4 + roll() * 1.400)}" opacity="${n1(0.2 + roll() * 0.7)}"/>`).join("");
  // Short black strokes over the red, as if the skin were boiling blood. Strokes that cross the edge of the tile come back in on the other side.
  const grain = dice(77), streaks = Array.from({ length: 120 }, () => { const x = grain() * 150, y = grain() * 150, l = 8 + grain() * 17, q = (grain() - 0.5) * 16; return [0, 150, -150].flatMap((dx) => [0, 150, -150].map((dy) => [x + dx, y + dy] as const)).filter(([u, v]) => u > -14 && u < 164 && v > -32 && v < 154).map(([u, v]) => `M${n1(u)} ${n1(v)}q${n1(q)} ${n1(l * 0.4)} ${n1(q * 0.5)} ${n1(l)}`).join(""); }).join("");
  const defs = mode
    ? `${linear("nlw-hgold", `x1="0" y1="0" x2="0" y2="1"`, `0 ${p.mid}`, `1 ${p.deep}`)}${linear("nlw-hcoat", `x1="0" y1="0" x2="0" y2="1"`, `0 ${p.light}`, `.5 ${p.mid}`, `1 ${p.light}`)}${linear("nlw-hface", `x1="0" y1="0" x2="0" y2="1"`, `0 ${p.mid}`, `1 ${p.light}`)}`
    : dark
      ? `${linear("nlw-hhide", `gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="700"`, ...(burning ? ["0 #2a0605", "1 #3d0906"] : p.own ? [`0 ${p.mid}`, `1 ${p.deep}`] : ["0 #b81c0c", ".5 #d02410", "1 #a0160a"]))}<pattern id="nlw-hstreak" width="150" height="150" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">${ink(streaks, BLOOD, 5)}</pattern>${linear("nlw-hbone", `x1="0" y1="0" x2="0" y2="1"`, ...(burning ? ["0 #ffe0d0", "1 #ff8a6c"] : ["0 #f6efe0", "1 #c4ae8c"]))}${meat ? dye("nlw-hmeat", "#c87864") : ""}`
      : `${linear("nlw-hcloth", `gradientUnits="userSpaceOnUse" x1="0" y1="240" x2="0" y2="690"`, "0 #5a4650", "1 #2c2028")}${linear("nlw-hskin", `x1="0" y1="0" x2="0" y2="1"`, "0 #c98a64", "1 #e0a87c")}${linear("nlw-hhair", `x1="0" y1="0" x2="0" y2="1"`, "0 #57403a", "1 #221516")}`;
  const figure = mode ? shining(p, orbs, kurama && !p.own ? "#7a3f06" : p.deep) : `<g transform="translate(${dark ? "45.400 52" : "68 82"}) scale(${dark ? 0.92 : 0.88})">${ink("M150 650C260 610 380 596 567 596 754 596 874 610 984 650M90 690C240 634 380 622 567 622 754 622 894 634 1044 690", p.light, 5, ` opacity=".22"`)}${tails(b, n, kind, art, p, dark)}${dark ? flesh(b, look, p) : shroud(b, look, p)}</g>`;
  return `<svg viewBox="0 0 340 206" class="nlw-art nlw-host ${b.form}" style="--glow:${dark ? "#c41c0c" : p.mid}" aria-hidden="true"><defs>${radial("nlw-htail", `gradientUnits="userSpaceOnUse" cx="0" cy="0" r="150"`, `0 ${art.dark}`, `.55 ${art.color}`, `1 ${art.tip}`)}${defs}${linear("nlw-hfall", `x1="0" y1="0" x2="0" y2="1"`, ".8 #050303 0", "1 #050303 .55")}</defs>
    <ellipse class="halo" cx="170" cy="112" rx="130" ry="80"/><g class="embers">${embers}</g>${meat ? `<g transform="scale(.3)">${tails(b, Math.min(n, 9), "fur", art, p, true, 613, 210)}</g>${skinless()}` : `<g transform="scale(.3)">${figure}</g>`}<rect width="340" height="206" fill="url(#nlw-hfall)"/></svg>`;
}

/** What sets Kurama's avatar apart from the fox himself: gold chakra all through, marks on the shoulders, and his host standing on its brow. */
export const AVATAR: BeastLook = { hide: "#ffb92a", eyes: "#ff5a1a" };
export function rider(p: Paint = { light: "#fff3b0", mid: "#ffc62e", deep: "#8a4206" }): string {
  const mark = (x: number, y: number, tilt: number) => `<g transform="translate(${x} ${y}) rotate(${tilt})" fill="none" stroke="#2a1204" stroke-width="2.200"><ellipse rx="9" ry="6.500"/><ellipse rx="4" ry="2.800"/></g>`;
  return `<g class="rider">${mark(103, 72, -8)}${mark(226, 66, 30)}<g transform="translate(159 57)"><ellipse cy="-8" rx="13" ry="19" fill="#fff6c8" opacity=".55" class="glow"/><g transform="translate(-28.350 -31) scale(.05)" stroke="${p.deep}" stroke-width="22" stroke-linejoin="round" fill="${p.light}">${both('<path d="M560 250L640 258 684 284 712 400 726 520 694 526 672 420 654 360 650 460 676 660 690 740H630L600 560 580 500H560z"/>')}<path d="${FACE}"/><path d="${HAIR}" fill="${p.mid}"/></g></g></g>`;
}
