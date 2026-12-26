import { autoWords } from "../shared/describe";
import { type Aura, AURAS, covered, type EyeLook, type EyesLook, type Field, type Form, FORMS, kindOf, locksOf, MARKS, MAX_WORDS, noRoom, PATTERNS, type PowerLook, SHAPES, SIDES, type Side, TAIL_KINDS, tidyEye, tomoeFor } from "../shared/looks";
import type { Sketch } from "../shared/sketch";
import { thumb } from "./eyes";
import { btn, esc } from "./html";

/** The form that designs how a power looks: predefined parts, a drawing, and the note that goes with it. The picture above it follows every change. */

/** A design being edited; `side` is the eye its fields belong to. */
export interface LookEdit { key: string; draft: PowerLook; side: Side; more: boolean }
export const lookKey = (editing: string | null) => (editing?.startsWith("look:") ? editing.slice(5) : null);
export const hasEyes = (key: string) => /^(?:eyes|sage):/.test(key);

/** What the form needs to know about the drawing as it stands. */
export interface Sheet {
  /** Colours in use, so an unset colour starts from what the player sees. */
  shades: Record<string, string>;
  /** The eyes under the fields, from the design or else the header. */
  base?: readonly string[];
  /** Whose Mangekyō to show in the list. */
  wearer?: string;
  /** The predefined picture in use while the player hasn't picked one. */
  auto?: string;
}

export const TOAD_PAINT = "#b8470f", SNAKE_PAINT = "#4d2766", SNAKE_WHITE = "#17101c";
/** Every eye to pick from. Each is complete, so a tap always gives a clean one. */
export const EYES: Array<[string, EyeLook]> = [
  ["Rinnegan, Sharingan and Six Paths", { mix: ["rinnegan", "sharingan", "sixpaths"], tomoe: 6 }],
  ["The same in red", { mix: ["sharingan", "rinnegan", "sixpaths"], tomoe: 6 }],
  ["Six-tomoe Rinnegan", { mix: ["rinnegan", "sharingan"], tomoe: 6 }],
  ["Rinne Sharingan", { mix: ["rinnesharingan"] }],
  ["Rinnegan", { mix: ["rinnegan"] }],
  ["Sharingan", { mix: ["sharingan"] }],
  ["Mangekyō", { mix: ["mangekyo"] }],
  ["Byakugan", { mix: ["byakugan"] }],
  ["Tenseigan", { mix: ["tenseigan"] }],
  ["Ketsuryūgan", { mix: ["ketsuryugan"] }],
  ["Six Paths Sage", { mix: ["sixpaths"] }],
  ["Toad Sage", { mix: ["toad"], skin: TOAD_PAINT }],
  ["Toad Sage with a tailed beast", { mix: ["toad"], pupil: "cross", iris: "#e8761c", skin: TOAD_PAINT }],
  ["Snake Sage", { mix: ["snake"], white: SNAKE_WHITE, skin: SNAKE_PAINT }],
];
const SIDE: Record<Side, string> = { both: "Both", right: "Right", left: "Left", brow: "Third" };
const TAIL: Record<string, string> = { fur: "Fur", sand: "Sand", flame: "Flame", shrimp: "Shrimp", spike: "Spiked", silk: "Silky", slug: "Slug", wing: "Wings", tentacle: "Tentacles", leaf: "Broad" };
const PUPILS: Array<[string, string, string]> = [["", "Automatic", ""], ["round", "Round", `<circle r="4"/>`], ["slit", "Slit", `<path d="M0-8C3-3 3 3 0 8-3 3-3-3 0-8z"/>`], ["bar", "Toad bar", `<rect x="-8" y="-2.500" width="16" height="5" rx="1.500"/>`], ["cross", "Cross", `<path d="M0-8C3-3 3 3 0 8-3 3-3-3 0-8z"/><rect x="-8" y="-2.500" width="16" height="5" rx="1.500"/>`]];
const SWATCHES: Array<[string, string]> = [["Red", "#d3141a"], ["Orange", "#e8761c"], ["Gold", "#eba61f"], ["Green", "#2f9a4c"], ["Teal", "#1f9c95"], ["Blue", "#2769d0"], ["Violet", "#7a3fc0"], ["Pink", "#d44a8a"], ["White", "#c3c9d8"], ["Black", "#2c2733"]];

const upper = (s: string) => s[0]!.toUpperCase() + s.slice(1);
/** A list to choose from. A locked one says why instead, and so does a choice that doesn't fit. */
const pick = (field: string, label: string, list: ReadonlyArray<readonly [string, string]>, now: unknown, lock?: string, bar: (value: string) => string = () => "") =>
  `<label${lock ? ` class="locked"` : ""}>${label}<select data-look="${field}"${lock ? " disabled" : ""}><option value="">${lock ?? "Automatic"}</option>${lock ? "" : list.map(([v, t]) => { const why = bar(v); return `<option value="${v}"${String(now ?? "") === v ? " selected" : ""}${why ? " disabled" : ""}>${t}${why ? ` (${why})` : ""}</option>`; }).join("")}</select></label>`;
const named = (list: readonly string[], names: Record<string, string> = {}) => list.map((v) => [v, names[v] ?? upper(v)] as const);
const counts = (list: readonly number[]) => list.map((n) => [String(n), n ? String(n) : "None"] as const);
const auto = (field: string, label: string, set: boolean) => `<button type="button" class="nlw-btn nlw-btn--sq" data-act="look.set" data-field="${field}" data-value="" aria-label="${label}: back to automatic"${set ? "" : " hidden"}>↺</button>`;
const colour = (field: string, label: string, now: string | undefined, shown: string, lock?: string) =>
  `<div class="nlw-hue${lock ? " locked" : ""}"><label><input type="color" data-look="${field}" value="${now ?? shown}"${lock ? " disabled" : ""}><span>${label}${lock ? `<small>${lock}</small>` : ""}</span></label>${auto(field, label, !!now && !lock)}</div>`;
/** The main colour: ten to tap, or any other from the picker. */
const colours = (field: string, label: string, now: string | undefined, shown: string, off = "") =>
  `<div class="nlw-dyes" role="group" aria-label="${label}"><span>${label}</span>${SWATCHES.map(([name, hex]) => `<button type="button" data-act="look.set" data-field="${field}" data-value="${hex}" style="background:${hex}" aria-label="${name}" title="${name}" aria-pressed="${now === hex}"${off}></button>`).join("")}<input type="color" data-look="${field}" value="${now ?? shown}" aria-label="${label}: any colour" title="Any colour"${off}>${auto(field, label, !!now && !off)}</div>`;

/** The design in the open fields: this eye's own, or the one it shares. */
export const sideLook = (look: EyesLook, side: Side): EyeLook => look[side] ?? (side === "brow" ? {} : look.both) ?? {};
/** The listed eye a design came from; the most exact match wins. */
function chosenEye(l: EyeLook): number {
  const fits = EYES.map(([, e], i) => [i, Object.entries(e).filter(([k, v]) => JSON.stringify(l[k as keyof EyeLook]) === JSON.stringify(v)).length, Object.keys(e).length] as const).filter(([i]) => JSON.stringify(EYES[i]![1].mix) === JSON.stringify(l.mix));
  return fits.sort((a, b) => b[1] / b[2] - a[1] / a[2] || b[1] - a[1])[0]?.[0] ?? -1;
}

function eyeFields(e: LookEdit, s: Sheet): string {
  const look = e.draft as EyesLook, side = e.side, base = s.base ?? [];
  const l = tidyEye(base, sideLook(look, side)), locks = locksOf(base, l), on = chosenEye(l), shut = side === "brow" && !l.mix;
  // A drawing on its own sheet is all there is to see, so nothing under it can be picked.
  const hid = covered(l), off = hid ? " disabled" : "", under = hid ? "Under your drawing" : undefined, bar = (field: string) => (value: string) => noRoom(base, l, field, value);
  const unfit = PUPILS.map(([v]) => (hid || locks.pupil ? off || " disabled" : bar("pupil")(v) ? " disabled" : "")), why = hid ? "" : locks.pupil ?? PUPILS.map(([v]) => bar("pupil")(v)).find(Boolean) ?? "";
  const tabs = SIDES.map((x) => `<button type="button" class="nlw-seg" data-act="look.side" data-side="${x}" aria-pressed="${x === side}">${SIDE[x]}${look[x] ? " •" : ""}</button>`).join("");
  const first = side === "brow" ? "No third eye" : "Automatic";
  const list = `<button type="button" data-act="look.eye" data-eye="" aria-pressed="${!l.mix}" aria-label="${first}" title="${first}"${off}><i>${side === "brow" ? "None" : "Auto"}</i></button>${EYES.map(([name, eye], i) => `<button type="button" data-act="look.eye" data-eye="${i}" aria-pressed="${i === on}" aria-label="${name}" title="${name}"${off}>${thumb(eye, s.wearer ?? "", `nlw-th${i}`)}</button>`).join("")}`;
  const own = side !== "both" && look[side] && side !== "brow" ? `<div class="nlw-acts">${btn("look.same", "Use the design for both")}</div>` : "";
  return `<div class="nlw-segs nlw-segs--4" role="group" aria-label="Eye to change">${tabs}</div>
    <div class="nlw-eyelist" role="group" aria-label="Eye">${list}</div><p class="nlw-eyename">${hid ? "Your own drawing" : l.mix ? EYES[on]?.[0] ?? "Your own blend" : first}</p>${hid ? `<p class="nlw-dim nlw-small">It covers the whole iris, so the parts under it are locked. Remove it, or draw on the predefined eye instead, to use them.</p>` : ""}${shut && !hid ? "" : `
    <div class="nlw-pupils" role="group" aria-label="Pupil"><span>Pupil</span>${PUPILS.map(([v, name, icon], i) => `<button type="button" class="nlw-seg" data-act="look.set" data-field="pupil" data-value="${v}" aria-pressed="${(l.pupil ?? "") === v}" aria-label="${name}" title="${name}"${unfit[i]}>${icon ? `<svg viewBox="-10 -10 20 20" aria-hidden="true">${icon}</svg>` : "Auto"}</button>`).join("")}</div>${why ? `<p class="nlw-why">${why}.</p>` : ""}
    ${colours("iris", "Colour", l.iris, s.shades.iris!, l.art?.bg ? off : "")}
    <details class="nlw-more" data-more${e.more ? " open" : ""}><summary>Fine details</summary>
      <div class="nlw-fields">${pick("pattern", "Pattern", named(PATTERNS), l.pattern, under ?? locks.pattern, bar("pattern"))}${pick("points", "Pattern arms", counts([2, 3, 4, 5, 6, 7, 8]), l.points, under ?? locks.points, bar("points"))}${pick("tomoe", "Tomoe", counts(tomoeFor(base)), l.tomoe, under ?? locks.tomoe, bar("tomoe"))}${pick("rings", "Rings", counts([0, 1, 2, 3, 4]), l.rings, under ?? locks.rings, bar("rings"))}</div>
      <div class="nlw-hues">${colour("ink", "Lines", l.ink, s.shades.ink!, under)}${colour("white", "White of the eye", l.white, s.shades.white!, hid ? undefined : locks.white)}${colour("skin", "Eyelids", l.skin, s.shades.skin!)}</div></details>`}${own}`;
}

/** What each predefined picture shows, as a small sign to tap. */
const FORM_SIGN: Record<Form, [string, string]> = {
  ball: ["Ball", "M12 4a8 8 0 1 0 .1 0zM8 10q4-4 8 0M7 14q5 4 10 0"], stream: ["Stream", "M3 12L21 5M3 12L21 12M3 12L21 19"], wave: ["Wave", "M3 20C9 20 11 14 9 10 7 7 3 9 5 12M9 10C10 4 19 4 21 12"], wall: ["Wall", "M4 20V9l3-3 3 3v11M10 20V7l3-3 3 3v13M16 20v-9l2-2 2 2v9"],
  dragon: ["Dragon", "M3 20C10 20 9 14 6 12S6 5 12 6 15 13 19 12M19 12l3-3M17 9l4 3-4 3"], blades: ["Blades", "M7 4q7 8 0 16M13 4q7 8 0 16"], spikes: ["Spikes", "M3 20L7 8l3 12M8 20L13 3l3 17M14 20l5-11 2 11"], storm: ["Storm", "M3 5h18M5 9h14M7 13h9M10 17h5M12 21h1"],
  bolt: ["Lightning", "M14 2L6 13h6l-3 9 9-13h-6z"], roots: ["Roots", "M12 21V11M12 14L6 8V3M12 12l6-6V3M12 11L9 5M12 17l7-4"], mist: ["Mist", "M3 8q4-3 8 0t10 0M3 13q4-3 8 0t10 0M3 18q4-3 8 0t10 0"], swarm: ["Swarm", "M5 7l2 3M12 4l2 3M18 8l2 3M4 14l2 3M10 12l2 3M16 15l2 3M10 19l2 2"],
  seal: ["Seal", "M12 3a9 9 0 1 0 .1 0zM12 7l4.500 8h-9zM12 17V7"], strike: ["Impact", "M12 2v6M12 16v6M2 12h6M16 12h6M5 5l4 4M15 15l4 4M19 5l-4 4M9 15l-4 4"],
};
const AURA_SIGN: Record<Aura, [string, string]> = {
  flame: ["Flames", "M12 21C5 21 5 13 9 10c0 3 2 3 2 1 0-3-1-5 2-8 0 5 6 6 6 12 0 4-3 6-7 6z"], bolts: ["Lightning", "M14 2L6 13h6l-3 9 9-13h-6z"], mist: ["Mist", "M3 8q4-3 8 0t10 0M3 13q4-3 8 0t10 0M3 18q4-3 8 0t10 0"], wings: ["Wings", "M12 12C9 4 3 3 2 6c0 5 5 7 10 6zM12 12c3-8 9-9 10-6 0 5-5 7-10 6zM12 12c-4 1-7 4-5 8 3 0 5-4 5-8zM12 12c4 1 7 4 5 8-3 0-5-4-5-8z"],
  giant: ["Giant", "M12 3a3 3 0 1 0 .1 0zM5 21c0-8 2-11 7-11s7 3 7 11M9 14h6M9 17h6"], petals: ["Petals", "M6 4q4 3 0 7-4-3 0-7zM17 8q4 3 0 7-4-3 0-7zM9 14q4 3 0 7-4-3 0-7z"], marks: ["Markings", "M12 2v6M8 9q4-3 8 0M6 21V12M18 21V12M12 12v9"],
};
const signs = <T extends string>(field: string, label: string, list: readonly T[], sign: Record<T, [string, string]>, now: T | undefined, auto: string | undefined) =>
  `<div class="nlw-signs" role="group" aria-label="${label}">${list.map((v) => `<button type="button" data-act="look.set" data-field="${field}" data-value="${v}" aria-pressed="${(now ?? auto) === v}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${sign[v][1]}"/></svg>${sign[v][0]}</button>`).join("")}</div>`;

function fieldsFor(e: LookEdit, s: Sheet): string {
  const l = e.draft, { shades } = s, dye = (field: keyof PowerLook & string, label: string) => colours(field, label, l[field] as string | undefined, shades[field]!);
  switch (kindOf(e.key)) {
    case "eyes": case "sage": return eyeFields(e, s);
    case "beast": return `${dye("hide", "Hide")}<div class="nlw-fields">${pick("shape", "Body", named(SHAPES), l.shape)}${pick("tails", "Tails", named(TAIL_KINDS, TAIL), l.tails)}</div>${dye("eyes", "Eyes")}`;
    case "cloak": return `${dye("hide", "Chakra")}<div class="nlw-fields">${pick("shape", "Shape of it", named(SHAPES), l.shape)}${pick("tails", "Tails", named(TAIL_KINDS, TAIL), l.tails)}</div>`;
    case "gates": return `${dye("glow", "Chakra")}${dye("body", "Skin")}${dye("steam", "Steam")}`;
    case "mode": return `${signs("aura", "What surrounds the body", AURAS, AURA_SIGN, l.aura, s.auto)}${dye("hue", "Chakra")}${dye("core", "Heart")}${dye("body", "Skin")}`;
    case "jutsu": case "blood": return `${signs("form", "Picture", FORMS, FORM_SIGN, l.form, s.auto)}${dye("hue", "Colour")}${dye("core", "Core")}`;
    default: return `<div class="nlw-fields">${pick("mark", "Mark", named(MARKS), l.mark)}</div>${dye("ink", "Mark")}${dye("glow", "Glow")}`;
  }
}
/** Buttons for the drawing on one sheet: the iris of the eye in the fields, or the whole picture. */
function drawing(sheet: "iris" | "sheet", label: string, has: boolean, main = true): string {
  return `<div class="nlw-pen">${btn("look.draw", `${has ? "Change the drawing" : "Draw"} ${label}`, { sheet }, main && !has ? "nlw-btn--main" : "")}${has ? btn("look.wipe", "Remove it", { sheet }) : ""}</div>`;
}
export function lookForm(e: LookEdit, s: Sheet): string {
  const eye = hasEyes(e.key), auto = autoWords(e.key, { ...e.draft, words: undefined }), own = sideLook(e.draft, e.side);
  const which = { both: "on both irises", right: "on the right iris", left: "on the left iris", brow: "on the third eye" }[e.side];
  return `<form class="nlw-form nlw-look" data-form="look" data-key="${esc(e.key)}"><div class="nlw-pens">${eye ? drawing("iris", which, !!own.art) : ""}${drawing("sheet", eye ? "on the whole picture" : "it yourself", !!e.draft.art, !eye)}</div>
    <p class="nlw-dim nlw-small">Draw on a blank sheet or over the predefined picture, or just pick below.</p>${fieldsFor(e, s)}
    <label class="nlw-words">How it looks<textarea data-look="words" rows="3" maxlength="${MAX_WORDS}" placeholder="${esc(auto || "Pick or draw something and this fills itself in. Or write it yourself.")}">${esc(e.draft.words ?? "")}</textarea></label>
    <p class="nlw-dim nlw-small">Saved with the design and told to the AI, so the story describes it this way. ${e.draft.words ? "" : "Left empty, it is worked out from the picture, as above."}</p>
    <p class="nlw-bad" role="alert" hidden></p>
    <div class="nlw-acts"><button type="submit" class="nlw-btn nlw-btn--main">Save</button>${btn("cancel", "Cancel")}<span class="nlw-gap"></span>${btn("look.reset", "Clear all")}</div></form>`;
}
/** Puts a drawing on its sheet, or takes it off. */
export function setArt(e: LookEdit, sheet: string, art: Sketch | null): void {
  if (sheet !== "iris") {
    if (art) e.draft.art = art; else delete e.draft.art;
    return;
  }
  const l = structuredClone(sideLook(e.draft, e.side));
  if (art) l.art = art; else delete l.art;
  setSide(e, l);
}
export const artOn = (e: LookEdit, sheet: string): Sketch | null => (sheet === "iris" ? sideLook(e.draft, e.side).art : e.draft.art) ?? null;

/** Puts one changed field into the draft. A blank value goes back to automatic. `base` is the eye under the fields. */
export function setField(e: LookEdit, field: string, value: string, base: readonly string[] = []): void {
  const set = (to: Record<string, unknown>) => {
    if (!value) delete to[field];
    else to[field] = /^(?:points|rings|tomoe)$/.test(field) ? Number(value) : value;
  };
  if (!hasEyes(e.key) || field === "words") return set(e.draft as Record<string, unknown>);
  // The first change to one eye starts from the design it shared.
  const l = structuredClone(sideLook(e.draft, e.side));
  set(l as Record<string, unknown>);
  setSide(e, tidyEye(base, l));
}
/** Swaps in a listed eye, or null for automatic. The drawing on it stays. */
export function setEye(e: LookEdit, at: number | null): void {
  const { art } = sideLook(e.draft, e.side);
  setSide(e, { ...(at === null ? {} : structuredClone(EYES[at]?.[1] ?? {})), ...(art ? { art } : {}) });
}
function setSide(e: LookEdit, l: EyeLook): void {
  const draft = e.draft as EyesLook, shared = e.side === "left" || e.side === "right" ? draft.both : undefined;
  if (Object.keys(l).length) draft[e.side] = l;
  else if (shared) draft[e.side] = { bare: true }; // automatic, though the other eye isn't
  else delete draft[e.side];
}
/** Gives one eye the shared design again. */
export const sameAsBoth = (e: LookEdit) => void delete (e.draft as EyesLook)[e.side];
