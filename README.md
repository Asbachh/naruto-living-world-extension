# Naruto Living World

A Lumiverse extension for the *Naruto RPG: The Living World* card (V0.5.2). It turns the card's `### WORLD STATE ###` header into a window with your health, wounds, powers, jutsu, map and saves. It does nothing in chats that don't use the card.

<p align="center">
  <img src="docs/power.webp" width="32%" alt="The Status tab showing the Nine-Tails and how much of its chakra is left">
  <img src="docs/jutsu.webp" width="32%" alt="The Jutsu tab with learned techniques as scrolls, each with its cost and the casts left">
  <img src="docs/map.webp" width="32%" alt="The Map tab with the route from Konohagakure to the Great Naruto Bridge">
</p>

## Install
You need Lumiverse 0.6.0 or newer and the card.

1. In Lumiverse, open the drawer and go to **Extensions**.
2. Click **Add Extension** and paste this address:
   ```
   https://github.com/Asbachh/naruto-living-world-extension
   ```
3. Click **Install from Source**.
4. New extensions start switched off, so turn on the switch next to **Naruto Living World**.
5. Open its details and click **Enable All** under **Permissions**. On a shared server, an admin may have to do this.
6. Open a chat that uses the Naruto card. The window fills in after the first gameplay reply.

| Permission | Used to |
|---|---|
| `chats`, `chat_mutation` | Read the chat. Messages are never edited |
| `interceptor` | Remind the AI of costs and open records. You can turn this off under **Saves** |
| `ui_panels` | Show the window |

To update, click **Update** in the extension's details and approve any new permissions.

## What it shows

| Tab | Shows |
|---|---|
| Status | HP, chakra and extra pools, the current fight, your powers, wounds and conditions, what rest will recover, and who is with you. [More below](#status) |
| Sheet | Style ranks and identity. In Dice Mode (Stat Block Mode), also the eight stats, each one's roll bonus and the latest d20 checks. The mode follows the player's command and stays on until dropped |
| Jutsu | **Learned**: cost, efficiency, casts left and why one can't be cast, with sorting and a **Castable now** filter. **Stored**: scrolls, techniques seen and techniques being studied |
| Map | Where you are on the ◆ line, the road while travelling, places you've been and by which day. It opens on the world map; tap any place to see it up close. The five great villages, marked ›, have maps of their own, and every other place has a painted picture. The button at the top goes back out. Each picture comes with what the place is like, who runs it, prices, rules and dangers, or type in **Find a place** to jump to it. Story events are left out |
| World | Place, arc, scene, gear, a [page for each summoning contract](#summon-pages), and the latest state of every mission, promise, bond, secret, person and operation on the card's ledger lines, which you can search |
| Saves | Named saves, one autosave per in-world day (last five per chat), import, window size and settings |

### Status

<p align="center">
  <img src="docs/combat.webp" width="32%" alt="The combat panel with three fighters, their body and chakra bars, and the stakes">
  <img src="docs/wounds.webp" width="32%" alt="The body figure with three numbered wounds, each at a different stage of healing">
  <img src="docs/eyes.webp" width="32%" alt="A Mangekyō Sharingan with seven of ten Sight left">
</p>

- **Combat:** the card's combat panel, during a fight, with the [clash helper](#clash-helper) under it.
- **This reply:** what the last reply changed.
- **Power:** a picture of each power the header lists.
  - **Eyes:** Sharingan with its tomoe, Mangekyō with its Sight, Byakugan, Rinnegan, Rinne Sharingan, Tenseigan, Ketsuryūgan, and hybrids such as "Rinnegan + Sharingan".
  - **Tailed beasts:** the One-Tail to the Ten-Tails. A tail stays lit for each share of chakra left.
  - **Jinchūriki:** the stage the header names, worn by the same body figure: Version 1 and its tails, Version 2, Nine-Tails Chakra Mode, Kurama Mode with its coat, or Tailed Beast Mode. With eight tails out, Kurama's skinless fox takes the figure's place. The Ten-Tails' host is only uncontrolled or controlled.
  - **Other forms:** open gates, Sage Mode (toad, snake, slug and Six Paths) and the cursed seal.
  - **Your own:** original eyes and beasts are drawn from their name and any colour, shape or animal the header gives.
- **Body:** each wound is numbered where it is, with how far it has healed and since which day. Tap a body part for its own wounds. Status tags, flags and HP and chakra thresholds are beside the figure.
- **Recovery:** what a night's sleep, a full day's rest or a day in hospital gives back, including a tailed beast's chakra.
- **Squad and nearby:** [who is with you](#squad-and-nearby), and what the ledger says about each.

The seal at the top carries your village's mark in its nation's colours, and so does the plate on the body figure's forehead. It follows the header's allegiance and rank: a missing-nin's mark is scratched through, and Academy students and civilians wear no plate. Twenty-two marks are drawn, from Konohagakure to the Allied Shinobi Forces.

Conditions also show as small seals under the HP bar on every tab. If something in the header doesn't add up, a note appears in the bottom bar.

### Squad and nearby

<p align="center">
  <img src="docs/squad.webp" width="32%" alt="The squad list, with Sakura and Naruto opened to show their bonds and where Naruto was last seen">
  <img src="docs/village.webp" width="32%" alt="A Sunagakure shinobi: the window's seal is green with the Sand's hourglass, and so is the forehead plate">
  <img src="docs/summons.webp" width="32%" alt="The toads' summon page: Gamabunta with his pipe, standing at Recognised, and the cost of each size">
</p>

The squad comes from the header's Bond / Party line, and everyone else from Current Scene and the combat panel. Tap a person for their bonds with you and others, where they were last seen, what they know, and how they're holding up in a fight. If the header only says "Team 7", its members aren't guessed.

**Talk to** and **Find** write the line for you. The round seal shows the home village of people from the Characters book, as the world knows it: it never gives away a hidden identity or a spy.

### Summon pages
Each contract on the ledger, or in a save's list, gets a page in **World**:
- **Standing**, from Unknown to Honoured, and how you got there.
- **Small, medium and boss:** what each costs you right now, and whether it will answer. A boss comes willingly from Recognised up, and won't fit in a tunnel.
- **Members met, debts,** and whether they may summon you.

**Call** writes the line once you've learned Summoning. There are pictures of toads, slugs, snakes, ninken, monkeys, salamanders, hawks, tortoises and ninja cats; any other clan gets the summoning seal.

### Clash helper

<p align="center">
  <img src="docs/clash.webp" width="48%" alt="The clash helper: an enemy's Lightning technique, the wheel of five natures, and which jutsu beat it">
</p>

Pick the technique coming at you, and your jutsu are sorted by how they'd do against it: **Breaks through**, **Wins**, **Ties**, **Holds it off** or **Overwhelmed**. If the combat panel names the technique, it's filled in for you. Otherwise search the jutsu book, or tap a rank and a nature on the wheel.

It uses the card's own clash rule: rank, the nature wheel, extra chakra, unstable or hurried casts, and rain on Fire. A dashed button appears when pouring in extra chakra would change the result and you can afford it. Jutsu you can't cast, and ones that don't meet a technique head-on, are listed below. The enemy's own casting check stays hidden, so it shows the likely result.

### Change look
**Change look** lets you design the picture of any power except the gates. It opens a form with a live picture:
- **Eyes and Sage Mode:** tap one of 14 eyes, then a pupil and a colour if you like, for both eyes, one eye or a third eye on the brow. **Fine details** holds the pattern, tomoe, rings and other colours. Choices that would clutter the eye are locked and say why.
- **Tailed beasts:** body, tails, hide and eye colour.
- **Cursed seals:** mark and colours.

A design belongs to the character's name, so it stays when you resume a save in a new chat. It never changes the story or the rules.

### Buttons that write for you
**Treat**, **Do it**, **Use**, **Call**, **Talk to** and **Find** write a line in the message box for you to change or send. They never send it themselves. In Hand Seal Mode, **Use** and **Call** write the hand seals too.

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

## Art credits
The village marks and summons are our own drawings of designs from the show; no frame was copied.

For the maps, all paintings and drawings are original and generated by the scripts above; no artwork was copied. The world's coastline is traced from ShadowRebirth's *The Elemental Nations*, and Konohagakure's layout follows a village map by Cooro. The other four villages are our own layouts from the World book's descriptions, with ideas for their general plan from village maps by RALEX (@AlexFarkas_Pato). Places the book doesn't pin down are marked as approximate, and a land it only names is painted from its name.

## Remove
Switch it off or click **Remove extension** in its details under **Extensions**. Lumiverse may delete its saves when you remove it, so first use **Copy** on any you want to keep. Chat messages are never edited. A save you resumed with it shows its `<shinobi>` block again.
