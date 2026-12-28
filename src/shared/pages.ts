import { pastHeader, parseHeader, tidy } from "./parse";
import { arcOfChapter, chaptersOf, placeOf } from "./world";

/**
 * Which of the card's pages the AI gets for one reply, and how much of each.
 * The card picks its pages by trigger words. This goes over that choice just
 * before it is made: people's pages end at the arc the story is in, those of
 * somebody who has left stay out, and a reply that broke its header doesn't
 * cost the next one its lore. Nothing is written back to the lorebook.
 */
export interface Entry {
  readonly id: string; readonly comment: string; readonly content: string;
  readonly disabled: boolean; readonly constant: boolean;
  readonly key: readonly string[]; readonly keysecondary: readonly string[];
  readonly selective: boolean; readonly selective_logic: number;
  readonly use_regex: boolean; readonly case_sensitive: boolean;
  readonly use_probability: boolean; readonly probability: number; readonly cooldown: number;
  readonly delay_until_recursion: boolean; readonly scan_depth: number | null;
}
export interface Said { readonly content: string; readonly is_user: boolean }
export interface Choice {
  disabled: string[]; forced: string[]; mutated: Array<{ id: string; content: string }>;
  /** Characters left out that the host would have sent. */
  spared: number;
}

/* ---------- which part of the story a line is about ---------- */

const LAST = 20, WAR = 15;
/** Names for a stretch of the story, and the arc it begins in. 0 is before the first. The first list is wide: a narrower name in the same label wins over it. */
const WIDE: Array<[RegExp, number]> = [
  [/\bPart (?:II|2|Two)\b/i, 7], [/\bPart (?:I|1|One)\b/i, 1], [/\b(?:Pre-)?Shipp[uū]den\b/i, 7],
  [/\bTimeskip\b/i, 7],
  // Older people have wars of their own, so a bare "war" counts only where the pages use it for the Fourth.
  [/\bFourth (?:Great )?(?:Shinobi )?(?:World )?War\b|\bWar Arc\b|^War(?:'s end)?(?=$|,| & | and after| Climax| Countdown| Prelude| Outbreak)|\(War(?:\)|,| climax| only)/i, WAR],
];
const NARROW: Array<[RegExp, number]> = [
  [/\bLand of Waves\b|\bPrologue\b/i, 1], [/\bCh[uū]nin Exams?\b/i, 2], [/\bKonoha Crush\b|\binvasion of Konoha\b/i, 3], [/\bSearch for Tsunade\b/i, 4], [/\bSasuke (?:Recovery|Retrieval)\b/i, 5],
  [/\bKazekage Rescue\b/i, 7], [/\bTenchi Bridge\b/i, 8], [/\bAkatsuki Suppression\b|\bImmortal Duo\b/i, 9], [/\bItachi Pursuit\b/i, 10], [/\bTale of Jiraiya\b/i, 11], [/\bFated Battle\b/i, 12], [/\bPain(?:'s Assault| Arc| Invasion)\b|\bInvasion of Pain\b/i, 13], [/\bFive Kage Summit\b|^Pre-war(?=$|,| to\b)/i, 14],
  // Plenty of fights have a climax, or a confrontation: these are the war's only beside its name.
  [/\bWar\b.*\bConfrontation\b/i, 16], [/\bWar\b.*\bClimax\b|^Climax\b|\b(?:Climax|Final Battle) & Epilogue\b/i, 17], [/\bBirth of the Ten-Tails\b/i, 18], [/\bKaguya [ŌO]tsutsuki Strikes\b/i, 19],
  [/\bEpilogue\b|\bNaruto Gaiden\b|(?<!Kakashi )\bGaiden\b|\bNew Era\b|\bBoruto\b|\bPost-?war\b|\bAfter the war\b/i, LAST],
];
/** Times before the story, whose names would otherwise be taken for a later one. */
const BEFORE = /\byears? before\b|\bPre-?series\b|\bFlashback\b|\bFounding\b|\bFirst Five Kage Summit\b|\bKakashi Gaiden\b|\b(?:First|Second|Third) (?:Great )?(?:Shinobi )?(?:World )?War\b|\bWarring States\b|\bAncient\b|\bTen-Tails war\b|\bwar against the Ten-Tails\b|\bpost-war to the massacre\b|\bTug-of-War\b|\bPre-?Shipp[uū]den\b/i;

const AFTER_WAR = /\b(?:after the war|post-?war)\b/i;
const find = (list: typeof WIDE, text: string) => list.filter(([re]) => re.test(text)).map(([, arc]) => arc);
const dated = (text: string) => find(WIDE, text).length + find(NARROW, text).length > 0;

/** The arc a label's stretch begins in, or null if it names none. When in doubt, the earlier one. */
export function beginsIn(label: string): number | null {
  const gate = label.match(/\bNS-ARC-(\d\d)\b/) ?? label.match(/^Arcs? (\d{1,2})\b/i);
  if (gate) return Number(gate[1]);
  if (BEFORE.test(label)) return 0;
  // "Part I, before the finals" is Part I. "Before the Gaiden" is the arc that comes first.
  const [when = "", ...until] = label.split(/\bbefore\b/i);
  if (until.length) return dated(when) ? beginsIn(when) : dated(until[0]!) ? Math.max(0, beginsIn(until[0]!)! - 1) : null;
  const wide = find(WIDE, label), narrow = find(NARROW, label);
  // "Recovery & War" begins with the recovery, and nothing says when that was.
  const outer = label.replace(/\([^)]*\)/g, "").trim(), first = outer.split(/\s+(?:&|and)\s+/)[0]!;
  if (first !== outer && !dated(first) && !/\bFinal Battle$/i.test(first) && !dated(label.match(/\(([^)]*)\)/)?.[1] ?? "")) return null;
  if (!narrow.length) return wide.length ? Math.min(...wide) : null;
  // "Shippūden, Pain's Assault" and "Mid Shippūden (Pain's Assault to …)" mean the narrower one; "Shippūden & Epilogue" means both.
  const both = wide.length && /\s(?:&|and|to|through)\s|\//.test(outer);
  return Math.min(...narrow, ...(both ? wide : []));
}

/* ---------- one page ---------- */

/** Pages about a person's whole life, by the card's own titles. */
const LIFE = /^\[(?:DOSSIER [A-Z]|CONDITIONAL ABILITY LAYER|DEEP RECORD|CANON PROGRESSION PATH)\]/;
/** What somebody doesn't know yet is what keeps the AI from giving it away, so these stay whole. */
const WHOLE = /^(?:Sealed Knowledge|KNOWS \/ DOES NOT KNOW|Era Key|DIVERGENCE GATES|SURVIVAL-DIVERGENCE CLAMP)/i;
/** Who somebody is doesn't come by dates, whatever a label there looks like. */
const NATURE = /^(?:Speech Style|Mannerisms|The Three to Five|Full Behavior|Comedy|REGISTER|TRAIT|Trivia)/i;
const MIN_QUOTES = 3;
const CUT = "(Later arcs are left out of this page. None of that has happened yet.)";
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

interface Line { text: string; section: string; indent: number; /** The line it stands under, or -1. */ under: number; label: string; arc: number | null; quote: boolean }
function linesOf(content: string): Line[] {
  let section = "";
  const out: Line[] = [], open: number[] = [];
  for (const text of content.split(/\r?\n/)) {
    const head = text.match(/^#{1,4}[ \t]+(.+)$/), item = text.match(/^([ \t]*)(?:[-*•]|\d+\.)[ \t]+(.*)$/);
    if (head) { section = head[1]!.trim(); open.length = 0; }
    const indent = item ? item[1]!.replace(/\t/g, "  ").length : -1;
    if (item) while (open.length && out[open.at(-1)!]!.indent >= indent) open.pop();
    const label = item?.[2]!.match(/^\*\*([^*]+?):?\*\*/)?.[1] ?? "", cite = item?.[2]!.match(/^\(Vol\. ?\d+, Ch\. ?(\d+)(?:\+(\d+))?\)/);
    const at = cite ? arcOfChapter(Number(cite[1]) + Number(cite[2] ?? 0)) : !label || NATURE.test(section) ? null : beginsIn(label);
    out.push({ text, section, indent, under: item || /^[ \t]+\S/.test(text) ? open.at(-1) ?? -1 : -1, label, arc: /^Key Relationships/i.test(section) && at !== LAST ? null : at, quote: !!cite });
    if (item) open.push(out.length - 1);
  }
  // "After the war" is after the Fourth only where the list has been there: older people had wars too.
  out.forEach((l, i) => { if (AFTER_WAR.test(l.label) && !out.some((o, j) => j < i && o.section === l.section && (o.arc ?? 0) >= WAR && !AFTER_WAR.test(o.label))) l.arc = null; });
  return out;
}

/** Names of a technique as a list's label gives them: "Amaterasu and Kagutsuchi", "Rasengan / Giant Rasengan". */
const partsOf = (label: string) => plain(label.replace(/\([^)]*\)/g, "")).split(/\s*(?:\/|&|,|\band\b)\s*/).map((x) => x.trim()).filter((x) => x.length > 3);

/**
 * The page as it reads in this arc: lines about a later one are gone. Whatever
 * play has already brought up stays, and so does a person's earliest stage, for
 * somebody met before the books bring them in. `spoken` is what the story and
 * the header have said lately.
 */
export function asOf(content: string, arc: number, spoken: string, sealed: readonly string[] = []): string {
  const all = linesOf(content), said = plain(spoken), gone = new Set<number>(), groups = new Map<string, number[]>();
  all.forEach((l, i) => { if (l.arc !== null && !WHOLE.test(l.section)) { const k = `${l.section}|${l.under}|${l.quote}`; groups.set(k, [...(groups.get(k) ?? []), i]); } });
  for (const [, list] of groups) {
    const reached = list.filter((i) => all[i]!.arc! <= arc), byAge = [...list].sort((a, b) => all[a]!.arc! - all[b]!.arc! || a - b);
    const keep = new Set([...reached, ...(all[list[0]!]!.quote ? byAge.slice(0, MIN_QUOTES) : reached.length ? [] : byAge.filter((i) => all[i]!.arc === all[byAge[0]!]!.arc))]);
    for (const i of list) if (!keep.has(i)) gone.add(i);
  }
  // Techniques have no date of their own, but the page's list of what is available when names the great powers.
  const locks = locksOf(all, arc), shut = new Set([...sealed, ...locks.later]);
  if (shut.size) all.forEach((l, i) => {
    if (l.indent < 0 || l.arc !== null || WHOLE.test(l.section)) return;
    const on = plain(l.label || (/^(?:WEAKNESSES|TACTICAL HABITS)/i.test(l.section) ? l.text.split(/[:;.,]/)[0]! : "")), named = powersIn(on);
    if (named.some((p) => shut.has(p)) && !named.some((p) => locks.now.includes(p))) gone.add(i);
  });
  // A power the story has already reached, by whatever road, is no longer to come.
  for (const i of [...gone]) if (!all[i]!.quote && [...partsOf(all[i]!.label).filter((p) => !beginsAnything(p)), ...powersIn(plain(all[i]!.text)).filter((p) => shut.has(p))].some((p) => said.includes(p))) gone.delete(i);
  if (/^CANON END-STATE/im.test(content.replace(/^#+ /gm, "")) && arc < 19 && all.some((l) => /^TIMELINE/i.test(l.section))) all.forEach((l, i) => { if (/^CANON END-STATE/i.test(l.section)) gone.add(i); });
  if (!gone.size) return content;
  all.forEach((l, i) => { if (l.under >= 0 && gone.has(l.under)) gone.add(i); });
  return `${all.filter((_, i) => !gone.has(i)).map((l) => l.text).join("\n").trimEnd()}\n${CUT}`;
}
/** The great powers a page of abilities puts in later arcs only, and those it has for this one. A first stage still to come counts as this one. */
function locksOf(all: Line[], arc: number): { later: string[]; now: string[] } {
  const locks = all.filter((l) => /^ERA-AVAILABILITY LOCKS/i.test(l.section) && l.indent >= 0), to = Math.max(arc, Math.min(...locks.map((l) => l.arc ?? 0)));
  const named = (list: Line[]) => { const text = plain(list.map((l) => l.text).join("\n")); return POWERS.filter((p) => text.includes(p)); };
  const now = named(locks.filter((l) => (l.arc ?? 0) <= to));
  return { later: named(locks.filter((l) => (l.arc ?? 0) > to)).filter((p) => !now.includes(p)), now };
}
/** Powers still to come for somebody, by their page of abilities. */
export const sealedIn = (content: string, arc: number): string[] => locksOf(linesOf(content), arc).later;
/** Powers whose names mean the same on any page. */
const POWERS = ["rasenshuriken", "sage mode", "mangekyo", "susanoo", "amaterasu", "tsukuyomi", "kamui", "kotoamatsukami", "rinnegan", "nine-tails chakra mode", "tailed beast mode", "tailed beast ball", "six paths", "six paths sage mode", "truth-seeking", "amenotejikara", "kirin", "creation rebirth", "strength of a hundred", "eighth gate", "impure world reincarnation", "izanagi", "izanami"];
/** The powers a text names. "Six Paths Sage Mode" isn't Sage Mode, nor the Six Paths. */
const powersIn = (text: string) => { const all = POWERS.filter((p) => text.includes(p)); return all.filter((p) => !all.some((q) => q !== p && q.includes(p))); };
const beginsAnything = (p: string) => [...WIDE, ...NARROW].some(([re]) => re.test(p));

/* ---------- who is still about ---------- */

const PERSON = /^\[(?:DOSSIER [A-Z]|CONDITIONAL ABILITY LAYER|DEEP RECORD|CANON PROGRESSION PATH|BEHAVIOR BANK|BOND KEY|PAIR|PAIR MEMORY|ARC EVOLUTION)\]/;
/** What the host leaves out when it looks for trigger words. */
const unhidden = (s: string) => s.replace(/!--WI_EXCLUDE_START--![\s\S]*?(?:!--WI_EXCLUDE_END--!|$)/g, " ");

const compiled = new Map<string, RegExp | null>();
function pattern(key: string, e: Entry): RegExp | null {
  const flags = e.case_sensitive ? "" : "i", id = `${flags}|${e.use_regex}|${key}`;
  let re = compiled.get(id);
  if (re === undefined) {
    try { re = new RegExp(e.use_regex ? key : key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags); } catch { re = null; }
    compiled.set(id, re);
  }
  return re;
}
/** Whether the page's trigger words are in these messages, by the host's own rules. A key it can't read counts as a yes. */
export function wakes(e: Entry, texts: string[]): boolean {
  const hit = (k: string) => { const re = pattern(k, e); return !re || texts.some((t) => re.test(t)); };
  const keys = e.key.filter(Boolean), more = e.keysecondary.filter(Boolean);
  if (!keys.some(hit)) return false;
  if (!e.selective || !more.length) return true;
  switch (e.selective_logic) {
    case 0: return more.every(hit);
    case 1: return !more.some(hit);
    case 2: return more.some(hit);
    case 3: return !more.every(hit);
    default: return true;
  }
}

/* ---------- a header that broke ---------- */

const TOKEN = /\bNS-(?:ARC-(?:0[1-9]|1\d|20)|SANDBOX|HIST-[1-3]|FILM-RTN)\b/;
/** How the card's own trigger words read it: right after the label and a colon. */
const READS = /LW_CURRENT[ \t]*:[ \t*_`]*NS-(?:ARC-(?:0[1-9]|1\d|20)|SANDBOX|HIST-[1-3]|FILM-RTN)\b/i;
/** The token a header meant: its own if it can be read, or else what its chapter or an older header says. */
export function meant(token: string, chapter: string, older: string): string {
  const own = token.match(TOKEN)?.[0];
  if (own) return own;
  const arc = Number(token.match(/ARC[\s_-]*(\d{1,2})(?!\d)/i)?.[1] ?? 0);
  if (arc >= 1 && arc <= LAST) return `NS-ARC-${String(arc).padStart(2, "0")}`;
  const era = token.match(/HIST[\s_-]*([1-3])(?!\d)/i)?.[1];
  if (era) return `NS-HIST-${era}`;
  if (/SANDBOX/i.test(token)) return "NS-SANDBOX";
  if (/FILM/i.test(token)) return "NS-FILM-RTN";
  // The main road goes past Kakashi's war, so its chapters belong to nothing else.
  const at = chaptersOf(chapter), war = !!at && at[0] >= 239 && at[1] <= 244, chapterOnly = war ? "NS-ARC-06" : placeOf("NS-SANDBOX", chapter)?.arc ?? "", was = older.match(TOKEN)?.[0] ?? "";
  // An older header knows more than a chapter does, for the two that both arcs of a border share and for a campaign off the main road.
  return was && (!chapterOnly || !/^NS-ARC/.test(was) || placeOf(was, chapter)?.lo === placeOf("NS-SANDBOX", chapter)?.lo) ? was : chapterOnly || was;
}

/* ---------- the choice ---------- */

const OOC = /^\s*[[(]?\s*OOC\b/i;
const quiet = (c: Choice) => !c.disabled.length && !c.forced.length && !c.mutated.length;

/** The last header, and the arc token it has or should have had. */
function headed(messages: readonly Said[]) {
  let at = messages.length - 1, head: ReturnType<typeof parseHeader> = null;
  for (; at >= 0; at--) if (!messages[at]!.is_user && (head = parseHeader(messages[at]!.content))) break;
  if (!head) return null;
  let older = "";
  for (let i = at - 1; i >= 0 && !older; i--) if (!messages[i]!.is_user) older = parseHeader(messages[i]!.content)?.token.match(TOKEN)?.[0] ?? "";
  const token = meant(head.token || (head.raw.match(/LW_CURRENT[^\w\r\n]*(.*)$/m)?.[1] ?? ""), head.chapter, older);
  return { at, head, token, broken: !!token && !READS.test(head.raw) };
}
/** A text with this header in it, as if its token had been written right. */
function mend(text: string, raw: string, token: string): string {
  const body = raw.slice(raw.indexOf("\n") + 1, raw.lastIndexOf("\n")), at = text.lastIndexOf(body), line = `LW_CURRENT: ${token}`, old = /^[ \t*_`]*LW_CURRENT.*$/m;
  return `${text.slice(0, at)}${old.test(body) ? body.replace(old, line) : `${body}\n${line}`}${text.slice(at + body.length)}`;
}
/** What the last header's LW_CURRENT should have said. Empty when it was fine. */
export function tokenToFix(messages: readonly Said[]): string {
  const last = headed(messages);
  return last?.broken ? last.token : "";
}

/** Null when there is nothing to change, and in chats without the card's header. `depth` is how far back the host looks where a page doesn't say. */
export function choosePages(entries: readonly Entry[], messages: readonly Said[], depth: number | null = null): Choice | null {
  const last = headed(messages);
  if (!last) return null;
  const { at, head, token, broken } = last, out: Choice = { disabled: [], forced: [], mutated: [], spared: 0 };
  const texts = messages.map((m) => unhidden(m.content)), newest = messages.at(-1)!;
  // What the host would have found, had the last header's token been right.
  const fixed = broken ? texts.map((t, i) => (i === at ? unhidden(mend(tidy(messages[i]!.content), head.raw, token)) : t)) : texts;
  // Everything since the last header: if a reply had none, whoever was there before it still is.
  const now = fixed.slice(at), silent = messages.slice(at + 1).some((m) => !m.is_user) && !(newest.is_user && OOC.test(newest.content));
  const restored = token && (broken || silent) ? [unhidden(broken ? mend(head.raw, head.raw, token) : head.raw), newest.is_user ? texts.at(-1)! : ""] : null;
  const arc = Number(placeOf(token, head.chapter)?.arc.match(/NS-ARC-(\d\d)/)?.[1] ?? 0);
  const spoken = arc ? [head.raw, ...messages.slice(-6).map((m) => pastHeader(m.content))].join("\n") : "";
  const whose = (e: Entry) => e.comment.replace(/^\[[^\]]*\][ \t]*/, "").split(" — ")[0]!.trim();
  const people: Entry[] = [];
  for (const e of entries) {
    if (e.disabled || e.constant) continue;
    const person = PERSON.test(e.comment), deep = e.scan_depth ?? depth, seen = (all: string[]) => wakes(e, deep === null ? all : deep > 0 ? all.slice(-deep) : []);
    const loads = seen(texts), should = broken ? seen(fixed) : loads;
    if (loads && (!should || (person && !wakes(e, now)))) { out.disabled.push(e.id); out.spared += e.content.length; continue; }
    const back = !loads && !!restored && !e.delay_until_recursion && !(e.use_probability && e.probability < 100) && !e.cooldown && (person ? wakes(e, now) : should || wakes(e, restored));
    if (back) out.forced.push(e.id);
    if (person && arc && (loads || back) && LIFE.test(e.comment)) people.push(e);
  }
  // One page of abilities tells what is still to come on all of somebody's pages.
  const sealed = new Map(people.filter((e) => e.comment.startsWith("[CONDITIONAL ABILITY LAYER]")).map((e) => [whose(e), sealedIn(e.content, arc)]));
  for (const e of people) {
    const content = asOf(e.content, arc, spoken, sealed.get(whose(e)));
    if (content !== e.content) { out.mutated.push({ id: e.id, content }); out.spared += e.content.length - content.length; }
  }
  return quiet(out) ? null : out;
}
