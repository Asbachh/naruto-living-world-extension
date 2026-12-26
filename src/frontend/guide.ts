import type { TrackerView } from "../shared/engine";
import type { Foe, Trait } from "../shared/foes";
import type { Tip } from "../shared/tips";
import type { Stat } from "../shared/types";
import { renderAnswers, renderMatch, type Clash } from "./clash";
import { btn, esc } from "./html";

/** The fight guide under the combat panel: what to try, and what the character has worked out about the enemy. */

const SIGN: Record<Tip["kind"], string> = { danger: "危", chance: "好", care: "心", ground: "地" };
const LABEL: Record<Stat, string> = { Nin: "Ninjutsu", Tai: "Taijutsu", Gen: "Genjutsu", Int: "Wits", Str: "Strength", Spd: "Speed", Sta: "Stamina", Seals: "Hand seals" };

const tip = (t: Tip) => `<li class="k-${t.kind}"><span aria-hidden="true">${SIGN[t.kind]}</span><div><b>${esc(t.title)}</b><p>${esc(t.text)}</p></div>${t.say.length ? `<div class="nlw-tips__do">${t.say.map(([label, text]) => btn("say", label, { text })).join("")}</div>` : ""}</li>`;

export function traitBar(t: Trait, exact: boolean, mine: number | undefined): string {
  const lead = exact && mine !== undefined ? t.at - mine : 0;
  return `<li class="${lead >= 1 ? "bad" : lead <= -1 ? "good" : ""}"><span>${LABEL[t.stat]}</span><span class="nlw-foe__bar"><i style="width:${t.at * 20}%"></i></span><b>${exact ? t.at : t.word}</b>${exact && mine !== undefined ? `<small>you ${mine}</small>` : ""}</li>`;
}

function foe(x: Foe, view: TrackerView): string {
  const total = x.exact && x.traits ? x.traits.reduce((n, t) => n + t.at, 0) : 0;
  const used = x.used.map((u) => `<span>${u.rank ? `<i class="nlw-rank r-${u.rank}">${u.rank}</i>` : ""}${esc(u.name.replace(/^\w+ Release: /, "").replace(/ Technique$/, ""))}${u.beatenBy ? `<em>${u.beatenBy} beats it</em>` : ""}</span>`).join("");
  const lines = (title: string, list: string[], cls: string) => (list.length ? `<div class="nlw-foe__l ${cls}"><h5>${title}</h5><ul>${list.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></div>` : "");
  return `<article class="nlw-foe"><h4>${esc(x.name)}<small>${x.again ? "You've fought before · " : ""}${x.seen === 1 ? "First exchange" : `${x.seen} exchanges watched`}</small></h4>
    ${x.traits ? `<ul class="nlw-foe__t${x.exact ? " exact" : ""}">${x.traits.map((t) => traitBar(t, x.exact, view.state.dice ? view.effective[t.stat] : undefined)).join("")}</ul>${total ? `<p class="nlw-foe__sum">About ${total} of 40 in all</p>` : ""}` : x.rough ? `<p class="nlw-foe__sum">${esc(x.rough)} of 40 in all</p>` : ""}
    ${used ? `<div class="nlw-foe__u"><h5>Seen using</h5><div>${used}</div></div>` : ""}
    <div class="nlw-foe__c">${lines("Habits", x.habits, "h")}${lines("Weak spots", x.weak, "w")}</div>
    ${x.next ? `<p class="nlw-foe__n">${x.next.wait === 1 ? "One more exchange" : `${x.next.wait} more exchanges`} and you'll know ${esc(x.next.what)}.</p>` : ""}</article>`;
}
const blank = (x: Foe) => !(x.traits || x.used.length || x.habits.length || x.weak.length || x.rough || x.next);

/** `sheets` is the box that shows everything about the enemy. */
export function renderGuide(view: TrackerView, picked: Clash | null, open: Record<string, boolean>, sheets: string): string {
  const part = (title: string, inner: string) => (inner ? `<h3 class="nlw-cl__h">${title}</h3>${inner}` : "");
  const strangers = view.foes.filter(blank).map((x) => x.name);
  return `<details class="nlw-cl" data-fold="clash"${open.clash ?? true ? " open" : ""}><summary><span aria-hidden="true">策</span>Fight guide<small>What to try, and what you know</small></summary><div class="nlw-cl__in">
    ${part("Right now", view.tips.length ? `<ul class="nlw-tips">${view.tips.map(tip).join("")}</ul>` : "")}${renderAnswers(view)}
    ${part(view.foes.length > 1 ? "Your opponents" : "Your opponent", view.foes.filter((x) => !blank(x)).map((x) => foe(x, view)).join("") + (strangers.length ? `<p class="nlw-foe__n">${esc(strangers.join(", "))}: nothing to go on but what you see above.</p>` : ""))}
    <details class="nlw-cl__m" data-fold="match"${open.match ?? !!picked ? " open" : ""}><summary>Compare techniques<small>Any jutsu against yours</small></summary><div>${renderMatch(view, picked)}</div></details>
    ${view.foes.length ? sheets : ""}</div></details>`;
}
