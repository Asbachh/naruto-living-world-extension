import { CALLED } from "./cast";
import { part } from "./parse";
import { change } from "./records";
import type { Ripple, RippleEnd, RippleSize, TrackerState } from "./types";
import { plainSeen, type Scene } from "./witness";

/**
 * Ripples: what a change to the story sets moving. The card (V0.5.5 on) keeps
 * the open ones on the Campaign Phase line, each with a number, a size and the
 * Day it arrives, and says on the ledger how each ended:
 *   Ripples: RP-03 wave, Mist hunters ask in Waves for a masked boy, Day 41; RP-04 stir, ...
 *   [LEDGER Day 41] RP-03 open → grown into RP-08 (they found the boat)
 * A model loses count of days and drops things off long lines, so both are kept here.
 */

interface Note { size: RippleSize | ""; text: string; due: number | null }

const FIELDS = ["Branch", "AU Arc", "Ripples", "History"];
const field = (phase: string, label: string) => part(phase, label, FIELDS.filter((f) => f !== label));
/** By hand: a pattern for this would hang on a long run of the same mark. */
const trimEnd = (s: string, marks: string) => { let n = s.length; while (n && marks.includes(s[n - 1]!)) n--; return s.slice(0, n); };
const codeOf = (n: string) => `RP-${n.padStart(2, "0")}`;

/** The arc of its own that the story is in, if it has left the books' one. */
export const auTitle = (phase: string): string => { const t = field(phase, "AU Arc").replace(/^["“[]+|["”\]]+$/g, "").trim(); return /^(?:none|n\/a|-|—)?\.?$/i.test(t) ? "" : t; };
/** What the header calls the change when no written branch fits: "divergent — the snake was seen". */
export const ownBranch = (phase: string): string => field(phase, "Branch").match(/\bdivergent\b[ \t]*(?:[—–:-][ \t]*)?(.*)$/i)?.[1]!.trim() ?? "";
/** A line without its Ripples, which are the narrator's until they arrive. */
export const quiet = (line: string): string => line.replace(/[ \t]*—[ \t]*Ripples[ \t]*:.*?(?=[ \t]—[ \t](?:Branch|AU Arc|History)[ \t]*:|$)/im, "");

function noteOf(raw: string): Note {
  let text = raw.trim();
  const size = /^\(?(stir|wave|flood)\b[\s,:)—–-]*/i.exec(text);
  if (size) text = text.slice(size[0].length);
  // The Day it arrives closes the note. A Day in the middle of it belongs to the story.
  const day = [...text.matchAll(/\bDay (\d{1,6})\b/gi)].at(-1), last = !!day && !trimEnd(text.slice(day.index + day[0].length), " .,;)]");
  if (last) text = trimEnd(trimEnd(text.slice(0, day.index), " ").replace(/\b(?:by|on|around|about|due|before)$/i, ""), " ,;:(—–-");
  return { size: (size?.[1]!.toLowerCase() as RippleSize) ?? "", text: text.trim(), due: last ? Number(day[1]) : null };
}

/** The open ones on a header's Campaign Phase line. */
export function ripplesOn(phase: string): Array<Note & { id: string }> {
  return field(phase, "Ripples").split(/[;·|]\s*(?=RP-?\d)|(?<=\bDay \d{1,6})[,.]?\s+(?=RP-?\d)/i).flatMap((x) => {
    const m = x.trim().match(/^RP-?(\d{1,4})\b\s*(?:\([^()]*\))?[\s:,—–-]*(.*)$/i);
    return m ? [{ id: codeOf(m[1]!), ...noteOf(m[2]!) }] : [];
  });
}

const ENDS: Array<[RegExp, RippleEnd]> = [[/^(?:has )?land(?:s|ed|ing)\b/i, "landed"], [/^(?:has )?(?:gr(?:own|ows|ew)|merge[sd]?|join(?:s|ed)|became|becomes)\b/i, "grown"], [/^(?:has )?(?:fade[sd]?|fading|settled|closed|resolved|ended|done|over|gone)\b/i, "faded"]];
const OPEN = /^(?:still )?(?:open(?:s|ed)?|new|waiting|moved)\b[\s:,—–-]*/i;
export interface RippleChange extends Note { id: string; end: RippleEnd | null; into: string; cause: string }
/** One entry on a ledger line. Null when it isn't about a ripple. */
export function rippleChange(item: string): RippleChange | null {
  const m = item.match(/^RP-?(\d{1,4})\b\s*(?:\(from [^()]*\))?[ :]*(.*)$/i);
  if (!m) return null;
  const id = codeOf(m[1]!), { state, cause } = change(m[2]!), was = m[2]!.split("→").slice(0, -1).join("→").trim();
  const end = ENDS.find(([re]) => re.test(state));
  const into = [...`${state} ${cause}`.matchAll(/\bRP-?(\d{1,4})\b/gi)].map((x) => codeOf(x[1]!)).find((x) => x !== id) ?? "";
  const a = noteOf(was.replace(OPEN, "")), b: Note = end ? { size: "", text: "", due: null } : noteOf(state.replace(OPEN, ""));
  const rest = end ? state.replace(end[0], "").replace(/^[\s,:;—–-]*(?:into\s+)?(?:RP-?\d+)?[\s,:;—–-]*/i, "") : "";
  return { id, size: b.size || a.size, text: b.text || a.text, due: b.due ?? a.due, end: end?.[1] ?? null, into: end?.[1] === "grown" ? into : "", cause: cause || rest };
}

/* ---------- keeping them ---------- */

function put(s: TrackerState, id: string, n: Note): Ripple {
  let r = s.ripples.find((x) => x.id === id);
  if (!r) s.ripples.push(r = { id, size: "", text: "", due: null, end: null, into: "", cause: "", day: s.header?.day ?? null, turn: s.turn, arc: "", listed: -1, late: 0, seen: false });
  const today = s.header?.day ?? null;
  if (n.due !== null && r.due !== null && n.due > r.due && today !== null && today >= r.due) r.late++;
  if (n.size) r.size = n.size;
  if (n.text) r.text = n.text;
  if (n.due !== null) r.due = n.due;
  return r;
}
export function headRipples(s: TrackerState, phase: string, restored: boolean): void {
  // A save resumed in the same chat goes back to what was open then.
  if (restored) s.ripples = [];
  for (const n of ripplesOn(phase)) {
    const old = s.ripples.find((x) => x.id === n.id);
    // An ended one that stays on the line is a leftover. With a new Day it has come back, whatever its number.
    if (old?.end && (n.due === null || n.due === old.due)) { old.listed = s.turn; continue; }
    if (old?.end) Object.assign(old, { end: null, into: "", cause: "", turn: s.turn, seen: false });
    put(s, n.id, n).listed = s.turn;
  }
}
/** Names the character could have run into, or that the story spoke of in this reply. */
function reached(text: string, scene: Scene): boolean {
  if (!plainSeen(text, scene)) return false;
  if (scene.restored) return true;
  // The first word of a sentence is a name only if somebody has it.
  const names = [...text.matchAll(/(?<![\p{L}])\p{Lu}[\p{L}'’-]+/gu)].filter((m) => CALLED.includes(m[0]) || !/(?:^|[.!?] ?)$/.test(text.slice(Math.max(0, m.index - 2), m.index))).map((m) => m[0]);
  return names.some((n) => scene.there(n) || scene.name.split(" ").includes(n) || scene.prose.includes(n));
}
/** Returns whether the character could know of it. */
export function ledgerRipple(s: TrackerState, c: RippleChange, scene: Scene | null): boolean {
  const r = put(s, c.id, c);
  r.turn = s.turn;
  if (!c.end) { r.end = null; return false; }
  Object.assign(r, { end: c.end, into: c.into, cause: c.cause, day: s.header?.day ?? null, arc: s.header?.token ?? "" });
  return (r.seen = !scene || reached(`${r.text}. ${r.cause}`, scene));
}

/* ---------- in this extension's own saves ---------- */

const MAX_KEPT = 30;
/** The ended ones. The open ones are on the header, which the save holds. */
export const rippleLines = (s: TrackerState, safe: (x: string) => string): string[] =>
  s.ripples.filter((r) => r.end).slice(-MAX_KEPT).map((r) => `RIPPLE ${r.id} | ${r.end} | ${r.day ?? "-"} | ${r.size || "-"} | ${r.seen ? "seen" : "-"} | ${r.arc || "-"} | ${r.into || "-"} | ${safe(r.text)} | ${safe(r.cause)}`);
export function readRipple(s: TrackerState, line: string): void {
  const [id = "", end = "", day = "", size = "", seen = "", arc = "", into = "", text = "", cause = ""] = line.replace(/^RIPPLE /, "").split("|").map((x) => x.trim());
  if (!/^RP-\d+$/.test(id) || !/^(?:landed|grown|faded)$/.test(end) || s.ripples.some((r) => r.id === id)) return;
  const said = (x: string) => (x === "-" ? "" : x);
  s.ripples.push({ id, size: said(size) as RippleSize | "", text, due: null, end: end as RippleEnd, into: said(into), cause, day: /^\d+$/.test(day) ? Number(day) : null, turn: s.turn, arc: said(arc), listed: -1, late: 0, seen: seen === "seen" });
}

/* ---------- for the narrator ---------- */

const MAX_OPEN = 5, SIZE = { flood: 0, wave: 1, stir: 2, "": 3 } as const;
const plural = (n: number) => `${n} day${n === 1 ? "" : "s"}`;
export const openRipples = (s: TrackerState): Ripple[] => s.ripples.filter((r) => !r.end).sort((a, b) => (a.due ?? Infinity) - (b.due ?? Infinity) || SIZE[a.size] - SIZE[b.size]);

/** Which are due today, which wait, and which the header has lost. Empty when nothing is moving. */
export function renderRipples(s: TrackerState): string[] {
  const h = s.header, today = h?.day ?? null;
  if (!h) return [];
  const open = openRipples(s), stale = s.ripples.filter((r) => r.end && r.listed === s.headerTurn && r.turn < s.headerTurn);
  if (!open.length && !stale.length) return [];
  const what = (r: Ripple) => `${r.id}${r.size ? ` ${r.size}` : ""}: ${r.text || "no description yet"}`;
  const when = (r: Ripple) => { const n = r.due! - today!; return `Day ${r.due}, ${n === 0 ? "today" : n > 0 ? `in ${plural(n)}` : `${plural(-n)} late`}${r.late ? ", put off already" : ""}`; };
  const dated = open.filter((r) => r.due !== null && today !== null), due = dated.filter((r) => r.due! <= today!), later = dated.filter((r) => r.due! > today!), loose = open.filter((r) => !dated.includes(r));
  const lost = open.filter((r) => r.listed < s.headerTurn && r.turn < s.headerTurn), out = ["RIPPLES (what play has set moving; the open ones belong on the Campaign Phase line):"];
  if (due.length) out.push(`- DUE NOW: ${due.map((r) => `${what(r)} (${when(r)})`).join("; ")}. ${due.length > 1 ? "Take them in this order. Each" : "It"} happens in this reply or the next: in the scene if it can reach the player's character, and if not, as a trace they could notice. Then the ledger says how it ended (${due[0]!.id} open → landed, grown into RP-nn, or faded, with the cause), and it leaves the header.`);
  if (later.length) out.push(`- ON THE WAY, not yet: ${later.map((r) => `${what(r)} (${when(r)})`).join("; ")}`);
  if (loose.length) out.push(`- WITHOUT A DAY: ${loose.map(what).join("; ")}. Give each the Day it arrives.`);
  if (lost.length) out.push(`- STILL OPEN BUT GONE FROM THE HEADER: ${lost.map((r) => r.id).join(", ")}. Put each back, or say on the ledger how it ended.`);
  if (stale.length) out.push(`- OVER, so take off the header: ${stale.map((r) => `${r.id} (${r.end})`).join(", ")}`);
  if (open.length > MAX_OPEN) out.push(`- ${open.length} are open and the header holds ${MAX_OPEN}: finish ${open.reduce((a, b) => (SIZE[b.size] > SIZE[a.size] ? b : a)).id} off-screen, with a result.`);
  return out;
}

/** Those that have just tipped the scales: a flood, or every third wave to come true in one arc. */
export function snowball(s: TrackerState): Ripple[] {
  const arc = s.header?.token ?? "", hit = s.ripples.filter((r) => r.end && r.end !== "faded" && r.arc === arc).sort((a, b) => a.turn - b.turn);
  const fresh = (r?: Ripple) => !!r && s.turn - r.turn < 2;
  const flood = hit.filter((r) => r.size === "flood").at(-1), waves = hit.filter((r) => r.size === "wave");
  if (fresh(flood)) return [flood!];
  return waves.length && waves.length % 3 === 0 && fresh(waves.at(-1)) ? waves.slice(-3) : [];
}

/* ---------- for the page ---------- */

export interface RippleView { size: RippleSize | ""; /** Until it arrives. */ days: number | null; day: number | null; end: RippleEnd | null; /** Empty while it is a surprise. */ text: string; cause: string }
/** What is on its way, without saying what, and what has come of the rest as far as the character could tell. */
export function ripplesKnown(s: TrackerState, spoilers: boolean): { coming: RippleView[]; came: RippleView[]; unseen: number } {
  const today = s.header?.day ?? null, over = s.ripples.filter((r) => r.end), told = over.filter((r) => r.seen || spoilers);
  return {
    coming: openRipples(s).map((r) => ({ size: r.size, days: r.due === null || today === null ? null : Math.max(0, r.due - today), day: null, end: null, text: spoilers ? r.text : "", cause: "" })),
    came: told.map((r) => ({ size: r.size, days: null, day: r.day, end: r.end, text: r.text, cause: r.cause })).reverse().slice(0, 20),
    unseen: over.length - told.length,
  };
}
