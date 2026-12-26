import { cleanCraft, CRAFT_NAME, CRAFTS, craftLook, fitOf, inPlay, NATURES, REACH, SEALS, SOURCES, SOURCES_FOR, type Bearer, type Craft, type CraftKind, type Fit } from "../shared/crafts";
import { sealsOf } from "../shared/clash";
import type { Looks } from "../shared/looks";
import { ELEMENTS } from "../shared/parse";
import { BASE_RANGE, baseGuess } from "../shared/rules";
import { RANKS } from "../shared/types";
import { btn, esc } from "./html";
import type { LookEdit } from "./lookform";
import { renderCraft } from "./powers";

/** Where the player makes powers of their own. The checklist under the form follows every key press. */

/** What is being made. A name and a kind are all it needs to be drawn; the checklist asks for the rest. */
export type CraftDraft = Partial<Omit<Craft, "id" | "kind">> & { kind: CraftKind };
export interface CraftEdit { id: string | null; draft: CraftDraft; /** Delete was pressed once. */ sure?: boolean }
export const craftKey = (editing: string | null) => (editing?.startsWith("craft:") ? editing.slice(6) : null);

/** Something to start from. Each one passes the checklist as it stands. */
export const EXAMPLES: Array<CraftDraft & { name: string }> = [
  { kind: "jutsu", name: "Fire Release: Ember Crane", natures: ["Fire"], rank: "C", reach: "one", cost: 18, seals: "Tiger, Ram, Bird", does: "Breathes out a crane of embers that turns in the air once to follow its target, then bursts.", weak: "Water puts it out, and it can only turn once." },
  { kind: "jutsu", name: "Earth Release: Sleeping Giant", natures: ["Earth"], rank: "B", reach: "group", cost: 40, seals: "Snake, Ram, Boar, Dog, Snake", does: "A great stone hand rises from the ground and closes on whoever stands over it.", weak: "Lightning cracks it, and the ground trembles for a breath before it rises." },
  { kind: "jutsu", name: "Hollow Bell", natures: [], school: "Genjutsu", rank: "C", reach: "one", cost: 15, seals: "Ram, Rat, Bird", does: "The target hears a bell from the wrong side and turns towards it.", weak: "Pain or a partner's touch breaks it, and it needs a real sound to start from." },
  { kind: "blood", name: "Glass Release", natures: ["Fire", "Lightning"], from: "born", origin: "The last glassblowers' clan of the Land of Wind, on the mother's side", does: "Melts sand and stone into glass, shapes it while it glows and hardens it at once into blades, mirrors and thin armour.", needs: "Sand, soil or stone within reach", price: "The palms burn; more than three uses in a scene cost 10 HP", weak: "Heavy blows and loud sound shatter it." },
  { kind: "blood", name: "Ink Blood", natures: [], from: "born", origin: "A family of tattooists from the Land of Tea", does: "The blood runs black and moves on the skin at will: it closes small cuts, hardens over a fist or leaves the body as a thread.", price: "Whatever leaves the body is blood lost: 5 HP a use", weak: "Water thins it until it no longer obeys." },
  { kind: "eyes", name: "Kagerōgan", from: "awake", origin: "A burnt-out branch family from the Land of Fire", does: "Sees warmth through smoke, mist and thin walls, and where a warm body stood a moment ago.", needs: "It opens when the bearer loses someone to a fire", price: "20 chakra a scene; the sight blurs after the third and is gone until the next night's sleep", weak: "Cold water hides a body from it, and it sees no chakra." },
  { kind: "sage", name: "Crane Sage Mode", from: "clan", origin: "The cranes of the Silent Marsh", does: "The body grows light: it lands without a sound, feels the wind shift before a blow and strikes with nature energy past the fist.", price: "With too much nature energy feathers grow through the skin, until only a bird is left", weak: "It has to be gathered standing still, and its lightness is easily thrown." },
  { kind: "mode", name: "Water Release Chakra Mode", from: "trained", does: "A layer of running water races round the body, turns blades aside and carries it along like a current.", needs: "Water Release at Expert and water nearby; held for five exchanges at most", price: "30 chakra an exchange, and the limbs are numb with cold for the rest of the scene", weak: "Lightning runs straight through it to the body." },
  { kind: "beast", name: "Yorukaze", tails: 2, from: "sealed", origin: "A night heron that drank a battlefield's chakra; the bearer's grandmother sealed it", does: "Lends dark wind chakra that dulls every light near its host.", price: "It hates being caged and whispers in its host's sleep; it wants to see the sea", weak: "Bright light and fire drive its chakra back under the skin." },
];
const HINT: Record<CraftKind, string> = {
  jutsu: "A new technique, or a variant of one you know. It goes through the card's Jutsu Forge.",
  blood: "Blend two or three natures the way Wood Release does, or make a gift of the body.",
  eyes: "An eye of your own family, with what wakes it and what it costs.",
  sage: "Nature energy, taught by animals of your own.",
  mode: "Chakra worn round the body, like the Raikage's lightning.",
  beast: "A beast of your own, sealed in the body.",
};
const SCHOOLS = ["Ninjutsu", "Taijutsu", "Genjutsu", "Medical Ninjutsu", "Fūinjutsu", "Kenjutsu", "Shurikenjutsu", "Kugutsu"];

/* ---------- the form ---------- */

interface Field { label: string; hint: string; lines?: number }
const area = (field: keyof Craft & string, { label, hint, lines = 2 }: Field, now: unknown) => `<label class="wide">${label}<textarea data-craft="${field}" rows="${lines}" maxlength="600" placeholder="${esc(hint)}">${esc(String(now ?? ""))}</textarea></label>`;
const options = (list: ReadonlyArray<readonly [string, string]>, now: unknown) => list.map(([v, t]) => `<option value="${esc(v)}"${String(now ?? "") === v ? " selected" : ""}>${esc(t)}</option>`).join("");
const select = (field: string, label: string, inner: string, cls = "") => `<label${cls ? ` class="${cls}"` : ""}>${label}<select data-craft="${field}">${inner}</select></label>`;
const same = (list: readonly string[]) => list.map((x) => [x, x] as const);

const WORDS: Record<CraftKind, Partial<Record<"does" | "origin" | "needs" | "price" | "weak", Field>>> = {
  jutsu: { does: { label: "What it does", hint: "Breathes out a crane of embers that turns once to follow its target.", lines: 3 }, weak: { label: "Weakness", hint: "An element, a blind side, a wind-up or a range" }, needs: { label: "What it needs (optional)", hint: "Water nearby, a blade in hand, moonlight" }, price: { label: "Price beyond chakra (optional)", hint: "The hand is numb for the next exchange" } },
  blood: { origin: { label: "Whose blood it is", hint: "A clan, a parent, an experiment" }, does: { label: "What it does", hint: "Melts sand into glass and shapes it while it glows.", lines: 3 }, needs: { label: "What it needs (optional)", hint: "Sand, soil or stone within reach" }, price: { label: "Price", hint: "The palms burn; more than three uses in a scene cost 10 HP" }, weak: { label: "Weakness", hint: "Heavy blows and loud sound shatter it" } },
  eyes: { origin: { label: "Whose eyes these are", hint: "A clan, a parent, a donor" }, does: { label: "What they see or do", hint: "See warmth through smoke, mist and thin walls.", lines: 3 }, needs: { label: "What wakes them", hint: "Losing someone to a fire" }, price: { label: "What using them costs", hint: "20 chakra a scene, and the sight blurs after the third" }, weak: { label: "Weakness", hint: "Cold water hides a body from them" } },
  sage: { origin: { label: "Who teaches it, and where", hint: "The cranes of the Silent Marsh" }, does: { label: "What it does", hint: "The body grows light and feels the wind shift before a blow.", lines: 3 }, price: { label: "What goes wrong with too much nature energy", hint: "Feathers grow through the skin" }, weak: { label: "Weakness", hint: "It has to be gathered standing still" }, needs: { label: "What it needs (optional)", hint: "Clean air and a clear sky" } },
  mode: { origin: { label: "Whose secret it is", hint: "Your own, a clan's, a teacher's" }, does: { label: "What it does", hint: "A layer of running water turns blades aside.", lines: 3 }, needs: { label: "How it is opened, and for how long", hint: "Water nearby; held for five exchanges at most" }, price: { label: "Its toll", hint: "30 chakra an exchange, and numb limbs after" }, weak: { label: "Weakness", hint: "Lightning runs straight through it" } },
  beast: { origin: { label: "Where it came from and who sealed it", hint: "Your grandmother sealed it after a battle" }, does: { label: "What its chakra does", hint: "Dulls every light near its host.", lines: 3 }, price: { label: "What it wants, or does to its host", hint: "It whispers at night and wants to see the sea" }, weak: { label: "Weakness", hint: "Bright light drives its chakra back" }, needs: { label: "When its chakra comes (optional)", hint: "In anger, or when it is asked by name" } },
};

function specifics(d: CraftDraft, b: Bearer): string {
  const own = b.crafts.filter((c) => c.kind === "blood" && c.natures.length).map((c) => c.name.replace(/\s+release$/i, ""));
  switch (d.kind) {
    case "jutsu": {
      const rank = d.rank ?? "C", [lo, hi] = BASE_RANGE[rank], nature = d.natures?.[0] ?? "", known = b.jutsu.filter((j) => j.stage === "Usable" || j.stage === "Mastered" || j.name === d.base);
      const group = (label: string, list: readonly string[]) => (list.length ? `<optgroup label="${label}">${options(list.map((x) => [x, `${x} Release`]), nature)}</optgroup>` : "");
      const others = [...new Set([...ELEMENTS.filter((e) => !NATURES.includes(e)), ...(nature && !own.includes(nature) && !ELEMENTS.some((e) => e === nature) ? [nature] : [])])];
      const count = sealsOf(d.seals ?? "")?.length ?? 0;
      return `<div class="nlw-fields">${select("nature", "Nature", `<option value="">None</option>${group("Your own", own)}${group("Basic", NATURES)}${group("Blended", others)}`)}${nature ? "" : select("school", "School", options(same(SCHOOLS), d.school ?? "Ninjutsu"))}
        ${select("rank", "Rank", options(RANKS.map((r) => [r, `${r}-rank`]), rank))}${select("reach", "Reach", options(Object.entries(REACH).map(([k, [t, r]]) => [k, `${t} (${r}-rank up)`.replace(" (C-rank up)", "")]), d.reach ?? "one"))}
        ${select("base", "Made from", `<option value="">Nothing: an original</option>${options(known.map((j) => [j.name, `Variant of ${j.name}`]), d.base)}`, nature ? "" : "wide")}<label>Base chakra<input type="number" data-craft="cost" min="${lo}" max="${hi}" value="${d.cost ?? ""}" placeholder="${baseGuess(rank)} (${lo} to ${hi})"></label></div>
        <div class="nlw-sealpick" role="group" aria-label="Hand seals"><span>Hand seals${count ? `: ${count}` : ""}</span>${SEALS.map((s) => btn("craft.seal", s, { value: s })).join("")}${btn("craft.unseal", "⌫", {}, "nlw-btn--sq").replace("<button", `<button aria-label="Take the last seal off"${count ? "" : " disabled"}`)}<input data-craft="seals" aria-label="Hand seals in order" value="${esc(d.seals ?? "")}" placeholder="Tap them in order, or leave empty"></div>`;
    }
    case "blood": return `<div class="nlw-blend" role="group" aria-label="Natures it blends"><span>Natures it blends</span>${NATURES.map((n) => `<button type="button" class="nlw-seg" data-act="craft.nature" data-value="${n}" aria-pressed="${!!d.natures?.includes(n)}">${n}</button>`).join("")}<small>Two make a kekkei genkai, three a kekkei tōta, none a gift of the body.</small></div>`;
    case "beast": return `<div class="nlw-fields">${select("tails", "Tails", options([["", "None"], ...Array.from({ length: 9 }, (_, i) => [String(i + 1), String(i + 1)] as const)], d.tails))}</div>`;
  }
  return "";
}

const MARK = { ok: ["✓", "Fits"], wait: ["…", "Not yet"], fix: ["!", "To change"] } as const;
const VERDICT: Record<Fit["is"], string> = { ready: "Fits the Naruto world", waiting: "Fits the Naruto world, but you aren't there yet", no: "To settle before it fits the Naruto world" };
/** The checklist. Points to change come first. */
export function renderFit(fit: Fit): string {
  const order = ["fix", "wait", "ok"];
  return `<div class="nlw-fit is-${fit.is}"><b>${VERDICT[fit.is]}</b><ul>${[...fit.checks].sort((a, b) => order.indexOf(a.is) - order.indexOf(b.is)).map((c) => `<li class="is-${c.is}"><i title="${MARK[c.is][1]}" aria-hidden="true">${MARK[c.is][0]}</i><span>${esc(c.text)}</span></li>`).join("")}</ul></div>`;
}
/** Judged with a stand-in name, so the checklist can speak before there is one. */
export const fitDraft = (d: CraftDraft, b: Bearer): Fit => {
  const c = cleanCraft({ ...d, name: d.name?.trim() || "Unnamed" });
  const fit = c ? fitOf(c, b) : { is: "no" as const, checks: [] };
  return d.name && /\p{L}{2}/u.test(d.name) ? fit : { is: "no", checks: [{ is: "fix", text: "Give it a name." }, ...fit.checks] };
};

export function craftForm(e: CraftEdit, b: Bearer): string {
  const d = e.draft, words = WORDS[d.kind], from = SOURCES_FOR[d.kind];
  const examples = e.id ? "" : `<div class="nlw-egs"><span>Start from an example</span>${EXAMPLES.flatMap((x, i) => (x.kind === d.kind ? [btn("craft.example", x.name, { value: String(i) })] : [])).join("")}</div>`;
  return `<form class="nlw-form nlw-make" data-form="craft"><b>${e.id ? `Change ${esc(d.name ?? "it")}` : "Make your own"}</b>
    ${e.id ? "" : `<div class="nlw-segs nlw-segs--3" role="group" aria-label="What to make">${CRAFTS.map((k) => `<button type="button" class="nlw-seg" data-act="craft.kind" data-value="${k}" aria-pressed="${k === d.kind}">${CRAFT_NAME[k]}</button>`).join("")}</div><p class="nlw-dim nlw-small">${HINT[d.kind]}</p>`}${examples}
    <div class="nlw-fields"><label class="wide">Name<input data-craft="name" maxlength="60" autocomplete="off" value="${esc(d.name ?? "")}" placeholder="${esc(EXAMPLES.find((x) => x.kind === d.kind)!.name)}"></label></div>
    ${specifics(d, b)}<div class="nlw-fields">${d.kind === "jutsu" ? "" : select("from", "How your character has it", options(from.map((s) => [s, SOURCES[s]]), d.from ?? from[0]), "wide")}
    ${Object.entries(words).map(([field, x]) => area(field as keyof Craft & string, x, d[field as keyof CraftDraft])).join("")}</div>
    <div data-fit role="status">${renderFit(fitDraft(d, b))}</div><p class="nlw-bad" role="alert" hidden></p>
    <div class="nlw-acts"><button type="submit" class="nlw-btn nlw-btn--main">Save</button>${btn("cancel", "Cancel")}<span class="nlw-gap"></span>${e.id ? btn("craft.delete", e.sure ? "Delete for good?" : "Delete", { id: e.id }, "nlw-btn--bad") : ""}</div></form>`;
}
/** Puts one field into the draft. True when the form has to be drawn again to follow it. */
export function setCraft(e: CraftEdit, field: string, value: string): boolean {
  const d = e.draft as Record<string, unknown>;
  switch (field) {
    case "nature": d.natures = value ? [value] : []; if (value) delete d.school; return true;
    case "cost": case "tails": if (value) d[field] = Number(value); else delete d[field]; return false;
    default: if (value) d[field] = value; else delete d[field]; return field === "rank";
  }
}
export function toggleNature(e: CraftEdit, n: string): void {
  const had = e.draft.natures ?? [];
  // A fourth pushes the first one out.
  e.draft.natures = had.includes(n) ? had.filter((x) => x !== n) : [...had, n].slice(-3);
}
export function addSeal(e: CraftEdit, seal: string | null): void {
  const list = sealsOf(e.draft.seals ?? "") ?? [];
  const next = seal ? [...list, seal] : list.slice(0, -1);
  if (next.length) e.draft.seals = next.join(", "); else delete e.draft.seals;
}

/* ---------- what is made ---------- */

const line = (k: string, v: string | undefined) => (v ? `<div class="nlw-row"><span class="nlw-k">${k}</span><span class="nlw-v">${esc(v)}</span></div>` : "");
export interface Shelf { crafts: readonly Craft[]; bearer: Bearer; looks: Looks; look: LookEdit | null; open: Record<string, boolean> }
function made(c: Craft, s: Shelf, newest: boolean): string {
  const { bearer: b } = s, fit = fitOf(c, b), live = inPlay(c, b.header, b.jutsu), id = `craft:${c.id}`, words = WORDS[c.kind];
  const about = c.kind === "jutsu" ? [`${c.rank}-rank`, c.natures[0] ? `${c.natures[0]} Release` : c.school, c.base ? `variant of ${c.base}` : "original"] : [CRAFT_NAME[c.kind], c.natures.join(" + "), c.tails ? `${c.tails} tail${c.tails > 1 ? "s" : ""}` : ""];
  // A sleeping bloodline can be told before its natures are ready; a technique has to pass the Forge as it is.
  const tell = !live && (fit.is === "ready" || (fit.is === "waiting" && c.kind === "blood")), todo = fit.checks.filter((x) => x.is !== "ok");
  const mark = live ? `<span class="nlw-good">In play</span>` : fit.is === "ready" ? `<span class="nlw-good">Ready</span>` : fit.is === "waiting" ? `<span class="nlw-warn">Not yet</span>` : `<span class="nlw-bad">Change it</span>`;
  const editing = s.look?.key === craftLook(c);
  return `<li class="nlw-scroll-j"><details data-fold="${esc(id)}"${editing || (s.open[id] ?? newest) ? " open" : ""}><summary class="nlw-scroll-j__top nlw-card__h"><span class="nlw-rank r-${c.rank ?? "x"}" aria-hidden="true">${c.rank ?? { blood: "血", eyes: "眼", sage: "仙", mode: "気", beast: "獣", jutsu: "術" }[c.kind]}</span><span class="nlw-card__t"><b>${esc(c.name)}</b><small>${esc(about.filter(Boolean).join(" · "))}</small></span>${mark}</summary>
    <div class="nlw-scroll-j__paper"><div>${renderCraft(c, b.header, s.looks, s.look)}
    ${todo.length && !live ? renderFit({ is: fit.is, checks: todo }) : ""}<p class="nlw-made">${esc(c.does ?? "")}</p>
    ${line("From", c.kind === "jutsu" ? "" : [SOURCES[c.from ?? SOURCES_FOR[c.kind][0]!], c.origin].filter(Boolean).join(": "))}${c.kind === "jutsu" ? line("Reach", REACH[c.reach ?? "one"][0]) + line("Cost", `${c.cost ?? baseGuess(c.rank ?? "C")} base`) + line("Seals", c.seals) : ""}
    ${line("Needs", c.needs)}${line("Price", c.price)}${line(words.weak!.label, c.weak)}
    <div class="nlw-acts">${tell ? btn("craft.say", c.kind === "jutsu" ? "Take it to the Forge" : "Bring it into the story", { id: c.id }, "nlw-btn--main") : ""}<span class="nlw-gap"></span>${btn("edit", "Edit", { target: id })}</div></div></div></details></li>`;
}
export function renderMade(s: Shelf, edit: CraftEdit | null): string {
  const list = [...s.crafts].reverse().map((c, i) => (edit?.id === c.id ? `<li>${craftForm(edit, s.bearer)}</li>` : made(c, s, !i))).join("");
  return `${edit && !edit.id ? craftForm(edit, s.bearer) : ""}${list ? `<ul class="nlw-cards">${list}</ul>` : edit ? "" : `<p class="nlw-empty">Nothing here yet. Make a jutsu, a kekkei genkai, a dōjutsu, a sage mode, a chakra mode or a beast of your own.</p>`}`;
}
