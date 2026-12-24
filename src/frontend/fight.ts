import { BODY_BANDS, CHAKRA_BANDS } from "../shared/records";
import type { Combatant } from "../shared/types";
import { esc } from "./html";

/** Numbers for the player's side; the card gives everyone else a word. Null when it gives neither. */
const share = (pool: Combatant["hp"], word: string, words: readonly string[]) =>
  pool ? Math.min(1, pool.now / Math.max(1, pool.max)) : words.includes(word) ? words.indexOf(word) / (words.length - 1) : null;
const track = (at: number | null) => `<span class="nlw-track">${at === null ? "" : `<i style="width:${Math.round(at * 100)}%"></i>`}</span>`;
const bar = (label: string, cls: string, pool: Combatant["hp"], word: string, words: readonly string[]) =>
  pool || word ? `<div class="nlw-fight__b ${cls}"><span>${label}</span>${track(share(pool, word, words))}<span>${pool ? `${pool.now}/${pool.max}` : esc(word)}</span></div>` : "";

export const bars = (f: Combatant): string => bar("Body", "hp", f.hp, f.body, BODY_BANDS) + bar("Chakra", "ck", f.chakra, f.reserve, CHAKRA_BANDS);
/** Just the body, for a small card. */
export function bodyBar(f: Combatant): string {
  const at = share(f.hp, f.body, BODY_BANDS);
  return at === null ? "" : `<span class="nlw-fight__b hp" title="Body ${esc(f.hp ? `${f.hp.now}/${f.hp.max}` : f.body)}">${track(at)}</span>`;
}
