import type { Header } from "./types";

/** Hidden villages and other bodies that put their mark on a forehead protector, and the words the card uses for each. */
const VILLAGES = [
  ["leaf", "Konohagakure", /\bkonoha(?:gakure)?\b|\b(?:hidden )?leaf village\b|\bhidden leaf\b/i],
  ["sand", "Sunagakure", /\bsuna(?:gakure)?\b|\bhidden sand\b|\bsand village\b/i],
  ["mist", "Kirigakure", /\bkiri(?:gakure)?\b|\bhidden mist\b|\bmist village\b/i],
  ["cloud", "Kumogakure", /\bkumo(?:gakure)?\b|\bhidden cloud\b|\bcloud village\b/i],
  ["stone", "Iwagakure", /\biwa(?:gakure)?\b|\bhidden stone\b/i],
  ["sound", "Otogakure", /\boto(?:gakure)?\b|\bhidden sound\b|\bsound village\b/i],
  ["rain", "Amegakure", /\bame(?:gakure)?\b|\bhidden rain\b/i],
  ["grass", "Kusagakure", /\bkusa(?:gakure)?\b|\bhidden grass\b/i],
  ["waterfall", "Takigakure", /\btaki(?:gakure)?\b|\bhidden waterfall\b/i],
  ["hotwater", "Yugakure", /\byugakure\b|\bhidden hot water\b/i],
  ["frost", "Shimogakure", /\bshimo(?:gakure)?\b|\bhidden frost\b/i],
  ["star", "Hoshigakure", /\bhoshi(?:gakure)?\b|\bhidden star\b/i],
  ["valley", "Tanigakure", /\btani(?:gakure)?\b|\bhidden valley\b/i],
  ["whirlpool", "Uzushiogakure", /\buzushio(?:gakure)?\b|\bhidden eddy\b/i],
  ["snow", "Yukigakure", /\byukigakure\b|\bhidden snow\b/i],
  ["pebble", "Ishigakure", /\bishigakure\b/i],
  ["moon", "Tsukigakure", /\btsukigakure\b|\bhidden moon\b/i],
  ["key", "Jōmae Village", /\bj[oō]mae\b/i],
  ["flower", "Nadeshiko Village", /\bnadeshiko\b/i],
  ["craft", "Takumi Village", /\btakumi\b/i],
  ["iron", "Land of Iron", /\bland of iron\b|\bsamurai\b/i],
  ["allied", "Allied Shinobi Forces", /\ballied shinobi\b/i],
] as const;
export type Village = (typeof VILLAGES)[number][0];
export const villageName = (v: Village) => VILLAGES.find(([k]) => k === v)![1];

/** The village a text names first. */
export function villageIn(text: string): Village | null {
  let best: Village | null = null, at = Infinity;
  for (const [key, , re] of VILLAGES) {
    const i = text.search(re);
    if (i >= 0 && i < at) [best, at] = [key, i];
  }
  return best;
}

export interface Band {
  /** Null when the header names no village: the plate stays blank. */
  village: Village | null;
  /** A missing-nin's own scratch through the mark. */
  struck: boolean;
}
const DESERTER = /\bmissing[- ]?nin\b(?![- ]?hunt)|\bnuke-?nin\b|\brogue\b|\brenegade\b|\bdefect(?:ed|or)\b|\bdeserter\b|\btraitor to\b/i;
/** A body whose members keep their old village's plate, cut through. */
const OUTLAWS = /\bakatsuki\b/i;
/** Students and civilians haven't earned a forehead protector. */
const BARE = /\bacademy (?:student|pupil)\b|\bstudent\b|\bcivilian\b|\bmerchant\b|\bfarmer\b/i;
const NIN = /\b(?:genin|ch[uū]nin|j[oō]nin|anbu|root|sannin|shinobi|kunoichi|\w+-nin|samurai|kage)\b/i;

/** The forehead protector the Identity line describes, or null for someone who wouldn't wear one. */
export function bandOf(h: Header): Band | null {
  // Name | Age | Origin | Rank and post
  const post = h.identity.split(/ — /)[0]!.split("|").slice(3).join("|");
  if (BARE.test(post) && !NIN.test(post)) return null;
  const sworn = villageIn(h.allegiance), served = villageIn(post);
  // Someone who left one village and serves another wears the new one's mark.
  if (sworn && served && sworn !== served && !DESERTER.test(h.allegiance)) return { village: sworn, struck: false };
  const village = sworn ?? served;
  return { village, struck: !!village && (DESERTER.test(`${post} ${h.allegiance}`) || OUTLAWS.test(`${post} ${h.allegiance}`) || left(h.allegiance, village)) };
}
/** "formerly Konohagakure", "Konohagakure (former)". */
function left(text: string, v: Village): boolean {
  const m = text.match(VILLAGES.find(([k]) => k === v)![2]);
  return !!m && (/\b(?:former(?:ly)?(?: of)?|ex)[- ]+$/i.test(text.slice(0, m.index)) || /^\s*\(?former/i.test(text.slice(m.index! + m[0].length)));
}
