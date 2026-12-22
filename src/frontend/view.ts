import { DEFS, NEED_STEPS, type Condition } from "../shared/conditions";
import type { JutsuView } from "../shared/engine";
import type { CatalogEntry } from "../shared/catalog";
import type { BackendToFrontend } from "../shared/protocol";
import { MOODS, RANKS, STAGES, STATS, type Header, type Region, type SaveMeta, type Settings } from "../shared/types";

export type StateMsg = Extract<BackendToFrontend, { type: "nlw:state" }>;
export const TABS = ["status", "sheet", "jutsu", "world", "saves"] as const;
export type Tab = (typeof TABS)[number];

export interface Ui {
  tab: Tab;
  shelf: "learned" | "stored";
  filter: string;
  /** Open form: "vitals", "stats", "cond", "jutsu:new" or "jutsu:<key>". */
  editing: string | null;
  notice: string;
  /** Save waiting for a second click before it is deleted. */
  confirming: string | null;
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const btn = (act: string, label: string, data: Record<string, string> = {}, cls = "") =>
  `<button type="button" class="nlw-btn ${cls}" data-act="${act}"${Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("")}>${esc(label)}</button>`;
const head = (title: string, action = "") => `<h3 class="nlw-h">${esc(title)}<span class="nlw-gap"></span>${action}</h3>`;
const row = (k: string, v: string) => (v ? `<div class="nlw-row"><span class="nlw-k">${esc(k)}</span><span class="nlw-v">${esc(v)}</span></div>` : "");
const empty = (text: string) => `<p class="nlw-empty">${esc(text)}</p>`;

export const renderEmpty = empty;

export function pillText(msg: StateMsg | null): string {
  const h = msg?.view.state.header;
  if (!h) return "SHINOBI";
  return [h.day === null ? "SHINOBI" : `DAY ${h.day}`, h.hp ? `HP ${h.hp.now}` : "", h.chakra ? `CK ${h.chakra.now}` : ""].filter(Boolean).join(" · ");
}

/* ---------- status ---------- */

function bar(label: string, now: number, max: number, cls: string, was: number | null = null): string {
  const pct = max > 0 ? Math.max(0, Math.min(100, (now / max) * 100)) : 0;
  const d = was === null ? 0 : now - was;
  return `<div class="nlw-bar nlw-bar--${cls}${pct < 25 ? " low" : ""}">
    <span class="nlw-bar__l">${esc(label)}</span>
    <span class="nlw-bar__t" role="meter" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${now}"><i style="width:${pct.toFixed(1)}%"></i></span>
    <span class="nlw-bar__n"><b>${now}</b>/${max}${d ? ` <em class="${d > 0 ? "up" : "down"}">${d > 0 ? "+" : "−"}${Math.abs(d)}</em>` : ""}</span></div>`;
}

const SHAPES: Record<Region, string> = {
  head: `<circle cx="40" cy="13" r="10"/>`,
  torso: `<path d="M27 26h26l-3 42H30z"/>`,
  // The figure faces the viewer, so its left side is on the right.
  rarm: `<path d="M24 27l-9 38 6 2 8-34z"/>`,
  larm: `<path d="M56 27l9 38-6 2-8-34z"/>`,
  rleg: `<path d="M30 71h9l-2 47h-8z"/>`,
  lleg: `<path d="M41 71h9l1 47h-8z"/>`,
};
const REGION_NAME: Record<Region, string> = { head: "Head", torso: "Torso", larm: "Left arm", rarm: "Right arm", lleg: "Left leg", rleg: "Right leg" };
const WOUND_CLASS = { Raw: "raw", Treated: "treated", "Medical-Healed": "healed", Permanent: "perm" } as const;

function body(h: Header): string {
  const worst = (r: Region) => (["Raw", "Treated", "Permanent", "Medical-Healed"] as const).find((t) => h.wounds.some((w) => w.tag === t && w.regions.includes(r)));
  const parts = (Object.keys(SHAPES) as Region[]).map((r) => {
    const t = worst(r);
    return `<g class="${t ? WOUND_CLASS[t] : ""}"><title>${REGION_NAME[r]}${t ? `: ${t}` : ""}</title>${SHAPES[r]}</g>`;
  }).join("");
  const list = h.wounds.length
    ? h.wounds.map((w) => `<li><span class="nlw-tag nlw-tag--${WOUND_CLASS[w.tag]}">${w.tag}</span> ${esc(w.text)}</li>`).join("")
    : `<li class="nlw-dim">No wounds.</li>`;
  return `<div class="nlw-body"><svg viewBox="0 0 80 122" role="img" aria-label="Wounds by body part">${parts}</svg><ul>${list}</ul></div>`;
}

const FAMILY: Partial<Record<Condition["key"], string>> = {
  hunger: "food", thirst: "water", awake: "sleep", pain: "blood", bleeding: "blood", injured: "blood", chakra: "chakra", panic: "mind", stress: "mind", sad: "mind", bored: "mind",
  wet: "water", cold: "water", hot: "food", sick: "sick", drunk: "sick", status: "sick",
};

function condition(c: Condition): string {
  const pips = [1, 2, 3, 4].map((i) => `<i class="${i <= c.level ? "on" : ""}"></i>`).join("");
  // A header flag clears on the header, so there is nothing to lower here.
  const mood = (MOODS as readonly string[]).includes(c.key) && c.why !== "header flag";
  return `<li class="nlw-cond lv${c.level} f-${FAMILY[c.key] ?? "misc"}">
    <div class="nlw-cond__h"><b>${esc(c.name)}</b><span class="nlw-pips" role="img" aria-label="Level ${c.level} of 4">${pips}</span>
    ${mood ? btn("line", "−", { line: `COND ${c.key} -1` }, "nlw-btn--sq") : ""}</div>
    ${c.effect ? `<div>${esc(c.effect)}</div>` : ""}${c.why ? `<div class="nlw-dim">${esc(c.why)}</div>` : ""}</li>`;
}

function needs(msg: StateMsg): string {
  const n = msg.view.state.needs;
  const item = (key: "hunger" | "thirst" | "awake", label: string, act: string, line: string) => {
    const left = Math.max(0, Math.min(100, 100 - (n[key] / NEED_STEPS[key][3]) * 100));
    return `<div class="nlw-need"><span>${label}</span><span class="nlw-bar__t"><i style="width:${left.toFixed(0)}%"></i></span><span class="nlw-dim">${Math.round(n[key])}h</span>${btn("line", act, { line })}</div>`;
  };
  return head("Needs") + item("hunger", "Food", "ATE", "ATE") + item("thirst", "Water", "DRANK", "DRANK") + item("awake", "Rest", "SLEPT", "SLEPT 8h");
}

function vitalsForm(h: Header): string {
  const n = (name: string, label: string, v: number | undefined) => `<label>${label}<input type="number" name="${name}" min="0" value="${v ?? 0}"></label>`;
  return form("vitals", "Correct vitals", `<div class="nlw-fields">${n("hp", "HP", h.hp?.now)}${n("hpmax", "HP max", h.hp?.max)}${h.chakra ? n("ck", "Chakra", h.chakra.now) + n("ckmax", "Chakra max", h.chakra.max) : ""}</div>`);
}

function status(msg: StateMsg, ui: Ui): string {
  const { state, conditions } = msg.view;
  const h = state.header!;
  const bars = [
    h.hp ? bar("HP", h.hp.now, h.hp.max, "hp", state.previous?.hp ?? null) : "",
    h.chakra ? bar("Chakra", h.chakra.now, h.chakra.max, "ck", state.previous?.chakra ?? null) : "",
    ...h.pools.map((p) => bar(p.name, p.now, p.max, "pool")),
  ].join("");
  const condForm = form("cond", "Set a condition", `<div class="nlw-fields">
    <label>Condition<select name="mood">${MOODS.map((m) => `<option value="${m}">${esc(DEFS[m].names[1])}</option>`).join("")}</select></label>
    <label>Level (0 clears)<input type="number" name="level" min="0" max="4" value="2"></label>
    <label class="wide">Why<input name="why" autocomplete="off"></label></div>`);
  return `${ui.editing === "vitals" ? vitalsForm(h) : head("Vitals", btn("edit", "EDIT", { target: "vitals" })) + bars}
    ${h.cursedSeal ? `<p class="nlw-note">Cursed Seal Lv ${h.cursedSeal} active: jutsu cost ×${h.cursedSeal === 2 ? "0.1" : "0.5"}, 5 HP a scene.</p>` : ""}
    ${ui.editing === "cond" ? condForm : head("Conditions", btn("edit", "ADD", { target: "cond" })) + (conditions.length ? `<ul class="nlw-conds">${conditions.map(condition).join("")}</ul>` : empty("In good shape."))}
    ${head("Body")}${body(h)}
    ${msg.settings.needs ? needs(msg) : ""}`;
}

/* ---------- sheet ---------- */

const STAT_NAME: Record<string, string> = { Nin: "Ninjutsu", Tai: "Taijutsu", Gen: "Genjutsu", Int: "Intelligence", Str: "Strength", Spd: "Speed", Sta: "Stamina", Seals: "Hand seals" };

function sheet(msg: StateMsg, ui: Ui): string {
  const { state, effective } = msg.view;
  const h = state.header!;
  const total = STATS.reduce((n, s) => n + (h.stats[s] ?? 0), 0);
  const stats = STATS.filter((s) => h.stats[s] !== undefined).map((s) => {
    const base = h.stats[s]!;
    const eff = effective[s] ?? base;
    const cells = Array.from({ length: 10 }, (_, i) => `<i class="${(i + 1) / 2 <= eff ? "on" : (i + 1) / 2 <= base ? "lost" : ""}"></i>`).join("");
    return `<div class="nlw-stat"><span>${STAT_NAME[s]}</span><span class="nlw-cells">${cells}</span><span class="nlw-stat__n">${eff < base ? `<s>${base}</s> <b class="down">${eff}</b>` : `<b>${base}</b>`}</span></div>`;
  }).join("");
  const statForm = form("stats", "Correct stats", `<div class="nlw-fields">${STATS.map((s) => `<label>${STAT_NAME[s]}<input type="number" name="${s}" min="0.5" max="5" step="0.5" value="${h.stats[s] ?? 0.5}"></label>`).join("")}</div>`);
  const styles = h.styles.map((s) => `<div class="nlw-stat"><span>${esc(s.name)}</span><span class="nlw-cells nlw-cells--5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < (s.progress ?? 0) ? "on" : ""}"></i>`).join("")}</span><span class="nlw-stat__n">${s.rank}</span></div>`).join("");
  return `<div class="nlw-id"><b>${esc(h.name)}</b>${row("Reserve", [h.tier, h.control && `${h.control} control`].filter(Boolean).join(" · "))}${row("Natures", h.natures.join(", "))}${row("Identity", h.identity.split(/ — /)[0]!.split("|").slice(1).join(" · "))}${row("Allegiance", h.allegiance)}</div>
    ${ui.editing === "stats" ? statForm : head(`Stats ${total}/40`, btn("edit", "EDIT", { target: "stats" })) + (stats || empty("The header has no Sheet line yet."))}
    ${head("Styles")}${styles || empty("No styles listed.")}`;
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
    j ? btn("line", "DELETE", { line: `-JUTSU ${j.name}` }, "nlw-btn--bad") : "", j ? { name: j.name } : {});
}

export const foundOptions = (results: CatalogEntry[]) => results.map((r) => `<option value="${esc(r.name)}">${esc([r.rank && `${r.rank}-rank`, r.nature].filter(Boolean).join(" · "))}</option>`).join("");

function jutsuCard(j: JutsuView, ui: Ui): string {
  if (ui.editing === `jutsu:${j.key}`) return `<li class="nlw-card">${jutsuForm(j, ui.shelf)}</li>`;
  const c = j.cost;
  const eff = c.efficiency ?? 0;
  const cost = c.standing === null ? `<span class="nlw-dim">No cost known</span>`
    : `<div class="nlw-eff"><span class="nlw-bar__t"><i class="${eff >= 90 ? "good" : eff >= 60 ? "mid" : "bad"}" style="width:${eff}%"></i></span><span>${eff}% efficient</span></div>
      <div class="nlw-cost"><b>${c.now ?? c.standing}</b> chakra${c.perClone ? ` +${c.perClone} a clone` : ""}${c.now !== c.standing ? ` (usually ${c.standing})` : ""}
      <span class="nlw-dim">${j.baseFrom === "rank" ? "about " : ""}${j.base} needed${c.factors.length ? `, ${c.factors.map((f) => `${f.label} ×${f.x}`).join(", ")}` : ", none wasted"}</span></div>`;
  const study = j.study ? `<div class="nlw-study"><span class="nlw-cells">${Array.from({ length: Math.min(12, j.study.need) }, (_, i) => `<i class="${i < j.study!.done ? "on" : ""}"></i>`).join("")}</span><span>${j.study.done}/${j.study.need} sessions</span></div>` : "";
  const state = !j.learned ? "" : c.blocks.length ? `<div class="nlw-bad">Can't cast: ${esc(c.blocks.join("; "))}</div>` : `<div class="${c.risks.length ? "nlw-warn" : "nlw-good"}">${c.casts === null ? "Ready" : `${c.casts} cast${c.casts === 1 ? "" : "s"} left`}${c.risks.length ? `; ${esc(c.risks.join("; "))}` : ""}</div>`;
  return `<li class="nlw-card" data-search-text="${esc(`${j.name} ${j.nature} ${j.kind} ${j.stage}`.toLowerCase())}">
    <div class="nlw-card__h"><span class="nlw-rank r-${j.rank ?? "x"}">${j.rank ?? "?"}</span><b>${esc(j.name)}</b>${j.stage === "Usable" ? "" : `<span class="nlw-tag nlw-tag--${j.stage.toLowerCase()}">${j.stage}</span>`}<span class="nlw-gap"></span>${btn("edit", "EDIT", { target: `jutsu:${j.key}` })}</div>
    ${j.learned || j.base !== null ? cost : ""}${study}${state}
    ${row("Nature", j.nature)}${row("Seals", j.seals)}${row("From", j.from)}
    ${j.learned ? "" : `<div class="nlw-acts">${btn("line", "STUDY +1", { line: `STUDY ${j.name} +1` })}${j.study && j.study.done >= j.study.need ? btn("line", "TEST CAST DONE", { line: `JUTSU ${j.name} | Unstable` }, "nlw-btn--main") : ""}</div>`}</li>`;
}

function jutsu(msg: StateMsg, ui: Ui): string {
  const all = msg.view.jutsu;
  const list = all.filter((j) => j.learned === (ui.shelf === "learned"));
  const seg = (id: Ui["shelf"], label: string) => `<button type="button" class="nlw-seg" data-act="shelf" data-shelf="${id}" aria-pressed="${ui.shelf === id}">${label} ${all.filter((j) => j.learned === (id === "learned")).length}</button>`;
  return `<div class="nlw-segs">${seg("learned", "Learned")}${seg("stored", "Stored")}</div>
    ${ui.editing === "jutsu:new" ? jutsuForm(null, ui.shelf) : `<div class="nlw-tools"><input data-filter aria-label="Filter jutsu" placeholder="Filter" value="${esc(ui.filter)}">${btn("edit", "ADD", { target: "jutsu:new" }, "nlw-btn--main")}</div>`}
    ${list.length ? `<ul class="nlw-cards">${list.map((j) => jutsuCard(j, ui)).join("")}</ul>` : empty(ui.shelf === "learned" ? "No learned jutsu yet. Techniques on the header's Signature appear here." : "Nothing stored. Scrolls, techniques seen in play and jutsu being studied go here.")}`;
}

/* ---------- world ---------- */

/** Gear without the counted tools and ryo, which have their own rows. */
const kit = (gear: string) => gear.split(/,(?!\d)\s*/).filter((g) => !/×\s*\d+|^Ry[oō]\b/i.test(g)).join(", ");

function world(msg: StateMsg): string {
  const s = msg.view.state;
  const h = s.header!;
  const log = [...s.log].reverse().slice(0, 40);
  return `<div class="nlw-id"><b>${esc(h.dateText)}</b><div>${h.transit ? `In transit: ${esc(h.transit)}` : esc(h.place.join(" → "))}</div></div>
    ${row("Phase", h.phase)}${row("Goal", h.objective)}${row("Chapter", h.chapter)}${row("Arc", h.token)}
    ${head("Scene")}${row("Now", h.scene)}${row("Hooks", h.hooks)}${h.quests.map((q) => row("Quest", q)).join("")}
    ${head("Gear")}${h.tools.length ? `<div class="nlw-chips">${h.tools.map((t) => `<span class="${t.count === 0 ? "out" : t.count <= 2 ? "few" : ""}">${esc(t.name)} ×${t.count}</span>`).join("")}</div>` : ""}${row("Ryo", h.ryo === null ? "" : h.ryo.toLocaleString("en-US"))}${row("Kit", kit(h.gear))}${row("Party", h.party)}
    ${head("Ledger")}${log.length ? log.map((l) => row(l.day, l.text)).join("") : empty("Lasting changes show here once the card writes a [LEDGER] line.")}`;
}

/* ---------- saves ---------- */

function saveCard(s: SaveMeta, chatId: string, confirming: boolean): string {
  const when = new Date(s.at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  return `<li class="nlw-card"><div class="nlw-card__h"><b>${esc(s.label || s.place || "World State")}</b>${s.auto ? `<span class="nlw-tag">Auto</span>` : ""}${s.chatId === chatId ? "" : `<span class="nlw-tag">Other chat</span>`}</div>
    <div class="nlw-dim">${esc([s.name, s.day === null ? "" : `Day ${s.day}`, s.place, when].filter(Boolean).join(" · "))}</div>
    <div class="nlw-acts">${btn("save.resume", "RESUME", { id: s.id }, "nlw-btn--main")}${btn("save.copy", "COPY", { id: s.id })}<span class="nlw-gap"></span>${btn("save.delete", confirming ? "DELETE FOR GOOD?" : "DELETE", { id: s.id }, "nlw-btn--bad")}</div></li>`;
}

function settings(s: Settings): string {
  const check = (k: keyof Settings, label: string) => `<label class="nlw-set"><span>${label}</span><input type="checkbox" data-setting="${k}"${s[k] ? " checked" : ""}></label>`;
  return `${head("Settings")}${check("inject", "Tell the AI the tracked state")}${check("includeSyntax", "Ask the AI to report meals, moods and jutsu")}${check("needs", "Hunger, thirst and tiredness")}
    <label class="nlw-set"><span>How fast needs build</span><select data-setting="pace">${[[0.5, "Relaxed"], [1, "Normal"], [1.5, "Harsh"]].map(([v, l]) => `<option value="${v}"${s.pace === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>
    ${check("autosave", "Save each new in-world day")}${check("hideInChat", "Hide the tracker footer in chat")}`;
}

function saves(msg: StateMsg, ui: Ui): string {
  const edits = [...msg.edits].reverse().slice(0, 10);
  return `<form class="nlw-tools" data-form="save"><input name="label" aria-label="Save name" placeholder="Name this save" maxlength="80" autocomplete="off"><button type="submit" class="nlw-btn nlw-btn--main">SAVE</button></form>
    ${msg.saves.length ? `<ul class="nlw-cards">${msg.saves.map((s) => saveCard(s, msg.chatId, ui.confirming === s.id)).join("")}</ul>` : empty("No saves yet.")}
    <p class="nlw-note">Resume puts the save in the message box. Open a new chat with the Naruto card first, then send it.</p>
    ${ui.editing === "import" ? form("import", "Import a save", `<textarea name="text" rows="5" aria-label="Save text" placeholder="===NARUTO_CAMPAIGN_SAVE==="></textarea>`) : btn("edit", "IMPORT A SAVE", { target: "import" })}
    ${edits.length ? head("Your edits") + edits.map((e) => `<div class="nlw-row"><span class="nlw-v">${esc(e.lines.join("; "))}</span>${btn("undo", "UNDO", { id: e.id })}</div>`).join("") : ""}
    ${settings(msg.settings)}`;
}

/* ---------- frame ---------- */

function form(kind: string, title: string, inner: string, extra = "", data: Record<string, string> = {}): string {
  return `<form class="nlw-form" data-form="${kind}"${Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("")}><b>${esc(title)}</b>${inner}<p class="nlw-bad" role="alert" hidden></p>
    <div class="nlw-acts"><button type="submit" class="nlw-btn nlw-btn--main">SAVE</button>${btn("cancel", "CANCEL")}<span class="nlw-gap"></span>${extra}</div></form>`;
}

export function render(msg: StateMsg, ui: Ui): string {
  const past = msg.turn < msg.totalTurns;
  const nav = msg.totalTurns ? `<div class="nlw-nav">${btn("prev", "‹", {}, "nlw-btn--sq").replace("<button", `<button aria-label="Earlier reply"${msg.turn <= 1 ? " disabled" : ""}`)}<span>Reply ${msg.turn} of ${msg.totalTurns}</span>${btn("next", "›", {}, "nlw-btn--sq").replace("<button", `<button aria-label="Later reply"${past ? "" : " disabled"}`)}${past ? btn("latest", "LATEST") : ""}</div>` : "";
  const tabs = `<div class="nlw-tabs" role="tablist">${TABS.map((t) => `<button type="button" role="tab" data-act="tab" data-tab="${t}" aria-selected="${ui.tab === t}">${t}</button>`).join("")}</div>`;
  const has = !!msg.view.state.header;
  const checks = msg.view.checks.length && ui.tab !== "saves" ? `<details class="nlw-checks"><summary>${msg.view.checks.length} thing${msg.view.checks.length === 1 ? "" : "s"} to check</summary><ul>${msg.view.checks.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></details>` : "";
  const inner = ui.tab === "saves" ? saves(msg, ui)
    : !has ? empty("No World State in this chat yet. It appears after the Naruto card's first gameplay reply.")
    : ui.tab === "status" ? status(msg, ui) : ui.tab === "sheet" ? sheet(msg, ui) : ui.tab === "jutsu" ? jutsu(msg, ui) : world(msg);
  return `<div class="nlw-top">${tabs}${nav}</div>${ui.notice ? `<p class="nlw-note" role="status">${esc(ui.notice)}</p>` : ""}${past ? `<p class="nlw-note">You're looking at an earlier reply. Edits apply to the latest one.</p>` : ""}${checks}<div role="tabpanel">${inner}</div>`;
}

const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
export const STYLES = `
.nlw{--a:#c792ea;--t:#e2e8f0;--t2:#cbd5e1;--m:#94a3b8;--line:rgba(255,255,255,.09);--red:#ff5c7a;--amber:#ffd166;--green:#7ee787;--blue:#6fd3ff;
  display:flex;flex-direction:column;height:100%;min-height:0;box-sizing:border-box;font:12px/1.5 ${MONO};color:var(--t);background:linear-gradient(180deg,#0f1118,#090a0f);border:1px solid rgba(199,146,234,.18);border-radius:8px}
.nlw *{box-sizing:border-box}
.nlw-head{display:flex;align-items:center;gap:8px;flex:none;padding:8px 8px 8px 14px;cursor:move;border-bottom:1px solid var(--line);font-size:11px;font-weight:800;letter-spacing:.1em}
.nlw-head span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nlw-head span::before,.nlw-h::before{content:"// ";color:var(--a);white-space:pre}
.nlw-pill{width:100%;height:100%;padding:0 14px;border:0;background:none;color:var(--t);font:800 11px ${MONO};letter-spacing:.08em;text-align:left;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nlw-pill::before{content:"";display:inline-block;width:7px;height:7px;margin-right:9px;border-radius:50%;background:var(--a)}
.nlw-scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 12px 14px;scrollbar-width:thin;scrollbar-color:rgba(199,146,234,.35) transparent}
.nlw button:focus-visible,.nlw input:focus-visible,.nlw select:focus-visible,.nlw textarea:focus-visible,.nlw summary:focus-visible{outline:2px solid var(--a);outline-offset:1px}
.nlw ul{list-style:none;margin:0;padding:0}
.nlw-top{position:sticky;top:0;z-index:2;margin:0 -12px 8px;padding:8px 12px;background:#0d0f15;border-bottom:1px solid var(--line)}
.nlw-tabs,.nlw-segs{display:flex;gap:4px}
.nlw-tabs button,.nlw-seg{flex:1;min-height:28px;padding:4px 2px;border:1px solid var(--line);border-radius:5px;background:rgba(255,255,255,.025);color:var(--m);font:800 10.5px ${MONO};letter-spacing:.06em;text-transform:uppercase;cursor:pointer}
.nlw-tabs button[aria-selected=true],.nlw-seg[aria-pressed=true]{color:var(--a);background:rgba(199,146,234,.14);border-color:rgba(199,146,234,.45)}
.nlw-nav{display:flex;align-items:center;gap:6px;margin-top:6px;font-size:11px;color:var(--m)}
.nlw-btn{min-height:24px;padding:2px 9px;border:1px solid var(--line);border-radius:5px;background:rgba(255,255,255,.04);color:var(--m);font:700 10.5px ${MONO};cursor:pointer;white-space:nowrap}
.nlw-btn:hover:not(:disabled){color:var(--a);border-color:rgba(199,146,234,.45)}
.nlw-btn:disabled{opacity:.35;cursor:default}
.nlw-btn--main{color:var(--a);background:rgba(199,146,234,.16);border-color:rgba(199,146,234,.45)}
.nlw-btn--bad:hover:not(:disabled){color:var(--red);border-color:var(--red)}
.nlw-btn--sq{width:24px;padding:0}
.nlw-gap{flex:1}
.nlw-dim{color:var(--m)}.nlw-bad{color:var(--red);margin:0}.nlw-warn{color:var(--amber)}.nlw-good{color:var(--green)}
.nlw-empty{margin:0;padding:10px 0;color:var(--m)}
.nlw-note{margin:8px 0;padding:6px 9px;border-radius:5px;background:rgba(199,146,234,.08);color:var(--t2)}
.nlw-h{display:flex;align-items:center;margin:14px 0 6px;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
.nlw-bar,.nlw-need{display:grid;grid-template-columns:5.6em 1fr auto;gap:8px;align-items:center;margin:5px 0}
.nlw-need{grid-template-columns:4em 1fr 2.6em 5.2em}
.nlw-bar__l{overflow-wrap:anywhere;color:var(--t2)}
.nlw-bar__t{display:block;height:9px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden}
.nlw-bar__t i{display:block;height:100%;border-radius:3px;background:var(--a)}
.nlw-bar__n{color:var(--m);font-variant-numeric:tabular-nums}.nlw-bar__n b{color:var(--t)}
.nlw-bar__n em{font-style:normal}.up{color:var(--green)}.down{color:var(--red)}
.nlw-bar--hp i{background:#ff6b81}.nlw-bar--ck i{background:var(--blue)}.nlw-bar--pool i{background:#ff9f5a}
.nlw-bar.low .nlw-bar__n b{color:var(--red)}
.nlw-need .nlw-bar__t i{background:var(--green)}
.nlw-conds{display:grid;gap:5px}
.nlw .nlw-cond{--f:var(--m);padding:6px 9px;border:1px solid var(--line);border-radius:6px;background:color-mix(in srgb,var(--f) 5%,transparent)}
.nlw .nlw-cond.lv3{border-color:color-mix(in srgb,var(--f) 45%,transparent);background:color-mix(in srgb,var(--f) 11%,transparent)}
.nlw .nlw-cond.lv4{border-color:var(--f);background:color-mix(in srgb,var(--f) 20%,transparent)}
.nlw .f-food{--f:#ffb35c}.nlw .f-water{--f:#6fd3ff}.nlw .f-sleep{--f:#a5b4fc}.nlw .f-blood{--f:#ff5c7a}.nlw .f-chakra{--f:#5ea2ff}.nlw .f-mind{--f:#c792ea}.nlw .f-sick{--f:#9be36b}
.nlw-cond__h{display:flex;align-items:center;gap:8px}.nlw-cond__h b{flex:1;color:color-mix(in srgb,var(--f) 60%,#fff)}
.nlw-pips{display:flex;gap:3px}.nlw-pips i{width:9px;height:9px;border-radius:2px;background:rgba(255,255,255,.1)}.nlw-pips i.on{background:var(--f)}
.nlw-body{display:flex;gap:12px;align-items:flex-start}.nlw-body svg{width:76px;flex:none}.nlw-body ul{flex:1;min-width:0;display:grid;gap:5px}
.nlw-body g{fill:rgba(255,255,255,.1);stroke:rgba(255,255,255,.22)}
.nlw-body g.raw{fill:var(--red);stroke:var(--red)}.nlw-body g.treated{fill:var(--amber);stroke:var(--amber)}.nlw-body g.healed{fill:rgba(126,231,135,.4);stroke:var(--green)}.nlw-body g.perm{fill:#64748b;stroke:#94a3b8}
.nlw-tag{display:inline-block;padding:0 6px;border:1px solid var(--line);border-radius:4px;font-size:10.5px;color:var(--m);white-space:nowrap}
.nlw-tag--raw,.nlw-tag--unstable{color:var(--red);border-color:var(--red)}.nlw-tag--treated,.nlw-tag--studying{color:var(--amber);border-color:var(--amber)}.nlw-tag--healed,.nlw-tag--mastered{color:var(--green);border-color:var(--green)}
.nlw-row{display:grid;grid-template-columns:6.4em 1fr;gap:8px;padding:2px 0}.nlw-row>.nlw-v:first-child{grid-column:1}.nlw-row:has(>.nlw-v:first-child){grid-template-columns:1fr auto}
.nlw-k{color:var(--m)}.nlw-v{min-width:0;color:var(--t2);overflow-wrap:anywhere}
.nlw-id{margin-top:4px;overflow-wrap:anywhere}.nlw-id>b{font-size:14px}
.nlw-stat{display:grid;grid-template-columns:8em 1fr 5em;gap:8px;align-items:center;padding:2px 0}.nlw-stat>span:first-child{overflow-wrap:anywhere;color:var(--t2)}.nlw-stat__n{text-align:right}.nlw-stat__n s{color:var(--m)}
.nlw-cells{display:flex;gap:2px;flex:1}.nlw-cells i{flex:1;height:8px;border-radius:2px;background:rgba(255,255,255,.08)}.nlw-cells i.on{background:var(--a)}.nlw-cells i.lost{background:rgba(255,92,122,.45)}
.nlw-segs{margin-bottom:8px}.nlw-tools{display:flex;gap:6px;margin-bottom:8px}.nlw-tools input{flex:1;min-width:0}
.nlw-cards{display:grid;gap:7px}.nlw-card{padding:8px 10px;border:1px solid var(--line);border-radius:7px;background:rgba(255,255,255,.025)}.nlw-card[hidden]{display:none}
.nlw-card__h{display:flex;align-items:center;gap:7px;margin-bottom:4px}.nlw-card__h b{min-width:0;overflow-wrap:anywhere}
.nlw-rank{flex:none;width:20px;height:20px;border-radius:4px;text-align:center;font-weight:800;line-height:20px;color:#0f1118;background:#94a3b8}
.r-S{background:#ff6b81}.r-A{background:#ff9f5a}.r-B{background:#c792ea}.r-C{background:#6fd3ff}.r-D{background:#7ee787}
.nlw-eff,.nlw-study{display:flex;align-items:center;gap:8px}.nlw-eff .nlw-bar__t{flex:1}.nlw-eff i.good{background:var(--green)}.nlw-eff i.mid{background:var(--amber)}.nlw-eff i.bad{background:var(--red)}
.nlw-cost .nlw-dim{display:block}
.nlw-acts{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px}
.nlw-chips{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:4px}.nlw-chips span{padding:1px 7px;border:1px solid var(--line);border-radius:4px}.nlw-chips .few{color:var(--amber);border-color:var(--amber)}.nlw-chips .out{color:var(--red);border-color:var(--red)}
.nlw-checks{margin:6px 0;color:var(--amber)}.nlw-checks summary{cursor:pointer}.nlw-checks li{color:var(--t2);padding:2px 0}
.nlw-form{display:grid;gap:8px;margin:8px 0}.nlw-form>b{color:var(--a)}
.nlw-fields{display:grid;grid-template-columns:1fr 1fr;gap:8px}.nlw-fields label{display:grid;gap:3px;min-width:0;color:var(--m);font-size:11px}.nlw-fields .wide{grid-column:1/-1}
.nlw input:not([type=checkbox]),.nlw select,.nlw textarea{width:100%;padding:5px 7px;border:1px solid var(--line);border-radius:5px;background:#090a0f;color:var(--t);font:12px ${MONO}}
.nlw-set{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05)}.nlw .nlw-set select{width:auto}.nlw input[type=checkbox]{width:16px;height:16px;accent-color:var(--a)}
`;
