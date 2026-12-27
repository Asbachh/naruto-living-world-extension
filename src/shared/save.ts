import type { Header, Jutsu, LedgerRecord, TrackerState } from "./types";
import { STYLE_RANKS } from "./types";
import { findJutsu } from "./engine";
import { fieldKind, jutsuEntry, jutsuKey, parseHeader, pastHeader, sheetOf, STAGE_TEXT, stripFooters, tidy, type JutsuOp } from "./parse";
import { metLine } from "./people";
import { briefText, contractEntries } from "./records";
import { rippleLines } from "./ripples";
import { beatLines } from "./scenes";
import { costOf } from "./rules";

export const RESUME = "Naruto_Start_Continuer\nResume";
const safe = (s: string) => s.replace(/[|;\r\n]+/g, " ").replace(/\s+/g, " ").trim();
const stageText = (j: Jutsu) => (j.study ? `${j.stage} ${j.study.done}/${j.study.need}` : j.stage);

function jutsuLine(j: Jutsu): string {
  const f = [safe(j.name), j.rank ?? "", safe(j.nature), j.kind ? `kind ${safe(j.kind)}` : "", stageText(j),
    j.base !== null && j.baseFrom !== "rank" ? `base ${j.base}` : "", j.perClone ? `clone ${j.perClone}` : "", j.seals ? `seals ${safe(j.seals)}` : "", j.from ? `from ${safe(j.from)}` : ""];
  return `JUTSU ${f.filter(Boolean).join(" | ")}`;
}

/** Lines that keep base costs and stored jutsu exact when this extension reads the save back. */
export const stateLines = (s: TrackerState) => s.jutsu.map(jutsuLine);

/** Story quests the character has been in, which a save has no other way to tell from the ones they only missed. */
function seenLine(s: TrackerState): string[] {
  const all = Object.entries(s.quests).map(([code, d]) => (d.first === null || d.last === null ? code : `${code} ${d.first}-${d.last}`));
  return all.length ? [`SEEN ${all.join(", ")}`] : [];
}

/** Briefings of missions still open. The ledger line that gave one may be older than the card's save. */
function missionLines(s: TrackerState): string[] {
  const over = new Set(s.records.filter((r) => r.kind === "mission" && !r.open).map((r) => r.id));
  return Object.entries(s.briefs).filter(([code, b]) => b.full && !over.has(code)).map(([code, b]) => `MISSION ${code} ${briefText(b, safe)}`);
}

/** The Bingo Book as this story has it. The card's own save has no line for that. */
const bountyLines = (s: TrackerState): string[] => s.records.filter((r) => r.kind === "bounty").map((r) => `BOUNTY ${safe(r.id)} | ${safe(r.state)} | ${r.cause.replace(/[|\r\n]+/g, " ").trim()} | ${safe(r.day)}`);

/** Where each branch was taken, and which arcs play has replaced. The header names only the latest of both. */
const roadLines = (s: TrackerState): string[] => [
  ...Object.entries(s.branches).map(([code, b]) => `ROAD ${code} | ${safe(b.token)} | ${safe(b.chapter)}`),
  ...s.ownArcs.map((a) => `OWNARC ${safe(a.token)} | ${safe(a.chapter)} | ${a.day ?? "-"} | ${safe(a.title)}`),
];

/* ---------- the "Sheet beyond the header" line ---------- */

/** The card's own number while it holds; its arithmetic once control, stage or style has moved it. */
function standingCost(j: Jutsu, h: Header | null): number | null {
  const c = costOf(j, h);
  return j.printed === null || c.mismatch ? c.standing : j.printed;
}

/** The card's own entry with only what has changed since written over. */
function freshJutsu(entry: string, { patch: was }: JutsuOp, j: Jutsu, h: Header | null): string {
  const f = entry.split("|");
  const at = (kind: ReturnType<typeof fieldKind>) => f.findIndex((x, i) => i > 2 && x.trim() && fieldKind(x) === kind);
  if (j.rank && j.rank !== was.rank) f[1] = ` ${j.rank} `;
  const cost = standingCost(j, h);
  if (cost !== null && cost !== was.printed && j.baseFrom !== "rank") f[2] = was.printed === undefined ? ` ${cost} ` : f[2]!.replace(/\d+/, String(cost));
  const stage = at("stage");
  if (stage >= 0) {
    if (was.stage !== j.stage || was.study?.done !== j.study?.done || was.study?.need !== j.study?.need) f[stage] = f[stage]!.replace(STAGE_TEXT, stageText(j));
  } else if (j.stage !== "Usable") f.splice(3, 0, ` ${stageText(j)} `);
  const none = (x = "") => x.replace(/^none$/i, "");
  const seals = at("seals");
  if (seals >= 0 && none(j.seals) !== none(was.seals)) f[seals] = ` seals: ${safe(j.seals) || "none"} `;
  // The ledger's "Forge:" line doesn't say who taught it.
  if (j.from && j.from !== was.from && j.from !== "Forge") {
    const from = at("from");
    if (from >= 0) f[from] = ` ${safe(j.from)} `;
    else f.push(` ${safe(j.from)}`);
  }
  const done = j.study ?? (was.study && { done: was.study.need, need: was.study.need });
  return f.join("|").replace(/(\bresearch:?[ \t]*)\d+[ \t]*\/[ \t]*\d+/i, (all, label: string) => (done ? `${label}${done.done}/${done.need}` : all)).trimEnd();
}

const STANDING = /\b(?:Unknown|Tolerated|Recogni[sz]ed|Trusted|Honou?red)\b(?:[ \t]*\(([^()]*)\))?/i;
function freshContract(entry: string, was: LedgerRecord, now: LedgerRecord): string {
  if (now.state === was.state) return entry;
  return entry.replace(STANDING, (_, why?: string) => (why ? `${safe(now.state)} (${[now.cause, now.day].filter(Boolean).map(safe).join(", ")}, after ${was.state}: ${why})` : safe(now.state)));
}

/** Style ranks follow the header, or the save would contradict itself. */
function freshStyles(entry: string, h: Header | null): string {
  return (h?.styles ?? []).reduce((text, s) => text.replace(
    new RegExp(`(?<![\\p{L}])(${s.name.replace(/[$()*+.?[\\\]^{|}/]/g, "\\$&")}[ \\t:—-]+)(${STYLE_RANKS.join("|")})\\b(?:([ \\t]*\\(?)\\d[ \\t]*/[ \\t]*5)?`, "iu"),
    (_, name: string, _rank, gap?: string) => `${name}${s.rank}${s.progress === null ? "" : `${gap ?? " "}${s.progress}/5`}`), entry);
}
const isStyles = (e: string) => /^[\s\-•*[]*(?:every |all )?styles?\b/i.test(e) || new RegExp(`^[\\s\\-•*[]*[\\p{L} ]+ (?:${STYLE_RANKS.join("|")})(?:[ \\t]*\\(?\\d/5\\)?)?[\\s\\].]*$`, "iu").test(e);

/**
 * What the header has no room for. The card also keeps bloodline history,
 * Forge cards, styles and stat changes on this line, so its own entries stay
 * as written and only what the chat has since changed is updated.
 */
function sheetText(s: TrackerState, old: string[]): string {
  const h = s.header;
  const pacts = contractEntries(old);
  const out: Array<string | null> = [...old];
  const jutsu = new Set(s.jutsu), contracts = new Map(s.records.filter((r) => r.kind === "contract").map((r) => [r.key, r]));
  const design = (j: Jutsu, entry = "") => {
    const card = s.forged[j.key] ?? s.forged[jutsuKey(j.name)];
    const there = /forge|variant of|weakness/i.test(entry) || old.some((e) => /forge/i.test(e) && e.toLowerCase().includes(j.name.toLowerCase()));
    return card && !there ? ` | Forge card: ${card}` : "";
  };
  let lastJutsu = -1, lastPact = -1;
  old.forEach((e, i) => {
    if (i % 2) return;
    const op = jutsuEntry(e);
    if (op) {
      const j = findJutsu(s, op.name);
      if (j) { jutsu.delete(j); out[i] = freshJutsu(e, op, j, h) + design(j, e); lastJutsu = i; }
      else { out[i] = null; if (i + 1 < out.length) out[i + 1] = null; } // taken off the list by hand
    } else if (pacts[i]) {
      const now = contracts.get(pacts[i]!.key);
      contracts.delete(pacts[i]!.key);
      if (now) out[i] = freshContract(e, pacts[i]!, now);
      lastPact = i;
    } else if (/^[\s\-•*[]*none\b[.\s\]]*$/i.test(e)) out[i] = "";
    else if (isStyles(e)) out[i] = freshStyles(e, h);
  });
  const add = (at: number, more: string[]) => { if (more.length) out[at] = [out[at]?.trimEnd(), ...more].filter(Boolean).join("; "); };
  const more = [...contracts.values()].map((r) => [safe(r.id), safe(r.state), r.met?.map(safe).join(", ") || "none", safe(r.owed ?? "") || "none"].join(" — "));
  const none = old.findIndex((e) => /^[\s\-•*[]*Contracts:[ \t]*(?:none)?[.\s\]]*$/i.test(e));
  if (lastPact >= 0) add(lastPact, more);
  else if (more.length && none >= 0) out[none] = ` Contracts: ${more.join("; ")}`;
  else if (more.length) out.push(`${out.some((x) => x?.trim()) ? "; " : ""}Contracts: ${more.join("; ")}`);
  const known = [...jutsu].map((j) => [safe(j.name), j.rank ?? "?", standingCost(j, h) ?? "?", stageText(j), `seals: ${safe(j.seals) || "none"}`, safe(j.from)].filter((x) => x !== "").join(" | ") + design(j));
  if (lastJutsu >= 0) add(lastJutsu, known);
  else if (known.length) out.unshift(`${known.join("; ")}${out.some((x) => x?.trim()) ? "; " : ""}`);
  return out.filter((x) => x !== null).join("").replace(/^[\s;]+|[\s;]+$/g, "").replace(/;[ \t]*(?=;)/g, "") || "none";
}

/**
 * A save in the card's own format, so Naruto_Start_Continuer restores it. If
 * the card printed a full save earlier in the chat, that save is the starting
 * point and every ledger line since is added; otherwise the ledger lines carry
 * what changed. Blocks nobody has recorded are left out: the card reads a
 * missing block as unknown, not as reset.
 */
export function buildSave(s: TrackerState): string | null {
  if (!s.header) return null;
  const since = s.log.filter((l) => !s.cardSave || l.turn > s.cardSave.turn);
  const ledger = since.length ? `LEDGER LINES${s.cardSave ? " SINCE THIS SAVE" : ""} (later lines win):\n${since.map((l) => `[LEDGER ${l.day}] ${l.text}`).join("\n")}\n` : "";
  let middle: string;
  if (s.cardSave) {
    middle = pastHeader(tidy(stripFooters(s.cardSave.text))).replace(/===END_SAVE===[\s\S]*$/, "").trimEnd();
    // Drop ledger lines a previous extension save already folded in, then keep them once.
    const at = middle.search(/^LEDGER LINES/m);
    const earlier = at >= 0 ? middle.slice(at) : "";
    if (at >= 0) middle = middle.slice(0, at).trimEnd();
    const old = sheetOf(middle);
    middle = old ? `${middle.slice(0, old.from)} ${sheetText(s, old.entries)}${middle.slice(old.to)}` : `${middle}\n- Sheet beyond the header: ${sheetText(s, [])}`;
    // These blocks are as old as the card's save. Say so, or the card may take an old scene or stat for the present one.
    const then = parseHeader(s.cardSave.text);
    if (s.headerTurn > s.cardSave.turn && then?.day != null && !/^AS OF /m.test(middle)) middle = `AS OF ${then.dateText.replace(/ ?\| ?/g, ", ")} (the header above and any ledger lines below are newer; where they differ, they win):\n${middle}`;
    if (earlier) middle += `\n${earlier}`;
  } else {
    middle = `OPERATIONAL STATE:\n- Sheet beyond the header: ${sheetText(s, [])}\n- Last moment: ${s.header.scene || "see Current Scene"}`;
  }
  return `===NARUTO_CAMPAIGN_SAVE===\n${s.header.raw}\n${middle}\n${ledger}<shinobi>\n${[...stateLines(s), ...seenLine(s), ...metLine(s), ...missionLines(s), ...bountyLines(s), ...roadLines(s), ...rippleLines(s, safe), ...beatLines(s, safe)].join("\n")}\n</shinobi>\n===END_SAVE===`;
}
