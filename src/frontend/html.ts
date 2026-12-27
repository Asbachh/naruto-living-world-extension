export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
/** A rough wait, since the days are estimates. */
export const wait = (n: number) => { const [k, unit] = n < 14 ? [n, "day"] : n < 60 ? [Math.round(n / 7), "week"] : n < 730 ? [Math.round(n / 30), "month"] : [Math.round(n / 365), "year"]; return `In ${k} ${unit}${k === 1 ? "" : "s"}`; };
export const btn = (act: string, label: string, data: Record<string, string> = {}, cls = "") =>
  `<button type="button" class="nlw-btn ${cls}" data-act="${act}"${Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("")}>${esc(label)}</button>`;
