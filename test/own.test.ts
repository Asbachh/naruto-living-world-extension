import { describe, expect, test } from "bun:test";
import { CRAFTS, cleanCraft, craftLook, craftSay, fitOf, renderOwn, type Bearer, type Craft } from "../src/shared/crafts";
import { autoWords } from "../src/shared/describe";
import { fold } from "../src/shared/engine";
import { AURAS, cleanLook, type EyeLook, FORMS, kindOf, locksOf, noRoom, PATTERNS, type PowerLook, PUPILS, tidyEye, tomoeFor } from "../src/shared/looks";
import { EYES, type LookEdit, lookForm, setField } from "../src/frontend/lookform";
import { parseHeader } from "../src/shared/parse";
import { cleanSketch, MAX_STROKES, sketchWords, STAMPS, thin, type Stroke } from "../src/shared/sketch";
import { craftForm, EXAMPLES, fitDraft, setCraft, toggleNature, addSeal, type CraftEdit } from "../src/frontend/maker";
import { auraStyle, irisUnder, renderCraft, renderPowers, renderTech } from "../src/frontend/powers";
import { modeArt, modeOf, sceneArt, sceneOf } from "../src/frontend/scenes";
import { overlay, strokesSvg } from "../src/frontend/sketch";
import { powersOf } from "../src/shared/powers";
import { header, msgs, reply, START } from "./fixtures";

const stamp = (x: Partial<Stroke> = {}): Stroke => ({ k: "stamp", s: "petal", p: [500, 280, 500, 160], c: "#58b4f5", ...x });

describe("drawings", () => {
  test("only safe, known strokes are kept", () => {
    expect(cleanSketch({ s: [{ k: "line", p: [1.4, 2, 3000, -5000], c: "#FF0000", w: 9999 }, { k: "line", p: [1, "2"], c: "#ff0000" }, { k: "line", p: [1, 2, 3], c: "#ff0000" }, { k: "fill", p: [1, 2, 3, 4], c: `red"/><script>` }, { k: "stamp", s: "skull", p: [1, 2, 3, 4], c: "#ff0000" }, { k: "script" }, null] }))
      .toEqual({ s: [{ k: "line", p: [1, 2, 2000, -1000], c: "#ff0000", w: 300 }] });
    for (const img of ["https://example.com/a.png", "data:image/svg+xml;base64,AAAA", `data:image/png;base64,AAAA" onload="x`, `data:image/png;base64,${"A".repeat(100_000)}`]) expect(cleanSketch({ img })).toBeNull();
    expect(cleanSketch({ img: "data:image/webp;base64,AAAA", tones: ["#112233", "blue"] })).toEqual({ img: "data:image/webp;base64,AAAA", tones: ["#112233"] });
    expect(cleanSketch({ s: Array.from({ length: 900 }, () => stamp()) })!.s).toHaveLength(MAX_STROKES);
    for (const x of [null, 5, "x", {}, { s: [] }, { bg: "red" }]) expect(cleanSketch(x)).toBeNull();
  });
  test("a drawing is put into words by what it shows", () => {
    expect(sketchWords({ s: [stamp({ n: 3, a: [500, 500], g: true })] }, "iris")).toBe("three glowing blue petals round the pupil");
    expect(sketchWords({ bg: "#0a0405", s: [stamp({ s: "moon", c: "#d3141a" })] }, "sheet", 529)).toMatch(/^a red crescent .+ on a black background$/);
    // What was rubbed out again isn't told.
    expect(sketchWords({ s: [stamp(), { k: "rub", p: [500, 100, 500, 460], w: 300 }] }, "iris")).toBe("");
    for (const s of Object.keys(STAMPS)) expect(sketchWords({ s: [stamp({ s: s as Stroke["s"] })] })).not.toMatch(/undefined|NaN/);
  });
  test("a scribble gets shorter and keeps its ends", () => {
    const pts = Array.from({ length: 200 }, (_, i) => [i * 5, 500 + Math.sin(i / 30) * 100] as const), short = thin(pts, 2);
    expect(short.length).toBeLessThan(40);
    expect([short[0], short.at(-1)]).toEqual([pts[0], pts.at(-1)]);
  });
  test("strokes draw with every copy, and the rubber takes off only what came before it", () => {
    const svg = strokesSvg([stamp({ n: 5, a: [500, 500], m: true }), { k: "rub", p: [1, 1, 9, 9], w: 20 }, stamp({ c: "#ffffff" })], "t");
    expect(svg.match(/<path/g)!.length).toBe(5 * 2 + 1 + 1);
    expect(svg.indexOf("#ffffff")).toBeGreaterThan(svg.lastIndexOf("</mask>"));
    expect(svg.slice(svg.lastIndexOf("</g>") - 400)).toContain("#ffffff");
    expect(svg).not.toMatch(/undefined|NaN/);
  });
  test("a sheet of its own colour takes the picture's place; without one it lies on top", () => {
    const art = `<svg viewBox="0 0 340 180" class="nlw-art"><circle/></svg>`;
    expect(overlay(art, { s: [stamp()] }, "o")).toMatch(/<circle\/>.*nlw-own/);
    expect(overlay(art, { bg: "#112233", s: [stamp()] }, "o")).not.toContain("<circle/>");
    expect(overlay(art, undefined, "o")).toBe(art);
  });
});

describe("designs", () => {
  test("every kind keeps its own fields, a drawing and the player's words", () => {
    const raw = { hide: "#112233", glow: "#112233", form: "wave", aura: "wings", hue: "#2769d0", mark: "star", both: { iris: "#2769d0", art: { s: [stamp()] } }, art: { s: [stamp()] }, words: "  Cold\n fire. ", junk: 1 };
    for (const [key, own] of [["eyes:x", ["both"]], ["sage:any", ["both"]], ["beast:9", ["hide"]], ["cloak:9", ["hide"]], ["gates:any", ["glow"]], ["mode:x", ["aura", "hue"]], ["jutsu:x", ["form", "hue"]], ["blood:x", ["form", "hue"]], ["seal:any", ["mark", "glow"]]] as const) {
      const look = cleanLook(key, raw)!;
      expect(Object.keys(look).sort()).toEqual([...own, "art", "words"].sort());
      expect(look.words).toBe("Cold fire.");
    }
    expect([kindOf("eyes:"), kindOf("rogue:1"), cleanLook("rogue:1", raw), cleanLook("jutsu:x", { words: "  " })]).toEqual([null, null, null, null]);
  });
  test("a design describes itself", () => {
    const say = (key: string, look: PowerLook) => autoWords(key, look);
    expect(say("jutsu:x", { form: "storm", hue: "#7a3fc0" })).toBe("A violet whirling storm.");
    expect(say("mode:x", { aura: "wings", hue: "#2769d0", core: "#ffffff" })).toMatch(/^A blue pair of great wings round the body, white at the heart of it\.$/);
    expect(say("gates:any", { glow: "#2f9a4c", steam: "#d3141a" })).toBe("Chakra blazes green off the body, the steam is red.");
    expect(say("eyes:sharingan", { both: { iris: "#2769d0", pupil: "slit" } })).toBe("Both eyes: a blue iris and a slit pupil.");
    expect(say("beast:9", {})).toBe("");
  });
  test("every predefined picture is its own, and any name finds one", () => {
    const all = [...FORMS.map((form) => sceneArt({ form, hue: "#d3141a" }, "s")), ...AURAS.map((aura) => modeArt({ aura, hue: "#d3141a" }, null, "s"))];
    for (const svg of all) expect(svg).not.toMatch(/undefined|NaN|\[object/);
    expect(new Set(all).size).toBe(FORMS.length + AURAS.length);
    expect(sceneOf("Water Release: Water Dragon Bullet", "Water Release")).toEqual({ form: "dragon", hue: "#2b7fd6" });
    expect(sceneOf("Glass Release", "Fire+Lightning").form).toBe("spikes");
    expect(FORMS).toContain(sceneOf("Kuzunoha", "", "").form);
    expect(modeOf("Lightning Release Chakra Mode").aura).toBe("bolts");
  });
  test("modes, gates and jutsu take a design, a drawing and a note", () => {
    const h = parseHeader(header({ tags: "[Lightning Release Chakra Mode active]", ck: "92/120 · Gates 6/8" }))!;
    expect(powersOf(h)).toMatchObject({ gates: 6, modes: ["Lightning Release Chakra Mode"] });
    const looks = { "gates:any": { glow: "#2769d0", art: { s: [stamp({ c: "#ff00ff" })] } }, "mode:Lightning Release Chakra Mode": { hue: "#d3141a", words: `Red <b>lightning</b>` } };
    const html = renderPowers(h, "", looks);
    expect(html).toContain("#ff00ff");
    expect(html).toContain("Red &lt;b&gt;lightning");
    expect(auraStyle(h, looks)).toBe(` style="--glow:#2769d0"`);
    for (const key of ["gates:any", "mode:Lightning Release Chakra Mode"]) {
      const form = renderPowers(h, "", looks, { key, draft: {}, side: "both", more: false }, true);
      expect(form).toContain(`data-key="${key}"`);
      expect(form).toContain('data-act="look.draw"');
    }
    // The cloak has a design of its own, and the body figure glows in it.
    const cloaked = parseHeader(header({ tags: "[Version 1 cloak, 3 tails]", ck: "92/120 · Tailed Beast 61000/90000" }).replace("Konoha orphan", "Nine-Tails jinchūriki"))!, cloak = `cloak:${powersOf(cloaked).beast!.name || 9}`;
    const glow = (looks: Record<string, PowerLook>) => auraStyle(cloaked, looks), pink = glow({ "beast:9": { hide: "#d44a8a" } }), blue = glow({ "beast:9": { hide: "#2769d0" } });
    expect([pink, blue].every((x) => /--own:#[0-9a-f]{6}/.test(x)) && pink !== blue).toBe(true);
    expect(glow({ "beast:9": { hide: "#d44a8a" }, [cloak]: { hide: "#2769d0" } })).toBe(blue);
    expect(renderPowers(cloaked, "", {}, { key: cloak, draft: {}, side: "both", more: false }, true)).toContain('data-form="look"');
    const t = renderTech({ key: "jutsu:gale palm", name: "Gale Palm", nature: "Wind Release" }, h, { "jutsu:gale palm": { form: "wall" } }, null);
    expect(t).toContain("A rising wall.");
    // The drawn eye is left out of the sheet it is drawn on.
    const eyes = parseHeader(header().replace("| Wind · Fire", "| Wind · Fire | Sharingan 2 tomoe"))!, draft = { both: { art: { s: [stamp({ c: "#ff00ff" })] } } };
    expect(renderPowers(eyes, "", { "eyes:sharingan": draft })).toContain("#ff00ff");
    expect(irisUnder(powersOf(eyes), "", { key: "eyes:sharingan", draft, side: "both", more: false })).not.toContain("#ff00ff");
  });
});

describe("eyes stay tidy", () => {
  const VALUES = { pattern: PATTERNS, points: [2, 3, 4, 5, 6, 7, 8], tomoe: [0, 1, 2, 3, 6], rings: [0, 1, 2, 3, 4], pupil: PUPILS } as const;
  const shaped = (base: readonly string[], l: EyeLook) => (l.pupil ? ["slit", "bar", "cross"].includes(l.pupil) : base.some((b) => ["toad", "snake", "sixpaths"].includes(b)));
  test("a choice on offer always holds, and nothing on offer clutters the iris", () => {
    let seed = 3, picks = 0;
    const roll = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    const eyes: Array<[readonly string[], EyeLook]> = [...EYES.map(([, e]) => [e.mix!, e] as [readonly string[], EyeLook]), [["own"], {}], [["tomoe"], {}], [["sharingan"], {}], [["eternal"], {}]];
    for (let i = 0; i < 6000; i++) {
      const [base, first] = eyes[i % eyes.length]!;
      let l = structuredClone(first);
      for (let k = 0; k < 6; k++) {
        const f = (Object.keys(VALUES) as Array<keyof typeof VALUES>)[roll(5)]!, all: readonly (string | number)[] = f === "tomoe" ? tomoeFor(base) : VALUES[f], v = all[roll(all.length)]!;
        if (locksOf(base, l)[f] || noRoom(base, l, f, String(v))) continue;
        l = tidyEye(base, { ...l, [f]: v }); picks++;
        expect([base.join(), f, l[f]]).toEqual([base.join(), f, v as never]);
        const drawn = !!l.pattern && l.pattern !== "none";
        if (drawn && shaped(base, l)) expect(["crescents", "trident"]).not.toContain(l.pattern);
        if (drawn && shaped(base, l) && l.pattern === "petals") expect(l.points ?? 3).toBeLessThanOrEqual(4);
        if (base[0] !== "rinnegan" && (l.rings ?? 0) > 1) expect(l.tomoe ?? (/sharingan|tomoe/.test(base.join()) ? 3 : 0)).toBe(0);
      }
    }
    expect(picks).toBeGreaterThan(10_000);
  });
  test("whatever is stored comes out without the parts that clash", () => {
    const tidy = (base: string[], l: EyeLook) => tidyEye(base, l);
    expect(tidy(["mangekyo"], { pattern: "crescents", points: 8, pupil: "slit" })).toEqual({ pattern: "crescents", points: 4 });
    expect(tidy(["mangekyo"], { pattern: "petals", points: 6, pupil: "slit" })).toEqual({ pattern: "petals", points: 4, pupil: "slit" });
    expect(tidy(["toad"], { pattern: "trident", points: 3 })).toEqual({});
    expect(tidy(["toad"], { pattern: "trident", pupil: "round" })).toEqual({ pattern: "trident", pupil: "round" });
    expect(tidy(["byakugan"], { pupil: "cross", iris: "#2769d0" })).toEqual({ iris: "#2769d0" });
    expect(tidy(["mangekyo"], { pupil: "slit" })).toEqual({});
    expect(tidy(["sharingan"], { rings: 4 })).toEqual({});
    expect(tidy(["sharingan"], { rings: 4, tomoe: 0 })).toEqual({ rings: 4, tomoe: 0 });
    expect(tidy(["rinnegan"], { rings: 4, tomoe: 3, pupil: "slit", white: "#ffffff" })).toEqual({ rings: 4, tomoe: 3, pupil: "slit" });
  });
  const h = parseHeader(header().replace("| Wind · Fire", "| Wind · Fire | Sharingan 3 tomoe"))!;
  const form = (draft: PowerLook, side: LookEdit["side"] = "both") => renderPowers(h, "", {}, { key: "eyes:sharingan", draft, side, more: true });
  test("the form says why a choice is closed", () => {
    expect(form({})).toContain('<option value="2" disabled>2 (tomoe are in the way)</option>');
    expect(form({ both: { mix: ["byakugan"] } })).toMatch(/data-value="slit"[^>]* disabled>[^]*Part of the Byakugan\.<\/p>/);
    expect(form({ both: { mix: ["mangekyo"], pattern: "crescents" } })).toContain("This pattern leaves no room for a slit, bar or cross.");
    expect(form({ both: { mix: ["rinnegan"] } })).toContain("White of the eye<small>Covered by the rings</small>");
  });
  test("a drawing that covers the iris closes what lies under it, and keeps it for later", () => {
    const under: EyeLook = { mix: ["mangekyo"], pattern: "star", points: 5, skin: "#b8470f" }, art = { bg: "#112233", s: [stamp()] };
    const html = form({ both: { ...under, art } });
    expect(html.match(/<button[^>]*data-act="look.eye"[^>]*>/g)!.every((b) => b.includes(" disabled"))).toBe(true);
    expect(html.match(/Under your drawing/g)).toHaveLength(5);
    expect(html).toMatch(/<input type="color" data-look="skin"[^>]*value="#b8470f">/);
    const e: LookEdit = { key: "eyes:sharingan", draft: { both: { ...under, art } }, side: "both", more: true };
    setField(e, "skin", "#4d2766", ["mangekyo"]);
    expect(e.draft.both).toEqual({ ...under, art, skin: "#4d2766" });
    expect(autoWords("eyes:x", { both: { ...under, art } })).not.toMatch(/star|Mangekyō/);
    expect(form({ both: { ...under, art: { s: [stamp()] } } })).not.toContain("Under your drawing");
  });
  test("lines in the colour of the iris are drawn so they can be seen", () => {
    const blind = renderPowers(h, "", { "eyes:sharingan": { both: { ink: "#d0181a" } } }), clear = renderPowers(h, "", { "eyes:sharingan": { both: { ink: "#ffffff" } } });
    expect(blind).not.toContain("#d0181a");
    expect(clear).toContain('fill="#ffffff"');
    expect(form({ both: { ink: "#d0181a" } })).toContain(" data-lost");
    expect(form({ both: { ink: "#ffffff" } })).not.toContain(" data-lost");
  });
  test("a drawing alone opens a third eye", () => {
    const draft = { brow: { art: { s: [stamp({ c: "#ff00ff" })] } } };
    expect(renderPowers(h, "", { "eyes:sharingan": draft })).toMatch(/id="nlw-brow"[^]*#ff00ff/);
    expect(autoWords("eyes:sharingan", draft)).toMatch(/^A third eye on the brow: /);
    expect(lookForm({ key: "eyes:sharingan", draft, side: "brow", more: false }, { shades: {} })).not.toContain("undefined\"");
  });
});

describe("powers of the player's own", () => {
  const h = parseHeader(header({ ck: "92/120" }))!; // Wind and Fire at Adept, Genin
  const state = fold(msgs(START, reply())).state;
  const bearer = (x: Partial<Bearer> = {}): Bearer => ({ header: h, jutsu: state.jutsu, records: [], crafts: [], ...x });
  const craft = (x: object): Craft => cleanCraft({ id: "c", kind: "jutsu", name: "Ash Veil", natures: ["Fire"], rank: "C", does: "Fills the air with hot ash.", weak: "Wind blows it away.", ...x })!;
  const fit = (x: object, b?: Partial<Bearer>) => fitOf(craft(x), bearer(b));
  const says = (x: object, b?: Partial<Bearer>) => fit(x, b).checks.filter((c) => c.is !== "ok").map((c) => c.text).join(" ");
  const adept = (style: string, rank: string) => ({ header: { ...h, styles: h.styles.map((s) => (s.name === style ? { ...s, rank: rank as typeof s.rank } : s)) } });

  test("a craft is cleaned field by field", () => {
    expect(cleanCraft({ kind: "jutsu", name: "  Ash | Veil Technique ", rank: "Z", natures: ["Fire Release", "Water"], tails: 4, seals: "Tiger", x: 1 })).toEqual({ id: "", kind: "jutsu", name: "Ash Veil", natures: ["Fire"], from: "trained", rank: "C", reach: "one", seals: "Tiger" });
    for (const x of [null, {}, { kind: "god", name: "Aa" }, { kind: "eyes", name: "!" }]) expect(cleanCraft(x)).toBeNull();
  });
  test("every example fits this world", () => {
    for (const x of EXAMPLES) expect([x.name, fitOf(craft({ ...x }), bearer()).is]).not.toEqual([x.name, "no"]);
    expect(new Set(EXAMPLES.map((x) => x.kind)).size).toBe(CRAFTS.length);
  });
  test("what the card refuses to everybody is refused here", () => {
    for (const does of ["Brings the dead back to life.", "Stops time for a breath.", "Steals the enemy's soul.", "Copies any kekkei genkai it sees.", "Gives unlimited chakra.", "An attack nobody can block.", "Kills anyone it touches.", "Lets the user cast all jutsu.", "Costs nothing."]) expect([does, fit({ does }).is]).toEqual([does, "no"]);
    // The same words about its limits are fine.
    for (const does of ["Heals wounds but cannot raise the dead.", "Slows a falling blade with wind.", "Turns ash to glass each time it lands.", "A barrier that holds for one breath."]) expect([does, says({ does }, adept("Fire", "Skilled"))]).toEqual([does, ""]);
    expect(says({ weak: "none" })).toContain("Give it a weakness");
  });
  test("a jutsu keeps to the Forge's ranks, costs, seals and styles", () => {
    expect(fit({}, adept("Fire", "Skilled")).is).toBe("ready");
    expect(says({})).toBe("Inventing a C-rank technique needs Fire at Skilled; yours is Adept.");
    expect(says({ rank: "A" }, adept("Fire", "Skilled"))).toContain("needs Fire at Expert");
    expect(says({ reach: "field" })).toContain("A-rank work");
    expect(says({ cost: 90 })).toContain("cost 10 to 25 chakra");
    expect(says({ seals: "Tiger, Unicorn, Ram" })).toContain("There is no Unicorn seal");
    expect(says({ rank: "B", seals: "Tiger" })).toContain("5 to 12 seals; this has 1");
    expect(says({ natures: ["Earth"] })).toContain("doesn't have Earth yet");
    // Gale Palm is still Unstable, so nothing grows from it yet.
    expect(says({ base: "Wind Release: Gale Palm", natures: ["Wind"] })).toContain("isn't at Usable yet");
    const ready = state.jutsu.map((j) => (j.name.includes("Gale Palm") ? { ...j, stage: "Usable" as const } : j));
    expect(fit({ base: "Wind Release: Gale Palm", natures: ["Wind"] }, { jutsu: ready }).is).toBe("ready");
    expect(says({ base: "Wind Release: Gale Palm", natures: ["Fire"], rank: "B" }, { jutsu: ready })).toContain("keeps the rank of its base");
  });
  test("bloodlines, eyes, sages and beasts have a source and a price", () => {
    const blood = { kind: "blood", name: "Glass Release", natures: ["Fire", "Wind"], origin: "A glassblowers' clan" };
    expect(fit(blood).is).toBe("ready");
    expect(says({ ...blood, natures: ["Fire", "Lightning"] })).toContain("doesn't have Lightning yet");
    expect(says({ ...blood, natures: ["Fire"] })).toContain("ordinary Fire Release");
    expect(says({ ...blood, name: "Wood Release" })).toContain("already exists");
    expect(says({ ...blood, origin: "" })).toContain("whose blood");
    expect(says({ kind: "eyes", name: "Rinnegan" })).toContain("Canon's own eyes");
    expect(says({ kind: "sage", name: "Crane Sage Mode", origin: "The cranes", price: "Feathers grow" })).toContain("Sign a contract first");
    expect(says({ kind: "beast", name: "Kurama", origin: "x y", price: "It hates" })).toContain("Canon's beasts");
    expect(says({ kind: "mode", name: "Tide Mode" })).toContain("A mode has a toll");
  });
  test("the card gets a Forge order or a note out of character", () => {
    expect(craftSay(craft({ cost: 18 }), "Sora")).toBe("FORGE: Ash Veil — Fire Original, C-rank. Effect: Fills the air with hot ash. Range and area: one target. Cost: base 18. Weakness: Wind blows it away. Research: 3.");
    expect(craftSay(craft({ kind: "blood", name: "Glass Release", natures: ["Fire", "Wind"], origin: "A clan" }), "Sora")).toMatch(/^\(OOC: Sora has Glass Release, a kekkei genkai, Fire and Wind blended\. Born with it \(A clan\)\..+Bring it into the story and keep it on the header after the natures\.\)$/);
  });
  test("the AI hears of what fits, with how it looks, and never of what doesn't", () => {
    const crafts = [craft({}), craft({ name: "Endless Ash", does: "Gives unlimited chakra." })];
    const note = renderOwn(bearer({ crafts }), { "jutsu:ash veil": { form: "mist", hue: "#8d8498" }, "jutsu:nobody has this": { form: "wall" }, "gates:any": { glow: "#2769d0" } });
    expect(note).toContain("Ash Veil — Fire Original");
    expect(note).toMatch(/Looks: A grey[^.]* creeping mist\. NOT YET: Inventing a C-rank technique needs Fire at Skilled; theirs is Adept\./);
    expect(note).not.toMatch(/Endless Ash|nobody has|unlimited/i);
    expect(renderOwn(bearer(), {})).toBe("");
  });
  test("a jutsu of the player's own nature isn't charged as off-nature once the header prints it", () => {
    const s = (blood: string) => fold(msgs(START, reply({ sig: "Glass Release: Needle Rain (C · 20)" }).replace("| Wind · Fire", `| Wind · Fire${blood}`), "x", `x\n<shinobi>\nJUTSU Glass Release: Needle Rain | C | nature Glass | Usable\n</shinobi>`)).state;
    const { standingFactors } = require("../src/shared/rules") as typeof import("../src/shared/rules");
    const cost = (st: ReturnType<typeof s>) => { const j = { ...st.jutsu[0]!, nature: "Glass Release" }; return standingFactors(j, st.header).map((f) => f.label).join(); };
    expect(cost(s(""))).toContain("Off-nature (Glass)");
    expect(cost(s(" | Glass Release"))).not.toContain("Off-nature");
  });
  test("the form follows every change", () => {
    const e: CraftEdit = { id: null, draft: { kind: "jutsu" } };
    expect(fitDraft(e.draft, bearer()).checks[0]!.text).toBe("Give it a name.");
    expect(setCraft(e, "name", "Ash Veil")).toBe(false);
    expect(setCraft(e, "nature", "Fire")).toBe(true);
    addSeal(e, "Tiger"); addSeal(e, "Ram"); addSeal(e, "Dog"); addSeal(e, null);
    expect(e.draft).toEqual({ kind: "jutsu", name: "Ash Veil", natures: ["Fire"], seals: "Tiger, Ram" });
    const b: CraftEdit = { id: null, draft: { kind: "blood" } };
    for (const n of ["Fire", "Wind", "Fire", "Earth", "Water", "Yin"]) toggleNature(b, n);
    expect(b.draft.natures).toEqual(["Earth", "Water", "Yin"]);
    for (const x of EXAMPLES) for (const id of [null, "c"]) expect(craftForm({ id, draft: x }, bearer())).not.toMatch(/undefined|NaN|\[object/);
    expect(craftForm({ id: null, draft: { kind: "jutsu", name: `"><img src=x>` } }, bearer())).not.toContain("<img");
  });
  test("each one is drawn, takes a design, and opens its form", () => {
    for (const x of EXAMPLES) {
      const c = craft({ ...x, does: `<i>${x.does}` }), html = renderCraft(c, h, {}, null);
      expect(html).toContain("nlw-art");
      expect(html).not.toMatch(/undefined|NaN|<i>[A-Z]/);
      expect(html).toContain(`data-target="look:${craftLook(c)}"`);
      expect(renderCraft(c, h, {}, { key: craftLook(c), draft: {}, side: "both", more: false })).toContain('data-form="look"');
    }
  });
});
