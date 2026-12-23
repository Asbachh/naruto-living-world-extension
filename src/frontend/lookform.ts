import { type BeastLook, type EyeLook, type EyesLook, MARKS, MIXABLE, type Mixable, PATTERNS, type PowerLook, PUPILS, type SealLook, SHAPES, SIDES, type Side, TAIL_KINDS } from "../shared/looks";
import { btn, esc } from "./html";

/** The form that designs an eye, beast, sage mode or seal. The drawing above it follows every change. */

/** A design being edited; `side` is the eye its fields belong to. */
export interface LookEdit { key: string; draft: PowerLook; side: Side }
export const lookKey = (editing: string | null) => (editing?.startsWith("look:") ? editing.slice(5) : null);
export const hasEyes = (key: string) => /^(?:eyes|sage):/.test(key);

/** Colours of the drawing as it stands, so an unset colour field starts from what the player sees. */
export type Shades = Record<string, string>;

const EYES: Record<Mixable, string> = { sharingan: "Sharingan", mangekyo: "Mangekyō", rinnegan: "Rinnegan", rinnesharingan: "Rinne Sharingan", byakugan: "Byakugan", tenseigan: "Tenseigan", ketsuryugan: "Ketsuryūgan", toad: "Toad Sage", snake: "Snake Sage", sixpaths: "Six Paths Sage" };
export const TOAD_PAINT = "#b8470f", SNAKE_PAINT = "#4d2766", SNAKE_WHITE = "#17101c";
export const PRESETS: Array<[string, EyeLook]> = [
  ["Rinnegan + Sharingan + Six Paths", { mix: ["rinnegan", "sharingan", "sixpaths"], tomoe: 6 }],
  ["Sharingan + Rinnegan + Six Paths, red", { mix: ["sharingan", "rinnegan", "sixpaths"], tomoe: 6 }],
  ["Six-tomoe Rinnegan", { mix: ["rinnegan", "sharingan"], tomoe: 6 }],
  ["Rinne Sharingan", { mix: ["rinnesharingan"] }],
  ["Six Paths Sage", { mix: ["sixpaths"] }],
  ["Toad Sage", { mix: ["toad"], skin: TOAD_PAINT }],
  ["Toad Sage with a tailed beast", { mix: ["toad"], pupil: "cross", iris: "#e8761c", skin: TOAD_PAINT }],
  ["Snake Sage", { mix: ["snake"], white: SNAKE_WHITE, skin: SNAKE_PAINT }],
];
const SIDE: Record<Side, string> = { both: "Both", right: "Right", left: "Left", brow: "Third" };
const PUPIL: Record<string, string> = { none: "None", round: "Round", slit: "Slit", bar: "Toad bar", cross: "Cross" };
const TAIL: Record<string, string> = { fur: "Fur", sand: "Sand", flame: "Flame", shrimp: "Shrimp", spike: "Spiked", silk: "Silky", slug: "Slug", wing: "Wings", tentacle: "Tentacles", leaf: "Broad" };

const upper = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const pick = (field: string, label: string, list: ReadonlyArray<readonly [string, string]>, now: unknown) =>
  `<label>${label}<select data-look="${field}"><option value="">Automatic</option>${list.map(([v, t]) => `<option value="${v}"${String(now ?? "") === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>`;
const named = (list: readonly string[], names: Record<string, string> = {}) => list.map((v) => [v, names[v] ?? upper(v)] as const);
const upTo = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => [String(lo + i), String(lo + i)] as const);
const colour = (field: string, label: string, now: string | undefined, shown: string) =>
  `<div class="nlw-hue"><label><input type="color" data-look="${field}" value="${now ?? shown}">${label}</label><button type="button" class="nlw-btn nlw-btn--sq" data-act="look.auto" data-field="${field}" aria-label="${label}: back to automatic"${now ? "" : " hidden"}>↺</button></div>`;

function eyeFields(look: EyesLook, side: Side, shades: Shades): string {
  const l = look[side] ?? {};
  const tabs = SIDES.map((s) => `<button type="button" class="nlw-seg" data-act="look.side" data-side="${s}" aria-pressed="${s === side}">${SIDE[s]}${look[s] ? " •" : ""}</button>`).join("");
  return `<div class="nlw-segs nlw-segs--4" role="group" aria-label="Eye to change">${tabs}</div>
    <label class="nlw-lab">Start from<select data-look-preset><option value="">Choose a design</option>${PRESETS.map(([name], i) => `<option value="${i}">${name}</option>`).join("")}</select></label>
    <fieldset class="nlw-mix"><legend>Blend up to four. The first one sets the colour.</legend>${MIXABLE.map((m) => `<label${l.mix?.[0] === m ? ` class="first"` : ""}><input type="checkbox" data-look="mix" value="${m}"${l.mix?.includes(m) ? " checked" : ""}>${EYES[m]}</label>`).join("")}</fieldset>
    <div class="nlw-fields">${pick("pupil", "Pupil", named(PUPILS, PUPIL), l.pupil)}${pick("tomoe", "Tomoe", upTo(0, 9), l.tomoe)}${pick("pattern", "Pattern", named(PATTERNS), l.pattern)}${pick("points", "Pattern arms", upTo(2, 8), l.points)}${pick("rings", "Rings", upTo(0, 4), l.rings)}</div>
    <div class="nlw-hues">${colour("iris", "Iris", l.iris, shades.iris!)}${colour("ink", "Lines", l.ink, shades.ink!)}${colour("white", "White of the eye", l.white, shades.white!)}${colour("skin", "Eyelids", l.skin, shades.skin!)}</div>
    ${side === "brow" && !l.mix?.length ? `<p class="nlw-dim">Tick an eye or choose a design to open a third eye.</p>` : ""}`;
}

export function lookForm(e: LookEdit, shades: Shades): string {
  const beast = e.draft as BeastLook, seal = e.draft as SealLook;
  const inner = hasEyes(e.key) ? eyeFields(e.draft, e.side, shades)
    : e.key.startsWith("beast:") ? `<div class="nlw-fields">${pick("shape", "Body", named(SHAPES), beast.shape)}${pick("tails", "Tails", named(TAIL_KINDS, TAIL), beast.tails)}</div><div class="nlw-hues">${colour("hide", "Hide", beast.hide, shades.hide!)}${colour("eyes", "Eyes", beast.eyes, shades.eyes!)}</div>`
    : `<div class="nlw-fields">${pick("mark", "Mark", named(MARKS), seal.mark)}</div><div class="nlw-hues">${colour("ink", "Mark colour", seal.ink, shades.ink!)}${colour("glow", "Glow", seal.glow, shades.glow!)}</div>`;
  return `<form class="nlw-form nlw-look" data-form="look" data-key="${esc(e.key)}"><b>Change look</b>${inner}<p class="nlw-dim">Only the picture changes. The story and the rules stay as they are.</p><p class="nlw-bad" role="alert" hidden></p>
    <div class="nlw-acts"><button type="submit" class="nlw-btn nlw-btn--main">Save</button>${btn("cancel", "Cancel")}<span class="nlw-gap"></span>${btn("look.reset", "Clear all")}</div></form>`;
}

/** Puts one changed field into the draft. A blank value goes back to automatic. */
export function setField(e: LookEdit, field: string, value: string, on = true): void {
  const eyes = hasEyes(e.key);
  const to = (eyes ? ((e.draft as EyesLook)[e.side] ??= {}) : e.draft) as Record<string, unknown>;
  if (field === "mix") {
    const now = ((to.mix as string[] | undefined) ?? []).filter((m) => m !== value);
    to.mix = on ? [...now, value].slice(0, 4) : now;
    if (!(to.mix as string[]).length) delete to.mix;
  } else if (!value) delete to[field];
  else to[field] = /^(?:points|rings|tomoe)$/.test(field) ? Number(value) : value;
  if (eyes && !Object.keys(to).length) delete (e.draft as EyesLook)[e.side];
}
