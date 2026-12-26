import { describe, expect, test } from "bun:test";
import { Window } from "happy-dom";
import { CLOSE, detailIn, NEAR } from "../src/frontend/detail";
import { drawFloor, hull, openings, pieces, THINGS } from "../src/frontend/interior";
import { applyView, clampView, frameOf, goBack, goInside, goTo, renderMap, searchResults, SIZE, viewOf, withView, type MapInfo, type MapUi } from "../src/frontend/map";
import { buildView, fold } from "../src/shared/engine";
import { BUILDINGS, buildingNamed, buildingsAt, insideOf, openTo, roomsNote, searchRooms } from "../src/shared/interiors";
import { PLACES, VILLAGES, type Layer } from "../src/shared/places";
import { renderTracker } from "../src/shared/prompt";
import type { Stop } from "../src/shared/types";
import { msgs, reply, START } from "./fixtures";

const doc = new Window().document as unknown as Document;
const base = fold(msgs(START, reply())).state;
const info = (path: string, transit = "", journey: Stop[] = []): MapInfo => ({ header: { ...base.header!, place: path.split(" → "), transit }, journey });
const show = (i: MapInfo, ui: MapUi) => { doc.body.innerHTML = renderMap(i, ui); return doc.body; };
const LEAF = "Land of Fire → Konohagakure";
const floors = BUILDINGS.flatMap((b) => b.floors.map((f) => ({ id: `${b.name}, ${f.name}`, b, f })));

describe("the plans hold together", () => {
  test("rooms stay on the page, don't overlap, and hold only furniture that fits", () => {
    const bad: string[] = [];
    for (const { id, f } of floors) for (const r of f.rooms) {
      if (r.x < 0 || r.y < 0 || r.x + r.w > f.w || r.y + r.h > f.h) bad.push(`${id}: ${r.name} leaves the page`);
      for (const t of pieces(r)) if (!THINGS[t.kind] || t.x < -.35 || t.y < -.35 || t.x + t.w > r.w + .35 || t.y + t.h > r.h + .35) bad.push(`${id}: ${t.kind} in ${r.name}`);
      for (const q of f.rooms) if (q !== r && !q.over && !r.over && r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h) bad.push(`${id}: ${r.name} overlaps ${q.name}`);
    }
    expect(bad).toEqual([]);
  });
  test("every door and window is in a wall, and every room has a way in", () => {
    const bad: string[] = [];
    for (const { id, f } of floors) {
      const at = (x: number, y: number) => f.rooms.find((r) => !r.over && x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
      const sides = (d: { x: number; y: number; flat: boolean }) => (d.flat ? [at(d.x, d.y - .4), at(d.x, d.y + .4)] : [at(d.x - .4, d.y), at(d.x + .4, d.y)]);
      const o = hull(f), onCurve = (x: number, y: number) => Math.abs(Math.hypot((x - o.x - o.w / 2) / (o.w / 2), (y - o.y - o.h / 2) / (o.h / 2)) - 1) < .5;
      const round = (d: { x: number; y: number }) => f.rooms.some((r) => r.round && Math.abs(Math.hypot((d.x - r.x - r.w / 2) / (r.w / 2), (d.y - r.y - r.h / 2) / (r.h / 2)) - 1) < .1);
      for (const d of openings(f)) if (sides(d)[0] === sides(d)[1] && !(f.round && onCurve(d.x, d.y)) && !round(d)) bad.push(`${id}: ${d.what} at ${d.x},${d.y}`);
      const links = openings(f).filter((d) => d.what !== "window").map(sides), plain = f.rooms.filter((r) => !r.over), seen = new Set(plain.slice(0, 1));
      for (let i = 0; i < 9; i++) for (const [a, b] of links) if (a && b && (seen.has(a) || seen.has(b))) { seen.add(a); seen.add(b); }
      bad.push(...plain.filter((r) => !seen.has(r)).map((r) => `${id}: no way into ${r.name}`));
    }
    expect(bad).toEqual([]);
  });
  test("each building stands at a real place, and names only one thing", () => {
    expect(BUILDINGS.filter((b) => !b.usual && b.name !== "Root Underground" && !PLACES[b.layer].some((p) => p.name === b.at)).map((b) => b.name)).toEqual([]);
    expect(new Set(BUILDINGS.map((b) => b.name)).size).toBe(BUILDINGS.length);
    for (const { id, f } of floors) expect(`${id} ${new Set(f.rooms.map((r) => r.name)).size}`).toBe(`${id} ${f.rooms.length}`);
  });
  test("every floor draws, with each room to tap", () => {
    for (const { id, f } of floors) {
      const art = drawFloor(f, f.rooms, f.rooms[0]!.name, null);
      expect(`${id} ${/NaN|undefined|Infinity/.test(art)}`).toBe(`${id} false`);
      expect(art.match(/data-room=/g)?.length).toBe(f.rooms.length);
    }
  });
});

describe("what your character knows", () => {
  test("no room's text gives a story event away", () => {
    const spoiler = /Orochimaru|Akatsuki|\bPain\b|Nagato|Konan|Obito|Madara|Gat[oō]|Zabuza|Haku|Kabuto|Gaara|Tsunade|massacre|invasion|Fourth Shinobi|Shipp|Naruto Uzumaki|Sasuke|Zetsu|Danz/i;
    expect(floors.flatMap(({ id, f }) => f.rooms.filter((r) => !r.secret && spoiler.test(`${r.name} ${r.text}`)).map((r) => `${id}: ${r.name}`))).toEqual([]);
  });
  test("hidden rooms stay hidden until the story has taken you there", () => {
    const hidden = floors.filter(({ f }) => f.rooms.some((r) => r.secret));
    expect(hidden.map((x) => x.id)).toEqual(["Hokage Tower, Under the tower", "Naka Shrine, Under the hall", "Root Underground, Underground"]);
    // They come last, so a floor's number is the same with and without them.
    for (const { b } of hidden) expect(b.floors.findIndex((f) => f.rooms.some((r) => r.secret))).toBe(b.floors.length - 1);
    const tower = buildingNamed("Hokage Tower")!, out = [LEAF.split(" → ")], been = [...out, [...out[0]!, "Hokage Tower", "Scroll vault"]];
    expect(openTo(tower, out).map((f) => f.name)).toEqual(["Ground floor", "Upper floor", "Roof"]);
    expect(openTo(tower, been).map((f) => f.name)).toContain("Under the tower");
    expect(openTo(buildingNamed("Root Underground")!, out)).toEqual([]);
    expect(searchRooms("vault", out)).toEqual([]);
    expect(searchRooms("scroll vault", been)[0]?.room?.name).toBe("Scroll vault");
    expect(show(info(LEAF), { ...goTo("konoha", "Hokage Tower"), plan: { name: "Hokage Tower", floor: 9, room: null, view: null } }).textContent).not.toMatch(/vault|Under the tower/i);
    expect(buildingsAt("konoha", "Hokage Tower").map((b) => b.name)).toEqual(["Hokage Tower"]);
  });
  test("a made-up room says so, and so does every layout", () => {
    const i = info(`${LEAF} → Hokage Tower`), ui = goInside(i, { layer: "world", view: null, pick: null }, "Hokage Tower");
    expect(show(i, ui).textContent).toContain("the layout is our own");
    expect(show(i, { ...ui, plan: { ...ui.plan!, room: "Staff room" } }).textContent).toContain("World book doesn't describe this room");
    expect(show(i, { ...ui, plan: { ...ui.plan!, room: "Mission Desk" } }).textContent).not.toContain("doesn't describe");
  });
});

test("the ◆ line finds the building and the room", () => {
  const at = (path: string) => { const x = insideOf(path.split(" → ")); return x && [x.building.name, x.building.floors[x.floor]!.name, x.room?.name ?? null].join(" / "); };
  const table: Array<[string, string | null]> = [
    [`${LEAF} → Hokage Tower`, "Hokage Tower / Ground floor / "], [`${LEAF} → Hokage's Office`, "Hokage Tower / Upper floor / Hokage's Office"], [`${LEAF} → Hokage Tower → Mission Desk`, "Hokage Tower / Ground floor / Mission Desk"],
    [`${LEAF} → Room 301`, "Ninja Academy / Third floor / Room 301"], [`${LEAF} → Konoha Ninja Academy → Room 301`, "Ninja Academy / Third floor / Room 301"], [`${LEAF} → Konoha Hospital → Rooftop`, "Konoha Hospital / Roof / Roof terrace"],
    ["Land of Wind → Sunagakure → Hospital → Clinic", "Suna Hospital / Ground floor / Clinic"], ["Land of Waves → Tazuna's House → Kitchen", "Tazuna's House / Ground floor / Kitchen"],
    ["Land of Fire → Tanzaku Quarters → Inn → Guest Room", "Inn / Ground floor / Guest room"], ["Land of Iron → Three Wolves Fortress → Summit Hall", "Three Wolves Fortress / Summit level / Summit hall"],
    [`${LEAF} → Hotel District`, null], [`${LEAF} → Market District`, null], [`${LEAF} → Training Ground 3`, null], ["Land of Waves → Forest", null], [LEAF, null],
  ];
  for (const [path, want] of table) expect(`${path}: ${at(path)}`).toBe(`${path}: ${want}`);
});

describe("on the map page", () => {
  const home: MapUi = { layer: "world", view: null, pick: null };
  test("you can step inside, change floors, and go back out the way you came", () => {
    const i = info(`${LEAF} → Hokage Tower → Mission Desk`);
    expect([...show(i, home).querySelectorAll("[data-act='map.inside']")].map((b) => b.textContent)).toEqual(["See the rooms of Hokage Tower"]);
    const ui = goInside(i, home, "Hokage Tower");
    expect([ui.layer, ui.pick]).toEqual(["konoha", "Hokage Tower"]);
    const page = show(i, ui);
    expect(page.querySelector(".room.here")?.getAttribute("data-room")).toBe("Mission Desk");
    expect(page.querySelector(".me")).not.toBeNull();
    expect([...page.querySelectorAll(".nlw-floors button")].map((b) => b.textContent)).toEqual(["Ground floor", "Upper floor", "Roof"]);
    expect(show(i, { ...ui, plan: { ...ui.plan!, floor: 1 } }).querySelector(".me")).toBeNull();
    const out = goBack(ui);
    expect(show(i, out.ui).querySelector("img")?.getAttribute("alt")).toBe("A view of Hokage Tower");
    expect(goBack(out.ui).ui.pick).toBeNull();
    // A shop with no picture opens on its rooms, and one step back is the map.
    expect(goBack(goTo("konoha", "Yakiniku Q")).ui).toEqual({ layer: "konoha", view: goTo("konoha", "Yakiniku Q").view, pick: null });
  });
  test("a building on no map still opens, over the map you're on", () => {
    const i = info(`${LEAF} → Rented Apartment → Kitchen`), ui = goInside(i, home, "Apartment");
    expect([ui.pick, show(i, ui).querySelector(".room.here")?.getAttribute("data-room")]).toEqual([null, "Kitchen"]);
    expect(goBack(ui)).toEqual({ ui: home, left: "Apartment" });
  });
  test("Go here writes your move, only where you could walk there now", () => {
    const go = (i: MapInfo, room: string) => show(i, goInside(i, home, "Hokage Tower", room)).querySelector("[data-act='say']")?.getAttribute("data-text") ?? null;
    expect(go(info(`${LEAF} → Hokage Tower → Mission Desk`), "Staff room")).toBe("I go to the staff room.");
    expect(go(info(`${LEAF} → Hokage Tower → Mission Desk`), "Hokage's Office")).toBe("I go to Hokage's Office.");
    expect(go(info(`${LEAF} → Ichiraku Ramen`), "Mission Desk")).toBe("I go to Hokage Tower, to the Mission Desk.");
    expect(go(info(`${LEAF} → Hokage Tower → Mission Desk`), "Mission Desk")).toBeNull();
    expect(go(info("Land of Wind → Sunagakure"), "Mission Desk")).toBeNull();
    expect(go(info(LEAF, "Konohagakure → Sunagakure"), "Mission Desk")).toBeNull();
  });
  test("a plan zooms and drags like the map, and stays on the page", () => {
    const i = info(LEAF), ui = goInside(i, home, "Ichiraku Ramen"), frame = frameOf(i, ui) as { x: number; y: number; w: number; h: number };
    const whole = viewOf(i, ui), near = clampView(frame, { ...whole, w: 1 });
    expect(whole.w).toBe(frame.w);
    expect(near.w).toBe(frame.w / 4);
    expect(viewOf(i, withView(ui, near))).toEqual(near);
    expect(clampView(frame, { x: 999, y: 999, w: near.w }).x).toBeLessThan(frame.x + frame.w);
    show(i, ui);
    const svg = doc.querySelector<SVGSVGElement>(".l-plan")!;
    applyView(svg, whole, { width: 380, height: 300 });
    expect([...svg.querySelectorAll(".room text")].filter((t) => !t.textContent).length).toBe(0);
  });
  test("search finds rooms as well as places", () => {
    doc.body.innerHTML = searchResults("operating theatre", info(LEAF));
    const hit = doc.querySelector("[data-act='map.inside']")!;
    expect([hit.getAttribute("data-name"), hit.getAttribute("data-room")]).toEqual(["Konoha Hospital", "Operating theatre"]);
    doc.body.innerHTML = searchResults("ichiraku", info(LEAF));
    expect(doc.querySelector("button")?.getAttribute("data-act")).toBe("map.go");
  });
});

describe("the AI's notes", () => {
  const at = (path: string, transit = "") => { const v = buildView(fold(msgs(START, reply())).state); return renderTracker({ ...v, state: { ...v.state, header: { ...v.state.header!, place: path.split(" → "), transit } } }); };
  test("list the rooms while the scene is in a building, and nothing hidden", () => {
    const line = at(`${LEAF} → Hokage Tower`).split("\n").find((l) => l.startsWith("ROOMS HERE"))!;
    expect(line).toContain("Ground floor: Mission Desk, Records room, Stairs, Staff room");
    expect(line).not.toMatch(/vault|Under the tower/);
    expect(roomsNote([...LEAF.split(" → "), "Naka Shrine", "Stone chamber"], [])).toContain("Stone chamber");
  });
  test("say nothing outdoors or on the road", () => {
    expect(at(`${LEAF} → Training Ground 3`)).not.toContain("ROOMS HERE");
    expect(at(`${LEAF} → Hokage Tower`, "Konohagakure → Sunagakure")).not.toContain("ROOMS HERE");
  });
});

describe("the maps up close", () => {
  const layers = ["world", ...VILLAGES] as Layer[];
  const middle = (l: Layer, w: number) => detailIn(l, [SIZE[l].w / 2 - w / 2, SIZE[l].h / 2 - w / 2, SIZE[l].w / 2 + w / 2, SIZE[l].h / 2 + w / 2], w);
  test("every map is redrawn once you're near, and not before", () => {
    for (const l of layers) {
      expect(`${l} ${middle(l, NEAR[l] + 1).length}`).toBe(`${l} 0`);
      const art = middle(l, NEAR[l]), whole = detailIn(l, [0, 0, SIZE[l].w, SIZE[l].h], CLOSE);
      expect(`${l} ${art.length > 20_000}`).toBe(`${l} true`);
      expect(`${l} ${/NaN|undefined|Infinity/.test(whole)}`).toBe(`${l} false`);
      doc.body.innerHTML = `<svg>${middle(l, CLOSE)}</svg>`;
      // Each tree points at a shape that is there.
      const drawn = new Set([...doc.querySelectorAll("defs g")].map((g) => `#${g.id}`));
      expect([...doc.querySelectorAll("use")].filter((u) => !drawn.has(u.getAttribute("href")!)).length).toBe(0);
    }
  }, 20_000);
  test("only what's in view is drawn, and a small drag draws nothing new", () => {
    expect(detailIn("konoha", [600, 600, 700, 700], 100).length).toBeLessThan(middle("konoha", 600).length / 3);
    show(info(LEAF), { ...goTo("world", "Konohagakure") });
    const svg = doc.querySelector<SVGSVGElement>(".l-konoha")!, box = { width: 380, height: 360 }, art = () => svg.querySelector(".detail")!, move = (x: number, w = 400) => applyView(svg, clampView("konoha", { x, y: 700, w }), box);
    move(700, 1400); expect(art().childNodes.length).toBe(0);
    move(700); const was = art().getAttribute("data-key"); expect(art().childNodes.length).toBeGreaterThan(50);
    move(730); expect(art().getAttribute("data-key")).toBe(was);
    move(1000); expect(art().getAttribute("data-key")).not.toBe(was);
    move(700, 1400); expect(art().childNodes.length).toBe(0);
  });
  test("street names show close in, clear of places' names", () => {
    show(info(LEAF), { ...goTo("world", "Konohagakure") });
    const svg = doc.querySelector<SVGSVGElement>(".l-konoha")!, named = () => [...svg.querySelectorAll(".way:not(.off)")].map((g) => g.getAttribute("data-name"));
    applyView(svg, clampView("konoha", { x: 700, y: 700, w: 1400 }), { width: 380, height: 360 }); expect(named()).toEqual([]);
    applyView(svg, clampView("konoha", { x: 700, y: 700, w: 300 }), { width: 380, height: 360 }); expect(named()).toContain("North–South Avenue");
  });
});
