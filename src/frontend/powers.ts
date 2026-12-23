import { PER_TAIL, powersOf, type Beast, type Eye, type EyeKind, type Powers } from "../shared/powers";
import type { Header } from "../shared/types";
import { esc } from "./html";

/** Drawn eyes, beasts and forms. Looks follow the anime; numbers and rules are the card's. */

const n1 = (n: number) => n.toFixed(1);
const turn = (deg: number, inner: string) => `<g transform="rotate(${deg})">${inner}</g>`;
const ring = (times: number, inner: string, from = 0) => Array.from({ length: times }, (_, i) => turn(from + (360 / times) * i, inner)).join("");
const mirror = (inner: string) => `${inner}<g transform="scale(-1 1)">${inner}</g>`;
const path = (d: string, fill: string, more = "") => `<path d="${d}" fill="${fill}"${more}/>`;
const ink = (d: string, color: string, width = 2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const num = (n: number) => n.toLocaleString("en-US");

/* ---------- eyes ---------- */

const NIGHT = "#140303";
const TOMOE = `<g transform="translate(0 -14.5)"><circle r="4.1" fill="${NIGHT}"/>${path("M-4.1 .2C-4.6-5 -.6-8.4 5-8 1.6-6.6 1.2-4.6 2.6-2.8z", NIGHT)}</g>`;
const red = (r = 25) => `<circle r="${r}" fill="#c9141b" stroke="${NIGHT}" stroke-width="3"/><circle r="${r - 6}" fill="#e2242a" opacity=".55"/>`;

/** A Mangekyō is its owner's own; these are canon's, and anyone else gets a plain three-bladed one. */
function mangekyo(name: string, eternal: boolean): string {
  if (/sasuke/i.test(name)) {
    return `${ring(3, path("M0-24C9-13 9 13 0 24-9 13-9-13 0-24z", NIGHT))}${ring(3, path("M0-17C4-9 4 9 0 17-4 9-4-9 0-17z", "#d61b21"))}${eternal ? ring(3, path("M0-24L3.4-15 0-11-3.4-15z", NIGHT), 30) : ""}<circle r="4" fill="${NIGHT}"/>`;
  }
  if (/kakashi|obito|tobi\b/i.test(name)) return `${ring(3, path("M-4-5C-13-13-7-23 7-23 1-18 2-11 7-4z", NIGHT))}<circle r="8" fill="${NIGHT}"/><circle r="4.4" fill="#d61b21"/>`;
  if (/itachi/i.test(name)) return `${ring(3, path("M-6-3C-9-12-3-20 11-22 5-15 5-8 7-1z", NIGHT))}<circle r="7" fill="${NIGHT}"/><circle r="2.6" fill="#d61b21"/>`;
  return `${ring(3, path("M0-23.5L6-7 0 0-6-7z", NIGHT))}${eternal ? ring(3, `<circle cy="-17" r="3.6" fill="${NIGHT}"/>`, 60) : ""}<circle r="6.5" fill="${NIGHT}"/><circle r="2.8" fill="#d61b21"/>`;
}

const SCLERA: Partial<Record<EyeKind | "plain" | "toad" | "snake", string>> = { rinnegan: "#a598c8", byakugan: "#f4f2fb" };
function iris(kind: EyeKind | "plain" | "toad" | "snake", tomoe: number, name: string): string {
  switch (kind) {
    case "sharingan": return `${red()}<g class="spin"><circle r="14.5" fill="none" stroke="${NIGHT}" stroke-width="1.3"/>${tomoe ? ring(tomoe, TOMOE) : ""}</g><circle r="4.6" fill="${NIGHT}"/>`;
    case "mangekyo": return `${red()}<g class="spin">${mangekyo(name, false)}</g>`;
    case "eternal": return `${red()}<g class="spin">${mangekyo(name, true)}</g>`;
    case "byakugan": return `<circle r="28" fill="#e6e2f4" stroke="#a9a3c6" stroke-width="1.6"/><circle r="12" fill="#d5d0ea" stroke="#b5aed2" stroke-width="1.2"/><circle r="22" fill="none" stroke="#cfcae4" stroke-width="1"/>`;
    case "rinnegan": return `${[52, 43, 34.5, 26.5, 19, 12].map((r) => `<circle r="${r}" fill="none" stroke="#2c2440" stroke-width="1.7"/>`).join("")}<circle r="3.6" fill="#1a1428"/>${tomoe ? ring(3, `<g transform="translate(0 -4.5)">${TOMOE}</g>`) + (tomoe > 3 ? ring(3, `<g transform="translate(0 2.5) scale(.8)">${TOMOE}</g>`, 60) : "") : ""}`;
    case "tenseigan": return `<circle r="26" fill="#2aa7dd" stroke="#0a3b5c" stroke-width="2.4"/>${ring(8, path("M0-23L3.6-10 0-5-3.6-10z", "#e9fbff"))}${ring(8, path("M0-16L2-8 0-5-2-8z", "#8fe4ff"), 22.5)}<circle r="5.4" fill="#062338"/>`;
    case "toad": return `<circle r="25" fill="#f0b92b" stroke="#5a3306" stroke-width="2.6"/><circle r="18" fill="#ffd95a" opacity=".6"/><rect x="-16" y="-4.6" width="32" height="9.2" rx="3.4" fill="#1a0f04"/>`;
    case "snake": return `<circle r="25" fill="#e6c229" stroke="#3a2a06" stroke-width="2.6"/>${path("M0-21C6-8 6 8 0 21-6 8-6-8 0-21z", "#120d04")}`;
    default: return `<circle r="23" fill="#33261d" stroke="#120c08" stroke-width="2.6"/><circle r="9" fill="#0d0805"/><circle cx="-7" cy="-8" r="4" fill="#fff" opacity=".85"/>`;
  }
}

const LID = "M-62 2C-42-27-10-37 18-31 40-26 54-10 60 13 42 25 14 31-14 27-38 23-54 13-62 2z";
type Look = { kind: EyeKind | "plain" | "toad" | "snake"; tomoe: number };
/** The viewer's left is the character's right eye. */
function eyePair(right: Look, left: Look, name: string, o: { dim?: number; blind?: boolean; pigment?: string } = {}): string {
  const one = (look: Look, x: number, flip: boolean) => {
    const id = `nlw-lid-${flip ? "l" : "r"}`;
    const f = flip ? `scale(-1 1)` : "";
    const veins = look.kind === "byakugan" ? `${ink("M-54 3C-70 0-74-10-90-13M-52 8C-68 14-72 24-88 26M-46-16C-58-24-62-36-78-40M-70-2C-78 4-84 2-94 7", "#8d84ad", 3.4)}${ink("M-76-9C-80-18-86-20-92-26M-60-30C-68-28-74-24-84-26M-68 14C-76 12-82 15-92 14M-36 24C-46 32-50 40-62 44M-30-30C-36-38-36-44-46-50", "#8d84ad", 2)}` : "";
    return `<g transform="translate(${x} 64) rotate(${flip ? -7 : 7})"><g transform="${f}">${o.pigment ? path("M-72-2C-50-40-8-52 24-43 50-36 66-14 70 18 46 38 10 42-20 38-48 32-64 16-72-2z", o.pigment) : ""}${veins}<clipPath id="${id}"><path d="${LID}"/></clipPath><path d="${LID}" fill="${o.blind ? "#c9c6c0" : SCLERA[look.kind] ?? "#f3ece0"}"/></g>
      <g clip-path="url(#${id})"${flip ? ` transform="scale(-1 1)"` : ""}><g transform="translate(3 -3) scale(${look.kind === "rinnegan" || look.kind === "byakugan" ? 1.05 : 1.2})${flip ? " scale(-1 1)" : ""}"${o.blind ? ` opacity=".28"` : ""}>${iris(look.kind, look.tomoe, name)}<circle cx="-8" cy="-10" r="3.4" fill="#fff" opacity=".8"/></g><path d="M-64-2C-42-32-8-42 20-35 42-30 56-12 62 13L62-46-64-46z" fill="#000" opacity=".22" transform="translate(0 5)"/></g>
      <g transform="${f}">${ink("M-64 3C-42-27-10-38 19-32 41-26 55-10 61 14", "#0d0705", 6)}${ink("M-62 2C-52 13-38 23-14 27 14 31 42 25 60 13", "#0d0705", 2.4)}${ink("M-52-26C-30-44 2-52 36-42", "#6d4a36", 2)}</g></g>`;
  };
  return `<svg viewBox="0 0 340 126" class="nlw-art${o.dim ? " dim" : ""}" aria-hidden="true">${one(right, 92, false)}${one(left, 248, true)}</svg>`;
}

const EYE_NAME: Record<EyeKind, string> = { sharingan: "Sharingan", mangekyo: "Mangekyō Sharingan", eternal: "Eternal Mangekyō", byakugan: "Byakugan", rinnegan: "Rinnegan", tenseigan: "Tenseigan" };
const TOMOE_RULE = ["", "Tracks fast movement.", "Reads hand seals, predicts the next move and sees through genjutsu.", "Copies techniques your body, natures and chakra allow, and casts eye genjutsu."];

const pips = (now: number, max: number, label: string) => `<span class="nlw-pips" role="img" aria-label="${esc(`${label}: ${now} of ${max}`)}">${Array.from({ length: max }, (_, i) => `<i class="${i < now ? "on" : ""}"></i>`).join("")}</span>`;
const card = (cls: string, art: string, title: string, tag: string, body: string) => `<section class="nlw-pow p-${cls}">${art}<div class="nlw-pow__t"><h4>${esc(title)}</h4>${tag ? `<span>${esc(tag)}</span>` : ""}</div>${body}</section>`;
const text = (...lines: string[]) => lines.filter(Boolean).map((l) => `<p>${l}</p>`).join("");

function eyes(p: Powers, name: string): string {
  if (!p.eyes.length) return "";
  const order: EyeKind[] = ["rinnegan", "tenseigan", "eternal", "mangekyo", "sharingan", "byakugan"];
  const best = (list: Eye[]) => [...list].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))[0];
  const both = best(p.eyes.filter((e) => !e.side));
  const left = best(p.eyes.filter((e) => e.side === "left")) ?? both;
  const right = best(p.eyes.filter((e) => e.side === "right")) ?? both;
  const plain: Look = { kind: "plain", tomoe: 0 };
  const shown = [...new Set([right, left].filter((e): e is Eye => !!e))];
  const one = shown[0]!;
  const sight = p.sight;
  const blind = !!sight && sight.now <= 0;
  const tomoe = shown.find((e) => e.kind === "sharingan" && e.tomoe);
  const tag = [tomoe ? `${tomoe.tomoe} tomoe` : "", !left ? "Right eye" : !right ? "Left eye" : "", shown.some((e) => e.transplant) ? "Transplanted" : ""].filter(Boolean).map((t, i) => (i ? t.toLowerCase() : t)).join(", ");
  const rule = (e: Eye) => e.kind === "sharingan" ? TOMOE_RULE[e.tomoe]! : e.kind === "byakugan" ? "Sees almost all round, through walls and into the chakra network. One blind spot sits behind the upper spine."
    : e.kind === "mangekyo" ? "Each use costs 1 Sight, a long or forced one 2. Sight never comes back." : e.kind === "eternal" ? "Its Sight was restored to 10 for good." : "";
  return card("eyes", eyePair(right ?? plain, left ?? plain, name, { dim: sight && sight.now <= 3 ? 1 : 0, blind }), shown.map((e) => EYE_NAME[e.kind]).join(" and "), tag,
    `${sight ? `<div class="nlw-pow__m"><b>Sight</b>${pips(Math.min(sight.now, sight.max), Math.min(20, sight.max), "Sight")}<span>${sight.now}/${sight.max}</span></div>` : tomoe ? `<div class="nlw-pow__m"><b>Tomoe</b>${pips(tomoe.tomoe, 3, "Tomoe")}</div>` : ""}
    ${text(...shown.map(rule), one.kind === "sharingan" && one.transplant ? "A transplanted Sharingan never switches off, so it drains chakra every scene." : "", blind ? "The light is gone from these eyes." : sight && sight.now <= 3 ? "The world blurs. In poor light you are blind." : "")}`);
}

/* ---------- tailed beasts ---------- */

type TailKind = "fur" | "sand" | "flame" | "shrimp" | "spike" | "silk" | "slug" | "wing" | "tentacle";
interface BeastArt { name: string; en: string; tail: TailKind; color: string; dark: string; tip: string; head: string }
const glow = (inner: string) => `<g class="glow">${inner}</g>`;

/** Heads face the viewer, centred on 0,0. Halves are mirrored unless the beast isn't even. */
const BEASTS: Record<number, BeastArt> = {
  1: { name: "One-Tail", en: "tanuki", tail: "sand", color: "#cda768", dark: "#8d6a35", tip: "#23306e", head:
    mirror(`${path("M18-24L36-46 42-12z", "#b38c4e")}${path("M25-25L35-38 38-18z", "#23306e")}${path("M-.5-32Q22-34 35-20 47-4 43 14 36 36-.5 40z", "#cda768")}${path("M35-20Q47-4 43 14 36 36-.5 40L-.5 34Q28 30 35 8 38-6 35-20z", "#a27d42")}
      ${path("M5-7Q15-17 29-13 29-1 15 1 7-1 5-7z", "#0b0909")}${glow(`<circle cx="17" cy="-6.6" r="5" fill="#ffd53d"/>`)}${path("M17-10.4L18-7.6 20.8-6.6 18-5.6 17-2.8 16-5.6 13.2-6.6 16-7.6z", "#0b0909")}
      ${path("M-.5 13L6 9 11 16 17 8 23 15 32 6Q31 30-.5 33z", "#2b120e")}${path("M4 32L8 25 13 31zM17 29L20 21 25 25z", "#e8d9b0")}${ink("M4-29Q12-26 9-19M20-28Q26-24 22-18M38-6Q32-2 37 5M31 14Q38 16 35 24M3-14Q7-16 5-21", "#23306e", 2.6)}`) },
  2: { name: "Two-Tails", en: "flaming cat", tail: "flame", color: "#2f86ea", dark: "#123f97", tip: "#8fd8ff", head:
    `${mirror(`${path("M28-14L50-28 42-6 58-6 43 10 52 22 30 24 26 40 10 32z", "#1a55b8")}${path("M9-22L25-54Q36-38 34-10z", "#2f86ea")}${path("M17-24L25-44 30-20z", "#0a1534")}${path("M-.5-25Q16-28 27-20 39-6 34 11 27 28 12 34L-.5 36z", "#2f86ea")}${path("M27-20Q39-6 34 11 27 28 12 34 26 14 27-20z", "#1f63c6")}
      ${ink("M3-20Q8-12 4-6M16-23Q15-16 21-13M31 2Q25 6 29 13M20 22Q17 17 23 13", "#0a1534", 2.4)}${path("M-.5 13L5 12 3 16-.5 18zM-.5 19Q9 21 13 16 14 32-.5 34z", "#0a1534")}${path("M4 21L7 28 10 19zM3 33L6 27 8 32z", "#f2f6ff")}`)}
      ${glow(`${path("M-28-9L-8-1Q-14 6-23 3z", "#ffe04a")}${path("M28-9L8-1Q14 6 23 3z", "#5ff07c")}`)}` },
  3: { name: "Three-Tails", en: "armoured turtle", tail: "shrimp", color: "#8b9199", dark: "#565c66", tip: "#a3323c", head:
    `${mirror(`${path("M-.5-8L36-10 36 14-.5 16z", "#8c2632")}${ink("M4-2Q12 2 10 12M24-4Q20 4 26 12", "#5d141e", 2)}${path("M5-34L10-54 17-33zM22-31L38-48 36-22zM36-20L56-22 41-7z", "#a9aeb5")}${path("M-.5-37Q24-38 37-22 43-14 41-4 28-7 20 0 10-6-.5-5z", "#8b9199")}${path("M37-22Q43-14 41-4 28-7 20 0 30-16 30-28z", "#666c76")}${path("M35 22L54 26 38 34zM18 38L26 54 30 34z", "#a9aeb5")}${path("M-.5 12Q22 15 38 6 45 20 32 34 18 44-.5 45z", "#7a808a")}${path("M38 6Q45 20 32 34 18 44-.5 45L-.5 40Q30 36 38 6z", "#565c66")}`)}
      ${ink("M-24 4Q-17 8-9 5", "#1c0508", 3)}${path("M8 1Q17-5 27 2 18 10 8 1z", "#1c0508")}${glow(`<circle cx="17.5" cy="2.4" r="4.2" fill="#ff2f2a"/>`)}<circle cx="17.5" cy="2.4" r="1.6" fill="#ffd53d"/>` },
  4: { name: "Four-Tails", en: "great ape", tail: "spike", color: "#c02c1b", dark: "#7c140e", tip: "#2a1410", head:
    mirror(`${path("M9-28Q4-54 25-70 19-50 24-26z", "#ead9ae")}${path("M25-70Q13-61 9.6-47 15-50 20.600-50 21-60 25-70z", "#3a241a")}${path("M-.5-32L8-38 14-31 24-34 28-25 38-22 38-10 46-2 41 8 45 18 36 26 34 36 22 38 14 46-.5 45z", "#c02c1b")}${path("M38-22L38-10 46-2 41 8 45 18 36 26 34 36 22 38 14 46-.5 45-.5 38Q30 34 32 4 33-10 38-22z", "#8e1a12")}
      ${path("M-.5-14Q18-18 27-5 29 14 22 29 12 38-.5 38z", "#93a884")}${path("M-.5-14Q18-18 29-9L27 0Q14-7-.5-3z", "#6e1610")}${path("M6 1Q14-4 24 1 16 8 6 1z", "#1a0a08")}${glow(`<circle cx="15" cy="1.400" r="4" fill="#ffd22e"/>`)}<circle cx="15" cy="1.400" r="1.5" fill="#fff"/>
      ${path("M1 11L6 9 5 14z", "#33402c")}${path("M-.5 18L20 16Q19 32-.5 34z", "#3a0b0d")}${path("M9 33L11.500 19 15.500 31z", "#efe3c2")}${path("M-.5 18L5 18 3 22-.5 22z", "#efe3c2")}`) },
  5: { name: "Five-Tails", en: "dolphin-horse", tail: "silk", color: "#eef2fa", dark: "#a9b6cf", tip: "#d3aa78", head:
    mirror(`${path("M7-26Q12-52 30-72 25-48 18-22z", "#eef2fa")}${path("M30-72Q22-62 17-52L25-50Q28-60 30-72z", "#d3aa78")}${path("M14-18L40-30 24-4z", "#cfd8e8")}${path("M-.5-30Q14-31 19-17 26 0 17 20 12 42-.5 45z", "#eef2fa")}${path("M19-17Q26 0 17 20 12 42-.5 45L-.5 40Q8 34 11 18 19 0 19-17z", "#b9c5da")}${path("M-.5-28L3.500-28-.5-46z", "#d3aa78")}${path("M6-27L10-26 10-40z", "#d3aa78")}
      ${path("M8-4L20-10 18 1Q12 3 8-4z", "#0c2430")}${glow(`<ellipse cx="14.800" cy="-3.400" rx="2.900" ry="3.200" fill="#2fb3b0"/>`)}${path("M9 0Q14 5 19 3L14 12z", "#c9303c")}${ink("M4 32Q6 30 6 27M0 38Q6 38 9 33", "#7f8ca6", 1.8)}`) },
  6: { name: "Six-Tails", en: "slug", tail: "slug", color: "#a9a5d6", dark: "#77709f", tip: "#d9d8f2", head:
    mirror(`${path("M26 20Q40 4 52 12 56 24 42 32L28 40z", "#cfd3ee")}${path("M7-8Q5-32 13-46 25-52 27-40 19-26 21-4z", "#dfe4f7")}${path("M-.5-16Q19-17 25 2 36 20 36 48L-.5 48z", "#dfe4f7")}${path("M25 2Q36 20 36 48L22 48Q28 24 18-6z", "#b9b8e0")}<circle cx="19" cy="-43" r="6" fill="#eef1fd"/>${glow(`<circle cx="19" cy="-43" r="2.800" fill="#6a63b8"/>`)}
      ${[0, 6, 12].map((x) => `<ellipse cx="${x}" cy="${6 - x * 0.2}" rx="1.900" ry="2.900" fill="#4b4580"/>`).join("")}${ink("M8 24Q18 22 22 30M4 38Q12 34 20 40", "#fff", 2.4)}`) },
  7: { name: "Seven-Tails", en: "rhinoceros beetle", tail: "wing", color: "#e08a2a", dark: "#8a4a12", tip: "#66b04a", head:
    mirror(`${path("M20 2L46-14 56 6 46 34 18 30z", "#1f4a8c")}${ink("M36 0L42 18M42-4L48 14M30 4L36 22", "#0a1c3c", 2.4)}${path("M46-14L58-26 56 6z", "#66b04a")}${path("M-.5-20L6-20 6-46Q10-58 24-66 20-54 11-49L-.5-46z", "#3a74c4")}${path("M-.5-24Q19-26 27-9 32 8 19 22L-.5 28z", "#2f66b4")}${path("M27-9Q32 8 19 22L-.5 28-.5 23Q20 16 27-9z", "#1b3f7c")}
      ${path("M5 1L25-9 23 4Q14 8 5 1z", "#0a1220")}${glow(path("M8 1L23-6 21 3Q14 5 8 1z", "#ff9a2e"))}${path("M-.5 16L12 13 10 24-.5 27z", "#0a1220")}${path("M1 16L4 22 7 15zM2 27L5 21 8 25z", "#eef2fa")}${path("M12 22L24 28Q22 44 8 48 14 38 9 28z", "#3a74c4")}`) },
  8: { name: "Eight-Tails", en: "ox-octopus", tail: "tentacle", color: "#a77f8f", dark: "#6b4657", tip: "#d9bcc6", head:
    `${mirror(`${path("M15-22Q24-54 52-56 38-42 34-14z", "#e0cfc0")}${path("M52-56Q36-54 26-44L35-38Q42-50 52-56z", "#8f6f6a")}${path("M-.5-26L8-32 12-25Q22-27 30-14 35 6 25 26 14 42-.5 43z", "#a77f8f")}${path("M30-14Q35 6 25 26 14 42-.5 43L-.5 38Q26 30 30-14z", "#805a6b")}${path("M-.5-8Q12-10 28-9L26-1Q12-2-.5 2z", "#6b4657")}
      ${path("M7 1L24-1Q18 8 7 1z", "#1d0f16")}${glow(`<circle cx="16" cy="1.800" r="2.600" fill="#fff4e4"/>`)}${path("M2 11L8 9 7 14z", "#3c222d")}${path("M-.5 18L21 16 19 29-.5 31z", "#2a121b")}${path("M0 19L6 18.600 6 24-.4 24zM7 18.500L13 18 13 23.500 7 24zM14 18L19.500 17.500 18.500 23 14 23.400zM0 25L6 25 6 30 0 30.400zM7 25L13 24.500 13 29.500 7 30z", "#f6eee0")}`)}
      ${path("M-29-8Q-52-18-60 6-46-2-29 7z", "#e0cfc0")}${path("M29-8Q38-13 45-10L43-2Q36-1 29 7z", "#e0cfc0")}${path("M45-10L43-2 47-5z", "#8f6f6a")}` },
  9: { name: "Nine-Tails", en: "fox", tail: "fur", color: "#ea6a1c", dark: "#a33a0c", tip: "#ffa04a", head:
    mirror(`${path("M6-20Q14-52 34-74 44-46 34-12z", "#ea6a1c")}${path("M18-24Q22-46 32-62 37-42 30-16z", "#1a0c08")}${path("M-.5-25Q14-29 27-19L46 2 37 6 42 16 28 20Q20 34 9 43L-.5 47z", "#ea6a1c")}${path("M27-19L46 2 37 6 42 16 28 20Q20 34 9 43 20 20 24 6z", "#b8480f")}${path("M3 10L10-2 24-12 31-22 35-13 27 3 15 11z", "#1a0c08")}
      ${glow(path("M9 6L25-5 21 5Q15 9 9 6z", "#ff2a1c"))}${path("M17-1.500L18.300 2 17 6 15.700 2z", "#1a0c08")}${path("M-.5 20L6 18 4 25-.5 27z", "#1a0c08")}${path("M-.5 30Q12 29 23 17 20 32 9 39L-.5 42z", "#3a0b08")}${path("M3 30L5.500 36 8 29zM11 27.500L13.500 33 16 24zM4 41L6 35 9 39z", "#fff3dc")}${ink("M26 12L52 10M26 16L50 22", "#1a0c08", 1.500)}`) },
};

/** One tail along a bending line: `a` is its angle from straight up, `bend` how far it turns on the way. */
function tail(kind: TailKind, a: number, bend: number, len: number, b: BeastArt): string {
  const N = 16;
  const wide = { fur: 11, sand: 34, flame: 12, shrimp: 10, spike: 11, silk: 8, slug: 9, wing: 17, tentacle: 12 }[kind];
  const width = (t: number) => {
    if (kind === "fur" || kind === "silk") return wide * (0.45 + 0.9 * Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.12))) * (1 - t ** 5);
    if (kind === "wing") return wide * Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)) ** 0.7;
    if (kind === "slug") return wide * (1 - 0.35 * t) * Math.sqrt(Math.max(0, 1 - t ** 8));
    if (kind === "shrimp") return t > 0.86 ? wide * (0.6 + (t - 0.86) * 6) : wide * (1 - 0.5 * t);
    return wide * (1 - t * 0.96);
  };
  const L: Array<[number, number]> = [], R: Array<[number, number]> = [], C: Array<[number, number, number]> = [];
  let [x, y] = [0, 0];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const h = ((a + bend * t * t) * Math.PI) / 180;
    const w = width(t) * (kind === "flame" && i % 2 && i < N ? 1.35 : 1);
    C.push([x, y, h]);
    L.push([x - w * Math.cos(h), y - w * Math.sin(h)]);
    R.push([x + w * Math.cos(h), y + w * Math.sin(h)]);
    x += (len / N) * Math.sin(h);
    y -= (len / N) * Math.cos(h);
  }
  const at = (p: number[]) => `${n1(p[0]!)} ${n1(p[1]!)}`;
  const outline = `M${L.map(at).join("L")}L${[...R].reverse().map(at).join("L")}z`;
  const half = (from: number) => `M${C.slice(from).map(at).join("L")}L${R.slice(from).reverse().map(at).join("L")}z`;
  const end = (from: number) => `M${L.slice(from).map(at).join("L")}L${R.slice(from).reverse().map(at).join("L")}z`;
  const on = (i: number, side: number, out: number) => { const [cx, cy, h] = C[i]!; return [cx + side * out * Math.cos(h), cy + side * out * Math.sin(h)]; };
  const across = (from: number, step: number) => C.map((_, i) => i).filter((i) => i >= from && i < N && (i - from) % step === 0).map((i) => `M${at(L[i]!)}L${at(R[i]!)}`).join("");
  const more = {
    fur: path(end(12), b.tip), silk: path(end(12), b.tip), flame: path(end(11), b.tip), slug: ink(`M${C.slice(3, 13).map((p) => at([p[0] - 3, p[1]])).join("L")}`, b.tip, 2.2),
    sand: ink(across(2, 3), b.tip, 2.4), shrimp: `${ink(across(2, 2), b.dark, 1.8)}${path(end(13), b.tip)}`,
    spike: C.map((_, i) => i).filter((i) => i > 4 && i < N && i % 2 === 0).map((i) => [-1, 1].map((s) => path(`M${at(on(i - 1, s, width((i - 1) / N) - 2.5))}L${at(on(i + 1, s, width(i / N) + 7))}L${at(on(i + 1, s, width((i + 1) / N) - 2.5))}z`, "#e8c49a")).join("")).join("") + path(end(13), b.tip),
    wing: `${ink(`M${C.map(at).join("L")}`, b.tip, 3)}${ink([4, 7, 10].map((i) => `M${at(C[i]!)}L${at(on(i + 3, 1, width((i + 3) / N) * 0.8))}M${at(C[i]!)}L${at(on(i + 3, -1, width((i + 3) / N) * 0.8))}`).join(""), b.dark, 1.2)}`,
    tentacle: C.filter((_, i) => i > 2 && i < 15 && i % 2 === 0).map((p, k) => { const w = width((k * 2 + 4) / N) * 0.45; return `<circle cx="${n1(p[0] - w * Math.cos(p[2]))}" cy="${n1(p[1] - w * Math.sin(p[2]))}" r="${n1(Math.max(0.8, w * 0.62))}" fill="${b.tip}"/>`; }).join(""),
  }[kind];
  return `${path(outline, b.color)}${path(half(0), b.dark, ` opacity=".5"`)}${more}`;
}

function beastArt(b: Beast): string {
  const art = BEASTS[b.tails]!;
  const n = b.tails;
  const per = b.pool ? b.pool.max / n : 1;
  const tails = Array.from({ length: n }, (_, i) => {
    // Fill from the middle out, so the fan empties evenly.
    const spread = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    const rank = [...Array(n).keys()].sort((p, q) => Math.abs(p - (n - 1) / 2) - Math.abs(q - (n - 1) / 2) || p - q).indexOf(i);
    const lit = b.pool ? Math.max(0, Math.min(1, b.pool.now / per - rank)) : 0;
    const a = n === 1 ? 62 : spread * (n < 4 ? 56 : 82);
    const bend = n === 1 ? -95 : art.tail === "wing" ? spread * 8 : art.tail === "tentacle" ? (Math.abs(spread) > 0.6 ? -1 : 1) * Math.sign(spread) * 150 * (0.55 + 0.45 * Math.abs(spread)) : spread * -34;
    const last = art.tail === "wing" && i === (n - 1) / 2; // the beetle's one true tail
    const len = (art.tail === "tentacle" ? 132 : n === 1 ? 150 : 112) + 38 * Math.abs(Math.sin((a * Math.PI) / 180));
    return { z: -Math.abs(spread), svg: `<g transform="translate(170 142)"><g class="tail${lit ? " lit" : ""}" style="opacity:${(0.16 + 0.84 * lit).toFixed(2)};animation-delay:-${(i * 0.7).toFixed(1)}s">${tail(last ? "silk" : art.tail, a, bend, len, last ? { ...art, color: "#66b04a", dark: "#2f6a24", tip: "#a6e07c" } : art)}</g></g>` };
  }).sort((p, q) => p.z - q.z).map((t) => t.svg).join("");
  return `<svg viewBox="0 0 340 178" class="nlw-art${b.pool ? "" : " asleep"}" style="--glow:${art.color}" aria-hidden="true"><ellipse class="halo" cx="170" cy="120" rx="120" ry="62"/>${tails}<g transform="translate(170 124) scale(1.08)">${art.head}</g>${b.pool ? "" : `<g transform="translate(170 118)"><rect x="-15" y="-24" width="30" height="48" rx="1.500" fill="#f5e9c8" stroke="#7c5a28" stroke-width="1.500"/><text y="9" text-anchor="middle" font-size="25" font-weight="700" fill="#8c1d16">封</text></g>`}</svg>`;
}

function beast(b: Beast | null): string {
  if (!b) return "";
  const art = BEASTS[b.tails];
  const cloak = b.cloak ? (b.out ? `Cloak, ${plural(b.out, "tail")} out` : "Chakra cloak") : "";
  if (!b.pool) return card("beast", beastArt(b), art!.name, cloak || "Sealed", text("Its chakra shows here once you draw on it."));
  const bar = `<div class="nlw-pow__m"><b>Chakra</b><span class="nlw-pow__bar"><i style="width:${Math.max(0, Math.min(100, (b.pool.now / Math.max(1, b.pool.max)) * 100)).toFixed(1)}%"></i></span><span>${num(b.pool.now)}/${num(b.pool.max)}</span></div>`;
  return card("beast", art ? beastArt(b) : "", art?.name ?? "Tailed Beast", cloak, `${bar}${text(
    art ? `${b.half ? "This is half its chakra. " : ""}Each tail holds ${num(Math.round(b.pool.max / b.tails))}.` : "",
    "A quarter of the pool returns each night. Every tail beyond your control costs 5 HP a scene.")}`);
}

/* ---------- eight gates ---------- */

const GATES: Array<[string, string, number, number, string]> = [
  ["開", "Opening", 55, 13, "Lifts the mind's limit on the muscles."], ["休", "Healing", 65, 13, "Forces strength back into a tired body."], ["生", "Life", 60, 44, "Blood races and the skin turns red."], ["傷", "Pain", 60, 60, "Speed breaks human limits; muscles start to tear."],
  ["杜", "Limit", 60, 92, "Moves faster than sound."], ["景", "View", 60, 78, "Sweat bursts into green steam."], ["驚", "Wonder", 60, 106, "Blue steam pours off the body; bones break on impact."], ["死", "Death", 69, 60, "Boiling blood becomes crimson steam. The body burns to ash within minutes."],
];
const gateHue = (n: number) => (n >= 8 ? "#ff3524" : n === 7 ? "#3aa8ff" : n === 6 ? "#46e06a" : n >= 3 ? "#ff7a5c" : "#e9d9a0");
function gates(open: number, figure: string): string {
  if (!open) return "";
  const hue = gateHue(open);
  const nodes = GATES.map(([, , x, y], i) => `<circle cx="${x}" cy="${y}" r="${i < open ? 4.200 : 2.600}" class="${i < open ? "on" : ""}"/>`).join("");
  const doors = GATES.map(([kanji, name], i) => `<g transform="translate(${132 + (i % 4) * 51} ${i < 4 ? 14 : 82})" class="door${i < open ? " on" : ""}">
    <path d="M-3 9Q21 1 45 9L43 14Q21 7-1 14zM3 14h5v43H3zM34 14h5v43h-5zM1 20h40v3H1z"/><rect x="9" y="24" width="24" height="33" rx="1"/><text x="21" y="47" text-anchor="middle">${kanji}</text><text class="en" x="21" y="68" text-anchor="middle">${name}</text></g>`).join("");
  const art = `<svg viewBox="0 0 340 158" class="nlw-art nlw-gates" style="--glow:${hue}" aria-hidden="true"><g transform="translate(16 6) scale(.68)"><g class="aura">${figure}</g><g class="man${open >= 3 ? " red" : ""}">${figure}</g>${nodes}</g>${doors}</svg>`;
  return card("gates", art, "Eight Gates", `${plural(open, "gate")} open`, text(GATES[open - 1]![4], "The price is HP and injuries, never chakra."));
}

/* ---------- sage mode and the cursed seal ---------- */

function sage(s: Powers["sage"]): string {
  if (!s) return "";
  const eye: Look = { kind: s.kind === "snake" ? "snake" : "toad", tomoe: 0 };
  const art = eyePair(eye, eye, "", { pigment: s.kind === "snake" ? "#6b3d86" : "#d8641c" });
  return card("sage", art, "Sage Mode", s.now <= 0 ? "Spent" : "", `<div class="nlw-pow__m"><b>Nature</b><span class="nlw-pow__bar"><i style="width:${Math.max(0, Math.min(100, (s.now / Math.max(1, s.max)) * 100)).toFixed(1)}%"></i></span><span>${s.now}/${s.max}</span></div>
    ${text("Holding it costs 10 an exchange. A senjutsu technique costs 50 at S rank, 25 at A and 10 below. At 0 it ends.")}`);
}

const FLAME = "M0-15C-7-25 2-31-5-43-14-55 0-60-3-74 7-63 11-55 5-45 1-36 13-31 6-16z";
const LICK = "M0-17C6-24 0-32 8-38 5-47 13-50 14-60 19-49 16-42 11-36 9-27 10-22 5-15z";
function seal(s: Powers["seal"]): string {
  if (!s) return "";
  const two = s.level >= 2;
  const mark = s.name === "Earth" ? ring(3, path("M-2.500-3L-2.500-15 2.500-15 2.500-3Q0-1-2.500-3zM-2.500-15L6-15 6-11 2.500-11z", "#170707")) : ring(3, `<g transform="scale(1.1)">${TOMOE.replaceAll(NIGHT, "#170707")}</g>`);
  const spread = Array.from({ length: two ? 14 : 7 }, (_, i, all = two ? 14 : 7) => `<g transform="rotate(${(360 / all) * i + 8}) scale(${i % 2 ? 1 : 1.3} ${n1((two ? 1.500 : 0.95) + (i % 3) * 0.17)})">${path(i % 2 ? LICK : FLAME, "#170707")}</g>`).join("");
  const art = `<svg viewBox="0 0 340 126" class="nlw-art nlw-curse" style="--glow:#ff5a1c" aria-hidden="true"><rect width="340" height="126" fill="${two ? "#6d6474" : "#d9ab86"}"/><path d="M0 98Q90 74 170 96T340 84V126H0z" fill="#000" opacity=".12"/><g transform="translate(170 63)"><g class="spread">${spread}${two ? [-104, 104].map((x) => `<g transform="translate(${x} 4) scale(.8)">${ring(7, path(LICK, "#170707"), 20)}</g>`).join("") : ""}</g><circle class="halo" r="31"/><circle r="26" fill="${two ? "#6d6474" : "#d9ab86"}"/><g class="mark">${mark}</g></g></svg>`;
  return card("seal", art, s.name ? `Cursed Seal of ${s.name}` : "Cursed Seal", `Level ${s.level}`, text(two ? "Jutsu cost a tenth of the usual chakra." : "Jutsu cost half the usual chakra.", "It takes 5 HP each scene and erodes the body while it stays active."));
}

/** Class for the glow and marks on the body figure; the strongest active form wins. */
export function auraOf(h: Header): string {
  const p = powersOf(h);
  return [p.gates ? `g${p.gates >= 8 ? 8 : p.gates >= 6 ? p.gates : p.gates >= 3 ? 3 : 1}` : p.beast && (p.beast.cloak || (p.beast.pool && p.beast.pool.now > 0)) ? `beast b${p.beast.tails}` : p.sage && p.sage.now > 0 ? "sage" : p.seal ? "curse" : "", p.seal ? `marked m${p.seal.level}` : ""].filter(Boolean).join(" ");
}

/** Every eye, beast and form in the header. Empty for a shinobi who has none. */
export function renderPowers(h: Header, figure: string): string {
  const p = powersOf(h);
  return [beast(p.beast), gates(p.gates, figure), sage(p.sage), seal(p.seal), eyes(p, h.name)].join("");
}
