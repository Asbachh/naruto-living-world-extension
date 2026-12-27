import { partyOf, presentIn, samePerson, shortName } from "./cast";
import { pastHeader } from "./parse";
import type { CombatPanel, Header, LedgerRecord } from "./types";

/**
 * What the player's character could know of the card's ledger. The card writes
 * down everything that changes, off-screen moves included, and the page shows
 * only what somebody could have told, or shown, the character. When it isn't
 * clear, it stays hidden.
 */
export interface Scene {
  name: string;
  /** Village, post and allegiance, as the header has them. */
  post: string;
  /** Whether someone was with the character during this reply. */
  there: (name: string) => boolean;
  /** The story itself, without the header and the ledger. */
  prose: string;
  /** Codes of story quests that have been on the Quests line. */
  quests: ReadonlySet<string>;
  /** Records from a save, where nobody can tell any more who was there. */
  restored: boolean;
}

/** The card's own names for factions. Any other operation belongs to the character's own group. */
const FACTION = /^OP-(?:AKATSUKI|ROOT|ANBU|HOKAGE|ELDERS?|SOUND|SAND|CLOUD|STONE|MIST|RAIN|ALLIED)-/i;
const MODE = /\b(FALSE BELIEF|UNAWARE|WITNESSED|TOLD|INFERRED|RUMOU?R|SUSPECTED)\b/i;

export const isPlayer = (name: string, player: string) => samePerson(name, player) || /^(?:you|player|the player|\{\{user\}\})$/i.test(name.trim());
export const says = (text: string, name: string) => [name, shortName(name)].some((n) => n.length > 1 && new RegExp(`(?<![\\p{L}-])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "u").test(text));

/** Each header is read twice, for its own reply and for the next. */
const companies = new WeakMap<Header, string[]>();
function company(h: Header): string[] {
  const known = companies.get(h);
  if (known) return known;
  const party = partyOf(h.party).names, all = [...party, ...presentIn(h.scene, party)];
  companies.set(h, all);
  return all;
}

export function sceneOf(h: Header, before: Header | null, combat: CombatPanel | null, text: string, quests: ReadonlySet<string>, restored: boolean): Scene {
  // Someone who leaves during the reply is on the header before it, and someone who arrives is on this one.
  const heads = [h, ...(before && !restored ? [before] : [])];
  let people: string[] | null = null;
  return {
    name: h.name, post: `${h.identity} ${h.allegiance}`, quests, restored,
    there: (name) => (people ??= [...heads.flatMap(company), ...(combat?.fighters ?? []).map((f) => f.name)]).some((x) => samePerson(x, name)),
    prose: pastHeader(text).replace(/^[ \t]*\[LEDGER [^\r\n]*$/gm, ""),
  };
}

/** The mode in which a save's list of holders says the character knows something: "Sora TOLD, Danzō SUSPECTED". */
export function modeIn(holders: string, player: string): string {
  for (const part of holders.split(/,|\band\b|\/|\+/)) {
    const mode = part.match(MODE);
    if (mode && says(part, player)) return mode[1]!.toUpperCase();
  }
  return "";
}

/** The record as the character knows it, or null for one they'd have no way of knowing. */
export function witnessed(r: LedgerRecord, s: Scene): LedgerRecord | null {
  const me = (n: string) => isPlayer(n, s.name);
  const here = s.there;
  switch (r.kind) {
    // The Quests line prints only what the character is part of or could join.
    case "mission": return !r.id.startsWith("#7") || s.quests.has(r.id) ? r : null;
    case "operation": {
      const org = r.id.replace(/^OP-|-\d+$/g, "");
      return !FACTION.test(r.id) || (/^(?:AKATSUKI|ROOT|ANBU)$/.test(org) && new RegExp(`\\b${org}\\b`, "i").test(s.post)) ? r : null;
    }
    case "knowledge": {
      if (!r.who) {
        // A save writes the fact itself and who holds it. Who else does isn't theirs to see.
        const mode = modeIn(r.cause, s.name);
        return mode && mode !== "UNAWARE" ? { ...r, who: s.name, state: mode, cause: "", fact: r.state } : null;
      }
      if (me(r.who)) return /^UNAWARE\b/i.test(r.state) ? null : { ...r, who: s.name };
      return here(r.who) && says(r.cause, s.name) ? r : null;
    }
    case "person": return me(r.id) || here(r.id) ? r : null;
    case "bond": return me(r.id) || here(r.id) || here(r.who) || (me(r.who) && (s.restored || says(s.prose, r.id))) ? r : null;
    case "undertaking": {
      const owner = r.id.replace(/^Q-|-\d+$/g, "").replace(/-/g, " ");
      // "Q-OWN" and "Q-SIDE" are the card's names for the character's own stories. "Q-NARUTO-01" is Naruto's business; "Q-TEAM7-01" is the team's.
      return me(owner) || /^(?:OWN|SIDE)$/.test(owner) || !/^\p{L}+(?: \p{L}+)?$/u.test(owner) || here(owner) ? r : null;
    }
    default: return r;
  }
}

/** A ledger entry in no format the page knows: shown unless it points at something hidden. */
export const plainSeen = (item: string, s: Scene): boolean =>
  !/\bOP-[A-Z]|\bK-\d|\boff-?screen\b|\bin the background\b|\bunseen\b/i.test(item) && [...item.matchAll(/#7\d{6}/g)].every((m) => s.quests.has(m[0]));
