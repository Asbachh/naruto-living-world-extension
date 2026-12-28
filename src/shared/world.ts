import data from "../data/events.json";
import { shortName } from "./cast";
import { isPlayer, modeIn } from "./witness";
import { splitLedger } from "./records";
import { ownBranch, quiet, ripplesKnown, snowball, type RippleView } from "./ripples";
import { factsOf, MAKES, questionOf, ROADS, UNDER } from "./roads";
import type { LedgerRecord, OwnArc, TrackerState } from "./types";
import { villageIn, villageName, type Village } from "./village";
import { INFO, SEATS, UNDERCURRENTS, type EventInfo, type Seat } from "./world-info";

/**
 * Where the wider story stands: the arc books' events set against the header's
 * arc and chapter, the ledger and the days that have gone by. `worldOf` is the
 * whole truth and goes to the narrator only. `knownOf` is the part of it that
 * has reached the player's character, and it is all the page ever gets.
 */

interface Row extends EventInfo { code: string; title: string; arc: string; from7: number; to7: number; needs: string[] }
const ARCS = data.arcs as Array<[string, string, number, number]>;
const ROWS: Row[] = (data.events as Array<[string, string, string, number, number, string[]]>).map(([code, title, arc, from7, to7, needs]) => ({ code, title, arc, from7, to7, needs, ...INFO.get(code)! }));
const ROW = new Map(ROWS.map((r) => [r.code, r]));
const BRANCHES = new Map((data.branches as Array<[string, string, string, string[]]>).map(([code, name, at, gone]) => [code, { name, hits: [...new Set([at, ...gone])] }]));
/** Kakashi's war is long over when the story starts, and the film happens beside it. */
const ASIDE = ["NS-ARC-06", "NS-FILM-RTN"];
const MAIN = ARCS.map((a) => a[0]).filter((t) => !ASIDE.includes(t));
const FILM_AFTER = "NS-ARC-14";
export const isStoryQuest = (code: string): boolean => ROW.has(code.replace("#", ""));
export const arcName = (token: string): string => ARCS.find((a) => a[0] === token)?.[1] ?? "";
/** The number of the arc a chapter belongs to; the ten of Naruto Gaiden count on from 700. Null past the end. */
export const arcOfChapter = (chapter: number): number | null => Number(ARCS.filter((a) => MAIN.includes(a[0]) && a[2] <= chapter).at(-1)?.[0].slice(-2) ?? NaN) || null;

/* ---------- where the story is ---------- */

interface Place { arc: string; /** Chapters the header names. */ lo: number; hi: number }
/** "Chapter 34", "Chapters 34–36", "Ch. 700+3". */
export function chaptersOf(text: string): [number, number] | null {
  const found = [...text.replace(/\([^()]*\)/g, "").matchAll(/(\d{1,3})(?:\+(\d{1,2}))?/g)].slice(0, 2).map((m) => Number(m[1]) + Number(m[2] ?? 0));
  return found.length ? [Math.min(...found), Math.max(...found)] : null;
}
/** Null when the campaign isn't on the books' timeline: a historical era, or a sandbox that names no chapter. */
export function placeOf(token: string, chapter: string): Place | null {
  const at = chaptersOf(chapter);
  const arc = ARCS.find((a) => token.includes(a[0]));
  if (arc) {
    const inside = at && at[1] >= arc[2] && at[0] <= arc[3];
    return { arc: arc[0], lo: inside ? at[0] : arc[2], hi: inside ? at[1] : arc[2] };
  }
  if (!/SANDBOX/i.test(token) || !at) return null;
  // Arcs overlap by a chapter or so where one's end is the next one's beginning.
  const by = ARCS.filter((a) => MAIN.includes(a[0]) && a[2] <= at[0]).at(-1);
  return by ? { arc: by[0], lo: at[0], hi: at[1] } : null;
}
const rank = (arc: string) => MAIN.indexOf(arc === "NS-FILM-RTN" ? FILM_AFTER : arc);
/** Whether the story has moved past an event. */
function past(e: Row, p: Place): boolean {
  if (ASIDE.includes(e.arc)) return e.arc === p.arc && e.arc === "NS-ARC-06" && e.to7 < p.lo;
  if (p.arc === "NS-ARC-06") return false;
  if (p.arc === "NS-FILM-RTN") return rank(e.arc) <= rank(p.arc);
  return rank(e.arc) < rank(p.arc) || (e.arc === p.arc && e.to7 < p.lo);
}

/** The order things happened in. Kakashi's war comes before everything, and the film after the summit. */
const ORDER = new Map(ROWS.map((r, i) => [r.code, (r.arc === "NS-ARC-06" ? -1 : r.arc === "NS-FILM-RTN" ? rank(r.arc) + 0.5 : rank(r.arc)) * 1000 + i / 1000]));

/* ---------- the whole truth ---------- */

/** A fact the books count on that isn't true here, or that nobody can be sure of. */
interface Loss { fact: string; sure: boolean; /** What took it away. */ why: string; /** It matters to events after this point only. */ after: number }

export type EventStatus =
  | "done" | "now" | "later"
  /** It went, or will go, another way than the books have it. */
  | "changed"
  /** What it needs can't happen any more. */
  | "blocked"
  /** A fact it stands on was changed in an earlier arc, or play has put an arc of its own in its place. */
  | "fallen";
export interface WorldEvent {
  code: string;
  title: string;
  arc: string;
  status: EventStatus;
  /** It rests on something that went another way, so nobody can say how it goes. */
  shaky: boolean;
  /** The fact it stood on, once it has fallen. */
  lost: Loss | null;
  /** Facts it stands on that play still has to decide about. */
  doubts: Loss[];
  /** How a branch bends it, when it still comes. */
  bend: string;
  /** The player's character is part of it, or was. */
  withYou: boolean;
  /** On the Quests line right now. */
  onLine: boolean;
  /** When it was over. Null if that was before this campaign, or if the days aren't printed. */
  day: number | null;
  before: boolean;
  gist: string;
  /** The ledger's own latest line on it. */
  record: LedgerRecord | null;
}
/** In how many days by the original pace. Null: it waits for what the player is in. `at` counts from what is under way now. */
interface Ahead { event: WorldEvent; days: number | null; at: number; newArc: boolean }
export interface World {
  /** Null off the books' timeline. */
  place: Place | null;
  events: WorldEvent[];
  /** Days since the story last moved. */
  idle: number;
  /** By the original pace, over by now without the player. */
  due: WorldEvent[];
  /** Whole arcs among them. */
  dueArcs: string[];
  /** What is still to come, in order. */
  ahead: Ahead[];
  branches: Array<{ code: string; name: string }>;
  /** The arc of its own that play is in. */
  own: OwnArc | null;
}

const dayIn = (text: string): number | null => { const m = text.match(/\d+/); return m ? Number(m[0]) : null; };
const latest = (days: Array<number | null | undefined>): number | null => { const d = days.filter((x): x is number => x != null); return d.length ? Math.max(...d) : null; };

export function worldOf(s: TrackerState): World {
  const h = s.header, today = h?.day ?? null;
  const place = h ? placeOf(h.token, h.chapter) : null;
  const branches = Object.keys(s.branches).map((c) => c.slice(1)).filter((c) => BRANCHES.has(c) || ROADS.has(c)).map((code) => ({ code, name: BRANCHES.get(code)?.name ?? ROADS.get(code)!.name }));
  const running = s.ownArcs.find((a) => a.open) ?? null;
  const none: World = { place, events: [], idle: 0, due: [], dueArcs: [], ahead: [], branches, own: running };
  if (!h) return none;
  const bent = new Set(branches.flatMap((b) => BRANCHES.get(b.code)?.hits ?? []));
  const losses = new Map<string, Loss[]>(), bends = new Map<string, string>();
  const lose = (l: Loss) => losses.set(l.fact, [...(losses.get(l.fact) ?? []), l]);
  for (const { code, name } of branches) {
    const road = ROADS.get(code);
    if (!road) continue;
    // A branch changes what comes after the event it leaves from. One that leaves from none changes what was still to come when it was taken.
    const from = BRANCHES.get(code)?.hits[0], was = s.branches[`#${code}`]!, then = from || code.startsWith("9000") ? null : placeOf(was.token, was.chapter);
    const after = from ? ORDER.get(from)! : then ? Math.max(-Infinity, ...ROWS.filter((e) => past(e, then)).map((e) => ORDER.get(e.code)!)) : -Infinity;
    for (const fact of road.gone) lose({ fact, sure: true, why: `${name} #${code}`, after });
    for (const fact of road.doubt) lose({ fact, sure: false, why: `${name} #${code}`, after });
    for (const [c, how] of road.bends) if (ORDER.get(c)! > after) bends.set(c, bends.has(c) ? `${bends.get(c)}; ${how}` : how);
  }
  // An arc of play's own takes the place of all that its chapter hadn't reached.
  const swapped = s.ownArcs.map((a) => ({ arc: ARCS.find((x) => a.token.includes(x[0]))?.[0] ?? "", upTo: chaptersOf(a.chapter)?.[1] ?? 0, open: a.open }));
  const ledger = new Map(s.records.filter((r) => r.kind === "mission").map((r) => [r.id.slice(1), r]));
  const line = new Set(h.quests.flatMap((q) => q.match(/#7\d{6}/)?.[0].slice(1) ?? []));
  const marks = s.marks.map((m) => ({ ...m, place: placeOf(m.token, m.chapter) }));

  const off = new Set<string>(), status = new Map<string, WorldEvent>();
  for (const e of [...ROWS].sort((a, b) => ORDER.get(a.code)! - ORDER.get(b.code)!)) {
    const r = ledger.get(e.code) ?? null, on = line.has(e.code), said = r?.state ?? "", lived = !!s.quests[`#${e.code}`];
    const hits = (UNDER.get(e.code) ?? []).flatMap((f) => { const all = (losses.get(f) ?? []).filter((l) => l.after < ORDER.get(e.code)!); return all.length ? [all.find((l) => l.sure) ?? all[0]!] : []; });
    const lost = hits.find((l) => l.sure) ?? null, bend = bends.get(e.code) ?? "", swap = lived ? undefined : swapped.find((x) => x.arc === e.arc);
    const st: EventStatus = /^(?:SUPERSEDED|DIVERGED|INVALIDATED|CHANGED|PREVENTED)\b/i.test(said) ? "changed"
      : /^BLOCKED\b/i.test(said) ? "blocked"
      : r && !r.open ? "done"
      : on || /^(?:OPEN|ADVANCED|ACTIVE)\b/i.test(said) ? "now"
      : bent.has(e.code) ? "changed"
      : swap && e.from7 > swap.upTo ? "fallen"
      : lost && !bend && !lived ? "fallen"
      : !place ? "later" : past(e, place) || (swap?.open && e.arc === place.arc) ? "done"
      : e.arc === place.arc && e.from7 > 0 && e.from7 <= place.hi && e.to7 >= place.lo ? "now" : "later";
    const shaky = e.needs.some((c) => off.has(c)), gone = st === "changed" || st === "blocked" || st === "fallen";
    if (shaky || gone) off.add(e.code);
    // What this event was to make true is open again. A written branch has already said what becomes of it.
    if ((gone && !(st === "changed" && !r)) || (shaky && st !== "done")) for (const fact of MAKES.get(e.code) ?? []) lose({ fact, sure: false, why: `#${e.code} ${e.title} went another way`, after: ORDER.get(e.code)! });
    const moved = marks.findIndex((m) => m.place && past(e, m.place));
    status.set(e.code, {
      code: e.code, title: e.title, arc: e.arc, status: st, shaky, lost: st === "fallen" && !(swap && e.from7 > swap.upTo) ? lost : null, doubts: (st === "now" || st === "later") && !r ? hits.filter((l) => !l.sure) : [], bend: gone ? "" : bend,
      withYou: on || lived, onLine: on, gist: e.gist, record: r,
      day: st !== "done" ? null : r && !r.open ? dayIn(r.day) : moved > 0 ? marks[moved]!.day : null, before: st === "done" && moved === 0,
    });
  }
  const events = ROWS.map((e) => status.get(e.code)!);
  const byCode = new Map(events.map((e) => [e.code, e]));

  /* The pace. The books give an order, not dates, so this only says what could have happened, never that it must. */
  if (!place) return { ...none, events: events.filter((e) => e.record || e.withYou) };
  // Nor does it run while play is in an arc of its own.
  if (running) return { ...none, events };
  const own = ASIDE.includes(place.arc) ? ROWS.filter((e) => e.arc === place.arc) : ROWS.filter((e) => MAIN.includes(e.arc) && rank(e.arc) >= rank(place.arc));
  const movedOn = latest([marks.at(-1)?.day, ...s.records.filter((r) => /^#7/.test(r.id)).map((r) => dayIn(r.day))]);
  const idle = today === null || movedOn === null ? 0 : Math.max(0, today - movedOn);
  const waits = new Set<string>();
  const due: WorldEvent[] = [], ahead: Ahead[] = [];
  let at = 0, held = "", began = false;
  const list = own.filter((e) => byCode.get(e.code)!.status !== "done");
  // Day 0 is what's under way now, or else the end of what came last.
  const start = list.map((e) => {
    const st = byCode.get(e.code)!.status;
    if (began || st === "later") at += e.gap;
    began ||= st === "now" || st === "later";
    return at;
  });
  list.forEach((e, i) => {
    const ev = byCode.get(e.code)!;
    if (ev.status !== "now" && ev.status !== "later") return;
    // The player's own quest runs at the player's pace, and so does all that needs it. A new arc waits for the last one's end.
    if (ev.onLine) held = e.arc;
    if (ev.onLine || e.needs.some((c) => waits.has(c)) || (held && held !== e.arc)) waits.add(e.code);
    const over = Math.max(start[i]! + 1, list[i + 1]?.arc === e.arc ? start[i + 1]! : 0);
    if (!waits.has(e.code) && over <= idle) due.push(ev);
    else if (!ev.onLine && ev.status === "later") ahead.push({ event: ev, days: waits.has(e.code) ? null : Math.max(0, start[i]! - idle), at: start[i]!, newArc: e.arc !== place.arc });
  });
  const whole = [...new Set(due.map((e) => e.arc))].filter((arc) => list.filter((e) => e.arc === arc).every((e) => due.includes(byCode.get(e.code)!)) && due.filter((e) => e.arc === arc).length > 3);
  return { ...none, events, idle, due, dueArcs: whole, ahead };
}

/* ---------- the databook's clock ---------- */

/** How far the story is, for things that are only true from some point on. */
export interface Clock {
  /** 1 to 20. 6 is Kakashi's war, and 0 an age before anybody's databook. */
  arc: number;
  /** Whether word of an event has got to the character, and it went as the books have it. */
  told: (code: number) => boolean;
}
const numberOf = (arc: string) => Number(/ARC-(\d+)/.exec(arc)?.[1] ?? /\d+/.exec(FILM_AFTER)![0]);
export function clockOf(s: TrackerState, w: World = worldOf(s)): Clock {
  const h = s.header;
  if (!h || /NS-HIST/.test(h.token)) return { arc: 0, told: () => false };
  const arc = w.place ? numberOf(w.place.arc) : /shipp[uū]+den|part (?:ii|two|2)\b/i.test(h.phase) ? 7 : 1;
  const byCode = new Map(w.events.map((e) => [e.code, e])), home = villageIn(h.place.join(" ")), today = h.day;
  return { arc, told: (code) => {
    const e = byCode.get(String(code)), row = ROW.get(String(code));
    if (!e) return !w.place && !!row && numberOf(row.arc) < arc;
    return asWritten(e) && (e.withYou || e.before || today === null || e.day === null || today >= e.day + (row!.from === home ? HOME : ABROAD));
  } };
}
/** Where an event ("7101110") or the start of an arc ("7") comes in the order of things. */
export const orderOf = (from: string): number => ORDER.get(from) ?? rank(tokenOf(Number(from))) * 1000 - 1;
export const tokenOf = (arc: number): string => `NS-ARC-${String(arc).padStart(2, "0")}`;
/** What the player is told of an event before it happens. */
export const hintOf = (code: string): string => ROW.get(code)?.hint ?? "";
/** The branch that leaves the books at an event, by name. */
export const branchAt = (w: World, code: string): string => w.branches.find((b) => BRANCHES.get(b.code)?.hits.includes(code))?.name ?? "";
/** Whether the story was already past an arc's start, or an event, when it stood at this header. */
export function behind(from: number, token: string, chapter: string): boolean {
  const place = placeOf(token, chapter), row = ROW.get(String(from));
  return !!place && (row ? past(row, place) : place.arc !== "NS-ARC-06" && numberOf(place.arc) >= from);
}

/* ---------- what has reached the player's character ---------- */

export type HeardKind =
  | "now" | "lived"
  /** Something they were told, saw or worked out. */
  | "word"
  /** Common talk. */
  | "talk";
/** A scene of the manga the character was there for. */
export interface PlayedScene { /** "12", or "700+3". */ chapter: string; name: string; /** What came of it. */ note: string; /** It never came. */ gone: boolean }
export interface Heard { kind: HeardKind; day: number | null; title: string; text: string; tag: string; /** Story quests only. */ code?: string; /** The latest on a quest under way. */ latest?: string; /** Those played in a story quest, in order. */ scenes?: PlayedScene[] }
/** A glimpse of what is to come. No days: it waits for what the character is in, or nobody can say. */
export interface Glimpse { days: number | null; hint: string; /** Only if the player asked for spoilers. */ title: string }
export interface Known {
  /** The next few turns of the story, soonest first. Hints only. */
  ahead: Glimpse[];
  /** Newest first. */
  events: Heard[];
  seats: Array<{ village: string; who: string }>;
  /** What the player has changed, and what came of it. */
  road: { changed: Array<{ day: number | null; name: string }>; /** The arc of their own the story is in. */ arc: string; coming: RippleView[]; came: RippleView[]; /** Ended where the character couldn't see. */ unseen: number };
  /** Ledger entries kept off the page. */
  hidden: number;
}

/** How long news takes to cross the shinobi world, in days: a day at home, about four from abroad. */
const HOME = 1, ABROAD = 4;
const MAX_OLD_NEWS = 4, MAX_HEARD = 40, MAX_AHEAD = 3;
/** How long people go on talking about something, in days. */
const STALE = 45, STALE_WIDE = 400;
const HOW: Array<[RegExp, string]> = [[/^WITNESSED/i, "Saw it"], [/^TOLD/i, "Was told"], [/^INFERRED/i, "Worked it out"], [/^RUMOU?R/i, "Rumour"], [/^SUSPECTED/i, "Suspects"], [/^FALSE BELIEF/i, "Believes"]];

/** Every stay the header has shown: which village, and from which day to which. */
interface Stay { village: Village | null; from: number; to: number }
const staysOf = (s: TrackerState): Stay[] => s.journey.map((x, i) => ({ village: villageIn(x.path.join(" ")), from: x.day ?? 0, to: s.journey[i + 1]?.day ?? Infinity }));
/** The day news of an event gets to the character, wherever they were by then. Null if it never does. */
function reaches(e: WorldEvent, stays: Stay[]): number | null {
  const info = ROW.get(e.code)!;
  if (!info.news) return null;
  const day = (e.day ?? 0) + HOME;
  const there = stays.find((x) => x.village === info.from && x.to >= day);
  const local = there ? Math.max(day, there.from) : Infinity, abroad = info.wide ? (e.day ?? 0) + ABROAD : Infinity;
  const first = Math.min(local, abroad);
  return Number.isFinite(first) ? first : null;
}
/** For each event already over when the campaign began, roughly how many days ago it was. */
function agesAtStart(s: TrackerState): Map<string, number> {
  const first = s.marks[0], p = first ? placeOf(first.token, first.chapter) : null, out = new Map<string, number>();
  let age = 0;
  for (const e of p ? ROWS.filter((x) => past(x, p)).reverse() : []) { out.set(e.code, age); age += e.gap; }
  return out;
}
/** Whether an event ended the way the books, and so its news, have it. */
export const asWritten = (e: WorldEvent) => e.status === "done" && !e.shaky && !/^(?:FAILED|ABANDONED)\b/i.test(e.record?.state ?? "");

/** Whether its news can be told in the books' words. An event a branch has bent came out in some other way. */
const newsHolds = (e: WorldEvent) => asWritten(e) && !e.bend;

/** Who the world believes is in charge, or who really is. */
function seatsOf(s: TrackerState, w: World, truly: boolean): Seat[] {
  if (!w.place || w.place.arc === "NS-ARC-06") return [];
  const today = s.header!.day, home = villageIn(s.header!.place.join(" ")), out = new Map<string, Seat>();
  const byCode = new Map(w.events.map((e) => [e.code, e]));
  for (const seat of SEATS) {
    if (seat.unless?.some((c) => s.branches[`#${c}`])) continue;
    const e = byCode.get(seat.after);
    const due = e && asWritten(e) && (truly || e.withYou || e.before || today === null || e.day === null || today >= e.day + (seat.village === home ? HOME : ABROAD));
    if (!seat.after || due || (seat.after.startsWith("9") && s.branches[`#${seat.after}`]) || (seat.after.startsWith("NS") && rank(w.place.arc) >= rank(seat.after))) out.set(seat.village, seat);
  }
  return [...out.values()];
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** What the Quests line says of a quest after its code. */
const stage = (q: string, code: string) => q.slice(q.indexOf(code) + code.length).replace(/^[\s|:—-]+/, "").split(/[|(]/)[0]!.trim();

/** One glimpse a day, since a battle can hold ten events. It stops where the player's story has left the books. */
function glimpses(w: World, spoilers: boolean): Glimpse[] {
  if (w.own) return [{ days: null, hint: "This arc is your own. Nobody has written what comes next.", title: "" }];
  if (!w.place) return [];
  const out: Glimpse[] = [];
  let last = -1;
  for (const { event, days, at } of w.ahead) {
    if (out.length === MAX_AHEAD) return out;
    if (event.shaky) return [...out, { days: null, hint: "Your story has gone its own way, and nobody can say what comes of it.", title: "" }];
    if (at === last) continue;
    last = at;
    out.push({ days, hint: event.bend ? "Something you changed will make this one go differently." : ROW.get(event.code)!.hint, title: spoilers ? event.title : "" });
  }
  return out.length < MAX_AHEAD ? [...out, { days: null, hint: "Nothing more is written. The rest is up to you.", title: "" }] : out;
}

/** The changes play has made, by the names the header gives them. */
function changedOf(s: TrackerState, w: World): Known["road"]["changed"] {
  const own = s.header ? ownBranch(s.header.phase) : "";
  return [...w.branches.map((b) => ({ day: s.branches[`#${b.code}`]!.day, name: b.name })), ...(own ? [{ day: null, name: cap(own) }] : [])];
}

export function knownOf(s: TrackerState, w: World = worldOf(s), spoilers = false): Known {
  const h = s.header;
  const hidden = s.log.reduce((n, l) => n + l.seen.filter((x) => !x).length, 0);
  const road = { changed: changedOf(s, w), arc: w.own?.title ?? "", ...ripplesKnown(s, spoilers) };
  if (!h) return { ahead: [], events: [], seats: [], road, hidden };
  const stays = staysOf(s), ages = agesAtStart(s), today = h.day, heard: Heard[] = [], old: Heard[] = [];
  for (const e of w.events) {
    if (e.withYou) {
      const seen = s.quests[`#${e.code}`], mine = s.known.find((r) => r.id === `#${e.code}`);
      const state = e.onLine ? stage(h.quests.find((q) => q.includes(e.code))!, e.code) : mine && !mine.open ? mine.state : "";
      heard.push({ kind: e.onLine ? "now" : "lived", day: e.onLine ? seen?.first ?? null : (mine && !mine.open ? dayIn(mine.day) : null) ?? seen?.last ?? null, title: s.questTitles[`#${e.code}`] ?? e.title, text: e.onLine ? ROW.get(e.code)!.hint : mine?.cause ? cap(mine.cause) : "", tag: cap(state.toLowerCase()), code: `#${e.code}`, ...(e.onLine && mine?.cause ? { latest: cap(mine.cause) } : {}) });
    } else if (newsHolds(e)) {
      const day = reaches(e, stays), info = ROW.get(e.code)!;
      if (day === null || (!e.before && e.day !== null && today !== null && day > today)) continue;
      const item: Heard = { kind: "talk", day: e.before || e.day === null ? null : day, title: "", text: info.news, tag: info.wide ? "News" : "Village talk" };
      if (!e.before) heard.push(item);
      else if ((ages.get(e.code) ?? 0) <= (info.wide ? STALE_WIDE : STALE)) old.push(item);
    }
  }
  for (const r of s.known) {
    if (r.kind !== "knowledge" || !isPlayer(r.who, h.name)) continue;
    heard.push({ kind: "word", day: dayIn(r.day), title: r.fact ? cap(r.fact) : "", text: r.cause ? cap(r.cause) : r.fact ? "" : r.id, tag: HOW.find(([re]) => re.test(r.state))?.[1] ?? cap(r.state.toLowerCase()) });
  }
  const order = (x: Heard) => (x.kind === "now" ? Infinity : x.day ?? -1);
  const events = [...old.slice(-MAX_OLD_NEWS), ...heard].map((x, i) => ({ x, i })).sort((a, b) => order(b.x) - order(a.x) || b.i - a.i).map(({ x }) => x).slice(0, MAX_HEARD);
  return { ahead: glimpses(w, spoilers), events, seats: seatsOf(s, w, false).map((x) => ({ village: villageName(x.village), who: x.who })), road, hidden };
}

/** The state without anything the character can't know. The page is built from this, so nothing hidden ever leaves the backend. */
export function playerState(s: TrackerState): TrackerState {
  const log = s.log.map((l) => ({ ...l, text: splitLedger(l.text).filter((_, i) => l.seen[i] !== false).join(" · "), seen: [] })).filter((l) => l.text);
  const header = s.header && { ...s.header, phase: quiet(s.header.phase), raw: s.header.raw.replace(/^[ \t]*Campaign Phase\b.*$/im, quiet) };
  return { ...s, header, records: s.known, log, cardSave: null, branches: {}, ripples: [], ownArcs: [], beats: [], marks: [], people: [] };
}

/* ---------- the narrator's note ---------- */

const MAX_LIST = 6;
/** A bent event carries its bend with it, or its summary would pull the story back to the books. */
const tell = (e: WorldEvent) => `#${e.code} ${e.title}${e.gist ? `: ${e.gist}` : ""}${e.bend ? ` BUT IN THIS STORY: ${e.bend}` : ""}`;
const names = (list: WorldEvent[]) => list.map((e) => `#${e.code} ${e.title}`).join("; ");
export const days = (n: number) => (n === 1 ? "1 day" : n >= 60 ? `${n >= 730 ? `${Math.round(n / 365)} years` : `${Math.round(n / 30)} months`}` : `${n} days`);

/** What play has done to the facts under this arc, and under the next one once that is close. */
function renderFacts(s: TrackerState, w: World): string[] {
  if (!w.place) return [];
  const out: string[] = [], next = w.ahead[0], arcs = [...(w.own ? [] : [w.place.arc]), ...(next?.newArc ? [next.event.arc] : [])];
  const at = (arc: string) => w.events.filter((e) => e.arc === arc), codes = (list: WorldEvent[]) => list.map((e) => `#${e.code} ${e.title}`).join("; ");
  const gone: string[] = [], bent: string[] = [], doubt = new Map<string, string[]>();
  for (const arc of arcs) {
    for (const f of factsOf(arc)) {
      const fell = at(arc).filter((e) => e.lost?.fact === f.name), open = at(arc).filter((e) => e.doubts.some((d) => d.fact === f.name));
      if (fell.length) gone.push(`- ${f.name} (${fell[0]!.lost!.why}). So not as the books have them: ${codes(fell)}. What is true here: ${f.instead}`);
      const why = open[0]?.doubts.find((d) => d.fact === f.name)!.why;
      if (why) doubt.set(why, [...(doubt.get(why) ?? []), `${f.name} (${open.map((e) => `#${e.code}`).join(", ")} ${open.length > 1 ? "stand" : "stands"} on it)`]);
    }
    // What is under way or next says so where it is told.
    for (const e of at(arc)) if (e.bend && e.status === "later" && e !== next?.event) bent.push(`- #${e.code} ${e.title}: ${e.bend}`);
    const asks = questionOf(arc).filter((q) => at(arc).some((e) => e.lost?.fact === q));
    if (asks.length) gone.push(`- What ${arcName(arc)} is about rested on ${asks.join(" and ")}. If nobody can ask it any more, don't force it: the arc needs a question of its own, made of what play has left lying about.`);
  }
  if (gone.length) out.push("NO LONGER TRUE IN THIS STORY:", ...gone);
  if (bent.length) out.push("STILL COMES, BUT DIFFERENTLY:", ...bent);
  if (doubt.size) out.push("IS IT STILL TRUE? Decide from what play has shown:", ...[...doubt].slice(0, MAX_LIST).map(([why, facts]) => `- since ${why}: ${facts.join("; ")}`));
  if (gone.length || bent.length || doubt.size) out.push("When the turn of one of these comes, write the verdict on the ledger (#code: OPEN → BLOCKED or DIVERGED, with the cause). Those people still want something: let them go after it another way, and don't send the same trouble back under another name.");
  const heavy = snowball(s), left = w.own ? [] : factsOf(w.place.arc).filter((f) => at(w.place!.arc).some((e) => f.codes.includes(e.code) && (e.status === "now" || e.status === "later")));
  if (heavy.length) out.push(`SNOWBALL: ${heavy.map((r) => `${r.id} (${r.text || r.size})`).join(", ")} ${heavy.length > 1 ? "have all come true in this arc. Together they bring" : "has come true. It brings"} down something that the arc stands on.${left.length ? ` Take the one it bears on, and say on the ledger what falls with it: ${left.map((f) => f.name).join("; ")}.` : ""}`);
  return out;
}

/** Everything going on, for the model. It is told in so many words what the player's character doesn't know. */
export function renderWorld(s: TrackerState, w: World = worldOf(s)): string {
  const h = s.header;
  if (!h) return "";
  const me = shortName(h.name) || "the player's character", today = h.day, out: string[] = [];
  const arc = w.place?.arc ?? "", here = w.events.filter((e) => e.arc === arc);
  if (w.own) {
    const after = w.place && MAIN[rank(arc) + 1];
    out.push(`AN ARC OF ITS OWN: "${w.own.title}"${w.own.day === null ? "" : `, since Day ${w.own.day}`}${arc ? `, in place of what was left of ${arcName(arc)} (${arc})` : ""}. The original events don't come back, and none of them is due. Run it by its own question, movers and clock.${after ? ` Once the question has its answer, take AU Arc off the header and weigh ${arcName(after)} (${after}) by what is still true.` : ""}`);
    const mine = here.filter((e) => (e.status === "now" && (e.onLine || e.record)));
    if (mine.length) out.push("STILL UNDER WAY FROM BEFORE:", ...mine.map((e) => `- ${tell(e)}`));
  } else if (w.place) {
    const done = here.filter((e) => e.status === "done"), now = here.filter((e) => e.status === "now" && !w.due.includes(e)), later = here.filter((e) => e.status === "later" && !w.due.includes(e));
    out.push(`STORY SO FAR: ${arcName(arc)} (${arc})${done.length ? `. Over: ${done.map((e) => e.title).join("; ")}` : ""}.`);
    if (now.length) out.push("UNDER WAY:", ...now.map((e) => `- ${tell(e)}${e.onLine ? ` (${me} is in this one: play it, don't summarise it)` : e.record ? ` (ledger: ${e.record.state}${e.record.cause ? `, ${e.record.cause}` : ""})` : ""}`));
    if (w.due.length) {
      const single = w.due.filter((e) => !w.dueArcs.includes(e.arc)), whole = w.dueArcs.map((a) => `all that was left of ${arcName(a)}`);
      out.push(`OVER BY NOW if nobody stopped it (${days(w.idle)} since the story last moved; the pace is an estimate): ${[...whole, ...single.slice(0, MAX_LIST).map(tell), ...(single.length > MAX_LIST ? [`and ${single.length - MAX_LIST} more after that`] : [])].join(" | ")}`,
        `Weigh each against what this campaign has changed. What needed ${me} waits for ${me}. Settle the rest off-screen now: a ledger entry each (#code: OPEN → CLOSED, DIVERGED or BLOCKED, with the cause), and move the Source Window with it.`);
    }
    const next = w.ahead[0];
    if (next) out.push(`NEXT${next.newArc ? `, in a new arc, ${arcName(next.event.arc)} (${next.event.arc}), and only once this one has really ended` : ""}: ${tell(next.event)} (${next.days === null ? `waits for what ${me} is in` : next.days < 1 ? "any time now" : `about ${days(next.days)} away by the original pace`})`);
    const rest = later.filter((e) => e !== next?.event);
    if (rest.length) out.push(`LATER IN THIS ARC: ${names(rest)}`);
  }
  for (const [k, label] of [["changed", "WENT ANOTHER WAY"], ["blocked", "CAN'T HAPPEN ANY MORE"]] as const) {
    const list = w.events.filter((e) => e.status === k && (!w.place || e.arc === arc || e.record));
    if (list.length) out.push(`${label}: ${list.map((e) => `#${e.code} ${e.title}${e.record?.cause ? ` (${e.record.cause})` : ""}`).join("; ")}`);
  }
  out.push(...renderFacts(s, w));
  if (!w.own && here.some((e) => e.shaky && e.status !== "done" && e.status !== "fallen")) out.push("What follows from those in this arc may not happen as written above: work out afresh who does what and why, and don't bend events back to the original.");
  if (w.branches.length) out.push(`BRANCHES TAKEN: ${w.branches.map((b) => `${b.name} #${b.code}`).join("; ")}`);
  const truths = seatsOf(s, w, true).filter((x) => x.truth).map((x) => `In ${villageName(x.village)}, people take the leader to be: ${x.who}. In truth ${x.truth}.`);
  const under = [...(w.place && !w.own ? UNDERCURRENTS[arc] ?? [] : []), ...truths];
  if (under.length) out.push(`BEHIND THE SCENES, unless play has changed it: ${under.join(" ")}`);

  const age = (r: LedgerRecord) => { const d = dayIn(r.day); return d === null || today === null ? null : today - d; };
  const still = s.records.filter((r) => r.kind === "operation" && r.open && (age(r) ?? 0) >= 2);
  if (still.length) out.push(`OPERATIONS THAT HAVEN'T MOVED: ${still.slice(-MAX_LIST).map((r) => `${r.id} (${r.state}, ${days(age(r)!)})`).join("; ")}. Take each one believable step further, or say on the ledger what holds it up.`);
  const facts = s.records.filter((r) => r.kind === "knowledge" && r.open);
  const knows = (r: LedgerRecord) => (r.who ? isPlayer(r.who, h.name) && !/^UNAWARE\b/i.test(r.state) : !/^(?:|UNAWARE)$/.test(modeIn(r.cause, h.name)));
  const held = new Set(facts.filter(knows).map((r) => r.id)), missing = [...new Set(facts.map((r) => r.id))].filter((id) => !held.has(id));
  if (missing.length) out.push(`${me} HASN'T LEARNED: ${missing.join(", ")}.`);

  const stays = staysOf(s), talk: string[] = [], coming: string[] = [];
  for (const e of w.events) {
    if (e.withYou || e.before || e.day === null || today === null || !newsHolds(e)) continue;
    const day = reaches(e, stays);
    if (day !== null && day <= today && day > today - 14) talk.push(ROW.get(e.code)!.news);
    else if (day !== null && day > today) coming.push(`${ROW.get(e.code)!.news} (around Day ${day})`);
  }
  if (talk.length) out.push(`WHAT PEOPLE ROUND ${me} ARE SAYING: ${talk.slice(-4).join(" ")}`);
  if (coming.length) out.push(`NEWS ON ITS WAY, not here yet: ${coming.slice(-4).join(" ")}`);
  if (!out.length) return "";
  return [
    "[THE WORLD OUT OF SIGHT — for the narrator only]",
    `The player can't see this note; their page shows only what ${me} knows. Keep all of it out of the prose, dialogue, Hooks and Current Scene until someone could really have told or shown ${me}. It is how the original story runs, not an order: what play has established wins, and nothing here happens to ${me} without a cause on the page.`,
    ...out,
    `When word does reach ${me}, let a person, a hawk or a rumour bring it, right or wrong, and say on the ledger what was learned: K-nn [${me}]: UNAWARE → TOLD (what it is, from whom).`,
  ].join("\n");
}
