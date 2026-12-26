import type { StateMsg, Ui } from "./view";
import { samePerson, shortName, toneOf } from "../shared/cast";
import { isOn } from "../shared/features";
import type { Page, PageJutsu } from "../shared/people";
import type { LedgerRecord } from "../shared/types";
import { villageName, type Band, type Village } from "../shared/village";
import { renderBingo } from "./bingo";
import { drawTie, type Scene } from "./cast";
import { nationStyle, seal } from "./crest";
import { face, phaseOf, standIns } from "./faces";
import { traitBar } from "./guide";
import { btn, esc } from "./html";

/** The People tab: everybody the character knows or has heard of, and a page for each. */

const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** Villages in the order people think of them. Everybody else comes last. */
const ORDER: Array<Village | null> = ["leaf", "sand", "mist", "cloud", "stone", "sound", "rain", "grass", "waterfall", "hotwater", "iron"];
const placeIn = (v: Village | null) => { const i = ORDER.indexOf(v); return i < 0 ? 99 : i; };
const bandFor = (p: Page): Band => ({ village: p.band, struck: /\bmissing-nin\b/i.test(p.rank) });

function sceneFor(msg: StateMsg): Scene {
  const { cast, state, band } = msg.view, made = msg.book.pages.filter((p) => !p.listed && !cast.people.some((x) => samePerson(x.name, p.name)));
  return { you: state.header!.name || "you", mine: band, phase: phaseOf(state.header!), fighting: !!state.combat, worn: cast.worn, people: cast.people, stand: standIns([...cast.people, ...made.map((p) => ({ name: p.name, about: [], unnamed: false }))]) };
}
const pic = (p: Page, s: Scene, cls = "") => face({ name: p.name, band: bandFor(p), worn: s.people.find((x) => samePerson(x.name, p.name))?.worn ?? [], stand: s.stand(p.name) }, s.phase, cls);

function card(p: Page, s: Scene): string {
  const line = p.dead ? p.rank : p.tier !== "name" && p.toYou ? cap(p.toYou.state) : p.rank;
  const words = [p.name, p.called, p.clan, p.team, p.rank, p.village ? `${villageName(p.village)} Hidden ${cap(p.village)}` : "", ...p.jutsu.map((j) => j.name)].join(" ");
  return `<li class="nlw-who${p.dead ? " away" : ""}"${nationStyle(bandFor(p))} data-search-text="${esc(` ${`${words} ${plain(words)}`.toLowerCase()}`)}" data-words><button type="button" data-act="page" data-name="${esc(p.name)}" aria-label="${esc([p.name, line].filter(Boolean).join(", "))}">${pic(p, s)}
    ${p.village ? `<span class="nlw-who__s">${seal(p.village)}</span>` : ""}${p.dead ? "<em>Dead</em>" : p.squad ? "<em>Squad</em>" : ""}<span class="nlw-who__n"><b>${esc(shortName(p.name))}</b>${line ? `<small>${esc(line)}</small>` : ""}</span></button></li>`;
}

function group(title: string, list: Page[], s: Scene, cls = "four"): string {
  return list.length ? `<section class="nlw-bk__g"><h4 class="nlw-cast__h">${title}<small>${list.length}</small></h4><ul class="nlw-cast ${cls}">${list.map((p) => card(p, s)).join("")}</ul></section>` : "";
}

function shelf(msg: StateMsg, ui: Ui, checks: string): string {
  const { pages, village } = msg.book, s = sceneFor(msg), name = shortName(s.you), days = (p: Page) => p.met?.last ?? -1;
  const homes = [...new Set(pages.map((p) => p.village))].sort((a, b) => placeIn(a) - placeIn(b)), of = homes.some((v) => (v ?? "none") === ui.village) ? ui.village : "";
  const list = pages.filter((p) => !of || (p.village ?? "none") === of), known = list.filter((p) => p.tier === "name");
  const met = list.filter((p) => p.tier === "met").sort((a, b) => Number(a.dead) - Number(b.dead) || days(b) - days(a) || (b.met?.times ?? 0) - (a.met?.times ?? 0));
  const byHome = homes.map((v) => [v, known.filter((p) => p.village === v).sort((a, b) => Number(a.dead) - Number(b.dead))] as const).sort((a, b) => Number(b[0] === village) - Number(a[0] === village));
  return `<p class="nlw-dim nlw-small nlw-hint">Everyone ${esc(name)} has met or could have heard of, as things stand now. Pages fill in as ${esc(name)} sees and learns more.</p>
    <div class="nlw-tools"><input type="search" data-filter aria-label="Find a person" placeholder="Find a name, village or jutsu" value="${esc(ui.filter)}"><select data-village aria-label="Village"><option value="">Everywhere</option>${homes.map((v) => `<option value="${v ?? "none"}"${(v ?? "none") === of ? " selected" : ""}>${v ? villageName(v) : "Elsewhere"}</option>`).join("")}</select></div>
    <p class="nlw-empty" data-none hidden>Nobody by that name yet.</p>
    ${group("With you now", list.filter((p) => p.tier === "here"), s)}${group("People you've met", met, s)}${byHome.map(([v, them]) => group(`Heard of ${v ? `in ${villageName(v)}` : "elsewhere"}`, them, s, "five")).join("")}${checks}`;
}

/* ---------- a page ---------- */

const section = (title: string, inner: string, cls = "") => (inner ? `<section class="nlw-bk__s ${cls}"><h4>${title}</h4>${inner}</section>` : "");
const HOW: Record<PageJutsu["how"], string> = { saw: "Seen", heard: "Heard of", known: "", hidden: "Not known" };
const art = (j: PageJutsu) => `<li class="${j.how}"><i class="nlw-rank${j.rank ? ` r-${j.rank}` : ""}" ${j.rank ? `aria-label="${j.rank}-rank"` : 'aria-hidden="true"'}>${j.rank ?? "術"}</i><div><b>${esc(j.name)}</b><small>${esc([j.nature, j.kind].filter(Boolean).join(" · "))}${j.beatenBy ? ` · <em>${j.beatenBy} beats it</em>` : ""}</small></div>${HOW[j.how] ? `<span class="nlw-tag">${HOW[j.how]}</span>` : ""}</li>`;

/** Where they were when the character last saw them. */
function lastSeen(p: Page): string {
  if (p.tier === "here") return p.squad ? "Here with you, in your squad" : "Here with you";
  if (p.squad) return "In your squad, but not here now";
  if (!p.met) return p.tier === "met" ? "" : "You haven't met";
  return `Last seen ${[p.met.last === null ? "" : `on Day ${p.met.last}`, p.met.place && `at ${p.met.place}`].filter(Boolean).join(", ") || "some time ago"}`;
}

function page(p: Page, msg: StateMsg, ui: Ui, checks: string): string {
  const s = sceneFor(msg), known = shortName(p.name), dice = msg.view.state.dice;
  const chip = (text: string, mark = "") => (text ? `<span>${mark}${esc(text)}</span>` : "");
  const act = s.fighting ? "" : [p.dead ? "" : p.tier === "here" ? btn("say", `Talk to ${known}`, { text: `I turn to ${p.name}.` }, "nlw-btn--main") : p.tier === "met" || (p.village === msg.book.village && !bandFor(p).struck) ? btn("say", `Find ${known}`, { text: `I go looking for ${p.name}.` }, "nlw-btn--main") : "", p.tier === "here" ? "" : btn("say", `Ask about ${known}`, { text: `I ask about ${p.name}.` })].join("");
  const bonds = [p.toYou, p.fromYou, ...p.others].filter((r): r is LedgerRecord => !!r);
  const lines = (title: string, list: string[], cls: string) => (list.length ? `<div class="nlw-foe__l ${cls}"><h5>${title}</h5><ul>${list.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></div>` : "");
  const strong = p.traits ? `<ul class="nlw-foe__t${p.exact ? " exact" : ""}">${p.traits.map((t) => traitBar(t, p.exact, dice ? msg.view.effective[t.stat] : undefined)).join("")}</ul>` : "";
  const ties = p.ties.map((t) => { const o = msg.book.pages.find((x) => x.name === t.name)!; return `<li><button type="button" data-act="page" data-name="${esc(t.name)}">${pic(o, s)}<span><b>${esc(shortName(t.name))}</b><small>${esc(cap(t.what))}</small></span></button></li>`; }).join("");
  const news = [...(p.last ? [{ day: p.last.day.match(/\d+/)?.[0] ?? null, text: [cap(p.last.state), p.last.cause].filter(Boolean).join(". ") }] : []), ...p.heard];
  const tone = toneOf(p.toYou?.state ?? "");
  return `<div class="nlw-bk__top">${btn("page.back", ui.book === "wanted" ? "‹ Bingo Book" : "‹ Databook", {})}</div>
    <article class="nlw-bk"${nationStyle(bandFor(p))}><div class="nlw-bk__hero${p.dead ? " away" : ""}">${pic(p, s, "wide")}<div><h3>${esc(p.name)}</h3>${p.called ? `<p class="nlw-bk__aka">${esc(p.called)}</p>` : ""}
      ${p.rank ? `<p class="nlw-bk__rank">${esc(p.rank)}</p>` : ""}<div class="nlw-chips">${chip(p.village ? villageName(p.village) : "", p.village ? seal(p.village) : "")}${chip(p.clan && `${p.clan} clan`)}${chip(p.team)}</div>
      <p class="nlw-bk__seen${tone === "plain" ? "" : ` ${tone}`}">${esc([lastSeen(p), p.toYou ? cap(p.toYou.state) : ""].filter(Boolean).join(" · "))}</p>${act ? `<div class="nlw-acts">${act}</div>` : ""}</div></div>
      ${p.say ? `<p class="nlw-bk__say">${esc(p.say)}.</p>` : ""}${p.secret ? `<p class="nlw-bk__say secret"><b>What hardly anyone knows</b>${esc(p.secret)}.</p>` : ""}
      ${section("Between you", bonds.length ? `<div class="nlw-ban"><ul class="nlw-ties">${bonds.map((r) => drawTie(r, s)).join("")}</ul></div>` : "", "bare")}
      ${section("Jutsu", p.jutsu.length || p.more ? `${p.jutsu.length ? `<ul class="nlw-bk__j">${p.jutsu.map(art).join("")}</ul>` : ""}${p.more ? `<p class="nlw-foe__n">${p.jutsu.length ? "There's more you haven't seen yet." : "You haven't seen what they can do yet."}</p>` : ""}` : "")}
      ${section("Strengths", strong)}${p.habits.length || p.weak.length ? `<section class="nlw-bk__s nlw-foe__c">${lines("How they fight", p.habits, "h")}${lines("Weak spots", p.weak, "w")}</section>` : ""}
      ${section("People", ties ? `<ul class="nlw-bk__p">${ties}</ul>` : "")}
      ${section("What you've heard", news.length ? `<ul class="nlw-bk__n">${news.map((n) => `<li><b>${n.day === null ? "Before" : `Day ${n.day}`}</b><span>${esc(n.text)}</span></li>`).join("")}</ul>` : "")}
      ${section("Small things", p.small.length || p.shy ? `${p.small.length ? `<dl>${p.small.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}${p.shy ? `<p class="nlw-foe__n">${p.small.length ? "Spend more time together to learn the rest." : "Spend time together and you'll learn what they like."}</p>` : ""}` : "")}
      ${section("Still to come in the books", p.later.length ? `<ul class="nlw-bk__n later">${p.later.map((n) => `<li><b>${esc(n.arc)}</b><span>${esc(n.text)}</span></li>`).join("")}</ul>` : "", "spoil")}</article>${checks}`;
}

/** `checks` are the boxes that show more than the character knows. */
export function renderBook(msg: StateMsg, ui: Ui, checks: string): string {
  const open = ui.person ? pageOf(msg, ui.person) : null;
  if (open) return page(open, msg, ui, checks);
  const seg = (id: Ui["book"], label: string) => `<button type="button" class="nlw-seg" data-act="book" data-book="${id}" aria-pressed="${ui.book === id}">${label}</button>`;
  return `${isOn(msg.settings, "people") && isOn(msg.settings, "bingo") ? `<div class="nlw-segs">${seg("people", "Databook")}${seg("wanted", "Bingo Book")}</div>` : ""}${ui.book === "wanted" ? renderBingo(msg, ui, sceneFor(msg), checks) : shelf(msg, ui, checks)}`;
}
export const pageOf = (msg: StateMsg, name: string): Page | null => msg.book.pages.find((p) => p.name === name) ?? msg.book.pages.find((p) => samePerson(p.name, name)) ?? null;
