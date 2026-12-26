import { shortName } from "./cast";
import { castText, isRaining, natureOf, sealsOf } from "./clash";
import type { JutsuView } from "./engine";
import { sensesOf, sidesOf, type Foe } from "./foes";
import { inText, isLabel } from "./standins";
import type { Combatant, Stat, TrackerState } from "./types";
import { isPlayer } from "./witness";

/**
 * What a good sensei would call out right now. Every tip follows from one of
 * the card's own rules and from what the character can see; the hidden part of
 * an enemy never gets this far.
 */
export interface Tip {
  /** Look out, an opening, a word of care, or the ground itself. */
  kind: "danger" | "chance" | "care" | "ground";
  title: string;
  text: string;
  /** Lines for the message box. */
  say: Array<[label: string, text: string]>;
}

const MAX_TIPS = 6;
const COUNT = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
/** "Water Dragon Bullet": the book's names are long for a sentence. */
export const short = (name: string) => name.replace(/^\w+ Release: /, "").replace(/ Technique$/, "");
const cap = (s: string) => s.replace(/^./u, (c) => c.toUpperCase());
/** "Zabuza", or "the hired swordsman" in the middle of a sentence. */
const called = (name: string) => (isLabel(name) ? inText(name) : shortName(name));
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

/** Status tags on the player, worst first. The card says what each stops and how it ends. */
const HELD: Array<[re: RegExp, title: string, text: (dice: boolean) => string, say: Tip["say"]]> = [
  [/genjutsu/i, "You're in a genjutsu", (dice) => `What you do may go nowhere. A release works if your ${dice ? "Gen" : "genjutsu"} is clearly better than theirs. Pain always works, for 5 to 10 HP, and so does an ally's chakra.`, [["Release", "I stop my chakra, form the seal and force the illusion off: Release!"], ["Use pain", "I cut my own hand to break the genjutsu."]]],
  [/bound/i, "You're held", () => "No seals and no moving. Strength, a technique without seals, a substitution prepared beforehand or an ally gets you out.", [["Break free", "I throw all my strength against the hold."]]],
  [/paraly/i, "You're paralysed", () => "No quick moves and no seals until it wears off. Buy time: talk, or call for help.", [["Stall them", "I keep them talking while the feeling comes back."]]],
  [/chakra.?seal/i, "Your chakra is sealed", () => "Techniques fail until the points reopen. Fists, tools and traps still work.", []],
  [/blind/i, "You can't see", () => "Seals still work, but aiming doesn't. Get clear of what blinds you, or fight by ear.", [["Listen", "I shut my eyes, keep still and listen for them."]]],
  [/poison/i, "You're poisoned", (dice) => `5 to 15 HP a scene${dice ? ", or a stat half a point down," : ""} until it's treated. End this soon, or get to a medic.`, []],
];

const WEAK: Partial<Record<Stat, [title: string, text: string]>> = {
  Gen: ["Try an illusion", "they don't resist genjutsu well."],
  Sta: ["Drag it out", "they tire early. Dodge, feint and make them spend."],
  Spd: ["Keep moving", "they're slow. Hit, step away and don't stand still for them."],
  Tai: ["Get in close", "hand to hand is their weak side."],
  Seals: ["Rush them", "their seals are slow, so don't give them the time."],
  Int: ["Trick them", "feints, clones and traps should work."],
  Str: ["Overpower them", "they can't break a strong grip or hold a guard for long."],
};
const WEAK_ORDER = Object.keys(WEAK) as Stat[];

const WATER = /\b(?:lakes?|rivers?|sea|ocean|ponds?|streams?|shore|shallows|waterfall|flood\w*|canals?|harbou?r|marsh|swamp|bay|water)\b/i, DRY = /\b(?:no|without|far from) (?:\w+ )?water\b/i;
const MURK = /\b(?:mist|misty|fog|foggy|smoke|smoky|haze)\b/i, DARK = /\b(?:dark(?:ness)?|night|moonless|unlit|pitch[- ]black)\b/i;
const CLOSED = /\b(?:tunnels?|caves?|cavern|corridor|indoors|inside|basement|sewers?|cellar|underground)\b/i;
/** The end of a fighter's line: what they mean to do, and to whom. */
const AFTER = /^(?:to )?(?:finish(?: off)?|kill|capture|take|grab|seize|get to|reach|silence|cut down|end|abduct|carry off) ((?:the |an? )?[\p{L}' -]{3,40})$/iu;

export function tipsOf(s: TrackerState, jutsu: JutsuView[], stats: Partial<Record<Stat, number>>, foes: Foe[]): Tip[] {
  const c = s.combat, h = s.header;
  if (!c || !h || !foes.length || (h.hp && h.hp.now <= 0)) return [];
  const out: Array<Tip & { at: number }> = [];
  const add = (at: number, kind: Tip["kind"], title: string, text: string, say: Tip["say"] = []) => out.push({ at, kind, title, text, say });
  const mine = c.fighters.find((f) => isPlayer(f.name, h.name)), lines = sidesOf(c, h), senses = sensesOf(s, stats.Int);
  const ready = jutsu.filter((j) => j.learned && !j.cost.blocks.length), tool = (re: RegExp) => h.tools.find((t) => re.test(t.name) && t.count > 0)?.count ?? 0;
  const use = (test: (j: JutsuView) => boolean) => ready.filter(test).sort((a, b) => (a.cost.now ?? 0) - (b.cost.now ?? 0))[0];
  const up = foes.map((x, i) => ({ x, f: lines.foes[i]!, who: called(x.name) })).filter(({ f }) => f.body !== "down");
  const tagged = (f: Combatant | undefined) => f?.tags ?? [];

  /* you */
  const mineTags = [...h.statuses.map((x) => x.name), ...tagged(mine)];
  const held = HELD.filter(([re]) => mineTags.some((t) => re.test(t)));
  held.forEach(([, title, text, say], i) => add(100 - i, "danger", title, text(s.dice), say));
  const stuck = held.some(([re]) => re.test("bound paralysis"));
  const none = !c.exits || /^(?:none|no\b)/i.test(c.exits);
  const low = !!h.hp?.max && h.hp.now / h.hp.max < 0.35;
  if (low) add(90, "danger", `You're down to ${h.hp!.now} HP`, none ? "There's no way out yet. Make one: smoke, a wall, a distraction." : `One clean hit could end this. Way out: ${c.exits}.`, stuck ? [] : [none ? ["Make a way out", tool(/smoke/i) ? "I throw a smoke bomb and look for a way out." : "I give ground and look for a way out."] : ["Break off", `I break off the fight and make for ${/^(?:the|an?|through|over|across|back|up|down)\b/i.test(c.exits) ? "" : "the way out: "}${c.exits.split(/[;,]/)[0]!.trim()}.`]]);
  const ck = h.chakra?.max ? h.chakra.now / h.chakra.max : 1, pill = tool(/(?:soldier|ration|food) pill/i);
  if (ck < 0.25) add(78, "care", `Only ${h.chakra!.now} chakra left`, `Everything costs a quarter more now and seals come slower. Pick one technique that counts, or use tools.${pill ? " A soldier pill doubles your chakra, but you'll crash later." : ""}`, pill ? [["Take a pill", "I bite down on a soldier pill."]] : []);
  const arms = h.wounds.filter((w) => w.tag === "Raw" && w.regions.some((r) => r === "larm" || r === "rarm"));
  if (arms.length && jutsu.some((j) => j.learned && j.cost.blocks.some((b) => /arm or hand/.test(b)))) {
    const free = ready.filter((j) => sealsOf(j.seals)?.length === 0).map((j) => short(j.name)).slice(0, 3);
    add(74, "care", "Your arm can't hold seals", free.length ? `These need none: ${free.join(", ")}.` : "Fight with your legs and tools until the wound is treated.");
  }

  /* what they are doing */
  for (const { x, who } of up) if (x.move) {
    const { name, seals, pace } = x.move, what = short(name);
    if (pace !== null && pace >= 2) add(88, "chance", `Stop ${who}'s seals`, `${what} takes ${seals} seals. A hit before the last one breaks it.`, stuck ? [] : [["Interrupt", tool(/kunai/i) ? `I throw a kunai at ${who}'s hands to break the seals.` : `I rush ${who} before the seals are done.`]]);
    else if (pace === 1) add(82, "danger", `${cap(who)} is a breath away from ${what}`, "You can only break it from right beside them, and only if you're clearly faster. Otherwise answer it or get clear.");
    else add(82, "danger", pace === 0 ? `${cap(who)} can use ${what} at once` : `${cap(who)} is about to use ${what}`, pace === 0 ? "Too quick to interrupt. Answer it, or be somewhere else." : "Answer it, or be somewhere else when it lands.");
  }
  const caught = up.flatMap(({ f, who }) => { const t = tagged(f).find((v) => /\b(?:bound|paraly\w*|genjutsu|blind\w*|chakra.?seal\w*)\b/i.test(v)); return t ? [{ who, t: t.split(/ — |—| - /)[0]!.trim() }] : []; })[0];
  if (caught) add(86, "chance", `${cap(caught.who)} is open now`, `${cap(caught.t.toLowerCase())}. This is the moment for something slow and strong, before it ends.`);

  /* how they are holding up */
  if (!held.length) for (const { f, who } of up) {
    if (/^(?:failing|bloodied)$/.test(f.body)) add(f.body === "failing" ? 72 : 62, "chance", `${cap(who)} is ${f.body === "failing" ? "nearly finished" : "badly hurt"}`, "Finish it, or offer terms. Leave no way out and they may try something desperate.", [["Offer terms", `I tell ${who} to give up while they still can.`]]);
    else if (/^(?:strained|near empty)$/.test(f.reserve)) add(64, "chance", `${cap(who)} is running out of chakra`, "Don't trade big techniques. Clones, feints and distance make them spend the rest.");
  }
  const aim = up.flatMap(({ f, who }) => f.notes.slice(-1).flatMap((n) => { const to = n.match(AFTER)?.[1]; return to && !/^(?:you|him|her|them|it|this|the (?:fight|exchange|duel))\b/i.test(to) && !isPlayer(to, h.name) ? [{ who, to }] : []; }))[0];
  if (aim) add(70, "care", `${cap(aim.who)} wants ${aim.to}, not you`, "Stay between them, or move the target first. They may leave once they can't get it.", [["Shield them", `I put myself between ${aim.who} and ${aim.to}.`]]);

  /* what the character has worked out */
  const known = up.filter(({ x }) => x.traits), trait = (x: Foe, k: Stat) => x.traits!.find((t) => t.stat === k)!;
  /** How far ahead they are. With words only, what counts is that it stands out. */
  const lead = (x: Foe, k: Stat) => (x.exact && stats[k] !== undefined ? trait(x, k).at - stats[k]! : trait(x, k).at >= 5 ? 1 : trait(x, k).at <= 2 ? -1 : 0);
  const fast = known.filter(({ x }) => lead(x, "Spd") >= 1), slow = known.filter(({ x }) => x.exact && lead(x, "Spd") <= -1);
  if (fast.length) add(66, "care", `${cap(list(fast.map(({ who }) => who)))} ${fast.length > 1 ? "are" : "is"} faster than you`, "They act first up close. Get distance or cover before anything longer than three seals.");
  else if (slow.length && !low && !held.length) add(58, "chance", `You're faster than ${list(slow.map(({ who }) => who))}`, "You act first up close: strike while they're still forming seals.");
  // Pressing an advantage is poor advice for someone who is about to fall.
  const edge = (x: Foe, k: Stat) => (x.exact && stats[k] !== undefined && k !== "Sta" ? stats[k]! - trait(x, k).at : trait(x, k).at <= (x.exact ? 2.5 : 2) ? 3 - trait(x, k).at : 0);
  if (!held.length && !low) for (const { x, who } of known) {
    const soft = WEAK_ORDER.filter((k) => edge(x, k) >= 0.5 && !(k === "Spd" && slow.length)).sort((a, b) => edge(x, b) - edge(x, a))[0];
    const j = soft === "Gen" ? use((v) => /genjutsu/i.test(v.kind)) : undefined;
    if (!soft || (soft === "Gen" && !j)) continue;
    add(60, "chance", WEAK[soft]![0], `Against ${who}: ${WEAK[soft]![1]}`, j ? [[`Use ${short(j.name)}`.slice(0, 40), castText(j, h, ` on ${who}`)]] : []);
  }

  /* the ground */
  const field = c.field, water = WATER.test(field) && !DRY.test(field), theirs = up.find(({ x }) => x.used.some((u) => u.nature === "Water"));
  if (water && theirs) add(56, "ground", `${cap(theirs.who)} has water to work with`, "Away from it their Water Release costs half as much again. Move the fight.", none || stuck ? [] : [["Move the fight", `I fall back from the water and draw ${theirs.who} after me.`]]);
  else if (water && use((j) => natureOf(j.nature) === "Water")) add(48, "ground", "There's water here", "Your Water Release doesn't pay the extra half it costs on dry ground.");
  if (MURK.test(field)) {
    const what = /smok/i.test(field) ? "smoke" : /fog/i.test(field) ? "fog" : "mist", wind = use((j) => natureOf(j.nature) === "Wind");
    if (senses.eyes || senses.sensor) add(54, "chance", `The ${what} is on your side`, "You can still find them. They may not find you.");
    else add(68, "ground", `Nobody can aim through the ${what}`, `Keep your back covered and listen.${wind ? " Wind can clear it." : ""}`, wind ? [[`Clear the ${what}`, castText(wind, h, ` to blow the ${what} away`)]] : [["Listen", "I keep still, hold my breath and listen for them."]]);
  } else if (DARK.test(field)) add(46, "ground", "It's dark", senses.eyes || senses.sensor ? "You can still find them. They may not find you." : "Sound gives people away, you included. Light would help everyone.");
  if (isRaining(field)) add(50, "ground", "It's raining", "Fire techniques lose a rank here, and Lightning gains from it.");
  if (CLOSED.test(field)) add(44, "ground", "Close quarters", "Explosive tags are as dangerous to you as to them, and there's no room for a big summon.");

  /* habits worth having */
  const first = up[0];
  if (up.length > 1 && up.length > lines.allies.length + 1) add(57, "care", `${COUNT[up.length] ?? up.length} against ${(COUNT[lines.allies.length + 1] ?? String(lines.allies.length + 1)).toLowerCase()}`, "Keep them in line: move so one always stands in another's way.");
  const sub = use((j) => /substitution|body replacement/i.test(j.name));
  if (sub && !stuck && (up.some(({ x }) => x.move) || (h.hp?.max && h.hp.now / h.hp.max < 0.6))) add(52, "care", "Have a substitution ready", `It costs ${sub.cost.now ?? "little"} chakra and has to be set up before the blow lands.`, [["Set it up", `I prepare a ${short(sub.name)} in case ${first ? called(first.x.name) : "a blow"} gets through.`]]);
  const unread = up.find(({ x }) => !x.read);
  if (unread && (senses.eyes || senses.sensor)) add(53, "chance", `Read ${unread.who}'s chakra`, "You can tell how much is left and how big the pool is.", [["Read it", `I read ${unread.who}'s chakra: how much is left, and how big is the pool?`]]);
  const fresh = up.find(({ x, f }) => x.next && x.seen <= 2 && !x.move && /^(?:|unhurt|scratched)$/.test(f.body));
  if (fresh) add(55, "care", "Learn before you spend", `You've barely seen ${fresh.who} fight. Keep your best technique hidden for now.`, stuck ? [] : [["Watch them", `I hold back this exchange and watch how ${fresh.who} fights.`]]);

  return out.sort((a, b) => b.at - a.at).slice(0, MAX_TIPS).map(({ at: _, ...t }) => t);
}
