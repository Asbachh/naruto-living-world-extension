import BOOK from "../data/events.json";
import { findPlace, plain, PLACES, VILLAGE, VILLAGES, within, type Layer } from "./places";
import { splitLedger } from "./records";
import { ROADS } from "./roads";
import type { TrackerState } from "./types";
import { asWritten, clockOf, worldOf, type Known, type World } from "./world";

/**
 * What stands where, at this point of this story. The maps are painted as the
 * world is on an ordinary day of Part I; this says what is different now: the
 * age the campaign is set in, and what its events have built or broken.
 *
 * It follows the card's own rule (Location state by arc): a change only counts
 * if its cause really happened here. If play changed the cause, the place keeps
 * the state it had, and what the story itself says about a place outranks both.
 * The page gets this and nothing else, so it holds only what the character can
 * know: news of a far place takes its days to arrive.
 */
export type Look = "building" | "hurt" | "ruin" | "rebuilding" | "new" | "empty" | "busy" | "alert" | "held" | "asleep";
export interface PlaceNow {
  /** Not on the map: not there yet, or not any more. */
  hidden?: true;
  /** What it is called now, where that differs. */
  name?: string;
  look?: Look;
  /** The look in a word or two. */
  tag?: string;
  /** What has become of it, told before what it is. */
  now?: string;
  /** In place of what the World book says of it in the story's own time. Empty: say nothing. */
  text?: string;
  run?: string;
  prices?: string;
  rules?: string;
  danger?: string;
  /** Since when, if that was in play. */
  day?: number;
}
export type Face = "first" | "second" | "third" | "fourth" | "tsunade" | "jiraiya" | "kakashi" | "naruto";
export interface Atlas {
  /** An earlier age, or a war that is on. Empty on an ordinary day of the story. */
  age: string;
  about: string;
  places: Record<string, PlaceNow>;
  /** On the Hokage Rock, left to right. */
  faces: Face[];
  /** Where armies face each other. */
  fronts: Array<{ name: string; x: number; y: number }>;
  /** Villages there is no map of in this age. */
  closed: Layer[];
  /** What the story has built or broken, in the order it happened. */
  changed: string[];
  /** The Third's face is cracked. */
  cracked?: true;
  /** The moon has put the world to sleep. */
  dream?: true;
}

export const TAG: Record<Look, string> = { building: "Under construction", hurt: "Damaged", ruin: "Destroyed", rebuilding: "Being rebuilt", new: "Modern", empty: "Empty", busy: "Busy", alert: "On alert", held: "Occupied", asleep: "Asleep" };

/* ---------- the ages ---------- */

/** The arc a line belongs to: "NS-ARC-14", or the third and fourth figure of an event's code. */
const numberOf = (after: string) => Number((/ARC-(\d+)/.exec(after) ?? /^7\d(\d\d)/.exec(after))?.[1] ?? 0);
const STORY = 7;
const AGES: Array<[name: string, about: string, fronts?: Atlas["fronts"]]> = [
  ["Warring States", "There are no hidden villages. Clans fight for whoever pays them, and few of their people live to be thirty.", [{ name: "Senju against Uchiha", x: 694, y: 677 }]],
  ["The founding of Konohagakure", "The first hidden village is being built, by clans that were killing each other not long ago."],
  ["First Shinobi World War", "The hidden villages are young, and all five great nations are at war with each other."],
  ["Second Shinobi World War", "The great nations fight their war on the soil of the small ones, and most of all in the Rain.", [{ name: "Konoha, Suna and Iwa", x: 452, y: 696 }]],
  ["Third Shinobi World War", "The great nations are at war again, and short of everything. Konoha and Iwa face each other in the Land of Grass.", [{ name: "Konoha against Iwa", x: 505, y: 632 }, { name: "Kiri raids the coast", x: 985, y: 668 }, { name: "Suna's border", x: 452, y: 828 }]],
  ["After the Nine-Tails' attack", "Konoha has built up again what the fox broke, and the Uchiha have been moved to its edge."],
];
const NTH: Record<string, number> = { first: 3, second: 4, third: 5 };
const eraIn = (raw: string) => raw.match(/^[ \t]*Chronology\b.*?\bEra:[ \t]*([^|\r\n]+)/im)?.[1] ?? "";
/** Which age a header is set in, and whether that age's war is over. The token says, and in a sandbox or the founding years the Era on the Chronology line does. */
export function ageOf(token: string, raw: string): { age: number; peace: boolean } {
  const era = eraIn(raw);
  const known = /HIST-2|ARC-06/.test(token) ? 5 : /HIST-3/.test(token) ? 6 : /NS-(?:ARC|FILM)/.test(token) ? STORY : 0;
  if (known) return { age: known, peace: false };
  const war = era.match(/\b(before|after|since|following|between|end of)?[ \t]*(?:the[ \t]+)?(first|second|third)\b(?=[^.;]*\bwars?\b)/i);
  if (war) {
    const nth = NTH[war[2]!.toLowerCase()]!;
    return /before/i.test(war[1] ?? "") ? { age: nth - 1, peace: true } : { age: nth, peace: !!war[1] };
  }
  if (/HIST-1/.test(token) || /warring states|sengoku|before the (?:hidden )?villages/i.test(era)) return { age: /found(?:ing|ed)/i.test(era) && !/warring/i.test(era) ? 2 : 1, peace: false };
  return { age: /founding of konoha/i.test(era) ? 2 : /nine-?tails|ky[uū]+bi/i.test(era) && !/before/i.test(era) ? 6 : STORY, peace: false };
}

/** Between the last battle and the epilogue. */
const AFTER_WAR = 19.5;
/** The arc a sandbox is set in, if its Era names one: "Part I, a month after the Land of Waves" comes after that arc, and before the next. */
function arcOf(raw: string): number {
  const era = plain(eraIn(raw)), war = era.match(/ (before|after|since|following)?(?: the)? fourth (?:great )?(?:shinobi |ninja )?(?:world )?war /);
  if (war) return !war[1] ? 16 : war[1] === "before" ? 15 : AFTER_WAR;
  for (const [token, name] of BOOK.arcs as Array<[string, string]>) {
    const n = numberOf(token), at = n && n !== 6 ? era.indexOf(plain(name.replace("Prologue — ", ""))) : -1;
    if (at >= 0) return n + (/ after (?:the )?$/.test(era.slice(0, at + 1)) ? 1 : 0);
  }
  return 0;
}

const HIDE: PlaceNow = { hidden: true };
/** How places differed from ages first to last, as far as the World book tells. Later lines add to earlier ones. */
const PAST: Array<[from: number, to: number, places: string, now: PlaceNow]> = [
  [1, 1, "Konohagakure", HIDE],
  [1, 2, "Sunagakure|Kirigakure|Kumogakure|Iwagakure|Amegakure|Kusagakure|Takigakure|Yugakure|Shimogakure|Tanigakure|Tsukigakure|Jōmae Village|Ishigakure|Nadeshiko Village|Hōzuki Castle|Valley of the End", HIDE],
  [1, 4, "Kannabi Bridge", HIDE], [6, 6, "Kannabi Bridge|Allied Shinobi HQ|God Tree", HIDE], [1, 5, "Allied Shinobi HQ|God Tree", HIDE],
  [1, 6, "Great Naruto Bridge|Otogakure", HIDE],
  [1, 6, "Land of Sound", { name: "Land of Rice Fields", text: "A small, quiet farming country of terraced rice fields and bamboo valleys. It has no ninja of its own." }],
  [1, 2, "Land of Fire|Land of Wind|Land of Earth|Land of Lightning|Land of Water", { run: "Its daimyō, who pays the clans to fight.", danger: "Clan wars, and nobody to keep the peace." }],
  [1, 2, "Land of Iron", { run: "The samurai.", rules: "" }], [3, 5, "Land of Iron", { run: "The samurai." }],
  [1, 2, "Land of Vegetables", { text: "A small mountain country." }],
  [1, 2, "Takumi Village", { text: "A village of artisans who make weapons." }],
  [1, 4, "Hoshigakure", { text: "A village founded long ago, where a meteorite fell. A canyon of poisonous gas protects it from raids." }],
  [1, 4, "Land of Mountains", { text: "The country of Kagerō Village." }],
  [1, 4, "Fire Capital", { run: "The Fire Daimyō." }],
  [1, 5, "Land of Noodles|Land of Swamps|Land of Fangs", { run: "Its daimyō." }],
  [1, 5, "Bamboo Village", { run: "" }], [1, 5, "Degarashi Port", { run: "", danger: "" }],
  [1, 5, "Rōran", { text: "A desert kingdom that is said to have a thousand towers. The World book marks it as movie material, for campaigns that include the movie stories." }],
  [1, 2, "Uzushiogakure", { name: "Land of Whirlpools", text: "The island home of the Uzumaki clan, who are known for long lives and for their sealing jutsu." }],
  [2, 2, "Konohagakure", { look: "building", tag: "Being built", text: "A new village in a forest basin, at the foot of a great cliff. Clans that fought each other for generations have agreed to live here together.", run: "", prices: "", rules: "" }],
  [3, 3, "Konohagakure", { text: "The Hidden Leaf: a young village in a forest basin, founded by the Senju and the Uchiha beneath the Hokage Rock.", run: "The Second Hokage, Tobirama Senju.", prices: "" }],
  [3, 3, "Kirigakure", { run: "The Second Mizukage, Gengetsu Hōzuki." }], [3, 3, "Iwagakure", { run: "The Second Tsuchikage, Mū." }], [3, 3, "Kumogakure", { run: "The Second Raikage." }],
  [3, 3, "Valley of the End", { now: "The first summit of the five Kage was held here." }],
  [3, 5, "Yugakure", { text: "The Hidden Hot Water: a hidden village among the hot springs, with shinobi of its own." }],
  [4, 4, "Land of Rain", { danger: "Three armies. Fields are burned, and no village is safe." }], [4, 4, "Land of the Sky", { danger: "It has gone to war with the five great nations." }],
  [4, 6, "Konohagakure", { run: "The Third Hokage, Hiruzen Sarutobi." }], [4, 6, "Iwagakure", { run: "The Third Tsuchikage, Ōnoki." }], [4, 6, "Amegakure", { run: "Hanzō of the Salamander." }],
  [5, 5, "Kumogakure", { run: "The Third Raikage." }], [5, 5, "Sunagakure", { now: "The Third Kazekage has vanished, and that is one of the reasons for this war.", run: "" }],
  [5, 5, "Uzushiogakure", { look: "ruin", now: "Other villages feared its sealing jutsu, and joined forces to wipe it out." }],
  [6, 6, "Uzushiogakure", { look: "ruin", now: "Other villages feared its sealing jutsu, and joined forces to wipe it out." }], [6, 6, "Rōran", { look: "ruin", tag: "In ruins", now: "The kingdom fell in a war." }],
  [6, 6, "Sunagakure", { run: "The Fourth Kazekage." }], [6, 6, "Kirigakure", { run: "The Fourth Mizukage, Yagura." }], [6, 6, "Kumogakure", { run: "The Fourth Raikage." }],
  // inside Konohagakure
  [3, 5, "Uchiha Compound", HIDE], [3, 3, "Chūnin Exam Stadium", HIDE], [3, 4, "Ichiraku Ramen", HIDE], [5, 6, "Ichiraku Ramen", { run: "Teuchi." }],
  [6, 6, "Uchiha Compound", { now: "The clan was moved out here after the fox's attack." }],
  [3, 5, "Yamanaka Flowers", { run: "The Yamanaka clan." }], [3, 5, "Dango Shop", { text: "A bustling sweet shop famous for its skewered mitarashi dango." }], [3, 5, "Intelligence Division", { run: "" }],
];

/* ---------- the story's own time ---------- */

interface Row {
  /** One name, or several with | between them. */
  place: string;
  /** Any one of these: an event that has to have come out as the books have it, or an arc's token. Empty: from the start. */
  after: string;
  /** Branches it doesn't happen in, and the only ones it does. */
  unless?: string[];
  only?: string[];
  /** A fact it stands on, where no event vouches for it. Once play has taken that away, or put it in doubt, it isn't so. */
  fact?: string;
  /** Only something that looks like this now can change so. */
  from?: Look[];
  /** Null: as the World book has it. */
  now: PlaceNow | null;
}
const UCHIHA = "THE UCHIHA ARE DEAD", WAR = "WAR IS DECLARED", BRIDGE = "Great Naruto Bridge", LEAF = "Konohagakure", TREE = "God Tree";
const EXAM = "Exam in progress", MARCH = "7215108|NS-ARC-16", PEACE = "7219109|NS-ARC-20";
const GATO: PlaceNow = { look: "held", tag: "Under Gatō", now: "Gatō, the head of a shipping company, controls its harbour and all its trade. His thugs walk the streets, and the shops are nearly empty.", run: "Gatō, in all but name." };
const SCARRED: PlaceNow = { look: "hurt", tag: "Scarred", now: "Both statues carry fresh damage." }, MODERN: PlaceNow = { look: "new", now: "Years after the war, high buildings stand behind the Hokage Rock and among the roofs." };
const BROKEN: PlaceNow = { look: "ruin", tag: "Broken", now: "A perfectly round piece, as big as a house, is missing from its middle.", danger: "The drop, and no way across." };
/** In story order. The last line that holds is how the place is. */
const NOW: Row[] = ([
  { place: "Uzushiogakure", after: "", now: { look: "ruin", now: "It has lain in ruins for decades. Other villages feared its sealing jutsu, and joined forces to wipe it out." } },
  { place: "Rōran", after: "", now: { look: "ruin", tag: "In ruins", now: "The kingdom fell in a war, years ago." } },
  { place: "Kannabi Bridge", after: "", now: HIDE },
  { place: "Kannabi Bridge", after: "", only: ["9106104"], now: { now: "It still stands. In the last war Konoha tried to bring it down, and failed." } },
  { place: `Allied Shinobi HQ|${TREE}`, after: "", now: HIDE },
  { place: "Uchiha Compound", after: "", fact: UCHIHA, now: { look: "empty", now: "The clan is gone, and nobody walks its streets.", run: "" } },
  { place: "Naka Shrine", after: "", fact: UCHIHA, now: { look: "empty", now: "The clan it belonged to is gone.", run: "" } },
  { place: "Police Headquarters", after: "", fact: UCHIHA, now: { now: "The Uchiha clan ran it, and the clan is gone.", run: "" } },

  // the Land of Waves
  { place: BRIDGE, after: "", now: { name: "Unfinished bridge", look: "building", text: "A long stone bridge that reaches out from the Land of Waves and stops partway over the channel." } },
  { place: "Land of Waves", after: "7101106", now: GATO }, { place: "Land of Waves", after: "7101105|7101106", only: ["9101103"], now: GATO },
  { place: BRIDGE, after: "7101110", now: null },
  { place: "Land of Waves", after: "7101110", now: { now: "Gatō is dead, and its people run their own harbour again." } },
  // Zabuza is spared, bought off or outnumbered: the mission went another way, but the builder is alive and nobody stops him. What they call it is up to the story.
  { place: BRIDGE, after: "NS-ARC-02", only: ["9101103", "9101104", "9101105"], unless: ["9101106"], now: { name: "Bridge to the Land of Waves" } },
  { place: "Land of Waves", after: "NS-ARC-02", from: ["held"], unless: ["9101106"], now: null },
  { place: "Land of Waves", after: "NS-ARC-02", only: ["9101105"], unless: ["9101106"], now: { now: "Gatō is dead. Zabuza Momochi has his ships and his money." } },
  { place: "Land of Waves", after: "NS-ARC-02", only: ["9101106"], now: { ...GATO, tag: "Harbour closed", now: "Gatō has closed the harbour, and nothing comes in or goes out without his leave." } },
  { place: "Land of Waves", after: "NS-ARC-07", unless: ["9101106"], now: null },

  // the Chūnin Exams, and what they ended in
  { place: LEAF, after: "7102101", now: { look: "busy", tag: "Chūnin Exams", now: "Squads from five other villages are here for the Chūnin Exams." } },
  { place: "Konoha Ninja Academy", after: "7102101", now: { look: "busy", tag: EXAM, now: "The written exam is held here, on the third floor." } },
  { place: "Konoha Ninja Academy", after: "7102102|NS-ARC-03", now: null },
  { place: "Forest of Death", after: "7102102", now: { look: "busy", tag: EXAM, now: "The second exam is on. Squads of genin are inside, fighting each other for scrolls." } },
  { place: "Forest of Death", after: "7102105", now: { look: "busy", tag: EXAM, now: "The squads that got through are fighting one against one in the tower at its centre." } },
  { place: "Forest of Death", after: "7102108|NS-ARC-03", now: null },
  { place: "Chūnin Exam Stadium", after: "7102109", now: { look: "busy", tag: "Exam finals", now: "The finals are held here, before lords and guests from many countries." } },
  { place: `${LEAF}|Chūnin Exam Stadium`, after: "NS-ARC-03", from: ["busy"], now: null },
  { place: LEAF, after: "7102112|7103101", now: { look: "hurt", tag: "Under attack", now: "The Sand and the Sound are attacking, in the middle of the Chūnin Exams.", danger: "Enemy shinobi in the streets, and giant snakes at the wall." } },
  { place: "Chūnin Exam Stadium", after: "7103101", now: { look: "hurt", now: "The attack began here, during the finals." } },
  { place: "Sunagakure", after: "7103101", now: { now: "It has attacked Konoha, side by side with the Sound." } },
  { place: LEAF, after: "7103107|NS-ARC-04", from: ["hurt"], now: { look: "hurt", now: "The Sand and the Sound attacked it in the middle of the Chūnin Exams. Walls and roofs are being mended." } },
  { place: LEAF, after: "7103107|NS-ARC-04", only: ["9103103"], now: { look: "hurt", tag: "Badly damaged", now: "The One-Tail broke in over the wall. A quarter of the village lies under sand and rubble." } },
  { place: "Hokage Tower", after: "7103107|NS-ARC-04", fact: "THE CHAIR IS EMPTY", now: { now: "The Hokage's chair is empty. The elders are looking for a Fifth." } },
  { place: "Konoha Cemetery", after: "7103108", now: { now: "The Third Hokage's funeral was held here in the rain." } },
  { place: "Sunagakure", after: "7103108", now: { now: "It has surrendered to Konoha, and the two villages have made peace." } },
  { place: "Tanzaku Quarters", after: "7104104", now: { look: "hurt", tag: "Castle in ruins", now: "The famous castle on the hill was blown apart.", text: "A lively pleasure town of lantern-lit streets, gambling dens, taverns, food stalls and hot spring resorts. Merchants, nobles and off-duty shinobi all mix here." } },
  { place: "Hokage Tower", after: "7104108|NS-ARC-07", now: null },
  { place: "Konoha Hospital", after: "7105101", now: { look: "hurt", tag: "Roof damaged", now: "Two genin fought on its roof, and both water tanks have holes in them." } },
  { place: "Valley of the End", after: "7105110", now: SCARRED }, { place: "Valley of the End", after: "NS-ARC-07", only: ["9105101", "9105104"], now: SCARRED },
  { place: `${LEAF}|Chūnin Exam Stadium|Konoha Hospital`, after: "NS-ARC-07", from: ["hurt"], now: null },
  { place: "Sunagakure|Konoha Cemetery", after: "NS-ARC-07", now: null },

  // Akatsuki
  { place: "Sunagakure", after: "7207102", unless: ["9207102"], now: { look: "alert", tag: "Attacked", now: "Akatsuki came for the Kazekage. His sand kept the blast off the roofs, but they carried him away." } },
  { place: "Sunagakure", after: "NS-ARC-07", only: ["9207102"], now: { now: "Akatsuki came for the Kazekage, and two of them were taken prisoner here." } },
  { place: "Sunagakure", after: "7207110", now: { now: "Akatsuki had carried the Kazekage off. He is home again, alive." } },
  { place: "Sunagakure", after: "NS-ARC-08", now: null },
  { place: "Sunagakure", after: "NS-ARC-08", only: ["9207101"], now: { look: "alert", tag: "In mourning", now: "The Fifth Kazekage is dead. Akatsuki killed him for the beast he carried." } },
  { place: "Tenchi Bridge", after: "7208104", now: { look: "ruin", now: "The bridge is gone. Only the two cliffs are left.", danger: "The drop, and no way across." } },
  { place: "Fire Temple", after: "7209102", unless: ["9209105"], now: { look: "ruin", tag: "In ruins", now: "Two of Akatsuki smashed the gate and killed the monks.", run: "" } },
  { place: "Fire Temple", after: "NS-ARC-10", only: ["9209105"], now: { now: "Two of Akatsuki came for its head monk, and the monks drove them off." } },
  { place: "Konoha Cemetery", after: "7209105", unless: ["9209101"], now: { now: "The newest stone here is Asuma Sarutobi's." } },
  { place: "Nara Clan Forest", after: "7209107", unless: ["9209104"], now: { look: "hurt", tag: "A deep pit", now: "There is a new pit among the trees, filled with broken rock. The deer keep watch over it." } },
  { place: "Otogakure", after: "7210101", unless: ["9210101"], now: { look: "empty", tag: "Emptying", now: "Its master is said to be dead, and his people are scattering." } },
  { place: "Sunagakure", after: "NS-ARC-11", now: null },
  { place: "Amegakure", after: "7212108", unless: ["9211101", "9211103", "9211104"], now: { now: "Jiraiya of the Sannin was killed here, by the man who leads Akatsuki." } },
  { place: LEAF, after: "7213103", unless: ["9213105"], now: { look: "hurt", tag: "Under attack", now: "Akatsuki's leader is inside the walls, and whole streets are coming down.", danger: "Akatsuki, inside the walls." } },
  { place: LEAF, after: "7213105", unless: ["9213105"], now: { look: "ruin", now: "The leader of Akatsuki flattened it in one blow. The survivors live in tents at the edge of the crater.", prices: "", rules: "" } },
  { place: LEAF, after: "NS-ARC-14", from: ["hurt"], now: { look: "hurt", now: "Akatsuki's attack brought whole streets down, and they are being mended." } },
  { place: LEAF, after: "NS-ARC-14", from: ["ruin"], now: { look: "rebuilding", now: "It was flattened in one blow, and is going up again in fresh timber.", prices: "" } },
  { place: "Land of Fire", after: "NS-ARC-14", only: ["9213102"], now: { look: "alert", tag: "Nine-Tails loose", now: "The Nine-Tails has broken free, and nobody knows where it will be tomorrow.", danger: "The Nine-Tails." } },

  // the summit, and the war that came out of it
  { place: "Land of Iron", after: "7214101", now: { look: "alert", tag: "Five Kage Summit", now: "The five Kage are meeting here. Samurai guard every road and every door." } },
  { place: "Land of Iron", after: "7214105", now: { look: "hurt", tag: "Summit hall destroyed", now: "The five Kage were attacked at their meeting, and the great hall came down." } },
  { place: "Samurai Bridge", after: "7214109", now: BROKEN }, { place: "Samurai Bridge", after: "NS-ARC-15", only: ["9214104"], now: BROKEN },
  { place: "Land of Iron", after: "NS-ARC-15", from: ["alert"], now: null }, { place: "Amegakure", after: "NS-ARC-15", now: null },
  { place: "Allied Shinobi HQ", after: "7215107|NS-ARC-16", fact: WAR, now: null },
  { place: "Cemetery of the Mountains", after: MARCH, fact: WAR, now: { look: "held", tag: "Enemy base", now: "Scouts have found the enemy's base here, deep under the ground.", danger: "The masked man's army." } },
  { place: "Yugakure|Shimogakure", after: MARCH, fact: WAR, now: { look: "empty", tag: "Evacuated", now: "Its people were told to leave. The enemy's army has to come through here.", prices: "", run: "" } },
  { place: "Land of Frost|Land of Hot Water", after: MARCH, fact: WAR, now: { now: "Its daimyō and its people have been moved south, out of the war's way." } },
  { place: `${LEAF}|Land of Fire`, after: "NS-ARC-16", from: ["hurt", "alert"], now: null },
  { place: "Sunagakure|Kirigakure|Kumogakure|Iwagakure", after: MARCH, fact: WAR, now: { now: "Most of its shinobi are away at the front." } },
  { place: "Allied Shinobi HQ", after: "7217106", now: { look: "ruin", now: "The Ten-Tails fired on it from far away, and one shot wiped it out.", run: "", rules: "" } },
  { place: TREE, after: "7218103", unless: ["9218105"], now: { look: "alert", tag: "In bud", now: "It rose out of the battlefield in moments. Its roots drink the chakra of everyone they catch.", danger: "The roots." } },
  { place: TREE, after: "7218103|7218104|NS-ARC-19", only: ["9218105"], now: { look: "ruin", tag: "Cut down", now: "The Alliance brought it down before its flower could open.", danger: "" } },
  { place: TREE, after: "7218110", unless: ["9218105"], now: { look: "asleep", tag: "In bloom", now: "Its roots have come up all over the world. People hang from them, wrapped up and dreaming.", danger: "The light of the moon." } },
  { place: "Valley of the End", after: "7219108", now: { look: "ruin", tag: "Statues destroyed", now: "Both statues have fallen into the river.", text: "A monumental canyon on the northern border of the Land of Fire. It is remembered as a legendary battleground." } },

  // peace
  { place: "Otogakure", after: "7219109", now: null },
  { place: "Land of Iron|Cemetery of the Mountains|Yugakure|Shimogakure|Land of Frost|Land of Hot Water|Sunagakure|Kirigakure|Kumogakure|Iwagakure", after: PEACE, now: null },
  { place: TREE, after: PEACE, now: HIDE },
  { place: "Konoha Cemetery", after: "7219109", now: { now: "Many of those who fell in the war lie here." } },
  { place: "Allied Shinobi HQ", after: "7219110|NS-ARC-20", now: HIDE },
  { place: LEAF, after: "7219110|NS-ARC-20", now: MODERN },
  { place: "Nara Clan Forest", after: "NS-ARC-20", now: null },
  { place: "Konoha Orphanage", after: "NS-ARC-20", unless: ["9217106"], now: { run: "Kabuto Yakushi and Urushi." } },
] as Row[]).flatMap((r) => r.place.split("|").map((place) => ({ ...r, place })));

/** The Fourth War's battlefields, placed after the war map in the manga (Chapters 515, 521 and 526): from when, and until when. */
const FRONTS: Array<[name: string, x: number, y: number, from: string, to: string]> = [
  ["First Division", 966, 442, MARCH, "7216110|NS-ARC-17"], ["Second Division", 889, 478, MARCH, "7216110|NS-ARC-17"], ["Third Division", 806, 524, MARCH, "7216110|NS-ARC-17"], ["Fourth Division", 926, 512, MARCH, "7216110|NS-ARC-17"], ["Surprise Attack Division", 728, 550, MARCH, "7216110|NS-ARC-17"],
  ["Five Kage against Madara", 926, 512, "7217101", "7217110|NS-ARC-18"], ["The Ten-Tails", 800, 484, "7217105", "7218103|NS-ARC-19"],
];
/** Where people live, besides the hidden villages. */
const TOWN = /Village|Quarters|Gai$|Capital|Port/;

/** What Pain's blow spared: the rock and what is inside it, and all that lies outside the wall. */
const SPARED = new Set(["Naka River", "Hokage Monument", "Konoha Archive Library", "Training Ground 3", "Training Ground 7", "Forest of Death", "Nara Clan Forest"]);
/** What the books don't show again once the village is rebuilt. */
const LOST = new Set(["Uchiha Compound", "Naka Shrine"]);

/* ---------- what the story says for itself ---------- */

/** In the order they are tried: "half destroyed" isn't destroyed, and "being rebuilt" isn't rebuilt. */
const SAYS: Array<[RegExp, Look | null]> = [
  [/\b(?:not|never|wasn't|isn't) (?:been |being )?(?:destroyed|damaged|flattened|razed|attacked)\b|\bun(?:harmed|damaged|touched)\b/i, null],
  [/\b(?:half|partly|partially|badly) (?:destroyed|ruined|burn(?:ed|t))\b/i, "hurt"],
  [/\b(?:unfinished|half[- ]built|under construction|never finished|being built)\b/i, "building"],
  [/\b(?:rebuilding|under repair|reconstruction|(?:being|partly|half) rebuilt)\b/i, "rebuilding"],
  [/\b(?:rebuilt|restored|repaired|intact|whole|finished|completed?|spared|still stand(?:s|ing))\b/i, null],
  [/\b(?:destroyed|razed|flattened|ruins?|ruined|rubble|wiped out|burn(?:ed|t) down|level?led|collapsed|annihilated|obliterated)\b/i, "ruin"],
  [/\b(?:damaged|scarred|battered|breached|burn(?:ed|t|ing)|shelled)\b/i, "hurt"],
  [/\b(?:freed|liberated|retaken|reopened)\b/i, null],
  [/\b(?:occupied|captured|seized|conquered|taken over|annexed)\b/i, "held"],
  [/\b(?:under (?:attack|siege)|besieged|on alert|lock(?:ed )?down|sealed off)\b/i, "alert"],
  [/\b(?:abandoned|deserted|evacuated|empty)\b/i, "empty"],
];
/** "Konohagakure (ruins)", "Ruins of Konohagakure", "Konohagakure Crater" on a ◆ line. */
const WRECK = /^(?:the )?(?:ruins|remains|crater|rubble) of (?:the )?(.{3,40})$|^(.{3,40}?)[ \t]*(?:[(,][ \t]*(?:in |now )?(?:ruins|a crater|crater|rubble|destroyed|flattened)\)?|(?:ruins|crater))$/i;
interface Said { look: Look | null; day: number | null; arc: number; named: boolean; /** Off a save, which doesn't say whether the character knows. */ filed: boolean }
const everywhere = (Object.keys(PLACES) as Layer[]).flatMap((l) => PLACES[l].flatMap((p) => [p.name, ...p.also].map((n): [string, string] => [plain(n), p.name])));
const NAMED = new Map([...everywhere].reverse()); // the world's names come first where two maps share one
const dayIn = (t: string) => { const m = t.match(/\bDay (\d+)/i); return m ? Number(m[1]) : null; };

/** What the ledger lines the character has seen, and the save's Location states, say of a place. The latest word on each counts. */
function sayings(s: TrackerState, arcOn: (day: number | null) => number, truly: boolean): Map<string, Said> {
  const out = new Map<string, Said>();
  const take = (item: string, day: number | null, filed = false) => {
    const m = item.match(/^(?:(?:Location|Place|Site)s?[ \t]*[:—-]?[ \t]*)?([^:→]{3,60}?)[ \t]*:[ \t]*(.+)$/i);
    const name = m && NAMED.get(plain(m[1]!)), how = m?.[2]!.split("→").at(-1)!.replace(/\([^()]*\)/g, " ") ?? "";
    const state = how.split(/,[ \t]*(?:since|held|holder|under)\b/i)[0]!, hit = name ? SAYS.find(([re]) => re.test(state)) : undefined;
    if (hit) { const on = dayIn(how) ?? day; out.set(name!, { look: hit[1], day: on, arc: arcOn(on), named: true, filed }); }
    // The card's own example closes the first story this way: "NPC Tazuna: the bridge site → his house (the bridge is finished)".
    else if (/\bbridge (?:is|was|has been|stands) (?:now )?(?:finished|completed?|done|open)\b/i.test(item) && (/tazuna|waves/i.test(item) || arcOn(day) === 1)) out.set(BRIDGE, { look: null, day, arc: arcOn(day), named: /great naruto bridge/i.test(item), filed });
  };
  for (const { path, day } of [...s.journey, ...(s.header ? [{ path: s.header.place, day: s.header.day }] : [])]) for (const x of path) {
    const m = x.match(WRECK), name = m && NAMED.get(plain((m[1] ?? m[2])!));
    if (name) out.set(name, { look: "ruin", day, arc: arcOn(day), named: true, filed: false });
  }
  const save = s.cardSave;
  const lines = (after: boolean) => { for (const l of s.log) if (!save || l.turn > save.turn === after) splitLedger(l.text).forEach((item, i) => { if (truly || l.seen[i] !== false) take(item, dayIn(`Day ${l.day}`)); }); };
  lines(false);
  const states = save?.text.match(/^[ \t]*-[ \t]*Location states:[ \t]*([\s\S]*?)(?=\r?\n[ \t]*-[ \t]*[A-Z]|\r?\nLEDGER LINES|===END_SAVE===|$(?![\s\S]))/im)?.[1] ?? "";
  for (const item of states.split(/;|\r?\n|\][ \t]*\[/)) take(item.replace(/^[\s\-•*[]+/, "").replace(/\]\s*$/, ""), null, true);
  if (save) lines(true);
  return out;
}

/* ---------- the map of now ---------- */

export function atlasOf(s: TrackerState, w: World = worldOf(s), seats: Known["seats"] = [], truly = false): Atlas {
  const h = s.header, out: Atlas = { age: "", about: "", places: {}, faces: [], fronts: [], closed: [], changed: [] };
  if (!h) return out;
  const { age, peace } = ageOf(h.token, h.raw), past = age < STORY, told = clockOf(s, w), set = w.place || past ? 0 : arcOf(h.raw), clock = { arc: Math.max(told.arc, set), told: (code: number) => told.told(code) || (set > 0 && !events.has(String(code)) && numberOf(String(code)) < set && !(set === AFTER_WAR && code === 7219110)) }, events = new Map(w.events.map((e) => [e.code, e]));
  const taken = Object.keys(s.branches).map((c) => c.slice(1)), took = (codes: string[] = []) => codes.some((c) => taken.includes(c));
  const stands = (fact: string) => !taken.some((c) => { const r = ROADS.get(c); return r?.gone.includes(fact) || r?.doubt.includes(fact); });
  const at = (name: string) => (Object.keys(PLACES) as Layer[]).some((l) => within(l, h.place).some((p) => p.name === name));
  /** Word of it has come, or the character is standing in it. */
  const knows = (code: string, place: string) => { const e = events.get(code); return !(caught && code === "7218110") && (clock.told(Number(code)) || (!!e && asWritten(e) && (truly || at(place)))); };
  /** Someone who is dreaming with everyone else doesn't know it. */
  const caught = h.statuses.some((x) => /tsukuyomi|dream|cocoon/i.test(`${x.name} ${x.detail}`)) || h.place.some((x) => /tsukuyomi|dream/i.test(x));
  /** Which of these has come to pass. */
  const came = (after: string, place: string, fact?: string) => { const sure = !fact || stands(fact); return after ? after.split("|").find((c) => (c.startsWith("NS") ? sure && clock.arc >= numberOf(c) : knows(c, place))) : sure ? "" : undefined; };
  const holds = (r: Row) => (took(r.unless) || (r.only && !took(r.only)) ? undefined : came(r.after, r.place, r.fact));
  const arcOn = (day: number | null) => { const m = day === null ? undefined : s.marks.filter((x) => x.day !== null && x.day <= day).at(-1); return m ? Number(/ARC-(\d+)/.exec(m.token)?.[1] ?? 0) : clock.arc; };
  const { places } = out, said = sayings(s, arcOn, truly);

  if (past) {
    // In the founding years a village is there once the story has been to it.
    const been = new Set([h.place, ...(age <= 2 ? s.journey.map((x) => x.path) : [])].flatMap((p) => within("world", p).map((x) => x.name)));
    const then = age === 1 && been.has(LEAF) ? 2 : age;
    for (const [from, to, names, now] of PAST) if (then >= from && then <= to) for (const n of names.split("|")) places[n] = { ...places[n], ...now };
    for (const n of been) if (places[n]?.hidden) delete places[n]!.hidden;
    if (age === 5 && (peace || knows("7106106", "Kannabi Bridge"))) places["Kannabi Bridge"] = { look: "ruin", now: "Konoha brought it down, and the Stone's supplies stopped with it.", danger: "" };
    if (age === 6 && !stands("MINATO AND KUSHINA DIE")) delete places[LEAF]!.run;
    const [name, about, fronts = []] = AGES[then - 1]!;
    Object.assign(out, { age: peace ? `After the ${name}` : name, about: peace ? "That war is over, and the borders are quiet for now." : about, fronts: peace ? [] : fronts });
    if (then < 3) out.closed = VILLAGES;
  }

  /* what has been built and broken, one step after another */
  const steps = new Map<string, Array<{ arc: number; from?: Look[]; now: PlaceNow | null; /** It didn't start out so. */ since: boolean }>>();
  if (!past) for (const r of NOW) {
    const why = holds(r), day = events.get(why ?? "")?.day ?? null;
    if (why !== undefined) steps.set(r.place, [...(steps.get(r.place) ?? []), { arc: numberOf(why), from: r.from, since: !!why, now: r.now && { ...r.now, ...(day === null ? {} : { day }) } }]);
  }
  // Someone who has seen the name on a sign, once the first story is over, has seen a finished bridge.
  if (!past && !said.has(BRIDGE) && clock.arc > 1 && !took(["9101106"]) && [h.place, ...s.journey.map((x) => x.path)].some((p) => p.some((x) => /great naruto bridge/i.test(x)))) said.set(BRIDGE, { look: null, day: null, arc: clock.arc, named: true, filed: false });
  const news = (name: string, x: Said) => truly || !x.filed || x.day === null || h.day === null || h.day >= x.day + (at(name) ? 0 : 4);
  for (const [name, x] of said) if (news(name, x)) {
    const list = steps.get(name) ?? [], i = list.findIndex((r) => r.arc > x.arc), own: PlaceNow | null = x.look
      ? { look: x.look, now: "", ...(x.day === null ? {} : { day: x.day }), ...(name === BRIDGE && x.look === "building" ? { name: "Unfinished bridge" } : {}), ...(x.look === "ruin" ? { run: "", prices: "", rules: "" } : {}) }
      : x.named || list.some((r) => !r.now) ? null : { name: "Bridge to the Land of Waves" };
    list.splice(i < 0 ? list.length : i, 0, { arc: x.arc, now: own, since: true });
    steps.set(name, list);
  }
  for (const [name, list] of steps) {
    let now: PlaceNow | null = null, since = false;
    for (const r of list) if (!r.from || (now?.look && r.from.includes(now.look))) [now, since] = [r.now, r.since];
    if (since && now?.look) out.changed.push(name);
    if (now) places[name] = { ...(past ? places[name] : {}), ...now };
    else if (!past || places[name]?.look) delete places[name];
  }
  if (!past) for (const { name } of within("world", h.place)) if (places[name]?.hidden) delete places[name];

  /* what a village's fate means for what is in it */
  const leaf = places[LEAF]?.look, fell = (steps.get(LEAF) ?? []).some((r) => r.now?.look === "ruin");
  for (const v of VILLAGES) {
    const look = places[VILLAGE[v]]?.look;
    if (out.closed.includes(v) || !look || !/^(?:ruin|rebuilding|empty|new)$/.test(look) || (look === "new" && !fell)) continue;
    for (const p of PLACES[v]) {
      if (v === "konoha" && SPARED.has(p.name)) continue;
      const had = said.has(p.name) || (look === "new" && !LOST.has(p.name)) ? places[p.name] : undefined;
      if (had) continue;
      if (look === "new") { if (LOST.has(p.name)) places[p.name] = HIDE; else delete places[p.name]; continue; }
      if (look === "empty") { places[p.name] = { ...places[p.name], look }; continue; }
      const up = look === "rebuilding" && !LOST.has(p.name);
      places[p.name] = up ? { ...(places[p.name]?.run === undefined ? {} : { run: places[p.name]!.run }), look: "rebuilding", now: p.name === "Konoha Aviary" ? "The old one was destroyed. For now the birds come and go under a canopy." : "The old one went down with the village. This quarter is being built again.", prices: "" }
        : { look: "ruin", now: "It went down with the rest of the village.", run: "", prices: "", rules: "", danger: "" };
    }
  }
  if (leaf === "new" && fell) places["Yamanaka Flowers"] = { now: "A modern shop stands where the old one was destroyed.", run: "Ino and Sai Yamanaka." };

  /* the Fourth War, and the night it ends in */
  if (!past && came(MARCH, "Allied Shinobi HQ", WAR) && !came(PEACE, LEAF)) {
    Object.assign(out, { age: "Fourth Shinobi World War", about: "The five great villages and the samurai fight side by side for the first time.", fronts: FRONTS.filter(([, , , from, to]) => came(from, "Allied Shinobi HQ", WAR) && !came(to, "Allied Shinobi HQ")).map(([name, x, y]) => ({ name, x, y })) });
  }
  const dream = !past && !took(["9218105"]) && !!came("7218110", TREE), over = !!came(PEACE, LEAF);
  if (dream && !over) {
    Object.assign(out, { dream: true, age: "Infinite Tsukuyomi", about: "The moon has become an eye, and everyone its light has touched is asleep.", fronts: [] });
    for (const p of PLACES.world) {
      const was = places[p.name];
      if ((p.kind === "hidden" || (p.kind === "site" && TOWN.test(p.name))) && !was?.hidden && !/^(?:ruin|empty)$/.test(was?.look ?? "")) places[p.name] = { ...was, look: was?.look === "rebuilding" ? was.look : "asleep", tag: TAG.asleep, now: "Everyone here hangs wrapped in the roots of the God Tree, dreaming.", prices: "", rules: "" };
    }
  }
  if (dream && over && clock.arc < 20 && took(["9219107"])) for (const v of VILLAGES) if (places[VILLAGE[v]]?.look !== "ruin") places[VILLAGE[v]] = { ...places[VILLAGE[v]], look: places[VILLAGE[v]]?.look ?? "asleep", tag: "Slow to wake", now: "Some of its people have lain down again beside the roots, and will not be moved." };

  /* who sits in the chair, as far as word goes */
  if (!past) for (const x of seats) if (findPlace("world", x.village)?.name === x.village && places[x.village]?.look !== "ruin") places[x.village] = { run: `${x.who}.`, ...places[x.village] };

  /* the Hokage Rock */
  const old: Face[] = ["first", "second", "third", "fourth"];
  if (past) out.faces = old.slice(0, [0, 0, 2, 3, 3, 4][age - 1]);
  else {
    out.faces = stands("MINATO BECOMES THE FOURTH") ? old : old.slice(0, 3);
    if (clock.arc >= 7) {
      if (took(["9104103"])) out.faces = [...out.faces, "jiraiya"];
      else if (!took(["9103101", "9104101", "9104106"]) && knows("7104108", LEAF)) out.faces = [...out.faces, "tsunade"];
    }
    if (!took(["9213101"]) && knows("7219109", LEAF)) out.faces = [...out.faces, "kakashi"];
    if ((clock.arc >= 20 || knows("7219110", LEAF)) && stands("NARUTO LIVES TO WEAR THE HAT")) out.faces = [...out.faces, "naruto"];
  }
  if (out.faces.length) {
    const n = out.faces.length, word = ["one", "two", "three", "four", "five", "six", "seven"][n - 1]!;
    if (leaf === "hurt" && !past && clock.arc < 7 && came("7103107|NS-ARC-04", LEAF, "THE THIRD DIES")) out.cracked = true;
    const more = out.cracked ? " A crack runs down the Third's." : leaf === "ruin" ? " They look out over a crater." : "";
    places["Hokage Monument"] = { ...places["Hokage Monument"], now: `${word[0]!.toUpperCase()}${word.slice(1)} ${n === 1 ? "face has" : "faces have"} been carved so far.${more}` };
  }
  return out;
}

/** The atlas of an ordinary day, for a page that has none. */
export const PLAIN: Readonly<Atlas> = { age: "", about: "", places: {}, faces: ["first", "second", "third", "fourth"], fronts: [], closed: [], changed: [] };
