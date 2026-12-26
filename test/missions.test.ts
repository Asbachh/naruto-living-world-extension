import { describe, expect, test } from "bun:test";
import { mission } from "../src/frontend/view";
import { buildView, fold } from "../src/shared/engine";
import { renderTracker } from "../src/shared/prompt";
import { briefOf, saveRecords } from "../src/shared/records";
import { buildSave, RESUME } from "../src/shared/save";
import { knownOf, playerState } from "../src/shared/world";
import { msgs, reply, START, type H } from "./fixtures";

const ESCORT = "Escort the Salt Merchant (C-rank mission) #8000004";
const on = (o: H = {}, ledger: string[] = [], quests = ESCORT) => reply(o, ledger).replace("LW_CURRENT", `Quests: ${quests}\nLW_CURRENT`);
const run = (...t: string[]) => fold(msgs(START, ...t.flatMap((x, i) => (i ? ["go", x] : [x])))).state;
const FULL = "#8000004: ACCEPTED (Task: bring Kenta and his cart to Wave, since bandits took the last two; Client: Kenta (a salt merchant); Where: Konoha → Land of Waves, by the coast road; Due: Day 12; Pay: 30,000 ryo; Squad: Team 7)";
const note = (s: ReturnType<typeof run>) => renderTracker(buildView(s));
const card = (s: ReturnType<typeof run>, asked = true) => mission(s, "#8000004", asked, s.records.find((r) => r.id === "#8000004")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("a mission's briefing", () => {
  test("labels are read in any order and wording", () => {
    expect(briefOf("Objective: find the cat; Client: Madam Shijimi; Deadline: Day 5; Payout: 5,000 ryo; Team: Team 7; Destination: the market")).toEqual({
      task: "Find the cat", client: "Madam Shijimi", due: "Day 5", pay: "5,000 ryo", squad: "Team 7", place: "the market",
    });
    expect(briefOf("Task: find the cat; Client: unknown; Pay: …; Due: not said yet")).toEqual({ task: "Find the cat", due: "not said yet" });
    // Plain causes aren't briefings.
    for (const x of ["salt merchant, reach Wave", "paid 30,000", "success, pay: 30,000", ""]) expect(briefOf(x)).toBeNull();
    expect(briefOf(`Task: ${"walk ".repeat(200)}; Client: x`)!.task!.length).toBeLessThanOrEqual(320);
  });
  test("it outlasts later updates", () => {
    const s = run(on({ day: 5 }, [FULL]), on({ day: 7 }, ["#8000004: ACCEPTED → ACTIVE (bandits driven off at the ford)"]));
    expect(s.briefs["#8000004"]).toMatchObject({ client: "Kenta (a salt merchant)", due: "Day 12", pay: "30,000 ryo", full: true });
    expect(card(s)).toBe("Escort the Salt Merchant Active Bring Kenta and his cart to Wave, since bandits took the last two Client Kenta (a salt merchant) Where Konoha → Land of Waves, by the coast road Due Day 12 (5 days left) Pay 30,000 ryo Squad Team 7 Latest Bandits driven off at the ford C-rank · #8000004 · Day 7");
    expect(note(s)).toContain("#8000004 Escort the Salt Merchant (C-rank mission): ACTIVE (bandits driven off at the ford) [Task: Bring Kenta");
    expect(note(s)).not.toContain("MISSION DETAILS MISSING");
  });
  test("the details can come after the latest news without wiping it", () => {
    const s = run(on({ day: 5 }, ["#8000004: ACTIVE (bandits driven off at the ford)"]), on({ day: 7 }, [FULL.replace("ACCEPTED", "ACTIVE")]));
    expect(card(s)).toContain("Latest Bandits driven off at the ford");
  });
  test("the card's short form is shown, and the rest is asked for", () => {
    const s = run(on({ day: 5 }, ["#8000004 ACCEPTED (salt merchant, reach Wave)"]));
    expect(card(s)).toBe("Escort the Salt Merchant Accepted Salt merchant, reach Wave C-rank · #8000004 · Day 5");
    expect(note(s)).toContain("MISSION DETAILS MISSING");
    expect(note(s)).toContain("#8000004: ACCEPTED (Task: ");
  });
  test("a mission that is only on the header says it has no description yet", () => {
    const s = run(on({ day: 5 }));
    expect(card(s)).toContain("No description yet. The AI is asked for one in its next reply.");
    expect(card(s, false)).toContain("No description yet. C-rank");
    expect(note(s)).toContain("no proper description of #8000004 Escort the Salt Merchant");
  });
  test("nothing is asked without an open mission, or for a story quest", () => {
    expect(note(run(reply({ day: 5 })))).not.toContain("MISSION DETAILS");
    expect(note(run(on({ day: 5 }, [], "Kakashi's Survival Bell Test | #7101104 | OPEN")))).not.toContain("MISSION DETAILS");
  });
  test("a finished one keeps its task and says how it ended", () => {
    const s = run(on({ day: 5 }, [FULL]), on({ day: 14 }, ["#8000004 COMPLETED (paid 30,000)"], "none"));
    expect(card(s)).toContain("Completed Bring Kenta and his cart to Wave, since bandits took the last two");
    expect(card(s)).toContain("Outcome Paid 30,000");
    expect(card(s)).not.toContain("Due");
  });
  test("what's left until the deadline", () => {
    const due = (day: number) => card(run(on({ day: 5 }, [FULL]), on({ day }))).match(/Due (.*?\))/)![1];
    expect([11, 12, 13].map(due)).toEqual(["Day 12 (1 day left)", "Day 12 (today)", "Day 12 (1 day late)"]);
  });
  test("nothing in it can break the page", () => {
    expect(mission(run(on({ day: 5 }, ["#8000004 ACCEPTED (Task: <img src=x onerror=alert(1)>; Client: <b>x</b>)"])), "#8000004", true)).not.toMatch(/<img|<b>x/);
  });
  test("a deleted reply takes its briefing with it", () => expect(run(on({ day: 5 })).briefs).toEqual({}));
});

describe("missions in saves", () => {
  const card5 = (field: string) => `===NARUTO_CAMPAIGN_SAVE===\n${on({ day: 5 }).split("\nThe bells")[0]}\nOPERATIONAL STATE:\n- Active quests and missions: ${field}\n===END_SAVE===`;
  test("the card's list gives the stage and what comes next", () => {
    expect(saveRecords(card5("#8000004: on the road, reach the coast, Day 12, Team 7; last #8 code issued: #8000004")).map((r) => [r.id, r.state, r.cause])).toEqual([["#8000004", "on the road", "reach the coast, Day 12, Team 7"]]);
    expect(saveRecords(card5("none; last #8 code issued: #8000003"))).toEqual([]);
  });
  test("a briefing survives a save, even when the card's own save is newer than it", () => {
    const s = run(on({ day: 5 }, [FULL]), `${on({ day: 5 })}\n\n${card5("#8000004: on the road, reach the coast, Day 12, Team 7")}`);
    const save = buildSave(s)!;
    expect(save).toContain("MISSION #8000004 Task: Bring Kenta");
    const b = fold(msgs(`${RESUME}\n\n${save}`, on({ day: 6 }))).state;
    expect(b.briefs).toEqual(s.briefs);
    expect(card(b)).toContain("Latest Reach the coast, Day 12, Team 7");
  });
});

test("a story quest under way has a description too, without spoilers", () => {
  const s = run(on({ day: 3 }, ["#7101104: OPEN → ADVANCED (Naruto is tied to the post)"], "Kakashi's Survival Bell Test | #7101104 | OPEN"));
  expect(knownOf(s).events[0]).toMatchObject({ kind: "now", text: "A jōnin who has never passed a squad sets his test.", latest: "Naruto is tied to the post" });
  expect(playerState(s).briefs).toEqual({});
});
