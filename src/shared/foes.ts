import rows from "../data/foes.json";
import { partyOf, samePerson } from "./cast";
import { beatenBy, natureOf, paceOf, sealsOf, type Nature } from "./clash";
import { powersOf, shownEyes } from "./powers";
import { lookup, named } from "./catalog";
import { STATS, type Combatant, type CombatPanel, type FoeLog, type Header, type Rank, type Stat, type TrackerState } from "./types";
import { isPlayer } from "./witness";
import { placeOf } from "./world";

/**
 * What the player's character has worked out about the people they fight. The
 * card keeps enemy sheets hidden and lets a sharp mind estimate them after
 * watching a fight, so everything here is earned by watching, and what isn't
 * earned yet never leaves the backend.
 *
 * data/foes.json: [name and other names, stats by databook (doubled, in the
 * order of STATS), habits, weak spots]. A line may open with "1:" for the time
 * before the time skip, "2:" for the end of it, or "3:" for after it.
 */

interface Row { names: string[]; spreads: Record<string, string>; habits: string[]; weak: string[] }
const ROWS: Row[] = (rows as unknown as Array<[string, Record<string, string>, string[], string[]]>).map(([names, spreads, habits, weak]) => ({ names: names.split("|"), spreads, habits, weak }));
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/^the /, "").trim();
/** "Zabuza's water clone" and "Kankurō's puppet" are somebody's, not that somebody. */
export const theirs = (name: string) => /['’]s? \p{L}|\b(?:clone|puppet|summon|double|decoy)s?\b/iu.test(name);
/** "Fū" is one person and "Fū Yamanaka" another, so a whole name goes first. */
function find<T>(list: readonly T[], names: (x: T) => string[], name: string): T | null {
  const whole = list.find((x) => names(x).some((n) => fold(n) === fold(name)));
  return whole ?? (theirs(name) ? undefined : list.find((x) => names(x).some((n) => !theirs(n) && samePerson(n, name)))) ?? null;
}
const found = new Map<string, Row | null>();
function rowOf(name: string): Row | null {
  if (!found.has(name)) { if (found.size > 500) found.clear(); found.set(name, find(ROWS, (r) => r.names, name)); }
  return found.get(name)!;
}
const logOf = (s: TrackerState, name: string): FoeLog | null => find(s.foes, (x) => [x.name], name);

/** The databook that covers this point of the story. Null in eras when the people it lists were another age. */
export function bookOf(h: Header | null): 1 | 2 | 3 | null {
  if (!h) return null;
  if (/NS-(?:HIST|ARC-06)/.test(h.token)) return null;
  if (/NS-FILM/.test(h.token)) return 3;
  const chapter = placeOf(h.token, h.chapter)?.lo ?? Number(h.chapter.match(/\d+/)?.[0] ?? 1);
  return chapter >= 245 ? 3 : chapter >= 140 ? 2 : 1;
}

export type Spread = Record<Stat, number>;
/** Published stats: the latest book up to now, or the first one that lists them. */
export function spreadOf(name: string, h: Header | null): Spread | null {
  const row = rowOf(name), book = bookOf(h);
  if (!row || !book) return null;
  const books = Object.keys(row.spreads).map(Number).sort(), pick = books.filter((b) => b <= book).at(-1) ?? books[0];
  if (!pick) return null;
  const n = row.spreads[pick]!.split(" ").map((x) => Number(x) / 2);
  return Object.fromEntries(STATS.map((s, i) => [s, n[i]!])) as Spread;
}
const inEra = (lines: string[], book: number) => lines.flatMap((l) => {
  const m = l.match(/^([123]):(.*)$/);
  return !m ? [l] : (m[1] === "1" ? book < 3 : m[1] === "2" ? book === 2 : book === 3) ? [m[2]!] : [];
});

/* ---------- who is on which side ---------- */

/** The card lists the player's side first and gives only that side numbers. */
export function sidesOf(c: CombatPanel, h: Header | null): { foes: Combatant[]; allies: Combatant[] } {
  const party = partyOf(h?.party ?? "").names, me = (f: Combatant) => isPlayer(f.name, h?.name ?? "");
  const ours = c.fighters.map((f) => me(f) || !!f.hp || party.some((n) => samePerson(n, f.name)) || [...f.tags, ...f.notes].some((x) => /\b(?:allied|(?:your|our) (?:ally|side)|(?:fights?|fighting) (?:with|beside|alongside) you)\b/i.test(x)));
  const last = ours.lastIndexOf(true);
  return { foes: c.fighters.filter((_, i) => i > last), allies: c.fighters.filter((f, i) => i <= last && !me(f)) };
}

/* ---------- what they are doing ---------- */

export interface Move { name: string; rank: Rank | null; nature: Nature | null }
/** The technique a line of the panel says someone is about to use. */
export function moveOf(f: Combatant): Move | null {
  for (const note of f.notes) {
    const e = named(note);
    if (e) return { name: e.name, rank: e.rank, nature: natureOf(e.nature) };
    // One the book doesn't have still gives its nature away.
    const own = note.match(/\b(\w+ Release)\b(?::[ \t]*[^;,(]+)?/i);
    if (own && natureOf(own[1]!)) return { name: own[0].trim(), rank: null, nature: natureOf(own[1]!) };
  }
  return null;
}

const MAX_FOES = 60;
/** Remember one reply's panel: who was in it and what they used. */
export function watch(s: TrackerState): void {
  for (const f of s.combat?.fighters ?? []) {
    if (isPlayer(f.name, s.header?.name ?? "")) continue;
    let log = logOf(s, f.name);
    if (!log) s.foes = [...s.foes, (log = { name: f.name, seen: 0, fights: 0, last: -9, used: [] })].slice(-MAX_FOES);
    if (f.name.length > log.name.length) log.name = f.name;
    if (s.turn - log.last > 1) log.fights++;
    log.seen++;
    log.last = s.turn;
    const move = moveOf(f);
    if (move) log.used = [...log.used.filter((u) => u.name !== move.name), move].slice(-8);
  }
}

/* ---------- what the character has worked out ---------- */

const wordFor = (n: number) => (n <= 1 ? "poor" : n <= 2 ? "modest" : n <= 3 ? "solid" : n <= 4 ? "strong" : n < 5 ? "superb" : "unmatched");
export interface Trait {
  stat: Stat;
  /** The databook's number if the character can put one on it, otherwise a whole step out of five. */
  at: number;
  word: string;
}
export interface Foe {
  name: string;
  /** Replies the character has watched them fight in, this fight's among them. */
  seen: number;
  /** They have fought before today. */
  again: boolean;
  move: (Move & { seals: number | null; /** An index into PACE. */ pace: number | null }) | null;
  used: Array<Move & { beatenBy: Nature | null }>;
  traits: Trait[] | null;
  /** The numbers are the databook's; otherwise only words. */
  exact: boolean;
  /** For somebody no book lists: what their rank usually adds up to. */
  rough: string;
  habits: string[];
  weak: string[];
  /** What another exchange or two of watching would show. */
  next: { wait: number; what: string } | null;
  /** The panel gives their chakra as a band the character can read. */
  read: boolean;
}

/** What a character has to read an enemy with. */
export interface Senses { /** Int of 3.5 or more, which the card says can estimate stats. */ sharp: boolean; eyes: boolean; sensor: boolean }
export function sensesOf(s: TrackerState, int: number | undefined): Senses {
  const h = s.header;
  const style = (re: RegExp) => !!h?.styles.some((x) => re.test(x.name) && x.rank !== "Untrained");
  return { sharp: s.dice && (int ?? 0) >= 3.5, eyes: (!!h && shownEyes(powersOf(h)).length > 0) || style(/sharingan|byakugan|rinnegan/i), sensor: style(/sensor/i) };
}

const TOTALS: Array<[RegExp, string]> = [
  [/\bkage\b|\bS-rank\b/i, "S-rank or Kage: 31 to 38"], [/\bspecial j[oō]nin\b/i, "Special jōnin: 23 to 29"], [/\bj[oō]nin\b|\banbu\b/i, "Jōnin or Anbu: 26 to 33"],
  [/\bch[uū]nin\b/i, "Chūnin: 19 to 26"], [/\bgenin\b/i, "Genin: 10 to 21"], [/\bacademy\b/i, "Academy student: 6 to 11"],
];

interface Study { seen: number; again: boolean; used: Foe["used"]; traits: Trait[] | null; exact: boolean; habits: string[]; weak: string[]; next: Foe["next"]; /** Turns of watching before the numbers show. */ need: number; senses: Senses; spread: Spread | null }
/** What the character has worked out about one person. `more` is time spent beside them, counted as watching. `open` shows the whole sheet, for players who asked for that. */
export function studyOf(s: TrackerState, name: string, senses: Senses, open = false, more = 0): Study {
  const keen = senses.sharp || senses.eyes, book = bookOf(s.header), need = { habits: keen ? 1 : 2, weak: keen ? 2 : 3, traits: !s.dice ? 3 : senses.sharp ? 2 : 4 };
  const log = logOf(s, name), seen = Math.max(log?.seen ?? 0, more), row = rowOf(name), spread = spreadOf(name, s.header);
  const habits = row && book ? inEra(row.habits, book) : [], weak = row && book ? inEra(row.weak, book) : [];
  // One more line for every exchange past the first that shows any.
  const got = (lines: string[], from: number) => (open ? lines : lines.slice(0, Math.max(0, seen - from + 1)));
  const exact = s.dice && (open || senses.sharp), show = !!spread && (open || seen >= need.traits);
  const learned = { habits: got(habits, need.habits), weak: got(weak, need.weak) };
  const wait = (all: string[], had: string[], from: number) => (had.length < all.length ? from + had.length - seen : 0);
  const waits: Array<[number, string]> = [
    [wait(weak, learned.weak, need.weak), learned.weak.length ? "another weak spot" : "a weak spot"], [show || !spread ? 0 : need.traits - seen, exact ? "their stats" : "where they're strong"],
    [wait(habits, learned.habits, need.habits), learned.habits.length ? "more of their habits" : "how they fight"],
  ];
  const next = waits.filter(([n]) => n > 0).sort((a, b) => a[0] - b[0])[0];
  return {
    seen, again: (log?.fights ?? 1) > 1, used: (log?.used ?? []).map((u) => ({ ...u, beatenBy: u.nature && beatenBy(u.nature) })),
    traits: show ? STATS.map((stat) => ({ stat, at: exact ? spread![stat] : Math.ceil(spread![stat]), word: wordFor(spread![stat]) })) : null,
    exact, ...learned, next: next ? { wait: next[0], what: next[1] } : null, need: need.traits, senses, spread,
  };
}

/** The enemies in the combat panel. */
export function foesOf(s: TrackerState, int: number | undefined, open = false): Foe[] {
  if (!s.combat) return [];
  const senses = sensesOf(s, int);
  return sidesOf(s.combat, s.header).foes.map((f): Foe => {
    const { need, senses: _, spread, ...study } = studyOf(s, f.name, senses, open), seen = Math.max(1, study.seen);
    const move = moveOf(f), seals = move && sealsOf(lookup(move.name)?.seals ?? "");
    return {
      ...study, name: f.name, seen,
      move: move && { ...move, seals: seals ? seals.length : null, pace: seals ? paceOf({ seals: seals.join(", ") || "none", stage: "Usable" }, null, study.traits && study.exact ? spread!.Seals : undefined) : null },
      rough: !spread && s.dice && (open || (senses.sharp && seen >= need)) ? TOTALS.find(([re]) => re.test([f.name, ...f.notes].join(" ")))?.[1] ?? "" : "",
      read: !!f.reserve && f.reserve !== "unknown",
    };
  });
}

/** For the narrator: the numbers behind everybody in the fight, so its checks and the page's estimates agree. */
export function sheetLines(s: TrackerState): string[] {
  if (!s.dice || !s.combat) return [];
  return s.combat.fighters.filter((f) => !isPlayer(f.name, s.header?.name ?? "")).flatMap((f) => {
    const n = spreadOf(f.name, s.header);
    return n ? [`${f.name}: ${STATS.map((k) => `${k} ${n[k]}`).join(", ")} (${STATS.reduce((t, k) => t + n[k], 0)}/40)`] : [];
  });
}
