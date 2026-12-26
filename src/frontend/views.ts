/** Every painted picture. Those of towns are seen from above, 900 × 520; the rest from the ground, 900 × 400. */
import type { Atlas, Face, Look } from "../shared/atlas";
import { PLACES } from "../shared/places";
import bridgeUnfinished from "./art/bridge-unfinished.avif";
import tenchiBroken from "./art/tenchi-broken.avif";
import valleyBroken from "./art/valley-broken.avif";
import wavesHeld from "./art/waves-held.avif";
import hospitalRoof from "./art/hospital-roof.avif";
import naraPit from "./art/nara-pit.avif";
import fireTempleRuin from "./art/fire-temple-ruin.avif";
import ironRuin from "./art/iron-ruin.avif";
import samuraiBridge from "./art/samurai-bridge.avif";
import samuraiBridgeBroken from "./art/samurai-bridge-broken.avif";
import alliedHq from "./art/allied-hq.avif";
import alliedHqGone from "./art/allied-hq-gone.avif";
import godTree from "./art/god-tree.avif";
import godTreeBloom from "./art/god-tree-bloom.avif";
import asleepView from "./art/asleep.avif";
import tanzakuRuin from "./art/tanzaku-ruin.avif";
import kannabi from "./art/kannabi-bridge.avif";
import craterView from "./art/konoha-crater.avif";
import rebuildingView from "./art/konoha-rebuilding.avif";
import monument12 from "./art/monument-12.avif";
import monument123 from "./art/monument-123.avif";
import monumentT from "./art/monument-1234t.avif";
import monumentTK from "./art/monument-1234tk.avif";
import monumentTKN from "./art/monument-1234tkn.avif";
import monumentJ from "./art/monument-1234j.avif";
import monumentJK from "./art/monument-1234jk.avif";
import monumentJKN from "./art/monument-1234jkn.avif";
import monumentK from "./art/monument-1234k.avif";
import monumentKN from "./art/monument-1234kn.avif";
import otogakure from "./art/otogakure.avif";
import kusagakure from "./art/kusagakure.avif";
import takigakure from "./art/takigakure.avif";
import yugakure from "./art/yugakure.avif";
import shimogakure from "./art/shimogakure.avif";
import hoshigakure from "./art/hoshigakure.avif";
import tanigakure from "./art/tanigakure.avif";
import tsukigakure from "./art/tsukigakure.avif";
import jomae from "./art/jomae.avif";
import ishigakure from "./art/ishigakure.avif";
import uzushiogakure from "./art/uzushiogakure.avif";
import takumi from "./art/takumi.avif";
import ceramic from "./art/ceramic.avif";
import bamboo from "./art/bamboo.avif";
import nadeshiko from "./art/nadeshiko.avif";
import roran from "./art/roran.avif";
import degarashi from "./art/degarashi.avif";
import otafuku from "./art/otafuku.avif";
import fireCapital from "./art/fire-capital.avif";
import kisaragi from "./art/kisaragi.avif";
import ame from "./art/ame.avif";
import valley from "./art/valley.avif";
import bridge from "./art/bridge.avif";
import death from "./art/death.avif";
import iron from "./art/iron.avif";
import tanzaku from "./art/tanzaku.avif";
import waves from "./art/waves.avif";
import hokageTower from "./art/hokage-tower.avif";
import academy from "./art/academy.avif";
import hospital from "./art/hospital.avif";
import ichiraku from "./art/ichiraku.avif";
import eastGate from "./art/east-gate.avif";
import southGate from "./art/south-gate.avif";
import westGate from "./art/west-gate.avif";
import hyuga from "./art/hyuga.avif";
import uchiha from "./art/uchiha.avif";
import inuzuka from "./art/inuzuka.avif";
import akimichi from "./art/akimichi.avif";
import nara from "./art/nara.avif";
import yamanaka from "./art/yamanaka.avif";
import aburame from "./art/aburame.avif";
import monument from "./art/monument.avif";
import hotSprings from "./art/hot-springs.avif";
import stadium from "./art/stadium.avif";
import market from "./art/market.avif";
import flowerShop from "./art/flower-shop.avif";
import library from "./art/library.avif";
import archive from "./art/archive.avif";
import zoo from "./art/zoo.avif";
import firePlaza from "./art/fire-plaza.avif";
import research from "./art/research.avif";
import standby from "./art/standby.avif";
import dango from "./art/dango.avif";
import cemetery from "./art/cemetery.avif";
import intelligence from "./art/intelligence.avif";
import police from "./art/police.avif";
import weaponry from "./art/weaponry.avif";
import supplies from "./art/supplies.avif";
import naka from "./art/naka.avif";
import lakePark from "./art/lake-park.avif";
import riverPark from "./art/river-park.avif";
import ground3 from "./art/ground-3.avif";
import ground7 from "./art/ground-7.avif";
import naraForest from "./art/nara-forest.avif";
import kazekage from "./art/kazekage.avif";
import sunaHospital from "./art/suna-hospital.avif";
import greenhouse from "./art/greenhouse.avif";
import aviary from "./art/aviary.avif";
import eyeOfTheSand from "./art/eye-of-the-sand.avif";
import mizukage from "./art/mizukage.avif";
import kiriAcademy from "./art/kiri-academy.avif";
import memorialPark from "./art/memorial-park.avif";
import sealingChamber from "./art/sealing-chamber.avif";
import canalDocks from "./art/canal-docks.avif";
import tsuchikage from "./art/tsuchikage.avif";
import stoneMonument from "./art/stone-monument.avif";
import raikage from "./art/raikage.avif";
import kumoTraining from "./art/kumo-training.avif";
import tenchiBridge from "./art/tenchi-bridge.avif";
import hozukiCastle from "./art/hozuki-castle.avif";
import cemeteryOfTheMountains from "./art/cemetery-of-the-mountains.avif";
import todorokiShrine from "./art/todoroki-shrine.avif";
import modorokiShrine from "./art/modoroki-shrine.avif";
import nagiIsland from "./art/nagi-island.avif";
import ouzaIsland from "./art/ouza-island.avif";
import jiroIsland from "./art/jiro-island.avif";
import landOfFire from "./art/land-of-fire.avif";
import landOfWind from "./art/land-of-wind.avif";
import landOfEarth from "./art/land-of-earth.avif";
import landOfLightning from "./art/land-of-lightning.avif";
import landOfWater from "./art/land-of-water.avif";
import landOfSnow from "./art/land-of-snow.avif";
import landOfSound from "./art/land-of-sound.avif";
import landOfHotWater from "./art/land-of-hot-water.avif";
import landOfFrost from "./art/land-of-frost.avif";
import landOfWaterfalls from "./art/land-of-waterfalls.avif";
import landOfGrass from "./art/land-of-grass.avif";
import landOfRain from "./art/land-of-rain.avif";
import landOfRivers from "./art/land-of-rivers.avif";
import landOfTea from "./art/land-of-tea.avif";
import landOfBirds from "./art/land-of-birds.avif";
import landOfBears from "./art/land-of-bears.avif";
import landOfMountainStreams from "./art/land-of-mountain-streams.avif";
import landOfSilence from "./art/land-of-silence.avif";
import landOfHaze from "./art/land-of-haze.avif";
import landOfValleys from "./art/land-of-valleys.avif";
import landOfVegetables from "./art/land-of-vegetables.avif";
import landOfFlowers from "./art/land-of-flowers.avif";
import landOfStone from "./art/land-of-stone.avif";
import landOfBeanJam from "./art/land-of-bean-jam.avif";
import landOfNeck from "./art/land-of-neck.avif";
import landOfHoney from "./art/land-of-honey.avif";
import landOfNoodles from "./art/land-of-noodles.avif";
import landOfMountains from "./art/land-of-mountains.avif";
import landOfBamboo from "./art/land-of-bamboo.avif";
import landOfFangs from "./art/land-of-fangs.avif";
import landOfTheSky from "./art/land-of-the-sky.avif";
import landOfForests from "./art/land-of-forests.avif";
import landOfSwamps from "./art/land-of-swamps.avif";
import landOfDemons from "./art/land-of-demons.avif";
import landOfWoods from "./art/land-of-woods.avif";
import landOfKeys from "./art/land-of-keys.avif";
import landOfTheSea from "./art/land-of-the-sea.avif";
import landOfTheMoon from "./art/land-of-the-moon.avif";

export const TOWNS: Record<string, string> = {
  Otogakure: otogakure,
  Kusagakure: kusagakure,
  Takigakure: takigakure,
  Yugakure: yugakure,
  Shimogakure: shimogakure,
  Hoshigakure: hoshigakure,
  Tanigakure: tanigakure,
  Tsukigakure: tsukigakure,
  "Jōmae Village": jomae,
  Ishigakure: ishigakure,
  Uzushiogakure: uzushiogakure,
  "Takumi Village": takumi,
  "Ceramic Village": ceramic,
  "Bamboo Village": bamboo,
  "Nadeshiko Village": nadeshiko,
  "Rōran": roran,
  "Degarashi Port": degarashi,
  "Otafuku Gai": otafuku,
  "Fire Capital": fireCapital,
  "Kisaragi Village": kisaragi,
};
const SCENES: Record<string, string> = {
  Amegakure: ame,
  "Valley of the End": valley,
  "Great Naruto Bridge": bridge,
  "Forest of Death": death,
  "Land of Iron": iron,
  "Tanzaku Quarters": tanzaku,
  "Land of Waves": waves,
  "Hokage Tower": hokageTower,
  "Konoha Ninja Academy": academy,
  "Konoha Hospital": hospital,
  "Ichiraku Ramen": ichiraku,
  "East Gate": eastGate,
  "South Gate": southGate,
  "West Gate": westGate,
  "Hyūga Compound": hyuga,
  "Uchiha Compound": uchiha,
  "Inuzuka Compound": inuzuka,
  "Akimichi Compound": akimichi,
  "Nara Compound": nara,
  "Yamanaka Compound": yamanaka,
  "Aburame Compound": aburame,
  "Hokage Monument": monument,
  "Konoha Hot Springs": hotSprings,
  "Chūnin Exam Stadium": stadium,
  "Market Square II": market,
  "Yamanaka Flowers": flowerShop,
  "Konoha Library": library,
  "Konoha Archive Library": archive,
  "Kaguraoka Zoo": zoo,
  "Fire Plaza": firePlaza,
  "Research Facility": research,
  "Jōnin Standby Station": standby,
  "Dango Shop": dango,
  "Konoha Cemetery": cemetery,
  "Intelligence Division": intelligence,
  "Police Headquarters": police,
  "Higurashi Weaponry": weaponry,
  "Konoha Travel Supplies": supplies,
  "Naka River": naka,
  "Southwest Lake Park": lakePark,
  "Eastern River Park": riverPark,
  "Training Ground 3": ground3,
  "Training Ground 7": ground7,
  "Nara Clan Forest": naraForest,
  "Kazekage's Office": kazekage,
  "Suna Hospital": sunaHospital,
  "Suna Greenhouse": greenhouse,
  "Suna Aviary": aviary,
  "Eye of the Sand": eyeOfTheSand,
  "Mizukage's Office": mizukage,
  "Kirigakure Academy": kiriAcademy,
  "Memorial Park": memorialPark,
  "Kirigakure Sealing Chamber": sealingChamber,
  "Canal Docks": canalDocks,
  "Tsuchikage's Office": tsuchikage,
  "Stone Monument": stoneMonument,
  "Raikage's Office": raikage,
  "Kumogakure Training Grounds": kumoTraining,
  "Tenchi Bridge": tenchiBridge,
  "Samurai Bridge": samuraiBridge,
  "Allied Shinobi HQ": alliedHq,
  "God Tree": godTree,
  "Kannabi Bridge": kannabi,
  "Hōzuki Castle": hozukiCastle,
  "Cemetery of the Mountains": cemeteryOfTheMountains,
  "Todoroki Great Shrine": todorokiShrine,
  "Modoroki Shrine": modorokiShrine,
  "Nagi Island": nagiIsland,
  "Ouza Island": ouzaIsland,
  "Jiro Island": jiroIsland,
  "Land of Fire": landOfFire,
  "Land of Wind": landOfWind,
  "Land of Earth": landOfEarth,
  "Land of Lightning": landOfLightning,
  "Land of Water": landOfWater,
  "Land of Snow": landOfSnow,
  "Land of Sound": landOfSound,
  "Land of Hot Water": landOfHotWater,
  "Land of Frost": landOfFrost,
  "Land of Waterfalls": landOfWaterfalls,
  "Land of Grass": landOfGrass,
  "Land of Rain": landOfRain,
  "Land of Rivers": landOfRivers,
  "Land of Tea": landOfTea,
  "Land of Birds": landOfBirds,
  "Land of Bears": landOfBears,
  "Land of Mountain Streams": landOfMountainStreams,
  "Land of Silence": landOfSilence,
  "Land of Haze": landOfHaze,
  "Land of Valleys": landOfValleys,
  "Land of Vegetables": landOfVegetables,
  "Land of Flowers": landOfFlowers,
  "Land of Stone": landOfStone,
  "Land of Bean Jam": landOfBeanJam,
  "Land of Neck": landOfNeck,
  "Land of Honey": landOfHoney,
  "Land of Noodles": landOfNoodles,
  "Land of Mountains": landOfMountains,
  "Land of Bamboo": landOfBamboo,
  "Land of Fangs": landOfFangs,
  "Land of the Sky": landOfTheSky,
  "Land of Forests": landOfForests,
  "Land of Swamps": landOfSwamps,
  "Land of Demons": landOfDemons,
  "Land of Woods": landOfWoods,
  "Land of Keys": landOfKeys,
  "Land of the Sea": landOfTheSea,
  "Land of the Moon": landOfTheMoon,
};
export const VIEW: Record<string, string> = { ...TOWNS, ...SCENES };

/** Pictures of places as the story, or another age, has them. */
const CHANGED: Record<string, Partial<Record<Look, string>>> = {
  "Great Naruto Bridge": { building: bridgeUnfinished },
  "Tenchi Bridge": { ruin: tenchiBroken },
  "Valley of the End": { ruin: valleyBroken },
  "Tanzaku Quarters": { hurt: tanzakuRuin },
  "Land of Waves": { held: wavesHeld },
  "Konoha Hospital": { hurt: hospitalRoof },
  "Nara Clan Forest": { hurt: naraPit },
  "Fire Temple": { ruin: fireTempleRuin },
  "Land of Iron": { hurt: ironRuin },
  "Samurai Bridge": { ruin: samuraiBridgeBroken },
  "Allied Shinobi HQ": { ruin: alliedHqGone },
  "God Tree": { asleep: godTreeBloom },
};
const LETTER: Record<Face, string> = { first: "1", second: "2", third: "3", fourth: "4", tsunade: "t", jiraiya: "j", kakashi: "k", naruto: "n" };
const CARVED: Record<string, string> = { 12: monument12, 123: monument123, "1234t": monumentT, "1234tk": monumentTK, "1234tkn": monumentTKN, "1234j": monumentJ, "1234jk": monumentJK, "1234jkn": monumentJKN, "1234k": monumentK, "1234kn": monumentKN };
const IN_KONOHA = new Set(PLACES.konoha.map((p) => p.name));
/** The picture of a place by now. `before` marks one that shows something no longer standing. */
export function viewNow(name: string, a?: Atlas): { art: string; before: boolean } | undefined {
  const usual = VIEW[name], look = a?.places[name]?.look, leaf = a?.places.Konohagakure?.look;
  if (name === "Hokage Monument" && a) return { art: leaf === "ruin" ? craterView : leaf === "rebuilding" ? rebuildingView : CARVED[a.faces.map((f) => LETTER[f]).join("")] ?? monument, before: false };
  const own = look && (CHANGED[name]?.[look] ?? (look === "asleep" ? asleepView : undefined));
  if (own) return { art: own, before: false };
  if (!usual) return undefined;
  if (look !== "ruin" && look !== "rebuilding") return { art: usual, before: false };
  if (IN_KONOHA.has(name) && leaf === "ruin") return { art: craterView, before: false };
  if (IN_KONOHA.has(name) && leaf === "rebuilding" && look === "rebuilding") return { art: rebuildingView, before: false };
  return { art: usual, before: true };
}
