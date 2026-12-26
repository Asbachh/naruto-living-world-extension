import { cleanSketch, colourName, MAX_PICTURE, MAX_STROKES, STAMPS, thin, type Sketch, type Stamp, type Stroke } from "../shared/sketch";
import { n1 } from "./draw";
import { btn, esc } from "./html";
import { STAMP, strokesSvg, strokeSvg } from "./sketch";

/** The drawing sheet: brush, shapes, stamps and symmetry over a predefined picture or a blank page. */

export interface StudioOptions {
  /** The predefined picture without the player's drawing. */
  under: string;
  /** The part of the page the sheet covers, 1000 wide. */
  top: number;
  tall: number;
  iris: boolean;
  sketch: Sketch | null;
  /** The note as it would read with this drawing. */
  note: (k: Sketch | null) => string;
  /** The host's file picker, where it has one. */
  pick?: () => Promise<Uint8Array | null>;
  done: (k: Sketch | null) => void;
  cancel: () => void;
}
type Tool = "brush" | "shape" | "line" | "ring" | "stamp" | "rub";
const TOOLS: Array<[Tool, string, string]> = [
  ["brush", "Brush", `<path d="M4 20c4 0 6-2 6-5l-2-2c-3 0-3 4-6 5zM10 13L20 3l1 1-9 11z"/>`], ["shape", "Shape", `<path d="M4 18C1 10 8 3 14 5s9 5 6 11-13 9-16 2z"/>`], ["line", "Line", `<path d="M4 18L18 4l2 2L6 20z"/>`],
  ["ring", "Circle", `<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 .1 0zM12 6a6 6 0 1 1-.1 0z"/>`], ["stamp", "Stamp", `<path d="M12 2l3 7h7l-6 4 3 8-7-5-7 5 3-8-6-4h7z"/>`], ["rub", "Rubber", `<path d="M14 4l6 6-8 9H7l-4-4zM5 15l3 3h3l2-2-5-5z"/>`],
];
const INKS = ["#0a0405", "#fff6e2", "#8d8498", "#7b0f14", "#d3141a", "#e8561c", "#f0a030", "#ffe27a", "#7d8a3c", "#2f9a4c", "#35d6c8", "#58b4f5", "#2447b8", "#6a3fc0", "#c86bd8", "#e58ab5"];
const TIMES = [1, 2, 3, 4, 5, 6, 8, 12];
const range = (id: string, label: string, lo: number, hi: number, now: number) => `<label class="nlw-st__range">${label}<input type="range" data-st="${id}" min="${lo}" max="${hi}" value="${now}"></label>`;

/** Gives back the way to close it, keeping what was drawn or not. */
export function openStudio(root: HTMLElement, o: StudioOptions): (keep: boolean) => void {
  let now: Sketch = structuredClone(o.sketch ?? {});
  const past: Sketch[] = [], next: Sketch[] = [];
  let tool: Tool = "brush", ink = "#d3141a", size = 18, strength = 100, glow = false, filled = false, times = o.iris ? 3 : 1, mirror = false, stamp: Stamp = "tomoe", sheet = now.bg ?? "#1a100c", said = "";
  let live: { stroke: Stroke; raw: Array<[number, number]>; id: number } | null = null;
  const middle: [number, number] = [500, Math.round(o.top + o.tall / 2)];
  const el = document.createElement("div");
  el.className = "nlw nlw-studio";
  el.tabIndex = -1;
  root.append(el);

  const seg = (act: string, value: string, on: boolean, inner: string, label = "") => `<button type="button" class="nlw-seg" data-st-act="${act}" data-value="${value}" aria-pressed="${on}"${label ? ` aria-label="${label}" title="${label}"` : ""}>${inner}</button>`;
  const guides = () => {
    const [x, y] = middle, turns = times > 1 ? Array.from({ length: times }, (_, i) => { const a = (Math.PI * 2 * i) / times - Math.PI / 2; return `M${x} ${y}L${n1(x + Math.cos(a) * 900)} ${n1(y + Math.sin(a) * 900)}`; }).join("") : "";
    return `${o.iris ? `<circle cx="500" cy="500" r="417"/>` : ""}${turns ? `<path d="${turns}"/>` : ""}${mirror ? `<path d="M${x} -1000V2000"/>` : ""}`;
  };
  el.innerHTML = `<div class="nlw-st__board"><div class="nlw-st__sheet" style="aspect-ratio:1000/${n1(o.tall)};--ratio:${(1000 / o.tall).toFixed(3)}"><div class="nlw-st__under">${o.under}</div>
      <svg class="nlw-st__ink" viewBox="0 ${n1(o.top)} 1000 ${n1(o.tall)}" role="img" aria-label="Drawing sheet"><g data-drawn></g><g data-live></g><g class="nlw-st__guide" data-guides></g></svg></div>
      <div class="nlw-st__note"><b>How it looks</b><span data-note role="status"></span></div></div><div class="nlw-st__side" data-side></div>`;
  const $ = <T extends Element>(q: string) => el.querySelector<T>(q)!;

  function side(): void {
    const at = $<HTMLElement>("[data-side]"), top = at.scrollTop;
    at.innerHTML = `<div class="nlw-st__tools" role="group" aria-label="Tool">${TOOLS.map(([id, name, icon]) => seg("tool", id, tool === id, `<svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${name}`)).join("")}</div>
      ${tool === "stamp" ? `<div class="nlw-st__stamps" role="group" aria-label="Stamp">${(Object.keys(STAMPS) as Stamp[]).map((s) => seg("stamp", s, stamp === s, `<svg viewBox="-56 -56 112 112" aria-hidden="true"><path fill-rule="evenodd" d="${STAMP[s]}"/></svg>`, STAMPS[s][0][0]!.toUpperCase() + STAMPS[s][0].slice(1))).join("")}</div><p>Tap to place one, or drag to set its size and turn.</p>` : ""}
      ${tool === "rub" ? "<p>Takes off your own strokes, never the picture under them.</p>" : `<div class="nlw-st__inks" role="group" aria-label="Colour">${INKS.map((c) => `<button type="button" data-st-act="ink" data-value="${c}" style="background:${c}" aria-label="${colourName(c)}" title="${colourName(c)}" aria-pressed="${c === ink}"></button>`).join("")}<input type="color" data-st="ink" value="${ink}" aria-label="Any colour" title="Any colour"></div>`}
      ${tool === "shape" || tool === "stamp" || (tool === "ring" && filled) ? "" : range("size", tool === "rub" ? "Rubber size" : "Brush size", 3, 140, size)}${tool === "rub" ? "" : range("strength", "Strength", 10, 100, strength)}
      <div class="nlw-st__checks">${tool === "rub" ? "" : `<label><input type="checkbox" data-st="glow"${glow ? " checked" : ""}> Glow</label>`}${tool === "ring" ? `<label><input type="checkbox" data-st="filled"${filled ? " checked" : ""}> Filled</label>` : ""}<label><input type="checkbox" data-st="mirror"${mirror ? " checked" : ""}> Mirror left and right</label></div>
      <div class="nlw-st__line"><span>Repeat round the middle</span><div class="nlw-segs nlw-st__times" role="group" aria-label="Repeat round the middle">${TIMES.map((n) => seg("times", String(n), times === n, n === 1 ? "Off" : `${n}×`)).join("")}</div></div>
      <div class="nlw-st__line"><span>Under your drawing</span><div class="nlw-segs" role="group" aria-label="Under your drawing">${seg("under", "", !now.bg && !now.img, "Predefined")}${seg("under", "bg", !!now.bg && !now.img, "Blank sheet")}${o.pick ? seg("under", "img", !!now.img, "My picture") : ""}</div></div>
      ${now.bg && !now.img ? `<label class="nlw-st__sheetc">Sheet colour<input type="color" data-st="sheet" value="${now.bg}"></label>` : ""}
      <div class="nlw-acts">${btn("", "Undo", { "st-act": "undo" })}${btn("", "Redo", { "st-act": "redo" })}${btn("", "Clear drawing", { "st-act": "clear" }, "nlw-btn--bad")}</div>
      <p class="nlw-bad" role="alert" data-bad${said ? "" : " hidden"}>${esc(said)}</p>
      <div class="nlw-acts nlw-st__end">${btn("", "Use this drawing", { "st-act": "done" }, "nlw-btn--main")}${btn("", "Cancel", { "st-act": "cancel" })}</div>`;
    at.scrollTop = top;
    $<HTMLButtonElement>('[data-st-act="undo"]').disabled = !past.length;
    $<HTMLButtonElement>('[data-st-act="redo"]').disabled = !next.length;
    $<HTMLButtonElement>('[data-st-act="clear"]').disabled = !now.s?.length;
    $("[data-guides]").innerHTML = guides();
  }
  function draw(): void {
    $<HTMLElement>(".nlw-st__under").style.visibility = now.bg || now.img ? "hidden" : "";
    $("[data-drawn]").innerHTML = `${now.bg ? `<rect x="0" y="${n1(o.top)}" width="1000" height="${n1(o.tall)}" fill="${now.bg}"/>` : ""}${now.img ? `<image href="${now.img}" x="0" y="${n1(o.top)}" width="1000" height="${n1(o.tall)}" preserveAspectRatio="xMidYMid slice"/>` : ""}${strokesSvg(now.s ?? [], "nlw-st")}`;
    $("[data-live]").innerHTML = "";
    $("[data-note]").textContent = o.note(cleanSketch(now)) || "Draw something and this fills itself in.";
  }
  function change(to: Sketch): void {
    past.push(now); if (past.length > 200) past.shift();
    next.length = 0; now = to; said = "";
    draw(); side();
    // Redrawn controls drop the focus, and Ctrl+Z has to keep reaching this window.
    if (!el.contains((el.getRootNode() as Document).activeElement)) el.focus({ preventScroll: true });
  }
  const focus = (act: string, value: string) => el.querySelector<HTMLElement>(`[data-st-act="${act}"][data-value="${value}"]`)?.focus({ preventScroll: true });

  /* ---------- the pen ---------- */

  const spot = (e: { clientX: number; clientY: number }): [number, number] => { const b = $("svg.nlw-st__ink").getBoundingClientRect(); return [((e.clientX - b.left) / (b.width || 1)) * 1000, o.top + ((e.clientY - b.top) / (b.height || 1)) * o.tall]; };
  const flat = (pts: ReadonlyArray<readonly [number, number]>) => pts.flatMap(([x, y]) => [Math.round(x), Math.round(y)]);
  /** What is being drawn, from the points so far. */
  function shape(raw: Array<[number, number]>): Stroke {
    const a = raw[0]!, b = raw.at(-1)!, far = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const about = times > 1 || mirror ? { ...(times > 1 ? { n: times } : {}), ...(mirror ? { m: true as const } : {}), a: middle } : {};
    const look = { ...(tool === "rub" ? {} : { c: ink, ...(strength < 100 ? { o: strength } : {}), ...(glow ? { g: true as const } : {}) }), ...about };
    // A press near the middle means the middle.
    const from = Math.hypot(a[0] - middle[0], a[1] - middle[1]) < 28 ? middle : a;
    switch (tool) {
      case "line": return { k: "line", p: flat(far < 4 ? [a] : [a, b]), w: size, ...look };
      case "ring": return { k: filled ? "fill" : "line", p: flat(Array.from({ length: filled ? 24 : 25 }, (_, i) => { const t = (Math.PI * 2 * i) / 24, d = Math.max(12, Math.hypot(b[0] - from[0], b[1] - from[1])); return [from[0] + Math.cos(t) * d, from[1] + Math.sin(t) * d] as const; })), ...(filled ? {} : { w: size }), ...look };
      case "stamp": return { k: "stamp", s: stamp, p: flat(far < 8 ? [from, [from[0], from[1] - 60]] : [from, b]), ...look };
      case "shape": return { k: "fill", p: flat(thin(raw, 2.500)), ...look };
      default: return { k: tool === "rub" ? "rub" : "line", p: flat(thin(raw, 2)), w: size, ...look };
    }
  }
  const down = (e: PointerEvent) => {
    if (live || e.button !== 0) return;
    e.preventDefault(); // tells the host this press isn't a window drag
    if ((now.s?.length ?? 0) >= MAX_STROKES) { said = `That is as many strokes as one drawing holds (${MAX_STROKES}). Clear or undo some.`; return side(); }
    try { $("svg.nlw-st__ink").setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
    live = { stroke: { k: "line", p: [] }, raw: [spot(e)], id: e.pointerId };
    show();
  };
  function show(): void {
    if (!live) return;
    live.stroke = shape(live.raw);
    $("[data-live]").innerHTML = tool === "rub" ? `<g opacity=".7">${strokeSvg(live.stroke, "#f6e7c8")}</g>` : strokeSvg(live.stroke);
  }
  const move = (e: PointerEvent) => {
    if (!live || e.pointerId !== live.id) return;
    const steps = e.getCoalescedEvents?.() ?? [];
    for (const s of steps.length ? steps : [e]) { const p = spot(s), was = live.raw.at(-1)!; if (Math.hypot(p[0] - was[0], p[1] - was[1]) >= 2) live.raw.push(p); }
    show();
  };
  const up = (e: PointerEvent) => {
    if (!live || e.pointerId !== live.id) return;
    let stroke = live.stroke;
    // A long scribble loses its finest wiggles instead of its end.
    for (let slack = 3; stroke.p.length > 600; slack *= 1.500) stroke = { ...stroke, p: flat(thin(live.raw, slack)) };
    live = null;
    if (e.type === "pointercancel" || (stroke.k === "fill" && stroke.p.length < 6)) return void ($("[data-live]").innerHTML = "");
    change({ ...now, s: [...(now.s ?? []), stroke] });
  };

  /* ---------- the player's own picture ---------- */

  async function picture(): Promise<void> {
    try {
      const bytes = await o.pick!();
      if (!bytes) return;
      const map = await createImageBitmap(new Blob([bytes as BlobPart])), c = document.createElement("canvas"), g = c.getContext("2d")!;
      const fit = Math.min(1, 560 / Math.max(map.width, map.height));
      c.width = Math.max(1, Math.round(map.width * fit)); c.height = Math.max(1, Math.round(map.height * fit));
      g.drawImage(map, 0, 0, c.width, c.height);
      let img = "";
      for (const q of [0.82, 0.66, 0.5, 0.34, 0.2]) { img = c.toDataURL("image/webp", q); if (!img.startsWith("data:image/webp")) img = c.toDataURL("image/jpeg", q); if (img.length <= MAX_PICTURE) break; }
      if (img.length > MAX_PICTURE) throw new Error("That picture is too detailed to store. Try a smaller one.");
      const tones = tonesOf(g.getImageData(0, 0, c.width, c.height).data);
      const { bg: _, ...rest } = now;
      change({ ...rest, img, tones });
    } catch (err) {
      said = err instanceof Error && /too detailed/.test(err.message) ? err.message : "That file couldn't be read as a picture. Use a PNG, JPEG or WebP.";
      side();
    }
  }

  const click = (e: Event) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("[data-st-act]");
    if (!b || b.disabled) return;
    const act = b.dataset.stAct!, v = b.dataset.value ?? "";
    e.stopPropagation();
    switch (act) {
      case "tool": tool = v as Tool; side(); return focus(act, v);
      case "stamp": stamp = v as Stamp; side(); return focus(act, v);
      case "ink": ink = v; side(); return focus(act, v);
      case "times": times = Number(v); side(); return focus(act, v);
      case "under": {
        if (v === "img") return void picture();
        const { bg: _, img: __, tones: ___, ...rest } = now;
        change(v ? { ...rest, bg: sheet } : rest);
        return focus(act, v);
      }
      case "undo": case "redo": {
        const [from, to] = act === "undo" ? [past, next] : [next, past], back = from.pop();
        if (back) { to.push(now); now = back; draw(); side(); el.focus({ preventScroll: true }); }
        return;
      }
      case "clear": { const { s: _, ...rest } = now; return change(rest); }
      case "done": return finish(true);
      case "cancel": return finish(false);
    }
  };
  const input = (e: Event) => {
    const x = e.target as HTMLInputElement, v = Number(x.value);
    e.stopPropagation();
    switch (x.dataset.st) {
      case "size": size = v; break;
      case "strength": strength = v; break;
      case "glow": glow = x.checked; break;
      case "filled": filled = x.checked; side(); break;
      case "mirror": mirror = x.checked; $("[data-guides]").innerHTML = guides(); break;
      case "ink": ink = x.value; for (const b of el.querySelectorAll('[data-st-act="ink"]')) b.setAttribute("aria-pressed", "false"); break;
      case "sheet": sheet = x.value; now = { ...now, bg: x.value }; draw(); break;
    }
  };
  const key = (e: KeyboardEvent) => {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z") return;
    e.preventDefault();
    e.stopPropagation();
    el.querySelector<HTMLButtonElement>(`[data-st-act="${e.shiftKey ? "redo" : "undo"}"]`)?.click();
  };
  let over = false;
  function finish(keep: boolean): void {
    if (over) return;
    over = true;
    el.remove();
    if (keep) o.done(cleanSketch(now)); else o.cancel();
  }
  const board = $<SVGSVGElement>("svg.nlw-st__ink");
  board.addEventListener("pointerdown", down);
  board.addEventListener("pointermove", move);
  board.addEventListener("pointerup", up);
  board.addEventListener("pointercancel", up);
  el.addEventListener("click", click);
  el.addEventListener("input", input);
  el.addEventListener("keydown", key);
  draw(); side();
  el.querySelector<HTMLElement>("[data-st-act]")?.focus({ preventScroll: true });
  return finish;
}

/** Up to three colours that fill most of a picture. */
export function tonesOf(px: Uint8ClampedArray): string[] {
  const seen = new Map<string, { n: number; rgb: [number, number, number] }>();
  for (let i = 0; i < px.length; i += 4 * Math.max(1, Math.floor(px.length / 4 / 6000))) {
    if (px[i + 3]! < 128) continue;
    const rgb = [px[i]!, px[i + 1]!, px[i + 2]!] as const, name = colourName(`#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`), was = seen.get(name) ?? { n: 0, rgb: [0, 0, 0] };
    seen.set(name, { n: was.n + 1, rgb: [was.rgb[0] + rgb[0], was.rgb[1] + rgb[1], was.rgb[2] + rgb[2]] });
  }
  return [...seen.values()].sort((a, b) => b.n - a.n).slice(0, 3).map(({ n, rgb }) => `#${rgb.map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("")}`);
}
