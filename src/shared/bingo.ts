import { BINGO_TEXT } from "./bingo-info";
import { homeOf, samePerson } from "./cast";
import { entryOf, holds, now, parts, type Databook, type Page, type Part } from "./people";
import type { Header, LedgerRecord, Rank, TrackerState } from "./types";
import { bandOf, villageIn, villageName, type Village } from "./village";
import { isPlayer } from "./witness";
import { clockOf, worldOf, type Clock, type World } from "./world";

/**
 * The Bingo Book: who is wanted by now, what for and for how much, as far as
 * the character could read it. A line on the card's ledger outranks the books,
 * and the player's own entry comes from there alone.
 */

interface Entry { name: string; village: Village | null; fame: Part[]; lines: Record<string, Part[]> }
export const LISTED: Entry[] = BINGO_TEXT.trim().split(/^# /m).filter(Boolean).map((block) => {
  const [head = "", ...lines] = block.trim().split("\n"), [name = "", village = "", fame = ""] = head.split("|").map((x) => x.trim());
  return { name, village: village === "none" ? null : (village as Village), fame: fame ? parts(fame) : entryOf(name)?.fame ?? [], lines: Object.fromEntries(lines.map((l) => [l[0]!, parts(l.slice(2))])) };
});

/**
 * What the character gets to read: the posters on any notice board, the book a
 * village gives its chūnin and those above them, or what lies on the counter
 * of a bounty office, which deals in every village's list.
 */
export type Reader = "board" | "book" | "office";
const RANKED = /\b(?:ch[uū]nin|j[oō]nin|anbu|black ops|root|sannin|hunter-nin|(?:ho|kaze|mizu|rai|tsuchi)?kage)\b/i;
export function readerOf(h: Header, journey: TrackerState["journey"] = []): Reader {
  if (bandOf(h)?.struck || journey.some((x) => /\bbounty (?:station|office|exchange)|collection office/i.test(x.path.join(" ")))) return "office";
  const post = h.identity.split(/ — /)[0]!.split("|").slice(3).join("|");
  return RANKED.test(post) && !/\bgenin\b/i.test(post) ? "book" : "board";
}

export interface Wanted {
  name: string;
  you: boolean;
  village: Village | null;
  /** They left their village, so its mark is scratched through. */
  struck: boolean;
  shelf: "wanted" | "market" | "elsewhere" | "off";
  rank: Rank | null;
  /** In ryō, as text. Empty when nobody has named one. */
  price: string;
  by: string;
  crimes: string;
  advice: string;
  company: string;
  note: string;
  dead: boolean;
  /** Why they are crossed out. */
  end: string;
  secret: string;
  /** Techniques the character knows them for. */
  jutsu: string[];
  /** They have a page in the databook. */
  page: boolean;
  here: boolean;
  met: Page["met"];
  /** Killed in this campaign, so there is a price to be claimed. */
  claim: boolean;
  /** More than the character could read. Only for players who asked to see everything. */
  hidden: boolean;
}
export interface BingoBook {
  reader: Reader;
  /** Whose book it is. */
  home: Village | null;
  /** The character lives outside their village. */
  outlaw: boolean;
  /** The player's own entry. */
  you: Wanted | null;
  /** Why no village has listed the player, if the story has said so. */
  unlisted: string;
  list: Wanted[];
}

const UNLISTED = /^not (?:yet )?(?:listed|wanted)\b/i;
const PRICE = /(\d[\d,. ]*\d|\d)[ \t]*(million|thousand|k\b|m\b)?[ \t]*ry[oō]/i;
/** "C-rank, 800,000 ryō (For: burning a granary; By: Kirigakure)" */
export function readBounty(r: LedgerRecord): Pick<Wanted, "rank" | "price" | "by" | "crimes"> {
  const p = PRICE.exec(r.state), unit = p?.[2]?.toLowerCase() ?? "", times = unit.startsWith("m") ? 1e6 : unit ? 1e3 : 1;
  // "1,200,000" and "1.200.000" are whole; "1.5 million" isn't.
  const sum = p ? Number(times > 1 && /^\d+[.,]\d+$/.test(p[1]!) ? p[1]!.replace(",", ".") : p[1]!.replace(/[,. ]/g, "")) * times : 0;
  const part = (k: string) => new RegExp(`(?:^|;\\s*)${k}:\\s*([^;]+)`, "i").exec(r.cause)?.[1]?.trim() ?? "", what = part("for"), by = part("by");
  return { rank: (/\b([SABCDE])-?(?:rank|class)\b/i.exec(r.state)?.[1]?.toUpperCase() as Rank | undefined) ?? null, price: sum > 0 && Number.isFinite(sum) ? Math.round(sum).toLocaleString("en-US") : "", by, crimes: what || (by ? "" : r.cause) };
}

/** The player's own line on the ledger. */
export const ownBounty = (s: TrackerState): LedgerRecord | undefined => s.records.find((r) => r.kind === "bounty" && isPlayer(r.id, s.header?.name ?? ""));

export function bingoOf(s: TrackerState, book: Databook, { sheets = false }: { sheets?: boolean } = {}, w: World = worldOf(s)): BingoBook {
  const h = s.header;
  if (!h) return { reader: "board", home: null, outlaw: false, you: null, unlisted: "", list: [] };
  const clock: Clock = clockOf(s, w), band = bandOf(h), home = band?.village ?? villageIn(h.identity), reader = readerOf(h, s.journey), events = new Map(w.events.map((e) => [e.code, e]));
  const said = s.known.filter((r) => r.kind === "bounty"), used = new Set<LedgerRecord>();
  const pageOf = (name: string) => book.pages.find((p) => p.name === name) ?? book.pages.find((p) => samePerson(p.name, name));
  const about = (name: string, page = pageOf(name)) => ({
    secret: sheets ? page?.secret ?? "" : "", jutsu: page?.jutsu.filter((j) => j.how !== "hidden").slice(0, 4).map((j) => j.name) ?? [], page: !!page, here: page?.tier === "here", met: page?.met ?? null,
  });
  /** What the ledger says of someone comes before what the books say. */
  const told = (x: Wanted, r: LedgerRecord): Wanted => {
    const own = readBounty(r), off = !r.open;
    return { ...x, rank: own.rank ?? x.rank, price: own.price || x.price, by: own.by || x.by, crimes: off ? x.crimes : own.crimes || x.crimes, note: own.price && !x.you ? "" : x.note, hidden: false, ...(off ? { shelf: "off" as const, end: x.end || [r.state, r.cause].filter(Boolean).join(": ") } : !x.dead ? { end: "", shelf: x.shelf === "off" ? "wanted" as const : x.shelf } : {}) };
  };

  const list = LISTED.flatMap((e): Wanted[] => {
    if (isPlayer(e.name, h.name)) return [];
    const at = (k: string) => now(e.lines[k] ?? [], clock)?.text ?? "", where = at("i"), line = said.find((r) => samePerson(r.id, e.name));
    if (line) used.add(line);
    if (!where && !line) return [];
    const listed = where === "*" || (!!home && where.split(", ").includes(home)), market = where === "market", fame = now(e.fame, clock)?.text, public_ = fame === "*" || (fame === "^" && !!home && home === e.village);
    // "there" is for whoever took part in the event, others learn of it only if their village would know.
    const k = [...(e.lines.k ?? [])].reverse().find((p) => holds(p, clock)), aside = !!k && (k.text === home || (k.text === "there" && !!events.get(String(k.from))?.withYou));
    const mayRead = reader === "office" || (listed && (reader === "book" || public_)) || (market && reader === "book" && clock.told(7209102)) || aside;
    if (!mayRead && !sheets && !line) return [];
    const page = pageOf(e.name), row = entryOf(e.name), rank = row && now(row.r, clock), lost = page?.rank === "Dead", dead = page ? page.dead : !!rank?.dead, gone = dead || !!at("e");
    // Only a bounty office crosses out an honest man.
    if (market && gone && reader !== "office" && !line && !sheets) return [];
    const x: Wanted = {
      name: e.name, you: false, village: e.village, // Those a village only fears, "k" or a mere price, still serve their own.
      struck: !market && !e.lines.k && !!e.village, shelf: gone ? "off" : market ? "market" : e.lines.k && !listed ? "elsewhere" : "wanted",
      rank: (at("c") || null) as Rank | null, price: at("p"), by: at("b"), crimes: at("f"), advice: gone || (reader === "board" && !sheets && !aside) ? "" : at("o"), company: at("m"), note: at("n"),
      dead, end: !gone ? "" : dead ? (lost ? page?.last?.cause || "Dead" : rank?.text || "Dead") : at("e"), claim: lost && !!page?.met, hidden: !mayRead && !line, ...about(e.name, page),
    };
    return [line ? told(x, line) : x];
  });

  const made = (r: LedgerRecord, you: boolean): Wanted => {
    const page = you ? undefined : pageOf(r.id), from = you ? home : page?.village ?? homeOf(r.id) ?? null;
    return told({
      name: you ? h.name : page?.name ?? r.id, you, village: from, struck: you ? !!band?.struck : /missing-nin|rogue/i.test(`${page?.rank ?? ""} ${r.state} ${r.cause}`), shelf: page?.dead ? "off" : "wanted", rank: null, price: "", by: "", crimes: "", advice: "", company: "", note: "",
      dead: !!page?.dead, end: page?.dead ? page.last?.cause || page.rank || "Dead" : "", claim: page?.rank === "Dead" && !!page.met, hidden: false, ...about(r.id, page),
    }, r);
  };
  for (const r of said) if (!used.has(r) && !isPlayer(r.id, h.name) && !UNLISTED.test(r.state)) list.push(made(r, false));
  const mine = said.find((r) => isPlayer(r.id, h.name)), none = !!mine && UNLISTED.test(mine.state);

  const order = "SABCDE", worth = (x: Wanted) => Number(x.price.replace(/,/g, ""));
  list.sort((a, b) => Number(a.hidden) - Number(b.hidden) || order.indexOf(a.rank ?? "E") - order.indexOf(b.rank ?? "E") || worth(b) - worth(a));
  return { reader, home, outlaw: !!band?.struck, you: mine && !none ? made(mine, true) : null, unlisted: none ? mine.cause : "", list };
}

/**
 * For the AI, and only while the character lives outside a village or is in
 * somebody's book: the card has rules for the entry but no place to keep it,
 * so a price would drift from one reply to the next.
 */
export function bountyNote(s: TrackerState): string {
  const h = s.header, mine = ownBounty(s);
  if (!h) return "";
  if (mine) return mine.open ? `BINGO BOOK: ${h.name}'s entry is on the ledger. When a deed changes it, print the new one there in the same form.` : "";
  const band = bandOf(h);
  if (!band?.struck) return "";
  return `BINGO BOOK: ${h.name} lives outside ${band.village ? villageName(band.village) : "the village"}, and the ledger doesn't say whether anyone has listed them. Put it on your next reply's [LEDGER Day N] line, by the card's own rules (it starts small, and it is often wrong). If a village has listed them: Bingo Book ${h.name}: none → [class]-rank, [price] ryō (For: what they are said to have done; By: who pays). If nobody has: Bingo Book ${h.name}: none → not listed (why), until somebody does.`;
}
