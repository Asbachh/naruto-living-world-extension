/** Small helpers for the drawn art in eyes.ts, beasts.ts and powers.ts. */
export const n1 = (n: number) => n.toFixed(1);
export const turn = (deg: number, inner: string) => `<g transform="rotate(${deg})">${inner}</g>`;
export const ring = (times: number, inner: string, from = 0) => Array.from({ length: times }, (_, i) => turn(from + (360 / times) * i, inner)).join("");
/** Draws the half figure twice; the halves overlap a little so no seam shows. */
export const mirror = (inner: string) => `${inner}<g transform="matrix(-1 0 0 1 .5 0)">${inner}</g>`;
export const path = (d: string, fill: string, more = "") => `<path d="${d}" fill="${fill}"${more}/>`;
export const ink = (d: string, color: string, width = 2, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
/** `stops` are "offset colour" or "offset colour opacity". */
const stopsOf = (stops: string[]) => stops.map((s) => { const [at, color, o] = s.split(" "); return `<stop offset="${at}" stop-color="${color}"${o ? ` stop-opacity="${o}"` : ""}/>`; }).join("");
export const radial = (id: string, at: string, ...stops: string[]) => `<radialGradient id="${id}" ${at}>${stopsOf(stops)}</radialGradient>`;
export const linear = (id: string, at: string, ...stops: string[]) => `<linearGradient id="${id}" ${at}>${stopsOf(stops)}</linearGradient>`;
/** The same "random" numbers every time, so a picture never changes between two looks at it. */
export function dice(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
