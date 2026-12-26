/**
 * Bundles both entry points. The map paintings go inside frontend.js, since Lumiverse loads that one file.
 * `bun scripts/build.ts <folder>` also puts in the portraits in that folder and the folders inside it, for a private copy (scripts/portraits.py calls it).
 */
import { readdir } from "node:fs/promises";
import type { BunPlugin } from "bun";
import { isPicture } from "../src/shared/portraits";

const folder = process.argv[2];
const tossed = (await readdir("portraits", { recursive: true }).catch(() => [])).some((f) => isPicture(`portraits/${f.replaceAll("\\", "/")}`));
if (folder || tossed) {
  // The portraits folder and dist/ are committed, so other people's pictures must never end up in the public repository.
  const same = (url: string) => url.trim().toLowerCase().replace(/^.*github\.com[:/]/, "").replace(/\.git$/, "");
  const { github } = await Bun.file("spindle.json").json();
  const remotes = Bun.spawnSync(["git", "remote", "get-url", "--push", "origin"]).stdout.toString();
  if (same(remotes) === same(github)) throw new Error(`This is the public repository (${github}). Keep portraits in a private copy instead; see "Your own portraits" in the README.`);
}
const address = async (path: string) => `data:image/${path.split(".").pop()};base64,${Buffer.from(await Bun.file(path).arrayBuffer()).toString("base64")}`;
const pictures: BunPlugin = {
  name: "pictures",
  setup(build) {
    build.onLoad({ filter: /\.(webp|avif)$/ }, async ({ path }) => ({ loader: "js", contents: `export default "${await address(path)}"` }));
    if (folder) build.onLoad({ filter: /[\\/]frontend[\\/]portraits\.ts$/ }, async () => {
      const files = (await readdir(folder, { recursive: true })).filter((f) => f.endsWith(".webp")).sort();
      const all = Object.fromEntries(await Promise.all(files.map(async (f) => [f.slice(0, -5).replaceAll("\\", "/").normalize("NFC"), await address(`${folder}/${f}`)])));
      return { loader: "js", contents: `export const PORTRAITS = ${JSON.stringify(all)};` };
    });
  },
};
for (const [entry, target] of [["src/backend.ts", "bun"], ["src/frontend.ts", "browser"]] as const) {
  const r = await Bun.build({ entrypoints: [entry], outdir: "dist", target, format: "esm", plugins: [pictures] });
  for (const o of r.outputs) console.log(o.path.split(/[\\/]/).pop(), Math.round(o.size / 1024), "KB");
  if (!r.success) throw new AggregateError(r.logs, `${entry} did not build`);
}
