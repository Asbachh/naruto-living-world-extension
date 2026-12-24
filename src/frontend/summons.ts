import type { StateMsg } from "./view";
import { CLANS, STANDINGS, type Contract, type Size } from "../shared/summons";
import { btn, esc } from "./html";
import { summonArt } from "./summonart";

/** Contracts in World: a page for each clan, with where you stand and who will answer. */
const size = (z: Size, learned: boolean): string => `<li><div><b>${esc(z.size)}</b><span>${esc(z.what)}</span><small class="${z.willing ? "" : "bad"}">${esc(z.blocks.length ? z.blocks.join("; ") : z.answer)}</small></div>
    <span class="nlw-sizes__c" title="Chakra it takes from you">${z.cost.map(String).join("–")}<small>chakra</small></span>${learned ? (z.say ? btn("say", "Call", { text: z.say }) : `<span class="nlw-sizes__no">Can't</span>`) : ""}</li>`;

function contract(c: Contract, turnDay: string): string {
  const at = c.standing ? STANDINGS.indexOf(c.standing) : -1, home = c.clan ? CLANS[c.clan].home : "";
  const track = `<ol class="nlw-stand" aria-label="Standing with them: ${c.standing ?? "not said"}">${STANDINGS.map((s, i) => `<li class="${i < at ? "past" : i === at ? "at" : ""}"${i === at ? ` aria-current="step"` : ""}>${s}</li>`).join("")}</ol>`;
  const line = (label: string, text: string) => (text ? `<p><b>${label}</b> ${esc(text)}</p>` : "");
  const back = at >= 3 ? `They may summon you${home ? ` to ${home}` : " to their home"}.` : `At Trusted they may summon you${home ? ` to ${home}` : " to their home"}.`;
  // Newest first; the first is the standing now.
  const past = c.history.length ? c.history : c.cause ? [{ day: c.day, standing: c.standing ?? "", cause: c.cause }] : [];
  return `<section class="nlw-pow p-pact">${summonArt(c.clan)}<div class="nlw-pow__t"><h4>${esc(c.name)}</h4>${c.day && c.day === turnDay ? `<span>Changed today</span>` : ""}</div>
    ${track}<ul class="nlw-sizes${c.stage ? "" : " look"}">${c.sizes.map((z) => size(z, !!c.stage)).join("")}</ul>
    ${c.stage ? "" : `<p class="nlw-pact__no">Learn Summoning before you call anyone.</p>`}
    ${line("Met", c.met.join(", "))}${line("Owed", c.owed)}<p>${esc(back)}</p>
    ${past.length ? `<details class="nlw-pact__h"${past.length < 3 ? " open" : ""}><summary>How you got here</summary><ul>${past.map((p) => `<li><b>${esc(p.standing)}</b>${p.day ? ` <span>${esc(p.day)}</span>` : ""}${p.cause ? `<div>${esc(p.cause)}</div>` : ""}</li>`).join("")}</ul></details>` : ""}</section>`;
}

export function renderContracts(msg: StateMsg): string {
  const { contracts, summons, state } = msg.view;
  if (contracts.length) return `<div class="nlw-pows">${contracts.map((c) => contract(c, state.header?.day === null ? "" : `Day ${state.header?.day}`)).join("")}</div>`;
  return summons ? `<p class="nlw-empty">You know Summoning, but no clan's contract is on the ledger.</p>` : "";
}
