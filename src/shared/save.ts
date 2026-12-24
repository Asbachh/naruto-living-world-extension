import type { Jutsu, TrackerState } from "./types";
import { stripFooters } from "./parse";
import { costOf } from "./rules";

export const RESUME = "Naruto_Start_Continuer\nResume";
const safe = (s: string) => s.replace(/[|;\r\n]+/g, " ").replace(/\s+/g, " ").trim();

function jutsuLine(j: Jutsu): string {
  const f = [safe(j.name), j.rank ?? "", safe(j.nature), j.kind ? `kind ${safe(j.kind)}` : "", j.study ? `${j.stage} ${j.study.done}/${j.study.need}` : j.stage,
    j.base !== null && j.baseFrom !== "rank" ? `base ${j.base}` : "", j.perClone ? `clone ${j.perClone}` : "", j.seals ? `seals ${safe(j.seals)}` : "", j.from ? `from ${safe(j.from)}` : ""];
  return `JUTSU ${f.filter(Boolean).join(" | ")}`;
}

/** Lines that keep base costs and stored jutsu exact when this extension reads the save back. */
export const stateLines = (s: TrackerState) => s.jutsu.map(jutsuLine);

/**
 * A save in the card's own format, so Naruto_Start_Continuer restores it. If
 * the card printed a full save earlier in the chat, that save is the starting
 * point and every ledger line since is added; otherwise the ledger lines carry
 * what changed. Blocks nobody has recorded are left out: the card reads a
 * missing block as unknown, not as reset.
 */
export function buildSave(s: TrackerState): string | null {
  if (!s.header) return null;
  const known = s.jutsu.map((j) => {
    const cost = costOf(j, s.header).standing;
    return [safe(j.name), j.rank ?? "?", cost ?? "?", j.study ? `${j.stage} ${j.study.done}/${j.study.need}` : j.stage, `seals: ${safe(j.seals) || "none"}`, safe(j.from)].filter((x) => x !== "").join(" | ");
  });
  // This line replaces the card's own, so the contracts it listed have to be on it too.
  const pacts = s.records.filter((r) => r.kind === "contract").map((r) => [safe(r.id), safe(r.state), r.met?.map(safe).join(", ") || "none", safe(r.owed ?? "") || "none"].join(" — "));
  const sheet = `- Sheet beyond the header: ${[...known, ...(pacts.length ? [`Contracts: ${pacts.join("; ")}`] : [])].join("; ") || "none"}`;
  const since = s.log.filter((l) => !s.cardSave || l.turn > s.cardSave.turn);
  const ledger = since.length ? `LEDGER LINES${s.cardSave ? " SINCE THIS SAVE" : ""} (later lines win):\n${since.map((l) => `[LEDGER ${l.day}] ${l.text}`).join("\n")}\n` : "";
  let middle: string;
  if (s.cardSave) {
    middle = stripFooters(s.cardSave.text).replace(/^[\s\S]*?\n\*\*\*[ \t]*\r?\n/, "").replace(/===END_SAVE===[\s\S]*$/, "").trimEnd();
    // Drop ledger lines a previous extension save already folded in, then keep them once.
    const at = middle.search(/^LEDGER LINES/m);
    const earlier = at >= 0 ? middle.slice(at) : "";
    if (at >= 0) middle = middle.slice(0, at).trimEnd();
    const sheetRow = /^- Sheet beyond the header:[\s\S]*?(?=\n- [A-Z]|$(?![\s\S]))/m;
    middle = sheetRow.test(middle) ? middle.replace(sheetRow, () => sheet) : `${middle}\n${sheet}`;
    if (earlier) middle += `\n${earlier}`;
  } else {
    middle = `OPERATIONAL STATE:\n${sheet}\n- Last moment: ${s.header.scene || "see Current Scene"}`;
  }
  return `===NARUTO_CAMPAIGN_SAVE===\n${s.header.raw}\n${middle}\n${ledger}<shinobi>\n${stateLines(s).join("\n")}\n</shinobi>\n===END_SAVE===`;
}
