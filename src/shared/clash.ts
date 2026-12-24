import { RANKS, type Header, type Jutsu, type Rank, type Stage } from "./types";

/** Two techniques meeting, by the card's JUTSU CLASH rule. */

/** Each nature beats the next, and the last beats the first. */
export const WHEEL = ["Fire", "Wind", "Lightning", "Earth", "Water"] as const;
export type Nature = (typeof WHEEL)[number];
export const beats = (n: Nature): Nature => WHEEL[(WHEEL.indexOf(n) + 1) % WHEEL.length]!;
export const beatenBy = (n: Nature): Nature => WHEEL[(WHEEL.indexOf(n) + WHEEL.length - 1) % WHEEL.length]!;

/** The technique's place on the wheel. Null for anything off it, and for techniques of several natures. */
export function natureOf(text: string): Nature | null {
  const all = text.split(",").map((n) => n.replace(/\s*Release.*$/i, "").trim().toLowerCase()).filter(Boolean);
  return all.length === 1 ? WHEEL.find((n) => n.toLowerCase() === all[0]) ?? null : null;
}

export interface Side {
  rank: Rank;
  nature: Nature | null;
  /** More chakra poured in, up to the cost again. */
  extra?: boolean;
  unstable?: boolean;
  /** The seals came up short of time. */
  hurried?: boolean;
}

export function strength(a: Side, b: Side, rain = false): number {
  const wheel = !a.nature || !b.nature ? 0 : beats(a.nature) === b.nature ? 1 : beats(b.nature) === a.nature ? -1 : 0;
  return RANKS.indexOf(a.rank) + 1 + wheel + Number(!!a.extra) - Number(!!a.unstable) - Number(!!a.hurried) - Number(rain && a.nature === "Fire");
}

/** 2 breaks through, 1 wins, 0 ties, -1 loses but stops the other, -2 is broken through. */
export type Outcome = 2 | 1 | 0 | -1 | -2;
export const outcome = (mine: Side, theirs: Side, rain = false) => Math.max(-2, Math.min(2, strength(mine, theirs, rain) - strength(theirs, mine, rain))) as Outcome;

/** Harm to an unguarded target. The card gives no band below C-rank. */
const HARM: Partial<Record<Rank, string>> = { C: "15–30 HP", B: "25–45 HP", A: "40–80 HP", S: "80 HP or more" };
/** What still hits after breaking through: the same technique, one rank lower. */
export function carries(rank: Rank): { rank: Rank | null; harm: string } {
  const to = RANKS[RANKS.indexOf(rank) - 1] ?? null;
  return { rank: to, harm: (to && HARM[to]) || "" };
}

/* ---------- seals ---------- */

/** The seals in order; the first way when the book gives two. Null when they aren't recorded. */
export function sealsOf(seals: string): string[] | null {
  if (!seals.trim()) return null;
  if (/^none\b/i.test(seals.trim())) return [];
  return seals.split(/\s+or\s+/i)[0]!.split(/,|→/).map((s) => s.replace(/\(.*?\)/g, "").trim()).filter(Boolean);
}

export const PACE = ["instant", "a breath", "several breaths", "a long weave"] as const;
/** How long the seals take, as an index into PACE. `seals` is the Seals stat, known only in Dice Mode. */
export function paceOf(j: Pick<Jutsu, "seals" | "stage">, h: Header | null, seals?: number): number | null {
  const n = sealsOf(j.seals)?.length;
  if (n === undefined) return null;
  if (!n) return 0;
  const slow = j.stage === "Unstable" || !!h?.wounds.some((w) => w.tag === "Raw") || (!!h?.chakra?.max && h.chakra.now / h.chakra.max < 0.25);
  const quick = (j.stage === "Mastered" ? 1 : 0) + ((seals ?? 0) >= 4.5 ? 2 : (seals ?? 0) >= 3.5 ? 1 : 0);
  return Math.max(0, Math.min(3, (n <= 3 ? 0 : n <= 8 ? 1 : n <= 20 ? 2 : 3) + Number(slow) - quick));
}

const handSeals = (h: Header | null) => /\bhand seal mode\b/i.test(h?.modes ?? "");
/** Hand Seal Mode wants a sequence for this technique, and none is recorded. */
export const sealsMissing = (j: { seals: string; stage: Stage; kind: string }, h: Header | null) => handSeals(h) && j.stage !== "Mastered" && !sealsOf(j.seals) && !/taijutsu/i.test(j.kind);

/** The line a Use button writes. In Hand Seal Mode anything below Mastered misfires without its sequence. */
export function castText(j: { name: string; seals: string; stage: Stage }, h: Header | null, tail = ""): string {
  const seals = handSeals(h) && j.stage !== "Mastered" ? sealsOf(j.seals) ?? [] : [];
  return `I ${seals.length ? `form ${seals.join(" → ")} and ` : ""}use ${j.name}${tail}.`;
}

/* ---------- which techniques meet ---------- */

const ASIDE = /\b(?:clones?|replacement|substitution|transformation|summoning|body flicker|mystical palm|(?:tree|water|surface)[ -](?:climbing|walking|surface walking))\b/i;
/** Techniques that never meet another head-on: illusions, healing, clones, seals and ways to move. */
export const meets = (j: Pick<Jutsu, "name" | "kind">) => !ASIDE.test(j.name) && !/genjutsu|medical|clone tech|space.time|f[uū]injutsu|general skill/i.test(j.kind);

export const isRaining = (field: string) => /\b(?:rain|raining|rainy|rainfall|rainstorm|downpour|drizzle|thunderstorm)\b/i.test(field) && !/\b(?:no|without|after the) rain|\brain (?:has |is )?(?:stopp|end|clear|eas|over)/i.test(field);
