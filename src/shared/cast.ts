import { formsOn } from "./forms";
import { findPlace } from "./places";
import { beastNamed, powersOf } from "./powers";
import { isLabel, someone, villageOf } from "./standins";
import { villageIn, type Village } from "./village";
import type { Combatant, LedgerRecord, TrackerState } from "./types";

/**
 * Who is with the player: the squad on the Bond / Party line and the people in
 * the Current Scene. The card's own lines decide; the book below only helps to
 * tell a name from the words around it, and says whose headband someone wears.
 */

/** People in the Characters book by the headband they wear in public. "Full Name|short name" where the short name isn't the first word. Nobody's secret allegiance is here. */
const BOOK: Partial<Record<Village | "none", string>> = {
  leaf: "Naruto Uzumaki, Sasuke Uchiha, Sakura Haruno, Kakashi Hatake, Iruka Umino, Hiruzen Sarutobi, Shikamaru Nara, Ino Yamanaka, Chōji Akimichi, Asuma Sarutobi, Kiba Inuzuka, Shino Aburame, Hinata Hyūga, Kurenai Yūhi, Neji Hyūga, Rock Lee|Lee, Tenten, Might Guy|Guy, Tsunade, Jiraiya, Orochimaru, Shizune, Itachi Uchiha, Kabuto Yakushi, Yoroi Akadō, Misumi Tsurugi, Anko Mitarashi, Ibiki Morino, Hayate Gekkō, Yūgao Uzuki, Genma Shiranui, Raidō Namiashi, Aoba Yamashiro, Izumo Kamizuki, Kotetsu Hagane, Ebisu, Mizuki, Sai, Yamato, Danzō Shimura, Torune Aburame, Fū Yamanaka|Fū Yamanaka, Shikaku Nara, Inoichi Yamanaka, Chōza Akimichi, Hiashi Hyūga, Hizashi Hyūga, Sakumo Hatake, Minato Namikaze, Kushina Uzumaki, Rin Nohara, Obito Uchiha, Shisui Uchiha, Fugaku Uchiha, Dan Katō, Nawaki, Hashirama Senju, Tobirama Senju, Pakkun",
  sand: "Gaara, Temari, Kankurō, Baki, Rasa, Chiyo, Ebizō, Yashamaru, Yūra, Sasori, Third Kazekage",
  mist: "Zabuza Momochi, Haku, Kisame Hoshigaki, Mei Terumī, Ao, Chōjūrō, Suigetsu Hōzuki, Utakata, Yagura Karatachi, Gengetsu Hōzuki, Gōzu, Meizu",
  cloud: "Fourth Raikage, Third Raikage, Killer B, Darui, Samui, Omoi, Karui, Yugito Nii, Motoi",
  stone: "Ōnoki, Kurotsuchi, Akatsuchi, Kitsuchi, Deidara, Han, Rōshi, Mū, Kakkō, Taiseki",
  sound: "Dosu Kinuta, Zaku Abumi, Kin Tsuchi, Jirōbō, Kidōmaru, Sakon, Ukon, Tayuya, Kimimaro Kaguya",
  rain: "Hanzō, Konan, Nagato, Yahiko", grass: "Karin", waterfall: "Kakuzu", hotwater: "Hidan", iron: "Mifune",
  none: "Tazuna, Inari, Tsunami, Gatō, Teuchi, Ayame, Konohamaru Sarutobi, Moegi, Udon, Hanabi Hyūga, Tobi, Zetsu, Madara Uchiha, Mikoto Uchiha, Chiriku, Jūgo, Akamaru, Tonton, Gamabunta, Gamakichi, Katsuyu, Manda, Enma, Sarada Uchiha, Chōchō Akimichi",
};
interface Known { name: string; short: string; village: Village | null }
const PEOPLE: Known[] = Object.entries(BOOK).flatMap(([v, list]) => list.split(", ").map((x) => {
  const [name = "", short] = x.split("|");
  return { name, short: short ?? name.split(" ")[0]!, village: v === "none" ? null : (v as Village) };
}));

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[-\s](?:sensei|san|kun|chan|sama|senpai)\b/g, "").replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ").trim();
/** By whole name, then by short name where nobody has it whole. */
const LISTED = new Map<string, Known>();
for (const of of ["name", "short"] as const) for (const p of PEOPLE) if (!LISTED.has(plain(p[of]))) LISTED.set(plain(p[of]), p);
const inBook = (name: string): Known | null => LISTED.get(plain(name)) ?? null;
/** What to call someone in a small space. "Hired swordsman", "Third Kazekage", "Killer B" and "Son Gokū" don't shorten to their first word. */
export function shortName(name: string): string {
  const known = inBook(name);
  if (known) return /^(?:First|Second|Third|Fourth|Fifth|Killer)$/.test(known.short) ? known.name : known.short;
  return !isLabel(name) && !beastNamed(name) && /^\p{Lu}[\p{L}'’-]* \p{Lu}[\p{L}'’-]*$/u.test(name) ? name.split(" ")[0]! : name;
}
/** The village whose headband they wear in public, for people in the book. */
export const homeOf = (name: string): Village | null => inBook(name)?.village ?? null;
export const isKnown = (name: string): boolean => !!inBook(name);

/** The feel of a bond's words, for its colour. Mixed or unfamiliar words stay plain. */
export type Tone = "warm" | "love" | "wary" | "hostile" | "plain";
const TONES: Array<[Tone, RegExp]> = [
  ["hostile", /\b(?:hat(?:e|es|ed|red)|hostil\w*|enem(?:y|ies)|loath\w*|despis\w*|resent\w*|furious|veng\w*|betray\w*|murderous|contempt\w*)\b/i],
  ["wary", /\b(?:wary|warily|suspicio\w*|suspects?|distrust\w*|mistrust\w*|doubt\w*|guarded|uneasy|afraid|fear\w*|rival\w*|jealous\w*|annoyed|irritated|disappointed|tense|strained)\b/i],
  ["love", /\b(?:lov(?:e|es|ed|ing)|in love|ador(?:e|es|ed|ing)|crush|romantic\w*|devoted|betrothed|married|dating)\b/i],
  ["warm", /\b(?:trust\w*|friend\w*|fond\w*|respect\w*|loyal\w*|grateful|admir\w*|cares?|caring|protective|close|proud|warm\w*|all(?:y|ies)|comrade\w*|likes?|affection\w*|bonded|family)\b/i],
];
export function toneOf(state: string): Tone {
  // "No longer trusts him" isn't trust, and "not hostile" isn't hostility.
  const no = /\b(?:not?|never|no longer|hardly|barely|without|lost|losing|less|\w+n['’]t)\s+(?:(?:a|an|the|his|her|their|any|quite|really|fully|yet|all|of)\s+)*$/i;
  const hits = TONES.flatMap(([tone, re]) => { const m = re.exec(state); return m ? [{ tone, off: no.test(state.slice(0, m.index)) }] : []; });
  const felt = new Set(hits.map((h) => (!h.off ? h.tone : h.tone === "warm" || h.tone === "love" ? "wary" : "plain")));
  if (felt.has("love")) felt.delete("warm");
  if (felt.has("hostile")) felt.delete("wary");
  return felt.size === 1 ? [...felt][0]! : "plain";
}

/** "Naruto" and "Naruto Uzumaki" are one person; "Uchiha" alone is nobody in particular. */
export function samePerson(a: string, b: string): boolean {
  const [x, y] = [plain(a), plain(b)];
  if (!x || !y) return false;
  if (x === y) return true;
  const [few, many] = x.length < y.length ? [x, y] : [y, x], words = many.split(" ");
  const short = inBook(many)?.short;
  return few.split(" ").every((w) => words.includes(w)) && (few.split(" ").includes(words[0]!) || (!!short && plain(short) === few));
}

const NAME = /^(\p{Lu}[\p{L}'’]*(?:-\p{Lu}?[\p{L}]+)*(?: (?:(?:of|no|the) )*\p{Lu}[\p{L}'’]*(?:-\p{L}+)*)*)/u;
const GROUP = /^(?:the )?(?:team|squad|cell|unit|platoon|group|party|division|company)\b/i;
/** "the Third Hokage": somebody, but the header doesn't say who. */
const KAGE = /^(?:the |an? )?(?:\p{L}+ )?(?:ho|kaze|mizu|rai|tsuchi)kage(?!\p{L})/iu;
/** Capitalised words that start a phrase, not a name. */
const NOT_NAME = /^(?:the|a|an|at|in|on|after|before|during|now|then|still|just|both|all|everyone|everybody|nobody|none|no|solo|alone|captain|leader|sensei|j[oō]nin|genin|ch[uū]nin|medic|reserve|anbu|root|day|night|dawn|dusk|noon|rain|snow|fog|mist|training|mission|led|with|you|he|she|they|his|her|their|two|three|four|five|several|academy|hokage|and|or|but|while|as|its?)$/i;
const unquote = (s: string) => s.replace(/[[\]"“”*_]/g, "").replace(/\s+/g, " ").trim();

/** The name a piece of a list opens with, or nothing. `sure` lists are only names, so a single unknown word counts too. */
function leading(piece: string, sure: boolean): { name: string; rest: string } | null {
  const text = unquote(piece).replace(/^(?:with|led by|and|plus|captain|leader|sensei|j[oō]nin|medic)[: ]+/i, "");
  const m = text.match(NAME);
  if (!m || GROUP.test(text)) return null;
  const name = m[1]!.replace(/['’]s?$/, ""), rest = text.slice(m[1]!.length).trim();
  if (NOT_NAME.test(name.split(" ")[0]!) || /['’]s$/.test(m[1]!) || findPlace("world", name) || villageIn(name)) return null;
  if (!inBook(name) && !name.includes(" ") && rest && !sure) return null;
  return { name, rest };
}

/** Squad name and members on the Bond / Party line. */
export function partyOf(text: string): { label: string; names: string[] } {
  const clean = unquote(text), label = clean.match(/(?:^|[,;·(] ?)((?:the )?(?:Team|Squad|Cell|Unit|Platoon|Division) [\p{L}\p{N}-]+)/u)?.[1] ?? "";
  const names = clean.replace(label, " ").split(/[,;·()&/:]|\band\b|\bwith\b|\bled by\b| — /).map((x) => leading(x, true)?.name).filter((x): x is string => !!x);
  return { label, names: names.filter((n, i) => !names.slice(0, i).some((m) => samePerson(m, n))) };
}

/** Every name in the book, whole and short. */
export const CALLED = PEOPLE.flatMap((p) => [p.name, shortName(p.name)]);

interface Seen { name: string; at: number; /** What the scene says they are: "an old ferryman". */ about: string[] }
/** People the Current Scene puts here: its opening list, named or not, then anyone else it names whom the book or the ledger knows. */
function seenIn(scene: string, known: string[]): Seen[] {
  const out: Seen[] = [];
  const add = (name: string, at: number, about: string[] = []) => { if (!out.some((o) => samePerson(o.name, name))) out.push({ name, at, about }); };
  const text = unquote(scene);
  let at = 0, join = "", bare = false;
  for (const piece of text.split(/([;.]|,| and | & | with )/)) {
    if (/^[;.]$/.test(piece)) break;
    if (/^(?:,| and | & | with )$/.test(piece)) join ||= piece;
    else if (piece.trim()) {
      const said = piece.replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim(), hit = leading(said, false), them = hit ? null : someone(said), called = them && /\b(?:named|called) (.+)$/.exec(said);
      const name = called ? leading(called[1]!, true)?.name : null, last = out.at(-1);
      if (hit) add(hit.name, at);
      else if (name) add(name, at, [them!]);
      // "Renji, a ferryman" is one person; "Kakashi Hatake, a ferryman" and "Renji counting his coins, a ferryman" are two.
      else if (them && join === "," && bare && last && !last.about.length && /^(?:an?|the) /i.test(said) && !inBook(last.name) && !isLabel(last.name)) last.about.push(them);
      else if (them) add(them, at, [them]);
      else if (join !== " with " && !GROUP.test(said) && !KAGE.test(said)) break;
      join = "";
      bare = !!hit && !hit.rest;
    }
    at += piece.length;
  }
  const names = [...CALLED, ...known].filter((n) => n.length > 1 && text.includes(n)).sort((a, b) => b.length - a.length);
  for (const n of names) {
    // The "Aoba" in "Mika Aoba" is her family name, not Aoba Yamashiro.
    const inOther = (i: number) => out.some((o) => { const s = text.lastIndexOf(o.name, i); return s >= 0 && i < s + o.name.length && !samePerson(o.name, n); });
    const m = [...text.matchAll(new RegExp(`(?<![\\p{L}-])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}]|['’]s\\b)`, "gu"))].find((x) => !inOther(x.index));
    // "waiting for Sasuke" doesn't put Sasuke here.
    if (m && !/\b(?:for|without|about|missing|absent|toward|towards|from|than|like|where|whether|if|find|until|before)\s+$/i.test(text.slice(0, m.index))) add(n, m.index);
  }
  return out.sort((a, b) => a.at - b.at);
}
export const presentIn = (scene: string, known: string[] = []): string[] => seenIn(scene, known).map((o) => o.name);

/** "he" or "she", if the scene says so right after someone's name and before it gets to anybody else. */
function pronounIn(scene: string, name: string): string[] {
  const text = unquote(scene), i = text.indexOf(name), rest = i < 0 ? "" : text.slice(i + name.length).split(/[;.]|\p{Lu}/u)[0]!;
  return /\b(?:he|she|his|hers?|him|himself|herself)\b/.exec(rest) ?? [];
}

export interface Person {
  name: string;
  /** The story hasn't named them, so `name` is what it calls them: "Old ferryman". */
  unnamed: boolean;
  squad: boolean;
  here: boolean;
  village: Village | null;
  /** Their line in the combat panel. */
  fighter: Combatant | null;
  /** How they feel about the player, and the other way round. */
  toYou: LedgerRecord | null;
  fromYou: LedgerRecord | null;
  others: LedgerRecord[];
  /** Where the ledger last put them, or what it says they're doing. */
  last: LedgerRecord | null;
  knows: LedgerRecord[];
  goals: LedgerRecord[];
  /** What the card says of their body and eyes right now, for the forms in forms.ts. */
  worn: string[];
  /** What the card says of who they are, for the background faces in standins.ts. Empty for people in the book. */
  about: string[];
}
/** `worn` is the player's own. */
export interface Cast { label: string; people: Person[]; worn: string[] }

/** What the scene says of someone in brackets: "Sasuke (Sharingan open)". */
const bracketed = (scene: string, name: string): string[] => [...unquote(scene).matchAll(/(\p{Lu}[\p{L}'’-]*(?: \p{Lu}[\p{L}'’-]*)*) ?\(([^()]*)\)/gu)].filter((m) => samePerson(m[1]!, name)).map((m) => m[2]!);

export function castOf(s: TrackerState): Cast {
  const h = s.header;
  if (!h) return { label: "", people: [], worn: [] };
  const me = (n: string) => samePerson(n, h.name) || /^(?:you|player|\{\{user\}\})$/i.test(n);
  const party = partyOf(h.party), open = [...s.records].reverse().filter((r) => r.open);
  const told = open.flatMap((r) => (r.kind === "person" ? [r.id] : r.kind === "bond" ? [r.id, r.who] : r.kind === "knowledge" ? [r.who] : [])).filter((n) => /^\p{Lu}[\p{L}'’ -]+$/u.test(n) && !GROUP.test(n));
  // A fighter's line outlives neither the fight nor the fighter.
  const fighters = (s.combat?.fighters ?? []).filter((f) => !me(f.name));
  const seen = seenIn(h.scene, [...party.names, ...told]), here = [...seen.map((o) => o.name), ...fighters.map((f) => f.name)];
  const names: string[] = [];
  for (const n of [...party.names, ...here]) {
    if (me(n)) continue;
    const at = names.findIndex((x) => samePerson(x, n));
    if (at < 0) names.push(n);
    else if (n.length > names[at]!.length) names[at] = n; // the fuller name wins
  }
  const is = (a: string) => (b: string) => samePerson(a, b);
  const said = (f: Combatant | null | undefined) => (f ? [...f.tags, ...f.notes] : []);
  const worn = [...formsOn(powersOf(h)), ...h.flags, ...h.statuses.map((x) => `${x.name} ${x.detail}`.trim()), ...said(s.combat?.fighters.find((f) => me(f.name))), ...bracketed(h.scene, h.name)];
  return { label: party.label, worn, people: names.map((name) => {
    const them = is(name), bonds = open.filter((r) => r.kind === "bond"), fighter = fighters.find((f) => them(f.name)) ?? null, last = open.find((r) => r.kind === "person" && them(r.id)) ?? null, unnamed = !inBook(name) && isLabel(name), inBrackets = bracketed(h.scene, name);
    const about = inBook(name) ? [] : [...new Set([...(unnamed ? [name] : pronounIn(h.scene, name)), ...seen.filter((o) => them(o.name)).flatMap((o) => o.about), ...inBrackets, ...(last ? [someone(last.state, true) ?? ""] : [])])].filter(Boolean);
    return {
      name, unnamed, about, squad: party.names.some(them), here: here.some(them), village: homeOf(name) ?? villageOf(about), fighter,
      toYou: bonds.find((r) => them(r.id) && me(r.who)) ?? null, fromYou: bonds.find((r) => me(r.id) && them(r.who)) ?? null,
      others: bonds.filter((r) => (them(r.id) && !me(r.who)) || (them(r.who) && !me(r.id))),
      last, knows: open.filter((r) => r.kind === "knowledge" && !!r.who && them(r.who)),
      goals: open.filter((r) => r.kind === "undertaking" && them(r.id.replace(/^Q-|-\d+$/g, "").replace(/-/g, " "))),
      // The Hundred Seal is a mark on the brow, so it stays after the fight for as long as the ledger's line about them does.
      worn: [...said(fighter), ...inBrackets, ...(last && /hundred|byakug[oō]/i.test(last.state) ? [last.state] : [])],
    };
  }).sort((a, b) => Number(b.squad) - Number(a.squad) || Number(b.here) - Number(a.here)) };
}
