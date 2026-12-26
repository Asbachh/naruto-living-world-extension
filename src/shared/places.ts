/**
 * Places on the map, spelled as the V0.5.2 World book spells them. Positions
 * are pixels of the maps: 2100×1757 for the world, 1409×1336 for Konoha and
 * 1400×1300 for the other four villages, whose layouts are our own. There only
 * what the book pins down (the middle, the tallest peak) counts as exact.
 * Where the source map and the book disagree the book wins, and the travel
 * times below agree with it: a day at shinobi pace is 80 to 130 pixels.
 */
/** Hidden villages with a map of their own, by the name the ◆ line uses. */
export const VILLAGE = { konoha: "Konohagakure", suna: "Sunagakure", kiri: "Kirigakure", iwa: "Iwagakure", kumo: "Kumogakure" } as const;
export type Layer = "world" | keyof typeof VILLAGE;
export const VILLAGES = Object.keys(VILLAGE) as Array<keyof typeof VILLAGE>;
export interface Place {
  name: string;
  x: number;
  y: number;
  /** great: the five nations; land; hidden: hidden villages; site: the rest. */
  kind: "great" | "land" | "hidden" | "site";
  also: string[];
  /** Not marked on the source map, or marked somewhere the World book contradicts; put where the book describes it. */
  about?: boolean;
}

type Row = [name: string, x: number, y: number, also?: string, about?: boolean];
const list = (kind: Place["kind"], rows: Row[]): Place[] => rows.map(([name, x, y, also = "", about]) => ({ name, x, y, kind, also: also.split("|").filter(Boolean), ...(about ? { about } : {}) }));

export const PLACES: Record<Layer, Place[]> = {
  world: [
    ...list("great", [
      ["Land of Fire", 800, 640, "Fire Country|Hi no Kuni"], ["Land of Wind", 270, 965, "Wind Country|Kaze no Kuni"], ["Land of Earth", 262, 300, "Earth Country|Tsuchi no Kuni"],
      ["Land of Lightning", 1125, 300, "Lightning Country|Kaminari no Kuni"], ["Land of Water", 1240, 725, "Water Country|Mizu no Kuni"],
    ]),
    ...list("land", [
      ["Land of Waves", 938, 792, "Nami no Kuni|Wave Country|Tazuna's House|Tazuna's Stilted House|Wave Coastal Village"], ["Land of Iron", 722, 410, "Tetsu no Kuni"], ["Land of Snow", 620, 100, "Yuki no Kuni|Land of Spring"],
      ["Land of Sound", 740, 535, "Oto no Kuni|Land of Rice Fields|Ta no Kuni"], ["Land of Hot Water", 850, 590, "Yu no Kuni|Land of Steam"], ["Land of Frost", 850, 482, "Shimo no Kuni"],
      ["Land of Waterfalls", 580, 465, "Land of Waterfall|Taki no Kuni"], ["Land of Grass", 520, 590, "Kusa no Kuni"], ["Land of Rain", 445, 650, "Ame no Kuni"], ["Land of Rivers", 555, 805, "Kawa no Kuni"],
      ["Land of Tea", 738, 1150, "Cha no Kuni"], ["Land of Birds", 385, 675, "Tori no Kuni"], ["Land of Bears", 82, 340, "Land of Bear|Kuma no Kuni"], ["Land of Mountain Streams", 133, 512],
      // Earth's rim, from its Exact Borders line: Haze, Vegetables and Flowers north, Valleys and Bears west, Stone south.
      ["Land of Silence", 120, 175, "", true], ["Land of Haze", 170, 228, "", true], ["Land of Valleys", 60, 275, "", true], ["Land of Vegetables", 350, 165, "Na no Kuni", true], ["Land of Flowers", 420, 215, "", true], ["Land of Stone", 235, 578, "", true],
      // Along the coast south of Wind, west to east.
      ["Land of Bean Jam", 62, 1235, "", true], ["Land of Neck", 110, 1275, "", true], ["Land of Honey", 175, 1240, "", true], ["Land of Noodles", 245, 1280, "", true], ["Land of Mountains", 385, 1262, "", true],
      ["Land of Bamboo", 1308, 697, "", true], ["Land of Fangs", 1066, 585, "", true],
      ["Land of the Sky", 1800, 500, "Sora no Kuni", true], ["Land of Forests", 1645, 490],
      ["Land of Swamps", 1640, 585, "Land of Marsh|Numa no Kuni"], ["Land of Demons", 1937, 628, "Oni no Kuni"],
      ["Land of Woods", 1852, 742], ["Land of Keys", 2028, 735], ["Land of the Sea", 1000, 1542, "Umi no Kuni"], ["Land of the Moon", 1336, 1469, "Tsuki no Kuni", true],
    ]),
    ...list("hidden", [
      ["Konohagakure", 694, 677, "Hidden Leaf|Konoha"], ["Sunagakure", 405, 900, "Hidden Sand|Suna", true], ["Kirigakure", 1207, 768, "Hidden Mist|Kiri"], ["Kumogakure", 1030, 425, "Hidden Cloud|Kumo", true], ["Iwagakure", 335, 400, "Hidden Stone|Hidden Rock|Iwa", true],
      ["Otogakure", 707, 516, "Hidden Sound|Sound Village"], ["Amegakure", 473, 671, "Hidden Rain"], ["Kusagakure", 491, 608, "Hidden Grass"], ["Takigakure", 576, 500, "Hidden Waterfall"], ["Yugakure", 779, 542, "Hidden Hot Water|Hidden Hot Springs"],
      ["Shimogakure", 833, 500, "Hidden Frost"], ["Hoshigakure", 88, 403, "Hidden Star"], ["Tanigakure", 504, 751, "Hidden Valley"], ["Tsukigakure", 1328, 1431, "Hidden Moon", true], ["Jōmae Village", 2010, 752, "Hidden Lock|Jōmae no Sato"], ["Ishigakure", 349, 650, "Village Hidden in Stones"],
      ["Uzushiogakure", 950, 728, "Land of Whirlpools|Uzu no Kuni|Hidden Eddy|Village of Longevity", true],
    ]),
    ...list("site", [
      ["Tanzaku Quarters", 622, 772, "Tanzaku Town|Tanzaku Gai", true], ["Otafuku Gai", 748, 696, "Otafuku"], ["Valley of the End", 681, 592, "Shūmatsu no Tani"], ["Great Naruto Bridge", 910, 784],
      ["Tenchi Bridge", 487, 592, "Heaven and Earth Bridge"], ["Kannabi Bridge", 446, 603, "Kannabi-kyō", true], ["Hōzuki Castle", 498, 575, "Blood Prison"], ["Cemetery of the Mountains", 704, 362, "Mountains' Graveyard|Mountain Graveyard|Sangaku no Hakaba", true], ["Takumi Village", 584, 900, "Takumi no Sato|Artisans Village"],
      ["Ceramic Village", 503, 850], ["Bamboo Village", 920, 658, "Take no Mura"], ["Nadeshiko Village", 1193, 826, "Nadeshiko no Sato"], ["Rōran", 206, 1028, "Garden of Ryūmyaku"], ["Degarashi Port", 793, 1221], ["Todoroki Great Shrine", 1335, 1258, "Todoroki Shrine"],
      ["Modoroki Shrine", 1144, 1006], ["Nagi Island", 1180, 950], ["Ouza Island", 1335, 1110], ["Jiro Island", 822, 1482], ["Fire Capital", 845, 815, "Keishi", true], ["Kisaragi Village", 700, 800, "Kisaragi no Sato", true], ["Fire Temple", 772, 742, "Hi no Tera", true],
      ["Samurai Bridge", 690, 446, "Bridge of Grudges", true], ["Allied Shinobi HQ", 1094, 472, "Allied Shinobi Forces Headquarters|Allied Shinobi Forces HQ|Allied Shinobi Headquarters|Allied Headquarters|Allied HQ|Shinobi Alliance Headquarters", true], ["God Tree", 800, 482, "Divine Tree|Shinju", true],
    ]),
  ],
  konoha: [
    ...list("great", [
      ["Hokage Tower", 720, 227, "Hokage's Office|Hokage Office|Hokage Residence|Mission Desk|Mission Assignment Desk"], ["Konoha Ninja Academy", 648, 268, "Ninja Academy|Academy"], ["Konoha Hospital", 639, 342, "Hospital"],
      ["Ichiraku Ramen", 696, 694, "Ramen Ichiraku|Ichiraku"], ["East Gate", 1246, 703], ["South Gate", 750, 1180], ["West Gate", 244, 703],
    ]),
    ...list("land", [
      ["Hyūga Compound", 961, 337, "Hyuuga|Hyuga"], ["Uchiha Compound", 1183, 800, "Uchiha", true], ["Inuzuka Compound", 1111, 543, "Inuzuka"], ["Akimichi Compound", 1095, 836, "Akimichi"], ["Nara Compound", 1022, 985, "Nara Clan|Nara District|Nara"],
      ["Yamanaka Compound", 895, 1090, "Yamanaka Clan|Yamanaka District|Yamanaka"], ["Aburame Compound", 379, 930, "Aburame"],
    ]),
    ...list("site", [
      ["Hokage Monument", 725, 150, "Hokage Rock|Hokage Faces|Stone Faces"], ["Konoha Hot Springs", 528, 265, "Hot Springs|Onsen|Bathhouse"], ["Chūnin Exam Stadium", 542, 413, "Chūnin Exam Finals Stadium|Circular Arena|Battle Arena"], ["Market Square II", 743, 716, "Market District|Commercial District|Marketplace|Market|Central Crossroads"],
      ["Yamanaka Flowers", 903, 1065, "Yamanaka Flower Shop"], ["Yakiniku Q", 668, 590, "", true], ["Shushu-ya", 802, 612, "", true], ["Konoha Aviary", 838, 262, "Aviary", true], ["Konoha Orphanage", 330, 800, "Orphanage", true], ["Naka Shrine", 1204, 745, "Naka Jinja|Naka no Jinja", true], ["Konoha Library", 479, 369, "Museum|Library"], ["Konoha Archive Library", 790, 172, "Archive Library"], ["Kaguraoka Zoo", 414, 336], ["Fire Plaza", 725, 268, "Market Square I"], ["Research Facility", 785, 342], ["Jōnin Standby Station", 612, 290, "Jōnin Station", true], ["Dango Shop", 637, 941], ["Konoha Cemetery", 490, 1060, "Cemetery|Memorial Cemetery"], ["Intelligence Division", 721, 330, "Interrogation Division|Chobu"],
      ["Police Headquarters", 720, 378, "Security HQ|Police HQ|Military Police|Police Force"], ["Higurashi Weaponry", 757, 660, "Weapon Shop"], ["Konoha Travel Supplies", 742, 1130], ["Naka River", 1040, 690], ["Southwest Lake Park", 600, 850, "Lake Park"], ["Eastern River Park", 1158, 573],
      ["Training Ground 3", 1325, 335, "Bell Test Field|Memorial Stone|Three Logs", true], ["Training Ground 7", 1330, 455, "", true], ["Forest of Death", 1300, 110, "Training Ground 44|44th Training", true], ["Nara Clan Forest", 1225, 1085, "Nara Forest", true],
    ]),
  ],
  suna: [
    ...list("great", [["Kazekage's Office", 700, 600, "Kazekage Office|Kazekage Residence|Citadel|Council Chamber"], ["Suna Hospital", 868, 590, "Hospital"]]),
    ...list("site", [["Suna Greenhouse", 985, 716, "Greenhouse", true], ["Suna Aviary", 980, 372, "Aviary", true], ["Eye of the Sand", 700, 1018, "Suna no Me|Village Gate|Main Gate", true]]),
  ],
  kiri: [
    ...list("great", [["Mizukage's Office", 700, 738, "Mizukage Office|Mizukage Residence"], ["Kirigakure Academy", 560, 325, "Kiri Academy|Academy", true]]),
    ...list("site", [["Memorial Park", 1176, 622, "Memorial Stone", true], ["Kirigakure Sealing Chamber", 1120, 1078, "Sealing Chamber", true], ["Canal Docks", 300, 682, "Kirigakure Harbor|Harbour|Harbor|Docks", true]]),
  ],
  iwa: [
    ...list("great", [["Tsuchikage's Office", 712, 318, "Tsuchikage Office|Tsuchikage Residence", true]]),
    ...list("site", [["Stone Monument", 702, 566, "Ishi no Ishi", true]]),
  ],
  kumo: [
    ...list("great", [["Raikage's Office", 705, 550, "Raikage Office|Raikage Tower|Raikage Residence"]]),
    ...list("site", [["Kumogakure Training Grounds", 945, 704, "Training Grounds|Conditioning Grounds|Kenjutsu Dojo|Boxing Gym", true]]),
  ],
};

export const plain = (s: string) => ` ${s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim()} `;
const INDEX = Object.fromEntries((Object.keys(PLACES) as Layer[]).map((l) => [l, PLACES[l].flatMap((p) => [p.name, ...p.also].map((n) => ({ key: plain(n), p }))).sort((a, b) => b.key.length - a.key.length)])) as Record<Layer, Array<{ key: string; p: Place }>>;

/** The longest known name inside one step of a ◆ line, so "Nara Clan Forest" isn't lost to a shorter match elsewhere. */
export const findPlace = (layer: Layer, text: string): Place | null => {
  const t = plain(text);
  return INDEX[layer].find((e) => t.includes(e.key))?.p ?? null;
};

/** Where a map's part of a ◆ path begins, or -1: a village's shops and districts only count when the scene is in that village. */
function start(layer: Layer, path: string[]): number {
  if (layer === "world") return 0;
  return path.findIndex((s) => findPlace("world", s)?.name === VILLAGE[layer]) + 1 || -1;
}

/** Finest step of a ◆ path that is on this map. `exact` is false when only a larger area is known. */
export function locate(layer: Layer, path: string[]): { place: Place; exact: boolean } | null {
  const from = start(layer, path);
  if (from < 0) return null;
  for (let i = path.length - 1; i >= from; i--) {
    const place = findPlace(layer, path[i]!);
    if (place) return { place, exact: i === path.length - 1 };
  }
  return null;
}

/** Every marked place a ◆ path names, largest first: at Ichiraku you are also in Konohagakure and the Land of Fire. */
export function within(layer: Layer, path: string[]): Place[] {
  const from = start(layer, path);
  if (from < 0) return [];
  return [...new Set(path.slice(from).flatMap((s) => findPlace(layer, s) ?? []))];
}

/** Places on every map whose name, or another name for them, matches; names that start with the words come first. `called` gives a place's name of the moment, or null if it isn't there. */
export function searchPlaces(words: string, called: (name: string) => string | null = (name) => name): Array<{ layer: Layer; place: Place }> {
  const q = plain(words).trim();
  if (!q) return [];
  const score = (p: Place) => Math.min(...[called(p.name) ?? "", ...(called(p.name) ? p.also : [])].map((n, i) => {
    const at = plain(n).indexOf(` ${q}`);
    return at < 0 ? 9 : (at === 0 ? 0 : 1) + (i ? 2 : 0);
  }));
  return (Object.keys(PLACES) as Layer[]).flatMap((layer) => PLACES[layer].map((place) => ({ layer, place, n: score(place) })))
    .filter((r) => r.n < 9).sort((a, b) => a.n - b.n).map(({ layer, place }) => ({ layer, place }));
}

/** Travel times the card itself gives (World book: Cross-country travel, Travel Speed Contract, Land of Fire), all from Konohagakure. */
export const TRAVEL: Record<string, string> = {
  "Land of Waves": "2–3 days on foot at civilian pace", "Great Naruto Bridge": "2–3 days on foot at civilian pace", Sunagakure: "about 3 days at shinobi pace", Kumogakure: "4–5 days", "Land of Iron": "4–6 days across mountain passes",
  "Valley of the End": "1 full day at a hard sprint", "Tanzaku Quarters": "1–1.5 days at shinobi pace", "Fire Capital": "about 1.5–2 days", Amegakure: "2–2.5 days at shinobi pace",
  Kirigakure: "3–4 days, about 2 of them by sea", Iwagakure: "4–5 days at shinobi pace",
};
