import { expect, test } from "bun:test";
import { VIEW } from "../src/frontend/views";
import { BUILDINGS } from "../src/shared/interiors";
import { INFO } from "../src/shared/place-info";
import { PLACES, searchPlaces, VILLAGE, within } from "../src/shared/places";

const all = Object.values(PLACES).flat().map((p) => p.name);

test("every place has info, except the few the World book doesn't describe", () => {
  expect(all.filter((n) => !INFO[n])).toEqual(["Otafuku Gai", "Higurashi Weaponry", "Konoha Travel Supplies"]);
  expect(Object.keys(INFO).filter((n) => !all.includes(n))).toEqual([]);
  expect(Object.values(INFO).flatMap((i) => i.inside ?? []).filter((n) => !all.includes(n))).toEqual([]);
});

test("info gives away no story events", () => {
  const spoiler = /Orochimaru|Akatsuki|\bPain\b|Nagato|Konan|Obito|Madara|Gat[oō]|Zabuza|Haku|Kabuto|Gaara|Tsunade|massacre|invasion|Fourth Shinobi|Shipp|Naruto Uzumaki|Sasuke|Zetsu|Danz/i;
  expect(Object.entries(INFO).filter(([, i]) => spoiler.test(Object.values(i).join(" "))).map(([n]) => n)).toEqual([]);
});

test("every place has a picture, a map or rooms of its own, and no picture is used twice", () => {
  const maps: string[] = Object.values(VILLAGE);
  const rooms = BUILDINGS.filter((b) => !b.usual).map((b) => b.at);
  expect(all.filter((n) => !VIEW[n] && !maps.includes(n) && !rooms.includes(n))).toEqual([]);
  expect(Object.keys(VIEW).filter((n) => !all.includes(n) || maps.includes(n))).toEqual([]);
  expect(new Set(Object.values(VIEW)).size).toBe(Object.keys(VIEW).length);
});

test("a scene counts for every place it is in", () => {
  const path = ["Land of Fire", "Konohagakure", "Market District", "Ichiraku Ramen"];
  expect(within("world", path).map((p) => p.name)).toEqual(["Land of Fire", "Konohagakure"]);
  expect(within("konoha", path).map((p) => p.name)).toEqual(["Market Square II", "Ichiraku Ramen"]);
  expect(within("konoha", ["Land of Fire", "Tanzaku Quarters", "Market District"])).toEqual([]);
});

test("search finds places on every map by any of their names", () => {
  const first = (q: string) => searchPlaces(q)[0]?.place.name;
  expect(first("ichi")).toBe("Ichiraku Ramen");
  expect(first("hidden sand")).toBe("Sunagakure");
  expect(first("hyuga")).toBe("Hyūga Compound");
  expect(first("waves")).toBe("Land of Waves");
  expect(first("training ground 44")).toBe("Forest of Death");
  expect(first("raikage")).toBe("Raikage's Office");
  expect(searchPlaces("  ")).toEqual([]);
  expect(searchPlaces("zzz")).toEqual([]);
});
