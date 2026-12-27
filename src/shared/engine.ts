import { lookup } from "./catalog";
import type { Nature } from "./clash";
import { conditionsOf, effectiveStats, onPill, recoveryOf, type Condition, type Rest } from "./conditions";
import { diceCommand, diceListed, footerLines, forgeCards, forgeTerms, isNarutoText, jutsuKey, lastSave, ledgerLines, ledgerOps, parseHeader, parseLine, pastHeader, parseRolls, saveJutsuOps, setDice } from "./parse";
import { castOf, type Cast } from "./cast";
import { meet, readMet } from "./people";
import { parseCombat, parseRecord, saveRecords, splitLedger, briefOf } from "./records";
import { auTitle, headRipples, ledgerRipple, readRipple, rippleChange } from "./ripples";
import { baseFromPrinted, baseGuess, chakraMax, costOf, hpMax, isLearned, standingFactors, type CostView } from "./rules";
import { markBeats, readBeat, readSceneLine } from "./scenes";
import { foesOf, moveOf, sidesOf, watch, type Foe } from "./foes";
import { tipsOf, type Tip } from "./tips";
import { plainSeen, sceneOf, witnessed, type Scene } from "./witness";
import { contractsOf, knowsSummoning, type Contract } from "./summons";
import { bandOf, type Band } from "./village";
import { STATS, WOUND_TAGS, type Header, type Jutsu, type LedgerRecord, type ManualEdit, type Op, type Rank, type SignatureItem, type Stat, type TrackerState } from "./types";

export interface SourceMessage {
  id: string;
  index: number;
  isUser: boolean;
  text: string;
  /** Tells one version (swipe) of a reply from another; the id is the same for all. */
  swipe?: string;
}

const MAX_STOPS = 200;

export function emptyState(): TrackerState {
  return {
    turn: 0, active: false, header: null, headerTurn: 0, previous: null, since: {}, changes: [],
    jutsu: [], log: [], dice: false, rolls: [], records: [], known: [], marks: [], quests: {}, branches: {}, ripples: [], ownArcs: [], beats: [], questTitles: {}, briefs: {}, combat: null, foes: [], people: [], journey: [], forged: {}, cardSave: null, corrections: [], warnings: [],
  };
}

function put(s: TrackerState, list: LedgerRecord[], r: LedgerRecord, day: string): void {
  const at = list.findIndex((x) => x.key === r.key);
  // A ledger line says only what changed, so what a save listed stays: a contract's members and debts, and the fact behind a knowledge item.
  const was = list[at], old = was && r.kind === "contract" ? { met: was.met, owed: was.owed } : was?.fact ? { fact: was.fact } : {};
  const next = { ...old, ...r, day, turn: s.turn };
  if (at >= 0) list.splice(at, 1);
  list.push(next);
}
/** A mission's briefing is kept apart from its record, since the next update would replace it. */
function briefed(s: TrackerState, r: LedgerRecord): LedgerRecord {
  if (r.kind !== "mission" || !r.id.startsWith("#8") || !r.open || !r.cause) return r;
  const had = s.briefs[r.id], told = briefOf(r.cause);
  if (told) {
    s.briefs[r.id] = { task: "", ...had, ...told, full: true };
    return { ...r, cause: s.records.find((x) => x.key === r.key)?.cause ?? "" };
  }
  // The card's own short form: ACCEPTED (client, objective).
  if (had || !/^(?:ACCEPTED|OFFERED|ASSIGNED|OPEN)\b/i.test(r.state)) return r;
  s.briefs[r.id] = { task: r.cause.charAt(0).toUpperCase() + r.cause.slice(1), full: false };
  return { ...r, cause: "" };
}
/** Keep a change, and the player's own version of it if they could know. */
function record(s: TrackerState, change: LedgerRecord, day: string, scene: Scene | null, hidden = false): boolean {
  const r = briefed(s, change);
  put(s, s.records, r, day);
  const mine = hidden ? null : scene ? witnessed(r, scene) : r;
  if (mine) put(s, s.known, { ...mine, key: `${mine.kind}:${mine.id}:${mine.who}`.toLowerCase() }, day);
  return !!mine;
}
const branch = (s: TrackerState, text: string) => { for (const [code] of text.matchAll(/#9\d{6}/g)) s.branches[code] ??= { day: s.header?.day ?? null, token: s.header?.token ?? "", chapter: s.header?.chapter ?? "" }; };
function ownArc(s: TrackerState, h: Header): void {
  const title = auTitle(h.phase);
  for (const a of s.ownArcs) a.open = false;
  if (!title) return;
  const same = s.ownArcs.find((a) => a.token === h.token && a.title.toLowerCase() === title.toLowerCase());
  if (same) same.open = true;
  else s.ownArcs.push({ title, token: h.token, chapter: h.chapter, day: h.day, open: true });
}

export function findJutsu(s: TrackerState, name: string): Jutsu | undefined {
  const key = jutsuKey(name);
  const canon = lookup(name)?.key;
  return s.jutsu.find((j) => j.key === key || (canon && j.key === canon));
}

function upsert(s: TrackerState, name: string, patch: Partial<Jutsu>, studyAdd = 0): Jutsu {
  let j = findJutsu(s, name);
  if (!j) {
    const cat = lookup(name);
    j = {
      key: cat?.key ?? jutsuKey(name), name, rank: cat?.rank ?? null, nature: cat?.nature ?? "", kind: cat?.kind ?? "", seals: cat?.seals ?? "",
      stage: "Stored", study: null, base: null, baseFrom: null, perClone: null, printed: null, from: "", touched: s.turn,
    };
    s.jutsu.push(j);
  }
  const { base, baseFrom, printed, study, ...rest } = patch;
  Object.assign(j, Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined)));
  if (studyAdd) {
    if (j.stage === "Stored") j.stage = "Studying";
    if (j.stage === "Studying") {
      const now = j.study ?? { done: 0, need: 3 };
      j.study = { done: Math.min(now.need, now.done + studyAdd), need: now.need };
    }
  }
  if (study) j.study = { done: Math.min(study.done, study.need), need: study.need };
  if (j.stage === "Studying") j.study ??= { done: 0, need: 3 };
  else j.study = null;
  if (base !== undefined && base !== null) {
    j.base = base;
    j.baseFrom = baseFrom ?? "set";
  }
  if (printed !== undefined && printed !== null) {
    j.printed = printed;
    // The card keeps a technique's base fixed, so the first printed cost settles it.
    if (printed > 0 && j.baseFrom !== "set" && j.baseFrom !== "printed") {
      j.base = baseFromPrinted(printed, j, s.header);
      j.baseFrom = "printed";
    }
  }
  if ((j.base === null || j.baseFrom === "rank") && j.rank) {
    j.base = baseGuess(j.rank);
    j.baseFrom = "rank";
  }
  j.touched = s.turn;
  return j;
}

function learnSignature(s: TrackerState, item: SignatureItem): void {
  const known = findJutsu(s, item.name);
  const j = upsert(s, item.name, { rank: item.rank, stage: item.stage, printed: item.cost });
  if (known) j.touched = known.touched;
  const each = item.costText.match(/\+[ \t]*(\d+)[ \t]*(?:a|per|each)?[ \t]*clone/i);
  if (each && j.perClone === null) {
    const waste = Math.min(3, standingFactors(j, s.header).reduce((n, f) => n * f.x, 1));
    j.perClone = Math.max(1, Math.round(Number(each[1]) / waste));
  }
}

const WELL = /^(?:healthy|unhurt|uninjured|rested|good|fine|none|normal)\b/i;
const tagNames = (h: Header) => [...h.statuses.map((x) => x.name), ...h.flags.filter((f) => !WELL.test(f))];
const conditionTexts = (h: Header) => [...h.wounds.map((w) => w.text), ...tagNames(h)];
function conditionChanges(old: Header, h: Header): TrackerState["changes"] {
  const same = (a: string) => (b: string) => a.toLowerCase() === b.toLowerCase();
  const out: TrackerState["changes"] = [];
  for (const w of h.wounds) {
    const was = old.wounds.find((x) => same(x.text)(w.text));
    if (!was) out.push({ text: `New wound: ${w.text}`, good: false });
    else if (was.tag !== w.tag) out.push({ text: `${w.text}: ${was.tag} → ${w.tag}`, good: WOUND_TAGS.indexOf(w.tag) > WOUND_TAGS.indexOf(was.tag) && w.tag !== "Permanent" });
  }
  for (const w of old.wounds) if (!h.wounds.some((x) => same(x.text)(w.text))) out.push({ text: `No longer listed: ${w.text}`, good: true });
  for (const t of tagNames(h)) if (!tagNames(old).some(same(t))) out.push({ text: `New: ${t}`, good: false });
  for (const t of tagNames(old)) if (!tagNames(h).some(same(t))) out.push({ text: `Cleared: ${t}`, good: true });
  return out;
}

function takeHeader(s: TrackerState, h: Header, restored: boolean): void {
  const old = s.header;
  if (old?.clock != null && h.clock !== null && !restored && h.clock < old.clock) {
    s.warnings.push(`#${s.turn}: the clock went back from "${old.dateText}" to "${h.dateText}"`);
  }
  if (diceListed(h)) s.dice = true;
  else if (restored) s.dice = false;
  setDice(h, s.dice);
  s.previous = old && !restored ? { hp: old.hp?.now ?? null, chakra: old.chakra?.now ?? null } : null;
  s.changes = old && !restored ? conditionChanges(old, h) : [];
  s.since = Object.fromEntries(conditionTexts(h).map((t) => [t.toLowerCase(), s.since[t.toLowerCase()] ?? { day: old && !restored ? h.day : null, turn: s.turn }]));
  s.header = h;
  s.headerTurn = s.turn;
  s.corrections = [];
  const last = s.journey.at(-1);
  if ((h.place.length || h.transit) && (last?.transit !== h.transit || last.path.join("→") !== h.place.join("→"))) {
    s.journey = [...s.journey, { path: h.place, transit: h.transit, day: h.day }].slice(-MAX_STOPS);
  }
  const mark = s.marks.at(-1);
  if (h.token && (mark?.token !== h.token || mark.chapter !== h.chapter)) s.marks.push({ token: h.token, chapter: h.chapter, day: h.day, turn: s.turn });
  branch(s, `${h.phase} ${h.quests.join(" ")}`);
  ownArc(s, h);
  headRipples(s, h.phase, restored);
  for (const q of h.quests) {
    const code = q.match(/#[78]\d{6}/)?.[0];
    if (code?.startsWith("#7")) s.quests[code] = { first: s.quests[code]?.first ?? h.day, last: h.day };
    const title = q.replace(/[|]?[ \t]*#[78]\d{6}.*$/, "").trim();
    if (code && title) s.questTitles[code] = title;
  }
  for (const item of h.signature) learnSignature(s, item);
}

const num = (n: number) => String(Number(n.toFixed(1)));

/** Hand edit to a value the header owns: change it in the parsed and the raw header. */
function correct(s: TrackerState, op: Extract<Op, { op: "vital" | "stat" }>): void {
  const h = s.header;
  if (!h) return;
  if (op.op === "vital") {
    const key = op.pool === "HP" ? "hp" : "chakra";
    const max = op.max ?? h[key]?.max ?? op.now;
    h[key] = { name: op.pool, now: op.now, max };
    h.raw = h.raw.replace(new RegExp(`(Vitals[^\\n]*?\\b${op.pool}[ \\t]*:?[ \\t]*)[\\d,]+[ \\t]*/[ \\t]*[\\d,]+`, "i"), `$1${op.now}/${max}`);
    s.corrections = [...s.corrections.filter((c) => !c.startsWith(`${op.pool} `)), `${op.pool} ${op.now}/${max}`];
  } else {
    h.stats[op.stat] = op.value;
    const total = STATS.reduce((n, k) => n + (h.stats[k] ?? 0), 0);
    h.raw = h.raw.replace(/^[ \t]*Sheet\b.*$/im, (row) =>
      row.replace(new RegExp(`(\\b${op.stat}[ \\t]+)\\d(?:\\.\\d)?`, "i"), `$1${num(op.value)}`).replace(/\([\d.]+[ \t]*\/[ \t]*40\)/, `(${num(total)}/40)`));
    s.corrections = [...s.corrections.filter((c) => !c.startsWith(`${op.stat} `)), `${op.stat} ${num(op.value)}`];
  }
}

function apply(s: TrackerState, op: Op): void {
  switch (op.op) {
    case "jutsu": upsert(s, op.name, op.patch, op.studyAdd); break;
    case "jutsu.drop": {
      const j = findJutsu(s, op.name);
      if (j) s.jutsu = s.jutsu.filter((x) => x !== j);
      break;
    }
    case "vital":
    case "stat": correct(s, op); break;
  }
}

function takeMessage(s: TrackerState, m: SourceMessage): void {
  if (isNarutoText(m.text)) s.active = true;
  const save = lastSave(m.text);
  if (m.isUser && s.active) {
    const dice = diceCommand(save ? m.text.replace(save, "") : m.text);
    if (dice !== null) {
      s.dice = dice;
      if (s.header) setDice(s.header, dice);
    }
  }
  // A player's message counts only when it pastes a save or a header to resume from.
  if (m.isUser && !save && !/\b(resume|load game|import save|continue run)\b|Naruto_Start_Continuer/i.test(m.text)) return;
  const header = parseHeader(save ?? m.text);
  if (header) s.active = true;
  if (!s.active) return;
  if (!m.isUser && (header || s.header)) s.turn++;

  if (!m.isUser) {
    for (const c of forgeCards(m.text)) s.forged[jutsuKey(c.name)] = c.card;
    s.combat = parseCombat(m.text);
    s.rolls = [...s.rolls, ...parseRolls(m.text).map((r) => ({ ...r, turn: s.turn }))].slice(-20);
  }
  const before = s.header, restored = m.isUser && !!save;
  if (header) takeHeader(s, header, restored);
  if (!m.isUser) {
    watch(s);
    if (header) meet(s, header, pastHeader(m.text).replace(/^[ \t]*\[LEDGER [^\r\n]*$/gm, ""));
  }
  if (save) {
    // This extension's own saves list the story quests the character has been in.
    for (const l of footerLines(save)) if (/^SEEN\b/.test(l)) for (const [, code = "", first, last] of l.matchAll(/(#7\d{6})(?: (\d+)-(\d+))?/g)) {
      s.quests[code] = { first: first ? Number(first) : null, last: s.quests[code]?.last ?? (last ? Number(last) : null) };
    }
  }
  const scene = s.header && sceneOf(s.header, before, s.combat, m.text, new Set(Object.keys(s.quests)), restored);
  if (save) {
    for (const op of saveJutsuOps(save)) apply(s, op);
    for (const r of saveRecords(save)) record(s, r, header?.day == null ? "" : `Day ${header.day}`, scene);
    // Where a branch was taken, which only this extension's own saves tell.
    for (const l of footerLines(save)) {
      const [code = "", token = "", chapter = ""] = l.match(/^ROAD (#9\d{6}[^\r\n]*)$/)?.[1]!.split("|").map((x) => x.trim()) ?? [];
      if (code) s.branches[code] = { day: s.branches[code]?.day ?? null, token, chapter };
      const [arc = "", at = "", day = "", ...title] = l.match(/^OWNARC (.+)$/)?.[1]!.split("|").map((x) => x.trim()) ?? [], name = title.join(" ");
      if (name && !s.ownArcs.some((a) => a.token === arc && a.title === name)) s.ownArcs.unshift({ title: name, token: arc, chapter: at, day: /^\d+$/.test(day) ? Number(day) : null, open: false });
      if (/^RIPPLE /.test(l)) readRipple(s, l);
      if (/^BEAT /.test(l)) readBeat(s, l);
      const [who = "", state = "", cause = "", since = ""] = l.match(/^BOUNTY (.+)$/)?.[1]!.split("|").map((x) => x.trim()) ?? [], bounty = who && state && parseRecord(`Bingo Book ${who}: ${state}`);
      if (bounty) record(s, { ...bounty, cause }, since, scene);
    }
    readSceneLine(s, save);
    branch(s, save);
    for (const l of footerLines(save)) {
      const m = l.match(/^MISSION (#8\d{6}) (.+)$/), told = m && briefOf(m[2]!);
      if (told) s.briefs[m[1]!] = { task: "", ...told, full: true };
    }
    for (const l of footerLines(save)) for (const op of parseLine(l) ?? []) apply(s, op);
    for (const l of footerLines(save)) if (/^MET /.test(l)) readMet(s, l);
    s.cardSave = { text: save, turn: s.turn };
  }
  for (const l of ledgerLines(m.text)) {
    branch(s, l.text);
    for (const op of ledgerOps(l.text)) {
      const design = op.op === "jutsu" && op.patch.from === "Forge" ? s.forged[jutsuKey(op.name)] : undefined;
      apply(s, design && op.op === "jutsu" ? { ...op, patch: { ...op.patch, ...forgeTerms(design) } } : op);
    }
    s.log.push({ ...l, turn: s.turn, seen: splitLedger(l.text).map((item) => {
      const moved = rippleChange(item);
      if (moved) return ledgerRipple(s, moved, scene);
      const r = parseRecord(item);
      return r ? record(s, r, l.day, scene, markBeats(s, r, l.day, scene)) : !scene || plainSeen(item, scene);
    }) });
  }
}

function applyEdit(s: TrackerState, e: ManualEdit, orphan: boolean): void {
  for (const l of e.lines) {
    for (const op of parseLine(l, true) ?? []) {
      // The reply this corrected is gone or shows another version, so its HP and stats no longer apply.
      if (orphan && (op.op === "vital" || op.op === "stat")) continue;
      apply(s, op);
    }
  }
}

export interface FoldResult {
  state: TrackerState;
  /** Message id of each counted reply; index 0 is reply 1. */
  turnMessages: string[];
  /** Edits to numbers of a reply that is gone or now shows another version. */
  unused: string[];
}

/**
 * Rebuild the state from the chat every time, so swipes, edits and deletes
 * undo themselves. `upTo` stops after that many replies.
 */
export function fold(messages: SourceMessage[], edits: ManualEdit[] = [], upTo?: number): FoldResult {
  const s = emptyState();
  const turnMessages: string[] = [];
  const ids = new Set(messages.map((m) => m.id));
  const swipes = new Map(messages.map((m) => [m.id, m.swipe ?? ""]));
  const stale = (e: ManualEdit) => !!e.on && swipes.get(e.on.id) !== e.on.swipe;
  const unused: string[] = [];
  const done = new Set<ManualEdit>();
  const run = (test: (e: ManualEdit) => boolean, orphan: boolean) => {
    for (const e of edits) {
      if (done.has(e) || !test(e)) continue;
      done.add(e);
      const off = orphan || stale(e);
      if (off && e.lines.some((l) => /^(?:HP|CHAKRA|STAT)\b/i.test(l))) unused.push(e.id);
      applyEdit(s, e, off);
    }
  };
  run((e) => e.after === null, false);
  for (const m of messages) {
    // An edit whose message was deleted lands where that message used to be.
    run((e) => !ids.has(e.after ?? "") && e.afterIndex < m.index, true);
    const before = s.turn;
    takeMessage(s, m);
    if (s.turn > before) turnMessages.push(m.id);
    if (upTo !== undefined && s.turn > upTo) return { state: fold(messages.slice(0, messages.indexOf(m)), edits.filter((e) => done.has(e))).state, turnMessages, unused };
    run((e) => e.after === m.id, false);
  }
  run(() => true, true);
  s.warnings = s.warnings.slice(-20);
  return { state: s, turnMessages, unused };
}

/* ---------- derived view ---------- */

export interface JutsuView extends Jutsu {
  learned: boolean;
  cost: CostView;
}
/** A technique somebody in the combat panel is about to use. */
export interface Incoming {
  by: string;
  name: string;
  rank: Rank | null;
  nature: Nature | null;
}
export interface TrackerView {
  state: TrackerState;
  conditions: Condition[];
  recovery: Rest;
  /** Stats in effect. */
  effective: Partial<Record<Stat, number>>;
  jutsu: JutsuView[];
  /** What the enemies in the combat panel are about to use, in the panel's order. */
  incoming: Incoming[];
  /** What the character has worked out about each enemy. */
  foes: Foe[];
  tips: Tip[];
  /** The forehead protector the Identity line describes. */
  band: Band | null;
  contracts: Contract[];
  /** Summoning is learned, whether or not a contract is on record. */
  summons: boolean;
  cast: Cast;
  checks: string[];
}

const incomingOf = (s: TrackerState): Incoming[] => (s.combat ? sidesOf(s.combat, s.header).foes : []).flatMap((f) => { const move = moveOf(f); return move ? [{ by: f.name, ...move }] : []; });

/** `sheets` shows all there is to know about the enemy, for players who asked for that. */
export function buildView(state: TrackerState, sheets = false): TrackerView {
  const conditions = conditionsOf(state.header);
  const h = state.header;
  const jutsu = state.jutsu.map((j) => ({ ...j, learned: isLearned(j.stage), cost: costOf(j, h) }))
    .sort((a, b) => "SABCDE".indexOf(a.rank ?? "E") - "SABCDE".indexOf(b.rank ?? "E") || a.name.localeCompare(b.name));
  const checks: string[] = [];
  if (h?.hp && h.hp.now > h.hp.max) checks.push(`HP is ${h.hp.now}, above its max of ${h.hp.max}.`);
  if (h?.chakra && h.chakra.now > h.chakra.max && !onPill(h)) checks.push(`Chakra is ${h.chakra.now}, above its max of ${h.chakra.max}.`);
  if (h?.stats.Sta !== undefined) {
    const hp = hpMax(h.stats.Sta);
    if (h.hp && h.hp.max !== hp) checks.push(`HP max is ${h.hp.max}; Sta ${h.stats.Sta} gives ${hp}.`);
    const ck = chakraMax(h.tier, h.stats.Sta);
    if (h.chakra && ck !== null && h.chakra.max !== ck) checks.push(`Chakra max is ${h.chakra.max}; ${h.tier} reserve with Sta ${h.stats.Sta} gives ${ck}. A restored save may keep the old number.`);
  }
  for (const j of jutsu) if (j.learned && j.cost.mismatch) checks.push(`${j.name}: the header prints ${j.printed}, the card's arithmetic gives ${j.cost.standing}.`);
  if (state.header && state.headerTurn < state.turn) checks.push("The latest reply had no WORLD STATE header; showing the last one.");
  const effective = effectiveStats(h), foes = foesOf(state, effective.Int, sheets);
  return { state, conditions, effective, recovery: recoveryOf(h), jutsu, incoming: incomingOf(state), foes, tips: tipsOf(state, jutsu, effective, foes), band: h && bandOf(h), contracts: contractsOf(state), summons: knowsSummoning(state), cast: castOf(state), checks: [...checks, ...state.warnings.slice(-6)] };
}
