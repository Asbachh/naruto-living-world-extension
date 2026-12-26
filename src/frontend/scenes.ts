import type { Aura, Form, ModeLook, TechLook } from "../shared/looks";
import type { Band } from "../shared/village";
import { dice, ink, linear, mirror, n1, path, radial, ring } from "./draw";
import { licks, puffs, stroke, tube } from "./figure";
import { figure, folds, headband, SHAPE } from "./host";
import { toned, type Hue } from "./own";

/** Predefined pictures for techniques and chakra modes, coloured by nature. A player picks one, recolours it, or draws over it. */

const NATURE: Record<string, [hue: string, form: Form]> = {
  fire: ["#e8561c", "stream"], water: ["#2b7fd6", "wave"], earth: ["#8f6b3e", "wall"], wind: ["#7fd0b8", "blades"], lightning: ["#58b4f5", "bolt"], wood: ["#7d8a3c", "roots"], ice: ["#9fdcf5", "spikes"], lava: ["#d8401a", "stream"], boil: ["#d9a3ad", "mist"], storm: ["#6f7fe8", "bolt"],
  explosion: ["#f0a030", "ball"], scorch: ["#ff7a2a", "ball"], magnet: ["#c9a24b", "storm"], dust: ["#dfe6f5", "ball"], swift: ["#8fb8d8", "blades"], steel: ["#8b95a3", "wall"], crystal: ["#e08ac8", "spikes"], yin: ["#6a4a9c", "mist"], yang: ["#f0cf72", "strike"],
  // Bloodlines players like to invent.
  glass: ["#a9dbe6", "spikes"], ink: ["#5a5570", "swarm"], smoke: ["#8d8498", "mist"], shadow: ["#4a3f66", "mist"], bone: ["#d9cfb4", "spikes"], blood: ["#a3121a", "swarm"], sand: ["#c9a24b", "storm"], paper: ["#e6dcc2", "swarm"], sound: ["#7fd0d8", "strike"], poison: ["#7a9a2c", "mist"], light: ["#ffe27a", "strike"], plasma: ["#c86bd8", "bolt"],
};
const BY_WORD: Array<[RegExp, Form]> = [
  [/dragon|serpent|snake|phoenix|beast|hydra|tiger|lion|wolf/i, "dragon"], [/ball|bomb|sphere|orb|bullet|rasen|sun\b|star\b/i, "ball"], [/wall|shield|barrier|rampart|dome|fortress|armou?r/i, "wall"], [/wave|tide|flood|ocean|sea\b|tsunami/i, "wave"], [/blade|slash|cut|sickle|sword|scythe|palm/i, "blades"],
  [/needle|insect|swarm|feather|petal|paper|senbon|shuriken|butterfl|crow|shard/i, "swarm"], [/spike|spear|thorn|lance|pillar|fang|glass/i, "spikes"], [/storm|tornado|vortex|whirl|cyclone|twister|spiral|sand/i, "storm"], [/bolt|thunder|lightning|chidori|spark/i, "bolt"], [/root|tree|forest|branch|vine|wood|bone/i, "roots"], [/mist|fog|smoke|shadow|dream|illusion|ash|steam|gas/i, "mist"], [/seal|curse|contract|mark|summon|ink/i, "seal"], [/fist|kick|punch|strike|smash|lotus|quake|impact/i, "strike"], [/fire|flame|stream|breath|torrent|river/i, "stream"],
];
const natureKey = (n: string) => n.split(",")[0]!.replace(/\s*release.*$/i, "").trim().toLowerCase();
/** A blend takes the middle of its natures' colours. */
const blend = (hues: string[]) => `#${[1, 3, 5].map((i) => Math.round(hues.reduce((n, h) => n + parseInt(h.slice(i, i + 2), 16), 0) / hues.length).toString(16).padStart(2, "0")).join("")}`;
/** The picture a technique gets before the player picks one. A bloodline gives its natures as "Fire+Lightning". */
export function sceneOf(name: string, nature: string, kind = ""): Required<Pick<TechLook, "form" | "hue">> {
  const parts = nature.split("+").flatMap((n) => NATURE[natureKey(n)] ?? []).filter((x) => x.startsWith("#"));
  const known: [string, Form | undefined] | undefined = NATURE[natureKey(nature)] ?? NATURE[natureKey(name)] ?? (parts.length ? [blend(parts), undefined] : undefined);
  const form = BY_WORD.find(([re]) => re.test(name.replace(/^\w+ release:\s*/i, "")))?.[1] ?? known?.[1] ?? (/genjutsu/i.test(kind) ? "mist" : /f[uū]in|seal/i.test(kind) ? "seal" : /medical/i.test(kind) ? "ball" : /ken|weapon/i.test(kind) ? "blades" : "strike");
  return { form, hue: known?.[0] ?? (/genjutsu/i.test(kind) ? "#7a4a9c" : /medical/i.test(kind) ? "#4fc98a" : /taijutsu/i.test(kind) ? "#d9a441" : "#4f8fd8") };
}

/** Fire lightens to gold, not to pink. */
function tones(hex: string): Hue {
  const h = toned(hex), [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
  return r > 150 && r > g * 1.200 && g > b * 1.300 ? { ...h, light: `#${[255, 205, 110].map((goal, i) => Math.round([r, g, b][i]! + (goal - [r, g, b][i]!) * 0.72).toString(16).padStart(2, "0")).join("")}` } : h;
}
const soft = (px: number, inner: string, o = 1) => `<g style="filter:blur(${px}px)"${o < 1 ? ` opacity="${o}"` : ""}>${inner}</g>`;
/** The one who casts it, dark against the light. */
const caster = (x: number, y: number, k = 0.105, flip = 1) => `<g transform="translate(${x} ${y}) scale(${k * flip} ${k})" fill="#070404" stroke="#070404" stroke-width="10">${SHAPE}</g>`;
const ground = (h: Hue, y = 158) => `${path(`M0 ${y}C70 ${y - 7} 120 ${y + 3} 190 ${y - 3}S300 ${y + 2} 340 ${y - 5}V180H0z`, "#0a0605")}${ink(`M0 ${y}C70 ${y - 7} 120 ${y + 3} 190 ${y - 3}S300 ${y + 2} 340 ${y - 5}`, h.deep, 1.200, ` opacity=".8"`)}`;
const motes = (seed: number, h: Hue, count = 26, box = [10, 330, 14, 150]) => { const r = dice(seed); return Array.from({ length: count }, () => `<circle cx="${n1(box[0]! + r() * (box[1]! - box[0]!))}" cy="${n1(box[2]! + r() * (box[3]! - box[2]!))}" r="${n1(0.5 + r() * 1.500)}" fill="${h.light}" opacity="${n1(0.25 + r() * 0.6)}"/>`).join(""); };

type Draw = (h: Hue, core: string, id: string) => string;
const SCENE: Record<Form, Draw> = {
  ball: (h, core, id) => {
    const r = dice(4);
    const spin = Array.from({ length: 9 }, (_, i) => { const a = i * 40 + r() * 20, w = 20 + r() * 34; return `<g transform="rotate(${n1(a)})">${path(stroke(-w, -14 - r() * 34, w * 0.9, -20 - r() * 30, 3 + r() * 3.500, -16), i % 3 ? h.light : core, ` opacity="${i % 3 ? 0.55 : 0.85}"`)}</g>`; }).join("");
    return `<defs>${radial(`${id}-b`, `cx=".42" cy=".4" r=".62"`, `0 ${core}`, `.35 ${h.light}`, `.72 ${h.mid}`, `1 ${h.deep}`)}<clipPath id="${id}-c"><circle r="58"/></clipPath></defs>${soft(14, `<circle cx="214" cy="84" r="74" fill="${h.glow}"/>`, 0.6)}${soft(3, path("M20 66C70 52 120 40 176 44L176 124C120 132 70 122 22 106 60 100 62 92 40 88 66 82 60 72 20 66z", h.mid), 0.55)}${path("M46 76C90 66 130 58 168 62L168 106C130 112 92 108 52 100 84 94 84 84 46 76z", h.light, ` opacity=".45"`)}
      <g transform="translate(214 84)">${path(licks(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 360; return [Math.cos(((a - 90) * Math.PI) / 180) * 52, Math.sin(((a - 90) * Math.PI) / 180) * 52, a - 34, 22 + r() * 16] as const; })), h.mid)}<circle r="58" fill="url(#${id}-b)"/><g clip-path="url(#${id}-c)">${spin}</g><circle r="58" fill="none" stroke="${h.light}" stroke-width="1.600" opacity=".7"/></g>${motes(8, h)}${ground(h)}${caster(36, 78)}`;
  },
  stream: (h, core) => {
    const r = dice(9), tongues = (reach: number, wide: number, count: number) => licks(Array.from({ length: count }, (_, i) => { const t = 0.12 + (i / count) * 0.86, up = i % 2 ? 1 : -1; return [62 + t * reach, 86 + up * (4 + t * wide), up > 0 ? 122 - r() * 26 : 58 + r() * 26, 16 + t * 34 + r() * 14] as const; }));
    const cone = (reach: number, wide: number) => `M52 84C${n1(52 + reach * 0.4)} ${n1(84 - wide * 0.3)} ${n1(52 + reach * 0.7)} ${n1(84 - wide * 0.8)} ${n1(52 + reach)} ${n1(84 - wide)}Q${n1(52 + reach * 1.100)} 86 ${n1(52 + reach)} ${n1(88 + wide)}C${n1(52 + reach * 0.7)} ${n1(88 + wide * 0.8)} ${n1(52 + reach * 0.4)} ${n1(88 + wide * 0.3)} 52 88z`;
    return `${soft(16, path(cone(300, 70), h.glow), 0.55)}${path(cone(270, 48) + tongues(270, 44, 26), h.deep)}${path(cone(252, 36) + tongues(246, 32, 24), h.mid)}${path(cone(226, 22) + tongues(216, 18, 18), h.light)}${soft(2, path(cone(180, 9), core))}${motes(5, h, 34)}${ground(h)}${caster(34, 78)}`;
  },
  wave: (h, core) => {
    const foam = dice(31), curl = "M340 180H96C140 168 160 150 164 122 168 88 146 66 116 70 96 73 88 90 98 100 78 92 74 66 92 48 122 18 176 20 214 46 256 76 268 112 340 118z";
    return `${soft(16, path(curl, h.glow), 0.5)}<g transform="translate(26 -8) scale(1 1.030)" opacity=".7">${path(curl, h.deep)}</g>${path(curl, h.mid)}${path("M340 180H128C168 162 184 138 180 108 176 76 150 58 118 62 148 44 188 48 218 74 250 102 268 130 340 138z", h.deep, ` opacity=".62"`)}
      ${ink("M126 58C160 46 196 60 212 92 220 112 218 140 200 164M150 40C190 40 226 70 236 104 242 126 238 146 226 168M196 38C236 62 252 98 290 118M104 70C124 58 150 64 164 84", h.light, 2.400, ` opacity=".8"`)}
      ${Array.from({ length: 34 }, (_, i) => { const t = i / 33, x = 98 + Math.cos(2.500 - t * 3.100) * (12 + t * 30) + t * 46, y = 74 - Math.sin(t * 2.600) * 34 + foam() * 8; return `<circle cx="${n1(x + foam() * 8 - 8)}" cy="${n1(y)}" r="${n1(2 + foam() * 4)}" fill="${core}" opacity="${n1(0.7 + foam() * 0.3)}"/>`; }).join("")}
      ${path(licks([[96, 98, 200, 26], [88, 78, 236, 26], [94, 58, 262, 24], [112, 42, 290, 22], [136, 30, 316, 18]]), core)}${motes(12, h, 30, [60, 200, 10, 90])}${ground(h, 168)}${caster(300, 84, 0.1, -1)}`;
  },
  wall: (h, core) => {
    const r = dice(17);
    const slab = (x: number, w: number, top: number, back = false) => { const lean = (r() - 0.5) * 12, a = top + r() * 10, b = top + r() * 14; const d = `M${x} 166L${n1(x + lean)} ${n1(a)}L${n1(x + w * 0.4 + lean)} ${n1(Math.min(a, b) - 9)}L${n1(x + w + lean)} ${n1(b)}L${x + w} 166z`; return `${path(d, back ? h.deep : h.mid, ` stroke="#0c0705" stroke-width="1.600" stroke-linejoin="round"`)}${back ? "" : `${path(`M${n1(x + w * 0.4 + lean)} ${n1(Math.min(a, b) - 9)}L${n1(x + w + lean)} ${n1(b)}L${x + w} 166H${n1(x + w * 0.5)}z`, h.deep, ` opacity=".6"`)}${ink(`M${n1(x + 4 + lean * 0.8)} ${n1(a + 8)}L${n1(x + 5)} 150M${n1(x + w * 0.3)} ${n1(a + 30)}l6 14-4 12 7 16`, h.light, 1.300, ` opacity=".65"`)}`}`; };
    return `${soft(18, `<ellipse cx="196" cy="140" rx="130" ry="46" fill="${h.glow}"/>`, 0.55)}${[92, 128, 168, 206, 246, 282].map((x, i) => slab(x, 44, 50 - [0, 16, 26, 24, 12, -6][i]!, true)).join("")}${[78, 112, 150, 186, 226, 264].map((x, i) => slab(x, 42, 78 - [0, 18, 30, 28, 14, 0][i]!)).join("")}
      ${soft(1.500, ink("M82 164C130 156 260 156 304 163", core, 3), 0.8)}${soft(5, path(puffs(Array.from({ length: 14 }, (_, i) => [74 + i * 18, 162 + (i % 3) * 3] as const), 6, 13), h.light), 0.35)}${motes(3, h, 22)}${ground(h, 166)}${caster(40, 86, 0.095)}`;
  },
  dragon: (h, core, id) => {
    const t = tube([[30, 176, 15], [66, 128, 20], [122, 126, 22], [150, 84, 21], [122, 44, 18], [160, 20, 16], [214, 40, 17], [240, 76, 16]]);
    const scales = Array.from({ length: 58 }, (_, i) => { const u = (i + 1) / 60, [a, b] = t.at(u, -0.8), [c, d] = t.at(u + 0.012, 0), [e, f] = t.at(u, 0.75); return `M${n1(a)} ${n1(b)}Q${n1(c)} ${n1(d)} ${n1(e)} ${n1(f)}`; }).join("");
    const fins = path(Array.from({ length: 24 }, (_, i) => { const u = 0.03 + i * 0.039, [a, b] = t.at(u, 0.9), [c, d] = t.at(u + 0.03, 0.9), [e, f] = t.at(u - 0.012, 1.650); return `M${n1(a)} ${n1(b)}L${n1(e)} ${n1(f)} ${n1(c)} ${n1(d)}z`; }).join(""), h.light, ` opacity=".9"`);
    const head = `<g transform="translate(248 92) rotate(24)">${path("M-20-20C-34-40-52-46-66-44-50-36-40-24-34-10zM-6-24C-12-46-26-58-42-62-32-46-26-34-22-18z", h.light, ` stroke="${h.deep}" stroke-width="1.300"`)}${path("M-34-12C-22-28 0-28 16-18L44-14C56-10 60 0 54 6L36 4 26 12 6 10-6 22 10 26 30 24 40 28C34 40 12 44-8 38-26 34-38 16-34-12z", `url(#${id}-d)`, ` stroke="${h.deep}" stroke-width="1.600" stroke-linejoin="round"`)}${path("M52 6L48 15 43 5zM40 5L36 14 31 7zM36 26L33 17 28 25zM22 25L19 16 14 26z", "#fff6e6")}${path("M4-12L20-8 6-3z", core)}<circle cx="11" cy="-7.500" r="1.700" fill="#100404"/>${ink("M50-8C66-14 78-8 88-22M46 2C62 10 72 22 86 20", h.light, 1.800)}${path("M-30 8L-52 2-36 16-54 22-30 26-40 40-18 34z", h.light)}</g>`;
    return `<defs>${linear(`${id}-d`, `x1="0" y1="0" x2="1" y2="1"`, `0 ${h.light}`, `.5 ${h.mid}`, `1 ${h.deep}`)}</defs>${soft(13, path(t.d, h.glow), 0.75)}${fins}${path(t.d, `url(#${id}-d)`, ` stroke="${h.deep}" stroke-width="1.500"`)}${ink(scales, h.deep, 1.200, ` opacity=".7"`)}${head}${soft(4, `<circle cx="306" cy="132" r="13" fill="${core}"/>`, 0.8)}${motes(22, h, 34)}${ground(h, 168)}${caster(196, 88, 0.095)}`;
  },
  blades: (h, core) => {
    const cut = (x: number, y: number, k: number, a: number, o = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})" opacity="${o}">${soft(5, path("M-6-60C34-34 34 34-6 60 16 26 16-26-6-60z", h.glow))}${path("M-6-60C34-34 34 34-6 60 16 26 16-26-6-60z", h.mid)}${path("M-6-60C32-34 32 34-6 60 22 28 22-28-6-60z", core)}</g>`;
    return `${soft(20, `<ellipse cx="200" cy="84" rx="120" ry="52" fill="${h.deep}"/>`, 0.8)}${ink("M62 60C110 52 150 52 190 56M58 92C120 88 170 90 214 92M64 120C118 124 160 120 200 118M90 38C130 34 160 36 186 40", h.light, 1.200, ` opacity=".5"`)}${cut(120, 92, 0.6, -14, 0.75)}${cut(168, 62, 0.72, 12, 0.85)}${cut(188, 116, 0.68, -24, 0.9)}${cut(234, 84, 1.050, 4)}${cut(292, 52, 0.62, 20)}${cut(296, 122, 0.6, -18)}${motes(14, h, 30)}${ground(h)}${caster(36, 78)}`;
  },
  spikes: (h, core, id) => {
    const r = dice(41);
    const spear = (x: number, tall: number, lean: number, w: number, back: boolean) => { const tx = x + lean, ty = 166 - tall; return `${path(`M${n1(x - w)} 168L${n1(tx)} ${n1(ty)}L${n1(x + w)} 168z`, back ? h.deep : `url(#${id}-s)`, ` stroke="${back ? "#0c0705" : h.deep}" stroke-width="1.300" stroke-linejoin="round"`)}${back ? "" : `${path(`M${n1(tx)} ${n1(ty)}L${n1(x + w)} 168H${n1(x + w * 0.1)}z`, h.deep, ` opacity=".5"`)}${ink(`M${n1(x - w * 0.55)} 160L${n1(tx - 1)} ${n1(ty + 12)}`, core, 1.200, ` opacity=".85"`)}`}`; };
    const row = (count: number, tall: number, back: boolean) => Array.from({ length: count }, (_, i) => { const t = i / (count - 1), mid = 1 - Math.abs(t - 0.55) * 1.500; return spear(94 + t * 216 + r() * 8, (0.5 + r() * 0.5) * tall * (0.45 + mid * 0.7), (t - 0.5) * 96 + r() * 12, 8 + r() * 8, back); }).join("");
    return `<defs>${linear(`${id}-s`, `x1="0" y1="0" x2="0" y2="1"`, `0 ${core}`, `.4 ${h.light}`, `1 ${h.mid}`)}</defs>${soft(18, `<ellipse cx="206" cy="130" rx="116" ry="56" fill="${h.glow}"/>`, 0.6)}${row(12, 150, true)}${row(11, 138, false)}${row(8, 72, false)}${soft(4, path(puffs(Array.from({ length: 12 }, (_, i) => [92 + i * 20, 164] as const), 4, 10), h.light), 0.4)}${motes(6, h, 26)}${ground(h, 166)}${caster(40, 86, 0.095)}`;
  },
  storm: (h, core) => {
    const r = dice(27), at = (y: number) => 10 + ((166 - y) / 150) ** 2.100 * 96, bow = (y: number) => 206 + Math.sin((166 - y) / 34) * 13;
    const bands = Array.from({ length: 21 }, (_, i) => { const y = 162 - i * 7.200, w = at(y) * (0.95 + r() * 0.25), x = bow(y); return path(`M${n1(x - w)} ${n1(y)}C${n1(x - w * 0.6)} ${n1(y + 9)} ${n1(x + w * 0.5)} ${n1(y + 10)} ${n1(x + w)} ${n1(y - 2)}C${n1(x + w * 0.4)} ${n1(y + 5)} ${n1(x - w * 0.5)} ${n1(y + 4)} ${n1(x - w)} ${n1(y)}z`, [h.mid, h.light, h.deep][i % 3]!, ` opacity="${n1(0.7 + r() * 0.3)}"`); }).join("");
    const edge = (side: number) => Array.from({ length: 16 }, (_, i) => { const y = 14 + i * 10.100; return `${n1(bow(y) + side * at(y))} ${n1(y)}`; });
    const cone = `M${edge(-1).join("L")}L${edge(1).reverse().join("L")}z`;
    return `${soft(18, path(cone, h.glow), 0.6)}${path(cone, h.deep, ` opacity=".75"`)}${bands}${Array.from({ length: 22 }, () => { const y = 20 + r() * 130, side = r() > 0.5 ? 1 : -1, x = bow(y) + side * (at(y) + 4 + r() * 26), s = 2 + r() * 4; return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r() * 180)})">${path(`M${n1(-s)} ${n1(-s)}L${n1(s * 1.400)} ${n1(-s * 0.5)} ${n1(s * 0.4)} ${n1(s)}z`, r() > 0.5 ? h.light : h.mid)}</g>`; }).join("")}${soft(4, path(puffs(Array.from({ length: 9 }, (_, i) => [166 + i * 10, 162] as const), 2, 13), h.light), 0.5)}${ground(h, 166)}${caster(46, 86, 0.095)}`;
  },
  bolt: (h, core) => {
    const r = dice(63);
    const fork = (x: number, y: number, a: number, l: number, w: number): string => { let d = `M${n1(x)} ${n1(y)}`, more = ""; const steps = Math.max(3, Math.round(l / 17)); for (let i = 0; i < steps; i++) { const t = a + (r() - 0.5) * 1.250; x += Math.cos(t) * (l / steps); y += Math.sin(t) * (l / steps); d += `L${n1(x)} ${n1(y)}`; if (w > 1.300 && i && r() > 0.4) more += fork(x, y, a + (r() > 0.5 ? 0.75 : -0.75), l * 0.36, w * 0.5); } return `${ink(d, w > 2 ? core : h.light, w)}${more}`; };
    const net = [fork(196, 6, 1.500, 156, 4), fork(238, 4, 1.300, 160, 3), fork(154, 4, 1.900, 130, 2.600)].join("");
    return `${soft(16, `<ellipse cx="206" cy="20" rx="116" ry="26" fill="${h.deep}"/>`)}${path(puffs(Array.from({ length: 15 }, (_, i) => [92 + i * 16, 9 + (i % 3) * 5] as const), 12, 17), "#15101a")}${soft(9, net, 0.95)}${net}${soft(7, `<ellipse cx="208" cy="164" rx="96" ry="10" fill="${h.light}"/>`, 0.8)}${ink("M120 164l12-7 10 6 16-9 14 9 20-8 18 8 22-9 14 8 20-5", core, 1.500, ` opacity=".9"`)}${motes(7, h, 28)}${ground(h, 166)}${caster(46, 86, 0.095)}`;
  },
  roots: (h, core, id) => {
    const arm = (knots: Array<[number, number, number]>, i: number) => { const t = tube(knots), lines = [-0.45, 0, 0.45].map((k) => `M${Array.from({ length: 12 }, (_, j) => t.at(0.04 + j * 0.08, k).map(n1).join(" ")).join("L")}`).join(""); return `${path(t.d, `url(#${id}-r)`, ` stroke="#120a06" stroke-width="1.600"`)}${ink(lines, i % 2 ? h.deep : "#120a06", 1, ` opacity=".65"`)}`; };
    const leaf = dice(77), leaves = ([[92, 30], [148, 12], [208, 26], [262, 14], [304, 48], [122, 58], [318, 88], [236, 60], [172, 46]] as const).flatMap(([x, y]) => Array.from({ length: 6 }, () => `<g transform="translate(${n1(x + (leaf() - 0.5) * 38)} ${n1(y + (leaf() - 0.5) * 30)}) rotate(${n1(leaf() * 360)})">${path("M0-9C6-5 6 4 0 9-6 4-6-5 0-9z", leaf() > 0.4 ? core : h.light, ` stroke="${h.deep}" stroke-width=".7"`)}</g>`)).join("");
    return `<defs>${linear(`${id}-r`, `x1="0" y1="0" x2="1" y2="1"`, `0 ${h.light}`, `.5 ${h.mid}`, `1 ${h.deep}`)}</defs>${soft(18, `<ellipse cx="204" cy="110" rx="120" ry="66" fill="${h.glow}"/>`, 0.42)}
      ${[[[196, 178, 17], [160, 130, 14], [104, 108, 10], [94, 60, 6], [92, 30, 2]], [[214, 178, 17], [262, 138, 13], [306, 118, 9], [312, 84, 6], [304, 50, 2]], [[190, 178, 15], [196, 120, 13], [150, 78, 9], [140, 40, 5], [148, 12, 2]], [[220, 178, 16], [222, 124, 13], [262, 84, 9], [252, 44, 5], [262, 14, 2]], [[204, 180, 21], [208, 128, 16], [190, 84, 11], [214, 50, 7], [208, 22, 2]]].map((k, i) => arm(k as Array<[number, number, number]>, i)).join("")}${leaves}${motes(18, h, 18)}${ground(h, 168)}${caster(44, 88, 0.095)}`;
  },
  mist: (h, core) => {
    const bank = (y: number, seed: number, size: number, c: string, o: number, blur: number) => soft(blur, path(puffs(Array.from({ length: 13 }, (_, i) => [i * 29 - 4, y + ((i * 7) % 5) * 5] as const), seed, size), c), o);
    return `${soft(22, `<ellipse cx="190" cy="96" rx="150" ry="60" fill="${h.mid}"/>`, 0.6)}<circle cx="252" cy="44" r="21" fill="${core}" opacity=".85"/>${soft(8, `<circle cx="252" cy="44" r="27" fill="${h.light}"/>`, 0.5)}${bank(76, 3, 30, h.deep, 0.9, 8)}${caster(120, 62, 0.115)}${caster(206, 76, 0.095)}${caster(74, 84, 0.09)}${bank(112, 7, 27, h.mid, 0.72, 9)}${bank(142, 11, 26, h.light, 0.6, 9)}${bank(170, 15, 24, core, 0.42, 9)}${ink("M20 92C60 82 90 98 130 90S210 82 250 92 310 90 330 84M10 128C60 120 110 134 160 126S270 122 330 130", h.light, 1.300, ` opacity=".45"`)}${motes(9, h, 18)}`;
  },
  swarm: (h, core) => {
    const r = dice(52);
    return `${soft(20, path("M60 80C120 30 230 20 320 40 340 90 300 140 220 150 150 152 90 120 60 80z", h.deep))}${soft(12, path("M80 84C130 50 220 40 300 60 310 100 260 128 200 130 150 130 110 112 80 84z", h.glow), 0.4)}${Array.from({ length: 92 }, () => { const t = r() ** 0.7, a = (r() - 0.5) * 2, x = 60 + t * 262, y = 84 + a * (12 + t * 58) - t * 10, s = 0.45 + r() * 0.8; return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(84 + a * 26 + (r() - 0.5) * 30)}) scale(${s.toFixed(2)})">${path("M0-15C3-8 4-2 3 6L0 13-3 6C-4-2-3-8 0-15z", [h.light, h.mid, core][Math.floor(r() * 3)]!, ` stroke="${h.deep}" stroke-width=".8"`)}</g>`; }).join("")}${motes(2, h, 22)}${ground(h)}${caster(36, 78)}`;
  },
  seal: (h, core) => {
    const glyphs = [..."封印結界縛鎖解滅霊力陰陽"];
    return `${soft(16, `<circle cx="170" cy="90" r="86" fill="${h.glow}"/>`, 0.5)}<g transform="translate(170 90) scale(1 .98)">${[84, 80, 58, 30].map((r, i) => `<circle r="${r}" fill="none" stroke="${i === 1 ? h.light : h.mid}" stroke-width="${i === 1 ? 1 : 2.200}"/>`).join("")}${glyphs.map((g, i) => `<text transform="rotate(${i * 30}) translate(0 -63)" text-anchor="middle" font-size="16" font-weight="700" fill="${core}">${g}</text>`).join("")}
      ${ring(8, path("M0-57L4.500-34 0-30-4.500-34z", h.light))}${ring(8, ink("M-9-48Q-4-42-8-34M9-48Q4-42 8-34", h.mid, 1.500), 22.500)}${ring(3, path("M0-29L6-9-6-9z", h.mid), 60)}${ink("M0-28L24.250 14-24.250 14zM0 28L24.250-14-24.250-14z", h.light, 1.500)}<circle r="8" fill="${core}"/>${ring(24, ink("M0-90L0-96", h.light, 1.800))}</g>${ink("M8 92C40 84 58 98 82 90M332 92C300 84 282 98 258 90M30 40C54 44 70 40 92 48M310 40C286 44 270 40 248 48M30 142C54 138 70 142 92 134M310 142C286 138 270 142 248 134", h.mid, 2.400, ` opacity=".85"`)}${motes(19, h, 22)}`;
  },
  strike: (h, core) => {
    const r = dice(88);
    return `${soft(18, `<circle cx="222" cy="86" r="70" fill="${h.glow}"/>`, 0.65)}<g transform="translate(222 86)">${ring(22, path("M-3.500-20L0-104 3.500-20z", h.mid))}${ring(13, path("M-4-16L0-76 4-16z", h.light), 9)}${[66, 48].map((x, i) => `<circle r="${x}" fill="none" stroke="${i ? core : h.light}" stroke-width="${i ? 3 : 2}" stroke-dasharray="${i ? "46 16" : "70 22"}" opacity=".85"/>`).join("")}<circle r="24" fill="${core}"/>${soft(5, `<circle r="31" fill="${core}"/>`, 0.8)}</g>${Array.from({ length: 24 }, () => { const a = r() * 6.280, d = 60 + r() * 52, s = 2 + r() * 5; return `<g transform="translate(${n1(222 + Math.cos(a) * d)} ${n1(86 + Math.sin(a) * d * 0.75)}) rotate(${n1(r() * 180)})">${path(`M${n1(-s)} ${n1(-s * 0.7)}L${n1(s)} ${n1(-s * 0.4)} ${n1(s * 0.3)} ${n1(s)}z`, r() > 0.5 ? "#1a0f0a" : h.deep, ` stroke="${h.light}" stroke-width=".5"`)}</g>`; }).join("")}${ink("M66 84C110 76 150 80 188 84M60 98C110 98 150 96 184 94", h.light, 2, ` opacity=".7"`)}${ground(h)}${caster(56, 78)}`;
  },
};
/** A technique's picture. `id` keeps two on one page apart. */
export function sceneArt(look: Required<Pick<TechLook, "form" | "hue">> & TechLook, id: string): string {
  const h = tones(look.hue), core = look.core ?? "#fff6e2";
  return `<svg viewBox="0 0 340 180" class="nlw-art nlw-scene" style="--glow:${h.glow}" aria-hidden="true"><defs>${radial(`${id}-bg`, `cx=".58" cy=".5" r=".75"`, `0 ${h.deep}`, "1 #0a0605")}${radial(`${id}-v`, `cx=".5" cy=".5" r=".72"`, ".55 #000 0", "1 #000 .6")}</defs><rect width="340" height="180" fill="#0a0605"/><rect width="340" height="180" fill="url(#${id}-bg)" opacity=".55"/>${SCENE[look.form](h, core, id)}<rect width="340" height="180" fill="url(#${id}-v)"/></svg>`;
}

/* ---------- chakra modes ---------- */

const MODE_BY_WORD: Array<[RegExp, Aura, string]> = [
  [/lightning|raiton|thunder|storm/i, "bolts", "#58b4f5"], [/susano/i, "giant", "#7a4fd0"], [/butterfly|wing|angel|feather/i, "wings", "#5fb0f0"], [/hundred|rebirth|byakug|mark|seal|curse/i, "marks", "#8a5fd0"], [/petal|blossom|flower|sakura/i, "petals", "#e58ab5"],
  [/lava|fire|flame|scorch|blaze/i, "flame", "#e8561c"], [/water|mist|ice|snow|shadow|smoke|steam/i, "mist", "#4f9fd8"], [/wind|gale/i, "petals", "#7fd0b8"],
];
export function modeOf(name: string): Required<Pick<ModeLook, "aura" | "hue">> {
  const hit = MODE_BY_WORD.find(([re]) => re.test(name));
  return { aura: hit?.[1] ?? "flame", hue: hit?.[2] ?? "#4f8fd8" };
}
/** Round the figure, whose sheet runs from 0 at the crown to 836 at the feet. [behind it, in front of it] */
const AURA: Record<Aura, (h: Hue, core: string) => [string, string]> = {
  flame: (h, core) => { const r = dice(5), spots = (w: number, k: number) => Array.from({ length: 34 }, (_, i) => { const y = 800 - (i / 33) * 760, side = i % 2 ? 1 : -1; return [side * ((y > 480 ? 80 : y > 190 ? 128 : 54) + r() * w), y, side * (6 + r() * 20), (130 + r() * 110) * k] as const; }); return [`${soft(20, `<g fill="${h.glow}" stroke="${h.glow}" stroke-width="130">${SHAPE}</g>`, 0.75)}${path(licks(spots(66, 1.250)), h.mid)}${path(licks(spots(34, 0.9)), h.light)}${path(licks(spots(12, 0.6)), core)}`, ""]; },
  bolts: (h, core) => { const r = dice(6), one = () => { const y = 60 + r() * 700, side = r() > 0.5 ? 1 : -1; let x = side * (70 + r() * 70), v = y, d = `M${n1(x)} ${n1(y)}`; for (let i = 0; i < 6; i++) { x += side * (r() * 52 - 8); v += (r() - 0.62) * 74; d += `L${n1(x)} ${n1(v)}`; } return d; }; const all = Array.from({ length: 26 }, one).join(""), front = Array.from({ length: 9 }, one).join(""); return [`${soft(22, `<g fill="${h.glow}" stroke="${h.glow}" stroke-width="110">${SHAPE}</g>`, 0.8)}${soft(8, ink(all, h.light, 13))}${ink(all, core, 5)}`, `${soft(5, ink(front, h.light, 9), 0.9)}${ink(front, core, 3.500)}`]; },
  mist: (h, core) => { const spots = (w: number, c: number): Array<readonly [number, number]> => { const r = dice(c); return Array.from({ length: 40 }, (_, i) => [(r() - 0.5) * w, 830 - (i / 40) * 860] as const); }; return [`${soft(26, mirror(path(puffs(spots(430, 3), 4, 100), h.mid)), 0.85)}${soft(20, mirror(path(puffs(spots(330, 8), 9, 70), h.light)), 0.55)}`, soft(18, path(puffs(spots(380, 12).filter(([, y]) => y > 470), 5, 60), core), 0.4)]; },
  wings: (h, core) => [`${soft(22, `<g fill="${h.glow}">${mirror(path("M20 250C120 40 330-60 460 20 470 200 390 330 240 360 380 380 420 520 350 660 230 640 90 500 20 330z", h.glow))}</g>`, 0.7)}${mirror(`${path("M20 250C120 40 330-60 460 20 470 200 390 330 240 360 150 350 70 320 20 290z", h.mid, ` stroke="${core}" stroke-width="7"`)}${path("M20 300C120 350 220 370 270 380 380 400 420 520 350 660 230 640 90 500 20 330z", h.mid, ` stroke="${core}" stroke-width="7"`)}${path("M60 260C160 100 320 10 420 60 410 190 330 280 220 310z", h.light, ` opacity=".7"`)}${path("M70 340C160 380 250 410 320 450 350 520 340 580 322 620 220 580 120 470 70 340z", h.light, ` opacity=".6"`)}${ink("M40 268C160 180 300 90 440 40M50 280C180 230 320 170 440 130M60 300C180 300 300 270 380 260M60 330C180 390 300 460 380 540M54 340C150 430 260 540 340 640", core, 5, ` opacity=".8"`)}`)}`, ""],
  giant: (h, core) => [`<g transform="translate(0 -210) scale(1.880 1.450)" opacity=".9">${soft(12, `<g fill="${h.glow}" stroke="${h.glow}" stroke-width="40">${SHAPE}</g>`, 0.7)}<g fill="${h.mid}" fill-opacity=".45" stroke="${h.light}" stroke-width="7" stroke-linejoin="round">${SHAPE}</g></g>
    ${mirror(`${path("M0-206C60-206 96-170 100-96L148-190 132-60 74-20 0-6z", h.mid, ` fill-opacity=".85" stroke="${h.light}" stroke-width="6" stroke-linejoin="round"`)}${path("M16-112L74-134 60-92 18-90z", core)}${path("M100 60C190 40 270 90 262 190L170 230 120 140z", h.deep, ` stroke="${h.light}" stroke-width="7"`)}${ink("M8 210C110 190 170 230 168 290M8 270C110 250 160 290 158 350M8 330C100 312 150 350 146 410M8 390C90 376 130 410 126 460", h.light, 15)}${ink("M8 210C110 190 170 230 168 290M8 270C110 250 160 290 158 350M8 330C100 312 150 350 146 410M8 390C90 376 130 410 126 460", core, 4)}`)}${path("M-12 200H12V480H-12z", h.light)}`, `<g opacity=".28">${path("M-250 190C-160 120 160 120 250 190 260 420 200 640 150 836H-150C-200 640-260 420-250 190z", h.mid)}</g>`],
  petals: (h, core) => { const r = dice(15), some = (n: number, out: number) => Array.from({ length: n }, (_, i) => { const t = i / n, a = t * 25, w = (100 + Math.sin(t * 9) * 60 + r() * 80) * out; return `<g transform="translate(${n1(Math.cos(a) * w * 1.500)} ${n1(820 - t * 860 + r() * 40)}) rotate(${n1(r() * 360)}) scale(${n1(1.200 + r() * 1.500)})">${path("M0-17C11-10 10 6 0 16-10 6-11-10 0-17z", [h.light, h.mid, core][Math.floor(r() * 3)]!)}</g>`; }).join(""); return [`${soft(22, `<g fill="${h.glow}" stroke="${h.glow}" stroke-width="90">${SHAPE}</g>`, 0.6)}${ink("M-190 770C-40 850 170 800 230 700M210 560C80 640-150 610-240 500M-230 360C-90 450 130 420 236 310M190 160C70 240-120 220-190 120", h.light, 9, ` opacity=".5"`)}${some(72, 1)}`, some(16, 0.8)]; },
  marks: (h, core) => [`${soft(20, `<g fill="${h.glow}" stroke="${h.glow}" stroke-width="80">${SHAPE}</g>`, 0.8)}`, `${soft(3, mirror(ink("M0 58L0 24M8 58C26 60 40 80 38 104M10 176C40 190 74 194 96 232 108 300 116 350 124 420M30 200C44 260 26 320 40 392M18 440C40 520 34 600 40 700M56 470C74 560 60 660 66 790M126 440L132 490", h.light, 14)), 0.9)}${mirror(ink("M0 58L0 24M8 58C26 60 40 80 38 104M10 176C40 190 74 194 96 232 108 300 116 350 124 420M30 200C44 260 26 320 40 392M18 440C40 520 34 600 40 700M56 470C74 560 60 660 66 790M126 440L132 490", h.deep, 8))}<path d="M0 32L9 46 0 60-9 46z" fill="${core}" stroke="${h.deep}" stroke-width="3"/>`],
};
export function modeArt(look: Required<Pick<ModeLook, "aura" | "hue">> & ModeLook, band: Band | null, id: string): string {
  const h = tones(look.hue), core = look.core ?? "#fff6e2", [behind, front] = AURA[look.aura](h, core), skin = look.body ?? "#d8c596", line = look.body ? toned(look.body).deep : "#4d2f16", big = look.aura === "giant" || look.aura === "wings";
  return `<svg viewBox="0 0 340 300" class="nlw-art nlw-mode" style="--glow:${h.glow}" aria-hidden="true"><defs>${radial(`${id}-bg`, `cx=".5" cy=".5" r=".7"`, `0 ${h.deep}`, "1 #080504")}${linear(`${id}-f`, `x1="0" y1="0" x2="0" y2="1"`, ".84 #050303 0", "1 #050303 .6")}</defs><rect width="340" height="300" fill="#080504"/><rect width="340" height="300" fill="url(#${id}-bg)" opacity=".7"/>${motes(33, h, 40, [8, 332, 8, 280])}
    <g transform="translate(170 ${big ? 92 : 30}) scale(${big ? 0.235 : 0.31})">${behind}${figure({ fill: skin, line, glow: h.mid, w: 15, strength: 0.6 })}${folds("#6b4d22", 0.5)}${headband("#dfe3e6", "#4b5358", band)}${front}</g><rect width="340" height="300" fill="url(#${id}-f)"/></svg>`;
}
