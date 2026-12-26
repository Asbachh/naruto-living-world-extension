import rows from "../data/jutsu.json";
import { jutsuKey } from "./parse";
import type { Rank } from "./types";

/** Jutsu known to the 04_Jutsu lorebook; built by scripts/build-catalog.py. */
export interface CatalogEntry {
  key: string;
  name: string;
  rank: Rank | null;
  nature: string;
  kind: string;
  seals: string;
}

const ALIASES: Record<string, string> = { substitution: "body replacement", fireball: "fire release great fireball", kawarimi: "body replacement", henge: "transformation" };
const byKey = new Map<string, CatalogEntry>();
/** Name without its "Fire Release:" prefix, when only one technique has it. */
const byShort = new Map<string, CatalogEntry | null>();
for (const [name, rank, nature, kind, seals] of rows as string[][]) {
  const e: CatalogEntry = { key: jutsuKey(name!), name: name!, rank: (rank || null) as Rank | null, nature: nature!, kind: kind!, seals: seals! };
  if (!byKey.has(e.key)) byKey.set(e.key, e);
}
for (const e of byKey.values()) {
  const short = e.key.replace(/^\w+ release /, "");
  if (short !== e.key) byShort.set(short, byShort.has(short) ? null : e);
}

/** Names of two words or more by their first word, for finding them in a sentence. */
const byWord = new Map<string, Array<[string, CatalogEntry]>>();
for (const [key, e] of [...byKey, ...byShort]) if (e && key.includes(" ")) { const w = key.split(" ")[0]!; byWord.set(w, [...(byWord.get(w) ?? []), [key, e]]); }

export function lookup(name: string): CatalogEntry | null {
  const key = jutsuKey(name);
  return byKey.get(key) ?? byKey.get(ALIASES[key] ?? "") ?? byShort.get(key) ?? null;
}

const LEAD = /^(?:now |still |already )?(?:forming|casting|weaving|charging|readying|preparing|building|launching|firing|using|unleashing|finishing)\s+(?:(?:the|his|her|their|its|a|an|up|(?:hand )?(?:seals?|signs?) for)\s+)*/i;
/** The technique a line from the combat panel names, if the book has it. The longest name wins; a single word counts only straight after "forming" and the like. */
export function named(text: string): CatalogEntry | null {
  const bare = text.replace(LEAD, "");
  const exact = bare === text ? null : lookup(bare);
  if (exact) return exact;
  const line = ` ${jutsuKey(text)} `;
  let best: CatalogEntry | null = null, length = 0;
  for (const w of new Set(line.trim().split(" "))) for (const [key, e] of byWord.get(w) ?? []) if (key.length > length && line.includes(` ${key} `)) [best, length] = [e, key.length];
  return best;
}

export function search(query: string, limit = 12): CatalogEntry[] {
  const q = jutsuKey(query);
  if (q.length < 2) return [];
  const hits = [...byKey.values()].filter((e) => e.key.includes(q));
  const score = (e: CatalogEntry) => (e.key === q ? 0 : e.key.startsWith(q) ? 1 : 2) + (e.rank ? 0 : 0.5);
  return hits.sort((a, b) => score(a) - score(b) || a.name.length - b.name.length).slice(0, limit);
}
