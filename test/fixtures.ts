export interface H { day?: number; time?: string; hp?: string; ck?: string; tags?: string; control?: string; sig?: string; gear?: string; modes?: string }
export const header = (o: H = {}) => `### WORLD STATE ###
Day ${o.day ?? 3} | April 6 | ${o.time ?? "09:10 Morning"}
◆ Land of Fire → Konohagakure → Training Grounds → Training Ground 3
Campaign Phase: Part I · Prologue — Land of Waves — Branch: canon baseline
Campaign Objective: Pass Kakashi's test and stay a genin (open)
${o.modes ? `Modes: ${o.modes}\n` : ""}Chronology — Source Window: Chapter 4
Identity: Sora Takahashi | Age 12 (DOB March 28 · Genin) | Konoha orphan | Konoha Genin, Team 7 reserve — Allegiance: Konohagakure — Chakra: Genin · ${o.control ?? "Refined"} | Wind · Fire
Condition: ${o.tags ?? "[fatigue]"} — Equipment / Resources: ${o.gear ?? "kunai ×6, smoke bombs ×2, wire, Ryo: 1,200"} — Bond / Party: Team 7
Vitals: HP ${o.hp ?? "100/100"} · Chakra ${o.ck ?? "92/120"}
Sheet — Stats: Nin 2 · Tai 2.5 · Gen 1 · Int 2 · Str 2 · Spd 2.5 · Sta 3 · Seals 2 (17/40) — Styles: Wind Adept 1/5 · Fire Adept 0/5 · Ninjutsu Adept 2/5 · Taijutsu Adept 3/5 — Signature: ${o.sig ?? "Shadow Clone (B · 33, +7 a clone) · Wind Release: Gale Palm (C · 30 · Unstable) · Substitution (E · 4)"}
Threads — Current Scene: Kakashi Hatake, Sakura Haruno at the posts — Hooks: !--WI_EXCLUDE_START--! Iruka promised ramen !--WI_EXCLUDE_END--!
LW_CURRENT: NS-ARC-01
***`;
export const reply = (o: H = {}, ledger: string[] = [], prose = "The bells chime.") =>
  `${header(o)}\n${prose}${ledger.length ? `\n[LEDGER Day ${o.day ?? 3}] ${ledger.join(" · ")}` : ""}`;
export const COMBAT = `### ⚔ COMBAT ###
Exchange 2 · Field: shallow lake, mist · Exits: the treeline
Sora Takahashi: HP 44/100 · Chakra 27/120 · [injury: deep cut on left forearm — Raw] · forming Tiger · hold the line
Zabuza Momochi: body hurt · chakra winded · raising the Executioner's Blade · finish the bridge builder
Stakes: Tazuna's life; Kakashi is watching
***`;
export const START = "Naruto_Start_Handler\nStart at Prologue";
export const msgs = (...texts: string[]) => texts.map((text, i) => ({ id: `m${i}`, index: i, isUser: i % 2 === 0, text }));
