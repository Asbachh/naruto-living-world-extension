import { cleanLook, locksOf, MARKS, MIXABLE, PATTERNS, type PowerLook, PUPILS, SHAPES, TAIL_KINDS, tidyEye, tidyMix } from "../src/shared/looks";
import { EYES, type LookEdit, setEye, setField } from "../src/frontend/lookform";
import { describe, expect, test } from "bun:test";
import { conditionsOf, statsOn } from "../src/shared/conditions";
import { bodyPanel, spotOf } from "../src/frontend/body";
import { auraOf, renderPowers } from "../src/frontend/powers";
import { quest } from "../src/frontend/view";
import { lookup, search } from "../src/shared/catalog";
import { buildView, fold } from "../src/shared/engine";
import { parseHeader, parseLine, regionsOf } from "../src/shared/parse";
import { hostArt } from "../src/frontend/cloak";
import { BODY, large } from "../src/frontend/dummy";
import { garbOf } from "../src/frontend/garb";
import { powersOf } from "../src/shared/powers";
import { renderTracker } from "../src/shared/prompt";
import { chakraMax, costOf } from "../src/shared/rules";
import { buildSave, RESUME } from "../src/shared/save";
import { parseCombat, parseRecord } from "../src/shared/records";
import { MAP_PATHS } from "../src/frontend/map-data";
import { locate, PLACES, TRAVEL, VILLAGE, VILLAGES, type Layer } from "../src/shared/places";
import { COMBAT, header, msgs, reply, START } from "./fixtures";

const run = (...t: string[]) => fold(msgs(...t)).state;
const names = (s: ReturnType<typeof run>) => conditionsOf(s.header).map((c) => c.name);
const J = (s: ReturnType<typeof run>, n: string) => buildView(s).jutsu.find((j) => j.name.includes(n))!;

describe("header", () => {
  test("reads every line of the card's format", () => {
    const h = parseHeader(reply({ tags: "[injury: deep cut on left forearm — Raw] [injury: cracked ribs — Treated] [status: Poison — Sasori's blade, needs an antidote] [soaked]" }))!;
    expect(h).toMatchObject({ day: 3, name: "Sora Takahashi", tier: "Genin", control: "Refined", natures: ["Fire", "Wind"], ryo: 1200, party: "Team 7", allegiance: "Konohagakure", chapter: "Chapter 4", token: "NS-ARC-01", flags: ["soaked"] });
    expect(h.clock).toBe(3 * 1440 + 550);
    expect(h.place).toHaveLength(4);
    expect(h.wounds.map((w) => [w.tag, w.regions])).toEqual([["Raw", ["larm"]], ["Treated", ["torso"]]]);
    expect(h.statuses[0]).toEqual({ name: "Poison", detail: "Sasori's blade, needs an antidote" });
    expect(h.stats).toEqual({ Nin: 2, Tai: 2.5, Gen: 1, Int: 2, Str: 2, Spd: 2.5, Sta: 3, Seals: 2 });
    expect(h.styles).toHaveLength(4);
    expect(h.signature.map((s) => [s.name, s.cost, s.stage])).toEqual([["Shadow Clone", 33, "Usable"], ["Wind Release: Gale Palm", 30, "Unstable"], ["Substitution", 4, "Usable"]]);
    expect(h.tools).toEqual([{ name: "kunai", count: 6 }, { name: "smoke bombs", count: 2 }]);
    expect(h.scene).toContain("Kakashi");
    expect(h.hooks).toBe("Iruka promised ramen");
  });
  test("extra pools, the seal, Special Jōnin and missing ***", () => {
    const t = header().replace("Chakra 92/120", "Chakra 2050/2050 · Tailed Beast 45000/45000 · Sight 9/10 · Cursed Seal: Lv 2").replace("Chakra: Genin", "Chakra: Special Jōnin").replace(/\n\*\*\*$/, "");
    const h = parseHeader(t)!;
    expect(h.pools.map((p) => p.name)).toEqual(["Tailed Beast", "Sight"]);
    expect(h).toMatchObject({ cursedSeal: 2, tier: "Special Jōnin" });
    expect(parseHeader("no header")).toBeNull();
  });
  test("body parts", () => {
    expect(regionsOf("burns on both hands")).toEqual(["larm", "rarm"]);
    expect(regionsOf("back of the right hand")).toEqual(["rarm"]);
    expect(regionsOf("gash across the back")).toEqual(["torso"]);
  });
});

describe("chakra arithmetic matches the card's own examples", () => {
  const h = (o = {}) => parseHeader(header(o))!;
  const base = { rank: "A" as const, nature: "", kind: "", seals: "", study: null, baseFrom: "set" as const, perClone: null, printed: null, from: "", touched: 0 };
  test("genin Sasuke's Chidori: 60 at Refined = 80", () => {
    const c = costOf({ ...base, key: "chidori", name: "Chidori", stage: "Usable", base: 60 }, { ...h(), styles: [] });
    expect(c.standing).toBe(80);
    expect(c.efficiency).toBe(75);
  });
  test("Naruto's first Rasengan caps at x3 = 180", () => {
    const c = costOf({ ...base, key: "rasengan", name: "Rasengan", stage: "Unstable", base: 60 }, { ...h({ control: "Basic" }), tier: "Vast", styles: [] });
    expect(c.standing).toBe(180);
  });
  test("reserve maximums", () => {
    expect(chakraMax("Vast", 3)).toBe(1900);
    expect(chakraMax("Genin", 3)).toBe(120);
    expect(chakraMax("Legend", 5)).toBeNull();
  });
  test("low chakra and an active Cursed Seal change only the cost now", () => {
    const j = { ...base, key: "chidori", name: "Chidori", stage: "Usable" as const, base: 60 };
    const head = { ...h({ ck: "20/120" }), styles: [] };
    expect(costOf(j, head)).toMatchObject({ standing: 80, now: 100 });
    expect(costOf(j, { ...head, chakra: { name: "Chakra", now: 100, max: 120 }, cursedSeal: 2 }).now).toBe(8);
  });
});

describe("jutsu library", () => {
  test("Signature is learned, with base worked back from the printed cost", () => {
    const s = run(START, reply());
    expect(J(s, "Shadow Clone")).toMatchObject({ learned: true, base: 25, perClone: 5, stage: "Usable" });
    expect(J(s, "Gale Palm").cost).toMatchObject({ standing: 30, efficiency: 50, mismatch: false });
    expect(J(s, "Substitution").seals).toContain("Tiger");
  });
  test("better control lowers the cost and flags an outdated header", () => {
    const s = run(START, reply(), "train", reply({ control: "Precise" }));
    expect(J(s, "Gale Palm").cost).toMatchObject({ standing: 23, mismatch: true });
    expect(renderTracker(buildView(s))).toContain("header prints 30, correct it");
  });
  test("stored, studied, then learned through the card's ledger line", () => {
    const t = [START, reply({}, ["Jutsu: Rasengan Studying 1/3 (Jiraiya)"]), "study", reply({}, ["Jutsu: Rasengan Studying 1/3 → Studying 2/3 (Jiraiya)"])];
    let s = run(...t);
    expect(J(s, "Rasengan")).toMatchObject({ learned: false, stage: "Studying", study: { done: 2, need: 3 }, rank: "A" });
    s = run(...t, "again", `${reply()}\n[LEDGER Day 9] Jutsu: Rasengan Studying 3/3 → Unstable (Jiraiya) · NPC Iruka: the Academy → home (night)`);
    expect(J(s, "Rasengan")).toMatchObject({ learned: true, stage: "Unstable", study: null });
    expect(s.log).toHaveLength(3);
  });
  test("a raw hand, sealed chakra or an empty pool blocks casting", () => {
    expect(J(run(START, reply({ tags: "[injury: broken right hand — Raw]" })), "Gale Palm").cost.blocks).toEqual(["raw arm or hand wound"]);
    expect(J(run(START, reply({ tags: "[status: Chakra-Sealed — Neji, hours]" })), "Gale Palm").cost.blocks).toEqual(["chakra is sealed"]);
    expect(J(run(START, reply({ ck: "5/120" })), "Shadow Clone").cost.blocks[0]).toContain("needs");
  });
  test("catalog finds short names and searches", () => {
    expect(lookup("Great Fireball")?.key).toBe("fire release great fireball");
    expect(lookup("Rasengan")?.name).toBe("Rasengan");
    expect(search("chidori")[0]!.name).toBe("Chidori");
  });
});

describe("conditions are the card's own", () => {
  test("an ordinary header adds nothing the card didn't print", () => {
    expect(names(run(START, reply({ tags: "" })))).toEqual([]);
    expect(names(run(START, reply({ tags: "[fatigue]" }), "wait", reply({ day: 6, tags: "[fatigue]" })))).toEqual(["Fatigue"]);
  });
  test("thresholds, statuses, seal and sight", () => {
    const s = run(START, reply({ hp: "20/100", ck: "10/120", tags: "[status: Genjutsu — Itachi, until released] [soaked]" }));
    expect(names(s)).toEqual(["Body slowing", "Near collapse", "Genjutsu", "Soaked"]);
    expect(buildView(s).effective).toMatchObject({ Tai: 2, Spd: 2, Nin: 2, Str: 2 });
    const h = parseHeader(header({ hp: "0/100", ck: "130/120 · Sight 2/10 · Cursed Seal: Lv 1", tags: "[ration pill]" }));
    expect(conditionsOf(h).map((c) => c.name).sort()).toEqual(["Cursed Seal Lv 1", "Down", "Failing sight", "Ration pill"]);
  });
  test("stat numbers count only in Dice Mode", () => {
    const at = (modes?: string) => parseHeader(header({ hp: "20/100", modes, tags: "[status: Poison — senbon]" }))!;
    expect([undefined, "Hard Mode · First Person Mode", "Hard Mode · Dice Mode", "Stat Block Mode"].map((m) => statsOn(at(m)))).toEqual([false, false, true, true]);
    expect(conditionsOf(at()).map((c) => c.effect).join()).not.toMatch(/Tai|stat/);
    expect(conditionsOf(at("Dice Mode")).map((c) => c.effect).join()).toMatch(/Tai and Spd.*stat dulled|stat dulled.*Tai and Spd/);
  });
  test("the player's command turns Dice Mode on until it is dropped, even if the header forgets it", () => {
    const on = (...t: string[]) => run(...t).dice;
    for (const cmd of ["Dice Mode", "Switch to Dice Mode", "Stat Block Mode", "switch to stat block", "Dice Database"]) expect(on(START, reply(), cmd, reply(), "go on", reply())).toBe(true);
    expect(on(`${START}\nModes: Hard Mode, Dice Mode`, reply({ modes: "Hard Mode" }))).toBe(true);
    expect(on(START, reply({ modes: "Dice Mode" }), "go", reply())).toBe(true);
    for (const cmd of ["Drop Dice Mode", "Drop Stat Block Mode", "Back to Standard", "Dice Mode off", START]) expect(on(START, reply(), "Dice Mode", reply(), cmd, reply())).toBe(false);
    expect(on(START, "Page 10: Dice Mode adds d20 checks", "I roll the dice with Kiba", reply())).toBe(false);
    const s = run(START, reply({ modes: "Hard Mode" }), "Dice Mode", reply({ modes: "Hard Mode" }));
    expect(s.header!.raw).toContain("(open)\nModes: Hard Mode · Dice Mode\nChronology");
    expect(renderTracker(buildView(s))).toContain("MODE ON: Dice Mode");
    expect(run(`${RESUME}\n\n${buildSave(s)}`).dice).toBe(true);
    expect(run(START, reply({ modes: "Dice Mode" }), "Drop Dice Mode").header!.raw).not.toContain("Modes:");
  });
  test("rolls are read from the card's brackets", () => {
    const s = run(START, reply(), "Dice Mode", reply({}, [], "You lunge. [d20 13 + Tai 2.5 × 2 = 18 vs 15 — success] He slips. [d20 1 + Gen 1 × 2 = 3 vs 15 — failure]"));
    expect(s.rolls).toEqual([{ sum: "d20 13 + Tai 2.5 × 2 = 18", against: "15", result: "success", turn: 2 }, { sum: "d20 1 + Gen 1 × 2 = 3", against: "15", result: "failure", turn: 2 }]);
  });
  test("chakra over max is a ration pill only when the header says so and the size fits", () => {
    const at = (ck: string, tags = "") => run(START, reply({ ck, tags }));
    expect(names(at("9999/120"))).toEqual([]);
    expect(names(at("200/120"))).toEqual([]);
    expect(names(at("200/120", "[ration pill]"))).toEqual(["Ration pill"]);
    expect(names(at("9999/120", "[ration pill]"))).toEqual(["Ration pill"]); // the printed flag, not the size
    expect(buildView(at("9999/120")).checks).toContain("Chakra is 9999, above its max of 120.");
    expect(buildView(at("200/120", "[ration pill]")).checks.join()).not.toContain("above its max");
    const edited = fold(msgs(START, reply({ tags: "" }), "go", reply({ tags: "", ck: "9999/120" })), [{ id: "e", after: "m1", afterIndex: 1, lines: ["CHAKRA 9999/9999"], at: 0 }]).state;
    expect(names(edited)).toEqual([]);
  });
  test("only the card's own flags say they need recovery", () => {
    const of = (f: string) => conditionsOf(parseHeader(header({ tags: `[${f}]` }))).map((c) => [c.name, c.detail])[0];
    expect(of("Healthy")).toEqual(["Healthy", ""]);
    for (const f of ["fatigue", "soaked", "genjutsu-shaken", "poisoned", "chakra exhaustion"]) expect(of(f)![1]).toBe("Clears only through recovery");
  });
  test("a raw wound stops HP recovery; chakra comes back half a night", () => {
    const rest = (tags: string) => buildView(run(START, reply({ hp: "50/100", ck: "20/120", tags }))).recovery;
    expect(rest("").options.map((o) => [o.hp, o.chakra])).toEqual([[60, 80], [null, 120], [70, null]]);
    expect(rest("[injury: cut thigh — Raw]")).toMatchObject({ rawWound: true, options: [{ hp: 50, chakra: 80 }, {}, { hp: 50 }] });
  });
  test("a night refills a quarter of the beast's pool, whatever the host's blood", () => {
    const rest = (pools: string, who = "Nine-Tails jinchūriki", ck = "120/120") => buildView(run(START, reply({ hp: "100/100", ck: `${ck}${pools}` }).replace("Konoha orphan", who))).recovery;
    expect(rest(" · Tailed Beast 61000/90000").options.map((o) => o.beast)).toEqual([83500, null, null]);
    expect(rest(" · Tailed Beast 61000/90000", "Uzumaki, Nine-Tails jinchūriki", "20/200").options[0]).toMatchObject({ chakra: 200, beast: 83500 });
    expect(rest(" · Tailed Beast 85000/90000").options[0]!.beast).toBe(90000);
    expect(rest(" · Tailed Beast 0/45000").options[0]!.beast).toBe(11250);
    expect(rest(" · Kaen 1000/40000", "jinchūriki of Kaen (four tails)").beast?.name).toBe("Kaen");
    for (const none of [rest(""), rest(" · Sight 7/10", "Mangekyō Sharingan")]) expect([none.beast, none.options[0]!.beast]).toEqual([null, null]);
  });
  test("vitals are for hand edits only", () => {
    expect(parseLine("HP 50/100")).toBeNull();
    expect(parseLine("HP 50/100", true)).toHaveLength(1);
  });
});

describe("the card's ledger and combat panel", () => {
  test("every ID format it documents", () => {
    const r = (x: string) => { const p = parseRecord(x); return p && [p.kind, p.id, p.who, p.state, p.cause, p.open]; };
    expect(r("#8000004 ACCEPTED (salt merchant, reach Wave)")).toEqual(["mission", "#8000004", "", "ACCEPTED", "salt merchant, reach Wave", true]);
    expect(r("#8000004 COMPLETED (paid 30,000)")).toMatchObject({ 5: false });
    expect(r("Q-SORA-01: open → CLOSED (promise kept)")).toEqual(["undertaking", "Q-SORA-01", "", "CLOSED", "promise kept", false]);
    expect(r("OP-AKATSUKI-02: scouting → hunting (Pain)")).toMatchObject({ 0: "operation", 3: "hunting" });
    expect(r("K-01 [Sora]: UNAWARE → TOLD (Iruka, Day 3)")).toEqual(["knowledge", "K-01", "Sora", "TOLD", "Iruka, Day 3", true]);
    expect(r("R [Sakura]→[Sora]: wary → trusts them (the rescue, Day 3)")).toEqual(["bond", "Sakura", "Sora", "trusts them", "the rescue, Day 3", true]);
    expect(r("NPC Iruka: the Academy → home (night)")).toEqual(["person", "Iruka", "", "home", "night", true]);
    expect(r("Contract: Toads Tolerated → Recognised (fought beside Gamakichi)")).toMatchObject({ 0: "contract", 1: "Toads", 3: "Recognised" });
    expect(r("Ryo: 1,200 → 900 (ramen)")).toBeNull();
  });
  test("a record keeps its latest state, reaches the AI, and undoes with its reply", () => {
    const t = [START, reply({}, ["K-01 Sora: UNAWARE → RUMOR (tea house)"]), "a", reply({}, ["K-01 Sora: RUMOR → WITNESSED (saw it)", "#8000001 COMPLETED (paid)"])];
    const s = run(...t);
    expect(s.records.filter((r) => r.kind === "knowledge").map((r) => r.state)).toEqual(["WITNESSED"]);
    expect(renderTracker(buildView(s))).toContain("K-01 Sora: WITNESSED (saw it)");
    expect(renderTracker(buildView(s))).not.toContain("#8000001");
    expect(run(...t.slice(0, 2)).records[0]!.state).toBe("RUMOR");
  });
  test("the combat panel is read, and gone when the fight ends", () => {
    const c = parseCombat(COMBAT)!;
    expect(c).toMatchObject({ exchange: 2, field: "shallow lake, mist", exits: "the treeline" });
    expect(c.stakes).toContain("Tazuna");
    expect(c.fighters[0]).toMatchObject({ hp: { now: 44, max: 100 }, chakra: { now: 27, max: 120 }, notes: ["forming Tiger", "hold the line"] });
    expect(c.fighters[0]!.tags[0]).toContain("left forearm");
    expect(c.fighters[1]).toMatchObject({ name: "Zabuza Momochi", hp: null, body: "hurt", reserve: "winded" });
    const fight = `${header()}\n${COMBAT}\nSteel rings.`;
    expect(run(START, fight).combat?.exchange).toBe(2);
    expect(run(START, fight, "end", reply()).combat).toBeNull();
  });
});

describe("saves", () => {
  test("a save restores header, jutsu and ledger records in a new chat", () => {
    const a = run(START, reply({ hp: "71/100" }, ["Jutsu: Rasengan Studying 1/3 (Jiraiya)", "K-01 Sora: UNAWARE → TOLD (Iruka)"]));
    const save = buildSave(a)!;
    const b = run(`${RESUME}\n\n${save}`);
    expect(b.header!.hp!.now).toBe(71);
    expect(b.records.map((r) => [r.key, r.state])).toEqual(a.records.map((r) => [r.key, r.state]));
    expect(b.log[0]!.text).toContain("K-01");
    const pick = (s: typeof a) => s.jutsu.map((j) => [j.key, j.stage, j.study, j.base, j.perClone]).sort();
    expect(pick(b)).toEqual(pick(a));
  });
  test("builds on the card's own SAVE and adds later ledger lines once", () => {
    const card = `===NARUTO_CAMPAIGN_SAVE===\n${header()}\nBRANCH LEDGER:\n- Divergences: Haku lives\nOPERATIONAL STATE:\n- Sheet beyond the header: Rasengan | A | 80 | Studying 1/3 | seals: none | Jiraiya\n- Secrets: Naruto knows\n===END_SAVE===\nSaved.`;
    const s = run(START, reply() + "\n[LEDGER Day 3] OLD-1", "SAVE", card, "go", reply({ day: 5 }) + "\n[LEDGER Day 5] NEW-1");
    const save = buildSave(s)!;
    expect(save).toContain("Haku lives");
    expect(save).toContain("- Secrets: Naruto knows");
    expect(save).toContain("Day 5 | April 6");
    expect(save.match(/NEW-1/g)).toHaveLength(1);
    expect(save).not.toContain("OLD-1");
    expect(save.match(/### WORLD STATE/g)).toHaveLength(1);
    expect(save.match(/Sheet beyond the header/g)).toHaveLength(1);
    // Saving again from the restored chat keeps the ledger lines, still once.
    const again = buildSave(run(`${RESUME}\n${save}`))!;
    expect(again.match(/NEW-1/g)).toHaveLength(1);
    expect(again).toContain("Haku lives");
  });
});

describe("map", () => {
  const spot = (layer: Layer, line: string) => { const r = locate(layer, line.split(" → ")); return r && [r.place.name, r.exact]; };
  const at = (day: number, line: string) => reply({ day }).replace(/^◆.*$/m, `◆ ${line}`);
  test("places the finest step of the ◆ line that is marked", () => {
    expect(spot("world", "Land of Fire → Konohagakure → Training Ground 3")).toEqual(["Konohagakure", false]);
    expect(spot("world", "Land of Waves → Tazuna's House")).toEqual(["Land of Waves", true]);
    expect(spot("world", "Land of Tea → Dégarashi Port")).toEqual(["Degarashi Port", true]);
    expect(spot("world", "Land of Snow → Yukigakure")).toEqual(["Land of Snow", false]);
    expect(spot("world", "Shangri-la")).toBeNull();
  });
  test("Konoha's own places count only inside Konoha", () => {
    expect(spot("konoha", "Land of Fire → Konohagakure → Market District → Ichiraku Ramen")).toEqual(["Ichiraku Ramen", true]);
    expect(spot("konoha", "Land of Water → Kirigakure → Kirigakure Academy")).toBeNull();
    expect(spot("konoha", "Land of Fire → Konohagakure")).toBeNull();
  });
  test("places sit where the World book says they do", () => {
    const at = (n: string) => [...PLACES.world, ...PLACES.konoha].find((p) => p.name === n) ?? (() => { throw new Error(n); })();
    /** "A is <direction> of B", from the book's position and border lines. */
    const says: Array<[string, string, string]> = [
      ["Uzushiogakure", "E", "Land of Fire"], ["Uzushiogakure", "NE", "Land of Waves"], ["Uzushiogakure", "W", "Land of Water"], ["Land of Waves", "SE", "Land of Fire"], ["Land of Waves", "W", "Land of Water"],
      ["Land of Grass", "N", "Land of Rain"], ["Land of Grass", "SE", "Land of Earth"], ["Land of Grass", "W", "Land of Fire"], ["Land of Rain", "W", "Land of Fire"], ["Land of Rain", "NE", "Land of Wind"],
      ["Land of Iron", "E", "Land of Earth"], ["Land of Iron", "W", "Land of Lightning"], ["Land of Sound", "N", "Land of Fire"], ["Land of Sound", "E", "Land of Waterfalls"], ["Land of Sound", "W", "Land of Hot Water"],
      ["Land of Hot Water", "NE", "Land of Fire"], ["Land of Frost", "N", "Land of Hot Water"], ["Land of Frost", "SW", "Land of Lightning"], ["Land of Snow", "W", "Land of Lightning"],
      ["Land of Rivers", "E", "Land of Wind"], ["Land of Rivers", "W", "Land of Fire"], ["Land of Birds", "N", "Land of Wind"], ["Land of Birds", "S", "Land of Earth"], ["Land of Stone", "S", "Land of Earth"], ["Land of Stone", "N", "Land of Wind"],
      ["Land of Mountain Streams", "S", "Land of Bears"], ["Land of Mountain Streams", "N", "Land of Wind"], ["Land of Bears", "W", "Land of Earth"], ["Land of Valleys", "NW", "Land of Bears"], ["Land of Valleys", "S", "Land of Silence"],
      ["Land of Silence", "NW", "Land of Haze"], ["Land of Haze", "N", "Land of Earth"], ["Land of Vegetables", "NE", "Land of Earth"], ["Land of Flowers", "NE", "Land of Earth"],
      ["Land of Mountains", "S", "Land of Wind"], ["Land of Mountains", "W", "Land of Tea"], ["Land of Neck", "E", "Land of Bean Jam"], ["Land of Honey", "E", "Land of Neck"], ["Land of Noodles", "E", "Land of Honey"],
      ["Land of Tea", "S", "Land of Fire"], ["Land of the Sea", "S", "Land of Tea"], ["Land of the Moon", "SE", "Land of Tea"], ["Land of the Moon", "NE", "Land of the Sea"], ["Land of the Sky", "E", "Land of Swamps"], ["Cemetery of the Mountains", "NE", "Takigakure"], ["Cemetery of the Mountains", "N", "Otogakure"], ["Great Naruto Bridge", "W", "Land of Waves"], ["Fire Capital", "SE", "Konohagakure"], ["Land of Rivers", "S", "Land of Rain"], ["Land of Bamboo", "NE", "Land of Water"], ["Land of Fangs", "S", "Land of Lightning"], ["Land of Fangs", "N", "Land of Water"],
      ["Tanzaku Quarters", "SW", "Konohagakure"], ["Valley of the End", "N", "Konohagakure"], ["Kisaragi Village", "S", "Konohagakure"], ["Nagi Island", "E", "Land of Tea"], ["Nagi Island", "S", "Land of Water"], ["Ouza Island", "S", "Nagi Island"], ["Modoroki Shrine", "S", "Nagi Island"], ["Todoroki Great Shrine", "S", "Ouza Island"], ["Degarashi Port", "E", "Land of Tea"],
      ["Hokage Monument", "N", "Hokage Tower"], ["Fire Plaza", "S", "Hokage Tower"], ["Konoha Ninja Academy", "W", "Hokage Tower"], ["Konoha Hot Springs", "W", "Konoha Ninja Academy"], ["Konoha Hospital", "S", "Fire Plaza"], ["Konoha Hospital", "W", "Research Facility"],
      ["Konoha Library", "SE", "Kaguraoka Zoo"], ["Chūnin Exam Stadium", "NW", "Market Square II"], ["Uchiha Compound", "E", "Market Square II"], ["Hyūga Compound", "NE", "Market Square II"], ["Inuzuka Compound", "S", "Hyūga Compound"], ["Akimichi Compound", "S", "East Gate"],
      ["Nara Compound", "S", "Akimichi Compound"], ["Yamanaka Compound", "SW", "Nara Compound"], ["Yamanaka Compound", "E", "South Gate"], ["Aburame Compound", "SW", "Market Square II"], ["Konoha Cemetery", "S", "Aburame Compound"], ["Forest of Death", "N", "Market Square II"],
    ];
    for (const [a, dir, b] of says) {
      const [p, q] = [at(a), at(b)];
      const ok = { N: p.y < q.y, S: p.y > q.y, E: p.x > q.x, W: p.x < q.x };
      expect(`${a} ${[...dir].filter((d) => ok[d as "N"]).join("")} of ${b}`).toBe(`${a} ${dir} of ${b}`);
    }
  });
  test("every marked place stands on land, and the islands are islands", () => {
    const shapes = MAP_PATHS.world.land.split("M").filter(Boolean).map((s) => s.replace("Z", "").split("L").map((p) => p.split(" ").map(Number) as [number, number]));
    const holds = (shape: Array<[number, number]>, x: number, y: number) => shape.reduce((in_, [ax, ay], i) => {
      const [bx, by] = shape[(i + 1) % shape.length]!;
      return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !in_ : in_;
    }, false);
    const under = (n: string) => { const p = PLACES.world.find((q) => q.name === n)!; return shapes.findIndex((s) => holds(s, p.x, p.y)); };
    expect(PLACES.world.map((p) => p.name).filter((n) => under(n) < 0)).toEqual(["Great Naruto Bridge"]);
    for (const [a, b] of [["Land of Waves", "Land of Fire"], ["Uzushiogakure", "Land of Fire"], ["Nagi Island", "Ouza Island"], ["Land of the Moon", "Land of the Sea"], ["Jiro Island", "Land of the Sea"]] as const) expect(under(a)).not.toBe(under(b));
    expect(under("Tsukigakure")).toBe(under("Land of the Moon"));
  });
  test("every marked place finds itself, and every travel time has a place", () => {
    for (const p of PLACES.world) expect(locate("world", [p.name])?.place.name).toBe(p.name);
    for (const v of VILLAGES) for (const p of PLACES[v]) expect(locate(v, [VILLAGE[v], p.name])?.place.name).toBe(p.name);
    // one village's office is never found on another's map
    expect(spot("suna", "Land of Water → Kirigakure → Mizukage's Office")).toBeNull();
    expect(spot("kiri", "Land of Water → Kirigakure → Mizukage's Office → Waiting Area")).toEqual(["Mizukage's Office", false]);
    for (const n of Object.keys(TRAVEL)) expect(PLACES.world.some((p) => p.name === n)).toBe(true);
  });
  test("the journey keeps each move once, and a reroll takes it back", () => {
    const home = "Land of Fire → Konohagakure";
    const s = run(START, at(1, home), "go", at(1, home), "go", at(2, "[In Transit: Konohagakure → Land of Waves]"), "go", at(4, "Land of Waves"));
    expect(s.journey.map((x) => [x.day, x.transit || x.path.join(" → ")])).toEqual([[1, home], [2, "Konohagakure → Land of Waves"], [4, "Land of Waves"]]);
    expect(run(START, at(1, home), "go", at(1, home)).journey).toHaveLength(1);
  });
});

describe("body", () => {
  test("picking a body part narrows the wounds to it and keeps their numbers", () => {
    const h = run(START, reply({ tags: "[injury: cracked ribs — Treated] [injury: deep cut on left forearm — Raw]" })).header!;
    const nums = (part: Parameters<typeof bodyPanel>[2]) => [...bodyPanel(h, "", part, () => "").matchAll(/nlw-num \w+">(\d+)/g)].map((m) => m[1]);
    expect(nums(null)).toEqual(["1", "2"]);
    expect(nums("larm")).toEqual(["2"]);
    expect(nums("head")).toEqual([]);
    expect(bodyPanel(h, "", "head", () => "")).toContain("No wounds here.");
  });
  test("each reply's changes are listed, and a condition keeps its first day", () => {
    const cut = (tag: string) => `[injury: deep cut on left forearm — ${tag}]`;
    const s = run(START, reply({ day: 3, tags: "[healthy]" }), "go", reply({ day: 4, tags: `${cut("Raw")} [soaked]` }), "go", reply({ day: 6, tags: cut("Treated") }));
    expect(s.changes).toEqual([{ text: "deep cut on left forearm: Raw → Treated", good: true }, { text: "Cleared: soaked", good: true }]);
    expect(s.since).toEqual({ "deep cut on left forearm": { day: 4, turn: 2 } });
    expect(run(START, reply({ day: 3, tags: cut("Raw") })).changes).toEqual([]);
  });
  test("a header mission shows its title and status apart", () => {
    const html = quest("The Scroll of Seals Trap #7101101 | OPEN");
    expect(html).toContain("<b>The Scroll of Seals Trap</b>");
    expect(html).toContain(">Open</span>");
    expect(quest("Find the cat")).toContain("<b>Find the cat</b>");
  });
  test("wound marks land on the right part, mirrored for the right side", () => {
    for (const [text, region] of [["cut on left hand", "larm"], ["torn left calf", "lleg"]] as const) {
      const [x, y] = spotOf(text, region);
      const other = spotOf(text.replace("left", "right"), region.replace("l", "r") as "rarm");
      expect(x).toBeGreaterThan(60);
      expect(other).toEqual([120 - x, y]);
    }
    expect(spotOf("cut on left hand", "larm")[1]).toBeGreaterThan(spotOf("left shoulder", "larm")[1]);
  });
});

test("long runs of filler don't stall the parser", () => {
  for (const fill of [" ", "a", "1", "[", "(", "a — ", "[injury:"]) {
    const x = fill.repeat(Math.ceil(10_000 / fill.length));
    const texts = [header({ sig: `a${x}b` }), header({ gear: `a${x}b` }), header({ hp: `100/100 · a${x}b` }), header({ tags: `[injury: ${x}z` }), reply({}, [`Jutsu: ${x}z`])];
    for (const text of texts) {
      const t = performance.now();
      buildView(fold(msgs(START, text)).state);
      expect(performance.now() - t).toBeLessThan(1000);
    }
  }
});

describe("eyes, beasts and forms", () => {
  const with_ = (blood: string, vitals = "", o = {}) => parseHeader(header({ ...o, ck: `92/120${vitals && ` · ${vitals}`}` }).replace("| Wind · Fire", `| Wind · Fire${blood && ` | ${blood}`}`))!;
  const eye = (blood: string) => powersOf(with_(blood)).eyes.map((e) => [e.kind, e.tomoe, e.side, e.transplant].join());
  test("an ordinary shinobi shows none", () => {
    expect(powersOf(with_(""))).toEqual({ eyes: [], sight: null, beast: null, gates: 0, sage: null, seal: null, modes: [] });
    expect(renderPowers(with_(""), "")).toBe("");
    expect(auraOf(with_(""))).toBe("");
    const orphan = parseHeader(header().replace("Konoha orphan", "orphan of the Nine-Tails attack, Uchiha clan"))!;
    expect(powersOf(orphan)).toMatchObject({ eyes: [], beast: null });
  });
  test("eyes keep their stage and side", () => {
    expect(eye("Sharingan 2 tomoe")).toEqual(["sharingan,2,,false"]);
    expect(eye("Sharingan 3 tomoe (left eye, transplanted)")).toEqual(["sharingan,3,left,true"]);
    expect(eye("Eternal Mangekyō (right), Rinnegan six tomoe (left)")).toEqual(["eternal,0,right,false", "rinnegan,6,left,false"]);
    expect(eye("Sharingan 3 tomoe (Mangekyō not awakened)")).toEqual(["sharingan,3,,false"]);
    expect(eye("Sharingan not yet awakened")).toEqual([]);
    expect(powersOf(with_("Sharingan 3 tomoe", "Sight 7/10")).eyes[0]!.kind).toBe("mangekyo");
  });
  test("rarer canon eyes are not mistaken for a Sharingan", () => {
    expect(eye("Rinnegan, Rinne Sharingan (brow)")).toEqual(["rinnegan,0,,false", "rinnesharingan,0,,false"]);
    expect(eye("Ketsuryūgan")).toEqual(["ketsuryugan,0,,false"]);
  });
  test("one eye can be a hybrid; two eyes joined by a word stay two", () => {
    const mix = (blood: string) => powersOf(with_(blood)).eyes.map((e) => e.mix ?? [e.kind, e.side]);
    expect(mix("Rinnegan + Sharingan + Six Paths Sage eyes")).toEqual([["rinnegan", "sharingan", "sixpaths"]]);
    expect(mix("Rinnegan and Sharingan hybrid")).toEqual([["rinnegan", "sharingan"]]);
    expect(mix("Sharingan 3 tomoe (left) + Rinnegan (right)")).toEqual([["sharingan", "left"], ["rinnegan", "right"]]);
    expect(mix("Rinnegan + Sharingan (dormant)")).toEqual([["rinnegan", null]]);
    expect(renderPowers(with_("Rinnegan + Sharingan"), "")).toContain("Rinnegan + Sharingan</h4>");
  });
  test("sage mode shows as a flag too, but not once it is over", () => {
    const sage = (tag: string) => powersOf(with_("", "", { tags: `[${tag}]` })).sage;
    expect(sage("Six Paths Sage Mode")).toEqual({ now: 0, max: 0, kind: "sixpaths" });
    for (const no of ["Sage Mode: exhausted", "not in Sage Mode", "Sage Mode training"]) expect(sage(no)).toBeNull();
    expect(powersOf(with_("Snake Sage", "Sage 70/100")).sage).toMatchObject({ kind: "snake", max: 100 });
  });
  test("a design changes the picture and its note, and nothing else", () => {
    const h = with_("Sharingan 3 tomoe (left eye, transplanted)", "Tailed Beast 90000/90000");
    const plain = renderPowers(h, ""), made = renderPowers(h, "", { "eyes:sharingan": { both: { iris: "#2a6ae0", pupil: "cross" } }, "beast:9": { hide: "#8a3fd0" } });
    const words = (html: string) => html.replace(/<svg[^]*?<\/svg>|<p class="nlw-seen">[^]*?<\/p>/g, "").replace(/<[^>]+>/g, " ");
    expect(made).toContain("A violet beast.");
    expect(made).toContain("#2a6ae0");
    expect(plain).not.toContain("#2a6ae0");
    expect(words(made)).toBe(words(plain));
    expect(made.match(/class="tail lit"/g)).toHaveLength(9);
    expect(auraOf(h, { "beast:9": { hide: "#8a3fd0" } })).toBe("beast own");
    // "Both" leaves the ordinary eye of a one-eyed transplant ordinary.
    expect(made.match(/id="nlw-iris-r"[^]*?<\/radialGradient>/)![0]).not.toContain("#2a6ae0");
  });
  test("every part a player can pick draws something of its own", () => {
    const h = with_("Mangekyō Sharingan", "Sight 8/10 · Tailed Beast 30000/30000 · Cursed Seal: Lv 1");
    const art = (key: string, look: PowerLook) => renderPowers(h, "", { [key]: look }).replace(/<p class="nlw-seen">[^]*?<\/p>/g, "");
    const all = [...MIXABLE.map((m) => art("eyes:mangekyo", { both: { mix: [m] } })), ...PATTERNS.map((pattern) => art("eyes:mangekyo", { both: { pattern } })), ...PUPILS.map((pupil) => art("eyes:mangekyo", { both: { mix: ["rinnegan"], pupil, tomoe: 4 } })),
      ...SHAPES.map((shape) => art("beast:3", { shape })), ...TAIL_KINDS.map((tails) => art("beast:3", { tails })), ...MARKS.map((mark) => art("seal:any", { mark }))];
    for (const html of all) expect(html).not.toMatch(/undefined|NaN|\[object/);
    // Three picks are what this character already has (Mangekyō, shrimp tails, the mark of Heaven), so they draw the same plain card.
    expect(new Set(all).size).toBe(all.length - 2);
  });
  test("whatever a player taps, an iris never carries a pattern, tomoe and rings at once", () => {
    const e: LookEdit = { key: "eyes:own", draft: {}, side: "both", more: true };
    const l = () => e.draft.both ?? {};
    const picks: Array<[string, string[]]> = [["pattern", ["", ...PATTERNS]], ["points", ["2", "8"]], ["tomoe", ["", "0", "1", "3", "6", "9"]], ["rings", ["", "0", "2", "4"]], ["pupil", ["", ...PUPILS]]];
    let seed = 7;
    const roll = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let i = 0; i < 4000; i++) {
      if (roll(4) === 0) setEye(e, roll(EYES.length + 1) - 1 < 0 ? null : roll(EYES.length));
      else { const [field, values] = picks[roll(picks.length)]!; setField(e, field, values[roll(values.length)]!, l().mix ?? ["own"]); }
      const now = l(), drawn = !!now.pattern && now.pattern !== "none", base: readonly string[] = now.mix ?? ["own"];
      expect(drawn && (!!now.tomoe || now.rings !== undefined)).toBe(false);
      expect(drawn && base.includes("rinnegan")).toBe(false);
      for (const field of Object.keys(locksOf(base, now))) expect(now).not.toHaveProperty(field);
      expect(tidyEye(base, now)).toEqual(now);
    }
    expect(tidyMix(["mangekyo", "rinnegan", "toad", "snake"])).toEqual(["mangekyo", "toad"]);
    expect(tidyMix(["sharingan", "toad", "rinnegan"])).toEqual(["sharingan", "toad", "rinnegan"]);
    for (const [, eye] of EYES) expect(tidyEye([], eye)).toEqual(eye);
  });
  test("one eye starts from the shared design and can leave it", () => {
    const e: LookEdit = { key: "eyes:sharingan", draft: { both: { mix: ["rinnegan"], iris: "#112233" } }, side: "left", more: false };
    setField(e, "pupil", "slit", ["rinnegan"]);
    expect(e.draft.left).toEqual({ mix: ["rinnegan"], iris: "#112233", pupil: "slit" });
    setEye(e, null);
    expect(e.draft.left).toEqual({ bare: true });
    const art = (draft: PowerLook) => renderPowers(with_("Sharingan 3 tomoe"), "", { "eyes:sharingan": draft }).match(/id="nlw-iris-l"[^]*?<\/defs>/)![0];
    expect(art(e.draft)).toBe(art({}));
  });
  test("a stored design keeps only safe, known values", () => {
    expect(cleanLook("eyes:x", { both: { iris: "red;}<b>", ink: "#ABCDEF", mix: ["toad", "toad", "nope", 5], tomoe: 99, pupil: "<i>" }, left: {}, evil: { iris: "#000000" } })).toEqual({ both: { ink: "#abcdef", mix: ["toad"] } });
    expect(cleanLook("beast:9", { hide: `#fff" onload="x`, shape: "wolf" })).toEqual({ shape: "wolf" });
    for (const none of [null, "x", {}, { both: { mix: [] } }]) expect(cleanLook("eyes:x", none)).toBeNull();
    expect(cleanLook("gates:1", { ink: "#000000" })).toBeNull();
  });
  test("an original eye keeps the name and stage the header prints", () => {
    const own = (blood: string) => powersOf(with_(blood)).eyes.map((e) => [e.kind, e.name, e.side].join());
    expect(own("Kokugan stage 2")).toEqual(["own,Kokugan,"]);
    expect(own("Blood Moon Eyes (left)")).toEqual(["own,Blood Moon Eyes,left"]);
    expect(own("Shion's prophetic eyes")).toEqual(["own,Shion's prophetic eyes,"]);
    for (const no of ["Mind's Eye of the Kagura", "Ice Release", "Kokugan (dormant)", "Sharingan (not yet awakened)", "blind left eye"]) expect(own(no)).toEqual([]);
    expect(powersOf(parseHeader(header().replace("Sora Takahashi", "Logan Morgan"))!).eyes).toEqual([]);
    expect(renderPowers(with_("Kokugan stage 2"), "")).toContain("Stage 2");
  });
  test("every Mangekyō belongs to its owner, and stays theirs after a transplant", () => {
    const art = (name: string, blood = "Mangekyō Sharingan") => renderPowers(parseHeader(header({ ck: "92/120 · Sight 8/10" }).replace("| Wind · Fire", `| Wind · Fire | ${blood}`).replace("Sora Takahashi", name))!, "").match(/<svg[^]*<\/svg>/)![0];
    const cast = ["Aki", "Ren", "Kenji", "Sora", "Hana", "Daichi", "Yuki", "Riku", "Emi", "Taro", "Mei", "Jiro"];
    expect(new Set(cast.map((n) => art(`${n} Uchiha`))).size).toBe(cast.length);
    expect(art("Aki Uchiha")).toBe(art("Aki Uchiha"));
    expect(art("Aki Uchiha", "Mangekyō Sharingan (transplanted, Shisui's)")).toBe(art("Shisui Uchiha"));
    expect(art("Aki Uchiha", "Mangekyō Sharingan (four-point star)")).not.toBe(art("Aki Uchiha"));
  });
  test("the Ten-Tails and original beasts", () => {
    expect(powersOf(with_("Jinchūriki of the Ten-Tails")).beast).toMatchObject({ tails: 10, name: "", pool: null });
    expect(renderPowers(with_("Ten-Tails Jinchūriki", "Tailed Beast 40000/100000"), "").match(/class="tail lit"/g)).toHaveLength(4);
    expect(powersOf(with_("Jinchūriki of the Ashen Wolf", "Tailed Beast 12000/30000")).beast).toMatchObject({ tails: 3, name: "Ashen Wolf" });
    expect(powersOf(with_("Jinchūriki of the Three-Tailed Wolf")).beast).toMatchObject({ tails: 3, name: "Three-Tailed Wolf" });
    expect(renderPowers(with_("Jinchūriki of the Ashen Wolf"), "")).toContain("Ashen Wolf");
    for (const canon of ["Nine-Tailed Demon Fox", "Eight-Tailed Giant Ox", "One-Tail", "Kurama", "Kyūbi"]) expect(powersOf(with_(`Jinchūriki of the ${canon}`)).beast).toMatchObject({ name: "" });
    for (const none of ["Jinchūriki of Konoha", "Jinchūriki of the Hidden Leaf", "Host of the Crane Inn"]) expect(powersOf(with_(none)).beast).toBeNull();
  });
  test("a beast is known by its pool, 10000 a tail", () => {
    for (let n = 1; n <= 9; n++) expect(powersOf(with_("", `Tailed Beast 5000/${n * 10000}`)).beast).toMatchObject({ tails: n, half: false });
    expect(powersOf(with_("Jinchūriki", "Tailed Beast 45000/45000")).beast).toMatchObject({ tails: 9, half: true });
    expect(powersOf(with_("Jinchūriki of the Two-Tails")).beast).toMatchObject({ tails: 2, pool: null });
    expect(powersOf(with_("Jinchūriki"))).toMatchObject({ beast: null });
    expect(powersOf(with_("", "Tailed Beast 120/700")).beast).toMatchObject({ tails: 0 });
    expect(renderPowers(with_("", "Tailed Beast 120/700"), "")).toContain("Tailed Beast");
    const html = renderPowers(with_("", "Tailed Beast 25000/90000"), "");
    expect(html.match(/class="tail lit"/g)).toHaveLength(3);
    expect(html.match(/class="tail"/g)).toHaveLength(6);
  });
  test("the cloak counts tails only when the header does", () => {
    const cloak = (tag: string) => powersOf(with_("", "Tailed Beast 45000/45000", { tags: `[${tag}]` })).beast;
    expect(cloak("chakra cloak: 3 tails")).toMatchObject({ cloak: true, out: 3 });
    expect(cloak("Nine-Tails cloak")).toMatchObject({ cloak: true, out: 0 });
    expect(cloak("fatigue")).toMatchObject({ cloak: false, out: 0 });
  });
  test("a host's stage comes from the header's own words", () => {
    const form = (tag: string, blood = "", vitals = "Tailed Beast 45000/45000") => { const b = powersOf(with_(blood, vitals, tag ? { tags: `[${tag}]` } : {})).beast; return b && `${b.form}${b.out || ""}`; };
    for (const [tag, want] of [["chakra cloak", "shroud"], ["chakra cloak: 3 tails", "shroud3"], ["Version 1, 2 tails", "shroud2"], ["chakra cloak: 4 tails", "flesh4"], ["Version 1 cloak, 5 tails", "shroud5"], ["Four-Tailed Fox Cloak", "flesh4"], ["Version 2", "flesh"], ["Nine-Tails Chakra Mode", "mode"], ["Tailed Beast Chakra Mode", "mode"], ["Kurama Mode", "mode"], ["Tailed Beast Mode", "beast"], ["Bijū Mode", "beast"], ["status: Nine-Tails Chakra Mode — taken from the fox, ends when he is not able to hold it", "mode"]] as const) expect([tag, form(tag)]).toEqual([tag, want]);
    for (const none of ["fatigue", "Lightning Release Chakra Mode", "Lava Release Chakra Mode", "Fire Release Chakra Mode", "Akatsuki cloak", "Chakra Mode exhausted", "Nine-Tails Chakra Mode not yet unlocked", "chakra cloak faded", "cloak after-effects"]) expect([none, form(none)]).toEqual([none, ""]);
    expect(form("", "Jinchūriki of the Nine-Tails | Nine-Tails Chakra Mode")).toBe("mode");
    expect(form("", "Jinchūriki of the Nine-Tails (chakra mode locked)")).toBe("");
    // Another beast's cloak stays Version 1 however many tails it shows, unless the header says otherwise.
    expect(form("chakra cloak: 6 tails", "", "Tailed Beast 80000/80000")).toBe("shroud6");
    expect(form("Nine-Tails Chakra Mode", "", "")).toBe("mode");
    // The first chakra mode is taken by force; with Kurama's consent it is the full one.
    const linked = (tag: string, vitals = "Tailed Beast 45000/45000") => powersOf(with_("", vitals, { tags: `[${tag}]` })).beast?.linked;
    for (const tag of ["Kurama Mode", "KCM2", "KCM 2", "Full Nine-Tails Chakra Mode", "Nine-Tails Chakra Mode (Version 2)", "Nine-Tails Yin Chakra Mode"]) expect([tag, linked(tag)]).toEqual([tag, true]);
    for (const tag of ["Nine-Tails Chakra Mode", "Kurama Chakra Mode", "KCM", "KCM1", "Version 2", "chakra cloak: 4 tails"]) expect([tag, linked(tag)]).toEqual([tag, false]);
    expect(linked("Full Eight-Tails Chakra Mode", "Tailed Beast 80000/80000")).toBe(false);
    expect(form("Nine-Tails chakra cloak (lent by Naruto)", "", "")).toBeNull();
    expect(form("chakra cloak", "", "")).toBeNull();
  });
  test("the host is drawn in the stage it wears, with the header's tails", () => {
    const html = (tag: string, max = 90000, looks = {}) => renderPowers(with_("", `Tailed Beast 9000/${max}`, tag ? { tags: `[${tag}]` } : {}), "", looks);
    expect(html("")).not.toContain("nlw-host");
    expect(html("chakra cloak: 3 tails")).toMatch(/Version 1 Cloak[^]*3 tails out[^]*3\/9/);
    expect(html("chakra cloak: 3 tails").match(/<svg[^]*?nlw-host[^]*?<\/svg>/)![0].match(/class="tail"/g)).toHaveLength(3);
    // Kurama's stages: chakra seeping out, the shroud, dark flesh, a skeleton at six tails, bare muscle at eight.
    const drawn = (tag: string) => html(tag).match(/<svg[^]*?nlw-host[^]*?<\/svg>/)![0];
    expect(drawn("chakra cloak")).not.toContain('class="tail"');
    expect(new Set(["chakra cloak", "chakra cloak: 1 tail", "chakra cloak: 4 tails", "chakra cloak: 6 tails", "chakra cloak: 7 tails", "chakra cloak: 8 tails"].map(drawn)).size).toBe(6);
    expect(html("chakra cloak: 4 tails")).not.toContain("skeleton");
    expect(html("chakra cloak: 6 tails")).toContain("skeleton");
    // Every stage stands on the same sheet, and an id is never used twice in one picture.
    for (const tag of ["chakra cloak", "chakra cloak: 3 tails", "chakra cloak: 4 tails", "chakra cloak: 6 tails", "chakra cloak: 8 tails", "Nine-Tails Chakra Mode", "Kurama Mode"]) {
      const ids = [...drawn(tag).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!);
      expect(drawn(tag)).toContain('viewBox="0 0 340 334"');
      // The host is the Status page's own body figure in every stage but the eighth tail, where the fox has taken its place.
      for (const part of [BODY.head, BODY.torso, BODY.arm, BODY.leg]) expect([tag, drawn(tag).includes(`d="${large(part)}"`)]).toEqual([tag, !tag.includes("8 tails")]);
      expect([tag, ids.filter((id, i) => ids.indexOf(id) !== i)]).toEqual([tag, []]);
      expect([tag, [...drawn(tag).matchAll(/(?:url\(|href=")#([\w-]+)/g)].map((m) => m[1]!).filter((id) => !ids.includes(id))]).toEqual([tag, []]);
      expect(drawn(tag)).not.toMatch(/NaN|undefined|Infinity/);
    }
    for (const n of [1, 4, 6, 8]) expect(drawn(`chakra cloak: ${n} tails`).match(/class="tail"/g)).toHaveLength(n);
    expect(html("Version 2", 80000)).toContain("Version 2 Cloak");
    expect(html("Nine-Tails Chakra Mode")).toMatch(/nlw-host mode[^]*Nine-Tails Chakra Mode/);
    expect(html("Nine-Tails Chakra Mode")).toContain("drains your own chakra");
    expect(html("Kurama Mode")).toMatch(/nlw-host mode[^]*>Kurama Mode</);
    expect(html("Kurama Mode")).not.toContain("drains your own chakra");
    expect(drawn("Nine-Tails Chakra Mode")).not.toBe(drawn("Kurama Mode"));
    // In Version 2 every host takes the shape of its beast. Only Kurama's grows bones, and the Eight-Tails wears an ox skull.
    const of = (tails: number, form: "shroud" | "flesh" | "mode", out = 0) => hostArt({ tails, name: "", pool: null, half: false, cloak: true, form, out, linked: false });
    const skullOf = (svg: string) => svg.match(/id="nlw-hsk"><path d="([^"]+)"/)?.[1], others = [1, 2, 3, 4, 5, 6, 7, 8];
    expect(new Set(others.map((n) => of(n, "flesh").replace(/<g class="tail">[^]*?<\/g><\/g>/g, ""))).size).toBe(8);
    for (const n of others) {
      const svg = of(n, "flesh");
      expect([n, !!skullOf(svg), svg.includes('id="nlw-hrb"'), svg.match(/class="tail"/g)?.length]).toEqual([n, n === 8, false, n]);
      for (const part of [BODY.head, BODY.torso, BODY.arm, BODY.leg]) expect(svg).toContain(`d="${large(part)}"`);
      // Nothing the beast puts on the head comes down over the eyes.
      for (const [x, y] of (garbOf(n, "").head ?? []).flatMap((piece) => piece.half ?? [])) expect([n, x, x < 32 && y > 40]).toEqual([n, x, false]);
    }
    // Kurama's is a fox's frame: ribs, forelegs and hind legs of its own, worn outside a body that still shows.
    for (const out of [6, 7]) for (const id of ["nlw-hrb", "nlw-hfl", "nlw-hfr", "nlw-hhl", "nlw-hhr", "nlw-hsk", "nlw-hto"]) expect([out, id, of(9, "flesh", out).includes(`id="${id}"`)]).toEqual([out, id, true]);
    for (const out of [6, 7]) { const ids = [...of(9, "flesh", out).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!); expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]); }
    // At eight tails nothing of the host is left: a skinless fox stands there, with no skeleton outside it and no plain head.
    for (const out of [8, 9]) {
      const art = of(9, "flesh", out), ids = [...art.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!);
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
      for (const id of ["nlw-hfh", "nlw-hfc", "nlw-htk", "nlw-hal", "nlw-har", "nlw-htl", "nlw-htr", "nlw-hll", "nlw-hlr"]) expect([out, id, ids.includes(id)]).toEqual([out, id, true]);
      expect([out, art.match(/class="tail"/g)?.length]).toEqual([out, out]);
      for (const id of ["nlw-hhe", "nlw-hrb", "nlw-hsk"]) expect([out, id, ids.includes(id)]).toEqual([out, id, false]);
      for (const [, id] of art.matchAll(/url\(#([^)]+)\)/g)) expect([out, id, ids.includes(id!)]).toEqual([out, id, true]);
    }
    // That body is Kurama's alone: no other beast has it at any number of tails, nor an original one with nine.
    for (let tails = 1; tails <= 8; tails++) for (let out = 0; out <= tails; out++) for (const form of ["shroud", "flesh", "mode"] as const) expect([tails, form, out, /nlw-h(?:fh|fc|tk|meat2?)"/.test(of(tails, form, out))]).toEqual([tails, form, out, false]);
    for (const out of [8, 9]) expect(hostArt({ tails: 9, name: "Ashen Beast", pool: null, half: false, cloak: true, form: "flesh", out, linked: false })).not.toContain('id="nlw-hfc"');
    for (let out = 0; out < 8; out++) expect(of(9, "flesh", out)).not.toContain('id="nlw-hfc"');
    // A skull is worn like a hood: it ends above the eyes, and the host's own eyes and mouth glow below it.
    for (const [n, out] of [[8, 0], [9, 6], [9, 7]] as const) {
      const svg = of(n, "flesh", out), ys = [...skullOf(svg)!.matchAll(/-?[\d.]+ (-?[\d.]+)/g)].map((m) => Number(m[1]));
      expect([n, Math.max(...ys) < 37.5, Math.min(...ys) > -100, svg.match(/<ellipse cx="-?21" cy="50"/g)?.length]).toEqual([n, true, true, 2]);
    }
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      expect([n, of(n, "shroud", n).match(/class="tail"/g)?.length]).toEqual([n, n]);
      expect([n, of(n, "mode").includes("M-9 0A9 9 0 1 1")]).toEqual([n, n === 9]);
      for (const svg of [of(n, "shroud", n), of(n, "flesh"), of(n, "mode")]) {
        const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!);
        expect([n, ids.filter((id, i) => ids.indexOf(id) !== i), [...svg.matchAll(/(?:url\(|href=")#([\w-]+)/g)].map((m) => m[1]!).filter((id) => !ids.includes(id)), /NaN|undefined|Infinity/.test(svg)]).toEqual([n, [], [], false]);
      }
    }
    expect(of(2, "shroud", 2)).toContain("--glow:#2f86ee");
    expect(of(2, "flesh")).toContain("--glow:#c41c0c");
    for (const shape of ["wolf", "dragon", "serpent", "bird", "shade"] as const) expect(hostArt({ tails: 5, name: "Ashen Beast", pool: null, half: false, cloak: true, form: "flesh", out: 0, linked: false }, { shape })).not.toMatch(/NaN|undefined|Infinity/);
    expect(html("Two-Tails Chakra Mode", 20000)).toContain("Two-Tails Chakra Mode");
    const beast = html("Tailed Beast Mode");
    expect(beast).not.toContain("nlw-host");
    expect(beast).toMatch(/class="rider"[^]*Tailed Beast Mode/);
    expect(html("Tailed Beast Mode", 80000)).not.toContain('class="rider"');
    expect(html("Nine-Tails Chakra Mode", 90000, { "beast:9": { hide: "#7a3cff" } })).not.toContain("#ffc62e");
    expect(auraOf(with_("", "Tailed Beast 9000/90000", { tags: "[Nine-Tails Chakra Mode]" }))).toBe("beast own");
    expect(renderPowers(with_("Jinchūriki of the Ashen <img src=x> Wolf", "Tailed Beast 9000/30000", { tags: "[Chakra Mode]" }), "")).not.toContain("<img");
  }, 20_000); // near Bun's 5 s default on a busy machine
  test("the Ten-Tails' host has two states and no cloak", () => {
    const beast = (tag: string, blood = "Jinchūriki of the Ten-Tails", vitals = "Tailed Beast 100000/100000") => powersOf(with_(blood, vitals, tag ? { tags: `[${tag}]` } : {})).beast;
    const form = (tag: string, blood?: string, vitals?: string) => { const b = beast(tag, blood, vitals); return b && `${b.form}${b.out || ""}`; };
    for (const [tag, want] of [
      ["Uncontrolled Sage Mode", "feral"], ["Ten-Tails uncontrolled", "feral"], ["uncontrolled", "feral"], ["losing control", "feral"], ["Ten-Tails Jinchūriki State (unstable)", "feral"], ["Six Paths Sage Mode (not yet in control)", "feral"], ["mindless", "feral"],
      ["Controlled Sage Mode", "sage"], ["Six Paths Sage Mode", "sage"], ["Ten-Tails Jinchūriki State", "sage"], ["Ten-Tails controlled", "sage"], ["Ten-Tails Sage Mode", "sage"], ["in full control of the Ten-Tails", "sage"], ["Ten-Tails under control", "sage"],
      // Words that belong to the other beasts land on the nearer of the two.
      ["Version 1", "feral"], ["Version 2", "feral"], ["chakra cloak: 4 tails", "feral"], ["Ten-Tails Chakra Mode", "sage"],
      ["", ""], ["fatigue", ""], ["unstable footing", ""], ["chakra control strained", ""], ["chakra control strained by the beast", ""], ["Ten-Tails no longer uncontrolled", ""], ["Lightning Release Chakra Mode", ""], ["Six Paths Sage Mode not yet unlocked", ""], ["Tailed Beast Mode", "beast"],
    ] as const) expect([tag, form(tag)]).toEqual([tag, want]);
    // The state alone names the beast; without the Ten-Tails the same words mean nothing here.
    expect(form("Ten-Tails Jinchūriki State", "", "")).toBe("sage");
    expect(form("uncontrolled", "", "")).toBeNull();
    expect(form("Six Paths Sage Mode", "", "Tailed Beast 90000/90000")).toBe("");
    expect(form("uncontrolled", "Jinchūriki of the Four-Tails", "Tailed Beast 40000/40000")).toBe("");
    const html = (tag: string, looks = {}) => renderPowers(with_("Jinchūriki of the Ten-Tails", "Tailed Beast 100000/100000", { tags: `[${tag}]` }), "", looks);
    expect(html("Uncontrolled Sage Mode")).toMatch(/nlw-host feral[^]*Uncontrolled Sage Mode[^]*lost to it/);
    expect(html("Controlled Sage Mode")).toMatch(/nlw-host sage[^]*Controlled Sage Mode[^]*Truth-Seeking Balls are yours/);
    for (const tag of ["Uncontrolled Sage Mode", "Controlled Sage Mode"]) for (const looks of [{}, { "beast:10": { hide: "#7a3cff" } }]) {
      const svg = html(tag, looks).match(/<svg[^]*?nlw-host[^]*?<\/svg>/)![0], ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!);
      expect(html(tag, looks)).not.toMatch(/Version [12]|tails out/);
      for (const part of [BODY.head, BODY.torso, BODY.arm, BODY.leg]) expect(svg).toContain(`d="${large(part)}"`);
      expect([tag, svg.includes('class="tail"'), ids.filter((id, i) => ids.indexOf(id) !== i), [...svg.matchAll(/(?:url\(|href=")#([\w-]+)/g)].map((m) => m[1]!).filter((id) => !ids.includes(id)), /NaN|undefined|Infinity/.test(svg)]).toEqual([tag, false, [], [], false]);
    }
    expect(html("Controlled Sage Mode", { "beast:10": { hide: "#7a3cff" } })).toContain("--glow:#7a3cff");
  });
  test("gates, sage mode and the cursed seal", () => {
    expect(powersOf(with_("", "Gates 6/8 · Sage 70/100 · Cursed Seal: Lv 2"))).toMatchObject({ gates: 6, sage: { now: 70, max: 100 }, seal: { level: 2 } });
    expect(auraOf(with_("", "Gates 6/8 · Cursed Seal: Lv 2"))).toBe("g6 marked m2");
    expect(renderPowers(with_("", "Gates 6/8"), "").match(/class="door on"/g)).toHaveLength(6);
  });
});
