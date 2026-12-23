import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { applyView, clampView, renderMap, viewOf, type MapInfo, type MapUi } from "../src/frontend/map";
import { fold } from "../src/shared/engine";
import { PLACES, type Layer } from "../src/shared/places";
import { msgs, reply, START } from "./fixtures";

const base = fold(msgs(START, reply())).state;
const box = { width: 366, height: 304 };
/** Draws the map with the player at `path`, at a zoom, and hands back the drawing. */
function draw(layer: Layer, path: string[], w?: number): SVGSVGElement {
  const info: MapInfo = { header: { ...base.header!, place: path, transit: "" }, journey: [] };
  const ui: MapUi = { layer, view: null, pick: null };
  const doc = new Window().document as unknown as Document;
  doc.body.innerHTML = renderMap(info, ui);
  const svg = doc.querySelector<SVGSVGElement>(".nlw-atlas__svg")!;
  const p = PLACES[layer].find((x) => x.name === path.at(-1))!;
  applyView(svg, w ? clampView(layer, { x: p.x, y: p.y, w }) : viewOf(info, ui), box);
  return svg;
}

for (const layer of ["world", "konoha"] as const) {
  test(`${layer}: where you are is named at every zoom`, () => {
    const unnamed: string[] = [];
    for (const p of PLACES[layer]) for (const w of [9999, 900, 300]) {
      const g = draw(layer, layer === "world" ? [p.name] : ["Land of Fire", "Konohagakure", p.name], w).querySelector(".here");
      if (!g || g.classList.contains("mute")) unnamed.push(`${p.name} at ${w}`);
    }
    expect(unnamed).toEqual([]);
  });
}

test("zoomed right out, the five great lands and all seas are named", () => {
  const svg = draw("world", ["Land of Fire", "Konohagakure"].slice(1), 9999);
  const muted = [...svg.querySelectorAll<SVGGElement>(".k-great.mute,.sea.mute")].map((g) => g.dataset.place ?? g.dataset.name);
  expect(muted).toEqual([]);
});

test("the view never leaves the painting", () => {
  for (const [layer, wide, tall] of [["world", 2100, 1757], ["konoha", 1409, 1336]] as const)
    for (const w of [100, 600, 9999]) for (const x of [-500, 700, 5000]) for (const y of [-500, 700, 5000]) {
      const v = clampView(layer, { x, y, w });
      const h = v.w * (layer === "world" ? 1680 / 2024 : 1336 / 1409);
      expect(v.x - v.w / 2).toBeGreaterThanOrEqual(-0.01);
      expect(v.y - h / 2).toBeGreaterThanOrEqual(-0.01);
      expect(v.x + v.w / 2).toBeLessThanOrEqual(wide + 0.01);
      expect(v.y + h / 2).toBeLessThanOrEqual(tall + 0.01);
    }
});
