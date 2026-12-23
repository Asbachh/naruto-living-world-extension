import { type BeastLook, type EyeLook, type EyesLook, type Field, locksOf, MARKS, PATTERNS, type PowerLook, type SealLook, SHAPES, SIDES, type Side, TAIL_KINDS, tidyEye, tomoeFor } from "../shared/looks";
import { thumb } from "./eyes";
import { btn, esc } from "./html";

/** The form that designs an eye, beast, sage mode or seal. The drawing above it follows every change. */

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
/** A list to choose from. A locked one says why instead. */
const pick = (field: string, label: string, list: ReadonlyArray<readonly [string, string]>, now: unknown, lock?: string) =>
  `<label${lock ? ` class="locked"` : ""}>${label}<select data-look="${field}"${lock ? " disabled" : ""}><option value="">${lock ?? "Automatic"}</option>${lock ? "" : list.map(([v, t]) => `<option value="${v}"${String(now ?? "") === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>`;
const named = (list: readonly string[], names: Record<string, string> = {}) => list.map((v) => [v, names[v] ?? upper(v)] as const);
const counts = (list: readonly number[]) => list.map((n) => [String(n), n ? String(n) : "None"] as const);
const auto = (field: string, label: string, set: boolean) => `<button type="button" class="nlw-btn nlw-btn--sq" data-act="look.set" data-field="${field}" data-value="" aria-label="${label}: back to automatic"${set ? "" : " hidden"}>↺</button>`;
const colour = (field: string, label: string, now: string | undefined, shown: string) =>
  `<div class="nlw-hue"><label><input type="color" data-look="${field}" value="${now ?? shown}">${label}</label>${auto(field, label, !!now)}</div>`;
/** The main colour: ten to tap, or any other from the picker. */
const colours = (field: string, label: string, now: string | undefined, shown: string) =>
  `<div class="nlw-dyes" role="group" aria-label="${label}"><span>${label}</span>${SWATCHES.map(([name, hex]) => `<button type="button" data-act="look.set" data-field="${field}" data-value="${hex}" style="background:${hex}" aria-label="${name}" title="${name}" aria-pressed="${now === hex}"></button>`).join("")}<input type="color" data-look="${field}" value="${now ?? shown}" aria-label="${label}: any colour" title="Any colour">${auto(field, label, !!now)}</div>`;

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
  const tabs = SIDES.map((x) => `<button type="button" class="nlw-seg" data-act="look.side" data-side="${x}" aria-pressed="${x === side}">${SIDE[x]}${look[x] ? " •" : ""}</button>`).join("");
  const first = side === "brow" ? "No third eye" : "Automatic";
  const list = `<button type="button" data-act="look.eye" data-eye="" aria-pressed="${!l.mix}" aria-label="${first}" title="${first}"><i>${side === "brow" ? "None" : "Auto"}</i></button>${EYES.map(([name, eye], i) => `<button type="button" data-act="look.eye" data-eye="${i}" aria-pressed="${i === on}" aria-label="${name}" title="${name}">${thumb(eye, s.wearer ?? "", `nlw-th${i}`)}</button>`).join("")}`;
  const own = side !== "both" && look[side] && side !== "brow" ? `<div class="nlw-acts">${btn("look.same", "Use the design for both")}</div>` : "";
  return `<div class="nlw-segs nlw-segs--4" role="group" aria-label="Eye to change">${tabs}</div>
    <div class="nlw-eyelist" role="group" aria-label="Eye">${list}</div><p class="nlw-eyename">${l.mix ? EYES[on]?.[0] ?? "Your own blend" : first}</p>${shut ? "" : `
    <div class="nlw-pupils" role="group" aria-label="Pupil"><span>Pupil</span>${PUPILS.map(([v, name, icon]) => `<button type="button" class="nlw-seg" data-act="look.set" data-field="pupil" data-value="${v}" aria-pressed="${(l.pupil ?? "") === v}" aria-label="${name}" title="${name}">${icon ? `<svg viewBox="-10 -10 20 20" aria-hidden="true">${icon}</svg>` : "Auto"}</button>`).join("")}</div>
    ${colours("iris", "Colour", l.iris, s.shades.iris!)}
    <details class="nlw-more" data-more${e.more ? " open" : ""}><summary>Fine details</summary>
      <div class="nlw-fields">${pick("pattern", "Pattern", named(PATTERNS), l.pattern, locks.pattern)}${pick("points", "Pattern arms", counts([2, 3, 4, 5, 6, 7, 8]), l.points, locks.points)}${pick("tomoe", "Tomoe", counts(tomoeFor(base)), l.tomoe, locks.tomoe)}${pick("rings", "Rings", counts([0, 1, 2, 3, 4]), l.rings, locks.rings)}</div>
      <div class="nlw-hues">${colour("ink", "Lines", l.ink, s.shades.ink!)}${colour("white", "White of the eye", l.white, s.shades.white!)}${colour("skin", "Eyelids", l.skin, s.shades.skin!)}</div></details>`}${own}`;
}

export function lookForm(e: LookEdit, s: Sheet): string {
  const beast = e.draft as BeastLook, seal = e.draft as SealLook, { shades } = s;
  const inner = hasEyes(e.key) ? eyeFields(e, s)
    : e.key.startsWith("beast:") ? `${colours("hide", "Hide", beast.hide, shades.hide!)}<div class="nlw-fields">${pick("shape", "Body", named(SHAPES), beast.shape)}${pick("tails", "Tails", named(TAIL_KINDS, TAIL), beast.tails)}</div>${colours("eyes", "Eyes", beast.eyes, shades.eyes!)}`
    : `<div class="nlw-fields">${pick("mark", "Mark", named(MARKS), seal.mark)}</div>${colours("ink", "Mark", seal.ink, shades.ink!)}${colours("glow", "Glow", seal.glow, shades.glow!)}`;
  return `<form class="nlw-form nlw-look" data-form="look" data-key="${esc(e.key)}">${inner}<p class="nlw-bad" role="alert" hidden></p>
    <div class="nlw-acts"><button type="submit" class="nlw-btn nlw-btn--main">Save</button>${btn("cancel", "Cancel")}<span class="nlw-gap"></span>${btn("look.reset", "Clear all")}</div></form>`;
}

/** Puts one changed field into the draft. A blank value goes back to automatic. `base` is the eye under the fields. */
export function setField(e: LookEdit, field: string, value: string, base: readonly string[] = []): void {
  const set = (to: Record<string, unknown>) => {
    if (!value) delete to[field];
    else to[field] = /^(?:points|rings|tomoe)$/.test(field) ? Number(value) : value;
  };
  if (!hasEyes(e.key)) return set(e.draft as Record<string, unknown>);
  // The first change to one eye starts from the design it shared.
  const l = structuredClone(sideLook(e.draft, e.side));
  set(l as Record<string, unknown>);
  setSide(e, tidyEye(base, l));
}
/** Swaps in a listed eye, or null for automatic. */
export const setEye = (e: LookEdit, at: number | null) => setSide(e, at === null ? {} : structuredClone(EYES[at]?.[1] ?? {}));
function setSide(e: LookEdit, l: EyeLook): void {
  const draft = e.draft as EyesLook, shared = e.side === "left" || e.side === "right" ? draft.both : undefined;
  if (Object.keys(l).length) draft[e.side] = l;
  else if (shared) draft[e.side] = { bare: true }; // automatic, though the other eye isn't
  else delete draft[e.side];
}
/** Gives one eye the shared design again. */
export const sameAsBoth = (e: LookEdit) => void delete (e.draft as EyesLook)[e.side];
