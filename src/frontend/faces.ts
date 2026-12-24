import { samePerson } from "../shared/cast";
import type { Header } from "../shared/types";
import { villageName, type Band } from "../shared/village";
import { nationStyle, plateMark } from "./crest";
import { path } from "./draw";
import { esc } from "./html";
import { PORTRAITS } from "./portraits";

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

export function picture(name: string, phase: Phase, from: Record<string, string> = PORTRAITS): string | null {
  // "Sakura" finds Sakura Haruno, but someone with a longer name than the picture's is another person.
  const theirs = Object.keys(from).map((key) => ({ key, name: key.replace(/ \([^)]*\)$/, ""), look: / \(([^)]*)\)$/.exec(key)?.[1] ?? "" }))
    .filter((k) => samePerson(k.name, name) && name.split(" ").length <= k.name.split(" ").length);
  for (const look of LOOKS[phase]) {
    const hit = theirs.find((k) => k.look === look);
    if (hit) return from[hit.key]!;
  }
  return null;
}

/** Someone whose face isn't known: a hooded ninja in shadow, wearing only the headband the world knows them by. */
const RIM = ` stroke="var(--nation-hi)" stroke-opacity=".5" stroke-width="1.500"`;
const shadow = (b: Band) => `<svg viewBox="0 0 100 118" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g stroke-linejoin="round">
  ${path("M80 44C92 45 98 52 108 49 102 60 92 60 80 53zM80 49C90 56 92 66 101 70 90 72 82 64 78 55z", "#26304a")}
  ${path("M-6 122Q-2 100 24 93L50 88 76 93Q102 100 106 122z", "#1d120d", RIM)}${path("M50 9C76 9 87 31 85 56 84 76 79 90 68 98Q50 106 32 98C21 90 16 76 15 56 13 31 24 9 50 9z", "#1d120d", RIM)}
  ${path("M50 25C68 25 74 38 73 56 72 74 63 85 50 85 37 85 28 74 27 56 26 38 32 25 50 25z", "#0c0705")}${path("M29 90Q50 101 71 90", "none", ` stroke="#3a281e" stroke-width="2"`)}
  ${path("M18 41Q50 29 82 41L83 55Q50 43 17 55z", "#26304a")}${path("M30 34Q50 28 70 34V51Q50 45 30 51z", "#d5dadd", ` stroke="#5a6268" stroke-width="1.500"`)}${plateMark(b, 50, 39.500, 14, "#23292d")}</g></svg>`;

/** Someone's picture; else their headband in shadow; else, for people who wear none, their initial. */
export function face(name: string, band: Band | null, phase: Phase, cls = ""): string {
  const src = picture(name, phase);
  const inside = src ? `<img src="${esc(src)}" alt="" draggable="false">` : band?.village ? shadow(band) : `<i>${esc([...name][0] ?? "")}</i>`;
  return `<span class="nlw-face ${cls}"${nationStyle(band)} title="${esc(band?.village ? `${name}, ${villageName(band.village)}` : name)}">${inside}</span>`;
}
