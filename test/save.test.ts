import { describe, expect, test } from "bun:test";
import { fold } from "../src/shared/engine";
import { forgeCards, sheetOf } from "../src/shared/parse";
import { buildSave, RESUME } from "../src/shared/save";
import type { ManualEdit } from "../src/shared/types";
import { buildView } from "../src/shared/engine";
import { header, msgs, reply, START } from "./fixtures";

const run = (texts: string[], edits: ManualEdit[] = []) => fold(msgs(...texts), edits).state;
const sheet = (save: string) => sheetOf(save)!.entries.join("").trim();
const card = (line: string, head = header(), label = "- Sheet beyond the header:") => `===NARUTO_CAMPAIGN_SAVE===\n${head}\nBRANCH LEDGER:\n- Divergences: Haku lives\nOPERATIONAL STATE:\n${label} ${line}\n- Location states: [Great Naruto Bridge: finished, since Day 3]\n- Last moment: Kakashi raised the bells.\n===END_SAVE===\nSaved.`;
/** The save the extension writes after the card printed `line` and the story went on. */
const after = (line: string, ...then: string[]) => buildSave(run([START, reply(), "SAVE", card(line), ...then.flatMap((t) => ["go", t])]))!;

const KNOWN = "Shadow Clone | B | 33, +7 a clone | Usable | seals: Ram, Snake, Tiger | Kakashi, Day 2; Wind Release: Gale Palm | C | 30 | Unstable | seals: Snake, Ram | scroll; Substitution | E | 4 | Usable | seals: Tiger, Boar | Academy";
const FORGE = "Gale Fang | C | 30 | Studying 1/3 | seals: Dog, Bird | self, Day 3 | Forge card: Variant of Gale Palm, a narrow cone to 10 m, weakness: useless in rain";
const BLOOD = "bloodline stage history: Sharingan one tomoe Day 1 (the bridge) → two tomoe Day 3 (Haku), Sight 10/10";
const STYLES = "every style: Wind Adept 1/5, Fire Adept 0/5, Ninjutsu Adept 2/5, Taijutsu Adept 3/5, Kenjutsu Novice 2/5";
const STATS = "stats: Nin 2 (Day 2, +0.5 the bell test), Tai 2.5";
const FULL = [KNOWN, FORGE, "Water Walking | - | 1 | Mastered | seals: none | Academy", "Contracts: Toads — Recognised (the river crossing, Day 2) — Gamakichi — owes Gamabunta sake", BLOOD, STYLES, STATS].join("; ");

describe("what the card's save says beyond the header", () => {
  test("stays word for word when nothing has changed", () => {
    expect(sheet(after(FULL))).toBe(FULL);
    expect(sheet(after(`[${FULL}]`))).toBe(FULL);
    expect(sheet(after(FULL, reply({ day: 5 })))).toBe(FULL);
  });
  test("survives any number of saves and new chats", () => {
    let save = after(FULL, reply({ day: 5 }));
    for (let day = 6; day < 9; day++) save = buildSave(run([`${RESUME}\n\n${save}`, reply({ day })]))!;
    expect(sheet(save)).toBe(FULL);
    expect(save.match(/^AS OF Day 3, April 6, 09:10 Morning/gm)).toHaveLength(1);
    for (const once of ["### WORLD STATE ###", "Sheet beyond the header", "Haku lives", "<shinobi>", "===END_SAVE==="]) expect(save.split(once)).toHaveLength(2);
  });
  test("only what the chat changed is updated", () => {
    const next = reply({ day: 5 }, ["Jutsu: Gale Fang Studying 1/3 → Studying 2/3", "Contract: Toads Recognised → Trusted (the feast)"]).replace("Wind Adept 1/5", "Wind Skilled 0/5");
    expect(sheet(after(FULL, next))).toBe(FULL.replace("Studying 1/3", "Studying 2/3").replace("Wind Adept 1/5", "Wind Skilled 0/5")
      .replace("Recognised (the river crossing, Day 2)", "Trusted (the feast, Day 5, after Recognised: the river crossing, Day 2)"));
  });
  test("costs follow the character's control, and an unknown cost stays unknown", () => {
    const sig = "Substitution (E · 4)", line = "Shadow Clone | B | 33 | Usable | seals: Ram | Kakashi; Old Scroll Art | B | ? | Stored | seals: none | Tazuna";
    const save = after(line, reply({ day: 9, control: "Precise", sig }));
    expect(sheet(save)).toContain("Shadow Clone | B | 25 | Usable | seals: Ram | Kakashi");
    expect(sheet(save)).toContain("Old Scroll Art | B | ? | Stored | seals: none | Tazuna");
  });
  test("new jutsu and contracts join their own lists", () => {
    const s = sheet(after(FULL, reply({ day: 5 }, ["Jutsu: Rasengan Studying 1/3 (Jiraiya)", "Contract: Slugs Unknown → Tolerated (signed the scroll)"])));
    expect(s.indexOf("Rasengan |")).toBeGreaterThan(s.indexOf("Gale Fang |"));
    expect(s.indexOf("Rasengan |")).toBeLessThan(s.indexOf("Contracts:"));
    expect(s).toContain("owes Gamabunta sake; Slugs — Tolerated — none — none; bloodline");
    expect(sheet(after(`Contracts: none; ${BLOOD}`, reply({ day: 5 }, ["Contract: Slugs Unknown → Tolerated (signed)"])))).toContain(`Contracts: Slugs — Tolerated — none — none; ${BLOOD}`);
  });
  test("a jutsu taken off by hand goes, and nothing else does", () => {
    const s = run([START, reply(), "SAVE", card(FULL), "go", reply({ day: 5, sig: "Substitution (E · 4)" })], [{ id: "e", after: "m5", afterIndex: 5, lines: ["-JUTSU Shadow Clone"], at: 0 }]);
    expect(sheet(buildSave(s)!)).toBe(FULL.replace(/^Shadow Clone[^;]*; /, ""));
  });
  test("reads and keeps the layouts a model may use", () => {
    const rows = FULL.split("; ");
    const lists: string[] = [`\n${rows.map((x) => `  • ${x}`).join("\n")}`, `\n${rows.map((x) => `- ${x}`).join("\n")}`, rows.map((x) => `[${x}]`).join(" "), rows.join(";\r\n")];
    for (const list of lists) {
      const s = run([START, reply(), "SAVE", card(list), "go", reply({ day: 5 })]), save = buildSave(s)!;
      for (const x of rows) expect(save).toContain(x);
      expect(save).toContain("- Location states: [Great Naruto Bridge");
      expect(s.jutsu.find((j) => j.name === "Gale Fang")).toMatchObject({ stage: "Studying", study: { done: 1, need: 3 }, from: "self, Day 3", seals: "Dog, Bird" });
      expect(buildView(s).contracts.map((c) => [c.name, c.standing, c.met, c.owed])).toEqual([["Toads", "Recognised", ["Gamakichi"], "owes Gamabunta sake"]]);
    }
    const bold = buildSave(run([START, reply(), "SAVE", card(FULL, header(), "- **Sheet beyond the header:**"), "go", reply({ day: 5 })]))!;
    expect(bold.split(/Sheet beyond the header/)).toHaveLength(2);
    expect(bold).toContain(BLOOD);
  });
  test("a header without its closing stars is still taken out once", () => {
    const save = buildSave(run([START, reply(), "SAVE", card(FULL, header().replace(/\n\*\*\*$/, "")), "go", reply({ day: 5 })]))!;
    expect(save.match(/### WORLD STATE ###/g)).toHaveLength(1);
    expect(save.match(/^LW_CURRENT/gm)).toHaveLength(1);
    expect(sheet(save)).toBe(FULL);
  });
  test("a runaway line is read quickly", () => {
    for (const junk of [`Contracts: ${"— ".repeat(20_000)}`, `Contracts: Toads — Trusted (${"(".repeat(20_000)}`, "[x] ".repeat(10_000)]) {
      const t = performance.now();
      after(junk, reply({ day: 5 }));
      expect(performance.now() - t).toBeLessThan(2000);
    }
  });
  test("odd style names can't break a save", () => {
    const odd = (t: string) => t.replace("Fire Adept 0/5", "Tree-Climb (walls) + [x] $1 Adept 0/5 · Fūinjutsu Novice 1/5");
    expect(sheet(after("styles: Fūinjutsu Novice 0/5", odd(reply({ day: 5 }))))).toContain("styles: Fūinjutsu Novice 1/5");
  });
  test("the old blocks say how old they are, once the story has moved on", () => {
    expect(after(FULL)).not.toContain("AS OF");
    expect(after(FULL, reply({ day: 5 }))).toContain("***\nAS OF Day 3, April 6, 09:10 Morning (");
    expect(buildSave(run([START, reply()]))!).not.toContain("AS OF");
  });
});

describe("Forge cards", () => {
  const terms = ["Style and nature: Wind", "Rank: C", "Effect: A cone of cutting wind; it shears cloth", "Range and area: 10 m", "Cost: 30", "Seals: Dog, Bird", "Weakness: heavy rain", "Research: 2 sessions"];
  const want = "Variant of Gale Palm / Style and nature: Wind / Rank: C / Effect: A cone of cutting wind, it shears cloth / Range and area: 10 m / Cost: 30 / Seals: Dog, Bird / Weakness: heavy rain / Research: 2 sessions";
  test("are read from one line, several, or a marked-up list", () => {
    const title = "FORGE — Gale Fang · Variant of Gale Palm";
    for (const t of [`${title}\n${terms.join(" | ")}`, `${title} | ${terms.join(" | ")}`, `**${title}**\n\n${terms.map((x) => `- **${x.replace(":", ":**")}`).join("\n")}`]) {
      expect(forgeCards(`${t}\n\n[LEDGER Day 3] Forge: Gale Fang — Wind Variant, C-rank, research 0/2`)).toEqual([{ name: "Gale Fang", card: want }]);
    }
    for (const none of ["FORGE — [Name, without the words Technique or Jutsu] · Variant of [base] or Original\nRank: C", "He walked to the FORGE — hot · Original", "FORGE — Gale Fang · Original\nHe set to work."]) expect(forgeCards(none)).toEqual([]);
  });
  test("reach the save without the card ever printing one, and stay in the next chat", () => {
    const forged = reply({}, ["Forge: Gale Fang — Wind Variant, C-rank, research 0/2"], `FORGE — Gale Fang · Variant of Gale Palm\n${terms.join(" | ")}\n`);
    const save = buildSave(run([START, reply(), "FORGE", forged]))!;
    expect(sheet(save)).toContain(`Gale Fang | C | 30 | Studying 0/2 | seals: Dog, Bird | Forge | Forge card: ${want}`);
    const next = run([`${RESUME}\n\n${save}`, reply({ day: 4 }, ["Jutsu: Gale Fang Studying 0/2 → Studying 1/2"])]);
    expect(next.jutsu.find((j) => j.name === "Gale Fang")).toMatchObject({ stage: "Studying", study: { done: 1, need: 2 }, seals: "Dog, Bird", printed: 30 });
    const again = sheet(buildSave(next)!);
    expect(again.split(`Forge card: ${want}`)).toHaveLength(2);
    expect(again).toContain("Gale Fang | C | 30 | Studying 1/2 | seals: Dog, Bird");
    // A save the card printed without the design gets it added.
    expect(sheet(buildSave(run([START, forged, "SAVE", card("Gale Fang | C | 30 | Studying 0/2 | seals: Dog, Bird | self")]))!)).toContain(`| self | Forge card: ${want}`);
  });
});
