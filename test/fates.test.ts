import { describe, expect, test } from "bun:test";
import events from "../src/data/events.json";
import { renderBook } from "../src/frontend/book";
import { buildView, fold } from "../src/shared/engine";
import { fatesOf, renderFates, sealAt, spoken } from "../src/shared/fates";
import { databookOf, ENTRIES } from "../src/shared/people";
import { factsOf } from "../src/shared/roads";
import { DEFAULT_SETTINGS } from "../src/shared/types";
import { INFO } from "../src/shared/world-info";
import { knownOf, worldOf } from "../src/shared/world";
import { msgs, reply, START, type H } from "./fixtures";

interface W extends H { ch?: string; arc?: string; quests?: string; scene?: string; branch?: string; rip?: string }
const at = (o: W = {}, ledger: string[] = [], prose?: string) => reply(o, ledger, prose).replace("Chapter 4", `Chapter ${o.ch ?? "4"}`).replace("NS-ARC-01", o.arc ?? "NS-ARC-01")
  .replace("LW_CURRENT", `Quests: ${o.quests ?? "none"}\nLW_CURRENT`).replace("Kakashi Hatake, Sakura Haruno at the posts", o.scene ?? "Kakashi Hatake at the posts").replace("Bond / Party: Team 7", "Bond / Party: none")
  .replace("Branch: canon baseline", `Branch: ${o.branch ?? "canon baseline"}${o.rip ? ` — Ripples: ${o.rip}` : ""}`);
const run = (...t: string[]) => fold(msgs(START, ...t.flatMap((x, i) => (i ? ["go", x] : [x])))).state;
type S = ReturnType<typeof run>;
const book = (s: S) => databookOf(s, knownOf(s));
const fates = (s: S, o: Parameters<typeof fatesOf>[2] = {}) => fatesOf(s, book(s), o);
const SPARED = "Mist Renegades Spared / Defected #9101104 — active; divergent — Haku lives";
/** The first chapter of each arc of the books. */
const ARCS = (events.arcs as Array<[string, string, number, number]>).filter(([t]) => t !== "NS-FILM-RTN");
const EVENTS = events.events as unknown as Array<[string, string, string]>;

describe("sealed", () => {
  test("nothing that is in a slip reaches the window, in any arc", () => {
    for (const [arc, , from] of ARCS) {
      const s = run(at({ arc, ch: String(from), scene: "Kakashi Hatake, Sasuke Uchiha, Tsunade, Jiraiya" })), all = fates(s), text = JSON.stringify(Object.values(all));
      expect(Object.values(all).flatMap((f) => f.slips).every((x) => x.shut && !x.arc && !x.title && !x.books && !x.yours && !x.becomes && !x.grave && !x.learns.length)).toBe(true);
      for (const [code, title] of EVENTS) expect([arc, code, text.includes(title) || text.includes(INFO.get(code)!.gist) || text.includes(code)]).toEqual([arc, code, false]);
      for (const [token, name] of ARCS) expect([arc, text.includes(name) || text.includes(token)]).toEqual([arc, false]);
    }
  });
  test("a hint for people the character knows, one blank slip for a stranger", () => {
    const f = fates(run(at({ scene: "Kakashi Hatake, Zabuza Momochi on the lake", ch: "11" })));
    expect(f["Zabuza Momochi"]).toMatchObject({ more: true, blank: false, cut: false });
    expect(f["Zabuza Momochi"]!.slips.map((x) => [x.when, x.hint])).toEqual([["now", "Mist on a lake, and a very large sword."], [1, "Quiet days among tall trees, and a stranger picking herbs."], [8, "It will be settled who owns the Land of Waves."]]);
    expect(f["Sasuke Uchiha"]!.slips).toHaveLength(1);
    expect(f["Sasuke Uchiha"]!.slips[0]!.hint).toBe("");
  });
  test("the dead give nothing away", () => {
    const s = run(at({ arc: "NS-ARC-11", ch: "370", scene: "Tsunade in the office" }));
    expect(fates(s)["Asuma Sarutobi"]).toEqual({ slips: [], more: false, aims: [], stirs: [], blank: false, cut: false });
    expect(fates(s, { spoilers: true })["Asuma Sarutobi"]!.slips.map((x) => x.becomes)).toEqual(["Raised by the enemy and sealed by his own students"]);
  });
  test("one broken seal opens one slip", () => {
    const s = run(at({ scene: "Zabuza Momochi on the lake", ch: "11" })), key = sealAt(s, book(s), "Zabuza Momochi", 2)!, f = fates(s, { opened: new Set([key]) });
    expect(f["Zabuza Momochi"]!.slips.map((x) => x.shut)).toEqual([true, true, false]);
    expect(f["Zabuza Momochi"]!.slips[2]).toMatchObject({ course: "ahead", grave: true, becomes: "Killed on the Great Naruto Bridge", arc: "Prologue — Land of Waves" });
    expect(Object.entries(f).filter(([n]) => n !== "Zabuza Momochi").every(([, x]) => x.slips.every((y) => y.shut))).toBe(true);
    for (const [name, n] of [["Zabuza Momochi", 9], ["Zabuza Momochi", NaN], ["Nobody", 0]] as const) expect(sealAt(s, book(s), name, n)).toBeNull();
  });
});

describe("opened", () => {
  test("every person in every arc has something readable, in order", () => {
    for (const [arc, , from] of ARCS) {
      const s = run(at({ arc, ch: String(from), scene: "Kakashi Hatake" })), w = worldOf(s);
      const pages = ENTRIES.map((e) => ({ name: e.name, listed: true, tier: "met", dead: false }) as never), all = fatesOf(s, { pages, village: "leaf" }, { spoilers: true }, w);
      for (const [name, f] of Object.entries(all)) {
        expect([arc, name, f.slips.length <= 10]).toEqual([arc, name, true]);
        for (const x of f.slips) expect([arc, name, !x.shut && !!x.arc && !!(x.title || x.becomes || x.learns.length), /undefined|null/.test(JSON.stringify({ ...x, when: 0 }))]).toEqual([arc, name, true, false]);
      }
    }
  });
  test("ranks, techniques and deaths come with the turn that brings them", () => {
    const later = fates(run(at()), { spoilers: true })["Itachi Uchiha"]!.slips;
    expect(later.find((x) => x.grave)).toMatchObject({ becomes: "Killed by Sasuke", course: "ahead" });
    expect(later.flatMap((x) => x.learns)).toEqual(expect.arrayContaining(["Amaterasu", "Susanoo"]));
  });
  test("a line that opens with \"He\" brings the one before it", () => {
    const slips = fates(run(at({ arc: "NS-ARC-05", ch: "176", scene: "Sakura Haruno" })), { spoilers: true })["Sakura Haruno"]!.slips;
    expect(slips.map((x) => x.books).join(" ")).toContain("The Sound Four offer Sasuke Orochimaru's power. He leaves that night");
    for (const x of slips) expect(x.books).not.toMatch(/^(?:He|She|They|It) /);
  });
  test("a death is told where it happens, not where the news arrives", () => {
    const s = run(at({ arc: "NS-ARC-11", ch: "370", scene: "Jiraiya at the shore" })), grave = fates(s, { spoilers: true })["Jiraiya"]!.slips.find((x) => x.grave)!;
    expect(grave.title).toBe("The Tale of Jiraiya the Gallant");
    expect(renderFates(s)).toContain("The books end them at #7211108");
  });
  test("facts are said, not shouted", () => {
    const all = ARCS.flatMap(([t]) => factsOf(t)).map((f) => spoken(f.name));
    expect(all).toEqual(expect.arrayContaining(["the Third dies", "Asuma meets Hidan first", "Naruto and Killer B are kept in the dark", "Gaara is Kazekage and holds the One-Tail", "the Sand is a friend"]));
  });
});

describe("a story of its own", () => {
  const spared = (ledger: string[] = [], rip = "") => run(at({ scene: "Haku, Zabuza Momochi", ch: "30" }), ...[4, 5, 6].map((day) => at({ day, scene: "Haku, Zabuza Momochi", ch: "33", branch: SPARED, rip }, day === 6 ? ledger : [])));
  test("a death that was turned aside", () => {
    const s = spared(), shut = fates(s)["Haku"]!, open = fates(s, { spoilers: true })["Haku"]!;
    expect(shut.slips.map((x) => [x.course, x.hint])).toEqual([["off", "Something that was waiting for them won't come now."], [null, "Something you changed will make this one go differently."]]);
    expect(open.slips[0]).toMatchObject({ course: "off", grave: true, becomes: "Died shielding Zabuza", when: null });
    expect(open.slips[0]!.yours).toContain("Mist Renegades Spared");
    expect(open.slips[1]).toMatchObject({ course: "bent" });
    expect(open.slips[1]!.yours).toMatch(/not in Kabuto's coffins/);
  });
  test("the narrator hears of it, and is asked for a road where the books have none", () => {
    const n = renderFates(spared());
    expect(n).toMatch(/- Haku: The books had them dead by now or soon, at #7101110 .*That doesn't happen here\./);
    expect(n).toContain("Haku (Q-HAKU-01), Zabuza Momochi (Q-ZABUZA-01)");
    const after = renderFates(spared(["Q-HAKU-01: ACTIVE (find a village that will take them both; next: ask Kakashi)"]));
    expect(after).not.toContain("Q-HAKU-01");
    expect(after).toContain("Zabuza Momochi (Q-ZABUZA-01)");
  });
  test("what they want is on their page once the character knows", () => {
    expect(fates(spared(["Q-HAKU-01: ACTIVE (find a village that will take them both)"]))["Haku"]!.aims).toEqual([{ text: "Find a village that will take them both", note: "" }]);
    const away = run(at({ scene: "Haku" }), at({ day: 4 }), at({ day: 5 }, ["Q-HAKU-01: look for Zabuza's sword (a merchant talked)"]));
    expect(fates(away)["Haku"]!.aims).toEqual([]);
    expect(fates(away, { spoilers: true })["Haku"]!.aims).toEqual([{ text: "Look for Zabuza's sword", note: "A merchant talked" }]);
  });
  test("a ripple that is about them, without its words", () => {
    const s = spared([], "RP-03 wave, hunters from the Mist come for Haku, Day 9"), f = (o = {}) => fates(s, o);
    expect(f()["Haku"]!.stirs).toEqual([{ text: "", days: 3 }]);
    expect(f({ spoilers: true })["Haku"]!.stirs).toEqual([{ text: "Hunters from the Mist come for Haku", days: 3 }]);
    expect(f()["Kakashi Hatake"]!.stirs).toEqual([]);
    expect(f({ road: false })["Haku"]!.stirs).toEqual([]);
  });
  test("someone who died too soon leaves a gap", () => {
    const s = run(at({ arc: "NS-ARC-02", ch: "60", scene: "Sasuke Uchiha, Sakura Haruno" }, ["NPC Sasuke Uchiha: with the squad → dead (the forest, Day 3)"]), at({ day: 4, arc: "NS-ARC-02", ch: "61", scene: "Sakura Haruno" }));
    expect(fates(s)["Sasuke Uchiha"]).toMatchObject({ cut: true, slips: [], blank: false });
    expect(fates(s, { spoilers: true })["Sasuke Uchiha"]!.slips.map((x) => x.course)).toEqual(["off", "off", "off"]);
    expect(renderFates(s)).toMatch(/DEAD HERE, WHILE THE BOOKS STILL COUNT ON THEM:\n- Sasuke Uchiha \(Day 3\): #7102106/);
    // On the bridge he dies as written, and nobody is missed.
    const haku = run(at({ ch: "31", scene: "Haku" }, ["NPC Haku: on the bridge → dead (shielding Zabuza)"]), at({ day: 4, ch: "32" }));
    expect(renderFates(haku)).not.toContain("DEAD HERE");
  });
  test("other eras and made-up people have no book to follow", () => {
    const old = (day: number) => at({ day, arc: "NS-HIST", ch: "none", scene: "Hashirama Senju, Kenta Aoba" }), s = run(old(3), old(4), old(5));
    for (const spoilers of [false, true]) for (const n of ["Hashirama Senju", "Kenta Aoba"]) expect(fates(s, { spoilers })[n]).toMatchObject({ slips: [], blank: true, cut: false });
    expect(renderFates(s)).toContain("NO ROAD LEFT IN THE BOOKS: Hashirama Senju (Q-HASHIRAMA-01), Kenta Aoba (Q-KENTA-01)");
    expect(renderFates(run(old(3)))).toBe(""); // someone met once isn't worth a road yet
  });
});

describe("the narrator's note", () => {
  test("is about the people in the scene, stays short, and never names the player's character", () => {
    for (const [arc, , from] of ARCS) {
      const n = renderFates(run(at({ arc, ch: String(from), scene: "Kakashi Hatake, Sasuke Uchiha, Naruto Uzumaki, Sakura Haruno, Tsunade, Jiraiya, Shikamaru Nara" })));
      expect([arc, n.length < 4200, n.includes("Sora"), /undefined|null|NaN/.test(n)]).toEqual([arc, true, false, false]);
      if (n) expect(n.match(/^- /gm)!.length).toBeLessThanOrEqual(5);
    }
    expect(renderFates(run(at({ scene: "Kakashi Hatake at the posts" })))).not.toContain("Naruto Uzumaki:");
  });
  test("leaves to the world's note what that already tells", () => {
    expect(renderFates(run(at({ scene: "Zabuza Momochi", ch: "11" })))).toContain("Next, #7101106 Demon of the Hidden Mist (under way). The books end them at #7101110");
  });
});

describe("on the page", () => {
  const draw = (s: S, person: string, o: Parameters<typeof fatesOf>[2] = {}, ui = {}) => renderBook({ view: buildView(s), known: knownOf(s), book: book(s), fates: fates(s, o), settings: DEFAULT_SETTINGS } as never, { tab: "people", book: "people", person, filter: "", village: "", ...ui } as never, "");
  test("sealed slips have a seal to break, and opened ones say both roads", () => {
    const s = run(at({ ch: "30", scene: "Haku" }), at({ day: 4, ch: "33", scene: "Haku", branch: SPARED })), shut = draw(s, "Haku"), open = draw(s, "Haku", { spoilers: true });
    expect(shut.match(/data-act="seal"/g)).toHaveLength(2);
    expect(shut).toContain("Turned aside");
    expect(shut).not.toMatch(/Kabuto|Died shielding|Fourth Shinobi/);
    expect(open).not.toContain('data-act="seal"');
    for (const words of ["In the books", "Died shielding Zabuza.", "In your story", "Won't happen", "Goes differently now"]) expect(open).toContain(words);
    expect(open).not.toMatch(/undefined|>null|\.\./);
  });
  test("a blank road can be asked about, unless there's a fight on", () => {
    const s = run(at({ scene: "Kenta Aoba by the well" }));
    expect(draw(s, "Kenta Aoba")).toContain("Ask what Kenta wants");
    expect(draw(s, "Kenta Aoba")).toContain("Nobody has written what comes for Kenta.");
  });
  test("the slip just opened is the one that unrolls", () => {
    const s = run(at({ scene: "Zabuza Momochi", ch: "11" })), key = sealAt(s, book(s), "Zabuza Momochi", 1)!, html = draw(s, "Zabuza Momochi", { opened: new Set([key]) }, { seal: { name: "Zabuza Momochi", slip: 1 } });
    expect(html.match(/ fresh"/g)).toHaveLength(1);
    expect(draw(s, "Zabuza Momochi", {}, { seal: { name: "Zabuza Momochi", slip: 1 } })).not.toContain(' fresh"'); // still on its way
  });
});
