import { sheetOf, tidy } from "./parse";
import type { Brief, Combatant, CombatPanel, LedgerRecord, RecordKind } from "./types";

const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const bare = (s: string) => clean(s.replace(/[[\]]/g, ""));
const DONE = /^(CLOSED|COMPLETED|FAILED|ABANDONED|SUPERSEDED|INVALIDATED|resolved)\b/i;
/** How a page of the Bingo Book ends. */
const STRUCK = /^(?:struck|taken off|crossed out|removed|withdrawn|lifted|cancell?ed|pardoned|paid|collected|claimed|none|dead)\b/i;
/** The stages the card gives a story quest. */
const STAGE = /\b(dormant|eligible|open|advanced|active|closed|completed|failed|blocked|diverged|superseded|changed|prevented)\b/i;

/** "old → new (cause)" → the new state and its cause. */
export function change(text: string): { state: string; cause: string } {
  const m = clean(text).match(/^(.*?)(?:[ \t]*\(([^()]*(?:\([^()]*\)[^()]*)*)\))?$/)!;
  return { state: clean(m[1]!.split("→").at(-1)!), cause: clean(m[2] ?? "") };
}

const make = (kind: RecordKind, id: string, who: string, text: string): LedgerRecord | null => {
  const c = change(text);
  return c.state || c.cause ? { key: `${kind}:${id}:${who}`.toLowerCase(), kind, id, who, ...c, day: "", turn: 0, open: !DONE.test(c.state) } : null;
};

/** One change from a [LEDGER] line, in the campaign ledger's ID formats. Null when it isn't a tracked record. */
export function parseRecord(item: string): LedgerRecord | null {
  let m: RegExpMatchArray | null;
  if ((m = item.match(/^(#[78]\d{6})\b[: ]*(.*)$/))) return make("mission", m[1]!, "", m[2]!);
  if ((m = item.match(/^((?:Q|OP)-[A-Z][\w-]*?-\d+)\b[: ]*(.*)$/i))) return make(/^q/i.test(m[1]!) ? "undertaking" : "operation", m[1]!.toUpperCase(), "", m[2]!);
  if ((m = item.match(/^(K-\d+)[ \t]*([^:→]*):[ \t]*(.+)$/i))) return make("knowledge", m[1]!.toUpperCase(), bare(m[2]!), m[3]!);
  if ((m = item.match(/^R[ \t]+\[?([^→\]]+?)\]?[ \t]*→[ \t]*\[?([^:\]]+?)\]?:[ \t]*(.+)$/))) return make("bond", bare(m[1]!), bare(m[2]!), m[3]!);
  if ((m = item.match(/^NPC[ \t]+\[?([^:\]]+)\]?:[ \t]*(.+)$/))) return make("person", bare(m[1]!), "", m[2]!);
  if ((m = item.match(/^Contract:[ \t]*(.+?)[ \t]+((?:Unknown|Tolerated|Recogni[sz]ed|Trusted|Honou?red)\b.*)$/i))) return make("contract", bare(m[1]!), "", m[2]!);
  if ((m = item.match(/^Bloodline:[ \t]*(\S+)[ \t]+(.+)$/i))) return make("bloodline", bare(m[1]!), "", m[2]!);
  if ((m = item.match(/^(?:Bingo Book|Bounty):?[ \t]+\[?([^:\]]+)\]?:[ \t]*(.+)$/i))) { const r = make("bounty", bare(m[1]!), "", m[2]!); return r && { ...r, open: r.open && !STRUCK.test(r.state) }; }
  return null;
}

const LABEL = /(?:^|[;|,.]\s*)(task|objective|client|where|destination|route|due|deadline|pay|payout|reward|squad|team)\s*:\s*/gi;
const PART: Record<string, "task" | "client" | "place" | "due" | "pay" | "squad"> = {
  task: "task", objective: "task", client: "client", where: "place", destination: "place", route: "place", due: "due", deadline: "due", pay: "pay", payout: "pay", reward: "pay", squad: "squad", team: "squad",
};
const UNSAID = /^(?:[-–—.…?\s]*|none|unknown|n\/a|not (?:yet )?(?:said|stated|given|known|set|agreed)|unstated|nobody has said)\.?$/i;
const cut = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);
/** "Task: take him to the coast; Client: a salt merchant; Due: Day 12" → its parts. Null when it isn't written that way. */
export function briefOf(text: string): Partial<Brief> | null {
  const at = [...text.matchAll(LABEL)];
  if (!at.some((m) => PART[m[1]!.toLowerCase()] === "task") && at.length < 2) return null;
  const out: Partial<Brief> = {};
  at.forEach((m, i) => {
    const part = PART[m[1]!.toLowerCase()]!, said = clean(text.slice(m.index + m[0].length, at[i + 1]?.index)).replace(/[;|,\s]+$/, "");
    if (!UNSAID.test(said)) out[part] ??= cut(part === "task" ? said.charAt(0).toUpperCase() + said.slice(1) : said.replace(/\.$/, ""), part === "task" ? 320 : 120);
  });
  return Object.keys(out).length ? out : null;
}

/** The same, written back out. */
export const briefText = (b: Brief, safe = (s: string) => s): string =>
  ([["Task", b.task], ["Client", b.client], ["Where", b.place], ["Due", b.due], ["Pay", b.pay], ["Squad", b.squad]] as const).filter(([, v]) => v).map(([k, v]) => `${k}: ${safe(v!)}`).join("; ");

/** "Toads — Recognised — Gamakichi, Gamabunta — owes them a feast" from a save's own list of contracts. */
function contractOf(entry: string): LedgerRecord | null {
  const m = entry.match(/(?<=[\s:|—,(])(Unknown|Tolerated|Recogni[sz]ed|Trusted|Honou?red)\b\)?/i);
  if (!m) return null;
  // Cut the separators off by hand: a pattern for them would hang on a long run of dashes.
  const cut = (s: string) => { let end = s.length; while (end && /[\s:|—,(]/.test(s[end - 1]!)) end--; return s.slice(0, end); };
  const r = make("contract", bare(cut(cut(entry.slice(0, m.index)).replace(/(?<=[\s:|—,(])standing$/i, "")).replace(/^clan:\s*/i, "")), "", m[1]!);
  if (!r?.id) return null;
  const [met = "", ...owed] = entry.slice(m.index! + m[0].length).split(/\s+—\s+|\s*\|\s*/).map(clean).slice(1);
  const said = (x: string) => (/^(?:none|no debts?|nothing|nobody|n\/a|-)\b/i.test(x) ? "" : x);
  return { ...r, met: said(met.replace(/^(?:members )?met:?\s*/i, "")).split(/,\s*|\s+and\s+/).map(bare).filter(Boolean), owed: said(owed.join(" — ").replace(/^debts?(?: or promises)?:\s*/i, "")) };
}

/** The contract each entry of the sheet line holds, if any. They come after "Contracts:", between the jutsu and the bloodline. */
export function contractEntries(entries: string[]): Array<LedgerRecord | null> {
  let on = false;
  return entries.map((e, i) => {
    if (i % 2) return null;
    if (/\bContracts:/i.test(e)) on = true;
    else if (/^[\s\-•*[]*(?:bloodline|every style|styles?|stats?)\b/i.test(e)) on = false;
    return on ? contractOf(bare(e.replace(/^.*\bContracts:/i, "")).replace(/^[\-•* ]+/, "")) : null;
  });
}
/** Changes on one ledger line. The separator is " · ". */
export const splitLedger = (text: string) => tidy(text).split(" · ").map(clean).filter(Boolean);

/** Records held in a full save's operational state. */
export function saveRecords(save: string): LedgerRecord[] {
  const text = tidy(save);
  const body = text.slice(Math.max(0, text.search(/^\*\*\*/m)));
  const out: LedgerRecord[] = [];
  const add = (r: LedgerRecord | null) => { if (r) out.push(r); };
  const field = (label: string) => (body.match(new RegExp(`^- ${label}:[ \\t]*([\\s\\S]*?)(?=\\r?\\n- [A-Z]|\\r?\\nLEDGER LINES|<shinobi>|===END_SAVE===)`, "mi"))?.[1] ?? "").split(/;|\r?\n|\][ \t]*\[/).map((x) => clean(x.replace(/^[\s\-•*[]+|(?<!\])\]+[ \t]*$/g, ""))).filter((x) => x && !/^none\.?$/i.test(x));
  /** "#7103103: OPEN, Asuma is on his way" */
  const quest = (x: string, otherwise: string, once = false) => {
    const m = x.match(/(#7\d{6})[^:|]*[:|]?[ \t]*([^,|]*)[,|]?[ \t]*(.*)$/);
    if (!m || (once && out.some((r) => r.id === m[1]))) return;
    add({ ...make("mission", m[1]!, "", STAGE.test(m[2]!) ? m[2]!.match(STAGE)![1]!.toUpperCase() : otherwise)!, cause: clean(STAGE.test(m[2]!) ? m[3]! : [m[2], m[3]].filter(Boolean).join(", ")) });
  };
  for (const x of field("Relationship overlay")) add(parseRecord(x));
  for (const x of field("Undertakings")) {
    const f = x.split("|").map(clean);
    if (/^Q-/i.test(f[0]!) && f[2]) add({ ...make("undertaking", f[0]!.toUpperCase(), "", f[4] || f[2])!, cause: f[2] });
  }
  for (const x of field("Faction operations")) {
    const f = x.split("|").map(clean);
    if (/^OP-/i.test(f[0]!) && f[2]) add({ ...make("operation", f[0]!.toUpperCase(), "", f[3] || f[2])!, cause: f[2] });
  }
  for (const x of field("Knowledge items")) {
    const f = x.split("|").map(clean);
    if (/^K-\d+$/i.test(f[0]!) && f[1]) add({ ...make("knowledge", f[0]!.toUpperCase(), "", f[1])!, cause: f[2] ?? "" });
  }
  // "#8000004: on the road, reach the coast, Day 12, Team 7". The entry "last #8 code issued" isn't a mission.
  for (const x of field("Active quests and missions")) {
    const m = x.match(/^(?!last\b)[^#]*(#8\d{6})[^:|]*[:|][ \t]*([^,|]+)[,|]?[ \t]*(.*)$/i);
    if (m) add({ ...make("mission", m[1]!, "", clean(m[2]!))!, cause: clean(m[3]!) });
  }
  // Story quests the character isn't in, ones that can't happen any more, and ones already over.
  for (const x of field("Background quests")) quest(x, "OPEN");
  for (const x of field("Prevented / changed / blocked quests")) quest(x, "SUPERSEDED");
  for (const x of field("Blocked chains")) {
    const [cause = "", gone = ""] = x.split("→");
    quest(cause, "SUPERSEDED", true);
    for (const [code] of gone.matchAll(/#7\d{6}/g)) add({ ...make("mission", code, "", "BLOCKED")!, cause: clean(cause) });
  }
  for (const x of field("Processed IDs")) for (const [code] of x.matchAll(/#7\d{6}/g)) if (!out.some((r) => r.id === code)) add(make("mission", code, "", "CLOSED"));
  for (const r of contractEntries(sheetOf(body)?.entries ?? [])) add(r);
  for (const x of field("NPC state")) {
    const m = x.match(/^([^:|]+):[ \t]*(.+)$/);
    if (m) add(make("person", bare(m[1]!), "", m[2]!.split("|").map(clean).filter(Boolean).slice(0, 2).join(", ")));
  }
  return out;
}

/* ---------- combat panel ---------- */

export const BODY_BANDS = ["down", "failing", "bloodied", "hurt", "scratched", "unhurt"] as const;
export const CHAKRA_BANDS = ["near empty", "strained", "winded", "fresh"] as const;

export function parseCombat(text: string): CombatPanel | null {
  const body = text.match(/###[ \t]*⚔?\uFE0F?[ \t]*COMBAT[ \t]*###[ \t]*\r?\n([\s\S]*?)(?:\r?\n[ \t]*\*\*\*|$)/)?.[1];
  if (!body || /\[Name\]:/.test(body)) return null;
  const out: CombatPanel = { exchange: null, field: "", exits: "", stakes: "", fighters: [] };
  for (const l of body.split(/\r?\n/).map(clean).filter(Boolean)) {
    if (/^Exchange\b/i.test(l)) {
      out.exchange = Number(l.match(/\d+/)?.[0] ?? 0) || null;
      out.field = clean(l.match(/Field:[ \t]*(.*?)(?=[ \t]*·[ \t]*Exits:|$)/i)?.[1] ?? "");
      out.exits = clean(l.match(/Exits:[ \t]*(.*)$/i)?.[1] ?? "");
      continue;
    }
    if (/^Stakes:/i.test(l)) {
      out.stakes = clean(l.replace(/^Stakes:/i, ""));
      continue;
    }
    const m = l.match(/^([^:·[\]]{1,60}):[ \t]*(.+)$/);
    if (!m) continue;
    const f: Combatant = { name: clean(m[1]!), hp: null, chakra: null, body: "", reserve: "", tags: [], notes: [] };
    const pool = (re: RegExp) => { const p = m[2]!.match(re); return p ? { now: Number(p[1]), max: Number(p[2]) } : null; };
    f.hp = pool(/\bHP:?[ \t]*(\d+)[ \t]*\/[ \t]*(\d+)/i);
    f.chakra = pool(/\bChakra:?[ \t]*(\d+)[ \t]*\/[ \t]*(\d+)/i);
    f.tags = [...m[2]!.matchAll(/\[(?:injury|status):([^[\]]+)\]/gi)].map((t) => clean(t[1]!));
    for (const raw of m[2]!.replace(/\[(?:injury|status):[^[\]]*\]/gi, "").split("·").map(clean).filter(Boolean)) {
      const bit = raw.replace(/^(?:body|chakra):?[ \t]+(?=\D)/i, "").toLowerCase();
      if (/^(?:HP|Chakra):?[ \t]*\d/i.test(raw)) continue;
      if (!f.body && (BODY_BANDS as readonly string[]).includes(bit)) f.body = bit;
      else if (!f.reserve && ((CHAKRA_BANDS as readonly string[]).includes(bit) || bit === "unknown")) f.reserve = bit;
      else f.notes.push(raw);
    }
    out.fighters.push(f);
  }
  return out.fighters.length || out.exchange ? out : null;
}
