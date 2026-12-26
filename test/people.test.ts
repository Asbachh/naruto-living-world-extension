import { describe, expect, test } from "bun:test";
import { renderBook } from "../src/frontend/book";
import { buildView, fold } from "../src/shared/engine";
import { databookOf, ENTRIES, entryOf, isDescribed, namedIn, TIES } from "../src/shared/people";
import { buildSave, RESUME } from "../src/shared/save";
import { knownOf, playerState, renderWorld, worldOf } from "../src/shared/world";
import { DEFAULT_SETTINGS } from "../src/shared/types";
import { msgs, reply, START, type H } from "./fixtures";

interface W extends H { ch?: string; arc?: string; quests?: string; scene?: string; party?: string; home?: string }
const at = (o: W = {}, ledger: string[] = [], prose?: string) => {
  let t = reply(o, ledger, prose).replace("Chapter 4", `Chapter ${o.ch ?? "4"}`).replace("NS-ARC-01", o.arc ?? "NS-ARC-01").replace("LW_CURRENT", `Quests: ${o.quests ?? "none"}\nLW_CURRENT`)
    .replace("Kakashi Hatake, Sakura Haruno at the posts", o.scene ?? "Kakashi Hatake at the posts").replace("Bond / Party: Team 7", `Bond / Party: ${o.party ?? "none"}`);
  if (o.home) t = t.replace("Konoha orphan | Konoha Genin, Team 7 reserve — Allegiance: Konohagakure", `Born in ${o.home} | ${o.home} Genin — Allegiance: ${o.home}`);
  return t;
};
const run = (...t: string[]) => fold(msgs(START, ...t.flatMap((x, i) => (i ? ["go", x] : [x])))).state;
type S = ReturnType<typeof run>;
const book = (s: S, o: { sheets?: boolean; spoilers?: boolean } = {}) => databookOf(s, knownOf(s), o);
const page = (s: S, name: string, o: { sheets?: boolean; spoilers?: boolean } = {}) => book(s, o).pages.find((p) => p.name === name);
const arts = (s: S, name: string, o = {}) => Object.fromEntries((page(s, name, o)?.jutsu ?? []).map((j) => [j.name, j.how]));

describe("the people in the book", () => {
  test("nobody is in it twice, and everybody can be found by name", () => {
    expect(new Set(ENTRIES.map((e) => e.name)).size).toBe(ENTRIES.length);
    for (const e of ENTRIES) expect(entryOf(e.name)).toBe(e);
    expect(entryOf("Naruto")!.name).toBe("Naruto Uzumaki");
    expect(entryOf("Rin Takahashi")).toBeNull();
  });
  test("everybody has a standing and a line, and dates point somewhere", () => {
    const codes = new Set(worldOf(run(at())).events.map((e) => e.code));
    for (const e of ENTRIES) {
      expect([e.name, e.r.length > 0, e.w.length > 0]).toEqual([e.name, true, true]);
      for (const p of [...e.r, ...e.w, ...e.s, ...e.j, ...e.fame, ...e.called, ...e.t]) if (p.from > 99) expect([e.name, p.from, codes.has(String(p.from))]).toEqual([e.name, p.from, true]);
    }
  });
  test("every technique is in the catalogue or described", () => {
    expect(ENTRIES.flatMap((e) => e.j.filter((j) => !isDescribed(j.text)).map((j) => `${e.name}: ${j.text}`))).toEqual([]);
  });
  test("ties name people who are in it", () => {
    expect(TIES.flatMap((t) => [t.a, t.b]).filter((n) => entryOf(n)?.name !== n)).toEqual([]);
  });
  test("a word that isn't a name isn't taken for one", () => {
    const who = (t: string, arc = 1) => namedIn(t, arc).map((e) => e.name);
    expect(who("Pain shoots up your arm. Rin Takahashi sells apples.")).toEqual([]);
    expect(who("Kakashi-sensei nods at Naruto. \"Zabuza,\" says Sakura Haruno.").sort()).toEqual(["Kakashi Hatake", "Naruto Uzumaki", "Sakura Haruno", "Zabuza Momochi"]);
  });
});

describe("what a page says, and when", () => {
  test("standing follows the story", () => {
    const rank = (arc: string, ch: string, name: string) => page(run(at({ arc, ch })), name)?.rank;
    expect(page(run(at()), "Gaara")).toBeUndefined(); // nobody in Konoha has heard of him yet
    expect(rank("NS-ARC-02", "105", "Gaara")).toBe("Genin");
    expect(rank("NS-ARC-08", "250", "Gaara")).toMatch(/Kazekage/);
    expect(rank("NS-ARC-01", "4", "Hiruzen Sarutobi")).toMatch(/Third Hokage/);
    expect(rank("NS-ARC-01", "4", "Tsunade")).not.toMatch(/Hokage/);
    expect(rank("NS-ARC-08", "250", "Tsunade")).toMatch(/Fifth Hokage/);
  });
  test("a death is there once the news is, unless the campaign went another way", () => {
    expect(page(run(at()), "Zabuza Momochi")!.dead).toBe(false);
    expect(page(run(at({ arc: "NS-ARC-08", ch: "250" })), "Hiruzen Sarutobi")!.dead).toBe(true);
    // Still about long after the books bury him.
    const spared = run(at({ arc: "NS-ARC-08", ch: "250", scene: "Zabuza Momochi on the bridge" }), at({ day: 4, arc: "NS-ARC-08", ch: "250" }));
    expect(page(spared, "Zabuza Momochi")!.dead).toBe(false);
  });
  test("the ledger's word on a death goes over the books", () => {
    const fate = (scene: string, state: string) => page(run(at({ scene }, [`NPC Iruka: the Academy → ${state} (the gate, Day 3)`]), at({ day: 4 })), "Iruka Umino")!.dead;
    expect(fate("Iruka Umino at the gate", "DEAD")).toBe(true);
    expect(fate("Iruka Umino at the gate", "nearly killed")).toBe(false);
    expect(fate("Kakashi Hatake at the posts", "DEAD")).toBe(false); // nobody has told them
  });
  test("each village knows its own people", () => {
    const leaf = run(at()), sand = run(at({ home: "Sunagakure", scene: "alone on the wall" }));
    expect(page(leaf, "Shikaku Nara")).toBeDefined();
    expect(page(sand, "Shikaku Nara")).toBeUndefined();
    expect(page(sand, "Hiruzen Sarutobi")).toBeDefined();
    expect(page(leaf, "Shukaku")).toBeUndefined();
  });
  test("secrets, hidden techniques and what comes later take asking", () => {
    const s = run(at()), plain = JSON.stringify(book(s));
    expect(plain).not.toMatch(/Nine-Tails is sealed|Tsukuyomi|on Konoha's orders|One-Tail/);
    expect(book(s).pages.every((p) => !p.secret && !p.later.length && p.jutsu.every((j) => j.how !== "hidden"))).toBe(true);
    expect(page(s, "Naruto Uzumaki", { sheets: true })!.secret).toMatch(/Nine-Tails/);
    expect(arts(s, "Itachi Uchiha", { sheets: true })).toMatchObject({ Tsukuyomi: "hidden" });
    expect(page(s, "Itachi Uchiha", { sheets: true })!.later).toEqual([]);
    const later = page(s, "Itachi Uchiha", { spoilers: true })!.later;
    expect(later.some((l) => /Killed by Sasuke\. Learns Amaterasu and Susanoo/.test(l.text))).toBe(true);
    expect(new Set(later.map((l) => l.arc)).size).toBe(later.length);
  });
  test("other eras get only the people met there", () => {
    const s = run(at({ arc: "NS-HIST", ch: "none", scene: "Hashirama Senju by the river" }));
    expect(book(s).pages.map((p) => p.name)).not.toContain("Naruto Uzumaki");
    expect(page(s, "Hashirama Senju")).toMatchObject({ tier: "here", dead: false });
  });
});

describe("what the character has picked up", () => {
  test("here, met and heard of", () => {
    const s = run(at({ scene: "Sakura Haruno at the posts" }), at({ day: 6 }));
    expect(page(s, "Kakashi Hatake")).toMatchObject({ tier: "here", met: { first: 6, last: 6, times: 1 } });
    expect(page(s, "Sakura Haruno")).toMatchObject({ tier: "met", met: { last: 3, place: "Training Ground 3" } });
    expect(page(s, "Might Guy")).toMatchObject({ tier: "name", met: null });
  });
  test("a squad member elsewhere isn't here, and is when the scene names nobody", () => {
    expect(page(run(at({ party: "Kakashi Hatake, Sakura Haruno" })), "Sakura Haruno")).toMatchObject({ squad: true, tier: "name", met: null });
    expect(page(run(at({ party: "Kakashi Hatake, Sakura Haruno", scene: "rain over the posts" })), "Sakura Haruno")).toMatchObject({ squad: true, tier: "here" });
  });
  test("a technique is seen when its user is there, and heard of when not", () => {
    const s = run(at({ arc: "NS-ARC-02", ch: "40" }, [], "Kakashi lifts his headband, and the Sharingan turns.\n\nThey say Zabuza vanishes with the Hiding in Mist Technique."));
    expect(arts(s, "Kakashi Hatake")).toMatchObject({ Sharingan: "saw" });
    expect(s.people.find((a) => a.name === "Zabuza Momochi")!.arts).toEqual({ "Hiding in Mist Technique": "heard" });
  });
  test("a secret technique shows once it was seen", () => {
    const s = run(at({ scene: "Itachi Uchiha at the inn" }, [], "Itachi says one word. Tsukuyomi."));
    expect(arts(s, "Itachi Uchiha")).toMatchObject({ Tsukuyomi: "saw" });
  });
  test("small things come with time spent together", () => {
    const days = (n: number, ledger: string[] = []) => run(...Array.from({ length: n }, (_, i) => at({ day: 3 + i }, i ? [] : ledger)));
    const small = (s: S) => page(s, "Kakashi Hatake")!.small.length;
    expect([small(days(1)), small(days(4)), small(days(8))]).toEqual([0, 1, 2]);
    expect(small(days(4, ["R [Kakashi]→[Sora]: wary → trusts them (the bell test, Day 3)"]))).toBe(2);
    expect(page(days(1), "Might Guy")!.shy).toBe(false);
    expect(small(run(at(), at({ day: 4 })))).toBe(0);
  });
  test("bonds and last whereabouts come from the ledger", () => {
    const s = run(at({ scene: "Iruka Umino at the gate" }, ["R [Iruka]→[Sora]: fond → proud of them (the test, Day 3)", "NPC Iruka: the Academy → at home (night)"]), at({ day: 4 }));
    expect(page(s, "Iruka Umino")).toMatchObject({ tier: "met", toYou: { state: "proud of them" }, last: { state: "at home" } });
  });
  test("people the campaign made up get a page, without a village nobody gave them", () => {
    const s = run(at({ scene: "Rin Takahashi at her stall" }));
    expect(page(s, "Rin Takahashi")).toMatchObject({ listed: false, tier: "here", rank: "", jutsu: [] });
    expect(book(s).pages.map((p) => p.name)).not.toContain("Sora Takahashi");
    expect(book(s).pages.map((p) => p.name)).not.toContain("Rin Nohara");
  });
  test("a save carries who was met", () => {
    const s = run(at({}, [], "Kakashi lifts his headband. Sharingan."), at({ day: 4 }), at({ day: 5 })), save = buildSave(s)!;
    expect(save).toContain("MET Kakashi Hatake 3-5 x3/3/0: Sharingan");
    const a = fold(msgs(`${RESUME}\n\n${save}`, at({ day: 6 }))).state.people.find((x) => x.name === "Kakashi Hatake")!;
    expect(a).toMatchObject({ first: 3, last: 6, times: 4, arts: { Sharingan: "saw" } });
  });
  test("every page can be drawn, and its links lead to pages", () => {
    const s = run(at({ party: "Kakashi Hatake", scene: "Kakashi Hatake, Rin Takahashi at the posts" }, ["R [Kakashi]→[Sora]: wary → trusts <them> (the bell test, Day 3)"]));
    for (const o of [{}, { sheets: true, spoilers: true }]) {
      const b = book(s, o), names = new Set(b.pages.map((p) => p.name)), msg = { view: buildView(s), book: b, settings: DEFAULT_SETTINGS } as never;
      const draw = (person: string | null, village = "") => renderBook(msg, { person, village, filter: "" } as never, "");
      const links = (html: string) => [...html.matchAll(/data-act="page"[^>]*data-name="([^"]*)"/g)].map((m) => m[1]!);
      expect(links(draw(null)).sort()).toEqual([...names].sort());
      for (const n of names) {
        const html = draw(n);
        expect(html).toContain(`<h3>${n}</h3>`);
        expect(html).not.toMatch(/undefined|\bnull\b|NaN|<them>/);
        expect(links(html).filter((x) => !names.has(x))).toEqual([]);
      }
      expect(links(draw(null, "sand")).length).toBeLessThan(names.size);
      expect(draw("Somebody Else")).toContain("nlw-bk__g"); // back to the list
    }
  });
  test("the window and the AI get no more than before", () => {
    const s = run(at());
    expect(JSON.stringify(buildView(playerState(s)))).not.toContain('"people":[{"name":"Kakashi Hatake","times"');
    expect(renderWorld(s) ?? "").not.toMatch(/databook/i);
  });
});
