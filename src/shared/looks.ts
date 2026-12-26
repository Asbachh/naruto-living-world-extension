import { cleanSketch, hex, type Sketch } from "./sketch";

/**
 * Looks a player designs for their own eyes, beasts, modes, seals and jutsu:
 * predefined parts to pick from, a drawing of their own, and a note of how it looks.
 * They change only the picture and how the AI describes it; what a power does stays with the card.
 * An empty field means "as it is", so a design can change as little as one colour.
 */
export const MIXABLE = ["sharingan", "mangekyo", "rinnegan", "rinnesharingan", "byakugan", "tenseigan", "ketsuryugan", "toad", "snake", "sixpaths"] as const;
export type Mixable = (typeof MIXABLE)[number];
export const PATTERNS = ["none", "pinwheel", "star", "petals", "crescents", "spiral", "diamonds", "trident", "blades"] as const;
export const PUPILS = ["none", "round", "slit", "bar", "cross"] as const;
export const SIDES = ["both", "right", "left", "brow"] as const;
export type Side = (typeof SIDES)[number];
export const SHAPES = ["wolf", "dragon", "serpent", "bird", "shade"] as const;
export const TAIL_KINDS = ["fur", "sand", "flame", "shrimp", "spike", "silk", "slug", "wing", "tentacle", "leaf"] as const;
export type TailKind = (typeof TAIL_KINDS)[number];
export const MARKS = ["heaven", "earth", ...PATTERNS.slice(1)] as const;
/** Pictures for a technique, and the chakra round a body in a mode. */
export const FORMS = ["ball", "stream", "wave", "wall", "dragon", "blades", "spikes", "storm", "bolt", "roots", "mist", "swarm", "seal", "strike"] as const;
export type Form = (typeof FORMS)[number];
export const AURAS = ["flame", "bolts", "mist", "wings", "giant", "petals", "marks"] as const;
export type Aura = (typeof AURAS)[number];
export const MAX_WORDS = 500;

export interface EyeLook {
  /** Eyes blended into one; the first sets the colour. */
  mix?: Mixable[];
  iris?: string; ink?: string; white?: string; skin?: string;
  pattern?: (typeof PATTERNS)[number]; points?: number; rings?: number; tomoe?: number;
  pupil?: (typeof PUPILS)[number];
  /** This eye stays as the header has it although the shared design changes the other. */
  bare?: true;
  /** Drawn on the iris itself. Its sheet is square round the pupil, with the rim 417 from the middle. */
  art?: Sketch;
}
export type EyesLook = Partial<Record<Side, EyeLook>>;
export interface BeastLook { shape?: (typeof SHAPES)[number]; hide?: string; eyes?: string; tails?: TailKind }
export interface SealLook { mark?: (typeof MARKS)[number]; ink?: string; glow?: string }
export interface GateLook { glow?: string; body?: string; steam?: string }
export interface ModeLook { aura?: Aura; hue?: string; core?: string; body?: string }
export interface TechLook { form?: Form; hue?: string; core?: string }
export interface Own {
  /** Drawn over the whole picture, or in place of it. */
  art?: Sketch;
  /** "How it looks" in the player's words. Without them the design itself is put into words. */
  words?: string;
}
export type PowerLook = EyesLook & BeastLook & SealLook & GateLook & ModeLook & TechLook & Own;
/** What a design can be made for. A cloak is a host in the beast's chakra; blood is a bloodline of the player's own. */
export const KINDS = ["eyes", "beast", "cloak", "sage", "seal", "gates", "mode", "jutsu", "blood"] as const;
export type LookKind = (typeof KINDS)[number];
export const kindOf = (key: string) => KINDS.find((k) => key.startsWith(`${k}:`) && key.length > k.length + 1) ?? null;
/** One character's designs, by power: "eyes:mangekyo", "beast:9", "sage:toad", "seal:Heaven", "gates:any", "jutsu:gale palm". */
export type Looks = Record<string, PowerLook>;
export interface StoredLook { who: string; key: string; look: PowerLook }

/* ---------- what goes together ---------- */

const SAGES: readonly string[] = ["toad", "snake", "sixpaths"];
const WHOLE: Array<[string, string]> = [["rinnesharingan", "Rinne Sharingan"], ["byakugan", "Byakugan"], ["tenseigan", "Tenseigan"], ["ketsuryugan", "Ketsuryūgan"]];
export type Field = "pattern" | "points" | "tomoe" | "rings" | "pupil" | "white";
const drawn = (l: EyeLook) => !!l.pattern && l.pattern !== "none";
/** The most arms each pattern has room for: alone, and round a slit, bar or cross. */
const ARMS: Record<string, readonly [number, number]> = { pinwheel: [8, 8], star: [8, 8], petals: [6, 4], crescents: [4, 0], spiral: [8, 8], diamonds: [8, 8], trident: [6, 0], blades: [8, 8] };
const isShaped = (pupil: unknown) => pupil === "slit" || pupil === "bar" || pupil === "cross";
/** A slit, bar or cross in the middle: the player's pick, or the one a sage's eye brings. */
const shaped = (base: readonly string[], l: EyeLook) => (l.pupil ? isShaped(l.pupil) : base.some((b) => SAGES.includes(b)));
/** A Rinnegan's rings run over the whole eye, so tomoe sit between them. */
const overAll = (base: readonly string[]) => base[0] === "rinnegan";
const hasTomoe = (base: readonly string[], l: EyeLook) => (l.tomoe === undefined ? base.includes("sharingan") || base.includes("tomoe") : l.tomoe > 0);
/** A drawing on a sheet of its own hides every part of the iris under it. */
export const covered = (l: EyeLook) => !!(l.art?.bg || l.art?.img);
/** Lines in nearly the colour of the iris can't be seen. */
export function alike(a: string, b: string): boolean {
  const at = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return Math.hypot(...[0, 1, 2].map((i) => at(a, i) - at(b, i))) < 72;
}

/**
 * The fields that would clutter this eye, each with the reason it is locked.
 * An iris has room for one of these: a pattern, tomoe or rings of its own.
 */
export function locksOf(base: readonly string[], l: EyeLook): Partial<Record<Field, string>> {
  const whole = WHOLE.find(([k]) => base.includes(k)), out: Partial<Record<Field, string>> = overAll(base) ? { white: "Covered by the rings" } : {};
  if (whole) return { ...out, ...Object.fromEntries((["pattern", "points", "tomoe", "rings", "pupil"] as const).map((f) => [f, `Part of the ${whole[1]}`])) };
  if (base.includes("rinnegan")) out.pattern = "Rinnegan has rings";
  else if (l.tomoe) out.pattern = "Tomoe are in use";
  if (!drawn(l) || out.pattern) out.points = "Pick a pattern first";
  if (drawn(l) && !out.pattern) out.tomoe = out.rings = "Pattern is in use";
  else if (l.pattern !== "none" && ["mangekyo", "eternal", "own"].some((k) => base.includes(k))) { out.tomoe = out.rings = "Eye has a pattern"; out.pupil = "The eye's own pattern fills the middle. Pick another one, or None, under Fine details"; }
  else if ((l.tomoe ?? 0) > 3) out.rings = "Six tomoe need them";
  return out;
}
/** Why one choice of an open field doesn't fit the rest of this eye. Empty when it does. */
export function noRoom(base: readonly string[], l: EyeLook, field: string, value: string): string {
  const n = Number(value), own = drawn(l) ? ARMS[l.pattern!]! : null;
  switch (field) {
    case "pattern": return ARMS[value]?.[1] === 0 && shaped(base, l) ? "no room round this pupil" : "";
    case "points": return own && n > own[shaped(base, l) ? 1 : 0] ? "too crowded" : "";
    case "pupil": return own && isShaped(value) && (l.points ?? 3) > own[1] ? (own[1] ? `With a slit, bar or cross this pattern takes up to ${own[1]} arms` : "This pattern leaves no room for a slit, bar or cross") : "";
    case "rings": return n > 1 && !overAll(base) && hasTomoe(base, l) ? "tomoe are in the way" : "";
    case "tomoe": return n > 0 && n <= 3 && !overAll(base) && (l.rings ?? 0) > 1 ? "rings are in the way" : "";
  }
  return "";
}
/** Tomoe counts that sit well: a ring of three, or two rings on a Rinnegan. In red, its rings leave three no room. */
export const tomoeFor = (base: readonly string[]) => (overAll(base) ? [0, 3, 6] : base.includes("rinnegan") ? [0, 6] : [0, 1, 2, 3]);
/** One dōjutsu, or Sharingan with Rinnegan, and at most one sage's pupil. */
export function tidyMix(mix: readonly Mixable[]): Mixable[] {
  const eye = mix.find((m) => !SAGES.includes(m)), sage = mix.find((m) => SAGES.includes(m));
  const pair: Array<string | undefined> = eye === "sharingan" || eye === "rinnegan" ? ["sharingan", "rinnegan"] : [eye];
  return mix.filter((m) => m === sage || pair.includes(m));
}
/** The design without anything its eye has locked. */
export function tidyEye(base: readonly string[], look: EyeLook): EyeLook {
  const l = { ...look };
  if (l.mix) base = l.mix = tidyMix(l.mix);
  // Tomoe the player had before choosing a pattern give way to it, not the other way round.
  if (drawn(l) && !base.includes("rinnegan")) delete l.tomoe;
  const locks = locksOf(base, l);
  for (const f of Object.keys(locks) as Field[]) delete l[f];
  if (drawn(l)) {
    // A pattern outlasts a pupil picked for it, but not the one that makes it a sage's eye.
    if (l.pupil && noRoom(base, { ...l, points: 2 }, "pupil", l.pupil)) delete l.pupil;
    if (noRoom(base, l, "pattern", l.pattern!)) { delete l.pattern; delete l.points; }
    else if (l.points) while (noRoom(base, l, "points", String(l.points))) l.points--;
  }
  if (l.rings && noRoom(base, l, "rings", String(l.rings))) delete l.rings;
  if (l.tomoe !== undefined) l.tomoe = tomoeFor(base).filter((n) => n <= l.tomoe!).at(-1)!;
  return l;
}

const one = <T extends string>(list: readonly T[], v: unknown) => list.find((x) => x === v);
const whole = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi ? v : undefined);
/** Leaves out empty fields; null when nothing is left. */
function kept<T extends object>(o: T): T | null {
  const out = Object.entries(o).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && !v.length));
  return out.length ? (Object.fromEntries(out) as T) : null;
}
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

function cleanEye(raw: unknown): EyeLook | null {
  const r = obj(raw);
  return kept<EyeLook>({
    mix: Array.isArray(r.mix) ? [...new Set(r.mix)].map((m) => one(MIXABLE, m)).filter((m): m is Mixable => !!m).slice(0, 4) : undefined,
    iris: hex(r.iris), ink: hex(r.ink), white: hex(r.white), skin: hex(r.skin),
    pattern: one(PATTERNS, r.pattern), points: whole(r.points, 2, 8), rings: whole(r.rings, 0, 4), tomoe: whole(r.tomoe, 0, 9), pupil: one(PUPILS, r.pupil), bare: r.bare === true || undefined, art: cleanSketch(r.art) ?? undefined,
  } as EyeLook);
}
/** One line of plain text, or nothing. */
export const cleanText = (v: unknown, most: number) => (typeof v === "string" ? v.replace(/[\p{Cc}\s]+/gu, " ").trim().slice(0, most).trim() || undefined : undefined);
/** The fields each kind of design has, without the drawing and the note. */
function fieldsOf(kind: LookKind | null, r: Record<string, unknown>): object | null {
  switch (kind) {
    case "eyes": case "sage": return Object.fromEntries(SIDES.map((s) => [s, cleanEye(r[s])]));
    case "beast": case "cloak": return { shape: one(SHAPES, r.shape), hide: hex(r.hide), eyes: hex(r.eyes), tails: one(TAIL_KINDS, r.tails) };
    case "seal": return { mark: one(MARKS, r.mark), ink: hex(r.ink), glow: hex(r.glow) };
    case "gates": return { glow: hex(r.glow), body: hex(r.body), steam: hex(r.steam) };
    case "mode": return { aura: one(AURAS, r.aura), hue: hex(r.hue), core: hex(r.core), body: hex(r.body) };
    case "jutsu": case "blood": return { form: one(FORMS, r.form), hue: hex(r.hue), core: hex(r.core) };
  }
  return null;
}
/** Keeps only known fields with safe values. Null means there is no design. */
export function cleanLook(key: string, raw: unknown): PowerLook | null {
  const r = obj(raw), fields = fieldsOf(kindOf(key), r);
  return fields && kept<PowerLook>({ ...fields, art: cleanSketch(r.art) ?? undefined, words: cleanText(r.words, MAX_WORDS) } as PowerLook);
}
export const looksOf = (all: StoredLook[], who: string): Looks =>
  Object.fromEntries(all.flatMap((l) => { const look = l && l.who === who && typeof l.key === "string" ? cleanLook(l.key, l.look) : null; return look ? [[l.key, look]] : []; }));
