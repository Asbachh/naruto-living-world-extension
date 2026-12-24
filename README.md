# Naruto Living World

A Lumiverse extension for the *Naruto RPG: The Living World* card (V0.5.2). It reads the card's `### WORLD STATE ###` header and does nothing in chats that don't use the card.

| Tab | Shows |
|---|---|
| Status | HP, chakra and extra pools; the combat panel during a fight; **Power**, a picture of your eyes (Sharingan tomoe, Mangekyō and its Sight, Byakugan, Rinnegan, Rinne Sharingan, Tenseigan, Ketsuryūgan), tailed beast from the One-Tail to the Ten-Tails (a tail stays lit for each share of chakra left), the jinchūriki in the stage the header names (Version 1 and its tails, Version 2, Nine-Tails Chakra Mode, Kurama Mode with its coat, Tailed Beast Mode; for the Ten-Tails, only uncontrolled and controlled), worn by the same body figure, original eyes and beasts drawn from their name and any colour, shape or animal the header gives, hybrid eyes such as "Rinnegan + Sharingan", open gates, Sage Mode (toad, snake, slug and Six Paths) and cursed seal, shown only when the header lists them; **Change look** on any of these but the gates lets you design the picture yourself; what the last reply changed; a body figure with each wound numbered where it is, how far it has healed and since which day; tap a body part for its own wounds; status tags, flags and HP/chakra thresholds beside it; what rest will recover |
| Sheet | Style ranks and identity. In Dice Mode (Stat Block Mode), also the eight stats, each one's roll bonus and the latest d20 checks. The mode follows the player's command and stays on until dropped |
| Jutsu | **Learned**: cost, efficiency, casts left and why one can't be cast, with sorting and a **Castable now** filter. **Stored**: scrolls, techniques seen and techniques being studied |
| Map | Where you are on the ◆ line, the road while travelling, places you've been and by which day. It opens on the world map; tap any place to see it up close. The five great villages, marked ›, have maps of their own, and every other place has a painted picture. The button at the top goes back out. Each picture comes with what the place is like, who runs it, prices, rules and dangers, or type in **Find a place** to jump to it. Story events are left out |
| World | Place, arc, scene, gear, and the latest state of every mission, promise, bond, secret, person, contract and operation on the card's ledger lines, which you can search |
| Saves | Named saves, one autosave per in-world day (last five per chat), import, window size and settings |

**Change look** opens a form with a live picture. Eyes and Sage Mode: tap one of 14 eyes, then a pupil and a colour if you like, for both eyes, one eye or a third eye on the brow. **Fine details** holds the pattern, tomoe, rings and other colours; choices that would clutter the eye are locked and say why. Tailed beasts: body, tails, hide and eye colour. Cursed seals: mark and colours. A design belongs to the character's name, so it stays when you resume a save in a new chat, and it never changes the story or the rules.

Conditions also show as small seals under the HP bar on every tab. If something in the header doesn't add up, a note appears in the bottom bar. **Treat**, **Do it** and **Use** write a line in the message box for you to change or send; they never send it themselves.

## How it works
- **The header is the authority** for HP, chakra, stats, wounds and Signature. State is rebuilt from the chat each time, so swipes, edits and deletes undo themselves.
- **Nothing is invented.** Conditions, penalties, recovery and pouch limits are the card's own rules. The extension asks the AI for no extra output.
- **Records come from the card's `[LEDGER Day N]` lines.** Open ones are repeated to the AI, so they survive after the reply that set them leaves the context.
- **Cost = base × control × stage × fit, capped at ×3**, from the card's chakra arithmetic. Efficiency is the base divided by that cost. The base is worked back from the first cost the header prints; edit it on the jutsu if that is wrong.

## Develop
`bun install`, then `bun test`, `bun run typecheck` and `bun run build`. Commit `dist/`. Keep the version the same in `spindle.json` and `package.json`.

After changing the jutsu lorebook: `bun run catalog "<path to 04_Jutsu_V3.3.json>"`, then build.

The maps are painted by scripts (Bun and Python with Pillow):
1. `python scripts/build-map.py "<map folder>"` rebuilds the outlines, only needed if the source maps change.
2. `mkdir art`, then `bun run paint` paints the maps and views into `art/`. `villages.py` and `places.py` need a font with Japanese characters.
3. Copy the `.webp` and `.avif` files from `art/` to `src/frontend/art/`, then build. `src/frontend/views.ts` says which picture belongs to which place.

Place names and positions are in `src/shared/places.ts`, and the descriptions in `src/shared/place-info.ts`. Where the source map and the card's World book disagree, the book wins; `test/engine.test.ts` lists its position statements.

## Map credits
All paintings and drawings are original and generated by the scripts above; no artwork was copied. The world's coastline is traced from ShadowRebirth's *The Elemental Nations*, and Konohagakure's layout follows a village map by Cooro. The other four villages are our own layouts from the World book's descriptions, with ideas for their general plan from village maps by RALEX (@AlexFarkas_Pato). Places the book doesn't pin down are marked as approximate, and a land it only names is painted from its name.

## Remove
Disable or uninstall it in Lumiverse. Chat messages are never edited. A save you resumed with it shows its `<shinobi>` block again.
