import { villageIn, type Village } from "./village";

/**
 * People the story hasn't named, such as "an old ferryman", and which background
 * face suits someone nobody has a picture of. Only what the card says of them
 * counts: a face never shows a village, a trade or an age the text doesn't give.
 */

const PERSON = "(?:(?:wo)?m[ae]n|boys?|girls?|child(?:ren)?|kids?|toddlers?|bab(?:y|ies)|elders?|lad(?:y|ies)|lords?|nobles?|figures?|strangers?|persons?|people|someone|villagers?|civilians?|townsfolk|locals?|guests?|customers?|patrons?|clients?|"
  + "guards?|gatekeepers?|sentr(?:y|ies)|soldiers?|warriors?|fighters?|captains?|leaders?|officers?|bodyguards?|scouts?|lookouts?|messengers?|couriers?|proctors?|examiners?|instructors?|teachers?|students?|pupils?|apprentices?|recruits?|"
  + "shinobi|kunoichi|ninjas?|(?:\\p{L}+-)?nins?|genins?|ch[uū]nins?|j[oō]nins?|anbu|samurai|r[oō]nin|mercenar(?:y|ies)|bandits?|thugs?|thie(?:f|ves)|robbers?|pirates?|smugglers?|assassins?|prisoners?|hostages?|"
  + "medics?|nurses?|doctors?|healers?|patients?|monks?|nuns?|priests?|priestess(?:es)?|merchants?|traders?|pedd?lers?|vendors?|sellers?|shopkeepers?|storekeepers?|innkeepers?|barkeeps?|bartenders?|keepers?|owners?|cooks?|chefs?|waiters?|waitress(?:es)?|maids?|servants?|attendants?|stewards?|clerks?|secretar(?:y|ies)|receptionists?|librarians?|assistants?|officials?|headm[ae]n|"
  + "workers?|labou?rers?|miners?|builders?|carpenters?|smiths?|blacksmiths?|farmers?|fishers?|sailors?|drivers?|porters?|travell?ers?|pilgrims?|wanderers?|beggars?|refugees?|orphans?|widows?|musicians?|performers?|dancers?|artists?|painters?|hunters?|artisans?|tailors?|members?|agents?|operatives?|survivors?|"
  + "mothers?|fathers?|parents?|sons?|daughters?|brothers?|sisters?|twins?|wi(?:fe|ves)|husbands?|grand(?:mothers?|fathers?|sons?|daughters?)|grann(?:y|ies)|aunts?|uncles?|\\p{Ll}{3,}(?:wo)?m[ae]n)";
const IS_PERSON = new RegExp(`^${PERSON}$`, "iu");
const FEW = "(?:one|two|three|four|five|six|seven|eight|nine|ten|\\d+|several|some|a few) of the|two|three|four|five|six|seven|eight|nine|ten|\\d+|several|some|a few|a pair of|a couple of|a group of|a dozen";
const PLACES = "Leaf|Sand|Mist|Cloud|Stone|Rain|Sound|Grass|Waterfall|Star|Snow|Moon";
/** "Sand guards at the gate" and "Mist swordsman": a crowd and a village's own need no "the". */
const CROWD = new RegExp(`^(?:(?:${PLACES}) |(?=\\p{L}+(?:s|men|children|people|folk)(?!\\p{L})))${PERSON}(?![\\p{L}'’-])`, "iu");
const OPENS = new RegExp(`^(${FEW}|an?|the|one|another|this|that)\\s+`, "iu");
/** A phrase that gets this far without a person in it is about something else: "the body of a guard". */
const LINKS = /^(?:of|at|in|on|to|by|for|from|near|behind|beside|under|over|who|whose|that|which|is|are|was|were|has|have|and|or|with|without|the|an?|his|her|their|its|dead|body)$/i;
const GONE = /^(?:(?:is|are|was|were|has|have|had|lies?|lying|been|already|now|just|all) )*(?:gone|left|leaves?|leaving|dead|died|dies|killed|slain|fled|flees?|fleeing|depart(?:s|ed)?|vanish(?:es|ed)?|absent|missing|buried)\b/i;

/** "an old ferryman at the pier" is an "Old ferryman"; "two Sand guards" stay two. Nothing for people with names, things and the dead. */
export function someone(phrase: string, bare = false): string | null {
  const text = phrase.trim(), open = OPENS.exec(text);
  if (!open && !bare && !CROWD.test(text)) return null;
  const words = text.slice(open?.[0].length ?? 0).split(/\s+/), clean = (w: string) => w.replace(/[^\p{L}\p{N}'’-]/gu, "");
  let end = -1;
  for (let i = 0; i < Math.min(words.length, 7); i++) {
    const w = clean(words[i]!);
    if (IS_PERSON.test(w)) { end = i; if (w !== words[i]) break; continue; }
    if (end >= 0 || LINKS.test(w) || !w || i > 4) break;
  }
  if (end < 0 || GONE.test(words.slice(end + 1).join(" "))) return null;
  const count = open && new RegExp(`^(?:${FEW})$`, "i").test(open[1]!) ? `${open[1]} ` : "";
  return (count + words.slice(0, end + 1).map(clean).join(" ")).replace(/^./u, (c) => c.toUpperCase());
}
/** A label made by `someone`, or one the combat panel gave: "Hired swordsman", "Bandit 2", "Hunter with senbon". "Elder Chiyo" has a name. */
export const isLabel = (name: string): boolean => { const who = someone(name, true); return !!who && /^(?:\s+(?:#?\d+|\p{Lu}|\p{Ll}.*))?$/u.test(name.slice(who.length)); };
/** The same in the middle of a sentence: "the old ferryman", "the Sand guards", "one of the bandits". */
export const inText = (label: string): string => `${/ of the |^(?:several|some) /i.test(label) ? "" : "the "}${new RegExp(`^(?:${PLACES}|Anbu|Hy[uū]+ga|Uchiha)(?!\\p{L})|^\\p{Lu}\\S* \\p{Lu}\\S*$`, "u").test(label) && !new RegExp(`^(?:${FEW}) `, "i").test(label) ? label : label.replace(/^./u, (c) => c.toLowerCase())}`;

const NIN = "(?:\\p{L}+-)?nins?|ninjas?|shinobi|kunoichi|genins?|ch[uū]nins?|j[oō]nins?";
/** Work a village gives its ninja. In the show, those who do it in the background are nearly all men. */
const WATCH = "guards?|gatekeepers?|sentr(?:y|ies)|lookouts?|scouts?|soldiers?|captains?|commanders?|officers?|swordsm[ae]n|warriors?|patrol(?:m[ae]n)?|watchm[ae]n|hunters?|trackers?";
const SERVES = new RegExp(`\\b(?:(${PLACES})|(?:Hy[uū]+ga|Uchiha|Inuzuka|Aburame|Akimichi|Nara|Yamanaka))(?=(?: [\\p{L}-]+){0,2}? (?:${NIN}|anbu|${WATCH}|medics?|messengers?|agents?|spy|spies|operatives?|assassins?|proctors?|examiners?|instructors?|recruits?)(?!\\p{L}))`, "giu");
const ROGUE = /\b(?:missing|rogue|ex|former)[- ]?(?:nin|ninja|shinobi)\b|\bnuke-?nin\b|\b(?:renegade|deserter)s?\b/i;
/** The village a description gives someone. A missing-nin wears nobody's plate whole. */
export function villageOf(about: string[]): Village | null {
  const text = about.join("; ");
  if (ROGUE.test(text)) return null;
  const serves = [...text.matchAll(SERVES)].find((m) => /^\p{Lu}/u.test(m[0])); // "a stone guard" may be a statue
  return villageIn(text) ?? (serves ? ((serves[1]?.toLowerCase() ?? "leaf") as Village) : null); // the clans above are all Leaf
}

/** The words a background picture's file name may use, and what the card has to say for each. */
const ROLES: Array<[tag: string, says: RegExp]> = [
  ["anbu", /\banbu\b/i], ["medic", /\b(?:medic(?:al)?s?|nurses?|healers?)\b/i], ["doctor", /\b(?:doctors?|physicians?|scientists?|researchers?)\b/i],
  ["samurai", /\bsamurai\b/i], ["monk", /\b(?:monks?|priests?|abbot)\b/i], ["nun", /\b(?:nuns?|priestess(?:es)?|matron)\b/i],
  ["noble", /\b(?:nobles?|noble(?:wo)?m[ae]n|lords?|daimy[oō]|courtiers?|princess|prince|aristocrats?)(?!\p{L})/iu], ["official", /\b(?:officials?|bodyguards?|secretar(?:y|ies)|clerks?|stewards?|headm[ae]n)\b/i],
  ["cook", /\b(?:cooks?|chefs?|ramen)\b/i], ["miner", /\bminers?\b/i],
  ["thug", /\b(?:thugs?|bandits?|thie(?:f|ves)|robbers?|pirates?|smugglers?|mercenar(?:y|ies)|gangsters?|r[oō]nin|hired (?:swords?m[ae]n|swords?|blades?)|assassins?|criminals?)(?!\p{L})/iu],
  ["worker", /\b(?:workers?|labou?rers?|builders?|carpenters?|(?:black)?smiths?|farmers?|fisherm[ae]n|ferrym[ae]n|sailors?|porters?|drivers?)\b/i],
  ["merchant", /\b(?:merchants?|traders?|pedd?lers?|vendors?|sellers?|(?:shop|store|inn)keepers?|shop owners?)\b/i],
  ["traveller", /\b(?:travell?ers?|pilgrims?|wanderers?|wandering|hooded|cloaked|masked|strangers?|figures?)\b/i],
  ["hyuga", /\bhy[uū]+ga(?!\p{L})/iu], ["inuzuka", /\binuzuka\b/i],
];
/** Fine on anybody, so a picture with one of these isn't kept for people who need it. */
const LOOSE = ["worker", "merchant", "traveller"];
const NINJA = new RegExp(`(?<!\\p{L})(?:${NIN}|hy[uū]+ga|inuzuka)(?!\\p{L})`, "iu");
const WOMAN = /\b(?:\p{L}*wom[ae]n|lad(?:y|ies)|girls?|kunoichi|nuns?|priestess(?:es)?|wi(?:fe|ves)|widows?|(?:grand)?(?:mothers?|daughters?)|sisters?|aunts?|grann(?:y|ies)|waitress(?:es)?|maids?|matron|princess|female|she|hers?|herself)\b/iu;
const MAN = /\b(?:\p{L}*m[ae]n|boys?|lords?|monks?|priests?|husbands?|(?:grand)?(?:fathers?|sons?)|brothers?|uncles?|waiters?|prince|male|he|him|his|himself)\b/iu;
const CHILD = /\b(?:boys?|girls?|child(?:ren)?|kids?|toddlers?|bab(?:y|ies)|orphans?|urchins?|pupils?|students?|genins?)\b/i;
const OLD = /\b(?:old|elderly|aged|ancient|elders?|grand(?:mother|father)|granny|white-haired|wizened|wrinkled)\b/i;

export const STANDINS = "Stand-ins/";
const hash = (s: string) => { let h = 0x811c9dc5; for (const c of s.normalize("NFC").toLowerCase()) h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193) >>> 0; return h; };

/**
 * The background face for someone, out of `keys` such as "Stand-ins/old man worker 0571", or null when none is honest:
 * a ninja whose village has no face, or a ninja of no known village, stays in shadow. The same person keeps the same face,
 * unless somebody else in the scene already has it (`taken`). Named people get a man's or a woman's face only if the card says which they are.
 */
export function standIn(name: string, about: string[], unnamed: boolean, keys: string[], taken: ReadonlySet<string> = new Set()): string | null {
  const text = about.join("; "), village = villageOf(about), rogue = ROGUE.test(text), child = CHILD.test(text), old = !child && OLD.test(text.replace(/\bold(?:er)? (?:friend|comrade|rival|enemy|teammate)s?\b/gi, ""));
  const roles = ROLES.filter(([, says]) => says.test(text)).map(([tag]) => tag);
  if (rogue && !roles.includes("thug")) roles.push("thug");
  const sex = WOMAN.test(text) ? "woman" : MAN.test(text) || (unnamed && !village && new RegExp(`\\b(?:${WATCH})\\b`, "i").test(text)) ? "man" : "", ninja = !rogue && NINJA.test(text);
  if (ninja && !village && !roles.some((r) => r === "anbu" || r === "medic")) return null;
  let best: string[] = [], top = -Infinity;
  for (const key of keys) {
    if (!key.startsWith(STANDINS)) continue;
    const tags = key.slice(STANDINS.length).toLowerCase().split(/[\s,]+/).filter((t) => t && !/^\d+$/.test(t)), has = (t: string) => tags.includes(t);
    const young = has("boy") || has("girl"), its = has("woman") || has("girl") ? "woman" : has("man") || has("boy") ? "man" : "";
    if (young !== child || (has("old") && !old) || (sex && its && its !== sex) || (!sex && its && !unnamed)) continue;
    const extra = tags.filter((t) => !["old", "man", "woman", "boy", "girl", "person", "ninja"].includes(t)), where = extra.filter((t) => !ROLES.some(([r]) => r === t));
    if (where.some((t) => t !== village) || (has("ninja") && !village) || extra.some((t) => !where.includes(t) && !roles.includes(t) && !LOOSE.includes(t))) continue;
    // A village's own face, or none: a plain one would hide the headband the card gives them.
    if (village && !where.length && !has("anbu")) continue;
    const score = extra.reduce((n, t) => n + (where.includes(t) ? 8 : roles.includes(t) ? 4 : its ? -2 : 0), 0) + (has("old") ? 5 : 0) + (sex && its ? 3 : 0);
    if (score > top) [best, top] = [[key], score];
    else if (score === top) best.push(key);
  }
  if (!best.length) return null;
  best.sort();
  const at = hash(name) % best.length;
  return [...best.slice(at), ...best.slice(0, at)].find((k) => !taken.has(k)) ?? best[at]!;
}
