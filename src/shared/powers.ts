import type { Header, Pool } from "./types";

/**
 * Eyes, beasts and forms, read from the latest header only. The card prints a
 * bloodline's stage on Identity and a form's gauge on Vitals while it is active,
 * so nothing here is guessed from a clan name or from the story.
 */
export type EyeKind = "sharingan" | "mangekyo" | "eternal" | "byakugan" | "rinnegan" | "tenseigan" | "rinnesharingan" | "ketsuryugan" | "sixpaths" | "toad" | "snake" | "mix" | "own";
export interface Eye {
  kind: EyeKind;
  /** 0 when the header gives no number. */
  tomoe: number;
  side: "left" | "right" | null;
  transplant: boolean;
  /** The eye as the header prints it. An original eye is named and drawn from this. */
  name: string;
  about: string;
  /** The eyes blended into this one, in the header's order. Only on a "mix". */
  mix?: EyeKind[];
}
export interface Beast {
  /** 1 to 10, more for an original beast, or 0 when the header doesn't say. */
  tails: number;
  /** Set only for a beast that isn't one of canon's ten. */
  name: string;
  /** Null while the beast is quiet: the card prints its pool only when it's in use. */
  pool: Pool | null;
  /** Only half its chakra is sealed in this host. */
  half: boolean;
  cloak: boolean;
  /** The stage the host is in now: chakra shroud, dark flesh and bone, chakra mode, or the whole beast. The Ten-Tails' host has only two: "feral" while the beast has control, "sage" once the host does. */
  form: "" | "shroud" | "flesh" | "mode" | "beast" | "feral" | "sage";
  /** Tails showing on the cloak, when the header gives a number. */
  out: number;
  /** Kurama lends its chakra freely: the full chakra mode, with the coat. */
  linked: boolean;
}
export interface Powers {
  eyes: Eye[];
  sight: Pool | null;
  beast: Beast | null;
  gates: number;
  /** `max` is 0 when the header shows the mode without its gauge. */
  sage: { now: number; max: number; kind: "toad" | "snake" | "slug" | "sixpaths" | "" } | null;
  seal: { level: number; name: "Heaven" | "Earth" | "" } | null;
  /** Chakra modes worn now that are neither a beast's nor a sage's, by the name the header gives. */
  modes: string[];
}

export const PER_TAIL = 10_000;
const NUMBERS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const count = (s: string | undefined) => (!s ? 0 : /^\d/.test(s) ? Number(s) : Math.max(0, NUMBERS.indexOf(s.toLowerCase())));
const NUM = "(10|[1-9]|one|two|three|four|five|six|seven|eight|nine|ten)";
const TAILS = new RegExp(`\\b${NUM}[ -]?tail(?:s|ed)?\\b(?! (?:attack|orphan))`, "i");
const BEASTS = [/shukaku|\bichibi\b/i, /matatabi|\bnibi\b/i, /isobu|\bsanbi\b/i, /son gok[uū]|\by?onbi\b/i, /koku[oō](?!\p{L})|\bgobi\b/iu, /saiken|\brokubi\b/i, /ch[oō]mei|\b(?:shichi|nana)bi\b/i, /gy[uū]ki\b|\bhachibi\b/i, /kurama\b(?! clan)|\bky(?:uu|[uū])bi\b/i, /\bj(?:uu|[uū])bi\b|\bshinju\b|\bgod tree\b/i];
const beastIn = (s: string) => BEASTS.findIndex((re) => re.test(s)) + 1 || count(s.match(TAILS)?.[1]);
/** Other words for canon's beasts: "Nine-Tailed Demon Fox" is Kurama, a "Three-Tailed Wolf" is somebody's own. */
const KIN = ["tanuki|raccoon|dog|sand|spirit", "cat|ghost|monster", "turtle|tortoise|crab|giant", "monkey|ape|gorilla", "horse|dolphin", "slug", "beetle|rhinoceros|horned|bug|insect", "ox|bull|octopus|giant", "fox|demon", "god|tree|divine|primordial"];
const PLAIN = "the|a|an|of|and|tail(?:s|ed)?|beast|bij[uū]+|chakra|half|yin|yang|sealed|full|partial|konoha\\w*|suna\\w*|kiri\\w*|kumo\\w*|iwa\\w*|taki\\w*|village|hidden|leaf|sand|mist|cloud|stone|waterfall|land|fire|wind|water|lightning|earth";
/** How many tails the beast by this name has: "Chōmei" and "the Seven-Tails" 7, but "Yakumo Kurama", who has a family name, 0. */
export function beastNamed(name: string): number {
  const n = beastIn(name);
  const left = n ? name.replace(BEASTS[n - 1]!, " ").replace(TAILS, " ").replace(new RegExp(`\\b(?:${KIN[n - 1]}|${PLAIN})\\b`, "gi"), " ") : "";
  return n && !/\p{L}/u.test(left) ? n : 0;
}
/** Not the beast's: jutsu such as Lava Release Chakra Mode, the Raikage's lightning, the Akatsuki's coat, a cloak lent by another host. */
export const NOT_BEAST = /\b(?:release|butterfly|reincarnation eye|y[oō]u?ton|katon) chakra mode\b|lightning|raikage|raiton|tenseigan|akatsuki|red cloud|lion|susanoo|\b(?:lent|loaned|borrowed|shared|given)\b/i;
/** The stage is known or gone, not worn: "chakra mode mastered", "cloak faded". */
export const NOT_NOW = /^\s*(?:no|not|without)\b|\b(?:not yet|never|locked|unlock\w*|train\w*|learn\w*|stud\w*|master\w*|available|ready|exhaust\w*|cooldown|recover\w*|ended|spent|after-?(?:effects?|math)|faded|gone|dormant|sealed)\b|\bover$/i;
const FORMS: Array<["beast" | "mode" | "flesh" | "shroud", RegExp]> = [
  ["beast", /\b(?:tailed[ -]beast|bij[uū]+|full[ -]beast) (?:mode|form)\b|\bbij[uū]+ka\b|\bfull(?:y)? (?:tailed[ -]beast |beast )?transform(?:ed|ation)\b/i],
  ["mode", /\b(?:chakra|kurama|link(?:ed)?|ky(?:uu|[uū])bi) mode\b|\bkcm ?[12]?\b/i],
  ["flesh", /\bversion (?:2|two|ii)\b|\bv2\b|\bdark(?: red)? (?:chakra )?(?:cloak|shroud)\b|\bskelet(?:al|on) (?:fox|frame|cloak|shroud)\b/i],
  ["shroud", /\bversion (?:1|one|i)\b|\bv1\b|\b(?:cloak|shroud)/i],
];
/** "Full Nine-Tails Chakra Mode" is the card's name for the mode with the fox's consent; the first one is taken from it by force. */
const LINKED = /\bfull\b|\b(?:kurama|link(?:ed)?) mode\b|\bkcm ?2\b|\b(?:version|v) ?(?:2|two|ii)\b|\bco-?operat\w*|\byin\b/i;
/** The stage worn now, and the words that say so. */
function formIn(said: Array<{ name: string; all: string }>): { form: Beast["form"]; words: string } {
  for (const [form, re] of FORMS) {
    const hit = said.find((x) => re.test(x.all) && !NOT_BEAST.test(x.all) && !NOT_NOW.test(x.name));
    if (hit) return { form, words: hit.all };
  }
  return { form: "", words: "" };
}
/** The Ten-Tails' host without control of it: "uncontrolled", "losing control", "mindless". On its own, or said of the form itself. */
const LOST = "(?:uncontrolled|out of control|los(?:s|t|ing|es) (?:of )?control|not (?:yet )?(?:in|under) control|unstable|mindless|berserk|rampag\\w*|feral|incomplete|unmastered)";
const FERAL = new RegExp(`^\\W*${LOST}\\W*$|\\b${LOST}\\b.*?\\b(?:ten[ -]tail\\w*|j(?:uu|[uū])bi|jinch[uū]riki|six paths|sage|host|form|mode|state|transformation)\\b|\\b(?:ten[ -]tail\\w*|j(?:uu|[uū])bi|jinch[uū]riki|six paths|sage|host|form|mode|state|transformation)\\b.*?\\b${LOST}\\b`, "i");
const TEN = /^\W*(?:(?:un)?controlled |unstable |mastered |perfect )?(?:ten[ -]tail(?:s|ed)?['’]?s?|j(?:uu|[uū])bi) (?:beast )?(?:jinch[uū]riki )?(?:mode|state|form|transformation|(?:six paths )?sage(?: mode)?)\b/i;
const RULED = /\b(?:(?:ten[ -]tail(?:s|ed)?|j(?:uu|[uū])bi)['’]?s? )?jinch[uū]riki (?:mode|state|form|transformation)\b|\bsix paths (?:sage |senjutsu |chakra )?(?:mode|state|form)\b|\bsage mode\b|\b(?:controlled|(?:in|under) (?:full |complete |your )?control)\b.*\b(?:ten[ -]tail\w*|j(?:uu|[uū])bi|beast|form|state)\b|\b(?:ten[ -]tail\w*|j(?:uu|[uū])bi|beast|form|state)\b.*\b(?:controlled|(?:in|under) (?:full |complete |your )?control)\b/i;
/** The name of an original beast, or "" when the header names a canon one or none at all. */
function ownBeast(host: string): string {
  const said = host.match(/(?:jinch[uū]riki|host|vessel)\s*(?:of|to|for|:|\()\s*(?:the\s+)?([^()]+)/i)?.[1]?.replace(/[,;.].*$/, "").trim() ?? "";
  if (!said || NOT_YET.test(said) || BEASTS.some((re) => re.test(host))) return "";
  const n = count(host.match(TAILS)?.[1]);
  const left = said.replace(new RegExp(`\\b${NUM}\\b|\\b(?:${PLAIN}${n ? `|${KIN[n - 1]}` : ""})\\b`, "gi"), " ").replace(/[^\p{L}]+/gu, " ").trim();
  return left.length > 1 && /^\p{Lu}|\s\p{Lu}/u.test(said) ? said.slice(0, 48) : "";
}

/** Longer names first: each match is cut out before the next is tried, so "Rinne Sharingan" isn't also a Sharingan. */
const EYES: Array<[RegExp, EyeKind]> = [
  [/six paths (?:sage |senjutsu )?(?:mode |chakra mode )?eyes?|six paths sage(?: mode)?|\bsosp\b(?: eyes?)?|cross(?:-shaped)? pupils?/i, "sixpaths"], [/(?:toad|frog)(?: sage)? (?:mode )?eyes?/i, "toad"], [/snake(?: sage)? (?:mode )?eyes?/i, "snake"],
  [/rinne[ -]?shar[ia]n?gan/i, "rinnesharingan"], [/ketsury[uū]+gan/i, "ketsuryugan"], [/rinne(?:gan)?\b/i, "rinnegan"], [/tenseigan/i, "tenseigan"],
  [/eternal mangeky[oō](?:u)?(?: shar[ia]n?gan)?/i, "eternal"], [/mangeky[oō](?:u)?(?: shar[ia]n?gan)?/i, "mangekyo"], [/sharingan|sharigan/i, "sharingan"], [/byakugan/i, "byakugan"],
];
function kindsIn(text: string): EyeKind[] {
  const found: Array<[number, EyeKind]> = [];
  for (const [re, kind] of EYES) {
    const at = text.search(re);
    if (at < 0) continue;
    found.push([at, kind]);
    text = text.replace(re, (m) => " ".repeat(m.length));
  }
  return found.sort((x, y) => x[0] - y[0]).map(([, k]) => k);
}
const FUSED = /hybrid|fus(?:ed|ion)|merg(?:ed|er)|blend|mix(?:ed)?\b|combin/i;
const NOT_YET = /\b(?:no|not|never|without|dormant|latent|unawakened|asleep|lost)\b|[ -]less\b/i;

/** An eye the card has no stages for: "Kokugan stage 2", "Blood Moon Eyes (left)", "Shion's prophetic eyes". */
const OWN = /\p{L}{2,}gan\b|\beyes?\b|\bd(?:[oō]|ou)jutsu\b/iu;
const NOT_EYE = /\b(?:organ|began|slogan|pagan|hooligan|mind['’]s eye|(?:left|right|one|both|blind|lost|injured) eyes?$)/i;
/** The eye's name alone: no brackets, stage, side or how it was gained. */
const nameOf = (bit: string) => bit.replace(/\([^()]*\)?/g, " ").replace(/\b(?:stage|level|lv\.?|phase|form)\s*\w+|\b\w+[ -]tomoe\b|\b(?:left|right|both)\b(?: eyes?)?|\b(?:transplanted|implanted|active|awakened)\b/gi, " ").replace(/[\s:–-]+$/, "").replace(/\s+/g, " ").trim().slice(0, 48);

/** A bracket that only says the eye itself is asleep, so it hides that eye. */
const ASLEEP = /^\(\s*(?:still )?(?:dormant|latent|unawakened|asleep|not (?:yet )?awakened|not yet)\s*\)$/i;
function eyesIn(identity: string, own = false): Eye[] {
  const eyes: Eye[] = [];
  // Brackets stay with the eye they describe, unless they say what it is not yet.
  const text = identity.replace(/\([^()]*\)/g, (x) => (ASLEEP.test(x) ? " dormant" : NOT_YET.test(x) ? "" : x.replace(/[,;·|]/g, " ")));
  const bits = text.split(/[|·;,]| — /).flatMap((part) => {
    // "Rinnegan + Sharingan" is one eye that is both, unless each half has a side of its own.
    const halves = part.split(/ \+ | and /);
    const joined = / \+ /.test(part) || FUSED.test(part);
    return halves.length > 1 && !(joined && !/\b(?:left|right)\b.*\b(?:left|right)\b/i.test(part) && kindsIn(part).length > 1 && !NOT_YET.test(part)) ? halves : [part];
  });
  for (const bit of bits) {
    const kinds = kindsIn(bit);
    const kind = (kinds.length > 1 ? "mix" as const : kinds[0]) ?? (own && OWN.test(bit) && !NOT_EYE.test(bit.trim()) ? "own" : undefined);
    if (!kind || NOT_YET.test(bit)) continue;
    const tomoe = bit.match(new RegExp(`\\b${NUM}[ -]?tomoe\\b`, "i"))?.[1] ?? bit.match(/sharingan[ -](?:stage )?([1-3])\b/i)?.[1];
    const side = bit.match(/\b(left|right)\b/i)?.[1]!.toLowerCase() as Eye["side"] | undefined;
    eyes.push({ kind, tomoe: Math.min(kind === "sharingan" ? 3 : 9, count(tomoe)), side: side ?? null, transplant: /transplant|implant|graft/i.test(bit), name: nameOf(bit), about: bit.trim(), ...(kind === "mix" ? { mix: kinds } : {}) });
  }
  return eyes;
}

/** Chakra modes a shinobi puts on: the Raikage's lightning, the Akimichi's butterfly, Susanoo. A bare "mode" counts too, unless it is one of the card's play modes. */
const MODES = /\bsusano+o?\b|\bstrength of a hundred\b|\bcreation rebirth\b|\b[\p{L}' -]{3,40}? (?:chakra |release )?(?:mode|armou?r)\b/iu;
const NOT_MODE = /\b(?:sage|dice|stat|seal|eco|architect|hard|story|tailed|bij[uū]+|beast|jinch[uū]riki|kurama|link(?:ed)?|ky[uū]+bi|(?:nine|ten|eight|seven|six|five|four|three|two|one)[ -]tail\w*|six paths|flak|leather|samurai|broken|cracked|heavy|light|chain|plate|torn|body|steel|iron)\b/i;
function modesIn(h: Header): string[] {
  const all = [...h.flags, ...h.statuses.map((s) => (s.detail && /mode/i.test(s.detail) && !/mode/i.test(s.name) ? `${s.name} ${s.detail}` : s.name))];
  return [...new Set(all.filter((x) => !NOT_NOW.test(x)).flatMap((x) => { const m = x.match(MODES)?.[0].trim(); return m && !NOT_MODE.test(m) ? [m[0]!.toUpperCase() + m.slice(1, 48)] : []; }))].slice(0, 3);
}

/** Which eye sits where. A Rinne Sharingan opens on the brow unless the header gives it a side. */
export function facing(p: Powers): { right?: Eye; left?: Eye; brow?: Eye } {
  const order: EyeKind[] = ["mix", "rinnesharingan", "rinnegan", "tenseigan", "eternal", "mangekyo", "own", "ketsuryugan", "sixpaths", "sharingan", "byakugan", "toad", "snake"];
  const brow = p.eyes.find((e) => e.kind === "rinnesharingan" && !e.side && !/\bboth\b/i.test(e.about));
  const pair = p.eyes.filter((e) => e !== brow);
  const best = (list: Eye[]) => [...list].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))[0];
  const both = best(pair.filter((e) => !e.side));
  return { brow, left: best(pair.filter((e) => e.side === "left")) ?? both, right: best(pair.filter((e) => e.side === "right")) ?? both };
}
/** The eyes to draw, each once. */
export const shownEyes = (p: Powers): Eye[] => { const { brow, right, left } = facing(p); return [...new Set([brow, right, left].filter((e): e is Eye => !!e))]; };
/* What a power's design is saved under. */
export const eyesKey = (p: Powers) => `eyes:${shownEyes(p).map((e) => (e.kind === "own" ? e.name : e.mix?.join(" ") ?? e.kind)).sort().join("+")}`.slice(0, 120);
export const beastKey = (b: Beast) => `beast:${b.name || b.tails}`.slice(0, 120);
export const cloakKey = (b: Beast) => `cloak:${b.name || b.tails}`.slice(0, 120);

export function powersOf(h: Header): Powers {
  const pool = (re: RegExp) => h.pools.find((p) => re.test(p.name)) ?? null;
  const vitals = h.raw.match(/^ ?Vitals.*$/m)?.[0] ?? "";
  const tags = [...h.flags, ...h.statuses.map((s) => `${s.name} ${s.detail}`)];

  let eyes = eyesIn(h.identity);
  // Original eyes count only where the card prints a bloodline: after the reserves on the Chakra field.
  const blood = h.identity.match(/\bChakra:[^|]*\|(.*)$/is)?.[1] ?? "";
  eyes.push(...eyesIn(blood, true).filter((e) => e.kind === "own" && e.name));
  if (!eyes.length) eyes = h.styles.flatMap((s) => eyesIn(s.name));
  const sight = pool(/^sight$/i);
  // Only a Mangekyō carries Sight.
  if (sight && !eyes.some((e) => e.kind === "mangekyo" || e.kind === "eternal" || e.kind === "own" || e.kind === "mix")) {
    const old = eyes.find((e) => e.kind === "sharingan");
    if (old) Object.assign(old, { kind: "mangekyo", tomoe: 0 });
    else eyes.push({ kind: "mangekyo", tomoe: 0, side: null, transplant: false, name: "", about: "" });
  }

  let chakra = pool(/tailed beast|tails?$|shukaku|matatabi|isobu|gok[uū]|koku[oō]|saiken|ch[oō]mei|gy[uū]ki|kurama/i);
  const bits = h.identity.split(/[|·;]| — /);
  const host = bits.find((b) => /jinch[uū]riki/i.test(b) || (/\b(?:host|vessel)\b/i.test(b) && (beastIn(b) > 0 || !!chakra && !!ownBeast(b))));
  let beast: Beast | null = null;
  const name = host ? ownBeast(host) : "";
  // An original beast's pool may carry its own name instead of "Tailed Beast".
  if (name) chakra ??= h.pools.find((p) => p.name.length > 3 && name.toLowerCase().includes(p.name.toLowerCase())) ?? null;
  // A stage is a tag on the Condition line, or rides with the bloodline on Identity.
  const said = [...h.flags.map((f) => ({ name: f, all: f })), ...h.statuses.map((x) => ({ name: x.name, all: `${x.name} ${x.detail}` })), ...blood.split("|").map((x) => ({ name: x, all: x }))];
  const worn = formIn(said);
  const told = worn.form && worn.form !== "shroud" ? beastIn(worn.words) : said.some((x) => TEN.test(x.all) && !NOT_NOW.test(x.name)) ? 10 : 0;
  if (chakra || host || told) {
    const half = chakra?.max === 4.5 * PER_TAIL;
    const sized = chakra && chakra.max % PER_TAIL === 0 ? chakra.max / PER_TAIL : 0;
    const tails = half && !name ? 9 : (host && beastIn(host)) || (sized <= (name ? 12 : 10) && sized) || beastIn(vitals) || (host ? beastIn(h.identity) : 0) || told;
    const cloak = worn.words;
    const out = count(cloak.match(new RegExp(`\\b${NUM}[ -]tail`, "i"))?.[1]);
    // "Nine-Tails cloak" names the beast, not nine tails showing.
    const shown = out <= tails && !(out === tails && /tails\b/i.test(cloak) && !/\d[ -]tail/i.test(cloak)) ? out : 0;
    // Kurama's cloak turns to dark flesh at the fourth tail, unless the header still calls it Version 1.
    const form = worn.form === "shroud" && tails === 9 && !name && shown >= 4 && !/\b(?:version|v) ?(?:1|one)\b/i.test(cloak) ? "flesh" : worn.form;
    if (tails === 10 && !name) {
      // No cloaks and no tails to count. A cloak the header names anyway is the beast's doing, a chakra mode the host's.
      const lost = said.some((x) => FERAL.test(x.all) && !/\bno longer\b|\b(?:ended|faded|over|gone)\b/i.test(x.all)) || worn.form === "shroud" || worn.form === "flesh";
      const form = worn.form === "beast" ? "beast" : lost ? "feral" : worn.form === "mode" || said.some((x) => RULED.test(x.all) && !NOT_NOW.test(x.name) && !NOT_BEAST.test(x.all)) ? "sage" : "";
      beast = { tails, name, pool: chakra, half: false, cloak: !!form, form, out: 0, linked: false };
    } else if (tails || chakra || name) beast = { tails, name, pool: chakra, half: half && !name, cloak: !!form, form, out: shown, linked: form === "mode" && tails === 9 && !name && LINKED.test(cloak) };
  }

  const nature = pool(/^(?:(?:toad |snake |slug |six paths )?sage(?: mode)?|six paths|natural energy)$/i);
  // Six Paths Sage Mode needs no gathering, so the header may show it as a flag with no gauge.
  const mode = [...h.flags, ...h.statuses.map((x) => `${x.name} ${x.detail}`)].find((x) => !NOT_YET.test(x) && !/train|learn|stud|exhaust|cooldown|recover|ended|spent|after|over\b/i.test(x) && /^(?:perfect |imperfect )?(?:(?:toad|snake|slug|six paths) )?sage mode\b/i.test(x)) ?? "";
  const six = /six paths/i.test(`${nature?.name ?? ""} ${mode}`) || !!nature && /six paths sage/i.test([h.identity, ...tags].join(" "));
  const about = [h.identity, ...tags, ...h.signature.map((s) => s.name)].join(" ");
  return {
    eyes, sight, beast,
    gates: Math.min(8, pool(/^(?:eight )?gates?$/i)?.now ?? 0),
    sage: (nature || mode) && { now: nature?.now ?? 0, max: nature?.max ?? 0, kind: six ? "sixpaths" : /toad|frog|my[oō]boku/i.test(about) ? "toad" : /snake|ry[uū]chi/i.test(about) ? "snake" : /slug|shikkotsu/i.test(about) ? "slug" : "" } || null,
    seal: h.cursedSeal ? { level: Math.min(2, h.cursedSeal), name: (h.raw.match(/(?:cursed seal|seal) of (heaven|earth)/i)?.[1]!.toLowerCase().replace(/^./, (c) => c.toUpperCase()) ?? "") as "" } : null,
    modes: modesIn(h).filter((m) => !worn.words.toLowerCase().includes(m.toLowerCase())),
  };
}
