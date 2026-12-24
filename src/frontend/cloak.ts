import type { Beast } from "../shared/powers";
import type { BeastLook, TailKind } from "../shared/looks";
import { bareFox } from "./bare";
import { BEASTS, type BeastArt } from "./beasts";
import { dice, linear, n1, path, radial } from "./draw";
import { grain, lit, outline } from "./figure";
import { BLOOD, HIDE, versionTwo, type Stage } from "./flesh";
import { garbOf } from "./garb";
import { chakraMode } from "./golden";
import type { Band } from "../shared/village";
import { BLANK, LINE, SHAPE, headband, versionOne, type Paint } from "./host";
import { glowOf, toned } from "./own";
import { CHALK, chalkDefs, feral, mastered } from "./sixpaths";
import { bloodTails, clearTails } from "./tails";

/** A jinchūriki wearing the beast's chakra: picks the stage, its colours and its tails, and sets the picture on the card. */

/** The chakra of each stage. A beast the player recoloured, or an original one, brings its own. */
function chakraOf(b: Beast, look: BeastLook): Paint & { own: boolean } {
  if (b.name || look.hide) { const t = toned(look.hide ?? glowOf(b.name)); return { light: t.light, mid: t.mid, deep: t.deep, own: true }; }
  if (b.form === "mode") return b.tails === 9 || !BEASTS[b.tails] ? { light: "#fff2b4", mid: "#ffc23a", deep: "#f27a12", own: false } : { ...toned(BEASTS[b.tails]!.color), own: false };
  // Two-Tails' first cloak burns blue; every other cloak, and all dark flesh, is crimson.
  return b.tails === 2 && b.form !== "flesh" ? { light: "#bfeaff", mid: "#2f86ee", deep: "#0f2f86", own: false } : { light: "#ff6424", mid: "#dc2a12", deep: "#3d0805", own: false };
}

/** Chakra ears, horns or feelers over the head, right half, by number of tails. */
const CREST: Record<number, string> = {
  1: "M594 96C602 46 640 24 672 40 694 60 684 112 636 150z", 2: "M588 88L668-14C682 40 676 100 636 150z", 3: "M584 88L612 18 622 74 666 30 652 96 694 84 632 156z",
  4: "M584 88C628 72 648 26 628-30 676 6 690 78 636 150z", 5: "M578 84L632-54C640-4 634 50 604 102zM608 100C650 76 680 68 708 76 690 110 666 132 636 150z", 6: "M588 86C596 36 622-10 666-36 688-40 690-16 672-10 640 10 622 48 624 110z",
  7: "M584 88L640 12 646-50C674-4 674 50 636 128z", 8: "M600 98C666 98 712 58 708-22 748 50 724 130 636 164z", 9: "M584 88L694-76C706 0 692 88 636 158z",
};
const crestOf = (b: Beast, look: BeastLook) => look.shape ? { wolf: 2, dragon: 8, serpent: 3, bird: 7, shade: 9 }[look.shape] : b.name ? 2 : CREST[b.tails] ? b.tails : 9;

const TAIL_OF: Record<number, TailKind> = { 2: "flame", 6: "slug", 7: "wing", 8: "tentacle" };

/** The page is drawn again on every change, so the last few pictures are kept. */
const drawn = new Map<string, string>();
/** The host in the stage the header names. */
export function hostArt(b: Beast, look: BeastLook = {}, orbs = false, band: Band | null = BLANK): string {
  const key = JSON.stringify([b.tails, b.name, b.form, b.out, b.linked, look, orbs, band]);
  let art = drawn.get(key);
  if (!art) { if (drawn.size > 5) drawn.clear(); drawn.set(key, art = paint(b, look, orbs, band)); }
  return art;
}
/** The one sheet every stage stands on. */
const sheet = (form: string, glow: string, defs: string, air: string, figure: string) => `<svg viewBox="0 0 340 334" class="nlw-art nlw-host ${form}" style="--glow:${glow}" aria-hidden="true"><defs>${defs}${linear("nlw-hfall", `x1="0" y1="0" x2="0" y2="1"`, ".86 #050303 0", "1 #050303 .5")}</defs>
    <ellipse class="halo" cx="170" cy="170" rx="120" ry="130"/>${air}<g transform="translate(170 36) scale(.35)">${figure}</g><rect width="340" height="334" fill="url(#nlw-hfall)"/></svg>`;
function paint(b: Beast, look: BeastLook, orbs: boolean, band: Band | null): string {
  if (b.form === "feral" || b.form === "sage") {
    const c = look.hide ? toned(look.hide) : CHALK;
    return b.form === "feral" ? sheet("feral", look.hide ?? "#8a2a22", chalkDefs(c), "", feral(c)) : sheet("sage", look.hide ?? "#7d9a88", chalkDefs(c), "", mastered(c, look.hide ? c.deep : "#50695c"));
  }
  const p = chakraOf(b, look), mode = b.form === "mode", dark = b.form === "flesh", kurama = b.tails === 9 && !b.name;
  // Version 2 is feral flesh in the shape of the beast. Only Kurama's goes on: a skeleton at the sixth tail that burns through at the seventh, and bare muscle at the eighth.
  const meat = dark && kurama && b.out >= 8, stage: Stage = !kurama || b.out < 6 || meat ? "blood" : b.out === 6 ? "bone" : "burning";
  const red = !p.own, art: BeastArt = { name: "", tail: "fur", color: dark && red ? "#7a120a" : p.mid, dark: dark && red ? "#2a0504" : p.deep, tip: dark && red ? p.mid : p.light };
  const kind = look.tails ?? (b.name || dark && b.tails !== 7 ? "fur" : TAIL_OF[b.tails] ?? "fur"), n = mode ? 0 : b.out || (dark ? (kurama ? 4 : b.tails) : 0), seed = b.tails * 7 + n;
  const roll = dice(21), embers = Array.from({ length: 34 }, () => `<circle cx="${n1(roll() * 340)}" cy="${n1(10 + roll() * 310)}" r="${n1(0.4 + roll() * 1.400)}" opacity="${n1(0.2 + roll() * 0.7)}"/>`).join("");
  // Under a skull, ears lie out to the sides and horns stand on the bone. The card gives the Eight-Tails an ox skull.
  const crest = crestOf(b, look), head = !dark ? 0 : stage === "bone" || stage === "burning" ? 9 : b.tails === 8 && !b.name && !look.shape ? 8 : 0, bony = head === 8;
  const ears = ["", "scale(-1 1) "].map((side, i) => { const at = `${side}${head ? (bony ? "translate(15 -42)" : "translate(14 -52) rotate(24 38 40)") + " " : ""}translate(4 ${dark ? 48 : 52}) scale(.5) translate(-567 -150)`, d = CREST[crest]!; return !dark ? `<path d="${d}" transform="${at}"/>` : `<g transform="${at}">${outline([d], LINE, 8)}${lit(`c${i}`, d, bony ? "url(#nlw-hbone)" : HIDE, bony ? "" : path(d, "url(#nlw-hgrain)"), bony ? "#a58a6c" : p.light, 14, 0.85)}</g>`; }).join("");
  const boil = `<filter id="nlw-hboil" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="1" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  const defs = mode
    ? `${linear("nlw-hgold", `x1="0" y1="0" x2="0" y2="1"`, `0 ${p.light}`, `.7 ${p.light}`, `1 ${p.mid}`)}${linear("nlw-hunder", `x1="0" y1="0" x2="0" y2="1"`, `0 ${p.light}`, `1 ${p.mid}`)}`
    : dark
      ? `${linear("nlw-hhide", `gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="830"`, ...(stage === "burning" ? ["0 #34080a", "1 #220406"] : meat && red ? ["0 #8e120c", "1 #4c0807"] : !red ? [`0 ${p.mid}`, `1 ${p.deep}`] : ["0 #c3200d", ".5 #cf2410", "1 #8f1208"]))}<pattern id="nlw-hgrain" width="150" height="150" patternUnits="userSpaceOnUse" patternTransform="rotate(6) scale(.62)">${path(grain(77, 230, 150, 3), BLOOD)}</pattern><pattern id="nlw-hgrain2" href="#nlw-hgrain" patternTransform="rotate(-8) scale(.9)"/>${linear("nlw-hbone", `x1="0" y1="0" x2="0" y2="1"`, ...(stage === "burning" ? ["0 #fff0e4", "1 #ffb092"] : ["0 #f6efe0", "1 #d8c6a6"]))}${meat ? linear("nlw-hmeat", `gradientUnits="userSpaceOnUse" x1="0" y1="300" x2="0" y2="960"`, "0 #d9807a", ".45 #b23c42", "1 #6f1620") + linear("nlw-hmeat2", `gradientUnits="userSpaceOnUse" x1="0" y1="540" x2="0" y2="940"`, "0 #9c3a40", "1 #4e0e16") : ""}`
      : "";
  const worn = kurama && (!look.shape || meat || stage !== "blood") ? {} : garbOf(b.tails, look.shape ?? (b.name ? "wolf" : ""));
  const figure = mode ? chakraMode(p, b.linked || orbs, orbs, band, kurama && !p.own ? "#8a3a06" : p.deep, kurama || !BEASTS[b.tails] && !b.name ? "" : ears) : meat ? bareFox(red ? { ...p, light: "#e2341c" } : p, n, HIDE, BLOOD) : dark ? `${bloodTails(n, kind, art, p, seed, HIDE, BLOOD)}${versionTwo(p, worn.bare ? "" : ears, stage, worn, head)}` : versionOne(p, n ? ears : "", b.tails * 5 + n, clearTails(n, kind, art, p, seed), band);
  return sheet(b.form, dark && red ? "#c41c0c" : p.mid, `${radial("nlw-htail", `gradientUnits="userSpaceOnUse" cx="0" cy="0" r="150"`, `0 ${art.dark}`, `.55 ${art.color}`, `1 ${art.tip}`)}${boil}${defs}`, `<g class="embers">${embers}</g>`, figure);
}

/** What sets Kurama's avatar apart from the fox himself: burning gold chakra all through, seals on the shoulders, and his host standing on its brow. */
export const AVATAR: BeastLook = { hide: "#ff9a1f", eyes: "#ff3d12" };
export function rider(band: Band | null = BLANK, p: Paint = { light: "#fff6cf", mid: "#ffc23a", deep: "#7a3204" }): string {
  const mark = (x: number, y: number, tilt: number) => `<g transform="translate(${x} ${y}) rotate(${tilt})"><ellipse rx="10" ry="7" fill="#2a1204" opacity=".85"/><ellipse rx="6.500" ry="4.300" fill="none" stroke="#ffb43a" stroke-width="1.300"/></g>`;
  return `<g class="rider">${mark(103, 72, -8)}${mark(226, 66, 30)}<g transform="translate(159 57)"><ellipse cy="-20" rx="16" ry="26" fill="#fff0b0" opacity=".7" class="glow"/><g transform="translate(0 -44) scale(.056)"><g stroke="${p.deep}" stroke-width="16" stroke-linejoin="round" fill="${p.light}">${SHAPE}</g>${headband(p.mid, p.deep, band)}</g></g></g>`;
}
