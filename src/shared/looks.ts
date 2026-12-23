/**
 * Looks a player designs for their own eyes, beasts, sage modes and seals.
 * They change only the drawing; what a power does stays with the card's header.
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

export interface EyeLook {
  /** Eyes blended into one; the first sets the colour. */
  mix?: Mixable[];
  iris?: string; ink?: string; white?: string; skin?: string;
  pattern?: (typeof PATTERNS)[number]; points?: number; rings?: number; tomoe?: number;
  pupil?: (typeof PUPILS)[number];
}
export type EyesLook = Partial<Record<Side, EyeLook>>;
export interface BeastLook { shape?: (typeof SHAPES)[number]; hide?: string; eyes?: string; tails?: TailKind }
export interface SealLook { mark?: (typeof MARKS)[number]; ink?: string; glow?: string }
export type PowerLook = EyesLook & BeastLook & SealLook;
/** One character's designs, by power: "eyes:mangekyo", "beast:9", "sage:toad", "seal:Heaven". */
export type Looks = Record<string, PowerLook>;
export interface StoredLook { who: string; key: string; look: PowerLook }

const HEX = /^#[0-9a-f]{6}$/;
const hex = (v: unknown) => (typeof v === "string" && HEX.test(v.toLowerCase()) ? v.toLowerCase() : undefined);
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
    pattern: one(PATTERNS, r.pattern), points: whole(r.points, 2, 8), rings: whole(r.rings, 0, 4), tomoe: whole(r.tomoe, 0, 9), pupil: one(PUPILS, r.pupil),
  } as EyeLook);
}
/** Keeps only known fields with safe values. Null means there is no design. */
export function cleanLook(key: string, raw: unknown): PowerLook | null {
  const r = obj(raw);
  switch (key.split(":")[0]) {
    case "eyes": case "sage": return kept<PowerLook>(Object.fromEntries(SIDES.map((s) => [s, cleanEye(r[s])])) as PowerLook);
    case "beast": return kept<PowerLook>({ shape: one(SHAPES, r.shape), hide: hex(r.hide), eyes: hex(r.eyes), tails: one(TAIL_KINDS, r.tails) });
    case "seal": return kept<PowerLook>({ mark: one(MARKS, r.mark), ink: hex(r.ink), glow: hex(r.glow) });
  }
  return null;
}
export const looksOf = (all: StoredLook[], who: string): Looks =>
  Object.fromEntries(all.flatMap((l) => { const look = l && l.who === who && typeof l.key === "string" ? cleanLook(l.key, l.look) : null; return look ? [[l.key, look]] : []; }));
