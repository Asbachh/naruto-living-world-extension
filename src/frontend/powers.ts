import { PER_TAIL, powersOf, type Beast, type Eye, type EyeKind, type Powers } from "../shared/powers";
import type { Header } from "../shared/types";
import { BEASTS, beastArt } from "./beasts";
import { bandOf, type Band } from "../shared/village";
import { AVATAR, hostArt, rider } from "./cloak";
import { baseOf, eyePair, shadesOf, TOMOE, type Look } from "./eyes";
import { dice, ink, linear, n1, path, radial, ring } from "./draw";
import { btn, esc } from "./html";
import { lookForm, SNAKE_PAINT, SNAKE_WHITE, TOAD_PAINT, type LookEdit, type Sheet } from "./lookform";
import { chosen, glowOf } from "./own";
import { cleanLook, type BeastLook, type EyeLook, type EyesLook, type Looks, type PowerLook, type SealLook } from "../shared/looks";

/** Drawn eyes, beasts and forms. Looks follow the anime; numbers and rules are the card's. */

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const num = (n: number) => n.toLocaleString("en-US");

/* ---------- eyes ---------- */

const EYE_NAME: Record<EyeKind, string> = { sharingan: "Sharingan", mangekyo: "Mangekyō Sharingan", eternal: "Eternal Mangekyō", byakugan: "Byakugan", rinnegan: "Rinnegan", tenseigan: "Tenseigan", rinnesharingan: "Rinne Sharingan", ketsuryugan: "Ketsuryūgan", sixpaths: "Six Paths Sage eyes", toad: "Toad Sage eyes", snake: "Snake Sage eyes", mix: "", own: "" };
const TOMOE_RULE = ["", "Tracks fast movement.", "Reads hand seals, predicts the next move and sees through genjutsu.", "Copies techniques your body, natures and chakra allow, and casts eye genjutsu."];

const pips = (now: number, max: number, label: string) => `<span class="nlw-pips" role="img" aria-label="${esc(`${label}: ${now} of ${max}`)}">${Array.from({ length: max }, (_, i) => `<i class="${i < now ? "on" : ""}"></i>`).join("")}</span>`;
/** Saved designs, and the one being edited. */
interface Opts { looks: Looks; edit: LookEdit | null; band: Band | null }
const lookFor = (o: Opts, key: string): PowerLook => (o.edit?.key === key ? o.edit.draft : o.looks[key]) ?? {};
/** `own` makes the card's picture the player's to change. */
function card(cls: string, art: string, title: string, tag: string, body: string, own?: { o: Opts; key: string; sheet: Sheet }): string {
  const editing = !!own && own.o.edit?.key === own.key;
  const foot = !own || editing ? "" : `<div class="nlw-pow__f">${btn("edit", "Change look", { target: `look:${own.key}` })}</div>`;
  return `<section class="nlw-pow p-${cls}${editing ? " editing" : ""}"${editing ? ` data-base="${(own.sheet.base ?? []).join(" ")}"` : ""}>${art}<div class="nlw-pow__t"><h4>${esc(title)}</h4>${tag ? `<span>${esc(tag)}</span>` : ""}</div>${editing ? lookForm(own.o.edit!, own.sheet) : body}${foot}</section>`;
}
const text = (...lines: string[]) => lines.filter(Boolean).map((l) => `<p>${l}</p>`).join("");

const titleOf = (e: Eye) => (e.kind === "own" ? e.name : e.kind === "mix" ? e.mix!.map((k) => EYE_NAME[k].replace(/ eyes$/, "")).join(" + ") : EYE_NAME[e.kind]);
/** The card's own words for the rarer eyes, and how to steer the drawing of an original one. */
function rareRule(e: Eye): string {
  if (e.kind === "rinnesharingan") return "Casts the Infinite Tsukuyomi off the moon. Sharingan, Byakugan and Rinnegan all descend from it.";
  if (e.kind === "ketsuryugan") return "Casts genjutsu without hand seals and controls blood and other iron-rich liquids.";
  if (e.kind === "sixpaths") return "Senses what hides in other dimensions and draws on the natures of all nine tailed beasts.";
  if (/shion|prophe/i.test(e.about)) return "Shows how someone nearby will die. It comes unasked and gives no edge in a fight.";
  if (/ranmaru/i.test(e.about)) return "Sees through solid things and can blind even a Byakugan.";
  return e.kind === "own" ? "Drawn from its name and any colour or shape the header gives." : "";
}

/** Which eye sits where. A Rinne Sharingan opens on the brow unless the header gives it a side. */
function facing(p: Powers): { right?: Eye; left?: Eye; brow?: Eye } {
  const order: EyeKind[] = ["mix", "rinnesharingan", "rinnegan", "tenseigan", "eternal", "mangekyo", "own", "ketsuryugan", "sixpaths", "sharingan", "byakugan", "toad", "snake"];
  const brow = p.eyes.find((e) => e.kind === "rinnesharingan" && !e.side && !/\bboth\b/i.test(e.about));
  const pair = p.eyes.filter((e) => e !== brow);
  const best = (list: Eye[]) => [...list].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))[0];
  const both = best(pair.filter((e) => !e.side));
  return { brow, left: best(pair.filter((e) => e.side === "left")) ?? both, right: best(pair.filter((e) => e.side === "right")) ?? both };
}
const PLAIN: Look = { kind: "plain", tomoe: 0 };
/** The player's design over one eye: its own, or the shared one, which leaves an ordinary eye alone. */
const styled = (base: Look, d: EyesLook, side: "right" | "left"): Look => ({ ...base, look: { ...base.look, ...(d[side] ?? (base.kind === "plain" ? {} : d.both)) } });
const browOf = (e: Eye | undefined, d: EyesLook): Look | undefined => (e || d.brow?.mix ? { ...(e ?? { kind: "rinnesharingan", tomoe: 0 }), look: d.brow } : undefined);
/** What the form shows for the eye whose fields are open. */
function eyeSheet(o: Opts, right: Look, left: Look, brow: Look | undefined, wearer: string): Sheet {
  const side = o.edit?.side;
  const look = side === "brow" ? brow ?? { kind: "rinnesharingan", tomoe: 0 } as const : side === "left" || (right.kind === "plain" && side !== "right") ? left : right;
  return { shades: shadesOf(look, wearer), base: baseOf(look), wearer };
}

function eyes(p: Powers, name: string, o: Opts): string {
  if (!p.eyes.length) return "";
  const { brow, left, right } = facing(p);
  const shown = [...new Set([brow, right, left].filter((e): e is Eye => !!e))];
  const one = shown[0]!;
  const sight = p.sight;
  const blind = !!sight && sight.now <= 0;
  const tomoe = shown.find((e) => e.kind === "sharingan" && e.tomoe);
  const stage = shown.find((e) => e.kind === "own")?.about.match(/\b(?:stage|level|phase) \w+|\b\w+ tomoe\b/i)?.[0];
  const tag = [stage ? stage[0]!.toUpperCase() + stage.slice(1) : "", tomoe ? `${tomoe.tomoe} tomoe` : "", left && !right ? "Left eye" : right && !left ? "Right eye" : "", shown.some((e) => e.transplant) ? "Transplanted" : ""].filter(Boolean).map((t, i) => (i ? t.toLowerCase() : t)).join(", ");
  const rule = (e: Eye) => e.kind === "sharingan" ? TOMOE_RULE[e.tomoe]! : e.kind === "byakugan" ? "Sees almost all round, through walls and into the chakra network. One blind spot sits behind the upper spine."
    : e.kind === "mangekyo" ? "Each use costs 1 Sight, a long or forced one 2. Sight never comes back." : e.kind === "eternal" ? "Its Sight was restored to 10 for good." : rareRule(e);
  const key = `eyes:${shown.map((e) => (e.kind === "own" ? e.name : e.mix?.join(" ") ?? e.kind)).sort().join("+")}`.slice(0, 120);
  const d: EyesLook = lookFor(o, key), r = styled(right ?? PLAIN, d, "right"), l = styled(left ?? PLAIN, d, "left"), third = browOf(brow, d);
  return card("eyes", eyePair(r, l, name, { dim: !!sight && sight.now <= 3, blind, brow: third }), shown.map(titleOf).join(" and "), tag,
    `${sight ? `<div class="nlw-pow__m"><b>Sight</b>${pips(Math.min(sight.now, sight.max), Math.min(20, sight.max), "Sight")}<span>${sight.now}/${sight.max}</span></div>` : tomoe ? `<div class="nlw-pow__m"><b>Tomoe</b>${pips(tomoe.tomoe, 3, "Tomoe")}</div>` : ""}
    ${text(...shown.map(rule), one.kind === "sharingan" && one.transplant ? "A transplanted Sharingan never switches off, so it drains chakra every scene." : "", blind ? "The light is gone from these eyes." : sight && sight.now <= 3 ? "The world blurs. In poor light you are blind." : "")}`, { o, key, sheet: eyeSheet(o, r, l, third, name) });
}

/* ---------- the host in the beast's chakra ---------- */

const beastName = (b: Beast) => b.name || BEASTS[b.tails]?.name || "Tailed Beast";
/** Drawn only while a stage is worn. The colours follow the design of the beast itself. */
function host(p: Powers, o: Opts): string {
  const b = p.beast;
  if (!b || !b.form || b.form === "beast") return "";
  const title = { feral: "Uncontrolled Sage Mode", sage: "Controlled Sage Mode", shroud: "Version 1 Cloak", flesh: "Version 2 Cloak", mode: b.linked ? "Kurama Mode" : `${beastName(b)} Chakra Mode` }[b.form];
  const rule = {
    feral: ["The Ten-Tails' will floods the mind. If yours falters, your self is lost to it.", "Ninjutsu without senjutsu has no effect on you."],
    sage: ["You have mastered the Ten-Tails: Six Paths Senjutsu, flight and the Truth-Seeking Balls are yours.", "Ninjutsu without senjutsu has no effect on you."],
    shroud: ["Bubbling chakra coats the body: sharper fangs, longer nails and ten times the strength.", b.out ? "" : "Tails come next, one by one."],
    flesh: ["Blood and dark chakra harden into skin and bone. It burns flesh on contact, your own too, and the rage is hard to hold.", b.tails !== 9 || b.name || b.out < 6 ? "" : b.out < 8 ? "From the sixth tail the fox's own skeleton grows over you." : "At eight tails the fox has a body of bare muscle, all but its skin."],
    mode: b.linked ? ["Kurama lends its chakra freely, so nothing drains you. It breaks you out of genjutsu at once, and you can share chakra cloaks with allies.", "Tailed Beast Mode is open from here."] : b.tails === 9 && !b.name ? ["The fox's chakra without its malice: speed to outrun the Raikage, chakra arms from anywhere on the body, and a sense for ill will.", "Until the fox trusts you, it drains your own chakra all the while."] : ["The beast's chakra, free of its malice."],
  }[b.form];
  return card("host", hostArt(b, lookFor(o, beastKey(b)), p.sage?.kind === "sixpaths", o.band), title, b.out ? `${plural(b.out, "tail")} out` : b.tails === 10 && !b.name ? "Ten-Tails" : "", `${b.out && b.tails ? `<div class="nlw-pow__m"><b>Tails</b>${pips(b.out, b.tails, "Tails out")}<span>${b.out}/${b.tails}</span></div>` : ""}${text(...rule)}`);
}

/* ---------- tailed beasts ---------- */

const BEAST_MODE = "You are the whole beast, and its Tailed Beast Balls are yours. No shadow clones: each would take an equal share of the chakra.";
const beastKey = (b: Beast) => `beast:${b.name || b.tails}`.slice(0, 120);
function beast(b: Beast | null, o: Opts): string {
  if (!b) return "";
  const art = b.name ? { name: b.name } : BEASTS[b.tails];
  const key = beastKey(b), look: BeastLook = lookFor(o, key);
  const own = art && { o, key, sheet: { shades: { hide: look.hide ?? (BEASTS[b.name ? 0 : b.tails]?.color ?? glowOf(b.name)), eyes: look.eyes ?? "#ffb43c" } } };
  const whole = b.form === "beast", avatar = whole && b.tails === 9 && !b.name;
  const drawn = (pool: Beast["pool"]) => avatar ? beastArt(9, pool ?? { now: 9, max: 9 }, "", { ...AVATAR, ...look }, rider(o.band)) : beastArt(b.tails, pool ?? (whole ? { now: 1, max: 1 } : null), b.name, look);
  const cloak = whole ? "Tailed Beast Mode" : b.form === "feral" ? "Uncontrolled" : b.form === "sage" ? "Controlled" : b.form === "mode" ? (b.linked ? "Kurama mode" : "Chakra mode") : b.cloak ? (b.out ? `Cloak, ${plural(b.out, "tail")} out` : "Chakra cloak") : "";
  if (!b.pool) return card("beast", drawn(null), art!.name, cloak || "Sealed", text(whole ? BEAST_MODE : "", "Its chakra shows here once you draw on it."), own);
  const bar = `<div class="nlw-pow__m"><b>Chakra</b><span class="nlw-pow__bar"><i style="width:${Math.max(0, Math.min(100, (b.pool.now / Math.max(1, b.pool.max)) * 100)).toFixed(1)}%"></i></span><span>${num(b.pool.now)}/${num(b.pool.max)}</span></div>`;
  return card("beast", art ? drawn(b.pool) : "", art?.name ?? "Tailed Beast", cloak, `${bar}${text(whole ? BEAST_MODE : "",
    art && b.tails ? `${b.half ? "This is half its chakra. " : ""}Each tail holds ${num(Math.round(b.pool.max / b.tails))}.` : "",
    "A quarter of the pool returns each night. Every tail beyond your control costs 5 HP a scene.")}`, own);
}

/* ---------- eight gates ---------- */

const GATES: Array<[string, string, number, number, string]> = [
  ["開", "Opening", 55, 13, "Lifts the mind's limit on the muscles."], ["休", "Healing", 65, 13, "Forces strength back into a tired body."], ["生", "Life", 60, 44, "Blood races and the skin turns red."], ["傷", "Pain", 60, 60, "Speed breaks human limits; muscles start to tear."],
  ["杜", "Limit", 60, 92, "Moves faster than sound."], ["景", "View", 60, 78, "Sweat bursts into green steam."], ["驚", "Wonder", 60, 106, "Blue steam pours off the body; bones break on impact."], ["死", "Death", 69, 60, "Boiling blood becomes crimson steam. The body burns to ash within minutes."],
];
const gateHue = (n: number) => (n >= 8 ? "#ff3524" : n === 7 ? "#3aa8ff" : n === 6 ? "#46e06a" : n >= 3 ? "#ff7a5c" : "#e9d9a0");
function gates(open: number, figure: string): string {
  if (!open) return "";
  const hue = gateHue(open);
  const nodes = GATES.map(([, , x, y], i) => (i < open ? `<circle cx="${x}" cy="${y}" r="7" class="burn"/><circle cx="${x}" cy="${y}" r="2.600" class="on"/>` : `<circle cx="${x}" cy="${y}" r="1.500"/>`)).join("");
  // Steam pours off the body from the sixth gate on.
  const roll = dice(open);
  const steam = open < 6 ? "" : `<g class="steam">${Array.from({ length: 9 }, (_, i) => { const x = 14 + i * 11 + roll() * 6, y = 96 - roll() * 60, h = 46 + roll() * 40; return ink(`M${n1(x)} ${n1(y)}q-9 ${n1(-h * 0.3)} 0 ${n1(-h * 0.55)}t2 ${n1(-h * 0.45)}`, "var(--glow)", 4 + roll() * 5); }).join("")}</g>`;
  const doors = GATES.map(([kanji, name], i) => { const on = i < open; return `<g transform="translate(${130 + (i % 4) * 52} ${i < 4 ? 10 : 84})" class="door${on ? " on" : ""}">
    ${on ? `<ellipse class="spill" cx="21" cy="42" rx="25" ry="27"/>` : ""}<rect x="8" y="20" width="26" height="38" fill="${on ? "url(#nlw-light)" : "#0d0a08"}"/>${on ? path("M8 20L11.500 23 11.500 56 8 58zM34 20L30.500 23 30.500 56 34 58z", "#120a07") : `${path("M8.500 20h12v38h-12zM21.500 20h12v38h-12z", "url(#nlw-wood)")}${ink("M9 29h24M9 49h24", "#0a0705", 1.400)}`}
    ${path("M-5 5Q21 11 47 5L45 12Q21 16-3 12zM3 12h6v47H3zM33 12h6v47h-6zM0 17h42v4H0z", "url(#nlw-post)")}${ink("M-4 5.500Q21 11.500 46 5.500", on ? "var(--glow)" : "#5a4a38", 0.9)}<text x="21" y="45.500" text-anchor="middle">${kanji}</text><text class="en" x="21" y="70" text-anchor="middle">${name}</text></g>`; }).join("");
  const art = `<svg viewBox="0 0 340 164" class="nlw-art nlw-gates" style="--glow:${hue}" aria-hidden="true"><defs>${radial("nlw-light", `cx=".5" cy=".55" r=".75"`, "0 #fffbe6", `.45 ${hue}`, "1 #1a0806")}${linear("nlw-wood", `x1="0" y1="0" x2="0" y2="1"`, "0 #3a2c20", "1 #1c140e")}${linear("nlw-post", `x1="0" y1="0" x2="0" y2="1"`, "0 #54231a", "1 #1f0c09")}${linear("nlw-man", `x1="0" y1="0" x2="0" y2="1"`, `0 ${open >= 3 ? "#e0705a" : "#d8c596"}`, `1 ${open >= 3 ? "#a8382a" : "#a8935f"}`)}</defs><g transform="translate(16 12) scale(.68)"><g class="aura">${figure}</g>${steam}<g class="man">${figure}</g>${nodes}</g>${doors}</svg>`;
  return card("gates", art, "Eight Gates", `${plural(open, "gate")} open`, text(GATES[open - 1]![4], "The price is HP and injuries, never chakra."));
}

/* ---------- sage mode and the cursed seal ---------- */

/** What each mode does to the eyes: pupil, colour and the paint on the lids, as the anime draws them. */
const MODE: Record<NonNullable<Powers["sage"]>["kind"], { kind: "toad" | "snake" | "sixpaths"; look: EyeLook }> = {
  toad: { kind: "toad", look: { skin: TOAD_PAINT } }, "": { kind: "toad", look: { skin: TOAD_PAINT } },
  snake: { kind: "snake", look: { skin: SNAKE_PAINT, white: SNAKE_WHITE } },
  // No slug sage's eyes are ever shown; Hashirama's mode has yellow irises in black paint.
  slug: { kind: "toad", look: { skin: "#1a1210", pupil: "round" } },
  sixpaths: { kind: "sixpaths", look: {} },
};
function sage(p: Powers, name: string, o: Opts): string {
  const s = p.sage;
  if (!s) return "";
  const mode = MODE[s.kind];
  // Naruto's eyes when the fox's cloak joins the toads' mode: orange, with both pupils crossed.
  const look = s.kind === "toad" && p.beast?.cloak ? { ...mode.look, pupil: "cross" as const, iris: "#e8761c" } : mode.look;
  /** A dōjutsu stays in the eye and takes on the mode's pupil and paint. */
  const base = (e?: Eye): Look => !e ? { kind: mode.kind, tomoe: 0, look } : { ...e, kind: "mix", mix: [...(e.mix ?? [e.kind]), ...(s.kind === "slug" ? [] : [mode.kind])], look: { skin: look.skin, white: look.white } };
  const { brow, left, right } = facing(p);
  const key = `sage:${s.kind || "any"}`, d: EyesLook = lookFor(o, key);
  const r = styled(base(right), d, "right"), l = styled(base(left), d, "left"), third = browOf(brow, d);
  return card("sage", eyePair(r, l, name, { brow: third, id: "sage" }), s.kind === "sixpaths" ? "Six Paths Sage Mode" : "Sage Mode", s.max && s.now <= 0 ? "Spent" : "", `${s.max ? `<div class="nlw-pow__m"><b>Nature</b><span class="nlw-pow__bar"><i style="width:${Math.max(0, Math.min(100, (s.now / Math.max(1, s.max)) * 100)).toFixed(1)}%"></i></span><span>${s.now}/${s.max}</span></div>` : ""}
    ${text(s.kind === "sixpaths" ? "Flies freely, senses what hides in other dimensions and draws on the natures of all nine tailed beasts." : "", s.max ? "Holding it costs 10 an exchange. A senjutsu technique costs 50 at S rank, 25 at A and 10 below. At 0 it ends." : "")}`, { o, key, sheet: eyeSheet(o, r, l, third, name) });
}

/** Black flames that creep over the skin: a thick root, a kink, then a long thin tip. */
const FLAME = ["M-5-16C-10-27 2-33-4-46-9-58 3-66 1-84 9-69 9-60 5-49 2-39 11-32 5-16z", "M-3.500-16C1-27-6-36 1-47 6-57 3-62 12-74 11-60 13-54 7-44 3-35 8-26 4-16z", "M-4-16C-8-25-2-31-7-41-10-49-5-54-9-64 0-56 0-50-1-42 0-33 6-26 4-16z"];
function seal(s: Powers["seal"], o: Opts): string {
  if (!s) return "";
  const key = `seal:${s.name || "any"}`, look: SealLook = lookFor(o, key);
  const two = s.level >= 2;
  const N = look.ink ?? "#0a0304", glow = look.glow ?? "#ff5a1c", shape = look.mark ?? s.name.toLowerCase();
  const mark = chosen(shape, 3, N, two ? "#4a4356" : "#d8c596") || (shape === "earth" ? ring(3, path("M-2.500-3L-2.500-15 2.500-15 2.500-3Q0-1-2.500-3zM-2.500-15L6-15 6-11 2.500-11z", N)) : ring(3, `<g transform="scale(1.1)">${TOMOE}</g>`).replaceAll("#0a0405", N));
  const roll = dice(two ? 5 : 3);
  const all = two ? 15 : 9;
  const spread = Array.from({ length: all }, (_, i) => { const tall = (two ? 1.500 : 0.75) + roll() * 0.6; return `<g transform="rotate(${n1((360 / all) * i + roll() * 14)}) translate(0 ${n1(16 * tall - 23)}) scale(${n1((roll() > 0.5 ? 1 : -1) * (1 + roll() * 0.4))} ${n1(tall)})">${path(FLAME[i % 3]!, N)}</g>`; }).join("");
  const skin = two ? ["#8b8296", "#4a4356", "#14101a"] : ["#e6d5a8", "#d8c596", "#6f5c39"];
  const art = `<svg viewBox="0 0 340 150" class="nlw-art nlw-curse" style="--glow:${glow}" aria-hidden="true"><defs>${radial("nlw-hide", `gradientUnits="userSpaceOnUse" cx="170" cy="70" r="190"`, `0 ${skin[0]}`, `.42 ${skin[1]}`, `1 ${skin[2]}`)}${radial("nlw-cvig", `cx=".5" cy=".5" r=".6"`, ".5 #1a1008 0", "1 #1a1008 .6")}</defs><rect width="340" height="150" fill="url(#nlw-hide)"/>
    ${path("M0 0H104C98 40 74 72 0 88z", "#6b4d22", ` opacity=".4"`)}${ink("M108 0C102 44 78 78 0 96M340 112C280 104 236 116 206 150", "#6b4d22", 2.200, ` opacity=".75"`)}${path("M340 116C284 108 242 120 212 150H340z", "#6b4d22", ` opacity=".3"`)}
    <g transform="translate(170 74)"><circle class="halo" r="40"/><g class="spread">${spread}</g><g class="mark">${mark}</g></g><rect width="340" height="150" fill="url(#nlw-cvig)"/></svg>`;
  return card("seal", art, s.name ? `Cursed Seal of ${s.name}` : "Cursed Seal", `Level ${s.level}`, text(two ? "Jutsu cost a tenth of the usual chakra." : "Jutsu cost half the usual chakra.", "It takes 5 HP each scene and erodes the body while it stays active."), { o, key, sheet: { shades: { ink: N, glow } } });
}

const hideOf = (b: Beast, looks: Looks): BeastLook => looks[beastKey(b)] ?? {};
/** Kurama's own chakra mode glows gold. */
const golden = (b: Beast | null, looks: Looks) => !!b && b.tails === 9 && !b.name && (b.form === "mode" || b.form === "beast") && !hideOf(b, looks).hide;
/** Class for the glow and marks on the body figure; the strongest active form wins. */
export function auraOf(h: Header, looks: Looks = {}): string {
  const p = powersOf(h);
  if (!p.gates && golden(p.beast, looks)) return ["beast own", p.seal ? `marked m${p.seal.level}` : ""].filter(Boolean).join(" ");
  return [p.gates ? `g${p.gates >= 8 ? 8 : p.gates >= 6 ? p.gates : p.gates >= 3 ? 3 : 1}` : p.beast && (p.beast.cloak || (p.beast.pool && p.beast.pool.now > 0)) ? `beast ${p.beast.name || hideOf(p.beast, looks).hide ? "own" : `b${p.beast.tails}`}` : p.sage && (p.sage.now > 0 || !p.sage.max) ? "sage" : p.seal ? "curse" : "", p.seal ? `marked m${p.seal.level}` : ""].filter(Boolean).join(" ");
}

/** Inline colour for the glow of an original beast; canon's are in the styles until the player recolours one. */
export function auraStyle(h: Header, looks: Looks = {}): string {
  const b = powersOf(h).beast, look = b ? hideOf(b, looks) : {};
  if (golden(b, looks)) return ` style="--own:#ffc62e"`;
  return b && (b.name || look.hide) ? ` style="--own:${glowOf(b.name, look)}"` : "";
}

/** Every eye, beast and form in the header, or only the one being edited. Empty for a shinobi who has none. */
export function renderPowers(h: Header, figure: string, looks: Looks = {}, edit: LookEdit | null = null, editedOnly = false): string {
  const p = powersOf(h), o: Opts = { looks, band: bandOf(h), edit: edit && { ...edit, draft: cleanLook(edit.key, edit.draft) ?? {} } };
  const cards: Record<string, () => string> = { host: () => host(p, o), beast: () => beast(p.beast, o), gates: () => gates(p.gates, figure), sage: () => sage(p, h.name, o), seal: () => seal(p.seal, o), eyes: () => eyes(p, h.name, o) };
  if (editedOnly) return cards[edit?.key.split(":")[0] ?? ""]?.() ?? "";
  return Object.values(cards).map((draw) => draw()).join("");
}
