import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { applyView, clampView, goBack, goTo, renderMap, SHOWN, SIZE, viewOf, type MapInfo, type MapUi } from "../src/frontend/map";
import { VIEW } from "../src/frontend/views";
import { fold } from "../src/shared/engine";
import { PLACES, VILLAGE, VILLAGES, type Layer } from "../src/shared/places";
import { msgs, reply, START } from "./fixtures";

const base = fold(msgs(START, reply())).state;
const box = { width: 366, height: 304 };
const doc = new Window().document as unknown as Document;
/** Zooms a drawn map to a place, laying its names out afresh. */
function zoomTo(svg: SVGSVGElement, layer: Layer, name: string, w: number): SVGSVGElement {
  const p = PLACES[layer].find((x) => x.name === name)!;
  svg.removeAttribute("data-unit");
  applyView(svg, clampView(layer, { x: p.x, y: p.y, w }), box);
  return svg;
}
/** Draws the map with the player at `path`, at a zoom, and hands back the drawing. */
function draw(layer: Layer, path: string[], w?: number): SVGSVGElement {
  const info: MapInfo = { header: { ...base.header!, place: path, transit: "" }, journey: [] };
  const ui: MapUi = { layer, view: null, pick: null };
  doc.body.innerHTML = renderMap(info, ui);
  const svg = doc.querySelector<SVGSVGElement>(".nlw-atlas__svg")!;
  svg.querySelector(".detail")!.remove(); // the art has no part in where names go, and is slow to draw here
  if (w) return zoomTo(svg, layer, path.at(-1)!, w);
  applyView(svg, viewOf(info, ui), box);
  return svg;
}

for (const layer of ["world", ...VILLAGES] as const) {
  test(`${layer}: where you are is named at every zoom`, () => {
    const unnamed: string[] = [];
    for (const p of PLACES[layer]) {
      const svg = draw(layer, layer === "world" ? [p.name] : [VILLAGE[layer], p.name]);
      for (const w of [9999, 900, 300]) {
        const g = zoomTo(svg, layer, p.name, w).querySelector(".here");
        if (!g || g.classList.contains("mute")) unnamed.push(`${p.name} at ${w}`);
      }
    }
    expect(unnamed).toEqual([]);
  }, 20_000); // draws and zooms every place on the map, near Bun's 5 s default
}

/** Each written name and where it sits. Small sites are hidden by the styles when the world is zoomed out. */
const names = (svg: SVGSVGElement) => new Map([...svg.querySelectorAll<SVGGElement>(".p:not(.mute)")].filter((g) => !svg.matches(".l-world[data-zoom=mid]") || !g.matches(".k-site:not(.here,.been)")).map((g) => {
  const t = g.querySelector("text")!;
  return [g.dataset.place!, ["x", "y", "text-anchor"].map((k) => t.getAttribute(k) || "start").join(" ")];
}));
test("tapping any place opens its picture, or its rooms if it has none, and back returns to the same part of the map", () => {
  for (const layer of ["world", ...VILLAGES] as const) for (const p of PLACES[layer]) {
    if (goTo(layer, p.name).layer !== layer) continue; // a village with its own map
    const view = { x: 700, y: 600, w: 500 };
    const ui: MapUi = { ...goTo(layer, p.name), view };
    doc.body.innerHTML = renderMap({ header: { ...base.header!, place: [p.name], transit: "" }, journey: [] }, ui);
    if (VIEW[p.name]) {
      expect(doc.querySelector("img")?.getAttribute("alt")).toBe(`A view of ${p.name}`);
      expect(doc.querySelector("svg")).toBeNull();
    } else expect(doc.querySelectorAll(".l-plan .room").length).toBeGreaterThan(0);
    expect(goBack(ui)).toEqual({ ui: { layer, view, pick: null }, left: p.name });
  }
});

test("dragging moves and hides no name", () => {
  for (const [layer, path] of [["world", ["Konohagakure"]], ["konoha", ["Land of Fire", "Konohagakure", "Konoha Ninja Academy"]]] as const) for (const w of [1100, 820, 400]) {
    const svg = draw(layer, [...path], w);
    const before = names(svg);
    const unit = svg.dataset.unit!;
    for (let x = 0; x <= 2100; x += 150) for (let y = 0; y <= 1750; y += 250) {
      delete svg.dataset.unit; // lay out afresh, as a repaint after the drag would
      applyView(svg, clampView(layer, { x, y, w }), box);
      expect(svg.getAttribute("data-unit")).toBe(unit);
      expect(names(svg)).toEqual(before);
    }
  }
}, 20_000);

test("zoomed right out, the five great lands and all seas are named", () => {
  const svg = draw("world", ["Land of Fire", "Konohagakure"].slice(1), 9999);
  const muted = [...svg.querySelectorAll<SVGGElement>(".k-great.mute,.sea.mute")].map((g) => g.dataset.place ?? g.dataset.name);
  expect(muted).toEqual([]);
});

test("at rest, every place in the small villages is named, and every village opens and closes", () => {
  for (const v of VILLAGES.filter((x) => x !== "konoha")) {
    const home = PLACES[v][0]!.name;
    expect([...draw(v, [VILLAGE[v], home]).querySelectorAll<SVGGElement>(".mute")].map((g) => g.dataset.place)).toEqual([]);
    const open = goTo("world", VILLAGE[v]);
    expect(open.layer).toBe(v);
    expect(goBack(open)).toEqual({ ui: { layer: "world", view: open.back!, pick: null }, left: VILLAGE[v] });
  }
});

test("the view never leaves the painting", () => {
  for (const layer of ["world", ...VILLAGES] as const)
    for (const w of [100, 600, 9999]) for (const x of [-500, 700, 5000]) for (const y of [-500, 700, 5000]) {
      const v = clampView(layer, { x, y, w });
      const { w: wide, h: tall } = SIZE[layer];
      const h = (v.w * SHOWN[layer].h) / SHOWN[layer].w;
      expect(v.x - v.w / 2).toBeGreaterThanOrEqual(-0.01);
      expect(v.y - h / 2).toBeGreaterThanOrEqual(-0.01);
      expect(v.x + v.w / 2).toBeLessThanOrEqual(wide + 0.01);
      expect(v.y + h / 2).toBeLessThanOrEqual(tall + 0.01);
    }
});
