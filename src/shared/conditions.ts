import type { Header, Stat, WoundTag } from "./types";
import { STATS } from "./types";

/**
 * Conditions exactly as the card defines them: status tags, condition flags,
 * and the HP, chakra and Sight thresholds of its panel contract. Nothing here
 * is tracked separately; it is all read from the latest header.
 */
export type CondKind = "hp" | "chakra" | "status" | "flag" | "seal" | "sight" | "pill";

export interface Condition {
  kind: CondKind;
  name: string;
  /** What the card says it does. */
  effect: string;
  /** How it ends, or the numbers behind it. */
  detail: string;
  grave: boolean;
}

const STATUS_RULES: Array<[RegExp, string]> = [
  [/genjutsu/i, "Senses belong to someone else; actions go wrong or nowhere"],
  [/poison/i, "−5 to −15 HP a scene, or a stat dulled by 0.5"],
  [/paraly/i, "No speed and no hand seals"],
  [/chakra.?seal/i, "Chakra can't be moulded, so every chakra technique fails"],
  [/blind/i, "Can't aim, copy or read a foe without a sensory style"],
  [/bound/i, "No hand seals and no movement"],
];

export const WOUND_RULES: Record<WoundTag, string> = {
  Raw: "Loses 1–5 HP a scene and slows seals and speed until treated",
  Treated: "Stable at rest, limits combat",
  "Medical-Healed": "Closed by medical ninjutsu, stamina spent",
  Permanent: "No recovery in this branch",
};

/** Stat numbers show only in Dice Mode, also called Stat Block Mode. */
export const statsOn = (h: Header | null) => /\b(?:dice|stat block)\b/i.test(h?.modes ?? "");

/** The flags the card says clear only through recovery. */
const LASTING = /^(?:chakra exhaustion|fatigued?|poisoned|genjutsu-shaken|soaked)\b/i;
const PILL = /\b(?:ration|soldier|food) pill|hy[oō]r[oō]gan/i;
/** A pill adds up to 100% of max. Chakra over max means one only if the header says so; it can also be a typo or a hand edit. */
export function onPill(h: Header): boolean {
  if (!h.chakra?.max || h.chakra.now <= h.chakra.max || h.chakra.now > h.chakra.max * 2) return false;
  return PILL.test([...h.flags, ...h.statuses.map((s) => `${s.name} ${s.detail}`), h.scene].join(" "));
}

export function conditionsOf(h: Header | null): Condition[] {
  if (!h) return [];
  const out: Condition[] = [];
  if (h.hp?.max) {
    const at = `HP ${h.hp.now}/${h.hp.max}`;
    if (h.hp.now <= 0) out.push({ kind: "hp", name: "Down", effect: "Unconscious, or dying with a Raw serious wound", detail: at, grave: true });
    else if (h.hp.now / h.hp.max < 0.25) out.push({ kind: "hp", name: "Body slowing", effect: statsOn(h) ? "Tai and Spd half a point lower" : "Slower to move and strike", detail: at, grave: true });
  }
  if (h.chakra?.max) {
    const p = h.chakra.now / h.chakra.max;
    const detail = `Chakra ${h.chakra.now}/${h.chakra.max}`;
    if (h.chakra.now <= 0) out.push({ kind: "chakra", name: "Chakra exhaustion", effect: "Fatal unless stabilized; working chakra again after a collapse kills", detail, grave: true });
    else if (p < 0.1) out.push({ kind: "chakra", name: "Near collapse", effect: "Could collapse; tremors, slow seals, jutsu cost ×1.25", detail, grave: true });
    else if (p < 0.25) out.push({ kind: "chakra", name: "Chakra low", effect: "Tremors, slow seals, jutsu cost ×1.25", detail, grave: false });
    else if (onPill(h)) out.push({ kind: "pill", name: "Ration pill", effect: "Chakra sits above its max, then the crash", detail: "A second pill within a day risks collapse", grave: false });
  }
  for (const s of h.statuses) {
    out.push({ kind: "status", name: s.name, effect: (STATUS_RULES.find(([re]) => re.test(s.name))?.[1] ?? "").replace(/, or a stat.*/, (x) => (statsOn(h) ? x : "")), detail: s.detail, grave: true });
  }
  if (h.cursedSeal) {
    out.push({ kind: "seal", name: `Cursed Seal Lv ${h.cursedSeal}`, effect: `Jutsu cost ×${h.cursedSeal === 2 ? "0.1" : "0.5"}, 5 HP a scene, erodes the body`, detail: "While it stays active", grave: h.cursedSeal === 2 });
  }
  const sight = h.pools.find((p) => /^sight$/i.test(p.name));
  if (sight && sight.now <= 3) {
    out.push({ kind: "sight", name: sight.now <= 0 ? "Blind" : "Failing sight", effect: sight.now <= 0 ? "The Mangekyō has taken their eyes" : "The world blurs; blind in poor light", detail: `Sight ${sight.now}/${sight.max}, only falls`, grave: true });
  }
  for (const f of h.flags) {
    // A flag that repeats a status tag or the empty chakra pool is shown once.
    if (/poison/i.test(f) && h.statuses.some((s) => /poison/i.test(s.name))) continue;
    if (PILL.test(f) && out.some((c) => c.kind === "pill")) continue;
    if (/chakra exhaustion/i.test(f) && out.some((c) => c.name === "Chakra exhaustion")) continue;
    out.push({ kind: "flag", name: f.replace(/^./, (c) => c.toUpperCase()), effect: "", detail: LASTING.test(f) ? "Clears only through recovery" : "", grave: false });
  }
  return out.sort((a, b) => Number(b.grave) - Number(a.grave));
}

/** Stats in effect. The card has one standing penalty: below 25% HP, half a point off Tai and Spd. */
export function effectiveStats(h: Header | null): Partial<Record<Stat, number>> {
  const slow = !!h?.hp?.max && h.hp.now / h.hp.max < 0.25;
  return Object.fromEntries(STATS.filter((s) => h?.stats[s] !== undefined).map((s) => {
    const v = h!.stats[s]!;
    return [s, slow && (s === "Tai" || s === "Spd") ? Math.max(0, v - 0.5) : v];
  }));
}

export interface Ability {
  name: string;
  level: "ok" | "slow" | "no";
  why: string[];
}

/** What the wounds, statuses and thresholds leave the body able to do, under the card's injury, status and triage rules. */
export function abilitiesOf(h: Header | null): Ability[] {
  if (!h) return [];
  const has = (re: RegExp) => h.statuses.some((s) => re.test(s.name));
  const share = (p: Header["hp"]) => (p?.max ? p.now / p.max : 1);
  const [hp, ck] = [share(h.hp), share(h.chakra)];
  const raw = h.wounds.filter((w) => w.tag === "Raw");
  const arms = new Set(raw.flatMap((w) => w.regions).filter((r) => r.endsWith("arm")));
  const sight = h.pools.find((p) => /^sight$/i.test(p.name));
  const judge = (name: string, no: Array<[boolean, string]>, slow: Array<[boolean, string]>): Ability => {
    const pick = (list: Array<[boolean, string]>) => list.filter(([on]) => on).map(([, why]) => why);
    const [stops, hinders] = [pick(no), pick(slow)];
    return stops.length ? { name, level: "no", why: stops } : { name, level: hinders.length ? "slow" : "ok", why: hinders };
  };
  const down: [boolean, string] = [!!h.hp?.max && h.hp.now <= 0, "unconscious"];
  const oneHand = arms.size === 1 && (h.stats.Seals ?? 0) < 4;
  return [
    judge("Hand seals", [down, [has(/paraly/i), "paralysed"], [has(/bound/i), "bound"], [arms.size === 2 || oneHand, "raw arm wound"]], [[raw.length > 0, "raw wound"], [ck < 0.25, "tremors"]]),
    judge("Movement", [down, [has(/paraly/i), "paralysed"], [has(/bound/i), "bound"]], [[raw.length > 0, "raw wound"], [hp < 0.25, "body slowing"]]),
    judge("Chakra", [down, [!!h.chakra?.max && h.chakra.now <= 0, "none left"], [has(/chakra.?seal/i), "sealed"]], [[ck < 0.1, "close to collapse"], [ck >= 0.1 && ck < 0.25, "running low"]]),
    judge("Senses", [down, [has(/genjutsu/i), "genjutsu"], [has(/blind/i) || (!!sight && sight.now <= 0), "blind"]], [[!!sight && sight.now > 0 && sight.now <= 3, "failing sight"], [ck < 0.25, "blurred vision"]]),
    judge("Fighting", [down], [[h.wounds.some((w) => w.tag === "Raw" || w.tag === "Treated"), "unhealed wounds"]]),
  ];
}

export interface Recovery {
  label: string;
  /** What to tell the card to do it. */
  say: string;
  hp: number | null;
  chakra: number | null;
}

/** What rest gives back under the card's recovery rules. A Raw wound stops HP recovery. */
export function recoveryOf(h: Header | null): { options: Recovery[]; rawWound: boolean } {
  if (!h?.hp) return { options: [], rawWound: false };
  const rawWound = h.wounds.some((w) => w.tag === "Raw");
  const who = h.identity.split(/ — /)[0]!;
  const blood = /uzumaki/i.test(who) ? 2 : /senju/i.test(who) ? 1.5 : 1;
  const up = (p: { now: number; max: number }, share: number) => Math.max(p.now, Math.min(p.max, Math.round(p.now + p.max * share)));
  const hp = (share: number) => (rawWound ? h.hp!.now : up(h.hp!, share));
  const ck = (share: number) => (h.chakra ? up(h.chakra, share) : null);
  return {
    rawWound,
    options: [
      { label: "A night's sleep", say: "I sleep through the night.", hp: hp(0.1), chakra: ck(0.5 * blood) },
      { label: "A full day's rest", say: "I rest for the whole day.", hp: null, chakra: ck(1) },
      { label: "A day in hospital", say: "I spend the day in hospital.", hp: hp(0.2), chakra: null },
    ],
  };
}

/** What a hip pouch and leg holster hold; more needs a scroll, a pack or a summon. */
export const capacityOf = (tool: string): number | null => (/kunai/i.test(tool) ? 12 : /shuriken/i.test(tool) ? 20 : /\btags?\b/i.test(tool) ? 6 : null);
