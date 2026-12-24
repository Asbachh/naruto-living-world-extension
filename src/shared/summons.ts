import { costOf, baseGuess, type CostView } from "./rules";
import { lookup } from "./catalog";
import { castText } from "./clash";
import { parseRecord, splitLedger } from "./records";
import type { Header, Jutsu, LedgerRecord, Rank, TrackerState } from "./types";

/** Summoning contracts, by the card's own entry: standing with a clan, and what will answer at each size. */
export const STANDINGS = ["Unknown", "Tolerated", "Recognised", "Trusted", "Honoured"] as const;
export type Standing = (typeof STANDINGS)[number];
export const standingOf = (text: string): Standing | null => {
  const word = text.match(/\b(unknown|tolerated|recogni[sz]ed|trusted|honou?red)\b/i)?.[1]!.toLowerCase();
  return word ? STANDINGS.find((s) => s.toLowerCase().startsWith(word.slice(0, 3))) ?? null : null;
};

export interface Clan {
  /** How a sentence names one of them. */
  one: string;
  home: string;
  boss: string;
  members: string[];
}
/** The clans the card names. */
export const CLANS = {
  toad: { one: "toad", home: "Mount Myōboku", boss: "Gamabunta", members: ["Gamabunta", "Gamakichi", "Gamatatsu", "Gamahiro", "Gamaken", "Fukasaku", "Shima", "Gerotora", "Gamamaru"] },
  slug: { one: "slug", home: "Shikkotsu Forest", boss: "Katsuyu", members: ["Katsuyu"] },
  snake: { one: "snake", home: "Ryūchi Cave", boss: "Manda", members: ["Manda", "Aoda"] },
  hound: { one: "ninja hound", home: "", boss: "", members: ["Pakkun", "Bull", "Urushi", "Shiba", "Bisuke", "Akino", "Ūhei", "Guruko"] },
  monkey: { one: "monkey", home: "", boss: "Enma", members: ["Enma"] },
  salamander: { one: "salamander", home: "", boss: "Ibuse", members: ["Ibuse"] },
  hawk: { one: "hawk", home: "", boss: "", members: [] },
  tortoise: { one: "ninja tortoise", home: "", boss: "", members: [] },
  cat: { one: "ninja cat", home: "", boss: "", members: [] },
} satisfies Record<string, Clan>;
export type ClanKey = keyof typeof CLANS;
const CLAN_WORDS: Array<[ClanKey, RegExp]> = [
  ["toad", /\b(?:toads?|frogs?|gama\w*|my[oō]boku)\b/i], ["slug", /\b(?:slugs?|katsuyu|shikkotsu\w*)\b/i], ["snake", /\b(?:snakes?|serpents?|vipers?|manda|ry[uū]chi\w*)\b/i],
  ["hound", /\b(?:ninken|hounds?|dogs?|wolf|wolves)\b/i], ["monkey", /\b(?:monkeys?|apes?|enma)\b/i], ["salamander", /\b(?:salamanders?|ibuse)\b/i],
  ["hawk", /\b(?:hawks?|falcons?|eagles?)\b/i], ["tortoise", /\b(?:tortoises?|turtles?|ningame)\b/i], ["cat", /\b(?:cats?|ninneko|ninby[oō])\b/i],
];
export const clanIn = (text: string): ClanKey | null => CLAN_WORDS.find(([, re]) => re.test(text))?.[0] ?? null;

export interface Size {
  size: "Small" | "Medium" | "Boss";
  what: string;
  /** Chakra for you right now; two numbers when the card gives two ranks. */
  cost: number[];
  /** Why it can't be called now. */
  blocks: string[];
  answer: string;
  willing: boolean;
  /** What the button writes; empty when it can't be called. */
  say: string;
}
export interface Contract {
  name: string;
  clan: ClanKey | null;
  standing: Standing | null;
  day: string;
  cause: string;
  met: string[];
  owed: string;
  history: Array<{ day: string; standing: string; cause: string }>;
  sizes: Size[];
  /** What the player's Summoning is worth: its stage, or empty when it hasn't been learned. */
  stage: string;
}

const isSummoning = (j: Pick<Jutsu, "name">) => /^summoning(?: technique| jutsu)?$/i.test(j.name.trim());
/** The technique behind every contract, as the player knows it or as the book prints it. */
function summoning(s: TrackerState): { j: Jutsu; learned: boolean } | null {
  const mine = s.jutsu.find(isSummoning), book = lookup("Summoning Technique");
  if (mine) return { j: { ...mine, seals: mine.seals || book?.seals || "" }, learned: mine.stage !== "Stored" && mine.stage !== "Studying" };
  return book && { learned: false, j: { key: book.key, name: "Summoning", rank: book.rank, nature: "", kind: book.kind, seals: book.seals, stage: "Usable", study: null, base: null, baseFrom: null, perClone: null, printed: null, from: "", touched: 0 } };
}
/** The card allows no colossal summons in tunnels. */
const TIGHT = /\b(?:tunnels?|underground|subterranean|sewers?|catacombs?|mineshaft)\b/i;
export const knowsSummoning = (s: TrackerState) => !!summoning(s)?.learned;

function sizesOf(s: TrackerState, standing: Standing | null, clan: Clan | null, name: string): Size[] {
  const own = summoning(s), h: Header | null = s.header;
  if (!own) return [];
  // The chakra put in sets the size; the technique itself stays C-rank, so a boss is dear, not "above your style".
  const price = (rank: Rank): CostView => costOf({ ...own.j, stage: own.learned ? own.j.stage : "Usable", base: rank === "C" && own.j.base !== null && own.j.baseFrom !== "rank" ? own.j.base : baseGuess(rank), baseFrom: "rank", printed: null }, h);
  const at = standing ? STANDINGS.indexOf(standing) : 0, one = clan?.one ?? `summon from ${name}`;
  const row = (size: Size["size"], what: string, ranks: Rank[], answer: string, willing: boolean, call: string): Size => {
    const costs = ranks.map(price), first = costs[0]!;
    const blocks = own.learned ? [...first.blocks, ...(size === "Boss" && h && TIGHT.test([...h.place, h.scene].join(" ")) ? ["No room for a boss down here"] : [])] : [];
    return { size, what, cost: costs.map((c) => c.now ?? c.standing ?? 0), blocks, answer, willing, say: own.learned && !blocks.length ? castText(own.j, h, ` to call ${call}`) : "" };
  };
  const boss = clan?.boss ?? "";
  return [
    row("Small", "A messenger or scout", ["C"], "Can answer", true, `a small ${one}`),
    row("Medium", "A fighter", ["B"], "Can answer", true, `a ${one} big enough to fight`),
    row("Boss", boss || "The clan's strongest", ["A", "S"], at >= 2 ? "Comes willingly" : at === 1 ? "Comes angry and may leave" : "Won't come willingly", at >= 2, boss || `the boss of ${name}`),
  ];
}

/** Every contract on the ledger, newest change first. */
export function contractsOf(s: TrackerState): Contract[] {
  const own = summoning(s);
  const past = s.log.flatMap((l) => splitLedger(l.text).map(parseRecord).filter((r): r is LedgerRecord => r?.kind === "contract").map((r) => ({ ...r, day: l.day })));
  // Whoever is in the scene or the fight has been met too.
  const seen = [s.header?.scene ?? "", ...(s.combat?.fighters ?? []).map((f) => f.name), ...s.records.filter((r) => r.kind === "person" || r.kind === "bond").flatMap((r) => [r.id, r.who])].join(" · ");
  return s.records.filter((r) => r.kind === "contract").reverse().map((r) => {
    const clan = clanIn(r.id), about = clan ? CLANS[clan] : null, standing = standingOf(r.state), mine = past.filter((p) => p.key === r.key);
    const told = [seen, ...mine.map((p) => p.cause), r.cause].join(" · ");
    const met = [...(r.met ?? [])];
    for (const m of about?.members ?? []) if (new RegExp(`(?<![\\p{L}])${m}(?![\\p{L}])`, "u").test(told) && !met.some((x) => x.includes(m))) met.push(m);
    return { name: r.id, clan, standing, day: r.day, cause: r.cause, met, owed: r.owed ?? "", history: mine.reverse().map((p) => ({ day: p.day, standing: standingOf(p.state) ?? p.state, cause: p.cause })), sizes: sizesOf(s, standing, about, r.id), stage: own?.learned ? own.j.stage : "" };
  });
}
