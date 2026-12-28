import { describe, expect, test } from "bun:test";
import { asOf, beginsIn, choosePages, meant, sealedIn, tokenToFix, wakes, type Entry, type Said } from "../src/shared/pages";
import { header, reply, START } from "./fixtures";

const CUT = "(Later arcs are left out of this page. None of that has happened yet.)";
/** Pages in the card's own shape. */
const DOSSIER = `# Ren Aoki
## Appearance
- **Part I:** A short coat.
- **Shippūden (Ages 15–17):** A long coat.
- **War Arc:** A flak jacket.
- **Adult / Epilogue (Ages 32+):** Grey hair.
## Arc Evolution
- **Prologue (Land of Waves):** Learned to climb trees.
- **Mid Shippūden (Pain's Assault to Five Kage Summit):** Lost the house.
  - Rebuilt it alone.
- **Fourth Shinobi World War (Reanimation):** Fought an old friend.
## Sealed Knowledge
- **Fourth Shinobi World War:** Doesn't know who is behind the mask.
## Speech Style
- **After the war:** never comes up, even as a joke.
## Quotes
- (Vol. 2, Ch. 10) "One."
- (Vol. 3, Ch. 20) "Two."
- (Vol. 27, Ch. 237) "Three."
- (Vol. 50, Ch. 469) "Four."
- (Vol. 60, Ch. 568) "Five."`;
const POWERS = `## ERA-AVAILABILITY LOCKS
- **Part I:** Rasengan and shadow clones.
- **Pain Arc onward:** Sage Mode.
- **Fourth Shinobi World War, endgame:** Six Paths Sage Mode.
## SIGNATURE TECHNIQUES
- **Rasengan:** A ball of chakra.
- **Toad Sage Mode:** Orange round the eyes.
- **Six Paths Sage Mode:** Flight.
## WEAKNESSES
- Sage Mode runs out.
- Talks too much.`;
const lines = (s: string) => s.split("\n");
const lost = (page: string, arc: number, spoken = "", sealed: string[] = []) => { const now = new Set(lines(asOf(page, arc, spoken, sealed))); return lines(page).filter((l) => !now.has(l)).map((l) => l.trim().replace(/^- (?:\*\*)?/, "").slice(0, 16)); };

describe("which arc a line is about", () => {
  test("the card's ways of naming a stretch of the story", () => {
    const say: Record<string, number | null> = {
      "Part I": 1, "Part I (after the Search for Tsunade)": 4, "Shippūden (pre-war)": 7, "Shippuden": 7, "Timeskip & Shippūden": 7, "Start at NS-ARC-02 to 05 (Chūnin Exams to Sasuke Recovery Mission)": 2,
      "Arc 13–14 (Sage Mastery)": 13, "Shippūden, Pain's Assault": 13, "Mid Shippūden (Pain's Assault to Five Kage Summit)": 13, "Shippūden & Epilogue": 7, "Fourth Shinobi World War (Reanimation)": 15, "War, confrontation": 16,
      "Climax, Final Battle & Epilogue": 17, "Naruto Gaiden (Scarlet Spring)": 20, "Epilogue & Gaiden": 20, "Shippūden, before the war": 7, "Part I, before the finals": 1, "Before the Gaiden": 19, "Pre-war, Island Turtle": 14, "Pre-War Boundary": null, "Before Neji's birth": null, "Adult / Epilogue (Ages 32+)": 20, "Final Battle & Epilogue": 17,
    };
    expect(Object.fromEntries(Object.keys(say).map((k) => [k, beginsIn(k)]))).toEqual(say);
  });
  test("times before the story, and lines that name no time", () => {
    for (const l of ["Kakashi Gaiden", "Third Shinobi World War, Kannabi Bridge", "Warring States", "Pre-series (genin)", "Ancient era, the Ten-Tails war", "First Five Kage Summit", "The night of the attack, sixteen years before Shippūden"]) expect([l, beginsIn(l)]).toEqual([l, 0]);
    // A fight's own climax, somebody else's war, and one that begins with something undated.
    for (const l of ["Great Naruto Bridge Climax (Death)", "Taka Confrontation", "War years", "Recovery & War", "Rasengan", "The White War Mask (Later)"]) expect([l, beginsIn(l)]).toEqual([l, null]);
  });
});

describe("a page as of an arc", () => {
  test("later arcs go with everything under them, and the page says so", () => {
    expect(lost(DOSSIER, 1)).toEqual(["Shippūden (Ages ", "War Arc:** A fla", "Adult / Epilogue", "Mid Shippūden (P", "Rebuilt it alone", "Fourth Shinobi W", '(Vol. 50, Ch. 46', '(Vol. 60, Ch. 56']);
    expect(asOf(DOSSIER, 1, "").endsWith(`\n${CUT}`)).toBe(true);
    expect(lost(DOSSIER, 13)).toEqual(["War Arc:** A fla", "Adult / Epilogue", "Fourth Shinobi W", '(Vol. 50, Ch. 46', '(Vol. 60, Ch. 56']);
    expect(asOf(DOSSIER, 20, "")).toBe(DOSSIER);
  });
  test("what they don't know yet, and how they talk, stay whole", () => {
    expect(asOf(DOSSIER, 1, "")).toContain("Doesn't know who is behind the mask.");
    expect(asOf(DOSSIER, 1, "")).toContain("never comes up, even as a joke");
  });
  test("somebody met before the books bring them in keeps their first stage", () => {
    const sai = "## Arc Evolution\n- **Tenchi Bridge:** Joins the team.\n- **Fourth Shinobi World War:** Draws tigers.";
    expect(lost(sai, 1)).toEqual(["Fourth Shinobi W"]);
  });
  test("great powers wait for their arc, on every page of that person", () => {
    expect(lost(POWERS, 1)).toEqual(["Pain Arc onward:", "Fourth Shinobi W", "Toad Sage Mode:*", "Six Paths Sage M", "Sage Mode runs o"]);
    expect(lost(POWERS, 13)).toEqual(["Fourth Shinobi W", "Six Paths Sage M"]);
    expect(sealedIn(POWERS, 1)).toEqual(["sage mode", "six paths", "six paths sage mode"]);
    expect(lost("## Combat\n- **Sage Mode:** Hits hard.\n- **Fists:** Hits.", 1, "", sealedIn(POWERS, 1))).toEqual(["Sage Mode:** Hit"]);
  });
  test("a power the story already has is not held back", () => {
    expect(lost(POWERS, 1, "Ren sinks into Sage Mode for the first time.")).toEqual(["Fourth Shinobi W", "Six Paths Sage M"]);
  });
  test("after the war is after the Fourth only where the list has been there", () => {
    const old = "## TIMELINE\n- **Third Shinobi World War:** Genin.\n- **After the war:** Captain.", late = "## TIMELINE\n- **Fourth Shinobi World War:** Sealed.\n- **After the war:** Free.";
    expect(lost(old, 1)).toEqual([]);
    expect(lost(`## TIMELINE\n- **Part I:** Hidden.\n${lines(late).slice(1).join("\n")}`, 1)).toEqual(["Fourth Shinobi W", "After the war:**"]);
  });
});

/* ---------- the choice ---------- */

let n = 0;
const entry = (comment: string, key: string | string[], o: Partial<Entry> = {}): Entry => ({
  id: `e${++n}`, comment, content: `${comment} page`, disabled: false, constant: false, key: [key].flat(), keysecondary: [], selective: false, selective_logic: 2, use_regex: true, case_sensitive: false,
  use_probability: false, probability: 100, cooldown: 0, delay_until_recursion: false, scan_depth: 4, ...o,
});
const talk = (...t: string[]): Said[] => t.map((content, i) => ({ content, is_user: i % 2 === 0 }));
const scene = (who: string, token = "NS-ARC-01") => reply({}, [], "Rain.").replace("Kakashi Hatake, Sakura Haruno at the posts", who).replace("Bond / Party: Team 7", "Bond / Party: none").replace("Kakashi's test", "the test").replace("LW_CURRENT: NS-ARC-01", token && `LW_CURRENT: ${token}`);
const NARUTO = entry("[DOSSIER S] Naruto Uzumaki", "Naruto", { content: DOSSIER }), NPOW = entry("[CONDITIONAL ABILITY LAYER] Naruto Uzumaki — Mechanics", "Naruto", { content: POWERS });
const TAZUNA = entry("[DOSSIER A] Tazuna", "Tazuna"), ARC = entry("[ARC 1] Land of Waves", "LW_CURRENT[^\\n]*NS-ARC-01\\b", { scan_depth: 2 }), PLACE = entry("[LOCATION T2] Waves", "Training Ground"), RULES = entry("[CONTROLLER] Rules", "x", { constant: true });
const BOOK = [NARUTO, NPOW, TAZUNA, ARC, PLACE, RULES];
const ids = (...e: Entry[]) => e.map((x) => x.id);
/** Somebody with a set of pages for Part I and one for the rest, the way the card keys them. */
const token = (arc: string) => `^(?:(?!LW_CURRENT[ \\t]*:[ \\t*_\`]*NS-)[\\s\\S])*LW_CURRENT[ \\t]*:[ \\t*_\`]*NS-ARC-${arc}\\b`, EARLY = token("0[1-5]");
const two = (comment: string, key: string) => [entry(`${comment} — Part I`, key, { selective: true, keysecondary: [EARLY], scan_depth: 3 }), entry(comment, key, { selective: true, selective_logic: 1, keysecondary: [EARLY], scan_depth: 3 })];
const SETS = [...two("[DOSSIER S] Naruto Uzumaki", "Naruto"), ...two("[TEAM] Cell Nine", "Cell Nine"), ...["01", "02", "07"].map((a) => entry(`[ARC EVOLUTION] Naruto Uzumaki — NS-ARC-${a}`, "Naruto", { selective: true, keysecondary: [token(a)], scan_depth: 3 })), ...["01", "02", "07"].map((a) => entry(`[ARC ${a}]`, token(a), { scan_depth: 2 }))];
/** What the AI ends up with. */
const sent = (book: Entry[], said: Said[]) => {
  const c = choosePages(book, said), texts = said.map((m) => m.content);
  return book.filter((e) => (c?.forced.includes(e.id) || wakes(e, texts.slice(-e.scan_depth!))) && !c?.disabled.includes(e.id)).map((e) => e.comment);
};

describe("the choice", () => {
  test("nothing to do in chats without the card, and none when every page is fine", () => {
    expect(choosePages(BOOK, talk("hi", "Naruto waves."))).toBeNull();
    expect(choosePages(BOOK, [])).toBeNull();
    expect(choosePages(BOOK, talk("hello", scene("Tazuna"), "go"))).toBeNull();
  });
  test("people who left are out at once, unless they are named again", () => {
    const left = [START, scene("Naruto Uzumaki"), "I go in.", scene("Tazuna")];
    const c = choosePages(BOOK, talk(...left, "I sit down."))!;
    expect(c.disabled).toEqual(ids(NARUTO, NPOW));
    expect(c.forced).toEqual([]);
    expect(c.spared).toBe(DOSSIER.length + POWERS.length);
    expect(choosePages(BOOK, talk(...left, "I call Naruto over."))!.disabled).toEqual([]);
    // Places, the arc and the rules are none of its business.
    expect(choosePages([PLACE, ARC, RULES], talk(...left, "ok"))).toBeNull();
  });
  test("people's pages are cut to the arc, by the header's own arc", () => {
    const at = (t: string, chapter: string) => choosePages(BOOK, talk("hello", scene("Naruto Uzumaki", t).replace("Chapter 4", `Chapter ${chapter}`), "go"));
    const early = at("NS-ARC-01", "4")!;
    expect(early.mutated.map((m) => m.id)).toEqual(ids(NARUTO, NPOW));
    expect(early.mutated[0]!.content).not.toContain("flak jacket");
    expect(early.spared).toBe(DOSSIER.length + POWERS.length - early.mutated.reduce((a, m) => a + m.content.length, 0));
    expect(at("NS-ARC-17", "570")!.mutated[0]!.content).toContain("flak jacket");
    // Off the books' road there is no arc to cut to.
    expect(at("NS-HIST-2", "4")).toBeNull();
    expect(at("NS-SANDBOX", "none")).toBeNull();
    expect(at("NS-SANDBOX", "4")!.mutated).toEqual(early.mutated);
  });
  test("a token the card can't read brings the arc's page back, and the AI is told the right one", () => {
    for (const bad of ["NS-ARC-1", "ARC 1", "Land of Waves", ""]) {
      const said = talk("hello", scene("Tazuna", bad), "go");
      expect([bad, choosePages(BOOK, said)?.forced]).toEqual([bad, ids(ARC)]);
      expect([bad, tokenToFix(said)]).toEqual([bad, "NS-ARC-01"]);
    }
    expect(tokenToFix(talk(START, scene("Tazuna"), "go"))).toBe("");
  });
  test("after a broken token people have the same pages as after a good one", () => {
    const at = (line: string, chapter = "60", then: string[] = ["go"]) => sent(SETS, talk("hello", scene("Naruto Uzumaki").replace("LW_CURRENT: NS-ARC-01", line).replace("Chapter 4", `Chapter ${chapter}`).replace("Rain.", "Cell Nine waits."), ...then));
    const exams = ["[DOSSIER S] Naruto Uzumaki — Part I", "[TEAM] Cell Nine — Part I", "[ARC EVOLUTION] Naruto Uzumaki — NS-ARC-02", "[ARC 02]"], rescue = ["[DOSSIER S] Naruto Uzumaki", "[TEAM] Cell Nine", "[ARC EVOLUTION] Naruto Uzumaki — NS-ARC-07", "[ARC 07]"];
    expect([at("LW_CURRENT: NS-ARC-02"), at("LW_CURRENT: NS-ARC-07", "246")]).toEqual([exams, rescue]);
    for (const bad of ["LW_CURRENT: ARC 2", "LW_CURRENT: NS-ARC-2", "LW_CURRENT: [NS-ARC-02]", "LW_CURRENT — NS-ARC-02", "LW_CURRENT: Chūnin Exams", "**LW_CURRENT:** ARC 2", "**LW_CURRENT:** NS-ARC-02", ""]) expect([bad, at(bad)]).toEqual([bad, exams]);
    for (const bad of ["LW_CURRENT: ARC 7", "LW_CURRENT: Kazekage Rescue", ""]) expect([bad, at(bad, "246")]).toEqual([bad, rescue]);
    // However the reply is spaced, and whatever stands before the header.
    const odd = `Some   words first.\n\n${scene("Naruto Uzumaki", "ARC 2").replace("Chapter 4", "Chapter 60").replace("Rain.", "Cell Nine   waits.")}`;
    expect([odd, odd.replaceAll("\n", "\r\n")].map((r) => sent(SETS, talk("hello", r, "go")))).toEqual([exams, exams]);
    // And when the next reply has no header at all. The team isn't named again, so it stays home.
    expect(at("LW_CURRENT: ARC 2", "60", ["go", "Rain.", "and?"])).toEqual(at("LW_CURRENT: NS-ARC-02", "60", ["go", "Rain.", "and?"]));
  });
  test("a broken token only stands for its own reply", () => {
    const bad = (who: string) => scene(who, "ARC 1");
    // The new arc's first header is the broken one: the old arc's pages go.
    expect(sent(SETS, talk("hello", scene("Naruto Uzumaki", "NS-ARC-02"), "go", scene("Naruto Uzumaki", "ARC 7").replace("Chapter 4", "Chapter 246"), "go"))).toEqual(["[DOSSIER S] Naruto Uzumaki", "[ARC EVOLUTION] Naruto Uzumaki — NS-ARC-07", "[ARC 07]"]);
    // Two in a row, and somebody who left in between.
    expect(sent(SETS, talk("hello", bad("Naruto Uzumaki"), "go", bad("Naruto Uzumaki"), "go"))).toEqual(["[DOSSIER S] Naruto Uzumaki — Part I", "[ARC EVOLUTION] Naruto Uzumaki — NS-ARC-01", "[ARC 01]"]);
    expect(sent(SETS, talk("hello", bad("Naruto Uzumaki"), "go", bad("Tazuna"), "go"))).toEqual(["[ARC 01]"]);
  });
  test("the AI is told whenever the card couldn't read the line", () => {
    const line = (l: string) => tokenToFix(talk("hello", scene("Tazuna").replace("LW_CURRENT: NS-ARC-01", l), "go"));
    expect(["LW_CURRENT: [NS-ARC-01]", "LW_CURRENT — NS-ARC-01", "LW_CURRENT: NS-ARC-01", "LW_CURRENT: `NS-ARC-01`", "**LW_CURRENT:** NS-ARC-01"].map(line)).toEqual(["NS-ARC-01", "NS-ARC-01", "", "", ""]);
  });
  test("a reply without a header keeps the last one's pages, however long it goes on", () => {
    const said = [START, scene("Naruto Uzumaki"), "go", "Rain."];
    expect(choosePages(BOOK, talk(...said, "and?"))!.forced).toEqual(ids(ARC));
    const later = choosePages(BOOK, talk(...said, "and?", "More rain.", "and?"))!;
    expect(later.forced).toEqual(ids(NARUTO, NPOW, ARC, PLACE));
    expect(later.disabled).toEqual([]);
    expect(later.mutated.map((m) => m.id)).toEqual(ids(NARUTO, NPOW));
    // A question out of character needs no story pages.
    expect(choosePages(BOOK, talk(...said, "(OOC: which model is this?)"))!.forced).toEqual([]);
  });
  test("pages with a rule of their own are never forced", () => {
    const shy = [{ delay_until_recursion: true }, { cooldown: 3 }, { use_probability: true, probability: 14 }, { disabled: true }].map((o) => entry("[SIDE] x", "NS-ARC-01", { scan_depth: 2, ...o }));
    expect(choosePages(shy, talk(START, scene("Tazuna", "NS-ARC-1"), "go"))).toBeNull();
  });
  test("what the host hides from trigger words is hidden here too", () => {
    const iruka = entry("[DOSSIER A] Iruka", "Iruka");
    expect(header()).toContain("Iruka promised ramen");
    expect(choosePages([iruka], talk(START, "Iruka waves.", "go", scene("Tazuna"), "ok"))!.disabled).toEqual([iruka.id]);
  });
  test("trigger words follow the host's rules", () => {
    const on = (o: Partial<Entry>, text: string) => wakes(entry("x", "sun", { selective: true, keysecondary: ["moon", "star"], ...o }), [text]);
    expect([0, 1, 2, 3].map((selective_logic) => ["sun", "sun moon", "SUN moon star", "moon star"].map((t) => on({ selective_logic }, t)))).toEqual([
      [false, false, true, false], [true, false, false, false], [false, true, true, false], [true, true, false, false],
    ]);
    expect(on({ selective: false, case_sensitive: true }, "SUN")).toBe(false);
    expect(on({ selective: false, use_regex: false, key: ["s.n"] }, "sun")).toBe(false);
    expect(on({ selective: false, key: ["(broken"] }, "anything")).toBe(true); // it can't tell, so it leaves the page alone
  });
  test("what a token meant", () => {
    expect(meant("NS-ARC-1", "", "")).toBe("NS-ARC-01");
    expect(meant("ns arc 16", "", "")).toBe("NS-ARC-16");
    expect(meant("HIST 2", "", "")).toBe("NS-HIST-2");
    expect(meant("", "Chapter 320", "")).toBe("NS-ARC-09");
    expect(meant("", "Chapter 320", "NS-SANDBOX")).toBe("NS-SANDBOX"); // a campaign off the road stays off it
    expect(meant("", "", "NS-ARC-05")).toBe("NS-ARC-05");
    // Kakashi Gaiden stands between Parts I and II, beside the main road.
    expect(["238", "239", "Chapters 240–242", "244", "245"].map((c) => meant("", c, "NS-ARC-05"))).toEqual(["NS-ARC-05", "NS-ARC-06", "NS-ARC-06", "NS-ARC-06", "NS-ARC-07"]);
    expect([meant("", "Chapter 240", ""), meant("", "Chapter 240", "NS-ARC-06"), meant("", "Chapter 240", "NS-SANDBOX"), meant("", "Chapter 700+1", "")]).toEqual(["NS-ARC-06", "NS-ARC-06", "NS-SANDBOX", "NS-ARC-20"]);
    expect(meant("", "", "")).toBe("");
  });
});

/** `NARUTO_CARD=<path to the card> bun test test/pages.test.ts` holds the rules against every page of the real one. */
const card = process.env.NARUTO_CARD;
describe.skipIf(!card)("every page of the card", () => {
  const load = async () => ((await Bun.file(card!).json()).data.character_book.entries as Array<{ comment: string; content: string }>).filter((e) => /^\[(?:DOSSIER [A-Z]|CONDITIONAL ABILITY LAYER|DEEP RECORD|CANON PROGRESSION PATH)\]/.test(e.comment));
  test("only whole lines go, headings keep something under them, and nothing comes back later", async () => {
    const pages = await load(), sections = (s: string) => s.split(/^(?=#+ )/m);
    expect(pages.length).toBeGreaterThan(300);
    for (const { comment, content } of pages) {
      let before = new Set<string>();
      for (let arc = 1; arc <= 20; arc++) {
        const now = asOf(content, arc, ""), own = new Set(lines(content)), left = lines(now).filter((l) => l !== CUT);
        expect([comment, arc, left.filter((l) => l.trim() && !own.has(l))]).toEqual([comment, arc, []]);
        expect([comment, arc, [...before].filter((l) => !left.includes(l))]).toEqual([comment, arc, []]);
        const was = sections(content), bare = sections(now).filter((s) => !lines(s).slice(1).some((l) => l.trim() && l !== CUT)).map((s) => lines(s)[0]!), always = was.filter((s) => !lines(s).slice(1).some((l) => l.trim())).map((s) => lines(s)[0]!);
        expect([comment, arc, bare.filter((h) => h.startsWith("#") && !always.includes(h))]).toEqual([comment, arc, []]);
        before = new Set(left);
      }
      expect([comment, asOf(content, 20, "") === content]).toEqual([comment, true]);
    }
  }, 60_000);
});
