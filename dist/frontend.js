// src/frontend/styles.ts
var STYLES = `
.nlw{--gold:#c9a24b;--gold-hi:#f0cf72;--ink:#1c140d;--ink-2:#64441d;--red:#9e231c;--jade:#1f7361;--blue:#0f6a96;--paper:#fbf4df;--rule:rgba(110,74,28,.38);
  position:relative;display:flex;flex-direction:column;height:100%;min-height:0;box-sizing:border-box;overflow:hidden;border:2px solid #4f3418;border-radius:8px;
  background:#120d08;box-shadow:inset 0 0 0 1px var(--gold);color:var(--ink);font:13px/1.45 Georgia,'Palatino Linotype',serif}
.nlw *{box-sizing:border-box}
.nlw ul{list-style:none;margin:0;padding:0}
.nlw button{font-family:inherit}
.nlw button:focus-visible,.nlw input:focus-visible,.nlw select:focus-visible,.nlw textarea:focus-visible,.nlw summary:focus-visible{outline:2px solid #d95328;outline-offset:1px}
.nlw-gap{flex:1}

/* fight HUD */
.nlw-hud{position:relative;flex:none;display:grid;grid-template-columns:58px minmax(0,1fr);gap:0 8px;padding:9px 10px 8px;cursor:move;color:#faf1d6;
  background:radial-gradient(120% 160% at 0 0,rgba(217,83,40,.5),transparent 46%),linear-gradient(180deg,#2a1710,#0c0907);border-bottom:2px solid var(--gold)}
.nlw-crest{position:relative;z-index:1;align-self:center;width:62px;height:62px;border-radius:50%;padding:4px;background:conic-gradient(from 210deg,#8a6414,#fff2b2,#c9a24b,#784a18,#f0cf72,#8a6414);box-shadow:0 0 12px rgba(232,106,23,.55)}
.nlw-crest svg{display:block;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ffb15c,#d95328 45%,#781a0e)}
.nlw-crest path{fill:none;stroke:#2a0b05;stroke-width:7;stroke-linecap:round}
.nlw-hud__top{display:flex;align-items:center;gap:6px;min-width:0}
.nlw-hud__name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px;font-weight:700;color:#f7cf60;text-shadow:0 1px 0 #000,0 0 8px rgba(235,134,33,.55)}
.nlw-day{flex:none;padding:0 8px;border:1px solid var(--gold);border-radius:99px;background:linear-gradient(180deg,#3d1a10,#220e08);color:var(--gold-hi);font-size:11px;font-weight:700;white-space:nowrap}
.nlw-hud .nlw-icon{flex:none;width:24px;height:24px;padding:0;border:1px solid #8a7846;border-radius:4px;background:#160f09;color:var(--gold-hi);font-size:13px;line-height:1;cursor:pointer}
.nlw-hud .nlw-icon:hover{border-color:var(--gold-hi);background:#3d1a10}
.nlw-g{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;margin-top:4px}
.nlw-g__t{position:relative;height:16px;margin-left:-16px;padding:2px;background:linear-gradient(180deg,#f0cf72,#8a6414);clip-path:polygon(0 0,100% 0,calc(100% - 11px) 100%,0 100%)}
.nlw-g__t>span{display:block;height:100%;background:#0a0d10;clip-path:polygon(0 0,100% 0,calc(100% - 9px) 100%,0 100%)}
.nlw-g__t i{display:block;height:100%;min-width:0;clip-path:polygon(0 0,100% 0,calc(100% - 8px) 100%,0 100%)}
.nlw-g--hp i{background:linear-gradient(180deg,rgba(255,255,255,.5),transparent 45%,rgba(0,0,0,.28)),linear-gradient(90deg,#e0862d,#f2c230 45%,#4fbf5f)}
.nlw-g--hp.half i{background:linear-gradient(180deg,rgba(255,255,255,.45),transparent 45%,rgba(0,0,0,.28)),linear-gradient(90deg,#c83228,#f0a030)}
.nlw-g--hp.low i{background:linear-gradient(180deg,rgba(255,255,255,.35),transparent 45%,rgba(0,0,0,.28)),#c21f1f}
.nlw-g--ck .nlw-g__t{height:13px;margin-right:14px}
.nlw-g--ck i{background:linear-gradient(180deg,#e4feff,#4ae0ff 38%,#148ec9)}
.nlw-g--pool .nlw-g__t{height:10px;margin-right:28px}
.nlw-g--pool i{background:linear-gradient(180deg,#fff2b2,#f0c659 40%,#b8761c)}
.nlw-g__n{font-size:11.5px;font-variant-numeric:tabular-nums;color:#e9d9ae;white-space:nowrap}.nlw-g__n b{font-size:14px;color:#fff8e6}
.nlw-g__n em{font-style:normal;font-weight:700}.nlw-g__n .up{color:#8fe39a}.nlw-g__n .down{color:#ff9a8a}
.nlw-g.low .nlw-g__n b{color:#ff9a8a}
.nlw-g.low .nlw-g__t{animation:nlw-low 1.1s ease-in-out infinite alternate}
@keyframes nlw-low{to{filter:brightness(1.6)}}

/* minimized */
.nlw-pill{display:flex;align-items:center;gap:9px;width:100%;height:100%;padding:0 12px 0 5px;border:0;background:linear-gradient(180deg,#2a1710,#0c0907);color:#f7cf60;font-size:13px;font-weight:700;text-align:left;cursor:pointer}
.nlw-pill .nlw-crest{flex:none;width:28px;height:28px;padding:2px}
.nlw-pill span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* tabs */
.nlw-tabs{flex:none;display:flex;gap:3px;padding:6px 8px 0;background:linear-gradient(180deg,#1f160f,#2d1d11)}
.nlw-tabs button{flex:1;min-width:0;padding:4px 1px 5px;border:1px solid #6d5226;border-bottom:0;border-radius:6px 6px 0 0;background:#160f09;color:#d6b25e;font-size:11.5px;font-weight:700;cursor:pointer}
.nlw-tabs button span{display:block;font-size:17px;line-height:1.15;color:#a98540}
.nlw-tabs button:hover{background:#3d1a10}
.nlw-tabs button[aria-selected=true]{border-color:var(--gold);background:#efe2bf;color:var(--red)}
.nlw-tabs button[aria-selected=true] span{color:var(--red)}

/* page */
.nlw-scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:10px 12px 18px;scrollbar-width:thin;scrollbar-color:#9e7a38 transparent;
  background:linear-gradient(180deg,#efe2bf,#e2cfa0 52%,#eadbb4);box-shadow:inset 0 0 26px rgba(96,65,24,.34)}
.nlw-foot{flex:none;display:flex;align-items:center;gap:6px;min-height:30px;padding:3px 8px;border-top:2px solid var(--gold);background:linear-gradient(90deg,#1e140c,#0b0806 50%,#1e140c);color:#d6b25e;font-size:11.5px}
.nlw-foot .nlw-btn{border-color:#6d5226;background:#160f09;color:var(--gold-hi)}
.nlw-h{display:flex;align-items:center;gap:8px;margin:16px 0 7px;padding-bottom:3px;border-bottom:2px solid var(--red);color:var(--red);font-size:15px;font-weight:700;line-height:1.3}
.nlw-scroll [role=tabpanel]>.nlw-h:first-child{margin-top:0}
.nlw-dim{color:var(--ink-2)}.nlw-bad{margin:0;color:var(--red);font-weight:700}.nlw-warn{color:#8a4a08;font-weight:700}.nlw-good{color:var(--jade);font-weight:700}
.nlw-empty{margin:0;padding:8px 0;color:var(--ink-2);font-style:italic}
.nlw-note{margin:0 0 10px;padding:6px 10px;border:1px solid #9e7a38;border-left:4px solid var(--red);background:var(--paper)}
.nlw-btn{min-height:26px;padding:2px 10px;border:1px solid #9e7a38;border-radius:4px;background:var(--paper);color:#5b3612;font-size:12px;font-weight:700;white-space:nowrap;cursor:pointer}
.nlw-btn:hover:not(:disabled){border-color:var(--red);color:var(--red)}
.nlw-foot .nlw-btn:hover:not(:disabled){border-color:var(--gold-hi);color:#fff8e6}
.nlw-btn:disabled{opacity:.4;cursor:default}
.nlw-btn--main{border-color:#5c100c;background:linear-gradient(180deg,#b93227,#8c1d16);color:#fff6e8}
.nlw-btn--main:hover:not(:disabled){background:#c83228;color:#fff}
.nlw-btn--bad{border-color:transparent;background:none}
.nlw-btn--sq{width:26px;padding:0}

/* conditions: ink seals */
.nlw-conds{display:grid;gap:6px}
.nlw .nlw-cond{--f:#6b5a1c;display:grid;grid-template-columns:44px minmax(0,1fr);gap:0 10px;align-items:center;min-height:52px;padding:4px 8px 4px 4px;border:1px solid var(--rule);border-radius:4px;background:linear-gradient(90deg,color-mix(in srgb,var(--f) 20%,var(--paper)),var(--paper) 62%)}
.nlw-seal{display:grid;place-items:center;width:44px;height:44px;border-radius:4px;background:var(--paper);box-shadow:inset 0 0 0 2px var(--f);color:var(--f);font-size:23px;font-weight:700;line-height:1}
.nlw .grave .nlw-seal{background:var(--f);box-shadow:inset 0 0 0 2px var(--f),inset 0 0 0 3.5px rgba(255,246,232,.85);color:#fff6e8}
.nlw-cond b{font-size:14.5px;color:color-mix(in srgb,var(--f) 72%,#000)}
.nlw-small{font-size:12.5px;line-height:1.35}
.nlw .k-hp{--f:#9e231c}.nlw .k-chakra{--f:#12658f}.nlw .k-status{--f:#4f7a1f}.nlw .k-seal,.nlw .k-sight{--f:#6d3a8c}.nlw .k-pill{--f:#a3560d}

/* fight and recovery */
.nlw-fight{margin-bottom:14px;padding:0 10px 8px;border:1.5px solid var(--gold);border-radius:4px;background:linear-gradient(180deg,#4d1b12,#260d09);color:#faf1d6}
.nlw-fight h3{display:flex;align-items:center;gap:8px;margin:0 -10px 6px;padding:5px 10px;border-bottom:1px solid var(--gold);color:#f7cf60;font-size:15px}
.nlw-fight h3 span{color:#ff9a6a;font-size:19px;line-height:1}.nlw-fight h3 em{margin-left:auto;font-size:12.5px;font-style:normal}
.nlw-fight li{padding:5px 0 7px;border-bottom:1px solid rgba(201,162,75,.35)}
.nlw-fight__b{display:grid;grid-template-columns:52px minmax(0,1fr) 78px;gap:8px;align-items:center;font-size:12.5px}
.nlw-fight .nlw-track{border-color:#8a7846;background:#0a0d10}.nlw-fight .hp i{background:linear-gradient(90deg,#c83228,#f0a030)}.nlw-fight .ck i{background:linear-gradient(180deg,#e4feff,#4ae0ff 38%,#148ec9)}
.nlw-fight .nlw-k{color:var(--gold-hi)}.nlw-fight .nlw-chips{margin:4px 0}
.nlw-lead{margin:0 0 6px}
.nlw-rest{width:100%;border-collapse:collapse;background:var(--paper)}.nlw-rest th,.nlw-rest td{padding:4px 10px;border:1px solid var(--rule);text-align:right;font-variant-numeric:tabular-nums}
.nlw-rest th{color:var(--red)}.nlw-rest tbody th{color:var(--ink);text-align:left}

/* body */
.nlw-body{display:flex;gap:14px;align-items:center;padding:8px 12px;border:1px solid var(--rule);border-radius:4px;background:var(--paper)}
.nlw-body svg{flex:none;width:68px}.nlw-body ul{flex:1;min-width:0;display:grid;gap:6px}
.nlw-body g{fill:#cdb888;stroke:#7a5a2a;stroke-width:1.2;stroke-linejoin:round}
.nlw-body g.raw{fill:#c21f1f;stroke:#5c100c}.nlw-body g.treated{fill:#e39a3a;stroke:#784a18}.nlw-body g.healed{fill:#6bb09a;stroke:var(--jade)}.nlw-body g.perm{fill:#5d5650;stroke:#241f1a}
.nlw-tag{display:inline-block;padding:0 6px;border:1px solid #9e7a38;border-radius:3px;background:#f3e8c8;color:#5b3612;font-size:11.5px;font-weight:700;white-space:nowrap}
.nlw-tag--raw{border-color:#5c100c;background:#9e231c;color:#fff6e8}.nlw-tag--treated{border-color:#784a18;background:#a3560d;color:#fff6e8}.nlw-tag--healed{border-color:#10463b;background:var(--jade);color:#fff6e8}
.nlw-tag--unstable,.nlw-tag--studying{border:1px dashed #b8761c;background:repeating-linear-gradient(135deg,#f3d9a4 0 4px,#e9c27a 4px 8px);color:#5e3206}
.nlw-tag--mastered{border-color:#8a6414;background:linear-gradient(180deg,#ffe88a,#d3a03a);color:#2b1804}
.nlw-track{display:block;height:11px;overflow:hidden;border:1px solid #8a6a34;border-radius:3px;background:#cdb888}
.nlw-track i{display:block;height:100%;background:linear-gradient(180deg,#5fcbb0,#1f7361)}

/* sheet */
.nlw-id{margin-bottom:4px;overflow-wrap:anywhere}.nlw-id>b{font-size:16px;line-height:1.3}
.nlw-row{display:grid;grid-template-columns:78px minmax(0,1fr);gap:8px;padding:3px 0}
.nlw-row--act{grid-template-columns:minmax(0,1fr) auto;align-items:center}
.nlw-k{color:var(--red);font-weight:700;font-size:12.5px;overflow-wrap:anywhere}.nlw-v{min-width:0;overflow-wrap:anywhere}
.nlw-wheel{display:block;width:100%;max-width:300px;margin:0 auto}
.nlw-wheel .ring{fill:none;stroke:#9e7a38;stroke-opacity:.45}.nlw-wheel .rim{fill:var(--paper);stroke:#784a18;stroke-width:2}
.nlw-wheel .spoke{stroke:#9e7a38;stroke-opacity:.45}.nlw-wheel .base{fill:rgba(158,35,28,.14);stroke:#9e231c;stroke-width:1.5;stroke-dasharray:4 3}
.nlw-wheel .now{fill:rgba(217,83,40,.5);stroke:#9e231c;stroke-width:2;stroke-linejoin:round}
.nlw-wheel text{font:700 12px Georgia,serif;fill:#1c140d}.nlw-wheel .val{font-size:14px;fill:#5b3612}.nlw-wheel .val.down{fill:#c21f1f}.nlw-wheel .roll{font-size:11.5px;fill:#1f7361}
.nlw-roll{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid var(--rule);font-variant-numeric:tabular-nums}.nlw-roll .nlw-tag{white-space:normal}
.nlw-style{display:grid;grid-template-columns:minmax(0,1fr) 92px 66px;gap:8px;align-items:center;padding:5px 0;border-bottom:1px solid var(--rule)}
.nlw-style b{overflow-wrap:anywhere}.nlw-style>span:last-child{text-align:right;color:var(--ink-2);font-weight:700}
.nlw-cells{display:flex;gap:2px}.nlw-cells i{flex:1;min-width:8px;height:10px;transform:skewX(-14deg);border:1px solid #8a6a34;background:#d9c79a}.nlw-cells i.on{background:linear-gradient(180deg,#5fcbb0,#1f7361)}

/* jutsu scrolls */
.nlw-segs{display:grid;grid-template-columns:1fr 1fr;margin-bottom:9px;border:1px solid #784a18;border-radius:4px;overflow:hidden}
.nlw-seg{min-height:32px;border:0;background:var(--paper);color:#5b3612;font-size:13.5px;font-weight:700;cursor:pointer}
.nlw-seg[aria-pressed=true]{background:linear-gradient(180deg,#3d1a10,#220e08);color:var(--gold-hi)}
.nlw-tools{display:flex;gap:6px;margin-bottom:10px}.nlw-tools input{flex:1;min-width:0}
.nlw-cards{display:grid;gap:10px}.nlw-cards+.nlw-note{margin-top:14px}
.nlw-card{position:relative;padding:9px 16px 10px;border:1px solid #9e7a38;border-width:1px 0;background:var(--paper);box-shadow:0 2px 5px rgba(96,65,24,.25)}
.nlw-card::before,.nlw-card::after{content:"";position:absolute;top:-3px;bottom:-3px;width:8px;border-radius:4px;background:linear-gradient(90deg,#4d1b12,#b93227 45%,#4d1b12);box-shadow:inset 0 3px 0 #d6b25e,inset 0 -3px 0 #d6b25e}
.nlw-card::before{left:0}.nlw-card::after{right:0}
.nlw-card[hidden]{display:none}
.nlw-card__h{display:flex;align-items:center;gap:7px;margin-bottom:6px}.nlw-card__h b{min-width:0;overflow-wrap:anywhere;font-size:14.5px;line-height:1.25}
.nlw-rank{flex:none;width:25px;height:25px;border-radius:50%;background:#5d5650;box-shadow:inset 0 0 0 1.5px rgba(255,246,232,.75);color:#fff8e8;font-size:14px;font-weight:700;line-height:25px;text-align:center}
.r-S{background:#e6c229;color:#140e08}.r-A{background:#b93f1a}.r-B{background:#7c3f9f}.r-C{background:#1f6fae}.r-D{background:#3d7a22}
.nlw-cast{display:grid;grid-template-columns:54px minmax(0,1fr);gap:10px;align-items:center}
.nlw-orb{display:grid;place-items:center;align-content:center;width:54px;height:54px;border-radius:50%;border:2px solid #cfa955;background:radial-gradient(circle at 50% 42%,#0f5f8a 0,#0c4d72 45%,#4ae0ff 88%,#e4feff);box-shadow:0 0 8px rgba(20,142,201,.55);color:#fff;font-size:18px;font-weight:700;line-height:1;text-shadow:0 1px 2px #001c2b;font-variant-numeric:tabular-nums}
.nlw-orb.no{background:radial-gradient(circle at 50% 42%,#5d5650 0,#4a443e 55%,#9c9284);box-shadow:none}
.nlw-flow{display:flex;height:12px;border:1px solid #8a6a34;border-radius:3px;overflow:hidden;background:repeating-linear-gradient(135deg,#c98a6a 0 4px,#e2b79a 4px 8px)}
.nlw-flow i{background:linear-gradient(180deg,#8eeeff,#148ec9);border-right:2px solid var(--paper)}
.nlw-cast__n{display:flex;justify-content:space-between;gap:8px;font-weight:700}.nlw-cast .nlw-dim{font-size:12px;line-height:1.35}
.nlw-state{margin-top:6px}.nlw-card .nlw-row{margin-top:2px;font-size:12.5px}
.nlw-study{display:flex;align-items:center;gap:10px;margin:6px 0}.nlw-study .nlw-cells{flex:1}
.nlw-acts{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}

/* world */
.nlw-map{display:flex;align-items:center;gap:8px;margin:4px 0 8px;padding:6px 10px;border:1px solid #cfa955;border-radius:4px;background:linear-gradient(90deg,#2d1d11,#160f09);color:#faf1d6}
.nlw-map b{display:block;font-size:14.5px}.nlw-map small{color:#d6b25e;font-size:12px}
.nlw-chips{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:5px}.nlw-chips span{padding:1px 8px;border:1px solid #9e7a38;border-radius:3px;background:var(--paper);font-weight:700}
.nlw-chips small{font-weight:400}.nlw-chips .few{border-color:#784a18;background:#a3560d;color:#fff6e8}.nlw-chips .out{border-color:#5c100c;background:var(--red);color:#fff6e8}
.nlw-checks{margin:0 0 10px;padding:5px 10px;border:1px dashed #b8761c;background:var(--paper)}.nlw-checks summary{color:#8a4a08;font-weight:700;cursor:pointer}.nlw-checks li{padding:3px 0}

.nlw-rec{padding:5px 0 6px;border-bottom:1px solid var(--rule);overflow-wrap:anywhere}.nlw-rec>span{float:right;font-size:12px}
.nlw-log li+li{margin-top:4px}
.nlw-done{margin-top:12px}

/* forms */
.nlw-form{display:grid;gap:9px;margin:2px 0 10px;padding:10px 12px;border:1.5px solid #9e7a38;border-radius:4px;background:var(--paper)}.nlw-form>b{color:var(--red);font-size:14.5px}
.nlw-card .nlw-form{padding:0;border:0}
.nlw-fields{display:grid;grid-template-columns:1fr 1fr;gap:8px}.nlw-fields label{display:grid;gap:2px;min-width:0;color:var(--ink-2);font-size:12px;font-weight:700}.nlw-fields .wide{grid-column:1/-1}
.nlw input:not([type=checkbox]),.nlw select,.nlw textarea{width:100%;min-height:30px;padding:4px 8px;border:1px solid #8a6a34;border-radius:3px;background:#fffaf0;color:var(--ink);font:13px Georgia,serif}
.nlw ::placeholder{color:#7a6240;opacity:1}
.nlw-set{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--rule)}.nlw .nlw-set select{width:auto}
.nlw input[type=checkbox]{flex:none;width:18px;height:18px;accent-color:var(--red)}
@media (prefers-reduced-motion:reduce){.nlw-g.low .nlw-g__t{animation:none}}
`;

// src/shared/types.ts
var STATS = ["Nin", "Tai", "Gen", "Int", "Str", "Spd", "Sta", "Seals"];
var RANKS = ["E", "D", "C", "B", "A", "S"];
var STAGES = ["Stored", "Studying", "Unstable", "Usable", "Mastered"];

// src/shared/conditions.ts
var WOUND_RULES = {
  Raw: "Loses 1–5 HP a scene and slows seals and speed until treated",
  Treated: "Stable at rest, limits combat",
  "Medical-Healed": "Closed by medical ninjutsu, stamina spent",
  Permanent: "No recovery in this branch"
};
var capacityOf = (tool) => /kunai/i.test(tool) ? 12 : /shuriken/i.test(tool) ? 20 : /\btags?\b/i.test(tool) ? 6 : null;

// src/shared/records.ts
var clean = (s) => s.replace(/\s+/g, " ").trim();
var splitLedger = (text) => text.split(/[ \t]+·[ \t]+/).map(clean).filter(Boolean);
var BODY_BANDS = ["down", "failing", "bloodied", "hurt", "scratched", "unhurt"];
var CHAKRA_BANDS = ["near empty", "strained", "winded", "fresh"];

// src/frontend/view.ts
var TABS = ["status", "sheet", "jutsu", "world", "saves"];
var esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var btn = (act, label, data = {}, cls = "") => `<button type="button" class="nlw-btn ${cls}" data-act="${act}"${Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("")}>${esc(label)}</button>`;
var head = (title, action = "") => `<h3 class="nlw-h">${esc(title)}<span class="nlw-gap"></span>${action}</h3>`;
var row = (k, v) => v ? `<div class="nlw-row"><span class="nlw-k">${esc(k)}</span><span class="nlw-v">${esc(v)}</span></div>` : "";
var empty = (text) => `<p class="nlw-empty">${esc(text)}</p>`;
var renderEmpty = empty;
function spiral() {
  let d = "M50 50";
  for (let i = 1;i <= 60; i++) {
    const a = i * 0.27;
    const r = i * 0.62;
    d += `L${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
  }
  return d;
}
var CREST = `<span class="nlw-crest" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="${spiral()}"/></svg></span>`;
function gauge(label, now, max, cls, was = null) {
  const pct = max > 0 ? Math.max(0, Math.min(100, now / max * 100)) : 0;
  const fill = pct ? `calc(12px + (100% - 12px) * ${(pct / 100).toFixed(3)})` : "0";
  const d = was === null ? 0 : now - was;
  const state = cls === "pool" ? "" : pct < 25 ? " low" : pct < 50 ? " half" : "";
  return `<div class="nlw-g nlw-g--${cls}${state}"><span class="nlw-g__t" role="meter" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${now}"><span><i style="width:${fill}"></i></span></span>
    <span class="nlw-g__n">${esc(label)} <b>${now}</b>/${max}${d ? ` <em class="${d > 0 ? "up" : "down"}">${d > 0 ? "+" : "−"}${Math.abs(d)}</em>` : ""}</span></div>`;
}
function renderHud(msg) {
  const h = msg?.view.state.header;
  const was = msg?.view.state.previous;
  const time = h?.dateText.match(/\d{1,2}:\d{2}/)?.[0];
  const bars = h ? [
    h.hp ? gauge("HP", h.hp.now, h.hp.max, "hp", was?.hp ?? null) : "",
    h.chakra ? gauge("Chakra", h.chakra.now, h.chakra.max, "ck", was?.chakra ?? null) : "",
    ...h.pools.map((p) => gauge(p.name, p.now, p.max, "pool"))
  ].join("") : "";
  return `<div class="nlw-hud">${CREST}<div><div class="nlw-hud__top"><span class="nlw-hud__name">${esc(h?.name || "Living World")}</span>
    ${h && h.day !== null ? `<span class="nlw-day">Day ${h.day}${time ? `, ${time}` : ""}</span>` : ""}
    ${h ? `<button type="button" class="nlw-icon" data-act="edit" data-target="vitals" aria-label="Correct HP and chakra" title="Correct HP and chakra">✎</button>` : ""}
    <button type="button" class="nlw-icon" data-act="collapse" aria-label="Minimize" title="Minimize">–</button></div>${bars}</div></div>`;
}
function renderPill(msg) {
  const h = msg?.view.state.header;
  const text = h ? [h.day === null ? "" : `Day ${h.day}`, h.hp ? `HP ${h.hp.now}` : "", h.chakra ? `Chakra ${h.chakra.now}` : ""].filter(Boolean).join(" · ") : "Living World";
  return `<button type="button" class="nlw-pill" data-act="expand" aria-label="Open Living World">${CREST}<span>${esc(text)}</span></button>`;
}
var SHAPES = {
  head: `<path d="M40 2c7 0 10 5 10 11s-4 11-10 11-10-5-10-11S33 2 40 2z"/>`,
  torso: `<path d="M27 27q13-3 26 0l-3 21 1 20H29l1-20z"/>`,
  rarm: `<path d="M24 28q-5 1-6 7l-5 29 6 2 9-27z"/>`,
  larm: `<path d="M56 28q5 1 6 7l5 29-6 2-9-27z"/>`,
  rleg: `<path d="M29 71h10l-2 47h-8z"/>`,
  lleg: `<path d="M41 71h10l0 47h-8z"/>`
};
var REGION_NAME = { head: "Head", torso: "Torso", larm: "Left arm", rarm: "Right arm", lleg: "Left leg", rleg: "Right leg" };
var WOUND_CLASS = { Raw: "raw", Treated: "treated", "Medical-Healed": "healed", Permanent: "perm" };
function body(h) {
  const worst = (r) => ["Raw", "Treated", "Permanent", "Medical-Healed"].find((t) => h.wounds.some((w) => w.tag === t && w.regions.includes(r)));
  const parts = Object.keys(SHAPES).map((r) => {
    const t = worst(r);
    return `<g class="${t ? WOUND_CLASS[t] : ""}"><title>${REGION_NAME[r]}${t ? `: ${t}` : ""}</title>${SHAPES[r]}</g>`;
  }).join("");
  const list = h.wounds.length ? h.wounds.map((w) => `<li><span class="nlw-tag nlw-tag--${WOUND_CLASS[w.tag]}">${w.tag}</span> ${esc(w.text)}<div class="nlw-small">${WOUND_RULES[w.tag]}</div></li>`).join("") : `<li class="nlw-dim">No wounds.</li>`;
  return `<div class="nlw-body"><svg viewBox="0 0 80 122" role="img" aria-label="Wounds by body part">${parts}</svg><ul>${list}</ul></div>`;
}
var SEAL = { hp: "体", chakra: "気", status: "印", flag: "印", seal: "呪", sight: "眼", pill: "丸" };
var SEAL_BY_NAME = [
  [/^(?:healthy|unhurt|uninjured|rested|good|fine)\b/i, "健"],
  [/genjutsu/i, "幻"],
  [/poison/i, "毒"],
  [/paraly/i, "痺"],
  [/chakra.?seal/i, "封"],
  [/blind/i, "盲"],
  [/bound/i, "縛"],
  [/soak|wet/i, "濡"],
  [/cold|frost/i, "寒"],
  [/burn/i, "火"],
  [/fatigue|tired|exhaust/i, "疲"]
];
var sealOf = (c) => SEAL_BY_NAME.find(([re]) => re.test(c.name))?.[1] ?? SEAL[c.kind];
var condition = (c) => `<li class="nlw-cond k-${c.kind}${c.grave ? " grave" : ""}"><span class="nlw-seal" aria-hidden="true">${sealOf(c)}</span>
    <div><b>${esc(c.name)}</b>${c.effect ? `<div class="nlw-small">${esc(c.effect)}</div>` : ""}${c.detail ? `<div class="nlw-small nlw-dim">${esc(c.detail)}</div>` : ""}</div></li>`;
function fighter(f) {
  const bar = (label, cls, pool, band, bands) => {
    if (!pool && !band)
      return "";
    const at = pool ? pool.now / Math.max(1, pool.max) : bands.includes(band) ? bands.indexOf(band) / (bands.length - 1) : 0;
    return `<div class="nlw-fight__b ${cls}"><span>${label}</span><span class="nlw-track">${pool || bands.includes(band) ? `<i style="width:${Math.round(Math.min(1, at) * 100)}%"></i>` : ""}</span><span>${pool ? `${pool.now}/${pool.max}` : esc(band)}</span></div>`;
  };
  return `<li><b>${esc(f.name)}</b>${bar("Body", "hp", f.hp, f.body, BODY_BANDS)}${bar("Chakra", "ck", f.chakra, f.reserve, CHAKRA_BANDS)}
    ${f.tags.length ? `<div class="nlw-chips">${f.tags.map((x) => `<span class="out">${esc(x)}</span>`).join("")}</div>` : ""}${f.notes.length ? `<div class="nlw-small">${esc(f.notes.join("; "))}</div>` : ""}</li>`;
}
var combat = (c) => `<section class="nlw-fight"><h3><span aria-hidden="true">戦</span>Combat${c.exchange ? `<em>Exchange ${c.exchange}</em>` : ""}</h3>
  <ul>${c.fighters.map(fighter).join("")}</ul>
  ${row("Field", c.field)}${row("Exits", c.exits)}${row("Stakes", c.stakes)}</section>`;
function recovery(msg) {
  const { options, rawWound } = msg.view.recovery;
  const h = msg.view.state.header;
  const hurt = h.hp && h.hp.now < h.hp.max || h.chakra && h.chakra.now < h.chakra.max;
  if (!options.length || !hurt)
    return "";
  return `${head("Recovery")}${rawWound ? `<p class="nlw-warn nlw-lead">A Raw wound stops HP coming back. Get it treated first.</p>` : ""}
    <table class="nlw-rest"><thead><tr><th></th><th>HP</th><th>Chakra</th></tr></thead><tbody>${options.map((o) => `<tr><th>${o.label}</th><td>${o.hp ?? "–"}</td><td>${o.chakra ?? "–"}</td></tr>`).join("")}</tbody></table>`;
}
function vitalsForm(h) {
  const n = (name, label, v) => `<label>${label}<input type="number" name="${name}" min="0" value="${v ?? 0}"></label>`;
  return form("vitals", "Correct vitals", `<div class="nlw-fields">${n("hp", "HP", h.hp?.now)}${n("hpmax", "HP max", h.hp?.max)}${h.chakra ? n("ck", "Chakra", h.chakra.now) + n("ckmax", "Chakra max", h.chakra.max) : ""}</div>`);
}
function status(msg, ui) {
  const { state, conditions } = msg.view;
  const h = state.header;
  return `${ui.editing === "vitals" ? vitalsForm(h) : ""}${state.combat ? combat(state.combat) : ""}
    ${head("Conditions")}${conditions.length ? `<ul class="nlw-conds">${conditions.map(condition).join("")}</ul>` : empty("Nothing on the Condition line.")}
    ${head("Body")}${body(h)}
    ${recovery(msg)}`;
}
var STAT_NAME = { Nin: "Ninjutsu", Tai: "Taijutsu", Gen: "Genjutsu", Int: "Intelligence", Str: "Strength", Spd: "Speed", Sta: "Stamina", Seals: "Hand seals" };
function wheel(h, effective) {
  const [cx, cy, R] = [170, 128, 86];
  const at = (i, r) => {
    const a = i / STATS.length * Math.PI * 2 - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const shape = (v) => STATS.map((s, i) => at(i, v(s) / 5 * R).map((n) => n.toFixed(1)).join(",")).join(" ");
  const base = (s) => h.stats[s] ?? 0;
  const now = (s) => effective[s] ?? base(s);
  const labels = STATS.map((s, i) => {
    const [x, y] = at(i, R + (i % 4 ? 15 : 24));
    const side = i % 4 === 0 ? "middle" : i < 4 ? "start" : "end";
    const lost = now(s) < base(s);
    return `<g><title>${STAT_NAME[s]}: ${base(s)}${lost ? `, ${now(s)} with conditions` : ""}. Roll d20 +${now(s) * 2}</title><text text-anchor="${side}" x="${x.toFixed(1)}" y="${(y - 1).toFixed(1)}">${STAT_NAME[s]}</text><text class="val${lost ? " down" : ""}" text-anchor="${side}" x="${x.toFixed(1)}" y="${(y + 14).toFixed(1)}">${now(s)}${lost ? ` of ${base(s)}` : ""}<tspan class="roll"> +${now(s) * 2}</tspan></text></g>`;
  }).join("");
  return `<svg class="nlw-wheel" viewBox="0 0 340 264" role="img" aria-label="${esc(STATS.map((s) => `${STAT_NAME[s]} ${now(s)}`).join(", "))}">
    <circle class="rim" cx="${cx}" cy="${cy}" r="${R}"/>${[1, 2, 3, 4].map((n) => `<circle class="ring" cx="${cx}" cy="${cy}" r="${R * n / 5}"/>`).join("")}
    ${STATS.map((_, i) => {
    const [x, y] = at(i, R);
    return `<line class="spoke" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
  }).join("")}
    <polygon class="base" points="${shape(base)}"/><polygon class="now" points="${shape(now)}"/>${labels}</svg>`;
}
function dice(msg) {
  const { dice: on, rolls } = msg.view.state;
  const say = (text, label) => btn("say", label, { text });
  if (!on)
    return `${head("Dice / Stat Block Mode", say("Switch to Dice Mode", "Turn on"))}<p class="nlw-lead nlw-dim">Shows your stats and lets d20 checks decide uncertain actions.</p>`;
  const list = [...rolls].reverse().slice(0, 8).map((r) => `<li class="nlw-roll"><span>${esc(r.sum)}${r.against ? ` <b>vs ${esc(r.against)}</b>` : ""}</span>${r.result ? `<span class="nlw-tag ${/success/i.test(r.result) ? "nlw-tag--healed" : /fail|complication/i.test(r.result) ? "nlw-tag--raw" : ""}">${esc(r.result)}</span>` : ""}</li>`).join("");
  return `${head("Dice / Stat Block Mode", say("Drop Dice Mode", "Turn off"))}<p class="nlw-lead nlw-dim">Roll d20 + twice the stat against 10 routine, 15 hard, 20 expert or 25 heroic.</p>${list ? `<ul>${list}</ul>` : empty("No rolls yet.")}`;
}
function sheet(msg, ui) {
  const { state, effective } = msg.view;
  const h = state.header;
  const total = STATS.reduce((n, s) => n + (h.stats[s] ?? 0), 0);
  const statForm = form("stats", "Correct stats", `<div class="nlw-fields">${STATS.map((s) => `<label>${STAT_NAME[s]}<input type="number" name="${s}" min="0.5" max="5" step="0.5" value="${h.stats[s] ?? 0.5}"></label>`).join("")}</div>`);
  const styles = h.styles.map((s) => `<div class="nlw-style"><b>${esc(s.name)}</b><span class="nlw-cells" role="img" aria-label="Progress ${s.progress ?? 0} of 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < (s.progress ?? 0) ? "on" : ""}"></i>`).join("")}</span><span>${s.rank}</span></div>`).join("");
  const stats = !state.dice ? "" : ui.editing === "stats" ? statForm : head(`Stats ${total}/40`, btn("edit", "Edit", { target: "stats" })) + (Object.keys(h.stats).length ? wheel(h, effective) : empty("The header has no Sheet line yet."));
  return `${stats}
    ${dice(msg)}
    ${head("Styles")}${styles || empty("No styles listed.")}
    ${head("Identity")}${row("Reserve", [h.tier, h.control && `${h.control} control`].filter(Boolean).join(", "))}${row("Natures", h.natures.join(", "))}${row("About", h.identity.split(/ — /)[0].split("|").slice(1).map((x) => x.trim()).join(", "))}${row("Loyal to", h.allegiance)}`;
}
function jutsuForm(j, shelf) {
  const opt = (list, v) => list.map((x) => `<option${x === v ? " selected" : ""}>${x}</option>`).join("");
  const val = (v) => esc(String(v ?? ""));
  const stage = j?.stage ?? (shelf === "stored" ? "Stored" : "Usable");
  return form("jutsu", j ? `Edit ${j.name}` : "Add a jutsu", `<div class="nlw-fields">
    ${j ? "" : `<label class="wide">Name<input name="name" list="nlw-found" data-search autocomplete="off" placeholder="Type to search the jutsu book" required></label><datalist id="nlw-found"></datalist>`}
    <label>Rank<select name="rank"><option value="">From the book</option>${opt(RANKS, j?.rank)}</select></label>
    <label>Stage<select name="stage">${opt(STAGES, stage)}</select></label>
    <label>Study done<input type="number" name="done" min="0" value="${j?.study?.done ?? 0}"></label>
    <label>Study needed<input type="number" name="need" min="1" value="${j?.study?.need ?? 3}"></label>
    <label>Base chakra<input type="number" name="base" min="1" value="${j?.baseFrom === "rank" ? "" : val(j?.base)}" placeholder="${val(j?.base) || "auto"}"></label>
    <label>Nature<input name="nature" value="${val(j?.nature)}" placeholder="Fire"></label>
    <label class="wide">Hand seals<input name="seals" value="${val(j?.seals)}"></label>
    <label class="wide">Learned or taken from<input name="from" value="${val(j?.from)}"></label></div>`, j ? btn("line", "Delete", { line: `-JUTSU ${j.name}` }, "nlw-btn--bad") : "", j ? { name: j.name } : {});
}
var foundOptions = (results) => results.map((r) => `<option value="${esc(r.name)}">${esc([r.rank && `${r.rank}-rank`, r.nature].filter(Boolean).join(" · "))}</option>`).join("");
function jutsuCard(j, ui) {
  if (ui.editing === `jutsu:${j.key}`)
    return `<li class="nlw-card">${jutsuForm(j, ui.shelf)}</li>`;
  const c = j.cost;
  const eff = c.efficiency ?? 0;
  const blocked = j.learned && c.blocks.length > 0;
  const cost = c.standing === null ? `<span class="nlw-dim">No cost known</span>` : `<div class="nlw-cast"><span class="nlw-orb${blocked ? " no" : ""}" role="img" aria-label="Costs ${c.now ?? c.standing} chakra">${c.now ?? c.standing}</span><div>
      <div class="nlw-cast__n"><span>${eff}% efficient</span>${c.now !== c.standing ? `<span class="nlw-dim">usually ${c.standing}</span>` : ""}</div>
      <div class="nlw-flow" title="Blue reaches the jutsu, the rest is wasted"><i style="width:${eff}%"></i></div>
      <div class="nlw-dim">${j.baseFrom === "rank" ? "About " : ""}${j.base} needed${c.factors.length ? `. ${c.factors.map((f) => `${f.label} ×${f.x}`).join(", ")}` : ", none wasted"}${c.perClone ? `. +${c.perClone} for each extra clone` : ""}</div></div></div>`;
  const study = j.study ? `<div class="nlw-study"><span class="nlw-cells">${Array.from({ length: Math.min(12, j.study.need) }, (_, i) => `<i class="${i < j.study.done ? "on" : ""}"></i>`).join("")}</span><span>${j.study.done}/${j.study.need} sessions</span></div>` : "";
  const state = !j.learned ? "" : c.blocks.length ? `<div class="nlw-state nlw-bad">Can't cast: ${esc(c.blocks.join("; "))}</div>` : `<div class="nlw-state ${c.risks.length ? "nlw-warn" : "nlw-good"}">${c.casts === null ? "Ready" : `${c.casts} cast${c.casts === 1 ? "" : "s"} left`}${c.risks.length ? `; ${esc(c.risks.join("; "))}` : ""}</div>`;
  return `<li class="nlw-card" data-search-text="${esc(`${j.name} ${j.nature} ${j.kind} ${j.stage}`.toLowerCase())}">
    <div class="nlw-card__h"><span class="nlw-rank r-${j.rank ?? "x"}">${j.rank ?? "?"}</span><b>${esc(j.name)}</b>${j.stage === "Usable" ? "" : `<span class="nlw-tag nlw-tag--${j.stage.toLowerCase()}">${j.stage}</span>`}<span class="nlw-gap"></span>${btn("edit", "Edit", { target: `jutsu:${j.key}` })}</div>
    ${j.learned || j.base !== null ? cost : ""}${study}${state}
    ${row("Nature", j.nature)}${row("Seals", j.seals)}${row("From", j.from)}
    ${j.learned ? "" : `<div class="nlw-acts">${btn("line", "Study +1", { line: `STUDY ${j.name} +1` })}${j.study && j.study.done >= j.study.need ? btn("line", "Test cast done", { line: `JUTSU ${j.name} | Unstable` }, "nlw-btn--main") : ""}</div>`}</li>`;
}
function jutsu(msg, ui) {
  const all = msg.view.jutsu;
  const list = all.filter((j) => j.learned === (ui.shelf === "learned"));
  const seg = (id, label) => `<button type="button" class="nlw-seg" data-act="shelf" data-shelf="${id}" aria-pressed="${ui.shelf === id}">${label} ${all.filter((j) => j.learned === (id === "learned")).length}</button>`;
  return `<div class="nlw-segs">${seg("learned", "Learned")}${seg("stored", "Stored")}</div>
    ${ui.editing === "jutsu:new" ? jutsuForm(null, ui.shelf) : `<div class="nlw-tools"><input data-filter aria-label="Filter jutsu" placeholder="Filter" value="${esc(ui.filter)}">${btn("edit", "Add", { target: "jutsu:new" }, "nlw-btn--main")}</div>`}
    ${list.length ? `<ul class="nlw-cards">${list.map((j) => jutsuCard(j, ui)).join("")}</ul>` : empty(ui.shelf === "learned" ? "No learned jutsu yet. Techniques on the header's Signature appear here." : "Nothing stored. Scrolls, techniques seen in play and jutsu being studied go here.")}`;
}
var kit = (gear) => gear.split(/,(?!\d)\s*/).filter((g) => !/×\s*\d+|^Ry[oō]\b/i.test(g)).join(", ");
var RECORD_HEAD = [["mission", "Missions"], ["undertaking", "Goals and promises"], ["bond", "Bonds"], ["knowledge", "Who knows what"], ["person", "People"], ["contract", "Summoning contracts"], ["bloodline", "Bloodline"], ["operation", "Operations"]];
function records(msg) {
  const s = msg.view.state;
  const line = (r) => {
    const title = r.kind === "mission" ? s.questTitles[r.id] || r.id : r.kind === "bond" ? `${r.id} → ${r.who}` : [r.id, r.who].filter(Boolean).join(", ");
    return `<li class="nlw-rec"><b>${esc(title)}</b>${r.day ? `<span class="nlw-dim">${esc(r.day)}</span>` : ""}<div>${esc(r.state)}</div>${r.cause ? `<div class="nlw-small nlw-dim">${esc(r.cause)}</div>` : ""}</li>`;
  };
  const newest = [...s.records].reverse();
  const groups = RECORD_HEAD.map(([kind, title]) => {
    const open = newest.filter((r) => r.kind === kind && r.open);
    const fresh = kind === "mission" ? s.header.quests.filter((q) => !s.records.some((r) => r.kind === "mission" && q.includes(r.id))) : [];
    return open.length + fresh.length ? `${head(title)}<ul>${fresh.map((q) => `<li class="nlw-rec"><b>${esc(q)}</b></li>`).join("")}${open.map(line).join("")}</ul>` : "";
  }).join("");
  const done = newest.filter((r) => !r.open);
  return groups + (done.length ? `<details class="nlw-checks nlw-done"><summary>${done.length} closed</summary><ul>${done.map(line).join("")}</ul></details>` : "");
}
function world(msg) {
  const s = msg.view.state;
  const h = s.header;
  const log = [...s.log].reverse().slice(0, 40);
  const here = h.transit ? "On the road" : h.place.at(-1) ?? "";
  return `<div class="nlw-id"><b>${esc(h.dateText.split("|").map((x) => x.trim()).join(", "))}</b></div>
    <div class="nlw-map"><div><b>${esc(here)}</b><small>${esc(h.transit || h.place.slice(0, -1).join(" → "))}</small></div></div>
    ${row("Phase", h.phase)}${row("Goal", h.objective)}${row("Chapter", h.chapter)}${row("Arc", h.token)}${row("Modes", h.modes)}
    ${head("Scene")}${row("Now", h.scene)}${row("Hooks", h.hooks)}${records(msg)}
    ${head("Gear")}${h.tools.length ? `<div class="nlw-chips">${h.tools.map((t) => `<span class="${t.count === 0 ? "out" : t.count <= 2 ? "few" : ""}">${esc(t.name)} ×${t.count}${capacityOf(t.name) ? `<small>/${capacityOf(t.name)}</small>` : ""}</span>`).join("")}</div>` : ""}${row("Ryo", h.ryo === null ? "" : h.ryo.toLocaleString("en-US"))}${row("Kit", kit(h.gear))}${row("Party", h.party)}
    ${head("Ledger")}${log.length ? log.map((l) => `<div class="nlw-row"><span class="nlw-k">${esc(l.day)}</span><ul class="nlw-v nlw-log">${splitLedger(l.text).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("") : empty("Lasting changes show here once the card writes a [LEDGER] line.")}`;
}
function saveCard(s, chatId, confirming) {
  const when = new Date(s.at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  return `<li class="nlw-card"><div class="nlw-card__h"><b>${esc(s.label || s.place || "World State")}</b>${s.auto ? `<span class="nlw-tag">Auto</span>` : ""}${s.chatId === chatId ? "" : `<span class="nlw-tag">Other chat</span>`}</div>
    <div class="nlw-dim">${esc([s.name, s.day === null ? "" : `Day ${s.day}`, s.place, when].filter(Boolean).join(" · "))}</div>
    <div class="nlw-acts">${btn("save.resume", "Resume", { id: s.id }, "nlw-btn--main")}${btn("save.copy", "Copy", { id: s.id })}<span class="nlw-gap"></span>${btn("save.delete", confirming ? "Delete for good?" : "Delete", { id: s.id }, "nlw-btn--bad")}</div></li>`;
}
function settings(s) {
  const check = (k, label) => `<label class="nlw-set"><span>${label}</span><input type="checkbox" data-setting="${k}"${s[k] ? " checked" : ""}></label>`;
  return `${head("Settings")}${check("inject", "Remind the AI of costs and open ledger state")}${check("autosave", "Save each new in-world day")}`;
}
function saves(msg, ui) {
  const edits = [...msg.edits].reverse().slice(0, 10);
  return `<form class="nlw-tools" data-form="save"><input name="label" aria-label="Save name" placeholder="Name this save" maxlength="80" autocomplete="off"><button type="submit" class="nlw-btn nlw-btn--main">Save</button></form>
    ${msg.saves.length ? `<ul class="nlw-cards">${msg.saves.map((s) => saveCard(s, msg.chatId, ui.confirming === s.id)).join("")}</ul>` : empty("No saves yet.")}
    <p class="nlw-note">Resume puts the save in the message box. Open a new chat with the Naruto card first, then send it.</p>
    ${ui.editing === "import" ? form("import", "Import a save", `<textarea name="text" rows="5" aria-label="Save text" placeholder="===NARUTO_CAMPAIGN_SAVE==="></textarea>`) : btn("edit", "Import a save", { target: "import" })}
    ${edits.length ? head("Your edits") + edits.map((e) => `<div class="nlw-row nlw-row--act"><span class="nlw-v">${esc(e.lines.join("; "))}${msg.unused.includes(e.id) ? `<div class="nlw-small nlw-dim">Not in use: made on another version of the reply</div>` : ""}</span>${btn("undo", "Undo", { id: e.id })}</div>`).join("") : ""}
    ${settings(msg.settings)}`;
}
function form(kind, title, inner, extra = "", data = {}) {
  return `<form class="nlw-form" data-form="${kind}"${Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("")}><b>${esc(title)}</b>${inner}<p class="nlw-bad" role="alert" hidden></p>
    <div class="nlw-acts"><button type="submit" class="nlw-btn nlw-btn--main">Save</button>${btn("cancel", "Cancel")}<span class="nlw-gap"></span>${extra}</div></form>`;
}
function render(msg, ui) {
  const past = msg.turn < msg.totalTurns;
  const has = !!msg.view.state.header;
  const checks = msg.view.checks.length && ui.tab !== "saves" ? `<details class="nlw-checks"><summary>${msg.view.checks.length} thing${msg.view.checks.length === 1 ? "" : "s"} to check</summary><ul>${msg.view.checks.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></details>` : "";
  const inner = ui.tab === "saves" ? saves(msg, ui) : !has ? empty("No World State in this chat yet. It appears after the Naruto card's first gameplay reply.") : ui.tab === "status" ? status(msg, ui) : ui.tab === "sheet" ? sheet(msg, ui) : ui.tab === "jutsu" ? jutsu(msg, ui) : world(msg);
  return `${ui.notice ? `<p class="nlw-note" role="status">${esc(ui.notice)}</p>` : ""}${past ? `<p class="nlw-note">You're looking at an earlier reply. Edits apply to the latest one.</p>` : ""}${checks}<div role="tabpanel">${inner}</div>`;
}
var TAB_MARK = { status: ["体", "Status"], sheet: ["忍", "Sheet"], jutsu: ["術", "Jutsu"], world: ["界", "World"], saves: ["録", "Saves"] };
var renderTabs = (tab) => `<div class="nlw-tabs" role="tablist">${TABS.map((t) => `<button type="button" role="tab" data-act="tab" data-tab="${t}" aria-selected="${tab === t}"><span aria-hidden="true">${TAB_MARK[t][0]}</span>${TAB_MARK[t][1]}</button>`).join("")}</div>`;
function renderFoot(msg) {
  if (!msg?.totalTurns)
    return "";
  const past = msg.turn < msg.totalTurns;
  const step = (act, label, mark, off) => `<button type="button" class="nlw-btn nlw-btn--sq" data-act="${act}" aria-label="${label}"${off ? " disabled" : ""}>${mark}</button>`;
  return `<div class="nlw-foot">${step("prev", "Earlier reply", "‹", msg.turn <= 1)}<span>Reply ${msg.turn} of ${msg.totalTurns}</span>${step("next", "Later reply", "›", !past)}<span class="nlw-gap"></span>${past ? btn("latest", "Latest") : ""}</div>`;
}

// src/frontend.ts
var UI_KEY = "naruto_living_world.ui.v1";
var OPEN = { width: 420, height: 660 };
var PILL = { width: 260, height: 42 };
function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(UI_KEY) ?? "{}");
    return { collapsed: !!p.collapsed, tab: TABS.includes(p.tab) ? p.tab : "status", x: p.x, y: p.y };
  } catch {
    return { collapsed: false, tab: "status" };
  }
}
var viewport = () => ({ w: window.innerWidth || 1024, h: window.innerHeight || 768 });
function sizeFor(collapsed) {
  const { w, h } = viewport();
  return collapsed ? PILL : { width: Math.min(OPEN.width, w - 16), height: Math.min(OPEN.height, h - 96) };
}
function clampPos(x, y, size) {
  const { w, h } = viewport();
  return { x: Math.max(8, Math.min(x, w - size.width - 8)), y: Math.max(8, Math.min(y, h - size.height - 8)) };
}
function setup(ctx) {
  const prefs = loadPrefs();
  const size = sizeFor(prefs.collapsed);
  const widget = ctx.ui.createFloatWidget({
    ...size,
    initialPosition: clampPos(prefs.x ?? 16, prefs.y ?? 80, size),
    snapToEdge: false,
    tooltip: "Naruto Living World"
  });
  const root = widget.root;
  root.style.height = "100%";
  const style = document.createElement("style");
  style.textContent = STYLES;
  const shell = document.createElement("div");
  shell.className = "nlw";
  root.replaceChildren(style, shell);
  const ui = { tab: prefs.tab, shelf: "learned", filter: "", editing: null, notice: "", confirming: null };
  let chatId = null;
  let viewTurn;
  let last = null;
  let message = "Loading…";
  let disposed = false;
  let searchTimer;
  let pending = false;
  const send = (msg) => ctx.sendToBackend(msg);
  const persist = () => {
    try {
      localStorage.setItem(UI_KEY, JSON.stringify({ ...prefs, tab: ui.tab }));
    } catch {}
  };
  function applyFilter() {
    const q = ui.filter.trim().toLowerCase();
    for (const el of shell.querySelectorAll("[data-search-text]"))
      el.hidden = !!q && !el.dataset.searchText.includes(q);
  }
  function paint() {
    if (prefs.collapsed) {
      shell.innerHTML = renderPill(last);
      return;
    }
    const top = shell.querySelector(".nlw-scroll")?.scrollTop ?? 0;
    shell.innerHTML = `${renderHud(last)}${renderTabs(ui.tab)}<div class="nlw-scroll">${last ? render(last, ui) : renderEmpty(message)}</div>${renderFoot(last)}`;
    shell.querySelector(".nlw-scroll").scrollTop = top;
    applyFilter();
  }
  function request() {
    const next = ctx.getActiveChat().chatId;
    if (next !== chatId) {
      chatId = next;
      last = null;
      viewTurn = undefined;
      pending = false;
      Object.assign(ui, { editing: null, notice: "", confirming: null, filter: "" });
      message = chatId ? "Loading…" : "Open a chat to see your shinobi.";
      paint();
    }
    if (chatId)
      send({ type: "nlw:get", chatId, turn: viewTurn });
  }
  function collapse(collapsed) {
    prefs.collapsed = collapsed;
    const next = sizeFor(collapsed);
    widget.setSize(next.width, next.height);
    const at = widget.getPosition();
    const pos = clampPos(at.x, at.y, next);
    widget.moveTo(pos.x, pos.y);
    Object.assign(prefs, pos);
    persist();
    paint();
    shell.querySelector("button")?.focus();
  }
  function fail(text) {
    pending = false;
    const slot = shell.querySelector(".nlw-form [role=alert]");
    if (slot) {
      slot.textContent = text;
      slot.hidden = false;
      return;
    }
    ui.notice = text;
    message = text;
    paint();
  }
  async function say(text) {
    if (ctx.composer?.getState().mounted) {
      if (ctx.composer.getState().text.trim())
        return fail("The message box already has text. Clear it, then try again.");
      ctx.composer.setText(text);
      ctx.composer.focus();
      ui.notice = `"${text}" is in the message box. Send it to switch.`;
    } else
      ui.notice = `Send "${text}" in the chat to switch.`;
    if (!disposed)
      paint();
  }
  async function useSave(text, use) {
    if (use === "resume" && ctx.composer?.getState().mounted) {
      if (ctx.composer.getState().text.trim())
        return fail("The message box already has text. Clear it, then press Resume again.");
      ctx.composer.setText(text);
      ctx.composer.focus();
      ui.notice = "The save is in the message box. Send it to continue from there.";
    } else {
      try {
        await navigator.clipboard.writeText(text);
        ui.notice = use === "resume" ? "Copied. Paste it into a new chat and send it." : "Save copied.";
      } catch {
        return fail("The browser blocked copying. Allow clipboard access and try again.");
      }
    }
    if (!disposed)
      paint();
  }
  const offs = [
    ctx.messages.registerTagInterceptor({ tagName: "shinobi", removeFromMessage: true }, () => {}),
    ctx.onBackendMessage((raw) => {
      if (disposed)
        return;
      const msg = raw;
      switch (msg.type) {
        case "nlw:state":
          if (msg.chatId !== chatId)
            return;
          last = msg;
          if (pending) {
            pending = false;
            ui.editing = null;
          }
          if (!ui.editing || !shell.querySelector(".nlw-form"))
            paint();
          break;
        case "nlw:changed":
          if (msg.chatId === chatId)
            request();
          break;
        case "nlw:save.text":
          useSave(msg.text, msg.use);
          break;
        case "nlw:found": {
          const list = shell.querySelector("#nlw-found");
          if (list)
            list.innerHTML = foundOptions(msg.results);
          break;
        }
        case "nlw:notice":
          ui.notice = msg.message;
          if (!ui.editing)
            paint();
          break;
        case "nlw:error":
          fail(msg.message);
          break;
      }
    }),
    widget.onDragEnd((pos) => {
      Object.assign(prefs, { x: pos.x, y: pos.y });
      persist();
    })
  ];
  for (const event of ["CHAT_SWITCHED", "GENERATION_ENDED"]) {
    try {
      offs.push(ctx.events.on(event, request));
    } catch {}
  }
  function edit(lines) {
    if (!chatId)
      return;
    pending = true;
    viewTurn = undefined;
    send({ type: "nlw:edit", chatId, lines });
  }
  const onClick = (e) => {
    const b = e.target.closest("button[data-act]");
    if (!b || b.disabled)
      return;
    const act = b.dataset.act;
    if (act === "expand" || act === "collapse")
      return collapse(act === "collapse");
    if (act !== "save.delete")
      ui.confirming = null;
    ui.notice = "";
    switch (act) {
      case "tab":
        Object.assign(ui, { tab: b.dataset.tab, editing: null });
        persist();
        paint();
        shell.querySelector(".nlw-scroll").scrollTop = 0;
        return shell.querySelector(`[data-tab="${ui.tab}"]`)?.focus();
      case "shelf":
        Object.assign(ui, { shelf: b.dataset.shelf, editing: null });
        return paint();
      case "edit":
        ui.editing = b.dataset.target;
        if (ui.editing === "vitals")
          ui.tab = "status";
        paint();
        return shell.querySelector(".nlw-form input,.nlw-form select,.nlw-form textarea")?.focus();
      case "cancel":
        ui.editing = null;
        return paint();
      case "say":
        return void say(b.dataset.text);
      case "line":
        return edit([b.dataset.line]);
      case "prev":
        viewTurn = Math.max(1, (last?.turn ?? 1) - 1);
        return request();
      case "next":
        viewTurn = last && last.turn + 1 < last.totalTurns ? last.turn + 1 : undefined;
        return request();
      case "latest":
        viewTurn = undefined;
        return request();
    }
    const id = b.dataset.id;
    if (!id || !chatId)
      return;
    if (act === "undo")
      send({ type: "nlw:undo", chatId, id });
    else if (act === "save.resume" || act === "save.copy")
      send({ type: "nlw:save.open", id, use: act === "save.resume" ? "resume" : "copy" });
    else if (act === "save.delete") {
      if (ui.confirming === id) {
        ui.confirming = null;
        send({ type: "nlw:save.delete", chatId, id });
      } else {
        ui.confirming = id;
        paint();
      }
    }
  };
  function linesFor(form) {
    const fd = new FormData(form);
    const v = (k) => String(fd.get(k) ?? "").replace(/[|\s]+/g, " ").trim();
    const h = last?.view.state.header;
    switch (form.dataset.form) {
      case "vitals":
        return [`HP ${v("hp") || 0}/${v("hpmax") || 0}`, ...fd.has("ck") ? [`CHAKRA ${v("ck") || 0}/${v("ckmax") || 0}`] : []];
      case "stats":
        return STATS.filter((s) => Number(v(s)) !== h?.stats[s]).map((s) => `STAT ${s} ${v(s)}`);
      case "jutsu": {
        const name = form.dataset.name ?? v("name");
        if (!name)
          return [];
        const old = last?.view.jutsu.find((j) => j.name === name);
        const stage = v("stage") === "Studying" ? `Studying ${v("done") || 0}/${v("need") || 3}` : v("stage");
        const opt = (k) => v(k) ? [`${k} ${v(k)}`] : old?.[k] ? [`${k} none`] : [];
        return [["JUTSU " + name, v("rank"), stage, v("base") ? `base ${v("base")}` : "", ...opt("nature"), ...opt("seals"), ...opt("from")].filter(Boolean).join(" | ")];
      }
    }
    return [];
  }
  const onSubmit = (e) => {
    const form = e.target;
    if (!form.dataset.form || !chatId)
      return;
    e.preventDefault();
    if (form.dataset.form === "save") {
      send({ type: "nlw:save", chatId, label: String(new FormData(form).get("label") ?? ""), turn: viewTurn });
    } else if (form.dataset.form === "import") {
      pending = true;
      send({ type: "nlw:save.import", chatId, text: String(new FormData(form).get("text") ?? "") });
    } else {
      const lines = linesFor(form);
      if (lines.length)
        edit(lines);
      else
        fail("Nothing has changed.");
    }
  };
  const onInput = (e) => {
    const el = e.target;
    if (el.matches("[data-filter]")) {
      ui.filter = el.value;
      applyFilter();
    } else if (el.matches("[data-search]")) {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => send({ type: "nlw:search", query: el.value }), 150);
    }
  };
  const onChange = (e) => {
    const el = e.target;
    const key = el.dataset.setting;
    if (key)
      send({ type: "nlw:settings", chatId, patch: { [key]: el.type === "checkbox" ? el.checked : Number(el.value) } });
  };
  const onKey = (e) => {
    if (e.key !== "Escape" || !ui.editing)
      return;
    ui.editing = null;
    paint();
  };
  const onResize = () => {
    const next = sizeFor(prefs.collapsed);
    widget.setSize(next.width, next.height);
    const at = widget.getPosition();
    const pos = clampPos(at.x, at.y, next);
    if (pos.x !== at.x || pos.y !== at.y)
      widget.moveTo(pos.x, pos.y);
  };
  const listeners = [["click", onClick], ["submit", onSubmit], ["input", onInput], ["change", onChange], ["keydown", onKey]];
  for (const [t, fn] of listeners)
    shell.addEventListener(t, fn);
  window.addEventListener("resize", onResize);
  paint();
  request();
  return () => {
    disposed = true;
    clearTimeout(searchTimer);
    for (const off of offs)
      off();
    for (const [t, fn] of listeners)
      shell.removeEventListener(t, fn);
    window.removeEventListener("resize", onResize);
    widget.destroy();
  };
}
export {
  setup
};
