import { describe, expect, test } from "bun:test";
import events from "../src/data/events.json";
import { chapterAhead, playedScenes } from "../src/frontend/chapter";
import { buildView, fold } from "../src/shared/engine";
import { buildSave, RESUME } from "../src/shared/save";
import { chapterNow, CHAPTERS, pageNow, pageOf, renderScenes, withScenes } from "../src/shared/scenes";
import { knownOf, playerState, worldOf } from "../src/shared/world";
import { msgs, reply, START, type H } from "./fixtures";

interface W extends H { ch?: string; arc?: string; quests?: string; branch?: string }
const at = (o: W = {}, ledger: string[] = [], prose?: string) => reply(o, ledger, prose).replace("Chapter 4", `Chapter ${o.ch ?? "4"}`).replace("NS-ARC-01", o.arc ?? "NS-ARC-01")
  .replace("LW_CURRENT", `Quests: ${o.quests ?? "The bell test | #7101104 (OPEN)"}\nLW_CURRENT`).replace("Branch: canon baseline", `Branch: ${o.branch ?? "canon baseline"}`);
const run = (...t: string[]) => fold(msgs(START, ...t.flatMap((x, i) => (i ? ["go", x] : [x])))).state;
type S = ReturnType<typeof run>;
const note = (s: S, loaded = true) => renderScenes(s, worldOf(s), () => loaded);
const now = (s: S, o: Parameters<typeof chapterNow>[2] = {}) => chapterNow(s, worldOf(s), o);
/** World events, and the scenes in them. */
const heard = (s: S) => withScenes(knownOf(s).events, s);
const played = (s: S, code = "7101104") => heard(s).find((x) => x.code === `#${code}`)?.scenes ?? [];
const over = (s: S) => s.beats.map((b) => [b.chapter, b.beat, b.note]);
const ARC = (c: number) => `NS-ARC-${pageOf(c)!.arcs[0]}`;
const ALL = Array.from({ length: CHAPTERS }, (_, i) => pageOf(i + 1)!);

describe("the book", () => {
  test("710 chapters, each with scenes, quests that exist and ways in", () => {
    const codes = new Set((events.events as unknown as Array<[string]>).map((e) => e[0]));
    expect(ALL).toHaveLength(710);
    for (const p of ALL) {
      expect([p.label, p.title.length > 0, p.beats.length > 1, p.doors.length > 1, p.codes.length > 0]).toEqual([p.chapter > 700 ? `700+${p.chapter - 700}` : `${p.chapter}`, true, true, true, true]);
      expect(p.beats.every((b) => b.name && b.place)).toBe(true);
      expect(p.codes.filter((c) => !codes.has(c))).toEqual([]);
    }
  });
  test("the header's chapter finds its page, on its own arc only", () => {
    for (const p of ALL) expect(pageNow(run(at({ ch: p.label, arc: ARC(p.chapter) })))?.chapter).toBe(p.chapter);
    for (const o of [{ ch: "4", arc: "NS-ARC-05" }, { ch: "4", arc: "NS-SANDBOX" }, { ch: "4", arc: "NS-HIST-1" }, { ch: "711" }, { ch: "none" }]) { const s = run(at(o)); expect([o, pageNow(s), note(s), now(s)]).toEqual([o, null, "", null]); }
  });
});

describe("marks on the ledger", () => {
  test("a scene is over once its name is there, however it is written", () => {
    for (const mark of ["OPEN → ADVANCED (The Eraser: it lands on his head)", "ADVANCED (the eraser — it lands on his head)", 'ADVANCED (Beat 1: "The Eraser": it lands on his head)', "CLOSED (The Eraser: it lands on his head)"])
      expect([mark, over(run(at({}, [`#7101103: ${mark}`])))]).toEqual([mark, [[4, 0, "it lands on his head"]]]);
    for (const mark of ["ADVANCED (Kakashi opens the door)", "ADVANCED (The Erasers are gone)", "OPEN", "ADVANCED (It was The Eraser)"]) expect([mark, over(run(at({}, [`#7101103: ${mark}`])))]).toEqual([mark, []]);
  });
  test("several at once, on one mark or on several", () => {
    const want = [[4, 0, "chalk everywhere; Sakura says sorry"], [4, 1, "Sora speaks last"]];
    expect(over(run(at({}, ["#7101103: ADVANCED (The Eraser: chalk everywhere; Sakura says sorry; Rooftop Introductions: Sora speaks last)"])))).toEqual(want);
    expect(over(run(at({}, ["#7101103: ADVANCED (The Eraser: chalk everywhere; Sakura says sorry)", "#7101103: ADVANCED (Rooftop Introductions: Sora speaks last)"])))).toEqual(want);
  });
  test("every scene of every chapter can be marked by its name", () => {
    for (const p of ALL) {
      const s = run(at({ ch: p.label, arc: ARC(p.chapter) }, p.beats.map((b) => `#${p.codes[0]}: ADVANCED (${b.name}: done)`)));
      expect([p.chapter, s.beats.map((b) => b.beat).sort((a, b) => a - b), s.beats.every((b) => b.chapter === p.chapter && b.note === "done")]).toEqual([p.chapter, p.beats.map((_, i) => i), true]);
    }
  });
  test("the last scene of a chapter still counts when the header has already moved on", () => {
    const s = run(at(), at({ ch: "5" }, ["#7101104: ADVANCED (Two Bells, Noon: the clock starts)"]));
    expect(over(s)).toEqual([[4, 3, "the clock starts"]]);
    expect(now(s)).toMatchObject({ label: "5", scene: 1, over: false });
    expect(played(s).map((x) => [x.chapter, x.name])).toEqual([["4", "Two Bells, Noon"]]);
  });
  test("a mark on a quest that isn't the character's stays with the narrator", () => {
    const s = run(at({}, ["#7101103: ADVANCED (The Eraser: it lands)", "#7101104: ADVANCED (Rooftop Introductions: Sora speaks last)"]));
    expect(s.beats.map((b) => b.seen)).toEqual([false, true]);
    expect(played(s).map((x) => x.name)).toEqual(["Rooftop Introductions"]);
    expect(JSON.stringify(heard(s))).not.toContain("The Eraser");
  });
  test("a second mark updates the first, and a swipe takes it back", () => {
    expect(over(run(at({}, ["#7101103: ADVANCED (The Eraser: he laughs)"]), at({}, ["#7101103: CLOSED (The Eraser: he hates them)"])))).toEqual([[4, 0, "he hates them"]]);
    expect(run(at({}, ["#7101103: ADVANCED (The Eraser: he laughs)"])).beats).toHaveLength(1);
    expect(run(at()).beats).toHaveLength(0);
  });
});

describe("the AI's note", () => {
  test("which scene is on, what is over and what comes", () => {
    const s = run(at({}, ["#7101103: OPEN → ADVANCED (The Eraser: it lands)"])), n = note(s);
    expect(n).toContain('Chapter 4 "Hatake Kakashi!"');
    expect(n).toContain("OVER: The Eraser (it lands)");
    expect(n).toContain("ON NOW, by the ledger: Rooftop Introductions — a railed roof terrace");
    expect(n).toContain("STILL TO COME: The Real Test; Two Bells, Noon");
    expect(n).toContain("ADVANCED (Rooftop Introductions: what came of it)");
    expect(n).not.toContain("SCENE STAGING");
    expect(n.length).toBeLessThan(1800);
  });
  test("a scene nobody marked is not gone back to", () => {
    const n = note(run(at({}, ["#7101103: ADVANCED (Rooftop Introductions: all four)"])));
    expect(n).toContain("OVER: The Eraser (not marked); Rooftop Introductions (all four)");
    expect(n).toContain("ON NOW, by the ledger: The Real Test");
    expect(note(run(at(), at(), at(), at()))).not.toContain("No beat has been marked");
    expect(note(run(at(), at(), at(), at(), at()))).toContain("No beat has been marked for 4 replies");
  });
  test("the page comes along when the bot didn't load it, with the character's name in it", () => {
    const n = note(run(at()), false);
    expect(n).toContain("# SCENE STAGING: CH. 4 — HATAKE KAKASHI!\nHOW TO STAGE IT:");
    expect(n).toContain("## Two Bells, Noon");
    expect(n).toContain("OPENINGS FOR Sora");
    expect(n).not.toContain("{{user}}");
  });
  test("once all is over it moves on, and brings the next page ahead of time", () => {
    const s = run(at({}, ["#7101103: ADVANCED (Two Bells, Noon: the clock starts)"])), n = note(s, false);
    expect(n).toContain("EVERY BEAT IS OVER");
    expect(n).toContain("Source Window: Chapter 5");
    expect(n).toContain("# SCENE STAGING: CH. 5 — ");
    expect(n).not.toContain("# SCENE STAGING: CH. 4 — ");
    expect(n).toContain("Nothing is left of #7101103"); // its last chapter was this one; the bell test goes on
    expect(n).not.toContain("Nothing is left of #7101103 Formation of Team 7 & The Expired Milk; #7101104");
  });
  test("an arc ends by the card's rules, and the books end after Naruto Gaiden", () => {
    const end = (c: number, code: string) => note(run(at({ ch: pageOf(c)!.label, arc: ARC(c), quests: `x | #${code} (OPEN)` }, [`#${code}: ADVANCED (${pageOf(c)!.beats.at(-1)!.name}: done)`])), false);
    for (const c of [33, 238, 700, 710]) { const n = end(c, pageOf(c)!.codes.at(-1)!); expect([c, n.includes("the arc is at its end"), n.includes("# SCENE STAGING")]).toEqual([c, true, false]); }
  });
  test("a chapter whose quest can't happen isn't played, and the story goes to the next that can", () => {
    const s = run(at({ ch: "5", quests: "none" }, ["#7101104: OPEN → BLOCKED (Kakashi was sent away)"])), n = note(s, false);
    expect(n).toContain("THIS CHAPTER WENT ANOTHER WAY: #7101104");
    expect(n).toContain("Kakashi was sent away");
    expect(n).toContain('Source Window: Chapter 9 ("');
    expect(n).toContain("the next one whose quest still stands");
    expect(n).not.toContain("# SCENE STAGING");
    expect(now(s)).toBeNull();
  });
  test("an arc of the player's own has no pages", () => {
    const s = run(at({ branch: "divergent — Kakashi is gone — AU Arc: The Empty Post" }));
    expect(worldOf(s).own?.title).toBe("The Empty Post");
    expect([note(s, false), now(s)]).toEqual(["", null]);
  });
  test("it says so when the character isn't in the chapter", () => {
    expect(note(run(at({ quests: "none" })))).toContain("No quest of this chapter has been on Sora's Quests line");
    expect(note(run(at()))).not.toContain("Quests line. If they are in it");
  });
  test("every chapter has a note, from its first scene to its last", () => {
    for (const p of ALL) for (const played of [0, 1, p.beats.length]) {
      const n = note(run(at({ ch: p.label, arc: ARC(p.chapter), quests: `x | #${p.codes[0]} (OPEN)` }, p.beats.slice(0, played).map((b) => `#${p.codes[0]}: ADVANCED (${b.name}: done)`))), false);
      expect([p.chapter, played, played < p.beats.length ? n.includes(`ON NOW, by the ledger: ${p.beats[played]!.name}`) && n.includes(`CH. ${p.label} — `) : n.includes("EVERY BEAT IS OVER"), /\{\{|undefined|null/.test(n)]).toEqual([p.chapter, played, true, false]);
    }
  });
});

describe("the player's page", () => {
  const AWAY = ALL.find((p) => p.beats.some((b, i) => b.away && i > 0) && !p.beats[0]!.away)!, i = AWAY.beats.findIndex((b) => b.away), q = `x | #${AWAY.codes[0]} (OPEN)`;
  test("nothing that is still to come reaches the window, in any chapter", () => {
    for (const p of ALL) {
      const s = run(at({ ch: p.label, arc: ARC(p.chapter), quests: `x | #${p.codes[0]} (OPEN)` })), text = JSON.stringify([now(s), heard(s).map((x) => x.scenes)]);
      expect([p.chapter, now(s)]).toEqual([p.chapter, { chapter: p.chapter, label: p.label, scene: 1, of: p.beats.length, over: false, yours: true, names: [], doors: null }]);
      expect([p.chapter, text.includes(p.title), p.beats.some((b) => text.includes(b.name))]).toEqual([p.chapter, false, false]);
      expect(playerState(s).beats).toEqual([]);
    }
  });
  test("a scene the character couldn't see stays out of the window, on the ledger too", () => {
    const s = run(at({ ch: AWAY.label, arc: ARC(AWAY.chapter), quests: q }, [`#${AWAY.codes[0]}: ADVANCED (${AWAY.beats[i]!.name}: the plan is made)`]));
    expect(s.beats[0]).toMatchObject({ beat: i, seen: false });
    const page = JSON.stringify([buildView(playerState(s)), heard(s), now(s)]);
    expect(page).not.toContain("the plan is made");
    expect(page).not.toContain(AWAY.beats[i]!.name);
    expect(knownOf(s).hidden).toBe(1);
    expect(note(s)).toContain(`${AWAY.beats[i]!.name} (the plan is made)`);
    // Unless they walked in on it.
    const there = run(at({ ch: AWAY.label, arc: ARC(AWAY.chapter), quests: q }, [`#${AWAY.codes[0]}: ADVANCED (${AWAY.beats[i]!.name}: Sora hears the plan)`]));
    expect(played(there, AWAY.codes[0])).toEqual([{ chapter: AWAY.label, name: AWAY.beats[i]!.name, note: "Sora hears the plan", gone: false }]);
    // Without a quest of theirs in the chapter, it has a line of its own, by day.
    const passing = heard(run(at({ ch: AWAY.label, arc: ARC(AWAY.chapter), quests: "none" }, [`#${AWAY.codes[0]}: ADVANCED (${AWAY.beats[i]!.name}: Sora hears the plan)`])));
    expect(passing[0]).toEqual({ kind: "lived", day: 3, title: AWAY.beats[i]!.name, text: "Sora hears the plan", tag: "" });
  });
  const inWindow = (s: S, o: Parameters<typeof chapterNow>[2] = {}) => { const m = [{ view: buildView(playerState(s)), chapter: now(s, o), settings: { spoilers: !!o?.spoilers } }, { open: {} }] as unknown as Parameters<typeof chapterAhead>; return { ...chapterAhead(...m), events: heard(s).map((x) => playedScenes(x, m[1])).join("") }; };
  test("played scenes stand under their quest, in place of its latest line", () => {
    const s = run(at({}, ["#7101104: ADVANCED (Rooftop Introductions: Sora speaks last)", "#7101104: ADVANCED (The Real Test: never came, Kakashi was called away)"])), quest = heard(s)[0]!;
    expect(quest).toMatchObject({ kind: "now", code: "#7101104" });
    expect(quest.latest).toBeUndefined();
    expect(quest.scenes).toEqual([{ chapter: "4", name: "Rooftop Introductions", note: "Sora speaks last", gone: false }, { chapter: "4", name: "The Real Test", note: "Kakashi was called away", gone: true }]);
    const { rows, doors, events } = inWindow(s);
    expect(events).toContain("Sora speaks last");
    expect(events).toContain("Never happened");
    expect(rows).toContain("Chapter 4, scene 4 of 4.");
    expect(rows).toContain('data-act="doors"');
    expect(rows + doors + events).not.toContain("Two Bells");
    // What the ledger says of the quest beside its scenes stays.
    expect(heard(run(at({}, ["#7101104: ADVANCED (The Eraser: it lands)"]), at({}, ["#7101104: ADVANCED (Naruto is tied to the post)"])))[0]).toMatchObject({ latest: "Naruto is tied to the post", scenes: [{ name: "The Eraser" }] });
  });
  test("a chapter with two quests keeps each one's scenes apart", () => {
    const s = run(at({ quests: "A new team | #7101103 (OPEN); The bell test | #7101104 (OPEN)" }, ["#7101103: ADVANCED (The Eraser: it lands)", "#7101104: ADVANCED (Rooftop Introductions: Sora speaks last)"]));
    expect([played(s, "7101103"), played(s)].map((l) => l.map((x) => x.name))).toEqual([["The Eraser"], ["Rooftop Introductions"]]);
  });
  test("every way of saying that a scene never came is understood", () => {
    const one = (n: string) => played(run(at({}, [`#7101104: ADVANCED (The Eraser: ${n})`])))[0]!;
    for (const n of ["never came, it rained", "Never happened: it rained", "never comes; it rained", "didn't happen. It rained", "didn’t happen, it rained", "cannot happen — it rained", "cancelled: it rained"]) expect([n, one(n).gone, one(n).note]).toEqual([n, true, "It rained"]);
    for (const n of ["never cameo", "Naruto never came down"]) expect([n, one(n).gone]).toEqual([n, false]);
  });
  test("the broken seal shows the ways in, and spoilers name what is to come", () => {
    const s = run(at()), ways = now(s, { opened: new Set(["doors:4"]) })!.doors!;
    expect(ways[0]).toBe("the fourth person in the waiting room");
    expect(now(s, { opened: new Set(["doors:5"]) })!.doors).toBeNull();
    expect(inWindow(s, { opened: new Set(["doors:4"]) }).doors).toContain("I look for a way in: the fourth person in the waiting room.");
    const all = now(s, { spoilers: true })!;
    expect([all.names, all.doors!.length]).toEqual([pageOf(4)!.beats.map((b) => b.name), ways.length]);
    for (const p of ALL) for (const d of now(run(at({ ch: p.label, arc: ARC(p.chapter) })), { spoilers: true })!.doors!) expect([p.chapter, d.length > 3, d.includes("{{")]).toEqual([p.chapter, true, false]);
  });
  test("earlier chapters are folded, and so is a finished quest", () => {
    const five = pageOf(5)!.beats[0]!.name, s = run(at({}, ["#7101104: ADVANCED (The Eraser: it lands)"]), at({ ch: "5" }, [`#7101104: ADVANCED (${five}: he runs)`]));
    expect(played(s).map((x) => [x.chapter, x.note])).toEqual([["4", "It lands"], ["5", "He runs"]]);
    expect(inWindow(s).events).toMatch(/<summary>1 earlier scene<\/summary>.*Chapter 4.*It lands.*<\/details>.*Chapter 5.*He runs/);
    const done = run(at({}, ["#7101104: ADVANCED (The Eraser: it lands)"]), at({ ch: "9", quests: "none" }, ["#7101104: ADVANCED → CLOSED (they pass)"]));
    expect(inWindow(done).events).toMatch(/<summary>1 scene<\/summary>.*It lands.*<\/details>$/);
    // Nothing is said twice when a scene was the last word on it.
    const quiet = run(at({}, ["#7101104: ADVANCED (The Eraser: it lands)", "#7101104: ADVANCED → CLOSED (Rooftop Introductions: Sora speaks last)"]), at({ ch: "9", quests: "none" }));
    expect(heard(quiet).find((x) => x.code === "#7101104")!.text).toBe("");
    expect(inWindow(quiet).events).toMatch(/<summary>1 earlier scene<\/summary>.*It lands.*<\/details>.*Sora speaks last/);
  });
  test("the chapter's end, and a chapter that goes by without the character, say so", () => {
    expect(inWindow(run(at({}, pageOf(4)!.beats.map((b) => `#7101104: ADVANCED (${b.name}: done)`)))).rows).toContain("Chapter 4 is over.");
    expect(inWindow(run(at({ quests: "none" }))).rows).toContain("Sora isn&#39;t part of it so far.");
  });
});

describe("saves", () => {
  const readOld = (line: string) => fold(msgs(`${RESUME}\n\n===NARUTO_CAMPAIGN_SAVE===\n${at()}\n<shinobi>\n${line}\n</shinobi>\n===END_SAVE===`)).state;
  test("this extension's save brings every scene back", () => {
    const s = run(at({}, ["#7101104: ADVANCED (The Eraser: it lands)", "#7101104: ADVANCED (Rooftop Introductions: never came, it rained)"])), save = buildSave(s)!, back = fold(msgs(`${RESUME}\n\n${save}`)).state;
    expect(save).toContain("BEAT 4.1 #7101104 | 3 | 1 | it lands");
    expect(back.beats.map((b) => ({ ...b, turn: 0 }))).toEqual(s.beats.map((b) => ({ ...b, turn: 0 })));
    expect([now(back), played(back)]).toEqual([now(s), played(s)]);
    expect(readOld("BEAT 4.1 | 3 | 1 | it lands").beats).toMatchObject([{ chapter: 4, beat: 0, code: "", note: "it lands", seen: true }]);
  });
  test("the card's own save line is read as well", () => {
    const save = `===NARUTO_CAMPAIGN_SAVE===\n${at().replace("The bells chime.", "")}\n- Background quests: none\n- Manga scene: Chapter 4: The Eraser, Rooftop Introductions | The Real Test\n===END_SAVE===`, s = fold(msgs(`${RESUME}\n\n${save}`)).state;
    expect(over(s)).toEqual([[4, 0, ""], [4, 1, ""]]);
    expect(now(s)).toMatchObject({ scene: 3, of: 4 });
    expect(played(s).map((x) => x.name)).toEqual(["The Eraser", "Rooftop Introductions"]);
  });
  test("a broken line does no harm", () => {
    for (const l of ["BEAT 9999.1 | 1 | 1 | x", "BEAT 4.99 | 1 | 1 | x", "BEAT x", "BEAT 4.0 | 1 | 1 | x", "BEAT 4.1 #71 | 1 | 1 | x"]) expect(readOld(l).beats).toEqual([]);
  });
});
