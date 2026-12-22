import type { MoodKey, NeedKey, Stat, TrackerState } from "./types";
import { STATS } from "./types";

/**
 * Survival conditions: each has four levels, worse as they climb. Hunger,
 * thirst and tiredness run on the header's clock; wounds, blood, chakra and
 * load are read from the header; moods come from the footer and fade.
 */
export type CondKey =
  | NeedKey | MoodKey | "pain" | "bleeding" | "injured" | "chakra" | "load" | "status";

export interface Condition {
  key: CondKey;
  /** 1 mild to 4 critical. */
  level: number;
  name: string;
  effect: string;
  why: string;
  mods: Partial<Record<Stat, number>>;
}

type Mods = Partial<Record<Stat, number>>;
interface Def {
  names: [string, string, string, string];
  mods: [Mods, Mods, Mods, Mods];
  notes?: [string, string, string, string];
}

const ALL = (n: number): Mods => Object.fromEntries(STATS.map((s) => [s, n]));

export const DEFS: Record<Exclude<CondKey, "status">, Def> = {
  hunger: { names: ["Peckish", "Hungry", "Famished", "Starving"], mods: [{}, { Str: -0.5 }, { Str: -1, Sta: -0.5 }, { Str: -1.5, Sta: -1, Spd: -0.5 }], notes: ["", "", "sleep restores half as much", "loses 5 HP a scene"] },
  thirst: { names: ["Dry mouth", "Thirsty", "Parched", "Dehydrated"], mods: [{}, { Sta: -0.5 }, { Sta: -1, Int: -0.5 }, { Sta: -1.5, Int: -1, Spd: -0.5 }], notes: ["", "", "", "loses 5 HP a scene, may pass out"] },
  awake: { names: ["Drowsy", "Tired", "Exhausted", "Ready to drop"], mods: [{}, { Int: -0.5 }, { Int: -0.5, Spd: -0.5, Gen: -0.5 }, ALL(-1)], notes: ["", "", "notices less", "falls asleep the moment they stop"] },
  pain: { names: ["Aching", "In pain", "Severe pain", "Agony"], mods: [{}, {}, { Spd: -0.5, Seals: -0.5 }, { Spd: -1, Seals: -1, Int: -0.5 }] },
  bleeding: { names: ["Bleeding", "Bleeding badly", "Losing blood fast", "Bleeding out"], mods: [{}, {}, { Sta: -0.5 }, { Sta: -1, Str: -0.5 }], notes: ["1–2 HP a scene until treated", "2–3 HP a scene until treated", "3–4 HP a scene until treated", "5 HP a scene until treated"] },
  injured: { names: ["Hurt", "Wounded", "Badly wounded", "Down"], mods: [{}, {}, { Tai: -0.5, Spd: -0.5 }, ALL(-1.5)], notes: ["", "", "", "unconscious or dying"] },
  chakra: { names: ["Chakra strained", "Chakra low", "Chakra critical", "Chakra exhaustion"], mods: [{}, {}, {}, {}], notes: ["", "tremors, seals one step slower, jutsu cost ×1.25", "could collapse; jutsu cost ×1.25", "collapsed; fatal unless stabilized"] },
  load: { names: ["Loaded", "Overloaded", "Weighed down", "Crushing load"], mods: [{}, { Spd: -0.5 }, { Spd: -1 }, { Spd: -1.5, Sta: -0.5 }] },
  panic: { names: ["Uneasy", "Nervous", "Panicked", "Terrified"], mods: [{}, { Seals: -0.5 }, { Seals: -0.5, Int: -0.5, Gen: -0.5 }, { Seals: -1, Int: -1, Gen: -1 }], notes: ["", "", "fumbles fine work", "freezes or runs"] },
  stress: { names: ["Tense", "Stressed", "Fraying", "Breaking point"], mods: [{}, { Gen: -0.5 }, { Gen: -0.5, Int: -0.5 }, { Gen: -1, Int: -1 }], notes: ["", "", "sleeps badly", "snaps at people, sleeps badly"] },
  sad: { names: ["Low", "Unhappy", "Grieving", "Despairing"], mods: [{}, {}, { Int: -0.5 }, { Int: -0.5, Sta: -0.5 }], notes: ["", "", "training gains nothing extra", "struggles to act for themselves"] },
  bored: { names: ["Restless", "Bored", "Very bored", "Climbing the walls"], mods: [{}, {}, {}, { Int: -0.5 }] },
  wet: { names: ["Damp", "Wet", "Soaked", "Drenched"], mods: [{}, {}, { Spd: -0.5 }, { Spd: -0.5 }], notes: ["", "chills faster", "chills faster; Lightning hits harder", "chills fast; Lightning hits harder"] },
  cold: { names: ["Chilly", "Cold", "Freezing", "Hypothermic"], mods: [{}, { Seals: -0.5 }, { Seals: -1, Spd: -0.5 }, { Seals: -1.5, Spd: -1, Int: -1 }], notes: ["", "", "", "loses 5 HP a scene"] },
  hot: { names: ["Warm", "Overheating", "Heat exhaustion", "Heatstroke"], mods: [{}, { Sta: -0.5 }, { Sta: -1 }, { Sta: -1.5, Int: -1 }], notes: ["", "thirst builds faster", "thirst builds faster", "loses 5 HP a scene"] },
  sick: { names: ["Queasy", "Sick", "Feverish", "Gravely ill"], mods: [{}, { Sta: -0.5 }, { Sta: -1, Str: -0.5 }, { Sta: -1.5, Str: -1, Spd: -1 }], notes: ["", "", "needs rest and a medic", "loses 5 HP a scene"] },
  drunk: { names: ["Tipsy", "Drunk", "Very drunk", "Blind drunk"], mods: [{}, { Seals: -0.5, Int: -0.5 }, { Seals: -1, Int: -1, Spd: -0.5 }, ALL(-1.5)] },
  winded: { names: ["Winded", "Out of breath", "Spent", "Legs gone"], mods: [{}, { Spd: -0.5 }, { Spd: -0.5, Str: -0.5 }, { Spd: -1, Str: -1, Tai: -0.5 }] },
};

/** Hours without a meal, a drink or sleep at which each level starts. */
export const NEED_STEPS: Record<NeedKey, [number, number, number, number]> = {
  hunger: [6, 12, 24, 48], thirst: [6, 12, 24, 40], awake: [16, 20, 30, 48],
};
/** In-world minutes for a mood to fade one level. */
export const MOOD_FADE: Record<MoodKey, number> = {
  panic: 60, stress: 480, sad: 1440, bored: 360, wet: 120, cold: 120, hot: 120, sick: 1440, drunk: 150, winded: 30,
};
const CAPACITY: Array<[RegExp, number]> = [[/kunai/i, 12], [/shuriken/i, 20], [/\btags?\b/i, 6]];

const hours = (h: number) => (h >= 48 ? `${Math.floor(h / 24)} days` : `${Math.round(h)}h`);
const NEED_WHY: Record<NeedKey, (h: number) => string> = {
  hunger: (h) => `${hours(h)} since a meal`, thirst: (h) => `${hours(h)} since a drink`, awake: (h) => `awake ${hours(h)}`,
};

export function conditionsOf(s: TrackerState, needsOn = true): Condition[] {
  const out: Condition[] = [];
  const add = (key: Exclude<CondKey, "status">, level: number, why: string) => {
    if (level < 1) return;
    const n = Math.min(4, Math.round(level)) - 1;
    const d = DEFS[key];
    out.push({ key, level: n + 1, name: d.names[n]!, effect: effectText(d.mods[n]!, d.notes?.[n] ?? ""), why, mods: d.mods[n]! });
  };
  const h = s.header;
  const flag = (re: RegExp) => !!h?.flags.some((f) => re.test(f));

  if (h) {
    if (h.hp?.max) {
      const p = h.hp.now / h.hp.max;
      add("injured", h.hp.now <= 0 ? 4 : p < 0.25 ? 3 : p < 0.5 ? 2 : p < 0.75 ? 1 : 0, `HP ${h.hp.now}/${h.hp.max}`);
    }
    const raw = h.wounds.filter((w) => w.tag === "Raw");
    const open = raw.filter((w) => !/\b(bruis\w*|burn\w*|sprain\w*|strain\w*|fractur\w*|broken|crack\w*|concuss\w*|dislocat\w*)\b/i.test(w.text) || /bleed/i.test(w.text));
    add("bleeding", open.length, open.map((w) => w.text).join("; "));
    const treated = h.wounds.filter((w) => w.tag === "Treated");
    add("pain", raw.length * 2 + treated.length, [...raw, ...treated].map((w) => w.text).join("; "));
    if (h.chakra?.max) {
      const p = h.chakra.now / h.chakra.max;
      const level = h.chakra.now <= 0 ? 4 : p < 0.1 ? 3 : p < 0.25 ? 2 : p < 0.5 ? 1 : 0;
      add("chakra", Math.max(level, flag(/chakra exhaustion/i) ? 3 : 0), `Chakra ${h.chakra.now}/${h.chakra.max}`);
    }
    for (const st of h.statuses) {
      out.push({ key: "status", level: 3, name: st.name, effect: st.detail, why: "status tag", mods: /poison/i.test(st.name) ? { Sta: -0.5 } : {} });
    }
    if (flag(/^poisoned$/i) && !h.statuses.some((x) => /poison/i.test(x.name))) out.push({ key: "status", level: 3, name: "Poisoned", effect: "until an antidote or a medic", why: "flag", mods: { Sta: -0.5 } });
    if (!/scroll|pack\b|backpack/i.test(h.gear)) {
      let over = 0;
      for (const [re, cap] of CAPACITY) over = Math.max(over, h.tools.filter((t) => re.test(t.name)).reduce((n, t) => n + t.count, 0) / cap);
      add("load", over > 3 ? 4 : over > 2 ? 3 : over > 1.5 ? 2 : over > 1 ? 1 : 0, "more tools than the pouch holds");
    }
  }

  if (needsOn) {
    for (const k of ["hunger", "thirst", "awake"] as const) {
      const v = s.needs[k];
      let level = NEED_STEPS[k].filter((step) => v >= step).length;
      const tired = k === "awake" && flag(/fatigue|exhausted/i);
      if (tired) level = Math.max(level, 2);
      add(k, level, tired && v < NEED_STEPS.awake[1] ? "fatigue flag" : NEED_WHY[k](v));
    }
  } else if (flag(/fatigue|exhausted/i)) add("awake", 2, "fatigue flag");

  for (const k of Object.keys(MOOD_FADE) as MoodKey[]) {
    const m = s.moods[k];
    const byFlag = k === "wet" && flag(/soaked/i) ? 3 : k === "stress" && flag(/genjutsu-shaken/i) ? 2 : 0;
    add(k, Math.max(m?.level ?? 0, byFlag), m && m.level >= byFlag ? m.why : byFlag ? "header flag" : "");
  }
  return out.sort((a, b) => b.level - a.level);
}

function effectText(mods: Mods, note: string): string {
  const vals = Object.values(mods);
  const all = vals.length === STATS.length && vals.every((v) => v === vals[0]);
  const text = all ? `every stat −${Math.abs(vals[0]!)}` : Object.entries(mods).map(([k, v]) => `${k} −${Math.abs(v!)}`).join(", ");
  return [text, note].filter(Boolean).join("; ");
}

/** Stats after conditions. Penalties stack to at most −1.5 a stat; nothing drops below 0.5. */
export function effectiveStats(s: TrackerState, conditions: Condition[]): Partial<Record<Stat, number>> {
  const out: Partial<Record<Stat, number>> = {};
  for (const stat of STATS) {
    const base = s.header?.stats[stat];
    if (base === undefined) continue;
    const loss = Math.max(-1.5, conditions.reduce((n, c) => n + (c.mods[stat] ?? 0), 0));
    out[stat] = Math.max(Math.min(0.5, base), base + loss);
  }
  return out;
}
