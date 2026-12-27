import type { SpindleFrontendContext } from "lumiverse-spindle-types";
import { clashFrom, clashOf, type Clash } from "./frontend/clash";
import { STYLES } from "./frontend/styles";
import { artOn, hasEyes, lookKey, sameAsBoth, setArt, setEye, setField } from "./frontend/lookform";
import { addSeal, craftForm, craftKey, EXAMPLES, fitDraft, renderFit, setCraft, toggleNature } from "./frontend/maker";
import { craftPowers, irisUnder } from "./frontend/powers";
import { fillShelf, openShelf, receive, refuse } from "./frontend/shelf";
import { tallOf } from "./frontend/sketch";
import { openStudio } from "./frontend/studio";
import { applyView, AT_HOME, clampView, frameOf, freePictures, goBack, goInside, goTo, searchResults, settle, viewOf, withView, type MapUi } from "./frontend/map";
import { bearerOf, editedCards, foundOptions, leaveOff, mapOf, render, renderEmpty, renderFoot, renderHud, renderPill, renderTabs, urgentCount, SIZES, SORTS, TABS, tabsOn, type Size, type StateMsg, type Tab, type Ui } from "./frontend/view";
import type { CatalogEntry } from "./shared/catalog";
import { natureOf } from "./shared/clash";
import { craftLook, craftSay, type CraftKind } from "./shared/crafts";
import { autoWords } from "./shared/describe";
import { ALL_ON } from "./shared/features";
import { cleanLook, type Side } from "./shared/looks";
import type { Layer } from "./shared/places";
import { powersOf } from "./shared/powers";
import type { BackendToFrontend, FrontendToBackend } from "./shared/protocol";
import { STATS, type Region, type Settings } from "./shared/types";

const UI_KEY = "naruto_living_world.ui.v1";
const OPEN: Record<Size, { width: number; height: number }> = { small: { width: 350, height: 520 }, medium: { width: 420, height: 660 }, large: { width: 540, height: 860 } };
const PILL = { width: 260, height: 42 };

interface Prefs { collapsed: boolean; tab: Tab; /** The tabs last shown, for the moment before the settings arrive. */ tabs?: Tab[]; size: Size; sort: Ui["sort"]; open: Record<string, boolean>; x?: number; y?: number }

function loadPrefs(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(UI_KEY) ?? "{}") as Partial<Prefs>;
    return { collapsed: !!p.collapsed, tab: TABS.includes(p.tab as Tab) ? (p.tab as Tab) : "status", size: SIZES.find((s) => s === p.size) ?? "medium", sort: SORTS.find((s) => s === p.sort) ?? "Rank", open: p.open && typeof p.open === "object" ? p.open : {}, tabs: Array.isArray(p.tabs) && p.tabs.includes("saves") ? TABS.filter((t) => p.tabs!.includes(t)) : undefined, x: p.x, y: p.y };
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

  const ui: Ui = { tab: prefs.tab, shelf: "learned", filter: "", sort: prefs.sort, ready: false, open: prefs.open, size: prefs.size, part: null, person: null, book: "people", poster: null, village: "", undo: null, editing: null, look: null, craft: null, clash: null, notice: "", confirming: null, map: { ...AT_HOME } };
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
      // In the databook "sand" is a village, not the middle of a thousand.
      el.hidden = !!q && !el.dataset.searchText!.includes("words" in el.dataset ? ` ${q}` : q);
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
    const top = shell.querySelector(".nlw-scroll")?.scrollTop ?? 0, ticked = shell.querySelector<HTMLElement>("[data-setting]:focus")?.dataset.setting;
    shell.innerHTML = `${renderHud(last)}${renderTabs(ui.tab, last ? urgentCount(last) : 0, prefs.tabs)}<div class="nlw-scroll">${last ? render(last, ui) : renderEmpty(message)}</div>${renderFoot(last, !!ui.open.checks)}`;
    shell.querySelector(".nlw-scroll")!.scrollTop = top;
    if (ticked) shell.querySelector<HTMLElement>(`[data-setting="${ticked}"]`)?.focus({ preventScroll: true });
    applyFilter();
    sizeMap();
  }

  /** Redraw only the card being edited. `form` too, unless a colour picker is open in it. */
  function redraw(form = true): void {
    const old = shell.querySelector(".nlw-pow.editing"), card = old && editedCard(ui);
    if (!old || !card) return;
    if (form) return old.replaceWith(card);
    old.querySelector(".nlw-art")!.replaceWith(card.querySelector(".nlw-art")!);
    old.querySelector<HTMLTextAreaElement>("[data-look=words]")!.placeholder = card.querySelector<HTMLTextAreaElement>("[data-look=words]")!.placeholder;
  }
  /** A long form just closed; stay with the card it belonged to. */
  function keepSight(target: string): void {
    const view = shell.querySelector<HTMLElement>(".nlw-scroll"), card = [...shell.querySelectorAll<HTMLElement>("[data-act=edit]")].find((b) => b.dataset.target === target)?.closest<HTMLElement>(".nlw-pow,li");
    if (!view || !card) return;
    const a = view.getBoundingClientRect(), b = card.getBoundingClientRect();
    if (b.top < a.top || b.top > a.bottom - 80) view.scrollTop += b.top - a.top - 8;
  }
  function editedCard(as: Ui): Element | null {
    if (!last?.view.state.header) return null;
    const box = document.createElement("div");
    box.innerHTML = editedCards(last, as);
    return box.querySelector(".nlw-pow.editing");
  }

  /* ---------- drawing ---------- */

  let studio: ((keep: boolean) => void) | null = null;
  /** Opens the drawing sheet in a window of its own, or over this one where the host has none. */
  function drawOn(sheet: string): void {
    const e = ui.look, h = last?.view.state.header;
    if (!e || !h || studio) return;
    const iris = sheet === "iris", own = ui.tab === "jutsu" ? last!.crafts.find((c) => craftLook(c) === e.key) : undefined;
    const under = iris ? irisUnder(own ? craftPowers(own) : powersOf(h), h.name, e) : editedCard({ ...ui, look: { ...e, draft: { ...e.draft, art: undefined } } })?.querySelector(".nlw-art")?.outerHTML ?? "";
    let modal: ReturnType<typeof ctx.ui.showModal> | null = null;
    try {
      const { w, h: tall } = viewport();
      modal = ctx.ui.showModal({ title: iris ? "Draw the iris" : "Draw the picture", width: Math.min(1040, w - 24), maxHeight: Math.min(900, tall - 24), persistent: true });
    } catch { /* two windows are open already, or this host has none */ }
    const place = modal?.root ?? document.createElement("div");
    if (modal) place.append(style.cloneNode(true));
    else { place.className = "nlw-over"; root.append(place); }
    const close = () => {
      studio = null;
      if (modal) modal.dismiss(); else place.remove();
      shell.querySelector<HTMLElement>(`[data-act="look.draw"][data-sheet="${sheet}"]`)?.focus({ preventScroll: true });
    };
    studio = openStudio(place, {
      under, ...(iris ? { top: 0, tall: 1000 } : tallOf(under)), iris, sketch: artOn(e, sheet),
      note: (k) => { const d = structuredClone(e); setArt(d, sheet, k); return e.draft.words ?? autoWords(e.key, cleanLook(e.key, d.draft) ?? {}); },
      pick: ctx.uploads ? async () => (await ctx.uploads.pickFile({ accept: ["image/png", "image/jpeg", "image/webp"], multiple: false, maxSizeBytes: 15_000_000 }))[0]?.bytes ?? null : undefined,
      done: (k) => { if (ui.look === e) { setArt(e, sheet, k); redraw(); } close(); },
      cancel: close,
    });
    // Closing the window with its own button keeps what was drawn; Cancel is there to drop it.
    modal?.onDismiss(() => studio?.(true));
  }

  /* ---------- making ---------- */

  /** Change what is being made, then give the same control the focus back in the new form. */
  function remake(change: () => void, focus: string): void {
    change();
    shell.querySelector(".nlw-make")!.outerHTML = craftForm(ui.craft!, bearerOf(last!));
    shell.querySelector<HTMLElement>(`.nlw-make ${focus}`)?.focus({ preventScroll: true });
  }
  function craftInput(el: HTMLInputElement): void {
    const e = ui.craft!, field = el.dataset.craft!;
    if (setCraft(e, field, el.value)) return remake(() => {}, `[data-craft="${field}"]`);
    shell.querySelector(".nlw-make [data-fit]")!.innerHTML = renderFit(fitDraft(e.draft, bearerOf(last!)));
  }

  /* ---------- the fight guide's comparison ---------- */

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
  /** Lines in the colour of the iris would vanish, so the choice is taken back with the reason. */
  function keepLines(field: string): void {
    if (!hasEyes(ui.look!.key) || !/^(?:ink|iris)$/.test(field) || !editedCard(ui)?.hasAttribute("data-lost")) return;
    relook(() => setField(ui.look!, "ink", "", under()), `[data-look="${field}"]`);
    fail("Lines in nearly the same colour as the iris wouldn't show, so they are back to automatic.");
  }
  function lookInput(el: HTMLInputElement): void {
    const e = ui.look!, field = el.dataset.look!;
    // The words change nothing in the picture, and the box must keep its caret.
    if (field === "words") return setField(e, field, el.value);
    if (el.type !== "color") return relook(() => setField(e, field, el.value, under()), `[data-look="${field}"]`);
    setField(e, field, el.value, under());
    const back = el.closest("div")!.querySelector<HTMLElement>(`button[data-value=""]`);
    if (back) back.hidden = false;
    for (const b of el.closest("div")!.querySelectorAll("[aria-pressed=true]")) b.setAttribute("aria-pressed", "false");
    // A dragged colour fires far more often than the screen refreshes.
    drawing ||= requestAnimationFrame(() => { drawing = 0; redraw(false); });
  }

  /* ---------- map ---------- */

  const mapInfo = () => mapOf(last);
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
    const frame = frameOf(info, ui.map);
    const w = clampView(frame, { ...v, w: v.w / zoom }).w;
    ui.map = withView(ui.map, clampView(frame, { x: v.x + dx + at.x * (v.w - w), y: v.y + dy + at.y * ratio * (v.w - w), w }));
    sizeMap();
  }
  function pickPlace(name: string): void {
    const info = mapInfo();
    if (!info) return;
    const view = viewOf(info, ui.map); // the part of the map to come back to
    const to = goTo(ui.map.layer, name, view, info);
    openMap(to.layer !== ui.map.layer ? to : { ...ui.map, view, pick: name, plan: to.plan });
  }
  /** Rooms are picked on the plan itself, so the page stays where it is. */
  function pickRoom(name: string | null): void {
    if (!ui.map.plan) return;
    ui.map = { ...ui.map, plan: { ...ui.map.plan, room: name && name !== ui.map.plan.room ? name : null } };
    paint();
    if (name) [...shell.querySelectorAll<SVGGElement>(".room")].find((g) => g.dataset.room === name)?.focus({ preventScroll: true });
    else shell.querySelector<HTMLElement>('[data-act="map.back"]')?.focus({ preventScroll: true });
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
    // Keep the keyboard inside the window, so Escape still goes back.
    if (!shell.contains((shell.getRootNode() as Document).activeElement)) shell.querySelector<HTMLElement>('[data-act="map.back"],[data-act="map.inside"]')?.focus({ preventScroll: true });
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

  /** Portraits arrive one by one; draw them together, and never over a half-filled form. */
  let hanging: ReturnType<typeof setTimeout> | undefined;
  let listed = false;
  function hang(): void {
    clearTimeout(hanging);
    hanging = setTimeout(() => { if (!disposed && last && (!ui.editing || !shell.querySelector(".nlw-form"))) paint(); }, 60);
  }
  const onError = (e: Event) => { const path = (e.target as HTMLElement).dataset?.portrait; if (path && refuse(path)) hang(); };

  function request(): void {
    const next = ctx.getActiveChat().chatId;
    if (!listed || next !== chatId) send({ type: "nlw:portraits" });
    if (next !== chatId) {
      chatId = next;
      last = null;
      shown = "";
      viewTurn = undefined;
      pending = false;
      studio?.(false);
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
  async function say(text: string, brief = `"${text}" is`): Promise<void> {
    if (ctx.composer?.getState().mounted) {
      if (ctx.composer.getState().text.trim()) return fail("The message box already has text. Clear it, then try again.");
      ctx.composer.setText(text);
      ctx.composer.focus();
      ui.notice = `${brief} in the message box. Change it if you like, then send it.`;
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
          const known = new Set(last?.edits.map((x) => x.id)), had = new Set(last?.crafts.map((x) => x.id));
          const text = JSON.stringify(msg);
          const same = text === shown && !pending;
          shown = text;
          last = msg;
          if (same) return; // nothing to redraw
          Object.assign(ui, leaveOff(ui, msg.settings));
          const tabs = tabsOn(msg.settings);
          if (`${tabs}` !== `${prefs.tabs}`) { prefs.tabs = tabs; persist(); }
          const place = mapInfo();
          if (place) ui.map = settle(place, ui.map);
          const was = pending ? ui.editing : null;
          if (pending) {
            pending = false;
            ui.editing = null;
            // An import finishes here too, and adds no edit.
            ui.undo = msg.edits.find((x) => !known.has(x.id))?.id ?? null;
            if (ui.undo) ui.notice = "Edit saved.";
          }
          // Don't wipe a half-filled form; it repaints when the form closes.
          if (!ui.editing || !shell.querySelector(".nlw-form")) paint();
          const opened = shell.querySelector<HTMLElement>(".nlw-slip.fresh, .nlw-doors.fresh");
          if (opened) { ui.seal = null; opened.focus({ preventScroll: true }); }
          if (was) keepSight(was === "craft:new" ? `craft:${msg.crafts.find((c) => !had.has(c.id))?.id}` : was);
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
        case "nlw:portraits": listed = true; if (fillShelf(msg.files)) hang(); break;
        case "nlw:portrait": receive(msg.path, msg.data); hang(); break;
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
    const room = (e.target as Element).closest<SVGGElement>("g[data-room]");
    if (room) return void (dragged < 4 && pickRoom(room.dataset.room!));
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-act]");
    if (!b || b.disabled) return;
    const act = b.dataset.act!;
    if (act === "expand" || act === "collapse") return collapse(act === "collapse");
    if (act !== "save.delete") ui.confirming = null;
    if (ui.craft && act !== "craft.delete") ui.craft.sure = false;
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
      case "page": {
        const back = ui.tab === "people" && !ui.person;
        if (back) scrolls.people = shell.querySelector(".nlw-scroll")!.scrollTop;
        Object.assign(ui, { tab: "people", person: b.dataset.name!, editing: null, filter: back ? ui.filter : "" });
        persist();
        paint();
        shell.querySelector(".nlw-scroll")!.scrollTop = 0;
        return shell.querySelector<HTMLElement>('[data-act="page.back"]')?.focus({ preventScroll: true });
      }
      case "seal":
        ui.seal = { name: b.dataset.name!, slip: Number(b.dataset.slip) };
        return send({ type: "nlw:seal", chatId: chatId!, ...ui.seal, turn: viewTurn });
      case "doors":
        ui.seal = { name: "chapter", slip: Number(b.dataset.chapter) };
        return send({ type: "nlw:doors", chatId: chatId!, turn: viewTurn });
      case "book":
        Object.assign(ui, { book: b.dataset.book, filter: "" });
        paint();
        shell.querySelector(".nlw-scroll")!.scrollTop = 0;
        return shell.querySelector<HTMLElement>(`[data-book="${ui.book}"]`)?.focus({ preventScroll: true });
      case "poster": {
        const name = b.dataset.name!;
        ui.poster = ui.poster === name ? null : name;
        paint();
        return [...shell.querySelectorAll<HTMLElement>("[data-act=poster]")].find((x) => x.dataset.name === name)?.focus({ preventScroll: true });
      }
      case "page.back": {
        const name = ui.person;
        ui.person = null;
        paint();
        shell.querySelector(".nlw-scroll")!.scrollTop = scrolls.people ?? 0;
        return [...shell.querySelectorAll<HTMLElement>("[data-act=page]")].find((x) => x.dataset.name === name)?.focus({ preventScroll: true });
      }
      case "size":
        ui.size = b.dataset.size as Size;
        return collapse(false);
      case "shelf": Object.assign(ui, { shelf: b.dataset.shelf, editing: null }); return paint();
      case "edit": {
        ui.editing = b.dataset.target === "vitals" && ui.editing === "vitals" ? null : b.dataset.target!; // the pencil closes its form too
        if (ui.editing === "vitals") ui.tab = "status"; // its button sits in the HUD, on every tab
        const key = lookKey(ui.editing), making = craftKey(ui.editing);
        if (making) {
          const { id = null, ...draft } = last?.crafts.find((c) => c.id === making) ?? { kind: "jutsu" as CraftKind };
          ui.craft = { id, draft: structuredClone(draft) };
        }
        ui.look = key ? { key, draft: structuredClone(last?.looks[key] ?? {}), side: "both", more: false } : null;
        paint();
        if (key) return shell.querySelector<HTMLElement>(".nlw-look button,.nlw-look select")?.focus({ preventScroll: true });
        return shell.querySelector<HTMLElement>(".nlw-form input,.nlw-form select,.nlw-form textarea")?.focus();
      }
      case "look.side": return relook(() => { ui.look!.side = b.dataset.side as Side; }, `[data-side="${b.dataset.side}"]`);
      case "look.eye": return relook(() => setEye(ui.look!, b.dataset.eye ? Number(b.dataset.eye) : null), `[data-eye="${b.dataset.eye}"]`);
      case "look.set": relook(() => setField(ui.look!, b.dataset.field!, b.dataset.value!, under()), b.dataset.value || b.dataset.field === "pupil" ? `[data-field="${b.dataset.field}"][data-value="${b.dataset.value}"]` : `[data-look="${b.dataset.field}"]`);
        return keepLines(b.dataset.field!);
      case "look.same": return relook(() => sameAsBoth(ui.look!), `[data-side="${ui.look!.side}"]`);
      case "look.reset": return relook(() => { ui.look!.draft = {}; }, '[data-act="look.reset"]');
      case "look.draw": return drawOn(b.dataset.sheet!);
      case "look.wipe": return relook(() => setArt(ui.look!, b.dataset.sheet!, null), `[data-act="look.draw"][data-sheet="${b.dataset.sheet}"]`);
      case "craft.kind": return remake(() => { const { name, does, weak } = ui.craft!.draft; ui.craft!.draft = { kind: b.dataset.value as CraftKind, name, does, weak }; }, `[data-value="${b.dataset.value}"]`);
      case "craft.example": return remake(() => { ui.craft!.draft = structuredClone(EXAMPLES[Number(b.dataset.value)]!); }, `[data-act="craft.example"][data-value="${b.dataset.value}"]`);
      case "craft.nature": return remake(() => toggleNature(ui.craft!, b.dataset.value!), `[data-act="craft.nature"][data-value="${b.dataset.value}"]`);
      case "craft.seal": return remake(() => addSeal(ui.craft!, b.dataset.value!), `[data-act="craft.seal"][data-value="${b.dataset.value}"]`);
      case "craft.unseal": return remake(() => addSeal(ui.craft!, null), `[data-act="craft.unseal"]`);
      case "craft.delete":
        if (!ui.craft!.sure) return remake(() => { ui.craft!.sure = true; }, `[data-act="craft.delete"]`);
        pending = true;
        return send({ type: "nlw:craft", chatId: chatId!, id: b.dataset.id!, craft: null, turn: viewTurn });
      case "craft.say": {
        const c = last!.crafts.find((x) => x.id === b.dataset.id);
        return c && void say(craftSay(c, last!.view.state.header?.name ?? ""), `${c.name} is`);
      }
      case "clash": {
        const field = b.dataset.field as "rank" | "nature", value = b.dataset.value!;
        const was = clashOf(last!.view, ui.clash).nature;
        // Another nature means another technique, unless the book didn't know this one's.
        const change = field === "nature" && was && value !== was ? { name: "" } : {};
        return setClash({ [field]: value || null, ...change }, `[data-field="${field}"][data-value="${value}"]`);
      }
      case "clash.from": ui.clash = null; return setClash(clashFrom(last!.view, Number(b.dataset.i)), `[data-i="${b.dataset.i}"]`);
      case "map.go": return openMap(goTo(b.dataset.layer as Layer, b.dataset.name!, undefined, mapInfo()));
      case "map.back": { const { ui: to, left } = goBack(ui.map); return openMap(to, left); }
      case "map.in": return moveMap(0, 0, 1.5);
      case "map.out": return moveMap(0, 0, 1 / 1.5);
      case "map.me": ui.map = ui.map.plan ? withView(ui.map, null) : { ...ui.map, view: null, pick: null }; return paint();
      case "map.inside": { const info = mapInfo(); return info ? openMap(goInside(info, ui.map, b.dataset.name!, b.dataset.room ?? null)) : undefined; }
      case "map.floor": if (ui.map.plan) ui.map = { ...ui.map, plan: { ...ui.map.plan, floor: Number(b.dataset.n), room: null, view: null } }; paint(); return shell.querySelector<HTMLElement>(".nlw-floors [aria-pressed=true]")?.focus({ preventScroll: true });
      case "map.room": return pickRoom(b.dataset.name || null);
      case "cancel": ui.editing = null; return paint();
      case "features.on": return send({ type: "nlw:settings", chatId, patch: ALL_ON });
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
    } else if (form.dataset.form === "craft") {
      const { id, draft } = ui.craft!;
      if (!/\p{L}{2}/u.test(draft.name ?? "")) return fail("Give it a name first.");
      pending = true;
      send({ type: "nlw:craft", chatId, ...(id ? { id } : {}), craft: { natures: [], ...draft, name: draft.name! }, turn: viewTurn });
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
      shell.querySelector(".nlw-atlas__found")!.innerHTML = searchResults(el.value, mapInfo());
    } else if (ui.look && el.matches("[data-look]")) lookInput(el);
    else if (ui.craft && el.matches("[data-craft]")) craftInput(el);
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
    if (el.matches("[data-village]")) {
      ui.village = el.value;
      paint();
      return shell.querySelector<HTMLElement>("[data-village]")?.focus();
    }
    if (ui.look && el.type === "color" && el.dataset.look) return keepLines(el.dataset.look);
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
    const room = (e.target as Element).closest<SVGGElement>("g[data-room]");
    if (room && (key === "Enter" || key === " ")) {
      e.preventDefault();
      return pickRoom(room.dataset.room!);
    }
    const part = (e.target as Element).closest<SVGGElement>("[data-part]");
    if (part && (key === "Enter" || key === " ")) {
      e.preventDefault();
      return pickPart(part.dataset.part as Region);
    }
    if ((e.target as Element).matches("[role=tab]") && (key === "ArrowRight" || key === "ArrowLeft")) {
      const tabs = prefs.tabs ?? TABS, to = tabs[(tabs.indexOf(ui.tab) + (key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      return shell.querySelector<HTMLElement>(`[role=tab][data-tab="${to}"]`)?.click();
    }
    if ((e.target as Element).matches("[data-places]")) {
      if (key === "Enter") {
        e.preventDefault(); // or the same press also lands on the Back button of the page it opens
        shell.querySelector<HTMLButtonElement>(".nlw-atlas__found button")?.click();
      }
      if (key === "Escape" && ui.map.query) {
        ui.map.query = "";
        paint();
        shell.querySelector<HTMLElement>("[data-places]")?.focus();
      }
      return;
    }
    if (key === "Escape" && !ui.editing && (ui.tab === "map" || ui.tab === "people")) return shell.querySelector<HTMLElement>('[data-act="map.back"],[data-act="page.back"]')?.click();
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
  shell.addEventListener("toggle", onFold, true); // toggle and error don't bubble
  shell.addEventListener("error", onError, true);
  shell.addEventListener("pointerdown", onMapDown);
  shell.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("pointermove", onMapMove);
  window.addEventListener("pointerup", onMapUp);
  window.addEventListener("pointercancel", onMapUp);
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onSight);

  openShelf({ url: ctx.assets && ((path) => ctx.assets!.url(path)), ask: (path) => send({ type: "nlw:portrait", path }) });
  paint();
  request();

  return () => {
    disposed = true;
    studio?.(false);
    clearTimeout(searchTimer);
    clearTimeout(asking);
    clearTimeout(hanging);
    for (const off of offs) off();
    for (const [t, fn] of listeners) shell.removeEventListener(t, fn);
    shell.removeEventListener("toggle", onFold, true);
    shell.removeEventListener("error", onError, true);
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
