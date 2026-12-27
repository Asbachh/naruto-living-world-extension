import { describe, expect, test } from "bun:test";
import { hostArt } from "../src/frontend/cloak";
import { crest, nationStyle, plate, seal } from "../src/frontend/crest";
import { bodyPanel } from "../src/frontend/body";
import { renderCast } from "../src/frontend/cast";
import { face, phaseOf, picture, standIns } from "../src/frontend/faces";
import { PORTRAITS } from "../src/frontend/portraits";
import { summonArt } from "../src/frontend/summonart";
import { renderContracts } from "../src/frontend/summons";
import { castOf, partyOf, presentIn, samePerson, shortName, toneOf } from "../src/shared/cast";
import { buildView, fold } from "../src/shared/engine";
import { databookOf } from "../src/shared/people";
import { beastNamed } from "../src/shared/powers";
import { parseHeader } from "../src/shared/parse";
import { saveRecords } from "../src/shared/records";
import { buildSave, RESUME } from "../src/shared/save";
import { CLANS, clanIn, standingOf, type ClanKey } from "../src/shared/summons";
import { formNamed, formsIn } from "../src/shared/forms";
import { inText, isLabel, someone, standIn, villageOf } from "../src/shared/standins";
import { DEFAULT_SETTINGS } from "../src/shared/types";
import { bandOf, villageIn } from "../src/shared/village";
import { COMBAT, header, msgs, reply, START } from "./fixtures";

const POST = "Konoha Genin, Team 7 reserve", ALLY = "Allegiance: Konohagakure";
/** The sample header with another post and allegiance. */
const who = (post: string, ally: string) => parseHeader(`${header().replace(POST, post).replace(ALLY, `Allegiance: ${ally}`)}\nGo.`)!;
const band = (post: string, ally: string) => { const b = bandOf(who(post, ally)); return b && `${b.village}${b.struck ? " struck" : ""}`; };
const view = (...t: string[]) => buildView(fold(msgs(START, ...t)).state);
const msg = (v: ReturnType<typeof view>) => ({ view: v, book: databookOf(v.state, { events: [] }), fates: {}, settings: DEFAULT_SETTINGS }) as any;

describe("village headbands", () => {
  test("follows the allegiance the header prints", () => {
    expect(band(POST, "Konohagakure")).toBe("leaf");
    expect(band("Suna Chūnin", "Sunagakure")).toBe("sand");
    expect(band("Kumo Jōnin", "the Hidden Cloud")).toBe("cloud");
    expect(band("samurai of the first watch", "Land of Iron")).toBe("iron");
    expect(band("wandering shinobi", "none")).toBe("null"); // a blank plate
  });
  test("scratches a missing-nin's plate, and only theirs", () => {
    expect(band("missing-nin, former Kiri Genin", "none, formerly Kirigakure")).toBe("mist struck");
    expect(band("S-rank rogue", "Akatsuki, Iwagakure (former)")).toBe("stone struck");
    expect(band("Kumo Jōnin", "formerly Kumogakure")).toBe("cloud struck");
    expect(band("Hunter-nin", "Kirigakure")).toBe("mist");
    expect(band("Konoha Jōnin, missing-nin hunter", "Konohagakure")).toBe("leaf");
    expect(band("Konoha Jōnin, former ANBU captain", "Konohagakure")).toBe("leaf");
    expect(band("former Kiri Genin", "Konohagakure")).toBe("leaf"); // the new village's plate
  });
  test("students and civilians have none", () => {
    expect(bandOf(who("Academy student", "Konohagakure"))).toBeNull();
    expect(bandOf(who("civilian apprentice", "Konohagakure"))).toBeNull();
    expect(band("Academy instructor, Chūnin", "Konohagakure")).toBe("leaf");
    const body = (post: string) => bodyPanel(who(post, "Konohagakure"), "", null, () => "");
    expect(body("Academy student")).not.toContain('class="plate"');
    expect(body(POST)).toContain('class="plate"');
    expect(body(POST)).toContain('class="mark"');
  });
  test("place words and other nouns aren't villages", () => {
    for (const t of ["the Hidden Falls caravan", "a cloud of dust", "his rain cloak", "stone bridge"]) expect(villageIn(t)).toBeNull();
    expect(villageIn("Sunagakure envoy to Konohagakure")).toBe("sand");
  });
  test("the mark reaches the seal, the colours and the jinchūriki stages", () => {
    const sand = { village: "sand", struck: true } as const;
    expect(crest(sand, "")).toContain("Sunagakure forehead protector, scratched through");
    expect(nationStyle(sand)).toContain("--nation:");
    expect(nationStyle({ village: "leaf", struck: false })).toBe("");
    expect(plate({ village: null, struck: false })).not.toContain("translate(50 50) scale(1.55");
    expect(seal("mist")).toContain("<path");
    const at = (b: Parameters<typeof hostArt>[3]) => hostArt({ tails: 9, name: "", pool: null, half: false, cloak: true, form: "shroud", out: 1, linked: false }, {}, false, b);
    expect(at({ village: "leaf", struck: false })).toContain('class="mark"');
    expect(at({ village: null, struck: false })).not.toContain('class="mark"');
    expect(at(null).length).toBeLessThan(at({ village: null, struck: false }).length);
  });
});

describe("summoning contracts", () => {
  const SIG = "Summoning (C · 17 · Usable) · Substitution (E · 4)";
  test("shows who answers at each standing, with the day's costs", () => {
    const v = view(reply({ sig: SIG }, ["Contract: Toads Unknown → Tolerated (signed the scroll in blood)"]));
    const [c] = v.contracts;
    expect(c).toMatchObject({ name: "Toads", clan: "toad", standing: "Tolerated", stage: "Usable" });
    expect(c!.sizes.map((z) => [z.size, z.willing])).toEqual([["Small", true], ["Medium", true], ["Boss", false]]);
    expect(c!.sizes[0]!.cost).toEqual([17]);
    expect(c!.sizes[2]!.cost).toHaveLength(2);
    expect(c!.sizes[2]!.what).toBe("Gamabunta");
    expect(c!.sizes[2]!.answer).toBe("Comes angry and may leave");
    const w = view(reply({ sig: SIG }, ["Contract: Toads Unknown → Tolerated (signed)"]), "ok", reply({ sig: SIG, day: 5 }, ["Contract: Toads Tolerated → Recognised (fought beside Gamakichi)"]));
    expect(w.contracts).toHaveLength(1);
    expect(w.contracts[0]!.sizes[2]!.willing).toBe(true);
    expect(w.contracts[0]!.met).toEqual(["Gamakichi"]);
    expect(w.contracts[0]!.history.map((x) => x.standing)).toEqual(["Recognised", "Tolerated"]);
  });
  test("writes a call only when Summoning is learned", () => {
    const ledger = ["Contract: Slugs Unknown → Tolerated (signed)"];
    const yes = view(reply({ sig: SIG }, ledger)), no = view(reply({}, ledger));
    expect(yes.contracts[0]!.sizes[0]!.say).toContain("Summoning");
    expect(yes.contracts[0]!.sizes[0]!.say).toContain("small slug");
    expect(no.contracts[0]!.sizes.every((z) => z.say === "")).toBe(true);
    expect(renderContracts(msg(yes))).toContain('data-act="say"');
    expect(renderContracts(msg(no))).not.toContain('data-act="say"');
    expect(renderContracts(msg(no))).toContain("Learn Summoning");
    const studying = view(reply({}, [...ledger, "Jutsu: Summoning Studying 1/3 (Jiraiya)"]));
    expect(studying.summons).toBe(false);
  });
  test("a boss won't fit in a tunnel", () => {
    const deep = reply({ sig: SIG }, ["Contract: Snakes Recognised → Trusted (kept his word)"]).replace("Training Ground 3", "Flooded Tunnels");
    const [c] = view(deep).contracts;
    expect(c!.sizes[2]).toMatchObject({ willing: true, say: "" });
    expect(c!.sizes[2]!.blocks).toContain("No room for a boss down here");
    expect(c!.sizes[0]!.say).not.toBe("");
  });
  test("reads the contracts a save lists, and keeps them when the ledger moves on", () => {
    const save = `***\n- Sheet beyond the header: [Rasengan | A | 75 | Usable | seals: none | Jiraiya, Day 40; Contracts: Toads — Recognised — Gamakichi, Gamabunta — owes Gamabunta a cup of sake; Ninken — Tolerated — none met — none; bloodline stage history and Sight]\n- Location states: [none]`;
    const got = saveRecords(save).filter((r) => r.kind === "contract");
    expect(got.map((r) => [r.id, r.state, r.met, r.owed])).toEqual([["Toads", "Recognised", ["Gamakichi", "Gamabunta"], "owes Gamabunta a cup of sake"], ["Ninken", "Tolerated", [], ""]]);
    expect(saveRecords("***\n- Sheet beyond the header: [Contracts: none]").filter((r) => r.kind === "contract")).toEqual([]);
  });
  test("contracts survive a save and a new chat", () => {
    const listed = `===NARUTO_CAMPAIGN_SAVE===\n${header()}\nOPERATIONAL STATE:\n- Sheet beyond the header: [Shadow Clone | B | 33 | Usable | seals: Ram, Snake, Tiger | Kakashi; Contracts: Toads — Recognised — Gamakichi — owes Gamabunta sake; Slugs — Tolerated — none — none; bloodline stage history: none]\n- Last moment: the posts\n===END_SAVE===`;
    const old = fold(msgs(START, `${header({ sig: SIG })}\n${listed}`, "ok", reply({ sig: SIG, day: 4 }, ["Contract: Slugs Tolerated → Recognised (carried the wounded)"]))).state;
    const pacts = (s: typeof old) => buildView(s).contracts.map((c) => [c.name, c.standing, c.met, c.owed]);
    const want = [["Slugs", "Recognised", [], ""], ["Toads", "Recognised", ["Gamakichi"], "owes Gamabunta sake"]];
    expect(pacts(old)).toEqual(want as any);
    const save = buildSave(old)!, next = fold(msgs(`${RESUME}\n\n${save}`, reply({ sig: SIG, day: 4 }))).state;
    expect(new Set(pacts(next).map(String))).toEqual(new Set(want.map(String)));
    expect(next.jutsu.map((j) => j.name).some((n) => /toads|slugs|contract/i.test(n))).toBe(false);
  });
  test("every clan has a picture with parts of its own", () => {
    // Cards share a page, so one id must never stand for two shapes.
    const clips = new Map<string, string>();
    for (const c of [null, ...(Object.keys(CLANS) as ClanKey[])]) for (const [, id, shape] of summonArt(c).matchAll(/<clipPath id="([^"]+)">(.*?)<\/clipPath>/g)) {
      expect(clips.get(id!) ?? shape!).toBe(shape!);
      clips.set(id!, shape!);
    }
    for (const c of [null, ...(Object.keys(CLANS) as ClanKey[])]) expect(summonArt(c)).not.toMatch(/NaN|undefined/);
    expect([clanIn("Toads of Mount Myōboku"), clanIn("Ninken"), clanIn("Ryūchi Cave"), clanIn("Ninneko"), clanIn("Crows")]).toEqual(["toad", "hound", "snake", "cat", null]);
    expect(["Unknown", "Tolerated", "Trusted", "Honored", "Recognized (x)", "pending"].map(standingOf)).toEqual(["Unknown", "Tolerated", "Trusted", "Honoured", "Recognised", null]);
  });
});

describe("squad and nearby", () => {
  const known = ["Aiko"];
  test("takes names from the scene's own list", () => {
    expect(presentIn("Kakashi Hatake, Sakura Haruno at the posts")).toEqual(["Kakashi Hatake", "Sakura Haruno"]);
    expect(presentIn("Kakashi Hatake and Sakura Haruno hold the bridge; Zabuza has just stepped back")).toEqual(["Kakashi Hatake", "Sakura Haruno", "Zabuza"]);
    expect(presentIn("Sora alone in the rain; nobody has answered")).toEqual([]);
    expect(presentIn("At the gate, Team 7 waits for Sasuke")).toEqual([]);
    expect(presentIn("Teuchi's ramen stand, late evening; Iruka-sensei has just paid")).toEqual(["Iruka"]);
    expect(presentIn("the market square; Aiko is counting coins", known)).toEqual(["Aiko"]);
    expect(presentIn("Training Ground 3, Konohagakure, Morning mist")).toEqual([]);
  });
  test("reads the squad with or without its members", () => {
    expect(partyOf("Team 7")).toEqual({ label: "Team 7", names: [] });
    expect(partyOf("Squad 9 (Kakashi, Naruto Uzumaki)")).toEqual({ label: "Squad 9", names: ["Kakashi", "Naruto Uzumaki"] });
    expect(partyOf("Team 7: Sakura Haruno, Sasuke Uchiha, led by Kakashi Hatake").names).toEqual(["Sakura Haruno", "Sasuke Uchiha", "Kakashi Hatake"]);
    expect(partyOf("none")).toEqual({ label: "", names: [] });
    expect(partyOf("solo")).toEqual({ label: "", names: [] });
  });
  test("one person under two names is one person", () => {
    expect(samePerson("Naruto", "Naruto Uzumaki")).toBe(true);
    expect(samePerson("Guy", "Might Guy")).toBe(true);
    expect(samePerson("Uchiha", "Sasuke Uchiha")).toBe(false);
    expect(samePerson("Sasuke Uchiha", "Itachi Uchiha")).toBe(false);
  });
  test("gathers what the ledger says about each, and leaves the player out", () => {
    const text = reply({}, ["R Sakura Haruno→Sora Takahashi: wary → trusts his judgement (the bridge)", "R Sora Takahashi→Sakura Haruno: fond (she patched him up)", "K-04 Kakashi Hatake: KNOWS (saw the seal)", "NPC Naruto Uzumaki: at the waterfall (training)"])
      .replace("Bond / Party: Team 7", "Bond / Party: Team 7 (Kakashi, Naruto Uzumaki)").replace("Kakashi Hatake, Sakura Haruno at the posts", "Sora Takahashi, Kakashi Hatake, Sakura Haruno at the posts");
    const { cast } = view(text);
    expect(cast.label).toBe("Team 7");
    expect(cast.people.map((p) => [p.name, p.squad, p.here])).toEqual([["Kakashi Hatake", true, true], ["Naruto Uzumaki", true, false], ["Sakura Haruno", false, true]]);
    const [kakashi, naruto, sakura] = cast.people;
    expect(kakashi!.knows).toHaveLength(1);
    expect(naruto!.last!.state).toBe("at the waterfall");
    expect([sakura!.toYou!.state, sakura!.fromYou!.state]).toEqual(["trusts his judgement", "fond"]);
    const shown = (who?: string | null) => renderCast(msg(view(text)), who);
    expect(shown("Kakashi Hatake")).toContain("I turn to Kakashi Hatake.");
    expect(shown("Naruto Uzumaki")).toContain("I go looking for Naruto Uzumaki.");
    expect(shown("Naruto Uzumaki")).toContain('data-act="page" data-name="Naruto Uzumaki"');
    expect(shown()).toContain("I turn to Sakura Haruno.");
    // Her bond points at you and yours points back.
    expect([...shown().matchAll(/aria-label="(\w+ to \w+)"/g)].map((m) => m[1])).toEqual(["Sakura to You", "You to Sakura"]);
    expect(shown(null)).not.toContain("nlw-ban");
  });
  test("a fighter is nearby while the panel shows them", () => {
    const { cast } = view(`${header()}\n${COMBAT}\nMist.`);
    const z = cast.people.find((p) => p.name === "Zabuza Momochi")!;
    expect(z).toMatchObject({ here: true, squad: false, village: "mist" });
    expect(z.fighter!.body).toBe("hurt");
    const html = renderCast(msg(view(`${header()}\n${COMBAT}\nMist.`)), "Zabuza Momochi");
    expect(html).toContain("nlw-fight__b hp");
    expect(html).not.toContain("I turn to");
  });
  test("never links a hidden identity", () => {
    const { cast } = view(reply().replace("Kakashi Hatake, Sakura Haruno at the posts", "Tobi, Zetsu, Kabuto Yakushi at the posts"));
    expect(cast.people.map((p) => [p.name, p.village])).toEqual([["Tobi", null], ["Zetsu", null], ["Kabuto Yakushi", "leaf"]]);
  });
  test("a family name isn't someone else's first name", () => {
    expect(presentIn("Mika Aoba and Kakashi Hatake at the gate")).toEqual(["Mika Aoba", "Kakashi Hatake"]);
    expect(presentIn("Mika Aoba and Aoba at the gate; Aoba waves")).toEqual(["Mika Aoba", "Aoba"]);
  });
  test("shortens names only when a first name is left", () =>
    expect(["Sakura Haruno", "Kakashi", "Mika Aoba", "Hired swordsman", "Third Kazekage", "Killer B", "Old man of the pier"].map(shortName)).toEqual(["Sakura", "Kakashi", "Mika", "Hired swordsman", "Third Kazekage", "Killer B", "Old man of the pier"]));
  test("a bond's colour follows its words, and unclear ones stay plain", () => {
    const tones = { "trusts his judgement": "warm", fond: "warm", "in love": "love", "adores her": "love", "openly hostile": "hostile", wary: "wary", "no longer trusts him": "wary", "doesn't trust you": "wary", "not hostile": "plain", "wary but grateful": "plain", stranger: "plain", "grief and respect": "warm", "watching you": "plain" };
    expect(Object.fromEntries(Object.keys(tones).map((s) => [s, toneOf(s)]))).toEqual(tones as any);
  });
  test("portraits grow up with the story, and a private build's never end up in the public one", async () => {
    const at = (token: string, phase = "") => phaseOf({ token, phase });
    expect(["NS-ARC-01", "NS-ARC-05", "NS-ARC-06", "NS-ARC-07", "NS-ARC-19", "NS-ARC-20", "NS-HIST-2", "NS-FILM-RTN"].map((t) => at(t))).toEqual(["Part I", "Part I", "Young", "Shippuden", "Shippuden", "Adult", "Young", "Shippuden"]);
    expect([at("NS-SANDBOX", "Part I · Genin days"), at("NS-SANDBOX", "Part II · Shippūden"), at("")]).toEqual(["Part I", "Shippuden", "Part I"]);
    const from = { "Naruto Uzumaki (Part I)": "boy", "Naruto Uzumaki": "teen", "Kakashi Hatake": "kakashi", "Kankurō": "kankuro", "Haku": "haku" };
    expect((["Part I", "Shippuden", "Adult", "Young"] as const).map((p) => picture("Naruto Uzumaki", p, [], from))).toEqual(["boy", "teen", "teen", null]);
    expect([picture("Kakashi", "Part I", [], from), picture("Kankuro", "Shippuden", [], from), picture("Haku Mori", "Part I", [], from), picture("Itachi Uchiha", "Part I", [], from)]).toEqual(["kakashi", "kankuro", null, null]);
    expect(PORTRAITS).toEqual({});
  });
  test("a form counts only while someone is in it", () => {
    const first = { "Sharingan open": "sharingan", "opens his three-tomoe Sharingan": "sharingan", "Mangekyō Sharingan bleeding": "mangekyo", "Susano'o ribs forming": "susanoo", "Byakugō released": "hundred", "one-tailed chakra cloak": "cloak", "in the fox's cloak": "cloak", "Version 2 cloak": "version2", "Nine-Tails Chakra Mode": "chakra", "Full Nine-Tails Chakra Mode": "beast", "Six Paths Sage Mode": "sixpaths", "Ten-Tails' jinchūriki": "sixpaths", "in Sage Mode": "sage", "Cursed Seal: Lv 2": "seal2", "curse mark spreading": "seal", "Sixth Gate open": "gates", "Strength of a Hundred Seal released": "hundred", "Byakugan active": "byakugan" };
    expect(Object.fromEntries(Object.keys(first).map((s) => [s, formsIn([s])[0]]))).toEqual(first);
    for (const s of ["wary of the Sharingan", "hunting the Ten-Tails' jinchūriki", "Seven-Tails jinchūriki", "caught in Itachi's Sharingan", "under Sharingan genjutsu", "Sharingan closed", "Sharingan covered", "no Sharingan yet", "cloak faded", "training Sage Mode", "travel cloak torn", "Akatsuki cloak", "red cloud cloak", "Lightning Release Chakra Mode", "at the third gate", "first gate open", "forming Tiger"]) expect([s, formsIn([s])]).toEqual([s, []]);
    expect(["Mangekyō", "Mangekyou Sharingan", "Byakugō Seal", "Kurama Mode", "Butterfly Mode"].map(formNamed)).toEqual(["mangekyo", "mangekyo", "hundred", "beast", "butterfly mode"]);
  });
  test("a portrait shows the form someone is in, at the right age", () => {
    const from = { "Naruto Uzumaki (Part I)": "boy", "Naruto Uzumaki": "teen", "Naruto Uzumaki (Part 1, Nine-Tails Cloak)": "boy cloak", "Naruto Uzumaki (Shippūden, Nine-Tails Cloak)": "teen cloak", "Naruto Uzumaki (Sage Mode)": "sage", "Sasuke Uchiha": "sasuke", "Sasuke Uchiha (Sharingan)": "eyes", "Chōji Akimichi": "choji", "Chōji Akimichi (Butterfly Mode)": "wings", "Kakashi Hatake (Young)": "child", "Kakashi Hatake (Sharingan)": "kakashi eyes" };
    const see = (name: string, phase: "Young" | "Part I" | "Shippuden" | "Adult", ...worn: string[]) => picture(name, phase, worn, from);
    expect([see("Naruto", "Part I", "one-tail cloak"), see("Naruto", "Shippuden", "Version 2 cloak"), see("Naruto", "Shippuden", "in Sage Mode"), see("Naruto", "Shippuden", "Six Paths Sage Mode"), see("Naruto", "Part I", "Tailed Beast Mode")]).toEqual(["boy cloak", "teen cloak", "sage", "sage", "boy"]);
    // No picture of the Mangekyō: the Sharingan is the nearest thing.
    expect([see("Sasuke", "Shippuden", "Mangekyō open"), see("Sasuke", "Shippuden", "Sharingan closed"), see("Chōji", "Shippuden", "Butterfly Mode"), see("Chōji", "Shippuden", "fears Butterfly Mode")]).toEqual(["eyes", "sasuke", "wings", "choji"]);
    expect(see("Kakashi", "Young", "Sharingan open")).toBe("child");
  });
  test("forms come from someone's own line, their brackets in the scene, or the player's header", () => {
    const scene = "Kakashi Hatake, Sakura Haruno at the posts", worn = (text: string, who: string) => formsIn(view(text).cast.people.find((p) => p.name === who)!.worn);
    const panel = COMBAT.replace("raising the Executioner's Blade", "Sharingan open");
    expect(worn(`${header()}\n${panel}\nMist.`, "Zabuza Momochi")).toEqual(["sharingan"]);
    const told = reply().replace(scene, "Kakashi Hatake and Sasuke Uchiha (Sharingan open) at the posts");
    expect([worn(told, "Sasuke Uchiha"), worn(told, "Kakashi Hatake")]).toEqual([["sharingan"], []]);
    expect(worn(reply({}, ["NPC Sakura Haruno: released her Strength of a Hundred Seal (the war)"]), "Sakura Haruno")).toEqual(["hundred"]);
    expect(formsIn(view(`${header()}\n${COMBAT.replace("forming Tiger", "Sharingan open")}\nMist.`).cast.worn)).toEqual(["sharingan"]);
    expect(formsIn(view(reply().replace(/(Vitals[^\n]*)/, "$1 · Sage 60/100 · Gates 6/8")).cast.worn)).toEqual(["sage", "gates"]);
  });
  test("people the story hasn't named get a card of their own", () => {
    const seen = {
      "Kakashi Hatake, an old ferryman, two Sand guards at the gate; the ferryman waits": ["Kakashi Hatake", "Old ferryman", "Two Sand guards"],
      "the silver-haired jōnin with the slanted headband, a boy selling fish": ["Silver-haired jōnin", "Boy"],
      "Naruto Uzumaki and the innkeeper's daughter at the counter": ["Naruto Uzumaki", "Innkeeper's daughter"],
      "Guards at the gate, Kakashi Hatake": ["Guards", "Kakashi Hatake"],
      "one of the bandits, Zabuza Momochi": ["One of the bandits", "Zabuza Momochi"],
      // Nobody by the name of Third, and nobody dead, gone or made up of a crowd.
      "the Third Hokage, two Anbu": ["Two Anbu"],
      "Sasuke Uchiha, the body of a guard, a dead man": ["Sasuke Uchiha"],
      "Iruka Umino, the guard was killed, class dismissed": ["Iruka Umino"],
      "Kakashi Hatake alone; no guards": ["Kakashi Hatake"],
      // One person each, not two.
      "Renji Aoki, a grizzled ferryman, Sakura Haruno": ["Renji Aoki", "Sakura Haruno"],
      "Renji Aoki counting his coins, a masked Stone jōnin": ["Renji Aoki", "Masked Stone jōnin"],
      "Kakashi Hatake, a ferryman named Jirō, and Sakura": ["Kakashi Hatake", "Jirō", "Sakura"],
    };
    expect(Object.fromEntries(Object.keys(seen).map((s) => [s, presentIn(s)]))).toEqual(seen);
    expect([someone("a wooden bridge"), someone("an attack on the guards"), someone("old man"), someone("old man", true)]).toEqual([null, null, null, "Old man"]);
    expect(["Hired swordsman", "Bandit Leader", "Sound Ninja A", "Hunter with senbon", "Elder Chiyo", "Zabuza Momochi", "Killer B", "Third Kazekage", "Water Clone"].map(isLabel)).toEqual([true, true, true, true, false, false, false, false, false]);
    expect(shortName("Bandit Leader")).toBe("Bandit Leader");
    const { cast } = view(reply().replace("Kakashi Hatake, Sakura Haruno at the posts", "Kakashi Hatake, an old ferryman, two Sand guards at the gate, Renji Aoki checking his nets"));
    expect(cast.people.map((p) => [p.name, p.unnamed, p.village, p.about])).toEqual([["Kakashi Hatake", false, "leaf", []], ["Old ferryman", true, null, ["Old ferryman"]], ["Two Sand guards", true, "sand", ["Two Sand guards"]], ["Renji Aoki", false, null, ["his"]]]);
    const html = (who: string) => renderCast(msg(view(reply().replace("Kakashi Hatake, Sakura Haruno at the posts", "Kakashi Hatake, an old ferryman, two Sand guards at the gate"))), who);
    expect(html("Old ferryman")).toContain('data-text="I turn to the old ferryman."');
    expect(html("Two Sand guards")).toContain('data-text="I turn to the two Sand guards."');
    expect(["Sand guards", "One of the bandits", "Bandit Leader", "Anbu"].map(inText)).toEqual(["the Sand guards", "one of the bandits", "the Bandit Leader", "the Anbu"]);
    // Without pictures they stand in shadow, and only the Sand guards wear a headband.
    expect([html("").match(/<svg viewBox="0 0 100 118"/g)?.length, html("").includes("Background face")]).toEqual([3, false]);
  });
  test("a background face shows only what the card says of someone", () => {
    const keys = ["man 1", "man 2", "man 3", "man thug 4", "old man 5", "old man worker 6", "woman 7", "old woman 8", "boy 9", "girl 10", "person traveller 11", "man ninja leaf 12", "man ninja leaf hyuga 13", "woman ninja leaf 14", "boy ninja leaf 15", "man ninja sand 16", "person anbu 17", "man medic leaf 18", "woman medic 19", "man samurai iron 20"].map((k) => `Stand-ins/${k}`);
    const label = (text: string, ...more: string[]) => standIn(text, [text, ...more], true, keys)?.slice(10).replace(/ \d+$/, "") ?? null;
    const picks = {
      "Old ferryman": "old man worker", "Old woman": "old woman", "Bandits": "man thug", "Three missing-nin from Kiri": "man thug", "Hooded figure": "person traveller", "Two Sand guards": "man ninja sand", "Leaf kunoichi": "woman ninja leaf",
      "Hyūga chūnin": "man ninja leaf hyuga", "Leaf genin": "boy ninja leaf", "Two Anbu": "person anbu", "Leaf medic": "man medic leaf", "Nurse": "woman medic", "Samurai": "man samurai iron", "Little girl": "girl",
      // No Stone face to give, and a ninja from nowhere in particular: both stay in shadow.
      "Stone jōnin": null, "Silver-haired jōnin": null,
    };
    expect(Object.fromEntries(Object.keys(picks).map((s) => [s, label(s)]))).toEqual(picks);
    expect(["Sand guards", "Suna jōnin", "Uchiha elder", "Hyūga guard", "stone mason", "Missing-nin of the Hidden Mist"].map((s) => villageOf([s]))).toEqual(["sand", "sand", null, "leaf", null, null]);
    // Someone with a name isn't given a man's or a woman's face until the card says which.
    const renji = (...about: string[]) => standIn("Renji Aoki", about, false, keys);
    expect([renji(), renji("she")]).toEqual(["Stand-ins/person traveller 11", "Stand-ins/woman 7"]);
    expect(renji("his")).toMatch(/^Stand-ins\/man \d$/);
  });
  test("one background face a person, the same every time, and never for somebody the card knows", () => {
    const from = Object.fromEntries(["Stand-ins/man 1", "Stand-ins/man 2", "Stand-ins/man 3", "Kakashi Hatake", "More people/Akari Tatsushiro"].map((k) => [k, k]));
    const man = (name: string) => ({ name, about: [name], unnamed: true }), three = ["Man", "Tall man", "Young man"];
    const all = standIns(three.map(man), from), again = standIns([man("Tall man")], from);
    expect(new Set(three.map(all)).size).toBe(3);
    expect(again("Tall man")).toBe(standIns([man("Tall man")], from)("Tall man"));
    const none = standIns(["Kakashi Hatake", "Kurotsuchi", "Akari Tatsushiro"].map((name) => ({ name, about: ["his"], unnamed: false })), from);
    expect(["Kakashi Hatake", "Kurotsuchi", "Akari Tatsushiro"].map(none)).toEqual([null, null, null]);
    // Another Akari isn't Akari Tatsushiro, whose picture only the full name finds.
    expect(["Akari", "Akari Tatsushiro", "Kakashi", "man 1"].map((n) => picture(n, "Part I", [], from))).toEqual([null, "More people/Akari Tatsushiro", "Kakashi Hatake", null]);
    expect(standIns([{ name: "Akari", about: ["his"], unnamed: false }], from)("Akari")).toStartWith("Stand-ins/man");
  });
  test("a village's lookout wears its headband, and a tailed beast is never given somebody's face", () => {
    const { cast } = view(reply().replace("Kakashi Hatake, Sakura Haruno at the posts", "Chōmei, Waterfall Lookout, Mist swordsman, two scouts — lookout climbing the rim trail"));
    const near = cast.people.filter((p) => p.here);
    expect(near.map((p) => [p.name, p.unnamed, p.village])).toEqual([["Chōmei", false, null], ["Waterfall Lookout", true, "waterfall"], ["Mist swordsman", true, "mist"], ["Two scouts", true, null]]);
    const from = Object.fromEntries(["man 1", "woman 2", "person 3", "man ninja mist 4"].map((k) => [`Stand-ins/${k}`, k])), stand = standIns(near, from);
    // No Waterfall face among the pictures, so shadow with the Waterfall plate; scouts aren't given a villager's dress.
    expect(near.map((p) => stand(p.name))).toEqual([null, null, "man ninja mist 4", "man 1"]);
    expect(["Chōmei", "Kokuō", "Son Gokū", "the Nine-Tails", "Kurama", "Yakumo Kurama", "Naruto Uzumaki", "Two scouts"].map(beastNamed)).toEqual([7, 5, 4, 9, 9, 0, 0, 0]);
    expect(shortName("Son Gokū")).toBe("Son Gokū");
    expect(face({ name: "Chōmei", band: null, worn: [] }, "Part I")).toContain("nlw-beast");
  });
  test("only people with a known village wear its colours", () => {
    const sit = (name: string, unnamed: boolean, band: Parameters<typeof face>[0]["band"] = null) => face({ name, band, worn: [], unnamed }, "Part I");
    expect(sit("Old ferryman", true)).toContain(" plain");
    expect(sit("Renji", false)).toContain(" plain");
    expect(sit("Sand guard", true, { village: "sand", struck: false })).not.toContain("plain");
  });
  test("a chat with no header has no cast", () => expect(castOf(fold(msgs("hi")).state)).toEqual({ label: "", people: [], worn: [] }));
});
