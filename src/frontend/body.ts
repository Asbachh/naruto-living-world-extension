import { WOUND_RULES } from "../shared/conditions";
import type { Header, Region, Wound } from "../shared/types";
import { btn, esc } from "./html";
import { auraOf, auraStyle } from "./powers";
import type { Looks } from "../shared/looks";

export const WOUND_CLASS = { Raw: "raw", Treated: "treated", "Medical-Healed": "healed", Permanent: "perm" } as const;
const REGION_NAME: Record<Region, string> = { head: "Head", torso: "Torso", larm: "Left arm", rarm: "Right arm", lleg: "Left leg", rleg: "Right leg" };

const ARM = `<path d="M78 46q10 1 12 13l5 29 6 28q2 8-3 12-5 1-6-6l-7-29-7-25z"/>`;
const LEG = `<path d="M61 115q8 2 15-1l1 27-3 28-1 31 7 9q0 5-8 5h-9l0-44-2-29z"/>`;
const flip = (path: string) => `<g transform="matrix(-1 0 0 1 120 0)">${path}</g>`;
/** The figure faces the viewer, so its left side is on the right. */
const SHAPES: Record<Region, string> = {
  head: `<path d="M54 33h12v11H54z"/><path d="M60 5c9 0 13 7 13 15S68 38 60 38 47 28 47 20 51 5 60 5z"/>`,
  torso: `<path d="M43 45q17-6 34 0l4 6-5 28-2 20 2 15q-16 6-32 0l2-15-2-20-5-28z"/>`,
  larm: ARM, rarm: flip(ARM), lleg: LEG, rleg: flip(LEG),
};

export const FIGURE = Object.values(SHAPES).join("");
/** The cursed seal's flame marks: from the neck and left shoulder at level 1, everywhere at level 2. */
const MARKS = `<g class="marks"><path d="M66 41q8 1 6 7 7-2 6 5-5-2-6 3-1-5-6-3 3-4-2-6 3-2 2-6zM80 56q7 4 3 10 7 1 4 8-3-4-6-1 1-6-3-7 4-4 2-10zM68 60q-2 7 3 9-5 2-3 8-6-4-4-9-3-3 4-8z"/><path class="more" d="M52 14q6 3 3 8 5 2 1 7-2-4-5-3 2-6 1-12zM48 58q6 5 2 10 6 3 1 9-3-4-6-2 3-8 3-17zM62 84q6 4 2 9 6 4 0 10-2-5-6-4 4-7 4-15zM33 64q5 5 0 11 5 4-1 12-1-6-4-7 5-8 5-16zM93 92q6 5 2 10 5 4 0 9-2-5-5-5 4-7 3-14zM50 132q6 6 1 12 6 5 0 13-2-6-5-7 5-9 4-18zM72 146q-6 6-1 12-6 5 0 13 2-6 5-7-5-9-4-18z"/></g>`;

/** Where on the figure a wound's own words put it, for the left side; the right side is mirrored. */
const SPOTS: Record<"head" | "torso" | "arm" | "leg", Array<[RegExp, number, number]>> = {
  head: [[/eye|brow/i, 65, 19], [/\bears?\b|temple/i, 72, 21], [/neck|throat/i, 60, 40], [/jaw|lip|mouth|chin/i, 60, 32], [/face|cheek|nose/i, 64, 26], [/./, 60, 11]],
  torso: [[/chest|heart|lung/i, 64, 59], [/rib/i, 70, 74], [/side|flank/i, 73, 88], [/stomach|belly|abdomen|gut|organ/i, 60, 92], [/waist/i, 60, 106], [/./, 60, 70]],
  arm: [[/shoulder|collarbone/i, 81, 52], [/forearm/i, 94, 100], [/wrist/i, 97, 111], [/hand|finger|thumb|palm|knuckle/i, 98, 122], [/elbow/i, 91, 84], [/./, 88, 68]],
  leg: [[/hip/i, 71, 119], [/knee/i, 69, 156], [/shin|calf|calves/i, 69, 178], [/ankle/i, 69, 200], [/foot|feet|toe/i, 74, 210], [/./, 69, 136]],
};
export function spotOf(text: string, region: Region): [number, number] {
  const part = region === "head" || region === "torso" ? region : region.endsWith("arm") ? "arm" : "leg";
  const [, x, y] = SPOTS[part].find(([re]) => re.test(text))!;
  const right = part === "arm" || part === "leg" ? region.startsWith("r") : /\bright\b/i.test(text);
  return [right ? 120 - x : x, y];
}

function figure(wounds: Wound[], picked: Region | null, aura: string): string {
  const worst = (r: Region) => (["Raw", "Treated", "Permanent", "Medical-Healed"] as const).find((t) => wounds.some((w) => w.tag === t && w.regions.includes(r)));
  const parts = (Object.keys(SHAPES) as Region[]).map((r) => {
    const t = worst(r);
    return `<g class="part ${t ? WOUND_CLASS[t] : ""}" data-part="${r}" role="button" tabindex="0" aria-pressed="${r === picked}" aria-label="${REGION_NAME[r]}: ${t ?? "unhurt"}"><title>${REGION_NAME[r]}: ${t ?? "unhurt"}</title>${SHAPES[r]}</g>`;
  }).join("");
  // Wider than the limbs, so a thumb can hit them; it lies under the parts.
  const reach = (Object.keys(SHAPES) as Region[]).map((r) => `<g class="reach" data-part="${r}">${SHAPES[r]}</g>`).join("");
  const taken: Array<[number, number]> = [];
  const dots = wounds.flatMap((w, i) => w.regions.map((r) => {
    let [x, y] = spotOf(w.text, r);
    while (taken.some(([a, b]) => Math.hypot(a - x, b - y) < 14)) y += 14;
    taken.push([x, y]);
    return `<g class="dot ${WOUND_CLASS[w.tag]}" data-part="${r}" transform="translate(${x} ${y})"><circle r="7.5"/><text y="3.8" text-anchor="middle">${i + 1}</text></g>`;
  })).join("");
  return `<svg viewBox="8 0 104 220" role="group" aria-label="Body. Pick a part to see its wounds">
    ${aura ? `<g class="aura">${FIGURE}</g>` : ""}${reach}${parts}${aura.includes("marked") ? MARKS : ""}<path class="line" d="M47 17q13-5 26 0M60 52v24M50 74q10 5 20 0M46 103q14 4 28 0"/><path class="plate" d="M53 12.6q7-2 14 0v5.2q-7-2-14 0z"/>${dots}</svg>`;
}

const STEPS = ["Raw", "Treated", "Healed"];
function wound(w: Wound, i: number, since: string): string {
  const at = w.tag === "Raw" ? 0 : w.tag === "Treated" ? 1 : 2;
  const track = w.tag === "Permanent" ? `<span class="nlw-tag">Permanent</span>`
    : `<span class="nlw-heal" role="img" aria-label="${w.tag}">${STEPS.map((s, n) => `<i class="${n < at ? "past" : n === at ? `at ${WOUND_CLASS[w.tag]}` : ""}">${s}</i>`).join("")}</span>`;
  // Triage entry: shattered bone and chakra-network damage are beyond field healing.
  const deep = /shatter|fractur|broken|\bbones?\b|chakra.?network|\bcoils?\b|tenketsu/i.test(w.text);
  const next = w.tag === "Raw" ? (deep ? "Needs days in hospital; field healing won't mend it." : "Needs treatment. Rest alone never closes it.")
    : w.tag === "Treated" ? "Rest, hospital care or medical ninjutsu mends it." : "";
  return `<li><span class="nlw-num ${WOUND_CLASS[w.tag]}">${i + 1}</span><div><div class="nlw-wound__h"><b>${esc(w.text.replace(/^./, (c) => c.toUpperCase()))}</b>${since}</div>${track}
    <div class="nlw-small">${WOUND_RULES[w.tag]}.${next ? ` ${next}` : ""}${w.regions.length ? "" : ` <span class="nlw-dim">The header doesn't say where.</span>`}</div></div>${w.tag === "Raw" ? btn("say", "Treat", { text: `I get my wound treated: ${w.text}.` }) : ""}</li>`;
}

/** The figure beside `aside` with every wound below. A picked part's wounds take the place of both. */
export function bodyPanel(h: Header, aside: string, picked: Region | null, since: (text: string) => string, looks: Looks = {}): string {
  const list = h.wounds.map((w, i) => ({ w, i })).filter(({ w }) => !picked || w.regions.includes(picked));
  const wounds = list.length ? `<ol class="nlw-wounds">${list.map(({ w, i }) => wound(w, i, since(w.text))).join("")}</ol>` : "";
  if (picked) aside = `<div class="nlw-picked"><h4 class="nlw-body__t">${REGION_NAME[picked]}</h4>${btn("part.all", "Back")}</div>${wounds || `<p class="nlw-good">No wounds here.</p>`}`;
  else if (!h.wounds.length) aside += `<p class="nlw-dim nlw-body__none">No wounds.</p>`;
  const aura = auraOf(h, looks);
  return `<div class="nlw-body${h.wounds.length ? "" : " whole"}${aura ? ` ${aura}` : ""}"${auraStyle(h, looks)}>${figure(h.wounds, picked, aura)}<div>${aside}</div></div>${picked ? "" : wounds}`;
}
