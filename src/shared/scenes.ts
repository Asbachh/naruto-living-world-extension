import data from "../data/scenes.json";
import { shortName } from "./cast";
import type { LedgerRecord, PlayedBeat, TrackerState } from "./types";
import { says, type Scene } from "./witness";
import { arcName, chaptersOf, type World, type WorldEvent } from "./world";

/**
 * The manga, chapter by chapter and scene by scene. The ledger says which
 * scenes ("beats") of the header's chapter are over. `renderScenes` tells the
 * narrator which one is on, and `chapterView` shows the player the ones they were
 * there for.
 */

interface Beat { name: string; place: string; /** Nothing of it happens where the player's character is. */ away: boolean }
export interface Page { chapter: number; /** "12", and "700+3" for Naruto Gaiden. */ label: string; title: string; arcs: string[]; /** Story quests it belongs to, without the #. */ codes: string[]; beats: Beat[]; /** Where somebody new could step in. */ doors: string[]; text: string }

const PAGES = data.pages as Array<[arcs: string, title: string, text: string]>;
const read = new Map<number, Page>();
export const CHAPTERS = PAGES.length;
export function pageOf(chapter: number): Page | null {
  const row = PAGES[chapter - 1], known = read.get(chapter);
  if (known || !row) return known ?? null;
  const [arcs, title, text] = row, label = text.match(/^# SCENE STAGING: CH\. ([\d+]+) — /)![1]!;
  const parts = text.split(/^## /m).slice(1), doors = parts.find((p) => p.startsWith("OPENINGS"))?.split("\n")[1] ?? "", first = doors.match(/^\p{Lu}[\p{L}'’-]*/u)?.[0] ?? "";
  // The list is one sentence. Its first word keeps the capital only if it is a name, and so has one elsewhere too.
  const ways = first && (/^(?:The|An?)$/.test(first) || !new RegExp(`[\\p{Ll},] ${first}(?!\\p{L})`, "u").test(text)) ? first.toLowerCase() + doors.slice(first.length) : doors;
  const page: Page = {
    chapter, label, title, arcs: arcs.split(" "), text, codes: [...text.match(/^EVENT: .*/m)![0].matchAll(/#(7\d{6})/g)].map((m) => m[1]!),
    beats: parts.filter((p) => !p.startsWith("OPENINGS")).map((p) => {
      const [head = "", ...shots] = p.split("\n"), cut = head.indexOf(" — "), lines = shots.filter((x) => x.startsWith("- "));
      return { name: head.slice(0, cut), place: head.slice(cut + 3), away: lines.every((x) => x.startsWith("- OUT OF SIGHT")) };
    }),
    doors: ways.replace(/\.\s*$/, "").split(/;\s+/).filter(Boolean),
  };
  read.set(chapter, page);
  return page;
}
let byCode: Map<string, number[]> | null = null;
/** The chapters a story quest runs through. */
function chaptersWith(code: string): number[] {
  if (!byCode) {
    byCode = new Map();
    for (let c = 1; c <= CHAPTERS; c++) for (const x of pageOf(c)!.codes) byCode.set(x, [...(byCode.get(x) ?? []), c]);
  }
  return byCode.get(code) ?? [];
}

/* ---------- where the story is ---------- */

const arcOf = (s: TrackerState) => s.header?.token.match(/NS-ARC-(\d\d)/)?.[1] ?? "";
const overIn = (s: TrackerState, p: Page) => s.beats.filter((b) => b.chapter === p.chapter);
/** The scene that comes after the last one marked. One before it that nobody marked has gone by. */
const upNext = (s: TrackerState, p: Page) => Math.max(-1, ...overIn(s, p).map((b) => b.beat)) + 1;
const isOver = (s: TrackerState, p: Page) => upNext(s, p) >= p.beats.length;
/** The page of the header's chapter, on the arc it belongs to. If the header names several, the first that isn't over. */
export function pageNow(s: TrackerState): Page | null {
  const at = s.header && chaptersOf(s.header.chapter), arc = arcOf(s), pages: Page[] = [];
  if (at && arc) for (let c = at[0]; c <= Math.min(at[1], CHAPTERS); c++) { const p = pageOf(c); if (p?.arcs.includes(arc)) pages.push(p); }
  return pages.find((p) => !isOver(s, p)) ?? pages.at(-1) ?? null;
}

/* ---------- the ledger's marks ---------- */

const flat = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
/** What follows a scene's name at the start of a text, however it is punctuated. Null if it doesn't start with it. */
function past(text: string, name: string): string | null {
  const want = flat(name);
  let got = "";
  for (let i = 0; i < text.length; i++) {
    got += flat(text[i]!);
    if (got === want) return /[\p{L}\p{N}]/u.test(text[i + 1] ?? "") ? null : text.slice(i + 1).replace(/^[\s:,.?!…–—"'”’-]+/, "").trim();
    if (!want.startsWith(got)) return null;
  }
  return null;
}
interface Hit { page: Page; beat: number; note: string }
function hitIn(s: TrackerState, page: Page, text: string): Hit | null {
  const found = page.beats.flatMap((b, beat) => { const note = past(text, b.name); return note === null ? [] : [{ page, beat, note, size: b.name.length }]; });
  const long = Math.max(0, ...found.map((f) => f.size)), same = found.filter((f) => f.size === long), over = new Set(overIn(s, page).map((b) => b.beat));
  // A few chapters use a name twice: the first that isn't over yet.
  return same.find((f) => !over.has(f.beat)) ?? same.at(-1) ?? null;
}
/** The scenes a quest's ledger line says are over: "One Thousand Years of Death: Naruto lands in the river; Eight Clones: all beaten". */
function hitsIn(s: TrackerState, code: string, cause: string): Hit[] {
  const now = pageNow(s), at = now?.chapter ?? chaptersOf(s.header?.chapter ?? "")?.[0] ?? 0, out: Hit[] = [];
  const pages = [...(now ? [now] : []), ...chaptersWith(code).filter((c) => c !== now?.chapter).sort((a, b) => Math.abs(a - at) - Math.abs(b - at) || a - b).map((c) => pageOf(c)!)];
  for (const part of cause.normalize("NFC").split(/;\s*/)) {
    const text = part.replace(/^(?:(?:the )?(?:beat|scene)s?\b[\s\d]*:?\s*)?["'“‘]?/i, "");
    let hit: Hit | null = null;
    for (const p of pages) if ((hit = hitIn(s, p, text) ?? hitIn(s, p, part))) break;
    if (hit) out.push(hit);
    else if (!out.length) return out;
    else out.at(-1)!.note += `; ${part}`;
  }
  return out;
}
function mark(s: TrackerState, b: PlayedBeat): void {
  const was = s.beats.find((x) => x.chapter === b.chapter && x.beat === b.beat);
  if (was) Object.assign(was, { note: b.note || was.note, seen: was.seen || b.seen, turn: b.turn });
  else s.beats.push(b);
}
/** Keep the scenes a ledger entry marks. True if it tells only of scenes the player's character can't have seen. */
export function markBeats(s: TrackerState, r: LedgerRecord, day: string, scene: Scene | null): boolean {
  if (!/^#7/.test(r.id) || !r.cause) return false;
  const hits = hitsIn(s, r.id.slice(1), r.cause);
  let hidden = hits.length > 0;
  for (const { page, beat, note } of hits) {
    const seen = !scene || (page.beats[beat]!.away ? says(note, scene.name) : scene.quests.has(r.id));
    if (seen || !page.beats[beat]!.away) hidden = false;
    mark(s, { chapter: page.chapter, beat, note, day: Number(day.match(/\d+/)?.[0] ?? NaN) || null, turn: s.turn, seen });
  }
  return hidden;
}

/** For this extension's own saves. */
export const beatLines = (s: TrackerState, safe: (x: string) => string): string[] => s.beats.map((b) => `BEAT ${b.chapter}.${b.beat + 1} | ${b.day ?? "-"} | ${b.seen ? 1 : 0} | ${safe(b.note)}`);
export function readBeat(s: TrackerState, line: string): void {
  const m = line.match(/^BEAT (\d+)\.(\d+) \| (\d+|-) \| ([01]) \| ?(.*)$/);
  if (m && pageOf(Number(m[1]))?.beats[Number(m[2]) - 1]) mark(s, { chapter: Number(m[1]), beat: Number(m[2]) - 1, note: m[5]!, day: m[3] === "-" ? null : Number(m[3]), turn: s.turn, seen: m[4] === "1" });
}
/** The card's own save: "- Manga scene: Chapter 5: Shadow in the Leaves, Eight Clones | One Thousand Years of Death". */
export function readSceneLine(s: TrackerState, save: string): void {
  const m = save.match(/^- Manga scene:[ \t]*\[?(?:Chapter|Ch\.?)[ \t]*(\d+)(?:[ \t]*\+[ \t]*(\d+))?\b([^|\r\n]*)/im), page = m && pageOf(Number(m[1]) + Number(m[2] ?? 0)), over = flat(m?.[3] ?? "");
  page?.beats.forEach((b, beat) => { if (over.includes(flat(b.name))) mark(s, { chapter: page.chapter, beat, note: "", day: null, turn: s.turn, seen: !b.away && page.codes.some((c) => s.quests[`#${c}`]) }); });
}

/* ---------- the player's side ---------- */

export type RowKind =
  | "played"
  /** It can't happen in this story any more. */
  | "gone"
  /** Over, where the character couldn't see. */
  | "away"
  /** Over, and nobody wrote down how. */
  | "passed"
  | "now" | "ahead";
/** One scene. It has a name only if the character was there, or the player asked for spoilers. */
export interface Row { kind: RowKind; name: string; place: string; note: string; day: number | null }
export interface Chapter { chapter: number; label: string; title: string; rows: Row[] }
export interface ChapterView {
  now: (Chapter & { /** Every scene is over. */ over: boolean; /** The story has left the books here. */ off: boolean; /** One of its quests is the character's. */ yours: boolean; /** Null while they are sealed. */ doors: string[] | null }) | null;
  /** Chapters the character has been in, newest first. */
  before: Chapter[];
}
const MAX_BEFORE = 40;
const NEVER = /^(?:never (?:came|comes?|happen(?:s|ed)?)|did(?:n['’]t| not) (?:come|happen)|can(?:['’]t|not) (?:come|happen)|cancell?ed)\b[\s,:;.–—-]*/i;
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const gone = (e: WorldEvent) => e.status === "changed" || e.status === "blocked" || e.status === "fallen";
const eventsOf = (w: World, p: Page) => w.events.filter((e) => p.codes.includes(e.code));
/** None of its quests can go the way the books have it. */
const isOff = (w: World, p: Page) => { const all = eventsOf(w, p); return all.length > 0 && all.every(gone); };
/** Its quests are over or gone, so what is left on the page has nothing to stand on. */
const isClosed = (w: World, p: Page) => { const all = eventsOf(w, p); return all.length > 0 && all.every((e) => gone(e) || e.status === "done"); };
const called = (s: TrackerState, text: string) => text.replaceAll("{{user}}", shortName(s.header?.name ?? "") || "the newcomer");
export const doorSeal = (p: Page) => `doors:${p.chapter}`;

function rowsOf(s: TrackerState, p: Page, spoilers: boolean, running: boolean): Row[] {
  const over = new Map(overIn(s, p).map((b) => [b.beat, b])), next = upNext(s, p);
  return p.beats.map((b, i) => {
    const was = over.get(i), kind: RowKind = was ? (NEVER.test(was.note) ? "gone" : was.seen ? "played" : "away") : i < next || !running ? "passed" : i === next ? "now" : "ahead";
    const open = !!was?.seen || spoilers;
    return { kind, name: open ? b.name : "", place: open ? b.place : "", note: open && was ? cap(was.note.replace(NEVER, "")) : "", day: was?.day ?? null };
  });
}
export function chapterView(s: TrackerState, w: World, { spoilers = false, opened = new Set<string>() as ReadonlySet<string> } = {}): ChapterView {
  const p = w.own ? null : pageNow(s), lived = [...new Set(s.beats.filter((b) => b.seen && b.chapter !== p?.chapter).map((b) => b.chapter))];
  const last = (c: number) => Math.max(...s.beats.filter((b) => b.chapter === c).map((b) => b.turn));
  const before = lived.sort((a, b) => last(b) - last(a) || b - a).slice(0, MAX_BEFORE).map((c) => { const q = pageOf(c)!; return { chapter: c, label: q.label, title: q.title, rows: rowsOf(s, q, spoilers, false).filter((x) => x.kind === "played" || (x.kind === "gone" && x.name)) }; });
  if (!p) return { now: null, before };
  const off = isOff(w, p), over = isOver(s, p) || (!off && isClosed(w, p));
  return { before, now: {
    chapter: p.chapter, label: p.label, title: spoilers || (over && overIn(s, p).some((b) => b.seen)) ? p.title : "", over, off, yours: p.codes.some((c) => s.quests[`#${c}`]),
    rows: off && !spoilers ? rowsOf(s, p, false, false).filter((x) => x.kind === "played" || (x.kind === "gone" && x.name)) : rowsOf(s, p, spoilers, !over && !off),
    doors: over || off ? [] : spoilers || opened.has(doorSeal(p)) ? p.doors.map((d) => called(s, d)) : null,
  } };
}

/* ---------- the narrator's note ---------- */

/** Replies in a chapter without a mark before the note asks about it. */
const QUIET = 4;
const short = (x: string, max = 110) => (x.length > max ? `${x.slice(0, max - 1).trimEnd()}…` : x);
const titled = (p: Page) => `Chapter ${p.label} "${p.title}"`;
const pageText = (s: TrackerState, p: Page) => called(s, `${p.text.replace("\n", `\n${data.how}\n`)}`);
/** The next chapter of the arc that still has something to happen in it. */
function follow(p: Page, arc: string, w: World): Page | null {
  for (let c = p.chapter + 1; c <= CHAPTERS; c++) {
    const q = pageOf(c)!;
    if (q.arcs.includes(arc) && !isClosed(w, q)) return q;
  }
  return null;
}
/** Which scene is on, for the model. `loaded` says whether the prompt already holds a chapter's page; if not, it comes along. */
export function renderScenes(s: TrackerState, w: World, loaded: (page: Page) => boolean): string {
  const p = pageNow(s), h = s.header;
  // An arc of play's own has no pages.
  if (!p || !h || w.own) return "";
  const me = shortName(h.name) || "the player's character", events = eventsOf(w, p), lost = events.filter(gone), marked = overIn(s, p), at = upNext(s, p);
  const name = (e: WorldEvent) => `#${e.code} ${e.title}${e.record?.cause && gone(e) ? ` (${short(e.record.cause)})` : ""}`, next = follow(p, arcOf(s), w);
  const out = [`[MANGA SCENES — ${titled(p)} — for the narrator only]`];
  const onward = next ? `the next header reads Source Window: Chapter ${next.label} ("${next.title}")${next.chapter === p.chapter + 1 ? "" : ", the next one whose quest still stands"}` : `the arc is at its end: that was the last chapter of ${arcName(h.token.match(/NS-ARC-\d\d/)![0])} with anything left in it. Close the arc by the card's own rules before a new token goes on the header`;
  if (isOff(w, p)) return [...out, `THIS CHAPTER WENT ANOTHER WAY: ${lost.map(name).join("; ")}. Don't play its beats; its SCENE STAGING page is good for places and voices only. Once what is in hand has ended, ${onward}.`].join("\n");
  if (at >= p.beats.length || isClosed(w, p)) {
    const last = events.filter((e) => !gone(e) && e.status !== "done" && chaptersWith(e.code).at(-1)! <= p.chapter);
    out.push(`EVERY BEAT IS OVER. Unless something from it is still open on the page, ${onward}${next ? ", and the reply begins where that chapter begins" : ""}.`);
    if (last.length) out.push(`Nothing is left of ${last.map(name).join("; ")}: close it on the ledger line, with how it ended (→ CLOSED, FAILED or DIVERGED).`);
    if (next && !loaded(next)) out.push("The page of that chapter, for this reply:", pageText(s, next));
    return out.join("\n");
  }
  const beat = (i: number) => `${p.beats[i]!.name}${p.beats[i]!.away ? ` (out of ${me}'s sight)` : ""}`, now = p.beats[at]!;
  if (at) out.push(`OVER: ${p.beats.slice(0, at).map((b, i) => { const m = marked.find((x) => x.beat === i); return m ? `${b.name}${m.note ? ` (${short(m.note)})` : ""}` : `${b.name} (not marked)`; }).join("; ")}`);
  out.push(`ON NOW, by the ledger: ${now.name} — ${now.place}${now.away ? ` (out of ${me}'s sight)` : ""}`);
  if (at + 1 < p.beats.length) out.push(`STILL TO COME: ${p.beats.slice(at + 1).map((_, i) => beat(at + 1 + i)).join("; ")}`);
  if (lost.length) out.push(`WENT ANOTHER WAY: ${lost.map(name).join("; ")}. The beats that belong to it don't come: mark them so.`);
  if (!events.some((e) => e.withYou)) out.push(`No quest of this chapter has been on ${me}'s Quests line. If they are in it, it belongs there. If not, its beats go by without them, and reach them only as news.`);
  const quiet = s.turn - Math.max(s.marks.at(-1)?.turn ?? 0, ...marked.map((b) => b.turn)), open = events.filter((e) => !gone(e) && e.status !== "done"), code = (open.find((e) => e.onLine) ?? open[0])?.code ?? p.codes[0];
  out.push(`One beat or less a reply; stop where ${me} could act. The reply in which a beat ends marks it on its ledger line, name first: #${code}: ADVANCED (${now.name}: what came of it). One that can't happen any more: (${now.name}: never came, why). If the story is already past a beat, don't go back to it: mark every one that is over.${quiet >= QUIET ? ` No beat has been marked for ${quiet} replies, so look now whether one has ended.` : ""}`);
  if (!loaded(p)) out.push("The chapter's page:", pageText(s, p));
  return out.join("\n");
}
