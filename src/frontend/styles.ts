/**
 * Storm look, taken from the card's own display scripts: black lacquer and
 * gold rails, parchment pages, vermilion ink seals, Georgia type.
 */
export const STYLES = `
.nlw{--nation-hi:#ffb15c;--nation:#d95328;--nation-lo:#781a0e;--gold:#c9a24b;--gold-hi:#f0cf72;--ink:#1c140d;--ink-2:#64441d;--red:#9e231c;--jade:#1f7361;--blue:#0f6a96;--paper:#fbf4df;--rule:rgba(110,74,28,.38);
  position:relative;display:flex;flex-direction:column;height:100%;min-height:0;box-sizing:border-box;overflow:hidden;border:2px solid #4f3418;border-radius:8px;
  background:#120d08;box-shadow:inset 0 0 0 1px var(--gold);color:var(--ink);font:13.5px/1.45 Georgia,'Palatino Linotype',serif;font-variant-numeric:lining-nums;color-scheme:light}
.nlw *{box-sizing:border-box}
.nlw ul{list-style:none;margin:0;padding:0}
.nlw button{font-family:inherit}
.nlw button:focus-visible,.nlw input:focus-visible,.nlw select:focus-visible,.nlw textarea:focus-visible,.nlw summary:focus-visible{outline:2px solid #d95328;outline-offset:1px}
.nlw-gap{flex:1}

/* fight HUD */
.nlw-hud{position:relative;flex:none;display:grid;grid-template-columns:50px minmax(0,1fr);gap:0 10px;padding:9px 10px 10px;cursor:move;color:#faf1d6;
  background:radial-gradient(120% 160% at 0 0,color-mix(in srgb,var(--nation) 50%,transparent),transparent 46%),linear-gradient(180deg,#2a1710,#0c0907);border-bottom:2px solid var(--gold)}
.nlw-crest{position:relative;z-index:1;align-self:center;width:50px;height:50px;border-radius:50%;padding:3px;background:conic-gradient(from 210deg,#8a6414,#fff2b2,#c9a24b,#784a18,#f0cf72,#8a6414);box-shadow:0 0 12px color-mix(in srgb,var(--nation) 60%,transparent)}
.nlw-crest svg{display:block;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 40% 35%,var(--nation-hi),var(--nation) 45%,var(--nation-lo));color:#1f0c07;--cut:#fff3d8}
.nlw-crest .spiral{fill:none;stroke:#2a0b05;stroke-width:7;stroke-linecap:round}
.nlw-plate{display:block;color:#23292d}.nlw-plate .cloth{fill:#1d2a44}.nlw-plate .steel{fill:#dfe3e6;stroke:#4b5358;stroke-width:4;stroke-linejoin:round}.nlw-plate .rivets{fill:#7d868c}
.nlw-moods{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px;margin-top:7px;padding:0;border:0;background:none;cursor:pointer}
.nlw-moods i{--f:#c9a24b;display:grid;place-items:center;width:23px;height:23px;border:1px solid var(--f);border-radius:3px;background:#160f09;color:var(--f);font-size:13px;font-style:normal;font-weight:700;line-height:1}
.nlw .nlw-moods .grave{background:var(--f);color:#fff}.nlw .nlw-moods .k-hp{--f:#d5402f}.nlw .nlw-moods .k-chakra{--f:#2790c4}.nlw .nlw-moods .k-status{--f:#5d8f25}.nlw .nlw-moods .k-seal,.nlw .nlw-moods .k-sight{--f:#9a5fc0}.nlw .nlw-moods .k-pill{--f:#d98324}
.nlw-hud__top{display:flex;align-items:center;gap:6px;min-width:0}
.nlw-hud__who{flex:1;min-width:0}.nlw-hud__who b,.nlw-hud__who small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nlw-hud__who b{font-size:18px;line-height:1.25;color:#f7cf60;text-shadow:0 1px 0 #000,0 0 8px rgba(235,134,33,.55)}
.nlw-hud__who small{color:#d9c79a;font-size:12px}.nlw-hud__who small span{margin-right:8px;color:#fff8e6;font-weight:700}
.nlw-hud .nlw-icon{flex:none;align-self:flex-start;width:28px;height:28px;padding:0;border:1px solid #8a7846;border-radius:4px;background:#160f09;color:var(--gold-hi);font-size:13px;line-height:1;cursor:pointer}
.nlw-hud .nlw-icon:hover{border-color:var(--gold-hi);background:#3d1a10}
/* one grid for every bar, so they start, end and count in line */
.nlw-bars{grid-column:1/-1;display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:5px 8px;align-items:center;margin-top:8px}
.nlw-g{display:contents}
.nlw-g__k{color:var(--gold-hi);font-size:12.5px;font-weight:700}
.nlw-g__t{height:16px;padding:2px;background:linear-gradient(180deg,#f0cf72,#8a6414);clip-path:polygon(0 0,100% 0,calc(100% - 11px) 100%,0 100%)}
.nlw-g__t>span{display:block;height:100%;background:#0a0d10;clip-path:polygon(0 0,100% 0,calc(100% - 9px) 100%,0 100%)}
.nlw-g__t i{display:block;height:100%;clip-path:polygon(0 0,100% 0,calc(100% - 8px) 100%,0 100%)}
.nlw-g--hp i{background:linear-gradient(180deg,#c9f2b0,#58c25a 38%,#23803a)}
.nlw-g--hp.half i{background:linear-gradient(180deg,#ffe6a3,#f0a030 38%,#b8641a)}
.nlw-g--hp.low i{background:linear-gradient(180deg,#ff9d8c,#d5301f 38%,#8c1d16)}
.nlw-g--ck i{background:linear-gradient(180deg,#e4feff,#4ae0ff 38%,#148ec9)}
.nlw-g--pool .nlw-g__t{height:12px}
.nlw-g--pool i{background:linear-gradient(180deg,#fff2b2,#f0c659 40%,#b8761c)}
.nlw-g__n{color:#e9d9ae;font-size:12.5px;font-variant-numeric:lining-nums tabular-nums;text-align:right;white-space:nowrap}.nlw-g__n b{font-size:15px;color:#fff8e6}
.nlw-g__d{font-size:12.5px;font-weight:700;font-variant-numeric:lining-nums tabular-nums;text-align:right}.nlw-g__d:empty{margin-left:-8px}.nlw-g__d.up{color:#8fe39a}.nlw-g__d.down{color:#ff9a8a}
.nlw-g.low .nlw-g__n b{color:#ff9a8a}
.nlw-g.low .nlw-g__t{animation:nlw-low .8s ease-in-out 4 alternate}
@keyframes nlw-low{to{filter:brightness(1.6)}}

/* minimized */
.nlw-pill{display:flex;align-items:center;gap:9px;width:100%;height:100%;padding:0 12px 0 5px;border:0;background:linear-gradient(180deg,#2a1710,#0c0907);color:#f7cf60;font-size:13px;font-weight:700;text-align:left;cursor:pointer}
.nlw-pill.low{background:linear-gradient(180deg,#7a1a12,#2a0b07);color:#ffe3c0}
.nlw-pill .nlw-crest{flex:none;width:28px;height:28px;padding:2px}
.nlw-pill span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* tabs */
.nlw-tabs{flex:none;display:flex;gap:3px;padding:6px 8px 0;background:linear-gradient(180deg,#1f160f,#2d1d11)}
.nlw-tabs button{flex:1;min-width:0;padding:4px 1px 5px;border:1px solid #6d5226;border-bottom:0;border-radius:6px 6px 0 0;background:#160f09;color:#d6b25e;font-size:11.5px;font-weight:700;cursor:pointer}
.nlw-tabs button span{display:block;font-size:17px;line-height:1.15;color:#a98540}
.nlw-tabs button{position:relative}.nlw-tabs em{position:absolute;top:-4px;right:-3px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:#d5402f;color:#fff;font-size:11px;font-style:normal;line-height:17px}
.nlw-tabs button:hover{background:#3d1a10}
.nlw-tabs button[aria-selected=true]{border-color:var(--gold);background:#efe2bf;color:var(--red)}
.nlw-tabs button[aria-selected=true] span{color:var(--red)}

/* page */
.nlw-scroll{container-type:size;flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:10px 12px 18px;scrollbar-width:thin;scrollbar-color:#9e7a38 transparent;
  background:linear-gradient(180deg,#efe2bf,#e2cfa0 52%,#eadbb4);box-shadow:inset 0 0 26px rgba(96,65,24,.34)}
.nlw-foot{flex:none;display:flex;align-items:center;gap:6px;min-height:30px;padding:3px 8px;border-top:2px solid var(--gold);background:linear-gradient(90deg,#1e140c,#0b0806 50%,#1e140c);color:#d6b25e;font-size:11.5px}
.nlw-checklist{flex:none;max-height:40%;overflow:auto;padding:8px 12px;border-top:2px solid #b8761c;background:var(--paper)}.nlw-checklist b{color:#8a4a08}.nlw-checklist li{padding:3px 0}
.nlw-foot .nlw-btn{border-color:#6d5226;background:#160f09;color:var(--gold-hi)}
.nlw-h{display:flex;align-items:center;gap:8px;margin:16px 0 7px;padding-bottom:3px;border-bottom:2px solid var(--red);color:var(--red);font-size:15px;font-weight:700;line-height:1.3}
.nlw-scroll [role=tabpanel]>.nlw-h:first-child{margin-top:0}
.nlw-fold>summary{list-style:none;cursor:pointer}.nlw-fold>summary::-webkit-details-marker{display:none}.nlw-fold>summary::before{content:"";flex:none;width:7px;height:7px;margin:0 3px 0 1px;border:solid var(--red);border-width:0 2px 2px 0;transform:rotate(-45deg)}.nlw-fold[open]>summary::before{transform:rotate(45deg) translate(-2px,-2px)}.nlw-fold>summary small{color:var(--ink-2);font-size:12.5px}
.nlw-dim{color:var(--ink-2)}.nlw-bad{margin:0;color:var(--red);font-weight:700}.nlw-warn{color:#8a4a08;font-weight:700}.nlw-good{color:var(--jade);font-weight:700}
.nlw-empty{margin:0;padding:8px 0;color:var(--ink-2);font-style:italic}
.nlw-note{margin:0 0 10px;padding:6px 10px;border:1px solid #9e7a38;border-left:4px solid var(--red);background:var(--paper)}
.nlw-note--now{position:sticky;top:0;z-index:6;box-shadow:0 2px 6px rgba(96,65,24,.4)}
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
.nlw .nlw-cond{--f:#6b5a1c;display:grid;grid-template-columns:36px minmax(0,1fr);gap:0 10px;align-items:center;min-height:44px;padding:4px 8px 4px 4px;border:1px solid var(--rule);border-radius:4px;background:linear-gradient(90deg,color-mix(in srgb,var(--f) 20%,var(--paper)),var(--paper) 62%)}
.nlw-seal{display:grid;place-items:center;width:36px;height:36px;border-radius:4px;background:var(--paper);box-shadow:inset 0 0 0 2px var(--f);color:var(--f);font-size:19px;font-weight:700;line-height:1}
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
.nlw-fight__b .nlw-track{border-color:#8a7846;background:#0a0d10}.nlw-fight__b.hp i{background:linear-gradient(90deg,#c83228,#f0a030)}.nlw-fight__b.ck i{background:linear-gradient(180deg,#e4feff,#4ae0ff 38%,#148ec9)}
.nlw-fight .nlw-k{color:var(--gold-hi)}.nlw-fight .nlw-chips{margin:4px 0}
.nlw-cl{margin:8px -10px -8px;border-top:1px solid var(--gold)}
.nlw-cl summary{display:flex;align-items:center;gap:8px;min-height:36px;padding:5px 10px;color:#f7cf60;font-size:14.5px;font-weight:700;cursor:pointer;list-style:none}.nlw-cl summary::-webkit-details-marker{display:none}.nlw-cl summary:hover{background:rgba(217,83,40,.22)}
.nlw-cl summary span{color:#ff9a6a;font-size:18px;line-height:1}.nlw-cl summary small{margin-left:auto;color:#e6d4a6;font-size:12px;font-weight:400}.nlw-cl summary::after{content:"▸";color:var(--gold)}.nlw-cl[open] summary::after{content:"▾"}
.nlw-cl__in{container-type:inline-size;padding:10px;border-top:1px solid var(--gold);border-radius:0 0 3px 3px;background:linear-gradient(180deg,#eadfc0,#f6edd3);color:var(--ink)}.nlw .nlw-cl p{margin:0}
.nlw-cl__who{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.nlw-cl__who [aria-pressed=true]{border-color:#5c100c;background:#3d1a10;color:var(--gold-hi)}
.nlw-cl__pick{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px}.nlw-cl__pick>div:last-child{flex:1 1 170px;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:7px}.nlw-cl__pick small{color:var(--ink-2);font-size:12px}
.nlw-cl__name{display:grid;gap:2px;color:var(--red);font-size:12.5px;font-weight:700}
.nlw-cl__ranks{display:flex;gap:5px}.nlw-cl__ranks button{width:28px;height:28px;padding:0;border:0;line-height:28px;opacity:.55;cursor:pointer}.nlw-cl__ranks button:hover{opacity:.85}.nlw-cl__ranks [aria-pressed=true]{opacity:1;box-shadow:inset 0 0 0 1.5px rgba(255,246,232,.75),0 0 0 2px var(--paper),0 0 0 4px var(--red)}
.nlw-cl__wheel{position:relative;flex:none;width:160px;height:160px;margin:0 auto}.nlw-cl__wheel svg{position:absolute;inset:0}
.nlw-cl__wheel g{color:#8a6a34}.nlw-cl__wheel path{fill:none;stroke:currentColor;stroke-width:2.2}.nlw-cl__wheel .tip{fill:currentColor;stroke:none}.nlw-cl__wheel .off{opacity:.4}.nlw-cl__wheel .good{color:var(--jade)}.nlw-cl__wheel .bad{color:var(--red)}.nlw-cl__wheel .good path,.nlw-cl__wheel .bad path{stroke-width:3.4}
.nlw-cl__wheel button{--f:#6b5c48;position:absolute;display:grid;justify-items:center;gap:1px;width:52px;margin:-18px 0 0 -26px;padding:0;border:0;background:none;color:var(--ink);cursor:pointer}
.nlw-cl__wheel b{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--paper);box-shadow:inset 0 0 0 2px var(--f);color:var(--f);font-size:17px;line-height:1}.nlw-cl__wheel button span{padding:0 3px;border-radius:3px;background:#eee3c6;font-size:11px;font-weight:700;line-height:1.15}
.nlw-cl__wheel button:hover b{background:color-mix(in srgb,var(--f) 18%,var(--paper))}.nlw-cl__wheel [aria-pressed=true] b{background:var(--f);box-shadow:0 0 0 2px var(--paper),0 0 0 4px var(--f);color:#fff8e8}
.nlw-cl .n-fire{--f:#c23a1c}.nlw-cl .n-wind{--f:#2f7d55}.nlw-cl .n-lightning{--f:#9a6c00}.nlw-cl .n-earth{--f:#7a4a1f}.nlw-cl .n-water{--f:#1f6fae}
.nlw-cl__checks{display:flex;flex-wrap:wrap;gap:4px 16px;margin:10px 0;padding:7px 0;border:solid var(--rule);border-width:1px 0}.nlw-cl__checks label{display:flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer}
.nlw .nlw-cl__ask{padding:6px 0;color:var(--ink-2);font-style:italic}
.nlw-cl section{--f:#6b5c48;margin-bottom:9px;border:1px solid var(--rule);border-left:4px solid var(--f);border-radius:4px;background:var(--paper)}.nlw-cl .r2{--f:#1f7361}.nlw-cl .r1{--f:#4c8a3a}.nlw-cl .r0{--f:#b07a14}.nlw-cl .r-1{--f:#b8561c}.nlw-cl .r-2{--f:#9e231c}
.nlw-cl h4{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 8px;margin:0;padding:5px 9px;background:color-mix(in srgb,var(--f) 14%,var(--paper));color:color-mix(in srgb,var(--f) 80%,#000);font-size:14px}.nlw-cl h4 small{color:var(--ink-2);font-size:12px;font-weight:400}
.nlw .nlw-cl li{display:flex;align-items:center;gap:9px;padding:6px 9px;border:0;border-top:1px solid var(--rule)}.nlw-cl li>div:nth-child(2){flex:1;min-width:0}.nlw-cl li b,.nlw-cl li small{display:block}.nlw-cl li small{color:var(--ink-2);font-size:12px;font-variant-numeric:lining-nums tabular-nums}
.nlw-cl li i{margin-right:8px;font-style:normal;font-weight:700}.nlw-cl li .good{color:var(--jade)}.nlw-cl li .bad{color:var(--red)}
.nlw-cl__acts{flex:none;display:grid;gap:4px;justify-items:stretch}.nlw .nlw-btn--pour{border-style:dashed;border-color:#0f6a96;color:#0b5577}
@container (max-width:420px){.nlw .nlw-cl li{flex-wrap:wrap}.nlw-cl li>div:nth-child(2){flex-basis:calc(100% - 40px)}.nlw-cl__acts{display:flex;margin-left:34px}}
.nlw .nlw-cl__h{margin:0 0 6px;padding:0;border:0;color:var(--ink-2);font-size:13px;letter-spacing:.03em}.nlw .nlw-cl__h::before{content:none}
.nlw-tips{display:grid;gap:6px;margin-bottom:12px!important}
.nlw .nlw-cl .nlw-tips li{display:flex;flex-wrap:nowrap;align-items:flex-start;gap:9px;padding:7px 9px 8px;border:1px solid var(--rule);border-left:4px solid var(--f);border-radius:4px;background:var(--paper)}
.nlw .nlw-tips .k-danger{--f:#9e231c}.nlw .nlw-tips .k-chance{--f:#1f7361}.nlw .nlw-tips .k-care{--f:#b07a14}.nlw .nlw-tips .k-ground{--f:#1f6fae}
.nlw-tips li>span{flex:none;display:grid;place-items:center;width:25px;height:25px;margin-top:1px;border-radius:4px;background:var(--f);color:#fff8e8;font-size:15px;font-weight:700;line-height:1}
.nlw-tips li>div:nth-child(2){flex:1;min-width:0}.nlw .nlw-tips b{display:block;color:color-mix(in srgb,var(--f) 80%,#000);font-size:14px;line-height:1.3}.nlw .nlw-tips p{margin-top:1px;line-height:1.4}
.nlw-tips .nlw-tips__do{flex:none;align-self:center;display:grid;gap:5px}
.nlw .nlw-cl .nlw-ans p{padding:7px 10px}
.nlw .nlw-cl .nlw-ans{--f:#8a3a1c}.nlw .nlw-cl li em{display:inline-block;margin-right:6px;color:var(--f);font-size:12.5px;font-style:normal;font-weight:700}
.nlw-foe{margin-bottom:9px;border:1px solid #b9995a;border-radius:4px;background:var(--paper);overflow:hidden}
.nlw-cl .nlw-foe h4{align-items:center;padding:6px 10px;background:linear-gradient(90deg,#3d1a10,#5a2415);color:#f7cf60;font-size:15px}.nlw-cl .nlw-foe h4 small{margin-left:auto;color:#eadfc0}
.nlw .nlw-foe h5,.nlw .nlw-bk h5{margin:0 0 3px;color:var(--ink-2);font-size:12.5px;font-weight:700}
.nlw-foe__t{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 18px;padding:9px 10px 5px!important}
.nlw :is(.nlw-cl,.nlw-bk) .nlw-foe__t li{--f:#7a5a2a;display:grid;grid-template-columns:72px minmax(20px,1fr) 74px;gap:8px;align-items:center;padding:0;border:0;font-size:12.5px}
.nlw :is(.nlw-cl,.nlw-bk) .nlw-foe__t.exact li{grid-template-columns:72px minmax(20px,1fr) 24px 42px}.nlw :is(.nlw-cl,.nlw-bk) .nlw-foe__t .bad{--f:#b3301f}.nlw :is(.nlw-cl,.nlw-bk) .nlw-foe__t .good{--f:#1f7361}
.nlw-foe__bar{height:9px;padding:1px;border:1px solid #a58a55;border-radius:2px;background:repeating-linear-gradient(90deg,#e7dab6 0 calc(20% - 1px),#c9b482 calc(20% - 1px) 20%)}.nlw-foe__bar i{display:block;height:100%;margin:0;border-radius:1px;background:var(--f)}
.nlw .nlw-foe__t b{color:color-mix(in srgb,var(--f) 85%,#000);font-variant-numeric:lining-nums tabular-nums}.nlw .nlw-foe__t small{font-size:11.5px}
.nlw .nlw-cl p.nlw-foe__sum{padding:0 10px 6px;color:var(--ink-2);font-size:12px}
.nlw-foe__u{padding:5px 10px 6px;border-top:1px solid var(--rule)}.nlw-foe__u>div{display:flex;flex-wrap:wrap;gap:5px 12px}.nlw-foe__u span{display:inline-flex;align-items:center;gap:6px;font-size:13px}.nlw-foe__u .nlw-rank{width:19px;height:19px;font-size:11px;font-style:normal;line-height:19px}.nlw-foe__u em{color:var(--jade);font-size:12px;font-style:normal;font-weight:700}
.nlw-foe__c{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.nlw-foe__l{padding:6px 10px 7px;border-top:1px solid var(--rule)}.nlw-foe__l:only-child{grid-column:1/-1}.nlw-foe__l.w{background:color-mix(in srgb,var(--jade) 9%,var(--paper))}.nlw-foe__l.w h5{color:var(--jade)}
.nlw :is(.nlw-cl,.nlw-bk) .nlw-foe__l li{display:block;position:relative;padding:1px 0 2px 12px;border:0;font-size:13px;line-height:1.38}.nlw-foe__l li::before{content:"";position:absolute;left:1px;top:9px;width:5px;height:5px;transform:rotate(45deg);background:#a5762c}.nlw-foe__l.w li::before{background:var(--jade)}
.nlw :is(.nlw-cl,.nlw-bk) p.nlw-foe__n{margin:0;padding:6px 10px 7px;border-top:1px dashed var(--rule);color:var(--ink-2);font-size:12.5px;font-style:italic}
.nlw .nlw-cl__in>p.nlw-foe__n{margin-bottom:9px;padding:0 2px;border:0}
.nlw-cl__m{border:1px solid var(--rule);border-radius:4px;background:rgba(251,244,223,.55)}.nlw-cl .nlw-cl__m summary{min-height:34px;color:var(--ink);font-size:13.5px}.nlw-cl .nlw-cl__m summary:hover{background:rgba(201,162,75,.2)}.nlw-cl .nlw-cl__m summary small{color:var(--ink-2)}.nlw-cl .nlw-cl__m>summary::after{content:"▸";color:var(--ink-2)}.nlw-cl .nlw-cl__m[open]>summary::after{content:"▾"}.nlw-cl__m>div{padding:9px;border-top:1px solid var(--rule)}
.nlw-cl .nlw-set{margin-top:4px;border:0;font-size:12.5px}
@container (max-width:400px){.nlw .nlw-cl .nlw-tips li{flex-wrap:wrap}.nlw-tips .nlw-tips__do{display:flex;flex-basis:100%;margin-left:34px}}
@container (max-width:470px){.nlw-foe__t,.nlw-foe__c{grid-template-columns:minmax(0,1fr)}}
.nlw-cl__notes{display:grid;gap:4px;color:var(--ink-2);font-size:12px;line-height:1.4}
.nlw-lead{margin:0 0 6px}.nlw-hint{margin:12px 0 8px}
.nlw-rest{width:100%;border-collapse:collapse;background:var(--paper)}.nlw-rest th,.nlw-rest td{padding:4px 10px;border:1px solid var(--rule);text-align:right;font-variant-numeric:lining-nums tabular-nums}
.nlw-rest em{color:var(--jade);font-style:normal;font-weight:700}.nlw-rest td:last-child{width:1%}.nlw-rest th{color:var(--red)}.nlw-rest tbody th{color:var(--ink);text-align:left}
@container (max-width:420px){.nlw-stand{margin-inline:6px;font-size:10.5px}}
@container (max-width:420px){.nlw-rest th,.nlw-rest td{padding:4px 5px}.nlw .nlw-rest .nlw-btn{padding-inline:7px}}

/* eyes, beasts and forms */
.nlw-pows{display:grid;gap:10px}
.nlw-pow{overflow:hidden;padding-bottom:8px;border:1.5px solid var(--gold);border-radius:4px;background:#1d110c;color:#f3e6c6;font-size:12.5px}
.nlw-art{display:block;width:100%;background:radial-gradient(ellipse at 50% 80%,#4a1d12,#160b09 72%)}
.p-eyes .nlw-art{background:radial-gradient(ellipse at 50% 50%,#3a2019,#120908 76%)}.p-sage .nlw-art{background:radial-gradient(ellipse at 50% 50%,#33401c,#10140a 76%)}.p-gates .nlw-art{background:radial-gradient(ellipse at 18% 60%,#241510,#090605 70%)}
.nlw-pow__t{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:7px 10px 0;border-top:1px solid var(--gold)}
.nlw .nlw-pow__t h4{margin:0;color:#f7cf60;font-size:15px;line-height:1.3}.nlw-pow__t span{flex:none;color:#ffb48a;font-weight:700}
.nlw .nlw-pow p{margin:4px 10px 0}
.nlw-pow__m{display:flex;align-items:center;gap:8px;margin:5px 10px 0;font-variant-numeric:lining-nums tabular-nums}.nlw-pow__m b{color:var(--gold-hi)}
.nlw-pow__bar{flex:1;height:10px;padding:1px;border:1px solid #8a7846;border-radius:2px;background:#0a0d10}.nlw-pow__bar i{display:block;height:100%;background:linear-gradient(180deg,#ffd08a,#f07a22 45%,#a8380c)}.p-sage .nlw-pow__bar i{background:linear-gradient(180deg,#fff0a8,#e9b62c 45%,#9a6a0c)}
.nlw-stand{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;margin:7px 10px 0;padding:0;list-style:none;font-size:11.5px;text-align:center}.nlw-stand li{min-width:0;padding-top:4px;border-top:5px solid #4a3324;color:#b59d78}
.nlw-stand .past{border-color:#a8762a}.nlw-stand .at{border-color:var(--gold-hi);color:#ffe9b0;font-weight:700}
.nlw-pow .nlw-sizes{margin:8px 10px 0;border-top:1px solid rgba(201,162,75,.4)}.nlw-sizes li{display:grid;grid-template-columns:minmax(0,1fr) auto 62px;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(201,162,75,.4)}
.nlw-sizes.look li{grid-template-columns:minmax(0,1fr) auto}
.nlw-sizes div b{margin-right:7px;color:var(--gold-hi)}.nlw-sizes div small{display:block;color:#a9d8a0;font-size:12px}.nlw-sizes div .bad{color:#ffab97}.nlw-sizes__c{text-align:right;font-size:15px;font-weight:700;line-height:1.15;white-space:nowrap}.nlw-sizes__c small{display:block;color:#c9b48c;font-size:11px;font-weight:400}
.nlw-sizes__no{color:#b59d78;text-align:center}.nlw .nlw-pow .nlw-pact__no{color:#ffcf8a}
.p-pact p b{color:var(--gold-hi)}.nlw-pact__h{margin:6px 10px 0}.nlw-pact__h summary{color:var(--gold-hi);font-weight:700;cursor:pointer}.nlw-pact__h li{margin-top:4px;padding-left:9px;border-left:2px solid #7a5a2a}.nlw-pact__h li span{color:#c9b48c}
.nlw-pow__f{display:flex;justify-content:flex-end;margin:6px 10px 0}
.nlw-pow.editing{overflow:clip;padding-bottom:0}.nlw-pow.editing>.nlw-art{position:sticky;top:-10px;z-index:1;max-height:45cqh}
.nlw-eyelist{display:grid;grid-template-columns:repeat(auto-fill,minmax(36px,1fr));gap:5px}.nlw-eyelist button{display:grid;place-items:center;aspect-ratio:1;padding:2px;border:2px solid transparent;border-radius:50%;background:none;color:var(--ink);cursor:pointer}.nlw-eyelist svg{display:block;width:100%}.nlw-eyelist i{display:grid;place-items:center;width:100%;aspect-ratio:1;border:1.5px dashed #8a6a34;border-radius:50%;font:700 11px Georgia,serif}.nlw-eyelist button:hover{border-color:#b8761c}.nlw-eyelist [aria-pressed=true]{border-color:var(--red);background:#f0dca8}
.nlw .nlw-look .nlw-eyename{margin:-4px 0 0;font-weight:700}
.nlw-pupils{display:grid;grid-template-columns:52px repeat(5,1fr);align-items:center}.nlw-pupils>span,.nlw-dyes>span{color:var(--ink-2);font-size:12px;font-weight:700}.nlw-pupils button{display:grid;place-items:center;border:1px solid #784a18;margin-left:-1px}.nlw-pupils svg{width:20px;height:20px;fill:currentColor}
.nlw-dyes{display:grid;grid-template-columns:52px repeat(10,minmax(0,1fr)) 34px 30px;gap:4px;align-items:center}.nlw-dyes button[data-value^="#"]{aspect-ratio:1;max-width:26px;width:100%;padding:0;border:1.5px solid #5a3a14;border-radius:50%;cursor:pointer}.nlw-dyes [aria-pressed=true]{outline:2.5px solid var(--red);outline-offset:1px}.nlw .nlw-dyes input[type=color]{height:28px;min-height:0;padding:2px;cursor:pointer}
.nlw .nlw-look .nlw-why{margin:-4px 0 0;padding-left:18px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4 7V5a4 4 0 0 1 8 0v2h1v7H3V7zm2 0h4V5a2 2 0 0 0-4 0z' fill='%2364441d'/%3E%3C/svg%3E") no-repeat 0 1px/13px;color:#64441d;font-size:12px}.nlw .nlw-look button:disabled,.nlw .nlw-look input:disabled{opacity:.38;filter:saturate(.35);cursor:not-allowed}.nlw-hue small{display:block;color:#64441d;font-size:11px}
.nlw-more{border-top:1px solid var(--rule);padding-top:7px}.nlw-more summary{color:var(--ink-2);font-size:12.5px;font-weight:700;cursor:pointer}.nlw-more>div{margin-top:8px}
.nlw .locked select{border-style:dashed;background:#e9dcbb url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4 7V5a4 4 0 0 1 8 0v2h1v7H3V7zm2 0h4V5a2 2 0 0 0-4 0z' fill='%2364441d'/%3E%3C/svg%3E") no-repeat right 7px center/13px;color:#64441d;opacity:1;appearance:none;padding-right:24px;text-overflow:ellipsis}
.nlw-hues{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}.nlw-hue{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:32px}.nlw-hue label{display:flex;align-items:center;gap:7px}.nlw .nlw-hue input[type=color]{flex:none;width:36px;height:28px;min-height:0;padding:2px;cursor:pointer}
.nlw-pips{display:flex;flex:1;gap:3px}.nlw-pips i{flex:1;max-width:34px;height:9px;border:1px solid #8a7846;border-radius:2px;background:#0a0d10}.nlw-pips i.on{border-color:#ff9d8c;background:#d5301f}
.nlw-art .halo{fill:var(--glow);opacity:.34;filter:blur(20px)}.nlw-host{background:#0a0605}.nlw-host .embers{fill:color-mix(in srgb,var(--glow) 60%,#ffd9a0)}.nlw-beast.avatar{--lum:1.42}.nlw-beast.avatar .torso{filter:brightness(1.42)}.nlw-beast.avatar .halo{opacity:.6}.nlw-beast .rider .glow{filter:blur(3px)}.nlw-beast .fire{filter:blur(2.5px)}.nlw-host .soft{filter:blur(6px)}.nlw-host .haze{filter:blur(16px)}.nlw-host .fuzz{filter:blur(2.5px)}.nlw-host .lit{filter:drop-shadow(0 0 10px #ff7a4a)}.nlw-host.mode .halo{opacity:.6}.nlw-beast{background:#0a0605}.nlw-beast .hd{filter:brightness(var(--lum,.74)) contrast(1.12) drop-shadow(0 0 5px color-mix(in srgb,var(--glow) 55%,transparent))}.nlw-beast .eyes{filter:drop-shadow(0 0 5px color-mix(in srgb,var(--glow) 60%,#ff6a30))}.nlw-beast .mist{filter:blur(5px)}.nlw-beast .embers{fill:color-mix(in srgb,var(--glow) 60%,#ffd9a0)}
.nlw-eyes .cast{opacity:.34;filter:blur(9px)}.nlw-eyes .lit{filter:drop-shadow(0 0 3px var(--lit,rgba(255,90,60,.55)))}.nlw-eyes.dim .look{filter:blur(1.6px) saturate(.4)}
.nlw-beast.asleep .hd,.nlw-beast.asleep .torso{filter:brightness(.3) saturate(.6)}.nlw-beast.asleep .halo{opacity:.16}.nlw-beast.asleep .embers,.nlw-beast.asleep .front{opacity:.2}.nlw-beast.asleep .eyes{opacity:.8}.nlw-beast .cage{fill:#2e230f}.nlw-beast .cage .hi{fill:#7d6630}
.nlw-gates .aura,.nlw-body .aura{fill:var(--glow);stroke:var(--glow);stroke-width:11;stroke-linejoin:round;opacity:.6;filter:blur(5px)}
.nlw-gates .man{fill:url(#nlw-man);stroke:var(--glow);stroke-width:1.1;stroke-opacity:.75}.nlw-gates .steam{opacity:.42;filter:blur(3.5px)}
.nlw-gates circle{fill:#2b211a;stroke:#6e5b45;stroke-width:1}.nlw-gates circle.on{fill:#fffbe6;stroke:none}.nlw-gates circle.burn{fill:var(--glow);stroke:none;opacity:.75;filter:blur(2.5px)}
.nlw-gates .spill{fill:var(--glow);opacity:.42;filter:blur(8px)}.nlw-gates .door text{fill:#8d8168;font:700 18px Georgia,serif}.nlw-gates .door .en{font-size:11px;fill:#a4977a}
.nlw-gates .door.on text{fill:#1a0705}.nlw-gates .door.on .en{fill:#fff0cf}
.nlw-curse .halo{opacity:.7;filter:blur(13px)}.nlw-curse .spread{filter:drop-shadow(0 0 2px var(--glow))}
.nlw-body.beast{--glow:#f0641c}.nlw-body.b1{--glow:#d8a04a}.nlw-body.b2{--glow:#3a9cff}.nlw-body.b10{--glow:#b3323c}.nlw-body.own{--glow:var(--own)}.nlw-body.sage{--glow:#f0b42c}.nlw-body.g1{--glow:#d9b04a}.nlw-body.g3{--glow:#ff5a3c}.nlw-body.g6{--glow:#2fc858}.nlw-body.g7{--glow:#2f98ff}.nlw-body.g8{--glow:#f01c10}.nlw-body.curse{--glow:#7d5a9c}
.nlw-body svg{overflow:visible}.nlw-body .aura,.nlw-body .marks{pointer-events:none}.nlw-body .marks{fill:#1a0a0c}.nlw-body .marks .more{display:none}.nlw-body.m2 .marks .more{display:inline}

/* body */
.nlw-body{display:grid;grid-template-columns:minmax(112px,38%) minmax(0,1fr);gap:12px;align-items:start;padding:10px 12px;border:1px solid var(--rule);border-radius:4px;background:radial-gradient(circle at 19% 46%,#fffaf0,var(--paper) 45%)}
.nlw-body svg{display:block;width:100%;max-height:270px}
.nlw-body .part{fill:#d8c596;stroke:#6b4d22;stroke-width:1.6;stroke-linejoin:round}
.nlw-body .part.raw{fill:#cf3a30;stroke:#5c100c}.nlw-body .part.treated{fill:#e9ab55;stroke:#784a18}.nlw-body .part.healed{fill:#86c2ae;stroke:var(--jade)}.nlw-body .part.perm{fill:#77706a;stroke:#241f1a}
.nlw-body .line{fill:none;stroke:#6b4d22;stroke-opacity:.45;stroke-width:1.3;stroke-linecap:round}.nlw-body path.plate{fill:#dfe3e6;stroke:#4b5358;stroke-width:1}
.nlw-body .dot circle{stroke:#fff6e8;stroke-width:1.6}.nlw-body .dot text{font:700 10.5px Georgia,serif;fill:#fff6e8}
.nlw-num{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;color:#fff6e8;font-size:12px;font-weight:700}
.nlw .dot.raw circle{fill:#8c1d16}.nlw .dot.treated circle{fill:#94500c}.nlw .dot.healed circle{fill:var(--jade)}.nlw .dot.perm circle{fill:#37312c}
.nlw-num.raw,.nlw-heal .raw{background:#8c1d16}.nlw-num.treated,.nlw-heal .treated{background:#94500c}.nlw-num.healed,.nlw-heal .healed{background:var(--jade)}.nlw-num.perm{background:#37312c}
.nlw-body.whole{align-items:center}.nlw-body.whole svg{max-height:210px}.nlw .nlw-body__none{margin:4px 0 0}
.nlw .nlw-body__t{margin:0 0 6px;color:var(--red);font-size:14px;line-height:1.3}.nlw-body .nlw-good{margin:0}
.nlw-body .nlw-cond{grid-template-columns:30px minmax(0,1fr);gap:0 8px;min-height:38px;overflow-wrap:anywhere}.nlw-body .nlw-seal{width:30px;height:30px;font-size:16px}
.nlw-body [data-part]{cursor:pointer}.nlw-body .line,.nlw-body .plate{pointer-events:none}.nlw-body .reach{fill:none;stroke:transparent;stroke-width:14;pointer-events:stroke}
.nlw-body .part:hover{filter:brightness(1.08)}.nlw-body .part:focus{outline:none}.nlw-body .part[aria-pressed=true]{stroke:#d95328;stroke-width:3.2}.nlw-body .part:focus-visible{stroke:#d95328;stroke-width:3.2;stroke-dasharray:4 2}
.nlw-picked{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.nlw .nlw-picked .nlw-body__t{margin:0}
.nlw .nlw-body .nlw-wounds{margin:0}.nlw-body .nlw-wounds li{display:block;padding:8px}.nlw-body .nlw-num{float:left;margin-right:7px}.nlw-body .nlw-heal{display:flex;clear:left;width:fit-content}.nlw-body .nlw-heal i{padding:0 5px}.nlw-body .nlw-wounds .nlw-btn{margin-top:6px}
.nlw .nlw-wounds{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}
.nlw-wounds li{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:9px;align-items:start;padding:8px 10px;border:1px solid var(--rule);border-radius:4px;background:var(--paper)}
.nlw-wound__h{margin-bottom:4px;line-height:1.35}.nlw-wounds .nlw-small{margin-top:4px}
.nlw-heal{display:inline-flex;overflow:hidden;border:1px solid #9e7a38;border-radius:3px;font-size:11.5px;font-weight:700}.nlw-heal i{padding:0 8px;font-style:normal;color:#7a6240}.nlw-heal i+i{border-left:1px solid #9e7a38}.nlw-heal .past{background:#e4d3a4}.nlw-heal .at{color:#fff6e8}
.nlw-new,.nlw-since{display:inline-block;font-size:11.5px;color:var(--ink-2);white-space:nowrap}.nlw-new{padding:0 6px;border-radius:3px;background:var(--red);color:#fff6e8;font-weight:700}
.nlw-changes{margin-bottom:12px;padding:7px 12px;border:1px solid #9e7a38;border-radius:4px;background:var(--paper)}.nlw-changes b{color:var(--ink-2);font-size:12px}
.nlw-changes li{padding-left:16px;text-indent:-16px;overflow-wrap:anywhere}.nlw-changes li::before{display:inline-block;width:16px;text-indent:0;font-weight:700}.nlw-changes .bad{color:var(--red)}.nlw-changes .bad::before{content:"▾"}.nlw-changes .good{color:var(--jade)}.nlw-changes .good::before{content:"▴"}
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
.nlw-k{color:var(--red);font-weight:700;font-size:12.5px;overflow-wrap:anywhere}.nlw-v{min-width:0;overflow-wrap:anywhere}.nlw-v::first-letter{text-transform:uppercase}
.nlw-wheel{display:block;width:100%;max-width:300px;margin:0 auto}
.nlw-wheel .ring{fill:none;stroke:#9e7a38;stroke-opacity:.45}.nlw-wheel .rim{fill:var(--paper);stroke:#784a18;stroke-width:2}
.nlw-wheel .spoke{stroke:#9e7a38;stroke-opacity:.45}.nlw-wheel .base{fill:rgba(158,35,28,.14);stroke:#9e231c;stroke-width:1.5;stroke-dasharray:4 3}
.nlw-wheel .now{fill:rgba(217,83,40,.5);stroke:#9e231c;stroke-width:2;stroke-linejoin:round}
.nlw-wheel text{font:700 12px Georgia,serif;fill:#1c140d}.nlw-wheel .val{font-size:14px;fill:#5b3612}.nlw-wheel .val.down{fill:#c21f1f}.nlw-wheel .roll{font-size:11.5px;fill:#1f7361}
.nlw-roll{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid var(--rule);font-variant-numeric:lining-nums tabular-nums}.nlw-roll .nlw-tag{white-space:normal}
.nlw-style{display:grid;grid-template-columns:minmax(0,1fr) 130px;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--rule)}
.nlw-style b{margin-right:8px;overflow-wrap:anywhere}.nlw-style small{color:var(--ink-2);font-size:12px}
.nlw-cells{display:flex;gap:2px}.nlw-cells i{flex:1;min-width:8px;height:10px;transform:skewX(-14deg);border:1px solid #8a6a34;background:#d9c79a}.nlw-cells i.on{background:linear-gradient(180deg,#5fcbb0,#1f7361)}

/* jutsu scrolls */
.nlw-segs{display:grid;grid-template-columns:1fr 1fr;margin-bottom:9px;border:1px solid #784a18;border-radius:4px;overflow:hidden}
.nlw-seg{min-height:32px;border:0;background:var(--paper);color:#5b3612;font-size:13.5px;font-weight:700;cursor:pointer}
.nlw-seg[aria-pressed=true]{background:linear-gradient(180deg,#3d1a10,#220e08);color:var(--gold-hi)}
.nlw-tools{display:flex;gap:6px;margin-bottom:10px}.nlw-tools .nlw-segs{flex:1;margin:0}.nlw-tools input{flex:1;min-width:0}
.nlw-segs--4{grid-template-columns:repeat(4,1fr);margin:0}.nlw-segs--3{grid-template-columns:repeat(3,auto);margin:0}.nlw-segs--3 .nlw-seg{padding:0 10px;font-size:12.5px}
.nlw-cards{display:grid;gap:8px}.nlw-cards+.nlw-note{margin-top:14px}
.nlw [hidden]{display:none}
/* a jutsu scroll: rolled up when closed, paper hanging between two rolls when open */
.nlw-scroll-j{padding:0 10px;filter:drop-shadow(0 2px 2px rgba(60,38,12,.4))}
.nlw .nlw-scroll-j__top{position:relative;min-height:50px;margin:0;padding:5px 10px 5px 9px;list-style:none;border:1px solid #7a5a2a;border-radius:4px;
  background:linear-gradient(90deg,transparent 12px,rgba(140,29,22,.92) 12px 31px,transparent 31px),linear-gradient(180deg,#a8854a,#ead9a8 13%,#fbf4df 32%,#f6ebca 62%,#dcc48c 86%,#94713a)}
summary.nlw-scroll-j__top{cursor:pointer}summary.nlw-scroll-j__top::-webkit-details-marker{display:none}summary.nlw-scroll-j__top:hover{filter:brightness(1.05)}
.nlw-scroll-j__top::before,.nlw-scroll-j__top::after,.nlw-scroll-j__paper::before,.nlw-scroll-j__paper::after{content:"";position:absolute;width:10px;background:linear-gradient(180deg,#4d1b12,#c23a2c 38%,#8c1d16 62%,#3a120b)}
.nlw-scroll-j__top::before,.nlw-scroll-j__top::after{top:9px;bottom:9px}
.nlw-scroll-j__top::before,.nlw-scroll-j__paper::before{right:100%;border-radius:4px 0 0 4px;box-shadow:inset -3px 0 0 #d6b25e}
.nlw-scroll-j__top::after,.nlw-scroll-j__paper::after{left:100%;border-radius:0 4px 4px 0;box-shadow:inset 3px 0 0 #d6b25e}
.nlw-scroll-j__top .nlw-rank{position:relative;box-shadow:0 0 0 2px #d6b25e}
/* the paper's border is the lower roll, with its own knobs */
.nlw-scroll-j__paper{position:relative;margin:0 6px;padding-bottom:16px;background:linear-gradient(180deg,#94713a,#f6ebca 30%,#fbf4df 48%,#dcc48c 80%,#94713a) bottom/100% 16px no-repeat,linear-gradient(90deg,#e2cfa0,transparent 9px calc(100% - 9px),#e2cfa0),linear-gradient(180deg,rgba(96,65,24,.45),transparent 10px),var(--paper)}
.nlw-scroll-j__paper::before,.nlw-scroll-j__paper::after{bottom:2px;height:12px}
.nlw-scroll-j__paper>*{overflow:hidden;padding:12px 13px}
.nlw-card__t{flex:1;min-width:0}.nlw-card__t b,.nlw-card__t small{display:block}.nlw-card__t small{color:var(--ink-2);font-size:12px;font-variant-numeric:lining-nums tabular-nums}.nlw-card__h>.nlw-good,.nlw-card__h>.nlw-warn,.nlw-card__h>.nlw-bad{flex:none;font-size:12.5px}
.nlw-sort{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin:-2px 0 10px;color:var(--ink-2);font-size:12.5px}.nlw-sort label{display:flex;align-items:center;gap:6px}.nlw .nlw-sort select{width:auto;min-height:28px}
.nlw-card__h{display:flex;align-items:center;gap:7px;margin-bottom:6px}.nlw-card__h b{min-width:0;overflow-wrap:anywhere;font-size:14.5px;line-height:1.25}
.nlw-rank{flex:none;width:25px;height:25px;border-radius:50%;background:#5d5650;box-shadow:inset 0 0 0 1.5px rgba(255,246,232,.75);color:#fff8e8;font-size:14px;font-weight:700;line-height:25px;text-align:center}
.r-S{background:#e6c229;color:#140e08}.r-A{background:#b93f1a}.r-B{background:#7c3f9f}.r-C{background:#1f6fae}.r-D{background:#3d7a22}
.nlw-sum{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-bottom:7px}.nlw-sum span{padding:1px 7px;border:1px solid #9e7a38;border-radius:3px;background:#f3e8c8}.nlw-sum b{color:#0c5478;font-size:15px}
.nlw-flow{display:flex;height:12px;border:1px solid #8a6a34;border-radius:3px;overflow:hidden;background:repeating-linear-gradient(135deg,#c98a6a 0 4px,#e2b79a 4px 8px)}
.nlw-flow i{background:linear-gradient(180deg,#8eeeff,#148ec9);border-right:2px solid var(--paper)}
.nlw-state{margin-top:6px}.nlw-scroll-j .nlw-row{margin-top:2px;font-size:12.5px}
.nlw-study{display:flex;align-items:center;gap:10px;margin:6px 0}.nlw-study .nlw-cells{flex:1}
.nlw-acts{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}

/* map: marks sit in .s groups that undo the zoom, so they stay readable */
.nlw-atlas{position:relative;box-sizing:content-box;margin-bottom:8px;border:2px solid #784a18;border-radius:4px;overflow:hidden;background:#8fb0b4;box-shadow:inset 0 0 0 1px var(--gold)}
.nlw-atlas__svg{display:block;width:100%;height:100%;cursor:grab;touch-action:none;user-select:none;background:#2a5f72}.nlw-atlas__svg:active{cursor:grabbing}.nlw-atlas__svg.l-konoha{background:#2c4a20}.nlw-atlas__svg.l-suna{background:#c08a50}.nlw-atlas__svg.l-kiri{background:#3c5a58}.nlw-atlas__svg.l-iwa{background:#5a5248}.nlw-atlas__svg.l-kumo{background:#c3d0de}
.nlw-atlas__svg path,.nlw-atlas__svg polyline,.nlw-atlas__svg line{vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}
.nlw-atlas .border{fill:none;stroke:#3a2412;stroke-opacity:.6;stroke-width:1.2;stroke-dasharray:5 4}
.nlw-atlas .sea{pointer-events:none}.nlw-atlas .sea text{font-size:14px;font-style:italic;letter-spacing:.12em;fill:#d9ecec;stroke:#1d4a5a;stroke-width:2.5px}
.nlw-atlas .way{pointer-events:none}.nlw-atlas .way.off{display:none}.nlw-atlas .way text{font-size:10.5px;font-style:italic;font-weight:400;letter-spacing:.06em;fill:#4a3218;stroke-width:3px;stroke-opacity:.8}
.nlw-atlas .trail{fill:none;stroke:#ffe9b0;stroke-width:2.6;stroke-dasharray:1 7}.nlw-atlas .trail.under{stroke:#6b120c;stroke-width:5.5}
.nlw-atlas .going{stroke:#fff1c4;stroke-width:3;stroke-dasharray:9 7;filter:drop-shadow(0 0 1.5px #6b120c) drop-shadow(0 0 1.5px #6b120c)}
.nlw-atlas .s{transform:scale(var(--u,1))}
.nlw-atlas .p{cursor:pointer;outline:none}.nlw-atlas .hit{fill:transparent}.nlw-atlas .dot{fill:var(--paper);stroke:var(--ink);stroke-width:1.8}
.nlw-atlas text{font:700 11.5px Georgia,serif;fill:var(--ink);stroke:#fbf2d8;stroke-width:3.6px;paint-order:stroke;stroke-linejoin:round}
.nlw-atlas .area{font-size:11px;font-style:italic;fill:#7a4a1a}.nlw-atlas .l-world .k-great .area{font-size:13px;font-style:normal;fill:var(--red)}
.nlw-atlas .opens .dot{fill:#ffc83d}.nlw-atlas .been .dot{fill:var(--red)}.nlw-atlas .been text{fill:var(--red)}
.nlw-atlas .p:hover text{fill:#d95328}.nlw-atlas .p:hover .dot{stroke:#d95328}
.nlw-atlas .p:focus-visible .hit{stroke:#d95328;stroke-width:2}
.nlw-atlas .mute text{display:none}.nlw-atlas .mute:hover text,.nlw-atlas .mute:focus-visible text{display:inline}
.nlw-atlas .l-world[data-zoom=far] .p:not(.k-great,.here,.been){display:none}
.nlw-atlas .l-world[data-zoom=mid] .k-site:not(.here,.been){display:none}
.nlw-atlas .now-ruin .dot{fill:none;stroke:#5c1f14;stroke-width:2.6;stroke-linecap:round}.nlw-atlas .now-ruin text,.nlw-atlas .now-empty text{fill:#5a4a40;font-style:italic}.nlw-atlas .now-empty .dot{fill:#b9ac97}.nlw-atlas :is(.now-building,.now-rebuilding) .dot{fill:#e0ba80;stroke-dasharray:2.4 1.8}.nlw-atlas .now-hurt .dot{fill:#d9803c}.nlw-atlas .now-alert .dot{fill:#e8a02a}.nlw-atlas .now-held .dot{fill:#2f2a34}.nlw-atlas .now-busy .dot{fill:#3d7fb0}.nlw-atlas .now-asleep .dot{fill:#d8cbb0}
.nlw-atlas .l-konoha:not([data-zoom=near]) .lost:not(.here,.been) text{display:none}.nlw-atlas .l-konoha .lost:hover text,.nlw-atlas .l-konoha .lost:focus-visible text{display:inline}
.nlw-atlas .front{pointer-events:none}.nlw-atlas .front text{font-size:11.5px;font-style:italic;fill:#7c1410}.nlw-atlas .swords{fill:none;stroke:#7c1410;stroke-width:2}.nlw-atlas .swords.under{stroke:#fbf2d8;stroke-width:5}.nlw-atlas .front.mute .swords{display:inline}
.nlw-atlas__view.was{filter:sepia(.85) brightness(.82) contrast(.92)}.nlw-atlas__was{position:absolute;top:8px;left:8px;padding:2px 9px;border:1px solid #784a18;border-radius:3px;background:var(--paper);font:italic 12.5px Georgia,serif}
.nlw-atlas .me{pointer-events:none}.nlw-atlas .me path{fill:var(--red);stroke:#fff6e8;stroke-width:1.5}.nlw-atlas .me circle{fill:var(--gold-hi)}
.nlw-atlas__svg.l-plan{background:#cbb48a}.nlw-atlas .fine *{vector-effect:none}.nlw-atlas .fine{pointer-events:none}.nlw-atlas .fine .ink{stroke:none;font-family:"Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif}
.nlw-atlas .room{cursor:pointer;outline:none}.nlw-atlas .room .hit{fill:transparent}.nlw-atlas .room text{font-size:11.5px}.nlw-atlas .room:hover .hit{fill:#fff3c4;fill-opacity:.28}.nlw-atlas .room.on .hit{fill:#ffe48a;fill-opacity:.34;stroke:#d95328;stroke-width:2.5;vector-effect:non-scaling-stroke}.nlw-atlas .room:focus-visible .hit{stroke:#d95328;stroke-width:2.5;vector-effect:non-scaling-stroke}
.nlw-atlas .room:hover text,.nlw-atlas .room.on text{fill:#b83a14}.nlw-atlas .room.here text{fill:var(--red)}
.nlw-floors{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:7px}.nlw-floors [aria-pressed=true]{background:var(--red);color:#fff6e8}
.nlw-atlas__tools{position:absolute;bottom:6px;right:6px;display:grid;gap:4px}.nlw-atlas__tools .nlw-btn{width:32px;height:32px;padding:0;font-size:17px;line-height:1}
.nlw-atlas__bar{position:relative;display:grid;gap:6px;margin-bottom:9px}.nlw-atlas__bar input{flex:1;min-width:0;width:auto}
.nlw-atlas__found{position:absolute;z-index:2;top:100%;right:0;left:0;margin-top:3px;border:1px solid #784a18;border-radius:4px;background:var(--paper);box-shadow:0 4px 12px rgba(30,16,6,.45)}.nlw-atlas__found:empty{display:none}
.nlw-atlas__found button{display:flex;justify-content:space-between;gap:8px;width:100%;min-height:34px;padding:5px 10px;border:0;border-bottom:1px solid var(--rule);background:none;color:var(--ink);font:13px Georgia,serif;text-align:left;cursor:pointer}.nlw-atlas__found button:hover{background:#f3e3b8}.nlw-atlas__found button span{color:var(--ink-2)}.nlw-atlas__found p{margin:0;padding:8px 10px}
.nlw-atlas__crumb{display:flex;align-items:center;gap:10px;margin-bottom:7px}.nlw-atlas__crumb b{min-width:0;font-size:16px}.nlw-atlas__near{width:100%;margin-bottom:8px}.nlw-atlas__view{display:block;width:100%;height:auto}
@media (prefers-reduced-motion:no-preference){.nlw-atlas.in{animation:nlw-enter .22s ease-out}.nlw-atlas.out>svg{animation:nlw-leave .22s ease-out}}
@keyframes nlw-enter{from{opacity:.2;transform:scale(.9)}}@keyframes nlw-leave{from{opacity:.2;transform:scale(1.12)}}
.nlw-atlas__tag{display:inline-block;margin-left:4px;padding:1px 7px;border-radius:3px;background:#6d5a3c;color:#fff6e8;font-size:11.5px;font-weight:400;vertical-align:1px}.nlw-atlas__tag.now-ruin{background:#7c1410}.nlw-atlas__tag.now-hurt{background:#9a4f12}.nlw-atlas__tag.now-alert{background:#96550c}.nlw-atlas__tag.now-held{background:#2f2a34}.nlw-atlas__tag.now-busy{background:#2c5f88}.nlw-atlas__tag.now-asleep{background:#6b1420}
.nlw-atlas__age{display:grid;gap:2px;margin-bottom:8px;padding:6px 10px;border:1px solid #9e7a38;border-left:4px solid var(--gold);background:var(--paper);line-height:1.4}.nlw-atlas__age b{font-size:14px}.nlw-atlas__age.below{margin:10px 0}
.nlw-atlas__about p{margin:5px 0;line-height:1.45}.nlw-atlas__about .nlw-btn{justify-self:start;margin-top:6px}
.nlw-links{display:flex;flex-wrap:wrap;gap:3px 12px}.nlw-link{padding:2px 0;border:0;background:none;color:#8a3a12;font:inherit;text-align:left;text-decoration:underline;text-underline-offset:2px;cursor:pointer}.nlw-link:hover{color:#d95328}
.nlw-atlas__about{display:grid;gap:1px;margin-bottom:8px;padding:6px 10px;border:1px solid #9e7a38;border-left:4px solid var(--red);background:var(--paper)}.nlw-atlas__about b{font-size:14.5px}

/* world */
.nlw-map{display:flex;align-items:center;gap:8px;margin:4px 0 8px;padding:6px 10px;border:1px solid #cfa955;border-radius:4px;background:linear-gradient(90deg,#2d1d11,#160f09);color:#faf1d6}
.nlw-map>div{flex:1;min-width:0}.nlw-map b{display:block;font-size:14.5px}.nlw-map small{color:#d6b25e;font-size:12px}
.nlw-chips{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:5px}.nlw-chips span{padding:1px 8px;border:1px solid #9e7a38;border-radius:3px;background:var(--paper);font-weight:700}
.nlw-chips small{font-weight:400}.nlw-chips .few{border-color:#784a18;background:#a3560d;color:#fff6e8}.nlw-chips .out{border-color:#5c100c;background:var(--red);color:#fff6e8}
.nlw-checks{margin:0 0 10px;padding:5px 10px;border:1px dashed #b8761c;background:var(--paper)}.nlw-checks summary{color:#8a4a08;font-weight:700;cursor:pointer}.nlw-checks li{padding:3px 0}

/* squad and nearby */
.nlw-cast{display:grid;grid-auto-flow:row dense;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.nlw-cast.four{grid-template-columns:repeat(4,minmax(0,1fr))}.nlw .nlw-cast__h{margin:12px 0 6px;color:var(--ink-2);font-size:13.5px}
.nlw-face{position:relative;display:grid;place-items:center;overflow:hidden;background:radial-gradient(circle at 50% 38%,var(--nation-hi),var(--nation) 52%,var(--nation-lo))}.nlw-face>*{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 0}.nlw-face.plain{background:radial-gradient(circle at 50% 38%,#e6d6ab,#a98c54 60%,#4d3a1c)}.nlw-face.stand img{filter:saturate(.72)}.nlw-face i{display:grid;place-items:center;color:#2b1a0c;font-size:2.6em;font-style:normal;font-weight:700}
.nlw-who button{position:relative;display:block;width:100%;padding:0;overflow:hidden;border:2px solid #7a5a24;border-radius:6px;background:#160d08;color:#faf1d6;font:inherit;text-align:left;box-shadow:0 2px 0 #b89c62;cursor:pointer}.nlw-who .nlw-face{aspect-ratio:1/.88}.nlw-cast:has(.nlw-who img) .nlw-who .nlw-face{aspect-ratio:1/1.14}.nlw-who button:hover{border-color:var(--gold-hi)}
.nlw-who button[aria-expanded=true]{border-color:var(--red);box-shadow:0 0 0 2px #f0cf72}.nlw-who__n{position:absolute;inset:auto 0 0;display:grid;gap:1px;padding:26px 7px 6px;background:linear-gradient(180deg,transparent,rgba(16,8,4,.82) 42%,#100804)}
.nlw-who__n b,.nlw-who__n small{display:-webkit-box;overflow:hidden;overflow-wrap:anywhere;-webkit-box-orient:vertical;-webkit-line-clamp:2}.nlw-who__n b{color:#f7cf60;font-size:15px;line-height:1.2}.nlw-who__n small{color:#eadfc0;font-size:12px;line-height:1.25}.nlw-who__n .nlw-fight__b{display:block}.nlw-who__n .nlw-track{height:6px}
.nlw-who__s{position:absolute;left:5px;top:5px;width:27px;height:27px;border:2px solid var(--gold);border-radius:50%;background:radial-gradient(circle at 40% 35%,var(--nation-hi),var(--nation) 45%,var(--nation-lo));color:#1f0c07}.nlw-who__s svg{display:block;width:100%}
.nlw-who .nlw-face i{padding-bottom:34%}.nlw-who em{position:absolute;right:5px;top:6px;padding:1px 7px;border-radius:9px;background:rgba(22,13,8,.86);color:#eadfc0;font-size:11.5px;font-style:normal;font-weight:700}.nlw-cast .away .nlw-face{filter:grayscale(.85) brightness(.8)}
.nlw-ban{grid-column:1/-1;overflow:hidden;padding-bottom:9px;border:1.5px solid var(--gold);border-radius:5px;background:linear-gradient(180deg,#2d1910,#130a06);color:#faf1d6;overflow-wrap:anywhere}.nlw .nlw-ban p{margin:8px 12px 0}
.nlw-ban__t{display:grid;grid-template-columns:152px minmax(0,1fr);gap:4px;min-height:128px;border-bottom:1px solid rgba(201,162,75,.45)}.nlw-face.wide{clip-path:polygon(0 0,100% 0,80% 100%,0 100%)}.nlw-face.wide>*{position:absolute;inset:0}.nlw-ban__t>div{align-self:center;padding:9px 12px 10px 0}.nlw-ban__t>div>b{display:block;color:#f7cf60;font-size:18px;line-height:1.2}
.nlw-ban small{display:block;color:#d9c79a;font-size:12.5px}.nlw-ban .nlw-fight__b{margin-top:4px}.nlw-ban .nlw-chips{margin:5px 0 0}.nlw-ban__r{display:grid;grid-template-columns:92px minmax(0,1fr);gap:8px;padding:5px 12px 0}.nlw-ban__r>b{color:var(--gold-hi)}
.nlw .nlw-ties{display:grid;gap:9px;padding:11px 12px 4px}.nlw-ties li{display:grid;grid-template-columns:50px minmax(0,1fr) 50px;gap:7px;align-items:center;--tone:#c9a24b}.nlw-ties .warm{--tone:#62c67f}.nlw-ties .love{--tone:#f28aa8}.nlw-ties .wary{--tone:#f0a24a}.nlw-ties .hostile{--tone:#ee5140}
.nlw-ties li>span{min-width:0;text-align:center}.nlw-ties li>span small{overflow:hidden;color:#eadfc0;text-overflow:ellipsis;white-space:nowrap}.nlw-ties .nlw-face{width:42px;height:42px;margin:0 auto 1px;border:2px solid var(--tone);border-radius:50%}.nlw-ties .nlw-face i{font-size:20px}
.nlw-ties li>div{min-width:0;text-align:center}.nlw-ties li>div b{color:var(--tone)}.nlw-ties li>div i{position:relative;display:block;height:3px;margin:5px 9px 5px 0;border-radius:2px;background:var(--tone)}.nlw-ties li>div i::after{content:"";position:absolute;right:-9px;top:-5px;border:6.5px solid transparent;border-left:10px solid var(--tone);border-right:0}
.nlw-ties .wary>div i{background:repeating-linear-gradient(90deg,var(--tone) 0 9px,transparent 9px 14px)}
@container (max-width:420px){.nlw-cast.four{grid-template-columns:repeat(3,minmax(0,1fr))}.nlw-ban__t{grid-template-columns:118px minmax(0,1fr)}.nlw-who__n small{font-size:11.5px}.nlw-who .nlw-face{aspect-ratio:1/1.08}.nlw-cast:has(.nlw-who img) .nlw-who .nlw-face{aspect-ratio:1/1.42}}
.nlw-rec{padding:5px 0 6px;border-bottom:1px solid var(--rule);overflow-wrap:anywhere}.nlw-rec>span{float:right;font-size:12px}
.nlw-job{padding:7px 0 8px}.nlw .nlw-job p{margin:3px 0 4px}.nlw-job .nlw-row{padding:1px 0}.nlw-job>div:last-child{margin-top:3px}
.nlw-log li+li{margin-top:4px}
.nlw-done{margin-top:12px}
.nlw-seats .nlw-row{grid-template-columns:104px minmax(0,1fr)}
/* databook */
.nlw .nlw-cast.five{grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}.nlw-cast.five .nlw-who__n{padding:22px 5px 5px}.nlw-cast.five .nlw-who__n b{font-size:13px}.nlw-cast.five .nlw-who__n small{font-size:11px;line-height:1.2}.nlw-cast.five .nlw-who__s{width:21px;height:21px}.nlw-cast.five .nlw-who em{font-size:10.5px}
.nlw-bk__g{margin-bottom:13px}.nlw .nlw-bk__g h4{display:flex;align-items:baseline;gap:8px;margin:0 0 6px}.nlw-bk__g h4 small{color:var(--red);font-weight:700}.nlw-bk__g:not(:has(li:not([hidden]))){display:none}.nlw-bk__g li[hidden]{display:none}
.nlw .nlw-tools select[data-village]{flex:none;width:auto;max-width:42%}
.nlw-bk__top{display:flex;margin-bottom:8px}.nlw-bk{overflow-wrap:anywhere}
.nlw-bk__hero{display:grid;grid-template-columns:200px minmax(0,1fr);min-height:216px;overflow:hidden;border:2px solid var(--gold);border-radius:6px;background:radial-gradient(130% 150% at 100% 0,color-mix(in srgb,var(--nation) 42%,transparent),transparent 58%),linear-gradient(180deg,#2d1910,#130a06);color:#faf1d6}
.nlw-bk__hero .nlw-face.wide{clip-path:polygon(0 0,100% 0,86% 100%,0 100%)}.nlw-bk__hero.away .nlw-face{filter:grayscale(.85) brightness(.8)}.nlw-bk__hero .nlw-face i{font-size:84px}
.nlw-bk__hero>div{align-self:center;padding:12px 13px 13px 4px}.nlw .nlw-bk__hero h3{margin:0;padding:0;border:0;color:#f7cf60;font-size:23px;line-height:1.15}.nlw .nlw-bk__hero h3::before{content:none}.nlw .nlw-bk__hero p{margin:0}
.nlw .nlw-bk__aka{color:#d9c79a;font-size:12.5px;font-style:italic}.nlw .nlw-bk__hero .nlw-bk__rank{margin:7px 0 6px;font-size:15px;font-weight:700;line-height:1.3}
.nlw-bk__hero .nlw-chips span{display:inline-flex;align-items:center;gap:5px;border-color:#8a7846;background:rgba(16,8,4,.55);color:#f1e2b8;font-size:12px}.nlw-bk__hero .nlw-chips svg{width:17px;height:17px;margin:0 0 0 -4px;border-radius:50%;background:var(--nation-hi);color:#1f0c07}
.nlw .nlw-bk__hero .nlw-bk__seen{margin-top:5px;color:#d9c79a;font-size:12.5px}.nlw .nlw-bk__seen.warm{color:#8fe39a}.nlw .nlw-bk__seen.love{color:#f7a9bf}.nlw .nlw-bk__seen.wary{color:#f5bd77}.nlw .nlw-bk__seen.hostile{color:#ff9a8a}.nlw-bk__hero .nlw-acts{margin-top:9px}
.nlw .nlw-bk__say{margin:10px 2px 0;padding-left:11px;border-left:3px solid var(--gold);font-size:14.5px;font-style:italic;line-height:1.45}.nlw .nlw-bk__say.secret{border-color:var(--red);font-style:normal}.nlw-bk__say.secret b{display:block;color:var(--red);font-size:12.5px}
.nlw-bk__s{margin-top:11px;overflow:hidden;border:1px solid #b9995a;border-radius:4px;background:var(--paper)}.nlw .nlw-bk__s>h4{margin:0;padding:5px 10px;border-bottom:1px solid #b9995a;background:linear-gradient(90deg,#3d1a10,#5a2415);color:#f7cf60;font-size:13.5px}.nlw-bk__s.nlw-foe__c .nlw-foe__l{border-top:0}
.nlw-bk__s .nlw-ban{padding:0 0 5px;border:0;border-radius:0}.nlw-bk__j{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.nlw-bk__j li{display:grid;grid-template-columns:25px minmax(0,1fr) auto;gap:9px;align-items:center;padding:6px 10px;border-bottom:1px solid var(--rule)}.nlw-bk__j li:nth-child(odd){border-right:1px solid var(--rule)}
.nlw-bk__j b,.nlw-bk__j small{display:block;line-height:1.25}.nlw-bk__j b{font-size:13px}.nlw-bk__j small{color:var(--ink-2);font-size:11.5px}.nlw-bk__j em{color:var(--jade);font-style:normal;font-weight:700}.nlw-bk__j .nlw-rank{font-style:normal}.nlw-bk__j .saw .nlw-tag{border-color:#10463b;background:var(--jade);color:#fff6e8}.nlw-bk__j .hidden{background:color-mix(in srgb,var(--red) 7%,var(--paper))}.nlw-bk__j .hidden .nlw-tag{border-color:#5c100c;background:var(--red);color:#fff6e8}
.nlw-bk__p{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px 8px;padding:7px 10px!important}.nlw-bk__p button{display:grid;grid-template-columns:38px minmax(0,1fr);gap:8px;align-items:center;width:100%;padding:3px 5px 3px 3px;border:0;border-radius:20px 5px 5px 20px;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.nlw-bk__p button:hover{background:#efdfb4}
.nlw-bk__p .nlw-face{width:38px;height:38px;border:2px solid var(--gold);border-radius:50%}.nlw-bk__p .nlw-face i{font-size:18px}.nlw-bk__p b,.nlw-bk__p small{display:block;overflow:hidden;line-height:1.25;text-overflow:ellipsis;white-space:nowrap}.nlw-bk__p small{color:var(--ink-2);font-size:11.5px}
.nlw-bk__n li{display:grid;grid-template-columns:64px minmax(0,1fr);gap:10px;padding:6px 10px;border-bottom:1px solid var(--rule)}.nlw-bk__n li:last-child{border:0}.nlw-bk__n b{color:var(--red);font-size:12.5px}
.nlw .nlw-slips{margin:0;padding:0;list-style:none}.nlw .nlw-slip{display:grid;grid-template-columns:38px minmax(0,1fr) auto;gap:4px 11px;align-items:center;padding:9px 10px;border:0;border-bottom:1px solid var(--rule);outline-offset:-3px}.nlw .nlw-slip:last-child{border-bottom:0}.nlw-slip>div{grid-column:2/-1}.nlw-slip.shut>div{grid-column:2}
.nlw-slip>i{align-self:start;display:grid;place-items:center;width:38px;height:38px;border:2px solid #5a2415;border-radius:50%;background:#7a5a2a;color:#fff6e8;font-size:19px;font-style:normal;font-weight:700;line-height:1}.nlw-slip.shut>i{border-style:double;border-width:4px;border-color:#f3c9a8;background:var(--red);font-size:16px}.nlw-slip.shut.torn>i{background:#8d7b62;clip-path:polygon(0 0,52% 0,43% 34%,58% 58%,47% 100%,0 100%,0 0,62% 0,100% 0,100% 100%,57% 100%,68% 58%,53% 34%,62% 0)}
.nlw-slip:is(.aim,.stir,.bent)>i{background:var(--jade);border-color:#10463b}.nlw-slip.open>i{background:#6d6a78;border-color:#45434f}.nlw-slip.off>i{background:#8d7b62;border-color:#6a5b45}.nlw-slip.grave>i{background:#1d1512;border-color:#000}.nlw-slip.off.grave>i{background:var(--jade);border-color:#10463b}
.nlw-slip small{display:block;color:var(--ink-2);font-size:11.5px;font-weight:700}.nlw .nlw-slip p{margin:2px 0 0;font-size:13.5px;line-height:1.4}.nlw-slip.shut p{font-style:italic}.nlw-slip b{margin-right:7px;font-size:14px}.nlw .nlw-slip .nlw-slip__b{color:var(--red);font-weight:700}
.nlw-slip__w,.nlw-slip__y{margin-top:5px;padding-left:9px;border-left:3px solid var(--rule)}.nlw-slip__w:empty{display:none}.nlw .nlw-slip__w p{color:var(--ink-2)}.nlw .nlw-slip.off .nlw-slip__w p{text-decoration:line-through;text-decoration-thickness:1px}.nlw-slip__y{border-color:var(--jade)}.nlw .nlw-slip__y h5{color:var(--jade)}
.nlw-fate .nlw-acts{padding:0 10px 9px}
.nlw-bk dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;margin:0;padding:8px 10px}.nlw-bk dt{color:var(--ink-2);font-weight:700}.nlw-bk dd{margin:0}.nlw-bk__c{margin-top:12px;border-top:1px solid var(--rule);font-size:12.5px}
@media (prefers-reduced-motion:no-preference){.nlw-slip.fresh>i{animation:nlw-crack .5s ease-out}.nlw-slip.fresh>div{animation:nlw-unroll .55s ease-out}}
@keyframes nlw-crack{0%{background:var(--red);transform:scale(1.35) rotate(-14deg)}45%{background:var(--red);transform:scale(.8) rotate(8deg)}}@keyframes nlw-unroll{from{clip-path:inset(0 0 100% 0);opacity:.3}to{clip-path:inset(0)}}
@container (max-width:470px){.nlw .nlw-slip.shut{grid-template-columns:38px minmax(0,1fr)}.nlw-slip.shut>.nlw-btn{grid-column:2;justify-self:start}.nlw .nlw-cast.five{grid-template-columns:repeat(4,minmax(0,1fr))}.nlw-bk__j{grid-template-columns:minmax(0,1fr)}.nlw-bk__j li:nth-child(odd){border-right:0}.nlw-bk__p{grid-template-columns:repeat(2,minmax(0,1fr))}.nlw-bk__hero{grid-template-columns:150px minmax(0,1fr)}.nlw .nlw-bk__hero h3{font-size:20px}}
@container (max-width:370px){.nlw .nlw-cast.five{grid-template-columns:repeat(3,minmax(0,1fr))}.nlw-bk__hero{grid-template-columns:112px minmax(0,1fr)}}
/* the Bingo Book */
.nlw-bb{padding:13px 13px 4px;border:1px solid #000;border-radius:5px;background:linear-gradient(90deg,rgba(255,255,255,.07),transparent 9px),repeating-linear-gradient(115deg,#1b1817 0 3px,#171413 3px 6px);box-shadow:inset 0 0 0 4px #0d0b0a,inset 0 0 0 5px #6d5527}
.nlw .nlw-bb h4{margin:0 0 8px;color:#f0cf72}.nlw .nlw-bb h4 small{color:#d7a49b}.nlw .nlw-bb .nlw-bb__n{margin:-4px 0 8px;color:#cdbf9f;font-size:12.5px}
.nlw .nlw-bb__l{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;align-items:start}.nlw .nlw-bb__l.one{grid-template-columns:minmax(0,1fr)}
.nlw-bb__e{position:relative;overflow:hidden;border-radius:2px;background:linear-gradient(180deg,#f0e5c9,#e3d3ac);color:#2b1d10;box-shadow:0 2px 5px rgba(0,0,0,.55);overflow-wrap:anywhere}.nlw-bb__e.open{grid-column:1/-1}.nlw-bb__e.off{background:linear-gradient(180deg,#d9d0bb,#c9bda1)}.nlw-bb__e.hidden{background:linear-gradient(180deg,#efd9c6,#e0bfa8)}.nlw-bb__e[hidden]{display:none}
.nlw-bb__h{position:relative;display:grid;grid-template-columns:86px minmax(0,1fr);gap:10px;width:100%;min-height:118px;padding:7px;border:0;background:none;color:inherit;font:inherit;text-align:left}button.nlw-bb__h{cursor:pointer}button.nlw-bb__h:hover .nlw-bb__p{border-color:var(--red)}.nlw-bb__e.open .nlw-bb__h{grid-template-columns:118px minmax(0,1fr)}
.nlw-bb__p{position:relative;display:block;align-self:start;aspect-ratio:1/1.2;overflow:hidden;border:2px solid #2b1d10}.nlw-bb__p .nlw-face{position:absolute;inset:0;filter:sepia(.35) saturate(.75)}.nlw-bb__e.off .nlw-face{filter:grayscale(1) contrast(.9)}.nlw-bb__x{position:absolute;inset:0;width:100%;height:100%;fill:#0d0908;opacity:.93}
.nlw-bb__t{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0}.nlw-bb__t>b{padding-right:28px;font-size:15.5px;line-height:1.15}.nlw-bb__e.open .nlw-bb__t>b{font-size:20px}.nlw-bb__t>small{display:flex;align-items:center;gap:4px;color:#5d4526;font-size:12px}.nlw-bb__t>small svg{width:16px;height:16px}
.nlw-bb__w{font-size:12.5px;line-height:1.3}.nlw-bb__e:not(.open) .nlw-bb__w{display:-webkit-box;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:3}.nlw-bb__m{margin-top:auto;color:#8f1d16;font-size:15px;font-weight:700;font-variant-numeric:lining-nums}.nlw-bb__e.open .nlw-bb__m:not(.none){font-size:18px}.nlw-bb__m.none{color:#6a5535;font-size:12px;font-weight:400;font-style:italic}.nlw-bb__e.off .nlw-bb__m{text-decoration:line-through}.nlw-bb__e.off .nlw-bb__m.none{visibility:hidden}
.nlw-bb__h>.nlw-rank{position:absolute;right:7px;top:7px;font-style:normal}.nlw-bb__h>em{position:absolute;left:10px;top:10px;font-style:normal}.nlw-bb__h>em.here{border-color:#10463b;background:var(--jade);color:#fff6e8}.nlw-bb__e.hidden em{border-color:#5c100c;background:var(--red);color:#fff6e8}
.nlw-bb__d{padding:2px 11px 11px;border-top:1px dashed #9b8355}.nlw-bb__d dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;margin:8px 0 0}.nlw-bb__d dt{color:#5d4526;font-weight:700}.nlw-bb__d dd{margin:0}.nlw .nlw-bb__s{margin:10px 0 0;padding-left:10px;border-left:3px solid var(--red)}.nlw-bb__s b{display:block;color:var(--red);font-size:12.5px}.nlw-bb__d .nlw-foe__n{padding:0;margin:9px 0 0;color:#5d4526}.nlw-bb__d .nlw-acts{margin-top:10px}
.nlw .nlw-bb__free{margin:2px 0 11px;color:#eadfc0}.nlw-bb__free b{color:#f0cf72}
@container (max-width:520px){.nlw .nlw-bb__l{grid-template-columns:minmax(0,1fr)}}
.nlw-evs{margin:0;padding:0;list-style:none}.nlw-ev{position:relative;display:grid;grid-template-columns:76px minmax(0,1fr);gap:22px;padding:0 0 12px;overflow-wrap:anywhere}
.nlw-ev::before{content:"";position:absolute;left:86px;top:6px;bottom:-6px;width:1px;background:var(--rule)}.nlw-ev:last-child::before{display:none}
.nlw-ev::after{content:"";position:absolute;left:82px;top:5px;width:7px;height:7px;border:1px solid #8a6414;border-radius:50%;background:var(--paper)}
.nlw-road{margin:10px 0 6px;font-weight:700}
.nlw-ev.k-soon::after{border-style:dashed}.nlw-ev.k-soon p{margin:0}.nlw-ev.k-now::after{border-color:var(--red);background:var(--red);box-shadow:0 0 0 3px #9e231c33}.nlw-ev.k-lived::after{background:#8a6414}
.nlw-ev__d{color:var(--red);font-size:12.5px;font-weight:700;text-align:right;font-variant-numeric:lining-nums}.nlw-ev b{margin-right:6px}.nlw-ev p{margin:2px 0 0}.nlw-ev.k-talk p{font-style:italic}

/* the chapter's scenes */
.nlw-doors{margin-bottom:10px;outline-offset:3px}.nlw .nlw-doors ul{margin:0;padding:0;list-style:none}.nlw .nlw-doors li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:7px 2px;border-bottom:1px solid var(--rule)}.nlw .nlw-doors li:last-child{border-bottom:0}
.nlw-album .gone b{text-decoration:line-through}.nlw .nlw-album{margin:4px 0 0;padding:0;list-style:none}.nlw .nlw-album>li{padding:6px 0;border-top:1px solid var(--rule)}.nlw .nlw-album ul{margin:2px 0 0;padding-left:14px}.nlw .nlw-album ul li{padding:1px 0;font-size:13px}
@media (prefers-reduced-motion:no-preference){.nlw-doors.fresh{animation:nlw-unroll .55s ease-out}}

/* forms */
.nlw-form{display:grid;gap:9px;margin:2px 0 10px;padding:10px 12px;border:1.5px solid #9e7a38;border-radius:4px;background:var(--paper)}.nlw-form>b{color:var(--red);font-size:14.5px}
.nlw-scroll-j .nlw-form{margin:0;border:0;background:none}
.nlw-look{margin:8px 0 0;border-width:1px 0 0;border-radius:0;color:var(--ink)}.nlw .nlw-look p{margin:0}
.nlw-vital{display:grid;grid-template-columns:62px minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:center}
.nlw-fields{display:grid;grid-template-columns:1fr 1fr;gap:8px}.nlw-fields label{display:grid;gap:2px;min-width:0;color:var(--ink-2);font-size:12px;font-weight:700}.nlw-fields .wide{grid-column:1/-1}
.nlw input:not([type=checkbox]),.nlw select,.nlw textarea{width:100%;min-height:30px;padding:4px 8px;border:1px solid #8a6a34;border-radius:3px;background:#fffaf0;color:var(--ink);font:13px Georgia,serif}
.nlw ::placeholder{color:#7a6240;opacity:1}
.nlw-set{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--rule)}.nlw .nlw-set select{width:auto}.nlw-set small{display:block;color:var(--ink-2);font-size:12.5px}.nlw-set:has(input:disabled){opacity:.5}
.nlw input[type=checkbox]{flex:none;width:18px;height:18px;accent-color:var(--red)}

/* designs: drawing buttons, small signs to tap, the note */
.nlw-pens{display:grid;gap:6px}.nlw-pen{display:flex;gap:6px}.nlw-pen .nlw-btn:first-child{flex:1}
.nlw-signs{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:5px}.nlw-signs button{display:grid;justify-items:center;gap:1px;padding:4px 2px;border:1px solid #9e7a38;border-radius:3px;background:#fffaf0;color:#5b3612;font-size:11.5px;font-weight:700;cursor:pointer}.nlw-signs svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.nlw-signs [aria-pressed=true]{background:linear-gradient(180deg,#3d1a10,#220e08);color:var(--gold-hi)}
.nlw-words{display:grid;gap:2px;color:var(--ink-2);font-size:12px;font-weight:700}.nlw textarea{resize:vertical;line-height:1.4}
.nlw .nlw-pow .nlw-seen{margin-top:7px;padding:6px 9px;border-left:3px solid var(--gold);background:rgba(240,207,114,.09);overflow-wrap:anywhere}.nlw-seen b{color:var(--gold-hi)}
.nlw-own .nlw-glow,.nlw-studio .nlw-glow{filter:blur(14px);opacity:.9}.nlw-iris .nlw-glow,.nlw-eyes .nlw-glow{filter:blur(18px)}
.nlw-scroll-j .nlw-pow{margin:0 0 10px}.nlw-scroll-j .nlw-look{margin:8px 0 0;background:var(--paper)}
/* making powers */
.nlw-segs--3e{grid-template-columns:repeat(3,1fr)}.nlw-segs--3e .nlw-seg{padding:0 2px;font-size:13px}.nlw .nlw-make p{margin:0}.nlw .nlw-make .nlw-segs--3{grid-template-columns:repeat(3,1fr);gap:1px;background:#784a18}
.nlw-egs{display:flex;flex-wrap:wrap;align-items:center;gap:5px}.nlw-egs>span,.nlw-blend>span,.nlw-sealpick>span{width:100%;color:var(--ink-2);font-size:12px;font-weight:700}
.nlw-blend,.nlw-sealpick{display:flex;flex-wrap:wrap;gap:4px}.nlw-blend .nlw-seg{padding:0 9px;border:1px solid #784a18;border-radius:3px;background:#fffaf0;font-size:12.5px}.nlw-blend .nlw-seg[aria-pressed=true]{background:linear-gradient(180deg,#3d1a10,#220e08)}.nlw-blend small{width:100%;color:var(--ink-2)}
.nlw-sealpick .nlw-btn{min-height:28px;padding:0 7px;font-size:12px}
.nlw-fit{padding:8px 10px;border:1px solid #9e7a38;border-left:4px solid #8a6414;border-radius:3px;background:#f3e8c8;font-size:12.5px}.nlw-fit.is-ready{border-left-color:var(--jade)}.nlw-fit.is-no{border-left-color:var(--red)}.nlw-fit>b{font-size:13px}.nlw-fit.is-ready>b{color:var(--jade)}.nlw-fit.is-no>b{color:var(--red)}
.nlw-fit li{display:grid;grid-template-columns:18px minmax(0,1fr);gap:4px;margin-top:4px}.nlw-fit i{font-style:normal;font-weight:700;text-align:center;color:var(--jade)}.nlw-fit .is-fix i{color:var(--red)}.nlw-fit .is-wait i{color:#8a5a08}
.nlw .nlw-made{margin:8px 0;overflow-wrap:anywhere}
/* the drawing sheet */
.nlw-studio:focus{outline:none}.nlw-over{position:absolute;inset:0;z-index:9}
.nlw.nlw-studio{display:grid;grid-template-columns:minmax(0,1fr) 296px;height:min(76vh,760px);overflow:hidden;background:#1d110c;color:#f3e6c6}.nlw-over .nlw-studio{height:100%}
.nlw-st__board{display:grid;grid-template-rows:minmax(0,1fr) auto;gap:8px;min-width:0;min-height:0;padding:10px;container-type:size}
.nlw-st__sheet{position:relative;place-self:center;width:min(100%,calc((100cqh - 84px)*var(--ratio)));border:1.5px solid var(--gold);background:#120908;overflow:hidden;touch-action:none}
.nlw-st__under{position:absolute;inset:0}.nlw-st__under svg{display:block;width:100%;height:100%;max-height:none}
.nlw-st__ink{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair;touch-action:none;user-select:none}.nlw-st__guide{fill:none;stroke:#f0cf72;stroke-opacity:.45;stroke-width:2.5;stroke-dasharray:9 9;pointer-events:none}
.nlw-st__note{height:66px;overflow:auto;font-size:13px}.nlw-st__note b{margin-right:6px;color:var(--gold-hi)}
.nlw-st__side{display:grid;align-content:start;gap:10px;padding:12px;overflow-y:auto;background:var(--paper);color:var(--ink)}.nlw .nlw-st__side p{margin:0;font-size:12.5px}
.nlw-st__tools,.nlw-st__stamps{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.nlw-st__stamps{grid-template-columns:repeat(7,1fr)}.nlw-st__tools .nlw-seg,.nlw-st__stamps .nlw-seg{display:grid;justify-items:center;padding:5px 2px;border:1px solid #9e7a38;border-radius:3px;background:#fffaf0;font-size:12px}.nlw-st__tools svg{width:22px;height:22px;fill:currentColor}.nlw-st__stamps svg{width:100%;max-width:26px;fill:currentColor}
.nlw-st__tools .nlw-seg[aria-pressed=true],.nlw-st__stamps .nlw-seg[aria-pressed=true]{background:linear-gradient(180deg,#3d1a10,#220e08)}
.nlw-st__inks{display:grid;grid-template-columns:repeat(8,1fr);gap:5px}.nlw-st__inks button{aspect-ratio:1;padding:0;border:1.5px solid #5a3a14;border-radius:50%;cursor:pointer}.nlw-st__inks [aria-pressed=true]{outline:2.5px solid var(--red);outline-offset:1px}.nlw .nlw-st__inks input,.nlw .nlw-st__sheetc input{grid-column:1/-1;height:30px;padding:2px;cursor:pointer}
.nlw-st__range,.nlw-st__line>span,.nlw-st__sheetc{display:grid;color:var(--ink-2);font-size:12px;font-weight:700}.nlw .nlw-st__range input{min-height:24px;padding:0;border:0;background:none;accent-color:var(--red)}
.nlw-st__checks{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px}.nlw-st__checks label{display:flex;align-items:center;gap:6px}
.nlw-st__line .nlw-segs{grid-auto-flow:column;grid-auto-columns:1fr;grid-template-columns:none;margin:3px 0 0}.nlw-st__line .nlw-seg{padding:0 3px;font-size:12px}
.nlw-st__side .nlw-acts{margin:0}.nlw-st__end{position:sticky;bottom:-12px;padding:8px 0;background:var(--paper);border-top:1px solid var(--rule)}
.nlw .nlw-btn:disabled{opacity:.45;cursor:default}
@media (max-width:700px){.nlw.nlw-studio{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,46%);height:78vh}}
.nlw-over .nlw-studio{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,46%)}
@media (prefers-reduced-motion:reduce){.nlw-g.low .nlw-g__t{animation:none}}
`;
