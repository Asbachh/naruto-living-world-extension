import { FOLDER, nameOf } from "../shared/portraits";
import { PORTRAITS } from "./portraits";

/**
 * All portraits by name: those built in, and over them the ones in the repository's portraits folder. A built-in one is the
 * picture itself; one from the folder is its path until something wants to show it. Then Lumiverse serves the file, or,
 * where it can't, the backend sends it.
 */
interface Host { url?: (path: string) => string; ask: (path: string) => void }
let host: Host = { ask() {} };
let files: string[] = [];
let all: Record<string, string> = PORTRAITS;
/** Pictures from the backend. Null is one still on its way. */
const sent = new Map<string, string | null>();
/** Files that Lumiverse couldn't serve. */
const refused = new Set<string>();
/** Files nobody could give us, such as one that has since been deleted. */
const lost = new Set<string>();

export const portraits = () => all;
const arrange = () => { all = { ...PORTRAITS, ...Object.fromEntries(files.filter((f) => !lost.has(f)).map((f) => [nameOf(f), f])) }; };
export function openShelf(to: Host): void {
  [host, files] = [to, []];
  for (const x of [sent, refused, lost]) x.clear();
  arrange();
}
/** Returns whether anything changed. */
export function fillShelf(list: string[]): boolean {
  if (JSON.stringify(list) === JSON.stringify(files)) return false;
  files = list;
  for (const x of [sent, refused, lost]) x.clear();
  arrange();
  return true;
}
/** What an <img> can show, or null while it is on its way. */
export function address(picture: string): string | null {
  if (!picture.startsWith(`${FOLDER}/`)) return picture;
  if (sent.has(picture)) return sent.get(picture)!;
  if (host.url && !refused.has(picture)) try { return host.url(picture); } catch { refused.add(picture); }
  sent.set(picture, null);
  host.ask(picture);
  return null;
}
/** The picture didn't load. Returns whether to try it another way. */
export function refuse(picture: string): boolean {
  if (!files.includes(picture) || lost.has(picture)) return false;
  if (sent.get(picture)) receive(picture, null);
  else if (!sent.has(picture)) refused.add(picture);
  return true;
}
export function receive(picture: string, data: string | null): void {
  if (data) return void sent.set(picture, data);
  sent.delete(picture);
  lost.add(picture);
  arrange();
}
export const shelfNote = () => {
  const n = files.length, bad = [...lost].map((p) => p.slice(FOLDER.length + 1));
  return `${n ? `${n} picture${n === 1 ? "" : "s"}` : "No pictures"} in the portraits folder.${bad.length ? ` Couldn't show ${bad.slice(0, 5).join(", ")}${bad.length > 5 ? ` and ${bad.length - 5} more` : ""}.` : ""}`;
};
