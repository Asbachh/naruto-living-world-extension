import { RANKS, STYLE_RANKS, type Header, type Jutsu, type Rank, type Stage, type Style } from "./types";

/** Chakra arithmetic from the card's panel contract. */
export const TIER_RANGE: Record<string, [number, number]> = {
  Academy: [40, 80], Genin: [80, 150], "Chūnin": [150, 250], "Special Jōnin": [250, 350], "Jōnin": [350, 500], "S-Rank": [500, 750], Kage: [750, 1000], Vast: [1000, 2500],
};
const BIG_TIERS = ["Jōnin", "S-Rank", "Kage", "Vast", "Legend"];
export const BASE_RANGE: Record<Rank, [number, number]> = { E: [2, 5], D: [5, 10], C: [10, 25], B: [25, 50], A: [50, 100], S: [100, 250] };
const BASE_GUESS: Record<Rank, number> = { E: 3, D: 7, C: 17, B: 37, A: 75, S: 175 };
export const CAP = 3;

export const baseGuess = (rank: Rank) => BASE_GUESS[rank];
export const isLearned = (s: Stage) => s === "Unstable" || s === "Usable" || s === "Mastered";
export const hpMax = (sta: number) => 40 + 20 * sta;
/** Reserve max from tier and Stamina; null for Legend, which has no upper end. */
export function chakraMax(tier: string, sta: number): number | null {
  const r = TIER_RANGE[tier];
  return r ? Math.round((r[0] + ((r[1] - r[0]) * sta) / 5) / 10) * 10 : null;
}

const isShadowClone = (j: Pick<Jutsu, "name">) => /shadow clone/i.test(j.name);

/** The style a technique is cast through, if the Sheet lists it. */
export function styleFor(j: Pick<Jutsu, "nature" | "kind" | "name">, styles: Style[]): Style | null {
  const nature = j.nature.replace(/\s*Release.*$/i, "").toLowerCase();
  const byName = (n: string) => styles.find((s) => s.name.toLowerCase().replace(/\s*release$/, "") === n) ?? null;
  if (nature) {
    const s = byName(nature);
    if (s) return s;
  }
  const kind = j.kind.toLowerCase();
  // The most specific school wins; Ninjutsu is the fallback.
  const schools = styles.filter((s) => s.name.toLowerCase() !== "ninjutsu" && kind.includes(s.name.toLowerCase()));
  return schools[0] ?? (!kind || /ninjutsu|original|variant/.test(kind) ? byName("ninjutsu") : null);
}

const isPrecise = (j: Jutsu) => /genjutsu|medical/i.test(j.kind) || /\bclone\b|mystical palm|rasengan|tree.?(climb|walk)|water.?(surface )?walk/i.test(j.name);

export interface Factor {
  label: string;
  x: number;
}

/** A bloodline of the player's own isn't on the list of natures, but the header prints it beside them. */
const printed = (text: string, name: string) => ` ${text.toLowerCase().replace(/[^\p{L}]+/gu, " ")} `.includes(` ${name.toLowerCase()} `);

/** Waste factors that stay on the standing cost. */
export function standingFactors(j: Jutsu, h: Header | null): Factor[] {
  if (!h) return [];
  const out: Factor[] = [];
  if (h.control === "Refined") out.push({ label: "Refined control", x: 1.33 });
  if (h.control === "Basic") {
    out.push({ label: "Basic control", x: 1.5 });
    if (BIG_TIERS.includes(h.tier) && isPrecise(j)) out.push({ label: "Flooded control", x: 1.5 });
  }
  if (j.stage === "Unstable") out.push({ label: "Unstable", x: 1.5 });
  const el = j.nature.replace(/\s*Release.*$/i, "").trim();
  if (el && h.natures.length && !h.natures.some((n) => n.toLowerCase() === el.toLowerCase()) && !printed(h.chakraText, el)) out.push({ label: `Off-nature (${el})`, x: 1.25 });
  if (rankGap(j, h) >= 1) out.push({ label: "Above your style rank", x: 1.5 });
  return out;
}

/** How many ranks the technique sits above its style; 0 when unknown or covered. */
export function rankGap(j: Jutsu, h: Header | null): number {
  if (!h || !j.rank || isShadowClone(j)) return 0;
  const style = styleFor(j, h.styles);
  if (!style) return 0;
  // Novice covers E to D, Adept C, Skilled B, Expert A, Master S.
  return Math.max(0, RANKS.indexOf(j.rank) - STYLE_RANKS.indexOf(style.rank));
}

const product = (f: Factor[]) => Math.min(CAP, f.reduce((n, x) => n * x.x, 1));

/** Work the technique's own cost back out of a printed standing cost. */
export const baseFromPrinted = (printed: number, j: Jutsu, h: Header | null) => Math.max(1, Math.round(printed / product(standingFactors(j, h))));

export interface CostView {
  standing: number | null;
  /** Cost at this moment, with low chakra or a Cursed Seal applied. */
  now: number | null;
  /** Share of the chakra spent that reaches the technique, 0 to 100. */
  efficiency: number | null;
  perClone: number | null;
  factors: Factor[];
  casts: number | null;
  /** Reasons it can't be cast right now. */
  blocks: string[];
  risks: string[];
  /** Header prints a different standing cost. */
  mismatch: boolean;
}

export function costOf(j: Jutsu, h: Header | null): CostView {
  const factors = standingFactors(j, h);
  const pct = h?.chakra && h.chakra.max ? h.chakra.now / h.chakra.max : 1;
  const situational: Factor[] = pct < 0.25 ? [{ label: "Chakra below 25%", x: 1.25 }] : [];
  const seal = h?.cursedSeal === 2 ? 0.1 : h?.cursedSeal === 1 ? 0.5 : 1;
  const standing = j.base === null ? null : Math.max(1, Math.round(j.base * product(factors)));
  const now = j.base === null ? null : Math.max(1, Math.round(j.base * product([...factors, ...situational]) * seal));
  const blocks: string[] = [];
  const risks: string[] = [];
  if (!isLearned(j.stage)) blocks.push(j.stage === "Studying" ? "still being studied" : "stored, not learned");
  if (h) {
    const has = (re: RegExp) => h.statuses.some((s) => re.test(s.name));
    const hands = !!j.seals && !/^none$/i.test(j.seals);
    if (now !== null && h.chakra && h.chakra.now < now) blocks.push(`needs ${now} chakra, has ${h.chakra.now}`);
    if (now && has(/chakra.?seal/i)) blocks.push("chakra is sealed");
    if (hands && has(/bound|paraly/i)) blocks.push("hands can't form seals");
    const rawArms = new Set(h.wounds.filter((w) => w.tag === "Raw").flatMap((w) => w.regions).filter((r) => r === "larm" || r === "rarm"));
    if (hands && (rawArms.size === 2 || (rawArms.size === 1 && (h.stats.Seals ?? 0) < 4))) blocks.push("raw arm or hand wound");
    const gap = rankGap(j, h);
    if (gap >= 2) risks.push(`${gap} ranks above the style`);
    else if (gap === 1) risks.push("can fail or backfire");
    if (j.stage === "Unstable" && (pct < 0.25 || h.wounds.some((w) => w.tag === "Raw"))) risks.push("likely to misfire");
    if (/^clone$/i.test(j.key) && h.control === "Basic" && BIG_TIERS.includes(h.tier)) risks.push("flooded control: the plain Clone fails");
  }
  return {
    standing, now,
    efficiency: j.base === null ? null : Math.round(100 / product(factors)),
    perClone: j.perClone === null ? null : Math.max(1, Math.round(j.perClone * product(factors))),
    factors: [...factors, ...situational, ...(seal === 1 ? [] : [{ label: `Cursed Seal Lv ${h!.cursedSeal}`, x: seal }])],
    casts: now && h?.chakra ? Math.floor(h.chakra.now / now) : null,
    blocks, risks,
    mismatch: standing !== null && j.printed !== null && Math.abs(standing - j.printed) > Math.max(2, standing * 0.06),
  };
}
