import type { StateMsg, Ui } from "./view";
import type { Wanted } from "../shared/bingo";
import { shortName } from "../shared/cast";
import { isOn } from "../shared/features";
import { villageName } from "../shared/village";
import type { Scene } from "./cast";
import { nationStyle, seal } from "./crest";
import { face } from "./faces";
import { btn, esc } from "./html";

/** The Bingo Book: a black booklet with a portrait to each page, and a brushed cross over whoever is out of it. */

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const bandFor = (w: Wanted) => ({ village: w.village, struck: w.struck });
/** Two strokes of a dry brush. */
const CROSS = `<svg class="nlw-bb__x" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M7 5C31 29 63 60 95 91L90 97C62 72 29 39 3 12Z"/><path d="M92 4C70 31 38 64 8 96L4 89C31 61 62 28 86 2Z"/><path d="M12 14C38 39 60 62 84 88" fill="none" stroke="#2b2019" stroke-width="1.2"/></svg>`;
const money = (w: Wanted) => (w.price ? `${w.price} ryō` : "");
const NO_PRICE = "No price named";

function lineOf(w: Wanted): string {
  return cap(w.shelf === "off" ? w.end || "Crossed out" : w.crimes);
}

function details(w: Wanted, msg: StateMsg): string {
  const known = shortName(w.name), { reader, outlaw } = msg.bingo, row = (k: string, v: string) => (v ? `<dt>${k}</dt><dd>${esc(v)}</dd>` : "");
  const acts = msg.view.state.combat || w.you ? "" : [
    w.claim ? btn("say", "Claim the bounty", { text: `I take ${w.name}'s body to a bounty office and ${w.price ? `ask for the ${w.price} ryō` : "ask what they pay for it"}.` }, "nlw-btn--main") : "",
    w.met && !w.here && w.shelf !== "off" && w.shelf !== "market" && !outlaw ? btn("say", "Report a sighting", { text: `I report where I last saw ${w.name}${w.met.place ? `: ${w.met.place}` : ""}${w.met.last === null ? "" : `, on Day ${w.met.last}`}.` }, "nlw-btn--main") : "",
    w.shelf === "off" ? "" : btn("say", "Ask around", { text: `I ask around about ${w.name}.` }),
    w.page && isOn(msg.settings, "people") ? btn("page", `${known}'s page`, { name: w.name }) : "",
  ].join("");
  return `<div class="nlw-bb__d"><dl>${row("Wanted by", w.by)}${row("Wanted for", w.shelf === "off" ? cap(w.crimes) : "")}${row("Class", w.rank ? `${w.rank}-rank` : w.shelf === "market" ? "" : "None given")}
    ${row("If you meet them", w.advice)}${row("Seen with", w.company)}${row("Known for", w.jutsu.join(", "))}${row("You met", w.here ? "Here, now" : w.met ? [w.met.last === null ? "" : `Day ${w.met.last}`, w.met.place].filter(Boolean).join(", ") || "Some time ago" : "")}${row("Source", w.note)}</dl>
    ${w.secret ? `<p class="nlw-bb__s"><b>What the book doesn't say</b>${esc(w.secret)}.</p>` : ""}${w.claim || (reader === "office" && w.shelf === "market") ? `<p class="nlw-foe__n">A bounty office pays for a body it can verify, and the dead have friends.</p>` : ""}${acts ? `<div class="nlw-acts">${acts}</div>` : ""}</div>`;
}

function poster(w: Wanted, msg: StateMsg, ui: Ui, s: Scene): string {
  const open = w.you || ui.poster === w.name, off = w.shelf === "off", home = w.village ? villageName(w.village) : "", line = lineOf(w);
  const words = [w.name, home, w.village && `Hidden ${cap(w.village)}`, w.rank && `${w.rank}-rank`, w.crimes, w.by, w.company, w.end, ...w.jutsu].filter(Boolean).join(" ");
  const portrait = face({ name: w.name, band: w.you ? s.mine : bandFor(w), worn: [], stand: w.you ? null : s.stand(w.name) }, s.phase);
  const inside = `<span class="nlw-bb__p">${portrait}${off ? CROSS : ""}</span><span class="nlw-bb__t"><b>${esc(w.name)}</b><small>${w.village ? seal(w.village) : ""}${esc(home || "No village")}</small>
    ${line ? `<span class="nlw-bb__w">${esc(line)}.</span>` : ""}<span class="nlw-bb__m${w.price ? "" : " none"}">${esc(money(w) || NO_PRICE)}</span></span>${w.rank ? `<i class="nlw-rank r-${w.rank}" title="${w.rank}-rank">${w.rank}</i>` : ""}${w.hidden ? `<em class="nlw-tag">Not known</em>` : w.here ? `<em class="nlw-tag here">Here now</em>` : ""}`;
  return `<li class="nlw-bb__e${open ? " open" : ""}${off ? " off" : ""}${w.hidden ? " hidden" : ""}"${nationStyle(bandFor(w))} data-search-text="${esc(` ${`${words} ${plain(words)}`.toLowerCase()}`)}" data-words>${w.you ? `<div class="nlw-bb__h">${inside}</div>` : `<button type="button" class="nlw-bb__h" data-act="poster" data-name="${esc(w.name)}" aria-expanded="${open}">${inside}</button>`}${open ? details(w, msg) : ""}</li>`;
}

export function renderBingo(msg: StateMsg, ui: Ui, s: Scene, checks: string): string {
  const { reader, home, outlaw, you, unlisted, list } = msg.bingo, name = shortName(s.you), town = home ? villageName(home) : "";
  const group = (title: string, shelf: Wanted["shelf"], note = "") => {
    const those = list.filter((w) => w.shelf === shelf);
    return those.length ? `<section class="nlw-bk__g"><h4>${title}<small>${those.length}</small></h4>${note ? `<p class="nlw-bb__n">${note}</p>` : ""}<ul class="nlw-bb__l">${those.map((w) => poster(w, msg, ui, s)).join("")}</ul></section>` : "";
  };
  const hint = reader === "office" ? "What lies on the counter of a bounty office: every village's list, and prices on people no village would call criminals."
    : reader === "book" ? `${town ? `${town}'s book` : "The book"}, as ${esc(name)} would have it by now.`
    : `The posters on any notice board. ${town ? `${town} gives` : "Villages give"} the whole book to chūnin and above.`;
  const own = you ? `<section class="nlw-bk__g"><h4>${you.shelf === "off" ? `${esc(name)}'s old page` : `${esc(name)}'s page`}</h4><ul class="nlw-bb__l one">${poster(you, msg, ui, s)}</ul></section>`
    : outlaw ? `<p class="nlw-bb__free"><b>${esc(name)} isn't in it yet.</b> ${unlisted ? `${esc(cap(unlisted))}.` : msg.settings.inject ? "The AI has been asked to say on the ledger when that changes." : "When the ledger gives a price, the page appears here."}</p>` : "";
  return `<p class="nlw-dim nlw-small nlw-hint">${hint}</p>${list.length ? `<div class="nlw-tools"><input type="search" data-filter aria-label="Find someone in the Bingo Book" placeholder="Find a name, village or crime" value="${esc(ui.filter)}"></div><p class="nlw-empty" data-none hidden>Nobody like that is in it.</p>` : ""}
    <div class="nlw-bb">${own}${group("Wanted", "wanted")}${group("Priced by the black market", "market", "No village is after them. Somebody would still pay.")}${group("In other villages' books", "elsewhere")}${group("Crossed out", "off")}${list.length || own ? "" : `<p class="nlw-bb__free">${/NS-HIST/.test(msg.view.state.header!.token) ? "Nobody has left a list from this age. Whoever your story puts a price on will be here." : "Nobody is in it that you could know of."}</p>`}</div>${checks}`;
}
