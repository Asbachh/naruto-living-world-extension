import type { StateMsg, Ui } from "./view";
import { shortName } from "../shared/cast";
import type { Heard, PlayedScene } from "../shared/world";
import { btn, esc } from "./html";

/** The manga's scenes: the played ones under their quest in World events, the rest of the chapter under Coming up. */

function list(scenes: PlayedScene[]): string {
  return `<ul class="nlw-played">${scenes.map((x, i) => `${x.chapter === scenes[i - 1]?.chapter ? "" : `<li class="ch">Chapter ${esc(x.chapter)}</li>`}<li${x.gone ? ` class="gone"` : ""}><b>${esc(x.name)}</b>${x.gone ? `<span class="nlw-tag">Never happened</span> ` : ""}${esc(x.note)}</li>`).join("")}</ul>`;
}
/** While a quest is under way, its newest chapter is in sight, and after that its last scene if nothing else says how it ended. The rest is folded. */
export function playedScenes(x: Heard, ui: Ui): string {
  const all = x.scenes ?? [], id = `played:${x.code}`, fresh = x.kind === "now" ? all.filter((s) => s.chapter === all.at(-1)!.chapter) : x.text ? [] : all.slice(-1), rest = all.slice(0, all.length - fresh.length);
  return (rest.length ? `<details class="nlw-checks nlw-done" data-fold="${esc(id)}"${ui.open[id] ? " open" : ""}><summary>${rest.length}${fresh.length ? " earlier" : ""} ${rest.length === 1 ? "scene" : "scenes"}</summary>${list(rest)}</details>` : "") + (fresh.length ? list(fresh) : "");
}

const row = (cls: string, when: string, title: string, text: string, more = "") => `<li class="nlw-ev k-${cls}"><span class="nlw-ev__d">${when}</span><div>${title ? `<b>${esc(title)}</b>` : ""}${text ? `<p>${esc(text)}</p>` : ""}${more}</div></li>`;
/** The first lines of Coming up, and the ways into the chapter once the player has asked for them. */
export function chapterAhead(msg: StateMsg, ui: Ui): { rows: string; doors: string } {
  const c = msg.chapter, me = shortName(msg.view.state.header!.name) || "Your character";
  if (!c) return { rows: "", doors: "" };
  if (c.over) return { rows: row("now", "Now", "", `Chapter ${c.label} is over. The next one begins as the story goes on.`), doors: "" };
  const [on = "", ...later] = c.names, fresh = ui.seal?.name === "chapter" && ui.seal.slip === c.chapter && !!c.doors;
  const now = row("now", "Now", on, `Chapter ${c.label}, scene ${c.scene} of ${c.of}.${c.yours ? "" : ` ${me} isn't part of it so far.`}`, c.doors ? "" : btn("doors", "Ways to step in (spoilers)", { chapter: String(c.chapter) }));
  const ways = c.doors?.map((d) => `<li><span>${esc(d.charAt(0).toUpperCase() + d.slice(1))}</span>${btn("say", "Try this", { text: `I look for a way in: ${d}.` })}</li>`).join("");
  return { rows: now + later.map((x) => row("soon", "Later", x, "")).join(""), doors: ways ? `<details class="nlw-checks nlw-doors${fresh ? " fresh" : ""}"${fresh ? ' tabindex="-1"' : ""} data-fold="doors"${ui.open.doors ?? !msg.settings.spoilers ? " open" : ""}><summary>Ways to step in</summary><ul>${ways}</ul></details>` : "" };
}
