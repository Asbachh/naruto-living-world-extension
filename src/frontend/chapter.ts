import type { StateMsg, Ui } from "./view";
import { shortName } from "../shared/cast";
import type { Chapter, Row } from "../shared/scenes";
import { btn, esc } from "./html";

/** The scenes of the chapter the story is in, as far as they have been played. */

const item = (cls: string, when: string, title: string, tag: string, small: string, text: string) =>
  `<li class="nlw-ev k-${cls}"><span class="nlw-ev__d">${when}</span><div>${title ? `<b>${esc(title)}</b>` : ""}${tag ? `<span class="nlw-tag">${tag}</span>` : ""}${small ? `<p class="nlw-small nlw-dim">${esc(small)}</p>` : ""}${text ? `<p>${esc(text)}</p>` : ""}</div></li>`;
function row(x: Row, me: string, yours: boolean): string {
  const when = x.day === null ? "Over" : `Day ${x.day}`;
  switch (x.kind) {
    case "played": return item("lived", when, x.name, "", x.place, x.note);
    case "gone": return item("lived", when, x.name || "A scene", "Never happened", x.place, x.note);
    case "away": return item("lived", when, x.name, "Elsewhere", x.place, x.note || `It's over, and ${me} wasn't there.`);
    case "passed": return item("lived", "Over", x.name, "", x.place, "Went by without a word about it.");
    case "now": return item("now", "Now", x.name, "", x.place, yours ? "This scene isn't over yet." : "This scene is going on.");
    case "ahead": return item("soon", "Later", x.name, "", x.place, "");
  }
}
/** Scenes without a name that are still to come share a line. */
function list(rows: Row[], me: string, yours: boolean): string {
  const blank = rows.filter((x) => x.kind === "ahead" && !x.name).length;
  return `<ol class="nlw-evs">${rows.filter((x) => x.kind !== "ahead" || x.name).map((x) => row(x, me, yours)).join("")}${blank ? item("soon", "Later", "", "", "", `${blank} more ${blank === 1 ? "scene" : "scenes"} in this chapter.`) : ""}</ol>`;
}
const lived = (c: Chapter) => `<li><b>Chapter ${esc(c.label)}: ${esc(c.title)}</b><ul>${c.rows.map((x) => `<li${x.kind === "gone" ? ` class="gone"` : ""}><b>${esc(x.name)}</b>${x.note ? ` ${esc(x.note)}` : ""}</li>`).join("")}</ul></li>`;

/** Title, number played and the inside of the section. Null when there is nothing to show. */
export function chapterPart(msg: StateMsg, ui: Ui): { title: string; note: string; inner: string } | null {
  const now = msg.chapters?.now, before = msg.chapters?.before ?? [], me = shortName(msg.view.state.header!.name) || "your character";
  if (!now && !before.length) return null;
  const album = before.length ? `<details class="nlw-checks nlw-done"${ui.open.album ? " open" : ""} data-fold="album"><summary>${before.length} ${before.length === 1 ? "chapter" : "chapters"} before this</summary><ol class="nlw-album">${before.map(lived).join("")}</ol></details>` : "";
  if (!now) return { title: "Chapters you've been in", note: String(before.length), inner: album };
  const done = now.rows.filter((x) => x.kind !== "now" && x.kind !== "ahead").length;
  const hint = now.off ? "Your story has left the original here, so this chapter's scenes won't come."
    : now.over ? "That was the whole chapter. The next one begins as the story goes on."
    : now.yours ? "A scene is named once you've played it. What you do can change how it goes."
    : `${me} isn't part of this chapter so far. Its scenes happen without them.`;
  const fresh = ui.seal?.name === "chapter" && ui.seal.slip === now.chapter && !!now.doors;
  const ask = (door: string) => btn("say", "Try this", { text: `I look for a way in: ${door}.` });
  const doors = now.over || now.off ? "" : now.doors === null
    ? `<ul class="nlw-slips"><li class="nlw-slip shut"><i aria-hidden="true">封</i><div><small>Where you could step in</small><p>Ways into this chapter's scenes. They give away some of what's coming.</p></div><button type="button" class="nlw-btn" data-act="doors" data-chapter="${now.chapter}" aria-label="Break the seal: where you could step in">Break the seal</button></li></ul>`
    : `<div class="nlw-doors${fresh ? " fresh" : ""}"${fresh ? ' tabindex="-1"' : ""}><h4 class="nlw-cast__h">Where you could step in</h4><ul>${now.doors.map((d) => `<li><span>${esc(d.charAt(0).toUpperCase() + d.slice(1))}</span>${ask(d)}</li>`).join("")}</ul></div>`;
  return { title: `Chapter ${now.label}${now.title ? `: ${now.title}` : ""}`, note: now.off ? "" : now.over ? "Over" : `${done} of ${now.rows.length}`, inner: `<p class="nlw-dim nlw-small nlw-hint">${esc(hint)}</p>${now.rows.length ? list(now.rows, me, now.yours) : ""}${doors}${album}` };
}
