import { capacityOf, type CondKind, type Condition } from "../shared/conditions";
import { renderBook } from "./book";
import { bodyPanel, FIGURE } from "./body";
import type { Clash } from "./clash";
import { renderCast } from "./cast";
import { chapterAhead, playedScenes } from "./chapter";
import { crest, nationStyle } from "./crest";
import { bars } from "./fight";
import { renderContracts } from "./summons";
import { lookKey, type LookEdit } from "./lookform";
import { craftKey, renderMade, type CraftEdit } from "./maker";
import { renderPowers, renderTech } from "./powers";
import { shelfNote } from "./shelf";
import { renderGuide } from "./guide";
import { btn, esc, wait } from "./html";
import type { Bearer } from "../shared/crafts";
import { FEATURES, isOn, type Feature } from "../shared/features";
import { splitLedger } from "../shared/records";
import { renderMap, type MapInfo, type MapUi } from "./map";
import { castText, sealsMissing } from "../shared/clash";
import type { JutsuView } from "../shared/engine";
import type { CatalogEntry } from "../shared/catalog";
import type { BackendToFrontend } from "../shared/protocol";
import { shortName } from "../shared/cast";
import type { RippleView } from "../shared/ripples";
import type { Glimpse, Heard } from "../shared/world";
import { CAP } from "../shared/rules";
import { RANKS, STAGES, STATS, STYLE_RANKS, type Combatant, type CombatPanel, type Header, type LedgerRecord, type RecordKind, type Region, type SaveMeta, type Settings, type TrackerState } from "../shared/types";

export type StateMsg = Extract<BackendToFrontend, { type: "nlw:state" }>;
export const TABS = ["status", "sheet", "jutsu", "people", "map", "world", "saves"] as const;
export type Tab = (typeof TABS)[number];
/** The tabs with something on them, going by what the player has turned off. */
export const tabsOn = (s: Settings): Tab[] => TABS.filter((t) => (t === "people" ? isOn(s, "people") || isOn(s, "bingo") : t !== "map" || isOn(s, "map")));

export const SIZES = ["small", "medium", "large"] as const;
export type Size = (typeof SIZES)[number];
export const SORTS = ["Rank", "Name", "Cost", "Casts left"] as const;

export interface Ui {
  tab: Tab;
  shelf: "learned" | "stored" | "made";
  filter: string;
  sort: (typeof SORTS)[number];
  /** Only jutsu that can be cast right now. */
  ready: boolean;
  /** Folding sections and cards the player has opened or closed, by id. */
  open: Record<string, boolean>;
  size: Size;
  /** Body part whose wounds show beside the figure. */
  part: Region | null;
  /** The person whose banner is open. Undefined until one is picked, null once it is closed. */
  who?: string | null;
  /** The databook page that is open, by name, and the village the list is narrowed to. */
  person: string | null;
  /** Which of the two books is out, and whose entry in the Bingo Book is open. */
  book: "people" | "wanted";
  poster: string | null;
  /** The seal just broken, until its slip has opened. "chapter" and its number for the ways into a chapter. */
  seal?: { name: string; slip: number } | null;
  village: string;
  /** The edit just accepted, for the Undo on its notice. */
  undo: string | null;
  /** Open form: "vitals", "stats", "import", "jutsu:new", "jutsu:<key>", "craft:new", "craft:<id>" or "look:<power>". */
  editing: string | null;
  /** The design in an open "look:" form. */
  look: LookEdit | null;
  /** The power being made in an open "craft:" form. */
  craft: CraftEdit | null;
  /** The enemy technique picked under "Compare techniques". Null follows the combat panel. */
  clash: Clash | null;
  notice: string;
  /** Save waiting for a second click before it is deleted. */
  confirming: string | null;
  map: MapUi;
}
/** Leaves whatever the player has turned off. */
export const leaveOff = (ui: Ui, s: Settings): Pick<Ui, "tab" | "book" | "person" | "shelf"> => ({
  tab: tabsOn(s).includes(ui.tab) ? ui.tab : "status", book: !isOn(s, "bingo") ? "people" : !isOn(s, "people") ? "wanted" : ui.book,
  person: isOn(s, "people") ? ui.person : null, shelf: ui.shelf === "made" && !isOn(s, "maker") ? "learned" : ui.shelf,
});

const head = (title: string, action = "") => `<h3 class="nlw-h">${esc(title)}<span class="nlw-gap"></span>${action}</h3>`;
/** A section that folds; `ui.open` remembers it. */
const fold = (ui: Ui, id: string, title: string, inner: string, note = "", open = true) => inner && `<details class="nlw-fold" data-fold="${id}"${ui.open[id] ?? open ? " open" : ""}><summary class="nlw-h">${esc(title)}<span class="nlw-gap"></span><small>${esc(note)}</small></summary>${inner}</details>`;
const row = (k: string, v: string) => (v ? `<div class="nlw-row"><span class="nlw-k">${esc(k)}</span><span class="nlw-v">${esc(v)}</span></div>` : "");
const empty = (text: string) => `<p class="nlw-empty">${esc(text)}</p>`;

export const renderEmpty = empty;

function spiral(): string {
  let d = "M50 50";
  for (let i = 1; i <= 60; i++) {
    const a = i * 0.27;
    const r = i * 0.62;
    d += `L${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
  }
  return d;
}
const SPIRAL = spiral();

function gauge(label: string, now: number, max: number, cls: string, was: number | null = null): string {
  const pct = max > 0 ? Math.max(0, Math.min(100, (now / max) * 100)) : 0;
  const d = was === null ? 0 : now - was;
  const state = cls === "pool" ? "" : pct < 25 ? " low" : pct < 50 ? " half" : "";
  return `<div class="nlw-g nlw-g--${cls}${state}"><span class="nlw-g__k">${esc(label)}</span><span class="nlw-g__t" role="meter" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${now}"><span><i style="width:${pct.toFixed(1)}%"></i></span></span>
    <span class="nlw-g__n"><b>${now}</b>/${max}</span><span class="nlw-g__d ${d > 0 ? "up" : "down"}"${d ? ` title="Changed in this reply"` : ""}>${d ? `${d > 0 ? "+" : "−"}${Math.abs(d)}` : ""}</span></div>`;
}

/** Every ailment as a small seal, in view on any tab. */
function moodles(msg: StateMsg | null): string {
  if (!msg?.view.state.header || !isOn(msg.settings, "seals")) return "";
  const raw = msg.view.state.header.wounds.filter((w) => w.tag === "Raw");
  const seals = [
    ...(raw.length ? [`<i class="k-hp grave" title="${esc(`Raw wound: ${raw.map((w) => w.text).join("; ")}`)}">傷</i>`] : []),
    ...msg.view.conditions.filter((c) => !WELL.test(c.name)).map((c) => `<i class="k-${c.kind}${c.grave ? " grave" : ""}" title="${esc([c.name, c.effect].filter(Boolean).join(": "))}">${sealOf(c)}</i>`),
  ];
  const names = [...(raw.length ? ["raw wound"] : []), ...msg.view.conditions.filter((c) => !WELL.test(c.name)).map((c) => c.name)];
  return seals.length ? `<button type="button" class="nlw-moods" data-act="tab" data-tab="status" aria-label="${esc(`Conditions: ${names.join(", ")}`)}">${seals.join("")}</button>` : "";
}

/** The fight HUD: always on screen, whatever the tab. */
export function renderHud(msg: StateMsg | null): string {
  const h = msg?.view.state.header;
  const was = msg?.view.state.previous;
  const time = h?.dateText.match(/\d{1,2}:\d{2}/)?.[0];
  const bars = h ? [
    h.hp ? gauge("HP", h.hp.now, h.hp.max, "hp", was?.hp ?? null) : "",
    h.chakra ? gauge("Chakra", h.chakra.now, h.chakra.max, "ck", was?.chakra ?? null) : "",
    ...h.pools.map((p) => gauge(p.name, p.now, p.max, "pool")),
  ].join("") : "";
  const when = h && h.day !== null ? `Day ${h.day}${time ? `, ${time}` : ""}` : "";
  const where = !h ? "" : h.transit ? "On the road" : h.place.at(-1) ?? "";
  return `<div class="nlw-hud"${nationStyle(msg?.view.band)}>${crest(msg?.view.band, SPIRAL)}<div class="nlw-hud__top"><div class="nlw-hud__who"><b>${esc(h?.name || "Living World")}</b>${when || where ? `<small>${when ? `<span>${when}</span>` : ""}${esc(where)}</small>` : ""}</div>
    ${h ? `<button type="button" class="nlw-icon" data-act="edit" data-target="vitals" aria-label="Edit HP and chakra" title="Edit HP and chakra">✎</button>` : ""}
    <button type="button" class="nlw-icon" data-act="collapse" aria-label="Minimize" title="Minimize">–</button></div>${bars ? `<div class="nlw-bars">${bars}</div>` : ""}${moodles(msg)}</div>`;
}

export function renderPill(msg: StateMsg | null): string {
  const h = msg?.view.state.header;
  const text = h ? [h.day === null ? "" : `Day ${h.day}`, h.hp ? `HP ${h.hp.now}` : "", h.chakra ? `Chakra ${h.chakra.now}` : ""].filter(Boolean).join(" · ") : "Living World";
  const low = !!h?.hp?.max && h.hp.now / h.hp.max < 0.25;
  return `<button type="button" class="nlw-pill${low ? " low" : ""}"${nationStyle(msg?.view.band)} data-act="expand" aria-label="Open Living World">${crest(msg?.view.band, SPIRAL)}<span>${esc(text)}</span></button>`;
}

/* ---------- status ---------- */

const WELL = /^(?:healthy|unhurt|uninjured|rested|good|fine)\b/i;
const SEAL: Record<CondKind, string> = { hp: "体", chakra: "気", status: "印", flag: "印", seal: "呪", sight: "眼", pill: "丸" };
const SEAL_BY_NAME: Array<[RegExp, string]> = [
  [/^(?:healthy|unhurt|uninjured|rested|good|fine)\b/i, "健"], [/genjutsu/i, "幻"], [/poison/i, "毒"], [/paraly/i, "痺"], [/chakra.?seal/i, "封"], [/blind/i, "盲"], [/bound/i, "縛"], [/soak|wet/i, "濡"], [/cold|frost/i, "寒"], [/burn/i, "火"], [/fatigue|tired|exhaust/i, "疲"],
];
const sealOf = (c: Condition) => SEAL_BY_NAME.find(([re]) => re.test(c.name))?.[1] ?? SEAL[c.kind];

const condition = (c: Condition, since: string) => `<li class="nlw-cond k-${c.kind}${c.grave ? " grave" : ""}"><span class="nlw-seal" aria-hidden="true">${sealOf(c)}</span>
    <div><b>${esc(c.name)}</b>${since}${c.effect ? `<div class="nlw-small">${esc(c.effect)}</div>` : ""}${c.detail ? `<div class="nlw-small nlw-dim">${esc(c.detail)}</div>` : ""}</div></li>`;

function fighter(f: Combatant): string {
  return `<li><b>${esc(f.name)}</b>${bars(f)}
    ${f.tags.length ? `<div class="nlw-chips">${f.tags.map((x) => `<span class="out">${esc(x)}</span>`).join("")}</div>` : ""}${f.notes.length ? `<div class="nlw-small">${esc(f.notes.join("; "))}</div>` : ""}</li>`;
}

const combat = (c: CombatPanel, helper: string) => `<section class="nlw-fight"><h3><span aria-hidden="true">戦</span>Combat${c.exchange ? `<em>Exchange ${c.exchange}</em>` : ""}</h3>
  <ul>${c.fighters.map(fighter).join("")}</ul>
  ${row("Field", c.field)}${row("Exits", c.exits)}${row("Stakes", c.stakes)}${helper}</section>`;

/** A beast's pool runs to five figures; the player's own numbers read as the header prints them. */
const num = (n: number) => (n < 10_000 ? String(n) : n.toLocaleString("en-US"));
const gain = (to: number | null, p: Header["hp"]) => (to === null || !p ? "–" : `${num(to)}${to > p.now ? ` <em>+${num(to - p.now)}</em>` : ""}`);

function recovery(msg: StateMsg): string {
  const { options, rawWound, beast } = msg.view.recovery;
  const h = msg.view.state.header!;
  const drained = !!beast && beast.now < beast.max;
  const hurt = (h.hp && h.hp.now < h.hp.max) || (h.chakra && h.chakra.now < h.chakra.max) || drained;
  if (!options.length || !hurt) return "";
  return `${head("Recovery")}${rawWound ? `<p class="nlw-warn nlw-lead">A Raw wound stops HP coming back. Get it treated first.</p>` : ""}
    <table class="nlw-rest"><thead><tr><th></th><th>HP</th><th>Chakra</th>${drained ? `<th>${esc(beast.name)}</th>` : ""}<th></th></tr></thead><tbody>${options.map((o) => `<tr><th>${o.label}</th><td>${gain(o.hp, h.hp)}</td><td>${gain(o.chakra, h.chakra)}</td>${drained ? `<td>${gain(o.beast, beast)}</td>` : ""}<td>${btn("say", "Do it", { text: o.say })}</td></tr>`).join("")}</tbody></table>`;
}

function vitalsForm(h: Header): string {
  const n = (name: string, label: string, v: number | undefined) => `<input type="number" name="${name}" min="0" value="${v ?? 0}" aria-label="${label}">`;
  const line = (label: string, a: string, b: string) => `<div class="nlw-vital"><b>${label}</b>${a}<span>of</span>${b}</div>`;
  return form("vitals", "Edit HP and chakra", `${line("HP", n("hp", "HP", h.hp?.now), n("hpmax", "HP max", h.hp?.max))}${h.chakra ? line("Chakra", n("ck", "Chakra", h.chakra.now), n("ckmax", "Chakra max", h.chakra.max)) : ""}`);
}

const lookNow = (ui: Ui) => (lookKey(ui.editing) ? ui.look : null);
export const powerCards = (msg: StateMsg, ui: Ui, editedOnly = false) => renderPowers(msg.view.state.header!, FIGURE, msg.looks, lookNow(ui), editedOnly, msg.crafts, !isOn(msg.settings, "maker"));
/** What the checks on the player's own powers go by. */
export const bearerOf = (msg: StateMsg): Bearer => ({ header: msg.view.state.header, jutsu: msg.view.jutsu, records: msg.view.state.records, crafts: msg.crafts });
const madeShelf = (msg: StateMsg, ui: Ui, crafts = msg.crafts) => renderMade({ crafts, bearer: bearerOf(msg), looks: msg.looks, look: lookNow(ui), open: ui.open }, craftKey(ui.editing) ? ui.craft : null);
/** The page's cards with the one whose look is being edited among them. */
export function editedCards(msg: StateMsg, ui: Ui): string {
  if (ui.tab !== "jutsu") return powerCards(msg, ui, true);
  return ui.shelf === "made" ? madeShelf(msg, ui) : msg.view.jutsu.filter((j) => ui.look?.key === `jutsu:${j.key}`).map((j) => jutsuPicture(j, msg, ui)).join("");
}

function status(msg: StateMsg, ui: Ui): string {
  const { state, conditions } = msg.view, on = (f: Feature) => isOn(msg.settings, f);
  const fresh = state.headerTurn === state.turn;
  const since = (text: string) => {
    const s = state.since[text.toLowerCase()];
    return !s || s.day === null ? "" : fresh && s.turn === state.turn ? ` <span class="nlw-new">New</span>` : ` <span class="nlw-since">since Day ${s.day}</span>`;
  };
  const ailing = conditions.filter((c) => !WELL.test(c.name));
  const changes = fresh && on("changes") ? state.changes : [];
  const h = state.header!;
  const list = ailing.length ? `<ul class="nlw-conds">${ailing.map((c) => condition(c, since(c.name))).join("")}</ul>`
    : `<p class="nlw-good">${conditions[0] ? esc(conditions[0].name) : "Nothing wrong"}</p>`;
  const powers = on("power") && powerCards(msg, ui), people = on("cast") && renderCast(msg, ui.who);
  return `${ui.editing === "vitals" ? vitalsForm(h) : ""}${state.combat ? combat(state.combat, on("guide") ? renderGuide(msg.view, ui.clash, ui.open, check(msg.settings, "sheets", "Show everything about them (spoilers)")) : "") : ""}
    ${changes.length ? `<div class="nlw-changes" role="status"><b>This reply</b><ul>${changes.map((c) => `<li class="${c.good ? "good" : "bad"}">${esc(c.text)}</li>`).join("")}</ul></div>` : ""}
    ${powers ? fold(ui, "power", "Power", `<div class="nlw-pows">${powers}</div>`) : ""}
    ${head("Body")}${bodyPanel(h, `<h4 class="nlw-body__t">Conditions</h4>${list}`, ui.part, since, msg.looks)}
    ${on("recovery") ? recovery(msg) : ""}
    ${h.objective || (h.party && !people) ? head("Right now") : ""}${row("Goal", h.objective)}${people ? fold(ui, "cast", "Squad and nearby", people, msg.view.cast.label) : row("With", h.party)}`;
}

/* ---------- sheet ---------- */

const STAT_NAME: Record<string, string> = { Nin: "Ninjutsu", Tai: "Taijutsu", Gen: "Genjutsu", Int: "Intelligence", Str: "Strength", Spd: "Speed", Sta: "Stamina", Seals: "Hand seals" };

/** Databook-style stat wheel. The dashed line is the Sheet; the filled shape is after conditions. */
function wheel(h: Header, effective: StateMsg["view"]["effective"]): string {
  const [cx, cy, R] = [170, 128, 86];
  const at = (i: number, r: number) => {
    const a = (i / STATS.length) * Math.PI * 2 - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  };
  const shape = (v: (s: (typeof STATS)[number]) => number) => STATS.map((s, i) => at(i, (v(s) / 5) * R).map((n) => n.toFixed(1)).join(",")).join(" ");
  const base = (s: (typeof STATS)[number]) => h.stats[s] ?? 0;
  const now = (s: (typeof STATS)[number]) => effective[s] ?? base(s);
  const labels = STATS.map((s, i) => {
    const [x, y] = at(i, R + (i % 4 ? 15 : 24));
    const side = i % 4 === 0 ? "middle" : i < 4 ? "start" : "end"; // keeps names off the rim
    const lost = now(s) < base(s);
    return `<g><title>${STAT_NAME[s]}: ${base(s)}${lost ? `, ${now(s)} with conditions` : ""}. Roll d20 +${now(s) * 2}</title><text text-anchor="${side}" x="${x.toFixed(1)}" y="${(y - 1).toFixed(1)}">${STAT_NAME[s]}</text><text class="val${lost ? " down" : ""}" text-anchor="${side}" x="${x.toFixed(1)}" y="${(y + 14).toFixed(1)}">${now(s)}${lost ? ` of ${base(s)}` : ""}<tspan class="roll"> +${now(s) * 2}</tspan></text></g>`;
  }).join("");
  return `<svg class="nlw-wheel" viewBox="0 0 340 264" role="img" aria-label="${esc(STATS.map((s) => `${STAT_NAME[s]} ${now(s)}`).join(", "))}">
    <circle class="rim" cx="${cx}" cy="${cy}" r="${R}"/>${[1, 2, 3, 4].map((n) => `<circle class="ring" cx="${cx}" cy="${cy}" r="${(R * n) / 5}"/>`).join("")}
    ${STATS.map((_, i) => { const [x, y] = at(i, R); return `<line class="spoke" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join("")}
    <polygon class="base" points="${shape(base)}"/><polygon class="now" points="${shape(now)}"/>${labels}</svg>`;
}

function dice(msg: StateMsg): string {
  const { dice: on, rolls } = msg.view.state;
  const say = (text: string, label: string) => btn("say", label, { text });
  if (!on) return `${head("Dice / Stat Block Mode", say("Switch to Dice Mode", "Turn on"))}<p class="nlw-lead nlw-dim">Shows your stats and lets d20 checks decide uncertain actions.</p>`;
  const list = [...rolls].reverse().slice(0, 8).map((r) => `<li class="nlw-roll"><span>${esc(r.sum)}${r.against ? ` <b>vs ${esc(r.against)}</b>` : ""}</span>${r.result ? `<span class="nlw-tag ${/success/i.test(r.result) ? "nlw-tag--healed" : /fail|complication/i.test(r.result) ? "nlw-tag--raw" : ""}">${esc(r.result)}</span>` : ""}</li>`).join("");
  return `${head("Dice / Stat Block Mode", say("Drop Dice Mode", "Turn off"))}<p class="nlw-lead nlw-dim">Roll d20 + twice the stat against 10 routine, 15 hard, 20 expert or 25 heroic.</p>${list ? `<ul>${list}</ul>` : empty("No rolls yet.")}`;
}

function sheet(msg: StateMsg, ui: Ui): string {
  const { state, effective } = msg.view;
  const h = state.header!;
  const total = STATS.reduce((n, s) => n + (h.stats[s] ?? 0), 0);
  const statForm = form("stats", "Correct stats", `<div class="nlw-fields">${STATS.map((s) => `<label>${STAT_NAME[s]}<input type="number" name="${s}" min="0.5" max="5" step="0.5" value="${h.stats[s] ?? 0.5}"></label>`).join("")}</div>`);
  const styles = h.styles.map((s) => {
    const next = STYLE_RANKS[STYLE_RANKS.indexOf(s.rank) + 1];
    const at = s.progress ?? 0;
    return `<div class="nlw-style"><div><b>${esc(s.name)}</b><span class="nlw-tag">${s.rank}</span></div>${next && s.progress !== null ? `<div><span class="nlw-cells" aria-hidden="true">${Array.from({ length: 5 }, (_, i) => `<i class="${i < at ? "on" : ""}"></i>`).join("")}</span><small>${at >= 5 ? `Full: a test can make it ${next}` : `${at} of 5 to ${next}`}</small></div>` : ""}</div>`;
  }).join("");
  const stats = !state.dice ? "" : ui.editing === "stats" ? statForm : head(`Stats ${total}/40`, btn("edit", "Edit", { target: "stats" })) + (Object.keys(h.stats).length ? wheel(h, effective) : empty("The header has no Sheet line yet."));
  return `${stats}
    ${state.dice ? dice(msg) : ""}
    ${head("Styles")}${styles || empty("No styles listed.")}
    ${head("Identity")}${row("Reserve", [h.tier, h.control && `${h.control} control`].filter(Boolean).join(", "))}${row("Natures", h.natures.join(", "))}${row("About", h.identity.split(/ — /)[0]!.split("|").slice(1).map((x) => x.trim()).join(", "))}${row("Loyal to", h.allegiance)}
    ${state.dice ? "" : dice(msg)}`;
}

/* ---------- jutsu ---------- */

function jutsuForm(j: JutsuView | null, shelf: Ui["shelf"]): string {
  const opt = (list: readonly string[], v: string | null | undefined) => list.map((x) => `<option${x === v ? " selected" : ""}>${x}</option>`).join("");
  const val = (v: unknown) => esc(String(v ?? ""));
  const stage = j?.stage ?? (shelf === "stored" ? "Stored" : "Usable");
  return form("jutsu", j ? `Edit ${j.name}` : "Add a jutsu", `<div class="nlw-fields">
    ${j ? "" : `<label class="wide">Name<input name="name" list="nlw-found" data-search autocomplete="off" placeholder="Type to search the jutsu book" required></label><datalist id="nlw-found"></datalist>`}
    <label>Rank<select name="rank"><option value="">From the book</option>${opt(RANKS, j?.rank)}</select></label>
    <label>Stage<select name="stage">${opt(STAGES, stage)}</select></label>
    <label>Study done<input type="number" name="done" min="0" value="${j?.study?.done ?? 0}"></label>
    <label>Study needed<input type="number" name="need" min="1" value="${j?.study?.need ?? 3}"></label>
    <label>Base chakra<input type="number" name="base" min="1" value="${j?.baseFrom === "rank" ? "" : val(j?.base)}" placeholder="${val(j?.base) || "auto"}"></label>
    <label>Nature<input name="nature" value="${val(j?.nature)}" placeholder="Fire"></label>
    <label class="wide">Hand seals<input name="seals" value="${val(j?.seals)}"></label>
    <label class="wide">Learned or taken from<input name="from" value="${val(j?.from)}"></label></div>`,
    j ? btn("line", "Delete", { line: `-JUTSU ${j.name}` }, "nlw-btn--bad") : "", j ? { name: j.name } : {});
}

export const foundOptions = (results: CatalogEntry[]) => results.map((r) => `<option value="${esc(r.name)}">${esc([r.rank && `${r.rank}-rank`, r.nature].filter(Boolean).join(" · "))}</option>`).join("");

const jutsuPicture = (j: JutsuView, msg: StateMsg, ui: Ui) => renderTech({ key: `jutsu:${j.key}`, name: j.name, nature: j.nature, kind: j.kind }, msg.view.state.header, msg.looks, lookNow(ui));
function jutsuCard(j: JutsuView, ui: Ui, msg: StateMsg): string {
  const h = msg.view.state.header;
  if (ui.editing === `jutsu:${j.key}`) return `<li class="nlw-scroll-j open"><div class="nlw-scroll-j__top nlw-card__h"><span class="nlw-rank r-${j.rank ?? "x"}">${j.rank ?? "?"}</span><span class="nlw-card__t"><b>${esc(j.name)}</b></span></div><div class="nlw-scroll-j__paper">${jutsuForm(j, ui.shelf)}</div></li>`;
  const c = j.cost;
  const eff = c.efficiency ?? 0;
  const blocked = j.learned && c.blocks.length > 0;
  const cost = c.standing === null ? `<span class="nlw-dim">No cost known</span>`
    : `<div class="nlw-sum"><span>${j.baseFrom === "rank" ? "about " : ""}${j.base} base</span>${c.factors.map((f) => `<span>×${f.x} ${esc(f.label)}</span>`).join("")}${c.factors.filter((f) => f.x > 1).reduce((n, f) => n * f.x, 1) > CAP ? `<span>waste stops at ×${CAP}</span>` : ""}<b>= ${c.now ?? c.standing} chakra</b></div>
      <div class="nlw-flow" aria-hidden="true"><i style="width:${eff}%"></i></div>
      <div class="nlw-dim nlw-small">${eff >= 100 ? "No chakra is wasted." : `${eff}% reaches the jutsu; the rest is wasted.`}${c.now !== c.standing ? ` Usually costs ${c.standing}.` : ""}${c.perClone ? ` +${c.perClone} for each extra clone.` : ""}</div>`;
  const study = j.study ? `<div class="nlw-study"><span class="nlw-cells">${Array.from({ length: Math.min(12, j.study.need) }, (_, i) => `<i class="${i < j.study!.done ? "on" : ""}"></i>`).join("")}</span><span>${j.study.done}/${j.study.need} sessions</span></div>` : "";
  const state = !j.learned ? "" : c.blocks.length ? `<div class="nlw-state nlw-bad">Can't cast: ${esc(c.blocks.join("; "))}</div>` : c.risks.length ? `<div class="nlw-state nlw-warn">Risk: ${esc(c.risks.join("; "))}</div>` : "";
  const brief = !j.learned ? (j.study ? `${j.study.done}/${j.study.need} sessions` : j.stage === "Stored" ? "Not studied yet" : "") : c.standing === null ? "No cost known" : `${c.now ?? c.standing} chakra`;
  const verdict = !j.learned ? "" : blocked ? `<span class="nlw-bad">Can't cast</span>` : c.casts === null ? `<span class="nlw-good">Ready</span>` : `<span class="${c.risks.length ? "nlw-warn" : "nlw-good"}">${c.casts} cast${c.casts === 1 ? "" : "s"}</span>`;
  const id = `jutsu:${j.key}`, drawing = lookNow(ui)?.key === id, pictured = drawing || !!msg.looks[id];
  return `<li class="nlw-scroll-j" data-search-text="${esc(`${j.name} ${j.nature} ${j.kind} ${j.stage}`.toLowerCase())}"><details data-fold="${esc(id)}"${drawing || ui.open[id] ? " open" : ""}>
    <summary class="nlw-scroll-j__top nlw-card__h"><span class="nlw-rank r-${j.rank ?? "x"}">${j.rank ?? "?"}</span><span class="nlw-card__t"><b>${esc(j.name)}</b><small>${esc([brief, j.nature.replace(/ Release$/, "")].filter(Boolean).join(" · "))}</small></span>${j.stage === "Usable" || j.stage === "Stored" ? "" : `<span class="nlw-tag nlw-tag--${j.stage.toLowerCase()}">${j.stage}</span>`}${verdict}</summary>
    <div class="nlw-scroll-j__paper"><div>${pictured ? jutsuPicture(j, msg, ui) : ""}${j.learned || j.base !== null ? cost : ""}${study}${state}
    ${j.learned && sealsMissing(j, h) ? `<div class="nlw-state nlw-warn">Hand Seal Mode is on, but no seals are recorded for this one. Add them with Edit, or "none" if it needs none.</div>` : ""}
    ${row("Nature", j.nature)}${row("Seals", j.seals)}${row("From", j.from)}
    <div class="nlw-acts">${j.learned ? (blocked ? "" : btn("say", "Use", { text: castText(j, h) }, "nlw-btn--main")) : `${btn("line", "Study +1", { line: `STUDY ${j.name} +1` })}${j.study && j.study.done >= j.study.need ? btn("line", "Test cast done", { line: `JUTSU ${j.name} | Unstable` }, "nlw-btn--main") : ""}`}<span class="nlw-gap"></span>${pictured || !isOn(msg.settings, "maker") ? "" : btn("edit", "Picture", { target: `look:${id}` })}${btn("edit", "Edit", { target: id })}</div></div></div></details></li>`;
}

function jutsu(msg: StateMsg, ui: Ui): string {
  const all = msg.view.jutsu;
  const mine = all.filter((j) => j.learned === (ui.shelf === "learned"));
  const by: Record<Ui["sort"], (a: JutsuView, b: JutsuView) => number> = {
    Rank: () => 0, // the backend's order
    Name: (a, b) => a.name.localeCompare(b.name),
    Cost: (a, b) => (a.cost.now ?? a.cost.standing ?? Infinity) - (b.cost.now ?? b.cost.standing ?? Infinity) || 0,
    "Casts left": (a, b) => (b.cost.blocks.length ? -1 : b.cost.casts ?? 0) - (a.cost.blocks.length ? -1 : a.cost.casts ?? 0),
  };
  // Finding tools only earn their space once there is something to search through.
  const many = mine.length > 5;
  const list = mine.filter((j) => !many || !ui.ready || ui.shelf === "stored" || !j.cost.blocks.length || ui.editing === `jutsu:${j.key}`).sort(by[many ? ui.sort : "Rank"]);
  const tools = !many ? "" : `<div class="nlw-tools"><input type="search" data-filter aria-label="Find a jutsu" placeholder="Find a jutsu" value="${esc(ui.filter)}"></div>${ui.shelf === "learned" ? `<div class="nlw-sort"><label>Sort by <select data-sort>${SORTS.map((s) => `<option${s === ui.sort ? " selected" : ""}>${s}</option>`).join("")}</select></label><label><input type="checkbox" data-ready${ui.ready ? " checked" : ""}> Castable now</label></div>` : ""}`;
  const seg = (id: Ui["shelf"], label: string) => `<button type="button" class="nlw-seg" data-act="shelf" data-shelf="${id}" aria-pressed="${ui.shelf === id}">${label} ${id === "made" ? msg.crafts.length : all.filter((j) => j.learned === (id === "learned")).length}</button>`;
  const own = isOn(msg.settings, "maker"), made = own && ui.shelf === "made", add = made ? "craft:new" : "jutsu:new";
  const top = `<div class="nlw-tools"><div class="nlw-segs${own ? " nlw-segs--3e" : ""}">${seg("learned", "Learned")}${seg("stored", "Stored")}${own ? seg("made", "Your own") : ""}</div>${ui.editing === add ? "" : btn("edit", made ? "Make" : "Add", { target: add }, "nlw-btn--main")}</div>`;
  if (made) return `${top}${madeShelf(msg, ui)}`;
  return `${top}
    ${ui.editing === "jutsu:new" ? jutsuForm(null, ui.shelf) : tools}<p class="nlw-empty" data-none hidden>No jutsu matches.</p>
    ${list.length ? `<ul class="nlw-cards">${list.map((j) => jutsuCard(j, ui, msg)).join("")}</ul>` : mine.length ? empty("Nothing can be cast right now.") : empty(ui.shelf === "learned" ? "No learned jutsu yet. Techniques on the header's Signature appear here." : "Nothing stored. Scrolls, techniques seen in play and jutsu being studied go here.")}`;
}

/* ---------- world ---------- */

/** Gear without the counted tools and ryo, which have their own rows. */
const kit = (gear: string) => gear.split(/,(?!\d)\s*/).filter((g) => !/×\s*\d+|^Ry[oō]\b/i.test(g)).join(", ");

/** The header's quest line: title, #code, status. */
export function quest(q: string): string {
  const code = q.match(/#\d+/);
  if (!code) return `<li class="nlw-rec"><b>${esc(q)}</b></li>`;
  const title = q.slice(0, code.index).split("|").map((x) => x.trim()).filter(Boolean).join(" | ");
  const state = q.slice(code.index! + code[0].length).replace(/^[\s|]+/, "").toLowerCase().replace(/^./, (c) => c.toUpperCase());
  return `<li class="nlw-rec"><b>${esc(title)}</b>${state ? `<span class="nlw-tag">${esc(state)}</span>` : ""}<div class="nlw-small nlw-dim">${esc(code[0])}</div></li>`;
}

const sentence = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
/** "Day 75", with how long that leaves. */
function dueText(due: string, today: number | null): string {
  const day = due.match(/\bDay (\d+)/i);
  if (!day || today === null) return due;
  const left = Number(day[1]) - today, n = Math.abs(left);
  return `${due} (${left === 0 ? "today" : `${n} ${n === 1 ? "day" : "days"} ${left > 0 ? "left" : "late"}`})`;
}
/** A generated mission: what it's about, for whom, by when, and how it's going. `status` is the header's, for one the ledger hasn't touched. */
export function mission(s: TrackerState, id: string, asked: boolean, r?: LedgerRecord, status = ""): string {
  const named = s.questTitles[id] ?? "", rank = named.match(/\(([DCBAS]-rank)(?: mission)?\)/i), b = s.briefs[id], open = r?.open ?? true;
  const title = (rank ? named.replace(rank[0], "") : named).replace(/\s+/g, " ").trim() || id, state = r?.state ?? status;
  return `<li class="nlw-rec nlw-job"><b>${esc(title)}</b>${state ? `<span class="nlw-tag">${esc(sentence(state.toLowerCase()))}</span>` : ""}
    ${b?.task ? `<p>${esc(b.task)}</p>` : open ? `<p class="nlw-dim">No description yet.${asked ? " The AI is asked for one in its next reply." : ""}</p>` : ""}
    ${b ? row("Client", b.client ?? "") + row("Where", b.place ?? "") + row("Due", open ? dueText(b.due ?? "", s.header?.day ?? null) : "") + row("Pay", b.pay ?? "") + row("Squad", b.squad ?? "") : ""}${row(open ? "Latest" : "Outcome", sentence(r?.cause ?? ""))}
    <div class="nlw-small nlw-dim">${esc([rank ? `${rank[1]![0]!.toUpperCase()}-rank` : "", title === id ? "" : id, r?.day ?? ""].filter(Boolean).join(" · "))}</div></li>`;
}

const RECORD_HEAD: Array<[RecordKind, string]> = [["mission", "Missions"], ["undertaking", "Goals and promises"], ["bond", "Bonds"], ["knowledge", "Who knows what"], ["person", "People"], ["contract", "Summoning contracts"], ["bloodline", "Bloodline"], ["bounty", "Bingo Book"], ["operation", "Operations"]];

const check = (s: Settings, k: keyof Settings, label: string, off = false, about = "") => `<label class="nlw-set"><span>${label}${about && `<small>${about}</small>`}</span><input type="checkbox" data-setting="${k}"${s[k] && !off ? " checked" : ""}${off ? " disabled" : ""}></label>`;

function comingUp(msg: StateMsg, ui: Ui): string {
  const { ahead } = msg.known, { rows, doors } = chapterAhead(msg, ui);
  if (!ahead.length && !rows) return "";
  const item = (x: Glimpse, i: number) => `<li class="nlw-ev k-soon"><span class="nlw-ev__d">${x.days === null ? (i ? "Then" : "Next") : x.days < 1 ? "Soon" : wait(x.days)}</span><div>${x.title ? `<b>${esc(x.title)}</b>` : ""}<p>${esc(x.hint)}</p></div></li>`;
  return fold(ui, "ahead", "Coming up", `<p class="nlw-dim nlw-small nlw-hint">Hints at the original story's pace. What you do can change it.</p><ol class="nlw-evs">${rows}${ahead.map(item).join("")}</ol>${doors}${check(msg.settings, "spoilers", "Show their names (spoilers)")}`);
}

const WEIGHT: Record<string, [string, string]> = { stir: ["Small", "Something small"], wave: ["Large", "Something large"], flood: ["Huge", "Something huge"], "": ["", "Something"] };
/** The changes the player has made, what is on its way because of them, and what has come of the rest. */
function whatChanged(msg: StateMsg, ui: Ui): string {
  const { changed, arc, coming, came, unseen } = msg.known.road, name = shortName(msg.view.state.header!.name) || "your character";
  if (!changed.length && !arc && !coming.length && !came.length && !unseen) return "";
  const item = (kind: string, when: string, title: string, tag: string, text = "") => `<li class="nlw-ev k-${kind}"><span class="nlw-ev__d">${when}</span><div>${title ? `<b>${esc(title)}</b>` : ""}${tag ? `<span class="nlw-tag">${tag}</span>` : ""}${text ? `<p>${esc(text)}</p>` : ""}</div></li>`;
  const soon = (x: RippleView) => item("soon", x.days === null ? "Some day" : x.days < 1 ? "Any time" : wait(x.days), "", WEIGHT[x.size]![0], x.text ? sentence(x.text) : `${WEIGHT[x.size]![1]} is coming of what you changed.`);
  const then = (x: RippleView) => item("lived", x.day === null ? "Before" : `Day ${x.day}`, x.text ? sentence(x.text) : "", x.end === "grown" ? "Grew" : x.end === "faded" ? "Went quiet" : "Happened", x.cause ? sentence(x.cause) : "");
  const list = (title: string, rows: string[]) => (rows.length ? `<p class="nlw-small nlw-road">${title}</p><ol class="nlw-evs">${rows.join("")}</ol>` : "");
  return fold(ui, "road", "What you changed", `${arc ? `<p class="nlw-hint">The story has an arc of its own now: <b>${esc(arc)}</b></p>` : ""}${list("Different from the original story", changed.map((c) => item("now", c.day === null ? "Now" : `Day ${c.day}`, c.name, "")))}${list("On its way", coming.map(soon))}${list("What came of it", came.map(then))}
    ${unseen ? `<p class="nlw-dim nlw-small nlw-hint">${unseen === 1 ? "One more thing has" : `${unseen} more things have`} come of it where ${esc(name)} couldn't see.</p>` : ""}${coming.length || unseen ? check(msg.settings, "spoilers", "Show their names (spoilers)") : ""}`, coming.length ? `${coming.length} on the way` : "");
}

/** Everything that has reached the character: quests they're in, what they learned and what people say. */
function heard(msg: StateMsg, ui: Ui): string {
  const { events, seats } = msg.known, name = shortName(msg.view.state.header!.name) || "your character";
  const when = (x: Heard) => (x.kind === "now" ? "Now" : x.day === null ? "Before" : `Day ${x.day}`);
  const item = (x: Heard) => `<li class="nlw-ev k-${x.kind}"><span class="nlw-ev__d">${when(x)}</span><div>${x.title ? `<b>${esc(x.title)}</b>` : ""}${x.tag ? `<span class="nlw-tag">${esc(x.tag)}</span>` : ""}${x.text ? `<p>${esc(x.text)}</p>` : ""}${x.latest ? `<p class="nlw-small">Latest: ${esc(x.latest)}</p>` : ""}${playedScenes(x, ui)}</div></li>`;
  const first = events.slice(0, 8), more = events.slice(8);
  return fold(ui, "events", "World events", events.length
    ? `<p class="nlw-dim nlw-small nlw-hint">Only what ${esc(name)} has lived through, learned or could have heard.</p><ol class="nlw-evs">${first.map(item).join("")}</ol>${more.length ? `<details class="nlw-checks nlw-done"><summary>${more.length} earlier</summary><ol class="nlw-evs">${more.map(item).join("")}</ol></details>` : ""}`
    : `<p class="nlw-empty">No news has reached ${esc(name)} yet.</p>`)
    + (seats.length ? fold(ui, "seats", "Who leads the villages", `<div class="nlw-seats">${seats.map((x) => row(x.village, x.who)).join("")}</div>`, "", false) : "");
}

const RECORD_PART: Partial<Record<RecordKind, Feature>> = { mission: "missions", contract: "contracts", bounty: "bingo" };
function records(msg: StateMsg, ui: Ui): string {
  const s = msg.view.state, news = isOn(msg.settings, "news"), shows = (kind: RecordKind) => !RECORD_PART[kind] || isOn(msg.settings, RECORD_PART[kind]);
  // Story quests and what the character has learned are under World events, while that is on.
  const story = new Set(news ? msg.known.events.map((x) => x.code) : []), told = (r: LedgerRecord) => news && r.kind === "knowledge" && r.who === s.header!.name;
  const line = (r: LedgerRecord) => {
    if (r.id.startsWith("#8")) return mission(s, r.id, msg.settings.inject, r);
    const title = r.kind === "mission" ? s.questTitles[r.id] || r.id : r.kind === "bond" ? `${r.id} → ${r.who}` : [r.id, r.who].filter(Boolean).join(", ");
    return `<li class="nlw-rec"><b>${esc(title)}</b>${r.day ? `<span class="nlw-dim">${esc(r.day)}</span>` : ""}<div>${esc(r.state)}</div>${r.cause ? `<div class="nlw-small nlw-dim">${esc(r.cause)}</div>` : ""}</li>`;
  };
  const newest = [...s.records].reverse().filter((r) => shows(r.kind) && !story.has(r.id) && !told(r));
  const groups = RECORD_HEAD.filter(([kind]) => shows(kind)).map(([kind, title]) => {
    const open = newest.filter((r) => r.kind === kind && r.open);
    if (kind === "contract") return fold(ui, "rec:contract", title, renderContracts(msg), open.length ? String(open.length) : "");
    // Quests on the header that no ledger line has touched yet.
    const fresh = kind === "mission" ? s.header!.quests.filter((q) => ![...story].some((c) => c && q.includes(c)) && !s.records.some((r) => r.kind === "mission" && q.includes(r.id))) : [];
    return open.length + fresh.length ? fold(ui, `rec:${kind}`, title, `<ul>${fresh.map((q) => { const id = q.match(/#8\d{6}/)?.[0]; return id ? mission(s, id, msg.settings.inject, undefined, q.slice(q.indexOf(id) + id.length).replace(/^[\s|]+/, "")) : quest(q); }).join("")}${open.map(line).join("")}</ul>`, String(open.length + fresh.length)) : "";
  }).join("");
  const done = newest.filter((r) => !r.open);
  return groups + (done.length ? `<details class="nlw-checks nlw-done"><summary>${done.length} closed</summary><ul>${done.map(line).join("")}</ul></details>` : "");
}

function world(msg: StateMsg, ui: Ui): string {
  const s = msg.view.state, on = (f: Feature) => isOn(msg.settings, f);
  const h = s.header!;
  const log = [...s.log].reverse().slice(0, 100);
  const here = h.transit ? "On the road" : h.place.at(-1) ?? "", n = msg.known.hidden;
  const kept = n ? `<p class="nlw-dim nlw-small nlw-hint">${n === 1 ? "1 entry isn't" : `${n} entries aren't`} shown: ${esc(shortName(h.name) || "your character")} has no way of knowing ${n === 1 ? "it" : "them"} yet.</p>` : "";
  return `<div class="nlw-id"><b>${esc(h.dateText.split("|").map((x) => x.trim()).join(", "))}</b></div>
    <div class="nlw-map"><div><b>${esc(here)}</b><small>${esc(h.transit || h.place.slice(0, -1).join(" → "))}</small></div>${here && on("map") ? btn("tab", "Show on map", { tab: "map" }) : ""}</div>
    ${fold(ui, "scene", "Scene", row("Goal", h.objective) + row("Now", h.scene) + row("Hooks", h.hooks))}${on("road") ? whatChanged(msg, ui) : ""}${on("ahead") ? comingUp(msg, ui) : ""}${on("news") ? heard(msg, ui) : ""}${records(msg, ui)}
    ${fold(ui, "gear", "Gear", (h.tools.length ? `<div class="nlw-chips">${h.tools.map((t) => `<span class="${t.count === 0 ? "out" : capacityOf(t.name) && t.count <= 2 ? "few" : ""}">${esc(t.name)} ×${t.count}${capacityOf(t.name) ? `<small>/${capacityOf(t.name)}</small>` : ""}</span>`).join("")}</div>` : "") + row("Kit", kit(h.gear)) + row("Party", h.party), h.ryo === null ? "" : `${h.ryo.toLocaleString("en-US")} ryo`)}
    ${fold(ui, "campaign", "Campaign", row("Phase", h.phase) + row("Chapter", h.chapter) + row("Arc", h.token) + row("Modes", h.modes), "", false)}
    ${fold(ui, "ledger", "Ledger", log.length ? `${log.length > 5 ? `<div class="nlw-tools"><input type="search" data-filter aria-label="Search the ledger" placeholder="Search the ledger" value="${esc(ui.filter)}"></div><p class="nlw-empty" data-none hidden>No entry matches.</p>` : ""}${log.map((l) => `<div class="nlw-row" data-search-text="${esc(`${l.day} ${l.text}`.toLowerCase())}"><span class="nlw-k">${esc(l.day)}</span><ul class="nlw-v nlw-log">${splitLedger(l.text).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}${kept}` : kept, String(log.length))}`;
}

/* ---------- saves ---------- */

function saveCard(s: SaveMeta, chatId: string, ui: Ui, newest: boolean): string {
  const when = new Date(s.at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  const id = `save:${s.id}`;
  const sure = ui.confirming === s.id;
  return `<li class="nlw-scroll-j"><details data-fold="${esc(id)}"${ui.open[id] ?? newest ? " open" : ""}><summary class="nlw-scroll-j__top nlw-card__h"><span class="nlw-rank" aria-hidden="true">録</span><span class="nlw-card__t"><b>${esc(s.label || s.place || "World State")}</b><small>${esc([s.day === null ? "" : `Day ${s.day}`, when].filter(Boolean).join(" · "))}</small></span>${s.auto ? `<span class="nlw-tag">Auto</span>` : ""}${s.chatId === chatId ? "" : `<span class="nlw-tag">Other chat</span>`}</summary>
    <div class="nlw-scroll-j__paper"><div><div>${esc([s.name, s.place].filter(Boolean).join(" · "))}</div>
    <div class="nlw-acts">${btn("save.resume", "Resume", { id: s.id })}${btn("save.copy", "Copy", { id: s.id })}<span class="nlw-gap"></span>${btn("save.delete", sure ? "Delete for good?" : "Delete", { id: s.id }, "nlw-btn--bad")}</div></div></div></details></li>`;
}

/** How Smart pages is doing. Empty when it's off, and until it has done something. */
function pagesNote(p: StateMsg["pages"]): string {
  if (!p) return "";
  const { ready, last } = p, tokens = last ? Math.round(last.spared / 400) * 100 : 0;
  const text = ready === "update" ? "Not working yet: it needs a newer Lumiverse." : ready === "permission" ? "Not working yet: it needs the generation permission. In Lumiverse, open this extension's details under Extensions and allow it there."
    : !last ? "Ready. It starts with the next reply." : last.back || tokens ? `Last reply: ${[tokens && `about ${tokens.toLocaleString("en-US")} tokens left out`, last.back && `${last.back} page${last.back === 1 ? "" : "s"} brought back after a broken header`].filter(Boolean).join(", ")}.` : "Last reply: every page was needed as it is.";
  return `<p class="nlw-small nlw-hint${ready === "yes" ? " nlw-dim" : ""}" data-pages>${text}</p>`;
}

/** A switch for every part of the window. */
function features(s: Settings, ui: Ui, pages: StateMsg["pages"]): string {
  const off = FEATURES.filter((f) => !s[f.id]).length, places = [...new Set(FEATURES.map((f) => f.at))];
  return fold(ui, "features", "Features", `<p class="nlw-dim nlw-small nlw-hint">Turn off any part you don't want. Nothing is deleted, so it's all still there when you turn it on again.</p>
    ${places.map((at) => `<h4 class="nlw-cast__h">${at}</h4>${FEATURES.filter((f) => f.at === at).map((f) => check(s, f.id, f.name, !!f.needs && !isOn(s, f.needs), f.about)).join("")}`).join("")}${pagesNote(pages)}
    ${off ? `<div class="nlw-acts">${btn("features.on", "Turn everything on")}</div>` : ""}`, [off && `${off} off`, pages && pages.ready !== "yes" && "1 not working"].filter(Boolean).join(" · ") || "All on", false);
}

function settings(s: Settings, ui: Ui): string {
  return `${head("Settings")}<div class="nlw-set"><span>Window size</span><span class="nlw-segs nlw-segs--3">${SIZES.map((x) => `<button type="button" class="nlw-seg" data-act="size" data-size="${x}" aria-pressed="${ui.size === x}">${x[0]!.toUpperCase()}${x.slice(1)}</button>`).join("")}</span></div>${check(s, "inject", "Remind the AI of costs and open ledger state")}${check(s, "world", "Tell the AI what goes on out of sight", !s.inject)}${check(s, "own", "Tell the AI how your powers look and what you made", !s.inject || !isOn(s, "maker"))}${check(s, "autosave", "Save each new in-world day")}<p class="nlw-dim nlw-small nlw-hint" data-portraits>${esc(shelfNote())}</p>`;
}

function saves(msg: StateMsg, ui: Ui): string {
  const edits = [...msg.edits].reverse().slice(0, 10);
  return `<form class="nlw-tools" data-form="save"><input name="label" aria-label="Save name" placeholder="Name this save" maxlength="80" autocomplete="off"><button type="submit" class="nlw-btn nlw-btn--main">Save</button></form>
    ${msg.saves.length ? `<ul class="nlw-cards">${msg.saves.map((s, i) => saveCard(s, msg.chatId, ui, i === 0)).join("")}</ul>` : empty("No saves yet.")}
    <p class="nlw-dim nlw-small nlw-hint">To continue from a save, open a new chat with the Naruto card, press Resume, then send the message.</p>
    ${ui.editing === "import" ? form("import", "Import a save", `<textarea name="text" rows="5" aria-label="Save text" placeholder="===NARUTO_CAMPAIGN_SAVE==="></textarea>`) : btn("edit", "Import a save", { target: "import" })}
    ${edits.length ? head("Your edits") + edits.map((e) => `<div class="nlw-row nlw-row--act"><span class="nlw-v">${esc(e.lines.join("; "))}${msg.unused.includes(e.id) ? `<div class="nlw-small nlw-dim">Not in use: made on another version of the reply</div>` : ""}</span>${btn("undo", "Undo", { id: e.id })}</div>`).join("") : ""}
    ${features(msg.settings, ui, msg.pages)}${settings(msg.settings, ui)}`;
}

/* ---------- frame ---------- */

function form(kind: string, title: string, inner: string, extra = "", data: Record<string, string> = {}): string {
  return `<form class="nlw-form" data-form="${kind}"${Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("")}><b>${esc(title)}</b>${inner}<p class="nlw-bad" role="alert" hidden></p>
    <div class="nlw-acts"><button type="submit" class="nlw-btn nlw-btn--main">Save</button>${btn("cancel", "Cancel")}<span class="nlw-gap"></span>${extra}</div></form>`;
}

/** What the map goes by. Null until there is a header. */
export const mapOf = (msg: StateMsg | null): MapInfo | null => (msg?.view.state.header ? { header: msg.view.state.header, journey: msg.view.state.journey, atlas: msg.atlas, rooms: isOn(msg.settings, "rooms") } : null);

export function render(msg: StateMsg, ui: Ui): string {
  const past = msg.turn < msg.totalTurns;
  const has = !!msg.view.state.header;
  const inner = ui.tab === "saves" ? saves(msg, ui)
    : !has ? empty("No World State in this chat yet. It appears after the Naruto card's first gameplay reply.")
    : ui.tab === "status" ? status(msg, ui) : ui.tab === "sheet" ? sheet(msg, ui) : ui.tab === "jutsu" ? jutsu(msg, ui)
    : ui.tab === "people" ? renderBook(msg, ui, `<div class="nlw-bk__c">${ui.book === "wanted" && !ui.person ? check(msg.settings, "sheets", "Show the whole book and its secrets (spoilers)") : `${check(msg.settings, "sheets", "Show what they keep to themselves (spoilers)")}${isOn(msg.settings, "fate") ? check(msg.settings, "spoilers", "Break every seal on what's in store for them (spoilers)") : ""}`}</div>`)
    : ui.tab === "map" ? renderMap(mapOf(msg)!, ui.map) : world(msg, ui);
  return `${ui.notice ? `<p class="nlw-note nlw-note--now" role="status">${esc(ui.notice)}${ui.undo ? ` ${btn("undo", "Undo", { id: ui.undo })}` : ""}</p>` : ""}${past ? `<p class="nlw-note">You're looking at an earlier reply. Edits apply to the latest one.</p>` : ""}<div role="tabpanel">${inner}</div>`;
}

const TAB_MARK: Record<Tab, [string, string]> = { status: ["体", "Status"], sheet: ["忍", "Sheet"], jutsu: ["術", "Jutsu"], people: ["人", "People"], map: ["地", "Map"], world: ["界", "World"], saves: ["録", "Saves"] };
/** The filled seals: grave conditions, and one for Raw wounds. */
export const urgentCount = (msg: StateMsg) => msg.view.conditions.filter((c) => c.grave).length + Number(!!msg.view.state.header?.wounds.some((w) => w.tag === "Raw"));
export const renderTabs = (tab: Tab, urgent = 0, tabs: readonly Tab[] = TABS) => `<div class="nlw-tabs" role="tablist">${tabs.map((t) => `<button type="button" role="tab" data-act="tab" data-tab="${t}" aria-selected="${tab === t}" tabindex="${tab === t ? 0 : -1}"><span aria-hidden="true">${TAB_MARK[t][0]}</span>${TAB_MARK[t][1]}${t === "status" && urgent ? `<em title="${urgent} urgent">${urgent}</em>` : ""}</button>`).join("")}</div>`;

export function renderFoot(msg: StateMsg | null, checksOpen = false): string {
  if (!msg?.totalTurns) return "";
  const past = msg.turn < msg.totalTurns;
  const checks = msg.view.checks;
  if (msg.totalTurns < 2 && !checks.length) return "";
  const step = (act: string, label: string, mark: string, off: boolean) => `<button type="button" class="nlw-btn nlw-btn--sq" data-act="${act}" aria-label="${label}"${off ? " disabled" : ""}>${mark}</button>`;
  const steps = msg.totalTurns < 2 ? "" : `${step("prev", "Earlier reply", "‹", msg.turn <= 1)}<span>Reply ${msg.turn} of ${msg.totalTurns}</span>${step("next", "Later reply", "›", !past)}${past ? btn("latest", "Latest") : ""}`;
  const toggle = checks.length ? `<button type="button" class="nlw-btn nlw-btn--check" data-act="checks" aria-expanded="${checksOpen}">${checks.length} to check</button>` : "";
  return `${checks.length && checksOpen ? `<div class="nlw-checklist"><b>Worth checking</b><ul>${checks.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>` : ""}<div class="nlw-foot">${steps}<span class="nlw-gap"></span>${toggle}</div>`;
}
