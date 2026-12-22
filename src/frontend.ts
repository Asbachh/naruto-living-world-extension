import type { SpindleFrontendContext } from "lumiverse-spindle-types";
import { STYLES } from "./frontend/styles";
import { foundOptions, render, renderEmpty, renderFoot, renderHud, renderPill, renderTabs, TABS, type StateMsg, type Tab, type Ui } from "./frontend/view";
import type { BackendToFrontend, FrontendToBackend } from "./shared/protocol";
import { STATS, type Settings } from "./shared/types";

const UI_KEY = "naruto_living_world.ui.v1";
const OPEN = { width: 420, height: 660 };
const PILL = { width: 260, height: 42 };

interface Prefs { collapsed: boolean; tab: Tab; x?: number; y?: number }

function loadPrefs(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(UI_KEY) ?? "{}") as Partial<Prefs>;
    return { collapsed: !!p.collapsed, tab: TABS.includes(p.tab as Tab) ? (p.tab as Tab) : "status", x: p.x, y: p.y };
  } catch {
    return { collapsed: false, tab: "status" };
  }
}

const viewport = () => ({ w: window.innerWidth || 1024, h: window.innerHeight || 768 });
function sizeFor(collapsed: boolean) {
  const { w, h } = viewport();
  return collapsed ? PILL : { width: Math.min(OPEN.width, w - 16), height: Math.min(OPEN.height, h - 96) };
}
function clampPos(x: number, y: number, size: { width: number; height: number }) {
  const { w, h } = viewport();
  return { x: Math.max(8, Math.min(x, w - size.width - 8)), y: Math.max(8, Math.min(y, h - size.height - 8)) };
}

export function setup(ctx: SpindleFrontendContext) {
  const prefs = loadPrefs();
  const size = sizeFor(prefs.collapsed);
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

  const ui: Ui = { tab: prefs.tab, shelf: "learned", filter: "", editing: null, notice: "", confirming: null };
  let chatId: string | null = null;
  let viewTurn: number | undefined;
  let last: StateMsg | null = null;
  let message = "Loading…";
  let disposed = false;
  let searchTimer: ReturnType<typeof setTimeout> | undefined;
  /** An edit was sent; keep its form open until the backend accepts it. */
  let pending = false;

  const send = (msg: FrontendToBackend) => ctx.sendToBackend(msg);
  const persist = () => {
    try {
      localStorage.setItem(UI_KEY, JSON.stringify({ ...prefs, tab: ui.tab }));
    } catch { /* private window: position just isn't remembered */ }
  };
  function applyFilter(): void {
    const q = ui.filter.trim().toLowerCase();
    for (const el of shell.querySelectorAll<HTMLElement>("[data-search-text]")) el.hidden = !!q && !el.dataset.searchText!.includes(q);
  }

  function paint(): void {
    if (prefs.collapsed) {
      shell.innerHTML = renderPill(last);
      return;
    }
    const top = shell.querySelector(".nlw-scroll")?.scrollTop ?? 0;
    shell.innerHTML = `${renderHud(last)}${renderTabs(ui.tab)}<div class="nlw-scroll">${last ? render(last, ui) : renderEmpty(message)}</div>${renderFoot(last)}`;
    shell.querySelector(".nlw-scroll")!.scrollTop = top;
    applyFilter();
  }

  function request(): void {
    const next = ctx.getActiveChat().chatId;
    if (next !== chatId) {
      chatId = next;
      last = null;
      viewTurn = undefined;
      pending = false;
      Object.assign(ui, { editing: null, notice: "", confirming: null, filter: "" });
      message = chatId ? "Loading…" : "Open a chat to see your shinobi.";
      paint();
    }
    if (chatId) send({ type: "nlw:get", chatId, turn: viewTurn });
  }

  function collapse(collapsed: boolean): void {
    prefs.collapsed = collapsed;
    const next = sizeFor(collapsed);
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
      ui.notice = `"${text}" is in the message box. Send it to switch.`;
    } else ui.notice = `Send "${text}" in the chat to switch.`;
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
          last = msg;
          if (pending) {
            pending = false;
            ui.editing = null;
          }
          // Don't wipe a half-filled form; it repaints when the form closes.
          if (!ui.editing || !shell.querySelector(".nlw-form")) paint();
          break;
        case "nlw:changed": if (msg.chatId === chatId) request(); break;
        case "nlw:save.text": void useSave(msg.text, msg.use); break;
        case "nlw:found": {
          const list = shell.querySelector("#nlw-found");
          if (list) list.innerHTML = foundOptions(msg.results);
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
  for (const event of ["CHAT_SWITCHED", "GENERATION_ENDED"]) {
    try {
      offs.push(ctx.events.on(event, request));
    } catch { /* not offered by this host; backend pushes still refresh */ }
  }

  function edit(lines: string[]): void {
    if (!chatId) return;
    pending = true;
    viewTurn = undefined;
    send({ type: "nlw:edit", chatId, lines });
  }

  const onClick = (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-act]");
    if (!b || b.disabled) return;
    const act = b.dataset.act!;
    if (act === "expand" || act === "collapse") return collapse(act === "collapse");
    if (act !== "save.delete") ui.confirming = null;
    ui.notice = "";
    switch (act) {
      case "tab":
        Object.assign(ui, { tab: b.dataset.tab as Tab, editing: null });
        persist();
        paint();
        shell.querySelector(".nlw-scroll")!.scrollTop = 0;
        return shell.querySelector<HTMLElement>(`[data-tab="${ui.tab}"]`)?.focus();
      case "shelf": Object.assign(ui, { shelf: b.dataset.shelf, editing: null }); return paint();
      case "edit":
        ui.editing = b.dataset.target!;
        if (ui.editing === "vitals") ui.tab = "status"; // its button sits in the HUD, on every tab
        paint();
        return shell.querySelector<HTMLElement>(".nlw-form input,.nlw-form select,.nlw-form textarea")?.focus();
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
    } else if (el.matches("[data-search]")) {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => send({ type: "nlw:search", query: el.value }), 150);
    }
  };
  const onChange = (e: Event) => {
    const el = e.target as HTMLInputElement;
    const key = el.dataset.setting as keyof Settings | undefined;
    if (key) send({ type: "nlw:settings", chatId, patch: { [key]: el.type === "checkbox" ? el.checked : Number(el.value) } });
  };
  const onKey = (e: Event) => {
    if ((e as KeyboardEvent).key !== "Escape" || !ui.editing) return;
    ui.editing = null;
    paint();
  };
  const onResize = () => {
    const next = sizeFor(prefs.collapsed);
    widget.setSize(next.width, next.height);
    const at = widget.getPosition();
    const pos = clampPos(at.x, at.y, next);
    if (pos.x !== at.x || pos.y !== at.y) widget.moveTo(pos.x, pos.y);
  };
  const listeners: Array<[string, (e: Event) => void]> = [["click", onClick], ["submit", onSubmit], ["input", onInput], ["change", onChange], ["keydown", onKey]];
  for (const [t, fn] of listeners) shell.addEventListener(t, fn);
  window.addEventListener("resize", onResize);

  paint();
  request();

  return () => {
    disposed = true;
    clearTimeout(searchTimer);
    for (const off of offs) off();
    for (const [t, fn] of listeners) shell.removeEventListener(t, fn);
    window.removeEventListener("resize", onResize);
    widget.destroy();
  };
}
