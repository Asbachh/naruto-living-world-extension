import { NOT_BEAST, NOT_NOW, type Powers } from "./powers";

/**
 * Forms someone is in right now, such as an open Sharingan or a fox's cloak, read
 * from the card's own short phrases about them. A phrase has to open with the form,
 * so "wary of the Sharingan" and "caught in Itachi's Sharingan" give nobody one.
 */
const TAIL = "(?:(?:one|two|three|four|five|six|seven|eight|nine|ten|\\d)[ -]?tail(?:s|ed)?|tailed[ -]beast|fox|demon|beast|kurama|chakra|jinch[uū]riki)";
/** Strongest first. `also` is what shows when nobody has a picture of the form itself. */
const FORMS: Array<[id: string, is: RegExp, ...also: string[]]> = [
  ["sixpaths", /\bsix paths (?:sage|senjutsu|chakra|mode|form|state|power)\b|^six paths$|\bten[ -]tails['’]? jinch[uū]riki\b/i, "sage"],
  ["beast", /\b(?:tailed[ -]beast|bij[uū]+|full[ -]beast|kurama|link(?:ed)?) mode\b|\bfull nine[ -]tails chakra mode\b|\bkcm ?2\b/i, "chakra"],
  ["chakra", /\b(?:nine[ -]tails )?chakra mode\b|\bkcm ?1?\b/i],
  ["version2", /\bversion (?:2|two|ii)\b|\bv2\b/i, "cloak"],
  ["cloak", new RegExp(`\\b${TAIL}(?:['’]s?)?(?: [\\w-]+)?[ -](?:cloak|shroud)\\b|\\b(?:cloak|shroud) (?:of (?:[\\w-]+ )?chakra|(?:with|at) \\S+ tails?)\\b|\\bversion (?:1|one|i)\\b|\\bv1\\b`, "i")],
  ["sage", /\b(?:perfect |toad |snake |slug )?sage mode\b/i],
  ["susanoo", /\bsusan[oō]+(?:['’]?o)?(?!\p{L})/iu, "mangekyo", "sharingan"],
  ["rinnegan", /\brinnegan\b/i],
  ["mangekyo", /\b(?:eternal )?mangeky[oō]u?(?!\p{L})/iu, "sharingan"],
  ["sharingan", /\bsharingan\b/i],
  ["byakugan", /\bbyakugan\b/i],
  ["seal2", /\bcursed? (?:seal|mark)\b.*\b(?:lv\.?|level|stage) ?(?:2|two|ii)\b|\bsecond (?:stage|level) (?:of (?:the |his |her )?)?cursed? (?:seal|mark)\b/i, "seal"],
  ["seal", /\bcursed? (?:seal|mark)\b/i],
  // The skin turns red at the third gate.
  ["gates", /\b(?:eight|third|fourth|fifth|sixth|seventh|eighth|[3-8](?:rd|th)?) (?:inner )?gates?\b|\bgates? [3-8]\b/i],
  ["hundred", /\bbyakug(?:ou|[oō])(?!\p{L})|\bhundred(?: healings?)? (?:seal|mark)\b|\bstrength of a hundred\b/iu],
];
const BEAST = ["beast", "chakra", "version2", "cloak"];
/** What may stand before the form: "opens her", "three-tomoe", "wreathed in a". */
const LEAD = /^(?:(?:in|into|with|and|now|still|already|full(?:y)?|partial|his|her|their|its|the|a|an|both|left|right|one|two|three|four|[1-9]|single|eyes?|red|crimson|golden|dark|enter\w*|open\w*|activat\w*|active|awaken\w*|releas\w*|us(?:es|ing)|wear(?:s|ing)|wrapped|wreathed|manifest\w*|summon\w*|spread\w*|[\w]+-tomoe|tomoe|[\w]+-tail(?:s|ed)?|of)[ -]+)*$/i;
/** Put away, or somebody else's genjutsu they're caught in. */
const OFF = /\b(?:clos(?:es|ed|ing)|shut|off|inactive|covered|suppressed|drop(?:s|ped|ping)?|fad(?:es|ing))\b|\b(?:in|under)\b.*\bgenjutsu\b/i;

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const phrases = (said: string[]) => said.flatMap((s) => s.split(/[,;·|]| — |:(?! ?(?:lv|level|stage)\b)/i)).map((s) => s.trim()).filter((s) => s && !NOT_NOW.test(s) && !OFF.test(s));

/** Every form these phrases say is on, strongest first, then the ones that can stand in for them. */
export function formsIn(said: string[]): string[] {
  const now = phrases(said);
  const on = FORMS.filter(([id, is]) => now.some((s) => { const at = s.search(is); return at >= 0 && LEAD.test(s.slice(0, at)) && !(BEAST.includes(id) && NOT_BEAST.test(s)); }));
  return [...new Set([...on.map(([id]) => id), ...on.flatMap(([, , ...also]) => also)])];
}
/** The form a picture is named after. One the list above doesn't know goes by its own words. */
export const formNamed = (label: string): string => formsIn([label])[0] ?? plain(label);
/** The same for a form only its own picture knows, such as "Butterfly Mode". */
export const isIn = (said: string[], label: string): boolean =>
  phrases(said).some((s) => { const at = plain(s).indexOf(plain(label)); return at >= 0 && LEAD.test(plain(s).slice(0, at)); });

/** The player's own forms, in the words above. The header prints a form's gauge only while it's on; an eye is always printed, so it isn't here. */
export function formsOn(p: Powers): string[] {
  const { beast, sage, seal } = p, ten = beast?.tails === 10;
  return [
    beast?.form === "beast" || (beast?.form === "mode" && beast.linked) ? "Tailed Beast Mode" : beast?.form === "mode" ? "Chakra Mode" : beast?.form === "flesh" ? "Version 2" : beast?.form === "shroud" ? "Version 1" : "",
    sage ? (sage.kind === "sixpaths" ? "Six Paths Sage Mode" : "Sage Mode") : ten && beast?.form === "sage" ? "Six Paths Mode" : "",
    seal ? `Cursed Seal Lv ${seal.level}` : "", p.gates > 2 ? "Eight Gates" : "",
  ].filter(Boolean);
}
