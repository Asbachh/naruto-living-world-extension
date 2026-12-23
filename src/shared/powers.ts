import type { Header, Pool } from "./types";

/**
 * Eyes, beasts and forms, read from the latest header only. The card prints a
 * bloodline's stage on Identity and a form's gauge on Vitals while it is active,
 * so nothing here is guessed from a clan name or from the story.
 */
export type EyeKind = "sharingan" | "mangekyo" | "eternal" | "byakugan" | "rinnegan" | "tenseigan";
export interface Eye {
  kind: EyeKind;
  /** 0 when the header gives no number. */
  tomoe: number;
  side: "left" | "right" | null;
  transplant: boolean;
}
export interface Beast {
  /** 1 to 9, or 0 when the header doesn't say which beast it is. */
  tails: number;
  /** Null while the beast is quiet: the card prints its pool only when it's in use. */
  pool: Pool | null;
  /** Only half its chakra is sealed in this host. */
  half: boolean;
  cloak: boolean;
  /** Tails showing on the cloak, when the header gives a number. */
  out: number;
}
export interface Powers {
  eyes: Eye[];
  sight: Pool | null;
  beast: Beast | null;
  gates: number;
  sage: { now: number; max: number; kind: "toad" | "snake" | "slug" | "" } | null;
  seal: { level: number; name: "Heaven" | "Earth" | "" } | null;
}

export const PER_TAIL = 10_000;
const NUMBERS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const count = (s: string | undefined) => (!s ? 0 : /^\d/.test(s) ? Number(s) : Math.max(0, NUMBERS.indexOf(s.toLowerCase())));
const NUM = "([1-9]|one|two|three|four|five|six|seven|eight|nine)";
const TAILS = new RegExp(`\\b${NUM}[ -]?tail(?:s|ed)?\\b(?! (?:attack|orphan))`, "i");
const BEASTS = [/shukaku/i, /matatabi/i, /isobu/i, /son gok[uū]/i, /koku[oō]/i, /saiken/i, /ch[oō]mei/i, /gy[uū]ki/i, /kurama\b(?! clan)/i];
const beastIn = (s: string) => BEASTS.findIndex((re) => re.test(s)) + 1 || count(s.match(TAILS)?.[1]);

const EYES: Array<[RegExp, EyeKind]> = [
  [/rinnegan/i, "rinnegan"], [/tenseigan/i, "tenseigan"], [/eternal mangeky[oō]/i, "eternal"], [/mangeky[oō]/i, "mangekyo"], [/sharingan/i, "sharingan"], [/byakugan/i, "byakugan"],
];
const NOT_YET = /\b(?:no|not|never|without|dormant|latent|unawakened|asleep|lost)\b|[ -]less\b/i;

function eyesIn(identity: string): Eye[] {
  const eyes: Eye[] = [];
  // Brackets stay with the eye they describe, unless they say what it is not yet.
  const text = identity.replace(/\([^()]*\)/g, (x) => (NOT_YET.test(x) ? "" : x.replace(/[,;·|]/g, " ")));
  for (const bit of text.split(/[|·;,]| — | \+ | and /)) {
    const kind = EYES.find(([re]) => re.test(bit))?.[1];
    if (!kind || NOT_YET.test(bit)) continue;
    const tomoe = bit.match(new RegExp(`\\b${NUM}[ -]?tomoe\\b`, "i"))?.[1] ?? bit.match(/sharingan[ -](?:stage )?([1-3])\b/i)?.[1];
    const side = bit.match(/\b(left|right)\b/i)?.[1]!.toLowerCase() as Eye["side"] | undefined;
    eyes.push({ kind, tomoe: Math.min(kind === "sharingan" ? 3 : 9, count(tomoe)), side: side ?? null, transplant: /transplant|implant|graft/i.test(bit) });
  }
  return eyes;
}

export function powersOf(h: Header): Powers {
  const pool = (re: RegExp) => h.pools.find((p) => re.test(p.name)) ?? null;
  const vitals = h.raw.match(/^ ?Vitals.*$/m)?.[0] ?? "";
  const tags = [...h.flags, ...h.statuses.map((s) => `${s.name} ${s.detail}`)];

  let eyes = eyesIn(h.identity);
  if (!eyes.length) eyes = h.styles.flatMap((s) => eyesIn(s.name));
  const sight = pool(/^sight$/i);
  // Only a Mangekyō carries Sight.
  if (sight && !eyes.some((e) => e.kind === "mangekyo" || e.kind === "eternal")) {
    const old = eyes.find((e) => e.kind === "sharingan");
    if (old) Object.assign(old, { kind: "mangekyo", tomoe: 0 });
    else eyes.push({ kind: "mangekyo", tomoe: 0, side: null, transplant: false });
  }

  const chakra = pool(/tailed beast|tails?$|shukaku|matatabi|isobu|gok[uū]|koku[oō]|saiken|ch[oō]mei|gy[uū]ki|kurama/i);
  const bits = h.identity.split(/[|·;]| — /);
  const host = bits.find((b) => /jinch[uū]riki/i.test(b) || (/\b(?:host|vessel)\b/i.test(b) && beastIn(b) > 0));
  let beast: Beast | null = null;
  if (chakra || host) {
    const half = chakra?.max === 4.5 * PER_TAIL;
    const sized = chakra && chakra.max % PER_TAIL === 0 ? chakra.max / PER_TAIL : 0;
    const tails = half ? 9 : (host && beastIn(host)) || (sized <= 9 && sized) || beastIn(vitals) || (host ? beastIn(h.identity) : 0);
    const cloak = tags.find((t) => /\b(?:cloak|shroud)/i.test(t)) ?? "";
    const out = count(cloak.match(new RegExp(`\\b${NUM}[ -]tail`, "i"))?.[1]);
    // "Nine-Tails cloak" names the beast, not nine tails showing.
    if (tails || chakra) beast = { tails, pool: chakra, half, cloak: !!cloak, out: out <= tails && !(out === tails && /tails\b/i.test(cloak) && !/\d[ -]tail/i.test(cloak)) ? out : 0 };
  }

  const nature = pool(/^(?:sage(?: mode)?|natural energy)$/i);
  const about = [h.identity, ...tags, ...h.signature.map((s) => s.name)].join(" ");
  return {
    eyes, sight, beast,
    gates: Math.min(8, pool(/^(?:eight )?gates?$/i)?.now ?? 0),
    sage: nature && { now: nature.now, max: nature.max, kind: /toad|frog|my[oō]boku/i.test(about) ? "toad" : /snake|ry[uū]chi/i.test(about) ? "snake" : /slug|shikkotsu/i.test(about) ? "slug" : "" },
    seal: h.cursedSeal ? { level: Math.min(2, h.cursedSeal), name: (h.raw.match(/(?:cursed seal|seal) of (heaven|earth)/i)?.[1]!.toLowerCase().replace(/^./, (c) => c.toUpperCase()) ?? "") as "" } : null,
  };
}
