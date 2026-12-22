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

export function lookup(name: string): CatalogEntry | null {
  const key = jutsuKey(name);
  return byKey.get(key) ?? byKey.get(ALIASES[key] ?? "") ?? byShort.get(key) ?? null;
}

export function search(query: string, limit = 12): CatalogEntry[] {
  const q = jutsuKey(query);
  if (q.length < 2) return [];
  const hits = [...byKey.values()].filter((e) => e.key.includes(q));
  const score = (e: CatalogEntry) => (e.key === q ? 0 : e.key.startsWith(q) ? 1 : 2) + (e.rank ? 0 : 0.5);
  return hits.sort((a, b) => score(a) - score(b) || a.name.length - b.name.length).slice(0, limit);
}
