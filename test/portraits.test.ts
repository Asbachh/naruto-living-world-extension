import { beforeEach, describe, expect, test } from "bun:test";
import { picture, standIns } from "../src/frontend/faces";
import { address, fillShelf, openShelf, portraits, receive, refuse, shelfNote } from "../src/frontend/shelf";
import { isPicture, mimeOf, nameOf, picturesIn } from "../src/shared/portraits";

const FILES = ["portraits/Kakashi Hatake.png", "portraits/More people/Akari Tatsushiro.webp", "portraits/Naruto_Uzumaki (Part I).JPG", "portraits/stand-ins/old man worker 12.png"];
const DISK = [...FILES, "portraits/README.md", "saves/x.json", "portraits-old/Zabuza.png"];

describe("the portraits folder", () => {
  test("is read the same however the host lists it", async () => {
    const under = (dir: string) => DISK.filter((f) => f.startsWith(`${dir}/`));
    const level = (dir: string) => [...new Set(under(dir).map((f) => { const rest = f.slice(dir.length + 1); return rest.split("/")[0]!; }))];
    const hosts: Record<string, (dir: string) => string[]> = {
      "whole paths, all at once": under,
      "every path that starts with the word": (dir) => DISK.filter((f) => f.startsWith(dir)),
      "paths from the folder, all at once": (dir) => under(dir).map((f) => f.slice(dir.length + 1)),
      "one level, bare names": level,
      "one level, whole paths, folders with a slash": (dir) => level(dir).map((n) => `${dir}/${n}${n.includes(".") ? "" : "/"}`),
      "Windows paths": (dir) => under(dir.replaceAll("\\", "/")).map((f) => f.replaceAll("/", "\\")),
    };
    for (const [how, list] of Object.entries(hosts)) expect([how, await picturesIn(async (d) => list(d))]).toEqual([how, FILES]);
    expect(await picturesIn(async () => { throw new Error("no such folder"); })).toEqual([]);
  });
  test("file names become people", () => {
    expect(FILES.map(nameOf)).toEqual(["Kakashi Hatake", "More people/Akari Tatsushiro", "Naruto Uzumaki (Part I)", "Stand-ins/old man worker 12"]);
    expect(nameOf("portraits/Kankuro\u0304.png")).toBe("Kankurō");
    expect(["a.png", "a.JPG", "a.jpeg", "a.webp", "a.avif"].map((f) => mimeOf(`portraits/${f}`))).toEqual(["image/png", "image/jpeg", "image/jpeg", "image/webp", "image/avif"]);
    expect(["portraits/../saves/x.png", "saves/x.png", "portraits/x.svg", "portraits/x.json"].filter(isPicture)).toEqual([]);
  });
});

describe("the shelf", () => {
  let asked: string[] = [];
  const open = (url?: (p: string) => string) => { asked = []; openShelf({ url, ask: (p) => asked.push(p) }); };
  beforeEach(() => open());
  test("the host serves the file where it can, and nothing is asked", () => {
    open((p) => `/ext/${p}?v=1`);
    expect([fillShelf(FILES), fillShelf([...FILES])]).toEqual([true, false]);
    expect(address(picture("Kakashi", "Part I")!)).toBe("/ext/portraits/Kakashi Hatake.png?v=1");
    expect(picture("Naruto Uzumaki", "Part I")).toBe(FILES[2]!);
    expect(standIns([{ name: "Old ferryman", about: ["an old ferryman", "old man"], unnamed: true }])("Old ferryman")).toBe(FILES[3]!);
    expect(asked).toEqual([]);
  });
  test("else the backend sends it, once", () => {
    fillShelf(FILES);
    expect([address(FILES[0]!), address(FILES[0]!), asked]).toEqual([null, null, [FILES[0]!]]);
    receive(FILES[0]!, "data:image/png;base64,AA");
    expect([address(FILES[0]!), asked.length]).toEqual(["data:image/png;base64,AA", 1]);
  });
  test("a file that won't load is asked for, and then left out", () => {
    open((p) => `/ext/${p}`);
    fillShelf(FILES);
    expect([refuse(FILES[0]!), refuse(FILES[0]!), address(FILES[0]!), refuse(FILES[0]!), asked]).toEqual([true, true, null, true, [FILES[0]!]]);
    expect(picture("Kakashi", "Part I")).toBe(FILES[0]!); // still on its way
    receive(FILES[0]!, null);
    expect(picture("Kakashi", "Part I")).toBeNull();
    expect(shelfNote()).toBe("4 pictures in the portraits folder. Couldn't show Kakashi Hatake.png.");
    expect(refuse("somebody else's")).toBe(false);
  });
  test("with no folder it is empty", () => {
    expect([portraits(), shelfNote(), address("data:x")]).toEqual([{}, "No pictures in the portraits folder.", "data:x"]);
  });
});

test("Lumiverse is told to copy the folder in and to serve it", async () => {
  const m = await Bun.file("spindle.json").json();
  expect(m.storage_seed_files).toEqual([{ from: "portraits", to: "portraits", overwrite: true, required: false }]);
  expect(m.frontend_assets_dir).toBe(".");
  expect(await Bun.file("portraits/README.md").exists()).toBe(true);
});
