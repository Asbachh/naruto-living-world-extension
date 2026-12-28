# Naruto Living World

A Lumiverse extension for the *Naruto RPG: The Living World* card (V0.5.2 to V0.5.6). It turns the card's `### WORLD STATE ###` header into a window for your health, wounds, powers, jutsu, summons, squad and map, and keeps the wider story moving behind the scenes. It does nothing in chats that don't use the card.

**[Features](#features)** · **[Install](#install)** · **[In detail](#in-detail)** · **[How it works](#how-it-works)**

## Features

<table>
<tr>
<td colspan="3" valign="top"><img src="docs/people.webp" alt="Two views of the People tab: everyone Sora knows of as portrait cards, and Kakashi's page with standing, team, bond and jutsu"><br><b><a href="#people">People: your own databook</a></b><br>A page for everyone your character has met or heard of: standing, village, clan, team, jutsu, strengths, family and what passed between you. It follows the story, and fills in as your character learns.</td>
</tr>
<tr>
<td colspan="3" valign="top"><img src="docs/store.webp" alt="Haku's page twice: first with a torn seal and a whole one, each with a hint, then with both opened to show what happens in the books and what happens in this story instead. Below, the page of Sasuke, who died early"><br><b><a href="#whats-in-store">What's in store</a></b><br>What your story still has waiting for each person, sealed. Break a seal to read one turn, and see which ones you've already changed. The AI is told too, so people act like they're headed somewhere.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/power.webp" alt="The Nine-Tails with how much of its chakra is left"><br><b>Powers, painted</b><br>Every power in your header has a picture: all ten tailed beasts, each jinchūriki stage, the Eight Gates, Sage Mode and cursed seals.</td>
<td width="33%" valign="top"><img src="docs/eyes.webp" alt="A Mangekyō Sharingan with seven of ten Sight left"><br><b>Dōjutsu</b><br>From Sharingan to Rinnegan, Byakugan and Tenseigan, hybrids too, with the Sight you have left.</td>
<td width="33%" valign="top"><img src="docs/look.webp" alt="The design form: 14 eyes, pupils and colours under a live picture"><br><b><a href="#change-look">Change look</a></b><br>Design your eyes, beasts, modes, gates, seals and jutsu with a live picture.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/draw.webp" alt="The drawing sheet: a hand-drawn iris, the tools beside it and a note of how it looks"><br><b><a href="#draw-it-yourself">Draw it yourself</a></b><br>Brush, shapes, stamps and symmetry on any power or jutsu, over the predefined picture or a blank sheet.</td>
<td width="33%" valign="top"><img src="docs/make.webp" alt="Glass Release, a bloodline that blends Fire and Lightning, with a checklist of what is still missing"><br><b><a href="#make-your-own">Make your own</a></b><br>Your own jutsu, kekkei genkai, dōjutsu, sage mode, chakra mode or tailed beast, checked against the card's rules.</td>
<td width="33%" valign="top"><img src="docs/mode.webp" alt="The Lightning Release Chakra Mode round the body, with the player's own note under it"><br><b>How it looks</b><br>A short note saved with every design. The AI gets it, so the story describes your powers the way you see them.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/combat.webp" alt="The combat panel with three fighters, their body and chakra bars, and the stakes"><br><b>Combat panel</b><br>Everyone in the fight with their body, chakra and status, plus the field, exits and stakes.</td>
<td width="33%" valign="top"><img src="docs/guide.webp" alt="Six tips for a fight with Zabuza, such as breaking a long set of hand seals, with buttons beside them"><br><b><a href="#fight-guide">Fight guide</a></b><br>What to try right now, which of your jutsu answer theirs, and what you've worked out about your opponent: stats, habits and weak spots.</td>
<td width="33%" valign="top"><img src="docs/wounds.webp" alt="The body figure with three numbered wounds, each at a different stage of healing"><br><b>Body and wounds</b><br>Each wound numbered where it is, how far it has healed, and what every condition does to you.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/jutsu.webp" alt="Learned techniques as scrolls, each with its cost and the casts left"><br><b>Jutsu scrolls</b><br>What each technique costs you, how many casts you have left, its seals, and how far your training has come.</td>
<td width="33%" valign="top"><img src="docs/summons.webp" alt="The toads' page: Gamabunta with his pipe, standing at Recognised, and the cost of each size"><br><b><a href="#summon-pages">Summon pages</a></b><br>Your standing with each clan, who will answer, and what each size costs.</td>
<td width="33%" valign="top"><img src="docs/map.webp" alt="The route from Konohagakure to the Great Naruto Bridge"><br><b>Map</b><br>Your road across the world, maps of the five great villages, and a painted view of the places on them.</td>
</tr>
<tr>
<td colspan="3" valign="top"><img src="docs/changed.webp" alt="Three views of the Map tab: the unfinished bridge at the Land of Waves, the crater where Konohagakure stood, and the fronts of the Third Shinobi World War"><br><b><a href="#a-map-of-your-story">A map of your story</a></b><br>The bridge is a building site until it's finished, and Konohagakure is a crater after Pain's attack, but only if that happened in your story. The Warring States and the Shinobi World Wars have maps of their own.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/close.webp" alt="Konohagakure up close: tiled roofs, lanterns and people on the streets around Market Square II"><br><b><a href="#up-close-and-inside">Up close</a></b><br>Zoom in and the maps are drawn again, sharp, down to roof tiles, lanterns and people on the street.</td>
<td width="33%" valign="top"><img src="docs/inside.webp" alt="The ground floor of the Hokage Tower from above, with a pin at the Mission Desk"><br><b><a href="#up-close-and-inside">Step inside</a></b><br>Floor plans of 40 buildings, with a pin in the room you're in.</td>
<td width="33%" valign="top"><b><a href="#what-you-changed">What you changed</a></b><br>Change the original story and it stays changed: the AI is told which later events that undoes or bends, and which consequences are due today.</td>
</tr>
<tr>
<td colspan="3" valign="top"><img src="docs/bingo.webp" alt="Three views of the Bingo Book: Sora's own page with a C-rank and 800,000 ryō on their head, the black market's prices on Asuma and Chiriku, and the crossed-out pages of Zabuza, Raiga and Sasori"><br><b><a href="#bingo-book">Bingo Book</a></b><br>Who is wanted, by whom, what for and for how much, as far as your character could read it. The dead are crossed out, and if you go rogue, one of the pages is yours.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/squad.webp" alt="Cards for Kakashi, Sakura and Naruto. Sakura's banner is open, with coloured lines showing who feels what about whom"><br><b><a href="#squad-and-nearby">Squad and nearby</a></b><br>A card for everyone with you. Tap one to see who feels what about whom, what they know, and where they were last seen.</td>
<td width="33%" valign="top"><img src="docs/village.webp" alt="A Sunagakure shinobi: the window's seal is green with the Sand's hourglass, and so is the forehead plate"><br><b>Village headbands</b><br>Your village's mark and colours. Missing-nin get theirs scratched through.</td>
<td width="33%" valign="top"><img src="docs/dice.webp" alt="The stat wheel with eight stats, two d20 checks and style ranks"><br><b>Dice Mode</b><br>Your eight stats, what each adds to a roll, and your latest d20 checks.</td>
</tr>
</table>

Also in the window:
- **[World events](#world-events):** what has happened in the wider story, as far as your character knows. The AI gets the whole truth, and you don't see it.
- **[The chapter, scene by scene](#the-chapter-scene-by-scene):** all 710 chapters of the manga, scene by scene. The AI is told which scene is on, and you see the ones you've played.
- **[Coming up](#world-events):** spoiler-free hints at the next few turns of the story, and roughly how far off they are.
- **[What you changed](#what-you-changed):** how your story differs from the original, what is on its way because of it and what came of the rest.
- **[Smart pages](#smart-pages):** the AI gets the pages of the people who are there, up to the arc you're in. Fewer tokens, and fewer slips about what comes later.
- **Recovery:** what a night's sleep, a day's rest or a day in hospital gives back.
- **[Missions](#missions):** what each one is about, who asked, where, by when and for how much, and how it is going.
- **Records:** the promises, bonds, people and operations on the card's ledger that your character could know about, with search.
- **Saves:** named saves and one autosave per in-world day, ready to resume in a new chat.
- **[Buttons that write for you](#buttons-that-write-for-you):** they put a line in the message box and never send it.
- **Conditions at a glance:** small seals under the HP bar on every tab.
- **[Switches](#turn-parts-off):** turn off any part you don't want.

Your own state comes from what the card already prints, and the AI is asked for no extra blocks or panels. It's asked to add four things, all on a ledger line: the name of a scene that has ended, a mission's description, your price if you live outside a village, and what somebody wants once the books have nothing left for them. The looks and powers you make yourself are yours.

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
| `interceptor` | Remind the AI of costs and open records, ask it for missing mission descriptions, and tell it how your powers look, what you made yourself and what goes on out of sight. Under **Saves** you can turn off all of it, only the last parts, or [what a single feature asks for](#turn-parts-off) |
| `generation` | Choose which of the card's pages the AI gets for a reply, for [Smart pages](#smart-pages). Without it, that part does nothing and the rest works as before. The extension never starts a reply or calls a model |
| `ui_panels` | Show the window |

To update, click **Update** in the extension's details and approve any new permissions.

## In detail

| Tab | Shows |
|---|---|
| Status | HP, chakra and extra pools, the current fight, your powers, wounds and conditions, what rest will recover, and who is with you. [More below](#status) |
| Sheet | Style ranks and identity. In Dice Mode (Stat Block Mode), also the eight stats, each one's roll bonus and the latest d20 checks. The mode follows the player's command and stays on until dropped |
| Jutsu | **Learned**: cost, efficiency, casts left and why one can't be cast, with sorting and a **Castable now** filter. **Stored**: scrolls, techniques seen and techniques being studied |
| Map | Where you are on the ◆ line, the road while travelling, places you've been and by which day. It opens on the world map; tap any place to see it up close. The five great villages, marked ›, have maps of their own, and every other place has a painted picture, its [rooms](#up-close-and-inside), or both. The button at the top goes back out. Each place comes with what the place is like, who runs it, prices, rules and dangers, or type in **Find a place** to jump to it. Story events are left out |
| World | Place, scene, [what is coming up, world events and who leads the villages](#world-events), gear, arc, a [page for each summoning contract](#summon-pages), and the latest state of what your character knows from the card's ledger lines, which you can search |
| Saves | Named saves, one autosave per in-world day (last five per chat), import, [a switch for each feature](#turn-parts-off), window size and settings. Each save builds on the last one the card printed, so typing `SAVE` now and then makes them more complete |

### Status

- **Combat:** the card's combat panel, during a fight, with the [fight guide](#fight-guide) under it.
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

### A map of your story
The maps show the world as it stands at this point of your story, and only what really happened in it.

<img src="docs/states.webp" alt="Three views of the Map tab: the Land of Waves under Gatō's ships, the battlefields of the Fourth Shinobi World War, and the world asleep under the Infinite Tsukuyomi">

- **The Land of Waves** is under Gatō, with his ships in the harbour, until he falls.
- **The bridge** there is an *Unfinished bridge* until the first story is over. If the mission goes another way but the builder is left in peace, it becomes the *Bridge to the Land of Waves* until your story gives it a name.
- **The Chūnin Exams** move from the Academy to the Forest of Death to the stadium, and each is marked while its exam is on.
- **Konohagakure** is under attack while the Crush or Pain's attack is going on, has breached walls after the Crush, is a crater with a tent camp after Pain's attack, goes up again in fresh timber, and has high buildings in the epilogue. The Hokage Rock gains a face with each new Hokage.
- **Akatsuki leaves its marks:** Sunagakure after the Kazekage is taken, the Fire Temple in ruins, the pit in the Nara forest, and the hall of the Five Kage Summit in the Land of Iron.
- **The Fourth Shinobi World War** has its battlefields, the Allied Shinobi HQ, evacuated towns and the enemy's base. Later the God Tree rises, and under the Infinite Tsukuyomi the whole world is red and asleep. The battlefields and the tree are placed after the war map in the manga, so their positions are approximate.
- **Elsewhere,** Tanzaku Castle, the hospital roof, the Tenchi and Samurai Bridges, the statues at the Valley of the End and Otogakure change too.
- **What-ifs count.** If the One-Tail breaks into Konohagakure, a quarter of it lies under sand. If Gatō wins, the harbour stays closed. If the God Tree is cut down, nobody falls asleep.
- **If it didn't happen, nothing changes.** Turn Pain's attack aside and the village stays whole. When an event becomes uncertain because of something you did, the place stays as it was until the story says otherwise.
- **Your story has the last word.** A ledger line such as `Tanzaku Quarters: whole → burned down` or `Sunagakure: free → occupied`, the save's `Location states` or a ◆ line such as `Konohagakure (ruins)` changes the map for any place on it.
- **News takes time.** What happens far away shows once word has reached your character. **Changed in your story**, under the map, lists what they know of.

**Earlier times** have a map of their own: the Warring States, the founding of Konohagakure, the First, Second and Third Shinobi World Wars, and the years after the Nine-Tails' attack. Hidden villages appear once they've been founded, places carry the names and leaders of the time where the World book gives them, and crossed swords mark the fronts. The age comes from the arc the card is in, or in a sandbox from `Era:` on the header's Chronology line. The village maps keep the layout of Naruto's own time, since the book describes no older one.

The AI gets nothing extra from this.

### Up close and inside
**Zoom in** on any of the six maps and it is drawn again as sharp shapes: roof tiles, windows, trees, bridges, mountains, and little towns at the marked places. Closer still, there are lanterns, people on the streets, boats and flowers. Streets and quarters the World book names show their names.

**Step inside** opens a building's floor plan. There are 40 buildings: the five Kages' offices, the Academy, the hospital, Ichiraku, the arena, libraries, shops, clan houses, shrines and more, plus the usual sort of inn, flat and tavern.
- When your ◆ line is inside one, the map has a button for its rooms, and a pin shows which one you're in.
- Tap a room to read what it's for. **Go here** writes the move in your message box, if you could walk there now. It never sends it.
- **Find a place** finds rooms too, such as `operating theatre`.
- The World book describes about half of the 185 rooms. The others are drawn the way such places usually are and say so when you tap them. The book has no floor plans, so every layout is our own.
- Hidden rooms are left out until the story has taken you there.

While a scene is in one of these buildings, the AI gets the list of its rooms, so the story and the plan agree. If the story has already said something else, the story wins.

### World events
<img src="docs/world.webp" width="480" alt="Three hints at what is coming up, and below them a timeline of what the character knows: something seen, a rumour, village talk and finished quests">

The story goes on while you do something else. The extension keeps track of it in two versions.

**You see what your character knows,** newest first:
- **Your own story quests**, under way and finished, how they ended, and the [scenes](#the-chapter-scene-by-scene) you've played in them.
- **What you learned**, and how: you saw it, were told, worked it out or heard a rumour. A false belief just says **Believes**, so the page doesn't give it away.
- **News and village talk.** News reaches you the next day in the village it's about and after about four days elsewhere. Village talk stays in its village. It's what ordinary people would say, without the secrets behind it.
- **Who leads the villages**, as far as the world knows.

Ledger entries your character couldn't know about are left out everywhere in the window: moves by Akatsuki or Root, other people's secrets, and people who moved while you weren't there. The **Ledger** section says how many are missing. The card still prints its ledger lines in the chat, folded up, so leave those closed if you don't want spoilers.

**Coming up** gives a glimpse of the next three days on which something happens in the story, such as "In 2 days: Mist on a lake, and a very large sword." The hints name nobody and don't say how anything ends. Tick **Show their names (spoilers)** to see what the events are called. What waits for your own quest says **Next** and **Then** in place of a time. If your story has gone another way, it says that nobody can tell what comes next.

**The AI gets everything,** in a note you don't see:
- the arc's events that are over, under way and still to come, and what each comes to if nobody interferes
- what should be over by now after a time skip, so it can settle that off-screen
- which events went another way in your story, so it doesn't bend them back
- what the hidden players are up to, which operations have stood still, and what your character hasn't learned yet

It covers all 183 events in the two Arcs books, the *Road to Ninja* film and *Naruto Gaiden* included. The books give an order but no dates, so the days between events are estimates. The note tells the AI that they are, that what you've played always wins, and that your own quest waits for you. Historical campaigns, and sandboxes whose header names no chapter, get only the parts that come from the ledger.

To read the note anyway, open the prompt breakdown of a reply in Lumiverse. To turn it off, use **Tell the AI what goes on out of sight** under **Saves**.

### The chapter, scene by scene
The extension holds a page for each of the manga's 700 chapters and the ten of *Naruto Gaiden*: every scene in order, with the place, who is there, what they do and what they mean to say. The header's `Source Window: Chapter N` says which page is open.

**The AI gets,** in the note you don't see:
- which scenes of the chapter are over, which one is on and which are still to come
- the chapter's page itself, if the card's own book didn't load it. V0.5.6 of the card loads it, so there the note stays short. With an older card the page adds 800 to 1,800 tokens a reply, and 3,200 in Chapter 1
- the next chapter's page as soon as the last scene is over, one reply before the card's book can load it
- which of the chapter's quests your story has undone or bent. If none can happen any more, it is told to leave the scenes out and go on to the next chapter that still stands

**How it keeps count:** when a scene ends, the AI writes its name on the ledger line, as in `#7101104: ADVANCED (The Eraser: it lands on his head)`. If it forgets for four replies, the note asks. A scene that was skipped is not gone back to.

**You see** it in two places under **World**:
- **World events:** each story quest lists the scenes you've played in it and what came of them. The chapter you're in is in sight, earlier ones are folded. Scenes your character couldn't know about are left out, on the ledger too.
- **Coming up** starts with where the chapter stands, such as "Chapter 4, scene 3 of 4". **Ways to step in** stays closed until you ask, because it gives away some of what's coming; each one has a button that writes a line for you. **Show their names (spoilers)** names the scenes to come as well.

It works on the arcs of the books. Sandboxes, historical campaigns and arcs of your own have no pages. Saves made here keep every scene, and the card's own save keeps the current chapter's.

### What you changed
Save someone the original story buried, and later events that needed their death can't happen as written. The extension works that out for every arc and tells the AI, so the story doesn't drift back.

**The AI gets,** in the same hidden notes:
- **What is no longer true.** Every arc stands on a few facts, 108 in all, such as "Tsunade is the Fifth". When one of the card's 139 branches takes a fact away, the events that need it are taken off the list of what comes next, with what is true instead.
- **What still comes, but differently,** right beside the event's own summary.
- **What nobody can be sure of.** If the ledger says that an event went another way and no branch covers it, the facts that event was to make true are marked for the AI to decide. The extension doesn't guess.
- **Ripples** (card V0.5.5): the consequences on the header's Campaign Phase line, each with a size and a Day. The extension counts the days and says which are due now, which must wait, which were put off, and which fell off the header while still open. When three waves or one flood come true in an arc, it says that something the arc stands on gives way.
- **Your own arcs** (card V0.5.5): while an `AU Arc` is on the header, the arc it replaced isn't pushed any more, and it stays undone after the story moves on.

An event you have played yourself is never called off afterwards, and what the ledger says always wins.

**You see,** under **World**:
- the changes you made, and the day of each
- that something small, large or huge is on its way, and roughly when. Tick **Show their names (spoilers)** to see what. The card also prints ripples on its header in the chat.
- what came of it, if your character could have noticed

News and the People tab follow: someone who no longer died isn't mourned.

### Missions
<img src="docs/missions.webp" width="480" alt="A mission with its description, client, route, deadline with four days left, pay, squad and latest news">

Every open mission has a card under **World**: what to do and why, the client, the route, the deadline and the days left, the pay, the squad, and the latest news from the ledger. Once it's over, the card moves to the closed list and says how it ended. Story quests under way are in the World events timeline, with a line on what they're about that gives nothing away.

The card has the AI write only a few words when you accept a mission, such as "salt merchant, reach Wave". So when a mission has no proper description, the extension asks the AI to put one on its next ledger line, from what your character was told. It stops asking once it has one. The mission's hidden facts stay hidden. If **Remind the AI of costs and open ledger state** is off, nothing is asked and you see only what the ledger says.

### Squad and nearby

The squad comes from the header's Bond / Party line, and everyone else from Current Scene and the combat panel. Everyone gets a card, squad first, and anyone who isn't here is greyed out. That includes people the story hasn't named, such as "an old ferryman" or "two Sand guards". If the header only says "Team 7", its members aren't guessed.

Tap a card to open that person's banner, and tap it again to close it. Each bond is a line from the one who feels it to the one it's about: green for warm, pink for love, dashed orange for wary, red for hostile, and gold when the words are mixed or unclear. Below are what you know of their knowledge and goals, and where you last saw them. In a fight, the cards and the banner show how they're holding up.

**Talk to** and **Find** write the line for you. The round seal shows the home village of people from the Characters book, as the world knows it: it never gives away a hidden identity or a spy.

#### Your own portraits
People appear as ninja in shadow, and named people with no known village as their initial, because this repository can't include pictures from the show. Tailed beasts show their own drawing. In a private copy, you can put your own in the `portraits` folder, and nothing has to be built:

1. Clone this repository and push it to a new **private** one. (GitHub's Fork button can't make a private fork of a public repository.)
2. Put the pictures in its `portraits` folder, each named after the person: `Kakashi Hatake.png`. PNG, JPG, WebP and AVIF work, up to 12 MB each; about 300 × 460 pixels is plenty. On GitHub, open the folder and use **Add file**, **Upload files**.
3. For people who grow up, add the age: `Naruto Uzumaki (Part I).png`, `Naruto Uzumaki (Shippuden).png`. The other ages are `(Young)`, for the past eras and Kakashi Gaiden, and `(Adult)`, for the epilogue. The picture changes when the header's arc does; if the right age is missing, the closest one is used, except in the past eras.
4. For forms, add the form: `Sasuke Uchiha (Sharingan).png`, or with an age, `Naruto Uzumaki (Part I, Nine-Tails Cloak).png`. The picture shows only while someone is in that form, going by their line in the combat panel, brackets after their name in the Current Scene, or your own header.
   - **Eyes:** Sharingan, Mangekyō, Rinnegan, Byakugan, Susanoo.
   - **Tailed beasts:** Nine-Tails Cloak, Version 2, Chakra Mode, Tailed Beast Mode.
   - **Others:** Sage Mode, Six Paths, Cursed Seal, Cursed Seal Lv 2, Eight Gates (from the third gate), Hundred Seal (which also stays while the ledger's latest line about them mentions it).
   - Any other name works if the story uses the same words: `Chōji Akimichi (Butterfly Mode).png`.
5. For background faces, make a folder called `Stand-ins` inside it. Name each picture with words that fit it and a number: `old man worker 12.png`, `woman ninja leaf 3.png`. People the story hasn't named, and new people the card doesn't know, get one that matches how they're described, and keep it. The banner says **Background face**, so you can tell it isn't a real portrait. If nothing fits, they stay in shadow.
   - **Who:** man, woman, boy, girl, person, old.
   - **Ninja:** ninja, anbu, samurai, hyuga, inuzuka, and the village: leaf, sand, mist, cloud, stone, sound, rain, grass, waterfall, hotwater, frost, star, valley, whirlpool, snow, pebble, moon, key, flower, craft, iron, allied.
   - **Work:** medic, doctor, monk, nun, noble, official, cook, miner, thug, worker, merchant, traveller.
6. Any other folder inside works too, for example `More people` for minor characters. Those pictures are kept smaller, and only the full name finds them, so a new "Akari" in your story doesn't get Akari Tatsushiro's face.
7. In Lumiverse, install the extension from the private copy, or click **Update** if you already did. Do that again whenever you add pictures. **Settings** at the bottom of the **Saves** tab says how many it found.

Your own character works too: name the picture after them. To get a new version of the extension, pull this repository into your copy; the folder stays as it is.

Lumiverse copies the folder in when it installs or updates the extension. If you delete or rename a picture, the old one may stay until you reinstall.

You can also build the pictures into the window: `bun run portraits "path/to/a folder"`, then commit `dist/`. It needs Python with Pillow, makes the pictures smaller, and has to be done again after every update. If a picture is in both places, the one in the folder is used. Neither this command nor the build runs in this public repository while there are pictures in it.

### People
The **People** tab is a databook your character writes as they go. The list has everyone with you, everyone you've met, and everyone you'd have heard of, by village. Search for a name, village, team or jutsu, or narrow it to one village. Each page has:

- **Standing, village, clan and team,** as they are at this point of the story. Gaara is a genin in the Chūnin Exams and the Fifth Kazekage later on, and someone who dies is marked once the news has reached you.
- **What people say about them.** Fame matters: the whole world knows the Sannin, but the Hidden Leaf's own jōnin are only known in the Leaf.
- **Between you:** how you feel about each other, from the card's ledger, and when and where you last met.
- **[What's in store](#whats-in-store):** what the story still has waiting for them.
- **Jutsu:** what they're known for, with rank, nature and what beats it. **Seen** means they used it in front of you and **Heard of** means someone told you. Comrades know more of each other's techniques, and a closely kept one appears only after you've seen it.
- **Strengths, habits and weak spots,** worked out by fighting them, as in the [Fight guide](#fight-guide), or by time spent on the same team.
- **People:** family, teammates, teachers and rivals. Tap one to turn to their page.
- **What you've heard:** the news about them.
- **Small things:** what they like, how they pass the time, their birthday, what they dislike and their blood type. One after 4, 8, 12, 16 and 24 replies together, and in half the time if they're fond of you.

The book holds 153 people. Anyone your own story made up gets a page too, with only what the story has shown. If your story goes another way, the page follows it: someone you kept alive isn't called dead because the books say so, and your ledger always comes first.

Two boxes at the bottom show more than your character knows, and both start unticked. One shows what people keep to themselves, such as hidden techniques, secrets and full stats. The other breaks every seal under What's in store. Until you tick them, none of it is sent to the window. They are the same boxes as in the Fight guide and under Coming up, so ticking one there ticks it here.

### What's in store
Part of everyone's page in the **People** tab: the next turns the story holds for them, each on a sealed slip.

- **A sealed slip** says roughly when it comes and gives a hint that names nobody. For someone you haven't met there is one slip and no hint. Nothing is shown for the dead.
- **Break the seal** and that one slip opens: what happens, their part in it, and any rank, technique or death it brings. It stays open in that chat, and the others stay shut. What is in a sealed slip isn't sent to the window.
- **What you change shows.** A torn seal is something that won't happen now. Opened, slips you've changed show both roads, **In the books** and **In your story**. If someone dies early, their page says that the books had more in store for them.
- **What they want** comes from the card's ledger (`Q-HAKU-01: ACTIVE (find a village that will take them both)`), once your character could know it. If something you set moving is on its way to them, that's here too.
- **People your story made up,** and everyone in the older eras, have no road in the books. If they're with you, a button asks them what they want.

The AI gets a short note about the people in the scene: what comes next for them, where the books end them, and which of that no longer holds here. It's told to let this show in how they act, never to announce it, and not to bring anything forward. Someone you've spent three replies or more with, and for whom the books have nothing left, is given a goal of their own on the ledger. If someone died whom the books still need, the AI is told which events that leaves a hole in. All of this follows the **Tell the AI what goes on out of sight** setting as well as its own switch.

### Bingo Book
The second book in the **People** tab lists the wanted. Each page has a portrait, class, price, who wants them and what for. Tap it for what the book advises, who they've been seen with, what they're known for and when you last met.

What you can read depends on who you are:

| Your character | Reads |
|---|---|
| Student, genin or civilian | The posters on any notice board: famous faces only, without advice |
| Chūnin, jōnin, ANBU or Kage | Your own village's book. Each village has its own: Kakashi is in the Hidden Mist's, not in the Leaf's |
| Missing-nin, or anyone who has been to a bounty station | What a bounty office deals in: every village's list, and prices on people no village would call criminals |

- **It follows your story.** Sasuke's page appears once he has left and gets worse from there. The dead and the caught are crossed out when the news reaches you. What never happened in your story isn't in the book, and whoever you spared stays wanted. In the historical eras it's empty until your story puts a price on someone.
- **Prices are real or missing.** The manga names two, Asuma's and Chiriku's, and two more come from outside it, marked as such. Everyone else says "No price named" until your story names one.
- **If you go rogue,** you get a page of your own. The card has rules for it but no place to keep it, so the AI is asked to put the class, price and crime on the ledger, and to update them when a deed changes them. If nobody has listed you yet, it says that instead.
- **The ledger comes first.** `Bingo Book [Name]: none → B-rank, 2 million ryō (For: arson; By: Sunagakure)` gives anyone a page or changes the one they have, and `→ struck off (pardoned)` crosses it out. Saves keep these.

**Ask around**, **Report a sighting** and **Claim the bounty** write a line for you. The box at the bottom shows the whole book and the secrets behind it, and starts unticked.

### Summon pages
Each contract on the ledger, or in a save's list, gets a page in **World**:
- **Standing**, from Unknown to Honoured, and how you got there.
- **Small, medium and boss:** what each costs you right now, and whether it will answer. A boss comes willingly from Recognised up, and won't fit in a tunnel.
- **Members met, debts,** and whether they may summon you.

**Call** writes the line once you've learned Summoning. There are pictures of toads, slugs, snakes, ninken, monkeys, salamanders, hawks, tortoises and ninja cats; any other clan gets the summoning seal.

### Fight guide
<img src="docs/foe.webp" width="480" alt="Zabuza's page after four exchanges: eight stats beside yours, the techniques seen, his habits and three weak spots">

During a fight, the guide sits under the combat panel.

**Right now** gives up to six tips for this moment, the most urgent first: how to get out of a genjutsu, when seals can still be broken, who the enemy is really after, what the ground and weather change. They come from the combat panel, your header and the card's own rules. Many have a button that writes the line for you.

**Meet …** appears when an enemy is forming a technique, with up to three of your jutsu that answer it.

**Your opponent** fills in as you watch them fight. A rematch starts from what you already know.

| Exchanges watched | You learn |
|---|---|
| 1 | The techniques they've shown, and what beats each |
| 2 | How they fight, then one more habit each exchange |
| 3 | A weak spot, then one more each exchange. One exchange sooner with a dōjutsu, or with Int 3.5 in Dice Mode |
| 3, Dice Mode off | Where they're strong and weak, in words |
| 2, Dice Mode with Int 3.5 | Their eight stats in numbers, beside yours |
| 4, Dice Mode with less | Where they're strong and weak, in words |

There are pages for 117 people and pairs from the story. 49 of them have stats, and those change with the time of the story. Anyone else shows only what the fight has shown you; nothing is made up. **Show everything about them** skips the wait.

**Compare techniques** sorts all your jutsu against any technique: **Breaks through**, **Wins**, **Ties**, **Holds it off** or **Overwhelmed**. It uses the card's own clash rule: rank, the nature wheel, extra chakra, unstable or hurried casts, and rain on Fire. A dashed button appears when pouring in extra chakra would change the result and you can afford it. The enemy's own casting check stays hidden, so it shows the likely result.

### Change look
**Change look** lets you design the picture of any power. It opens a form with a live picture:
- **Eyes and Sage Mode:** tap one of 14 eyes, then a pupil and a colour if you like, for both eyes, one eye or a third eye on the brow. **Fine details** holds the pattern, tomoe, rings and other colours. Whatever would clutter or spoil the eye is locked and says why: too many arms, rings behind tomoe, a slit in a pattern that has no room for one, another pupil on a Byakugan, or lines in the colour of the iris. Drawing by hand has no locks.
- **Tailed beasts:** body, tails, hide and eye colour.
- **Cursed seals:** mark and colours.
- **The beast's cloak and the Eight Gates:** the colours of the chakra, skin and steam. The body figure glows with them too.
- **Chakra modes:** Lightning Release Chakra Mode, Susanoo, Butterfly Mode and the like appear under **Power** while they are active. Pick what surrounds the body and its colours.
- **Jutsu:** open a scroll and press **Picture**. There are 14 pictures, from a ball to a dragon. The first one shown follows the jutsu's name and nature.

**How it looks** is a short note saved with the design. Leave it empty and it is worked out from what you picked and drew; or write it in your own words.

A design belongs to the character's name, so it stays when you resume a save in a new chat. The AI is told how each power you have looks, and that only its look is yours to set: what it does and costs stays with the card. Turn this off under **Saves**.

### Draw it yourself
**Draw** opens a large sheet. Draw over the predefined picture, on a blank sheet of any colour, or on a picture of your own. Eyes have two sheets: the iris, which then sits in the eye like any other, and the whole picture.

- **Tools:** brush, filled shape, line, circle, 14 stamps and a rubber, in any colour, with size, strength and glow.
- **Symmetry:** repeat each stroke up to 12 times round the middle, or mirror it. That is how most eye patterns are made.
- **Undo:** the last 200 strokes, with the button or Ctrl+Z.

The note under the sheet says what the AI will read, and changes as you draw. Pictures you add are made smaller and stay in your own Lumiverse account.

### Make your own
**Jutsu**, **Your own**, **Make** is where you make a jutsu, kekkei genkai, dōjutsu, sage mode, chakra mode or tailed beast. Start from an example or an empty form. Each has your own words for what it does, needs, costs and is weak to, and a picture like any other power.

Anything goes that could exist in the Naruto world. A checklist under the form follows as you type:
- **To change:** it breaks a rule that holds for everyone, such as raising the dead, unlimited chakra, no weakness, or a cost that doesn't fit the rank.
- **Not yet:** it fits, but your character isn't there. A B-rank original needs its style at Skilled, a blend needs both natures at Adept, and a sage mode needs a clan that trusts you.
- **Fits:** ready to use.

**Take it to the Forge** puts a jutsu in the message box as the card's own `FORGE` command, so it is researched like any other. **Bring it into the story** does the same for the rest, as a note out of character. The AI is told about everything that fits, what your character still lacks for it, and that it may do no more than you wrote.

### Buttons that write for you
**Treat**, **Do it**, **Use**, **Call**, **Talk to**, **Find**, **Try this** and the ones in the Bingo Book write a line in the message box for you to change or send. They never send it themselves. In Hand Seal Mode, **Use** and **Call** write the hand seals too.

### Smart pages
The card picks its lore by trigger words in the last few messages. Just before each reply, Smart pages goes over that choice:

- **Only up to now.** In people's pages, the parts dated to a later arc are left out, along with great powers they don't have yet. What somebody doesn't know stays in, because it keeps the AI from telling them. A power your story has already reached stays in too.
- **Only who is there.** When somebody leaves the scene, their pages go with them, instead of coming along for another reply. Name them and they're back.
- **Broken headers.** If a reply has no header, or its `LW_CURRENT` line can't be read, the next one would miss the arc's page, often the scene's, and people could turn up as they are years later. Smart pages works out which arc it is, so the same pages load as after a good header, and the AI is told how to write the line.

| Measured with the V0.5.6 card, lore only | Before | After |
|---|---|---|
| Naruto, Sasuke and Kakashi, chapter 18 | 39,200 tokens | 34,400 |
| Five people, chapter 320 | 51,500 | 46,500 |
| Six people in the war, chapter 540 | 52,200 | 51,700 |
| The reply after Team 7 has left | 41,600 | 19,800 |
| Alone, nobody else there | 18,200 | 18,200 |

A token is counted as four characters. The later you are in the story, the less there is to leave out. After a broken header the number goes up, since lost pages come back.

It needs the `generation` permission. **Features**, near the bottom of the **Saves** tab, says whether it works and what it did for the last reply. Your lorebook is never changed. In the earlier ages, and in a sandbox without a chapter, there is no arc to stop at, so people's pages stay whole.

### Turn parts off
Open **Features** near the bottom of the **Saves** tab. Everything is on until you turn it off, and your choices apply to all your chats.

| Where | Switches |
|---|---|
| People | Databook, What's in store, Bingo Book. What's in store needs the Databook. With all of them off, the tab goes too |
| Map | Map tab, Map that follows the story, Inside buildings. The last two need the first |
| Status | Fight guide, This reply, Power, Recovery, Squad and nearby, Condition seals |
| Jutsu | Your own powers: making your own, and **Change look** |
| World | Manga scenes, What you changed, Coming up, World events, Missions, Summoning contracts |
| The AI's lore | [Smart pages](#smart-pages). Off, the AI gets the card's pages exactly as its trigger words pick them |

- **Nothing is deleted.** Turn a part back on and what it kept is there again.
- **The AI stops being asked too.** Seven switches also take their lines out of the note to the AI: Manga scenes (which scene is on, and the page), What's in store (where the people around you are headed), Bingo Book (your own price), Inside buildings (the rooms around you), Your own powers, What you changed (what is due because of it) and Missions (missing details). The card's own rules still apply, so changes you've made still count and your missions go on.
- **The basics stay:** HP and chakra, the combat panel, wounds and conditions, stats and styles, your jutsu, the scene, gear, the ledger and saves.
- Manga scenes show up inside World events and Coming up. With those two off, only the AI gets them.
- With World events off, the story quests you're in move to Missions and what you've learned to **Who knows what**.

## How it works
- **The lorebook is only read.** Smart pages changes what goes into one reply and saves nothing. If anything goes wrong there, Lumiverse sends the pages as usual.
- **The header is the authority** for HP, chakra, stats, wounds and Signature. State is rebuilt from the chat each time, so swipes, edits and deletes undo themselves.
- **Nothing about you is invented**, except by you. Conditions, penalties, recovery and pouch limits are the card's own rules. The AI is asked for no extra blocks or panels, only for the name of a scene that has ended, a description of a mission that has none, a goal for people the books have nothing left for and, if you're an outlaw, your entry in the Bingo Book.
- **The window never gets the secrets.** What your character couldn't know is taken out before anything is sent to it. The names of coming events and scenes, what is in a sealed slip, and what you haven't worked out about an opponent, are sent only while you ask for them.
- **Records come from the card's `[LEDGER Day N]` lines.** Open ones are repeated to the AI, so they survive after the reply that set them leaves the context.
- **Cost = base × control × stage × fit, capped at ×3**, from the card's chakra arithmetic. Efficiency is the base divided by that cost. The base is worked back from the first cost the header prints; edit it on the jutsu if that is wrong.
- **In Dice Mode the AI gets the same stats** for the people in a fight, so its checks agree with the guide. Stats your campaign has already given someone come first.

## Develop
`bun install`, then `bun test`, `bun run typecheck` and `bun run build`. Commit `dist/`. Keep the version the same in `spindle.json` and `package.json`.

After changing the jutsu lorebook: `bun run catalog "<path to 04_Jutsu_V3.3.json>"`, then build.

After changing the arc lorebooks: `bun run events "<path to 05_Arcs_Part1_V3.3.json>" "<path to 06_Arcs_Shippuden_V3.3.json>"`, then build. It takes codes, titles, chapters and what each event needs. What each event comes to, how people talk about it, the hint before it and how many days it takes are written by hand in `src/shared/world-info.ts`; a test names any event that has no line there.

After changing the arc books or the card's what-ifs, from V0.5.5 on: `bun run roads "<path to the card>" "<path to 05_Arcs_Part1_V3.4.json>" "<path to 06_Arcs_Shippuden_V3.4.json>"`, then build. It takes the facts each arc stands on and what each branch does to them, and stops if a name or code is unknown. Which event makes a fact true is written by hand in `src/shared/roads.ts`.

After changing the manga scene book: `bun run scenes "<path to 07_Manga_Scenes_V2.2.json>"`, then build. The pages are stored as the book has them and read by `src/shared/scenes.ts`; `test/scenes.test.ts` plays every chapter from its first scene to its last.

The maps are painted by scripts (Bun and Python with Pillow):
1. `python scripts/build-map.py "<map folder>"` rebuilds the outlines, only needed if the source maps change.
2. `mkdir art`, then `bun run paint` paints the maps and views into `art/`. `changed.py` paints places as the story, or an earlier time, has them. `villages.py` and `places.py` need a font with Japanese characters.
3. `python scripts/paint/detail.py art` gathers what the painters drew into `src/frontend/detail-data.ts`, which `src/frontend/detail.ts` draws again close up. Do this whenever a map is repainted, or the two won't line up.
4. Copy the `.webp` and `.avif` files from `art/` to `src/frontend/art/`, then build. `src/frontend/views.ts` says which picture belongs to which place.

Place names and positions are in `src/shared/places.ts`, and the descriptions in `src/shared/place-info.ts`. What a place looks like at each point of the story, and in each earlier age, is a list in `src/shared/atlas.ts`, one line a change; `src/frontend/changes.ts` draws it over the paintings. A new change needs the event it follows, and a line in `test/atlas.test.ts` that it stays away when that event does. The buildings are in `src/shared/interiors.ts`, one line a room: where it is, what it's for and its furniture, which `src/frontend/interior.ts` draws. `test/interiors.test.ts` finds rooms that overlap, furniture that doesn't fit and rooms with no way in. Where the source map and the card's World book disagree, the book wins; `test/engine.test.ts` lists its position statements.

The opponents are in `src/data/foes.json`: names, stats for each databook doubled to whole numbers, habits and weak spots. A line that starts with `1:`, `2:` or `3:` shows only in that databook's part of the story.

The switches are in `src/shared/features.ts`, one line each. Whatever draws a part, or adds its lines to the note, asks `isOn` first.

Smart pages is `src/shared/pages.ts`. It reads the dates in the card's own labels, such as **Part I** or **Mid Shippūden (Pain's Assault)**; a label it can't date is left in. After changing the card's people, hold the rules against every page: set `NARUTO_CARD` to the path of the card and run `bun test test/pages.test.ts`.

The people are in `src/shared/people-info.ts`, one short block each; the comment at the top says what each line is. A part that starts with an arc's number or an event's code holds from there on. `test/people.test.ts` finds unknown techniques, names and events. What's in store has no text of its own: `src/shared/fates.ts` puts it together from those dates, the events that name somebody in `src/shared/world-info.ts` and what play has changed. The Bingo Book is `src/shared/bingo-info.ts`, written the same way, and `test/bingo.test.ts` checks its dates and that every price has a source.

## Sources
The stats are the ones published in the first, second and third official databooks, as transcribed by the Naruto fan wikis (Narutopedia and Moegirlpedia). Where neither had a full row, that person has no stats here. The habits, weak spots, tips and everything people say in the databook are our own words.

The Bingo Book's classes and crimes are from the manga and the card. Asuma's and Chiriku's prices are from the manga, volumes 35 and 36; Utakata's is from the anime, and Gosunkugi's from the card's World book, which places it outside the manga.

## Art credits
The village marks and summons are our own drawings of designs from the show; no frame was copied.

For the maps, all paintings and drawings are original and generated by the scripts above; no artwork was copied. The world's coastline is traced from ShadowRebirth's *The Elemental Nations*, and Konohagakure's layout follows a village map by Cooro. The other four villages are our own layouts from the World book's descriptions, with ideas for their general plan from village maps by RALEX (@AlexFarkas_Pato). Places the book doesn't pin down are marked as approximate, and a land it only names is painted from its name.

## Remove
Switch it off or click **Remove extension** in its details under **Extensions**. Lumiverse may delete its saves when you remove it, so first use **Copy** on any you want to keep. Chat messages are never edited. A save you resumed with it shows its `<shinobi>` block again.
