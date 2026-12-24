import type { SpindleFrontendContext } from "lumiverse-spindle-types";
import { clashFrom, clashOf, type Clash } from "./frontend/clash";
import { STYLES } from "./frontend/styles";
import { lookKey, sameAsBoth, setEye, setField } from "./frontend/lookform";
import { applyView, AT_HOME, clampView, freePictures, goBack, goTo, searchResults, viewOf, type MapInfo, type MapUi } from "./frontend/map";
import { foundOptions, powerCards, render, renderEmpty, renderFoot, renderHud, renderPill, renderTabs, urgentCount, SIZES, SORTS, TABS, type Size, type StateMsg, type Tab, type Ui } from "./frontend/view";
import type { CatalogEntry } from "./shared/catalog";
import { natureOf } from "./shared/clash";
import { cleanLook, type Side } from "./shared/looks";
import type { Layer } from "./shared/places";
import type { BackendToFrontend, FrontendToBackend } from "./shared/protocol";
import { STATS, type Region, type Settings } from "./shared/types";

const UI_KEY = "naruto_living_world.ui.v1";
const OPEN: Record<Size, { width: number; height: number }> = { small: { width: 350, height: 520 }, medium: { width: 420, height: 660 }, large: { width: 540, height: 860 } };
const PILL = { width: 260, height: 42 };

interface Prefs { collapsed: boolean; tab: Tab; size: Size; sort: Ui["sort"]; open: Record<string, boolean>; x?: number; y?: number }

function loadPrefs(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(UI_KEY) ?? "{}") as Partial<Prefs>;
    return { collapsed: !!p.collapsed, tab: TABS.includes(p.tab as Tab) ? (p.tab as Tab) : "status", size: SIZES.find((s) => s === p.size) ?? "medium", sort: SORTS.find((s) => s === p.sort) ?? "Rank", open: p.open && typeof p.open === "object" ? p.open : {}, x: p.x, y: p.y };
  } catch {
    return { collapsed: false, tab: "status", size: "medium", sort: "Rank", open: {} };
  }
}

const whereabouts = (m: StateMsg | null) => [m?.view.state.header?.transit, ...(m?.view.state.header?.place ?? [])].join("→");
const viewport = () => ({ w: window.innerWidth || 1024, h: window.innerHeight || 768 });
function sizeFor(collapsed: boolean, size: Size) {
  const { w, h } = viewport();
  return collapsed ? PILL : { width: Math.min(OPEN[size].width, w - 16), height: Math.min(OPEN[size].height, h - 96) };
}
function clampPos(x: number, y: number, size: { width: number; height: number }) {
  const { w, h } = viewport();
  return { x: Math.max(8, Math.min(x, w - size.width - 8)), y: Math.max(8, Math.min(y, h - size.height - 8)) };
}

export function setup(ctx: SpindleFrontendContext) {
  const prefs = loadPrefs();
  const size = sizeFor(prefs.collapsed, prefs.size);
  const widget = ctx.ui.createFloatWidget({
    ...size, initialPosition: clampPos(prefs.x ?? 16, prefs.y ?? 80, size), snapToEdge: false, tooltip: "Naruto Living World",
  });
  const root = widget.root;
  root.style.height = "100%"; // the host leaves it at auto height, and then nothing scrolls
  const style = document.createElement("style");
  style.textContent = STYLES;
  const shell = document.createElement("div");
  shell.className = "nlw";
  root.replaceChildren(style, shell);

  const ui: Ui = { tab: prefs.tab, shelf: "learned", filter: "", sort: prefs.sort, ready: false, open: prefs.open, size: prefs.size, part: null, undo: null, editing: null, look: null, clash: null, notice: "", confirming: null, map: { ...AT_HOME } };
  let chatId: string | null = null;
  let viewTurn: number | undefined;
  let last: StateMsg | null = null;
  /** The last state as text, to tell when a refresh brings nothing new. */
  let shown = "";
  let message = "Loading…";
  let disposed = false;
  let searchTimer: ReturnType<typeof setTimeout> | undefined;
  /** An edit was sent; keep its form open until the backend accepts it. */
  let pending = false;
  const scrolls: Partial<Record<Tab, number>> = {};

  const send = (msg: FrontendToBackend) => ctx.sendToBackend(msg);
  const persist = () => {
    try {
      localStorage.setItem(UI_KEY, JSON.stringify({ ...prefs, tab: ui.tab, size: ui.size, sort: ui.sort, open: ui.open }));
    } catch { /* private window: position just isn't remembered */ }
  };
  function applyFilter(): void {
    const q = shell.querySelector("[data-filter]") ? ui.filter.trim().toLowerCase() : "";
    let shown = 0;
    for (const el of shell.querySelectorAll<HTMLElement>("[data-search-text]")) {
      el.hidden = !!q && !el.dataset.searchText!.includes(q);
      if (!el.hidden) shown++;
    }
    const none = shell.querySelector<HTMLElement>("[data-none]");
    if (none) none.hidden = !q || shown > 0;
  }

  function paint(): void {
    if (prefs.collapsed) {
      shell.innerHTML = renderPill(last);
      return;
    }
    const top = shell.querySelector(".nlw-scroll")?.scrollTop ?? 0;
    shell.innerHTML = `${renderHud(last)}${renderTabs(ui.tab, last ? urgentCount(last) : 0)}<div class="nlw-scroll">${last ? render(last, ui) : renderEmpty(message)}</div>${renderFoot(last, !!ui.open.checks)}`;
    shell.querySelector(".nlw-scroll")!.scrollTop = top;
    applyFilter();
    sizeMap();
  }

  /** Redraw only the card being edited. `form` too, unless a colour picker is open in it. */
  function redraw(form = true): void {
    const old = shell.querySelector(".nlw-pow.editing");
    if (!old || !last?.view.state.header) return;
    const box = document.createElement("div");
    box.innerHTML = powerCards(last, ui, true);
    const card = box.firstElementChild!;
    if (form) old.replaceWith(card);
    else old.querySelector(".nlw-art")!.replaceWith(card.querySelector(".nlw-art")!);
  }
  /* ---------- clash helper ---------- */

  /** What the jutsu book last found, and whether the enemy's technique is still being typed. */
  let found: CatalogEntry[] = [];
  let naming = false;
  function setClash(change: Partial<Clash>, focus: string): void {
    ui.clash = { ...clashOf(last!.view, ui.clash), ...change };
    paint();
    shell.querySelector<HTMLElement>(`.nlw-cl ${focus}`)?.focus({ preventScroll: true });
  }
  /** Take the rank and nature from the book once the typed name is one of its techniques. */
  function matchClash(): void {
    const e = naming && ui.clash && found.find((x) => x.name.toLowerCase() === ui.clash!.name.trim().toLowerCase());
    if (!e) return;
    naming = false;
    setClash({ name: e.name, rank: e.rank, nature: natureOf(e.nature) }, "[data-clash-name]");
  }

  let drawing = 0;
  const under = () => (shell.querySelector<HTMLElement>(".nlw-pow.editing")?.dataset.base ?? "").split(" ").filter(Boolean);
  /** Change the design, then give the same control the focus back in the new form. */
  function relook(change: () => void, focus: string): void {
    change();
    redraw();
    shell.querySelector<HTMLElement>(`.nlw-look ${focus}`)?.focus({ preventScroll: true });
  }
  function lookInput(el: HTMLInputElement): void {
    const e = ui.look!, field = el.dataset.look!;
    if (el.type !== "color") return relook(() => setField(e, field, el.value, under()), `[data-look="${field}"]`);
    setField(e, field, el.value, under());
    const back = el.closest("div")!.querySelector<HTMLElement>(`button[data-value=""]`);
    if (back) back.hidden = false;
    for (const b of el.closest("div")!.querySelectorAll("[aria-pressed=true]")) b.setAttribute("aria-pressed", "false");
    // A dragged colour fires far more often than the screen refreshes.
    drawing ||= requestAnimationFrame(() => { drawing = 0; redraw(false); });
  }

  /* ---------- map ---------- */

  const mapInfo = (): MapInfo | null => (last?.view.state.header ? { header: last.view.state.header, journey: last.view.state.journey } : null);
  const mapSvg = () => shell.querySelector<SVGSVGElement>(".nlw-atlas__svg");
  function sizeMap(): void {
    const svg = mapSvg();
    const info = mapInfo();
    if (svg && info) applyView(svg, viewOf(info, ui.map), { width: svg.clientWidth, height: svg.clientHeight });
  }
  /** Move or zoom without repainting. `at` is the point that stays still, from -0.5 to 0.5 of the box. */
  function moveMap(dx: number, dy: number, zoom = 1, at = { x: 0, y: 0 }): void {
    const svg = mapSvg();
    const info = mapInfo();
    if (!svg || !info) return;
    const v = viewOf(info, ui.map);
    const ratio = svg.clientHeight / (svg.clientWidth || 1);
    const w = clampView(ui.map.layer, { ...v, w: v.w / zoom }).w;
    ui.map.view = clampView(ui.map.layer, { x: v.x + dx + at.x * (v.w - w), y: v.y + dy + at.y * ratio * (v.w - w), w });
    sizeMap();
  }
  function pickPlace(name: string): void {
    const info = mapInfo();
    if (!info) return;
    const view = viewOf(info, ui.map); // the part of the map to come back to
    const to = goTo(ui.map.layer, name, view);
    openMap(to.layer !== ui.map.layer ? to : { ...ui.map, view, pick: name });
  }
  const focusPlace = (name: string) =>
    [...shell.querySelectorAll<SVGGElement>("[data-place]")].find((g) => g.dataset.place === name)?.focus({ preventScroll: true });
  /** Go into a place or back out of it; the map is above the card its links sit in. */
  function openMap(to: MapUi, left?: string): void {
    ui.map = to;
    paint();
    shell.querySelector(".nlw-scroll")!.scrollTop = 0;
    shell.querySelector(".nlw-atlas")?.classList.add(left ? "out" : "in");
    if (left) focusPlace(left);
    else shell.querySelector<HTMLElement>('[data-act="map.back"]')?.focus({ preventScroll: true });
  }

  const fingers = new Map<number, { x: number; y: number }>();
  let dragged = 0;
  const onMapDown = (e: PointerEvent) => {
    const box = (e.target as Element).closest("[data-map]");
    if (!box || (e.target as Element).closest("button") || e.button !== 0) return;
    e.preventDefault(); // tells the host this press isn't a window drag
    if (!fingers.size) dragged = 0;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const onMapMove = (e: PointerEvent) => {
    const was = fingers.get(e.pointerId);
    const svg = mapSvg();
    const info = mapInfo();
    if (!was || !svg || !info) return;
    const box = svg.getBoundingClientRect();
    const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
    const unit = viewOf(info, ui.map).w / (box.width || 1);
    const share = other ? 0.5 : 1; // two fingers each move the middle by half
    dragged += Math.hypot(e.clientX - was.x, e.clientY - was.y);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dragged < 4) return;
    const gap = other ? Math.hypot(was.x - other.x, was.y - other.y) : 0;
    const zoom = other && gap > 10 ? Math.hypot(e.clientX - other.x, e.clientY - other.y) / gap : 1;
    const mid = other ? { x: ((e.clientX + other.x) / 2 - box.left) / box.width - 0.5, y: ((e.clientY + other.y) / 2 - box.top) / box.height - 0.5 } : undefined;
    moveMap(-(e.clientX - was.x) * unit * share, -(e.clientY - was.y) * unit * share, zoom, mid);
  };
  const onMapUp = (e: PointerEvent) => void fingers.delete(e.pointerId);
  const onWheel = (e: WheelEvent) => {
    const svg = (e.target as Element).closest("[data-map]") && mapSvg();
    if (!svg) return;
    e.preventDefault();
    const box = svg.getBoundingClientRect();
    moveMap(0, 0, Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) / 400), { x: (e.clientX - box.left) / box.width - 0.5, y: (e.clientY - box.top) / box.height - 0.5 });
  };

  function request(): void {
    const next = ctx.getActiveChat().chatId;
    if (next !== chatId) {
      chatId = next;
      last = null;
      shown = "";
      viewTurn = undefined;
      pending = false;
      Object.assign(ui, { editing: null, notice: "", confirming: null, part: null, filter: "", clash: null, map: { ...AT_HOME } });
      message = chatId ? "Loading…" : "Open a chat to see your shinobi.";
      paint();
    }
    if (chatId) send({ type: "nlw:get", chatId, turn: viewTurn });
  }

  /** Several events follow one reply; ask once, and not at all while the page is out of sight. */
  let asking: ReturnType<typeof setTimeout> | undefined;
  let missed = false;
  function refresh(): void {
    missed = document.hidden;
    clearTimeout(asking);
    if (!missed) asking = setTimeout(request, 150);
  }
  const onSight = () => { if (missed && !document.hidden) refresh(); };

  function collapse(collapsed: boolean): void {
    prefs.collapsed = collapsed;
    const next = sizeFor(collapsed, ui.size);
    widget.setSize(next.width, next.height);
    const at = widget.getPosition();
    const pos = clampPos(at.x, at.y, next);
    widget.moveTo(pos.x, pos.y);
    Object.assign(prefs, pos);
    persist();
    paint();
    shell.querySelector<HTMLButtonElement>("button")?.focus();
  }

  function fail(text: string): void {
    pending = false;
    const slot = shell.querySelector<HTMLElement>(".nlw-form [role=alert]");
    if (slot) {
      slot.textContent = text;
      slot.hidden = false;
      return;
    }
    ui.notice = text;
    message = text;
    paint();
  }

  /** Put a card command in the message box; the player sends it. */
  async function say(text: string): Promise<void> {
    if (ctx.composer?.getState().mounted) {
      if (ctx.composer.getState().text.trim()) return fail("The message box already has text. Clear it, then try again.");
      ctx.composer.setText(text);
      ctx.composer.focus();
      ui.notice = `"${text}" is in the message box. Change it if you like, then send it.`;
    } else ui.notice = `Send "${text}" in the chat.`;
    if (!disposed) paint();
  }

  async function useSave(text: string, use: "resume" | "copy"): Promise<void> {
    if (use === "resume" && ctx.composer?.getState().mounted) {
      if (ctx.composer.getState().text.trim()) return fail("The message box already has text. Clear it, then press Resume again.");
      ctx.composer.setText(text);
      ctx.composer.focus();
      ui.notice = "The save is in the message box. Send it to continue from there.";
    } else {
      try {
        await navigator.clipboard.writeText(text);
        ui.notice = use === "resume" ? "Copied. Paste it into a new chat and send it." : "Save copied.";
      } catch {
        return fail("The browser blocked copying. Allow clipboard access and try again.");
      }
    }
    if (!disposed) paint();
  }

  const offs: Array<() => void> = [
    // A resumed save carries this extension's own block; keep it out of the chat view.
    ctx.messages.registerTagInterceptor({ tagName: "shinobi", removeFromMessage: true }, () => {}),
    ctx.onBackendMessage((raw) => {
      if (disposed) return;
      const msg = raw as BackendToFrontend;
      switch (msg.type) {
        case "nlw:state":
          if (msg.chatId !== chatId) return;
          // The scene moved: let the map follow it again.
          if (whereabouts(msg) !== whereabouts(last)) ui.map = { ...AT_HOME };
          if (last && last.turn !== msg.turn) ui.clash = null; // a new exchange, a new technique
          const known = new Set(last?.edits.map((x) => x.id));
          const text = JSON.stringify(msg);
          const same = text === shown && !pending;
          shown = text;
          last = msg;
          if (same) return; // nothing to redraw
          if (pending) {
            pending = false;
            ui.editing = null;
            // An import finishes here too, and adds no edit.
            ui.undo = msg.edits.find((x) => !known.has(x.id))?.id ?? null;
            if (ui.undo) ui.notice = "Edit saved.";
          }
          // Don't wipe a half-filled form; it repaints when the form closes.
          if (!ui.editing || !shell.querySelector(".nlw-form")) paint();
          break;
        case "nlw:changed": if (msg.chatId === chatId) refresh(); break;
        case "nlw:save.text": void useSave(msg.text, msg.use); break;
        case "nlw:found": {
          const list = shell.querySelector("#nlw-found");
          if (list) list.innerHTML = foundOptions(msg.results);
          found = msg.results;
          matchClash();
          break;
        }
        case "nlw:notice": ui.notice = msg.message; if (!ui.editing) paint(); break;
        case "nlw:error": fail(msg.message); break;
      }
    }),
    widget.onDragEnd((pos) => {
      Object.assign(prefs, { x: pos.x, y: pos.y });
      persist();
    }),
  ];
  for (const [event, run] of [["CHAT_SWITCHED", request], ["GENERATION_ENDED", refresh]] as const) {
    try {
      offs.push(ctx.events.on(event, run));
    } catch { /* not offered by this host; backend pushes still refresh */ }
  }

  function edit(lines: string[]): void {
    if (!chatId) return;
    pending = true;
    viewTurn = undefined;
    send({ type: "nlw:edit", chatId, lines });
  }

  /** Show a body part's wounds beside the figure; picking it again brings the conditions back. */
  function pickPart(part: Region): void {
    ui.part = ui.part === part ? null : part;
    paint();
    shell.querySelector<SVGGElement>(`.part[data-part="${part}"]`)?.focus({ preventScroll: true });
  }

  /** Let the paper down when a player opens a scroll; repaints leave open ones alone. */
  function unroll(scroll: HTMLDetailsElement): void {
    requestAnimationFrame(() => {
      const paper = scroll.querySelector<HTMLElement>(".nlw-scroll-j__paper>*");
      if (!scroll.open || !paper || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
      paper.animate([{ height: "0px", paddingTop: "0px", paddingBottom: "0px" }, { height: `${paper.offsetHeight}px` }], { duration: 240, easing: "ease-out" });
    });
  }

  const onClick = (e: Event) => {
    const scroll = (e.target as HTMLElement).closest("summary.nlw-scroll-j__top")?.parentElement as HTMLDetailsElement | undefined;
    if (scroll) return void (scroll.open || unroll(scroll));
    const part = (e.target as HTMLElement).closest<SVGGElement>("[data-part]");
    if (part) return pickPart(part.dataset.part as Region);
    const spot = (e.target as HTMLElement).closest<SVGGElement>("[data-place]");
    if (spot) return void (dragged < 4 && pickPlace(spot.dataset.place!));
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-act]");
    if (!b || b.disabled) return;
    const act = b.dataset.act!;
    if (act === "expand" || act === "collapse") return collapse(act === "collapse");
    if (act !== "save.delete") ui.confirming = null;
    ui.notice = "";
    ui.undo = null;
    switch (act) {
      case "tab":
        scrolls[ui.tab] = shell.querySelector(".nlw-scroll")!.scrollTop;
        // The filter box is shared; a word typed for jutsu shouldn't hide ledger lines.
        Object.assign(ui, { tab: b.dataset.tab as Tab, editing: null, filter: b.dataset.tab === ui.tab ? ui.filter : "" });
        persist();
        paint();
        shell.querySelector(".nlw-scroll")!.scrollTop = scrolls[ui.tab] ?? 0;
        return shell.querySelector<HTMLElement>(`[role=tab][data-tab="${ui.tab}"]`)?.focus();
      case "checks":
        ui.open.checks = !ui.open.checks;
        persist();
        paint();
        return shell.querySelector<HTMLElement>("[data-act=checks]")?.focus();
      case "part.all": ui.part = null; return paint();
      case "who": {
        const name = b.dataset.name!;
        ui.who = b.getAttribute("aria-expanded") === "true" ? null : name;
        paint();
        return [...shell.querySelectorAll<HTMLElement>("[data-act=who]")].find((x) => x.dataset.name === name)?.focus({ preventScroll: true });
      }
      case "size":
        ui.size = b.dataset.size as Size;
        return collapse(false);
      case "shelf": Object.assign(ui, { shelf: b.dataset.shelf, editing: null }); return paint();
      case "edit": {
        ui.editing = b.dataset.target === "vitals" && ui.editing === "vitals" ? null : b.dataset.target!; // the pencil closes its form too
        if (ui.editing === "vitals") ui.tab = "status"; // its button sits in the HUD, on every tab
        const key = lookKey(ui.editing);
        ui.look = key ? { key, draft: structuredClone(last?.looks[key] ?? {}), side: "both", more: false } : null;
        paint();
        if (key) return shell.querySelector<HTMLElement>(".nlw-look button,.nlw-look select")?.focus({ preventScroll: true });
        return shell.querySelector<HTMLElement>(".nlw-form input,.nlw-form select,.nlw-form textarea")?.focus();
      }
      case "look.side": return relook(() => { ui.look!.side = b.dataset.side as Side; }, `[data-side="${b.dataset.side}"]`);
      case "look.eye": return relook(() => setEye(ui.look!, b.dataset.eye ? Number(b.dataset.eye) : null), `[data-eye="${b.dataset.eye}"]`);
      case "look.set": return relook(() => setField(ui.look!, b.dataset.field!, b.dataset.value!, under()), b.dataset.value || b.dataset.field === "pupil" ? `[data-field="${b.dataset.field}"][data-value="${b.dataset.value}"]` : `[data-look="${b.dataset.field}"]`);
      case "look.same": return relook(() => sameAsBoth(ui.look!), `[data-side="${ui.look!.side}"]`);
      case "look.reset": return relook(() => { ui.look!.draft = {}; }, '[data-act="look.reset"]');
      case "clash": {
        const field = b.dataset.field as "rank" | "nature", value = b.dataset.value!;
        const was = clashOf(last!.view, ui.clash).nature;
        // Another nature means another technique, unless the book didn't know this one's.
        const change = field === "nature" && was && value !== was ? { name: "" } : {};
        return setClash({ [field]: value || null, ...change }, `[data-field="${field}"][data-value="${value}"]`);
      }
      case "clash.from": ui.clash = null; return setClash(clashFrom(last!.view, Number(b.dataset.i)), `[data-i="${b.dataset.i}"]`);
      case "map.go": return openMap(goTo(b.dataset.layer as Layer, b.dataset.name!));
      case "map.back": { const { ui: to, left } = goBack(ui.map); return openMap(to, left); }
      case "map.in": return moveMap(0, 0, 1.5);
      case "map.out": return moveMap(0, 0, 1 / 1.5);
      case "map.me": ui.map = { ...ui.map, view: null, pick: null }; return paint();
      case "cancel": ui.editing = null; return paint();
      case "say": return void say(b.dataset.text!);
      case "line": return edit([b.dataset.line!]);
      case "prev": viewTurn = Math.max(1, (last?.turn ?? 1) - 1); return request();
      case "next": viewTurn = last && last.turn + 1 < last.totalTurns ? last.turn + 1 : undefined; return request();
      case "latest": viewTurn = undefined; return request();
    }
    const id = b.dataset.id;
    if (!id || !chatId) return;
    if (act === "undo") send({ type: "nlw:undo", chatId, id });
    else if (act === "save.resume" || act === "save.copy") send({ type: "nlw:save.open", id, use: act === "save.resume" ? "resume" : "copy" });
    else if (act === "save.delete") {
      if (ui.confirming === id) {
        ui.confirming = null;
        send({ type: "nlw:save.delete", chatId, id });
      } else {
        ui.confirming = id;
        paint();
      }
    }
  };

  /** Edit lines for a form; [] means nothing changed. */
  function linesFor(form: HTMLFormElement): string[] {
    const fd = new FormData(form);
    const v = (k: string) => String(fd.get(k) ?? "").replace(/[|\s]+/g, " ").trim();
    const h = last?.view.state.header;
    switch (form.dataset.form) {
      case "vitals": return [`HP ${v("hp") || 0}/${v("hpmax") || 0}`, ...(fd.has("ck") ? [`CHAKRA ${v("ck") || 0}/${v("ckmax") || 0}`] : [])];
      case "stats": return STATS.filter((s) => Number(v(s)) !== h?.stats[s]).map((s) => `STAT ${s} ${v(s)}`);
      case "jutsu": {
        const name = form.dataset.name ?? v("name");
        if (!name) return [];
        const old = last?.view.jutsu.find((j) => j.name === name);
        const stage = v("stage") === "Studying" ? `Studying ${v("done") || 0}/${v("need") || 3}` : v("stage");
        // Blank fields on a new entry are filled from the jutsu book; on an old one, blank clears.
        const opt = (k: "nature" | "seals" | "from") => (v(k) ? [`${k} ${v(k)}`] : old?.[k] ? [`${k} none`] : []);
        return [["JUTSU " + name, v("rank"), stage, v("base") ? `base ${v("base")}` : "", ...opt("nature"), ...opt("seals"), ...opt("from")].filter(Boolean).join(" | ")];
      }
    }
    return [];
  }

  const onSubmit = (e: Event) => {
    const form = e.target as HTMLFormElement;
    if (!form.dataset.form || !chatId) return;
    e.preventDefault();
    if (form.dataset.form === "save") {
      send({ type: "nlw:save", chatId, label: String(new FormData(form).get("label") ?? ""), turn: viewTurn });
    } else if (form.dataset.form === "import") {
      pending = true;
      send({ type: "nlw:save.import", chatId, text: String(new FormData(form).get("text") ?? "") });
    } else if (form.dataset.form === "look") {
      const { key, draft } = ui.look!;
      pending = true;
      send({ type: "nlw:look", chatId, key, look: cleanLook(key, draft), turn: viewTurn });
    } else {
      const lines = linesFor(form);
      if (lines.length) edit(lines);
      else fail("Nothing has changed.");
    }
  };
  const onInput = (e: Event) => {
    const el = e.target as HTMLInputElement;
    if (el.matches("[data-filter]")) {
      ui.filter = el.value;
      applyFilter();
    } else if (el.matches("[data-places]")) {
      ui.map.query = el.value;
      shell.querySelector(".nlw-atlas__found")!.innerHTML = searchResults(el.value);
    } else if (ui.look && el.matches("[data-look]")) lookInput(el);
    else if (el.matches("[data-search]")) {
      if (el.matches("[data-clash-name]")) {
        ui.clash = { ...clashOf(last!.view, ui.clash), name: el.value, by: "" };
        naming = true;
        matchClash();
        if (!naming) return;
      }
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => send({ type: "nlw:search", query: el.value }), 150);
    }
  };
  const onChange = (e: Event) => {
    const el = e.target as HTMLInputElement;
    const key = el.dataset.setting as keyof Settings | undefined;
    if (el.matches("[data-sort]") || el.matches("[data-ready]")) {
      if (el.matches("[data-sort]")) ui.sort = SORTS.find((s) => s === el.value) ?? "Rank";
      else ui.ready = el.checked;
      persist();
      paint();
      return shell.querySelector<HTMLElement>(el.matches("[data-sort]") ? "[data-sort]" : "[data-ready]")?.focus();
    }
    if (el.dataset.clash) return setClash({ [el.dataset.clash]: el.checked }, `[data-clash="${el.dataset.clash}"]`);
    if (key) send({ type: "nlw:settings", chatId, patch: { [key]: el.type === "checkbox" ? el.checked : Number(el.value) } });
  };
  const onKey = (e: Event) => {
    const key = (e as KeyboardEvent).key;
    const spot = (e.target as Element).closest<SVGGElement>("[data-place]");
    if (spot && (key === "Enter" || key === " ")) {
      e.preventDefault();
      return pickPlace(spot.dataset.place!);
    }
    const part = (e.target as Element).closest<SVGGElement>("[data-part]");
    if (part && (key === "Enter" || key === " ")) {
      e.preventDefault();
      return pickPart(part.dataset.part as Region);
    }
    if ((e.target as Element).matches("[role=tab]") && (key === "ArrowRight" || key === "ArrowLeft")) {
      const to = TABS[(TABS.indexOf(ui.tab) + (key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
      return shell.querySelector<HTMLElement>(`[role=tab][data-tab="${to}"]`)?.click();
    }
    if ((e.target as Element).matches("[data-places]")) {
      if (key === "Enter") shell.querySelector<HTMLButtonElement>(".nlw-atlas__found button")?.click();
      if (key === "Escape" && ui.map.query) {
        ui.map.query = "";
        paint();
        shell.querySelector<HTMLElement>("[data-places]")?.focus();
      }
      return;
    }
    if (key === "Escape" && !ui.editing && ui.tab === "map") return shell.querySelector<HTMLElement>('[data-act="map.back"]')?.click();
    if (key !== "Escape" || !ui.editing) return;
    ui.editing = null;
    paint();
  };
  const onResize = () => {
    const next = sizeFor(prefs.collapsed, ui.size);
    widget.setSize(next.width, next.height);
    const at = widget.getPosition();
    const pos = clampPos(at.x, at.y, next);
    if (pos.x !== at.x || pos.y !== at.y) widget.moveTo(pos.x, pos.y);
    sizeMap();
  };
  const listeners: Array<[string, (e: Event) => void]> = [["click", onClick], ["submit", onSubmit], ["input", onInput], ["change", onChange], ["keydown", onKey]];
  for (const [t, fn] of listeners) shell.addEventListener(t, fn);
  const onFold = (e: Event) => {
    const d = e.target as HTMLDetailsElement;
    if (ui.look && d.dataset?.more !== undefined && d.isConnected) return void (ui.look.more = d.open);
    if (!d.dataset?.fold || !d.isConnected || ui.open[d.dataset.fold] === d.open) return;
    ui.open[d.dataset.fold] = d.open;
    persist();
  };
  shell.addEventListener("toggle", onFold, true); // toggle doesn't bubble
  shell.addEventListener("pointerdown", onMapDown);
  shell.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("pointermove", onMapMove);
  window.addEventListener("pointerup", onMapUp);
  window.addEventListener("pointercancel", onMapUp);
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onSight);

  paint();
  request();

  return () => {
    disposed = true;
    clearTimeout(searchTimer);
    clearTimeout(asking);
    for (const off of offs) off();
    for (const [t, fn] of listeners) shell.removeEventListener(t, fn);
    shell.removeEventListener("toggle", onFold, true);
    shell.removeEventListener("pointerdown", onMapDown);
    shell.removeEventListener("wheel", onWheel);
    window.removeEventListener("pointermove", onMapMove);
    window.removeEventListener("pointerup", onMapUp);
    window.removeEventListener("pointercancel", onMapUp);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onSight);
    widget.destroy();
    freePictures();
  };
}
