import { describe, expect, test } from "bun:test";
import { conditionsOf } from "../src/shared/conditions";
import { lookup, search } from "../src/shared/catalog";
import { buildView, fold } from "../src/shared/engine";
import { parseHeader, parseLine, regionsOf } from "../src/shared/parse";
import { renderTracker } from "../src/shared/prompt";
import { chakraMax, costOf } from "../src/shared/rules";
import { buildSave, RESUME } from "../src/shared/save";
import { DEFAULT_SETTINGS } from "../src/shared/types";
import { header, msgs, reply, START } from "./fixtures";

const run = (...t: string[]) => fold(msgs(...t)).state;
const names = (s: ReturnType<typeof run>) => conditionsOf(s).map((c) => `${c.key}${c.level}`);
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
    expect(renderTracker(buildView(s), DEFAULT_SETTINGS)).toContain("header prints 30, correct it");
  });
  test("stored, studied, then learned through the card's ledger line", () => {
    const t = [START, reply({}, ["JUTSU Rasengan | Stored | from Jiraiya's notes"]), "study", reply({}, ["STUDY Rasengan +2"])];
    let s = run(...t);
    expect(J(s, "Rasengan")).toMatchObject({ learned: false, stage: "Studying", study: { done: 2, need: 3 }, rank: "A", from: "Jiraiya's notes" });
    s = run(...t, "again", `${reply()}\n[LEDGER Day 9] Jutsu: Rasengan Studying 3/3 → Unstable (Jiraiya) · NPC Iruka: the Academy → home (night)`);
    expect(J(s, "Rasengan")).toMatchObject({ learned: true, stage: "Unstable", study: null });
    expect(s.log).toHaveLength(1);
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

describe("conditions", () => {
  test("hunger, thirst and tiredness follow the header clock; eating resets", () => {
    const t = [START, reply({ time: "08:00 Morning", tags: "" }), "a", reply({ time: "12:00 Midday", tags: "" }), "b", reply({ time: "17:00 Evening", tags: "" })];
    expect(names(run(...t))).toEqual(["hunger1", "thirst1"]);
    expect(names(run(...t.slice(0, 5), reply({ time: "17:00 Evening", tags: "" }, ["ATE"])))).toEqual([]);
  });
  test("a night skip assumes food and sleep unless the reply says otherwise", () => {
    const night = (f: string[]) => run(START, reply({ day: 3, time: "21:00 Night", tags: "" }), "a", reply({ day: 4, time: "08:00 Morning", tags: "" }, f));
    expect(names(night([]))).toEqual([]);
    expect(names(night(["HUNGER 26", "AWAKE 25"]))).toEqual(["hunger3", "awake2"]);
  });
  test("moods stack, cap at 4 and fade with time", () => {
    const t = [START, reply({ time: "08:00 Morning", tags: "" }, ["COND panic +3 | Zabuza's killing intent", "COND stress 4"])];
    expect(names(run(...t))).toEqual(["stress4", "panic3"]);
    expect(names(run(...t, "a", reply({ time: "10:00 Morning", tags: "" })))).toEqual(["stress4", "panic1"]);
  });
  test("wounds, chakra and flags come from the header and lower stats", () => {
    const s = run(START, reply({ hp: "20/100", ck: "10/120", tags: "[injury: slashed thigh — Raw] [soaked]" }));
    expect(names(s).sort()).toEqual(["bleeding1", "chakra3", "injured3", "pain2", "wet3"]);
    expect(buildView(s).effective.Spd).toBe(1.5);
  });
  test("bad lines are refused; vitals are for hand edits only", () => {
    expect(parseLine("COND sparkly 3")).toBeNull();
    expect(parseLine("HP 50/100")).toBeNull();
    expect(parseLine("HP 50/100", true)).toHaveLength(1);
  });
});

describe("saves", () => {
  test("a save restores header, jutsu, needs and moods in a new chat", () => {
    const a = run(START, reply({ hp: "71/100" }, ["COND stress 2 | exams", "JUTSU Rasengan | Studying 1/3 | from Jiraiya", "HUNGER 9"]) + "\n[LEDGER Day 3] K-01 Sora: UNAWARE → TOLD (Iruka)");
    const save = buildSave(a)!;
    const b = run(`${RESUME}\n\n${save}`);
    expect(b.header!.hp!.now).toBe(71);
    expect(b.moods.stress).toMatchObject({ level: 2, why: "exams" });
    expect(b.needs.hunger).toBe(9);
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
