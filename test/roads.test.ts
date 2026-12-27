import { describe, expect, test } from "bun:test";
import events from "../src/data/events.json";
import { buildView, fold } from "../src/shared/engine";
import { renderTracker } from "../src/shared/prompt";
import { factsOf, MAKES, questionOf, ROADS, UNDER } from "../src/shared/roads";
import { rippleChange, ripplesOn } from "../src/shared/ripples";
import { buildSave, RESUME } from "../src/shared/save";
import { DEFAULT_SETTINGS } from "../src/shared/types";
import { knownOf, playerState, renderWorld, worldOf } from "../src/shared/world";
import { fatesOf } from "../src/shared/fates";
import { databookOf } from "../src/shared/people";
import { msgs, reply, START, type H } from "./fixtures";

interface W extends H { ch?: string; arc?: string; quests?: string; scene?: string; branch?: string; au?: string; rip?: string }
const at = (o: W = {}, ledger: string[] = [], prose?: string) => reply(o, ledger, prose).replace("Chapter 4", `Chapter ${o.ch ?? "4"}`).replace("NS-ARC-01", o.arc ?? "NS-ARC-01")
  .replace("LW_CURRENT", `Quests: ${o.quests ?? "none"}\nLW_CURRENT`).replace("Kakashi Hatake, Sakura Haruno at the posts", o.scene ?? "Kakashi Hatake, Sakura Haruno at the posts")
  .replace("Branch: canon baseline", `Branch: ${o.branch ?? "canon baseline"}${o.au ? ` — AU Arc: ${o.au}` : ""}${o.rip ? ` — Ripples: ${o.rip}` : ""}`);
const run = (...t: string[]) => fold(msgs(START, ...t.flatMap((x, i) => (i ? ["go", x] : [x])))).state;
type S = ReturnType<typeof run>;
const event = (s: S, code: string) => worldOf(s).events.find((e) => e.code === code)!;
const note = (s: S) => renderTracker(buildView(s));
const page = (s: S, spoilers = false) => { const k = knownOf(s, undefined, spoilers), w = worldOf(s), b = databookOf(s, k, DEFAULT_SETTINGS, w); return JSON.stringify([buildView(playerState(s)), k, b, fatesOf(s, b, { spoilers }, w)]); };
const SPARED = "Mist Renegades Spared / Defected #9101104 — active; divergent — Haku lives", JIRAIYA = "Jiraiya Becomes Fifth Hokage #9104103 — active; divergent — he takes the hat";
const HUNTERS = "RP-03 wave, Mist hunters ask in Waves for a masked boy, Day 41";

describe("the roads", () => {
  const codes = new Set(events.events.map((e) => e[0] as string)), order = [...codes];
  test("every fact and code is a real one", () => {
    const facts = new Set([...UNDER.values()].flat());
    expect(ROADS.size).toBe(139);
    for (const b of events.branches) expect(ROADS.has(b[0] as string), b[0] as string).toBe(true);
    for (const [c, r] of ROADS) for (const x of r.bends.keys()) expect(codes.has(x), `${c} ${x}`).toBe(true);
    for (const [arc] of events.arcs) if (arc !== "NS-FILM-RTN") expect(factsOf(arc as string).length * questionOf(arc as string).length, arc as string).toBeGreaterThan(0);
    for (const [c, made] of MAKES) for (const f of made) {
      expect(codes.has(c) && facts.has(f), `${c} ${f}`).toBe(true);
      expect(order.some((x) => x > c && UNDER.get(x)?.includes(f)), `${f} matters to something after ${c}`).toBe(true);
    }
  });
});

describe("reading ripples", () => {
  test("off the header, however it is punctuated", () => {
    expect(ripplesOn(`Part I · Konoha Crush — Branch: ${SPARED} — AU Arc: Nobody on the Roof — Ripples: ${HUNTERS}; RP-4 stir, Tazuna names a boat after Haku, Day 44 — History: Chūnin Exams (Premade)`)).toEqual([
      { id: "RP-03", size: "wave", text: "Mist hunters ask in Waves for a masked boy", due: 41 },
      { id: "RP-04", size: "stir", text: "Tazuna names a boat after Haku", due: 44 },
    ]);
    expect(ripplesOn("Branch: x — Ripples: RP-07 (from RP-03) flood: the Mist sends a fleet, around Day 60. RP-08 stir, a letter of Day 12 is found")).toEqual([
      { id: "RP-07", size: "flood", text: "the Mist sends a fleet", due: 60 }, { id: "RP-08", size: "stir", text: "a letter of Day 12 is found", due: null },
    ]);
    for (const x of ["none", "", "none — History: Arc (Premade)"]) expect(ripplesOn(`Branch: x — Ripples: ${x}`)).toEqual([]);
  });
  test("off the ledger", () => {
    const c = (x: string) => { const { id, end, into, cause, size, text, due } = rippleChange(x)!; return [id, end, into, cause, size, text, due]; };
    expect(c("RP-03 open → landed (they found the boat)")).toEqual(["RP-03", "landed", "", "they found the boat", "", "", null]);
    expect(c("RP-03 open → grown into RP-08 (they found the boat)")).toEqual(["RP-03", "grown", "RP-08", "they found the boat", "", "", null]);
    expect(c("RP-3: open → faded, Tazuna paid them")).toEqual(["RP-03", "faded", "", "Tazuna paid them", "", "", null]);
    expect(c("RP-08 (from RP-03) opened: flood, the Mist sends a fleet, Day 60 (one hunter got home)")).toEqual(["RP-08", null, "", "one hunter got home", "flood", "the Mist sends a fleet", 60]);
    expect(c("RP-04 stir, Tazuna names a boat, Day 44 → Day 46 (storm)")).toEqual(["RP-04", null, "", "storm", "stir", "Tazuna names a boat", 46]);
    expect(rippleChange("Ryo +200")).toBeNull();
  });
  test("a very long line is no trouble", () => {
    const long = `Branch: x — Ripples: RP-01 wave${" — ,;".repeat(40_000)}Day`, t = performance.now();
    ripplesOn(long); rippleChange(`RP-01 ${"→ ".repeat(40_000)}(`); auTitleSafe(long);
    expect(performance.now() - t).toBeLessThan(1500);
  });
});
const auTitleSafe = (x: string) => fold(msgs(START, at({ branch: x }))).state;

describe("ripples on their Day", () => {
  const RIP = `${HUNTERS}; RP-04 stir, Tazuna names a boat after Haku, Day 44`;
  test("the narrator hears what is due, what waits and what the header lost", () => {
    const first = at({ day: 38, branch: SPARED, rip: RIP });
    expect(note(run(first))).toContain("ON THE WAY, not yet: RP-03 wave: Mist hunters ask in Waves for a masked boy (Day 41, in 3 days); RP-04 stir");
    expect(note(run(first))).not.toContain("DUE NOW");
    const day = run(first, at({ day: 43, branch: SPARED, rip: RIP }));
    expect(note(day)).toContain("DUE NOW: RP-03 wave: Mist hunters ask in Waves for a masked boy (Day 41, 2 days late). It happens in this reply or the next");
    expect(note(run(first, at({ day: 39, branch: SPARED, rip: HUNTERS })))).toContain("STILL OPEN BUT GONE FROM THE HEADER: RP-04");
    // A chat without ripples, such as one with an older card, pays nothing.
    expect(note(run(at({ day: 5 })))).not.toContain("RIPPLES");
  });
  test("one that is put off twice is pointed out", () => {
    const s = run(at({ day: 41, branch: SPARED, rip: HUNTERS }), at({ day: 42, branch: SPARED, rip: HUNTERS.replace("41", "45") }), at({ day: 45, branch: SPARED, rip: HUNTERS.replace("41", "45") }));
    expect(note(s)).toContain("(Day 45, today, put off already)");
  });
  test("an ended one leaves the list, and grows into the next", () => {
    const s = run(at({ day: 41, branch: SPARED, rip: RIP }, ["RP-03 open → grown into RP-05 (one of them got home)", "RP-05 opened: flood, the Mist sends a ship, Day 50 (from RP-03)"]));
    expect(s.ripples.map((r) => [r.id, r.end, r.into, r.due])).toEqual([["RP-03", "grown", "RP-05", 41], ["RP-04", null, "", 44], ["RP-05", null, "", 50]]);
    const next = run(at({ day: 41, branch: SPARED, rip: RIP }, ["RP-03 open → landed (one of them got home)"]), at({ day: 42, branch: SPARED, rip: RIP }));
    expect(note(next)).toContain("OVER, so take off the header: RP-03 (landed)");
    expect(note(next)).not.toContain("DUE NOW");
    // The same number with a new Day has come back.
    expect(run(at({ day: 41, branch: SPARED, rip: RIP }, ["RP-03 open → grown (bigger)"]), at({ day: 42, branch: SPARED, rip: "RP-03 flood, a fleet, Day 60" })).ripples[0]).toMatchObject({ end: null, size: "flood", due: 60 });
  });
  test("a sixth is one too many", () => {
    const six = Array.from({ length: 6 }, (_, i) => `RP-0${i + 1} ${i === 3 ? "stir" : "wave"}, thing ${i}, Day ${50 + i}`).join("; ");
    expect(note(run(at({ day: 40, branch: SPARED, rip: six })))).toContain("6 are open and the header holds 5: finish RP-04 off-screen");
  });
  test("a reroll takes its ripples with it", () => {
    const one = at({ day: 41, branch: SPARED, rip: RIP });
    expect(run(one, at({ day: 42, branch: SPARED, rip: RIP }, ["RP-03 open → landed (x)"])).ripples[0]!.end).toBe("landed");
    expect(run(one).ripples[0]!.end).toBeNull();
  });
  test("three waves in one arc bring something down, and a flood does it alone", () => {
    const wave = (n: number, day: number) => at({ day, arc: "NS-ARC-02", ch: "45", branch: SPARED, rip: `RP-0${n} wave, thing ${n}, Day ${day}` }, [`RP-0${n} open → landed (it did)`]);
    expect(renderWorld(run(wave(1, 40), wave(2, 41)))).not.toContain("SNOWBALL");
    const s = renderWorld(run(wave(1, 40), wave(2, 41), wave(3, 42)));
    expect(s).toContain("SNOWBALL: RP-01 (thing 1), RP-02 (thing 2), RP-03 (thing 3) have all come true in this arc");
    expect(s).toContain("THE PLOT IS SECRET");
    expect(renderWorld(run(wave(1, 40), wave(2, 41), wave(3, 42), at({ day: 43, arc: "NS-ARC-02", ch: "45" }), at({ day: 44, arc: "NS-ARC-02", ch: "45" })))).not.toContain("SNOWBALL");
    expect(renderWorld(run(at({ day: 40, branch: SPARED, rip: "RP-01 flood, a fleet, Day 40" }, ["RP-01 open → landed (it came)"])))).toContain("SNOWBALL: RP-01 (a fleet) has come true. It brings");
  });
});

describe("a change reaches later arcs", () => {
  const hat = at({ arc: "NS-ARC-04", ch: "144", day: 50, branch: JIRAIYA });
  test("Jiraiya in the hat: what stood on Tsunade falls in the next arc, and what bends says how", () => {
    const s = run(hat, at({ arc: "NS-ARC-05", ch: "174", day: 90, branch: JIRAIYA }));
    expect(event(s, "7105103")).toMatchObject({ status: "fallen", lost: { fact: "TSUNADE IS THE FIFTH", why: "Jiraiya Becomes Fifth Hokage #9104103" } });
    expect(event(s, "7105105")).toMatchObject({ status: "later" });
    const n = renderWorld(s);
    expect(n).toContain("NO LONGER TRUE IN THIS STORY:\n- TSUNADE IS THE FIFTH (Jiraiya Becomes Fifth Hokage #9104103). So not as the books have them: #7105103 Shikamaru's Retrieval Squad");
    expect(n).toContain("STILL COMES, BUT DIFFERENTLY:\n- #7105105 Chōji vs. Jirōbō: he sends jōnin after them");
    expect(n).toContain("IS IT STILL TRUE? Decide from what play has shown:\n- since Jiraiya Becomes Fifth Hokage #9104103: ALL FIVE COME HOME (#7105110 stands on it)");
  });
  test("years later he does not die in the rain, and nobody hears that he did", () => {
    const later = (o: string) => run(at({ arc: "NS-ARC-04", ch: "144", day: 50, branch: o }), at({ arc: "NS-ARC-11", ch: "370", day: 1300, branch: o }), at({ arc: "NS-ARC-13", ch: "432", day: 1340, branch: o }), at({ arc: "NS-ARC-13", ch: "432", day: 1360, branch: o }));
    expect(event(later("canon baseline"), "7211108").status).toBe("done");
    expect(event(later(JIRAIYA), "7211108").status).toBe("fallen");
    const page = (s: S) => { const k = knownOf(s); return JSON.stringify(databookOf(s, k, DEFAULT_SETTINGS, worldOf(s)).pages.filter((p) => p.name === "Jiraiya")); };
    expect(page(later("canon baseline"))).not.toBe(page(later(JIRAIYA)));
    expect(page(later("canon baseline"))).toContain('"dead":true');
    expect(page(later(JIRAIYA))).toContain('"dead":false');
  });
  test("Haku spared in Waves is noticed in the war", () => {
    const s = run(at({ ch: "33", day: 20, branch: SPARED }), at({ arc: "NS-ARC-16", ch: "516", day: 1500, branch: SPARED }));
    // Next to the books' own summary, so that one is never read without the other.
    expect(renderWorld(s)).toMatch(/NEXT: #7216102 Zabuza and Haku: [^\n]* BUT IN THIS STORY: whichever of them lives is not in Kabuto's coffins/);
    expect(knownOf(s).ahead.map((x) => x.hint)).toContain("Something you changed will make this one go differently.");
  });
  test("what came before the change stays as it was", () => {
    const s = run(hat, at({ arc: "NS-ARC-05", ch: "174", day: 90, branch: JIRAIYA }));
    for (const c of ["7101104", "7103107", "7103108"]) expect(event(s, c).status, c).toBe("done");
  });
  test("a change that no branch was written for puts what it was to make true in doubt", () => {
    const s = run(at({ arc: "NS-ARC-03", ch: "124", day: 50 }), at({ arc: "NS-ARC-03", ch: "139", day: 60 }, ["#7103107: OPEN → DIVERGED (the Third lives)"]), at({ arc: "NS-ARC-04", ch: "140", day: 70 }));
    const n = renderWorld(s);
    expect(n).toContain("- since #7103107 The Dead Demon Consuming Seal — Will of Fire went another way: THE CHAIR IS EMPTY (#7104101");
    expect(n).toContain("OROCHIMARU LIVES, WITH DEAD ARMS");
    // A verdict on the ledger settles it.
    expect(renderWorld(run(at({ arc: "NS-ARC-04", ch: "140", day: 70 }, ["#7103107: OPEN → DIVERGED (the Third lives)", ...[1, 3, 5, 8].map((x) => `#710410${x}: dormant → OPEN (judged)`)])))).not.toContain("THE CHAIR IS EMPTY");
  });
  test("a quest the character played is never called off after the fact", () => {
    const s = run(hat, at({ arc: "NS-ARC-05", ch: "181", day: 90, branch: JIRAIYA, quests: "Shikamaru's Retrieval Squad #7105103 | OPEN" }), at({ arc: "NS-ARC-05", ch: "200", day: 92, branch: JIRAIYA }));
    expect(event(s, "7105103").status).toBe("done");
  });
  test("when the arc's own question is gone, it says so", () => {
    const s = run(at({ arc: "NS-ARC-02", ch: "45", day: 40, branch: "The Last Two to Know #9219105" }), at({ arc: "NS-ARC-05", ch: "174", day: 90, branch: "The Last Two to Know #9219105" }));
    expect(renderWorld(s)).toContain("What Sasuke Recovery Mission is about rested on SASUKE WANTS TO LEAVE. If nobody can ask it any more");
  });
  test("the original story is told as it always was", () => {
    for (const [arc, ch] of [["NS-ARC-02", "45"], ["NS-ARC-05", "174"], ["NS-ARC-13", "420"], ["NS-ARC-19", "690"]]) {
      const n = renderWorld(run(at({ arc, ch, day: 50 })));
      expect(n).not.toMatch(/NO LONGER TRUE|DIFFERENTLY|STILL TRUE|SNOWBALL|ARC OF ITS OWN|IN THIS STORY/);
    }
  });
  test("the note stays short with every road open at once", () => {
    const all = [...ROADS.keys()].slice(0, 40).map((c) => `x #${c}`).join(", ");
    for (const [arc, ch] of [["NS-ARC-05", "174"], ["NS-ARC-14", "455"], ["NS-ARC-17", "570"]]) expect(renderWorld(run(at({ arc, ch, day: 50, branch: all }))).length).toBeLessThan(14_000);
    expect(renderWorld(run(at({ arc: "NS-ARC-05", ch: "174", day: 50, branch: JIRAIYA }))).length).toBeLessThan(6500);
  });
});

describe("an arc of play's own", () => {
  const AU = { arc: "NS-ARC-03", ch: "115", branch: "The Snake Is Seen — divergent — the snake was seen", au: "Nobody on the Roof" };
  const s = run(at({ arc: "NS-ARC-02", ch: "114", day: 60 }), at({ ...AU, day: 61 }), at({ ...AU, day: 95 }));
  test("the original arc isn't pushed any more, however long it takes", () => {
    const n = renderWorld(s);
    expect(n).toContain('AN ARC OF ITS OWN: "Nobody on the Roof", since Day 61, in place of what was left of Konoha Crush (NS-ARC-03)');
    expect(n).toContain("weigh Search for Tsunade (NS-ARC-04)");
    expect(n).not.toMatch(/OVER BY NOW|UNDER WAY:|NEXT|LATER IN THIS ARC|Akatsuki will hear/);
    expect(knownOf(s).ahead).toEqual([{ days: null, hint: "This arc is your own. Nobody has written what comes next.", title: "" }]);
  });
  test("what it replaced never happened, even once the story has moved on", () => {
    const next = run(at({ arc: "NS-ARC-02", ch: "114", day: 60 }), at({ ...AU, day: 61 }), at({ arc: "NS-ARC-04", ch: "144", day: 120, branch: "divergent — the snake was seen" }), at({ arc: "NS-ARC-04", ch: "144", day: 130, branch: "divergent — the snake was seen" }));
    expect(event(next, "7103107").status).toBe("fallen");
    expect(knownOf(next).events.map((e) => e.text).join()).not.toContain("The Third Hokage, Hiruzen Sarutobi, died");
    expect(knownOf(next).seats.find((x) => x.village === "Konohagakure")?.who).toBe("Third Hokage, Hiruzen Sarutobi");
    expect(renderWorld(next)).toContain("THE CHAIR IS EMPTY");
    expect(event(next, "7102112").status).toBe("done");
  });
});

describe("what the page gets", () => {
  const s = run(at({ day: 14, ch: "33", branch: SPARED }), at({ day: 38, ch: "33", branch: SPARED, rip: HUNTERS }));
  test("no word of what is on its way, only that something is", () => {
    expect(page(s)).not.toMatch(/Mist hunters|masked boy, Day|RP-03/);
    expect(knownOf(s).road).toEqual({ changed: [{ day: 14, name: "Mist Renegades Spared / Defected" }, { day: null, name: "Haku lives" }], arc: "", coming: [{ size: "wave", days: 3, day: null, end: null, text: "", cause: "" }], came: [], unseen: 0 });
    expect(page(s, true)).toContain("Mist hunters ask in Waves");
  });
  test("what came of it, if they could have noticed", () => {
    const end = (prose: string) => run(at({ day: 41, branch: SPARED, rip: HUNTERS }, ["RP-03 open → landed (Tazuna sent them the wrong way)"], prose));
    expect(knownOf(end("Tazuna is laughing before he has shut the door.")).road).toMatchObject({ came: [{ day: 41, end: "landed", text: "Mist hunters ask in Waves for a masked boy", cause: "Tazuna sent them the wrong way" }], unseen: 0 });
    expect(knownOf(end("The bells chime.")).road).toMatchObject({ came: [], unseen: 1 });
    expect(page(end("The bells chime."))).not.toMatch(/Tazuna sent/);
  });
});

describe("saves", () => {
  test("a resumed campaign knows its roads, its own arcs and what has ended", () => {
    const s = run(at({ arc: "NS-ARC-02", ch: "114", day: 60, branch: SPARED, rip: HUNTERS }, ["RP-03 open → landed (they left)"]), at({ arc: "NS-ARC-03", ch: "115", day: 61, branch: SPARED, au: "Nobody on the Roof", rip: "RP-04 stir, a boat, Day 70" }), at({ arc: "NS-ARC-04", ch: "144", day: 120, branch: SPARED, rip: "RP-04 stir, a boat, Day 125" }));
    const b = fold(msgs(`${RESUME}\n\n${buildSave(s)!}`, at({ arc: "NS-ARC-04", ch: "144", day: 121, branch: SPARED, rip: "RP-04 stir, a boat, Day 125" }))).state;
    expect(b.ripples.map((r) => [r.id, r.end, r.text, r.due])).toEqual([["RP-04", null, "a boat", 125], ["RP-03", "landed", "Mist hunters ask in Waves for a masked boy", null]].sort((x, y) => b.ripples.findIndex((r) => r.id === x[0]) - b.ripples.findIndex((r) => r.id === y[0])) as never);
    expect(b.ownArcs).toMatchObject([{ title: "Nobody on the Roof", token: "NS-ARC-03", chapter: "Chapter 115", day: 61, open: false }]);
    expect(event(b, "7103107").status).toBe("fallen");
    expect(b.branches["#9101104"]).toMatchObject({ token: "NS-ARC-02" });
    expect(note(b)).not.toContain("GONE FROM THE HEADER");
  });
  test("going back to an older save drops the ripples opened since", () => {
    const early = run(at({ day: 38, branch: SPARED, rip: HUNTERS })), save = buildSave(early)!;
    const s = fold(msgs(START, at({ day: 38, branch: SPARED, rip: HUNTERS }), "go", at({ day: 41, branch: SPARED, rip: "RP-09 flood, a fleet, Day 50" }), `${RESUME}\n\n${save}`, at({ day: 38, branch: SPARED, rip: HUNTERS }))).state;
    expect(s.ripples.map((r) => r.id)).toEqual(["RP-03"]);
  });
});
