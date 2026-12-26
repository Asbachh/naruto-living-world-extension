import { describe, expect, test } from "bun:test";
import rows from "../src/data/foes.json";
import { buildView, fold } from "../src/shared/engine";
import { bookOf, sidesOf, spreadOf } from "../src/shared/foes";
import { parseHeader } from "../src/shared/parse";
import { renderTracker } from "../src/shared/prompt";
import { STATS } from "../src/shared/types";
import { playerState } from "../src/shared/world";
import { header, msgs, reply, START, type H } from "./fixtures";

const ROWS = rows as unknown as Array<[string, Record<string, string>, string[], string[]]>;
const panel = (lines: string[], field = "open ground", exits = "the road") => `### ⚔ COMBAT ###\nExchange 1 · Field: ${field} · Exits: ${exits}\nSora Takahashi: HP 80/100 · Chakra 90/120 · guard up\n${lines.join("\n")}\n***`;
const fight = (lines: string[], o: H & { int?: string; field?: string; exits?: string; party?: string; arc?: [string, number] } = {}) => {
  let text = reply(o).replace("Int 2 ·", `Int ${o.int ?? "2"} ·`).replace("Bond / Party: Team 7", `Bond / Party: ${o.party ?? "Team 7"}`).replace("***\n", `***\n${panel(lines, o.field, o.exits)}\n`);
  if (o.arc) text = text.replace("NS-ARC-01", o.arc[0]).replace("Chapter 4", `Chapter ${o.arc[1]}`);
  return text;
};
const played = (...texts: string[]) => fold(msgs(START, ...texts.flatMap((t, i) => (i ? ["go", t] : [t])))).state;
const seen = (...texts: string[]) => buildView(playerState(played(...texts)));
const times = (n: number, text: string) => Array<string>(n).fill(text);
const ZABUZA = "Zabuza Momochi: body unhurt · chakra unknown · sword on his back";
const head = (arc: string, chapter: number) => parseHeader(header().replace("NS-ARC-01", arc).replace("Chapter 4", `Chapter ${chapter}`));

describe("the book of opponents", () => {
  test("every row is whole, and nobody is in it twice", () => {
    const names = ROWS.flatMap((r) => r[0].split("|"));
    expect(new Set(names).size).toBe(names.length);
    for (const [name, spreads, habits, weak] of ROWS) {
      for (const [book, line] of Object.entries(spreads)) {
        const n = line.split(" ").map(Number);
        expect([name, "123".includes(book), n.length, n.every((x) => Number.isInteger(x) && x >= 1 && x <= 10)]).toEqual([name, true, STATS.length, true]);
      }
      expect([name, habits.length > 0 && weak.length > 0]).toEqual([name, true]);
      for (const l of [...habits, ...weak]) expect(l).toMatch(/^(?:[123]:)?[A-Z].{8,90}\.$/);
    }
  });
  test("totals agree with the published ones", () => {
    const total = (name: string, arc: string, chapter: number) => { const s = spreadOf(name, head(arc, chapter)); return s && STATS.reduce((t, k) => t + s[k], 0); };
    expect([total("Zabuza Momochi", "NS-ARC-01", 12), total("Haku", "NS-ARC-01", 20), total("Gaara", "NS-ARC-02", 60), total("Gaara", "NS-ARC-05", 215), total("Gaara", "NS-ARC-07", 248)]).toEqual([30.5, 21, 20, 26.5, 29]);
    expect([total("Itachi Uchiha", "NS-ARC-12", 385), total("Kakashi", "NS-ARC-01", 5), total("Kisame Hoshigaki", "NS-ARC-09", 320), total("Orochimaru", "NS-ARC-02", 50)]).toEqual([35.5, 33, 32.5, 35]);
  });
  test("the databook follows the story, and other eras have none", () => {
    expect([bookOf(head("NS-ARC-01", 4)), bookOf(head("NS-ARC-04", 150)), bookOf(head("NS-ARC-08", 290)), bookOf(head("NS-ARC-06", 240)), bookOf(head("NS-HIST-2", 1))]).toEqual([1, 2, 3, null, null]);
    expect(spreadOf("Kakashi Hatake", head("NS-ARC-06", 240))).toBeNull();
    expect(spreadOf("Bandit 2", head("NS-ARC-01", 4))).toBeNull();
    expect(spreadOf("Fū", head("NS-ARC-07", 250))).toBeNull();
  });
});

describe("what the character works out", () => {
  test("each exchange watched shows a little more", () => {
    const at = (n: number) => seen(...times(n, fight([ZABUZA]))).foes[0]!;
    expect([1, 2, 3, 4, 5].map((n) => [at(n).seen, at(n).habits.length, at(n).weak.length, !!at(n).traits])).toEqual([[1, 0, 0, false], [2, 1, 0, false], [3, 2, 1, true], [4, 2, 2, true], [5, 2, 3, true]]);
    expect(at(1).next).toEqual({ wait: 1, what: "how they fight" });
    expect(at(5).next).toBeNull();
  });
  test("without Dice Mode there are words and no numbers", () => {
    const f = seen(...times(3, fight([ZABUZA]))).foes[0]!;
    expect(f.exact).toBe(false);
    expect(f.traits!.every((t) => Number.isInteger(t.at))).toBe(true);
    expect(f.traits!.map((t) => t.word)).toEqual(["superb", "superb", "solid", "solid", "strong", "strong", "strong", "strong"]);
  });
  test("in Dice Mode only an Int of 3.5 puts numbers on them", () => {
    const at = (n: number, int: string) => seen(...times(n, fight([ZABUZA], { modes: "Dice Mode", int }))).foes[0]!;
    expect([at(1, "3.5").traits, at(3, "3").traits, at(4, "3").exact]).toEqual([null, null, false]);
    expect(at(2, "3.5")).toMatchObject({ exact: true, traits: [{ stat: "Nin", at: 4.5 }, { stat: "Tai", at: 4.5 }, { stat: "Gen", at: 2.5 }, { stat: "Int", at: 3 }, { stat: "Str", at: 4 }, { stat: "Spd", at: 4 }, { stat: "Sta", at: 4 }, { stat: "Seals", at: 4 }] });
  });
  test("what isn't worked out never leaves the backend, unless the player asks", () => {
    const s = playerState(played(fight([ZABUZA])));
    const hidden = JSON.stringify(buildView(s)), open = buildView(s, true).foes[0]!;
    for (const l of [...open.habits, ...open.weak]) expect(hidden).not.toContain(l);
    expect([open.habits.length, open.weak.length, open.traits?.length, open.next]).toEqual([2, 3, 8, null]);
  });
  test("a rematch starts from what was learned before", () => {
    const f = seen(...times(3, fight([ZABUZA])), reply(), fight([ZABUZA])).foes[0]!;
    expect([f.seen, f.again, f.weak.length]).toEqual([4, true, 2]);
  });
  test("techniques are remembered with what beats them", () => {
    const v = seen(fight([ZABUZA.replace("sword on his back", "forming Water Release: Water Dragon Bullet")]), fight([ZABUZA]));
    expect(v.foes[0]!.used).toEqual([{ name: "Water Release: Water Dragon Bullet Technique", rank: "B", nature: "Water", beatenBy: "Earth" }]);
    expect(v.incoming).toEqual([]);
  });
  test("lines for another time of the story stay out", () => {
    const at = (arc: [string, number]) => buildView(playerState(played(fight(["Sakura Haruno: body unhurt · chakra fresh"], { arc }))), true).foes[0]!.weak.join(" ");
    expect(at(["NS-ARC-01", 6])).toContain("Little to attack with");
    expect(at(["NS-ARC-01", 6])).not.toContain("The fists need contact");
    expect(at(["NS-ARC-08", 290])).toContain("The fists need contact");
    expect(at(["NS-ARC-08", 290])).not.toMatch(/Little to attack with|\d:/);
  });
  test("the player's side isn't the enemy", () => {
    const sides = (lines: string[], party: string) => { const s = played(fight(lines, { party })), x = sidesOf(s.combat!, s.header); return [x.foes, x.allies].map((l) => l.map((f) => f.name)); };
    expect(sides(["Kakashi Hatake: body hurt · chakra strained", ZABUZA], "Kakashi Hatake")).toEqual([["Zabuza Momochi"], ["Kakashi Hatake"]]);
    expect(sides(["Pakkun: HP 20/30 · Chakra 10/10", ZABUZA], "Team 7")).toEqual([["Zabuza Momochi"], ["Pakkun"]]);
    expect(sides([ZABUZA, "Haku: body unhurt"], "Team 7")).toEqual([["Zabuza Momochi", "Haku"], []]);
  });
  test("a clone or a puppet isn't its owner, and a pair is found by its other name", () => {
    const v = buildView(playerState(played(fight([ZABUZA, "Zabuza's water clone: body unhurt", "Kankurō's puppet Crow: body unhurt", "The Demon Brothers: body unhurt"]))), true);
    expect(v.foes.map((f) => [f.name, f.seen, f.habits.length > 0, !!f.traits])).toEqual([["Zabuza Momochi", 1, true, true], ["Zabuza's water clone", 1, false, false], ["Kankurō's puppet Crow", 1, false, false], ["The Demon Brothers", 1, true, false]]);
  });
  test("an original enemy gets a rough total from their rank, and nothing is made up", () => {
    const at = (n: number, int: string) => seen(...times(n, fight(["Renji: body unhurt · chakra unknown · Mist chūnin, circling"], { modes: "Dice Mode", int }))).foes[0]!;
    expect(at(2, "4")).toMatchObject({ rough: "Chūnin: 19 to 26", traits: null, habits: [], weak: [], next: null });
    expect(at(2, "2").rough).toBe("");
  });
});

describe("tips", () => {
  const titles = (...texts: string[]) => seen(...texts).tips.map((t) => t.title);
  const forming = (what: string) => ZABUZA.replace("sword on his back", what);
  test("there are none outside a fight, and never more than six", () => {
    expect(seen(reply()).tips).toEqual([]);
    const busy = seen(...times(5, fight([forming("forming Water Release: Water Dragon Bullet · finish the bridge builder").replace("unhurt", "bloodied"), "Haku: body unhurt", "Gōzu: body unhurt"], { hp: "20/100", ck: "20/120", tags: "[status: Poison — claws]", field: "lake shore, thick mist, rain" })));
    expect(busy.tips.length).toBe(6);
    expect(busy.tips[0]!.title).toBe("You're poisoned");
  });
  test("a long weave can be broken, with what is in the pouch", () => {
    const tip = seen(fight([forming("forming Water Release: Water Dragon Bullet")])).tips[0]!;
    expect([tip.title, tip.say[0]![1]]).toEqual(["Stop Zabuza's seals", "I throw a kunai at Zabuza's hands to break the seals."]);
    expect(seen(fight([forming("forming Water Release: Water Dragon Bullet")], { gear: "wire" })).tips[0]!.say[0]![1]).toBe("I rush Zabuza before the seals are done.");
  });
  test("each status names its way out", () => {
    for (const [tag, title] of [["Genjutsu", "You're in a genjutsu"], ["Bound", "You're held"], ["Paralysis", "You're paralysed"], ["Chakra-Sealed", "Your chakra is sealed"], ["Blind", "You can't see"], ["Poison", "You're poisoned"]])
      expect(titles(fight([ZABUZA], { tags: `[status: ${tag} — Haku]` }))[0]).toBe(title!);
  });
  test("low HP points to the exit and stops the bold advice", () => {
    const low = seen(...times(3, fight(["Gaara: body unhurt · chakra fresh · sand rising"], { hp: "20/100", exits: "the stairs, a broken window" })));
    expect(low.tips[0]).toMatchObject({ title: "You're down to 20 HP", say: [["Break off", "I break off the fight and make for the stairs."]] });
    expect(low.tips.map((t) => t.title)).not.toContain("Get in close");
    expect(titles(...times(3, fight(["Gaara: body unhurt · chakra fresh · sand rising"])))).toContain("Get in close");
  });
  test("a weak side is named only once it has been worked out", () => {
    const gaara = fight(["Gaara: body unhurt · chakra fresh · sand rising"]);
    expect(titles(gaara)).not.toContain("Get in close");
    expect(titles(gaara)).toContain("Learn before you spend");
  });
  test("speed is compared once there are numbers", () => {
    const at = (who: string) => titles(...times(2, fight([`${who}: body unhurt · chakra fresh`], { modes: "Dice Mode", int: "3.5" })));
    expect(at("Zabuza Momochi")).toContain("Zabuza is faster than you");
    expect(at("Shino Aburame")).toContain("You're faster than Shino");
  });
  test("the ground counts", () => {
    expect(titles(fight([ZABUZA], { field: "shallow lake, mist" }))).toContain("Nobody can aim through the mist");
    expect(titles(fight([ZABUZA], { field: "narrow tunnel" }))).toContain("Close quarters");
    expect(titles(fight([ZABUZA], { field: "dry riverbed, no water" })).join()).not.toContain("water");
  });
  test("an enemy after somebody else is called out, and one after the player isn't", () => {
    expect(titles(fight([`${ZABUZA} · finish the bridge builder`]))).toContain("Zabuza wants the bridge builder, not you");
    expect(titles(fight([`${ZABUZA} · finish Sora`])).join()).not.toContain("not you");
  });
});

describe("the narrator's note", () => {
  test("it gets the numbers in Dice Mode only", () => {
    const note = (o: H) => renderTracker(buildView(played(fight([ZABUZA, "Bandit: body unhurt"], o))));
    expect(note({ modes: "Dice Mode" })).toContain("- Zabuza Momochi: Nin 4.5, Tai 4.5, Gen 2.5, Int 3, Str 4, Spd 4, Sta 4, Seals 4 (30.5/40)");
    expect(note({ modes: "Dice Mode" })).not.toContain("- Bandit:");
    expect(note({})).not.toContain("SHEETS IN THIS FIGHT");
  });
});
