import { beatenBy, beats, carries, castText, isRaining, meets, natureOf, outcome, PACE, paceOf, sealsOf, WHEEL, type Nature, type Outcome, type Side } from "../shared/clash";
import type { JutsuView, TrackerView } from "../shared/engine";
import { RANKS, type Rank } from "../shared/types";
import { btn, esc } from "./html";

/** The technique coming at the player, as picked under "Compare techniques". */
export interface Clash {
  /** Who is using it, when the combat panel says. */
  by: string;
  name: string;
  rank: Rank | null;
  nature: Nature | null;
  /** They pour in more chakra. */
  extra: boolean;
  /** The player has no time for long seals. */
  rushed: boolean;
  rain: boolean;
}

export const clashFrom = (view: TrackerView, i: number): Clash => ({ by: "", name: "", rank: null, nature: null, ...view.incoming[i], extra: false, rushed: false, rain: isRaining(view.state.combat?.field ?? "") });
/** What the panel shows until the player picks something: allies come first in it, so the last one named is the likeliest enemy. */
export const clashOf = (view: TrackerView, picked: Clash | null): Clash => picked ?? clashFrom(view, view.incoming.length - 1);

const SIGN: Record<Nature, string> = { Fire: "火", Wind: "風", Lightning: "雷", Earth: "土", Water: "水" };
const at = (i: number, r: number, turn = 0) => { const a = ((i * 72 + turn - 90) * Math.PI) / 180; return [80 + r * Math.cos(a), 76 + r * Math.sin(a)] as const; };
const n1 = (v: number) => v.toFixed(1);

/** The five natures in a ring, each with an arrow to the one it beats. */
function wheel(picked: Nature | null): string {
  const arrows = WHEEL.map((n, i) => {
    const end = n === "Earth" ? 34 : 51; // short of Water's label, which hangs in the way
    const [x1, y1] = at(i, 56, end - 28), [x2, y2] = at(i, 56, end - 7), tip = [at(i, 56, end), at(i, 60.5, end - 8), at(i, 51.5, end - 8)].map((p) => p.map(n1).join(" "));
    const cls = !picked ? "" : n === picked ? "bad" : beats(n) === picked ? "good" : "off";
    return `<g class="${cls}"><path d="M${n1(x1)} ${n1(y1)}A56 56 0 0 1 ${n1(x2)} ${n1(y2)}"/><path class="tip" d="M${tip.join("L")}z"/></g>`;
  }).join("");
  const spot = (n: Nature | null, x: number, y: number) => `<button type="button" class="${n ? `n-${n.toLowerCase()}` : "n-none"}" data-act="clash" data-field="nature" data-value="${n ?? ""}" aria-pressed="${picked === n}" style="left:${n1(x)}px;top:${n1(y)}px"><b aria-hidden="true">${n ? SIGN[n] : "無"}</b><span>${n ?? "None"}</span></button>`;
  return `<div class="nlw-cl__wheel" role="group" aria-label="Nature of their technique"><svg viewBox="0 0 160 160" aria-hidden="true">${arrows}</svg>${WHEEL.map((n, i) => spot(n, ...at(i, 56))).join("")}${spot(null, 80, 76)}</div>`;
}

const RESULT: Record<`${Outcome}`, [string, string]> = {
  2: ["Breaks through", "Erases theirs and carries on, one rank weaker."],
  1: ["Wins", "Erases theirs. Yours is spent or turned aside."],
  0: ["Ties", "Both burst, and the blast hides you both for a moment."],
  [-1]: ["Holds it off", "Theirs wins, but is spent or turned aside doing it."],
  [-2]: ["Overwhelmed", ""],
};

interface Try { j: JutsuView; result: Outcome; now: number; pace: number | null; poured: Outcome | null; mine: Nature | null }

function tries(view: TrackerView, c: Clash & { rank: Rank }): Try[] {
  const h = view.state.header, theirs: Side = { rank: c.rank, nature: c.nature, extra: c.extra };
  return view.jutsu.filter((j) => j.learned && j.rank && !j.cost.blocks.length && meets(j)).map((j) => {
    const pace = paceOf(j, h, view.state.dice ? view.effective.Seals : undefined);
    const mine: Side = { rank: j.rank!, nature: natureOf(j.nature), unstable: j.stage === "Unstable", hurried: c.rushed && pace !== 0 };
    const result = outcome(mine, theirs, c.rain), more = outcome({ ...mine, extra: true }, theirs, c.rain);
    const now = j.cost.now ?? 0;
    return { j, result, now, pace, mine: mine.nature, poured: more > result && now > 0 && !!h?.chakra && h.chakra.now >= now * 2 ? more : null };
  }).sort((a, b) => b.result - a.result || (b.poured ?? b.result) - (a.poured ?? a.result) || a.now - b.now);
}

const their = (c: Clash) => (c.by ? `${c.by}'s ${c.name || "technique"}` : c.name || "their technique");

/** `alone` says how it ends, for a line that stands under no heading. */
function line(t: Try, c: Clash, view: TrackerView, alone = false): string {
  const { j } = t, h = view.state.header, tail = ` to meet ${their(c)}`;
  const edge = !t.mine || !c.nature ? "" : beats(t.mine) === c.nature ? `<i class="good">${t.mine} beats ${c.nature}</i>` : beats(c.nature) === t.mine ? `<i class="bad">${c.nature} beats ${t.mine}</i>` : "";
  const hit = t.result === 2 ? carries(j.rank!).harm : "";
  const misfire = j.stage === "Unstable" && c.rushed && (sealsOf(j.seals)?.length ?? 0) >= 4 ? ["likely to misfire"] : [];
  const risks = [...new Set([...j.cost.risks, ...misfire])];
  const facts = [t.now ? `${t.now} chakra` : "", t.pace === null ? "" : `seals: ${PACE[t.pace]}`, hit && `hits for ${hit}`, t.mine === "Water" ? "×1.5 cost with no water near" : ""].filter(Boolean);
  return `<li><span class="nlw-rank r-${j.rank}">${j.rank}</span><div><b>${esc(j.name)}</b>${alone ? `<em class="r${t.result}">${RESULT[t.result][0]}</em>` : ""}<small>${esc(facts.join(" · "))}</small>${edge || risks.length ? `<small>${edge}${risks.length ? `<i class="bad">Risk: ${esc(risks.join("; "))}</i>` : ""}</small>` : ""}</div>
    <div class="nlw-cl__acts">${btn("say", "Use", { text: castText(j, h, tail) })}${t.poured === null ? "" : btn("say", `+${t.now} chakra: ${RESULT[t.poured][0].toLowerCase()}`, { text: castText(j, h, `${tail}, pouring in ${t.now} extra chakra`) }, "nlw-btn--pour")}</div></li>`;
}

function results(view: TrackerView, c: Clash): string {
  if (!c.rank) return `<p class="nlw-cl__ask">${c.name ? "The jutsu book has no rank for this one. Pick the rank that fits." : "Pick the rank of the technique coming at you, and its nature if you know it."}</p>`;
  const all = tries(view, { ...c, rank: c.rank });
  const learned = view.jutsu.filter((j) => j.learned);
  const blocked = learned.filter((j) => meets(j) && j.cost.blocks.length), unranked = learned.filter((j) => meets(j) && !j.cost.blocks.length && !j.rank), aside = learned.filter((j) => !meets(j));
  const names = (list: JutsuView[]) => esc(list.map((j) => j.name).join(", "));
  const through = carries(c.rank);
  const groups = ([2, 1, 0, -1, -2] as const).map((r) => {
    const list = all.filter((t) => t.result === r);
    const what = r === -2 ? `Yours is erased. Theirs carries on${through.rank ? ` as ${through.rank}-rank` : ""}${through.harm ? `: ${through.harm} if it lands` : ""}.` : RESULT[r][1];
    return list.length ? `<section class="r${r}"><h4>${RESULT[r][0]}<small>${esc(what)}</small></h4><ul>${list.map((t) => line(t, c, view)).join("")}</ul></section>` : "";
  }).join("");
  const feeds = all.some((t) => t.mine === "Fire") ? "an ally's Wind Release feeds your Fire" : "", carry = all.some((t) => t.mine === "Lightning") ? "an ally's Water Release carries your Lightning" : "";
  const team = [feeds, carry].filter(Boolean).join(", and ");
  return `${groups || `<p class="nlw-cl__ask">None of your techniques can meet it right now. Dodge, guard or substitute.</p>`}
    <div class="nlw-cl__notes">${team ? `<p>With practised teamwork, ${team}: one rank up.</p>` : ""}
    ${blocked.length ? `<p><b>Can't cast:</b> ${esc(blocked.map((j) => `${j.name} (${j.cost.blocks[0]})`).join(", "))}</p>` : ""}
    ${unranked.length ? `<p><b>No rank known:</b> ${names(unranked)}. Set it under Jutsu.</p>` : ""}
    ${aside.length ? `<p><b>Don't meet it head-on:</b> ${names(aside)}.</p>` : ""}
    <p>This is the likely result. The AI still checks both casts, and either side can dodge, guard or substitute if there's time.</p></div>`;
}

/** The best few answers to each technique an enemy is about to use. */
export function renderAnswers(view: TrackerView): string {
  return view.incoming.slice(0, 2).map((x, i) => {
    const c = clashFrom(view, i), what = esc(x.name.replace(/^\w+ Release: /, "").replace(/ Technique$/, ""));
    if (!c.rank) return `<section class="nlw-ans"><h4>Meet ${what}</h4><p class="nlw-cl__ask">The jutsu book has no rank for this one. Pick one under Compare techniques.</p></section>`;
    // Two ranks above the style is out of reach by the card's rules.
    const good = tries(view, { ...c, rank: c.rank }).filter((t) => !t.j.cost.risks.some((r) => /ranks above/.test(r)) && Math.max(t.result, t.poured ?? -2) >= -1).slice(0, 3);
    return `<section class="nlw-ans"><h4>Meet ${what}<small>${c.rank}-rank${c.nature ? ` · ${c.nature}` : ""}</small></h4>${good.length ? `<ul>${good.map((t) => line(t, c, view, true)).join("")}</ul>`
      : `<p class="nlw-cl__ask">Nothing you have can stop it. Break the seals, dodge or substitute.</p>`}</section>`;
  }).join("");
}

/** Any technique against everything the player knows. */
export function renderMatch(view: TrackerView, picked: Clash | null): string {
  const c = clashOf(view, picked);
  const check = (field: "extra" | "rushed" | "rain", label: string) => `<label><input type="checkbox" data-clash="${field}"${c[field] ? " checked" : ""}> ${label}</label>`;
  const hint = c.nature ? `${beatenBy(c.nature)} beats it. It beats ${beats(c.nature)}.` : "Off the wheel, or not known.";
  return `${view.incoming.length > 1 ? `<div class="nlw-cl__who">${view.incoming.map((x, i) => `<button type="button" class="nlw-btn" data-act="clash.from" data-i="${i}" aria-pressed="${x.by === c.by && x.name === c.name}">${esc(x.by)}</button>`).join("")}</div>` : ""}
    <div class="nlw-cl__pick">${wheel(c.nature)}<div>
      <label class="nlw-cl__name">Their technique<input data-search data-clash-name list="nlw-found" autocomplete="off" maxlength="100" placeholder="Search the jutsu book" value="${esc(c.name)}"></label><datalist id="nlw-found"></datalist>
      ${c.by ? `<small>Used by ${esc(c.by)}</small>` : ""}
      <div class="nlw-cl__ranks" role="group" aria-label="Rank of their technique">${RANKS.map((r) => `<button type="button" class="nlw-rank r-${r}" data-act="clash" data-field="rank" data-value="${r}" aria-pressed="${c.rank === r}" aria-label="${r}-rank">${r}</button>`).join("")}</div>
      <small>${hint}</small></div></div>
    <div class="nlw-cl__checks">${check("extra", "They pour in extra chakra")}${check("rushed", "You're rushed")}${check("rain", "It's raining")}</div>
    ${results(view, c)}`;
}
