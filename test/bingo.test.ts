import { describe, expect, test } from "bun:test";
import { renderBook } from "../src/frontend/book";
import { buildView, fold } from "../src/shared/engine";
import { bingoOf, bountyNote, LISTED, readBounty } from "../src/shared/bingo";
import { databookOf, entryOf } from "../src/shared/people";
import { renderTracker } from "../src/shared/prompt";
import { parseRecord } from "../src/shared/records";
import { buildSave, RESUME } from "../src/shared/save";
import { knownOf, worldOf } from "../src/shared/world";
import { DEFAULT_SETTINGS } from "../src/shared/types";
import { msgs, reply, START, type H } from "./fixtures";

interface W extends H { ch?: string; arc?: string; quests?: string; scene?: string; home?: string; rank?: string; who?: string; place?: string }
const dress = (t: string, o: W) => {
  t = t.replace("Chapter 4", `Chapter ${o.ch ?? "4"}`).replace("NS-ARC-01", o.arc ?? "NS-ARC-01").replace("LW_CURRENT", `Quests: ${o.quests ?? "none"}\nLW_CURRENT`)
    .replace("Kakashi Hatake, Sakura Haruno at the posts", o.scene ?? "alone at the posts").replace("Bond / Party: Team 7", "Bond / Party: none");
  if (o.place) t = t.replace("Land of Fire → Konohagakure → Training Grounds → Training Ground 3", o.place);
  if (o.home) t = t.replace("Konoha orphan | Konoha Genin, Team 7 reserve — Allegiance: Konohagakure", `Born in ${o.home} | ${o.home} Genin — Allegiance: ${o.home}`);
  if (o.rank) t = t.replace(/· Genin\)/, `· ${o.rank})`).replace(/(Konoha|\w+gakure) Genin(?:, Team 7 reserve)?/, `$1 ${o.rank}`);
  if (o.who) t = t.replace("Sora Takahashi | Age", `${o.who} | Age`);
  return t;
};
const at = (o: W = {}, ledger: string[] = [], prose?: string) => dress(reply(o, ledger, prose), o);
const run = (...t: string[]) => fold(msgs(START, ...t.flatMap((x, i) => (i ? ["go", x] : [x])))).state;
type S = ReturnType<typeof run>;
const bingo = (s: S, sheets = false) => bingoOf(s, databookOf(s, knownOf(s), { sheets }), { sheets });
const find = (s: S, name: string, sheets = false) => bingo(s, sheets).list.find((x) => x.name === name);
const names = (s: S, shelf?: string) => bingo(s).list.filter((x) => !shelf || x.shelf === shelf).map((x) => x.name);
const ROGUE = "Missing-nin of Konohagakure";
const LATE = { arc: "NS-ARC-08", ch: "300" };

describe("the entries", () => {
  test("nobody is in it twice, everybody is somebody, and dates point somewhere", () => {
    const codes = new Set(worldOf(run(at())).events.map((e) => e.code));
    expect(new Set(LISTED.map((e) => e.name)).size).toBe(LISTED.length);
    for (const e of LISTED) {
      expect([e.name, e.fame.length > 0, !!e.lines.i, !!e.lines.f]).toEqual([e.name, true, true, true]);
      if (entryOf(e.name)) expect(entryOf(e.name)!.village).toBe(e.village);
      for (const p of Object.values(e.lines).flat()) if (p.from > 99) expect([e.name, p.from, codes.has(String(p.from))]).toEqual([e.name, p.from, true]);
    }
  });
  test("only sourced prices are there", () => {
    expect(LISTED.filter((e) => e.lines.p).map((e) => `${e.name} ${e.lines.p![0]!.text}`).sort()).toEqual(["Asuma Sarutobi 35,000,000", "Chiriku 30,000,000", "Gosunkugi 3,000,000", "Utakata 50,000,000"]);
  });
  test("no two parts of a line start at the same time, and later ones come later", () => {
    for (const e of LISTED) for (const [k, list] of Object.entries(e.lines)) expect([e.name, k, new Set(list.map((p) => p.from)).size]).toEqual([e.name, k, list.length]);
  });
});

describe("who gets to read what", () => {
  test("a genin reads posters, a chūnin the book, and a bounty office deals in everybody", () => {
    expect(bingo(run(at())).reader).toBe("board");
    expect(bingo(run(at({ rank: "Chūnin" }))).reader).toBe("book");
    expect(bingo(run(at({ rank: "Special Jōnin" }))).reader).toBe("book");
    expect(bingo(run(at({ rank: ROGUE }))).reader).toBe("office");
    expect(bingo(run(at({ place: "Land of Fire → Land of Fire Bounty Station" }), at({ day: 4 }))).reader).toBe("office");
  });
  test("posters show the famous, and give no advice", () => {
    const s = run(at());
    expect(names(s)).toEqual(expect.arrayContaining(["Itachi Uchiha", "Orochimaru", "Zabuza Momochi"]));
    expect(names(s)).not.toContain("Gōzu");
    expect(find(s, "Itachi Uchiha")).toMatchObject({ rank: "S", by: "Konohagakure", price: "", struck: true, advice: "" });
    expect(find(run(at({ rank: "Jōnin" })), "Itachi Uchiha")!.advice).toMatch(/run/i);
  });
  test("each village has its own book", () => {
    const leaf = run(at({ rank: "Jōnin" })), stone = run(at({ home: "Iwagakure", rank: "Jōnin" })), mist = run(at({ home: "Kirigakure", rank: "Jōnin" }));
    expect(names(leaf)).not.toContain("Deidara");
    expect(names(stone)).toContain("Deidara");
    expect(names(mist)).toContain("Kakashi Hatake");
    expect(find(mist, "Kakashi Hatake")).toMatchObject({ struck: false, shelf: "wanted" });
    expect(names(leaf)).not.toContain("Kakashi Hatake");
  });
  test("whoever fought Zabuza with him knows Kakashi is in the Mist's book", () => {
    const there = run(at({ ch: "12", quests: "#7101106 Demon of the Hidden Mist active" }), at({ day: 9, ch: "20" }));
    expect(find(there, "Kakashi Hatake")).toMatchObject({ shelf: "elsewhere", by: "Kirigakure" });
  });
  test("prices on honest people are the black market's", () => {
    expect(names(run(at(LATE)), "market")).toEqual([]);
    const mourning = { arc: "NS-ARC-09", ch: "335", day: 900 };
    expect(names(run(at({ ...mourning, rank: "Jōnin" })))).not.toContain("Asuma Sarutobi");
    expect(find(run(at({ ...mourning, rank: ROGUE })), "Asuma Sarutobi")).toMatchObject({ shelf: "off", dead: true });
    const s = run(at({ ...LATE, rank: ROGUE }));
    expect(names(s, "market")).toEqual(["Asuma Sarutobi", "Chiriku"]);
    expect(find(s, "Asuma Sarutobi")).toMatchObject({ price: "35,000,000", struck: false });
    expect(names(s, "elsewhere")).toEqual(["Kakashi Hatake"]); // the Mist's book, and no outlaw
  });
  test("asking to see everything shows the rest, marked", () => {
    const s = run(at());
    expect(find(s, "Asuma Sarutobi", true)).toMatchObject({ hidden: true, price: "35,000,000" });
    expect(find(s, "Itachi Uchiha", true)!.secret).toMatch(/orders/);
    expect(find(s, "Itachi Uchiha")!.secret).toBe("");
    expect(JSON.stringify(bingo(s))).not.toMatch(/Asuma|Kakuzu|orders/);
  });
  test("the player isn't in their own list as somebody else", () => {
    expect(names(run(at({ who: "Itachi Uchiha", rank: ROGUE })))).not.toContain("Itachi Uchiha");
  });
});

describe("the book follows the story", () => {
  test("the dead are crossed out once the news is there", () => {
    expect(find(run(at()), "Zabuza Momochi")).toMatchObject({ shelf: "wanted", dead: false });
    const z = find(run(at(LATE)), "Zabuza Momochi")!;
    expect(z).toMatchObject({ shelf: "off", dead: true, claim: false });
    expect(z.end).toMatch(/Bridge/);
  });
  test("Sasuke's entry grows, and goes", () => {
    const book = (arc: string, ch: string) => find(run(at({ arc, ch, rank: "Jōnin" })), "Sasuke Uchiha");
    expect(book("NS-ARC-03", "120")).toBeUndefined();
    expect(book("NS-ARC-08", "300")).toMatchObject({ rank: null, by: "Konohagakure", advice: "Bring him back alive" });
    expect(book("NS-ARC-16", "520")).toMatchObject({ rank: "S", by: "All five great villages" });
    expect(book("NS-ARC-16", "520")!.crimes).toMatch(/Danzō/);
    expect(find(run(at({ arc: "NS-ARC-08", ch: "300" })), "Sasuke Uchiha")).toBeUndefined(); // kept quiet
    expect(find(run(at({ arc: "NS-ARC-16", ch: "520" })), "Sasuke Uchiha")).toBeDefined();
  });
  test("what never happened isn't in it", () => {
    const kept = run(at({ arc: "NS-ARC-08", ch: "300", rank: "Jōnin" }, ["#9105101 → ACTIVE (Sasuke came home)"]), at({ day: 4, arc: "NS-ARC-08", ch: "300", rank: "Jōnin" }));
    expect(find(kept, "Sasuke Uchiha")).toBeUndefined();
  });
  test("whoever was spared stays wanted", () => {
    const s = run(at({ ...LATE, scene: "Zabuza Momochi on the bridge" }), at({ day: 4, ...LATE }));
    expect(find(s, "Zabuza Momochi")).toMatchObject({ shelf: "wanted", dead: false });
  });
  test("a death in this campaign leaves a price to claim", () => {
    const s = run(at({ scene: "Zabuza Momochi on the bridge" }, ["NPC Zabuza Momochi: the bridge → DEAD (cut down by Sora, Day 3)"], "Zabuza Momochi falls."), at({ day: 4 }));
    expect(find(s, "Zabuza Momochi")).toMatchObject({ shelf: "off", dead: true, claim: true });
  });
  test("nothing from the story's present is there in a past age, and Gaiden has its own", () => {
    expect(bingo(run(at({ arc: "NS-HIST-WAR1", rank: "Jōnin" }))).list).toEqual([]);
    const gaiden = bingo(run(at({ arc: "NS-ARC-06", ch: "240", rank: "Jōnin" })));
    expect(gaiden.list.map((x) => x.name)).toEqual(["Minato Namikaze"]);
    expect(gaiden.list[0]).toMatchObject({ shelf: "elsewhere", by: "Iwagakure", struck: false });
  });
});

describe("the ledger", () => {
  test("reads a price however it is written", () => {
    const price = (t: string) => readBounty(parseRecord(`Bingo Book Sora Takahashi: ${t}`)!).price;
    expect(price("none → C-rank, 800,000 ryō")).toBe("800,000");
    expect(price("B-rank, 1.5 million ryo")).toBe("1,500,000");
    expect(price("2.000.000 ryō")).toBe("2,000,000");
    expect(price("B-rank, 900k ryō")).toBe("900,000");
    expect(price("C-rank, no price yet")).toBe("");
    expect(parseRecord("Bounty: [Kisame]: 10 million ryō → struck off (dead)")).toMatchObject({ kind: "bounty", id: "Kisame", open: false });
  });
  test("overrides the books, and adds people they have never heard of", () => {
    const s = run(at({}, ["Bingo Book Zabuza Momochi: none → A-rank, 12,000,000 ryō (For: the Mizukage; By: Kirigakure)", "Bingo Book [Rei Kurogane]: none → B-rank, 2 million ryō (For: arson; By: Sunagakure)"]));
    expect(find(s, "Zabuza Momochi")).toMatchObject({ rank: "A", price: "12,000,000", crimes: "the Mizukage" });
    expect(find(s, "Rei Kurogane")).toMatchObject({ rank: "B", price: "2,000,000", by: "Sunagakure", crimes: "arson", page: false });
    const off = run(at({}, ["Bingo Book Zabuza Momochi: S-rank → struck off (pardoned by the Mizukage)"]));
    expect(find(off, "Zabuza Momochi")).toMatchObject({ shelf: "off", dead: false, end: "struck off: pardoned by the Mizukage" });
  });
});

describe("the player's own page", () => {
  const rogue = (day: number, ledger: string[] = []) => at({ day, rank: ROGUE }, ledger);
  const LINE = "Bingo Book Sora Takahashi: none → C-rank, 800,000 ryō (For: deserting, and a fire they didn't start; By: Konohagakure)";
  test("is there once the ledger has it", () => {
    const none = bingo(run(rogue(3)));
    expect(none).toMatchObject({ outlaw: true, you: null, unlisted: "" });
    const s = run(rogue(3, [LINE]));
    expect(bingo(s).you).toMatchObject({ you: true, rank: "C", price: "800,000", by: "Konohagakure", crimes: "deserting, and a fire they didn't start", struck: true, shelf: "wanted" });
    expect(names(s)).not.toContain("Sora Takahashi");
    const more = run(rogue(3, [LINE]), rogue(9, ["Bingo Book Sora Takahashi: C-rank, 800,000 ryō → A-rank, 9 million ryō (For: a jōnin's death; By: Konohagakure)"]));
    expect(bingo(more).you).toMatchObject({ rank: "A", price: "9,000,000" });
  });
  test("the AI is asked for it once, and only while it is missing", () => {
    expect(bountyNote(run(at()))).toBe("");
    expect(renderTracker(buildView(run(at())))).not.toContain("BINGO BOOK");
    expect(renderTracker(buildView(run(rogue(3))))).toContain("BINGO BOOK");
    expect(bountyNote(run(rogue(3)))).toContain("Bingo Book Sora Takahashi: none →");
    expect(bountyNote(run(rogue(3, [LINE])))).not.toContain("none →");
    const not = run(rogue(3, ["Bingo Book Sora Takahashi: none → not listed (nobody has noticed they're gone)"]));
    expect(bingo(not)).toMatchObject({ you: null, unlisted: "nobody has noticed they're gone" });
    expect(bountyNote(not)).not.toContain("none →");
  });
  test("a save keeps it, and other people's", () => {
    const s = run(rogue(3, [LINE, "Bingo Book Rei Kurogane: none → B-rank, 2 million ryō (For: arson; By: Sunagakure)"])), save = buildSave(s)!;
    const back = fold([{ id: "a", index: 0, isUser: true, text: `${RESUME}\n${save}` }]).state;
    expect(bingo(back).you).toEqual(bingo(s).you);
    expect(find(back, "Rei Kurogane")).toEqual(find(s, "Rei Kurogane"));
    expect(back.records.filter((r) => r.kind === "bounty")).toHaveLength(2);
  });
});

describe("the page", () => {
  const ui = (o = {}) => ({ tab: "people", person: null, book: "wanted", poster: null, village: "", filter: "", open: {}, ...o }) as any;
  const html = (s: S, o = {}, sheets = false) => {
    const book = databookOf(s, knownOf(s), { sheets });
    return renderBook({ view: buildView(s), known: knownOf(s), book, fates: {}, bingo: bingoOf(s, book, { sheets }), settings: { ...DEFAULT_SETTINGS, sheets }, looks: {}, crafts: [] } as any, ui(o), "");
  };
  test("switches between the two books", () => {
    const s = run(at());
    expect(html(s)).toContain('data-book="wanted" aria-pressed="true"');
    expect(html(s)).toContain("Itachi Uchiha");
    expect(html(s, { book: "people" })).toContain('data-book="people" aria-pressed="true"');
    expect(html(s, { person: "Itachi Uchiha" })).toContain("‹ Bingo Book");
  });
  test("crosses out the dead and says when there is no price", () => {
    const s = run(at(LATE)), page = html(s);
    expect(page).toContain("nlw-bb__x");
    expect(page).toContain("No price named");
    expect(html(run(at())).match(/nlw-bb__x/g)).toHaveLength(1); // Mizuki, caught on the first night
  });
  test("an open entry has its details, and what the ledger says is escaped", () => {
    const s = run(at({}, ['Bingo Book Zabuza Momochi: none → A-rank, 12,000,000 ryō (For: <img src=x onerror=1>; By: Kirigakure)']));
    const page = html(s, { poster: "Zabuza Momochi" });
    expect(page).toContain("Wanted by");
    expect(page).toContain("12,000,000 ryō");
    expect(page).not.toContain("<img src=x");
  });
  test("an outlaw nobody has listed is told so", () => {
    expect(html(run(at({ rank: ROGUE })))).toContain("isn't in it yet");
    expect(html(run(at()))).not.toContain("isn't in it yet");
  });
});
