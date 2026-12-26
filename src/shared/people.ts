import { homeOf, partyOf, presentIn, samePerson, shortName, toneOf } from "./cast";
import { lookup } from "./catalog";
import { beatenBy, natureOf, type Nature } from "./clash";
import { effectiveStats } from "./conditions";
import { sensesOf, sidesOf, studyOf, theirs, type Trait } from "./foes";
import { jutsuKey } from "./parse";
import { FAMILY_TEXT, PEOPLE_TEXT, TIES_TEXT } from "./people-info";
import { isLabel, someone, villageOf } from "./standins";
import type { Acquaintance, Header, LedgerRecord, Rank, TrackerState } from "./types";
import { bandOf, villageIn, type Village } from "./village";
import { isPlayer } from "./witness";
import { arcName, behind, clockOf, worldOf, type Clock, type Known, type World } from "./world";

/**
 * The databook: a page for everybody the character has met or could have heard
 * of, as things stand at this point of the story. The backend builds it from
 * the whole state, and what the character has no way of knowing is left out
 * here, so it never reaches the window.
 */

/** Something that is true from an arc, or from a story event, on. */
export interface Part { from: number; dead: boolean; text: string }
type Level = "all" | "village" | "friends" | "secret";
interface Skill extends Part { key: string; /** Spellings to look for as they stand, capitals and all. */ words: string[]; level: Level }
export interface Entry { name: string; village: Village | null; clan: string; fame: Part[]; called: Part[]; r: Part[]; w: Part[]; t: Part[]; j: Skill[]; s: Part[]; p: string[] }

const ANY = 0, WAR = 6;
function partOf(text: string): Part {
  const [, from, dead, rest = ""] = /^(?:(\d{1,2}|\d{7})(?:\s+|$))?(†\s*)?(.*)$/s.exec(text.trim())!;
  return { from: from ? Number(from) : 1, dead: !!dead, text: rest };
}
export const parts = (text = "") => text.split(";").map(partOf);
/** Other names the story uses. */
const ALSO: Record<string, string[]> = {
  "Lightning Cutter": ["Lightning Blade", "Raikiri"], "Shadow Imitation Technique": ["Shadow Possession"], "Sand Binding Coffin": ["Sand Coffin"], "Sand Waterfall Funeral": ["Sand Burial"], "Sexy Technique": ["Sexy Jutsu"],
  "Four Legs Technique": ["All Fours"], "Leaf Whirlwind": ["Leaf Hurricane"], "Haku's Secret Technique: Crystal Ice Mirrors": ["Demonic Ice Mirrors", "Ice Mirrors", "Demonic Mirroring Ice Crystals"], "Eight Trigrams Palms Revolving Heaven": ["Revolving Heaven", "Rotation", "Kaiten"],
  "Summoning: Impure World Reincarnation": ["Edo Tensei", "Reanimation Jutsu"], "Flying Thunder God Technique": ["Hiraishin"], "Dead Demon Consuming Seal": ["Reaper Death Seal", "Shiki Fujin"], "Curse Technique: Death Controlling Possessed Blood": ["Death Possession Blood"], "Protecting Eight Trigrams Sixty-Four Palms": ["Protection of the Eight Trigrams"],
  "Fire Release: Great Fireball Technique": ["Fireball Jutsu"], "Summoning Technique": ["Summoning Jutsu"], "Strength of a Hundred Seal": ["Hundred Seal", "Byakugo"], "Creation Rebirth": ["Mitotic Regeneration"], "Multi-Size Technique": ["Expansion Jutsu"], "Extreme Decapitating Airwaves": ["Decapitating Airwaves"],
};
/** A technique of one word needs its capital, and "Transformation" its "Technique", or any clone and any change would count. */
function wordsFor(name: string): string[] {
  const own = name.replace(/^\w+ Release: /, ""), alone = !jutsuKey(own).includes(" ");
  return [...(alone ? [own, ...(/ Technique$/.test(own) ? [own.replace(/Technique$/, "Jutsu")] : [])] : []), ...(ALSO[name] ?? [])];
}
const LETTER = /\p{L}/u;
function says(text: string, word: string): boolean {
  for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + 1)) if (!LETTER.test(text[i - 1] ?? "") && !LETTER.test(text[i + word.length] ?? "")) return true;
  return false;
}
const LEVELS: Record<string, Level> = { "*": "all", "^": "village", "!": "secret" };
function skillOf(text: string): Skill {
  const p = partOf(text), mark = LEVELS[p.text.at(-1) ?? ""], name = mark ? p.text.slice(0, -1) : p.text;
  return { ...p, text: name, level: mark ?? "friends", key: jutsuKey(name.replace(/^\w+ Release: /, "")), words: wordsFor(name) };
}
export const ENTRIES: Entry[] = PEOPLE_TEXT.trim().split(/^# /m).filter(Boolean).map((block) => {
  const [head = "", ...lines] = block.trim().split("\n"), [name = "", village = "", clan = "", fame, called] = head.split("|").map((x) => x.trim());
  const line = (k: string) => lines.find((l) => l.startsWith(`${k} `))?.slice(2) ?? "";
  return { name, village: village === "none" ? null : (village as Village), clan, fame: parts(fame), called: parts(called), r: parts(line("r")), w: parts(line("w")), t: line("t") ? parts(line("t")) : [], s: line("s") ? parts(line("s")) : [],
    j: line("j") ? line("j").split(", ").map(skillOf) : [], p: line("p") ? line("p").split("|").map((x) => x.trim()) : [] };
});

export const holds = (p: Part, c: Clock) => (c.arc === 0 ? false : p.from === ANY ? true : c.arc === WAR ? p.from === WAR : p.from === WAR ? false : p.from > 20 ? c.told(p.from) : c.arc >= p.from);
/** The latest part that holds. Being raised from the dead takes having died, so those parts wait for the first death. */
export function now(list: Part[], c: Clock, alive = false): Part | null {
  let out: Part | null = null, died = false;
  const first = list.find((p) => p.dead);
  for (const p of list) {
    if (!holds(p, c) || (p.dead && (alive || (p !== first && !died)))) continue;
    died ||= p.dead;
    out = p;
  }
  return out;
}

/* ---------- finding people in the story ---------- */

const folded = new Map<string, string>();
/** Long chats say the same names thousands of times. */
function plain(s: string): string {
  let out = folded.get(s);
  if (out === undefined) {
    if (folded.size > 4000) folded.clear();
    folded.set(s, (out = s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[’']s?$/, "").replace(/-(?:sensei|san|kun|chan|sama|senpai)$/, "")));
  }
  return out;
}
/** Words that are names only in the right place, and names that are only a letter or a number. */
const NO_SHORT = /^(?:C|Pain|First|Second|Third|Fourth|Killer|Might)$/;
const FULL = new Map(ENTRIES.map((e) => [plain(e.name), e])), SHORT = new Map<string, Entry>();
for (const e of ENTRIES) for (const n of [shortName(e.name), e.name.split(" ")[0]!]) if (!NO_SHORT.test(n) && !FULL.has(plain(n)) && !SHORT.has(plain(n))) SHORT.set(plain(n), e);
for (const e of ENTRIES) for (const p of e.called) for (const n of p.text.split(", ")) if (/^\p{Lu}\p{L}+ \p{Lu}\p{L}+$/u.test(n) && !FULL.has(plain(n))) FULL.set(plain(n), e);

const found = new Map<string, Entry | null>();
/** Whose page a name opens. "Zabuza's water clone" opens nobody's. */
export function entryOf(name: string): Entry | null {
  if (!found.has(name)) {
    if (found.size > 500) found.clear();
    found.set(name, FULL.get(plain(name)) ?? (theirs(name) ? null : SHORT.get(plain(name)) ?? ENTRIES.find((e) => e.name !== "C" && samePerson(e.name, name)) ?? null));
  }
  return found.get(name)!;
}

const RUN = /\p{Lu}[\p{L}’'-]*(?: \p{Lu}[\p{L}’'-]*)*/gu;
const STYLED = /^(?:Lord|Lady|Master|Captain|Granny|Old|Uncle|Aunt|Big|Little|Miss|Mister|Mr|Mrs|Sir|Sensei|Professor|Chief|General|The|And|But|Then|When|While|If|As|Only|Even|Still|Now|So|For|With|Without|Behind|Beside|Before|After|Because|Like|Until|Did|Does|Is|Was|Has|Had|Can|Could|Would|Will|Should|Where|What|Why|How|Who|Hey|Oi|Ah|Oh|No|Yes|Not|Just|Maybe|Perhaps|At|In|On|To|From|By|Of|That|This)$/;
/** People of the databook a piece of prose names. */
export function namedIn(text: string, arc: number): Entry[] {
  const out = new Set<Entry>();
  for (const m of text.matchAll(RUN)) {
    const words = m[0].split(" "), opens = !/[\p{L}\p{N},;:—–-]["“”'‘’]?\s*$/u.test(text.slice(Math.max(0, m.index - 4), m.index));
    for (let i = 0; i < words.length; i++) {
      const pair = words[i + 1] ? FULL.get(plain(`${words[i]} ${words[i + 1]}`)) : undefined;
      if (pair) { out.add(pair); i++; continue; }
      const w = words[i]!, last = i === words.length - 1;
      // "Pain" is a word before he is a man, and even then it opens sentences.
      if (/^Pain(?:[’']s)?$/.test(w)) { if (arc >= 11 && arc !== WAR && !(opens && i === 0)) out.add(FULL.get("pain")!); continue; }
      const one = w.length > 1 ? FULL.get(plain(w)) ?? SHORT.get(plain(w)) : undefined;
      // "Rin Takahashi" isn't Rin Nohara, and "Mika Aoba" isn't Aoba Yamashiro.
      if (one && (last || /[’']s?$/.test(w)) && (i === 0 || STYLED.test(words[i - 1]!) || /[’']s?$/.test(words[i - 1]!))) out.add(one);
    }
  }
  return [...out];
}

const MAX_PEOPLE = 200;
/** Remember who was in a reply, who else it names, and what it says they can do. */
/** Who is in the scene. The squad is only taken to be there when the scene names nobody. */
function around(h: Header, party: string[], fighters: string[]): string[] {
  const named = presentIn(h.scene, party).filter((n) => !isPlayer(n, h.name));
  return [...(named.length ? named : party), ...fighters];
}

export function meet(s: TrackerState, h: Header, prose: string): void {
  const me = (n: string) => isPlayer(n, h.name), arc = Number(/ARC-(\d+)/.exec(h.token)?.[1] ?? 0), party = partyOf(h.party).names;
  const fighters = (s.combat?.fighters ?? []).map((f) => f.name).filter((n) => !theirs(n)), foes = s.combat ? sidesOf(s.combat, h).foes.map((f) => f.name) : [];
  const find = (name: string) => s.people.find((a) => a.name === name) ?? s.people.find((a) => samePerson(a.name, name));
  const know = (name: string): Acquaintance => {
    let a = find(name);
    if (!a) s.people.push((a = { name, times: 0, calm: 0, squad: 0, first: null, last: null, turn: 0, place: "", token: "", chapter: "", arts: {} }));
    if (name.length > a.name.length && !entryOf(a.name)) a.name = name;
    return a;
  };
  const here = new Set<Acquaintance>();
  for (const name of around(h, party, fighters)) {
    if (me(name) || (isLabel(name) && !entryOf(name))) continue;
    const a = know(entryOf(name)?.name ?? name);
    if (here.has(a)) continue;
    here.add(a);
    if (!a.times) a.first = h.day;
    a.times++;
    if (!foes.some((f) => samePerson(f, name))) a.calm++;
    if (party.some((p) => samePerson(p, name))) a.squad++;
    Object.assign(a, { last: h.day, turn: s.turn, place: h.place.at(-1) ?? h.transit, token: h.token, chapter: h.chapter });
  }
  for (const par of prose.split(/\n+/)) {
    const people = namedIn(par, arc);
    if (!people.length) continue;
    const words = ` ${jutsuKey(par)} `;
    for (const e of people) {
      if (me(e.name)) continue;
      const a = know(e.name);
      for (const k of e.j) if (a.arts[k.text] !== "saw" && (k.words.some((x) => says(par, x)) || (k.key.includes(" ") && words.includes(` ${k.key} `)))) a.arts[k.text] = here.has(a) ? "saw" : "heard";
    }
  }
  if (s.people.length > MAX_PEOPLE) s.people = [...s.people].sort((a, b) => b.times - a.times || b.turn - a.turn).slice(0, MAX_PEOPLE);
}

/* ---------- a save's line ---------- */

const MAX_SAVED = 40;
/** "MET Kakashi Hatake 1-12 x34/30/34: Chidori, ~Kamui; ...", for a new chat to go on from. Days nobody printed are "?". */
export function metLine(s: TrackerState): string[] {
  const list = s.people.filter((a) => a.times).sort((a, b) => b.times - a.times).slice(0, MAX_SAVED).map((a) => {
    const arts = Object.entries(a.arts).slice(0, 8).map(([n, how]) => (how === "heard" ? `~${n}` : n)).join(", ");
    return `${a.name} ${a.first ?? "?"}-${a.last ?? "?"} x${a.times}/${a.calm}/${a.squad}${arts ? `: ${arts}` : ""}`;
  });
  return list.length ? [`MET ${list.join("; ")}`] : [];
}
export function readMet(s: TrackerState, line: string): void {
  for (const item of line.replace(/^MET /, "").split("; ")) {
    const m = /^(.{1,80}?) (\d+|\?)-(\d+|\?) x(\d+)\/(\d+)\/(\d+)(?:: (.*))?$/.exec(item);
    if (!m || s.people.some((a) => a.name === m[1] && a.times > Number(m[4]))) continue;
    const day = (x: string) => (x === "?" ? null : Number(x)), h = s.header;
    s.people = [...s.people.filter((a) => a.name !== m[1]), {
      name: m[1]!, first: day(m[2]!), last: day(m[3]!), times: Number(m[4]), calm: Number(m[5]), squad: Number(m[6]), turn: s.turn, place: "", token: h?.token ?? "", chapter: h?.chapter ?? "",
      arts: Object.fromEntries((m[7] ?? "").split(", ").filter(Boolean).map((n) => (n[0] === "~" ? [n.slice(1), "heard"] : [n, "saw"]))),
    }];
  }
}

/* ---------- the book ---------- */

export interface PageJutsu {
  name: string;
  rank: Rank | null;
  nature: string;
  kind: string;
  beatenBy: Nature | null;
  /** How the character knows of it. "hidden" shows only for players who asked to see everything. */
  how: "saw" | "heard" | "known" | "hidden";
}
export interface Page {
  name: string;
  /** In the published databooks, rather than somebody this campaign made up. */
  listed: boolean;
  /** Here now, met before, or known by name alone. */
  tier: "here" | "met" | "name";
  squad: boolean;
  village: Village | null;
  /** The headband they wear in public. */
  band: Village | null;
  called: string;
  clan: string;
  team: string;
  rank: string;
  dead: boolean;
  /** What people say of them. */
  say: string;
  /** Only for players who asked to see everything. */
  secret: string;
  met: Pick<Acquaintance, "first" | "last" | "times" | "place"> | null;
  toYou: LedgerRecord | null;
  fromYou: LedgerRecord | null;
  others: LedgerRecord[];
  last: LedgerRecord | null;
  jutsu: PageJutsu[];
  /** They can do more than the character has seen. */
  more: boolean;
  traits: Trait[] | null;
  exact: boolean;
  habits: string[];
  weak: string[];
  /** Teams, family and teachers, of the people who have a page. */
  ties: Array<{ name: string; what: string }>;
  /** News and talk about them. */
  heard: Array<{ day: number | null; text: string }>;
  small: Array<[string, string]>;
  /** There's more of `small` to learn by spending time with them. */
  shy: boolean;
  /** What the books have in store for them. Only for players who asked for spoilers. */
  later: Array<{ arc: string; text: string }>;
}
export interface Databook { pages: Page[]; village: Village | null }

/** Rank, nature and kind of the ones the technique catalogue doesn't list. */
const EXTRA: Record<string, [Rank | null, string, string]> = {
  "Big Ball Rasengan": ["A", "", "Ninjutsu"], "Tailed Beast Mode": [null, "", "Tailed beast"], Sharingan: [null, "", "Dōjutsu"], Byakugan: [null, "", "Dōjutsu"], Rinnegan: [null, "", "Dōjutsu"], Kusanagi: [null, "", "Kenjutsu"], "Eight Gates": [null, "", "Taijutsu"], "Bashōsen": [null, "", "Tool"],
  "Chakra Enhanced Strength": [null, "", "Taijutsu"], "White Light Chakra Sabre": [null, "", "Kenjutsu"], "Super Beast Imitating Drawing": ["B", "", "Ninjutsu"], "Shrimp Tie Technique": [null, "", "Ninjutsu"], "Mind Body Disturbance Technique": [null, "", "Ninjutsu"], "Venom Insects": [null, "", "Ninjutsu"],
  "Soap Bubble Ninjutsu": [null, "", "Ninjutsu"], "Resonating Echo Speaker": [null, "", "Ninjutsu"], "Paper Person of God Technique": [null, "", "Ninjutsu"], "Tongue Tooth Sticky Acid": [null, "", "Ninjutsu"], Telekinesis: [null, "", "Dōjutsu"],
};
/** Whether a technique in the book has more to show than its name. */
export const isDescribed = (name: string) => !!lookup(name) || name in EXTRA || /^(?:\w+ Release|Summoning)\b/.test(name);
function describe(name: string, how: PageJutsu["how"], given?: { rank: Rank | null; nature: Nature | null }): PageJutsu {
  const e = lookup(name), [rank, nature, kind] = e ? [e.rank, e.nature, e.kind] : EXTRA[name] ?? [given?.rank ?? null, given?.nature ? `${given.nature} Release` : /^(\w+ Release)\b/.exec(name)?.[1] ?? "", /^Summoning:/.test(name) ? "Summoning" : "Ninjutsu"];
  const n = natureOf(nature);
  return { name, rank, nature, kind: kind.split(",")[0]!.replace(/ \(.*/, ""), beatenBy: n && beatenBy(n), how };
}

export interface Tie { a: string; b: string; ab: string; ba: string; from: number }
/** "A is B's father": `ab` is what A is to B. */
export const TIES: Tie[] = [];
{
  const WOMEN = new Set(["Kushina Uzumaki", "Mikoto Uchiha", "Hinata Hyūga", "Sakura Haruno", "Karui", "Hanabi Hyūga", "Temari", "Ino Yamanaka", "Ayame", "Tsunami", "Kurotsuchi", "Kaguya Ōtsutsuki", "Sarada Uchiha", "Chōchō Akimichi"]);
  const she = (n: string) => WOMEN.has(n);
  const cut = (l: string): [string, number] => { const [text = "", at] = l.split(" @"); return [text, at ? Number(at) : ANY]; };
  for (const l of FAMILY_TEXT.trim().split("\n")) {
    const [text, from] = cut(l), [up = "", down = ""] = text.split(" > "), parents = up.split(" + "), kids = down.split(", ");
    if (parents[1]) TIES.push({ a: parents[0]!, b: parents[1], ab: "husband", ba: "wife", from });
    for (const p of parents) for (const k of kids) TIES.push({ a: p, b: k, ab: she(p) ? "mother" : "father", ba: she(k) ? "daughter" : "son", from });
    kids.forEach((k, i) => kids.slice(i + 1).forEach((o) => TIES.push({ a: k, b: o, ab: she(k) ? "sister" : "brother", ba: she(o) ? "sister" : "brother", from })));
  }
  for (const l of TIES_TEXT.trim().split("\n")) {
    const [text, from] = cut(l), [pair = "", what = ""] = text.split(": "), [a = "", b = ""] = pair.split(" > "), [ab = "", ba = ""] = what.split(" / ");
    TIES.push({ a, b, ab, ba, from });
  }
}

const GONE = /\b(?:dead|died|killed|slain|deceased|executed)\b/i, NOT_GONE = /\b(?:not|never|nearly|almost|believed|presumed|thought|left for)\s+(?:be\s+)?(?:dead|died|killed|slain|deceased|executed)\b/i;
/** Replies spent side by side before each of these comes up. A warm bond halves it. */
const SMALL: Array<[number, number, string]> = [[2, 4, "Likes"], [4, 8, "Pastime"], [0, 12, "Birthday"], [3, 16, "Dislikes"], [1, 24, "Blood type"]];
/** Beside someone this long, people know what each other can do. */
const COMRADES = 6;
const NOBODY: Entry = { name: "", village: null, clan: "", fame: [], called: [], r: [], w: [], t: [], j: [], s: [], p: [] };

export function databookOf(s: TrackerState, known: Pick<Known, "events">, { sheets = false, spoilers = false }: { sheets?: boolean; spoilers?: boolean } = {}, w: World = worldOf(s)): Databook {
  const h = s.header;
  if (!h) return { pages: [], village: null };
  const clock = clockOf(s, w), home = bandOf(h)?.village ?? villageIn(h.identity), me = (n: string) => isPlayer(n, h.name), senses = sensesOf(s, effectiveStats(h).Int);
  const open = [...s.known].reverse().filter((r) => r.open), party = partyOf(h.party).names, fighters = (s.combat?.fighters ?? []).map((f) => f.name);
  const here = around(h, party, fighters);
  /** Rows by name, then the people this campaign made up. */
  const ledger = [...new Set(open.flatMap((r) => (r.kind === "person" ? [r.id] : r.kind === "bond" ? [r.id, r.who] : [])))].filter((n) => !me(n) && /^\p{Lu}/u.test(n) && !isLabel(n) && !theirs(n));
  const met = new Map<string, Acquaintance>();
  const list: Array<{ e: Entry | null; name: string }> = [];
  const put = (e: Entry | null, name: string) => { if (!me(name) && !list.some((x) => (e ? x.e === e : samePerson(x.name, name)))) list.push({ e, name }); };
  for (const a of s.people) {
    let e = entryOf(a.name);
    // Someone met who shares only a first name with a person long dead is somebody else.
    if (e && a.times && a.name !== e.name && e.r[0]?.dead && now(e.r, clock)?.dead) e = null;
    met.set(e?.name ?? a.name, a);
    if (e || a.times) put(e, e?.name ?? a.name);
  }
  for (const n of ledger) { const e = entryOf(n); put(e, e?.name ?? n); }
  for (const e of ENTRIES) { const f = now(e.fame, clock)?.text; if (f === "*" || (f === "^" && home && home === e.village)) put(e, e.name); }

  const teamOf = (e: Entry) => now(e.t, clock)?.text ?? "";
  const teams = new Map<string, Entry[]>();
  for (const e of ENTRIES) { const t = teamOf(e); if (t) teams.set(t, [...(teams.get(t) ?? []), e]); }
  const talk = known.events.map((x) => ({ x, who: namedIn(`${x.title} ${x.text}`, clock.arc) }));

  const pages = list.flatMap(({ e, name }): Page[] => {
    const a = met.get(name) ?? null, is = (n: string) => samePerson(n, name) || (!!e && entryOf(n) === e), row = e ?? NOBODY;
    const bonds = open.filter((r) => r.kind === "bond"), last = open.find((r) => r.kind === "person" && is(r.id)) ?? null, isHere = here.some(is);
    const toYou = bonds.find((r) => is(r.id) && me(r.who)) ?? null, fromYou = bonds.find((r) => me(r.id) && is(r.who)) ?? null;
    const tier: Page["tier"] = isHere ? "here" : a?.times || toYou || fromYou ? "met" : "name";
    // The books bury some people the campaign has kept alive.
    const grave = row.r.find((p) => p.dead), risen = row.r.filter((p) => p.dead && p !== grave), then = a?.times && grave && behind(grave.from, a.token, a.chapter);
    const alive = !!then && !risen.some((p) => holds(p, clock)) && grave.from !== 1;
    const rank = now(row.r, clock, alive), say = now(row.w, clock)?.text ?? "";
    if (tier === "name" && !rank?.text && !say) return [];
    const lost = !!last && GONE.test(last.state) && !NOT_GONE.test(last.state), squad = party.some(is), warm = /^(?:warm|love)$/.test(toneOf(toYou?.state ?? ""));
    const comrade = squad || (a?.squad ?? 0) >= COMRADES || (warm && (a?.calm ?? 0) >= COMRADES), arts = a?.arts ?? {};

    const jutsu: PageJutsu[] = [];
    let more = false;
    for (const k of row.j) {
      const how = arts[k.text] ?? (!holds(k, clock) ? null : k.level === "all" || (k.level === "village" && !!home && home === row.village) || (comrade && k.level !== "secret") ? "known" : sheets ? "hidden" : "");
      if (how) jutsu.push(describe(k.text, how));
      else if (how === "") more = true;
    }
    const study = studyOf(s, name, senses, sheets && !!e, comrade ? Math.floor((a?.calm ?? 0) / 4) : 0);
    for (const u of study.used) {
      const there = jutsu.find((j) => j.name === u.name || jutsuKey(j.name) === jutsuKey(u.name));
      if (there) there.how = "saw";
      else jutsu.push(describe(u.name, "saw", u));
    }
    const order = "SABCDE", sure = (j: PageJutsu) => (j.how === "hidden" ? 1 : 0);
    jutsu.sort((x, y) => sure(x) - sure(y) || order.indexOf(x.rank ?? "E") - order.indexOf(y.rank ?? "E"));

    const calm = (a?.calm ?? 0) * (warm ? 2 : 1), bits = SMALL.filter(([i]) => row.p[i]);
    const team = e && !rank?.dead ? teamOf(e) : "";
    const ties = [
      ...(team ? (teams.get(team) ?? []).filter((o) => o !== e).map((o) => ({ name: o.name, what: team })) : []),
      ...(clock.arc ? TIES : []).flatMap((t) => (t.a !== name && t.b !== name) || !(t.from === ANY || holds({ from: t.from, dead: false, text: "" }, clock)) ? [] : [t.a === name ? { name: t.b, what: t.ba } : { name: t.a, what: t.ab }]),
    ].filter((t) => list.some((o) => o.name === t.name));
    const about = last ? someone(last.state, true) : null;
    return [{
      name, listed: !!e, tier, squad, village: row.village ?? homeOf(name) ?? (about ? villageOf([about]) : null), band: homeOf(name) ?? (about ? villageOf([about]) : null),
      called: now(row.called, clock)?.text ?? "", clan: row.clan, team, rank: lost && !rank?.dead ? "Dead" : rank?.text ?? "", dead: lost || (!!rank?.dead && !isHere), say: alive && now(row.w, clock)?.from === grave?.from ? "" : say,
      secret: sheets ? now(row.s, clock)?.text ?? "" : "",
      met: a?.times ? { first: a.first, last: a.last, times: a.times, place: a.place } : null, toYou, fromYou, others: bonds.filter((r) => (is(r.id) && !me(r.who)) || (is(r.who) && !me(r.id))).slice(0, 4), last,
      jutsu, more: more && tier !== "name", traits: study.traits, exact: study.exact, habits: study.habits, weak: study.weak,
      ties: [...new Set(ties.map((t) => t.name))].map((n) => ({ name: n, what: [...new Set(ties.filter((t) => t.name === n).map((t) => t.what))].join(", ") })),
      heard: talk.filter(({ x, who }) => (e ? who.includes(e) : `${x.title} ${x.text}`.includes(name))).slice(0, 6).map(({ x }) => ({ day: x.day, text: x.text || x.title })),
      small: bits.filter(([, n]) => sheets || calm >= n).map(([i, , label]) => [label, row.p[i]!]), shy: tier !== "name" && !sheets && bits.some(([, n]) => calm < n),
      later: spoilers && e && clock.arc && clock.arc !== WAR ? laterOf(row, clock) : [],
    }];
  });
  return { pages, village: home };
}

/** Ranks and techniques still to come, by arc. */
function laterOf(e: Entry, c: Clock): Page["later"] {
  const ahead = (p: Part) => p.from !== ANY && p.from !== WAR && !holds(p, c) && p.text;
  const arc = (from: number) => arcName(`NS-ARC-${String(from > 20 ? Math.floor(from / 1000) % 100 : from).padStart(2, "0")}`), num = (from: number) => (from > 20 ? Math.floor(from / 1000) % 100 : from);
  const all = [...e.r.filter(ahead).map((p) => ({ at: num(p.from), from: p.from, text: p.text, learns: false })), ...e.j.filter(ahead).map((p) => ({ at: num(p.from), from: p.from, text: p.text, learns: true }))];
  const rows: Array<{ arc: string; text: string; learns: string[] }> = [];
  for (const x of all.filter((x) => x.at >= c.arc).sort((a, b) => a.at - b.at)) {
    const at = arc(x.from), row = rows.find((r) => r.arc === at) ?? rows[rows.push({ arc: at, text: "", learns: [] }) - 1]!;
    if (x.learns) row.learns.push(x.text); else row.text += `${row.text && ". "}${x.text}`;
  }
  return rows.map((r) => ({ arc: r.arc, text: [r.text, r.learns.length ? `Learns ${r.learns.join(", ").replace(/, ([^,]*)$/, " and $1")}` : ""].filter(Boolean).join(". ") }));
}
