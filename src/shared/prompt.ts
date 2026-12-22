import type { LlmMessageDTO } from "lumiverse-spindle-types";
import type { JutsuView, TrackerView } from "./engine";
import { stripFooters } from "./parse";
import { STATS, type Settings } from "./types";

const TITLE = "[SHINOBI TRACKER — kept by an extension from this chat]";

export const SYNTAX = `FOOTER: after everything else in a gameplay reply, add one hidden block with only what changed this turn and the header can't hold. Skip the block when nothing did, and on SAVE, SHEET, SEALS or OOC replies. One change a line:
<shinobi>
ATE
DRANK
SLEPT 7h
COND stress +1 | why
JUTSU Name | rank | nature | stage | seals A → B | from whom
</shinobi>
ATE snack is a small bite. COND names: panic, stress, sad, bored, wet, cold, hot, sick, drunk, winded; follow with +N, -N or a level 0–4. A JUTSU stage is Stored (a scroll, or a technique only seen), Studying 1/3, Unstable, Usable or Mastered.
A time skip of 6 hours or more counts as fed and, overnight, rested. If they went without, write HUNGER, THIRST or AWAKE with the hours. HP, chakra, wounds, stats and Signature stay on the header; never repeat them here.`;

function jutsuLine(j: JutsuView): string {
  const c = j.cost;
  const bits = [j.rank ?? "?", c.standing === null ? "cost unset" : `${c.standing}${c.perClone ? ` +${c.perClone} a clone` : ""}`];
  if (c.now !== null && c.now !== c.standing) bits.push(`${c.now} right now`);
  if (j.stage !== "Usable") bits.push(j.stage);
  if (c.mismatch) bits.push(`header prints ${j.printed}, correct it`);
  if (c.blocks.length) bits.push(`CAN'T CAST: ${c.blocks.join(", ")}`);
  else if (c.risks.length) bits.push(c.risks.join(", "));
  return `- ${j.name} (${bits.join(" · ")})`;
}

export function renderTracker(v: TrackerView, settings: Settings): string {
  const { state } = v;
  const h = state.header;
  const out = [TITLE];
  if (h) {
    if (state.corrections.length) out.push(`PLAYER CORRECTION: the header is wrong; from the next header on, use ${state.corrections.join(", ")}.`);
    if (v.conditions.length) {
      out.push("CONDITIONS (house rules on top of the card; show them in the body and the prose, never as numbers):");
      for (const c of v.conditions) out.push(`- ${c.name} ${c.level}/4${c.why ? ` (${c.why})` : ""}${c.effect ? `: ${c.effect}` : ""}`);
      const changed = STATS.filter((s) => v.effective[s] !== undefined && v.effective[s] !== h.stats[s]).map((s) => `${s} ${v.effective[s]}`);
      if (changed.length) out.push(`STATS IN EFFECT while these last: ${changed.join(", ")}. The Sheet line keeps the unmodified stats.`);
    }
    const learned = v.jutsu.filter((j) => j.learned);
    const stored = v.jutsu.filter((j) => !j.learned);
    if (learned.length) out.push("LEARNED JUTSU (standing cost; the only techniques they can cast):", ...learned.map(jutsuLine));
    if (stored.length) out.push(`STORED, NOT CASTABLE: ${stored.map((j) => `${j.name} (${[j.rank, j.study ? `Studying ${j.study.done}/${j.study.need}` : "scroll or seen"].filter(Boolean).join(" · ")})`).join("; ")}`);
    if (state.headerTurn < state.turn) out.push("The last reply printed no header. Unless it was out of character, restore this one, updated:", h.raw);
  }
  if (settings.includeSyntax) out.push(SYNTAX);
  return out.join("\n");
}

function strip(content: LlmMessageDTO["content"]): LlmMessageDTO["content"] {
  if (typeof content === "string") return stripFooters(content);
  return content.map((p) => ("text" in p && typeof p.text === "string" ? { ...p, text: stripFooters(p.text) } : p));
}

/** Old footers out; the tracker block says the same thing, up to date. */
export const stripHistory = (messages: LlmMessageDTO[]) => messages.map((m) => (m.__isChatHistory ? { ...m, content: strip(m.content) } : m));

export function inject(messages: LlmMessageDTO[], text: string, depth: number): { messages: LlmMessageDTO[]; index: number } {
  const history = messages.flatMap((m, i) => (m.__isChatHistory ? [i] : []));
  const d = Math.max(0, Math.min(depth, history.length));
  const index = !history.length ? Math.max(0, messages.length - 1) : d === 0 ? history.at(-1)! + 1 : history[history.length - d]!;
  const out = [...messages];
  out.splice(index, 0, { role: "system", content: text });
  return { messages: out, index };
}
