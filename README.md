# Naruto Living World

A Lumiverse extension for the *Naruto RPG: The Living World* card (V0.5.2). It reads the card's `### WORLD STATE ###` header and does nothing in chats that don't use the card.

| Tab | Shows |
|---|---|
| Status | HP, chakra and extra pools; the combat panel during a fight; status tags, flags and HP/chakra thresholds; wounds on a body figure; what rest will recover |
| Sheet | Style ranks and identity. In Dice Mode (Stat Block Mode), also the eight stats, each one's roll bonus and the latest d20 checks. The mode follows the player's command and stays on until dropped |
| Jutsu | **Learned**: cost, efficiency, casts left and why one can't be cast. **Stored**: scrolls, techniques seen and techniques being studied |
| World | Place, arc, scene, gear, and the latest state of every mission, promise, bond, secret, person, contract and operation on the card's ledger lines |
| Saves | Named saves, one autosave per in-world day (last five per chat), import and settings |

## How it works
- **The header is the authority** for HP, chakra, stats, wounds and Signature. State is rebuilt from the chat each time, so swipes, edits and deletes undo themselves.
- **Nothing is invented.** Conditions, penalties, recovery and pouch limits are the card's own rules. The extension asks the AI for no extra output.
- **Records come from the card's `[LEDGER Day N]` lines.** Open ones are repeated to the AI, so they survive after the reply that set them leaves the context.
- **Cost = base × control × stage × fit, capped at ×3**, from the card's chakra arithmetic. Efficiency is the base divided by that cost. The base is worked back from the first cost the header prints; edit it on the jutsu if that is wrong.

## Develop
`bun install`, then `bun test`, `bun run typecheck` and `bun run build`. Commit `dist/`. Keep the version the same in `spindle.json` and `package.json`.

After changing the jutsu lorebook: `bun run catalog "<path to 04_Jutsu_V3.3.json>"`, then build.

## Remove
Disable or uninstall it in Lumiverse. Chat messages are never edited. A save you resumed with it shows its `<shinobi>` block again.
