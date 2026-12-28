/** The parts a player can turn off. Whatever is off also stops asking anything of the AI; nothing it kept is deleted. */
export interface Part { /** Where in the window it is. */ at: string; name: string; about: string; /** A part it can't do without. */ needs?: "map" | "people" }

const PARTS = {
  people: { at: "People", name: "Databook", about: "Pages on everyone you've met or heard of." },
  fate: { at: "People", name: "What's in store", about: "On each person's page: what your story still has waiting for them, sealed until you want to know. The AI is told where the people around you are headed.", needs: "people" },
  bingo: { at: "People", name: "Bingo Book", about: "Who is wanted, and for how much. If you're on the run, the AI is asked to keep your own price up to date." },
  map: { at: "Map", name: "Map tab", about: "The world, the five great villages and where you've been." },
  ages: { at: "Map", name: "Map that follows the story", about: "Places are built, renamed or destroyed when that happens in your story. Off, the map never changes.", needs: "map" },
  rooms: { at: "Map", name: "Inside buildings", about: "Floor plans of buildings. The AI is told the rooms of the one you're in.", needs: "map" },
  guide: { at: "Status", name: "Fight guide", about: "What to try in a fight, and what you know about your opponents." },
  changes: { at: "Status", name: "This reply", about: "What the last reply changed." },
  power: { at: "Status", name: "Power", about: "Pictures and rules for your eyes, tailed beast, gates and other forms." },
  recovery: { at: "Status", name: "Recovery", about: "What rest, sleep and care would give back." },
  cast: { at: "Status", name: "Squad and nearby", about: "Who is with you and how things stand between you." },
  seals: { at: "Status", name: "Condition seals", about: "The small seals under your HP and chakra, on every tab." },
  maker: { at: "Jutsu", name: "Your own powers", about: "Make your own jutsu and powers, and change how yours look. Off, the AI isn't told about them." },
  road: { at: "World", name: "What you changed", about: "How your story has left the original, and what's on its way because of it. The AI is reminded when it's due." },
  scenes: { at: "World", name: "Manga scenes", about: "The scenes you've played, under World events, and how far the chapter is, under Coming up. The AI is told which scene is on, and gets the chapter's page if the bot didn't load it." },
  ahead: { at: "World", name: "Coming up", about: "Hints at what the original story has in store." },
  news: { at: "World", name: "World events", about: "News that has reached you, and who leads the villages." },
  missions: { at: "World", name: "Missions", about: "Your missions, with client, place, pay and due day. The AI is asked for any details that are missing." },
  contracts: { at: "World", name: "Summoning contracts", about: "Who answers your call, and what it costs." },
  pages: { at: "The AI's lore", name: "Smart pages", about: "People's pages stop at the arc you're in, those of people who have left aren't sent, and a broken header no longer costs the AI its story pages. Saves tokens, and later arcs don't leak in." },
} satisfies Record<string, Part>;

export type Feature = keyof typeof PARTS;
export type Switches = Record<Feature, boolean>;
export const FEATURES = (Object.entries(PARTS) as Array<[Feature, Part]>).map(([id, part]) => ({ id, ...part }));
export const ALL_ON = Object.fromEntries(FEATURES.map((f) => [f.id, true])) as Switches;
/** On, and so is what it needs. */
export const isOn = (s: Switches, id: Feature): boolean => { const { needs }: Part = PARTS[id]; return s[id] && (!needs || s[needs]); };
