/**
 * The Bingo Books: who is in them, and since when. Each entry opens with
 * "# Name | village they come from | fame", the fame only for people without a
 * page in the databook, or whose case is kept quieter than they are ("-"), and
 * goes on with one line per letter:
 *
 *   i  whose books they are in: villages, "*" for all, "market" for a price
 *      nobody but the black market would put on them
 *   c  class            p  price in ryō          b  who wants them
 *   f  what for         o  what the book advises
 *   m  seen with        e  why they are crossed out, unless they are dead
 *   k  who else knows of the entry: a village, or "there" for whoever was
 *      part of the event it starts with
 *   n  where it comes from, if not the manga or the card
 *
 * Parts are dated as in people-info.ts. Deaths are taken from there. A price
 * is here only if a source names one: Chiriku's and Asuma's are in the manga
 * (chapters 314 and 320), Utakata's in the anime, and
 * Gosunkugi's in the card's World book, which says it isn't from the manga.
 */
export const BINGO_TEXT = `
# Itachi Uchiha | leaf
i *
c S
b Konohagakure
f Killed the whole Uchiha clan in one night, and left one brother alive; 7104101 Killed the whole Uchiha clan in one night. He is back in the open, and he wears the cloak of Akatsuki
o Kill on sight. One against one, run
m 7104101 Kisame Hoshigaki
# Kisame Hoshigaki | mist
i *
c S
b The Land of Water
f Assassinations, and plots to overthrow his own country
m 7104101 Itachi Uchiha
# Orochimaru | leaf
i *
c S
b Konohagakure; 7103108 Konohagakure and Sunagakure
f Experiments on living people, in the village that raised him. Some say he is dead; 7102103 Experiments on living people, in the village that raised him. He isn't dead; 7103108 Killed the Third Hokage and the Fourth Kazekage
m 7103108 Kabuto Yakushi
e 20 Under Konohagakure's watch
# Sasuke Uchiha | leaf | -; 7214101 *
i 7105110 leaf; 7214104 *
c 7214104 S
b 7105110 Konohagakure; 7214101 Konohagakure and Kumogakure; 7214106 All five great villages
f 7105110 Left the village to join Orochimaru; 7210101 Left the village to join Orochimaru, and then killed him; 7214101 Attacked Killer B of Kumogakure, in Akatsuki's service; 7214104 Attacked the Five Kage at their summit; 7214109 Attacked the Five Kage at their summit, and killed Danzō Shimura
o 7105110 Bring him back alive; 7214101 Dispose of him
m 7214104 Suigetsu Hōzuki, Karin and Jūgo; 7214109
e 20 Pardoned after the war
# Kabuto Yakushi | leaf
i 7103108 leaf; 7216110 *
c 7216110 S
b 7103108 Konohagakure; 7216110 The Allied Shinobi Forces
f 7103108 Spied on Konohagakure for Orochimaru; 7216110 Raised the dead to fight the Alliance
o 7103108 Bring him in; 7216110
m 7103108 Orochimaru; 7210101
e 7217103 Caught in Itachi Uchiha's Izanami; 20 Pardoned. He runs an orphanage
# Mizuki | leaf
i 7101101 leaf
b Konohagakure
f 7101101 Tricked an Academy student into stealing the Scroll of Seals
e 7101101 Caught the same night, and in prison
# Aoi Rokushō | leaf | ^
i leaf
b Konohagakure
f Stole the Sword of the Thunder God, and went over to Amegakure
e 7 Beaten in the Land of Tea
n Anime only
# Zabuza Momochi | mist
i *
c S
b Kirigakure
f A failed coup, and an attempt on the Mizukage's life
m Gōzu and Meizu; 7101106
# Gōzu | mist
i mist, leaf
b Kirigakure
f Deserted with Zabuza Momochi, and kills for hire
m Meizu
e 7101105 Caught on the road to the Land of Waves
# Meizu | mist
i mist, leaf
b Kirigakure
f Deserted with Zabuza Momochi, and kills for hire
m Gōzu
e 7101105 Caught on the road to the Land of Waves
# Raiga Kurosuki | mist | ^
i mist
c S
b Kirigakure
f Deserted, and took the lightning blades of the Seven Swordsmen with him
e 7 Died in the Land of Rivers
n Anime only
# Utakata | mist
i mist
p 50,000,000
b Kirigakure
f Deserted, and is said to have killed his master
n The price is from the anime
# Suigetsu Hōzuki | mist
i 7214104 *; 20
b 7214104 Kumogakure; 7214106 All five great villages
f 7214104 Attacked the Five Kage at their summit, with Sasuke Uchiha
m 7214104 Sasuke Uchiha, Karin and Jūgo; 7214109
# Karin | grass
i 7214104 *; 20
b 7214104 Kumogakure; 7214106 All five great villages
f 7214104 Attacked the Five Kage at their summit, with Sasuke Uchiha
m 7214104 Sasuke Uchiha, Suigetsu Hōzuki and Jūgo; 7214109
e 7214109 Konohagakure's prisoner
# Jūgo | none
i 7214104 *; 20
b 7214104 Kumogakure; 7214106 All five great villages
f 7214104 Attacked the Five Kage at their summit, with Sasuke Uchiha
m 7214104 Sasuke Uchiha, Suigetsu Hōzuki and Karin; 7214109
# Sasori | sand
i *
c S
b Sunagakure
f Deserted the Puppet Brigade some twenty years ago; 7207103 Took part in the attack on the Fifth Kazekage; 7207107 Murdered the Third Kazekage and made a puppet of him
o 7207104 His blades are poisoned. Don't let one touch you
m 7207102 Deidara
# Deidara | stone
i stone; 7207102 *
c S
b Iwagakure; 7207102 Iwagakure and Sunagakure
f Stole a forbidden technique, and makes bombs for rebels in other countries; 7207102 Carried off the Fifth Kazekage. Before that, he made bombs for rebels
o 7207109 His clay explodes. Stay out from under it
m 7207102 Sasori; 7207108
# Kakuzu | waterfall
i waterfall; 7209102 *
c S
b Takigakure; 7209102 Takigakure and Konohagakure
f Killed the elders of his village and stole its forbidden technique; 7209102 Attacked the Fire Temple for the price on its abbot
o 7209106 One death isn't enough. He has five hearts
m 7209102 Hidan
# Hidan | hotwater
i hotwater; 7209102 *
c S
b Yugakure; 7209102 Yugakure and Konohagakure
f Slaughtered his neighbours when the village gave up war; 7209102 Attacked the Fire Temple and killed its monks; 7209104 Killed Asuma Sarutobi
o 7209104 Don't let him taste your blood
m 7209102 Kakuzu
e 7209107 Buried alive in the Nara forest
# Pain | rain
i 7211108 leaf; 7213103 *
c S
b 7211108 Konohagakure
f 7211108 Leads Akatsuki, and killed Jiraiya; 7213103 Flattened Konohagakure
o 7212108 The real one isn't among the six
e 7213110 All six of his bodies are broken
# Tobi | none
i 7214106 *
c S
b 7214106 All five great villages
f 7214106 Declared war on the whole world, in the name of Madara Uchiha
e 7219103 Gave his life in the last battle
# Zetsu | none | *
i 7214106 *; 20
c S
b 7214106 All five great villages
f 7214106 Spies for Akatsuki, and grows out of the ground; 16 Fights the Alliance with an army of copies of himself
# Kakashi Hatake | leaf
i mist; 15
b Kirigakure
f Copied more than a thousand techniques
k 7101106 there
# Minato Namikaze | leaf
i 6 stone
b 6 Iwagakure
f 6 Cuts down whole units on his own
o 6 Flee on sight, even if it costs you the mission
k 6 leaf
# Asuma Sarutobi | leaf
i market
p 35,000,000
f One of the Twelve Guardian Ninja, who protected the Fire daimyō
# Chiriku | none
i market
p 30,000,000
f One of the Twelve Guardian Ninja, who protected the Fire daimyō
# Gosunkugi | none | *
i *; 7
p 3,000,000
f Theft
n Not in the manga
`;
