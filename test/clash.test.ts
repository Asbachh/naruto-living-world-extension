import { describe, expect, test } from "bun:test";
import { named } from "../src/shared/catalog";
import { beatenBy, beats, carries, castText, isRaining, meets, natureOf, outcome, paceOf, sealsMissing, sealsOf, WHEEL, type Side } from "../src/shared/clash";
import { buildView, fold } from "../src/shared/engine";
import { parseHeader } from "../src/shared/parse";
import { RANKS } from "../src/shared/types";
import { COMBAT, header, msgs, reply, START } from "./fixtures";

const side = (rank: Side["rank"], nature: Side["nature"] = null, more: Partial<Side> = {}): Side => ({ rank, nature, ...more });

describe("clash", () => {
  test("the wheel turns the way the card says", () => {
    expect(WHEEL.map((n) => `${n}>${beats(n)}`)).toEqual(["Fire>Wind", "Wind>Lightning", "Lightning>Earth", "Earth>Water", "Water>Fire"]);
    for (const n of WHEEL) expect(beatenBy(beats(n))).toBe(n);
  });
  test("a rank or the wheel decides, and the wheel moves both sides", () => {
    expect(outcome(side("B"), side("B"))).toBe(0);
    expect(outcome(side("B"), side("C"))).toBe(1);
    expect(outcome(side("A"), side("C"))).toBe(2);
    expect(outcome(side("C", "Fire"), side("C", "Wind"))).toBe(2);
    expect(outcome(side("C", "Fire"), side("C", "Water"))).toBe(-2);
    expect(outcome(side("C", "Fire"), side("C", "Earth"))).toBe(0);
    expect(outcome(side("C", "Fire"), side("C"))).toBe(0);
  });
  test("no C-rank beats an S-rank by the wheel alone", () => {
    for (const n of WHEEL) expect(outcome(side("C", n), side("S", beats(n)))).toBeLessThan(0);
  });
  test("extra chakra, an unstable cast, a hurried one and rain each move one rank", () => {
    expect(outcome(side("B", null, { extra: true }), side("B"))).toBe(1);
    expect(outcome(side("B", null, { unstable: true }), side("B"))).toBe(-1);
    expect(outcome(side("B", null, { unstable: true, hurried: true }), side("B"))).toBe(-2);
    expect(outcome(side("B", "Fire"), side("B"), true)).toBe(-1);
    expect(outcome(side("B"), side("B", "Fire"), true)).toBe(1);
    expect(outcome(side("B", "Water"), side("B"), true)).toBe(0);
  });
  test("swapping the sides always turns the result round", () => {
    for (const a of RANKS) for (const b of RANKS) for (const x of [null, ...WHEEL]) for (const y of [null, ...WHEEL]) for (const rain of [false, true])
      expect(outcome(side(a, x), side(b, y), rain) + outcome(side(b, y), side(a, x), rain)).toBe(0);
  });
  test("what breaks through hits as one rank lower", () => {
    expect(carries("A")).toEqual({ rank: "B", harm: "25–45 HP" });
    expect(carries("C")).toEqual({ rank: "D", harm: "" });
    expect(carries("E")).toEqual({ rank: null, harm: "" });
  });
  test("only a single nature of the five is on the wheel", () => {
    expect(natureOf("Water Release")).toBe("Water");
    expect(natureOf("fire")).toBe("Fire");
    for (const n of ["", "Yin Release", "Wood Release", "Fire Release, Wind Release", "Explosion Release, Earth Release"]) expect(natureOf(n)).toBeNull();
  });
  test("seal timing follows the card's steps", () => {
    const h = parseHeader(header({ tags: "[healthy]" })), raw = parseHeader(header({ tags: "[injury: deep cut on left leg — Raw]" }));
    const j = (n: number, stage: "Usable" | "Mastered" | "Unstable" = "Usable") => ({ stage, seals: Array(n).fill("Ram").join(", ") });
    expect([3, 4, 8, 9, 20, 21].map((n) => paceOf(j(n), h))).toEqual([0, 1, 1, 2, 2, 3]);
    expect(paceOf(j(4, "Mastered"), h)).toBe(0);
    expect(paceOf(j(4, "Unstable"), h)).toBe(2);
    expect(paceOf(j(4), raw)).toBe(2);
    expect(paceOf(j(9), h, 4.5)).toBe(0);
    expect(paceOf({ stage: "Usable", seals: "" }, h)).toBeNull();
    expect(paceOf({ stage: "Unstable", seals: "none" }, raw)).toBe(0);
    expect(sealsOf("Ox, Rabbit, Monkey or Monkey, Dragon")).toEqual(["Ox", "Rabbit", "Monkey"]);
  });
  test("Use writes the seals in Hand Seal Mode, except for what needs none", () => {
    const h = parseHeader(header({ modes: "Hand Seal Mode" })), plain = parseHeader(header());
    const j = { name: "Gale Palm", seals: "Snake, Ram", stage: "Usable" as const, kind: "Ninjutsu" };
    expect(castText(j, plain)).toBe("I use Gale Palm.");
    expect(castText(j, h)).toBe("I form Snake → Ram and use Gale Palm.");
    expect(castText({ ...j, stage: "Mastered" }, h)).toBe("I use Gale Palm.");
    expect(castText(j, h, " to meet it")).toBe("I form Snake → Ram and use Gale Palm to meet it.");
    expect([sealsMissing(j, h), sealsMissing({ ...j, seals: "" }, h), sealsMissing({ ...j, seals: "" }, plain), sealsMissing({ ...j, seals: "none" }, h), sealsMissing({ ...j, seals: "", kind: "Taijutsu" }, h)]).toEqual([false, true, false, false, false]);
  });
  test("illusions, clones, healing and getaways don't meet a technique", () => {
    const named = (name: string, kind = "Ninjutsu") => meets({ name, kind });
    expect([named("Shadow Clone"), named("Substitution"), named("Hell Viewing", "Genjutsu"), named("Mystical Palm"), named("Summoning")]).toEqual([false, false, false, false, false]);
    expect([named("Rasengan"), named("Leaf Whirlwind", "Taijutsu"), named("Wind Release: Gale Palm")]).toEqual([true, true, true]);
  });
  test("rain is read from the field", () => {
    expect(["heavy rain, open street", "Raining"].map(isRaining)).toEqual([true, true]);
    expect(["shallow lake, mist", "rough terrain", "wet deck, the rain has stopped", "no rain"].map(isRaining)).toEqual([false, false, false, false]);
  });
  test("the panel's own words name the technique coming in", () => {
    expect(named("forming Chidori")?.name).toBe("Chidori");
    expect(named("weaving seals for the Water Dragon Bullet")?.name).toBe("Water Release: Water Dragon Bullet Technique");
    for (const t of ["forming Tiger", "forming seals", "raising the Executioner's Blade", "finish the bridge builder", "hold the line", "behind a chain"]) expect(named(t)).toBeNull();
    const view = (zabuza: string) => buildView(fold(msgs(START, reply().replace("***\n", `***\n${COMBAT.replace("raising the Executioner's Blade", zabuza)}\n`))).state).incoming;
    expect(view("raising the Executioner's Blade")).toEqual([]);
    expect(view("forming Water Release: Water Dragon Bullet")).toEqual([{ by: "Zabuza Momochi", name: "Water Release: Water Dragon Bullet Technique", rank: "B", nature: "Water" }]);
    expect(view("Water Release: Drowned Bell, half formed")).toEqual([{ by: "Zabuza Momochi", name: "Water Release: Drowned Bell", rank: null, nature: "Water" }]);
  });
});
