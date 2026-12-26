import { describe, expect, test } from "bun:test";
import data from "../src/data/events.json";
import { CALLED } from "../src/shared/cast";
import { buildView, fold } from "../src/shared/engine";
import { buildSave, RESUME } from "../src/shared/save";
import { DEFAULT_SETTINGS } from "../src/shared/types";
import { knownOf, placeOf, playerState, renderWorld, worldOf } from "../src/shared/world";
import { INFO, SEATS, UNDERCURRENTS } from "../src/shared/world-info";
import { msgs, reply, START, type H } from "./fixtures";

interface W extends H { ch?: string; arc?: string; quests?: string; place?: string; scene?: string; phase?: string; party?: string }
const at = (o: W = {}, ledger: string[] = [], prose?: string) => {
  let t = reply(o, ledger, prose).replace("Chapter 4", `Chapter ${o.ch ?? "4"}`).replace("NS-ARC-01", o.arc ?? "NS-ARC-01").replace("LW_CURRENT", `Quests: ${o.quests ?? "none"}\nLW_CURRENT`);
  if (o.place) t = t.replace(/^◆.*$/m, `◆ ${o.place}`);
  if (o.scene) t = t.replace("Kakashi Hatake, Sakura Haruno at the posts", o.scene);
  if (o.phase) t = t.replace("Branch: canon baseline", o.phase);
  if (o.party) t = t.replace("Bond / Party: Team 7", `Bond / Party: ${o.party}`);
  return t;
};
const run = (...t: string[]) => fold(msgs(START, ...t.flatMap((x, i) => (i ? ["go", x] : [x])))).state;
const status = (s: ReturnType<typeof run>, code: string) => worldOf(s).events.find((e) => e.code === code)!.status;
const talk = (s: ReturnType<typeof run>) => knownOf(s).events.filter((e) => e.kind === "talk").map((e) => e.text).join("\n");
const leader = (s: ReturnType<typeof run>, v: string) => knownOf(s).seats.find((x) => x.village === v)?.who;
const BELL = "Kakashi's Survival Bell Test | #7101104 | OPEN";
/** Everything the page is sent. */
const page = (s: ReturnType<typeof run>) => JSON.stringify([buildView(playerState(s)), knownOf(s)]);

describe("event data", () => {
  const events = data.events as Array<[string, string, string, number, number, string[]]>, codes = new Set(events.map((e) => e[0]));
  const branches = new Set(data.branches.map((b) => b[0] as string)), arcs = new Set(data.arcs.map((a) => a[0] as string));
  test("every event has a note, and every note an event", () => {
    expect([...INFO.keys()].sort()).toEqual([...codes].sort());
    for (const [code, i] of INFO) {
      expect(i.gist.length, code).toBeGreaterThan(20);
      expect(Number.isFinite(i.gap), code).toBe(true);
      expect(i.from, code).toMatch(/^(?:leaf|sand|mist|cloud|stone|rain|sound|iron)?$/);
      expect(!!i.news, code).toBe(!!i.from || i.wide);
    }
  });
  test("a hint names nobody and stays short", () => {
    const people = CALLED.filter((n) => n.length > 2);
    for (const [code, { hint }] of INFO) {
      expect(hint, code).toMatch(/^.{10,85}\.$/);
      expect(people.filter((n) => new RegExp(`(?<![\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "u").test(hint)), code).toEqual([]);
      expect(hint.replace("Forest of Death", ""), code).not.toMatch(/Akatsuki|Root\b|\b(?:dies?|death|killed|murder)\b/i);
    }
  });
  test("everything points at something that exists", () => {
    for (const [code, , arc, lo, hi, needs] of events) {
      expect(arcs.has(arc) && lo <= hi && needs.every((n) => codes.has(n) && n < code), code).toBe(true);
    }
    for (const [code, , from, gone] of data.branches as Array<[string, string, string, string[]]>) expect(codes.has(from) && gone.every((g) => codes.has(g)), code).toBe(true);
    for (const s of SEATS) expect(!s.after || codes.has(s.after) || branches.has(s.after) || arcs.has(s.after), s.after).toBe(true);
    for (const c of SEATS.flatMap((s) => s.unless ?? [])) expect(branches.has(c), c).toBe(true);
    for (const a of Object.keys(UNDERCURRENTS)) expect(arcs.has(a), a).toBe(true);
  });
});

describe("where the story is", () => {
  test("arc and chapter come off the header", () => {
    expect(placeOf("NS-ARC-02", "Chapter 45")).toEqual({ arc: "NS-ARC-02", lo: 45, hi: 45 });
    expect(placeOf("NS-ARC-02", "Chapters 45–47")).toEqual({ arc: "NS-ARC-02", lo: 45, hi: 47 });
    expect(placeOf("NS-ARC-20", "Chapter 700+3")).toEqual({ arc: "NS-ARC-20", lo: 703, hi: 703 });
    // A chapter from another arc is no help, so the arc starts at its beginning.
    expect(placeOf("NS-ARC-03", "Chapter 12")).toEqual({ arc: "NS-ARC-03", lo: 116, hi: 116 });
    expect(placeOf("NS-SANDBOX", "Chapter 343")?.arc).toBe("NS-ARC-10");
    for (const t of ["NS-SANDBOX", "NS-HIST-2", ""]) expect(placeOf(t, "none")).toBeNull();
  });
  test("events are over, under way or still to come", () => {
    const s = run(at({ ch: "20" }));
    expect([status(s, "7101104"), status(s, "7101107"), status(s, "7101110"), status(s, "7102101")]).toEqual(["done", "now", "later", "later"]);
    // The Quests line and the ledger beat the chapter.
    expect(status(run(at({ ch: "20", quests: BELL })), "7101104")).toBe("now");
    expect(status(run(at({ ch: "4" }, ["#7101104: OPEN → CLOSED (passed)"])), "7101104")).toBe("done");
    expect(status(run(at({ ch: "20" }, ["#7101110: dormant → BLOCKED (Gatō is dead)"])), "7101110")).toBe("blocked");
  });
  test("Kakashi's war stands on its own", () => {
    const s = run(at({ arc: "NS-ARC-06", ch: "241" }));
    expect(status(s, "7106101")).toBe("done");
    expect(status(s, "7101101")).toBe("later");
    expect(knownOf(s)).toMatchObject({ events: [], seats: [] });
    expect(renderWorld(s)).toContain("Obito goes after her alone");
  });
  test("the film sits between the summit and the war", () => {
    const s = run(at({ arc: "NS-FILM-RTN", ch: "none" }));
    expect([status(s, "7214110"), status(s, "7291101"), status(s, "7215101")]).toEqual(["done", "later", "later"]);
  });
  test("a historical campaign gets no canon events", () => {
    const s = run(at({ arc: "NS-HIST-2", ch: "none" }));
    expect(renderWorld(s)).toBe("");
    expect(knownOf(s)).toMatchObject({ events: [], seats: [] });
  });
});

describe("pace", () => {
  const due = (s: ReturnType<typeof run>) => worldOf(s).due.map((e) => e.code);
  test("a time skip away from the story says what is over by now", () => {
    const start = at({ day: 4, ch: "9" });
    expect(due(run(start, at({ day: 4, ch: "9" })))).toEqual([]);
    const s = run(start, at({ day: 8, ch: "9" }));
    expect(due(s)).toEqual(["7101105", "7101106"]);
    expect(renderWorld(s)).toContain("OVER BY NOW if nobody stopped it (4 days since the story last moved");
    expect(due(run(start, at({ day: 25, ch: "9" })))).toContain("7101110");
  });
  test("what the character is in waits for them, and so does all that needs it", () => {
    const s = run(at({ day: 3, quests: BELL }), at({ day: 90, quests: BELL }));
    expect(due(s)).toEqual(["7101103"]);
    expect(renderWorld(s)).toContain("waits for what Sora is in");
  });
  test("a long skip sums up whole arcs", () => {
    const s = run(at({ day: 4, ch: "9" }), at({ day: 120, ch: "9" }));
    expect(worldOf(s).dueArcs).toContain("NS-ARC-02");
    const note = renderWorld(s);
    expect(note).toContain("all that was left of Chūnin Exams");
    expect(note.length).toBeLessThan(4500);
  });
  test("the clock starts again when the story moves", () => {
    expect(due(run(at({ day: 4, ch: "9" }), at({ day: 25, ch: "33" })))).toEqual([]);
    expect(due(run(at({ day: 4, ch: "9" }), at({ day: 25, ch: "9" }, ["#7101105: OPEN → CLOSED (another squad went)"])))).toEqual([]);
  });
  test("the next arc is named only as what comes after this one's end", () => {
    const note = renderWorld(run(at({ ch: "33" })));
    expect(note).toContain("NEXT, in a new arc, Chūnin Exams (NS-ARC-02), and only once this one has really ended");
  });
});

describe("a story that went another way", () => {
  test("a diverged event unsettles what rests on it", () => {
    const s = run(at({ arc: "NS-ARC-03", ch: "124", day: 50 }), at({ arc: "NS-ARC-03", ch: "139", day: 60 }, ["#7103107: OPEN → DIVERGED (the Third lives)"]));
    expect(status(s, "7103107")).toBe("changed");
    expect(worldOf(s).events.find((e) => e.code === "7103108")!.shaky).toBe(true);
    expect(renderWorld(s)).toContain("WENT ANOTHER WAY: #7103107 The Dead Demon Consuming Seal — Will of Fire (the Third lives)");
    const later = run(at({ arc: "NS-ARC-03", ch: "124", day: 50 }), at({ arc: "NS-ARC-03", ch: "139", day: 60 }, ["#7103107: OPEN → DIVERGED (the Third lives)"]), at({ arc: "NS-ARC-04", ch: "150", day: 90 }));
    expect(talk(later)).not.toContain("died defending his village");
    expect(leader(later, "Konohagakure")).toBe("Third Hokage, Hiruzen Sarutobi");
  });
  test("a branch does it too, from the header or the ledger", () => {
    const next = at({ arc: "NS-ARC-05", ch: "174", day: 90 });
    for (const s of [
      run(at({ arc: "NS-ARC-04", ch: "144", day: 50, phase: "Branch: Jiraiya Becomes Fifth Hokage #9104103 — active" }), next),
      run(at({ arc: "NS-ARC-04", ch: "144", day: 50 }, ["#7104101: OPEN → CLOSED (he takes the seat) #9104103"]), next),
    ]) {
      expect(leader(s, "Konohagakure")).toBe("Fifth Hokage, Jiraiya");
      expect(talk(s)).not.toContain("Tsunade of the Sannin");
      expect(renderWorld(s)).toContain("Jiraiya Becomes Fifth Hokage #9104103");
    }
  });
});

describe("coming up", () => {
  const ahead = (s: ReturnType<typeof run>, names = false) => knownOf(s, undefined, names).ahead;
  test("the next three days of the story, as hints", () => {
    expect(ahead(run(at({ day: 4, ch: "9" })))).toEqual([
      { days: 2, hint: "Mist on a lake, and a very large sword.", title: "" },
      { days: 3, hint: "Quiet days among tall trees, and a stranger picking herbs.", title: "" },
      { days: 10, hint: "Trouble comes to a house by the sea.", title: "" },
    ]);
  });
  test("it counts down, and what is over by now drops off", () => {
    const s = run(at({ day: 4, ch: "9" }), at({ day: 8, ch: "9" }));
    expect(ahead(s).map((x) => x.days)).toEqual([0, 6, 34]);
    expect(ahead(s)[0]!.hint).toStartWith("Quiet days");
  });
  test("it waits for the quest the character is in", () => {
    expect(ahead(run(at({ day: 3, quests: BELL }), at({ day: 90, quests: BELL }))).map((x) => x.days)).toEqual([null, null, null]);
  });
  test("names are sent only when asked for", () => {
    const s = run(at({ arc: "NS-ARC-15", ch: "505", day: 9 }));
    expect(ahead(s).every((x) => x.title === "")).toBe(true);
    for (const x of ahead(s)) expect(x.hint).not.toMatch(/\b7\d{6}\b/);
    expect(ahead(s, true).filter((x) => x.title)).not.toHaveLength(0);
    expect(DEFAULT_SETTINGS.spoilers).toBe(false);
  });
  test("it says so when nobody can tell what comes next", () => {
    const bent = run(at({ arc: "NS-ARC-02", ch: "45", day: 50 }, ["#7102103: OPEN → DIVERGED (they never met)"]));
    expect(ahead(bent, true).at(-1)).toEqual({ days: null, hint: "Your story has gone its own way, and nobody can say what comes of it.", title: "" });
    // The next arc is on known ground again.
    expect(ahead(run(at({ arc: "NS-ARC-03", ch: "137", day: 60 }, ["#7103107: OPEN → DIVERGED (the Third lives)"]), at({ arc: "NS-ARC-04", ch: "144", day: 70 })))[0]!.days).toBeGreaterThan(-1);
    expect(ahead(run(at({ arc: "NS-ARC-20", ch: "710", day: 900 }))).map((x) => x.hint)).toEqual(["Nothing more is written. The rest is up to you."]);
    expect(ahead(run(at({ arc: "NS-HIST-2", ch: "none" })))).toEqual([]);
  });
});

describe("what reaches the character", () => {
  const arc3 = (day: number, ch: string, place?: string) => at({ arc: "NS-ARC-03", ch, day, place });
  const SUNA = "Land of Wind → Sunagakure";
  const DEAD = "The Third Hokage, Hiruzen Sarutobi, died";
  test("news is a day old at home and takes about four to cross borders", () => {
    const s = (day: number, place?: string) => run(arc3(50, "124", place), arc3(60, "139", place), arc3(day, "139", place));
    expect(talk(s(60))).not.toContain(DEAD);
    expect(talk(s(61))).toContain(DEAD);
    expect(leader(s(60), "Konohagakure")).toStartWith("Third Hokage");
    expect(leader(s(61), "Konohagakure")).toStartWith("Nobody");
    expect(talk(s(63, SUNA))).not.toContain(DEAD);
    expect(renderWorld(s(63, SUNA))).toContain("NEWS ON ITS WAY, not here yet");
    expect(talk(s(64, SUNA))).toContain(DEAD);
  });
  test("village talk stays in the village, and is remembered after leaving it", () => {
    const toad = "A giant toad fought";
    expect(talk(run(arc3(50, "124", SUNA), arc3(60, "139", SUNA), arc3(80, "139", SUNA)))).not.toContain(toad);
    expect(talk(run(arc3(50, "124"), arc3(60, "139"), arc3(65, "139"), arc3(80, "139", SUNA)))).toContain(toad);
  });
  test("secrets of the course of events never reach the page", () => {
    const s = run(at({ arc: "NS-ARC-02", ch: "88", day: 30 }), at({ arc: "NS-ARC-02", ch: "98", day: 61 }));
    const note = renderWorld(s);
    expect(note).toContain("Orochimaru wears his face");
    expect(note).toContain("Fourth Kazekage is dead");
    expect(leader(s, "Sunagakure")).toBe("Fourth Kazekage");
    expect(page(s)).not.toMatch(/Orochimaru|Baki|7102110/);
  });
  test("their own quests are theirs, with how they ended", () => {
    const s = run(at({ day: 3, quests: BELL }), at({ day: 4, ch: "9" }, ["#7101104: OPEN → CLOSED (they shared their lunch)"]));
    expect(knownOf(run(at({ day: 3, quests: BELL }))).events[0]).toMatchObject({ kind: "now", title: "Kakashi's Survival Bell Test", tag: "Open" });
    expect(knownOf(s).events).toContainEqual({ kind: "lived", day: 4, title: "Kakashi's Survival Bell Test", text: "They shared their lunch", tag: "Closed", code: "#7101104" });
    expect(talk(s)).not.toContain("has passed a genin squad");
  });
  test("ledger entries show only when the character could know", () => {
    const s = run(at({ day: 5, scene: "Sakura Haruno, Iruka Umino at Ichiraku" }, [
      "OP-ROOT-01: PROPOSED → ACTIVE (Danzō)", "OP-TEAM7-01: PROPOSED → ACTIVE (our plan)",
      "K-01 [Danzō]: UNAWARE → SUSPECTED (Sora's seal)", "K-02 [Sakura]: UNAWARE → WITNESSED (Sora's seal)", "K-03 [Sora]: UNAWARE → RUMOR (a masked man, from Iruka)", "K-04 [Iruka]: UNAWARE → TOLD (the Hokage's plan)", "K-05 [Sora]: TOLD → UNAWARE (memory wiped)",
      "NPC Iruka Umino: Ichiraku → the Academy", "NPC Itachi Uchiha: the Rain → Konoha's gates",
      "R Sakura Haruno→Sora: wary → fond", "R Orochimaru→Sora: unaware → covets", "Q-SORA-01: open → ACTIVE (find the thief)", "Q-OROCHIMARU-01: open → ACTIVE (a new vessel)",
      "#7101105: OPEN → ADVANCED (the ambush)", "#8000001: open → ACTIVE (escort)", "Akatsuki meets offscreen", "Ryo +200",
    ]));
    const ids = playerState(s).records.map((r) => `${r.id} ${r.who}`.trim());
    expect(ids).toEqual(["OP-TEAM7-01", "K-02 Sakura", "K-03 Sora Takahashi", "Iruka Umino", "Sakura Haruno Sora", "Q-SORA-01", "#8000001"]);
    expect(page(s)).not.toMatch(/ROOT|Danz|K-01|K-04|K-05|Itachi|Orochimaru|7101105|ambush|Akatsuki/);
    expect(page(s)).toContain("Ryo +200");
    expect(knownOf(s)).toMatchObject({ hidden: 9 });
    // The narrator still has all of it.
    expect(s.records).toHaveLength(15);
    expect(s.log[0]!.text).toContain("Orochimaru");
    expect(renderWorld(s)).toContain("Sora HASN'T LEARNED: K-01, K-02, K-04, K-05.");
  });
  test("someone's last known whereabouts stay as the character last saw them", () => {
    const s = run(at({ day: 5, scene: "Iruka Umino at Ichiraku" }, ["NPC Iruka Umino: the Academy → Ichiraku"]), at({ day: 9, scene: "nobody" }), at({ day: 10, scene: "nobody" }, ["NPC Iruka Umino: Ichiraku → a cell under Root"]));
    expect(playerState(s).records.map((r) => r.state)).toEqual(["Ichiraku"]);
    expect(s.records.map((r) => r.state)).toEqual(["a cell under Root"]);
  });
  test("a member of a faction sees its operations", () => {
    const s = run(at({}, ["OP-ROOT-01: PROPOSED → ACTIVE (a watch on the Uchiha)"]).replace("Konoha Genin, Team 7 reserve", "Konoha Genin, Root operative"));
    expect(playerState(s).records).toHaveLength(1);
  });
  test("operations that sit still are pointed out", () => {
    const s = run(at({ day: 5 }, ["OP-ROOT-01: PROPOSED → ACTIVE (Danzō)"]), at({ day: 12 }));
    expect(renderWorld(s)).toContain("OP-ROOT-01 (ACTIVE, 7 days)");
  });
  test("a deleted or rerolled reply takes its news with it", () => {
    const all = [at({ day: 3, quests: BELL }), at({ day: 4, ch: "9" }, ["K-03 [Sora]: UNAWARE → TOLD (the plan, from Iruka)"])];
    expect(knownOf(run(...all)).events.some((e) => e.kind === "word")).toBe(true);
    expect(knownOf(run(all[0]!)).events.map((e) => e.kind)).not.toContain("word");
  });
});

describe("saves", () => {
  test("a resumed campaign remembers which quests were the character's own", () => {
    const s = run(at({ day: 3, quests: BELL }), at({ day: 4, ch: "9" }, ["#7101104: OPEN → CLOSED (passed)", "#7101102: OPEN → CLOSED (Ebisu lost)"]));
    const save = buildSave(s)!;
    expect(save).toContain("SEEN #7101104 3-3");
    const b = fold(msgs(`${RESUME}\n\n${save}`, at({ day: 5, ch: "9" }))).state;
    expect(knownOf(b).events.filter((e) => e.kind === "lived").map((e) => [e.title, e.day])).toEqual([["Kakashi's Survival Bell Test", 4]]);
    expect(b.quests).toEqual(s.quests);
  });
  test("the card's own save says what runs in the background and what can't happen", () => {
    const save = `===NARUTO_CAMPAIGN_SAVE===\n${at({ arc: "NS-ARC-03", ch: "118", day: 50 }).split("\nThe bells")[0]}\nOPERATIONAL STATE:
- Prevented / changed / blocked quests: #7103105 PREVENTED; #9103105 set
- Background quests: #7103103: OPEN, Asuma is on his way; #7103102: ADVANCED, the Third calls Enma
- Blocked chains: #7103105 → #7103106 blocked; Gaara goes home
- Knowledge items: K-01 | the Kazekage is an impostor | Kabuto WITNESSED, Sora RUMOR | tea house, Day 48 | the Sand; K-02 | Danzō's arm | Danzō WITNESSED, Sora UNAWARE | - | everyone
- Processed IDs: #7102112, #8000001, K-09
===END_SAVE===`;
    const s = fold(msgs(`${RESUME}\n\n${save}`, at({ arc: "NS-ARC-03", ch: "118", day: 50 }, ["K-01 [Sora]: RUMOR → WITNESSED (the mask slips)"]))).state;
    expect(["7103105", "7103106", "7103103", "7103102", "7102112"].map((c) => status(s, c))).toEqual(["changed", "blocked", "now", "now", "done"]);
    expect(worldOf(s).branches.map((b) => b.code)).toEqual(["9103105"]);
    expect(renderWorld(s)).toContain("(ledger: OPEN, Asuma is on his way)");
    expect(knownOf(s).events.filter((e) => e.kind === "word")).toEqual([{ kind: "word", day: 50, title: "The Kazekage is an impostor", text: "The mask slips", tag: "Saw it" }]);
    expect(page(s)).not.toMatch(/Danz|Kabuto|Asuma|Enma/);
  });
});

test("the narrator's note is on unless it is switched off", () => expect(DEFAULT_SETTINGS.world).toBe(true));
