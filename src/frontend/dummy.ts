import { n1 } from "./draw";

/** The plain body figure, drawn on a sheet 120 wide and facing the viewer. The Status page marks wounds on it, and a jinchūriki wears every stage over it. Arm and leg are the ones on the right of the picture. */
export const BODY = {
  neck: "M54 33h12v11H54z",
  head: "M60 5c9 0 13 7 13 15S68 38 60 38 47 28 47 20 51 5 60 5z",
  torso: "M43 45q17-6 34 0l4 6-5 28-2 20 2 15q-16 6-32 0l2-15-2-20-5-28z",
  arm: "M78 46q10 1 12 13l5 29 6 28q2 8-3 12-5 1-6-6l-7-29-7-25z",
  leg: "M61 115q8 2 15-1l1 27-3 28-1 31 7 9q0 5-8 5h-9l0-44-2-29z",
  strap: "M47 17q13-5 26 0",
  folds: "M60 52v24M50 74q10 5 20 0M46 103q14 4 28 0",
  plate: "M50.6 10.8q9.4-2.4 18.8 0v7.8q-9.4-2.4-18.8 0z",
} as const;

/** The same line on the large sheet the stages are painted on: x 0 is the middle, the head starts at y 0 and the feet end at 836. */
export const large = (d: string): string => d.replace(/([a-z])([^a-z]*)/gi, (_, c: string, rest: string) => {
  const low = c.toLowerCase(), fixed = c !== low;
  return c + (rest.match(/-?(?:\d*\.\d+|\d+)/g) ?? []).map((n, i) => { const across = low === "h" || (low !== "v" && i % 2 === 0); return n1(Number(n) * 4 - (fixed ? (across ? 240 : 20) : 0)); }).join(" ");
});
