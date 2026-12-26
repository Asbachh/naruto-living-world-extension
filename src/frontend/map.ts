import { PLAIN, TAG, type Atlas, type PlaceNow } from "../shared/atlas";
import { buildingNamed, buildingsAt, insideOf, openTo, pathsOf, searchRooms, type Building, type Floor } from "../shared/interiors";
import { INFO } from "../shared/place-info";
import { locate, findPlace, PLACES, searchPlaces, TRAVEL, VILLAGE, VILLAGES, within, type Layer, type Place } from "../shared/places";
import type { Header, Stop } from "../shared/types";
import iwaArt from "./art/iwa.avif";
import kiriArt from "./art/kiri.avif";
import konohaArt from "./art/konoha.webp";
import kumoArt from "./art/kumo.avif";
import sunaArt from "./art/suna.avif";
import worldArt from "./art/world.webp";
import { buried, changesOn, stateOf } from "./changes";
import { CLOSE, detailIn, NEAR } from "./detail";
import { btn, esc } from "./html";
import { drawFloor, nameRooms } from "./interior";
import { BORDERS } from "./map-data";
import { TOWNS, VIEW, viewNow } from "./views";

const OURS = { w: 1400, h: 1300 };
export const SIZE: Record<Layer, { w: number; h: number }> = { world: { w: 2100, h: 1757 }, konoha: { w: 1409, h: 1336 }, suna: OURS, kiri: OURS, iwa: OURS, kumo: OURS };
/** The part shown: inside the source map's frame, so land runs off the edge instead of stopping short. */
export const SHOWN = Object.fromEntries((Object.keys(SIZE) as Layer[]).map((l) => [l, l === "world" ? { x: 38, y: 38, w: 2024, h: 1680 } : { x: 0, y: 0, ...SIZE[l] }])) as Record<Layer, { x: number; y: number; w: number; h: number }>;
const NAME: Record<Layer, string> = { world: "World map", ...VILLAGE };
const ART: Record<Layer, string> = { world: worldArt, konoha: konohaArt, suna: sunaArt, kiri: kiriArt, iwa: iwaArt, kumo: kumoArt };

/** One address per picture, so repainting the window doesn't handle a megabyte of text. */
const pictures = new Map<string, string>();
function picture(data: string): string {
  const known = pictures.get(data);
  if (known) return known;
  const [, type, body] = data.match(/^data:(image\/\w+);base64,(.+)$/s) ?? [];
  if (!body) return data;
  const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(body), (c) => c.charCodeAt(0))], { type }));
  pictures.set(data, url);
  return url;
}
export function freePictures(): void {
  for (const url of pictures.values()) URL.revokeObjectURL(url);
  pictures.clear();
}

const SEAS: Array<[string, number, number]> = [["Northern Ocean", 1590, 240], ["Eastern Sea", 1080, 690], ["Southern Sea", 1060, 1190], ["Southern Ocean", 390, 1550]];

/** Streets and quarters the World book names, shown once you're close: name, where, and how it's turned. */
const WAYS: Partial<Record<Layer, Array<[name: string, x: number, y: number, turn?: number]>>> = {
  konoha: [
    ["North–South Avenue", 739, 545, 88], ["North–South Avenue", 749, 1035, 90], ["East–West Avenue", 480, 703], ["East–West Avenue", 1080, 703],
    ["Administrative Core", 688, 304], ["Government & Support Corridor", 733, 403], ["Hotel District", 822, 250], ["Cultural & Leisure Quarter", 470, 318], ["Southwest Quiet Quarter", 520, 1000], ["Central-Southeast Park", 930, 772],
  ],
  iwa: [["Water mill", 564, 466], ["Water mill", 872, 460], ["Water mill", 536, 894], ["Hanging bridges", 838, 622], ["Hanging bridges", 456, 762]],
  kumo: [["Rope bridge", 745, 706], ["Rope bridge", 562, 640], ["Rope bridge", 860, 486], ["Rope bridge", 855, 640]],
};

export interface MapUi {
  layer: Layer;
  /** Centre and width in map pixels; null centres on the player. */
  view: { x: number; y: number; w: number } | null;
  /** The place tapped: its picture shows instead of the map. */
  pick: string | null;
  /** In a village: the part of the world to go back to. */
  back?: MapUi["view"];
  /** The building you're looking inside. Its floor and room are where you've got to; the view is in the plan's own units. */
  plan?: { name: string; floor: number; room: string | null; view: MapUi["view"] } | null;
  /** What is typed in the search box. */
  query?: string;
}

export interface MapInfo { header: Header; journey: Stop[]; /** What stands where by now. */ atlas?: Atlas; /** False if the player wants no floor plans. */ rooms?: boolean }

/* What the moment makes of a place. Pages and buttons go by the usual name; only what is written changes. */
const nowOf = (i: MapInfo | null, name: string): PlaceNow => i?.atlas?.places[name] ?? {};
const there = (i: MapInfo | null, name: string) => !nowOf(i, name).hidden;
const called = (i: MapInfo | null, name: string) => nowOf(i, name).name ?? name;
/** Its rooms and its everyday picture are of something that isn't standing. */
const down = (i: MapInfo | null, name: string) => /^(?:ruin|rebuilding)$/.test(nowOf(i, name).look ?? "");
/** The way into buildings is open. */
const mayEnter = (i: MapInfo | null) => i?.rooms !== false;
/** A map or page of something that isn't there, or not yet, closes. */
export function settle(i: MapInfo, ui: MapUi): MapUi {
  if (i.atlas?.closed.includes(ui.layer)) return { ...ui, ...AT_HOME, back: undefined, plan: null };
  const lost = ui.pick && !there(i, ui.pick), shut = ui.plan && (!mayEnter(i) || down(i, buildingNamed(ui.plan.name)?.at ?? ""));
  return lost || shut ? { ...ui, pick: lost ? null : ui.pick, plan: null } : ui;
}

const here = (i: MapInfo, layer: Layer) => locate(layer, i.header.place);
/** Every visit starts on the world map. */
export const AT_HOME: Readonly<MapUi> = { layer: "world", view: null, pick: null };
/** The village map behind a place on the world map. */
const villageAt = (layer: Layer, name: string) => (layer === "world" ? VILLAGES.find((v) => VILLAGE[v] === name) : undefined);
/** The same, if the village has been built by now. */
const opensOn = (i: MapInfo | null, layer: Layer, name: string) => { const v = villageAt(layer, name); return v && !i?.atlas?.closed.includes(v) ? v : undefined; };

/** Both ends of "[In Transit: A → B]". */
function road(i: MapInfo): [Place, Place] | null {
  const [a, b] = i.header.transit.split("→").map((x) => findPlace("world", x));
  return a && b && a !== b ? [a, b] : null;
}

/** How much is in view at first: part of the world, or a whole village. */
const START = Object.fromEntries((Object.keys(SIZE) as Layer[]).map((l) => [l, l === "world" ? 820 : SIZE[l].w])) as Record<Layer, number>;
const MIN = 120;
type Frame = { x: number; y: number; w: number; h: number };
/** A plan has a little ground around it. */
const planFrame = (f: Floor): Frame => ({ x: -.6, y: -.6, w: f.w + 1.2, h: f.h + 1.2 });

export function clampView(of: Layer | Frame, v: { x: number; y: number; w: number }) {
  const s = typeof of === "string" ? SHOWN[of] : of;
  const w = Math.max(typeof of === "string" ? MIN : s.w / 4, Math.min(s.w, v.w));
  const h = (w * s.h) / s.w; // the box has the map's own shape
  return { w, x: Math.max(s.x + w / 2, Math.min(s.x + s.w - w / 2, v.x)), y: Math.max(s.y + h / 2, Math.min(s.y + s.h - h / 2, v.y)) };
}

/** The building being looked at, as far as your character may see it. */
function planOf(i: MapInfo, ui: MapUi): { building: Building; floors: Floor[]; floor: Floor } | null {
  const building = ui.plan && buildingNamed(ui.plan.name);
  const floors = building ? openTo(building, pathsOf(i.header.place, i.journey)) : [];
  return building && floors.length ? { building, floors, floor: floors[ui.plan!.floor] ?? floors[0]! } : null;
}
/** What can be moved about in: the map, or one floor of a building. */
export const frameOf = (i: MapInfo, ui: MapUi): Layer | Frame => { const p = planOf(i, ui); return p ? planFrame(p.floor) : ui.layer; };
export const withView = (ui: MapUi, view: MapUi["view"]): MapUi => (ui.plan ? { ...ui, plan: { ...ui.plan, view } } : { ...ui, view });

export function viewOf(i: MapInfo, ui: MapUi): { x: number; y: number; w: number } {
  const { layer } = ui;
  const plan = planOf(i, ui);
  if (plan) return ui.plan!.view ?? clampView(planFrame(plan.floor), { x: 0, y: 0, w: 999 });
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

/** Redraws what's in view as sharp shapes, a little past its sides so that a small drag needs nothing new. */
let drawn: { key: string; box: [number, number, number, number]; art: string } | null = null;
/** The world as the map on screen shows it. */
let shown: Atlas = PLAIN;
function sharpen(svg: SVGSVGElement, layer: Layer, v: { x: number; y: number; w: number }, h: number): void {
  const into = svg.querySelector<SVGGElement>(".detail");
  const near = v.w <= NEAR[layer];
  svg.dataset.near = near ? "1" : "";
  if (!into) return;
  const key = !near ? "" : `${layer} ${v.w <= CLOSE} ${stateOf(shown)}`;
  const view = [v.x - v.w / 2, v.y - h / 2, v.x + v.w / 2, v.y + h / 2] as const;
  if (!key) { if (into.dataset.key) { into.dataset.key = ""; into.innerHTML = ""; } return; }
  const fits = drawn?.key === key && drawn.box[0] <= view[0] && drawn.box[1] <= view[1] && drawn.box[2] >= view[2] && drawn.box[3] >= view[3] && drawn.box[2] - drawn.box[0] < v.w * 3;
  if (!fits) {
    const box: [number, number, number, number] = [view[0] - v.w * .3, view[1] - h * .3, view[2] + v.w * .3, view[3] + h * .3];
    drawn = { key, box, art: detailIn(layer, box, v.w, buried(layer, shown), (name) => { const p = shown.places[name]; return !!p?.hidden || p?.look === "ruin" || p?.look === "building" || p?.look === "rebuilding"; }) };
  }
  const now = `${key} ${drawn!.box.join()}`;
  if (into.dataset.key !== now) { into.dataset.key = now; into.innerHTML = drawn!.art; }
}

/** Size the drawing for a box; marks and names keep their size on screen. */
export function applyView(svg: SVGSVGElement, v: { x: number; y: number; w: number }, box: { width: number; height: number }): void {
  const width = box.width || 396;
  const h = (v.w * (box.height || 330)) / width;
  svg.setAttribute("viewBox", `${(v.x - v.w / 2).toFixed(1)} ${(v.y - h / 2).toFixed(1)} ${v.w.toFixed(1)} ${h.toFixed(1)}`);
  const unit = v.w / width;
  svg.style.setProperty("--u", unit.toFixed(4));
  if (svg.dataset.shows !== "plan") sharpen(svg, svg.dataset.shows as Layer, v, h);
  svg.dataset.zoom = unit > 3.4 ? "far" : unit > 1.45 ? "mid" : "near";
  // Names are laid out against the whole map, never the part in view, so dragging can't move or hide one.
  if (svg.dataset.unit === String(unit)) return;
  svg.dataset.unit = String(unit);
  if (svg.dataset.shows === "plan") return nameRooms(svg, unit);
  const s = SHOWN[svg.dataset.shows as Layer];
  declutter(svg, unit, { left: s.x / unit, right: (s.x + s.w) / unit, bottom: (s.y + s.h) / unit }, v.w >= s.w);
}

const RANK = ["here", "front", "been", "k-great", "k-hidden", "k-land", "k-site"];
type Box = [x0: number, y0: number, x1: number, y1: number];

/** Where names would overlap, the less important one moves aside, or is left out if there is no room. */
function declutter(svg: SVGSVGElement, unit: number, edge: { left: number; right: number; bottom: number }, whole: boolean): void {
  const zoom = svg.dataset.zoom;
  const world = svg.classList.contains("l-world");
  const SEA = RANK.length;
  const isArea = (g: Element) => !g.querySelector(".dot,.swords");
  const at = (g: SVGGElement) => ({ g, x: Number(g.dataset.x) / unit, y: Number(g.dataset.y) / unit });
  const all = [...svg.querySelectorAll<SVGGElement>(".p,.sea,.front")]
    .map((g) => ({ ...at(g), rank: g.classList.contains("sea") ? SEA : RANK.findIndex((c) => g.classList.contains(c)) }));
  const marks = all.filter((m) => (!world || m.rank === SEA || m.rank < (zoom === "far" ? 4 : zoom === "mid" ? 6 : 7)) && !(zoom === "far" && m.g.matches(".lost:not(.here,.been)")));
  const hits = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const taken: Array<{ box: Box; g: Element | null; dot?: boolean }> = marks.filter((m) => !isArea(m.g)).map(({ g, x, y }) => ({ g, dot: true, box: [x - 5, y - 5, x + 5, y + 5] }));
  // With the whole map in view it can't be dragged, so keep names out from under the zoom buttons.
  if (whole) taken.push({ g: null, box: [edge.right - 42, edge.bottom - 116, edge.right, edge.bottom] });
  const pin = svg.querySelector<SVGGElement>(".me");
  if (pin) {
    const { x, y } = at(pin);
    taken.push({ g: marks.find((m) => m.x === x && m.y === y)?.g ?? null, box: [x - 12, y - 37, x + 12, y] });
  }
  for (const { g, rank, x, y } of marks.sort((a, b) => a.rank - b.rank || Number(a.g.dataset.n ?? 0) - Number(b.g.dataset.n ?? 0))) {
    const area = isArea(g);
    const wide = ((g.dataset.name ?? "").length + (g.matches(".opens") ? 2 : 0)) * (rank === SEA ? 10.5 : area && g.matches(".k-great") ? 7.6 : 6.7);
    // Centred names slide inward at the map's sides.
    const slide = Math.max(0, edge.left + 4 - (x - wide / 2)) - Math.max(0, x + wide / 2 - (edge.right - 4));
    const under = (dy: number) => ({ box: [x + slide - wide / 2, y + dy - 7, x + slide + wide / 2, y + dy + 7] as Box, x: slide, y: 4 + dy, anchor: "middle" });
    const right = { box: [x + 6, y - 7, x + 8 + wide, y + 7] as Box, x: 8, y: 4, anchor: "start" };
    const left = { box: [x - 8 - wide, y - 7, x - 6, y + 7] as Box, x: -8, y: 4, anchor: "end" };
    // Lands and seas shift up or down; a dot's name goes beside or under it. Spots inside the frame come first.
    const cutOff = (s: { box: Box }) => Number(s.box[0] < edge.left || s.box[2] > edge.right);
    const spots = (area ? [0, 15, -15, 28, -28].map(under) : [right, left, under(15)]).sort((a, b) => cutOff(a) - cutOff(b));
    const clear = (box: Box, dots: boolean) => !taken.some((t) => t.g !== g && (dots || !t.dot) && hits(t.box, box));
    // Where you are is always named, over a neighbour's dot if need be.
    const spot = spots.find((s) => clear(s.box, true)) ?? (g.matches(".here") ? spots.find((s) => clear(s.box, false)) ?? spots[0] : undefined);
    g.classList.toggle("mute", !spot);
    const put = spot ?? spots[0]!;
    const label = g.querySelector("text")!;
    label.setAttribute("x", String(put.x));
    label.setAttribute("y", String(put.y));
    label.setAttribute("text-anchor", put.anchor);
    if (spot) taken.push({ g, box: spot.box });
  }
  // Streets and quarters go wherever places leave room.
  for (const g of svg.querySelectorAll<SVGGElement>(".way")) {
    const { x, y } = at(g), long = g.dataset.name!.length * 3.5, up = Number(g.dataset.turn) > 45;
    const box: Box = up ? [x - 7, y - long, x + 7, y + long] : [x - long, y - 7, x + long, y + 7];
    const hidden = !svg.dataset.near || taken.some((t) => hits(t.box, box));
    g.classList.toggle("off", hidden);
    if (!hidden) taken.push({ g, box });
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

function mark(i: MapInfo, p: Place, layer: Layer, cls: string): string {
  const area = layer === "world" ? p.kind === "great" || p.kind === "land" : p.kind === "land";
  const opens = opensOn(i, layer, p.name); // has a map of its own
  const { look, tag } = nowOf(i, p.name), name = called(i, p.name), lost = look === "ruin";
  const label = esc(name) + (opens ? " ›" : "");
  // Lands are names on the map; everything else is a dot with a name beside it.
  const inner = area ? `<circle class="hit" r="13"/><text class="area" text-anchor="middle" y="4">${label}</text>`
    : `<circle class="hit" r="11"/>${lost ? `<path class="dot" d="M-3.4 -3.4L3.4 3.4M3.4 -3.4L-3.4 3.4"/>` : `<circle class="dot" r="${p.kind === "site" ? 3 : 4.5}"/>`}<text x="8" y="4">${label}</text>`;
  return `<g class="p k-${p.kind}${opens ? " opens" : ""}${look ? ` now-${look}` : ""}${lost ? " lost" : ""} ${cls}" data-place="${esc(p.name)}" data-name="${esc(name)}" data-n="${PLACES[layer].indexOf(p)}" data-x="${p.x}" data-y="${p.y}" role="button" tabindex="0" aria-label="Open ${esc(name)}${look ? `, ${esc((tag ?? TAG[look]).toLowerCase())}` : ""}" transform="translate(${p.x} ${p.y})"><g class="s">${inner}</g></g>`;
}

function svg(i: MapInfo, ui: MapUi): string {
  const { layer } = ui;
  const at = here(i, layer)?.place ?? null;
  const steps = trail(i, layer);
  const been = new Set(i.journey.flatMap((s) => within(layer, s.path)));
  const flat = layer !== "world" && down(i, VILLAGE[layer]);
  shown = i.atlas ?? PLAIN;
  const base = `<image href="${picture(ART[layer])}" width="${SIZE[layer].w}" height="${SIZE[layer].h}" preserveAspectRatio="none"/><g class="fine detail" aria-hidden="true"></g><g class="fine changes" aria-hidden="true">${changesOn(layer, shown)}</g>`
    + (layer === "world" ? `<path class="border" d="${BORDERS}"/>${SEAS.map(([n, x, y]) => `<g class="sea" data-name="${n}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})"><g class="s"><text text-anchor="middle" y="4">${n}</text></g></g>`).join("")}` : "")
    + (layer === "world" ? shown.fronts.map(({ name, x, y }) => `<g class="front" data-name="${esc(name)}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})"><g class="s"><path class="swords under" d="M-7 -7L6 6M7 -7L-6 6M-7.5 2.5L-2.5 7.5M7.5 2.5L2.5 7.5"/><path class="swords" d="M-7 -7L6 6M7 -7L-6 6M-7.5 2.5L-2.5 7.5M7.5 2.5L2.5 7.5"/><text x="11" y="4">${esc(name)}</text></g></g>`).join("") : "")
    + (flat ? [] : WAYS[layer] ?? []).map(([n, x, y, turn = 0]) => `<g class="way off" data-name="${esc(n)}" data-x="${x}" data-y="${y}" data-turn="${turn}" transform="translate(${x} ${y}) rotate(${turn})"><g class="s"><text text-anchor="middle" y="4">${esc(n)}</text></g></g>`).join("");
  const way = layer === "world" ? road(i) : null;
  const line = steps.length > 1 ? `${["trail under", "trail"].map((c) => `<polyline class="${c}" points="${steps.map((s) => `${s.place.x},${s.place.y}`).join(" ")}"/>`).join("")}` : "";
  const going = way ? `<line class="going" x1="${way[0].x}" y1="${way[0].y}" x2="${way[1].x}" y2="${way[1].y}"/>` : "";
  const me = at ?? (way ? { x: (way[0].x + way[1].x) / 2, y: (way[0].y + way[1].y) / 2 } : null);
  // Drawn last, so your own place sits on top.
  const order = PLACES[layer].filter((p) => p === at || there(i, p.name)).sort((a, b) => Number(a === at) - Number(b === at));
  return `<svg class="nlw-atlas__svg l-${layer}" data-shows="${layer}" role="group" aria-label="Map: ${NAME[layer]}">${base}${line}${going}
    ${order.map((p) => mark(i, p, layer, `${been.has(p) ? "been" : ""}${p === at || way?.includes(p) ? " here" : ""}`)).join("")}
    ${me ? `<g class="me" data-x="${me.x}" data-y="${me.y}" transform="translate(${me.x} ${me.y})"><g class="s"><path d="M0 -2C-9 -14 -12 -18 -12 -25a12 12 0 0 1 24 0c0 7-3 11-12 23z"/><circle cy="-25" r="5"/></g></g>` : ""}</svg>`;
}

function about(i: MapInfo, layer: Layer, name: string): string {
  const p = PLACES[layer].find((x) => x.name === name);
  if (!p || !there(i, name)) return "";
  const at = here(i, layer)?.place, now = nowOf(i, name);
  const days = [...new Set(i.journey.filter((s) => within(layer, s.path).includes(p) && s.day !== null).map((s) => s.day!))];
  const inKonoha = here(i, "world")?.place.name === "Konohagakure";
  const facts = [
    p === at ? "You're here." : within(layer, i.header.place).includes(p) ? "You're in this area now." : days.length ? `You were here on Day ${days.slice(-6).join(", ")}.` : "Not visited yet.",
    inKonoha && layer === "world" && TRAVEL[p.name] ? `From Konohagakure: ${TRAVEL[p.name]}.` : "",
    p.about ? "The position is approximate." : "",
  ];
  const info = { ...INFO[p.name], ...now }, tag = now.look && (now.tag ?? TAG[now.look]);
  const row = (label: string, text?: string) => (text ? `<div class="nlw-row"><span class="nlw-k">${label}</span><span class="nlw-v">${esc(text)}</span></div>` : "");
  const go = (names: string[], to: Layer = layer) => names.filter((n) => there(i, n)).map((n) => `<button type="button" class="nlw-link" data-act="map.go" data-layer="${to}" data-name="${esc(n)}">${esc(called(i, n))}</button>`).join("");
  const links = (label: string, html: string) => (html ? `<div class="nlw-row"><span class="nlw-k">${label}</span><span class="nlw-v nlw-links">${html}</span></div>` : "");
  const parent = Object.keys(INFO).filter((n) => INFO[n]!.inside?.includes(p.name));
  const near = layer !== "world" ? PLACES[layer].filter((x) => x !== p && there(i, x.name)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 3).map((x) => x.name) : [];
  return `<div class="nlw-atlas__about" role="status"><b>${esc(called(i, name))}${tag ? ` <span class="nlw-atlas__tag now-${now.look}">${esc(tag)}${now.day == null ? "" : `, Day ${now.day}`}</span>` : ""}</b><span class="nlw-dim">${esc(facts.filter(Boolean).join(" "))}</span>
    ${now.now ? `<p>${esc(now.now)}</p>` : ""}<p${down(i, name) ? ` class="nlw-dim"` : ""}>${down(i, name) && now.text === undefined ? "How it was: " : ""}${esc(info.text ?? "The World book doesn't describe this place.")}</p>
    ${row("Run by", info.run)}${row("Prices", info.prices)}${row("Rules", info.rules)}${row("Dangers", info.danger)}
    ${links("Part of", go(parent))}${links("Inside", go(info.inside ?? []))}${links("Nearby", go(near))}${down(i, name) || !mayEnter(i) ? "" : doors(layer, name)}</div>`;
}

const inside = (b: Building, label: string, cls = "") => btn("map.inside", label, { name: b.name }, cls);
/** The ways into a place's buildings. A place without a picture opens on its plan, so it needs none. */
function doors(layer: Layer, name: string): string {
  const all = VIEW[name] ? buildingsAt(layer, name) : buildingsAt(layer, name).slice(1);
  return all.length ? `<div class="nlw-acts">${all.map((b) => inside(b, b.usual ? `Look inside ${/^[aeiou]/i.test(b.name) ? "an" : "a"} ${b.name.toLowerCase()}` : all.length === 1 && (b.at === b.name || names(b).includes(b.at)) ? "Step inside" : `Step inside ${b.name}`, "nlw-btn--main")).join("")}</div>` : "";
}
const names = (b: Building) => [b.name, ...b.also];

/** Opens a building on the floor you're on, or on the floor of the room asked for. */
export function goInside(i: MapInfo, ui: MapUi, name: string, room: string | null = null): MapUi {
  const b = buildingNamed(name);
  if (!b || !mayEnter(i) || down(i, b.at) || !there(i, b.at)) return ui;
  const me = insideOf(i.header.place);
  const floor = room ? openTo(b, pathsOf(i.header.place, i.journey)).findIndex((f) => f.rooms.some((r) => r.name === room)) : me?.building === b ? me.floor : 0;
  const plan = { name, floor: Math.max(0, floor), room, view: null };
  if (!PLACES[b.layer].some((p) => p.name === b.at) || opensOn(i, b.layer, b.at)) return { ...ui, plan };
  return ui.layer === b.layer ? { ...ui, pick: b.at, plan } : { ...goTo(b.layer, b.at), plan };
}

/** A room's name inside a sentence: "the staff room", but "Room 301", "the Mission Desk" and "Hokage's Office". */
const roomed = (name: string) => (/^Room \d|^[A-Z]\w+'s Office/.test(name) ? name : `the ${/ [A-Z]|^Kage/.test(name) ? name : name[0]!.toLowerCase() + name.slice(1)}`);

/** The room tapped, or the whole floor's rooms as a list. */
function rooms(i: MapInfo, p: NonNullable<ReturnType<typeof planOf>>, on: string | null): string {
  const { building: b, floor } = p, me = insideOf(i.header.place), mine = me?.building === b, room = floor.rooms.find((r) => r.name === on);
  const reach = mine || (b.layer === "world" ? within("world", i.header.place).some((x) => x.name === b.at) : here(i, "world")?.place.name === VILLAGE[b.layer]);
  if (room) {
    const the = roomed(room.name);
    return `<div class="nlw-atlas__about" role="status"><b>${esc(room.name)}</b>${mine && me!.room === room ? `<span class="nlw-dim">You're here.</span>` : ""}<p>${esc(room.text)}</p>
      ${room.guess ? `<span class="nlw-dim">The World book doesn't describe this room. It's drawn the way such rooms usually are.</span>` : ""}
      <div class="nlw-acts">${reach && !i.header.transit && !(mine && me!.room === room) ? btn("say", "Go here", { text: mine ? `I go to ${the}.` : `I go to ${b.name}, to ${the}.` }, "nlw-btn--main") : ""}${btn("map.room", "All rooms", { name: "" })}</div></div>`;
  }
  const list = floor.rooms.map((r) => `<button type="button" class="nlw-link" data-act="map.room" data-name="${esc(r.name)}">${esc(r.name)}</button>`).join("");
  return `<div class="nlw-atlas__about" role="status"><b>${esc(floor.name)}</b><span class="nlw-dim">${mine && me!.room ? `You're here: ${esc(me!.room.name)}${floor.rooms.includes(me!.room) ? "" : `, on another floor`}. ` : ""}Tap a room to see what it's for.</span>
    <div class="nlw-row"><span class="nlw-k">Rooms</span><span class="nlw-v nlw-links">${list}</span></div>
    <span class="nlw-dim">${b.usual ? `Every ${esc(b.name.toLowerCase())} is a little different. This is the usual sort.` : "The World book gives no floor plans, so the layout is our own."}</span></div>`;
}

function planSvg(i: MapInfo, ui: MapUi, p: NonNullable<ReturnType<typeof planOf>>): string {
  const me = insideOf(i.header.place), room = me?.building === p.building ? p.floor.rooms.find((r) => r === me.room) : undefined;
  const at = room && { x: room.x + (room.tag?.[0] ?? room.w / 2), y: room.y + (room.tag?.[1] ?? room.h / 2) };
  return `<svg class="nlw-atlas__svg l-plan" data-shows="plan" role="group" aria-label="${esc(`${p.building.name}: ${p.floor.name}`)}">${drawFloor(p.floor, p.floor.rooms, room?.name ?? null, ui.plan!.room)}${at ? `<g class="me" transform="translate(${at.x} ${at.y})"><g class="s"><path d="M0 -2C-9 -14 -12 -18 -12 -25a12 12 0 0 1 24 0c0 7-3 11-12 23z"/><circle cy="-25" r="5"/></g></g>` : ""}</svg>`;
}

/** Opens a place: a village's own map, or the map it is on, centred on it. `from` is the part of the world to go back to. */
export function goTo(layer: Layer, name: string, from?: MapUi["view"], i: MapInfo | null = null): MapUi {
  const p = PLACES[layer].find((x) => x.name === name);
  const view = p ? clampView(layer, { x: p.x, y: p.y, w: layer === "world" ? 760 : 800 }) : null;
  if (!there(i, name)) return { layer, view, pick: null };
  const village = opensOn(i, layer, name);
  if (village) return { layer: village, view: null, pick: null, back: from ?? view };
  // A place without a picture of its own opens on its plan.
  const plan = p && mayEnter(i) && !viewNow(name, i?.atlas) && !down(i, name) ? buildingsAt(layer, name)[0] : undefined;
  return { layer, view, pick: p ? name : null, ...(plan ? { plan: { name: plan.name, floor: 0, room: null, view: null } } : {}) };
}

/** One step out, and the place just left. */
export function goBack(from: MapUi): { ui: MapUi; left: string } {
  const { plan, ...ui } = from;
  if (plan && ui.pick && VIEW[ui.pick]) return { ui, left: ui.pick };
  if (plan && !ui.pick) return { ui, left: plan.name };
  if (ui.layer === "world" || ui.pick) return { ui: { ...ui, pick: null }, left: ui.pick ?? "" };
  const left = NAME[ui.layer];
  return { ui: { ...AT_HOME, view: ui.back ?? goTo("world", left).back! }, left };
}

export function searchResults(query: string, i: MapInfo | null = null): string {
  if (!query.trim()) return "";
  const indoors = !mayEnter(i) ? [] : searchRooms(query, i ? pathsOf(i.header.place, i.journey) : []).filter(({ building: b }) => there(i, b.at) && !down(i, b.at) && !i?.atlas?.closed.includes(b.layer)).slice(0, 3);
  const found = searchPlaces(query, (n) => (there(i, n) ? called(i, n) : null)).filter((x) => !i?.atlas?.closed.includes(x.layer)).slice(0, 7 - indoors.length);
  return [...found.map(({ layer, place }) => `<button type="button" data-act="map.go" data-layer="${layer}" data-name="${esc(place.name)}"><b>${esc(called(i, place.name))}</b><span>${layer === "world" ? "" : `in ${NAME[layer]}`}</span></button>`),
    ...indoors.map(({ building: b, room }) => `<button type="button" data-act="map.inside" data-name="${esc(b.name)}"${room ? ` data-room="${esc(room.name)}"` : ""}><b>${esc(room?.name ?? b.name)}</b><span>in ${esc(room ? b.name : b.at)}</span></button>`)].join("")
    || `<p>No place by that name is on the maps.</p>`;
}

/** The age the story is in, if that is the past, or the war that is on. */
const ageOn = (i: MapInfo) => (i.atlas?.age ? `<div class="nlw-atlas__age"><b>${esc(i.atlas.age)}</b><span>${esc(i.atlas.about)}</span></div>` : "");
/** What the story has built or broken so far. */
function changesIn(i: MapInfo): string {
  const a = i.atlas;
  const list = a ? a.changed.filter((n) => a.places[n]?.look) : [];
  return list.length ? `<div class="nlw-atlas__age below"><b>Changed in your story</b><span class="nlw-links">${list.map((n) => { const now = a!.places[n]!; return `<button type="button" class="nlw-link" data-act="map.go" data-layer="${PLACES.world.some((p) => p.name === n) ? "world" : (Object.keys(PLACES) as Layer[]).find((l) => PLACES[l].some((p) => p.name === n))}" data-name="${esc(n)}">${esc(called(i, n))} (${esc((now.tag ?? TAG[now.look!]).toLowerCase())})</button>`; }).join("")}</span></div>` : "";
}

export function renderMap(i: MapInfo, asked: MapUi): string {
  const ui = settle(i, asked), { layer } = ui;
  const h = i.header;
  const found = here(i, layer);
  const step = (act: string, label: string, text: string) => `<button type="button" class="nlw-btn" data-act="${act}" aria-label="${label}" title="${label}">${text}</button>`;
  const plan = planOf(i, ui);
  const pic = ui.pick ? viewNow(ui.pick, i.atlas) : undefined;
  const scene = !plan && pic?.art;
  const up = plan ? (pic ? ui.pick! : NAME[layer]) : scene ? NAME[layer] : NAME.world;
  const bar = plan || scene || layer !== "world" ? `<div class="nlw-atlas__crumb"><button type="button" class="nlw-btn" data-act="map.back">‹ ${esc(up)}</button><b>${esc(plan ? (up === plan.building.name ? "Inside" : plan.building.name) : scene ? called(i, ui.pick!) : NAME[layer])}</b></div>` : "";
  // The world map shows which village you're in; this opens it at your spot.
  const near = layer === "world" && !scene && !plan ? VILLAGES.find((v) => here(i, v) && opensOn(i, "world", VILLAGE[v])) : undefined;
  const inn = !scene && !plan && mayEnter(i) ? insideOf(h.place) : null, me = inn && !down(i, inn.building.at) ? inn : null;
  const finest = h.place.at(-1) ?? "";
  const note = h.transit ? (layer === "world" && !road(i) ? `On the road: ${h.transit}. This route isn't on the map.` : "")
    : !found ? (layer !== "world" ? (here(i, "world")?.place.name === VILLAGE[layer] ? `${finest} isn't marked on this map.` : `You're not in ${VILLAGE[layer]}.`) : finest ? `${finest} isn't marked on this map.` : "")
    : found.exact ? "" : `${finest} isn't marked, so the pin shows ${called(i, found.place.name)}.`;
  const stops = [...i.journey].reverse().slice(0, 30);
  const tools = `<div class="nlw-atlas__tools">${step("map.in", "Zoom in", "+")}${step("map.out", "Zoom out", "−")}${step("map.me", plan ? "Show the whole floor" : "Centre on you", "◎")}</div>`;
  const journey = `<h3 class="nlw-h">Journey</h3>${stops.length ? stops.map((s) => `<div class="nlw-row"><span class="nlw-k">${s.day === null ? "" : `Day ${s.day}`}</span><span class="nlw-v">${esc(s.transit ? `On the road: ${s.transit}` : s.path.join(" → "))}</span></div>`).join("") : `<p class="nlw-empty">Places show here as you visit them.</p>`}`;
  if (plan) return `${bar}${plan.floors.length > 1 ? `<div class="nlw-floors" role="group" aria-label="Floors">${plan.floors.map((f, k) => `<button type="button" class="nlw-btn" data-act="map.floor" data-n="${k}" aria-pressed="${f === plan.floor}">${esc(f.name)}</button>`).join("")}</div>` : ""}
    <div class="nlw-atlas" data-map style="aspect-ratio:${planFrame(plan.floor).w}/${planFrame(plan.floor).h}">${planSvg(i, ui, plan)}${tools}</div>
    ${rooms(i, plan, ui.plan!.room)}${ui.pick && !pic ? about(i, layer, ui.pick) : ""}
    ${journey}`;
  return `${bar}${scene ? "" : ageOn(i)}<div class="nlw-atlas__bar"${scene ? " hidden" : ""}><input type="search" data-places aria-label="Find a place" placeholder="Find a place" autocomplete="off" value="${esc(ui.query ?? "")}">
      <div class="nlw-atlas__found">${searchResults(ui.query ?? "", i)}</div></div>
    ${scene ? `<div class="nlw-atlas"><img class="nlw-atlas__view${pic!.before ? " was" : ""}" src="${picture(scene)}" width="900" height="${TOWNS[ui.pick!] === scene ? 520 : 400}" alt="A view of ${esc(called(i, ui.pick!))}${pic!.before ? ", as it was" : ""}">${pic!.before ? `<span class="nlw-atlas__was">As it was</span>` : ""}</div>` : `<div class="nlw-atlas" data-map style="aspect-ratio:${SHOWN[layer].w}/${SHOWN[layer].h}">${svg(i, ui)}${tools}</div>`}
    ${near ? `<button type="button" class="nlw-btn nlw-atlas__near" data-act="map.go" data-layer="world" data-name="${NAME[near]}">See where you are in ${NAME[near]}</button>` : ""}${me ? inside(me.building, me.building.usual ? `See the rooms of the ${me.building.name.toLowerCase()}` : `See the rooms of ${me.building.name}`, "nlw-atlas__near") : ""}
    ${ui.pick ? about(i, layer, ui.pick) : layer === "world" ? `<p class="nlw-lead nlw-dim">Tap any place to see it up close.${shown.closed.length ? "" : " Those marked › have a map of their own."}</p>` : about(i, "world", NAME[layer])}${note && !scene && !near ? `<p class="nlw-lead nlw-dim">${esc(note)}</p>` : ""}${scene ? "" : changesIn(i)}
    ${journey}`;
}
