import { villageName, type Band, type Village } from "../shared/village";
import { ink, path, ring } from "./draw";

/** Each village's mark, drawn in a box of 100 by 100. `w` is the width of the line. */
const L = (d: string) => (w: number) => ink(d, "currentColor", w);
const KANJI = (text: string, size = 104, y = 87) => () => `<text x="50" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none">${text}</text>`;
const wave = (x: number, y: number) => `M${x} ${y + 27}c12-2 16-24 32-27`;
const MARKS: Record<Village, (w: number) => string> = {
  leaf: L("M60 47C67 41 77 47 74 58 71 69 57 72 49 63 41 53 45 36 59 31 76 26 93 37 96 56 98 74 86 87 68 89 46 92 20 88 3 80 13 71 22 56 28 41 34 24 46 14 60 13 70 12 79 16 86 22L97 11M30 36C22 55 28 77 45 90"),
  sand: L("M15 3H85V16H15zM15 24H85V31C85 45 67 47 67 57 67 68 85 70 85 82V97H15V82C15 70 33 68 33 57 33 47 15 45 15 31z"),
  mist: L([wave(12, 15), wave(66, 15), wave(3, 58), wave(56, 58)].join("")),
  cloud: L("M2 34a16 8 0 1 0 32 0a16 8 0 1 0-32 0zM52 27H88C101 27 101 47 88 47H72C64 47 64 53 70 53 80 55 79 73 68 73H30C17 73 17 53 30 53H50C58 53 58 47 51 47 40 46 40 27 52 27z"),
  stone: L("M43 77H6L2 57 14 42 20 18H64L70 42M56 44H86L89 55 98 62 96 83H46L44 65 53 57z"),
  sound: (w) => `${ink("M43 5L38 80", "currentColor", w)}${path("M43 2C54 10 65 4 77 12 90 21 87 33 77 39 80 27 75 23 64 22 55 21 49 17 42 19z", "currentColor")}<ellipse cx="27" cy="84" rx="9.500" ry="16" transform="rotate(42 27 84)" fill="currentColor"/>`,
  rain: L("M4 27V73M35 27V73M65 27V73M96 27V73"),
  grass: L("M3 77Q18 42 37 23 28 46 26 71 42 40 67 23 58 44 56 65 72 40 97 23 84 48 85 77"),
  waterfall: L("M31 18V58L4 52 22 82M69 18V58L96 52 78 82"),
  hotwater: L("M3 72L26 28M38 72L62 28M74 72L97 28"),
  frost: KANJI("霜"), valley: KANJI("谷"), pebble: KANJI("石"), allied: KANJI("忍"),
  star: L("M50 4L63 32 97 38 73 62 78 96 50 80 22 96 27 62 3 38 37 32z"),
  whirlpool: L("M97 50a47 47 0 1 0-94 0a47 47 0 1 0 94 0zM49 47C42 59 57 67 66 57 77 43 65 25 48 26 28 28 20 52 28 69 36 86 54 94 72 91"),
  snow: L("M76 17a7 7 0 1 0 14 0a7 7 0 1 0-14 0zM43 50a7 7 0 1 0 14 0a7 7 0 1 0-14 0zM10 83a7 7 0 1 0 14 0a7 7 0 1 0-14 0zM76 83a7 7 0 1 0 14 0a7 7 0 1 0-14 0z"),
  moon: L("M86 6C44-4 14 20 14 50 14 80 44 104 86 94 62 92 43 72 43 50 43 28 62 8 86 6z"),
  key: (w) => `${ink("M44 3H56Q74 3 74 19 74 36 56 36H44Q26 36 26 19 26 3 44 3z", "currentColor", w)}${path("M46 36H54V68H66V80H54V89H66V99H46z", "currentColor")}`,
  flower: () => `<g transform="translate(50 50)">${ring(5, path("M-21-41Q0-52 21-41 25-39 24-35L11-14 0-28-11-14-24-35Q-25-39-21-41z", "currentColor"))}</g>`,
  craft: L("M3 16H97V84H3zM3 50H97M3 50L97 16M50 50V84"),
  iron: (w) => `${ink("M97 50a47 47 0 1 0-94 0a47 47 0 1 0 94 0z", "currentColor", w)}${KANJI("鉄", 68, 74)()}`,
};

/** The gouge a missing-nin cuts through the mark. It runs a little past it on both sides. */
const GOUGE = "M-16 58L20 52 44 55 82 45 116 42 84 50 46 61 20 57z";
const mark = (b: Band, w: number, cut: string, more = "") => `${b.village ? MARKS[b.village](w) : ""}${b.struck ? path(GOUGE, cut, more) : ""}`;
/** On a plate the gouge crosses the bare steel too. */
const ACROSS = ` transform="translate(50 50) scale(1.55 1.7) translate(-50 -50)"`;

/** A band's mark for a figure's plate, centred on x and y. */
export const plateMark = (b: Band | null, x: number, y: number, size: number, color: string, cut = "#2a2220"): string =>
  b?.village ? `<g class="mark" color="${color}" transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 100})">${mark(b, 11, cut, ACROSS)}</g>` : "";

export const bandWords = (b: Band) => (!b.village ? "Forehead protector" : `${villageName(b.village)} forehead protector${b.struck ? ", scratched through" : ""}`);

/** A small forehead protector: the plate, its rivets and the mark. */
export function plate(b: Band, w = 11): string {
  return `<svg class="nlw-plate" viewBox="0 0 230 124" role="img" aria-label="${bandWords(b)}"><title>${bandWords(b)}</title><path class="cloth" d="M0 26Q115 2 230 26V108Q115 84 0 108z"/><path class="steel" d="M26 14Q115-4 204 14V112Q115 94 26 112z"/>
    <g class="rivets">${[42, 188].map((x) => [32, 60, 88].map((y) => `<circle cx="${x}" cy="${y}" r="5"/>`).join("")).join("")}</g><g transform="translate(77 14) scale(.76)">${mark(b, w, "#241c1a", ACROSS)}</g></svg>`;
}

/** Colours of the five nations, from the hats of their Kage; everyone else keeps the window's own fire. Light, middle, deep. */
const NATION: Partial<Record<Village, [string, string, string]>> = {
  sand: ["#a9dc8a", "#3f8f56", "#12402a"], mist: ["#9fd0f2", "#2f76b8", "#10305e"], cloud: ["#fff0a0", "#d8a21c", "#6d4a08"], stone: ["#e2b98c", "#9a6236", "#472814"],
  sound: ["#d8b8ea", "#8557a5", "#371f4c"], rain: ["#b9cbd8", "#587387", "#22323e"], grass: ["#d3e58c", "#7d9a34", "#33460f"], waterfall: ["#a8ebe2", "#2b9488", "#0f4640"],
  frost: ["#e3f3fa", "#82aebf", "#2c5262"], snow: ["#e3f3fa", "#82aebf", "#2c5262"], star: ["#c3b9f5", "#6555b8", "#2a2060"], moon: ["#c3b9f5", "#6555b8", "#2a2060"], iron: ["#d5dade", "#78828b", "#2d353c"],
};
export function nationStyle(b: Band | null | undefined): string {
  const c = b?.village && NATION[b.village];
  return c ? ` style="--nation-hi:${c[0]};--nation:${c[1]};--nation-lo:${c[2]}"` : "";
}

/** A village's mark by itself, for a small round seal. */
export const seal = (v: Village): string => `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(20 20) scale(.6)">${MARKS[v](10)}</g></svg>`;
/** The seal at the top of the window: the village's mark, or the window's own spiral. */
export const crest = (b: Band | null | undefined, spiral: string): string => b?.village
  ? `<span class="nlw-crest" title="${bandWords(b)}"><svg viewBox="0 0 100 100" role="img" aria-label="${bandWords(b)}"><g class="mark" transform="translate(20 20) scale(.6)">${mark(b, 9, "var(--cut)")}</g></svg></span>`
  : `<span class="nlw-crest" aria-hidden="true"><svg viewBox="0 0 100 100"><path class="spiral" d="${spiral}"/></svg></span>`;
