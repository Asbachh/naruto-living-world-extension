import type { CatalogEntry } from "./catalog";
import type { TrackerView } from "./engine";
import type { ManualEdit, SaveMeta, Settings } from "./types";

export type FrontendToBackend =
  | { type: "nlw:get"; chatId: string; turn?: number }
  | { type: "nlw:settings"; chatId: string | null; patch: Partial<Settings> }
  /** Edits made by hand, applied after the latest message. */
  | { type: "nlw:edit"; chatId: string; lines: string[] }
  | { type: "nlw:undo"; chatId: string; id: string }
  | { type: "nlw:save"; chatId: string; label: string; turn?: number }
  | { type: "nlw:save.import"; chatId: string; text: string }
  | { type: "nlw:save.open"; id: string; use: "resume" | "copy" }
  | { type: "nlw:save.delete"; chatId: string; id: string }
  | { type: "nlw:search"; query: string };

export type BackendToFrontend =
  | {
      type: "nlw:state"; chatId: string; turn: number; totalTurns: number; view: TrackerView;
      settings: Settings; edits: ManualEdit[]; unused: string[]; saves: SaveMeta[];
    }
  | { type: "nlw:changed"; chatId: string }
  | { type: "nlw:save.text"; id: string; use: "resume" | "copy"; text: string }
  | { type: "nlw:found"; query: string; results: CatalogEntry[] }
  | { type: "nlw:notice"; message: string }
  | { type: "nlw:error"; message: string };
