/**
 * The databook. Each entry opens with "# Name | village | clan | fame | what
 * people call them" and goes on with one line per letter:
 *
 *   r  rank and standing       w  what people say of them
 *   t  team                    j  techniques
 *   s  what hardly anyone knows
 *   p  birthday | blood type | likes | dislikes | pastime
 *
 * Parts are divided by ";" and may open with when they start to be true: the
 * number of an arc, or the code of a story event, which counts once the news
 * is out. No number means from the first arc on. "6" is Kakashi Gaiden and
 * stands alone; "0" is any time, that war included. "†" is a death, and later
 * "†" parts count only if the first one happened.
 *
 * Fame: "*" the whole shinobi world, "^" their own village, "-" nobody.
 * A technique ends in "*" if anybody who has heard of them knows it, "^" if
 * their village does, "!" if they keep it to themselves. Any other is known to
 * the people who work with them.
 */
export const PEOPLE_TEXT = `
# Naruto Uzumaki | leaf | Uzumaki | ^; 7213110 * | ; 20 Seventh Hokage
r Academy student; 7101101 Genin; 20 Seventh Hokage
w An orphan who paints the Hokage monument and swears he'll be Hokage one day; 7101103 The loud one on Team 7, who swears he'll be Hokage; 7101110 The loud one on Team 7. A bridge in the Land of Waves carries his name; 7102110 The loudmouth who beat Neji Hyūga in the exam finals; 7 Back from more than two years on the road with Jiraiya; 7209108 He made a wind technique of his own and brought down Kakuzu with it; 7213110 The hero of Konoha, who stopped Pain; 7217108 The heart of the Allied Shinobi Forces; 20 Hero of the war, and Hokage
t 7101103 Team 7; 5 ; 7 Team Kakashi; 20
j 7101101 Shadow Clone Technique^, Transformation Technique^, Sexy Technique^, 7102110 Summoning Technique, 7104107 Rasengan^, 7 Big Ball Rasengan, 7209108 Wind Release: Rasenshuriken^, 7213106 Sage Mode^, 7213106 Sage Art: Super Big Ball Rasengan, 7215102 Nine-Tails Chakra Mode, 7217102 Tailed Beast Mode, 7218108 Six Paths Sage Mode!
s The Nine-Tails is sealed inside him, and he is the Fourth Hokage's son
p 10 October | B | Ichiraku ramen | Raw vegetables | Pranks, watering his plants
# Sasuke Uchiha | leaf | Uchiha | ^; 7209107 * |
r Academy student; 7101103 Genin; 7105110 Missing-nin; 7214106 Missing-nin, hunted by all five villages; 7217108 Missing-nin, fighting for the Alliance; 20 Konoha's wandering protector
w Top of his class, and the last Uchiha in Konoha; 7102112 The last Uchiha, whose lightning broke Gaara's sand; 7105110 The last Uchiha, who left Konoha for Orochimaru; 7210101 The last Uchiha. They say he killed Orochimaru; 7212105 The last Uchiha, who killed his own brother; 7214104 He attacked the Five Kage; 7217108 He came back to fight beside Konoha; 20 A hero of the war who is seldom home
t 7101103 Team 7; 7105110 ; 7210102 Hebi; 7212107 Taka; 7214109
j 7101109 Sharingan^, Fire Release: Great Fireball Technique^, 7101103 Fire Release: Phoenix Sage Fire Technique, 7102106 Lion Combo, 7102112 Chidori^, 7105110 Chidori Current, 7105110 Chidori Sharp Spear, 7105110 Kusanagi, 7210101 Summoning: Snake, 7212103 Kirin!, 7214104 Amaterasu, 7214104 Susanoo, 7217108 Blaze Release: Kagutsuchi, 7218108 Amenotejikara!, 7218109 Rinnegan
s 7102104 Orochimaru has put a cursed seal on his neck; 7212106 He knows why Itachi killed the clan, and he blames Konoha; 7218108 His left eye holds the Rinnegan
p 23 July | AB | Tomatoes, rice balls with bonito | Nattō, sweets | Training, long walks
# Sakura Haruno | leaf | | ^; 7216110 * |
r Academy student; 7101103 Genin; 7 Chūnin and medical-nin; 20 Head of a clinic and medical-nin
w The cleverest of her year, and very fond of Sasuke; 7102104 She cut off her own hair to stand up to the Sound; 5 She has asked Tsunade to teach her; 7 The Hokage's apprentice, who breaks rock with her fists; 7207108 She and Granny Chiyo brought down Sasori; 16 One of the Alliance's best medics; 20 Second to nobody as a medic
t 7101103 Team 7; 5 ; 7 Team Kakashi; 20
j Transformation Technique^, Clone Technique^, Body Replacement Technique^, 7 Mystical Palm Technique^, 7 Cherry Blossom Impact^, 7 Delicate Illness Extraction Technique, 7218102 Strength of a Hundred Seal, 7218102 Creation Rebirth, 7218102 Summoning: Katsuyu
s 13 She has been saving chakra in a seal for three years, a little every day
p 28 March | O | Anko dumplings, pickled plums | Spicy food | Quizzes, learning by heart
# Kakashi Hatake | leaf | Hatake | *; 6 ^ | Copy Ninja; 6 ; 20 Sixth Hokage
r Jōnin; 6 Newly made jōnin; 7214110 Jōnin, named for Hokage; 16 Commander of the Allied Third Division; 20 Former Sixth Hokage
w He copied a thousand techniques, and no team of genin had ever passed his test; 7101103 He copied a thousand techniques. He leads Team 7, and he is always late; 6 The White Fang's son, who lives by the rules; 7 He leads Team Kakashi, and he is always late; 20 Hokage before Naruto, now travelling
t 7101103 Team 7; 6 Team Minato; 7 Team Kakashi; 20
j Sharingan*, Lightning Cutter*, Chidori^, 6 Chidori!, Summoning: Earth Release: Tracking Fang Technique, Water Release: Water Dragon Bullet Technique, Earth Release: Earth-Style Wall, Hiding in Mist Technique, Shadow Clone Technique^, 7 Kamui!, 20 Purple Electricity
s The Sharingan was a dying friend's gift; 6 ; 7 His Sharingan has a second form, and using it wears him out; 7217105 The masked man is Obito, who gave him the eye
p 15 September | O | Salt-grilled saury, miso soup with aubergine | Tempura, sweets | Reading Icha Icha
# Iruka Umino | leaf | Umino | ^ |
r Chūnin, teacher at the Academy; 6 A child in Konoha; 20 Headmaster of the Academy
w Half the young ninja of Konoha sat in his classroom; 7101101 Half the young ninja of Konoha sat in his classroom. He took a giant shuriken for Naruto
j Transformation Technique^, Clone Technique^, Body Replacement Technique^
p 26 May | O | Ichiraku ramen | Mixed rice | Hot springs, the Academy garden
# Hiruzen Sarutobi | leaf | Sarutobi | * | Third Hokage, the Professor; 6 Third Hokage, the Professor
r Third Hokage; 6 Third Hokage; 7103107 † Died sealing Orochimaru's arms; 7217107 † Called back from the dead to fight for the Alliance; 7219110 † At rest again
w They call him the Professor, because he knows every technique in Konoha; 7103107 He died on the roof of the arena, defending the village from his own student
j Summoning: Enma^, Fire Release: Fire Dragon Flame Bullet^, Earth Release: Earth-Style Wall^, Shuriken Shadow Clone Technique^, Shadow Clone Technique^, Adamantine Prison Wall, 7103107 Dead Demon Consuming Seal
s He let the world blame Itachi alone for the Uchiha; 7101104
p 8 February | A | | | Calligraphy, his crystal ball
# Konohamaru Sarutobi | leaf | Sarutobi | ^ |
r Academy student; 7 Genin; 20 Jōnin
w The Third Hokage's grandson, who jumps out at people; 7101102 The Third Hokage's grandson. He calls Naruto "Boss"; 7213105 He took down one of Pain's bodies with a Rasengan; 20 A jōnin, and Naruto's best pupil
t 7 Team Ebisu; 20
j 7101102 Sexy Technique^, 7 Shadow Clone Technique, 7213105 Rasengan^, 16 Fire Release: Ash Pile Burning
p 30 December | B | | | Challenging Naruto
# Moegi | leaf | | - |
r Academy student; 7 Genin; 20
w One of Konohamaru's friends, with hair like two carrots; 7 On Team Ebisu with Konohamaru
t 7 Team Ebisu; 20
# Udon | leaf | | - |
r Academy student; 7 Genin; 20
w One of Konohamaru's friends, with a runny nose and a head for sums; 7 On Team Ebisu with Konohamaru
t 7 Team Ebisu; 20
# Ebisu | leaf | | ^ |
r Special jōnin and private tutor; 6 A student in Konoha
w He tutors the children of the great, Konohamaru among them; 7102109 He tutors the children of the great, and says he can turn anyone into a Hokage; 7 He leads Konohamaru's team
t 7 Team Ebisu; 20
j Water Surface Walking Practice^, Shadow Clone Technique
p 8 March | A | Fish cake, sweet fried tofu | Garlic | Books on teaching
# Mizuki | leaf | | ^ |
r Chūnin, teacher at the Academy; 7101101 In prison for treason
w A friendly face at the Academy; 7101101 He tricked Naruto into stealing the Scroll of Seals
s He is after the Scroll of Seals; 7101101
# Shikamaru Nara | leaf | Nara | ^; 7216110 * |
r Academy student; 7101103 Genin; 7105101 Chūnin; 7217108 Chūnin, strategist of the Alliance; 20 The Hokage's adviser
w He sleeps through lessons and calls everything a drag; 7102111 He sleeps through everything, then gives up a fight he had won; 7105101 The only one of his year to be made chūnin; 7209107 He buried Hidan alive to avenge Asuma; 20 The cleverest man in Konoha, and still bored by it
t 7101103 Team 10; 20
j Shadow Imitation Technique^, 7105108 Shadow Neck Binding Technique^, 7 Shadow Sewing Technique, 7209107 Shadow Gathering Technique, 10 Flying Swallow
s His mind is far beyond anything his marks at the Academy say; 7102111
p 22 September | AB | Mackerel, kelp | Boiled eggs | Naps, clouds, shōgi
# Ino Yamanaka | leaf | Yamanaka | ^ |
r Academy student; 7101103 Genin; 7 Chūnin and medical-nin; 20 Runs the family flower shop, sensor of the barrier team
w She runs the class, and her family sells flowers; 7101103 Her family sells flowers. She and Sakura fight over Sasuke; 7 Her family sells flowers, and she has taken up healing; 20 Her family still sells flowers
t 7101103 Team 10; 20
j Mind Body Switch Technique^, 7 Mystical Palm Technique^, 13 Sensing Technique, 16 Mind Clone Switch Technique, 16 Mind Body Transmission Technique
p 23 September | B | Cherry tomatoes, pudding | Sashimi | Shopping, arranging flowers
# Chōji Akimichi | leaf | Akimichi | ^ |
r Academy student; 7101103 Genin; 7 Chūnin; 20 Head of the Akimichi clan
w Shikamaru's best friend, seldom without a bag of crisps. Never call him fat; 7105105 He held off one of the Sound Four alone and nearly died of it; 20 Head of his clan. Never call him fat
t 7101103 Team 10; 20
j Multi-Size Technique^, Human Bullet Tank^, Partial Multi-Size Technique^, 7 Super Multi-Size Technique^, 7 Spiked Human Bullet Tank, 7105105 Butterfly Bullet Bombing: Natural Wing Manifestation, 7216104 Butterfly Mode
p 1 May | B | Barbecue, crisps | Anything inedible | Trying new snacks
# Asuma Sarutobi | leaf | Sarutobi | *; 6 ^ | Guardian Ninja; 6
r Jōnin; 6 Chūnin; 7209104 † Killed by Akatsuki; 7216104 † Raised by the enemy and sealed by his own students
w The Third Hokage's son. He once guarded the daimyō, and he is seldom without a cigarette; 6 The Third Hokage's son, and seldom on speaking terms with him; 7101103 The Third Hokage's son. He leads Team 10, and he is seldom without a cigarette; 7209104 He died with his students beside him
t 7101103 Team 10; 7209104
j Flying Swallow^, Fire Release: Ash Pile Burning^, Wind Release: Dust Cloud Technique
s He and Kurenai are together; 6 ; 9 Kurenai is expecting his child
p 18 October | O | Soba with grated yam | Asparagus | Shōgi, smoking
# Kurenai Yūhi | leaf | Yūhi | ^ |
r Newly made jōnin; 6 Genin; 7 Jōnin; 7209104 Jōnin, on leave; 20 Retired
w The best hand at genjutsu in Konoha, and new to leading a team; 6 She has a gift for genjutsu; 7 The best hand at genjutsu in Konoha; 7209104 She lost Asuma, and his child is on the way; 20 She raised Asuma's daughter, Mirai
t 7101103 Team 8; 10
j Demonic Illusion: Tree Binding Death^, Genjutsu Binding
p 11 June | AB | Takoyaki, squid | Cake | An evening drink
# Kiba Inuzuka | leaf | Inuzuka | ^ |
r Academy student; 7101103 Genin; 7 Chūnin; 20 Chūnin
w Loud, quick, and never without his dog; 20 He still says he'll be Hokage, or at least he would have been
t 7101103 Team 8; 20
j Four Legs Technique^, Beast Human Clone^, Fang Passing Fang^, 7105107 Fang Wolf Fang, 7217110 Human Beast Mixture Transformation — Three-Headed Wolf
p 7 July | B | Beef jerky | Anything that isn't chewy | Walks with Akamaru
# Akamaru | leaf | Inuzuka | - |
r Ninja hound; 7 Ninja hound, grown as big as a pony
w The puppy in Kiba's jacket; 7 Kiba rides him now
t 7101103 Team 8; 20
j Beast Human Clone^, Dynamic Marking^
# Shino Aburame | leaf | Aburame | ^ |
r Academy student; 7101103 Genin; 7 Chūnin; 20 Teacher at the Academy
w He says little and keeps his collar up. Something buzzes; 7 He is still hurt that nobody recognised him; 20 He teaches at the Academy, very earnestly
t 7101103 Team 8; 20
j Parasitic Destruction Insect Technique^, Insect Clone Technique^, Insect Jar Technique, 7 Insect Jamming Technique, 15 Secret Technique: Insect Cocoon
p 23 January | AB | Wild herb salad, winter melon | Tofu, strong smells | Collecting insects
# Hinata Hyūga | leaf | Hyūga | ^ |
r Academy student; 7101103 Genin; 7 Chūnin; 20 Retired from the field
w Heiress of the Hyūga, and too shy to finish a sentence; 7102107 Heiress of the Hyūga, who wouldn't stay down against Neji; 7213107 She stood alone in front of Pain; 20 The Hokage's wife
t 7101103 Team 8; 20
j Byakugan^, Gentle Fist^, 7 Protecting Eight Trigrams Sixty-Four Palms, 7213107 Gentle Step Twin Lion Fists, 16 Eight Trigrams Vacuum Palm
s She has loved Naruto since they were small; 7213107
p 27 December | A | Red bean soup, cinnamon rolls | Crab, shrimp | Pressing flowers
# Hanabi Hyūga | leaf | Hyūga | - |
r A child of the Hyūga main house; 20 Heiress of the Hyūga
w Hinata's little sister, trained by their father; 20 Heiress of the Hyūga, and a doting aunt
j Byakugan^, Gentle Fist^
# Hiashi Hyūga | leaf | Hyūga | ^ |
r Jōnin, head of the Hyūga clan; 6 Jōnin, heir to the Hyūga; 20 Elder of the Hyūga
w Head of the Hyūga, as stiff as his collar; 7102110 Head of the Hyūga. He has bowed his head to Neji
j Byakugan^, Gentle Fist^, Eight Trigrams Palms Revolving Heaven^, Eight Trigrams Sixty-Four Palms^, Eight Trigrams Vacuum Wall Palm
s His brother Hizashi chose to die in his place; 7102110
p 8 January | B | Tofu, green tea | Fatty meat | Meditation
# Hizashi Hyūga | leaf | Hyūga | - |
r † Died years ago, to settle a quarrel with Kumogakure; 6 Jōnin of the branch house; 16 † Raised by the enemy
w Hiashi's twin, of the branch house, and Neji's father; 6 Hiashi's twin, born a moment too late to lead
j Byakugan^, Gentle Fist^
# Neji Hyūga | leaf | Hyūga | ^; 16 * |
r Genin; 7 Jōnin; 7217106 † Fell in the war, shielding Hinata and Naruto
w Last year's best graduate, and he says fate decides everything; 7102110 A prodigy of the Hyūga. Naruto knocked some of the fate out of him; 7 The first of his year to make jōnin
t Team Guy; 7217106
j Byakugan^, Gentle Fist^, Eight Trigrams Sixty-Four Palms^, Eight Trigrams Palms Revolving Heaven, 7 Eight Trigrams One Hundred Twenty-Eight Palms, 7 Eight Trigrams Vacuum Palm
s His forehead bears the seal the main house can kill him with; 7102110 He taught himself the main house's techniques by watching
p 3 July | O | Herring soba | Pumpkin | Meditation
# Rock Lee | leaf | | ^ | Handsome Devil
r Genin; 7 Chūnin; 20 Jōnin
w He can't use ninjutsu, so he trains twice as hard as anybody; 7102108 He opened the Gates against Gaara, and it nearly ended him; 7105109 Tsunade operated on him, and he fights again; 7 He runs on his hands beside Guy. Youth, he says; 20 He trains his son the way Guy trained him
t Team Guy; 20
j Leaf Whirlwind^, Leaf Great Whirlwind^, 7102108 Front Lotus^, 7102108 Reverse Lotus^, 7102108 Eight Gates^, 7105109 Drunken Fist
s He wears weights that would sink a horse, and knows how to open the Gates; 7102108
p 27 November | A | Very hot curry | | Counting push-ups
# Tenten | leaf | | ^ |
r Genin; 7 Chūnin; 20 Chūnin, with a weapon shop
w She never misses; 7 She never misses, and she carries an armoury in her scrolls; 20 She keeps a weapon shop, and peace is bad for trade
t Team Guy; 20
j Twin Rising Dragons^, 16 Bashōsen
p 9 March | B | Steamed buns, sesame dumplings | Pickled plums | Fortune-telling, rare weapons
# Might Guy | leaf | | *; 6 ^ | Konoha's Sublime Green Beast of Prey
r Jōnin; 6 Chūnin; 7218107 Jōnin, barely alive after the Eighth Gate; 20 Retired, in a wheelchair
w The best fist fighter in Konoha. He counts his contests with Kakashi; 6 Kakashi's rival, as he'll tell anyone; 7215104 He beat Kisame with his bare hands; 7218107 He opened the Eighth Gate against Madara and lived; 20 He opened the Eighth Gate against Madara and lived
t Team Guy; 6 ; 20
j Leaf Whirlwind^, Dynamic Entry^, Leaf Great Whirlwind^, Front Lotus^, Eight Gates^, Summoning: Ningame, 7 Morning Peacock, 7215104 Daytime Tiger, 7218107 Evening Elephant, 7218107 Night Guy
p 1 January | B | Very hot curry | | Contests with Kakashi, walking on his hands
# Tsunade | leaf | Senju | *; 6 * | Slug Princess, Legendary Sucker; 6 Slug Princess; 7104108 Fifth Hokage, Slug Princess
r Sannin, long gone from Konoha; 6 Sannin; 7104108 Fifth Hokage; 7213110 Fifth Hokage, in a coma; 15 Fifth Hokage; 20 Retired Fifth Hokage
w The greatest healer alive, and the worst gambler; 6 The First Hokage's granddaughter, the best healer in the war; 7104108 The greatest healer alive, and Hokage; 7213110 She spent everything she had to keep the village alive; 15 Hokage again, and ready for war; 20 The greatest healer alive, and still the worst gambler
j Summoning: Katsuyu^, Mystical Palm Technique*, Heavenly Foot of Pain^, Chakra Enhanced Strength*, Creation Rebirth, 13 Strength of a Hundred Seal, 7217101 Creation Rebirth
s She freezes at the sight of blood; 6 ; 7104107 The seal on her brow hides her real age and a store of chakra
p 2 August | B | Chicken, sake | Liver, sashimi | Gambling
# Jiraiya | leaf | | *; 6 * | Toad Sage; 6 Toad Sage
r Sannin, always on the road; 6 Sannin; 7212108 † Killed by Pain in the Hidden Rain
w A Sannin who writes novels that Kakashi reads in public; 6 A Sannin, and Minato's teacher; 7104108 He turned down the hat of the Hokage; 7212108 He went alone into the Rain and sent back a riddle
j Summoning: Toad^, Rasengan^, Fire Release: Toad Oil Flame Bullet^, Earth Release: Swamp of the Underworld, Needle Jizō, Wild Lion's Mane Technique, 7 Big Ball Rasengan, 11 Sage Mode, 11 Sage Art: Frog Call
s He watches Akatsuki through a net of spies; 6 ; 7212108
p 11 November | B | Fried chicken, garlic | Kiwi | "Research" for his novels
# Shizune | leaf | Katō | -; 7104108 ^ |
r Tsunade's attendant; 6 A child in Konoha; 7104108 Jōnin, the Hokage's aide; 16 Leads the Alliance's medics
w She travels with Tsunade and settles her debts; 7104108 The Hokage's right hand, usually carrying a pig
j Mystical Palm Technique^, Poison Mist, Prepared Needle Shot
p 18 November | A | Sushi | Pork | Looking after Tonton
# Tonton | leaf | | - |
r Tsunade's pig; 6
w She has a pearl necklace and a very good nose
# Orochimaru | leaf | | *; 6 * |
r Sannin and missing-nin, S-rank; 6 Sannin; 7103108 Missing-nin, founder of Otogakure; 7210101 † Killed by Sasuke; 7217107 Back from the dead; 20 Watched by Konoha
w A Sannin who fled Konoha when his experiments came to light; 6 A Sannin, and the most gifted of the three; 7103107 He killed the Third Hokage, who had been his teacher; 7105110 He killed the Third Hokage, and now he has Sasuke; 7217107 Sasuke called him back; 20 Konoha keeps an eye on his hideout
j Summoning: Snake*, Hidden Shadow Snake Hands^, Kusanagi^, 7102104 Cursed Seal of Heaven, 7103102 Summoning: Impure World Reincarnation^, Summoning: Triple Rashōmon, Five Elements Seal, Living Corpse Reincarnation!, 10 Eight Branches Technique
s He once belonged to Akatsuki, and the ring he took is still on his hand; 6 ; 4 His arms are dead, and he needs a new body soon; 7 He means to have Sasuke's body; 7210101 A part of him lives on in Kabuto; 7217107
p 27 October | B | Eggs | Cold food | Inventing techniques
# Kabuto Yakushi | leaf | | -; 7103108 ^; 7216110 * |
r Genin, seven times a candidate; 6 An orphan; 7102109 Missing-nin, Orochimaru's right hand; 7216110 The enemy's master of the dead; 7217103 Held by Izanami; 20 Runs the orphanage
w A kind young man with bad luck in exams; 7103108 A spy, and the Sound's best medic; 7208103 He served Sasori, or so Sasori believed; 7216110 He raised the dead for the masked man's war; 7217103 Itachi beat him, and the dead went back; 20 He runs the orphanage where he grew up
t 2 Team Kabuto; 3
j Mystical Palm Technique^, 7102105 Chakra Scalpel, 7103101 Temple of Nirvana Technique, 7 Yin Healing Wound Destruction, 7216110 Summoning: Impure World Reincarnation*, 7217103 Sage Mode
s He is Orochimaru's spy; 6 ; 7103108 ; 11 He has grafted what was left of Orochimaru onto himself
p 29 February | AB | Salt-grilled fish | Raw meat | Dissecting, herbs
# Yoroi Akadō | leaf | | - |
r Genin; 7102106 Genin, out of the exams; 7103108 Traitor to Konoha
w Older than most genin, with his face covered; 7103108 He was Orochimaru's all along
t 2 Team Kabuto; 3
j 7102106 Chakra Absorption Technique^
s He works for Orochimaru; 7103108
# Misumi Tsurugi | leaf | | - |
r Genin; 7102106 Genin, out of the exams; 7103108 Traitor to Konoha
w Older than most genin, with his face covered; 7103108 He was Orochimaru's all along
t 2 Team Kabuto; 3
j 7102106 Soft Physique Modification^
s He works for Orochimaru; 7103108
# Itachi Uchiha | leaf | Uchiha | * |
r Missing-nin, S-rank; 7212105 † Killed by Sasuke; 7217103 † Raised by the enemy, and gone after ending it
w He killed the whole Uchiha clan in one night and left his brother alive; 4 He killed his clan in one night. He came back for Naruto; 7217103 He killed his clan, and then he broke the spell that raised the dead
t 4 Akatsuki; 7212105
j Sharingan*, Fire Release: Great Fireball Technique^, Tsukuyomi, Crow Clone Technique, 7 Demonic Illusion: Mirror Heaven and Earth Change, 7212102 Amaterasu, 7212104 Susanoo, 7217103 Izanami!
s He killed his clan on Konoha's orders, and spared the brother he loved
p 9 June | AB | Cabbage, rice balls with kelp | Steak | Tea houses
# Shisui Uchiha | leaf | Uchiha | ^; 6 - | Shisui of the Body Flicker; 6
r † Drowned in the Naka River, years ago; 6 A child of the Uchiha
w Itachi's best friend. The Police Force never believed it was suicide; 6 A child of the Uchiha, and already quick
j Body Flicker Technique^, Sharingan^, Fire Release: Great Fireball Technique^, Kotoamatsukami!
s Danzō took his right eye, and he gave the left one to Itachi; 6
p 19 October | A | Dumplings | | Watching birds
# Fugaku Uchiha | leaf | Uchiha | ^ | Wicked Eye Fugaku
r † Killed with his clan by his son Itachi; 6 Jōnin of the Police Force
w Head of the Uchiha and captain of the Military Police; 6 A stern man of the Police Force, soon to lead his clan
j Sharingan^, Fire Release: Great Fireball Technique^
s He was planning to seize the village; 6
p 16 August | AB | | |
# Mikoto Uchiha | leaf | Uchiha | - |
r † Killed with her clan by her son Itachi; 6 Jōnin
w Fugaku's wife, mother of Itachi and Sasuke
# Obito Uchiha | leaf | Uchiha | -; 6 -; 7217105 * |
r † Died a hero at Kannabi Bridge; 6 Chūnin; 7217105 The masked man behind the war; 7219103 Died saving Naruto and Kakashi
w Kakashi's old teammate. His name is on the memorial stone; 6 Always late, always with an excuse, and he wants to be Hokage; 7217105 Kakashi's old teammate, who started the war from behind a mask; 7219103 He started the war, and died on the right side of it
t 6 Team Minato
j 0 Fire Release: Great Fireball Technique^, 7217105 Kamui, 7217105 Wood Release: Cutting Technique, 7217105 Sharingan
s He never died under that rock. He is the man in the orange mask; 6 ; 7217105
p 10 February | O | Dango, cheap sweets | Raw fish | Helping old people across the road
# Rin Nohara | leaf | Nohara | -; 6 - |
r † Killed in the last war; 6 Chūnin and medical-nin
w She was Kakashi and Obito's teammate; 6 Team Minato's medic, who looks after both boys
t 6 Team Minato
j 0 Mystical Palm Technique^
s She made Kakashi's Chidori kill her, because the Three-Tails had been sealed inside her; 6
p 15 November | A | | |
# Minato Namikaze | leaf | Namikaze | *; 6 * | Fourth Hokage, Yellow Flash; 6 Yellow Flash
r † Died sealing the Nine-Tails, as Fourth Hokage; 6 Jōnin; 7217107 † Called back from the dead to fight for the Alliance; 7219110 † At rest again
w He was so fast that enemy armies had orders to flee from him; 6 So fast that enemy armies have orders to flee from him
t 6 Team Minato
j 0 Flying Thunder God Technique*, 0 Rasengan^, 0 Summoning: Toad^, 0 Shadow Clone Technique^, Dead Demon Consuming Seal, 7218101 Flying Thunder God: Guiding Thunder, 7218101 Nine-Tails Chakra Mode
s He is Naruto's father; 6 ; 7215103
p 25 January | B | Kushina's cooking | | Reading Jiraiya's novels
# Kushina Uzumaki | leaf | Uzumaki | ^; 6 ^ | Red Hot-Blooded Habanero
r † Died the night the Nine-Tails came; 6 Kunoichi of Konoha
w Older people remember her red hair and her temper; 6 Minato's girl, with red hair and a temper to match
j 0 Adamantine Sealing Chains
s She held the Nine-Tails before Naruto, and she is his mother; 6 The Nine-Tails is sealed inside her; 7215103
p 10 July | B | Salt ramen | Coffee | Pranks, talking
# Sakumo Hatake | leaf | Hatake | *; 6 * | White Fang; 6 White Fang
r † Took his own life after a failed mission; 6 † Took his own life after a failed mission
w Once as feared as the Sannin. He saved his comrades instead of a mission and was blamed for it
j 0 White Light Chakra Sabre
# Hashirama Senju | leaf | Senju | *; 6 * | First Hokage, God of Shinobi; 6 First Hokage, God of Shinobi
r † The First Hokage, long dead; 6 † The First Hokage, long dead; 7217107 † Called back from the dead to fight for the Alliance; 7219110 † At rest again
w He founded Konoha, and nobody since could make trees grow like that
j 0 Wood Release*, 0 Wood Release Secret Technique: Nativity of a World of Trees^, 7218104 Sage Mode, 7218104 Wood Release: Wood Human Technique, 7218104 Sage Art Wood Release: True Several Thousand Hands
p 23 October | B | Mushroom soup | | Gambling, carving, bonsai
# Tobirama Senju | leaf | Senju | *; 6 * | Second Hokage; 6 Second Hokage
r † The Second Hokage, long dead; 6 † The Second Hokage, long dead; 7217107 † Called back from the dead to fight for the Alliance; 7219110 † At rest again
w He built the Academy, the Anbu and the exams, and he could call water out of the air
j 0 Water Release: Water Formation Wall^, 0 Shadow Clone Technique^, 0 Flying Thunder God Technique, 7103102 Summoning: Impure World Reincarnation, 7218104 Mutually Multiplying Explosive Tags
s The technique that raises the dead was his idea; 7103102
p 19 February | A | | |
# Mito Uzumaki | leaf | Uzumaki | - |
r † The First Hokage's wife, long dead; 6 The First Hokage's widow, very old
w She came from the Whirlpool with red hair and a gift for seals
s She was the first to hold the Nine-Tails
# Dan Katō | leaf | Katō | ^; 6 ^ |
r † Killed in the Second War; 6 † Killed in the Second War; 16 † Raised by the enemy, and gone again
w Tsunade loved him, and he dreamed of being Hokage
j 0 Spirit Transformation Technique
# Nawaki | leaf | Senju | -; 6 - |
r † Killed in the Second War, a day after his twelfth birthday; 6 † Killed in the Second War, a day after his twelfth birthday
w Tsunade's little brother, who wanted to be Hokage
# Danzō Shimura | leaf | Shimura | ^; 7214103 * |
r Elder of Konoha; 6 Elder of Konoha, head of Root; 7214101 Acting Sixth Hokage; 7214109 † Killed by Sasuke
w An old rival of the Third Hokage, with his arm in bandages; 6 The Third Hokage's rival, who thinks him soft; 7214101 He took the hat of the Hokage while Tsunade slept; 7214109 He took the hat of the Hokage, and his secrets came out when he died
j Wind Release: Vacuum Blade, Wind Release: Vacuum Sphere, Summoning: Baku!, Izanagi: Reality Distortion Kinjutsu!, Kotoamatsukami!, Reverse Tetragram Sealing Technique!
s Root still answers to him; 6 ; 12 It was he who sent Itachi against the Uchiha; 7214109
p 6 January | AB | Seaweed, red bean paste | | Old swords, calligraphy
# Sai | leaf | | -; 7208101 ^ |
r Anbu of Root; 7208101 On Team Kakashi; 16 In the Alliance's surprise attack division; 20 Leads the Anbu
w He smiles at everything and says dreadful things; 7208108 He smiles at everything, and he is learning when to mean it; 20 He smiles at everything, and Ino has taught him why
t 7208101 Team Kakashi; 20
j 7208101 Super Beast Imitating Drawing^, 7208101 Ink Clone, 13 Sealing Technique: Tiger Vision Staring Bullet
s He belongs to Root, and he isn't there to make friends; 7208106
p 25 November | A | Tofu | Mitarashi dango | Drawing
# Yamato | leaf | | -; 7208101 ^ | Tenzō
r Anbu; 7208101 Jōnin, stands in for Kakashi; 7215107 Taken by the enemy; 20 Watches over Orochimaru's hideout
w Nobody outside the Anbu knows his face; 7208101 The only living man who can use the First Hokage's Wood Release; 7215107 He was taken while he guarded Naruto
t 7208101 Team Kakashi; 7215107
j 7208101 Wood Release^, Wood Release: Four-Pillar House Technique, Wood Clone Technique, Wood Release: Wood Locking Wall, Hokage-Style Elder Jutsu: Tenth Edict on Enlightenment
s Orochimaru made him, with the First Hokage's cells
p 10 August | A | Walnuts | Oily food | Books on architecture
# Anko Mitarashi | leaf | | ^ |
r Special jōnin; 15 Missing; 7217103 Special jōnin; 20 Teacher at the Academy
w She eats dango by the plate, and genin are scared of her; 7102103 She ran the Forest of Death, and genin are scared of her
j Hidden Shadow Snake Hands^, Twin Snakes Mutual Death Technique!
s Orochimaru was her teacher, and she still has his mark
p 24 October | A | Dango, red bean soup | Spicy food | Tea, sweets
# Ibiki Morino | leaf | | ^ |
r Special jōnin, head of interrogation
w There isn't much left of his scalp, and he never said a word; 7102102 He ran the written exam, and half the room gave up
j Summoning: Torture Chamber, Shrimp Tie Technique
# Hayate Gekkō | leaf | | ^ |
r Special jōnin; 7102109 † Found dead on a roof
w A swordsman with a dreadful cough; 7102109 Somebody killed him in the month before the finals
j Dance of the Crescent Moon^, Shadow Clone Technique
s 7102109 He overheard the Sand and the Sound making plans, and Baki killed him; 7103108
# Yūgao Uzuki | leaf | | - |
r Anbu
w She trains with a sword and says little; 7102109 She brings flowers to Hayate's grave
j 16 Hazy Moon Night
s She and Hayate were lovers; 7102109
# Genma Shiranui | leaf | | ^ |
r Special jōnin, Hokage guard; 6 Genin; 7102110 Special jōnin, Hokage guard
w He is never without a needle between his teeth; 7102110 He refereed the finals with a needle between his teeth
j Four Violet Flames Formation!, 13 Flying Thunder Formation Technique
# Raidō Namiashi | leaf | | ^ |
r Special jōnin, Hokage guard; 6 Genin
w Scarred across the face, and always beside Genma
j 13 Flying Thunder Formation Technique
# Aoba Yamashiro | leaf | | ^ |
r Special jōnin; 6 Genin
w He wears dark glasses, and he can't keep a secret
j Scattering Thousand Crows Technique, 15 Psycho Mind Transmission
# Izumo Kamizuki | leaf | | ^ |
r Chūnin at the main gate; 6 A child in Konoha
w You'll find him at the gate, or hear him argue with Kotetsu
j Water Release: Starch Syrup Capturing Field^
# Kotetsu Hagane | leaf | | ^ |
r Chūnin at the main gate; 6 A child in Konoha
w You'll find him at the gate, or hear him argue with Izumo
j Summoning: Conch Shell Mace^
# Shikaku Nara | leaf | Nara | ^; 6 ^; 16 * |
r Jōnin, head of the Nara clan; 6 Jōnin; 7105101 Jōnin commander of Konoha; 16 Chief strategist of the Alliance; 7217106 † Died at headquarters, still planning
w The sharpest mind in Konoha, and scared of his wife; 6 One of the trio they call Ino-Shika-Chō, and the lazy one
j Shadow Imitation Technique^, Shadow Neck Binding Technique^
p 15 July | B | Boiled beef with ginger, sake | Bitter melon | Shōgi, his deer
# Inoichi Yamanaka | leaf | Yamanaka | ^; 6 ^; 16 * |
r Jōnin, head of the Yamanaka clan; 6 Jōnin; 16 Voice of the Allied headquarters; 7217106 † Died at headquarters, still sending
w He reads minds for the interrogators and sells flowers in between; 6 One of the trio they call Ino-Shika-Chō, and the one who reads minds
j Mind Body Switch Technique^, Mind Body Disturbance Technique^, 13 Psycho Mind Transmission, 16 Mind Body Transmission Technique
p 24 January | AB | | | Arranging flowers
# Chōza Akimichi | leaf | Akimichi | ^; 6 ^ |
r Jōnin, head of the Akimichi clan; 6 Jōnin; 20 Elder of the Akimichi
w Big, kind, and the last to leave any table; 6 One of the trio they call Ino-Shika-Chō, and the big one
j Multi-Size Technique^, Super Multi-Size Technique^, Human Bullet Tank^, Partial Multi-Size Technique^
p 22 April | B | Sukiyaki, pork belly | | Food markets
# Fū Yamanaka | leaf | Yamanaka | - |
r Anbu of Root; 7214109 † Never came back from the Land of Iron
w He follows Danzō and never says why
j Mind Body Switch Technique, Mind Puppet Switch Cursed Seal Technique
# Torune Aburame | leaf | Aburame | - |
r Anbu of Root; 7214109 † Never came back from the Land of Iron
w He follows Danzō, and he never takes his gloves off
j Venom Insects
s His body is full of insects too small to see, and his touch kills; 7214107
# Shin | leaf | | - |
r † Died in Root, of an illness; 16 † Raised by the enemy, and gone again
w Sai called him brother
j Super Beast Imitating Drawing
# Teuchi | leaf | | ^ |
r Owner of Ichiraku Ramen
w The best ramen in Konoha, and Naruto's second home; 7213110 Pain flattened his stall, and he had it open again within weeks
# Ayame | leaf | | ^ |
r Waitress at Ichiraku Ramen
w Teuchi's daughter, who has been known to add an extra egg
# Pakkun | leaf | | - |
r Ninja hound
w A small pug with a deep voice. He belongs to Kakashi, and his paws are very soft
j Summoning: Earth Release: Tracking Fang Technique^
# Gaara | sand | | ^; 7102108 *; 7 * | Gaara of the Desert; 7 Fifth Kazekage
r Genin; 7 Fifth Kazekage; 16 Kazekage, commander in chief of the Alliance's fighting force; 20 Fifth Kazekage
w The Kazekage's youngest, and even the Sand is afraid of him; 7102108 Nobody has ever wounded him, and he crushed Lee's arm and leg; 7103108 He lost to Naruto, and he has said he is sorry; 7 The youngest Kazekage there has been; 7207110 Akatsuki killed him, and Granny Chiyo gave her life to bring him back; 7216101 His speech made one army out of five
t Team Baki; 7
j Shield of Sand*, Sand Binding Coffin*, Sand Waterfall Funeral^, Armor of Sand, Third Eye, Sand Clone, 7105109 Quicksand Waterfall Flow, 7105109 Sand Waterfall Imperial Funeral, 7 Air Sand Protective Wall, 16 Desert Layered Imperial Funeral Seal
s The One-Tail is sealed inside him, and he hasn't slept in years; 7103106 The One-Tail is sealed inside him; 7207110
p 19 January | AB | Salted tongue | Sweet bean jelly | Cactuses
# Temari | sand | | ^; 7 * |
r Genin; 7 Jōnin, envoy to Konoha; 16 In the Allied Fourth Division; 20 Envoy, living in Konoha
w The Kazekage's daughter, with a fan as tall as she is; 7105108 The Kazekage's daughter. She cut down a forest to save Shikamaru; 7 The Kazekage's sister, and often in Konoha
t Team Baki; 7
j Wind Release: Wind Cutter Technique^, Great Sickle Weasel Technique^, Summoning: Quick Beheading Dance, 16 Wind Release: Cast Net
p 23 August | O | Sweet chestnuts | Squid | Looking at plants
# Kankurō | sand | | ^; 7 * |
r Genin; 7 Jōnin; 16 Commander of the Alliance's surprise attack division; 20 Jōnin, the Kazekage's right hand
w The Kazekage's son. He carries something wrapped in bandages; 7102106 He fights with puppets, and what you see may be one; 7207104 Sasori poisoned him, and Sakura saved him; 7 The Kazekage's brother, and the Sand's best living puppeteer
t Team Baki; 7
j Puppet Technique^, Black Secret Technique Machine One Shot, Black Secret Technique Machine Two Shot, Black Secret Technique: Machine Triple Shot, 14 Red Secret Technique: Performance of a Hundred Puppets!
p 15 May | B | Hamburgers | Spinach | Working on his puppets
# Baki | sand | | ^; 2 * |
r Jōnin of the council; 7 Elder of the council
w Half his face is behind a cloth, and he teaches the Kazekage's children; 7 He taught the Kazekage, and now he advises him
t Team Baki; 7
j Blade of Wind
s 7102109 He killed Hayate; 7103108
# Rasa | sand | | * | Fourth Kazekage
r Fourth Kazekage; 6 Jōnin; 7103108 † Found dead in the desert, murdered by Orochimaru; 7216106 † Raised by the enemy, and sealed by Gaara
w He pays the Sand's debts in gold dust; 7103108 He was dead before the exams ended, and Orochimaru wore his face
j Magnet Release^, Gold Dust Wave^, Gold Dust Imperial Funeral
# Yashamaru | sand | | - |
r † Died years ago; 6 Medical-nin
w Gaara's uncle, who looked after him
s The Kazekage ordered him to try to kill Gaara; 6
# Chiyo | sand | | *; 6 * | Granny Chiyo
r Retired elder; 6 Elder and puppet master; 7207110 † Gave her life for Gaara's
w She once took a castle with ten puppets. Now she fishes and plays dead; 6 Her poisons are the reason Konoha needs Tsunade; 7207110 She gave her life for Gaara's
j Puppet Technique*, White Secret Technique: The Chikamatsu Collection of Ten Puppets^, One's Own Life Reincarnation!
s Sasori is her grandson
p 15 October | B | Rice with tea | Raw sashimi | Fishing, playing dead
# Ebizō | sand | | ^; 6 ^ |
r Retired elder; 6 Elder; 7 Elder
w Chiyo's brother, who fishes beside her
# Yūra | sand | | ^ |
r Jōnin of the council; 7207105 † Dead, and a traitor
w Four years on the council, and everybody trusts him; 7207105 He opened the gate to Akatsuki, and he may not even have known it
s 7 Sasori has buried a command in his mind; 7207105
# Third Kazekage | sand | | *; 6 ^ | the Strongest Kazekage
r † Vanished before the last war; 6 Vanished; 7207107 † Killed by Sasori and made into a puppet
w He invented Iron Sand, and one day he was gone
j 0 Magnet Release^, 0 Iron Sand World Method^
s Sasori killed him and made a puppet of his body
# Sasori | sand | | *; 6 ^ | Sasori of the Red Sand
r Missing-nin, S-rank; 6 Puppeteer; 7207108 † Killed by Sakura and Chiyo; 7216101 † Raised by the enemy, and gone again
w A puppet master who left the Sand some twenty years ago; 6 A boy genius of the Puppet Brigade; 7207110 He made puppets of people, himself among them
t 7 Akatsuki; 7207108
j Puppet Technique*, 7207107 Iron Sand World Method, 7207108 Red Secret Technique: Performance of a Hundred Puppets
s What you see is a puppet called Hiruko, and he sits inside it; 6 ; 7207107 He has made himself into a puppet, and only his heart is alive; 7207108
p 8 November | AB | | | Building puppets
# Shukaku | sand | | ^; 7103106 * | One-Tail
r Tailed beast; 7207110 Tailed beast, taken by Akatsuki; 7218101 Tailed beast; 20 Tailed beast, free
w The Sand kept it in a kettle once. They say it was a mad monk
s It is sealed inside Gaara; 7103106
j Wind Release: Drilling Air Bullet
# Zabuza Momochi | mist | Momochi | * | Demon of the Hidden Mist
r Missing-nin; 7101110 † Killed on the Great Naruto Bridge; 7216102 † Raised by the enemy, and gone again
w He killed a whole class of students and later tried to kill the Mizukage; 7101110 He died on the bridge, and Haku lies next to him
j Silent Killing*, Hiding in Mist Technique*, Water Prison Technique, Water Clone Technique, Water Release: Water Dragon Bullet Technique, Water Release: Great Waterfall Technique
p 15 August | A | Mackerel | Anything sweet | Sharpening his sword
# Haku | mist | Yuki | - |
r Zabuza's companion; 7101110 † Died shielding Zabuza; 7216102 † Raised by the enemy, and gone again
w A masked boy with needles, dressed as a hunter-nin; 7101110 He died for Zabuza, and they lie side by side
j Haku's Secret Technique: Crystal Ice Mirrors, Thousand Flying Water Needles of Death
s He isn't a hunter-nin, and Zabuza isn't dead; 7101107 His clan was hunted down for its ice; 7101110
p 9 January | O | | |
# Gōzu | mist | | - | Demon Brothers
r Missing-nin; 7101110 In prison
w One of two brothers joined by a poisoned chain. They work for Zabuza
# Meizu | mist | | - | Demon Brothers
r Missing-nin; 7101110 In prison
w One of two brothers joined by a poisoned chain. They work for Zabuza
# Kisame Hoshigaki | mist | Hoshigaki | * | Monster of the Hidden Mist, the Tailless Tailed Beast
r Missing-nin, S-rank; 6 Shinobi of the Mist; 7215105 † Killed himself rather than talk
w One of the Seven Swordsmen, wanted for plots against his own country; 4 One of the Seven Swordsmen, and Itachi's partner; 7215105 He bit off his own tongue and fed himself to his sharks
t 4 Akatsuki; 7215105
j Water Release: Water Shark Bullet Technique^, Water Release: Exploding Water Colliding Wave, 7 Water Release: A Thousand Feeding Sharks, 7 Water Release: Great Shark Bullet Technique
p 18 March | AB | Shrimp, crab | Shark fin soup | Looking after his sword
# Mei Terumī | mist | Terumī | *; 6 - | Fifth Mizukage; 6
r Fifth Mizukage; 20 Retired Fifth Mizukage
w She is trying to wash the blood off the Mist's name; 20 She made the Mist a place people visit
j Lava Release: Melting Apparition Technique^, Boil Release: Skilled Mist Technique^, Water Release: Water Dragon Bullet Technique, Hiding in Mist Technique
p 21 May | AB | Boiled fish | Bitter melon | Looking for a husband
# Ao | mist | | ^; 14 * |
r Jōnin, the Mizukage's guard; 16 Sensor at the Allied headquarters; 20 Retired
w A one-eyed veteran who thinks the young have it easy
j Sensing Technique
s The patch hides a Byakugan, taken from a Hyūga; 7214107
# Chōjūrō | mist | | ^; 14 * |
r Jōnin, one of the Seven Swordsmen; 20 Sixth Mizukage
w He carries the last of the Seven Swords the Mist still has, and apologises for it; 20 The Mizukage, and he apologises less now
j Hiramekarei: Twin Piston Hammer & Blade Unleashed
# Suigetsu Hōzuki | mist | Hōzuki | - |
r Missing; 7210102 Missing-nin; 20 Works for Orochimaru
w People called him the second coming of Zabuza, and then he vanished; 7210102 He turns to water, and he wants all seven swords
t 7210102 Hebi; 7212107 Taka; 20
j Hydrification Technique, Great Water Arm Technique, 13 Water Gun: Two Guns
p 18 February | B | Yogurt | Dried squid | Collecting swords
# Yagura Karatachi | mist | Karatachi | * | Fourth Mizukage
r † The Fourth Mizukage, dead some years; 7217102 † Raised by the enemy, and gone again
w His years in office gave the Bloody Mist its name
j Coral Palm, Water Release: Water Mirror Technique
s Somebody was pulling his strings, and he held the Three-Tails; 7214107
# Utakata | mist | | -; 7 ^ |
r Missing-nin; 12 † Taken by Akatsuki; 7217102 † Raised by the enemy, and gone again
w He blows bubbles and wants to be left alone
j Soap Bubble Ninjutsu
s The Six-Tails is sealed inside him
# Gengetsu Hōzuki | mist | Hōzuki | ^; 6 ^; 7216109 * | Second Mizukage
r † The Second Mizukage, long dead; 6 † The Second Mizukage, long dead; 7216109 † Raised by the enemy, and sealed by Gaara
w He and the Second Tsuchikage killed each other
j 0 Hydrification Technique^, Steaming Danger Tyranny, Water Gun Technique
# Fourth Raikage | cloud | | *; 6 * | Ay; 6 Ay
r Leader of Kumogakure; 6 The Raikage's son; 16 Raikage, supreme commander of the Alliance; 20 Retired Fourth Raikage
w He goes through walls instead of doors; 6 Only the Yellow Flash was ever faster; 7214104 He goes through walls instead of doors, and gave an arm for a hit on Sasuke
j Lightning Release Chakra Mode*, Liger Bomb^, Lightning Oppression Horizontal^, Lariat^
p 1 June | A | | | Lifting weights
# Killer B | cloud | | *; 6 * | 
r The Raikage's brother; 6 The Raikage's adopted son; 16 The Alliance's secret weapon; 20 The Raikage's brother
w He raps, badly, and fights with seven swords at once; 7213101 He raps, badly. Akatsuki sent Sasuke for him and got a tentacle; 7217102 He raps, badly, and fights beside Naruto
j Lariat*, Lightning Release Chakra Mode, 13 Tailed Beast Mode, 13 Tailed Beast Ball
s He holds the Eight-Tails, and the two are friends; 7213101
p 15 May | B | | | Rapping
# Third Raikage | cloud | | *; 6 * | the Unbreakable Shield
r † Died holding off ten thousand men; 6 Leader of Kumogakure; 7216109 † Raised by the enemy, and sealed
w He held off ten thousand men for three days so his comrades could get away; 6 He is as fast as his lightning, and nothing cuts him
j 0 Hell Stab: One-Finger Spear Hand*, 0 Lightning Release Chakra Mode*
# Darui | cloud | | ^; 14 * |
r Jōnin, the Raikage's right hand; 16 Commander of the Allied First Division; 20 Fifth Raikage
w He says sorry before he does anything, and calls it all dull; 7216103 He says sorry a lot, and he beat the Gold and Silver Brothers; 20 The Raikage, and he still says sorry
j Storm Release: Laser Circus^, Black Lightning^, Lightning Release: Black Panther, Water Release: Water Formation Wall
p 6 January | O | Cabbage rolls | Very spicy food | Naps
# C | cloud | | ^; 14 - |
r Jōnin, the Raikage's guard; 16 Sensor at the Allied headquarters
w The Raikage's sensor and medic, and usually the voice of reason
j Lightning Illusion Flash of Lightning Pillar, Mystical Palm Technique, Sensing Technique
# Samui | cloud | | ^ |
r Jōnin; 16 In the Allied First Division
w Cool is her favourite word, and she means it; 7213110 She leads the team the Raikage sent to Konoha; 16 The Gold and Silver Brothers sealed her away; 7217103 Cool is her favourite word, and she means it
t Team Samui
# Omoi | cloud | | - |
r Chūnin; 16 In the Alliance's surprise attack division
w He worries about everything that could go wrong, with a lollipop in his mouth
t Team Samui
j Cloud-Style Crescent Moon Beheading, Cloud-Style Reverse Beheading
# Karui | cloud | | - |
r Chūnin; 16 In the Allied First Division; 20 Living in Konoha
w She learned the sword from Killer B, and she has a short fuse; 20 Chōji's wife, and she keeps him and their daughter in line
t Team Samui; 20
j Cloud-Style Front Beheading
# Yugito Nii | cloud | | ^ |
r Jōnin; 7209102 † Taken by Akatsuki; 7217102 † Raised by the enemy, and gone again
w She was trained harder than anybody in the Cloud, from the age of two
j Mouse Hairball
s She holds the Two-Tails; 7209102
# Motoi | cloud | | - |
r Keeper of the island turtle
w He looks after the island where Killer B trained, and they have been friends since they were boys
# Ōnoki | stone | | *; 6 * | Third Tsuchikage, Ōnoki of Both Scales; 6 Third Tsuchikage
r Third Tsuchikage; 6 Third Tsuchikage; 20 Retired Third Tsuchikage
w He is tiny, he floats, and his back hurts. Nobody has been Kage longer; 6 He floats above the field, and what he points at turns to dust; 7217101 He held up a falling star, bad back and all
j Dust Release: Detachment of the Primitive World Technique*, Earth Release: Light-Weight Rock Technique^, Earth Release: Added-Weight Rock Technique^, 16 Earth Release: Ultralight-Weight Rock Technique
p 8 October | O | Chestnuts | | Polishing stones
# Kurotsuchi | stone | | ^; 14 * |
r Jōnin, the Tsuchikage's guard; 16 In the Allied Second Division; 20 Fourth Tsuchikage
w The Tsuchikage's granddaughter, who tells him to retire; 20 The Tsuchikage, and still telling her grandfather to rest
j Lava Release: Quicklime Congealing Technique^, Water Release: Water Trumpet
# Akatsuchi | stone | | ^ |
r Jōnin, the Tsuchikage's guard; 16 In the Allied Second Division
w A big, cheerful man who carries the Tsuchikage's bags
j Earth Release: Golem Technique^
# Kitsuchi | stone | | ^; 16 * |
r Jōnin; 16 Commander of the Allied Second Division
w The Tsuchikage's son and Kurotsuchi's father. He moves hills
j Earth Release: Sandwich Technique^
# Deidara | stone | | ^; 7207102 * |
r Missing-nin, S-rank; 7210106 † Blew himself up to kill Sasuke; 7216101 † Raised by the enemy, and gone again
w He stole a forbidden technique from the Stone and hired himself out as a bomber; 7207102 He took the Kazekage from the air, and he calls it art; 7210106 His last work of art left a crater ten kilometres wide
t 7 Akatsuki; 7210106
j Explosive Clay*, 7 C1^, 7 C2, 7 C3, 7210105 C4 Karura, 7210106 C0: Ultimate Art!
p 5 May | AB | Oden | Mixed rice | Working with clay
# Han | stone | | ^ |
r Shinobi of the Stone; 12 † Taken by Akatsuki; 7217102 † Raised by the enemy, and gone again
w Red armour from head to toe, always steaming, and he trusts nobody
j Boil Release: Unrivalled Strength
s He holds the Five-Tails
# Rōshi | stone | | ^ |
r Shinobi of the Stone, long on the road; 9 † Taken by Akatsuki; 7217102 † Raised by the enemy, and gone again
w An old man with a red beard who left to find himself forty years ago
j Lava Release: Scorching Stream Rock Technique
s He holds the Four-Tails
# Mū | stone | | ^; 6 ^; 7216109 * | Second Tsuchikage, the Non-Person
r † The Second Tsuchikage, long dead; 6 † The Second Tsuchikage, long dead; 7216109 † Raised by the enemy
w Nobody ever saw or sensed him coming. He taught Ōnoki
j 0 Dust Release: Detachment of the Primitive World Technique^, 16 Fission Technique, 0 Hiding with Camouflage Technique^
# Kakkō | stone | | -; 6 - |
r † Killed near Kannabi Bridge in the last war; 6 Jōnin
w He caught Rin and had questions for her; 6 He leads the Stone's scouts near Kannabi Bridge
j 0 Earth Release: Rock Lodging Destruction
# Taiseki | stone | | -; 6 - |
r † Killed near Kannabi Bridge in the last war; 6 Jōnin
w You don't see him, and that is what he's for
j 0 Hiding with Camouflage Technique
# Dosu Kinuta | sound | | - |
r Genin; 7102109 † Found dead during the month before the finals
w Bandaged to the eyes, with an odd sort of gauntlet
t Team Dosu; 3
j Resonating Echo Speaker
s 7102109 Gaara killed him; 7103108
# Zaku Abumi | sound | | - |
r Genin; 7103107 † Used up by his own master
w He brags that he can move the wind with his hands; 7102104 Sasuke broke both his arms
t Team Dosu; 3
j Slicing Sound Wave, 7102104 Extreme Decapitating Airwaves
# Kin Tsuchi | sound | | - |
r Genin; 7103107 † Used up by her own master
w She fights with needles and bells
t Team Dosu; 3
j Genjutsu: Bell Sound Clone
# Jirōbō | sound | | -; 7105110 ^ |
r One of the Sound Four; 7105105 † Killed by Chōji
w The big one of Orochimaru's guards, who tells the others to mind their language
t 3 Sound Four; 6
j Earth Release Barrier: Earth Prison Dome of Magnificent Nothingness, Earth Release: Earth Mausoleum Dumpling, Arhat Fist, Four Violet Flames Formation
p 26 June | B | Roast chicken | Raw vegetables | Eating
# Kidōmaru | sound | | -; 7105110 ^ |
r One of the Sound Four; 7105106 † Killed by Neji
w Six arms, and he treats every fight as a game
t 3 Sound Four; 6
j Spider Sticky Gold, Spider Web Unrolling, Spider War Bow: Terrible Split, Four Violet Flames Formation
p 16 December | A | Grilled crab | | Games
# Sakon | sound | | -; 7105110 ^ |
r One of the Sound Four; 7105109 † Killed by Kankurō
w He has a second head, and they don't always agree
t 3 Sound Four; 6
j Parasite Demon Demolition Technique, Summoning: Gate of Rashōmon, Four Violet Flames Formation
s The second head is his brother Ukon, who can step out of him; 7105107
p 20 June | AB | | Bitter greens | Picking fights
# Ukon | sound | | - |
r One of the Sound Four; 7105109 † Killed by Kankurō
w Sakon's brother, who sleeps in his back
j Parasite Demon Demolition Technique
p 20 June | AB | | Bitter greens | Picking fights
# Tayuya | sound | | -; 7105110 ^ |
r One of the Sound Four; 7105108 † Killed by Temari
w She plays the flute like an angel and swears like a sailor
t 3 Sound Four; 6
j Demonic Flute: Illusionary Warriors Manipulating Melody, Demonic Flute: Phantom Sound Chains, Four Violet Flames Formation
p 15 February | A | | | Playing the flute
# Kimimaro Kaguya | sound | Kaguya | -; 7105110 ^ |
r Orochimaru's best man; 7105109 † Died of his illness, one blow from winning; 7216101 † Raised by the enemy, and gone again
w The last of a clan that fought with its own bones; 5 The last of a clan that fought with its own bones, and he is dying
j Dance of the Camellia, Dance of the Larch, Dance of the Clematis: Flower, Dance of the Seedling Fern
p 15 June | A | Beef tendon | | Pressed flowers
# Karin | grass | Uzumaki | - |
r Warden in one of Orochimaru's hideouts; 7210102 Missing-nin; 7214109 Prisoner in Konoha; 17 Missing-nin; 20 Works for Orochimaru
w She can feel a lie from across the room; 7210102 She can feel chakra for miles, and she says she isn't there for Sasuke
t 7210102 Hebi; 7212107 Taka; 7214109
j Mind's Eye of the Kagura, Heal Bite, 7218103 Adamantine Sealing Chains
s She is an Uzumaki by blood; 7
p 20 June | AB | | | Perfume
# Jūgo | none | Jūgo | - |
r Prisoner in one of Orochimaru's hideouts, by his own wish; 7210102 Follows Sasuke; 20 Lives at Orochimaru's hideout
w Gentle with birds, and then something comes over him
t 7210102 Hebi; 7212107 Taka; 20
j Sage Transformation
s Orochimaru's cursed seals were made from his blood
p 1 October | AB | Small fish | Chicken | Talking to birds
# Hanzō | rain | | *; 6 * | Hanzō of the Salamander
r Ruler of Amegakure; 6 Ruler of Amegakure; 11 † Killed by Pain; 7216109 † Raised by the enemy, and beaten by Mifune
w He beat three young ninja of Konoha and named them the Sannin; 6 He beat three young ninja of Konoha and named them the Sannin; 11 Pain killed him and everyone who bore his name
j 0 Summoning: Ibuse Poisoning*, 0 Fire Release: Great Dragon Fire Technique
s He has been dead for years, and somebody else rules the Rain; 6 ; 11
# Konan | rain | | -; 7213110 * |
r Unknown; 7211102 Pain's right hand, S-rank; 7213110 Ruler of Amegakure; 7215106 † Killed by the masked man
w 7211102 They call her an angel in the Rain, and she is made of paper; 7213110 She took Nagato and Yahiko home and left Akatsuki
t 7211102 Akatsuki; 7213110
j Dance of the Shikigami, Paper Clone Technique, 7215106 Paper Person of God Technique!
p 20 February | O | Grilled fish | Fried chicken | Folding paper
# Pain | rain | | -; 7213103 * |
r Unknown; 7211101 Leader of Akatsuki, ruler of Amegakure; 7213110 All six of his bodies are broken
w 7211101 They call him a god in the Rain, and nobody has seen his face; 7213103 He came to Konoha in six bodies and left a crater; 7213110 Six dead men, moved by one living man called Nagato
t 7211101 Akatsuki; 7213110
j 7211106 Rinnegan^, 7211106 Six Paths of Pain^, 7213103 Shinra Tensei*, 7213103 Banshō Ten'in, 7213108 Chibaku Tensei^, Rain Tiger at Will Technique
s The six Pains are dead bodies, and a man called Nagato moves them from somewhere near; 7213110
# Nagato | rain | Uzumaki | -; 7213110 * |
r Unknown; 7213110 † Gave his life to bring Konoha's dead back; 7216108 † Raised by the enemy, and sealed by Itachi
w 7213110 A war orphan whom Jiraiya once taught, and the man behind Pain. He gave back the lives he took
j 7213110 Rinnegan^, 7213110 Outer Path: Samsara of Heavenly Life Technique^, 7213110 Six Paths of Pain^
s He moves the bodies the world calls Pain; 6 ; 7213110
p 19 September | A | Grilled fish | | Practising
# Yahiko | rain | | - |
r † Died years ago
w He wanted to be the god of a peaceful world, and Konan and Nagato followed him
s His body is the face the world knows as Pain
j Water Release: Wild Water Wave
# Hidan | hotwater | | -; 7209102 * |
r Missing-nin, S-rank; 7209107 Buried alive in the Nara forest
w 7209102 He prays before he kills, and he can't be killed himself; 7209107 He can't die, and he lies in pieces under the Nara forest
t 7209102 Akatsuki; 7209107
j 7209102 Curse Technique: Death Controlling Possessed Blood
p 2 April | B | Spare ribs | Vegetarian food | Praying to Jashin
# Kakuzu | waterfall | | -; 7209102 * |
r Missing-nin, S-rank; 7209108 † Killed by Kakashi and Naruto; 7216101 † Raised by the enemy, and gone again
w 7209102 He hunts for the bounty, and he claims he fought the First Hokage; 7209108 He had five hearts, and they got every one
t 7209102 Akatsuki; 7209108
j Earth Grudge Fear, Earth Release: Earth Spear, Fire Release: Intelligent Hard Work, Wind Release: Pressure Damage, Lightning Release: False Darkness
s He has five hearts, and four of them were other people's; 7209106
p 15 August | A | Monkfish liver | Chestnut rice | Reading bounty lists
# Fū | waterfall | | - |
r Kunoichi of the Waterfall; 12 † Taken by Akatsuki; 7217102 † Raised by the enemy, and gone again
w A cheerful girl who wants a hundred friends
j Scale Powder Technique
s She holds the Seven-Tails
# Tobi | none | | -; 7210106 -; 7214106 * | ; 7214106 Madara Uchiha
r Unknown; 9 A new face in Akatsuki; 7214106 Leader of Akatsuki, at war with the world; 7217105 His mask is off
w 9 An idiot in an orange mask, and Deidara's partner; 7214106 He calls himself Madara Uchiha, and he has declared war on everybody; 7217105 He was Obito Uchiha all along
t 9 Akatsuki; 7217105
j Kamui, 7214106 Sharingan*, 7215106 Izanagi: Reality Distortion Kinjutsu!
s He is Obito Uchiha, and he leads Akatsuki
p | | Dango, or so he says | | Annoying Deidara
# Zetsu | none | | -; 10 - |
r Unknown; 10 Akatsuki's spy; 16 At war with the Alliance; 20
w 10 Half of him is white, half black, and he grows out of the ground; 16 There are a hundred thousand of him, and they can look like anyone
t 10 Akatsuki; 16
j Mayfly, Spore Technique
s The black half serves somebody far older than Akatsuki; 7219101
# Madara Uchiha | none | Uchiha | *; 6 *; 7217101 * | Ghost of the Uchiha
r † Died fighting the First Hokage, long ago; 6 † Died fighting the First Hokage, long ago; 7217101 † Raised by the enemy; 7218105 Alive again, and at war with the world; 7219101 † Dead at last
w He founded Konoha with the First Hokage and then fought him for it; 7217101 He dropped a mountain on an army, and then another
j 0 Sharingan*, 0 Fire Release: Great Fire Annihilation^, 7217101 Susanoo, 7217101 Tengai Shinsei, 7217101 Wood Release: Deep Forest Bloom, 7218109 Limbo: Border Jail!, 7218110 Infinite Tsukuyomi
s He lived for decades after that fight and chose his successor himself; 7217105
p 24 December | O | | | Falconry
# Tazuna | none | | - |
r Master builder in the Land of Waves
w He drinks too much, and he is building a bridge; 7101110 He built the Great Naruto Bridge
# Inari | none | | - |
r Tazuna's grandson
w He doesn't believe in heroes any more; 7101110 He saw a hero after all; 14 A carpenter now, and he came to help rebuild Konoha
# Tsunami | none | | - |
r Tazuna's daughter
w She keeps the house going, whoever turns up to be fed
# Gatō | none | | - |
r Head of Gatō Company; 7101110 † Killed by Zabuza
w One of the richest men alive, and his ships aren't what made him rich; 7101110 He had the Land of Waves by the throat, until Zabuza got to him
# Mifune | iron | | *; 6 - |
r General of the Land of Iron; 16 Commander of the Allied Fifth Division
w He leads the samurai, and they stay out of ninja business; 7214106 He leads the samurai, and he has taken a side
j Iai Beheading
# Chiriku | none | | *; 7209102 * | Guardian Ninja
r Head of the Fire Temple; 7209102 † Killed by Akatsuki
w He guarded the daimyō with Asuma, and then he took up prayer
j Welcoming Approach: Thousand-Armed Murder
# Gamabunta | none | | ^; 6 ^ | Chief Toad
r Chief of the toads; 6 Chief of the toads
w As big as a hill, with a pipe and a blade, and no patience for children
j Fire Release: Toad Oil Flame Bullet^, Water Release: Gunshot
# Katsuyu | none | | ^; 6 ^ |
r Tsunade's slug
w She can come apart into a thousand small slugs, and she is always polite; 7213110 She sat on every wounded person in Konoha at once
j Tongue Tooth Sticky Acid
# Manda | none | | ^; 6 ^ |
r Orochimaru's great snake; 6 Orochimaru's great snake; 7210106 † Used by Sasuke as a shield
w He wants a hundred sacrifices for coming, and he asks who called
# Enma | none | | ^; 6 ^ | Monkey King
r King of the monkeys; 6 King of the monkeys
w He turns into a staff for the Third Hokage and tells him off while he does it
j Adamantine Prison Wall
# Hagoromo Ōtsutsuki | none | Ōtsutsuki | *; 6 * | Sage of Six Paths
r † A legend; 6 † A legend
w They say he gave the world chakra and made the moon
j 0 Rinnegan
# Kaguya Ōtsutsuki | none | Ōtsutsuki | -; 7219101 * | Rabbit Goddess
r 7219101 The first to hold chakra, woken from a seal a thousand years old; 7219105 Sealed again
w 7219101 The Sage's mother, and she wants all chakra back
j 7219101 All-Killing Ash Bones, 7219101 Amenominaka, 7219101 Eighty Gods Vacuum Attack
# Sarada Uchiha | leaf | Uchiha | -; 20 ^ |
r 20 Academy student
w 20 Sasuke and Sakura's daughter, clever and full of questions
j 7220103 Sharingan, 7220104 Cherry Blossom Impact
# Chōchō Akimichi | leaf | Akimichi | -; 20 ^ |
r 20 Academy student
w 20 Chōji and Karui's daughter, never without a snack
j 20 Partial Multi-Size Technique^
# Boruto Uzumaki | leaf | Uzumaki | -; 20 ^ |
r 20 Academy student
w 20 The Hokage's son, who wants his father home more often
j 20 Shadow Clone Technique
# Mitsuki | leaf | | -; 20 - |
r 20
w 20 A pale boy who has just moved to Konoha
# Shin Uchiha | none | | - |
r 20 At large
w 20 He wears a Sharingan on his brow and more on his arm
j 20 Telekinesis
`;

/** Parents, "+" between them, then ">" their children. "@" is when people learn of it; without one, everybody who knows them does. */
export const FAMILY_TEXT = `
Minato Namikaze + Kushina Uzumaki > Naruto Uzumaki @7215103
Fugaku Uchiha + Mikoto Uchiha > Itachi Uchiha, Sasuke Uchiha
Hiruzen Sarutobi > Asuma Sarutobi
Sakumo Hatake > Kakashi Hatake
Hiashi Hyūga > Hinata Hyūga, Hanabi Hyūga
Hizashi Hyūga > Neji Hyūga
Shikaku Nara > Shikamaru Nara
Inoichi Yamanaka > Ino Yamanaka
Chōza Akimichi > Chōji Akimichi
Rasa > Temari, Kankurō, Gaara
Third Raikage > Fourth Raikage
Ōnoki > Kitsuchi
Kitsuchi > Kurotsuchi
Teuchi > Ayame
Tazuna > Tsunami
Tsunami > Inari
Kaguya Ōtsutsuki > Hagoromo Ōtsutsuki @7219101
Naruto Uzumaki + Hinata Hyūga > Boruto Uzumaki @20
Sasuke Uchiha + Sakura Haruno > Sarada Uchiha @20
Chōji Akimichi + Karui > Chōchō Akimichi @20
`;

/** Other ties: "A > B: what A is to B / what B is to A". */
export const TIES_TEXT = `
Hashirama Senju > Tobirama Senju: brother / brother
Hashirama Senju > Mito Uzumaki: husband / wife
Hashirama Senju > Tsunade: grandfather / granddaughter
Nawaki > Tsunade: brother / sister
Hiashi Hyūga > Hizashi Hyūga: twin brother / twin brother
Hiruzen Sarutobi > Konohamaru Sarutobi: grandfather / grandson
Hiruzen Sarutobi > Tsunade: teacher / student
Hiruzen Sarutobi > Jiraiya: teacher / student
Hiruzen Sarutobi > Orochimaru: teacher / student
Jiraiya > Minato Namikaze: teacher / student
Jiraiya > Naruto Uzumaki: teacher / student @7102109
Tsunade > Sakura Haruno: teacher / student @7
Tsunade > Shizune: teacher / student
Dan Katō > Shizune: uncle / niece
Minato Namikaze > Kakashi Hatake: teacher / student
Kakashi Hatake > Naruto Uzumaki: teacher / student @7101103
Kakashi Hatake > Sasuke Uchiha: teacher / student @7101103
Kakashi Hatake > Sakura Haruno: teacher / student @7101103
Iruka Umino > Naruto Uzumaki: teacher / student
Might Guy > Rock Lee: teacher / student
Asuma Sarutobi > Shikamaru Nara: teacher / student @7101103
Orochimaru > Sasuke Uchiha: teacher / student @7105110
Zabuza Momochi > Haku: master / companion @7101107
Chiyo > Ebizō: sister / brother
Chiyo > Sasori: grandmother / grandson @7207103
Yashamaru > Gaara: uncle / nephew
Fourth Raikage > Killer B: adoptive brother / adoptive brother
Killer B > Omoi: teacher / student
Killer B > Karui: teacher / student
Mū > Ōnoki: teacher / student
Gōzu > Meizu: brother / brother
Sakon > Ukon: twin brother / twin brother @7105107
Kiba Inuzuka > Akamaru: master / hound
Kakashi Hatake > Pakkun: master / hound
Jiraiya > Nagato: teacher / student @7213110
Jiraiya > Konan: teacher / student @7213110
Jiraiya > Yahiko: teacher / student @7213110
Shikamaru Nara > Temari: husband / wife @20
Sai > Ino Yamanaka: husband / wife @20
Shin > Sai: brother in all but blood / brother in all but blood
Asuma Sarutobi > Kurenai Yūhi: partner / partner @7209104
`;
