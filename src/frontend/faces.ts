import { isKnown, samePerson } from "../shared/cast";
import { formNamed, formsIn, isIn } from "../shared/forms";
import { beastNamed } from "../shared/powers";
import { standIn, STANDINS } from "../shared/standins";
import type { Header } from "../shared/types";
import { villageName, type Band } from "../shared/village";
import { beastArt } from "./beasts";
import { nationStyle, plateMark } from "./crest";
import { path } from "./draw";
import { esc } from "./html";
import { address, portraits } from "./shelf";

/** How old people are in the story now. */
export type Phase = "Young" | "Part I" | "Shippuden" | "Adult";
/** Which picture to look for first. "" is one without an age, for people who hardly change; nobody's grown-up face stands in for the child. */
const LOOKS: Record<Phase, string[]> = {
  Young: ["Young"], "Part I": ["Part I", "", "Shippuden"], Shippuden: ["Shippuden", "", "Part I"], Adult: ["Adult", "", "Shippuden"],
};

export function phaseOf(h: Pick<Header, "token" | "phase">): Phase {
  const arc = Number(/NS-ARC-(\d+)/.exec(h.token)?.[1] ?? 0);
  if (/NS-HIST/.test(h.token) || arc === 6) return "Young"; // the past eras, and Kakashi Gaiden
  if (arc) return arc < 6 ? "Part I" : arc < 20 ? "Shippuden" : "Adult";
  return /NS-FILM/.test(h.token) || /shipp[uū]+den|part (?:ii|two|2)\b/i.test(h.phase) ? "Shippuden" : "Part I";
}

const AGES: Array<[Phase, RegExp]> = [["Young", /^young$/i], ["Part I", /^part (?:i|1|one)$/i], ["Shippuden", /^(?:shipp[uū]+den|part (?:ii|2|two))$/i], ["Adult", /^adult$/i]];
interface Picture { key: string; name: string; age: string; form: string; label: string; /** In a folder of its own: only the full name finds it. */ extra: boolean }
/** "Naruto Uzumaki (Part I, Sage Mode)": whose picture it is, how old they are in it, and the form they're in. */
function named(key: string): Picture {
  const file = key.slice(key.lastIndexOf("/") + 1), [, name = file, inside = ""] = /^(.*?) \(([^)]*)\)$/.exec(file) ?? [], bits = inside.split(",").map((x) => x.trim()).filter(Boolean);
  const ageOf = (x: string) => AGES.find(([, re]) => re.test(x))?.[0], label = bits.find((x) => !ageOf(x)) ?? "";
  return { key, name, age: bits.map(ageOf).find(Boolean) ?? "", form: label && formNamed(label), label, extra: file !== key };
}
/** A private copy holds hundreds of pictures, so their names are read once. */
const read = new WeakMap<object, Picture[]>();
function album(from: Record<string, string>): Picture[] {
  let all = read.get(from);
  if (!all) read.set(from, (all = Object.keys(from).filter((k) => !k.startsWith(STANDINS)).map(named)));
  return all;
}
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** "Sakura" finds Sakura Haruno, but someone with a longer name than the picture's is another person, and so is an Akari who isn't Akari Tatsushiro. */
function picturesOf(name: string, from: Record<string, string>): Picture[] {
  const all = album(from), exact = all.filter((k) => plain(k.name) === plain(name));
  return exact.length ? exact : all.filter((k) => !k.extra && samePerson(k.name, name) && name.split(" ").length <= k.name.split(" ").length);
}

/** The form they're in comes before their age, but never a grown-up's form for a child. */
export function picture(name: string, phase: Phase, worn: string[] = [], from: Record<string, string> = portraits()): string | null {
  const theirs = picturesOf(name, from);
  if (!theirs.length) return null;
  const own = worn.length ? theirs.filter((k) => k.label && isIn(worn, k.label)).map((k) => k.form) : [];
  for (const form of [...formsIn(worn), ...own, ""]) for (const age of LOOKS[phase]) {
    const hit = theirs.find((k) => k.form === form && k.age === age);
    if (hit) return from[hit.key]!;
  }
  return null;
}

/** Background faces for the people in one scene who have no picture at any age. Nobody in the card's own book gets one, and no tailed beast: it would be the wrong face. */
export function standIns(people: Array<{ name: string; about: string[]; unnamed: boolean }>, from: Record<string, string> = portraits()): (name: string) => string | null {
  const keys = Object.keys(from).filter((k) => k.startsWith(STANDINS)), taken = new Set<string>(), found = new Map<string, string | null>();
  const give = (name: string, about: string[] = [], unnamed = false) => {
    if (!found.has(name)) {
      const key = !keys.length || isKnown(name) || beastNamed(name) || picturesOf(name, from).length ? null : standIn(name, about, unnamed, keys, taken);
      if (key) taken.add(key);
      found.set(name, key && from[key]!);
    }
    return found.get(name)!;
  };
  for (const p of people) give(p.name, p.about, p.unnamed);
  return (name) => give(name);
}

/** Someone whose face isn't known: a hooded ninja in shadow, wearing only the headband the world knows them by. */
const RIM = ` stroke="var(--nation-hi)" stroke-opacity=".5" stroke-width="1.500"`;
const shadow = (b: Band | null) => `<svg viewBox="0 0 100 118" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g stroke-linejoin="round">
  ${path("M80 44C92 45 98 52 108 49 102 60 92 60 80 53zM80 49C90 56 92 66 101 70 90 72 82 64 78 55z", "#26304a")}
  ${path("M-6 122Q-2 100 24 93L50 88 76 93Q102 100 106 122z", "#1d120d", RIM)}${path("M50 9C76 9 87 31 85 56 84 76 79 90 68 98Q50 106 32 98C21 90 16 76 15 56 13 31 24 9 50 9z", "#1d120d", RIM)}
  ${path("M50 25C68 25 74 38 73 56 72 74 63 85 50 85 37 85 28 74 27 56 26 38 32 25 50 25z", "#0c0705")}${path("M29 90Q50 101 71 90", "none", ` stroke="#3a281e" stroke-width="2"`)}
  ${path("M18 41Q50 29 82 41L83 55Q50 43 17 55z", "#26304a")}${b?.village ? path("M30 34Q50 28 70 34V51Q50 45 30 51z", "#d5dadd", ` stroke="#5a6268" stroke-width="1.500"`) + plateMark(b, 50, 39.500, 14, "#23292d") : ""}</g></svg>`;

export interface Sitter { name: string; band: Band | null; worn: string[]; /** Their background face, if they have one. */ stand?: string | null; unnamed?: boolean }
/** A tailed beast's own head, close up. */
const beastHead = (n: number) => beastArt(n, { now: 1, max: 1 }).replace(/viewBox="[^"]*"/, `viewBox="${n === 7 ? "80 18 180 160" : "95 36 150 150"}" preserveAspectRatio="xMidYMid slice"`);
/** Someone's picture; else, for a tailed beast, its drawing; else a background face; else a ninja in shadow; else, for people with a name and no headband, their initial. */
export function face({ name, band, worn, stand, unnamed }: Sitter, phase: Phase, cls = ""): string {
  const own = picture(name, phase, worn), pick = own ?? stand, src = pick && address(pick), tails = src ? 0 : beastNamed(name);
  const inside = src ? `<img src="${esc(src)}" alt="" draggable="false"${src === pick ? "" : ` data-portrait="${esc(pick!)}"`}>` : tails ? beastHead(tails) : band?.village || unnamed ? shadow(band) : `<i>${esc([...name][0] ?? "")}</i>`;
  return `<span class="nlw-face ${cls}${src && !own ? " stand" : ""}${band?.village ? "" : " plain"}"${nationStyle(band)} title="${esc([name, band?.village && villageName(band.village), src && !own && "background face"].filter(Boolean).join(", "))}">${inside}</span>`;
}
