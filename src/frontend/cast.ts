import type { StateMsg } from "./view";
import type { Person } from "../shared/cast";
import { villageName } from "../shared/village";
import { nationStyle, seal } from "./crest";
import { btn, esc } from "./html";

/** The squad and the people in the scene, each with what the ledger holds on them. */
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const low = (s: string) => (/^[\p{Lu}\W]+$/u.test(s) ? s.toLowerCase() : s);

function person(p: Person, you: string, open: Record<string, boolean>, fighting: boolean): string {
  const id = `cast:${p.name}`, first = p.name.split(" ")[0]!, band = { village: p.village, struck: false };
  const row = (label: string, text: string, why = "", day = "") => (text || why ? `<div class="nlw-cast__r"><b>${esc(label)}</b><div>${esc(text)}${day ? ` <span class="nlw-since">${esc(day)}</span>` : ""}${why ? `<small>${esc(why)}</small>` : ""}</div></div>` : "");
  const f = p.fighter;
  const rows = [
    f ? row("Fight", cap([f.body && `body ${f.body}`, f.hp && `HP ${f.hp.now}/${f.hp.max}`, f.reserve && `chakra ${f.reserve}`, f.chakra && `chakra ${f.chakra.now}/${f.chakra.max}`, ...f.tags].filter(Boolean).join(", ")), f.notes.join("; ")) : "",
    p.toYou ? row("To you", cap(p.toYou.state), p.toYou.cause, p.toYou.day) : "", p.fromYou ? row("From you", cap(p.fromYou.state), p.fromYou.cause, p.fromYou.day) : "",
    p.last ? row(p.here ? "Before this" : "Last known", cap(p.last.state), p.last.cause, p.last.day) : "",
    ...p.knows.map((r) => row(cap(low(r.state)), cap(r.cause || r.id), "", r.day)),
    ...p.goals.map((r) => row("Goal", cap(low(r.state)), r.cause, r.day)),
    ...p.others.slice(0, 4).map((r) => row(r.id === p.name || r.id.split(" ")[0] === first ? `To ${r.who.split(" ")[0]}` : `From ${r.id.split(" ")[0]}`, cap(r.state), r.cause, r.day)),
  ].join("");
  const tags = [p.squad ? `<span class="nlw-tag">Squad</span>` : "", p.here ? "" : `<span class="nlw-dim">Not here</span>`].join("");
  const act = p.here ? (fighting ? "" : btn("say", `Talk to ${first}`, { text: `I turn to ${p.name}.` })) : btn("say", `Find ${first}`, { text: `I go looking for ${p.name}.` });
  return `<li class="${p.here ? "" : "away"}"><details data-fold="${esc(id)}"${open[id] ? " open" : ""}><summary><span class="nlw-cast__m"${nationStyle(band)} title="${esc(p.village ? `Home: ${villageName(p.village)}` : p.name)}">${p.village ? seal(p.village) : `<i>${esc([...p.name][0] ?? "")}</i>`}</span>
    <span class="nlw-cast__n"><b>${esc(p.name)}</b>${p.toYou ? `<small>${esc(cap(p.toYou.state))}</small>` : p.last && !p.here ? `<small>${esc(cap(p.last.state))}</small>` : ""}</span>${tags}</summary>
    <div class="nlw-cast__b">${rows || `<p class="nlw-dim">Nothing on the ledger between ${esc(you.split(" ")[0]!)} and ${esc(first)} yet.</p>`}${act ? `<div class="nlw-acts">${act}</div>` : ""}</div></details></li>`;
}

export function renderCast(msg: StateMsg, open: Record<string, boolean>): string {
  const { cast, state } = msg.view;
  return cast.people.length ? `<ul class="nlw-cast">${cast.people.map((p) => person(p, state.header!.name || "you", open, !!state.combat)).join("")}</ul>` : "";
}
