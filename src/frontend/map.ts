import { INFO } from "../shared/place-info";
import { locate, findPlace, PLACES, searchPlaces, TRAVEL, VILLAGE, VILLAGES, within, type Layer, type Place } from "../shared/places";
import type { Header, Stop } from "../shared/types";
import ameArt from "./art/ame.webp";
import bridgeArt from "./art/bridge.webp";
import deathArt from "./art/death.webp";
import ironArt from "./art/iron.webp";
import iwaArt from "./art/iwa.webp";
import kiriArt from "./art/kiri.webp";
import konohaArt from "./art/konoha.webp";
import kumoArt from "./art/kumo.webp";
import sunaArt from "./art/suna.webp";
import tanzakuArt from "./art/tanzaku.webp";
import valleyArt from "./art/valley.webp";
import wavesArt from "./art/waves.webp";
import worldArt from "./art/world.webp";
import { BORDERS } from "./map-data";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const OURS = { w: 1400, h: 1300 };
export const SIZE: Record<Layer, { w: number; h: number }> = { world: { w: 2100, h: 1757 }, konoha: { w: 1409, h: 1336 }, suna: OURS, kiri: OURS, iwa: OURS, kumo: OURS };
/** The part shown: inside the source map's frame, so land runs off the edge instead of stopping short. */
export const SHOWN = Object.fromEntries((Object.keys(SIZE) as Layer[]).map((l) => [l, l === "world" ? { x: 38, y: 38, w: 2024, h: 1680 } : { x: 0, y: 0, ...SIZE[l] }])) as Record<Layer, { x: number; y: number; w: number; h: number }>;
const NAME: Record<Layer, string> = { world: "World map", ...VILLAGE };
const ART: Record<Layer, string> = { world: worldArt, konoha: konohaArt, suna: sunaArt, kiri: kiriArt, iwa: iwaArt, kumo: kumoArt };
/** Views of places that have no map of their own. */
export const VIEW: Record<string, string> = { Amegakure: ameArt, "Valley of the End": valleyArt, "Great Naruto Bridge": bridgeArt, "Forest of Death": deathArt, "Land of Iron": ironArt, "Tanzaku Quarters": tanzakuArt, "Land of Waves": wavesArt };

/** One address per picture, so repainting the window doesn't handle a megabyte of text. */
const pictures = new Map<string, string>();
function picture(data: string): string {
  const known = pictures.get(data);
  if (known) return known;
  const body = data.match(/^data:image\/webp;base64,(.+)$/s)?.[1];
  if (!body) return data;
  const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(body), (c) => c.charCodeAt(0))], { type: "image/webp" }));
  pictures.set(data, url);
  return url;
}
export function freePictures(): void {
  for (const url of pictures.values()) URL.revokeObjectURL(url);
  pictures.clear();
}

const SEAS: Array<[string, number, number]> = [["Hokubu Ocean", 1590, 240], ["Kaijuu Ocean", 1650, 860], ["Kanashii Ocean", 1060, 1190], ["Nanmen Ocean", 390, 1550], ["Kaizoku Sea", 1290, 610]];

export interface MapUi {
  layer: Layer;
  /** Centre and width in map pixels; null centres on the player. */
  view: { x: number; y: number; w: number } | null;
  /** The place tapped. One with a painted view shows that instead of the map. */
  pick: string | null;
  /** In a village: the part of the world to go back to. */
  back?: MapUi["view"];
  /** What is typed in the search box. */
  query?: string;
}

export interface MapInfo { header: Header; journey: Stop[] }

const here = (i: MapInfo, layer: Layer) => locate(layer, i.header.place);
/** Every visit starts on the world map. */
export const AT_HOME: Readonly<MapUi> = { layer: "world", view: null, pick: null };
/** The village map behind a place on the world map. */
const villageAt = (layer: Layer, name: string) => (layer === "world" ? VILLAGES.find((v) => VILLAGE[v] === name) : undefined);

/** Both ends of "[In Transit: A → B]". */
function road(i: MapInfo): [Place, Place] | null {
  const [a, b] = i.header.transit.split("→").map((x) => findPlace("world", x));
  return a && b && a !== b ? [a, b] : null;
}

/** How much is in view at first: part of the world, or a whole village. */
const START = Object.fromEntries((Object.keys(SIZE) as Layer[]).map((l) => [l, l === "world" ? 820 : SIZE[l].w])) as Record<Layer, number>;
const MIN = 220;

export function clampView(layer: Layer, v: { x: number; y: number; w: number }) {
  const s = SHOWN[layer];
  const w = Math.max(MIN, Math.min(s.w, v.w));
  const h = (w * s.h) / s.w; // the box has the map's own shape
  return { w, x: Math.max(s.x + w / 2, Math.min(s.x + s.w - w / 2, v.x)), y: Math.max(s.y + h / 2, Math.min(s.y + s.h - h / 2, v.y)) };
}

export function viewOf(i: MapInfo, ui: MapUi): { x: number; y: number; w: number } {
  const { layer } = ui;
  if (ui.view) return ui.view;
  const at = here(i, layer)?.place;
  const way = layer === "world" ? road(i) : null;
  if (way) {
    const [a, b] = way;
    return clampView(layer, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, w: Math.max(500, Math.hypot(a.x - b.x, a.y - b.y) * 1.7) });
  }
  if (at && layer === "world") return clampView(layer, { x: at.x, y: at.y, w: START[layer] });
  return clampView(layer, { x: 0, y: 0, w: SIZE[layer].w });
}

/** Size the drawing for a box; marks and names keep their size on screen. */
export function applyView(svg: SVGSVGElement, v: { x: number; y: number; w: number }, box: { width: number; height: number }): void {
  const width = box.width || 396;
  const h = (v.w * (box.height || 330)) / width;
  svg.setAttribute("viewBox", `${(v.x - v.w / 2).toFixed(1)} ${(v.y - h / 2).toFixed(1)} ${v.w.toFixed(1)} ${h.toFixed(1)}`);
  const unit = v.w / width;
  svg.style.setProperty("--u", unit.toFixed(3));
  svg.dataset.zoom = unit > 3.4 ? "far" : unit > 1.45 ? "mid" : "near";
  // Names are laid out against the whole map, never the part in view, so dragging can't move or hide one.
  if (svg.dataset.unit === String(unit)) return;
  svg.dataset.unit = String(unit);
  const s = SHOWN[svg.dataset.shows as Layer];
  declutter(svg, unit, { left: s.x / unit, right: (s.x + s.w) / unit, bottom: (s.y + s.h) / unit }, v.w >= s.w);
}

const RANK = ["here", "been", "k-great", "k-hidden", "k-land", "k-site"];
type Box = [x0: number, y0: number, x1: number, y1: number];

/** Where names would overlap, the less important one moves aside, or is left out if there is no room. */
function declutter(svg: SVGSVGElement, unit: number, edge: { left: number; right: number; bottom: number }, whole: boolean): void {
  const zoom = svg.dataset.zoom;
  const world = svg.classList.contains("l-world");
  const SEA = RANK.length;
  const isArea = (g: Element) => !g.querySelector(".dot");
  const at = (g: SVGGElement) => ({ g, x: Number(g.dataset.x) / unit, y: Number(g.dataset.y) / unit });
  const all = [...svg.querySelectorAll<SVGGElement>(".p,.sea")]
    .map((g) => ({ ...at(g), rank: g.classList.contains("sea") ? SEA : RANK.findIndex((c) => g.classList.contains(c)) }));
  const marks = all.filter((m) => !world || m.rank === SEA || m.rank < (zoom === "far" ? 3 : zoom === "mid" ? 5 : 6));
  const hits = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const taken: Array<{ box: Box; g: Element | null; dot?: boolean }> = marks.filter((m) => !isArea(m.g)).map(({ g, x, y }) => ({ g, dot: true, box: [x - 5, y - 5, x + 5, y + 5] }));
  // With the whole map in view it can't be dragged, so keep names out from under the zoom buttons.
  if (whole) taken.push({ g: null, box: [edge.right - 42, edge.bottom - 116, edge.right, edge.bottom] });
  const pin = svg.querySelector<SVGGElement>(".me");
  if (pin) {
    const { x, y } = at(pin);
    taken.push({ g: marks.find((m) => m.x === x && m.y === y)?.g ?? null, box: [x - 12, y - 37, x + 12, y] });
  }
  // A tapped place takes its usual turn, so tapping never moves a name. If it had no room, or is too small for this zoom, it is fitted in at the end.
  const turns = marks.sort((a, b) => a.rank - b.rank || Number(a.g.dataset.n ?? 0) - Number(b.g.dataset.n ?? 0));
  const late = all.filter((m) => m.g.matches(".pick"));
  for (const [n, { g, rank, x, y }] of [...turns, ...late].entries()) {
    const last = n >= turns.length;
    if (last && marks.some((m) => m.g === g) && !g.classList.contains("mute")) continue;
    const area = isArea(g);
    const wide = ((g.dataset.place ?? g.dataset.name ?? "").length + (g.matches(".opens") ? 2 : 0)) * (rank === SEA ? 10.5 : area && g.matches(".k-great") ? 7.6 : 6.7);
    // Centred names slide inward at the map's sides.
    const slide = Math.max(0, edge.left + 4 - (x - wide / 2)) - Math.max(0, x + wide / 2 - (edge.right - 4));
    const under = (dy: number) => ({ box: [x + slide - wide / 2, y + dy - 7, x + slide + wide / 2, y + dy + 7] as Box, x: slide, y: 4 + dy, anchor: "middle" });
    const right = { box: [x + 6, y - 7, x + 8 + wide, y + 7] as Box, x: 8, y: 4, anchor: "start" };
    const left = { box: [x - 8 - wide, y - 7, x - 6, y + 7] as Box, x: -8, y: 4, anchor: "end" };
    // Lands and seas shift up or down; a dot's name goes beside or under it. Spots inside the frame come first.
    const cutOff = (s: { box: Box }) => Number(s.box[0] < edge.left || s.box[2] > edge.right);
    const spots = (area ? [0, 15, -15, 28, -28].map(under) : [right, left, under(15)]).sort((a, b) => cutOff(a) - cutOff(b));
    const clear = (box: Box, dots: boolean) => !taken.some((t) => t.g !== g && (dots || !t.dot) && hits(t.box, box));
    // Where you are and what you tapped are always named, over a neighbour's dot if need be.
    const always = last || g.matches(".here");
    const spot = spots.find((s) => clear(s.box, true)) ?? (always ? spots.find((s) => clear(s.box, false)) ?? spots[0] : undefined);
    g.classList.toggle("mute", !spot);
    const put = spot ?? spots[0]!;
    const label = g.querySelector("text")!;
    label.setAttribute("x", String(put.x));
    label.setAttribute("y", String(put.y));
    label.setAttribute("text-anchor", put.anchor);
    if (last) for (const t of taken) if (t.g && t.g !== g && !t.dot && !t.g.matches(".here") && hits(t.box, put.box)) t.g.classList.add("mute");
    if (spot) taken.push({ g, box: spot.box });
  }
}

/** Mapped stops in order, without repeats of the place just left. */
function trail(i: MapInfo, layer: Layer): Array<{ place: Place; stop: Stop }> {
  const out: Array<{ place: Place; stop: Stop }> = [];
  for (const stop of i.journey) {
    const place = locate(layer, stop.path)?.place;
    if (place && out.at(-1)?.place !== place) out.push({ place, stop });
  }
  return out;
}

function mark(p: Place, layer: Layer, cls: string): string {
  const area = layer === "world" ? p.kind === "great" || p.kind === "land" : p.kind === "land";
  const opens = villageAt(layer, p.name) || VIEW[p.name];
  const label = esc(p.name) + (opens ? " ›" : "");
  // Lands are names on the map; everything else is a dot with a name beside it.
  const inner = area ? `<circle class="hit" r="13"/><text class="area" text-anchor="middle" y="4">${label}</text>`
    : `<circle class="hit" r="11"/><circle class="dot" r="${p.kind === "site" ? 3 : 4.5}"/><text x="8" y="4">${label}</text>`;
  return `<g class="p k-${p.kind}${opens ? " opens" : ""} ${cls}" data-place="${esc(p.name)}" data-n="${PLACES[layer].indexOf(p)}" data-x="${p.x}" data-y="${p.y}" role="button" tabindex="0" aria-label="${opens ? "Open " : ""}${esc(p.name)}" transform="translate(${p.x} ${p.y})"><g class="s">${inner}</g></g>`;
}

function svg(i: MapInfo, ui: MapUi): string {
  const { layer } = ui;
  const at = here(i, layer)?.place ?? null;
  const steps = trail(i, layer);
  const been = new Set(i.journey.flatMap((s) => within(layer, s.path)));
  const base = `<image href="${picture(ART[layer])}" width="${SIZE[layer].w}" height="${SIZE[layer].h}" preserveAspectRatio="none"/>`
    + (layer === "world" ? `<path class="border" d="${BORDERS}"/>${SEAS.map(([n, x, y]) => `<g class="sea" data-name="${n}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})"><g class="s"><text text-anchor="middle" y="4">${n}</text></g></g>`).join("")}` : "");
  const way = layer === "world" ? road(i) : null;
  const line = steps.length > 1 ? `${["trail under", "trail"].map((c) => `<polyline class="${c}" points="${steps.map((s) => `${s.place.x},${s.place.y}`).join(" ")}"/>`).join("")}` : "";
  const going = way ? `<line class="going" x1="${way[0].x}" y1="${way[0].y}" x2="${way[1].x}" y2="${way[1].y}"/>` : "";
  const me = at ?? (way ? { x: (way[0].x + way[1].x) / 2, y: (way[0].y + way[1].y) / 2 } : null);
  // Drawn last, so your own place and the one you tapped sit on top.
  const order = [...PLACES[layer]].sort((a, b) => Number(a === at || a.name === ui.pick) - Number(b === at || b.name === ui.pick));
  return `<svg class="nlw-atlas__svg l-${layer}" data-shows="${layer}" role="group" aria-label="Map: ${NAME[layer]}">${base}${line}${going}
    ${order.map((p) => mark(p, layer, `${been.has(p) ? "been" : ""}${p === at || way?.includes(p) ? " here" : ""}${p.name === ui.pick ? " pick" : ""}`)).join("")}
    ${me ? `<g class="me" data-x="${me.x}" data-y="${me.y}" transform="translate(${me.x} ${me.y})"><g class="s"><path d="M0 -2C-9 -14 -12 -18 -12 -25a12 12 0 0 1 24 0c0 7-3 11-12 23z"/><circle cy="-25" r="5"/></g></g>` : ""}</svg>`;
}

function about(i: MapInfo, layer: Layer, name: string): string {
  const p = PLACES[layer].find((x) => x.name === name);
  if (!p) return "";
  const at = here(i, layer)?.place;
  const days = [...new Set(i.journey.filter((s) => within(layer, s.path).includes(p) && s.day !== null).map((s) => s.day!))];
  const inKonoha = here(i, "world")?.place.name === "Konohagakure";
  const facts = [
    p === at ? "You're here." : within(layer, i.header.place).includes(p) ? "You're in this area now." : days.length ? `You were here on Day ${days.slice(-6).join(", ")}.` : "Not visited yet.",
    inKonoha && layer === "world" && TRAVEL[p.name] ? `From Konohagakure: ${TRAVEL[p.name]}.` : "",
    p.about ? "The position is approximate." : "",
  ];
  const info = INFO[p.name];
  const row = (label: string, text?: string) => (text ? `<div class="nlw-row"><span class="nlw-k">${label}</span><span class="nlw-v">${esc(text)}</span></div>` : "");
  const go = (names: string[], to: Layer = layer) => names.map((n) => `<button type="button" class="nlw-link" data-act="map.go" data-layer="${to}" data-name="${esc(n)}">${esc(n)}</button>`).join("");
  const links = (label: string, html: string) => (html ? `<div class="nlw-row"><span class="nlw-k">${label}</span><span class="nlw-v nlw-links">${html}</span></div>` : "");
  const parent = Object.keys(INFO).filter((n) => INFO[n]!.inside?.includes(p.name));
  const near = layer !== "world" ? PLACES[layer].filter((x) => x !== p).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 3).map((x) => x.name) : [];
  return `<div class="nlw-atlas__about" role="status"><b>${esc(p.name)}</b><span class="nlw-dim">${esc(facts.filter(Boolean).join(" "))}</span>
    <p>${esc(info?.text ?? "The World book doesn't describe this place.")}</p>
    ${row("Run by", info?.run)}${row("Prices", info?.prices)}${row("Rules", info?.rules)}${row("Dangers", info?.danger)}
    ${links("Part of", go(parent))}${links("Inside", go(info?.inside ?? []))}${links("Nearby", go(near))}</div>`;
}

/** Opens a place: a village's own map, or the map it is on, centred on it. `from` is the part of the world to go back to. */
export function goTo(layer: Layer, name: string, from?: MapUi["view"]): MapUi {
  const p = PLACES[layer].find((x) => x.name === name);
  const view = p ? clampView(layer, { x: p.x, y: p.y, w: layer === "world" ? 760 : 800 }) : null;
  const village = villageAt(layer, name);
  return village ? { layer: village, view: null, pick: null, back: from ?? view } : { layer, view, pick: p ? name : null };
}

/** One step out, and the place just left. */
export function goBack(ui: MapUi): { ui: MapUi; left: string } {
  if (ui.layer === "world" || (ui.pick && VIEW[ui.pick])) return { ui: { ...ui, pick: null }, left: ui.pick ?? "" };
  const left = NAME[ui.layer];
  return { ui: { ...AT_HOME, view: ui.back ?? goTo("world", left).back! }, left };
}

export function searchResults(query: string): string {
  if (!query.trim()) return "";
  const found = searchPlaces(query).slice(0, 7);
  return found.map(({ layer, place }) => `<button type="button" data-act="map.go" data-layer="${layer}" data-name="${esc(place.name)}"><b>${esc(place.name)}</b><span>${layer === "world" ? "" : `in ${NAME[layer]}`}</span></button>`).join("")
    || `<p>No place by that name is on the maps.</p>`;
}

export function renderMap(i: MapInfo, ui: MapUi): string {
  const { layer } = ui;
  const h = i.header;
  const found = here(i, layer);
  const step = (act: string, label: string, text: string) => `<button type="button" class="nlw-btn" data-act="${act}" aria-label="${label}" title="${label}">${text}</button>`;
  const scene = ui.pick ? VIEW[ui.pick] : undefined;
  const inside = scene || layer !== "world";
  const bar = inside ? `<div class="nlw-atlas__crumb"><button type="button" class="nlw-btn" data-act="map.back">‹ ${scene ? NAME[layer] : NAME.world}</button><b>${esc(scene ? ui.pick! : NAME[layer])}</b></div>` : "";
  // The world map shows which village you're in; this opens it at your spot.
  const near = layer === "world" && !scene ? VILLAGES.find((v) => here(i, v)) : undefined;
  const finest = h.place.at(-1) ?? "";
  const note = h.transit ? (layer === "world" && !road(i) ? `On the road: ${h.transit}. This route isn't on the map.` : "")
    : !found ? (layer !== "world" ? (here(i, "world")?.place.name === VILLAGE[layer] ? `${finest} isn't marked on this map.` : `You're not in ${VILLAGE[layer]}.`) : finest ? `${finest} isn't marked on this map.` : "")
    : found.exact ? "" : `${finest} isn't marked, so the pin shows ${found.place.name}.`;
  const stops = [...i.journey].reverse().slice(0, 30);
  return `${bar}<div class="nlw-atlas__bar"${scene ? " hidden" : ""}><input type="search" data-places aria-label="Find a place" placeholder="Find a place" autocomplete="off" value="${esc(ui.query ?? "")}">
      <div class="nlw-atlas__found">${searchResults(ui.query ?? "")}</div></div>
    ${scene ? `<div class="nlw-atlas"><img class="nlw-atlas__view" src="${picture(scene)}" width="900" height="400" alt="A view of ${esc(ui.pick!)}"></div>` : `<div class="nlw-atlas" data-map style="aspect-ratio:${SHOWN[layer].w}/${SHOWN[layer].h}">${svg(i, ui)}<div class="nlw-atlas__tools">${step("map.in", "Zoom in", "+")}${step("map.out", "Zoom out", "−")}${step("map.me", "Centre on you", "◎")}</div></div>`}
    ${near ? `<button type="button" class="nlw-btn nlw-atlas__near" data-act="map.go" data-layer="world" data-name="${NAME[near]}">See where you are in ${NAME[near]}</button>` : ""}
    ${ui.pick ? about(i, layer, ui.pick) : layer === "world" ? `<p class="nlw-lead nlw-dim">Tap a place marked › to see it up close.</p>` : about(i, "world", NAME[layer])}${note && !scene && !near ? `<p class="nlw-lead nlw-dim">${esc(note)}</p>` : ""}
    <h3 class="nlw-h">Journey</h3>${stops.length ? stops.map((s) => `<div class="nlw-row"><span class="nlw-k">${s.day === null ? "" : `Day ${s.day}`}</span><span class="nlw-v">${esc(s.transit ? `On the road: ${s.transit}` : s.path.join(" → "))}</span></div>`).join("") : `<p class="nlw-empty">Places show here as you visit them.</p>`}`;
}
