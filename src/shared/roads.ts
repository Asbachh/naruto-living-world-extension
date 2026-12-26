import data from "../data/roads.json";

/**
 * How a change travels past the arc it was made in. Every arc stands on a few
 * facts; take one away and the events on it can't come as the books have them.
 * The facts and the roads come from the card's own pages (scripts/build-roads.py).
 */
export interface Fact { name: string; codes: string[]; /** What is true if it isn't. */ instead: string }
const ARCS = new Map(Object.entries(data.arcs as unknown as Record<string, { question: string[]; facts: Array<[string, string[], string]> }>)
  .map(([arc, a]) => [arc, { question: a.question, facts: a.facts.map(([name, codes, instead]): Fact => ({ name, codes, instead })) }]));
export const factsOf = (arc: string): Fact[] => ARCS.get(arc)?.facts ?? [];
/** The facts without which nobody can ask what the arc is about. */
export const questionOf = (arc: string): string[] => ARCS.get(arc)?.question ?? [];

export interface Road { name: string; gone: string[]; doubt: string[]; /** Event code → how it goes now. */ bends: Map<string, string> }
export const ROADS = new Map(Object.entries(data.roads as unknown as Record<string, [string, string[], string[], Array<[string, string]>]>)
  .map(([code, [name, gone, doubt, bends]]): [string, Road] => [code, { name: name.replace(/^WHAT IF: /, ""), gone, doubt, bends: new Map(bends) }]));

/** Event code → the facts it stands on. */
export const UNDER = new Map<string, string[]>();
for (const { facts } of ARCS.values()) for (const f of facts) for (const c of f.codes) UNDER.set(c, [...(UNDER.get(c) ?? []), f.name]);

/**
 * The event that makes a fact true. When play changes that event without a
 * written branch, nobody has said whether the fact still holds, so it is in
 * doubt until play decides. Facts that no single event makes aren't here.
 */
const MADE = `
7101101|NARUTO HAS THE SHADOW CLONES
7101104|TEAM 7 IS ONE TEAM
7102103|SASUKE CARRIES THE MARK
7102109|NARUTO CAN CALL THE TOADS
7103101|SASUKE RUNS AFTER GAARA
7103102|HIRUZEN IS ALONE WITH OROCHIMARU
7103105|NARUTO REACHES GAARA
7103107|THE THIRD DIES;THE CHAIR IS EMPTY;OROCHIMARU LIVES, WITH DEAD ARMS
7103108|THE SAND IS A FRIEND;GAARA IS KAZEKAGE AND HOLDS THE ONE-TAIL
7104101|ITACHI COMES TO THE LEAF;SASUKE CHASES HIS BROTHER
7104102|SASUKE WANTS TO LEAVE
7104103|NARUTO LEARNS THE RASENGAN HERE
7104106|TSUNADE SAYS NO TO THE DEAD
7104107|OROCHIMARU NEEDS A BODY NOW
7104108|TSUNADE IS THE FIFTH;SAKURA IS TSUNADE'S PUPIL
7105110|SASUKE IS WITH OROCHIMARU;NARUTO WENT AWAY WITH JIRAIYA
7207108|SASORI TELLS SAKURA ABOUT THE BRIDGE
7207109|DEIDARA IS STILL IN IT
7209101|NARUTO FINDS HIS WIND
7209102|HIDAN AND KAKUZU HUNT TOGETHER
7209103|ASUMA MEETS HIDAN FIRST
7209105|KAKASHI GOES WITH THEM
7210102|SASUKE HUNTS ITACHI
7210108|JIRAIYA GOES ALONE
7211108|JIRAIYA DIES IN THE RAIN
7212101|THE BROTHERS MEET ALONE
7212105|ITACHI DIES AT SASUKE'S FEET
7212106|THE MASKED MAN TELLS IT FIRST;THE MASKED MAN CALLS HIMSELF MADARA
7212107|TAKA GOES AFTER KILLER B;SASUKE HUNTS THE LEAF'S LEADERS
7213102|NARUTO LEARNS THE TOADS' WAY
7213103|PAIN COMES FOR NARUTO
7213107|HINATA FALLS
7213110|DANZŌ WEARS THE HAT;KONAN GUARDS NAGATO'S BODY
7214102|NARUTO BEGS FOR SASUKE
7214106|WAR IS DECLARED;GAARA LEADS THE ALLIANCE
7215101|NARUTO AND KILLER B ARE KEPT IN THE DARK;KABUTO HAS AN ARMY OF THE DEAD
7215105|KISAME GETS HIS REPORT OUT
7217101|MADARA IS CALLED BACK
7217103|ITACHI AND SASUKE MEET AGAIN
7217107|THE HOKAGE ARE RAISED
7217108|SASUKE COMES TO HELP
7217110|OBITO TAKES THE TEN-TAILS IN
7218105|NARUTO AND SASUKE BOTH FALL
7218106|OBITO IS ON THEIR SIDE
7218110|THE DREAM IS CAST
7219101|KAGUYA COMES THROUGH MADARA
7219106|SASUKE WANTS A REVOLUTION
7219110|NARUTO LIVES TO WEAR THE HAT
`;
export const MAKES = new Map(MADE.trim().split("\n").map((l): [string, string[]] => { const [code, facts] = l.split("|"); return [code!, facts!.split(";")]; }));
