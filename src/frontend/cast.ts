import type { StateMsg } from "./view";
import { homeOf, samePerson, shortName, toneOf, type Person } from "../shared/cast";
import type { LedgerRecord } from "../shared/types";
import { villageName, type Band } from "../shared/village";
import { nationStyle, seal } from "./crest";
import { face, phaseOf, type Phase } from "./faces";
import { bars, bodyBar } from "./fight";
import { btn, esc } from "./html";

/** The squad and the people in the scene as cards; the picked one opens a banner under their row. */
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const low = (s: string) => (/^[\p{Lu}\W]+$/u.test(s) ? s.toLowerCase() : s);
const band = (name: string): Band => ({ village: homeOf(name), struck: false });
const why = (r: LedgerRecord) => [cap(r.cause), r.day].filter(Boolean).join(" · ");

interface Scene { you: string; mine: Band | null; phase: Phase; fighting: boolean }

function card(p: Person, open: boolean, s: Scene): string {
  const line = p.toYou ? cap(p.toYou.state) : p.last && !p.here ? cap(p.last.state) : "";
  return `<li class="nlw-who${p.here ? "" : " away"}"${nationStyle(band(p.name))}><button type="button" data-act="who" data-name="${esc(p.name)}" aria-expanded="${open}" aria-label="${esc([p.name, line, p.here ? "" : "not here"].filter(Boolean).join(", "))}">${face(p.name, band(p.name), s.phase)}
    ${p.village ? `<span class="nlw-who__s">${seal(p.village)}</span>` : ""}${p.here ? "" : `<em>Away</em>`}<span class="nlw-who__n">${p.fighter ? bodyBar(p.fighter) : ""}<b>${esc(shortName(p.name))}</b>${line ? `<small>${esc(line)}</small>` : ""}</span></button></li>`;
}

/** One bond, drawn from the person who feels it to the person it's about. */
function tie(r: LedgerRecord, s: Scene): string {
  const end = (name: string) => {
    const me = samePerson(name, s.you) || /^(?:you|player|\{\{user\}\})$/i.test(name);
    return { name: me ? "You" : shortName(name), pic: face(me ? s.you : name, me ? s.mine : band(name), s.phase) };
  };
  const [a, b] = [end(r.id), end(r.who)];
  return `<li class="${toneOf(r.state)}"><span>${a.pic}<small>${esc(a.name)}</small></span><div><b>${esc(cap(r.state))}</b><i role="img" aria-label="${esc(`${a.name} to ${b.name}`)}"></i>${why(r) ? `<small>${esc(why(r))}</small>` : ""}</div><span>${b.pic}<small>${esc(b.name)}</small></span></li>`;
}

function banner(p: Person, s: Scene): string {
  const row = (label: string, r: LedgerRecord, text = r.state) => `<div class="nlw-ban__r"><b>${esc(label)}</b><div>${esc(cap(text))}${why(r) && text !== r.cause ? `<small>${esc(why(r))}</small>` : r.day ? `<small>${esc(r.day)}</small>` : ""}</div></div>`;
  const ties = [p.toYou, p.fromYou, ...p.others.slice(0, 4)].filter((r): r is LedgerRecord => !!r);
  const rows = [p.last ? row(p.here ? "Before this" : "Last known", p.last) : "", ...p.knows.map((r) => row(cap(low(r.state)), r, r.cause || r.id)), ...p.goals.map((r) => row("Goal", r, low(r.state)))].join("");
  const act = p.here ? (s.fighting ? "" : btn("say", `Talk to ${shortName(p.name)}`, { text: `I turn to ${p.name}.` })) : btn("say", `Find ${shortName(p.name)}`, { text: `I go looking for ${p.name}.` });
  const f = p.fighter, about = [p.village ? villageName(p.village) : "", p.squad ? "Squad" : "", p.here ? "Here" : "Not here"].filter(Boolean).join(" · ");
  return `<li class="nlw-ban${p.here ? "" : " away"}"${nationStyle(band(p.name))}><div class="nlw-ban__t">${face(p.name, band(p.name), s.phase, "wide")}<div><b>${esc(p.name)}</b><small>${esc(about)}</small>
      ${f ? `${bars(f)}${f.tags.length ? `<div class="nlw-chips">${f.tags.map((x) => `<span class="out">${esc(x)}</span>`).join("")}</div>` : ""}${f.notes.length ? `<small>${esc(f.notes.join("; "))}</small>` : ""}` : ""}${act ? `<div class="nlw-acts">${act}</div>` : ""}</div></div>
    ${ties.length ? `<ul class="nlw-ties">${ties.map((r) => tie(r, s)).join("")}</ul>` : ""}${rows}${ties.length || rows || f ? "" : `<p>Nothing on the ledger between ${esc(shortName(s.you))} and ${esc(shortName(p.name))} yet.</p>`}</li>`;
}

/** `who` is the card the player picked: undefined before they touch one, null once they close it. */
export function renderCast(msg: StateMsg, who?: string | null): string {
  const { cast: { people }, state } = msg.view;
  if (!people.length) return "";
  const s: Scene = { you: state.header!.name || "you", mine: msg.view.band, phase: phaseOf(state.header!), fighting: !!state.combat };
  const open = who === null ? undefined : people.find((p) => p.name === who) ?? people.find((p) => p.toYou);
  const group = (list: Person[], cls = "") => `<ul class="nlw-cast ${cls}">${list.map((p) => card(p, p === open, s) + (p === open ? banner(p, s) : "")).join("")}</ul>`;
  const squad = people.filter((p) => p.squad), rest = people.filter((p) => !p.squad);
  if (!squad.length || !rest.length) return group(people, people.length > 3 ? "four" : "");
  return `${group(squad, squad.length > 3 ? "four" : "")}<h4 class="nlw-cast__h">Also here</h4>${group(rest, "four")}`;
}
