import type { Atlas } from "./atlas";
import type { BingoBook } from "./bingo";
import type { CatalogEntry } from "./catalog";
import type { Craft } from "./crafts";
import type { TrackerView } from "./engine";
import type { Looks, PowerLook } from "./looks";
import type { Fates } from "./fates";
import type { Databook } from "./people";
import type { ChapterNow } from "./scenes";
import type { Known } from "./world";
import type { ManualEdit, SaveMeta, Settings } from "./types";

/** Whether Smart pages can work here, and what it did for the last prompt. */
export interface PagesNote { ready: "yes" | "permission" | "update"; last: { /** Characters left out. */ spared: number; /** Pages a broken header had lost. */ back: number } | null }

export type FrontendToBackend =
  | { type: "nlw:get"; chatId: string; turn?: number }
  | { type: "nlw:settings"; chatId: string | null; patch: Partial<Settings> }
  /** Edits made by hand, applied after the latest message. */
  | { type: "nlw:edit"; chatId: string; lines: string[] }
  | { type: "nlw:undo"; chatId: string; id: string }
  /** How a power of the character on screen is drawn. Null goes back to automatic. */
  | { type: "nlw:look"; chatId: string; key: string; look: PowerLook | null; turn?: number }
  /** A power the player made. Without an id it is new; null deletes it. */
  | { type: "nlw:craft"; chatId: string; id?: string; craft: Omit<Craft, "id"> | null; turn?: number }
  /** Break the nth seal on somebody's page. */
  | { type: "nlw:seal"; chatId: string; name: string; slip: number; turn?: number }
  /** Break the seal on where the player could step into the chapter. */
  | { type: "nlw:doors"; chatId: string; turn?: number }
  | { type: "nlw:save"; chatId: string; label: string; turn?: number }
  | { type: "nlw:save.import"; chatId: string; text: string }
  | { type: "nlw:save.open"; id: string; use: "resume" | "copy" }
  | { type: "nlw:save.delete"; chatId: string; id: string }
  | { type: "nlw:search"; query: string }
  /** What is in the portraits folder, and one picture from it, for a Lumiverse that can't serve the file. */
  | { type: "nlw:portraits" }
  | { type: "nlw:portrait"; path: string };

export type BackendToFrontend =
  | {
      type: "nlw:state"; chatId: string; turn: number; totalTurns: number;
      /** Built from what the player's character knows. What it leaves out never reaches the window. */
      view: TrackerView;
      known: Known;
      /** What stands where by now, as far as they can know. */
      atlas: Atlas;
      /** A page for everyone they have met or could have heard of. */
      book: Databook;
      /** What the story has in store for each of them, sealed unless the player asked. */
      fates: Fates;
      /** How far the story is in its manga chapter. Null off the books' road, or if the player turned it off. */
      chapter: ChapterNow | null;
      /** Who is wanted, as far as they could read it. */
      bingo: BingoBook;
      /** Null if the player turned it off. */
      pages: PagesNote | null;
      settings: Settings; edits: ManualEdit[]; unused: string[]; saves: SaveMeta[];
      /** Designs saved for the character in `view`. */
      looks: Looks;
      /** Powers the player made for them. */
      crafts: Craft[];
    }
  | { type: "nlw:changed"; chatId: string }
  | { type: "nlw:save.text"; id: string; use: "resume" | "copy"; text: string }
  | { type: "nlw:found"; query: string; results: CatalogEntry[] }
  | { type: "nlw:portraits"; files: string[] }
  | { type: "nlw:portrait"; path: string; data: string | null }
  | { type: "nlw:notice"; message: string }
  | { type: "nlw:error"; message: string };
