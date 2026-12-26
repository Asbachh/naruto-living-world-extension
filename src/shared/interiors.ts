import { findPlace, plain, PLACES, VILLAGE, VILLAGES, type Layer } from "./places";
import type { Stop } from "./types";

/**
 * Inside the buildings: floors and rooms, in units of about half a metre. What
 * is in a room follows the V0.5.2 World book, in short and without story events
 * or secrets. The book gives no floor plans, so every layout is our own, and a
 * room it never mentions is marked as a guess.
 */
export type Ground = "boards" | "tatami" | "stone" | "tiles" | "earth" | "grass" | "sand" | "water" | "rock" | "roof" | "concrete" | "snow" | "cloud" | "street";
export interface Room {
  name: string;
  x: number; y: number; w: number; h: number;
  floor: Ground;
  text: string;
  /** Furniture, as interior.ts reads it, placed from the room's own corner. */
  things: string;
  also: string[];
  round?: boolean;
  /** Outdoors: no walls. */
  open?: boolean;
  /** Stands inside another room, such as a box above an arena. */
  over?: boolean;
  /** Not in the World book; drawn the way such places usually are. */
  guess?: boolean;
  /** Shown only once your character has been in it. */
  secret?: boolean;
  /** Where the name goes, from the room's corner; its middle if left out. */
  tag?: [x: number, y: number];
  sign?: [x: number, y: number, size: number, text: string];
}
export interface Floor { name: string; w: number; h: number; out: Ground; rooms: Room[]; doors: string; round?: boolean }
export interface Building {
  name: string;
  /** The marked place it belongs to, and the map that place is on. */
  at: string;
  layer: Layer;
  also: string[];
  /** "usual": any inn, flat or tavern, not one in particular. */
  usual?: boolean;
  floors: Floor[];
}

type Box = [x: number, y: number, w: number, h: number];
type More = Partial<Pick<Room, "round" | "open" | "over" | "guess" | "secret" | "tag" | "sign">> & { also?: string };
const room = (name: string, [x, y, w, h]: Box, floor: Ground, text: string, things = "", { also = "", ...more }: More = {}): Room => ({ name, x, y, w, h, floor, text, things, also: also.split("|").filter(Boolean), ...more });
const level = (name: string, out: Ground, doors: string, rooms: Room[], more: Partial<Pick<Floor, "w" | "h" | "round">> = {}): Floor => ({ name, w: 36, h: 26, out, doors, rooms, ...more });
const GUESS = { guess: true } as const;

const konoha: Array<[at: string, name: string, also: string, floors: Floor[]]> = [
  ["Hokage Tower", "Hokage Tower", "Hokage Residence", [
    level("Ground floor", "grass", "18 25 h 4 gate; 10 10 h 2.4; 18 10 h 2.4 arch; 26 10 h 2.4; 3.9 18 v 3 window; 32.1 18 v 3 window; 9 23.6 h 3 window; 27 23.6 h 3 window", [
      room("Mission Desk", [3, 10, 30, 15], "boards", "A busy hall with high ceilings. Villagers queue to ask for help, and jōnin collect missions for their squads. Scrolls are stacked behind the long table, under a banner that says “Everybody, do your best”.", "banner 11 .8 8; long 8 3 14 1.8; chair 9.5 1.7 *5x1 2.6; scrolls 4.5 1 3.6; scrolls 22 1 3.6; bench 5 8 4.4; bench 20.6 8 4.4; pillar 9.5 6.4; pillar 19.5 6.4; plant 2.2 6.4; plant 26.8 6.4; tan 11.6 6.6 6.8 6.4", { also: "Mission Assignment Desk|Mission Hall", tag: [15, 9.6] }),
      room("Records room", [3, 1, 12, 9], "boards", "Copies of finished mission reports.", "scrolls 4.4 1.9 7; shelf 3 4 .9 5; desk 6.4 5.4 3.4 1.5; chair 7.6 7.1", { ...GUESS, tag: [8, 4.2] }),
      room("Stairs", [15, 1, 6, 9], "stone", "The way up to the Hokage's office.", "stairs 1.4 .8 3.2 5; torch .4 7.4; torch 5 7.4", { ...GUESS, tag: [3, 7.6] }),
      room("Staff room", [21, 1, 12, 9], "boards", "Where the desk staff take their breaks.", "low 2.4 3.6 3.6 2; cabinet 1 .9 3 .9; plant 8.4 6.8; sofa 8 3.6 1.2 3", { ...GUESS, tag: [4.6, 7.6] }),
    ], { round: true }),
    level("Upper floor", "grass", "18 10 h 2.4; 15 5 v 2.2; 21 5 v 2.2; 18 25 h 9 window; 8.6 23.4 h 5 window; 27.4 23.4 h 5 window; 3.7 17 v 4 window; 32.3 17 v 4 window", [
      room("Hokage's Office", [3, 10, 30, 15], "boards", "A large, curved room lined with bookshelves, usually piled with unfinished paperwork. The desk stands with its back to wide windows that look out over the whole village. You need an appointment, or an ANBU escort in an emergency.", "bigdesk 11.5 8 7 2.4; throne 14 10.9; crate 9.6 8.2 1.1 1.3; crate 19.4 8.2 1.1 1.3; shelf 3 .7 8; shelf 19 .7 8; scrolls 1.3 4 .9 5.4; scrolls 27.8 4 .9 5.4; sofa 4.6 6 1.2 3.4; sofa 24.2 6 1.2 3.4; rug 11 2.6 8 4.6; plant 7 11; plant 22 11", { also: "Hokage Office", tag: [15, 4.9], sign: [15, 9.6, .9, "火影"] }),
      room("Council room", [3, 1, 12, 9], "tatami", "A quiet room for talks with the elders and clan heads.", "low 4.6 4.2 4.8 2; picture 6 .8 3; lamp 9.8 7.4", { ...GUESS, tag: [7, 7.8] }),
      room("Landing", [15, 1, 6, 9], "stone", "Guards wait here, by the stairs down and the ladder to the roof.", "stairs 1.4 .8 3.2 4; ladder .5 6 1 2.4; bench 4.6 5.4 .8 3", { ...GUESS, tag: [3, 7] }),
      room("Assistants' room", [21, 1, 12, 9], "boards", "Desks for the people who keep the paperwork moving.", "desk 2 2.4 3.4 1.5; desk 2 5.6 3.4 1.5; chair 3.2 4; chair 3.2 7.2; shelf 6.4 .9 3.4; cabinet 7 6 .9 2.4", { ...GUESS, tag: [4.4, 4.7] }),
    ], { round: true }),
    level("Roof", "grass", "", [
      room("Rooftop", [3, 1, 30, 24], "roof", "A flat, tiled roof where the village's leaders speak to its assembled shinobi, right under the stone faces of the Hokage Rock.", "kanji 11 8 8 8; tank 21 4 4.4; ladder 14.6 1.4 1 2.2; plant 5 15; plant 24 15", { also: "Roof", sign: [15, 12, 5, "火"], tag: [15, 18.6] }),
    ], { round: true }),
    level("Under the tower", "rock", "18 17 h 2.4 gate", [
      room("Scroll vault", [9, 4, 18, 13], "stone", "A guarded, heavily trapped strongroom for forbidden scrolls and state secrets.", "scrolls 1 1 7; scrolls 10 1 7; scrolls 1 4 .9 7; scrolls 16 4 .9 7; bigscroll 6.5 4.4 5 1.8; torch 4 8.6; torch 13.4 8.6; column 4 4; column 12.8 4", { secret: true, also: "Secret Scroll Vault|Vault", tag: [9, 9] }),
      room("Guard passage", [13, 17, 10, 7], "stone", "Stairs up to the tower, with someone always on watch.", "stairs .8 1.6 2.6 4.4; rack 8.6 1.4 .8 4; torch 4 .8; torch 5.6 .8", { ...GUESS, secret: true, tag: [5.8, 4] }),
    ]),
  ]],
  ["Konoha Ninja Academy", "Ninja Academy", "Academy", [
    level("Ground floor", "street", "18 15 h 3 gate; 14 12 v 2.4; 22 12 v 2.4; 18 9 h 2.4; 18 25 h 5 gate; 7 15 h 4 window; 29 15 h 5 window; 1 7 v 4 window", [
      room("Front yard", [1, 15, 34, 10], "grass", "A big old tree with one rope swing stands in front of the school. Parents wait here on graduation day.", "tree 3 1.4 7; swing 9.6 6.4; steps 15.4 .3 3.2 1.5; bush 13 .8; bush 20 .8; bench 23 3.4; bush 31 1 *1x4 0 2; fence 0 9.8 14.5 .2; fence 19.5 9.8 14.5 .2; flowers 22.6 .8 5 .9", { open: true, also: "Courtyard|Courtyard Tree|Schoolyard", tag: [18, 5.8] }),
      room("Entrance hall", [14, 9, 8, 6], "boards", "Shoe racks, notices and the stairs to the classrooms.", "stairs .6 .7 2.4 3; baskets 3.6 .8 3.6; picture 4.4 .2 2", { ...GUESS, tag: [4.6, 3.6] }),
      room("Training hall", [1, 1, 13, 14], "boards", "Indoor sparring, watched over by a statue of two hands making a seal.", "hands 4 .9 5 2.8; mat 2 4.6 9 7.4; rack .5 5 .8 5; dummy 11.4 5; dummy 11.4 8", { also: "Dojo", tag: [6.5, 8.3] }),
      room("Target yard", [14, 1, 21, 8], "earth", "Rows of wooden targets for throwing practice, and posts for hitting.", "target 18.8 1 *1x4 0 1.7; post 9 1.6 *1x3 0 2.2; post 12 2.7 *1x2 0 2.2; crate 1 1; weapons 2.6 .8 3.6 1; tree -.2 3.4 3.4", { open: true, tag: [9.4, 7] }),
      room("Staff room", [22, 9, 13, 6], "boards", "Desks for the teachers, and a great many exercise books.", "desk 1.6 1.2 2.8 1.4 *3x1 3.6; chair 2.6 2.8 .9 .9 *3x1 3.6; shelf 11.8 .7 .8 4.6; board 4 .2 5", { ...GUESS, also: "Teachers' Room", tag: [6, 4.4] }),
    ]),
    level("Second floor", "street", "9 15 h 2.4; 27 15 h 2.4; 18 15 h 1.5 arch; 9 20 h 2.4; 27 20 h 2.4; 9 1 h 8 window; 27 1 h 8 window; 9 25 h 8 window; 27 25 h 8 window", [
      room("Classroom", [1, 1, 16, 14], "boards", "Tiers of long desks climb away from a very large blackboard. The ceilings are high: the founders thought big rooms make for big ideas.", "board 3 .5 10 .6; desk 6.2 1.6 3.6 1.2; long 1.4 4.6 5.8 1 *2x4 7.2 2.3; bench 1.4 5.8 5.8 .6 *2x4 7.2 2.3", { also: "Lecture Hall|Lecture Classroom", tag: [8, 3.6] }),
      room("Map room", [19, 1, 16, 14], "boards", "Tactics lessons, around a table-sized map.", "map 4 4 8 5; stool 5 2.7 *3x1 2.6; stool 5 9.6 *3x1 2.6; scrolls 14.6 1.4 .9 6; board 4 .5 8 .5; shelf .5 3 .8 7", { also: "Tactical Map Room", tag: [8, 11.8] }),
      room("Stairwell", [17, 1, 2, 14], "stone", "Stairs up and down.", "stairs .3 1 1.4 9", { ...GUESS, tag: [1, 11.6] }),
      room("Corridor", [1, 15, 34, 5], "boards", "Notice boards and, between lessons, a lot of running.", "banner 13 .5 8; bench 3 3.8 5 .7; bench 26 3.8 5 .7; plant 1 .7; plant 32 .7", GUESS),
      room("Room 201", [1, 20, 17, 5], "boards", "A classroom on the second floor.", "desk 1.4 1.4 2.4 1.1 *4x1 3.5; stool 2.2 2.8 *4x1 3.5", { tag: [8, 3.6] }),
      room("Practice room", [18, 20, 17, 5], "boards", "Kept clear for the three basic techniques every student must master: the Clone, the Transformation and the Body Replacement.", "mat 1 .8 9 3.4; crate 13 1; crate 14 2.6; sack 12 2.8", { ...GUESS, tag: [5.4, 2.6] }),
    ]),
    level("Third floor", "street", "14 21 h 3 gate; 27 11 v 2.4; 27 23 v 2.4; 8 1 h 9 window; 20 1 h 9 window; 1 11 v 8 window; 31 1 h 5 window; 14 25 h 14 window", [
      room("Room 301", [1, 1, 26, 20], "boards", "A large third-floor hall, used for written exams. Every desk has a number.", "board 7 .6 12 .6; desk 10.6 1.8 5 1.4; chair 12.6 3.4; desk 2 5.6 2.6 1.1 *6x6 4 2.3; stool 2.9 6.8 .7 .7 *6x6 4 2.3; chair .6 4 *1x4 0 4; chair 24.4 4 *1x4 0 4", { also: "Written Exam Hall|Written Hall|Exam Hall", tag: [13, 4.7] }),
      room("Hallway", [1, 21, 26, 4], "boards", "Where people wait, revise and size each other up.", "bench 3 .7 7 .7; bench 16.6 .7 7 .7; plant .8 2.4", GUESS),
      room("Store cupboard", [27, 1, 8, 13], "boards", "Spare desks, chalk and training scrolls.", "shelf 1 .7 6; crate 1.4 3; crate 3 3; crate 1.4 4.6; scrolls 6.6 3 .8 7; sack 1.6 10.6", GUESS),
      room("Stairwell", [27, 14, 8, 11], "stone", "Stairs down.", "stairs 2.4 1.4 3.4 5.4", { ...GUESS, tag: [4, 8.6] }),
    ]),
  ]],
  ["Konoha Hospital", "Konoha Hospital", "Hospital", [
    level("Ground floor", "street", "18 25 h 4 gate; 12 18 v 2.4; 24 18 v 2.4; 18 14 h 3 arch; 7 9 h 2.4; 18 9 h 2.4; 29 9 h 2.4; 1 20 v 5 window; 35 20 v 5 window; 7 1 h 6 window; 29 1 h 6 window", [
      room("Reception", [12, 14, 12, 11], "tiles", "Patients and visitors sign in here. It smells of antiseptic.", "counter 3 1.4 6 1.2; chair 5.4 .4 .8 .8 *2x1 1.6; bench .9 4 .8 5.4; bench 10.3 4 .8 5.4; plant .8 .7; plant 10.2 .7", { tag: [6, 6] }),
      room("Emergency ward", [1, 14, 11, 11], "tiles", "Trauma cases come straight here: poison, jutsu burns, chakra exhaustion. The worst hurt are seen first, whoever came in first.", "bed 1.4 1 1.4 2.8 *3x1 3; cabinet 1.4 8.8 3.4; basin 7.6 8.9; bed 1.4 5.4 1.4 2.8 *3x1 3", { also: "Emergency Room|Trauma Ward", tag: [5.5, 4.7] }),
      room("Examination room", [24, 14, 11, 11], "tiles", "Check-ups, stitches and medicals.", "desk 1.4 1.4 3.4 1.4; chair 2.6 3; bed 8 1.4 1.4 2.8; cabinet 1.4 8.8 4; basin 7.8 8.8; stool 6 3; plant 9.2 6.6", { ...GUESS, tag: [5.5, 6.6] }),
      room("Corridor", [1, 9, 34, 5], "tiles", "Doctors in a hurry, and white curtains along the windows.", "bench 3 3.8 5 .7; bench 26 3.8 5 .7; stairs 28.4 .8 4.6 2.2; plant 12 .7", { ...GUESS, tag: [17, 2.5] }),
      room("Laboratory", [1, 1, 13, 8], "tiles", "Medicines and antidotes are made and tested here.", "jars 1 .7 6; counter 1 3.4 8 1.2; jars 1.6 3.5 5 .8; basin 10.6 .8; stool 2.4 5 *3x1 2.4; shelf 11.7 3 .8 4", { also: "Chemical Laboratory", tag: [6, 6.4] }),
      room("Medicine store", [14, 1, 8, 8], "boards", "Shelves of herbs and bandages.", "jars 1 .7 6; shelf .6 2.4 .8 4.6; cabinet 6.6 2.4 .9 4.6; crate 3 2.6; crate 4.4 2.6", { ...GUESS, tag: [4, 5.4] }),
      room("Teaching room", [22, 1, 13, 8], "boards", "Medical-nin in training study here.", "board 3 .4 7; desk 2 3 2.6 1.2 *3x1 3.4; stool 2.9 4.5 *3x1 3.4", { ...GUESS, tag: [6.5, 6.4] }),
    ]),
    level("Upper floor", "street", "10 14 h 2.4; 18 11 h 2.4; 28 11 h 2.4; 17 14 h 2.4 gate; 27 14 h 2.4 gate; 8 1 h 9 window; 28 1 h 9 window; 6 25 h 6 window; 1 19 v 6 window; 35 19 v 6 window", [
      room("Ward", [1, 1, 20, 10], "tiles", "Beds for patients who are on the mend, with cotton curtains between them.", "bed 1.6 .9 *5x1 3.8; cabinet 3.4 1 1 .8 *5x1 3.8; bed 1.6 6.6 *4x1 3.8; cabinet 3.4 8.2 1 .8 *4x1 3.8", { tag: [10, 5.2] }),
      room("Rehabilitation room", [21, 1, 14, 10], "boards", "Injured shinobi work their strength back here.", "mat 1.4 1.4 6 5; bench 9.6 1.4 .8 5; post 11.6 2; post 11.6 4.4; rack 1.4 8 5 .8", { also: "Combat Rehabilitation", tag: [6.6, 7.2] }),
      room("Corridor", [1, 11, 34, 3], "tiles", "Quiet, please.", "stairs 29.4 .5 4 2; bench 2 .5 5 .7", { ...GUESS, tag: [14, 1.5] }),
      room("Private room", [1, 14, 12, 11], "tiles", "One bed, one chair, one vase, and a window that opens rather easily.", "bed 5 1.4 1.8 3.2; cabinet 7.2 1.6 1.2 .9; chair 3 2.6; flowers 7.3 1.65 1 .7; basin .9 8.8; plant 10 8.8", { ...GUESS, tag: [6, 7] }),
      room("Intensive care", [21, 14, 14, 11], "tiles", "For the most serious cases. Visits are strictly limited.", "bed 2 1.4 1.7 3 *3x1 4; screens 2 .4 1.7 .6 *3x1 4; cabinet 1 9 4; basin 11.6 8.8; stool 4.2 2.6 *3x1 4", { also: "ICU|Intensive Care Unit", tag: [7, 6.6] }),
      room("Operating theatre", [13, 14, 8, 11], "tiles", "Surgery, under bright lamps.", "bed 3 3.4 2 3.4; lamp 2 2; lamp 5.2 2; cabinet .7 8.8 3; basin 5.8 8.9; jars 1 .7 5", { also: "Operating Room|Surgery", tag: [4, 7.9] }),
    ]),
    level("Roof", "street", "", [
      room("Roof terrace", [3, 3, 30, 20], "concrete", "A flat roof with big steel water tanks, washing lines and a chain fence around the edge.", "tank 3 2 6; tank 11 2 6; tank 19.4 2.6 4.6; sheets 4 12 10; sheets 5 14.6 9; sheets 17 13 9; fence .2 .2 29.6 .2; fence .2 19.6 29.6 .2; fence .2 .2 .2 19.6; fence 29.6 .2 .2 19.6; stairs 25.6 3 3 3.6; bench 24.6 17", { also: "Rooftop|Roof|Rooftop Terrace", tag: [15, 10] }),
    ]),
  ]],
  ["Ichiraku Ramen", "Ichiraku Ramen", "Ramen Ichiraku|Ichiraku", [
    level("The stall", "street", "12 11 h 14 arch; 11.5 6 h 14 arch; 20 3.6 v 2; 11 1 h 5 window", [
      room("Counter", [3, 6, 17, 5], "boards", "Six stools at a wooden counter, behind white curtains with the shop's name. This is where everyone sits, whatever their rank.", "counter 1 .9 16 1.3; bowls 1.6 1.1 14 .8; stool 2 3 *6x1 2.6; noren 2 4.2 13.6 .5", { open: true, tag: [9, 2.7] }),
      room("Kitchen", [3, 1, 17, 5], "tiles", "Stockpots simmer all day: pork bone, miso, and noodles cut by hand.", "stove .8 .7 5.6 1.3; sink 7 .8; counter 9.4 .7 4 1; jars 9.8 .8 3 .8; shelf 15.6 .8 .8 3.4; bowls 10 3 3 .8", { tag: [7, 3.4] }),
      room("Store room", [20, 1, 5, 8], "boards", "Flour, eggs and tomorrow's pork.", "sack .8 .8; sack 2 .8; crate 3.4 .8; barrel .8 5.8; barrel 2.2 6; shelf 4 3 .7 4", { ...GUESS, tag: [2.2, 3.8] }),
      room("Street", [1, 11, 26, 7], "street", "A busy shopping street. The smell of broth carries right across it.", "lamp 1.6 1; lamp 19.4 1; bench 21 1.4; barrel 2.6 1; crate 23.8 3.4", { ...GUESS, open: true, tag: [13, 4] }),
    ], { w: 28, h: 19 }),
  ]],
  ["Konoha Hot Springs", "Konoha Hot Springs", "Bathhouse|Onsen", [
    level("Bathhouse", "grass", "18 25 h 4 gate; 12 21 v 2.4; 24 21 v 2.4; 7 13 h 2.4; 29 13 h 2.4; 18 17 h 2.4; 1 19 v 4 window; 35 19 v 4 window", [
      room("Front hall", [12, 17, 12, 8], "boards", "Pay here, take a towel and leave your shoes.", "counter 3 1 6 1.1; till 4 1.1; baskets .7 6.4 4; baskets 7.4 6.4 4; plant 10.4 .8", { also: "Reception", tag: [6, 4.2] }),
      room("Men's changing room", [1, 13, 11, 12], "boards", "Baskets for clothes, and a row of basins.", "baskets 1 .8 4; baskets 7 .8 3.4; bench 3.6 5 4 .8; basin 1 10 *3x1 1.6", { ...GUESS, tag: [5.5, 7.6] }),
      room("Women's changing room", [24, 13, 11, 12], "boards", "Baskets for clothes, and a row of basins.", "baskets 1 .8 3.4; baskets 6.4 .8 4; bench 3.6 5 4 .8; basin 5.6 10 *3x1 1.6", { ...GUESS, tag: [5.5, 7.6] }),
      room("Rest room", [12, 13, 12, 4], "tatami", "Cold milk, a fan and somewhere to lie down.", "low 2 1 3 1.4; cushion 8 1.4; cushion 9.6 1.4", { ...GUESS, tag: [6, 3] }),
      room("Men's bath", [1, 1, 17, 12], "stone", "An open-air pool of steaming spring water behind tall bamboo. Some shinobi practise walking on it: falling in is a good reason to learn.", "hotpool 2.6 1.8 11 7.4; rock 14.6 1.2; rock 1 9.6; lamp .6 .6; bush 14.4 9.4", { open: true, tag: [8, 5.6] }),
      room("Women's bath", [18, 1, 17, 12], "stone", "An open-air pool of steaming spring water behind tall bamboo. Peeping is against village rules, and unwise.", "hotpool 3.4 1.8 11 7.4; rock 1.4 1.2; rock 14.6 9.6; lamp 15.6 .6; bush 1.4 9.4; bamboo -.3 0 .6 12", { open: true, tag: [9, 5.6] }),
    ]),
  ]],
  ["Chūnin Exam Stadium", "Chūnin Exam Stadium", "Finals Stadium|Circular Arena", [
    level("Arena", "grass", "", [
      room("Stands", [1, 1, 34, 24], "stone", "Tier above tier of seats, where thousands of villagers and guests watch the finals.", "", { round: true, tag: [4, 12], also: "Spectator Stands|Grandstand" }),
      room("Arena floor", [7, 5.5, 22, 15], "earth", "Wide, sun-baked dirt under high walls, with a small patch of trees to one side. Matches run until someone yields, falls or is stopped by the proctor.", "tree 15.4 2.4 3.4; tree 17.4 5 3; tree 14.6 5.6 2.6; bush 13.8 3.4; rock 5 9; rock 7 3.6", { round: true, over: true, tag: [9, 8], also: "Arena" }),
      room("Kage box", [13, .8, 10, 4], "boards", "A roofed box hung with red banners, high on the rim, for visiting Kage and lords.", "throne 2.2 1.4; throne 5.8 1.4; banner .6 .3 3; banner 6.4 .3 3", { over: true, tag: [5, 3.3], also: "VIP Box|Kage's Box" }),
      room("Fighters' tunnel", [15.6, 19.4, 4.8, 6], "stone", "The way out onto the arena floor.", "stairs .9 .6 3 2; torch .4 3; torch 3.8 3", { over: true, tag: [2.4, 4.2] }),
    ]),
  ]],
  ["Konoha Library", "Konoha Library", "Library", [
    level("Reading floor", "street", "18 25 h 4 gate; 12 13 h 2.4 arch; 24 13 h 2.4 arch; 1 19 v 7 window; 35 19 v 7 window; 8 25 h 7 window; 28 25 h 7 window", [
      room("Reading room", [1, 13, 34, 12], "boards", "Open to every villager. Long tables by the windows, and a front desk that expects quiet.", "counter 14 7 6 1.3; chair 16.4 5.6; table 2.4 3 6 1.8; table 2.4 7.4 6 1.8; table 25.4 3 6 1.8; table 25.4 7.4 6 1.8; stool 3 1.8 *3x1 2; stool 3 6.2 *3x1 2; stool 26 1.8 *3x1 2; stool 26 6.2 *3x1 2; rug 12 1.4 10 3.6; plant .8 .8; plant 32.2 .8", { also: "Front Desk", tag: [17, 3.2] }),
      room("Medical shelves", [1, 1, 17, 12], "boards", "Everything from first aid to advanced medical textbooks.", "shelf 1 .8 15; shelf 1.6 3.4 6 .9 *2x3 7.4 2.6; stool 7.6 10", { also: "Medical Section", tag: [8.4, 5.4] }),
      room("General shelves", [18, 1, 17, 12], "boards", "History, travel, cooking, and self-help books on how to talk to people.", "shelf 1 .8 15; shelf 1.6 3.4 6 .9 *2x3 7.4 2.6; ladder 15.4 8 1 2.4", { tag: [8.4, 5.4] }),
    ]),
  ]],
  ["Konoha Archive Library", "Konoha Archive Library", "Archive Library", [
    level("Inside the rock", "rock", "18 24 h 3 gate; 18 15 h 2.4; 11 9 v 2.4; 25 9 v 2.4 gate", [
      room("Entrance", [13, 15, 10, 9], "stone", "A desk, a guard and a book to sign.", "desk 3 1.6 4 1.5; chair 4.6 .5; torch .8 .8; torch 8.6 .8; bench .7 4 .8 3.6", { ...GUESS, tag: [5, 5.4] }),
      room("Reading hall", [11, 3, 14, 12], "stone", "A quiet hall cut into the mountain behind the Hokage faces.", "table 3.4 4 7 2; stool 4 2.8 *3x1 2.6; stool 4 6.4 *3x1 2.6; lamp 6.6 4.6; shelf 1 .8 12; column 1.2 8.6; column 11.6 8.6", { ...GUESS, tag: [7, 9.4] }),
      room("Ninja records", [1, 3, 10, 14], "stone", "Files on the village's ninja, past and present.", "scrolls 1 .8 8; scrolls 1.4 3.4 3 .9 *2x4 4.2 2.6; torch .4 12.6", { tag: [5, 12.2] }),
      room("Restricted records", [25, 3, 10, 14], "stone", "Sensitive reports, kept under lock and key.", "scrolls 1 .8 8; bars .8 3.2 8.4 .3; cabinet 1.4 5 .9 5; cabinet 7.7 5 .9 5; crate 4 5.4; crate 5.2 7", { tag: [5, 11.4] }),
    ]),
  ]],
  ["Jōnin Standby Station", "Jōnin Standby Station", "Jōnin Station", [
    level("Ground floor", "street", "18 23 h 3 gate; 18 19 h 2.6 arch; 7 10.5 v 3 window; 29 10.5 v 3 window; 18 2 h 6 window", [
      room("Porch", [13.5, 18.6, 9, 4.4], "boards", "Two signs hang outside: a big green one for “jōnin”, and a small brown one that says “there are many destinies”.", "baskets .6 .7 3; plant 7.4 .7", { tag: [4.5, 2.5] }),
      room("Lounge", [7, 2, 22, 17], "boards", "A round room with windows all about. Long red sofas ring a single pillar with plants growing around it. Off-duty jōnin wait here for orders.", "rug 6.6 4.6 8.8 7.4; pillar 10 7.2 2; plant 9 6.6; plant 12.2 6.6; plant 9 9; plant 12.2 9; sofa 7.4 3 7.2 1.3; sofa 7.4 12.4 7.2 1.3; sofa 4.6 5 1.3 6.6; sofa 16.2 5 1.3 6.6", { round: true, over: true, tag: [11, 5.6] }),
    ]),
  ]],
  ["Intelligence Division", "Intelligence Division", "Torture and Interrogation Force", [
    level("Ground floor", "street", "18 25 h 3 gate; 13 20 v 2.4; 23 20 v 2.4; 18 15 h 2.4; 7 11 h 2.4 gate; 18 11 h 2.4; 29 11 h 2.4", [
      room("Front desk", [13, 15, 10, 10], "stone", "Nobody goes further without a reason.", "counter 2 2.4 6 1.2; chair 4.6 1.2; bench .7 5.4 .8 3; plant 8.4 7.6", { ...GUESS, tag: [5, 5.4] }),
      room("Cipher room", [1, 15, 12, 10], "boards", "The code-breakers' room. Messages the hawks bring in are read here first.", "table 2 3 7 2; stool 2.6 1.8 *3x1 2.4; stool 2.6 5.4 *3x1 2.4; board 2 .4 7; scrolls 10.6 1 .9 6", { also: "Cryptanalysis Team", tag: [5.4, 7.8] }),
      room("Barrier Team", [23, 15, 12, 10], "boards", "Sensors watch the unseen dome over the village and raise the alarm when a stranger's chakra crosses it.", "mirrorball 4 2.4 4; cushion 2.4 4; cushion 8.8 4; cushion 5.6 7; torch .8 .8; torch 10.6 .8", { also: "Barrier Room", tag: [6, 8.6] }),
      room("Corridor", [1, 11, 34, 4], "stone", "Long, plain and badly lit.", "torch 2.4 .5; torch 12 .5; torch 23.4 .5; torch 32 .5", { ...GUESS, tag: [17, 2] }),
      room("Holding cells", [1, 1, 12, 10], "stone", "Barred cells for people waiting to be questioned.", "bars 1 5.4 10 .3; bars 4 .5 .3 5; bars 7.8 .5 .3 5; bench 1 .9 2.6 .8; bench 4.8 .9 2.6 .8; bench 8.6 .9 2.6 .8", { also: "Cells", tag: [6, 7.4] }),
      room("Interrogation room", [13, 1, 10, 10], "stone", "One table, two chairs and Ibiki Morino's people, who are very good at asking.", "table 3.4 4 3.2 2; chair 4.6 2.6; chair 4.6 6.4; lamp 4.6 4.6; bars 1 .5 3 .3", { also: "Interrogation Chamber", tag: [5, 8.4] }),
      room("Files", [23, 1, 12, 10], "boards", "Reports on people and places, sorted by country.", "cabinet 1 .8 10; cabinet 1.4 3.4 4 .9 *2x2 5 2.4; desk 7 7.6 3 1.3", { ...GUESS, tag: [3.6, 8] }),
    ]),
  ]],
  ["Police Headquarters", "Police Headquarters", "Military Police", [
    level("Ground floor", "street", "18 25 h 4 gate; 12 19 v 2.4; 24 19 v 2.4; 18 13 h 2.4; 7 9 h 2.4 gate; 29 9 h 2.4; 6 25 h 5 window; 30 25 h 5 window", [
      room("Front desk", [12, 13, 12, 12], "stone", "Report a theft, a brawl or a missing cat. Curfews and troublesome genin are police work too.", "counter 2.4 3 7.2 1.3; chair 5.4 1.6; bench .8 6 .8 4; bench 10.4 6 .8 4; banner 4 .5 4", { ...GUESS, tag: [6, 6.6] }),
      room("Duty room", [1, 13, 11, 12], "boards", "Officers plan their patrols around a map of the village.", "map 3 3 5 3; stool 3.4 1.8 *3x1 1.8; stool 3.4 6.4 *3x1 1.8; rack .6 2 .8 6; board 3 .4 5", { ...GUESS, tag: [5.6, 9] }),
      room("Captain's office", [24, 13, 11, 12], "boards", "A tidy desk, and the fan crest of the Uchiha on the wall.", "bigdesk 2.6 4.6 6 2; throne 4.6 2.6; shelf 1 .8 9; chair 3.4 7.4; chair 6.4 7.4; plant 9.4 9.8", { ...GUESS, tag: [5.4, 9.6] }),
      room("Hallway", [1, 9, 34, 4], "stone", "Linking the front desk to the cells.", "bench 14 .5 6 .7; torch 11 .5; torch 23 .5", { ...GUESS, tag: [17, 2.6] }),
      room("Cells", [1, 1, 16, 8], "stone", "The village's prison is run by the Military Police.", "bars 1 4.8 14 .3; bars 4.6 .5 .3 4.4; bars 8.2 .5 .3 4.4; bars 11.8 .5 .3 4.4; futon 1.4 .8 1.2 2.4 *4x1 3.6", { also: "Prison", tag: [8, 6.5] }),
      room("Weapons store", [17, 1, 18, 8], "stone", "Signed out at the start of a shift, signed in at the end.", "rack 1 .8 7; rack 9.6 .8 7; crate 2 4.6 *3x1 1.6; weapons 9 4.4 5", { ...GUESS, tag: [8, 3] }),
    ]),
  ]],
  ["Forest of Death", "Forest Tower", "Forest Tower Arena|Central Tower", [
    level("Ground floor", "grass", "18 24.4 h 4 gate; 7 13 v 3 arch; 29 13 v 3 arch", [
      room("Preliminary arena", [7, 2, 22, 22.4], "stone", "An echoing stone hall under a giant statue of two hands making a seal. Matches are drawn at random on an electric board.", "hands 6.4 .9 9.2 4.4; screens 16.6 1 4.4 .9; mat 3 7.4 16 11; column 1.2 5.4; column 19.6 5.4; column 1.2 19.4; column 19.6 19.4", { also: "Preliminary Combat Hall|Combat Hall", tag: [11, 13] }),
      room("West balcony", [2, 4, 5, 18], "stone", "A raised walkway where teams and their teachers watch.", "bench 1 1 .8 5; bench 1 12 .8 5; stairs 2.4 6.6 2 3", { also: "Viewing Balcony|Balcony", tag: [2.5, 11.6] }),
      room("East balcony", [29, 4, 5, 18], "stone", "A raised walkway where teams and their teachers watch.", "bench 3.2 1 .8 5; bench 3.2 12 .8 5; stairs .6 6.6 2 3", { tag: [2.5, 11.6] }),
    ]),
  ]],
  ["Konoha Aviary", "Konoha Aviary", "Aviary", [
    level("Treetop", "grass", "", [
      room("Bird room", [6, 1, 24, 24], "boards", "Cages line the round wall. Hawks land on the U-shaped perch at the front, and messenger ninja wait on the round platform for news.", "cage 3.4 5.4; cage 1.9 8; cage 1.3 10.8; cage 1.7 13.6; cage 2.9 16.3; cage 19.3 5.4; cage 20.8 8; cage 21.4 10.8; cage 21 13.6; cage 19.8 16.3; long 7 10 10 1.8; roundtable 9.4 5 4; scrolls 10 1.4 4; perch 8.4 17.4 7.2 3; spiral 4.6 17.8 3; stool 8 12.4 *4x1 2.6", { round: true, also: "Message Room", tag: [12, 14.8] }),
    ]),
  ]],
  ["Konoha Orphanage", "Konoha Orphanage", "Orphanage", [
    level("Ground floor", "grass", "18 17 h 3 gate; 12 13 v 2.4; 24 13 v 2.4; 18 9 h 2.4; 6 1 h 6 window; 30 1 h 6 window; 1 13 v 5 window; 35 13 v 5 window", [
      room("Hall", [12, 9, 12, 8], "boards", "Many small shoes and a height chart on the wall.", "baskets 1 .8 4; bench 7 .9 4; stairs 9 4.6 2.4 2.8; plant 1 6", { ...GUESS, tag: [5, 4.4] }),
      room("Dormitory", [1, 1, 11, 16], "boards", "Children from many countries sleep here, side by side.", "futon 1 1 *3x1 3.2; futon 1 5 *3x1 3.2; futon 1 11.6 *3x1 3.2; crate 9.4 9", { tag: [5.4, 9.6] }),
      room("Dining room", [12, 1, 12, 8], "boards", "One long table, never quite long enough.", "long 1.6 3 8.8 1.8; stool 2.2 1.8 *5x1 1.8; stool 2.2 5.4 *5x1 1.8", { ...GUESS, tag: [6, 7.2] }),
      room("Sickroom", [24, 1, 11, 16], "tiles", "The wardens know medicine. In wartime, wounded shinobi were treated here too.", "bed 1.4 1.2 *3x1 3.2; cabinet 1 13.8 4; basin 7.6 13.8; jars 1 6 4; desk 6.4 8 3.2 1.4; chair 7.4 9.6", { also: "Infirmary", tag: [5, 11.8] }),
      room("Yard", [1, 17, 34, 8], "grass", "Room to run. Children old enough, and willing, can go on to train as shinobi.", "tree 2 1.4 5; tree 27 1.6 5; sheets 9 2.4 7; swing 21 1.4; bench 21 5; bush 32 5.6; post 24 4", { open: true, tag: [16, 5.4] }),
    ]),
  ]],
  ["Yakiniku Q", "Yakiniku Q", "Barbecue Restaurant|BBQ Restaurant", [
    level("Ground floor", "street", "18 25 h 4 gate; 26 9 v 2.6; 26 20 v 2.4; 7 25 h 7 window; 23 25 h 4 window; 1 14 v 8 window", [
      room("Dining room", [1, 1, 25, 24], "boards", "Wide windows, green booths and a charcoal grill in the middle of every table, so you cook your own. Menus cover the walls. The salted beef tongue is the favourite, and Team Asuma are regulars.", "booth 1 1 4 4.4 *4x1 6; floortable 2.4 9.4 3 2 *3x1 7.4; floortable 2.4 16 3 2 *2x1 7.4; picture 5 .3 1.4 *3x1 6; plant .7 22; plant 23 21.6; noren 15 23.4 4 .5", { also: "Booths", tag: [12.6, 14] }),
      room("Kitchen", [26, 1, 9, 13], "tiles", "Meat is sliced here and sent out raw.", "counter 1 .8 7 1.1; stove 1 3.6 5 1.2; sink 6.6 3.6; cabinet 7.6 6 .9 5; crate 1 10; barrel 2.6 10; sack 4.2 10.2", { ...GUESS, tag: [4, 7.4] }),
      room("Street corner", [26, 14, 9, 11], "street", "Gas canisters chained to the wall, and the smell of grilling.", "barrel 1 1; barrel 2.4 1; barrel 3.8 1; lamp 7 8; bench 2 5.4 4", { open: true, tag: [4.5, 7.6] }),
    ]),
  ]],
  ["Shushu-ya", "Shushu-ya", "Sake House", [
    level("Ground floor", "street", "18 25 h 4 gate; 27 8 v 2.4; 31 16 h 2.4; 8 25 h 7 window; 23.4 25 h 4 window; 1 15 v 8 window", [
      room("Main room", [1, 1, 26, 24], "boards", "A large pub with thick pillars and many small lights under a high ceiling. Food comes on one big plate for the whole table. The house sake and the charcoal yakitori are what people come for.", "counter 3 3.4 16 1.3; stool 3.8 5.2 *7x1 2.2; bottles 3 .8 16 .9; woodbooth 1.4 10 4 4.4 *4x1 6; woodbooth 1.4 17.4 4 4.4 *2x1 6; woodbooth 19.4 17.4 4 4.4; pillar 5.7 15.2; pillar 11.7 15.2; pillar 17.7 15.2; lamp 21 3.6; lamp 23.4 3.6", { also: "Bar|Booths", tag: [12.6, 8] }),
      room("Kitchen", [27, 1, 8, 15], "tiles", "Yakitori turns over a charcoal fire.", "grillbar 1 1 5.6 1.2; counter 1 4 4.6 1.1; sink 5.8 4; barrel 1 11; barrel 2.4 11; barrel 3.8 11; crate 5.6 11; shelf 6.7 6 .8 4", { ...GUESS, tag: [3.4, 7.4] }),
      room("Back yard", [27, 16, 8, 9], "earth", "Empty barrels and a cat.", "barrel 1 1 *4x1 1.4; crate 1 3; bush 5.6 6", { ...GUESS, open: true, tag: [4, 5.4] }),
    ]),
  ]],
  ["Dango Shop", "Dango Shop", "Dango-ya|Tea Stop", [
    level("Ground floor", "street", "14 15 h 6 arch; 22 6 v 2.2; 5 1 h 5 window; 1 8 v 5 window", [
      room("Tea room", [1, 1, 21, 14], "boards", "Skewered dango and hot tea. It's busy, and nobody looks twice at a traveller.", "counter 11 2 9 1.3; sweets 12 2.1 5 1; till 18 2.2; low 3 4 3.2 1.8; low 3 9.4 3.2 1.8; low 11 9.4 3.2 1.8; noren 10 13.6 6 .5; plant .8 .8", { tag: [10, 7] }),
      room("Kitchen", [22, 1, 12, 10], "tiles", "Rice flour, sweet soy glaze and a small charcoal grill.", "grillbar 1 .8 4 1.1; stove 6 .8 4 1.2; counter 2 4 6 1.2; sweets 3 4.1 3 1; sack 1 8; sack 2.2 8; sink 9.4 8.2", { ...GUESS, tag: [5, 6.8] }),
      room("Outside benches", [1, 15, 34, 8], "street", "Red benches under paper parasols, facing the street.", "redbench 3 2 3 1.2; parasol 3 3.6 3.4; redbench 21 2 3 1.2; parasol 21 3.6 3.4; redbench 27 2 3 1.2; lamp 10 .8; lamp 17 .8", { ...GUESS, open: true, tag: [14, 5] }),
    ], { h: 24 }),
  ]],
  ["Yamanaka Flowers", "Yamanaka Flowers", "Flower Shop", [
    level("Ground floor", "street", "12 19 h 4 gate; 21 8 v 2.4; 5 19 h 5 window; 18.4 19 h 3 window; 28 13 h 2.4", [
      room("Shop", [1, 1, 20, 18], "boards", "Buckets of cut flowers on every side. The Yamanaka have run it since the First Hokage's day.", "flowers 1 1 3 1.2 *5x1 3.6; flowers .8 4 1.2 3 *1x4 0 3.4; counter 11 7 7 1.4; till 16 7.2; flowers 5 7 2.4 1.4 *1x3 0 3; bigscroll 12 7.2 2 .9; plant 18 15.6; plant 18 13", { tag: [13, 11] }),
      room("Workroom", [21, 1, 14, 12], "boards", "Ribbons, scissors and tomorrow's bouquets.", "table 2.4 3.4 7 2.2; flowers 3 3.8 2 1; flowers 6 3.8 2 1; shelf 1 .7 9; sink 11 1; stool 4 6; stool 7 6; sack 11.4 9.4", { ...GUESS, tag: [6, 8.4] }),
      room("Garden", [21, 13, 14, 11], "grass", "Beds of flowers, and herbs that poison or cure.", "herbs 1.4 3 5 1.8; herbs 7.6 3 5 1.8; herbs 1.4 6.4 5 1.8; herbs 7.6 6.4 5 1.8; barrel .7 .8", { ...GUESS, open: true, tag: [7, 9.4] }),
    ], { h: 25 }),
  ]],
  ["Higurashi Weaponry", "Higurashi Weaponry", "Weapon Shop", [
    level("Ground floor", "street", "12 21 h 4 gate; 22 7 v 2.4; 28.5 12 h 3 gate; 5 21 h 5 window; 18.6 21 h 4 window", [
      room("Shop", [1, 1, 21, 20], "boards", "Kunai and shuriken by the box, blades on the wall.", "rack 1 .8 8; rack 11.6 .8 8; weapons 2 5 7 1.5; weapons 2 9 7 1.5; counter 12 7 8 1.5; till 18 7.2; rack .6 12 .9 7; dummy 18 15; target 18.2 12; crate 3 17; crate 4.4 17", { ...GUESS, tag: [12, 12] }),
      room("Store room", [22, 1, 13, 11], "boards", "Wire, paper bombs and spare handles, well away from the forge.", "crate 1 1 *4x1 1.6; shelf 9 1 3 .9; scrolls 1 8.6 6; barrel 9 8; barrel 10.6 8", { ...GUESS, tag: [6, 5] }),
      room("Forge", [22, 12, 13, 12], "stone", "An anvil, a quenching trough and a lot of heat.", "firepit 2 2.4 3; crate 6.6 3.4 1.6 1.2; basin 9.6 3 2 1.2; rack 11.4 5 .8 5; barrel 1 9.4; sack 2.8 9.6", { ...GUESS, tag: [6, 7.4] }),
    ], { h: 25 }),
  ]],
  ["Uchiha Compound", "Uchiha Senbei", "Senbei Shop", [
    level("Ground floor", "street", "11 15 h 5 arch; 20 7 v 2.4", [
      room("Shop", [1, 1, 19, 14], "boards", "Rice crackers made to a family recipe that nobody else is told, a favourite stop on the way home from the Academy.", "counter 4 4 11 1.4; crackers 4.6 4.2 6 1; till 13 4.3; jars 1 .8 8; jars 10.4 .8 7; bench .8 7 .8 5; noren 8 13.4 6 .5; plant 17 11.6", { tag: [9.4, 8.6] }),
      room("Grill room", [20, 1, 14, 14], "tatami", "Crackers dry in rows, then toast slowly over charcoal.", "grillbar 1.4 1.4 8 1.4; crackers 1.4 5 6 1.1; crackers 1.4 7.4 6 1.1; sack 10.6 2; sack 10.6 3.4; hearth 9.6 8", { ...GUESS, tag: [5.6, 10.4] }),
      room("Lane", [1, 15, 34, 7], "street", "A lane of family shops inside the Uchiha walls.", "lamp 3 1; lamp 17 1; bench 22 1.4 5 .8; bush 31 1", { ...GUESS, open: true, tag: [14, 4] }),
    ], { h: 23 }),
  ]],
  ["Naka Shrine", "Naka Shrine", "Naka Jinja", [
    level("Shrine", "grass", "18 14 h 5 gate; 11 9 v 2; 25 9 v 2", [
      room("Main hall", [11, 2, 14, 12], "tatami", "The ancestral shrine of the Uchiha, home to their guardian deity. Clan meetings are held on its tatami floor.", "altar 4.4 .8 5.2 2; lamp 2.6 1.2; lamp 10.6 1.2; cushion 3 6 *5x1 1.8; cushion 3 8.6 *5x1 1.8; pillar .8 4.6; pillar 12.2 4.6", { tag: [7, 4.4] }),
      room("West veranda", [7, 4, 4, 10], "boards", "Polished boards and a view of the trees.", "bench 1 2 .8 5", { ...GUESS, tag: [2, 8.2] }),
      room("East veranda", [25, 4, 4, 10], "boards", "Polished boards and a view of the trees.", "bench 2.2 2 .8 5", { ...GUESS, tag: [2, 8.2] }),
      room("Shrine grounds", [1, 14, 34, 11], "stone", "A torii, an offering box and the woods by the Naka River.", "steps 14.6 .3 4.8 1.6; offering 15.8 2.2 2.4 1.1; torii 12.6 7.6 8.8 1.4; tree 1 2 5; tree 28 1.6 5; tree 6.4 5.6 4; tree 24 5.8 4; lamp 12 3.4; lamp 21.2 3.4", { open: true, tag: [17, 5.6] }),
    ]),
    level("Under the hall", "rock", "18 19 h 2.4 gate", [
      room("Stone chamber", [9, 4, 18, 15], "stone", "A torch-lit chamber between two stone pillars. The tablet at its end can only be read by certain eyes.", "tablet 6.6 1.6 4.8 1.6; column 3 4 1.8; column 13.2 4 1.8; torch 2 1.4; torch 15.4 1.4; torch 2 11.6; torch 15.4 11.6; cushion 6 8 *4x1 1.8", { secret: true, also: "Naka Shrine Basement|Secret Basement|Stone Tablet", tag: [9, 5.6] }),
      room("Hidden stairs", [15, 19, 6, 6], "rock", "They climb to the hall, under one of its mats.", "stairs 1.4 .8 3.2 4.4", { secret: true, tag: [3, 5.2] }),
    ]),
  ]],
  ["Hyūga Compound", "Hyūga Main House", "Hyūga Estate|Hyūga House", [
    level("Ground floor", "grass", "18 25 h 4 gate; 12 7 v 2.4; 24 7 v 2.4; 6 13 h 2.4; 30 13 h 2.4; 12 19 v 2.4; 24 19 v 2.4; 6 1 h 5 window; 30 1 h 5 window", [
      room("Dojo", [1, 1, 11, 12], "boards", "Where the family trains in the Gentle Fist, bare-handed and silent.", "mat 1.6 2.4 7.8 7.4; picture 3.6 .3 4; rack .5 3 .7 5", { ...GUESS, tag: [5.5, 6] }),
      room("Inner garden", [12, 1, 12, 13], "grass", "Raked gravel, a carp pond and one old pine. Every estate here is built around a private courtyard.", "pond 3.4 3 5.4 3.6; tree .8 7.4 4; rock 9 2; rock 9.6 3.6; lamp 9.6 8.4; bush 1 1; bush 8.4 10", { open: true, also: "Courtyard|Garden", tag: [6.4, 8.2] }),
      room("Reception room", [24, 1, 11, 12], "tatami", "The head of the clan receives guests here. Mind your manners.", "low 3.6 4.4 4 2; screens 3 .4 5 .6; cushion 5.2 1.8; lamp .9 .9; lamp 9.2 .9; flowers .8 9.6 1 1", { ...GUESS, tag: [5.5, 9.4] }),
      room("Family rooms", [1, 13, 11, 12], "tatami", "Bedding is rolled out at night and put away by day.", "futon 1.4 1.4 *3x1 2.8; cabinet 1 10 5; lamp 9 9.4", { ...GUESS, tag: [5.5, 7] }),
      room("Entrance", [12, 14, 12, 11], "boards", "Shoes off. A branch-family guard notes who comes and goes.", "baskets 1 9 3.6; baskets 7.4 9 3.6; screens 3.6 3 5 .7; plant 1 1; plant 10 1", { ...GUESS, tag: [6, 6] }),
      room("Kitchen", [24, 13, 11, 12], "boards", "A sunken hearth and a very orderly larder.", "hearth 4 4.4; stove 1 .8 5 1.2; sink 7.4 .8; jars 1 10.2 5; barrel 8.6 9.6; cushion 2.6 5; cushion 7 5", { ...GUESS, tag: [5.2, 8.6] }),
    ]),
  ]],
];

const elsewhere: Array<[layer: Layer, at: string, name: string, also: string, floors: Floor[]]> = [
  ["suna", "Kazekage's Office", "Kazekage's Office", "Kazekage Residence|Citadel", [
    level("Ground floor", "sand", "18 25 h 4 gate; 18 13 h 3; 14 7 v 2.4; 9 13 h 2.4; 4.2 18 v 3 window; 31.8 18 v 3 window", [
      room("Council chamber", [14, 1, 19, 12], "stone", "The Suna council meets here, watched by large statues of the past Kazekage. The room is sacred, and violence in it is forbidden.", "statue 1 1.6 2.2 2 *4x1 2.8; roundtable 5.4 5.4 5; stool 3.8 6.2; stool 3.8 8.4; stool 11.2 6.2; stool 11.2 8.4;  firepit 13.6 7.4 1.6", { also: "Council Room|Meeting Chamber", tag: [8, 10.9] }),
      room("Puppet workshop", [3, 1, 11, 12], "boards", "Kankurō's workshop: limbs on hooks, tiny blades in drawers. The World book notes it isn't from the manga.", "puppet 5 3.4; puppet 7.4 3.4; table 4 7.4 5.6 1.8; weapons 5 7.6 3 1.2; cabinet 9.6 2.6 .9 4; crate 4.2 10", { tag: [7, 5.9] }),
      room("Entrance hall", [3, 13, 30, 12], "stone", "Cool and dim after the glare outside, with stairs to the Kazekage.", "stairs 21 1.4 3 5; tan 11.4 1.4 7.2 9; bench 5 5 4.6 .8; plant 9 9; plant 20 9; column 9 2; column 19.8 2; jars 4.4 1 4", { ...GUESS, tag: [15, 6] }),
    ], { round: true }),
    level("Upper floor", "sand", "18 12 h 3; 18 25 h 8 window; 8.8 23.4 h 4 window; 27.2 23.4 h 4 window; 3.8 17 v 3 window; 32.2 17 v 3 window", [
      room("Office", [3, 12, 30, 13], "stone", "The Kazekage's desk, under rows of small round windows that look over the domes to the canyon wall.", "bigdesk 11.5 6.4 7 2.4; throne 14 9.2; scrolls 3 1 7; scrolls 20 1 7; tan 11 1.6 8 4; plant 6 8.4; plant 23 8.4; sofa 4 4.6 1.2 3; sofa 24.8 4.6 1.2 3", { tag: [15, 3.8], sign: [15, 8.2, 1, "風"] }),
      room("Waiting hall", [3, 1, 30, 11], "stone", "Stairs, guards and people with sand still in their boots.", "stairs 13.4 1 3.2 4.6; bench 6 6.4 5 .8; bench 19 6.4 5 .8; column 9 3; column 19.8 3; firepit 14 7.4 1.8", { ...GUESS, tag: [8.6, 8.8] }),
    ], { round: true }),
    level("Roof", "sand", "", [
      room("Rooftop", [3, 1, 30, 24], "roof", "Flat and tiled, with a water tower to one side. Water is rationed here, so it matters.", "tank 21 4 6; kanji 10 9 7.6 7.6; ladder 8 3.4 1 2.4", { also: "Roof", sign: [13.8, 12.8, 5, "風"], tag: [14, 19] }),
    ], { round: true }),
  ]],
  ["suna", "Suna Hospital", "Suna Hospital", "Hospital", [
    level("Ground floor", "sand", "18 25 h 4 gate; 12 18 v 2.4; 24 18 v 2.4; 14.6 11 h 2.4; 21.4 11 h 2.4; 11 2 h 4 window; 25 2 h 4 window", [
      room("Reception", [12, 11, 12, 14], "stone", "Sand baths for the feet, then a seat until your name is called.", "counter 3 1.8 6 1.2; bench .9 5 .8 5; bench 10.3 5 .8 5; plant 5.4 9.6", { ...GUESS, tag: [6, 5.6] }),
      room("Clinic", [3, 11, 9, 14], "tiles", "A small room for check-ups and examinations.", "bed 5.2 1.2 1.5 2.8; bed 2.6 1.2 1.5 2.8; cabinet 5 9.4 3; stool 6.8 5.6; basin 2.2 6.6", { tag: [5, 7.9] }),
      room("Operating room", [3, 1, 15, 10], "tiles", "Large enough for several surgeons to work at once.", "bed 7.4 3.4 2.2 3.6; lamp 6 3; lamp 10.2 3; jars 8.4 1 4; cabinet 11.6 5 .9 4; basin 4.4 7.6", { tag: [8.4, 8.2] }),
      room("Herb room", [18, 1, 15, 10], "grass", "Medicinal herbs that would never survive the desert outside.", "herbs 1.4 2.4 5 1.6; herbs 7.2 2.4 4 1.6; herbs 1.4 6.4 5 1.6; herbs 7.6 6.4 5 1.6; barrel 12 4.6", { also: "Green Room", tag: [6.6, 5.2] }),
      room("Medicine store", [24, 11, 9, 14], "boards", "Antidotes, sorted by what stung you.", "jars 1 .8 6; shelf .6 2.4 .8 5; cabinet 6.4 3 .9 3; crate 2 9; table 2.4 3.4 3 1.6", { ...GUESS, tag: [4, 7] }),
    ], { round: true }),
  ]],
  ["suna", "Suna Greenhouse", "Suna Greenhouse", "Greenhouse", [
    level("Ground floor", "sand", "16 24 h 4 gate; 25 12 v 2.4; 25 19 v 2.4; 13 2 h 22 window; 2 13 v 18 window; 7.6 24 h 9 window", [
      room("Growing hall", [2, 2, 23, 22], "grass", "Glass walls hold in a climate of their own, so rare herbs grow here that the desert would kill.", "herbs 1.4 1.8 6 2 *3x5 7.2 3.6; barrel 21 18.6; barrel 21 17", { tag: [11.5, 16.4] }),
      room("Herb store", [25, 2, 9, 12], "boards", "Dried and bottled. The hospital's medical-nin may take what they need.", "jars 1 .8 7; jars 1 3 7; cabinet 7.4 5 .9 5; table 1.4 6 4 1.6", { also: "Storehouse", tag: [4, 9.4] }),
      room("Potting shed", [25, 14, 9, 10], "earth", "Soil, seedlings and a precious water tank.", "tank 1 1.4 3.6; herbs 1 6.4 6 1.6; sack 6 1.6; sack 6 3", { ...GUESS, tag: [5.2, 5.4] }),
    ]),
  ]],
  ["suna", "Suna Aviary", "Suna Aviary", "Aviary", [
    level("Top floor", "sand", "18 15 h 2.4; 18 1.2 h 8 window", [
      room("Hawk cages", [6, 1, 24, 14], "boards", "Sunagakure's messenger hawks rest here between flights. The fastest of them is Takamaru.", "cage 3.6 5.2; cage 5.6 3; cage 8 1.6; cage 14.6 1.6; cage 17 3; cage 19 5.2; cage 2.4 8; cage 20.2 8; perch 8.4 6 7.2 3; cage 2 11; cage 20.6 11", { tag: [12, 11.4] }),
      room("Message room", [6, 15, 24, 10], "stone", "Messages are sealed here, so that only the person they're meant for can read them.", "long 6.6 2.4 8 1.7; stool 7.4 4.6 *3x1 2.8; scrolls 9 .8 6; spiral 16 3.6 3; plant 4.4 1.6", { also: "Sealing Desk", tag: [11.4, 7] }),
    ], { round: true }),
  ]],
  ["kiri", "Mizukage's Office", "Mizukage's Office", "Mizukage Residence", [
    level("Top floor", "water", "18 16 h 3; 18 1 h 8 window; 9 2.7 h 5 window; 27 2.7 h 5 window", [
      room("Office", [3, 1, 30, 15], "stone", "Very neat. Cabinets line both walls, a blue rug runs down the middle, and the desk at the back looks out over the misty village.", "bluerug 11.4 5.6 7.2 9; bigdesk 11.4 3 7.2 2.2; throne 14 1.2; cabinet 4 5 .9 8; cabinet 25.1 5 .9 8; cabinet 6.8 3 3.6 .9; cabinet 19.6 3 3.6 .9; plant 6.6 12.4; plant 22.4 12.4", { tag: [15, 9.6], sign: [15, 4.6, .9, "水"] }),
      room("Waiting area", [3, 16, 30, 9], "boards", "A few seats under a picture of the world map.", "map 11 .6 8 1.6; greensofa 6 2.4 4 1.3; greensofa 20 2.4 4 1.3; low 13 4.4 4 1.6; stairs 5.4 4.6 3.6 2; plant 21 5", { tag: [15, 3.4] }),
    ], { round: true }),
  ]],
  ["kiri", "Kirigakure Academy", "Kirigakure Academy", "Kiri Academy", [
    level("Ground floor", "water", "18 17 h 3 gate; 13 9 v 2.4; 23 9 v 2.4; 6 1 h 6 window; 30 1 h 6 window", [
      room("Sword hall", [1, 1, 12, 16], "boards", "Swordsmanship starts early here, and goes further than at the Leaf's Academy.", "mat 1.8 3 8.4 10; rack 1 .8 9; dummy 10.4 13.6; dummy .6 13.6", { also: "Kenjutsu Hall|Dojo", tag: [6, 8] }),
      room("Entrance hall", [13, 1, 10, 16], "stone", "Damp stone and a rack of wooden swords.", "rack .6 3 .8 6; bench 8.4 3 .8 6; stairs 3 .8 4 3; torch .6 .8; torch 8.8 .8", { ...GUESS, tag: [5, 8] }),
      room("Classroom", [23, 1, 12, 16], "boards", "Rows of desks and a foggy window.", "board 2 .5 8 .6; desk 1.6 3.6 2.6 1.2 *3x4 3.2 3; stool 2.5 5 .7 .7 *3x4 3.2 3", { ...GUESS, tag: [6, 9.4] }),
      room("Water yard", [1, 17, 34, 8], "water", "Students practise their swordplay standing on the lake.", "post 4 3; post 9 5; post 14 2.4; post 24 3; post 29 5; boat 31 2.4 1.6 4", { open: true, tag: [18.6, 5.4] }),
    ]),
  ]],
  ["kiri", "Kirigakure Sealing Chamber", "Kirigakure Sealing Chamber", "Sealing Chamber", [
    level("Inside the temple", "grass", "18 25 h 3 gate; 18 18 h 3 arch; 26 10 v 2.4 arch", [
      room("Stone doorway", [14, 18, 8, 7], "stone", "The top of the great stair, between two towers.", "stairs 2.4 3 3.2 3.2; torch .7 .8; torch 6.7 .8", { tag: [4, 1.9] }),
      room("Altar chamber", [6, 2, 20, 16], "stone", "Standing stones ring an altar, and more stone circles ring those.", "stones 3 1.4 14; stones 6 4.4 8; altar 8 7.4 4 1.8; torch 1 1; torch 18.4 1; torch 1 14.4; torch 18.4 14.4", { tag: [10, 11.4] }),
      room("Inner chamber", [26, 4, 9, 12], "stone", "A second, smaller chamber.", "stones 1.4 2.6 6; torch .6 .7; torch 7.6 .7", { tag: [4.5, 10] }),
    ]),
  ]],
  ["iwa", "Tsuchikage's Office", "Tsuchikage's Office", "Tsuchikage Residence", [
    level("Great hall", "rock", "18 25 h 4 gate; 18 13 h 3; 12 7 v 2.4; 24 7 v 2.4; 6 1 h 5 window; 30 1 h 5 window", [
      room("Hall of pillars", [5, 13, 26, 12], "stone", "Cut from the living rock, like the rest of the village's halls.", "column 3 2.4 1.6 1.6 *2x3 18.4 3.4; tan 9.6 .6 6.8 11; statue 6.4 1.2; statue 17.6 1.2; firepit 6.4 8; firepit 17.6 8", { ...GUESS, tag: [13, 5.6] }),
      room("Office", [12, 1, 12, 12], "stone", "The Tsuchikage's desk, and a rather high chair.", "bigdesk 3 4.4 6 2; throne 5 2.2; scrolls 1 .8 10; plant .9 9.6; plant 10 9.6", { ...GUESS, tag: [6, 8.4], sign: [6, 5.9, .9, "土"] }),
      room("Council room", [1, 1, 11, 12], "stone", "A round stone table with a map of the mountains.", "roundtable 3 3.4 5; stool 5 2; stool 5 9; stool 1.8 5.4; stool 8.4 5.4; torch .6 .8", { ...GUESS, tag: [5.5, 10.6] }),
      room("Records", [24, 1, 11, 12], "stone", "Stone shelves and heavier ledgers.", "scrolls 1 .8 9; shelf 1.4 3.6 7 .9; shelf 1.4 6.2 7 .9; desk 5.6 9 3.6 1.4", { ...GUESS, tag: [3.4, 9.6] }),
    ]),
  ]],
  ["kumo", "Raikage's Office", "Raikage's Office", "Raikage Tower|Raikage Residence", [
    level("Upper floor", "cloud", "18 16 h 3; 18 1 h 8 window; 4 8.4 v 4 window; 32 8.4 v 4 window", [
      room("Office", [3, 1, 30, 15], "boards", "A punching bag hangs in one corner, and a painting that says “muscle” faces the Raikage's chair. The walls and windows have been repaired many times; not everyone uses the door.", "bigdesk 11.4 3.4 7.2 2.2; throne 14 1.4; bag 6.6 6; mat 4.4 8.4 5 5; sofa 21.4 5 1.3 4; greensofa 24.6 5 1.3 4; low 22.6 11 2.6 1.4; rug 11 6.6 8 5.4; picture 13.4 14.4 3.2 .4; plant 8 2.8; plant 21 2.6", { tag: [15, 9], sign: [15, 13.2, 1.4, "筋"] }),
      room("Assistant's desk", [3, 16, 30, 9], "boards", "Mabui keeps the Raikage's days in order, and would like people to use the door.", "desk 12.6 1.8 5 1.6; chair 14.6 3.6; shelf 7 1 4; cabinet 19 1 4; stairs 6.4 4.6 3.6 2; plant 20.6 5", { also: "Anteroom", tag: [15, 5.8] }),
    ], { round: true }),
    level("Roof", "cloud", "", [
      room("Roof garden", [3, 1, 30, 24], "grass", "Trees grow on the roof, inside a yellow-framed gallery with the whole sea of clouds below.", "tree 5 5 5; tree 12 2.4 5; tree 20 5 5; tree 7 14 5; tree 18 14.6 5; bench 13 10 4 .8; ladder 14.4 18.6 1 2.4; bush 11 12; bush 18 11", { also: "Rooftop|Roof", tag: [15, 12.6] }),
    ], { round: true }),
  ]],
  ["kumo", "Kumogakure Training Grounds", "Kumogakure Training Grounds", "Training Grounds", [
    level("Ground floor", "cloud", "12 13 h 3; 25 13 h 3; 6 1 h 6 window; 28 1 h 8 window", [
      room("Boxing gym", [1, 1, 17, 12], "boards", "Heavy bags, a ring, and trainers who don't believe in days off.", "ring 6.6 1.6 8.4 8.4; bag 2.4 2; bag 2.4 4.6; bag 2.4 7.2; bench .6 10.4 5 .8", { tag: [10.8, 5.8] }),
      room("Sword dojo", [18, 1, 17, 12], "boards", "Sword drills, morning and evening.", "mat 3 2.4 11 7.6; rack 1 .8 6; rack 9.6 .8 6; dummy 15 5; dummy 15 8", { also: "Kenjutsu Dojo", tag: [8.4, 6.2] }),
      room("Conditioning ground", [1, 13, 34, 12], "stone", "Open to the wind and the drop. Stones to lift, posts to strike, and laps of the bridges.", "post 4 4 *4x1 2.4; rock 16 4 2.4 1.8; rock 19 5 1.8 1.4; rock 16.6 7 1.6 1.2; mat 24 3 8 6; barrel 14 8.6; bench 4 8.6 6 .8; fence .4 11.6 33 .2", { open: true, also: "Conditioning Grounds", tag: [13, 2.4] }),
    ]),
  ]],
  ["world", "Land of Waves", "Tazuna's House", "Tazuna's Stilted House", [
    level("Ground floor", "water", "14 19 h 3 gate; 21 7 v 2.4; 21 15 v 2.4; 8 1 h 6 window; 3 10 v 5 window", [
      room("Main room", [3, 1, 18, 18], "boards", "The bridge builder's home stands on stilts over the tide, and creaks with it. Guests sleep where there's space.", "table 5 6 7 2.4; chair 5.6 4.8 *3x1 2.2; chair 5.6 8.8 *3x1 2.2; picture 6 .3 2; shelf 13 .8 4; stairs 14.6 13 2.6 4; futon 1 13 *3x1 2; rug 5 10.8 6 1.8", { tag: [8, 11.7] }),
      room("Kitchen", [21, 1, 11, 11], "boards", "Not much on the shelves, but there's always something in the pot.", "stove 1 .8 4 1.2; sink 6 .8; jars 1 9 4; barrel 8.6 8.4; table 3 3.6 4 1.8", { ...GUESS, tag: [5, 6.9] }),
      room("Back room", [21, 12, 11, 7], "tatami", "Bedding, tools and rolled bridge plans.", "futon 6.4 1 1.4 2.6; futon 8.4 1 1.4 2.6; scrolls 1 .8 3; crate 1 4.6", { ...GUESS, tag: [4.6, 3.6] }),
      room("Walkway", [3, 19, 29, 4], "boards", "Planks on wooden piles, a rowing boat and the smell of the sea.", "crate 1 1.4; barrel 2.6 1.4; bench 18 1.6 4 .8; sack 26 1.6", { open: true, also: "Dock|Jetty", tag: [14, 2] }),
    ]),
  ]],
  ["world", "Land of Iron", "Three Wolves Fortress", "Three Wolves Citadel|Samurai Citadel|Citadel|Fortress", [
    level("Summit level", "snow", "18 25 h 4 gate; 18 19 h 3; 8 12 v 3; 28 12 v 3", [
      room("Summit hall", [8, 2, 20, 17], "stone", "A grand hall with one long, curved table, stone fire pits and the banners of the five great nations. It's neutral ground: the samurai keep the peace, and hidden villages have no say here.", "banner 2 .5 2.4 .5 *5x1 3.4; long 4 6 12 2; throne 5 4 1.8 1.5 *4x1 2.8; firepit 2 11.4; firepit 16 11.4; firepit 9 11.4; column 1 5; column 17.8 5", { also: "Summit Chamber|Conference Hall|Meeting Hall", tag: [10, 9.7] }),
      room("Gatehouse", [8, 19, 20, 6], "stone", "Snow boots, swords and a samurai who wants to see your papers.", "rack 1 .8 6; rack 13 .8 6; bench 2 3.6 5; bench 13 3.6 5", { ...GUESS, tag: [10, 3] }),
      room("Guard room", [1, 6, 7, 13], "stone", "Armour stands, and tea on the fire.", "dummy 1.4 1.2 *2x2 2.6 2; hearth 2.6 8.4; rack .6 7.6 .8 4.4", { ...GUESS, tag: [3.5, 6] }),
      room("Guest rooms", [28, 6, 7, 13], "tatami", "One for each delegation, well apart.", "futon 1 1 *2x1 2.4; futon 1 9 *2x1 2.4; screens .8 6.4 5 .6; lamp 5.4 1", { ...GUESS, tag: [3.5, 5.2] }),
    ]),
  ]],
  ["world", "Tanzaku Quarters", "Gambling Hall", "Gambling Den|Casino", [
    level("Ground floor", "street", "18 25 h 4 gate; 26 7 v 2.4; 26 18 v 2.4; 9 25 h 6 window; 30.5 25 h 6 window", [
      room("Gaming floor", [1, 1, 25, 24], "tatami", "Dice, cards and rattling coins under paper lanterns, from dusk until nobody has any money left.", "dice 3 4 4.4 2.8 *3x1 7.6; dice 3 13 4.4 2.8 *3x1 7.6; cushion 3.4 2.6 *2x1 2; cushion 11 2.6 *2x1 2; cushion 18.6 2.6 *2x1 2; cushion 3.4 7.6 *2x1 2; cushion 11 7.6 *2x1 2; cushion 18.6 7.6 *2x1 2; cushion 3.4 16.6 *2x1 2; cushion 11 16.6 *2x1 2; cushion 18.6 16.6 *2x1 2; lamp .8 .8; lamp 23.4 .8; lamp .8 21.6; lamp 23.4 21.6; noren 15 23.3 4 .5", { tag: [12.6, 10.4] }),
      room("Cashier", [26, 1, 9, 13], "boards", "Coins into chips. Debts are written down.", "counter 1.4 3 6 1.2; till 2 3.1; till 5 3.1; cabinet 1 .8 6; crate 2 9; crate 3.4 9", { ...GUESS, tag: [4.4, 6] }),
      room("Bar", [26, 14, 9, 11], "boards", "For celebrating, or not.", "bottles 1 .8 7; counter 1 2.8 7 1.1; stool 1.6 4.4 *4x1 1.6; woodbooth 2 6.6 4 3.6", { ...GUESS, tag: [4.4, 6] }),
    ]),
  ]],
  ["world", "Fire Temple", "Fire Temple", "Hi no Tera", [
    level("Temple", "grass", "18 13 h 5 gate; 11 8 v 2.4; 25 8 v 2.4; 18 25 h 6 gate", [
      room("Main hall", [11, 1, 14, 12], "boards", "The monks meditate here in rows. Their discipline is what their techniques grow from.", "altar 4 .8 6 2; statue 1.4 1; statue 10.8 1; cushion 2.6 5.4 *6x3 1.8 2; pillar .7 4; pillar 12.3 4", { ...GUESS, tag: [7, 4.2] }),
      room("Monks' cells", [1, 3, 10, 10], "tatami", "Trainees and elders alike sleep on a mat and own very little.", "futon 1 1 1.3 2.4 *4x1 2.2; cabinet 1 8 4", { ...GUESS, tag: [5, 5.6] }),
      room("Scripture room", [25, 3, 10, 10], "boards", "Scrolls of teachings, copied by hand.", "scrolls 1 .8 8; low 3 4.4 4 1.8", { ...GUESS, tag: [5, 8] }),
      room("Courtyard", [1, 13, 34, 12], "stone", "Morning drills, among trees and birdsong. Forest and mountains close the temple in on three sides.", "steps 14.4 .3 5.2 1.6; firepit 16 4 2; mat 5 3 7 6; mat 22 3 7 6; tree .8 1 4; tree 29.4 1 4; bush 1 8; bush 31 8; lamp 13 9; lamp 20.4 9", { open: true, tag: [17, 8] }),
    ]),
  ]],
];

/** Any inn, flat or tavern: known by the word for it, wherever the scene is. */
const usual: Array<[name: string, also: string, floors: Floor[]]> = [
  ["Inn", "Ryokan|Hotel|Guesthouse|Guest House|Lodging House", [
    level("Ground floor", "street", "18 25 h 4 gate; 13 17 v 2.4; 23 17 v 2.4; 7 11 h 2.4; 29 11 h 2.4; 18 11 h 2.4; 1 18 v 6 window", [
      room("Front hall", [13, 11, 10, 14], "boards", "Sign the book, leave your shoes.", "counter 2 2.4 6 1.2; baskets .8 11.8 3; stairs 6.6 5 2.6 4.4; plant .9 .9", { ...GUESS, tag: [3.6, 6.4] }),
      room("Dining room", [1, 11, 12, 14], "tatami", "Supper and breakfast come with the room.", "low 2 3 3 1.8 *2x2 5 5.4; lamp 5.6 1", { ...GUESS, tag: [6, 6.8] }),
      room("Guest room", [1, 1, 12, 10], "tatami", "Two futons, a low table and a window over the street.", "futon 1.4 1.4; futon 3.4 1.4; low 7.4 3 2.6 1.6; lamp 1 7.6; cabinet 7 8 4", { ...GUESS, tag: [5, 6.6] }),
      room("Bath", [13, 1, 10, 10], "stone", "Hot water, in turns.", "hotpool 1.8 1.6 6.4 4.4; basin 1 8 *3x1 1.6", { ...GUESS, tag: [5, 6.9] }),
      room("Kitchen", [23, 1, 12, 10], "boards", "Rice, fish and a cook who starts early.", "stove 1 .8 5 1.2; sink 7 .8; counter 2 4.4 6 1.2; barrel 9.6 7.6; sack 1 7.8", { ...GUESS, tag: [5, 6.7] }),
      room("Large guest room", [23, 11, 12, 14], "tatami", "For a whole squad, with a screen down the middle.", "futon 1 1.4 *2x1 2.2; futon 6.6 1.4 *2x1 2.2; screens 1 6.4 5 .6; low 4 10.6 3.6 1.8", { ...GUESS, tag: [6, 8] }),
    ]),
  ]],
  ["Apartment", "Lodgings", [
    level("One room and a bit", "street", "14 19 v 2.4; 5 16 h 2.2; 21 6 v 2.2; 14 9 v 2.2 arch; 7 1 h 5 window; 1 9 v 4 window; 21 13.5 v 2.2", [
      room("Bedroom", [1, 1, 13, 15], "boards", "A bed, a desk and whatever got left on the floor.", "bed 1 1.2 1.8 3.4; desk 5 1.2 4 1.5; chair 6.4 2.9; shelf 11.6 1.4 .9 5; rug 4 6.4 6 4.4; cabinet 1 13.4 4; plant 10.8 12.8", { ...GUESS, tag: [6.6, 11.8] }),
      room("Kitchen", [14, 1, 7, 15], "tiles", "Two rings, one table, instant ramen.", "stove .8 .8 2.6 1.2; sink 3.8 .8; cabinet .6 3.4 .9 3; roundtable 2.6 5.4 2.8; stool 3.6 4.2; stool 3.6 8.6; crate 1 12.6", { ...GUESS, tag: [3.6, 10.8] }),
      room("Bathroom", [21, 1, 7, 9], "tiles", "Hot water, most days.", "basin 1 .9; pool 3.6 1 2.6 4.4", { ...GUESS, tag: [3.4, 7.4] }),
      room("Balcony", [21, 10, 7, 6], "concrete", "Washing, a plant and a view of the roofs.", "sheets .8 1.6 5; plant 1 4.4; fence 0 5.7 7 .2", { ...GUESS, open: true, tag: [3.6, 4.2] }),
      room("Entry", [1, 16, 13, 6], "boards", "Shoes, a coat hook and the front door.", "baskets 1 .8 3; bench 6 .8 3", { ...GUESS, tag: [6, 3.6] }),
      room("Outside stairs", [14, 16, 14, 6], "street", "Down to the street.", "stairs 6 1.4 5 2.6; barrel 1.4 1", { ...GUESS, open: true, tag: [8.4, 5] }),
    ], { w: 29, h: 23 }),
  ]],
  ["Tavern", "Izakaya|Pub", [
    level("Ground floor", "street", "16 23 h 4 gate; 25 7 v 2.4; 25 18 v 2.2; 6 23 h 6 window; 1 12 v 6 window", [
      room("Main room", [1, 1, 24, 22], "boards", "Lantern light, loud talk and sake by the flask. A good place to hear things.", "bottles 3 .8 14 .9; counter 3 3 14 1.3; stool 3.8 4.8 *6x1 2.2; woodbooth 1 9 3.6 4.4 *2x2 5 6; low 13 11 3 1.8; low 18.6 11 3 1.8; low 18.6 17 3 1.8; lamp 20.6 2; lamp 11.6 20; pillar 11.4 8", { ...GUESS, tag: [12, 7.4] }),
      room("Kitchen", [25, 1, 10, 13], "tiles", "Skewers, pickles and noodles after midnight.", "grillbar 1 .8 4 1.1; stove 5.6 .8 3.4 1.2; counter 2 4.4 5 1.2; barrel 1 10; barrel 2.4 10; sack 4.4 10.4", { ...GUESS, tag: [4.6, 7.2] }),
      room("Alley", [25, 14, 10, 9], "street", "The back way out.", "barrel 1 1; crate 2.6 1; lamp 8 1; bench 3 6 4 .8", { ...GUESS, open: true, tag: [5, 4] }),
    ], { h: 24 }),
  ]],
];

/** Known only once your character has been there. */
const root: Building = {
  name: "Root Underground", at: "Konohagakure", layer: "world", also: ["Root Complex", "Foundation Base", "Root Facility", "Root Underground Facility"], floors: [
    level("Underground", "rock", "18 17 h 2.4 gate; 12 13 v 2.4; 24 13 v 2.4 gate; 12 21 v 2.4", [
      room("Stone corridor", [12, 9, 12, 8], "stone", "Narrow, dim and guarded, behind stone doors with passwords.", "torch 1 1; torch 10.4 1; torch 1 6.4; torch 10.4 6.4", { secret: true, tag: [6, 4] }),
      room("Training pit", [1, 6, 11, 11], "earth", "Bare ground, and nothing to make anyone feel at home.", "ring 2 1.6 7 6.6; post .8 9; post 9.6 9", { secret: true, tag: [5.5, 9.4] }),
      room("Inner sanctum", [24, 4, 11, 15], "stone", "A cavernous chamber of seals and old scrolls.", "throne 4.4 2; bigscroll 3.6 5 4 1.4; scrolls 1 .8 3; scrolls 7 .8 3; column 1 5; column 8.8 5; torch 1 12.6; torch 9.4 12.6", { secret: true, tag: [5.5, 9] }),
      room("Entry shaft", [12, 17, 12, 7], "rock", "Hidden drains and trapdoors lead up to the village.", "ladder 9 1.4 1.2 4; torch 1 1", { secret: true, tag: [5, 3.6] }),
      room("Barracks", [1, 17, 11, 7], "stone", "Mats on stone.", "futon 1 1.4 *4x1 2.2", { secret: true, guess: true, tag: [5.5, 5.4] }),
    ]),
  ],
};

const split = (s: string) => s.split("|").filter(Boolean);
export const BUILDINGS: Building[] = [
  ...konoha.map(([at, name, also, floors]): Building => ({ name, at, layer: "konoha", also: split(also), floors })),
  ...elsewhere.map(([layer, at, name, also, floors]): Building => ({ name, at, layer, also: split(also), floors })),
  ...usual.map(([name, also, floors]): Building => ({ name, at: "", layer: "world", also: split(also), usual: true, floors })),
  root,
];
export const buildingNamed = (name: string) => BUILDINGS.find((b) => b.name === name);
/** Where the World book says there are inns or taverns to choose from. */
const PLENTY: Record<string, string[]> = { "Fire Plaza": ["Inn", "Tavern"], "Tanzaku Quarters": ["Inn", "Tavern"] };
/** The buildings you can look inside at a marked place. */
export const buildingsAt = (layer: Layer, place: string) => BUILDINGS.filter((b) => (b.usual ? PLENTY[place]?.includes(b.name) : b.layer === layer && b.at === place && b !== root));

/** How much of a ◆ step one of these names accounts for: 0 when none is in it. */
const says = (step: string, names: string[]) => { const t = plain(step); return Math.max(0, ...names.map((x) => (t.includes(plain(x)) ? x.length : 0))); };
const best = <T>(list: T[], score: (x: T) => number): T | undefined => list.map((x) => ({ x, n: score(x) })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n)[0]?.x;
const allRooms = (b: Building) => b.floors.flatMap((f, floor) => f.rooms.map((room) => ({ building: b, floor, room })));
const names = (x: { name: string; also: string[] }) => [x.name, ...x.also];
export interface Inside { building: Building; floor: number; room: Room | null }

/** The building, and the room if the line says one, that a ◆ path ends in. */
export function insideOf(path: string[]): Inside | null {
  const village = VILLAGES.find((v) => path.some((s) => findPlace("world", s)?.name === VILLAGE[v]));
  for (let i = path.length - 1; i >= 0; i--) {
    const step = path[i]!, place = village && findPlace(village, step);
    const near = (b: Building) => (b === root ? village === "konoha" : b.usual ? !/district|street|quarter|avenue|outside/i.test(step) : b.layer === "world" ? path.slice(0, i + 1).some((s) => findPlace("world", s)?.name === b.at) : b.layer === village);
    // Its own name first, then the place's other names ("Hokage's Office" is the tower), then any inn or flat.
    const building = best(BUILDINGS.filter((b) => !b.usual && near(b)), (b) => says(step, names(b)))
      ?? BUILDINGS.find((b) => place && b.layer === village && b.at === place.name && b.name === b.at)
      ?? best(BUILDINGS.filter((b) => b.usual && near(b)), (b) => says(step, names(b)));
    if (!building) continue;
    for (const s of path.slice(i).reverse()) { const found = best(allRooms(building), (r) => says(s, names(r.room))); if (found) return found; }
    return { building, floor: 0, room: null };
  }
  // A room the book lists by itself, such as Room 301.
  const last = plain(path.at(-1) ?? "");
  return BUILDINGS.filter((b) => village && b.layer === village).flatMap(allRooms).find((r) => !r.room.guess && names(r.room).some((x) => plain(x) === last && x.includes(" "))) ?? null;
}

/** What your character may see of a building: hidden rooms only once a ◆ line has put them there. */
export function openTo(b: Building, been: string[][]): Floor[] {
  const seen = new Set(been.flatMap((p) => { const x = insideOf(p); return x?.building === b && x.room ? [x.room.name] : []; }));
  return b.floors.map((f) => (f.rooms.some((r) => r.secret) && !f.rooms.some((r) => seen.has(r.name)) ? { ...f, rooms: f.rooms.filter((r) => !r.secret) } : f)).filter((f) => f.rooms.length);
}
export const pathsOf = (now: string[], journey: Stop[]) => [now, ...journey.map((s) => s.path)];

/** For the AI: what the player's plan shows, so the story and the plan agree on where things are. */
export function roomsNote(path: string[], journey: Stop[]): string {
  const at = insideOf(path);
  if (!at) return "";
  const floors = openTo(at.building, pathsOf(path, journey));
  return `ROOMS HERE (${at.building.usual ? `a usual ${at.building.name.toLowerCase()}` : at.building.name}, as the player's map draws it): ${floors.map((f) => `${f.name}: ${f.rooms.map((r) => r.name).join(", ")}`).join("; ")}. Stay consistent with them unless the story has already said otherwise. When the scene is in one, you may add it as the last step of the ◆ line.`;
}

/** Buildings and rooms by name, for the search box. */
export function searchRooms(words: string, been: string[][]): Array<{ building: Building; floor: number; room: Room | null }> {
  const q = plain(words).trim();
  if (!q) return [];
  const score = (names: string[]) => Math.min(...names.map((x) => { const at = plain(x).indexOf(` ${q}`); return at < 0 ? 9 : at === 0 ? 0 : 1; }));
  return BUILDINGS.filter((b) => !b.usual).flatMap((building) => {
    const floors = openTo(building, been);
    if (!floors.length) return [];
    const own = PLACES[building.layer].some((p) => p.name === building.name) ? [] : [{ building, floor: 0, room: null as Room | null, n: score([building.name, ...building.also]) }];
    return [...own, ...floors.flatMap((f, floor) => f.rooms.filter((r) => !r.guess).map((room) => ({ building, floor, room: room as Room | null, n: score([room.name, ...room.also]) + .5 })))];
  }).filter((r) => r.n < 9).sort((a, b) => a.n - b.n).map(({ building, floor, room }) => ({ building, floor, room }));
}
