import { covered, type EyeLook, type EyesLook, type Form, type Aura, kindOf, type LookKind, type PowerLook, SIDES, type TailKind } from "./looks";
import { colourName, joined, sketchWords, withA } from "./sketch";

/** Puts a design into words: the note a player reads under the picture, and the one the AI gets. */

const MIX: Record<string, string> = { sharingan: "Sharingan", mangekyo: "Mangekyō Sharingan", rinnegan: "Rinnegan", rinnesharingan: "Rinne Sharingan", byakugan: "Byakugan", tenseigan: "Tenseigan", ketsuryugan: "Ketsuryūgan", toad: "Toad Sage", snake: "Snake Sage", sixpaths: "Six Paths Sage" };
const PATTERN: Record<string, string> = { pinwheel: "pinwheel", star: "star", petals: "flower", crescents: "ring of crescents", spiral: "spiral", diamonds: "ring of diamonds", trident: "trident pattern", blades: "wheel of blades", heaven: "ring of three tomoe", earth: "ring of three bars" };
const PUPIL: Record<string, string> = { none: "no pupil", round: "a round pupil", slit: "a slit pupil", bar: "a toad's bar for a pupil", cross: "a cross-shaped pupil" };
const TAIL: Record<TailKind, string> = { fur: "furred", sand: "sand", flame: "burning", shrimp: "armoured", spike: "spiked", silk: "silky", slug: "slug-like", wing: "wing-like", tentacle: "tentacle", leaf: "broad" };
export const FORM_WORDS: Record<Form, string> = { ball: "a churning ball", stream: "a roaring stream", wave: "a towering wave", wall: "a rising wall", dragon: "a coiling dragon", blades: "flying blades", spikes: "spikes that burst from the ground", storm: "a whirling storm", bolt: "branching bolts", roots: "twisting roots and branches", mist: "a creeping mist", swarm: "a swarm of small shapes", seal: "a circle of sealing marks", strike: "a shock that cracks the air round a blow" };
export const AURA_WORDS: Record<Aura, string> = { flame: "flames", bolts: "crackling bolts", mist: "drifting mist", wings: "a pair of great wings", giant: "a giant warrior that stands round the body", petals: "whirling petals", marks: "marks that spread over the skin" };

/** "a rising wall" in teal is "a teal rising wall". */
const tinted = (hue: string, thing: string) => (!hue ? thing : /^an? /.test(thing) ? withA(`${hue} ${thing.replace(/^an? /, "")}`) : `${hue} ${thing}`);
const upper = (s: string) => (s ? s[0]!.toUpperCase() + s.slice(1) : s);
/** `drawn` is what the eye shows; a plain change of colour or pupil is told on its own. */
function eyeWords(l: EyeLook): string {
  const bits: string[] = [], iris = l.art?.bg ?? l.iris, tint = iris ? colourName(iris) : "";
  if (l.mix && !covered(l)) bits.push(l.mix.length > 1 ? `a blend of ${joined(l.mix.map((m) => MIX[m]!))}${tint ? ` in ${tint}` : ""}` : `${withA(`${tint ? `${tint} ` : ""}${MIX[l.mix[0]!]!}`)}`);
  else if (tint) bits.push(`${withA(tint)} iris`);
  if (!covered(l)) {
    if (l.pattern && l.pattern !== "none") bits.push(`${withA(`${l.ink ? colourName(l.ink) : "black"} ${PATTERN[l.pattern]!}`)}${l.points ? ` with ${l.points} arms` : ""}`);
    if (l.pattern === "none") bits.push("no pattern");
    if (l.tomoe) bits.push(`${l.tomoe} tomoe`);
    if (l.rings) bits.push(`${l.rings} ring${l.rings > 1 ? "s" : ""}`);
    if (l.pupil) bits.push(PUPIL[l.pupil]!);
    if (l.ink && !(l.pattern && l.pattern !== "none")) bits.push(`${colourName(l.ink)} lines`);
  }
  const drawn = l.art ? sketchWords(l.art, "iris") : "";
  if (drawn) bits.push(drawn);
  if (l.white) bits.push(`${colourName(l.white)} where the white should be`);
  if (l.skin) bits.push(`${colourName(l.skin)} paint round the lids`);
  return joined(bits);
}
const SIDE = { both: "Both eyes", right: "The right eye", left: "The left eye", brow: "A third eye on the brow" };
function eyesWords(d: EyesLook): string {
  // Said of both only when neither has a design of its own.
  return SIDES.flatMap((s) => {
    const l = d[s]; if (!l) return [];
    if (l.bare && !l.art) return [`${SIDE[s]} stays as it was.`];
    const said = eyeWords(l);
    return said ? [`${s === "both" && (d.left || d.right) ? (d.left && d.right ? "" : `The ${d.left ? "right" : "left"} eye`) || SIDE.both : SIDE[s]}: ${said}.`] : [];
  }).join(" ");
}
function partWords(kind: LookKind, l: PowerLook): string {
  const c = (v: string | undefined) => (v ? colourName(v) : "");
  switch (kind) {
    case "eyes": case "sage": return eyesWords(l);
    case "beast": case "cloak": {
      const what = kind === "beast" ? "beast" : "cloak of chakra";
      return [l.shape || l.hide ? `${upper(withA([c(l.hide), l.shape === "shade" ? `${what} with no clear shape` : l.shape ? `${what} in the shape of ${withA(l.shape)}` : what].filter(Boolean).join(" ")))}` : "", l.tails ? `${TAIL[l.tails]} tails` : "", l.eyes && kind === "beast" ? `${c(l.eyes)} eyes` : ""].filter(Boolean).join(", ");
    }
    case "seal": return [l.mark || l.ink ? `The mark is ${withA(`${c(l.ink) || "black"} ${l.mark ? PATTERN[l.mark]! : "seal"}`)}` : "", l.glow ? `it glows ${c(l.glow)}` : ""].filter(Boolean).join(", ");
    case "gates": return [l.glow ? `Chakra blazes ${c(l.glow)} off the body` : "", l.body ? `the skin turns ${c(l.body)}` : "", l.steam ? `the steam is ${c(l.steam)}` : ""].filter(Boolean).join(", ");
    case "mode": return [l.aura || l.hue ? `${upper(tinted(c(l.hue), l.aura ? AURA_WORDS[l.aura] : "chakra"))}${l.aura === "giant" || l.aura === "marks" ? "" : " round the body"}` : "", l.core ? `${c(l.core)} at the heart of it` : "", l.body ? `${c(l.body)} skin` : ""].filter(Boolean).join(", ");
    case "jutsu": case "blood": {
      return [l.form || l.hue ? upper(tinted(c(l.hue), l.form ? FORM_WORDS[l.form] : "chakra")) : "", l.core ? `${c(l.core)} at its core` : ""].filter(Boolean).join(", ");
    }
  }
}
/** Height of each picture against a width of 1000, to tell top from bottom. */
const TALL: Record<LookKind, number> = { eyes: 459, sage: 459, beast: 606, cloak: 982, seal: 441, gates: 482, mode: 882, jutsu: 529, blood: 529 };
/** "How it looks", worked out from the design. Empty when there is nothing to say. */
export function autoWords(key: string, look: PowerLook): string {
  const kind = kindOf(key);
  if (!kind) return "";
  const parts = look.art?.bg ? (kind === "eyes" || kind === "sage" ? partWords(kind, look) : "") : partWords(kind, look), drawn = look.art ? sketchWords(look.art, "sheet", TALL[kind]) : "";
  const end = (s: string) => (s && !/[.!?]$/.test(s) ? `${s}.` : s);
  return [end(parts), drawn ? end(parts ? `Drawn over it: ${drawn}` : upper(drawn)) : ""].filter(Boolean).join(" ");
}
/** The player's own words come first. */
export const wordsFor = (key: string, look: PowerLook) => look.words ?? autoWords(key, look);
