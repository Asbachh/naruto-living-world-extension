import {
  RANKS, STAGES, STATS, STYLE_RANKS, WOUND_TAGS, type Header, type Jutsu, type Op, type Rank,
  type Region, type SignatureItem, type Stage, type Stat, type StyleRank, type Wound, type WoundTag,
} from "./types";

const clean = (s: string) => s.replace(/\s+/g, " ").trim();
/** One space for any run of them. Chat text can hold thousands, and patterns that try every split of a run would hang. */
export const tidy = (s: string) => s.replace(/[^\S\r\n]+/g, " ");
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Same technique however it is written: no accents, "Technique", brackets or punctuation. */
export function jutsuKey(name: string): string {
  const s = plain(name).toLowerCase();
  const end = s.lastIndexOf(")") + 1; // past it a "(" is never closed, and looking for its end from each one is slow
  return (s.slice(0, end).replace(/\([^)]*\)/g, " ") + s.slice(end)).replace(/\b(technique|jutsu|no jutsu)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ").trim();
}

/* ---------- header ---------- */

const HEADER = /### ?WORLD ?STATE ?### ?\r?\n/g;
const HEADER_END = /\r?\n ?\*\*\* ?(?=\r?\n|$)|(?<=LW_CURRENT[^\r\n]*)\r?\n/g;
const SAVE = /===NARUTO_CAMPAIGN_SAVE===/g;
const SAVE_END = /===END_SAVE===/g;
const FOOTER = /<shinobi>([\s\S]*?)(?:<\/shinobi>|$)/gi;

/** Every open…close block, in one pass: once no close is left, later opens aren't searched. */
function blocks(text: string, open: RegExp, close: RegExp): Array<{ all: string; body: string }> {
  const out: Array<{ all: string; body: string }> = [];
  open.lastIndex = 0;
  for (let m = open.exec(text); m; m = open.exec(text)) {
    const from = open.lastIndex;
    close.lastIndex = from;
    const end = close.exec(text);
    if (!end) break;
    out.push({ all: text.slice(m.index, close.lastIndex), body: text.slice(from, end.index) });
    open.lastIndex = close.lastIndex;
  }
  return out;
}

/** A save without its header. */
export function pastHeader(save: string): string {
  HEADER_END.lastIndex = Math.max(0, save.search(/### ?WORLD ?STATE ?###/));
  return HEADER_END.exec(save) ? save.slice(HEADER_END.lastIndex).replace(/^\s*\*\*\*[ \t]*(?=\r?\n)/, "").replace(/^\s+/, "") : save;
}

export function lastSave(text: string): string | null {
  // A template or example block has no filled-in header, so it isn't a save.
  return blocks(text, SAVE, SAVE_END).map((b) => b.all).reverse().find((s) => parseHeader(s)) ?? null;
}
export const isNarutoText = (text: string) => /NARUTO_CAMPAIGN_SAVE|Naruto_Start_(?:Handler|Continuer)/i.test(text);
export const stripFooters = (text: string) => (/<shinobi>/i.test(text) ? text.replace(FOOTER, "").trimEnd() : text);
export const footerLines = (text: string) =>
  [...text.matchAll(FOOTER)].flatMap((m) => m[1]!.split(/\r?\n/)).map((l) => l.replace(/^[\s\-•*]+(?=[A-Za-z])/, "").trim()).filter(Boolean);

const REGION_WORDS: Array<[RegExp, "head" | "torso" | "arm" | "leg"]> = [
  [/\b(head|skull|face|eyes?|ears?|jaw|nose|cheek|brow|forehead|temple|scalp|neck|throat|lip|mouth|concuss\w*)\b/i, "head"],
  [/\b(arms?|forearms?|hands?|wrists?|fingers?|thumb|elbows?|shoulders?|palms?|knuckles?|biceps?|collarbone)\b/i, "arm"],
  [/\b(legs?|thighs?|knees?|shins?|calf|calves|ankles?|foot|feet|toes?|hips?|hamstring)\b/i, "leg"],
  [/\b(chest|ribs?|back|stomach|belly|abdomen|gut|torso|side|flank|spine|waist|lungs?|heart|organs?|network|coils?)\b/i, "torso"],
];

export function regionsOf(text: string): Region[] {
  const left = /\bleft\b/i.test(text);
  const right = /\bright\b/i.test(text);
  const both = /\bboth\b/i.test(text) || left === right;
  const out: Region[] = [];
  for (const [re, part] of REGION_WORDS) {
    if (!re.test(text)) continue;
    if (part === "head" || part === "torso") {
      // "left side" and "back of the hand" name a limb or a side, not two parts.
      if (part === "head" || !out.length) out.push(part);
    } else {
      if (left || both) out.push(part === "arm" ? "larm" : "lleg");
      if (right || both) out.push(part === "arm" ? "rarm" : "rleg");
    }
  }
  return out;
}

const TIERS: Array<[RegExp, string]> = [
  [/\bacademy\b/i, "Academy"], [/\bspecial j[oō]nin\b/i, "Special Jōnin"], [/\bch[uū]nin\b/i, "Chūnin"], [/\bgenin\b/i, "Genin"],
  [/\bj[oō]nin\b/i, "Jōnin"], [/\bS-Rank\b/i, "S-Rank"], [/\bkage\b/i, "Kage"], [/\bvast\b/i, "Vast"], [/\blegend\b/i, "Legend"],
];
export const ELEMENTS = [
  "Fire", "Wind", "Lightning", "Earth", "Water", "Yin", "Yang", "Wood", "Ice", "Lava", "Boil", "Storm", "Explosion", "Scorch", "Magnet", "Dust", "Swift", "Steel", "Crystal",
];

function line(body: string, label: string): string {
  const m = body.match(new RegExp(`^[ \\t]*${label}[ \\t]*(?::|—|-)[ \\t]*(.*)$`, "mi"));
  return m ? m[1]!.trim() : "";
}
/** Text after "Label:" up to the next " — Other Label:". */
export function part(text: string, label: string, next: string[] = []): string {
  const at = text.search(new RegExp(`(?:^|[—\\-|][ \\t]*)${label}[ \\t]*:`, "i"));
  if (at < 0) return "";
  const rest = text.slice(at).replace(new RegExp(`^[—\\-|\\s]*${label}[ \\t]*:[ \\t]*`, "i"), "");
  const end = next.length ? rest.search(new RegExp(`\\s*—\\s*(?:${next.join("|")})[ \\t]*:`, "i")) : -1;
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}
const noMarkers = (s: string) => clean(s.replace(/!--WI_EXCLUDE_(?:START|END)--!/g, " "));

export function parseSignature(text: string): SignatureItem[] {
  const out: SignatureItem[] = [];
  for (const m of text.matchAll(/(?<=^|[·()])([^·()]+)\(([EDCBAS])(?:-rank)?[ \t]*(?:·|\|)[ \t]*([^()]*)\)/g)) {
    const bits = m[3]!.split("·").map((b) => b.trim()).filter(Boolean);
    const mark = bits.find((b) => /^(unstable|mastered)$/i.test(b))?.toLowerCase();
    const costText = bits.filter((b) => !/^(unstable|mastered|usable)$/i.test(b)).join(" · ");
    const cost = costText.match(/\d+/);
    out.push({
      name: clean(m[1]!), rank: m[2] as Rank, costText, cost: cost ? Number(cost[0]) : null,
      stage: mark === "unstable" ? "Unstable" : mark === "mastered" ? "Mastered" : "Usable",
    });
  }
  return out;
}

export function parseHeader(text: string): Header | null {
  // A header at the very end of the text has no newline after LW_CURRENT.
  const body = blocks(`${tidy(text)}\n`, HEADER, HEADER_END).at(-1)?.body;
  if (body === undefined) return null;
  const vitals = line(body, "Vitals");
  const identity = line(body, "(?:Identity|Vessel)");
  if (!/\d/.test(vitals) && !identity) return null;
  if (/\[current\]|\[Name \|/i.test(body)) return null; // the format template itself

  const dayLine = body.match(/^[ \t]*(Day[ \t]*(\d+)[^\r\n]*)$/im);
  const day = dayLine ? Number(dayLine[2]) : null;
  const hm = dayLine?.[1]!.match(/\b(\d{1,2}):(\d{2})(?:[ \t]*([AP]M))?/i);
  let hour = hm ? Number(hm[1]) : 12;
  if (hm?.[3]) hour = (hour % 12) + (/pm/i.test(hm[3]) ? 12 : 0);

  const placeLine = body.match(/^[ \t]*◆[ \t]*(.+)$/m)?.[1] ?? "";
  const transit = placeLine.match(/\[In[ -]Transit:?[ \t]*([^\]]+)\]/i)?.[1] ?? "";

  const chakraText = part(identity, "Chakra");
  const [tierText = "", ...natureText] = chakraText.split("|");
  const condition = line(body, "Condition");
  const tagText = condition.split(/—?[ \t]*(?:Equipment \/ Resources|Bond \/ Party)[ \t]*:/i)[0]!;
  const gear = part(condition, "Equipment \\/ Resources", ["Bond \\/ Party"]);

  const wounds: Wound[] = [];
  const statuses: Header["statuses"] = [];
  const flags: string[] = [];
  for (const [, tag] of tagText.matchAll(/\[([^[\]]+)\]/g)) {
    const [, kind, text] = tag!.match(/^(injury|status):(.*)$/i) ?? [];
    if (!kind) flags.push(clean(tag!));
    else if (/^status$/i.test(kind)) {
      const m = text!.match(/^([^—–]*)(?:[—–](.*))?$/)!;
      statuses.push({ name: clean(m[1]!), detail: clean(m[2] ?? "") });
    } else {
      const end = text!.match(/[—–-] ?(Raw|Treated|Medical-Healed|Permanent) ?$/i);
      if (!end) continue;
      const wound = clean(text!.slice(0, end.index));
      wounds.push({ text: wound, tag: WOUND_TAGS.find((t) => t.toLowerCase() === end[1]!.toLowerCase()) as WoundTag, regions: regionsOf(wound) });
    }
  }

  const pools = [...vitals.matchAll(/(?<![A-Za-z ])( ?[A-Za-z][A-Za-z ]*):? ?(\d[\d,]*) ?\/ ?(\d[\d,]*)/g)]
    .map((m) => ({ name: clean(m[1]!), now: Number(m[2]!.replace(/,/g, "")), max: Number(m[3]!.replace(/,/g, "")) }));
  const pool = (n: string) => pools.find((p) => p.name.toLowerCase() === n) ?? null;

  const sheet = line(body, "Sheet");
  const statText = part(sheet, "Stats", ["Styles", "Signature"]);
  const stats: Header["stats"] = {};
  for (const s of STATS) {
    const m = statText.match(new RegExp(`\\b${s}[ \\t]+(\\d(?:\\.\\d)?)`, "i"));
    if (m) stats[s] = Number(m[1]);
  }
  const styles = part(sheet, "Styles", ["Signature"]).split("·").flatMap((s) => {
    const m = clean(s).match(new RegExp(`^(.+?) (${STYLE_RANKS.join("|")})(?: (\\d)\\s*\\/\\s*5)?$`, "i"));
    return m ? [{ name: m[1]!, rank: STYLE_RANKS.find((r) => r.toLowerCase() === m[2]!.toLowerCase()) as StyleRank, progress: m[3] ? Number(m[3]) : null }] : [];
  });

  const threads = line(body, "Threads");
  const phase = line(body, "Campaign Phase");
  const ryo = gear.match(/\bRy[oō]:?[ \t]*(\d[\d,]*)/i);
  return {
    raw: `### WORLD STATE ###\n${body.trimEnd()}\n***`,
    day, clock: day === null ? null : day * 1440 + hour * 60 + (hm ? Number(hm[2]) : 0),
    dateText: clean(dayLine?.[1] ?? ""),
    place: transit ? [] : placeLine.split("→").map(clean).filter(Boolean), transit: clean(transit),
    phase, objective: line(body, "Campaign Objective"), modes: line(body, "Modes"),
    chapter: body.match(/Source Window:[ \t]*([^|\r\n]+)/i)?.[1]!.trim() ?? "",
    identity, name: clean(identity.split("|")[0] ?? ""), allegiance: part(identity, "Allegiance", ["Chakra"]),
    tier: TIERS.find(([re]) => re.test(tierText))?.[1] ?? "",
    control: tierText.match(/\b(Basic|Refined|Precise|Master)\b/i)?.[1]!.replace(/^./, (c) => c.toUpperCase()) ?? "",
    natures: ELEMENTS.filter((e) => new RegExp(`\\b${e}\\b`, "i").test(natureText.join("|"))),
    chakraText: clean(chakraText),
    wounds, statuses, flags, gear: clean(gear),
    tools: [...gear.matchAll(/(?<![A-Za-z' -])([A-Za-z' -]+)× ?(\d+)/g)].map((m) => ({ name: clean(m[1]!.replace(/^[' -]+/, "")), count: Number(m[2]) })).filter((t) => t.name),
    ryo: ryo ? Number(ryo[1]!.replace(/,/g, "")) : null, party: part(condition, "Bond \\/ Party"),
    hp: pool("hp"), chakra: pool("chakra"), pools: pools.filter((p) => !/^(hp|chakra)$/i.test(p.name)),
    cursedSeal: Number(vitals.match(/Cursed Seal:?[ \t]*Lv\.?[ \t]*(\d)/i)?.[1] ?? 0),
    stats, styles, signature: parseSignature(part(sheet, "Signature")),
    scene: noMarkers(part(threads, "Current Scene", ["Hooks"])), hooks: noMarkers(part(threads, "Hooks")),
    quests: line(body, "Quests").split(/;[ \t]*/).map(clean).filter(Boolean), token: line(body, "LW_CURRENT"),
  };
}

/* ---------- Dice Mode ---------- */

const DICE = /\b(?:dice mode|stat block(?: mode)?|dice database)\b/i;
const DICE_OFF = /\b(?:drop|stop|end|disable|turn off|switch off|no)[ \t]+(?:the[ \t]+)?(?:dice|stat block)\b|\b(?:dice|stat block) mode[ \t]*[:\-]?[ \t]*off\b|\bback to standard\b/i;

/** What a player's message does to Dice Mode; null leaves it alone. A new start clears it unless the start names it. */
export function diceCommand(text: string): boolean | null {
  if (DICE_OFF.test(text)) return false;
  if (DICE.test(text)) return true;
  return /Naruto_Start_Handler/i.test(text) ? false : null;
}

/**
 * The mode persists until the player drops it, but the card's Modes template
 * doesn't name it, so replies can leave it out. Keep the header in step.
 */
export function setDice(h: Header, on: boolean): void {
  const has = DICE.test(h.modes);
  if (has === on) return;
  const kept = h.modes.split("·").map(clean).filter((m) => m && !DICE.test(m));
  h.modes = (on ? [...kept, "Dice Mode"] : kept).join(" · ");
  const raw = h.raw.replace(/^[ \t]*Modes[ \t]*:.*\r?\n/m, "");
  h.raw = h.modes ? raw.replace(/^(?=[ \t]*(?:Chronology|Identity|Vessel)\b)/m, () => `Modes: ${h.modes}\n`) : raw;
}
export const diceListed = (h: Header) => DICE.test(h.modes);

/** Result brackets after an action. */
export function parseRolls(text: string): Array<{ sum: string; against: string; result: string }> {
  return [...text.matchAll(/\[[ \t]*(d20\b[^\]\r\n]{1,200})\]/gi)].map((m) => {
    const [body = "", ...rest] = m[1]!.split(/[ \t]+[—–][ \t]+/);
    const [sum = "", ...vs] = body.split(/[ \t]+vs\.?[ \t]+/i);
    return { sum: clean(sum), against: clean(vs.join(" vs ")), result: clean(rest.join(", ")) };
  });
}

/* ---------- ledger lines and saves ---------- */

const isRank = (s: string): Rank | null => {
  const m = s.trim().match(/^([EDCBAS])(?:-rank)?$/i);
  return m && RANKS.includes(m[1]!.toUpperCase() as Rank) ? (m[1]!.toUpperCase() as Rank) : null;
};
const stageOf = (s: string): Stage | null => STAGES.find((x) => x.toLowerCase() === s.trim().toLowerCase()) ?? null;
const STUDY = /^(Studying|Stored|Unstable|Usable|Mastered)\b[ \t]*(?:(\d+)[ \t]*\/[ \t]*(\d+))?/i;

function stagePatch(text: string): Partial<Jutsu> | null {
  const m = text.trim().match(STUDY);
  if (!m) return null;
  return { stage: stageOf(m[1]!)!, study: m[2] ? { done: Number(m[2]), need: Math.max(1, Number(m[3])) } : null };
}

export function ledgerLines(text: string): Array<{ day: string; text: string }> {
  return [...text.matchAll(/^[ \t]*\[LEDGER ([^\]\r\n]{1,60})\][ \t]*(.+)$/gm)].map((m) => ({ day: clean(m[1]!), text: clean(m[2]!) }));
}

/** Jutsu and Forge changes the card records on its own [LEDGER] lines. */
export function ledgerOps(text: string): Op[] {
  const out: Op[] = [];
  for (const item of tidy(text).split(" · ")) {
    // The old stage is left out the first time a technique is recorded.
    const j = item.match(/^Jutsu:[ \t]*(.+?)(?:[ \t]+(?:Stored|Studying|Unstable|Usable|Mastered)(?:[ \t]*\d+\/\d+)?)?[ \t]*→[ \t]*(.+)$/i)
      ?? item.match(/^Jutsu:[ \t]*(.+?)[ \t]+((?:Stored|Studying|Unstable|Usable|Mastered)\b.*)$/i);
    const patch = j && stagePatch(j[2]!);
    if (j && patch) {
      out.push({ op: "jutsu", name: clean(j[1]!), patch });
      continue;
    }
    const f = item.match(/^Forge:[ \t]*(.+?)[ \t]+—[ \t]+(.+?),[ \t]*([EDCBAS])-rank,[ \t]*research[ \t]+(\d+)\/(\d+)/i);
    if (f) {
      out.push({
        op: "jutsu", name: clean(f[1]!),
        patch: { rank: f[3]!.toUpperCase() as Rank, kind: clean(f[2]!), stage: "Studying", study: { done: Number(f[4]), need: Math.max(1, Number(f[5])) }, from: "Forge" },
      });
    }
  }
  return out;
}

/** The other lines of a save's two ledgers, in the card's words. */
const SAVE_LINES = [
  "Divergences", "Ripples", "AU Arc", "Prevented", "Deaths and survivals", "Knowledge", "Relationships", "Promises", "Possessions of note", "Faction operations", "Organizational resources", "NPC obligations",
  "Active quests", "Personal objectives", "Condition and gear", "Location states", "History in this branch", "Background quests", "Blocked chains", "Secrets", "Recurring commitments",
  "Squads and circles", "Offscreen clock", "Last moment", "NPC state", "Undertakings", "Relationship overlay", "Consequence anchors", "Processed IDs",
].join("|");
const SHEET = new RegExp(`(^[ \\t]*(?:[-•*][ \\t]*)?\\**Sheet beyond the header[ \\t]*\\**:\\**)([\\s\\S]*?)(?=\\r?\\n[ \\t]*(?:[-•*][ \\t]*)?\\**(?:${SAVE_LINES})\\b|\\r?\\n(?:ARC TOKEN|LEDGER LINES|<shinobi>|===)|$(?![\\s\\S]))`, "im");

/** A save's "Sheet beyond the header" line: where its text sits, and its entries. Odd ones are what separates two entries. */
export function sheetOf(save: string): { from: number; to: number; entries: string[] } | null {
  const m = save.match(SHEET);
  if (!m) return null;
  const from = m.index! + m[1]!.length;
  // One pair of brackets round the whole list is left over from the card's template.
  const list = m[2]!.replace(/^\s*\[([^[\]]*)\]\s*$/, " $1");
  return { from, to: from + m[2]!.length, entries: list.split(/(;|\r?\n|(?<=\])[ \t,]*(?=\[))/) };
}

export type JutsuOp = Extract<Op, { op: "jutsu" }>;
export const STAGE_TEXT = /\b(?:Studying|Stored|Unstable|Usable|Mastered)\b(?:[ \t]*\d+[ \t]*\/[ \t]*\d+)?/i;
/** What a field after the cost holds. The teacher has no label. */
export const fieldKind = (x: string): "stage" | "seals" | "card" | "from" =>
  STUDY.test(clean(x)) ? "stage" : /^\s*seals?:/i.test(x) ? "seals" : /^\s*(?:forge card|variant of|original\b|research|effect|range|weakness)/i.test(x) ? "card" : "from";

/** "Name | rank | cost | stage | seals: … | who": one entry of the sheet line. */
export function jutsuEntry(entry: string): JutsuOp | null {
  let text = clean(entry).replace(/^[\s\-•*[]+/, "");
  if (text.split("]").length > text.split("[").length) text = text.replace(/\][.\s]*$/, "");
  const f = text.split("|").map(clean);
  const rank = isRank(f[1] ?? "");
  if (f.length < 3 || !f[0] || !rank) return null;
  const patch: Partial<Jutsu> = { rank, stage: "Usable" };
  const cost = f[2]!.match(/\d+/);
  if (cost) patch.printed = Number(cost[0]);
  for (const x of f.slice(3).filter(Boolean)) {
    const kind = fieldKind(x);
    if (kind === "stage") Object.assign(patch, stagePatch(x));
    else if (kind === "seals") patch.seals = clean(x.replace(/^seals?:/i, ""));
    else if (kind === "from") patch.from ??= x;
  }
  return { op: "jutsu", name: f[0].replace(/^.*jutsu known(?: as)?:?[ \t]*/i, ""), patch };
}
export const saveJutsuOps = (save: string): Op[] => (sheetOf(tidy(save))?.entries ?? []).flatMap((e, i) => (i % 2 ? [] : jutsuEntry(e) ?? []));

const FORGE_TERM = /^(?:style|nature|rank|effect|range|area|cost|seals?|weakness|research)\b[^:|]{0,20}:/i;
/** Design cards the Forge prints under the header: "FORGE — Name · Variant of X", then its terms. */
export function forgeCards(text: string): Array<{ name: string; card: string }> {
  const rows = tidy(text).split(/\r?\n/).map((l) => clean(l.replace(/\*\*|__/g, "").replace(/^[\s>#•*-]+/, "")));
  return rows.flatMap((row, i) => {
    const m = row.match(/^FORGE [—–-]+ ([^[\]|·]+) · ((?:Variant of|Original)\b[^|]*)(?:\|(.*))?$/);
    if (!m) return [];
    const terms = m[3] ? [m[3]] : [];
    for (const l of rows.slice(i + 1)) {
      if (FORGE_TERM.test(l)) terms.push(l);
      else if (l || terms.length) break;
    }
    // "|" and ";" separate fields and entries in a save.
    return terms.length ? [{ name: clean(m[1]!), card: [m[2]!, ...terms].join("|").split("|").map(clean).filter(Boolean).join(" / ").replace(/;/g, ",") }] : [];
  });
}

/** The cost and seals a design card sets. */
export function forgeTerms(card: string): Partial<Jutsu> {
  const term = (label: string) => card.match(new RegExp(` / ${label}[^:/]{0,20}: ([^/]+)`, "i"))?.[1]!.trim() ?? "";
  const cost = term("Cost").match(/\d+/), seals = term("Seals?");
  return { ...(cost ? { printed: Number(cost[0]) } : {}), ...(seals && !/^none\b/i.test(seals) ? { seals } : {}) };
}

/* ---------- jutsu lines: hand edits, and the block this extension adds to its saves ---------- */

/** One line. `manual` also allows the values the header owns. Null = not understood. */
export function parseLine(raw: string, manual = false): Op[] | null {
  const l = clean(raw);
  let m: RegExpMatchArray | null;
  if ((m = l.match(/^-[ \t]*JUTSU[: ]+(.+)$/i))) return [{ op: "jutsu.drop", name: clean(m[1]!) }];
  if ((m = l.match(/^STUDY[: ]+(.+?)[ \t]*\+[ \t]*(\d+)$/i))) return [{ op: "jutsu", name: clean(m[1]!), patch: {}, studyAdd: Number(m[2]) }];
  if ((m = l.match(/^JUTSU[: ]+(.+)$/i))) {
    const [name, ...fields] = m[1]!.split("|").map(clean);
    if (!name) return null;
    const patch: Partial<Jutsu> = {};
    for (const f of fields) {
      if (!f) continue;
      const rank = isRank(f);
      const st = stagePatch(f);
      const base = f.match(/^(?:base|cost)[: ]*(\d+)$/i);
      const kv = f.match(/^(seals?|from|kind|nature|clone)[: ]+(.*)$/i);
      if (rank) patch.rank = rank;
      else if (st) Object.assign(patch, st);
      else if (base) Object.assign(patch, { base: Number(base[1]), baseFrom: "set" });
      else if (kv) {
        const k = kv[1]!.toLowerCase();
        const v = kv[2] === "none" ? "" : kv[2]!;
        if (k === "clone") patch.perClone = Number(v) || null;
        else if (k === "from" || k === "kind" || k === "nature") patch[k] = v;
        else patch.seals = v;
      } else if (ELEMENTS.some((e) => new RegExp(`^${e}\\b`, "i").test(f))) patch.nature = f;
      else patch.kind = f;
    }
    return [{ op: "jutsu", name, patch }];
  }
  if (!manual) return null;
  if ((m = l.match(/^(HP|CHAKRA)[: ]+(\d+)(?:[ \t]*\/[ \t]*(\d+))?$/i))) {
    return [{ op: "vital", pool: m[1]!.toUpperCase() === "HP" ? "HP" : "Chakra", now: Number(m[2]), max: m[3] ? Number(m[3]) : undefined }];
  }
  if ((m = l.match(/^STAT[: ]+([A-Za-z]+)[: ]+(\d(?:\.\d)?)$/i))) {
    const stat = STATS.find((s) => s.toLowerCase() === m![1]!.toLowerCase()) as Stat | undefined;
    const value = Math.round(Number(m[2]) * 2) / 2;
    return stat && value >= 0.5 && value <= 5 ? [{ op: "stat", stat, value }] : null;
  }
  return null;
}
