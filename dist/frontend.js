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

/* map: marks sit in .s groups that undo the zoom, so they stay readable */
.nlw-atlas{position:relative;height:340px;margin-bottom:8px;border:2px solid #784a18;border-radius:4px;overflow:hidden;background:#8fb0b4;box-shadow:inset 0 0 0 1px var(--gold)}
.nlw-atlas__svg{display:block;width:100%;height:100%;cursor:grab;touch-action:none;user-select:none;background:#9dbcbb}.nlw-atlas__svg:active{cursor:grabbing}
.nlw-atlas__svg.l-konoha{background:#a9b780}
.nlw-atlas__svg path,.nlw-atlas__svg polyline,.nlw-atlas__svg line{vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}
.nlw-atlas .shore{fill:none;stroke:#c6d8d0;stroke-width:9}.nlw-atlas .land{fill:#efe0b8;stroke:#4f3418;stroke-width:1.4}
.nlw-atlas .border{fill:none;stroke:#9e6a3a;stroke-width:1.1;stroke-dasharray:4 4}
.nlw-atlas .wall{fill:#efe0b8;stroke:#4f3418;stroke-width:4}.nlw-atlas .quarter{fill:rgba(31,115,97,.16);stroke:var(--jade);stroke-width:1.3}
.nlw-atlas .street{fill:none;stroke:#c4a771;stroke-width:3}.nlw-atlas .river{fill:none;stroke:#5fa3b8;stroke-width:7}.nlw-atlas .house{fill:#c98a6a;stroke:#6b3416;stroke-width:1}
.nlw-atlas .trail{fill:none;stroke:var(--red);stroke-width:2;stroke-dasharray:1 6}.nlw-atlas .going{stroke:var(--red);stroke-width:2.5;stroke-dasharray:8 6}
.nlw-atlas .s{transform:scale(var(--u,1))}
.nlw-atlas .p{cursor:pointer;outline:none}.nlw-atlas .hit{fill:transparent}.nlw-atlas .dot{fill:var(--paper);stroke:var(--ink);stroke-width:1.8}
.nlw-atlas text{font:700 11.5px Georgia,serif;fill:var(--ink);stroke:#f6ecd0;stroke-width:3px;paint-order:stroke;stroke-linejoin:round}
.nlw-atlas .area{font-size:11px;font-style:italic;fill:#7a4a1a}.nlw-atlas .l-world .k-great .area{font-size:13px;font-style:normal;fill:var(--red)}
.nlw-atlas .been .dot{fill:var(--red)}.nlw-atlas .been text{fill:var(--red)}
.nlw-atlas .pick text,.nlw-atlas .p:hover text{fill:#d95328}.nlw-atlas .pick .dot,.nlw-atlas .p:hover .dot{stroke:#d95328}
.nlw-atlas .p:focus-visible .hit{stroke:#d95328;stroke-width:2}
.nlw-atlas .mute text{display:none}.nlw-atlas .mute:hover text,.nlw-atlas .mute:focus-visible text{display:inline}
.nlw-atlas .l-world[data-zoom=far] .p:not(.k-great,.here,.pick,.been){display:none}
.nlw-atlas .l-world[data-zoom=mid] .k-site:not(.here,.pick,.been){display:none}
.nlw-atlas .me{pointer-events:none}.nlw-atlas .me path{fill:var(--red);stroke:#fff6e8;stroke-width:1.5}.nlw-atlas .me circle{fill:var(--gold-hi)}
.nlw-atlas__tools{position:absolute;top:6px;right:6px;display:grid;gap:4px}.nlw-atlas__tools .nlw-btn{width:32px;height:32px;padding:0;font-size:17px;line-height:1}
.nlw-atlas__about{display:grid;gap:1px;margin-bottom:8px;padding:6px 10px;border:1px solid #9e7a38;border-left:4px solid var(--red);background:var(--paper)}.nlw-atlas__about b{font-size:14.5px}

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

// src/shared/places.ts
var list = (kind, rows) => rows.map(([name, x, y, also = "", about]) => ({ name, x, y, kind, also: also.split("|").filter(Boolean), ...about ? { about } : {} }));
var PLACES = {
  world: [
    ...list("great", [
      ["Land of Fire", 800, 640, "Fire Country|Hi no Kuni"],
      ["Land of Wind", 270, 965, "Wind Country|Kaze no Kuni"],
      ["Land of Earth", 300, 400, "Earth Country|Tsuchi no Kuni"],
      ["Land of Lightning", 1110, 370, "Lightning Country|Kaminari no Kuni"],
      ["Land of Water", 1240, 725, "Water Country|Mizu no Kuni"]
    ]),
    ...list("land", [
      ["Land of Waves", 925, 790, "Nami no Kuni|Wave Country|Tazuna's House|Tazuna's Stilted House|Wave Coastal Village"],
      ["Land of Iron", 722, 410, "Tetsu no Kuni"],
      ["Land of Snow", 620, 100, "Yuki no Kuni|Land of Spring"],
      ["Land of Sound", 740, 535, "Oto no Kuni|Land of Rice Fields|Ta no Kuni"],
      ["Land of Hot Water", 850, 590, "Yu no Kuni|Land of Steam"],
      ["Land of Frost", 850, 482, "Shimo no Kuni"],
      ["Land of Waterfalls", 580, 465, "Land of Waterfall|Taki no Kuni"],
      ["Land of Grass", 520, 590, "Kusa no Kuni"],
      ["Land of Rain", 445, 650, "Ame no Kuni"],
      ["Land of Rivers", 575, 850, "Kawa no Kuni"],
      ["Land of Tea", 738, 1150, "Cha no Kuni"],
      ["Land of Noodles", 1010, 835],
      ["Land of Birds", 360, 662, "Tori no Kuni"],
      ["Land of Bears", 82, 340, "Land of Bear|Kuma no Kuni"],
      ["Land of Mountains", 110, 505],
      ["Land of Haze", 60, 585],
      ["Land of Flowers", 152, 571],
      ["Land of Silence", 235, 566],
      ["Land of Honey", 1467, 742],
      ["Land of the Sky", 1400, 476, "Sora no Kuni"],
      ["Land of Forests", 1645, 490],
      ["Land of Vegetables", 1757, 463, "Na no Kuni"],
      ["Land of Swamps", 1640, 585, "Land of Marsh|Numa no Kuni"],
      ["Land of Demons", 1937, 628, "Oni no Kuni"],
      ["Land of Valleys", 1787, 652],
      ["Land of Neck", 1768, 698],
      ["Land of Woods", 1852, 742],
      ["Land of Keys", 2028, 735],
      ["Land of the Sea", 1000, 1542, "Umi no Kuni"],
      ["Land of the Moon", 1134, 1698, "Tsuki no Kuni"]
    ]),
    ...list("hidden", [
      ["Konohagakure", 694, 677, "Hidden Leaf|Konoha"],
      ["Sunagakure", 453, 893, "Hidden Sand|Suna"],
      ["Kirigakure", 1207, 768, "Hidden Mist|Kiri"],
      ["Kumogakure", 951, 442, "Hidden Cloud|Kumo"],
      ["Iwagakure", 475, 437, "Hidden Stone|Hidden Rock|Iwa"],
      ["Otogakure", 707, 516, "Hidden Sound|Sound Village"],
      ["Amegakure", 473, 671, "Hidden Rain"],
      ["Kusagakure", 491, 608, "Hidden Grass"],
      ["Takigakure", 576, 500, "Hidden Waterfall"],
      ["Yugakure", 779, 542, "Hidden Hot Water|Hidden Hot Springs"],
      ["Shimogakure", 833, 500, "Hidden Frost"],
      ["Hoshigakure", 88, 403, "Hidden Star"],
      ["Tanigakure", 504, 751, "Hidden Valley"],
      ["Tsukigakure", 1161, 1670, "Hidden Moon"],
      ["Jōmae Village", 2023, 761, "Hidden Lock|Jōmae no Sato"],
      ["Ishigakure", 349, 650, "Village Hidden in Stones"],
      ["Uzushiogakure", 950, 728, "Land of Whirlpools|Uzu no Kuni|Hidden Eddy|Village of Longevity", true]
    ]),
    ...list("site", [
      ["Tanzaku Quarters", 632, 724, "Tanzaku Town|Tanzaku Gai"],
      ["Otafuku Gai", 748, 696, "Otafuku"],
      ["Valley of the End", 681, 592, "Shūmatsu no Tani"],
      ["Great Naruto Bridge", 899, 772],
      ["Tenchi Bridge", 487, 592, "Heaven and Earth Bridge"],
      ["Hōzuki Castle", 498, 575, "Blood Prison"],
      ["Cemetery of the Mountains", 740, 368, "Mountains' Graveyard|Mountain Graveyard|Sangaku no Hakaba"],
      ["Takumi Village", 584, 900, "Takumi no Sato|Artisans Village"],
      ["Ceramic Village", 503, 850],
      ["Bamboo Village", 920, 658, "Take no Mura"],
      ["Nadeshiko Village", 1193, 826, "Nadeshiko no Sato"],
      ["Rōran", 206, 1028, "Garden of Ryūmyaku"],
      ["Degarashi Port", 793, 1221],
      ["Todoroki Great Shrine", 1335, 1258, "Todoroki Shrine"],
      ["Modoroki Shrine", 1144, 979],
      ["Nagi Island", 1180, 950],
      ["Ouza Island", 1330, 1100],
      ["Jiro Island", 822, 1482],
      ["Keishi", 756, 771]
    ])
  ],
  konoha: [
    ...list("great", [
      ["Hokage Tower", 720, 227, "Hokage's Office|Hokage Office|Hokage Residence|Mission Desk|Mission Assignment Desk"],
      ["Konoha Ninja Academy", 648, 268, "Ninja Academy|Academy"],
      ["Konoha Hospital", 639, 342, "Hospital"],
      ["Ichiraku Ramen", 696, 694, "Ramen Ichiraku|Ichiraku"],
      ["East Gate", 1246, 703],
      ["South Gate", 750, 1180],
      ["West Gate", 244, 703]
    ]),
    ...list("land", [
      ["Hyūga Compound", 961, 337, "Hyuuga|Hyuga"],
      ["Uchiha Compound", 364, 500, "Uchiha"],
      ["Inuzuka Compound", 1111, 543, "Inuzuka"],
      ["Akimichi Compound", 1095, 836, "Akimichi"],
      ["Nara Compound", 1022, 985, "Nara Clan|Nara District|Nara"],
      ["Yamanaka Compound", 895, 1090, "Yamanaka Clan|Yamanaka District|Yamanaka"],
      ["Aburame Compound", 379, 930, "Aburame"]
    ]),
    ...list("site", [
      ["Hokage Monument", 680, 195, "Hokage Rock|Hokage Faces|Stone Faces"],
      ["Konoha Hot Springs", 528, 265, "Hot Springs|Onsen|Bathhouse"],
      ["Chūnin Exam Stadium", 542, 413, "Chūnin Exam Finals Stadium|Circular Arena|Battle Arena"],
      ["Market District", 743, 720, "Marketplace|Market"],
      ["Yamanaka Flowers", 903, 1065, "Yamanaka Flower Shop"],
      ["Konoha Library", 556, 546, "Library"],
      ["Dango Shop", 637, 941],
      ["Konoha Cemetery", 490, 1060, "Cemetery|Memorial Cemetery"],
      ["Intelligence Division", 721, 343, "Interrogation Division"],
      ["Police Force Building", 441, 502, "Military Police"],
      ["Higurashi Weaponry", 757, 660, "Weapon Shop"],
      ["Konoha Travel Supplies", 742, 1130],
      ["Naka River", 1000, 730]
    ])
  ]
};
var plain = (s) => ` ${s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim()} `;
var INDEX = Object.fromEntries(Object.keys(PLACES).map((l) => [l, PLACES[l].flatMap((p) => [p.name, ...p.also].map((n) => ({ key: plain(n), p }))).sort((a, b) => b.key.length - a.key.length)]));
var findPlace = (layer, text) => {
  const t = plain(text);
  return INDEX[layer].find((e) => t.includes(e.key))?.p ?? null;
};
function locate(layer, path) {
  const from = layer === "konoha" ? path.findIndex((s) => findPlace("world", s)?.name === "Konohagakure") + 1 : 0;
  if (layer === "konoha" && from === 0)
    return null;
  for (let i = path.length - 1;i >= from; i--) {
    const place = findPlace(layer, path[i]);
    if (place)
      return { place, exact: i === path.length - 1 };
  }
  return null;
}
var TRAVEL = {
  "Land of Waves": "2–3 days on foot at civilian pace",
  "Great Naruto Bridge": "2–3 days on foot at civilian pace",
  Sunagakure: "about 3 days at shinobi pace",
  Kumogakure: "4–5 days",
  "Land of Iron": "4–6 days across mountain passes"
};

// src/frontend/map-data.ts
var MAP_PATHS = {
  world: {
    land: "M454 36L830 36L842 38L860 54L860 66L842 80L840 98L816 122L802 120L802 132L798 136L800 148L816 166L822 166L828 158L846 160L850 168L860 164L862 154L858 148L850 146L850 134L864 136L878 154L878 170L872 176L838 192L840 212L830 224L830 236L840 242L840 250L844 252L842 264L832 274L810 276L804 270L804 254L808 250L806 234L788 230L780 238L774 238L756 224L744 224L738 230L740 238L754 240L768 256L766 296L778 306L780 312L780 324L772 332L772 340L782 350L786 360L786 378L782 386L786 414L772 432L756 434L732 444L730 460L720 472L720 480L724 484L754 482L764 486L792 456L832 456L836 460L844 460L860 448L874 450L882 446L896 430L908 428L912 422L922 418L928 402L936 394L954 394L962 386L970 372L974 356L972 346L944 352L934 366L922 366L914 374L916 388L908 398L890 398L882 394L878 388L878 378L892 354L908 346L932 342L934 328L940 322L970 320L974 326L984 324L988 316L988 292L984 280L984 266L988 260L984 246L986 228L992 210L1014 192L1014 184L1004 178L996 158L992 156L992 144L998 138L998 116L1008 106L1028 108L1032 98L1040 92L1078 98L1084 104L1084 118L1108 120L1114 134L1126 120L1142 118L1154 130L1154 144L1174 140L1180 134L1188 106L1204 92L1214 94L1222 108L1232 116L1244 114L1262 96L1286 96L1296 92L1310 108L1308 124L1314 140L1314 152L1322 158L1340 188L1360 192L1366 206L1376 216L1376 228L1368 238L1354 238L1344 224L1338 242L1312 266L1284 264L1280 268L1260 270L1240 280L1240 300L1236 304L1236 318L1232 324L1232 350L1246 378L1246 398L1238 418L1238 430L1224 448L1226 466L1210 480L1208 486L1190 490L1170 502L1162 500L1152 488L1146 488L1132 504L1114 498L1098 498L1088 502L1068 502L1064 506L1064 510L1078 520L1084 520L1092 508L1108 512L1114 520L1114 528L1108 536L1128 544L1132 552L1132 568L1118 586L1090 594L1082 602L1080 620L1074 626L1066 626L1056 634L1034 634L1028 624L1022 622L1006 644L992 650L992 656L1000 658L1004 652L1016 648L1024 658L1024 678L1014 690L1002 696L994 694L986 680L980 682L982 704L974 714L972 738L950 754L936 754L928 746L926 736L928 728L938 720L938 714L928 700L918 696L912 698L914 712L918 716L918 742L912 750L912 758L918 760L926 772L902 792L896 804L896 820L910 834L928 834L934 828L968 816L978 808L1002 808L1014 800L1024 800L1032 806L1052 806L1058 810L1060 818L1066 820L1074 802L1090 798L1100 810L1102 826L1110 826L1120 812L1132 812L1144 818L1152 830L1150 852L1134 872L1124 872L1098 850L1094 840L1082 840L1062 828L1046 848L1036 850L1030 858L984 862L974 874L948 886L922 918L904 918L892 924L880 944L838 974L822 1008L822 1048L814 1054L788 1082L788 1118L784 1124L784 1132L788 1136L788 1172L812 1190L812 1224L816 1238L810 1254L812 1264L824 1276L840 1284L840 1288L848 1294L854 1312L870 1332L874 1356L878 1360L878 1374L870 1380L810 1382L788 1362L762 1354L752 1336L752 1324L744 1318L732 1316L704 1288L702 1276L692 1262L694 1246L684 1226L682 1208L682 1168L674 1160L666 1138L664 1110L664 1076L682 1060L686 1044L690 1042L690 1024L696 1006L704 1000L710 988L720 986L728 978L744 940L758 932L766 912L788 894L810 888L818 880L826 880L836 868L834 858L798 856L774 866L758 862L700 862L696 878L680 888L674 906L666 914L648 914L608 932L578 928L568 946L550 962L550 972L558 978L574 1002L574 1028L570 1038L572 1062L556 1082L552 1116L544 1130L530 1142L530 1150L536 1154L538 1178L520 1200L476 1220L462 1244L450 1248L442 1256L426 1260L418 1274L392 1286L372 1312L344 1312L332 1318L302 1320L286 1312L250 1312L224 1300L162 1302L146 1308L118 1310L96 1300L62 1298L58 1294L42 1292L36 1286L36 196L42 186L66 178L72 170L78 170L84 162L92 160L98 150L140 146L148 136L168 126L176 108L212 108L220 114L260 120L304 116L310 124L316 124L318 128L342 138L362 156L372 156L392 172L402 174L416 188L450 196L464 206L464 210L472 216L476 230L484 238L492 240L500 254L490 332L480 346L484 360L508 376L518 376L526 368L578 374L584 382L584 396L580 406L566 416L592 420L604 428L630 428L644 424L664 398L662 374L666 368L686 352L702 346L712 330L726 318L746 316L746 312L738 306L716 302L708 294L708 284L718 274L718 254L710 254L700 262L700 278L696 280L696 290L692 294L678 292L664 274L628 276L620 258L606 262L596 252L594 242L602 236L600 228L590 232L568 230L542 218L532 208L520 190L522 174L510 166L500 134L496 134L478 154L464 158L450 134L452 120L444 108L444 102L452 96L452 90L444 84L440 74L442 60L452 54L452 48L440 40ZM902 102L914 104L922 110L926 120L924 134L904 140L896 134L896 126L886 122L880 130L860 126L860 110L866 104L884 104L888 110L896 110ZM356 128L376 134L382 140L380 148L370 148L356 140ZM1078 136L1062 152L1046 158L1044 166L1064 174L1072 182L1086 182L1092 180L1098 174L1100 164L1112 156L1112 146L1104 144L1094 152L1086 152L1080 146ZM878 194L890 194L896 200L896 204L908 214L910 228L894 246L872 248L870 252L860 252L854 244L850 244L846 240L844 222L850 214L858 212L868 198ZM622 290L636 294L644 302L644 320L634 330L626 330L610 312L612 300ZM1436 386L1450 386L1462 394L1468 394L1480 408L1516 412L1550 410L1574 426L1614 434L1634 446L1654 452L1656 456L1664 454L1670 440L1688 422L1702 422L1716 414L1750 408L1754 404L1788 408L1792 412L1822 420L1836 436L1860 450L1862 466L1848 484L1848 492L1864 506L1866 512L1878 516L1894 516L1898 504L1912 494L1914 486L1924 476L1946 466L1964 466L1986 458L2012 464L2026 474L2026 482L2022 484L2024 510L2036 520L2044 520L2050 514L2052 494L2060 486L2066 488L2066 642L2058 652L2058 668L2046 686L2048 698L2056 698L2060 692L2066 694L2066 756L2062 760L2054 760L2044 770L2004 770L1990 760L1982 744L1962 750L1932 744L1924 752L1906 758L1902 764L1892 764L1870 776L1826 776L1810 770L1796 758L1790 724L1774 722L1762 716L1756 706L1748 706L1742 698L1728 698L1714 690L1680 688L1676 704L1662 712L1656 720L1634 722L1598 682L1546 686L1538 702L1540 720L1536 744L1534 758L1520 772L1494 780L1474 780L1468 784L1434 780L1424 798L1382 808L1374 826L1360 834L1346 834L1340 830L1332 814L1332 800L1308 800L1304 794L1298 794L1284 806L1284 810L1302 812L1310 820L1314 828L1314 852L1308 862L1292 866L1276 856L1270 830L1216 834L1198 852L1182 850L1170 842L1162 834L1162 828L1172 814L1192 804L1188 798L1190 788L1174 778L1176 762L1170 756L1172 742L1162 740L1152 732L1144 732L1122 708L1122 702L1132 692L1134 678L1140 674L1168 672L1182 678L1188 686L1188 696L1192 702L1200 702L1202 698L1220 692L1248 690L1252 686L1266 688L1282 700L1286 686L1292 680L1306 674L1318 674L1328 682L1330 698L1314 720L1296 718L1294 726L1300 728L1308 740L1320 736L1340 738L1350 750L1344 774L1352 776L1356 772L1360 754L1404 722L1410 702L1406 678L1430 664L1422 618L1422 578L1426 564L1400 564L1392 558L1380 558L1364 540L1348 542L1330 534L1322 526L1318 460L1326 446L1340 438L1348 438L1356 428L1360 428L1376 406L1390 400L1404 400L1416 392L1426 392ZM978 520L962 528L868 528L866 534L854 542L856 560L870 576L872 598L880 602L892 600L916 616L942 612L966 622L976 606L986 606L994 612L998 600L1008 592L1016 592L1022 598L1022 606L1028 608L1032 594L1020 590L1016 584L1020 560L1028 544L1046 544L1052 536L1050 530L1044 530L1036 534L998 538L982 520ZM1116 758L1138 764L1150 774L1154 792L1144 806L1136 804L1108 808L1100 798L1102 776L1108 764ZM1352 850L1362 850L1378 858L1378 890L1368 912L1334 918L1318 920L1308 912L1312 874L1320 864L1326 864ZM1238 870L1264 878L1276 888L1280 926L1266 932L1244 932L1252 950L1252 960L1262 974L1286 974L1284 948L1292 940L1320 932L1332 934L1338 948L1338 968L1332 974L1332 984L1364 1016L1366 1026L1374 1036L1378 1054L1386 1064L1382 1090L1388 1094L1388 1118L1394 1124L1394 1138L1384 1152L1384 1160L1394 1178L1394 1200L1388 1210L1382 1246L1354 1262L1352 1274L1346 1280L1312 1290L1300 1276L1300 1238L1292 1228L1292 1180L1296 1176L1296 1166L1288 1158L1286 1146L1286 1122L1292 1114L1294 1094L1288 1086L1276 1080L1268 1054L1264 1052L1260 1040L1244 1028L1240 1016L1232 1016L1224 1024L1180 1024L1178 1028L1188 1034L1186 1052L1172 1066L1150 1068L1132 1046L1136 1030L1144 1022L1156 1020L1148 1012L1142 998L1134 998L1126 1006L1100 1006L1086 1000L1084 986L1062 986L1056 978L1056 964L1062 960L1062 948L1068 936L1084 924L1078 904L1078 890L1088 878L1096 874L1114 876L1126 884L1130 896L1136 900L1158 900L1162 904L1172 904L1180 914L1202 914L1234 930L1236 924L1220 910L1220 894L1224 892L1228 878ZM570 1122L586 1122L594 1130L594 1140L582 1148L578 1152L570 1152L562 1146L562 1130ZM1352 1310L1364 1310L1370 1318L1368 1348L1364 1358L1392 1358L1398 1364L1398 1382L1384 1390L1376 1390L1364 1382L1364 1358L1346 1360L1336 1350L1338 1326ZM928 1352L938 1352L948 1364L948 1376L934 1384L924 1382L914 1372L916 1360ZM1092 1386L1118 1394L1122 1398L1122 1406L1134 1412L1134 1420L1124 1432L1104 1434L1100 1430L1060 1422L1054 1416L1054 1410L1060 1406L1064 1394ZM1200 1426L1214 1430L1220 1436L1222 1448L1222 1454L1214 1462L1206 1464L1190 1460L1184 1444L1184 1438ZM832 1440L844 1440L864 1454L858 1492L866 1498L866 1512L856 1520L840 1522L818 1516L788 1510L780 1502L780 1488L774 1476L780 1468L794 1466L800 1460L816 1462L820 1450ZM994 1456L1004 1456L1030 1470L1062 1470L1070 1466L1082 1466L1086 1470L1126 1468L1142 1474L1156 1486L1156 1504L1148 1520L1130 1532L1128 1546L1118 1562L1088 1586L1072 1592L1068 1602L1050 1614L1026 1618L982 1592L956 1596L946 1604L930 1604L916 1598L900 1578L898 1562L902 1558L902 1522L930 1498L962 1498L968 1492L968 1484L978 1468ZM1392 1534L1406 1534L1420 1546L1424 1554L1418 1568L1422 1586L1416 1594L1406 1598L1406 1610L1394 1628L1382 1634L1368 1634L1356 1626L1350 1620L1348 1608L1356 1600L1354 1584L1378 1570L1378 1556ZM1202 1542L1218 1542L1226 1546L1234 1558L1240 1578L1240 1586L1230 1598L1212 1598L1184 1598L1176 1592L1172 1580L1174 1570ZM718 1556L738 1558L752 1568L756 1578L756 1588L748 1596L726 1606L706 1606L696 1600L688 1588L688 1580L706 1562ZM964 1606L984 1612L990 1618L990 1628L984 1634L982 1646L974 1648L962 1648L954 1640L948 1624L948 1614ZM1150 1642L1156 1642L1164 1654L1172 1656L1180 1664L1184 1684L1168 1700L1168 1706L1160 1716L1152 1720L1134 1718L1124 1714L1116 1704L1114 1676L1124 1672L1130 1680L1142 1680L1144 1670L1136 1664L1136 1652ZM1324 1658L1336 1658L1344 1666L1360 1670L1382 1688L1382 1696L1372 1718L1366 1722L1350 1722L1312 1722L1292 1704L1294 1680ZM710 1674L736 1674L748 1680L756 1690L772 1692L784 1702L816 1692L832 1694L842 1702L858 1702L866 1714L866 1720L862 1722L706 1722L698 1714L696 1686ZM520 1676L526 1676L542 1686L548 1696L544 1714L526 1722L514 1720L498 1706L498 1694L504 1684Z",
    borders: "M288 635L265 611L249 607L196 613L158 627L77 678L71 678M288 635L321 655L341 661L357 670L403 678L413 683M413 683L425 686L449 705L475 713M475 712L479 733L487 744L487 759L495 767L498 778L511 789L517 831L513 864L508 878L508 898L513 904L520 905L534 921L524 939L520 955L522 962L543 961M928 899L920 892L915 857L918 848L914 840M864 458L865 462L873 467L879 500L889 501L896 506L898 522M775 482L780 491L792 499L810 509L816 509L822 519L823 529L829 537L836 539L838 547L850 559M757 488L747 525L750 548L761 563L771 570M771 570L775 573L789 572L798 575L802 582L799 593L810 611L834 610L851 619L859 634L868 635L892 660L895 667L891 681L893 689L901 693L903 692M672 556L694 569L735 567L747 572L755 572L757 569L771 570M672 556L672 548L680 542L685 525L699 519L702 512L700 506L703 500L708 498L718 487M638 563L643 590L642 607L650 615L647 632L638 644L598 669L575 670L551 665L535 671L532 670M637 563L642 561L649 565L653 557L662 552L665 556L673 557M637 563L626 571M626 571L626 561L623 559L626 549L625 542L619 537L623 524L620 496L627 460L625 437M625 571L609 576L595 574L581 566L573 566L556 559L550 559L548 563L540 561M540 560L539 557L535 556L528 541M528 541L534 532L529 523L535 511L533 499L539 489L543 475L550 468L545 452L552 442L551 429L556 423M528 541L517 545L499 563L493 573L486 578L472 580L459 588M459 588L439 600L427 600L415 609L405 610L387 617M387 617L334 613L316 605L308 604L302 607M288 635L302 607M302 607L297 600L295 591L287 582L280 579L269 559L231 551L218 556L193 553L188 556L164 557M164 557L164 550L172 547L176 537L171 512L171 498L166 487L148 467L118 440M118 440L125 411L137 382L134 378L137 358L141 349L137 327L144 316L145 307L140 287L140 277L148 246L146 223L158 211L158 194L166 187L180 161L179 147L171 117M118 440L99 442L86 439L77 443L67 452L41 468L36 479L53 481L61 488L52 509L46 544L42 554L34 560M60 623L65 619L76 616L84 620L91 620L103 615L120 613L124 607L137 601L141 596L149 592L160 595L170 592L164 557M629 913L636 876L629 825L626 818L610 796L610 787L596 773L595 760L587 748L562 746L543 730L530 723L520 696M474 712L480 713L495 709L503 703L511 702L520 696M520 696L532 670M532 670L527 650M527 650L516 636L524 626L515 603L515 593L516 588L534 574L540 560M527 651L496 656L489 655L474 649L463 641L464 635L461 619L466 615L461 608L461 600L464 594L459 587M404 678L408 663L406 655L402 646L394 646L392 630L385 621L387 616M815 1007L810 1008L801 1002L793 1012L772 1013L763 1009L743 970L737 967M638 563L637 563"
  },
  konoha: {
    wall: "M489 251L434 288L376 347L327 413L286 483L252 604L246 675L251 688L252 720L258 750L257 773L273 833L288 877L301 908L367 998L424 1051L433 1065L451 1074L498 1105L530 1118L573 1140L651 1162L741 1174L777 1175L810 1173L839 1162L880 1154L920 1140L951 1133L978 1119L1047 1074L1101 1024L1165 933L1215 841L1236 745L1239 718L1238 660L1242 640L1231 609L1232 579L1224 553L1219 526L1206 498L1190 472L1172 433L1169 421L1149 402L1138 381L1128 368L1113 357L1100 336L1081 318L1065 311L1018 267L984 252L941 228L863 200Z",
    districts: "M846 204L824 306L832 337L845 370L854 409L881 427L886 436L907 456L949 489L983 466L1014 450L1032 436L1092 401L1123 378L1107 359L1095 349L1067 314L1054 311L1043 297L1024 288L1008 271L988 261L966 245L923 224L892 217L861 204L846 204ZM305 470L295 495L288 521L275 547L269 572L264 604L259 689L316 647L336 624L374 593L423 546L481 500L518 463L534 454L535 450L483 425L397 394L361 378L353 380L350 393L335 409L311 465L305 470ZM299 869L315 907L339 940L365 982L411 1032L447 988L450 981L450 957L444 921L388 898L374 886L347 855L299 869ZM850 1083L862 1151L886 1148L972 1110L950 1052L930 1009L922 1014L886 1053L880 1056L858 1078L850 1083ZM978 1106L970 1093L954 1053L919 980L978 892L1027 867L1154 942L1142 963L1092 1022L1051 1058L978 1106ZM1110 909L1003 846L999 839L1054 758L1114 763L1127 766L1130 777L1139 856L1138 870L1120 901L1110 909ZM1073 652L1040 595L1034 577L1009 530L1049 500L1069 482L1108 455L1123 439L1153 416L1178 459L1203 520L1220 587L1226 634L1104 651L1073 652Z",
    streets: "M750 1169L751 1091L748 1069L750 1006L747 956M739 521L738 434L735 403L737 347L732 286M747 956L747 903L744 887L746 853M745 839L743 729M741 675L739 536M739 536L739 529M739 521L739 529M741 675L743 701M743 729L743 701M750 1169L673 1093L637 1061M637 1061L614 1043L607 1033L552 982L548 975L537 969L517 948M564 1131L637 1061M517 948L507 951L502 956L481 985L464 1003L456 1018L437 1033L428 1046M517 948L493 926M517 948L636 950L715 956L747 956M747 956L831 876M831 876L827 865M831 876L872 862L878 856L907 845M907 845L919 859L927 873L941 885L968 919L972 929L985 945M985 945L850 951M850 951L813 951L747 956M637 1061L747 956M750 1169L794 1132L823 1101L832 1095L879 1048M879 1048L861 995L850 951M879 1048L933 994L943 987L971 959L976 951L985 945M985 945L995 977L1000 1007L1005 1015L1015 1061L1020 1070L1020 1078M763 894L746 897M860 858L859 865M870 853L878 856M637 941L636 950M642 951L640 960M493 967L500 974M965 964L972 971M933 994L937 1003",
    river: "M1408 120L1393 160L1376 222L1359 270L1332 308L1303 404L1282 437L1257 454L1209 467L1182 484L1165 498L1158 508L1154 519L1155 565L1146 595L1133 615L1115 653L1102 666L1079 671L1051 683L1031 698L1016 718L988 735L972 738L962 745L948 747L928 746L916 756L909 768L902 782L894 811L884 833L875 840L835 858L796 859L747 849L720 839L617 832L608 841L603 851L580 850L559 877L531 879L513 884L493 918L456 950L444 956L421 962L360 966L345 965L309 975L297 981L260 989L243 998L221 1004L172 1031L159 1046L116 1113L90 1129L34 1130L1 1144",
    buildings: "M550 422L540 424L533 418L536 406L540 404L549 405L552 411L550 422ZM434 503L448 507L450 501L437 496L434 503ZM711 236L720 242L730 240L748 223L746 218L727 213L716 215L710 221L702 224L702 233L711 236ZM770 218L774 229L795 222L798 229L798 240L809 241L811 231L809 218L800 205L770 218ZM715 387L729 387L729 353L718 353L714 381L715 387Z"
  }
};

// src/frontend/map.ts
var esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
var SIZE = { world: { w: 2100, h: 1757 }, konoha: { w: 1409, h: 1336 } };
var NAME = { world: "World", konoha: "Konohagakure" };
var here = (i, layer) => locate(layer, i.header.place);
var layerOf = (i, ui) => ui.layer ?? (here(i, "konoha") ? "konoha" : "world");
function road(i) {
  const [a, b] = i.header.transit.split("→").map((x) => findPlace("world", x));
  return a && b && a !== b ? [a, b] : null;
}
var FULL = { world: 2100, konoha: 1409 };
var START = { world: 820, konoha: 1409 };
var MIN = 220;
var TALL = 0.88;
function clampView(layer, v) {
  const w = Math.max(MIN, Math.min(FULL[layer], v.w));
  const hold = (at, half, size) => half * 2 >= size ? size / 2 : Math.max(half, Math.min(size - half, at));
  return { w, x: hold(v.x, w / 2, SIZE[layer].w), y: hold(v.y, w * TALL / 2, SIZE[layer].h) };
}
function viewOf(i, ui) {
  const layer = layerOf(i, ui);
  if (ui.view)
    return ui.view;
  const at = here(i, layer)?.place;
  const way = layer === "world" ? road(i) : null;
  if (way) {
    const [a, b] = way;
    return clampView(layer, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, w: Math.max(500, Math.hypot(a.x - b.x, a.y - b.y) * 1.7) });
  }
  if (at && layer === "world")
    return clampView(layer, { x: at.x, y: at.y, w: START[layer] });
  return { x: SIZE[layer].w / 2, y: SIZE[layer].h / 2, w: at || layer === "konoha" ? START[layer] : FULL[layer] };
}
function applyView(svg, v, box) {
  const width = box.width || 396;
  const h = v.w * (box.height || 330) / width;
  svg.setAttribute("viewBox", `${(v.x - v.w / 2).toFixed(1)} ${(v.y - h / 2).toFixed(1)} ${v.w.toFixed(1)} ${h.toFixed(1)}`);
  const unit = v.w / width;
  svg.style.setProperty("--u", unit.toFixed(3));
  svg.dataset.zoom = unit > 3.4 ? "far" : unit > 1.45 ? "mid" : "near";
  declutter(svg, unit);
}
var RANK = ["here", "pick", "been", "k-great", "k-hidden", "k-land", "k-site"];
function declutter(svg, unit) {
  const zoom = svg.dataset.zoom;
  const world = svg.classList.contains("l-world");
  const marks = [...svg.querySelectorAll(".p")].map((g) => ({ g, rank: RANK.findIndex((c) => g.classList.contains(c)), x: Number(g.dataset.x) / unit, y: Number(g.dataset.y) / unit })).filter((m) => !world || m.rank < (zoom === "far" ? 4 : zoom === "mid" ? 6 : 7));
  const isArea = (g) => !!g.querySelector(".area");
  const taken = marks.filter((m) => !isArea(m.g)).map(({ g, x, y }) => ({ g, box: [x - 5, y - 5, x + 5, y + 5] }));
  for (const { g, x, y } of marks.sort((a, b) => a.rank - b.rank)) {
    const wide = g.dataset.place.length * 6.7;
    const box = isArea(g) ? [x - wide / 2, y - 7, x + wide / 2, y + 7] : [x + 6, y - 7, x + 8 + wide, y + 7];
    const clash = taken.some((t) => t.g !== g && t.box[0] < box[2] && t.box[2] > box[0] && t.box[1] < box[3] && t.box[3] > box[1]);
    g.classList.toggle("mute", clash);
    if (!clash)
      taken.push({ g, box });
  }
}
function trail(i, layer) {
  const out = [];
  for (const stop of i.journey) {
    const place = locate(layer, stop.path)?.place;
    if (place && out.at(-1)?.place !== place)
      out.push({ place, stop });
  }
  return out;
}
function mark(p, layer, cls) {
  const area = layer === "world" ? p.kind === "great" || p.kind === "land" : p.kind === "land";
  const inner = area ? `<circle class="hit" r="13"/><text class="area" text-anchor="middle" y="4">${esc(p.name)}</text>` : `<circle class="hit" r="11"/><circle class="dot" r="${p.kind === "site" ? 3 : 4.5}"/><text x="8" y="4">${esc(p.name)}</text>`;
  return `<g class="p k-${p.kind} ${cls}" data-place="${esc(p.name)}" data-x="${p.x}" data-y="${p.y}" role="button" tabindex="0" aria-label="${esc(p.name)}" transform="translate(${p.x} ${p.y})"><g class="s">${inner}</g></g>`;
}
function svg(i, ui) {
  const layer = layerOf(i, ui);
  const at = here(i, layer)?.place ?? null;
  const steps = trail(i, layer);
  const been = new Set(steps.map((s) => s.place));
  const base = layer === "world" ? `<path class="shore" d="${MAP_PATHS.world.land}"/><path class="land" fill-rule="evenodd" d="${MAP_PATHS.world.land}"/><path class="border" d="${MAP_PATHS.world.borders}"/>` : `<path class="wall" d="${MAP_PATHS.konoha.wall}"/><path class="quarter" d="${MAP_PATHS.konoha.districts}"/><path class="street" d="${MAP_PATHS.konoha.streets}"/><path class="river" d="${MAP_PATHS.konoha.river}"/><path class="house" d="${MAP_PATHS.konoha.buildings}"/>`;
  const way = layer === "world" ? road(i) : null;
  const line = steps.length > 1 ? `<polyline class="trail" points="${steps.map((s) => `${s.place.x},${s.place.y}`).join(" ")}"/>` : "";
  const going = way ? `<line class="going" x1="${way[0].x}" y1="${way[0].y}" x2="${way[1].x}" y2="${way[1].y}"/>` : "";
  const me = at ?? (way ? { x: (way[0].x + way[1].x) / 2, y: (way[0].y + way[1].y) / 2 } : null);
  const order = [...PLACES[layer]].sort((a, b) => Number(a === at || a.name === ui.pick) - Number(b === at || b.name === ui.pick));
  return `<svg class="nlw-atlas__svg l-${layer}" role="group" aria-label="Map: ${NAME[layer]}">${base}${line}${going}
    ${order.map((p) => mark(p, layer, `${been.has(p) ? "been" : ""}${p === at || way?.includes(p) ? " here" : ""}${p.name === ui.pick ? " pick" : ""}`)).join("")}
    ${me ? `<g class="me" transform="translate(${me.x} ${me.y})"><g class="s"><path d="M0 -2C-9 -14 -12 -18 -12 -25a12 12 0 0 1 24 0c0 7-3 11-12 23z"/><circle cy="-25" r="5"/></g></g>` : ""}</svg>`;
}
function about(i, layer, name) {
  const p = PLACES[layer].find((x) => x.name === name);
  if (!p)
    return "";
  const at = here(i, layer)?.place;
  const days = [...new Set(i.journey.filter((s) => locate(layer, s.path)?.place === p && s.day !== null).map((s) => s.day))];
  const inKonoha = here(i, "world")?.place.name === "Konohagakure";
  const facts = [
    p === at ? "You're here." : days.length ? `You were here on Day ${days.slice(-6).join(", ")}.` : "Not visited yet.",
    inKonoha && layer === "world" && TRAVEL[p.name] ? `From Konohagakure: ${TRAVEL[p.name]}.` : "",
    p.about ? "The position is approximate." : ""
  ];
  return `<div class="nlw-atlas__about" role="status"><b>${esc(p.name)}</b><span>${esc(facts.filter(Boolean).join(" "))}</span></div>`;
}
function renderMap(i, ui) {
  const layer = layerOf(i, ui);
  const h = i.header;
  const found = here(i, layer);
  const step = (act, label, text) => `<button type="button" class="nlw-btn" data-act="${act}" aria-label="${label}" title="${label}">${text}</button>`;
  const seg = (l) => `<button type="button" class="nlw-seg" data-act="map.layer" data-layer="${l}" aria-pressed="${layer === l}">${NAME[l]}</button>`;
  const finest = h.place.at(-1) ?? "";
  const note = h.transit ? layer === "world" && !road(i) ? `On the road: ${h.transit}. This route isn't on the map.` : "" : !found ? layer === "konoha" ? here(i, "world")?.place.name === "Konohagakure" ? `${finest} isn't marked on this map.` : "You're not in Konohagakure." : finest ? `${finest} isn't marked on this map.` : "" : found.exact ? "" : `${finest} isn't marked, so the pin shows ${found.place.name}.`;
  const stops = [...i.journey].reverse().slice(0, 30);
  return `<div class="nlw-segs">${seg("world")}${seg("konoha")}</div>
    <div class="nlw-atlas" data-map>${svg(i, ui)}<div class="nlw-atlas__tools">${step("map.in", "Zoom in", "+")}${step("map.out", "Zoom out", "−")}${step("map.me", "Centre on you", "◎")}</div></div>
    ${ui.pick ? about(i, layer, ui.pick) : ""}${note ? `<p class="nlw-lead nlw-dim">${esc(note)}</p>` : ""}
    <h3 class="nlw-h">Journey</h3>${stops.length ? stops.map((s) => `<div class="nlw-row"><span class="nlw-k">${s.day === null ? "" : `Day ${s.day}`}</span><span class="nlw-v">${esc(s.transit ? `On the road: ${s.transit}` : s.path.join(" → "))}</span></div>`).join("") : `<p class="nlw-empty">Places show here as you visit them.</p>`}`;
}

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
var TABS = ["status", "sheet", "jutsu", "map", "world", "saves"];
var esc2 = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var btn = (act, label, data = {}, cls = "") => `<button type="button" class="nlw-btn ${cls}" data-act="${act}"${Object.entries(data).map(([k, v]) => ` data-${k}="${esc2(v)}"`).join("")}>${esc2(label)}</button>`;
var head = (title, action = "") => `<h3 class="nlw-h">${esc2(title)}<span class="nlw-gap"></span>${action}</h3>`;
var row = (k, v) => v ? `<div class="nlw-row"><span class="nlw-k">${esc2(k)}</span><span class="nlw-v">${esc2(v)}</span></div>` : "";
var empty = (text) => `<p class="nlw-empty">${esc2(text)}</p>`;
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
  return `<div class="nlw-g nlw-g--${cls}${state}"><span class="nlw-g__t" role="meter" aria-label="${esc2(label)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${now}"><span><i style="width:${fill}"></i></span></span>
    <span class="nlw-g__n">${esc2(label)} <b>${now}</b>/${max}${d ? ` <em class="${d > 0 ? "up" : "down"}">${d > 0 ? "+" : "−"}${Math.abs(d)}</em>` : ""}</span></div>`;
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
  return `<div class="nlw-hud">${CREST}<div><div class="nlw-hud__top"><span class="nlw-hud__name">${esc2(h?.name || "Living World")}</span>
    ${h && h.day !== null ? `<span class="nlw-day">Day ${h.day}${time ? `, ${time}` : ""}</span>` : ""}
    ${h ? `<button type="button" class="nlw-icon" data-act="edit" data-target="vitals" aria-label="Correct HP and chakra" title="Correct HP and chakra">✎</button>` : ""}
    <button type="button" class="nlw-icon" data-act="collapse" aria-label="Minimize" title="Minimize">–</button></div>${bars}</div></div>`;
}
function renderPill(msg) {
  const h = msg?.view.state.header;
  const text = h ? [h.day === null ? "" : `Day ${h.day}`, h.hp ? `HP ${h.hp.now}` : "", h.chakra ? `Chakra ${h.chakra.now}` : ""].filter(Boolean).join(" · ") : "Living World";
  return `<button type="button" class="nlw-pill" data-act="expand" aria-label="Open Living World">${CREST}<span>${esc2(text)}</span></button>`;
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
  const list = h.wounds.length ? h.wounds.map((w) => `<li><span class="nlw-tag nlw-tag--${WOUND_CLASS[w.tag]}">${w.tag}</span> ${esc2(w.text)}<div class="nlw-small">${WOUND_RULES[w.tag]}</div></li>`).join("") : `<li class="nlw-dim">No wounds.</li>`;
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
    <div><b>${esc2(c.name)}</b>${c.effect ? `<div class="nlw-small">${esc2(c.effect)}</div>` : ""}${c.detail ? `<div class="nlw-small nlw-dim">${esc2(c.detail)}</div>` : ""}</div></li>`;
function fighter(f) {
  const bar = (label, cls, pool, band, bands) => {
    if (!pool && !band)
      return "";
    const at = pool ? pool.now / Math.max(1, pool.max) : bands.includes(band) ? bands.indexOf(band) / (bands.length - 1) : 0;
    return `<div class="nlw-fight__b ${cls}"><span>${label}</span><span class="nlw-track">${pool || bands.includes(band) ? `<i style="width:${Math.round(Math.min(1, at) * 100)}%"></i>` : ""}</span><span>${pool ? `${pool.now}/${pool.max}` : esc2(band)}</span></div>`;
  };
  return `<li><b>${esc2(f.name)}</b>${bar("Body", "hp", f.hp, f.body, BODY_BANDS)}${bar("Chakra", "ck", f.chakra, f.reserve, CHAKRA_BANDS)}
    ${f.tags.length ? `<div class="nlw-chips">${f.tags.map((x) => `<span class="out">${esc2(x)}</span>`).join("")}</div>` : ""}${f.notes.length ? `<div class="nlw-small">${esc2(f.notes.join("; "))}</div>` : ""}</li>`;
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
  return `<svg class="nlw-wheel" viewBox="0 0 340 264" role="img" aria-label="${esc2(STATS.map((s) => `${STAT_NAME[s]} ${now(s)}`).join(", "))}">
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
  const list = [...rolls].reverse().slice(0, 8).map((r) => `<li class="nlw-roll"><span>${esc2(r.sum)}${r.against ? ` <b>vs ${esc2(r.against)}</b>` : ""}</span>${r.result ? `<span class="nlw-tag ${/success/i.test(r.result) ? "nlw-tag--healed" : /fail|complication/i.test(r.result) ? "nlw-tag--raw" : ""}">${esc2(r.result)}</span>` : ""}</li>`).join("");
  return `${head("Dice / Stat Block Mode", say("Drop Dice Mode", "Turn off"))}<p class="nlw-lead nlw-dim">Roll d20 + twice the stat against 10 routine, 15 hard, 20 expert or 25 heroic.</p>${list ? `<ul>${list}</ul>` : empty("No rolls yet.")}`;
}
function sheet(msg, ui) {
  const { state, effective } = msg.view;
  const h = state.header;
  const total = STATS.reduce((n, s) => n + (h.stats[s] ?? 0), 0);
  const statForm = form("stats", "Correct stats", `<div class="nlw-fields">${STATS.map((s) => `<label>${STAT_NAME[s]}<input type="number" name="${s}" min="0.5" max="5" step="0.5" value="${h.stats[s] ?? 0.5}"></label>`).join("")}</div>`);
  const styles = h.styles.map((s) => `<div class="nlw-style"><b>${esc2(s.name)}</b><span class="nlw-cells" role="img" aria-label="Progress ${s.progress ?? 0} of 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < (s.progress ?? 0) ? "on" : ""}"></i>`).join("")}</span><span>${s.rank}</span></div>`).join("");
  const stats = !state.dice ? "" : ui.editing === "stats" ? statForm : head(`Stats ${total}/40`, btn("edit", "Edit", { target: "stats" })) + (Object.keys(h.stats).length ? wheel(h, effective) : empty("The header has no Sheet line yet."));
  return `${stats}
    ${dice(msg)}
    ${head("Styles")}${styles || empty("No styles listed.")}
    ${head("Identity")}${row("Reserve", [h.tier, h.control && `${h.control} control`].filter(Boolean).join(", "))}${row("Natures", h.natures.join(", "))}${row("About", h.identity.split(/ — /)[0].split("|").slice(1).map((x) => x.trim()).join(", "))}${row("Loyal to", h.allegiance)}`;
}
function jutsuForm(j, shelf) {
  const opt = (list, v) => list.map((x) => `<option${x === v ? " selected" : ""}>${x}</option>`).join("");
  const val = (v) => esc2(String(v ?? ""));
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
var foundOptions = (results) => results.map((r) => `<option value="${esc2(r.name)}">${esc2([r.rank && `${r.rank}-rank`, r.nature].filter(Boolean).join(" · "))}</option>`).join("");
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
  const state = !j.learned ? "" : c.blocks.length ? `<div class="nlw-state nlw-bad">Can't cast: ${esc2(c.blocks.join("; "))}</div>` : `<div class="nlw-state ${c.risks.length ? "nlw-warn" : "nlw-good"}">${c.casts === null ? "Ready" : `${c.casts} cast${c.casts === 1 ? "" : "s"} left`}${c.risks.length ? `; ${esc2(c.risks.join("; "))}` : ""}</div>`;
  return `<li class="nlw-card" data-search-text="${esc2(`${j.name} ${j.nature} ${j.kind} ${j.stage}`.toLowerCase())}">
    <div class="nlw-card__h"><span class="nlw-rank r-${j.rank ?? "x"}">${j.rank ?? "?"}</span><b>${esc2(j.name)}</b>${j.stage === "Usable" ? "" : `<span class="nlw-tag nlw-tag--${j.stage.toLowerCase()}">${j.stage}</span>`}<span class="nlw-gap"></span>${btn("edit", "Edit", { target: `jutsu:${j.key}` })}</div>
    ${j.learned || j.base !== null ? cost : ""}${study}${state}
    ${row("Nature", j.nature)}${row("Seals", j.seals)}${row("From", j.from)}
    ${j.learned ? "" : `<div class="nlw-acts">${btn("line", "Study +1", { line: `STUDY ${j.name} +1` })}${j.study && j.study.done >= j.study.need ? btn("line", "Test cast done", { line: `JUTSU ${j.name} | Unstable` }, "nlw-btn--main") : ""}</div>`}</li>`;
}
function jutsu(msg, ui) {
  const all = msg.view.jutsu;
  const list = all.filter((j) => j.learned === (ui.shelf === "learned"));
  const seg = (id, label) => `<button type="button" class="nlw-seg" data-act="shelf" data-shelf="${id}" aria-pressed="${ui.shelf === id}">${label} ${all.filter((j) => j.learned === (id === "learned")).length}</button>`;
  return `<div class="nlw-segs">${seg("learned", "Learned")}${seg("stored", "Stored")}</div>
    ${ui.editing === "jutsu:new" ? jutsuForm(null, ui.shelf) : `<div class="nlw-tools"><input data-filter aria-label="Filter jutsu" placeholder="Filter" value="${esc2(ui.filter)}">${btn("edit", "Add", { target: "jutsu:new" }, "nlw-btn--main")}</div>`}
    ${list.length ? `<ul class="nlw-cards">${list.map((j) => jutsuCard(j, ui)).join("")}</ul>` : empty(ui.shelf === "learned" ? "No learned jutsu yet. Techniques on the header's Signature appear here." : "Nothing stored. Scrolls, techniques seen in play and jutsu being studied go here.")}`;
}
var kit = (gear) => gear.split(/,(?!\d)\s*/).filter((g) => !/×\s*\d+|^Ry[oō]\b/i.test(g)).join(", ");
var RECORD_HEAD = [["mission", "Missions"], ["undertaking", "Goals and promises"], ["bond", "Bonds"], ["knowledge", "Who knows what"], ["person", "People"], ["contract", "Summoning contracts"], ["bloodline", "Bloodline"], ["operation", "Operations"]];
function records(msg) {
  const s = msg.view.state;
  const line = (r) => {
    const title = r.kind === "mission" ? s.questTitles[r.id] || r.id : r.kind === "bond" ? `${r.id} → ${r.who}` : [r.id, r.who].filter(Boolean).join(", ");
    return `<li class="nlw-rec"><b>${esc2(title)}</b>${r.day ? `<span class="nlw-dim">${esc2(r.day)}</span>` : ""}<div>${esc2(r.state)}</div>${r.cause ? `<div class="nlw-small nlw-dim">${esc2(r.cause)}</div>` : ""}</li>`;
  };
  const newest = [...s.records].reverse();
  const groups = RECORD_HEAD.map(([kind, title]) => {
    const open = newest.filter((r) => r.kind === kind && r.open);
    const fresh = kind === "mission" ? s.header.quests.filter((q) => !s.records.some((r) => r.kind === "mission" && q.includes(r.id))) : [];
    return open.length + fresh.length ? `${head(title)}<ul>${fresh.map((q) => `<li class="nlw-rec"><b>${esc2(q)}</b></li>`).join("")}${open.map(line).join("")}</ul>` : "";
  }).join("");
  const done = newest.filter((r) => !r.open);
  return groups + (done.length ? `<details class="nlw-checks nlw-done"><summary>${done.length} closed</summary><ul>${done.map(line).join("")}</ul></details>` : "");
}
function world(msg) {
  const s = msg.view.state;
  const h = s.header;
  const log = [...s.log].reverse().slice(0, 40);
  const here = h.transit ? "On the road" : h.place.at(-1) ?? "";
  return `<div class="nlw-id"><b>${esc2(h.dateText.split("|").map((x) => x.trim()).join(", "))}</b></div>
    <div class="nlw-map"><div><b>${esc2(here)}</b><small>${esc2(h.transit || h.place.slice(0, -1).join(" → "))}</small></div></div>
    ${row("Phase", h.phase)}${row("Goal", h.objective)}${row("Chapter", h.chapter)}${row("Arc", h.token)}${row("Modes", h.modes)}
    ${head("Scene")}${row("Now", h.scene)}${row("Hooks", h.hooks)}${records(msg)}
    ${head("Gear")}${h.tools.length ? `<div class="nlw-chips">${h.tools.map((t) => `<span class="${t.count === 0 ? "out" : t.count <= 2 ? "few" : ""}">${esc2(t.name)} ×${t.count}${capacityOf(t.name) ? `<small>/${capacityOf(t.name)}</small>` : ""}</span>`).join("")}</div>` : ""}${row("Ryo", h.ryo === null ? "" : h.ryo.toLocaleString("en-US"))}${row("Kit", kit(h.gear))}${row("Party", h.party)}
    ${head("Ledger")}${log.length ? log.map((l) => `<div class="nlw-row"><span class="nlw-k">${esc2(l.day)}</span><ul class="nlw-v nlw-log">${splitLedger(l.text).map((x) => `<li>${esc2(x)}</li>`).join("")}</ul></div>`).join("") : empty("Lasting changes show here once the card writes a [LEDGER] line.")}`;
}
function saveCard(s, chatId, confirming) {
  const when = new Date(s.at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  return `<li class="nlw-card"><div class="nlw-card__h"><b>${esc2(s.label || s.place || "World State")}</b>${s.auto ? `<span class="nlw-tag">Auto</span>` : ""}${s.chatId === chatId ? "" : `<span class="nlw-tag">Other chat</span>`}</div>
    <div class="nlw-dim">${esc2([s.name, s.day === null ? "" : `Day ${s.day}`, s.place, when].filter(Boolean).join(" · "))}</div>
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
    ${edits.length ? head("Your edits") + edits.map((e) => `<div class="nlw-row nlw-row--act"><span class="nlw-v">${esc2(e.lines.join("; "))}${msg.unused.includes(e.id) ? `<div class="nlw-small nlw-dim">Not in use: made on another version of the reply</div>` : ""}</span>${btn("undo", "Undo", { id: e.id })}</div>`).join("") : ""}
    ${settings(msg.settings)}`;
}
function form(kind, title, inner, extra = "", data = {}) {
  return `<form class="nlw-form" data-form="${kind}"${Object.entries(data).map(([k, v]) => ` data-${k}="${esc2(v)}"`).join("")}><b>${esc2(title)}</b>${inner}<p class="nlw-bad" role="alert" hidden></p>
    <div class="nlw-acts"><button type="submit" class="nlw-btn nlw-btn--main">Save</button>${btn("cancel", "Cancel")}<span class="nlw-gap"></span>${extra}</div></form>`;
}
function render(msg, ui) {
  const past = msg.turn < msg.totalTurns;
  const has = !!msg.view.state.header;
  const checks = msg.view.checks.length && ui.tab !== "saves" ? `<details class="nlw-checks"><summary>${msg.view.checks.length} thing${msg.view.checks.length === 1 ? "" : "s"} to check</summary><ul>${msg.view.checks.map((c) => `<li>${esc2(c)}</li>`).join("")}</ul></details>` : "";
  const inner = ui.tab === "saves" ? saves(msg, ui) : !has ? empty("No World State in this chat yet. It appears after the Naruto card's first gameplay reply.") : ui.tab === "status" ? status(msg, ui) : ui.tab === "sheet" ? sheet(msg, ui) : ui.tab === "jutsu" ? jutsu(msg, ui) : ui.tab === "map" ? renderMap({ header: msg.view.state.header, journey: msg.view.state.journey }, ui.map) : world(msg);
  return `${ui.notice ? `<p class="nlw-note" role="status">${esc2(ui.notice)}</p>` : ""}${past ? `<p class="nlw-note">You're looking at an earlier reply. Edits apply to the latest one.</p>` : ""}${checks}<div role="tabpanel">${inner}</div>`;
}
var TAB_MARK = { status: ["体", "Status"], sheet: ["忍", "Sheet"], jutsu: ["術", "Jutsu"], map: ["地", "Map"], world: ["界", "World"], saves: ["録", "Saves"] };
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
var whereabouts = (m) => [m?.view.state.header?.transit, ...m?.view.state.header?.place ?? []].join("→");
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
  const ui = { tab: prefs.tab, shelf: "learned", filter: "", editing: null, notice: "", confirming: null, map: { layer: null, view: null, pick: null } };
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
    sizeMap();
  }
  const mapInfo = () => last?.view.state.header ? { header: last.view.state.header, journey: last.view.state.journey } : null;
  const mapSvg = () => shell.querySelector(".nlw-atlas__svg");
  function sizeMap() {
    const svg = mapSvg();
    const info = mapInfo();
    if (svg && info)
      applyView(svg, viewOf(info, ui.map), { width: svg.clientWidth, height: svg.clientHeight });
  }
  function moveMap(dx, dy, zoom = 1, at = { x: 0, y: 0 }) {
    const svg = mapSvg();
    const info = mapInfo();
    if (!svg || !info)
      return;
    const v = viewOf(info, ui.map);
    const ratio = svg.clientHeight / (svg.clientWidth || 1);
    const w = clampView(layerOf(info, ui.map), { ...v, w: v.w / zoom }).w;
    ui.map.view = clampView(layerOf(info, ui.map), { x: v.x + dx + at.x * (v.w - w), y: v.y + dy + at.y * ratio * (v.w - w), w });
    sizeMap();
  }
  function pickPlace(name) {
    const info = mapInfo();
    if (!info)
      return;
    ui.map.view = viewOf(info, ui.map);
    ui.map.pick = ui.map.pick === name ? null : name;
    paint();
    [...shell.querySelectorAll("[data-place]")].find((g) => g.dataset.place === name)?.focus({ preventScroll: true });
  }
  const fingers = new Map;
  let dragged = 0;
  const onMapDown = (e) => {
    const box = e.target.closest("[data-map]");
    if (!box || e.target.closest("button") || e.button !== 0)
      return;
    e.preventDefault();
    if (!fingers.size)
      dragged = 0;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const onMapMove = (e) => {
    const was = fingers.get(e.pointerId);
    const svg = mapSvg();
    const info = mapInfo();
    if (!was || !svg || !info)
      return;
    const box = svg.getBoundingClientRect();
    const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
    const unit = viewOf(info, ui.map).w / (box.width || 1);
    const share = other ? 0.5 : 1;
    dragged += Math.hypot(e.clientX - was.x, e.clientY - was.y);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dragged < 4)
      return;
    const gap = other ? Math.hypot(was.x - other.x, was.y - other.y) : 0;
    const zoom = other && gap > 10 ? Math.hypot(e.clientX - other.x, e.clientY - other.y) / gap : 1;
    const mid = other ? { x: ((e.clientX + other.x) / 2 - box.left) / box.width - 0.5, y: ((e.clientY + other.y) / 2 - box.top) / box.height - 0.5 } : undefined;
    moveMap(-(e.clientX - was.x) * unit * share, -(e.clientY - was.y) * unit * share, zoom, mid);
  };
  const onMapUp = (e) => void fingers.delete(e.pointerId);
  const onWheel = (e) => {
    const svg = e.target.closest("[data-map]") && mapSvg();
    if (!svg)
      return;
    e.preventDefault();
    const box = svg.getBoundingClientRect();
    moveMap(0, 0, Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) / 400), { x: (e.clientX - box.left) / box.width - 0.5, y: (e.clientY - box.top) / box.height - 0.5 });
  };
  function request() {
    const next = ctx.getActiveChat().chatId;
    if (next !== chatId) {
      chatId = next;
      last = null;
      viewTurn = undefined;
      pending = false;
      Object.assign(ui, { editing: null, notice: "", confirming: null, filter: "", map: { layer: null, view: null, pick: null } });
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
          if (whereabouts(msg) !== whereabouts(last))
            ui.map = { layer: null, view: null, pick: null };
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
    const spot = e.target.closest("[data-place]");
    if (spot)
      return void (dragged < 4 && pickPlace(spot.dataset.place));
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
      case "map.layer":
        ui.map = { layer: b.dataset.layer, view: null, pick: null };
        return paint();
      case "map.in":
        return moveMap(0, 0, 1.5);
      case "map.out":
        return moveMap(0, 0, 1 / 1.5);
      case "map.me":
        ui.map = { layer: null, view: null, pick: null };
        return paint();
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
    const key = e.key;
    const spot = e.target.closest("[data-place]");
    if (spot && (key === "Enter" || key === " ")) {
      e.preventDefault();
      return pickPlace(spot.dataset.place);
    }
    if (key !== "Escape" || !ui.editing)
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
    sizeMap();
  };
  const listeners = [["click", onClick], ["submit", onSubmit], ["input", onInput], ["change", onChange], ["keydown", onKey]];
  for (const [t, fn] of listeners)
    shell.addEventListener(t, fn);
  shell.addEventListener("pointerdown", onMapDown);
  shell.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("pointermove", onMapMove);
  window.addEventListener("pointerup", onMapUp);
  window.addEventListener("pointercancel", onMapUp);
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
    shell.removeEventListener("pointerdown", onMapDown);
    shell.removeEventListener("wheel", onWheel);
    window.removeEventListener("pointermove", onMapMove);
    window.removeEventListener("pointerup", onMapUp);
    window.removeEventListener("pointercancel", onMapUp);
    window.removeEventListener("resize", onResize);
    widget.destroy();
  };
}
export {
  setup
};
