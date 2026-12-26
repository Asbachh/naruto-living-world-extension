import { describe, expect, test } from "bun:test";
import { goTo, renderMap, searchResults, type MapUi } from "../src/frontend/map";
import { viewNow } from "../src/frontend/views";
import { ageOf, atlasOf, PLAIN, type Atlas } from "../src/shared/atlas";
import { fold } from "../src/shared/engine";
import { PLACES, type Layer } from "../src/shared/places";
import { knownOf, playerState, worldOf } from "../src/shared/world";
import { header, msgs, reply, START, type H } from "./fixtures";

interface W extends H { ch?: string; arc?: string; place?: string; branch?: string; era?: string }
const LEAF = "Land of Fire → Konohagakure → Hokage Tower", SAND = "Land of Wind → Sunagakure", WAVES = "Land of Waves → Tazuna's House", BRIDGE = "Great Naruto Bridge";
const at = (o: W = {}, ledger: string[] = [], prose?: string) => reply(o, ledger, prose).replace("NS-ARC-01", o.arc ?? "NS-ARC-01").replace(/◆[^\n]*/, `◆ ${o.place ?? LEAF}`)
  .replace("Source Window: Chapter 4", o.era ? `Era: ${o.era}` : `Source Window: Chapter ${o.ch ?? "4"}`).replace("Branch: canon baseline", `Branch: ${o.branch ?? "canon baseline"}`);
const run = (...t: string[]) => fold(msgs(START, ...t.flatMap((x, i) => (i ? ["go", x] : [x])))).state;
type S = ReturnType<typeof run>;
const map = (s: S, truly = false): Atlas => { const w = worldOf(s); return atlasOf(s, w, knownOf(s, w, truly).seats, truly); };
const now = (o: W, ...more: W[]) => map(run(at(o), ...more.map((x) => at(x))));
const look = (a: Atlas, name = "Konohagakure") => a.places[name]?.look;
const UI: MapUi = { layer: "world", view: null, pick: null };
const page = (s: S, ui = UI) => renderMap({ header: s.header!, journey: playerState(s).journey, atlas: map(s) }, ui);
const NEVER = "The Bridge Is Never Finished #9101106 — active; divergent", SAVED = "Konoha Un-Destroyed #9213105 — active; divergent";
const ALL = (Object.keys(PLACES) as Layer[]).flatMap((l) => PLACES[l].map((p) => p.name));

describe("the bridge", () => {
  test("is unfinished until the first story has ended as the books have it", () => {
    for (const ch of ["4", "20", "33"]) expect(now({ ch }).places[BRIDGE], ch).toMatchObject({ look: "building", name: "Unfinished bridge" });
    expect(now({ ch: "33", day: 20 }, { ch: "36", day: 30, arc: "NS-ARC-02" }, { ch: "38", day: 34, arc: "NS-ARC-02" }).places[BRIDGE]).toBeUndefined();
    expect(now({ ch: "250", arc: "NS-ARC-07" }).places[BRIDGE]).toBeUndefined();
  });
  test("stays so where the story went another way", () => {
    expect(now({ ch: "33", branch: NEVER }, { ch: "50", arc: "NS-ARC-02", branch: NEVER }, { ch: "250", arc: "NS-ARC-07", branch: NEVER }).places[BRIDGE]).toMatchObject({ look: "building", name: "Unfinished bridge" });
  });
  test("is finished under a plainer name where the mission went another way and nobody stopped the builder", () => {
    const branch = "Mist Renegades Spared / Defected #9101104 — active; divergent";
    expect(look(now({ ch: "33", branch }), BRIDGE)).toBe("building");
    expect(now({ ch: "33", branch }, { ch: "50", arc: "NS-ARC-02", branch }).places[BRIDGE]).toEqual({ name: "Bridge to the Land of Waves" });
    expect(now({ ch: "33", branch }, { ch: "50", arc: "NS-ARC-02", branch, place: "Land of Waves → Great Naruto Bridge" }).places[BRIDGE]).toBeUndefined(); // so that is what they call it
  });
  test("is finished as soon as the story itself says so, to someone who is there", () => {
    const done = "NPC Tazuna: the bridge site → his house (the bridge is finished)", there = { ch: "33", place: WAVES };
    expect(map(run(at(there, [done], "Tazuna sets down his hammer.").replace("Kakashi Hatake, Sakura Haruno", "Kakashi Hatake, Tazuna"))).places[BRIDGE]).toEqual({ name: "Bridge to the Land of Waves" });
    expect(look(map(run(at({ ch: "33" }, [done]))), BRIDGE)).toBe("building"); // nobody told them
    const told = at(there, [done], "Tazuna sets down his hammer.").replace("Kakashi Hatake, Sakura Haruno", "Kakashi Hatake, Tazuna");
    expect(map(run(told, at({ ch: "40", day: 30, arc: "NS-ARC-02" }), at({ ch: "41", day: 40, arc: "NS-ARC-02" }))).places[BRIDGE]).toBeUndefined();
  });
  test("goes by its name of the moment on the page, and can't be searched by the later one", () => {
    const s = run(at({ ch: "20", place: WAVES })), info = { header: s.header!, journey: s.journey, atlas: map(s) };
    expect(page(s)).toContain(">Unfinished bridge</text>");
    expect(page(s)).not.toContain(">Great Naruto Bridge");
    expect(page(s, goTo("world", BRIDGE, null, info))).not.toMatch(/>[^<]*Great Naruto Bridge/);
    expect(searchResults("great naruto", info)).not.toContain("Great Naruto Bridge</b>");
    expect(searchResults("unfinished", info)).toContain("Unfinished bridge</b>");
  });
});

describe("Konohagakure", () => {
  test("follows the story", () => {
    const by = (ch: string, arc: string) => look(now({ ch, arc }));
    expect([by("50", "NS-ARC-02"), by("160", "NS-ARC-04"), by("200", "NS-ARC-05"), by("250", "NS-ARC-07"), by("420", "NS-ARC-13"), by("448", "NS-ARC-13"), by("465", "NS-ARC-14"), by("699", "NS-ARC-19"), by("705", "NS-ARC-20")])
      .toEqual(["busy", "hurt", "hurt", undefined, undefined, "ruin", "rebuilding", "rebuilding", "new"]);
  });
  test("is never touched if the attack was turned aside", () => {
    for (const [ch, arc] of [["448", "NS-ARC-13"], ["465", "NS-ARC-14"], ["699", "NS-ARC-19"]] as const) {
      const a = now({ ch: "420", arc: "NS-ARC-13", branch: SAVED }, { ch, arc, branch: SAVED });
      expect(look(a), arc).toBeUndefined();
      expect(look(a, "Ichiraku Ramen"), arc).toBeUndefined();
      expect(a.changed).not.toContain("Konohagakure");
    }
    const later = now({ ch: "705", arc: "NS-ARC-20", branch: SAVED });
    expect(later.places["Yamanaka Flowers"]?.now).toBeUndefined();
    expect(look(later, "Uchiha Compound")).toBe("empty");
  });
  test("takes what is inside it along, but not the rock or the woods", () => {
    const a = now({ ch: "448", arc: "NS-ARC-13" });
    for (const p of ["Hokage Tower", "Ichiraku Ramen", "Konoha Hospital", "East Gate"]) expect(look(a, p), p).toBe("ruin");
    for (const p of ["Hokage Monument", "Konoha Archive Library", "Forest of Death", "Training Ground 3"]) expect(look(a, p), p).toBeUndefined();
  });
  test("news of it takes its days to reach another country", () => {
    const far = (day: number, ch: string) => ({ day, ch, arc: "NS-ARC-13", place: SAND }), s = run(at(far(1300, "424")), at(far(1301, "440")));
    expect(look(map(s))).not.toBe("ruin");
    expect(look(map(s, true))).toBe("ruin");
    expect(look(map(run(at(far(1300, "424")), at(far(1301, "440")), at(far(1306, "445")))))).toBe("ruin");
  });
  test("has no rooms to walk through when it's gone, and shows the crater", () => {
    const s = run(at({ ch: "448", arc: "NS-ARC-13" })), a = map(s), info = { header: s.header!, journey: s.journey, atlas: a };
    const html = page(s, goTo("konoha", "Hokage Tower", null, info));
    expect(html).toContain("How it was: ");
    expect(html).not.toContain('data-act="map.inside"');
    expect(viewNow("Hokage Tower", a)!.art).not.toBe(viewNow("Hokage Tower", PLAIN)!.art);
    expect(searchResults("mission desk", info)).not.toContain("map.inside");
    expect(page(s, { ...UI, layer: "konoha" })).toContain("nlw-pit");
  });
  test("the rock gains a face when a Hokage does", () => {
    const n = (ch: string, arc: string, branch?: string) => now({ ch, arc, branch }).faces;
    expect(n("4", "NS-ARC-01")).toEqual(PLAIN.faces);
    expect(n("250", "NS-ARC-07")).toEqual([...PLAIN.faces, "tsunade"]);
    expect(n("250", "NS-ARC-07", "Jiraiya Becomes Fifth Hokage #9104103 — active; divergent")).toEqual([...PLAIN.faces, "jiraiya"]);
    expect(n("705", "NS-ARC-20")).toEqual([...PLAIN.faces, "tsunade", "kakashi", "naruto"]);
  });
});

describe("what the story says for itself", () => {
  const save = (states: string) => `===NARUTO_CAMPAIGN_SAVE===\n${header({ day: 9 })}\nBRANCH LEDGER:\n- Divergences: none\n- Location states: ${states}\n- History in this branch: Konohagakure: destroyed\n===END_SAVE===`;
  test("the ledger outranks the books", () => {
    const seen = map(run(at({ day: 3 }, ["Tanzaku Quarters: whole → burned down (raid)"]), at({ day: 9 })));
    expect(seen.places["Tanzaku Quarters"]).toMatchObject({ look: "ruin", day: 3 });
    expect(seen.changed).toEqual(["Tanzaku Quarters"]);
    const spared = map(run(at({ ch: "420", day: 1300, arc: "NS-ARC-13" }), at({ ch: "448", day: 1302, arc: "NS-ARC-13" }, ["Konohagakure: under attack → still standing (the barrier held)"])));
    expect(look(spared)).toBeUndefined();
  });
  test("so do a save's Location states", () => {
    const from = (states: string) => map(run(at({ day: 9 }), save(states)));
    expect(from("Sunagakure: half destroyed, since Day 4, held by the Sound; Fire Temple: abandoned, since Day 2").places).toMatchObject({ Sunagakure: { look: "hurt", day: 4 }, "Fire Temple": { look: "empty", day: 2 } });
    expect(from("[Great Naruto Bridge: finished, since Day 5, held by the islanders] [Fire Temple: burned down, since Day 3, held by nobody]").places).toMatchObject({ "Fire Temple": { look: "ruin" } });
    expect(from("[Great Naruto Bridge: finished, since Day 5]").places[BRIDGE]).toBeUndefined();
    const razed = from("Sunagakure: razed, since Day 4, held by Orochimaru");
    expect([look(razed, "Sunagakure"), JSON.stringify(razed).includes("Orochimaru")]).toEqual(["ruin", false]);
    expect(look(from("Sunagakure: razed, since Day 8"), "Sunagakure")).toBeUndefined(); // word is still on the road
    expect(from("none").changed).toEqual([]);
  });
  test("and a ◆ line", () => expect(look(now({ ch: "428", arc: "NS-ARC-13", place: "Land of Fire → Konohagakure (ruins) → Tent camp" }))).toBe("ruin"));
  test("very long lines are no trouble", () => {
    const long = `${"a".repeat(40000)} ${"ruins of ".repeat(4000)}`, t = performance.now();
    map(run(at({ place: `Land of Fire → ${long}` }, [`${long}: ${long}`, "x: ".repeat(9000)])));
    expect(performance.now() - t).toBeLessThan(1500);
  });
});

describe("the ages", () => {
  const age = (arc: string, era = "", place = LEAF) => now({ arc, place, ...(era ? { era } : {}) });
  test("are read off the token, or the Era on the Chronology line", () => {
    const of = (token: string, era: string) => { const { age, peace } = ageOf(token, `Chronology — Era: ${era}`); return `${age}${peace ? " after" : ""}`; };
    expect([of("NS-HIST-1", "Warring States (before the manga's present)."), of("NS-HIST-1", "Founding of Konohagakure"), of("NS-HIST-1", "First Shinobi World War"), of("NS-SANDBOX", "Second Great Shinobi World War"), of("NS-HIST-2", "Third Great Shinobi World War (Kakashi Gaiden's war)"),
      of("NS-ARC-06", ""), of("NS-HIST-3", "the years between the Nine-Tails attack and the Uchiha massacre"), of("NS-SANDBOX", "before the Third Shinobi World War"), of("NS-SANDBOX", "Part I, a month after the Land of Waves"), of("NS-ARC-16", "Fourth Shinobi World War")])
      .toEqual(["1", "2", "3", "4", "5", "5", "6", "4 after", "7", "7"]);
  });
  test("the hidden villages come after the clans", () => {
    const clans = age("NS-HIST-1", "Warring States", "Land of Fire → Forest Road");
    for (const v of ["Konohagakure", "Sunagakure", "Kirigakure", "Kumogakure", "Iwagakure", BRIDGE, "Otogakure"]) expect(clans.places[v], v).toEqual({ hidden: true });
    expect(clans.closed).toHaveLength(5);
    expect(age("NS-HIST-1", "Founding of Konohagakure")).toMatchObject({ places: { Konohagakure: { look: "building" }, Sunagakure: { hidden: true } }, faces: [] });
    const war = age("NS-HIST-1", "First Shinobi World War");
    expect([war.closed, war.faces, war.places.Kirigakure]).toEqual([[], ["first", "second"], { run: "The Second Mizukage, Gengetsu Hōzuki." }]);
  });
  test("the wars have their fronts, and nothing of what comes later", () => {
    const second = age("NS-SANDBOX", "Second Shinobi World War"), third = age("NS-HIST-2");
    expect([second.age, second.faces.length, second.fronts.length, look(second, "Uzushiogakure")]).toEqual(["Second Shinobi World War", 3, 1, undefined]);
    expect([third.age, third.faces.length, third.fronts.length, look(third, "Uzushiogakure")]).toEqual(["Third Shinobi World War", 3, 3, "ruin"]);
    for (const a of [second, third]) { expect(a.places[BRIDGE]).toEqual({ hidden: true }); expect(JSON.stringify(a)).not.toMatch(/Tsunade|Gaara|Naruto Uz|Orochimaru|Akatsuki|massacre/); }
    expect(third.places["Kannabi Bridge"]).toBeUndefined();
    expect(now({}).places["Kannabi Bridge"]).toEqual({ hidden: true });
  });
  test("where the character is standing is always on the map", () => {
    expect(age("NS-HIST-1", "Warring States", SAND).places.Sunagakure?.hidden).toBeUndefined();
    expect(page(run(at({ arc: "NS-HIST-1", era: "Warring States", place: "Land of Fire → Forest Road" })))).not.toMatch(/data-place="(Konoha|Suna)gakure"/);
  });
  test("a village without a map yet isn't opened", () => {
    const s = run(at({ arc: "NS-HIST-1", era: "Founding of Konohagakure" })), info = { header: s.header!, journey: s.journey, atlas: map(s) };
    expect(goTo("world", "Konohagakure", null, info).layer).toBe("world");
    expect(page(s, { ...UI, layer: "konoha" })).toContain("l-world");
  });
});

test("every place it speaks of is on a map, and it says nothing ahead of time", () => {
  const early = now({ ch: "4" });
  expect(JSON.stringify(early)).not.toMatch(/flatten|crater|Tsunade|Jiraiya|Akatsuki|Pain|Kakashi|Fifth/);
  expect(early.changed).toEqual([]);
  const eras = ["Warring States", "Founding of Konohagakure", "First Shinobi World War", "Second Shinobi World War", "Third Shinobi World War", "after the Nine-Tails attack"].map((era) => now({ arc: "NS-SANDBOX", era, place: "Land of Fire → Forest Road" }));
  for (const a of [early, ...eras, now({ ch: "448", arc: "NS-ARC-13" }), now({ ch: "705", arc: "NS-ARC-20" })]) for (const n of [...Object.keys(a.places), ...a.changed]) expect(ALL, n).toContain(n);
  for (const a of eras) expect(a.age).not.toBe("");
  expect(atlasOf(fold(msgs(START)).state)).toMatchObject({ places: {}, age: "" });
});

describe("more of what the story changes", () => {
  const tag = (a: Atlas, name = "Konohagakure") => a.places[name]?.tag;
  const HQ = "Allied Shinobi HQ", TREE = "God Tree", WAVE = "Land of Waves";
  const late = (ch: string, arc: string, o: W = {}) => now({ ch, arc, ...o });

  test("Gatō holds the Land of Waves until he falls", () => {
    expect(now({ ch: "20", place: WAVES }).places[WAVE]).toMatchObject({ look: "held", tag: "Under Gatō" });
    expect(look(late("50", "NS-ARC-02"), WAVE)).toBeUndefined();
    expect(late("250", "NS-ARC-07").places[WAVE]).toBeUndefined();
    expect(tag(now({ ch: "33", branch: NEVER }, { ch: "50", arc: "NS-ARC-02", branch: NEVER }), WAVE)).toBe("Harbour closed");
  });
  test("the exams move from the classroom to the forest to the stadium", () => {
    const by = (ch: string) => { const a = late(ch, "NS-ARC-02"); return ["Konoha Ninja Academy", "Forest of Death", "Chūnin Exam Stadium"].map((p) => look(a, p)); };
    expect(by("40")).toEqual(["busy", undefined, undefined]);
    expect(by("60")[1]).toBe("busy");
    expect(by("100")).toEqual([undefined, undefined, "busy"]);
    expect(["Konoha Ninja Academy", "Forest of Death"].map((p) => look(late("160", "NS-ARC-04"), p))).toEqual([undefined, undefined]);
  });
  test("a village under attack is still standing, and its houses are untouched", () => {
    const a = late("425", "NS-ARC-13");
    expect(tag(a)).toBe("Under attack");
    expect(look(a, "Ichiraku Ramen")).toBeUndefined();
    expect(look(late("425", "NS-ARC-13", { branch: SAVED }))).toBeUndefined();
  });
  test("each change stays away where its event was prevented", () => {
    const pairs: Array<[place: string, ch: string, arc: string, look: "ruin" | "hurt", branch: string]> = [
      ["Fire Temple", "330", "NS-ARC-10", "ruin", "#9209105"], ["Nara Clan Forest", "345", "NS-ARC-11", "hurt", "#9209104"],
    ];
    for (const [place, ch, arc, l, code] of pairs) {
      expect(look(late(ch, arc), place), place).toBe(l);
      expect(look(late(ch, arc, { branch: `It went otherwise ${code} — active; divergent` }), place), place).toBeUndefined();
    }
  });
  test("places the war makes are on no map before it, and can't be searched", () => {
    const s = run(at({ ch: "300", arc: "NS-ARC-08" })), info = { header: s.header!, journey: s.journey, atlas: map(s) };
    for (const p of [HQ, TREE]) {
      expect(map(s).places[p]).toEqual({ hidden: true });
      expect(searchResults(p, info)).not.toContain(`${p}</b>`);
      expect(page(s)).not.toContain(`>${p}</text>`);
    }
    for (const era of ["First Shinobi World War", "Second Shinobi World War", "Third Shinobi World War"]) expect(now({ era }).places[HQ], era).toMatchObject({ hidden: true });
  });
  test("the Fourth War has its banner, its battlefields and its headquarters", () => {
    const a = late("520", "NS-ARC-16");
    expect(a.age).toBe("Fourth Shinobi World War");
    expect(a.fronts.map((f) => f.name)).toContain("First Division");
    expect(a.places[HQ]?.hidden).toBeUndefined();
    expect(tag(a, "Yugakure")).toBe("Evacuated");
    expect(late("490", "NS-ARC-15").fronts).toEqual([]);
    const b = late("620", "NS-ARC-18");
    expect(look(b, HQ)).toBe("ruin");
    expect(b.fronts.map((f) => f.name)).not.toContain("First Division");
  });
  test("under the red moon every village sleeps, and wakes when it is over", () => {
    const a = late("680", "NS-ARC-19");
    expect(a).toMatchObject({ dream: true, age: "Infinite Tsukuyomi", fronts: [] });
    expect(look(a, "Sunagakure")).toBe("asleep");
    expect(look(a, TREE)).toBe("asleep");
    expect(a.changed).not.toContain("Sunagakure");
    const cut = late("680", "NS-ARC-19", { branch: "The Tree Is Cut #9218105 — active; divergent" });
    expect(cut.dream).toBeUndefined();
    expect(look(cut, TREE)).toBe("ruin");
    const after = late("705", "NS-ARC-20");
    expect([after.dream, after.age, after.places[TREE]?.hidden, after.places[HQ]?.hidden, look(after, "Sunagakure")]).toEqual([undefined, "", true, true, undefined]);
  });
  test("the ledger's own words can take a place or free it", () => {
    const from = (...changes: string[]) => look(map(run(at({ place: SAND }), ...changes.map((c, i) => at({ place: SAND, day: 5 + i }, [`Sunagakure: ${c}`])))), "Sunagakure");
    expect([from("free → occupied (the Sound)"), from("quiet → under siege (the Sound)"), from("free → occupied (the Sound)", "occupied → liberated (its own people)")]).toEqual(["held", "alert", undefined]);
  });
  test("every state is drawn on every map without a fault", () => {
    for (const [ch, arc] of [["20", "NS-ARC-01"], ["60", "NS-ARC-02"], ["130", "NS-ARC-03"], ["160", "NS-ARC-04"], ["255", "NS-ARC-07"], ["330", "NS-ARC-10"], ["425", "NS-ARC-13"], ["470", "NS-ARC-14"], ["520", "NS-ARC-16"], ["650", "NS-ARC-18"], ["680", "NS-ARC-19"], ["705", "NS-ARC-20"]]) {
      const s = run(at({ ch, arc }));
      for (const layer of Object.keys(PLACES) as Layer[]) expect(page(s, { ...UI, layer }), `${ch} ${layer}`).not.toMatch(/NaN|undefined|\[object/);
    }
  });
});
