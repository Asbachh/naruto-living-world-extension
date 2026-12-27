/**
 * State for the Naruto Living World card. The card's WORLD STATE header is the
 * authority for vitals, stats, wounds and Signature; the extension adds what
 * the header has no room for (the full jutsu library, the ledger's records).
 */

import type { Nature } from "./clash";
import { ALL_ON, type Switches } from "./features";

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
  modes: string;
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
  /** rank = midpoint guess, printed = worked back from the header, set = by hand or from a save. */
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

export type RecordKind = "mission" | "undertaking" | "operation" | "knowledge" | "bond" | "person" | "contract" | "bloodline" | "bounty";
/** Latest state of one tracked thing on the card's [LEDGER] lines. */
export interface LedgerRecord {
  key: string;
  kind: RecordKind;
  /** The card's ID, or a name for people, contracts and bonds (the one who feels it). */
  id: string;
  /** Knowledge: who holds it. Bonds: whom it is about. */
  who: string;
  state: string;
  cause: string;
  day: string;
  turn: number;
  open: boolean;
  /** Knowledge, from a save's list: the fact itself. Ledger lines give only its number. */
  fact?: string;
  /** Contracts, from a save's list: members met, and debts or promises. */
  met?: string[];
  owed?: string;
}

/** What the character was told about a generated (#8) mission. */
export interface Brief {
  task: string;
  client?: string;
  place?: string;
  due?: string;
  pay?: string;
  squad?: string;
  /** Written out with labels, so there is nothing left to ask the AI for. */
  full: boolean;
}

export interface Combatant {
  name: string;
  hp: { now: number; max: number } | null;
  chakra: { now: number; max: number } | null;
  /** Bands the card uses for everyone else. */
  body: string;
  reserve: string;
  tags: string[];
  notes: string[];
}
export interface CombatPanel {
  exchange: number | null;
  field: string;
  exits: string;
  stakes: string;
  fighters: Combatant[];
}

/** Someone who has been in a combat panel with the player's character. */
export interface FoeLog {
  name: string;
  /** Replies with them in the panel. */
  seen: number;
  fights: number;
  last: number;
  used: Array<{ name: string; rank: Rank | null; nature: Nature | null }>;
}

/** Someone the character has met, or only heard of. */
export interface Acquaintance {
  name: string;
  /** Replies they were there for, and how many of those as no enemy, and in the squad. */
  times: number;
  calm: number;
  squad: number;
  /** Days of the first and the latest meeting. */
  first: number | null;
  last: number | null;
  /** The reply, the place and the point of the story of the latest one. */
  turn: number;
  place: string;
  token: string;
  chapter: string;
  /** Techniques the story has linked to them, and whether the character was there to see. */
  arts: Record<string, "saw" | "heard">;
}

/** One check the card shows in brackets, e.g. [d20 13 + Tai 2.5 × 2 = 18 vs 15 — success]. */
export interface Roll {
  sum: string;
  against: string;
  result: string;
  turn: number;
}

export interface LogLine {
  day: string;
  text: string;
  turn: number;
  /** For each entry on the line, whether the player's character could know of it. */
  seen: boolean[];
}

/** The story's place in the books, noted whenever it moves. */
export interface Mark {
  token: string;
  chapter: string;
  day: number | null;
  turn: number;
}

export type RippleSize = "stir" | "wave" | "flood";
/** It changed a fact, it became the next ripple, or somebody dealt with it. */
export type RippleEnd = "landed" | "grown" | "faded";
/** Something a change to the story has set moving: who does what, and the Day it arrives. */
export interface Ripple {
  /** "RP-03". The card never gives a number twice. */
  id: string;
  size: RippleSize | "";
  text: string;
  due: number | null;
  /** Null while it is open. */
  end: RippleEnd | null;
  /** The one it grew into. */
  into: string;
  cause: string;
  /** Day and reply of its latest change on the ledger, and the arc it ended in. */
  day: number | null;
  turn: number;
  arc: string;
  /** The last reply whose header carried it. */
  listed: number;
  /** How often its Day was moved once it had come. */
  late: number;
  /** It has ended, and the player's character could know of it. */
  seen: boolean;
}

/** An arc that play made because the books' own had lost its point. */
export interface OwnArc {
  title: string;
  /** The arc it stands in for, and the last chapter that still happened. */
  token: string;
  chapter: string;
  day: number | null;
  open: boolean;
}

/** A scene of a manga chapter that is over. */
export interface PlayedBeat {
  /** 701 to 710 are Naruto Gaiden's. */
  chapter: number;
  /** Its place in the chapter, from 0. */
  beat: number;
  /** The story quest whose line marked it, without the #. Empty if a save didn't say. */
  code: string;
  /** What came of it. */
  note: string;
  day: number | null;
  /** The reply that marked it last. */
  turn: number;
  /** The player's character was there, or could know of it. */
  seen: boolean;
}

/** One place on the ◆ line, or a journey between two. */
export interface Stop {
  path: string[];
  transit: string;
  day: number | null;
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
  /** When each wound, status and flag on the Condition line first showed, by its text. The day is null if it was there from the first header. */
  since: Record<string, { day: number | null; turn: number }>;
  /** What the newest header changed on the Condition line. */
  changes: Array<{ text: string; good: boolean }>;
  jutsu: Jutsu[];
  log: LogLine[];
  /** Dice Mode, also called Stat Block Mode: on by the player's command until dropped. */
  dice: boolean;
  rolls: Roll[];
  /** Everything the ledger tracks. The narrator's side: it holds things the player's character can't know. */
  records: LedgerRecord[];
  /** The same things as the player's character last knew them. */
  known: LedgerRecord[];
  marks: Mark[];
  /** Story quests that have been on the Quests line, by code, with the first and last day they were there. */
  quests: Record<string, { first: number | null; last: number | null }>;
  /** Branches (#9 codes) the campaign has taken, when, and where the story was. */
  branches: Record<string, { day: number | null; token: string; chapter: string }>;
  ripples: Ripple[];
  ownArcs: OwnArc[];
  /** Scenes of the manga's chapters the ledger has marked as over. The narrator's side. */
  beats: PlayedBeat[];
  /** Titles seen on the Quests line, by code. */
  questTitles: Record<string, string>;
  /** Briefings of generated missions, by code. They outlast the ledger line that gave them. */
  briefs: Record<string, Brief>;
  /** The newest reply's combat panel, while a fight runs. */
  combat: CombatPanel | null;
  /** Everyone the character has watched fight. */
  foes: FoeLog[];
  /** Everyone the character has met or the story has named. The databook is made from it. */
  people: Acquaintance[];
  /** Where the ◆ line has been, oldest first. */
  journey: Stop[];
  /** Design cards the Forge printed, by technique. The header and the ledger have no room for them. */
  forged: Record<string, string>;
  /** Last full save the card printed in this chat. */
  cardSave: { text: string; turn: number } | null;
  /** Player edits to header values, waiting for the next header to adopt them. */
  corrections: string[];
  warnings: string[];
}

export type Op =
  | { op: "jutsu"; name: string; patch: Partial<Omit<Jutsu, "key" | "name">>; studyAdd?: number }
  | { op: "jutsu.drop"; name: string }
  /** Hand edits only: the header owns these. */
  | { op: "vital"; pool: "HP" | "Chakra"; now: number; max?: number }
  | { op: "stat"; stat: Stat; value: number };

/** Besides these, a switch for each part in features.ts. */
export interface Settings extends Switches {
  /** Give the model the tracked state each reply. */
  inject: boolean;
  injectDepth: number;
  /** With `inject`: also tell the model what is going on out of the player's sight. */
  world: boolean;
  /** With `inject`: also tell the model how the player's powers look and what they made themselves. */
  own: boolean;
  /** Put names to what is coming up. */
  spoilers: boolean;
  /** Show enemies' whole sheets instead of what the character has worked out. */
  sheets: boolean;
  /** Save a checkpoint when a new in-world day starts. */
  autosave: boolean;
}
export const DEFAULT_SETTINGS: Settings = {
  inject: true, injectDepth: 1, world: true, own: true, spoilers: false, sheets: false, autosave: true, ...ALL_ON,
};

export interface ManualEdit {
  id: string;
  after: string | null;
  afterIndex: number;
  /** Reply whose numbers were on screen, and which version (swipe) of it. Older edits have none. */
  on?: { id: string; swipe: string } | null;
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
