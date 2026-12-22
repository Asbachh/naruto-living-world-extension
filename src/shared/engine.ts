import { lookup } from "./catalog";
import { MOOD_FADE, conditionsOf, effectiveStats, type Condition } from "./conditions";
import { footerLines, isNarutoText, jutsuKey, lastSave, ledgerLines, ledgerOps, parseHeader, parseLine, saveJutsuOps } from "./parse";
import { baseFromPrinted, baseGuess, chakraMax, costOf, hpMax, isLearned, standingFactors, type CostView } from "./rules";
import { STATS, type Header, type Jutsu, type ManualEdit, type MoodKey, type Op, type SignatureItem, type Stat, type TrackerState } from "./types";

export interface SourceMessage {
  id: string;
  index: number;
  isUser: boolean;
  text: string;
}

export function emptyState(): TrackerState {
  return {
    turn: 0, active: false, header: null, headerTurn: 0, previous: null, needs: { hunger: 2, thirst: 2, awake: 2 }, moods: {},
    jutsu: [], log: [], cardSave: null, corrections: [], warnings: [],
  };
}

/** A gap this long is assumed to include meals and, overnight, sleep. */
const SKIP_HOURS = 6;

function advance(s: TrackerState, from: number, to: number, ops: Op[], pace: number): void {
  const minutes = to - from;
  if (minutes <= 0) return;
  const h = minutes / 60;
  const hot = (s.moods.hot?.level ?? 0) >= 2 ? 1.5 : 1;
  s.needs.hunger += h * pace;
  s.needs.thirst += h * pace * hot;
  s.needs.awake += h * pace;
  if (h >= SKIP_HOURS) {
    const said = (need: string, ...kinds: string[]) => ops.some((o) => kinds.includes(o.op) || (o.op === "need" && o.need === need));
    if (!said("hunger", "eat")) s.needs.hunger = Math.min(s.needs.hunger, 3);
    if (!said("thirst", "eat", "drink")) s.needs.thirst = Math.min(s.needs.thirst, 2);
    // Overnight = the gap contains 02:00.
    const overnight = Math.floor((to - 120) / 1440) > Math.floor((from - 120) / 1440);
    if (overnight && !said("awake", "sleep")) s.needs.awake = Math.min(s.needs.awake, 2);
  }
  for (const k of Object.keys(s.moods) as MoodKey[]) {
    const m = s.moods[k]!;
    m.age += minutes;
    while (m.level > 0 && m.age >= MOOD_FADE[k]) {
      m.age -= MOOD_FADE[k];
      m.level--;
    }
    if (m.level <= 0) delete s.moods[k];
  }
}

function findJutsu(s: TrackerState, name: string): Jutsu | undefined {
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

function takeHeader(s: TrackerState, h: Header, ops: Op[], pace: number, restored: boolean): void {
  const old = s.header;
  if (old?.clock != null && h.clock !== null && !restored) {
    if (h.clock < old.clock) s.warnings.push(`#${s.turn}: the clock went back from "${old.dateText}" to "${h.dateText}"`);
    advance(s, old.clock, h.clock, ops, pace);
  }
  s.previous = old && !restored ? { hp: old.hp?.now ?? null, chakra: old.chakra?.now ?? null } : null;
  s.header = h;
  s.headerTurn = s.turn;
  s.corrections = [];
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
    case "need": s.needs[op.need] = Math.max(0, op.hours); break;
    case "eat":
      s.needs.hunger = op.full ? 0 : Math.max(0, s.needs.hunger - 5);
      s.needs.thirst = op.full ? 0 : s.needs.thirst;
      break;
    case "drink": s.needs.thirst = 0; break;
    case "sleep": s.needs.awake *= Math.max(0, 1 - op.hours / 7); break;
    case "mood": {
      const level = Math.max(0, Math.min(4, op.set ?? (s.moods[op.mood]?.level ?? 0) + (op.add ?? 0)));
      if (level === 0) delete s.moods[op.mood];
      else s.moods[op.mood] = { level, why: op.why || s.moods[op.mood]?.why || "", age: 0 };
      break;
    }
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

function takeMessage(s: TrackerState, m: SourceMessage, pace: number): void {
  if (isNarutoText(m.text)) s.active = true;
  const save = lastSave(m.text);
  // A player's message counts only when it pastes a save or a header to resume from.
  if (m.isUser && !save && !/\b(resume|load game|import save|continue run)\b|Naruto_Start_Continuer/i.test(m.text)) return;
  const header = parseHeader(save ?? m.text);
  if (header) s.active = true;
  if (!s.active) return;
  if (!m.isUser && (header || s.header)) s.turn++;

  const ops: Op[] = [];
  for (const l of footerLines(m.text)) {
    const got = parseLine(l);
    if (got) ops.push(...got);
    else s.warnings.push(`#${s.turn}: couldn't read "${l.slice(0, 80)}"`);
  }
  if (header) takeHeader(s, header, ops, pace, m.isUser && !!save);
  if (save) {
    for (const op of saveJutsuOps(save)) apply(s, op);
    s.cardSave = { text: save, turn: s.turn };
  }
  for (const l of ledgerLines(m.text)) {
    s.log.push({ ...l, turn: s.turn });
    for (const op of ledgerOps(l.text)) apply(s, op);
  }
  for (const op of ops) apply(s, op);
}

function applyEdit(s: TrackerState, e: ManualEdit, orphan: boolean): void {
  for (const l of e.lines) {
    for (const op of parseLine(l, true) ?? []) {
      // The reply this corrected is gone, so its HP and stats no longer apply.
      if (orphan && (op.op === "vital" || op.op === "stat")) continue;
      apply(s, op);
    }
  }
}

export interface FoldResult {
  state: TrackerState;
  /** Message id of each counted reply; index 0 is reply 1. */
  turnMessages: string[];
}

/**
 * Rebuild the state from the chat every time, so swipes, edits and deletes
 * undo themselves. `upTo` stops after that many replies.
 */
export function fold(messages: SourceMessage[], edits: ManualEdit[] = [], pace = 1, upTo?: number): FoldResult {
  const s = emptyState();
  const turnMessages: string[] = [];
  const ids = new Set(messages.map((m) => m.id));
  const done = new Set<ManualEdit>();
  const run = (test: (e: ManualEdit) => boolean, orphan: boolean) => {
    for (const e of edits) {
      if (done.has(e) || !test(e)) continue;
      done.add(e);
      applyEdit(s, e, orphan);
    }
  };
  run((e) => e.after === null, false);
  for (const m of messages) {
    // An edit whose message was deleted lands where that message used to be.
    run((e) => !ids.has(e.after ?? "") && e.afterIndex < m.index, true);
    const before = s.turn;
    takeMessage(s, m, pace);
    if (s.turn > before) turnMessages.push(m.id);
    if (upTo !== undefined && s.turn > upTo) return { state: fold(messages.slice(0, messages.indexOf(m)), edits.filter((e) => done.has(e)), pace).state, turnMessages };
    run((e) => e.after === m.id, false);
  }
  run(() => true, true);
  s.warnings = s.warnings.slice(-20);
  return { state: s, turnMessages };
}

/* ---------- derived view ---------- */

export interface JutsuView extends Jutsu {
  learned: boolean;
  cost: CostView;
}
export interface TrackerView {
  state: TrackerState;
  conditions: Condition[];
  /** Stats after conditions. */
  effective: Partial<Record<Stat, number>>;
  jutsu: JutsuView[];
  checks: string[];
}

export function buildView(state: TrackerState, needsOn = true): TrackerView {
  const conditions = conditionsOf(state, needsOn);
  const h = state.header;
  const jutsu = state.jutsu.map((j) => ({ ...j, learned: isLearned(j.stage), cost: costOf(j, h) }))
    .sort((a, b) => "SABCDE".indexOf(a.rank ?? "E") - "SABCDE".indexOf(b.rank ?? "E") || a.name.localeCompare(b.name));
  const checks: string[] = [];
  if (h?.stats.Sta !== undefined) {
    const hp = hpMax(h.stats.Sta);
    if (h.hp && h.hp.max !== hp) checks.push(`HP max is ${h.hp.max}; Sta ${h.stats.Sta} gives ${hp}.`);
    const ck = chakraMax(h.tier, h.stats.Sta);
    if (h.chakra && ck !== null && h.chakra.max !== ck) checks.push(`Chakra max is ${h.chakra.max}; ${h.tier} reserve with Sta ${h.stats.Sta} gives ${ck}. A restored save may keep the old number.`);
  }
  for (const j of jutsu) if (j.learned && j.cost.mismatch) checks.push(`${j.name}: the header prints ${j.printed}, the card's arithmetic gives ${j.cost.standing}.`);
  if (state.header && state.headerTurn < state.turn) checks.push("The latest reply had no WORLD STATE header; showing the last one.");
  return { state, conditions, effective: effectiveStats(state, conditions), jutsu, checks: [...checks, ...state.warnings.slice(-6)] };
}
