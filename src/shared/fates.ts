import { partyOf, samePerson, shortName } from "./cast";
import { theirs } from "./foes";
import { around, ENTRIES, entryOf, holds, isGone, namedIn, now, type Databook, type Entry, type Page, type Part } from "./people";
import { openRipples } from "./ripples";
import { factsOf } from "./roads";
import { isLabel } from "./standins";
import type { LedgerRecord, TrackerState } from "./types";
import { isPlayer } from "./witness";
import { arcName, asWritten, branchAt, clockOf, days as span, hintOf, orderOf, tokenOf, worldOf, type Clock, type World, type WorldEvent } from "./world";

/**
 * What the story has in store for each person: the turns of the arc books that
 * are about them, set against what play has changed, and whatever this campaign
 * has given them to want. The page gets each turn sealed, and what is in it
 * leaves the backend only once the player has broken that seal.
 */

/** How a turn stands in this story. */
export type Course =
  /** Still to come, as the books have it. */
  | "ahead"
  /** Still to come, but another way. */
  | "bent"
  /** It rests on something play has changed, so nobody can say. */
  | "open"
  /** It won't come any more. */
  | "off"
  /** It has happened, and word of it is still on its way. */
  | "news";

interface Step {
  /** An event's code, or the number of the arc by which something has changed. */
  key: string;
  order: number;
  course: Course;
  event: WorldEvent | null;
  /** It is their death, as the books have it. */
  grave: boolean;
  /** What becomes of them. */
  part: string;
  learns: string[];
  /** What this story makes of it instead. */
  how: string;
}

const WAR = 6, WAR_ARC = tokenOf(WAR), FILM = "NS-FILM-RTN";
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const numberOf = (e: WorldEvent) => Number(/ARC-(\d+)/.exec(e.arc)?.[1] ?? 14);

const CAST = new Map<string, Entry[]>();
/** Who an event is about, by the book's own words for it. */
function castOf(e: WorldEvent): Entry[] {
  let who = CAST.get(e.code);
  if (!who) CAST.set(e.code, (who = namedIn(`${e.title}. ${e.gist}`, numberOf(e))));
  return who;
}
/** The sentences of an event that are about them. One that opens with "He" needs the one before it. Empty if it only touches them from afar. */
export function shareOf(e: Entry, x: WorldEvent): string {
  const all = x.gist.match(/[^.!?]+(?:[.!?]+["”']?\s*|$)/g) ?? [x.gist], own = all.map((t) => namedIn(t, numberOf(x)).includes(e));
  if (!own.some(Boolean)) return namedIn(x.title, numberOf(x)).includes(e) ? x.gist : "";
  for (let i = all.length - 1; i > 0; i--) if (own[i] && /^(?:He|She|They|It|His|Her|Their)\b/.test(all[i]!)) own[i - 1] = true;
  return all.filter((_, i) => own[i]).join("").trim();
}
/** Where somebody dies, if the book's date is the day the news of it arrives. */
const FELL: Record<string, string> = { Jiraiya: "7211108" };
const NAMES = new Set([...ENTRIES.flatMap((e) => e.name.toUpperCase().split(" ")).filter((n) => n.length > 1 && !/^(?:FIRST|SECOND)$/.test(n)), ..."B AKATSUKI LEAF SAND SOUND RAIN KAGE HOKAGE KAZEKAGE FOURTH FIFTH RASENGAN TAKA TEAM ONE-TAIL TEN-TAILS".split(" ")]);
/** "THE THIRD DIES" → "the Third dies". */
export const spoken = (fact: string): string => fact.replace(/[\p{L}-]+/gu, (w) => (NAMES.has(w) ? w.toLowerCase().replace(/(?:^|-)\p{L}/gu, (c) => c.toUpperCase()) : w.toLowerCase()));
/** Why an event isn't coming, or what comes in its place. */
function instead(x: WorldEvent, w: World): string {
  if (x.lost) return factsOf(x.arc).find((f) => f.name === x.lost!.fact)?.instead ?? "";
  if (x.record?.cause) return cap(x.record.cause);
  const by = branchAt(w, x.code);
  return by ? `Your story went another way: ${by}` : x.status === "fallen" ? "Your story has an arc of its own in its place" : "";
}

/** A raising that is over again by the time it is told. */
const OVER = /\b(?:gone|sealed|beaten|rest|last)\b/i;
/** Everything still to come for somebody of the databook, in order. `alive`: the campaign has them walking about. */
export function stepsOf(e: Entry, w: World, c: Clock, alive = false): Step[] {
  if (!c.arc) return [];
  const place = w.place?.arc ?? "", events = new Map(w.events.filter((x) => (c.arc === WAR ? x.arc === WAR_ARC : x.arc !== WAR_ARC && (x.arc !== FILM || place === FILM))).map((x) => [x.code, x]));
  const here = Math.max(-Infinity, ...[...events.values()].filter((x) => x.status === "done" || x.status === "now").map((x) => orderOf(x.code)));
  const grave = e.r.find((p) => p.dead), raising = (p?: Part) => !!p?.dead && p !== grave, last = now(e.r, c);
  // Dead since before the story began is dead. Anyone else the campaign has kept has outlived the books.
  const outlived = alive && !!last?.dead && last === grave && grave.from > 1;
  let buried = !!last?.dead && !outlived && (last === grave || OVER.test(last.text)), spared = outlived;

  const due = (p: Part) => p.from > 0 && p.from !== WAR && !!p.text && c.arc !== WAR && !holds(p, c);
  const placed = (p: Part) => (p === grave && FELL[e.name]) || String(p.from);
  const parts = new Map(e.r.filter(due).map((p) => [placed(p), p])), learns = (key: string) => e.j.filter((p) => due(p) && String(p.from) === key).map((p) => p.text);
  const keys = new Set([...parts.keys(), ...e.j.filter(due).map((p) => String(p.from)), ...[...events.values()].filter((x) => castOf(x).includes(e)).map((x) => x.code), ...(outlived ? [placed(grave)] : [])]);
  const out: Step[] = [];
  for (const key of [...keys].sort((a, b) => orderOf(a) - orderOf(b))) {
    const x = events.get(key) ?? null, part = parts.get(key), skills = learns(key), order = orderOf(key), num = key.length > 2 ? Number(key.slice(2, 4)) : Number(key);
    const add = (course: Course, how = "", fatal = part === grave && !!grave) => out.push({ key, order, course, event: x, grave: fatal, part: part?.text ?? (fatal ? grave!.text : ""), learns: skills, how });
    if (outlived && key === placed(grave)) { add("off", "They were still there afterwards", true); continue; }
    // Once they're dead the story only talks about them, until it raises them.
    if (buried && !part && !skills.length) continue;
    const fatal = !!part && part === grave;
    if (!x) {
      if (num < c.arc) continue;
      add(raising(part) && spared ? "off" : "ahead");
    } else if (x.status === "done") {
      if (asWritten(x)) { if (part || skills.length) add("news"); else continue; }
      else if (fatal) add("off", x.record?.cause ? cap(x.record.cause) : "");
      else continue;
    } else if (x.status === "changed" || x.status === "blocked" || x.status === "fallen") {
      if (order < here && !fatal) continue;
      add("off", instead(x, w));
    } else if (raising(part) && spared && !x.bend) add("off", "Only the dead can be raised");
    else if (x.bend) add("bent", cap(x.bend));
    else if (x.doubts.length || x.shaky) add("open", x.doubts[0] ? `It takes this still being so: ${spoken(x.doubts[0].fact)}` : "It rests on something that went another way");
    else add("ahead");
    const course = out.at(-1)!.course;
    if (fatal) { buried = course === "ahead" || course === "news"; spared = course === "off"; }
    else if (part) buried = part.dead && OVER.test(part.text) && course !== "off";
  }
  return out;
}

/* ---------- on somebody's page ---------- */

export interface Slip {
  /** Still sealed: nothing of what it says has been sent. */
  shut: boolean;
  course: Course | null;
  /** Under way now, in how many days by the original pace, or null if nobody can say. */
  when: "now" | number | null;
  /** All a sealed one gives away, and only of people the character knows. */
  hint: string;
  arc: string;
  title: string;
  /** Their share of it in the books. */
  books: string;
  /** What this story makes of it. */
  yours: string;
  becomes: string;
  grave: boolean;
  learns: string[];
}
export interface Fate {
  slips: Slip[];
  /** There is more after these. */
  more: boolean;
  /** What they are after, as far as the ledger says and the character knows. */
  aims: Array<{ text: string; note: string }>;
  /** Things the player has set moving that are about them. Without words while they're a surprise. */
  stirs: Array<{ text: string; days: number | null }>;
  /** Nobody has written anything for them. */
  blank: boolean;
  /** They died here with the books still counting on them. */
  cut: boolean;
}
export type Fates = Record<string, Fate>;
interface Asked { spoilers?: boolean; /** Seals the player has broken, by `sealAt`. */ opened?: ReadonlySet<string>; road?: boolean }

const NEXT = 3, MOST = 10;
const inOrder = (a: Step, b: Step) => a.order - b.order;
const comes = (x: Step) => !!x.event && (x.course === "ahead" || x.course === "bent" || x.course === "open");
const cutShort = (p: Page, last: Part | null) => p.dead && !last?.dead;
/** The turns a page has room for. Sealed, they are the next few (one for a stranger), and one that play has turned aside. */
function pick(steps: Step[], p: Page, last: Part | null, all: boolean): { list: Step[]; more: boolean } {
  const next = steps.filter(comes), room = all || p.tier !== "name" ? NEXT : 1, first = next.slice(0, room);
  if (cutShort(p, last)) return { list: all ? steps.filter((x) => x.course !== "off").slice(0, NEXT).map((x) => ({ ...x, course: "off", how: "" })) : [], more: false };
  if (!all) {
    if (p.dead) return { list: [], more: false };
    const off = steps.filter((x) => x.course === "off" && x.event), torn = off.find((x) => x.grave) ?? off[0];
    return { list: [...(torn ? [torn] : []), ...first].sort(inOrder), more: next.length > room };
  }
  const worth = (x: Step) => (x.grave ? 0 : first.includes(x) ? 1 : x.course !== "ahead" ? 2 : x.part ? 3 : x.learns.length ? 4 : 5);
  const list = [...steps].sort((a, b) => worth(a) - worth(b) || a.order - b.order).slice(0, MOST).sort(inOrder);
  return { list, more: steps.length > list.length };
}
const sealOf = (name: string, x: Step) => `${name}|${x.key}`;
const aliveAt = (p: Page) => p.tier !== "name" && !p.dead;

/** Without its event's days, an arc of play's own is running or the turn waits for something. */
function whenOf(x: Step, w: World): Slip["when"] {
  if (!x.event) return null;
  return x.event.status === "now" ? "now" : w.ahead.find((a) => a.event === x.event)?.days ?? null;
}
function slip(e: Entry, x: Step, w: World, open: boolean, known: boolean): Slip {
  const base = { when: x.course === "off" || x.course === "news" ? null : whenOf(x, w), arc: "", title: "", books: "", yours: "", becomes: "", grave: false, learns: [] };
  if (!open) return { ...base, shut: true, course: x.course === "off" ? "off" : null, hint: x.course === "off" ? "Something that was waiting for them won't come now." : !known ? "" : x.course === "open" ? "Your story has gone its own way, and nobody can say what comes of this one." : x.course === "bent" ? "Something you changed will make this one go differently." : hintOf(x.key) };
  return { ...base, shut: false, course: x.course, hint: "", arc: arcName(x.event?.arc ?? tokenOf(Number(x.key.length > 2 ? x.key.slice(2, 4) : x.key))), title: x.event?.title ?? "", books: x.event ? shareOf(e, x.event) : "", yours: x.how, becomes: x.part, grave: x.grave, learns: x.learns };
}

const ownerOf = (r: LedgerRecord) => r.id.replace(/^Q-|-\d+$/g, "").replace(/-/g, " ");
/** "ACTIVE (find his brother)" keeps what they want in the brackets. "find his brother (heard a name)" has it in front. */
function aimOf(r: LedgerRecord): Fate["aims"][number] {
  const stage = /^(?:active|open|advanced|dormant|new|ongoing|started|in progress)$/i.test(r.state);
  return stage ? { text: cap(r.cause || r.state.toLowerCase()), note: "" } : { text: cap(r.state), note: r.cause && cap(r.cause) };
}

/** What each page of the databook has to say about what is to come. */
export function fatesOf(s: TrackerState, book: Databook, { spoilers = false, opened = new Set(), road = true }: Asked = {}, w: World = worldOf(s)): Fates {
  const h = s.header;
  if (!h) return {};
  const c = clockOf(s, w), goals = (spoilers ? s.records : s.known).filter((r) => r.kind === "undertaking" && r.open), moving = road ? openRipples(s) : [];
  return Object.fromEntries(book.pages.map((p): [string, Fate] => {
    const e = p.listed ? entryOf(p.name) : null, is = (n: string) => samePerson(n, p.name) || (!!e && entryOf(n) === e), last = e && now(e.r, c);
    const { list, more } = e ? pick(stepsOf(e, w, c, aliveAt(p)), p, last, spoilers) : { list: [], more: false };
    const slips = list.map((x) => slip(e!, x, w, spoilers || opened.has(sealOf(p.name, x)), p.tier !== "name"));
    const aims = goals.filter((r) => is(ownerOf(r))).map(aimOf);
    const stirs = moving.filter((r) => (e ? namedIn(r.text, c.arc || 1).includes(e) : r.text.includes(p.name))).map((r) => ({ text: spoilers ? cap(r.text) : "", days: r.due === null || h.day === null ? null : Math.max(0, r.due - h.day) }));
    return [p.name, { slips, more, aims, stirs, blank: !p.dead && p.tier !== "name" && !list.some((x) => x.course !== "off"), cut: cutShort(p, last) && !!e && c.arc > 0 }];
  }));
}
/** What the nth slip on somebody's page is kept under once its seal is broken. */
export function sealAt(s: TrackerState, book: Databook, name: string, n: number, w: World = worldOf(s)): string | null {
  const p = book.pages.find((x) => x.name === name), e = p?.listed ? entryOf(p.name) : null;
  if (!p || !e) return null;
  const c = clockOf(s, w), x = pick(stepsOf(e, w, c, aliveAt(p)), p, now(e.r, c), false).list[n];
  return x ? sealOf(p.name, x) : null;
}

/* ---------- for the narrator ---------- */

const MAX_HERE = 5, MAX_GONE = 3, MAX_TURNS = 3;
/** Replies with somebody before the narrator is asked to give them a road of their own. */
const MATTERS = 3;
const code = (s: TrackerState, name: string): string => {
  const who = shortName(name).normalize("NFD").replace(/\p{M}/gu, "").toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, ""), used = new Set(s.records.map((r) => r.id));
  let n = 1;
  while (used.has(`Q-${who}-${String(n).padStart(2, "0")}`)) n++;
  return `Q-${who}-${String(n).padStart(2, "0")}`;
};

/** Where the people in the scene are headed, and who has no road left to follow. Empty when there is nothing to say. */
export function renderFates(s: TrackerState, w: World = worldOf(s)): string {
  const h = s.header;
  if (!h) return "";
  const c = clockOf(s, w), me = (n: string) => isPlayer(n, h.name), arc = w.place?.arc ?? "";
  const lines = s.records.filter((r) => r.kind === "person" && r.open), dead = (n: string) => lines.find((r) => (r.id === n || samePerson(r.id, n)) && isGone(r.state));
  const seen = new Set<string>(), here: Array<{ name: string; e: Entry | null }> = [];
  for (const n of around(h, partyOf(h.party).names, (s.combat?.fighters ?? []).map((f) => f.name))) {
    const e = entryOf(n), name = e?.name ?? n;
    if (me(n) || me(name) || theirs(n) || (isLabel(n) && !e) || seen.has(name) || dead(name)) continue;
    seen.add(name);
    here.push({ name, e });
  }
  /** What is under way or next is told in the world's own note. */
  const told = new Set([...w.events.filter((x) => x.arc === arc && x.status === "now"), ...(w.ahead[0] ? [w.ahead[0].event] : [])]);
  const at = (x: Step) => {
    const v = x.event!, wait = w.ahead.find((a) => a.event === v)?.days;
    const bits = [v.arc === arc ? "" : arcName(v.arc), v.status === "now" ? "under way" : wait == null ? "" : wait < 1 ? "any time now" : `about ${span(wait)} away`].filter(Boolean).join(", ");
    return `#${v.code} ${v.title}${bits ? ` (${bits})` : ""}`;
  };
  const twist = (x: Step) => (x.course === "bent" ? ` BUT IN THIS STORY: ${x.how}.` : x.course === "open" ? " Play may have undone this: weigh it when its turn comes." : "");
  const rows: string[] = [], bare: string[] = [];
  for (const { name, e } of here.slice(0, MAX_HERE)) {
    const steps = e ? stepsOf(e, w, c, true) : [], next = steps.find(comes), grave = steps.find((x) => x.grave && comes(x) && x !== next), spared = steps.find((x) => x.grave && x.course === "off" && x.event);
    const row = [
      spared ? `The books had them dead by now or soon, at ${at(spared)}. That doesn't happen here.` : "",
      next ? `Next, ${at(next)}${told.has(next.event!) || !shareOf(e!, next.event!) ? "." : `: ${shareOf(e!, next.event!)}`}${next.grave ? ` This is where the books end them (${next.part}).` : ""}${twist(next)}` : "",
      grave ? `The books end them at ${at(grave)}: ${grave.part}.${twist(grave)}` : "",
    ].filter(Boolean).join(" ");
    if (row) rows.push(`- ${name}: ${row}`);
    const met = s.people.find((a) => a.name === name) ?? s.people.find((a) => samePerson(a.name, name)), has = s.records.some((r) => r.kind === "undertaking" && r.open && (samePerson(ownerOf(r), name) || (!!e && entryOf(ownerOf(r)) === e)));
    if ((!next || spared) && !has && (met?.times ?? 0) >= MATTERS) bare.push(`${name} (${code(s, name)})`);
  }
  const missed = lines.filter((r) => isGone(r.state) && !me(r.id)).flatMap((r) => {
    const e = entryOf(r.id);
    if (!e || now(e.r, c)?.dead) return [];
    const steps = stepsOf(e, w, c).filter(comes), soon = steps.filter((x) => x.event!.arc === (arc || steps[0]!.event!.arc) && x.event!.status === "later");
    // Dying where the books have them die leaves no gap.
    if (steps[0]?.grave || !soon.length) return [];
    return [`- ${e.name}${r.day ? ` (${r.day})` : ""}: ${soon.slice(0, MAX_TURNS).map(at).join("; ")}`];
  }).slice(-MAX_GONE);
  if (!rows.length && !bare.length && !missed.length) return "";
  return [
    "[WHERE PEOPLE ARE HEADED — for the narrator only]",
    "The player can't see this note. Nobody in the story knows their own road, so never announce it. Let it colour what they do now: a habit, an errand, a worry, something left unsaid. Nothing here is due before its turn, and what play has established outranks all of it.",
    ...(rows.length ? ["IN THE SCENE:", ...rows] : []),
    ...(bare.length ? [`NO ROAD LEFT IN THE BOOKS: ${bare.join(", ")}. Give each one something they want, what stands in its way and the next step they'll take, move it along whenever time passes, and keep it on the ledger under the code given: ${/\((Q-[^)]+)\)/.exec(bare[0]!)![1]}: ACTIVE (what they want; next step). The player can read that line, so leave out whatever they would keep to themselves.`] : []),
    ...(missed.length ? ["DEAD HERE, WHILE THE BOOKS STILL COUNT ON THEM:", ...missed, "Those can't come as written. Work out what the gap does to everyone else, and say on the ledger how each one went when its turn comes."] : []),
  ].join("\n");
}
