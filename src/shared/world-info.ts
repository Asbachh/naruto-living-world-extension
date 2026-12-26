/**
 * What the arc books can't be asked for in a line: what each story event comes
 * to if nobody interferes, how it sounds to people who weren't there, and
 * roughly when it follows the one before it. Written for this extension; the
 * codes, titles and chapters come from the books (see scripts/build-events.py).
 *
 * One line each: code | days after the event above, as an estimate | whose
 * talk it becomes, with + if word gets around everywhere | the true course, for
 * the narrator only | what people say, empty if nobody would | a hint for the
 * player before it happens, which names nobody and gives nothing away.
 */
const EVENTS = `
7101101|0|leaf|Mizuki tricks Naruto into stealing the Scroll of Seals and tells him he holds the Nine-Tails. Naruto beats him with Shadow Clones. Iruka is hurt, and passes Naruto.|An Academy teacher named Mizuki is locked up for a theft from the Hokage's residence. Another teacher was hurt.|A theft in the night, and an Academy in uproar.
7101102|1||Konohamaru takes Naruto as his teacher and rival and learns the Sexy Technique, not Shadow Clones. Ebisu comes off worst.||A small boy in a long scarf is looking for a rival.
7101103|1|leaf|Naruto, Sakura and Sasuke become Team 7 under Kakashi, who has never passed a team.|This year's graduates have been sorted into squads.|This year's graduates will learn whose squad they're in.
7101104|1|leaf|Nobody gets a bell, but Team 7 shares its lunch against orders and becomes the first team Kakashi ever passes.|Kakashi Hatake has passed a genin squad. He never has before.|A jōnin who has never passed a squad sets his test.
7101105|7||The Demon Brothers ambush the squad on the way to the Land of Waves. Tazuna admits that Gatō wants him dead, and Team 7 goes on anyway.||An easy escort out of Konoha won't stay easy.
7101106|2||Zabuza attacks at a lake. Kakashi beats him and collapses. A masked "hunter-nin" carries Zabuza off alive: his own partner, Haku.||Mist on a lake, and a very large sword.
7101107|1||The genin learn to climb trees with chakra while Kakashi and Zabuza both recover. Naruto meets Haku unmasked and doesn't know him.||Quiet days among tall trees, and a stranger picking herbs.
7101108|7||Gatō's two swordsmen come for Tazuna's daughter. Inari stands up to them and Naruto arrives in time.||Trouble comes to a house by the sea.
7101109|0||On the bridge, Haku traps Sasuke and Naruto in ice mirrors. Sasuke's Sharingan opens, he falls, and the Nine-Tails' chakra breaks the mirrors.||It turns cold on an unfinished bridge.
7101110|0|+|Haku dies in front of Zabuza, who kills Gatō and dies too. The villagers find their courage, and about two weeks later the bridge is finished.|Gatō the shipping magnate is dead, and the Land of Waves has a bridge to the mainland.|It will be settled who owns the Land of Waves.
7102101|28|leaf|The Sand siblings come to Konoha as part of a planned invasion. Team 7 is nominated and finds the real exam room.|Genin from many villages are in Konoha for the Chūnin Exams.|Genin from other villages are due in Konoha for the Chūnin Exams.
7102102|0|leaf|Ibiki's paper tests who can cheat well and who won't give up. 78 pass. Kabuto is sitting it as Orochimaru's spy.|Seventy-eight candidates got past the written exam.|The first exam: a pencil, a paper and an examiner who likes to see people sweat.
7102103|1||In the Forest of Death, Orochimaru wears a dead Grass genin's face, puts the Curse Mark on Sasuke, blocks Naruto's fox chakra and takes their scroll.||The second exam begins at the gates of a forest.
7102104|1||Sound genin come to kill Sasuke at dawn. Sakura holds them off, and Sasuke wakes under the mark and breaks Zaku's arms.||A bad dawn in the Forest of Death.
7102105|3|leaf|Kabuto helps Team 7 to the tower on the last day and studies them as he does. The Sand team finished on the first day without a scratch.|Twenty-one genin came out of the Forest of Death.|The tower in the forest closes its doors.
7102106|0||The preliminaries begin with Orochimaru watching as the Sound team's jōnin. Sasuke wins. Kakashi seals his mark but can't stop Orochimaru leaving.||Too many got through, so some will have to fight for their place.
7102107|0|leaf|Sakura and Ino knock each other out. Temari, Shikamaru and Naruto win. Neji nearly kills Hinata.|The Hyūga heiress was badly hurt in the exam, by her own cousin.|The next names go up on the board.
7102108|0|leaf|Gaara crushes Lee's arm and leg, and Guy stops the killing blow. The finalists draw lots.|The finalists are named, and there's a month to go. A Sand boy called Gaara crippled one of Konoha's genin.|The last fights before the finals. Someone goes too far.
7102109|1|leaf|Gaara kills Dosu, and Baki kills Hayate for overhearing the Sand and the Sound plan their invasion. Jiraiya teaches Naruto to summon toads. Orochimaru has killed the Kazekage and wears his face.|Hayate Gekkō, one of the exam's proctors, was found dead. Nobody will say who did it.|A month to train, and someone out on the rooftops at night.
7102110|30|leaf|Naruto beats Neji. The Kazekage beside the Hokage is Orochimaru, and Sand and Sound troops wait outside the walls.|Naruto Uzumaki beat the Hyūga genius in the finals.|The finals of the Chūnin Exams, with guests from abroad.
7102111|0|leaf|Kankurō forfeits to keep his puppet's secrets, Shikamaru beats Temari and gives up, and Sasuke's match is put off.|Shikamaru Nara won his match and then surrendered.|The finals go on, and not everyone wants to win.
7102112|0||Sasuke's Chidori wounds Gaara. Kabuto puts the crowd to sleep, and the invasion begins.||The match that everyone came to see.
7103101|0|leaf+|Sand and Sound attack. Sasuke chases the Sand siblings, and Kakashi sends Naruto, Sakura, Shikamaru and Pakkun after him.|The Sand and the Sound attacked Konoha in the middle of the Chūnin Exams.|The cheering stops.
7103102|0||Orochimaru traps the Third Hokage on the roof behind the Sound Four's barrier and raises the First and Second Hokage against him.||Purple flames over a rooftop.
7103103|0||Shikamaru stays behind to stall the pursuers and lives only because Asuma arrives.||Someone lazy has to hold a forest road alone.
7103104|0||Shino and Kankurō fight each other to a standstill, and Shino is poisoned.||Insects against puppets, somewhere in the trees.
7103105|0||Gaara half transforms and beats Sasuke, whose third Chidori fails. Sakura is pinned under sand until Gaara falls.||The forest fills with sand.
7103106|0|leaf|Gaara lets the One-Tail out. Naruto and Gamabunta hold it off, and a headbutt wakes Gaara.|A giant toad fought a monster of sand in the forest outside Konoha.|Something enormous stands up outside Konoha.
7103107|0|leaf+|The Third Hokage dies sealing away Orochimaru's arms. Orochimaru escapes, alive and crippled.|The Third Hokage, Hiruzen Sarutobi, died defending his village.|The fight on the rooftop comes to its end.
7103108|2|leaf+|Naruto spares Gaara, whose siblings take him home. The Sand finds its Kazekage long dead by Orochimaru's hand, and makes peace.|The Sand has surrendered. Orochimaru murdered its Kazekage and used his name to start the attack.|Rain, and a day to count the cost.
7104101|7|leaf|Itachi and Kisame come for the Nine-Tails, and to show the elders that Itachi still watches over Sasuke. Itachi leaves Kakashi in a coma. Jiraiya turns down the Hokage's seat.|Two men in black cloaks fought jōnin by the canal. Kakashi Hatake is in hospital and won't wake.|Two strangers in black cloaks stop for tea in Konoha.
7104102|1|leaf|They catch up with Naruto at an inn. Itachi breaks Sasuke's wrist and his mind, and Jiraiya drives them off.|Sasuke Uchiha was carried home unconscious.|A knock at the door of an inn.
7104103|2||Jiraiya teaches Naruto the Rasengan step by step while they look for Tsunade.||A long road, a bag of water balloons and a search for a gambler.
7104104|14||Orochimaru offers Tsunade her dead brother and lover if she heals his arms. She has a week to answer.||A gambler who always loses is made an offer.
7104105|0||Naruto bets Tsunade that he can master the Rasengan in a week. The stake is the First Hokage's necklace.||A bet that nobody sensible would take.
7104106|7||Tsunade refuses Orochimaru. Kabuto uses her fear of blood against her, and Jiraiya is still drugged.||A week runs out, and an answer is due.
7104107|0|+|The three Sannin fight. Naruto's first whole Rasengan fells Kabuto. Tsunade saves Naruto and drives Orochimaru off with his arms unhealed.|A toad, a slug and a snake as big as hills fought outside Tanzaku Quarters.|Three old teammates meet again.
7104108|5|leaf+|Tsunade takes office and heals Kakashi and Sasuke. Sasuke hears how far Naruto has come, and it eats at him.|Tsunade of the Sannin is the Fifth Hokage.|Konoha will have a new Hokage.
7105101|3|leaf|Sasuke and Naruto fight on the hospital roof. The Rasengan does the greater damage, and Sasuke sees it.|Two genin wrecked the water tanks on the hospital roof.|Bad blood on the hospital roof.
7105102|0||The Sound Four offer Sasuke Orochimaru's power. He leaves that night of his own will, and only Sakura tries to stop him.||Four visitors come to Konoha by night.
7105103|1|leaf|Shikamaru leads Naruto, Neji, Chōji and Kiba after Sasuke. No jōnin can be spared.|Sasuke Uchiha has left the village, and five genin went after him.|A mission for genin, because nobody else can be spared.
7105104|0||Jirōbō traps the squad under a dome of earth. They break out, and Chōji stays to fight him.||A dome of earth on a forest road.
7105105|0||Chōji swallows all three of his clan's pills, kills Jirōbō and nearly dies of it.||Someone gentle has had enough.
7105106|0||Neji kills Kidōmaru and collapses from wounds that only surgery can mend.||Threads between the trees, and an archer who doesn't miss.
7105107|0||Sakon and Ukon corner Kiba and Akamaru until Kankurō of the Sand kills them.||A fight at the bottom of a cliff.
7105108|0||Tayuya has Shikamaru beaten when Temari arrives and finishes her.||A flute in the woods.
7105109|0||Lee, fresh from surgery, and then Gaara fight Kimimaro, who dies of his illness in mid-attack.||Bones in an open field.
7105110|0|leaf|Sasuke beats Naruto at the Valley of the End, lets him live and goes to Orochimaru. The whole squad survives. Akatsuki will lie low for about three years.|The squad came home without Sasuke Uchiha, most of them on stretchers. They say he went to Orochimaru.|A waterfall between two statues.
7106101|0||Kakashi, a jōnin since this morning, leads Obito and Rin to destroy Kannabi Bridge while Minato goes to the front.||A new jōnin's first command, behind enemy lines.
7106102|0||A Stone scout finds the flaw in the Chidori and wounds Kakashi. Minato kills him, and tells Obito how Kakashi's father died.||A new jutsu meets its first real enemy.
7106103|1||Stone ninja take Rin. Kakashi puts the mission first, and Obito goes after her alone.||A choice between the mission and a friend.
7106104|0||Kakashi comes back and loses his left eye shielding Obito, whose Sharingan wakes.||Somebody turns back.
7106105|0||They free Rin, but the cave comes down. Obito, crushed under a boulder, gives Kakashi his left eye.||A cave that won't hold for long.
7106106|0|leaf+|Kakashi's jutsu is complete, Minato saves him and Rin, and the bridge falls. Obito is mourned as dead, and isn't.|Kannabi Bridge is down, and the Stone's supplies with it.|A bridge has to come down.
7207101|900|leaf|Naruto comes home after two and a half years. He and Sakura take the bells from Kakashi. Akatsuki is about to move.|Naruto Uzumaki is back after two and a half years on the road with Jiraiya.|A loud voice is heard at Konoha's gates again.
7207102|0|sand|Sasori's sleeper agent Yūra opens the gate to him and Deidara. Gaara spends his strength shielding the village and is taken.|The Kazekage fought something in the sky above Suna and hasn't been seen since.|Something white is flying over Sunagakure.
7207103|1|sand|Kankurō goes after his brother. Sasori poisons him and leaves him two or three days to live. The Sand asks Konoha for help.|The Kazekage was taken by Akatsuki, and Kankurō came back poisoned.|A hawk leaves Sunagakure for Konoha, in a hurry.
7207104|3|sand|Sakura makes the antidote and saves Kankurō. Chiyo, who is Sasori's grandmother, joins the hunt.|A kunoichi from Konoha cured a poison that no Sand medic could.|A poison that nobody can cure, and very little time.
7207105|1||Stand-ins for Itachi and Kisame, made from sacrificed men, hold up both Konoha teams while the One-Tail is drawn out of Gaara.||Two enemies who don't seem quite themselves.
7207106|0||The teams break the seal on the cave. Gaara is already dead, and Team Guy is pinned down by copies of itself.||A door of rock with five locks.
7207107|0||Sakura and Chiyo break Sasori's armour and his prize puppet, made from the missing Third Kazekage.||An old woman takes up her strings again.
7207108|0||Sasori dies between the puppets of his parents, and says his spy will be at Tenchi Bridge in ten days.||A puppet master's last trick.
7207109|0||Kakashi's Mangekyō takes Deidara's other arm. Gaara's body is recovered. Deidara only seems to die.||A chase through the treetops.
7207110|0|sand+|Chiyo gives her life to bring Gaara back. He is no longer a jinchūriki. Danzō's man Sai is chosen for Team Kakashi.|Akatsuki took the Kazekage, and the Sand and the Leaf brought him home alive. Elder Chiyo died doing it.|An open field, and many hands.
7208101|4||Sai joins Team Kakashi with secret orders from Danzō. Yamato leads in Kakashi's place, partly to watch him.||A new face joins a Konoha squad and smiles at the wrong moments.
7208102|2||They travel to Tenchi Bridge with Yamato posing as Sasori.||A long walk, and a rehearsal for a meeting.
7208103|2||The spy is Kabuto, who serves Orochimaru by choice. Orochimaru steps out, and Naruto rages up to three tails.||Noon on a bridge, and a spy to meet.
7208104|0||Naruto goes to four tails, fights Orochimaru to his limit and wounds Sakura without knowing it. The bridge is gone.||The bridge won't last the afternoon.
7208105|0||Yamato pins the fox's power down. Sai leaves with Orochimaru and Kabuto on Danzō's orders, with Yamato's tracker on him.||Someone changes sides, or seems to.
7208106|1||In Orochimaru's hideout, Sai's real order comes out: kill Sasuke. He changes sides.||Dark corridors, and orders that nobody was meant to read.
7208107|0||The team meets Sasuke, who is far beyond them. Orochimaru stops him from finishing it.||A face not seen for years.
7208108|3||They go home without him. Sai stays with the team, and Naruto swears to get stronger.||The long way home.
7209101|3||Naruto learns wind nature with a thousand clones and builds the Rasenshuriken, which hurts his own arm.||A thousand clones and one waterfall.
7209102|3|leaf+|Hidan and Kakuzu, who have already caught the Two-Tails' host, wipe out the Fire Temple and sell Chiriku's body.|Akatsuki wiped out the Fire Temple. Konoha has squads out hunting them.|A temple shuts its gates against two travellers.
7209103|3||Hidan's curse turns his own wounds on Asuma, who is run through the chest.||A bounty office, and two men who are hard to hurt.
7209104|0|leaf|Asuma dies with his students beside him. He leaves Shikamaru a riddle about the king.|Asuma Sarutobi was killed by Akatsuki.|A squad waits for news in the rain.
7209105|2||Team 10 goes after Asuma's killers with Kakashi as its fourth. Akatsuki has sealed the Two-Tails and the Three-Tails.||Someone tries to leave Konoha without leave.
7209106|1||Kakuzu turns out to have five hearts. Shikamaru drags Hidan off into the forest.||More hearts in one fight than there should be.
7209107|0||Hidan is fooled with Kakuzu's blood, blown to pieces and buried alive on Nara land.||A forest that only one family may enter.
7209108|0|leaf|Naruto's Rasenshuriken ruins Kakuzu, and Kakashi finishes him. Shikamaru promises to look out for Asuma's unborn child.|The two who killed Asuma are dealt with, and Naruto Uzumaki has a new jutsu.|A new jutsu that should only be used once.
7210101|5|+|Sasuke turns on the failing Orochimaru, beats him from within and absorbs him. He frees Suigetsu.|They say Orochimaru is dead, and that Sasuke Uchiha did it.|A pupil decides that the lessons are over.
7210102|2||Sasuke gathers Suigetsu, Karin and Jūgo as Hebi, to kill Itachi.||Somebody is putting a team together.
7210103|1||Konoha sends eight ninja to catch Itachi as the way to Sasuke. Kabuto, fighting what is left of Orochimaru inside him, gives Naruto a book on Akatsuki.||Eight ninja set out on one trail.
7210104|0||Deidara and Tobi find Sasuke. Deidara hates the Sharingan, and bombs him from the air over a minefield.||Someone is about to make a very loud kind of art.
7210105|0||Sasuke survives bombs too small to see by running lightning through himself.||Something in the air, too small to see.
7210106|0|+|Deidara blows himself up. Sasuke escapes inside Manda, who dies. Tobi, who tells Pain he is Madara Uchiha, is alive.|An explosion tore a hole in the Land of Fire's forests. People saw the light from miles away.|A flash that will be seen for miles.
7210107|1||Itachi's clones meet Naruto, who carries something of his away without knowing, and then Sasuke, whom he calls to the Uchiha hideout.||Crows, and somebody who has been expecting company.
7210108|0||Jiraiya leaves alone for the Hidden Rain. Kisame lets only Sasuke past, and Tobi stalls the Konoha squad.||A goodbye, said lightly.
7211101|2||Jiraiya slips into the Rain and learns that Pain, its unseen god, killed Hanzō. Pain stops the rain to find him.||The rain stops over a village where it never stops.
7211102|0||Konan comes for Jiraiya: a student he thought dead. Then Pain, with another student's Rinnegan.||Paper falls like snow.
7211103|0||Pain means to use the tailed beasts as a weapon that frightens the world into peace. Jiraiya completes Sage Mode with Pa and Ma.||An old teacher asks a question and gets an answer.
7211104|0||Three Pain bodies share one sight, and one swallows ninjutsu.||One enemy turns out to be several.
7211105|0||The toads' song traps the three bodies, and Jiraiya runs them through.||A song that nobody should listen to.
7211106|0||Six bodies stand up, one with Yahiko's face. Jiraiya loses his left arm.||The count was wrong.
7211107|0||Jiraiya sees that the bodies are ninja he once met, and understands. His throat is crushed before he can say it.||A secret is almost in reach.
7211108|0||Jiraiya leaves a code on Pa's back and dies in the Rain's waters. Pain is sent after the Nine-Tails.||A message has to get out of the rain.
7212101|0||Sasuke faces Itachi at the Uchiha hideout. The first blows are all genjutsu.||Someone is waiting in a hall with a stone chair.
7212102|0||Sasuke breaks Tsukuyomi and lures Itachi, who is ill and failing, into the open.||Nothing in that hall is what it looks like.
7212103|0||Sasuke brings Kirin down from a storm he made himself. Itachi gets up again.||Thunderclouds, just where somebody wants them.
7212104|0||Itachi's Susanoo draws Orochimaru out of Sasuke and seals him away. The Curse Mark goes with him.||The last tricks come out.
7212105|0||Itachi dies with a last tap on Sasuke's forehead. Tobi carries them both off before Konoha arrives.||The rain puts the fires out.
7212106|1||Tobi tells Sasuke that Itachi killed the clan on Konoha's orders, and spared him out of love.||A stranger tells a story by candlelight.
7212107|0||Sasuke's Mangekyō opens. Hebi becomes Taka, sides with Akatsuki and turns on Konoha.||A team takes a new name beside the sea.
7212108|2|leaf+|Pa brings word of Jiraiya's death, and a code: the real one is not among the six. Naruto goes to Mount Myōboku. Taka finds Killer B.|Jiraiya of the Sannin is dead. They say Itachi Uchiha is too, by his brother's hand.|A toad brings Konoha a message.
7213101|1|cloud+|Taka fights Killer B and brings back only a severed tentacle. He is free, and Akatsuki is fooled. The Raikage calls a summit.|The Raikage's brother was attacked by Sasuke Uchiha, and the Raikage is calling the five Kage together.|Kumogakure's loudest shinobi has visitors.
7213102|0||Naruto masters Sage Mode on Mount Myōboku, and learns to refill it with clones.||A mountain of toads, and lessons in sitting still.
7213103|7||Pain's six bodies walk into Konoha looking for Naruto. Kakashi fights two of them.||Visitors come to Konoha without using the gate.
7213104|0||Kakashi dies getting word to Tsunade: the Deva Path needs five seconds between pushes.||Somebody counts to five.
7213105|0|leaf+|Pain flattens Konoha. Tsunade spends all her strength shielding people, and Shizune is among the dead.|Konoha has been flattened by the leader of Akatsuki.|A shadow high over Konoha.
7213106|0||Naruto arrives in Sage Mode and fells five Paths. The last one pins him down.||Help arrives, on top of a toad.
7213107|0||Hinata steps in front of Naruto, tells him she loves him and is cut down. Naruto goes to six tails.||Someone shy steps forward.
7213108|0||Nagato tries to shut Naruto inside a small moon. What Minato left in the seal holds the fox back, and tells Naruto that he is his son.||A moon where no moon should be.
7213109|0||Naruto finds Nagato and spares him. Leaf ninja killed Nagato's parents, and Danzō had a hand in Yahiko's death.||A tree made of paper, and a long talk.
7213110|0|leaf+|Nagato dies bringing back everyone Pain killed that day. Konan leaves Akatsuki. Tsunade is in a coma, and the daimyō names Danzō in her place.|Naruto Uzumaki beat Pain, and Konoha's dead woke up again. Tsunade is in a coma, and Danzō Shimura is to be the Sixth Hokage.|Konoha wakes to something nobody thought possible.
7214101|3|leaf+|Danzō lets Sasuke be hunted as a rogue and wants Naruto kept in the village. Cloud ninja come asking about Sasuke.|Sasuke Uchiha is a wanted man, on the new Hokage's word.|New orders from a new office in Konoha.
7214102|2||The Raikage won't spare Sasuke. That night Tobi tells Naruto the truth about Itachi, and Kakashi has it kept quiet.||Snow, and somebody on their knees.
7214103|1||The five Kage meet in the Land of Iron. Danzō's bandaged eye turns out to be Shisui's, and Zetsu gives away that Sasuke is in the building.||Five Kage sit down at one table.
7214104|0||Sasuke fights the Raikage, who gives up his left forearm. Gaara can't reach him with words.||The guards at the summit are needed after all.
7214105|0||Mei and Ōnoki nearly kill Sasuke. Danzō runs. Tobi takes Sasuke and speaks to the Kage as Madara Uchiha.||The summit breaks up in a hurry.
7214106|0|iron+|Tobi wants the last two tailed beasts to cast the world into an endless dream, and declares war. The Raikage will lead the alliance. The dead "Kisame" was a copy.|Madara Uchiha has come back and declared war. The five great villages are joining forces.|A declaration that touches every village.
7214107|0||Sakura tells Naruto she loves him to free him from his promise, and goes to kill Sasuke herself.||A confession in the snow that nobody believes.
7214108|0||Sasuke catches Danzō, whose arm is full of stolen Sharingan, and stabs Karin to reach him.||A bridge, and an old debt called in.
7214109|0||Danzō dies and destroys Shisui's eye. Sakura can't kill Sasuke, and Kakashi steps in.||Old teammates meet under a bridge.
7214110|1|leaf+|Naruto vows to face Sasuke alone. Sasuke takes Itachi's eyes. Tsunade wakes just as Kakashi is about to be made Hokage.|Danzō is dead, and Tsunade is awake.|Konoha waits to hear who will lead it.
7215101|5||Naruto is hidden on a moving island with Killer B and not told about the war. He makes peace with his own darkness. Kabuto joins Tobi with an army of the dead.||A voyage to an island where everything is too big.
7215102|1||With help from his mother, Kushina, Naruto takes the Nine-Tails' chakra.||A locked gate, and what sits behind it.
7215103|0||Kushina tells Naruto how a masked man loosed the Nine-Tails on the night he was born, and how his parents died.||A story about the night the Nine-Tails came.
7215104|0||Kisame has been hiding inside Samehada all along. Guy beats him.||Something is hiding where nobody has looked.
7215105|0||Kisame lets his own sharks eat him rather than talk. One gets away with his report.||A prisoner who won't talk.
7215106|1||Konan nearly kills Tobi with six hundred billion paper bombs. He takes her life and Nagato's Rinnegan.||More paper than anyone has ever seen.
7215107|2||Kabuto attacks the island and carries off Yamato.||Somebody finds the island.
7215108|3|cloud+|The Allied Shinobi Forces march against a hundred thousand White Zetsu and an army of raised dead. Naruto still hasn't been told.|The Allied Shinobi Forces have marched. The war has begun.|Every village ties on the same headband.
7216101|0|+|Kankurō's unit meets Sasori, Deidara and Sai's brother, raised from the dead. Two are set free, and Deidara is shut in a puppet.|The enemy is sending dead shinobi against the Alliance.|The first fighting of the war.
7216102|0||Kakashi's division seals Zabuza and Haku, who beg to be stopped, and turns to the Seven Swordsmen.||Mist rolls over a battlefield.
7216103|0||The brothers Ginkaku and Kinkaku are sealed in their own treasures. Naruto feels their fox chakra from far away.||Old treasures turn up on the wrong side.
7216104|0||Team 10 has to seal its own teacher, Asuma. Tobi steals the sealed treasures. Night falls on the first day.||A squad faces somebody it knows well.
7216105|0|+|White Zetsu kill in the camps behind friends' faces. Naruto breaks out, and the Raikage lets him join the war.|Someone in the Alliance's camps is killing with a friend's face.|Night falls, and nobody can be sure who is who.
7216106|0||Gaara learns from his father that his mother loved him, and seals him.||A family matter, in the middle of a desert.
7216107|0||Itachi and Nagato, raised against their will, meet Naruto. A crow with Shisui's eye frees Itachi from Kabuto.||Crows again, this time over a battlefield.
7216108|0||Itachi seals Nagato and goes alone to find Kabuto.||Someone leaves the battle to end it elsewhere.
7216109|0||The Third Raikage and the Second Mizukage are sealed. Half of Mū gets away.||Kage of other days make a stand.
7216110|1|+|Kabuto raises the real Madara Uchiha, so the masked man must be someone else.|Naruto Uzumaki's clones are on every front, picking out the impostors.|A coffin that was kept for last.
7217101|0|+|Madara drops two meteorites on the Fourth Division. All five Kage stand against him.|Madara Uchiha himself is on the battlefield, and the five Kage have gone to stop him.|Shadows fall on the Fourth Division, from very high up.
7217102|0||Naruto learns the names of the tailed beasts Tobi controls, and Kurama fights beside him at last.||Some very old names are spoken aloud.
7217103|0||Itachi and Sasuke fight Kabuto in his cave, and Itachi traps him in Izanami.||A cave with a snake in it, and no way out.
7217104|0|+|Itachi ends the raising of the dead and says goodbye to Sasuke. Madara breaks his contract and stays.|The dead stopped fighting, all at once, and turned to light.|Lights rise all over the battlefield.
7217105|0||Naruto breaks the mask. It is Obito Uchiha. The Kage lie near death, and the Ten-Tails begins to wake.||A mask cracks.
7217106|0|+|The Ten-Tails destroys headquarters, killing Shikaku and Inoichi. Neji dies shielding Naruto.|The Alliance's headquarters is gone.|Headquarters sees it coming.
7217107|0||Sasuke brings Orochimaru back, who raises the first four Hokage to answer him.||Someone goes looking for people who know everything.
7217108|0||Hashirama tells his story, and Sasuke decides to protect what Itachi loved.||A history lesson from somebody who was there.
7217109|0||The Hokage shut the Ten-Tails inside a barrier, and Team 7 charges in together.||Three old teammates stand in one line.
7217110|0||Obito throws off Madara's hold and takes the Ten-Tails into himself.||A plan changes hands.
7218101|0||Obito, whom ordinary jutsu can't hurt, breaks the barrier and fights the Hokage.||Nothing thrown at the enemy seems to land.
7218102|0||Naruto and Minato join Kurama's halves and carry the whole army to safety. Only sage power hurts Obito.||Gold light over a whole army.
7218103|0||The Ten-Tails becomes a tree that will cast the dream in minutes. Naruto, Sasuke and their friends break Obito's shield.||A tree that shouldn't be there.
7218104|0||The army pulls the tailed beasts out of Obito, and he falls.||A tug-of-war, with an army on the rope.
7218105|0||Black Zetsu uses Obito to bring Madara back to life. Madara takes all nine beasts. Naruto and Sasuke lie dying.||Somebody gets what they've waited a lifetime for.
7218106|0||Madara takes the Ten-Tails into himself while Sakura, Kakashi and Obito fight for Naruto's life.||Two lives hang by a thread.
7218107|0||Guy opens the Eighth Gate and tears Madara half apart. Naruto comes back in time to save him. Kabuto heals Sasuke.||A gate that should never be opened.
7218108|0||The Sage of Six Paths shares his power between Naruto and Sasuke.||An old man, floating in the dark, has a few questions.
7218109|0||Madara steals Kakashi's Sharingan and gets both his own eyes back. Team 7 stands together.||A squad stands together, as it once did.
7218110|0||Madara casts the Infinite Tsukuyomi. The world sleeps, except Team 7 and the raised Hokage.||The moon turns red.
7219101|0||Black Zetsu betrays Madara and brings back Kaguya, the mother of the Sage. She strands Sasuke in another dimension.||Something far older wakes.
7219102|0||Obito and Sakura cross dimensions and bring Sasuke back.||A door between worlds has to be held open.
7219103|0||Obito dies in Kakashi's place, and leaves him both eyes for one battle.||A gift from an old friend.
7219104|0||Team 7 fights as one, and Naruto and Sasuke lay both marks on Kaguya.||Two hands have to land at once.
7219105|0||Kaguya and Black Zetsu are sealed. The raised dead bring Team 7 home and depart.||Time to go home, and to say goodbye.
7219106|0||Sasuke holds the tailed beasts captive and means to kill the five Kage. Naruto goes to stop him.||One last argument.
7219107|0||They fight at the Valley of the End until both are spent.||The same valley, years later.
7219108|0||Each loses an arm. In the morning, Sasuke admits defeat.||The sun comes up over a valley.
7219109|1|leaf+|Naruto and Sasuke end the dream. Kakashi becomes the Sixth Hokage. Sasuke is pardoned and leaves to travel.|The war is over. Kakashi Hatake is the Sixth Hokage.|A long night ends.
7219110|4700|leaf+|Years later, Naruto is the Seventh Hokage and the five villages are at peace. His son wants more of his time.|Naruto Uzumaki is the Seventh Hokage.|Years pass, and the village grows.
7220101|60||Sarada doubts that Sakura is her mother, and follows Naruto out of the village to find Sasuke.||A girl with glasses has questions about her family.
7220102|0||A boy with a Sharingan attacks Sarada, and Naruto drives him off.||A boy with a strange weapon is on the road.
7220103|0||Sarada meets her father, who answers nothing. Shin and his own father attack.||A tower, and a meeting that goes badly.
7220104|0||The elder Shin, covered in stolen Sharingan, takes Sakura. A test wrongly tells Sarada that Karin is her mother.||A test that should settle everything.
7220105|1||Sakura is saved, Shin's cloned sons turn on him, and Sarada learns that Sakura is her mother after all.||Answers, at last.
7291101|14|leaf|White Zetsu posing as dead Akatsuki attack at the border. That night Tobi casts Naruto and Sakura into a dream world.|Akatsuki who should be dead were seen near Konoha's border.|Faces that shouldn't be there, at Konoha's border.
7291102|0||In the dream, everyone is turned inside out, and Naruto's parents are alive.||A village where everyone is a little off.
7291103|1||They fetch the Red Moon Scroll with Minato and Kushina, and Naruto starts to give in to having a family.||A scroll to fetch, and dinner at home.
7291104|0||A masked man wrecks the dream's Konoha and takes Sakura to get the scroll.||Someone in a mask wants the scroll.
7291105|0||The masked man is Menma, that world's Naruto, with a black Nine-Tails. Tobi takes him over to steal Kurama.||The mask comes off.
7291106|0||Naruto breaks the dream, and he and Sakura wake at home.||Time to wake up.
`;

export interface EventInfo {
  /** Days after the event listed before it. An estimate: the books give an order, not dates. */
  gap: number;
  /** The village whose talk it becomes. */
  from: string;
  /** Word gets around everywhere, not only there. */
  wide: boolean;
  gist: string;
  news: string;
  hint: string;
}
export const INFO = new Map<string, EventInfo>(EVENTS.trim().split("\n").map((l) => {
  const [code = "", gap = "0", from = "", gist = "", news = "", hint = ""] = l.split("|");
  return [code, { gap: Number(gap), from: from.replace("+", ""), wide: from.endsWith("+"), gist, news, hint }];
}));

/** What the hidden players are really doing while each arc runs. For the narrator only. */
export const UNDERCURRENTS: Record<string, string[]> = {
  "NS-ARC-01": ["Orochimaru is planning to destroy Konoha with the Sand's help, and Kabuto spies for him as a Leaf genin.", "Akatsuki is watching the jinchūriki and hasn't moved."],
  "NS-ARC-02": ["The Sand and the Sound mean to attack Konoha during the finals.", "Orochimaru wants Sasuke as his next body."],
  "NS-ARC-03": ["Akatsuki will hear that the Third is dead, and Itachi and Kisame will set out for Konoha."],
  "NS-ARC-04": ["Orochimaru's arms are dying. He needs Tsunade to heal them, or a new body.", "Akatsuki has begun to look for the Nine-Tails."],
  "NS-ARC-05": ["Orochimaru's body is failing. If Sasuke comes too late, he takes another and can't change again for three years.", "Akatsuki will wait about three years before it collects the tailed beasts."],
  "NS-ARC-07": ["Akatsuki has begun to collect the tailed beasts, one after another.", "Orochimaru can soon change bodies again, and wants Sasuke's."],
  "NS-ARC-08": ["Danzō deals with Orochimaru behind Tsunade's back and wants Sasuke dead.", "Akatsuki goes on hunting jinchūriki.", "Orochimaru has little time left to take Sasuke's body."],
  "NS-ARC-09": ["Akatsuki seals one tailed beast after another between fights.", "Sasuke is waiting for Orochimaru to weaken."],
  "NS-ARC-10": ["Pain gives Akatsuki's orders, and the fool Tobi, who calls himself Madara, gives Pain his.", "Itachi is dying, and means to die at Sasuke's hands."],
  "NS-ARC-11": ["Sasuke is on his way to Itachi.", "Pain has orders to take the Nine-Tails next."],
  "NS-ARC-12": ["Pain is getting ready to march on Konoha.", "Danzō is waiting for Tsunade to stumble."],
  "NS-ARC-13": ["Danzō keeps Root out of the fight and waits for Tsunade's seat.", "Kabuto is learning to raise the dead."],
  "NS-ARC-14": ["Kisame is alive inside Samehada, at Killer B's side.", "Kabuto is collecting the remains of the dead for an army."],
  "NS-ARC-15": ["The masked man is Obito Uchiha, and no village knows it.", "Kabuto holds back his best card, Madara Uchiha's body.", "Sasuke is healing with Itachi's eyes."],
  "NS-ARC-16": ["The masked man is Obito Uchiha, and no village knows it.", "Sasuke has his new eyes and is about to look for the war."],
  "NS-ARC-17": ["Black Zetsu serves neither Obito nor Madara. He wants Kaguya back."],
  "NS-ARC-18": ["Black Zetsu serves neither Obito nor Madara. He wants Kaguya back."],
  "NS-ARC-19": ["Everyone in the Infinite Tsukuyomi sleeps until Naruto and Sasuke end it together."],
  "NS-ARC-20": ["The elder Shin was one of Orochimaru's test subjects and wants to bring Akatsuki back."],
};

/** Someone taking or leaving a village's top seat. */
export interface Seat {
  village: "leaf" | "sand" | "mist" | "cloud" | "stone" | "rain" | "sound";
  /** What has to have happened: an event, a branch, or an arc having begun. Empty for how the story starts. */
  after: string;
  /** Branches that rule it out. */
  unless?: string[];
  /** What the world believes. */
  who: string;
  /** What is really the case, where that differs. */
  truth?: string;
}
/** In story order: the last one that has happened holds. */
export const SEATS: Seat[] = [
  { village: "leaf", after: "", who: "Third Hokage, Hiruzen Sarutobi" },
  { village: "leaf", after: "7103107", who: "Nobody. The Third is dead, and the elders are looking for a Fifth" },
  { village: "leaf", after: "7104108", unless: ["9103101", "9104101", "9104103", "9104106"], who: "Fifth Hokage, Tsunade" },
  { village: "leaf", after: "9104103", who: "Fifth Hokage, Jiraiya" },
  { village: "leaf", after: "7213110", unless: ["9103101", "9104103", "9214105"], who: "Danzō Shimura, named Sixth Hokage while Tsunade is in a coma" },
  { village: "leaf", after: "7214110", unless: ["9103101", "9104101", "9104103", "9104106"], who: "Fifth Hokage, Tsunade" },
  { village: "leaf", after: "7219109", unless: ["9213101"], who: "Sixth Hokage, Kakashi Hatake" },
  { village: "leaf", after: "7219110", who: "Seventh Hokage, Naruto Uzumaki" },
  { village: "sand", after: "", who: "Fourth Kazekage" },
  { village: "sand", after: "7102109", who: "Fourth Kazekage", truth: "the Fourth Kazekage is dead, and Orochimaru wears his face" },
  { village: "sand", after: "7103108", who: "Nobody. The Fourth is dead, and the council governs" },
  { village: "sand", after: "NS-ARC-07", unless: ["9103104"], who: "Fifth Kazekage, Gaara" },
  { village: "sand", after: "7207102", unless: ["9103104"], who: "Fifth Kazekage, Gaara", truth: "Akatsuki has Gaara, and he won't survive losing the One-Tail" },
  { village: "sand", after: "7207110", unless: ["9103104", "9207101"], who: "Fifth Kazekage, Gaara" },
  { village: "sand", after: "9207101", who: "Nobody. Gaara is dead" },
  { village: "mist", after: "NS-ARC-07", who: "Fifth Mizukage, Mei Terumī" },
  { village: "mist", after: "7219110", who: "Sixth Mizukage, Chōjūrō" },
  { village: "cloud", after: "", who: "Fourth Raikage" },
  { village: "cloud", after: "7219110", who: "Fifth Raikage, Darui" },
  { village: "stone", after: "", who: "Third Tsuchikage, Ōnoki" },
  { village: "stone", after: "7219110", who: "Fourth Tsuchikage, Kurotsuchi" },
  { village: "rain", after: "NS-ARC-07", who: "Hanzō of the Salamander", truth: "Pain, who is Nagato, killed Hanzō and rules the Rain with Konan" },
  { village: "rain", after: "7212108", unless: ["9213105"], who: "Pain, the leader of Akatsuki" },
  { village: "rain", after: "7213110", who: "Konan" },
  { village: "rain", after: "7215106", unless: ["9215102"], who: "Konan", truth: "Konan is dead, and nobody has taken her place" },
  { village: "sound", after: "7103108", who: "Orochimaru" },
  { village: "sound", after: "7210101", unless: ["9210101"], who: "Nobody. Orochimaru is dead" },
];
