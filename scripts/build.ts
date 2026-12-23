/** Bundles both entry points. The map paintings go inside frontend.js, since Lumiverse loads that one file. */
import type { BunPlugin } from "bun";

const pictures: BunPlugin = {
  name: "pictures",
  setup(build) {
    build.onLoad({ filter: /\.(webp|avif)$/ }, async ({ path }) => ({ loader: "js", contents: `export default "data:image/${path.slice(-4)};base64,${Buffer.from(await Bun.file(path).arrayBuffer()).toString("base64")}"` }));
  },
};
for (const [entry, target] of [["src/backend.ts", "bun"], ["src/frontend.ts", "browser"]] as const) {
  const r = await Bun.build({ entrypoints: [entry], outdir: "dist", target, format: "esm", plugins: [pictures] });
  for (const o of r.outputs) console.log(o.path.split(/[\\/]/).pop(), Math.round(o.size / 1024), "KB");
  if (!r.success) throw new AggregateError(r.logs, `${entry} did not build`);
}
