/**
 * State for the Naruto Living World card. The card's WORLD STATE header is the
 * authority for vitals, stats, wounds and Signature; the extension adds what
 * the header has no room for (needs, moods, the full jutsu library).
 */

export const STATS = ["Nin", "Tai", "Gen", "Int", "Str", "Spd", "Sta", "Seals"] as const;
export type Stat = (typeof STATS)[number];
export type Rank = "E" | "D" | "C" | "B" | "A" | "S";
export const RANKS: Rank[] = ["E", "D", "C", "B", "A", "S"];

export const WOUND_TAGS = ["Raw", "Treated", "Medical-Healed", "Permanent"] as const;
export type WoundTag = (typeof WOUND_TAGS)[number];
export const REGIONS = ["head", "torso", "larm", "rarm", "lleg", "rleg"] as const;
export type Region = (typeof REGIONS)[number];

export interface Wound {
  text: string;
  tag: WoundTag;
  /** Empty when the text names no body part. */
  regions: Region[];
}

export interface Pool {
  name: string;
  now: number;
  max: number;
}

export const STYLE_RANKS = ["Untrained", "Novice", "Adept", "Skilled", "Expert", "Master"] as const;
export type StyleRank = (typeof STYLE_RANKS)[number];
export interface Style {
  name: string;
  rank: StyleRank;
  progress: number | null;
}

export interface SignatureItem {
  name: string;
  rank: Rank;
  /** Cost text as printed, e.g. "56, +8 a clone". */
  costText: string;
  cost: number | null;
  stage: "Unstable" | "Usable" | "Mastered";
}

/** A parsed WORLD STATE header. */
export interface Header {
  raw: string;
  day: number | null;
  /** Minutes since Day 0, 00:00. */
  clock: number | null;
  dateText: string;
  place: string[];
  transit: string;
  phase: string;
  objective: string;
  chapter: string;
  identity: string;
  name: string;
  allegiance: string;
  tier: string;
  control: string;
  natures: string[];
  chakraText: string;
  wounds: Wound[];
  statuses: Array<{ name: string; detail: string }>;
  flags: string[];
  gear: string;
  tools: Array<{ name: string; count: number }>;
  ryo: number | null;
  party: string;
  hp: Pool | null;
  chakra: Pool | null;
  pools: Pool[];
  cursedSeal: number;
  stats: Partial<Record<Stat, number>>;
  styles: Style[];
  signature: SignatureItem[];
  scene: string;
  hooks: string;
  quests: string[];
  token: string;
}

/** Stored and Studying are recorded but can't be cast; the rest are learned. */
export const STAGES = ["Stored", "Studying", "Unstable", "Usable", "Mastered"] as const;
export type Stage = (typeof STAGES)[number];

export interface Jutsu {
  key: string;
  name: string;
  rank: Rank | null;
  nature: string;
  /** School or classification, e.g. "Genjutsu". */
  kind: string;
  seals: string;
  stage: Stage;
  study: { done: number; need: number } | null;
  /** Chakra the technique itself needs, before waste. */
  base: number | null;
  /** rank = midpoint guess, printed = worked back from the header, set = by hand or footer. */
  baseFrom: "rank" | "printed" | "set" | null;
  /** Chakra base for each extra clone. */
  perClone: number | null;
  /** Standing cost last printed on the header. */
  printed: number | null;
  /** Teacher, scroll or whom it was seen from. */
  from: string;
  /** Reply that last changed it. */
  touched: number;
}

export const MOODS = ["panic", "stress", "sad", "bored", "wet", "cold", "hot", "sick", "drunk", "winded"] as const;
export type MoodKey = (typeof MOODS)[number];
export interface Mood {
  level: number;
  why: string;
  /** In-world minutes already spent at this level. */
  age: number;
}

export const NEEDS = ["hunger", "thirst", "awake"] as const;
export type NeedKey = (typeof NEEDS)[number];

export interface LogLine {
  day: string;
  text: string;
  turn: number;
}

export interface TrackerState {
  /** AI replies folded so far. */
  turn: number;
  /** This chat uses the Naruto card. */
  active: boolean;
  header: Header | null;
  /** Reply that printed `header`; lower than `turn` when the newest reply dropped it. */
  headerTurn: number;
  previous: { hp: number | null; chakra: number | null } | null;
  /** In-world hours since the last meal, drink and sleep. */
  needs: Record<NeedKey, number>;
  moods: Partial<Record<MoodKey, Mood>>;
  jutsu: Jutsu[];
  log: LogLine[];
  /** Last full save the card printed in this chat. */
  cardSave: { text: string; turn: number } | null;
  /** Player edits to header values, waiting for the next header to adopt them. */
  corrections: string[];
  warnings: string[];
}

export type Op =
  | { op: "need"; need: NeedKey; hours: number }
  | { op: "eat"; full: boolean }
  | { op: "drink" }
  | { op: "sleep"; hours: number }
  | { op: "mood"; mood: MoodKey; set?: number; add?: number; why: string }
  | { op: "jutsu"; name: string; patch: Partial<Omit<Jutsu, "key" | "name">>; studyAdd?: number }
  | { op: "jutsu.drop"; name: string }
  /** Hand edits only: the header owns these. */
  | { op: "vital"; pool: "HP" | "Chakra"; now: number; max?: number }
  | { op: "stat"; stat: Stat; value: number };

export interface Settings {
  /** Give the model the tracked state each reply. */
  inject: boolean;
  injectDepth: number;
  /** Tell the model how to write the footer. */
  includeSyntax: boolean;
  /** Hunger, thirst and tiredness. */
  needs: boolean;
  /** How fast needs build: 0.5 relaxed, 1 normal, 1.5 harsh. */
  pace: number;
  hideInChat: boolean;
  /** Save a checkpoint when a new in-world day starts. */
  autosave: boolean;
}
export const DEFAULT_SETTINGS: Settings = {
  inject: true, injectDepth: 1, includeSyntax: true, needs: true, pace: 1, hideInChat: true, autosave: true,
};

export interface ManualEdit {
  id: string;
  after: string | null;
  afterIndex: number;
  lines: string[];
  at: number;
}

export interface SaveMeta {
  id: string;
  chatId: string;
  label: string;
  name: string;
  day: number | null;
  place: string;
  auto: boolean;
  at: number;
}
