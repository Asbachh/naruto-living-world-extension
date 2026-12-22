# Naruto Living World

A Lumiverse extension for the *Naruto RPG: The Living World* card (V0.5.2). It reads the card's `### WORLD STATE ###` header and does nothing in chats that don't use the card.

| Tab | Shows |
|---|---|
| Status | HP, chakra and extra pools, survival conditions, wounds on a body figure, food, water and rest |
| Sheet | The eight stats, with what conditions take off them, and style ranks |
| Jutsu | **Learned**: cost, efficiency, casts left and why one can't be cast. **Stored**: scrolls, techniques seen and techniques being studied |
| World | Place, arc, quests, scene, gear and the card's ledger lines |
| Saves | Named saves, one autosave per in-world day (last five per chat), import and settings |

## How it works
- **The header is the authority** for HP, chakra, stats, wounds and Signature. State is rebuilt from the chat each time, so swipes, edits and deletes undo themselves.
- **A hidden `<shinobi>` footer** carries what the header can't: meals, sleep, moods and stored jutsu.
- **Needs follow the header's Day and time.** A skip of six hours or more counts as fed and, overnight, rested, unless the reply says otherwise.
- **Cost = base × control × stage × fit, capped at ×3**, from the card's chakra arithmetic. Efficiency is the base divided by that cost. The base is worked back from the first cost the header prints; edit it on the jutsu if that is wrong.
- **Condition penalties are house rules** added by this extension, not part of the card. They stack to at most −1.5 a stat.

## Develop
`bun install`, then `bun test`, `bun run typecheck` and `bun run build`. Commit `dist/`. Keep the version the same in `spindle.json` and `package.json`.

After changing the jutsu lorebook: `bun run catalog "<path to 04_Jutsu_V3.3.json>"`, then build.

## Remove
Disable or uninstall it in Lumiverse. Chat messages are never edited; leftover `<shinobi>` footers in old replies become visible.
