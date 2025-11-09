import React, { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;


// Mapping from summoner spell ID to DDragon spell name
const summonerSpellIdToName: { [key: number]: string } = {
  21: "SummonerBarrier",
  1: "SummonerBoost",
  14: "SummonerDot",
  3: "SummonerExhaust",
  4: "SummonerFlash",
  6: "SummonerHaste",
  7: "SummonerHeal",
  13: "SummonerMana",
  30: "SummonerPoroRecall",
  31: "SummonerPoroThrow",
  11: "SummonerSmite",
  39: "SummonerSnowURFSnowball_Mark",
  32: "SummonerSnowball",
  12: "SummonerTeleport",
  54: "Summoner_UltBookPlaceholder",
  55: "Summoner_UltBookSmitePlaceholder",
  36: "Summoner_smite_itemreplace",
  25: "SummonerTeleport",
  2202: "SummonerCherryFlash",
  2201: "SummonerCherryHold",
  2203: "SummonerCherryDash",
  2204: "SummonerCherryJump",
  2205: "SummonerCherryHop",
  2206: "SummonerCherryLeap",
  2207: "SummonerCherryBound",
  2208: "SummonerCherryVault",
  2209: "SummonerCherrySprint",
  2210: "SummonerCherryCharge",
  2211: "SummonerCherryRush",
  2212: "SummonerCherrySurge",
  2213: "SummonerCherryBurst",
  2214: "SummonerCherryBlaze",
  2215: "SummonerCherryFury",
  2216: "SummonerCherryRage",
  2217: "SummonerCherryFrenzy",
  2218: "SummonerCherryRampage",
  2219: "SummonerCherryOnslaught",
  2220: "SummonerCherryAssault",
  2221: "SummonerCherryStrike",
  2222: "SummonerCherryBlitz",
  2223: "SummonerCherryStorm",
  2224: "SummonerCherryTempest",
  2225: "SummonerCherryCyclone",
  2226: "SummonerCherryGale",
  2227: "SummonerCherryZephyr",
  2228: "SummonerCherryBreeze",
  2229: "SummonerCherryWind",
  2230: "SummonerCherryGust",
  2231: "SummonerCherrySquall",
  2232: "SummonerCherryWhirlwind",
  2233: "SummonerCherryTyphoon",
  2234: "SummonerCherryHurricane",
  2235: "SummonerCherryTornado",
  2236: "SummonerCherryTwister",
  2237: "SummonerCherryVortex",
  2238: "SummonerCherryMaelstrom",
  2239: "SummonerCherryCyclone",
  2240: "SummonerCherryTempest",
  2241: "SummonerCherryStorm",
  2242: "SummonerCherryBlitz",
  2243: "SummonerCherryStrike",
  2244: "SummonerCherryAssault",
  2245: "SummonerCherryOnslaught",
  2246: "SummonerCherryRampage",
  2247: "SummonerCherryFrenzy",
  2248: "SummonerCherryRage",
  2249: "SummonerCherryFury",
  2250: "SummonerCherryBlaze",
  2251: "SummonerCherryBurst",
  2252: "SummonerCherrySurge",
  2253: "SummonerCherryRush",
  2254: "SummonerCherryCharge",
  2255: "SummonerCherrySprint",
  2256: "SummonerCherryVault",
  2257: "SummonerCherryBound",
  2258: "SummonerCherryLeap",
  2259: "SummonerCherryHop",
  2260: "SummonerCherryJump",
  2261: "SummonerCherryDash",
  2262: "SummonerCherryHold",
  2263: "SummonerCherryFlash"
};

interface MatchTimelineProps {
  matchId: string;
  region: string;
  riotId?: string; // Add riotId to identify the player
  puuid?: string;  // Add puuid as alternative identifier
}

interface Participant {
  puuid?: string;
  summonerName?: string;
  riotIdGameName?: string;
  championName?: string;
  kills?: number;
  deaths?: number;
  assists?: number;
  win?: boolean;
  item0?: number;
  item1?: number;
  item2?: number;
  item3?: number;
  item4?: number;
  item5?: number;
  item6?: number;
  totalMinionsKilled?: number;
  neutralMinionsKilled?: number;
  champLevel?: number;
  teamPosition?: string;
  goldEarned?: number;
  totalDamageDealtToChampions?: number;
  visionScore?: number;
  firstBloodKill?: boolean;
  participantId?: number;
}

interface MatchData {
  matchId: string;
  duration: string;
  result: string;
  champion: string;
  kills: number;
  deaths: number;
  assists: number;
  items?: number[]; // Store item IDs instead of names
  gameMode?: string;
  cs?: number; // Creep Score
  level?: number; // Champion Level
  teamPosition?: string; // Role
  goldEarned?: number; // Total gold earned
  damageDealt?: number; // Total damage to champions
  visionScore?: number; // Vision score
  firstBloodKill?: boolean; // Did player get first blood
  timelineEvents?: TimelineEvent[]; // Timeline events for this player
  timeline?: TimelineData; // Full timeline data
}

// Types for timeline frames/events to avoid `any`
interface TimelineEvent {
  participantId?: number;
  killerId?: number;
  victimId?: number;
  timestamp?: number;
  type?: string;
  itemId?: number;
  skillSlot?: number;
  levelUpType?: string;
  realTimestamp?: number;
  gameId?: number;
  winningTeam?: number;
  level?: number;
  afterId?: number;
  beforeId?: number;
  goldGain?: number;
  creatorId?: number;
  wardType?: string;
  position?: {
    x: number;
    y: number;
  };
  [key: string]: unknown;
}

interface ParticipantFrame {
  participantId: number;
  championStats: {
    [key: string]: number;
  };
  currentGold: number;
  goldPerSecond: number;
  level: number;
  minionsKilled: number;
  jungleMinionsKilled: number;
  totalGold: number;
  xp: number;
  position: {
    x: number;
    y: number;
  };
  damageStats: {
    totalDamageDoneToChampions: number;
    totalDamageTaken: number;
    [key: string]: number;
  };
  timeEnemySpentControlled: number;
}

interface TimelineFrame {
  events?: TimelineEvent[];
  participantFrames?: { [key: string]: ParticipantFrame };
  timestamp: number;
}

interface TimelineData {
  info?: {
    frameInterval: number;
    frames: TimelineFrame[];
    gameId: number;
    participants: Array<{
      participantId: number;
      puuid: string;
    }>;
  };
  frames?: TimelineFrame[]; // fallback for different API structure
}

export default function MatchTimeline({ matchId, region, riotId, puuid }: MatchTimelineProps) {
  const [matchData, setMatchData] = useState<MatchData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Function to get queue type from queue ID
  const getQueueType = (queueId: number): string => {
    const queueMap: { [key: number]: string } = {
      420: "Ranked Solo/Duo",
      440: "Ranked Flex 5v5",
      400: "Normal Draft Pick",
      430: "Normal Blind Pick",
      450: "ARAM",
      900: "Ultra Rapid Fire"
    };
    return queueMap[queueId] || `Queue ${queueId}`;
  };

  // Function to get item name from item ID (simplified)
  const getItemName = (itemId: number): string => {
    // DDragon 15.21.1 item map (partial, add more as needed)
    const itemMap: { [key: number]: string } = {
      1001: "Boots of Speed",
      1004: "Faerie Charm",
      1006: "Rejuvenation Bead",
      1011: "Giant's Belt",
      1018: "Cloak of Agility",
      1026: "Blasting Wand",
      1027: "Sapphire Crystal",
      1028: "Ruby Crystal",
      1029: "Cloth Armor",
      1031: "Chain Vest",
      1033: "Null-Magic Mantle",
      1036: "Long Sword",
      1037: "Pickaxe",
      1038: "B.F. Sword",
      1042: "Dagger",
      1043: "Recurve Bow",
      1052: "Amplifying Tome",
      1053: "Vampiric Scepter",
      1054: "Doran's Shield",
      1055: "Doran's Blade",
      1056: "Doran's Ring",
      2003: "Health Potion",
      2010: "Total Biscuit of Everlasting Will",
      2015: "Kircheis Shard",
      2031: "Refillable Potion",
      2033: "Corrupting Potion",
      2055: "Control Ward",
      2138: "Elixir of Iron",
      2139: "Elixir of Sorcery",
      2140: "Elixir of Wrath",
      2403: "Minion Dematerializer",
      2419: "Commencing Stopwatch",
      2420: "Stopwatch",
      2421: "Broken Stopwatch",
      2422: "Slightly Magical Footwear",
      2423: "Perfectly Timed Stopwatch",
      3001: "Evenshroud",
      3003: "Archangel's Staff",
      3004: "Manamune",
      3006: "Berserker's Greaves",
      3009: "Boots of Swiftness",
      3011: "Chemtech Putrifier",
      3020: "Sorcerer's Shoes",
      3026: "Guardian Angel",
      3031: "Infinity Edge",
      3033: "Mortal Reminder",
      3035: "Last Whisper",
      3036: "Lord Dominik's Regards",
      3040: "Seraph's Embrace",
      3041: "Mejai's Soulstealer",
      3042: "Muramana",
      3044: "Phage",
      3046: "Phantom Dancer",
      3047: "Plated Steelcaps",
      3050: "Zeke's Convergence",
      3051: "Hearthbound Axe",
      3053: "Sterak's Gage",
      3057: "Sheen",
      3065: "Spirit Visage",
      3066: "Winged Moonplate",
      3067: "Kindlegem",
      3070: "Tear of the Goddess",
      3071: "Black Cleaver",
      3072: "The Bloodthirster",
      3074: "Ravenous Hydra",
      3075: "Thornmail",
      3077: "Tiamat",
      3078: "Trinity Force",
      3082: "Warden's Mail",
      3083: "Warmog's Armor",
      3084: "Heartsteel",
      3085: "Runaan's Hurricane",
      3086: "Zeal",
      3087: "Statikk Shiv",
      3089: "Rabadon's Deathcap",
      3091: "Wit's End",
      3094: "Rapid Firecannon",
      3095: "Stormrazor",
      3100: "Lich Bane",
      3102: "Banshee's Veil",
      3105: "Aegis of the Legion",
      3107: "Redemption",
      3108: "Fiendish Codex",
      3110: "Frozen Heart",
      3111: "Mercury's Treads",
      3112: "Guardian's Orb",
      3113: "Aether Wisp",
      3114: "Forbidden Idol",
      3115: "Nashor's Tooth",
      3116: "Rylai's Crystal Scepter",
      3117: "Mobility Boots",
      3123: "Executioner's Calling",
      3124: "Guinsoo's Rageblade",
      3133: "Caulfield's Warhammer",
      3134: "Serrated Dirk",
      3135: "Void Staff",
      3139: "Mercurial Scimitar",
      3140: "Quicksilver Sash",
      3142: "Youmuu's Ghostblade",
      3143: "Randuin's Omen",
      3145: "Hextech Alternator",
      3146: "Hextech Gunblade",
      3153: "Blade of the Ruined King",
      3155: "Hexdrinker",
      3156: "Maw of Malmortius",
      3157: "Zhonya's Hourglass",
      3158: "Ionian Boots of Lucidity",
      3161: "Spear of Shojin",
      3165: "Morellonomicon",
      3177: "Guardian's Blade",
      3179: "Umbral Glaive",
      3181: "Sanguine Blade",
      3184: "Guardian's Hammer",
      3190: "Locket of the Iron Solari",
      3191: "Seeker's Armguard",
      3193: "Gargoyle Stoneplate",
      3211: "Spectre's Cowl",
      3222: "Mikael's Blessing",
      3285: "Luden's Tempest",
      3330: "Scarecrow Effigy",
      3340: "Warding Totem",
      3363: "Farsight Alteration",
      3364: "Oracle Lens",
      3400: "Your Cut",
      3504: "Ardent Censer",
      3508: "Essence Reaver",
      3513: "Eye of the Herald",
      3599: "The Black Spear",
      3600: "The Dark Passage",
      3742: "Dead Man's Plate",
      3748: "Titanic Hydra",
      3801: "Crystalline Bracer",
      3802: "Lost Chapter",
      3814: "Edge of Night",
      3850: "Spellthief's Edge",
      3851: "Frostfang",
      3853: "Shard of True Ice",
      3854: "Steel Shoulderguards",
      3855: "Runesteel Spaulders",
      3857: "Pauldrons of Whiterock",
      3858: "Relic Shield",
      3859: "Targon's Buckler",
      3860: "Bulwark of the Mountain",
      3862: "Spectral Sickle",
      3863: "Harrowing Crescent",
      3864: "Black Mist Scythe",
      3901: "Fire at Will",
      3902: "Death's Daughter",
      3903: "Raise Morale",
      3916: "Oblivion Orb",
      4005: "Imperial Mandate",
      4401: "Force of Nature",
      4628: "Horizon Focus",
      4630: "Blasting Wand",
      4632: "Verdant Barrier",
      4633: "Riftmaker",
      4635: "Leeching Leer",
      4636: "Night Harvester",
      4637: "Demonic Embrace",
      4638: "Watchful Wardstone",
      4642: "Bandleglass Mirror",
      4643: "Vigilant Wardstone",
      4644: "Crown of the Shattered Queen",
      4645: "Shadowflame",
      4646: "Hextech Rocketbelt",
      4647: "Shard of True Ice",
      4648: "Bami's Cinder",
      4649: "Turbo Chemtank",
      4650: "Imperial Mandate",
      4652: "Cosmic Drive",
      4653: "Liandry's Anguish",
      4654: "Everfrost",
      4655: "Luden's Echo",
      4656: "Night Harvester",
      4657: "Demonic Embrace",
      6029: "Ironspike Whip",
      6035: "Silvermere Dawn",
      6333: "Death's Dance",
      6609: "Chempunk Chainsword",
      6616: "Staff of Flowing Water",
      6617: "Moonstone Renewer",
      6620: "Crown of the Shattered Queen",
      6630: "Goredrinker",
      6631: "Stridebreaker",
      6632: "Divine Sunderer",
      6653: "Liandry's Anguish",
      6655: "Luden's Tempest",
      6656: "Everfrost",
      6662: "Frostfire Gauntlet",
      6664: "Turbo Chemtank",
      6665: "Jak'Sho, The Protean",
      6667: "Radiant Virtue",
      6670: "Noonquiver",
      6671: "Galeforce",
      6672: "Kraken Slayer",
      6673: "Immortal Shieldbow",
      6675: "Navori Quickblades",
      6691: "Duskblade of Draktharr",
      6692: "Eclipse",
      6693: "Prowler's Claw",
      6694: "Serylda's Grudge",
      6695: "Serpent's Fang",
      6696: "Axiom Arc",
      7000: "Sandshrike's Claw",
      7001: "Syzygy",
      7002: "Draktharr's Shadowcarver",
      7003: "Duskblade of Draktharr",
      7004: "Prowler's Claw",
      7005: "Eclipse",
      7006: "Goredrinker",
      7007: "Stridebreaker",
      7008: "Divine Sunderer",
      7009: "Frostfire Gauntlet",
      7010: "Turbo Chemtank",
      7011: "Jak'Sho, The Protean",
      7012: "Radiant Virtue",
      7013: "Crown of the Shattered Queen",
      7014: "Shurelya's Requiem",
      7015: "Liandry's Lament",
      7016: "Eye of Luden",
      7017: "Eternal Winter",
      7018: "Ceaseless Hunger",
      7019: "Dreamshatter",
      7020: "Deicide",
      7021: "Infinity Force",
      7022: "Reliquary of the Golden Dawn",
      7023: "Shurelya's Battlesong",
      7024: "Moonstone Renewer",
      7025: "Echoes of Helia",
      7026: "Everfrost",
      7027: "Luden's Tempest",
      7028: "Night Harvester",
      7029: "Demonic Embrace",
      7030: "Crown of the Shattered Queen",
      7031: "Shadowflame",
      7032: "Hextech Rocketbelt",
      7033: "Liandry's Anguish",
      7034: "Luden's Echo",
      7035: "Night Harvester",
      7036: "Demonic Embrace",
      7050: "Obsidian Cleaver",
      8001: "Anathema's Chains",
      8020: "Abyssal Mask",
      8021: "Turbocharged Hexperiment",
      8022: "Shurelya's Battlesong",
      8023: "Moonstone Renewer",
      8024: "Echoes of Helia",
      8025: "Everfrost",
      8026: "Luden's Tempest",
      8027: "Night Harvester",
      8028: "Demonic Embrace",
      8029: "Crown of the Shattered Queen",
      8030: "Shadowflame",
      8031: "Hextech Rocketbelt",
      8032: "Liandry's Anguish",
      8033: "Luden's Echo",
      8034: "Night Harvester",
      8035: "Demonic Embrace"
    };
    return itemMap[itemId] || `Item ${itemId}`;
  };

  // Function to extract key timeline insights
  const getTimelineInsights = (events: TimelineEvent[]): string[] => {
    const insights: string[] = [];
    
    // Find key events
    const firstBlood = events.find(e => e.type === 'CHAMPION_KILL' && e.timestamp && e.timestamp < 300000); // First 5 minutes
    const levelUps = events.filter(e => e.type === 'LEVEL_UP');
    const itemPurchases = events.filter(e => e.type === 'ITEM_PURCHASED');
    const wardPlacements = events.filter(e => e.type === 'WARD_PLACED');
    const kills = events.filter(e => e.type === 'CHAMPION_KILL' && e.killerId);
    const deaths = events.filter(e => e.type === 'CHAMPION_KILL' && e.victimId);

    if (firstBlood) {
      const timeMin = Math.floor((firstBlood.timestamp || 0) / 60000);
      insights.push(`🩸 First blood at ${timeMin}:${Math.floor(((firstBlood.timestamp || 0) % 60000) / 1000).toString().padStart(2, '0')}`);
    }

    if (levelUps.length > 0) {
      const maxLevel = Math.max(...levelUps.map(e => e.level || 1));
      insights.push(`📈 Reached level ${maxLevel}`);
    }

    if (itemPurchases.length > 0) {
      const majorItems = itemPurchases.filter(e => e.itemId && e.itemId > 3000);
      insights.push(`🛍️ ${majorItems.length} major items purchased`);
    }

    if (wardPlacements.length > 0) {
      insights.push(`👁️ ${wardPlacements.length} wards placed`);
    }

    if (kills.length > 0) {
      insights.push(`⚔️ ${kills.length} kills participated`);
    }

    if (deaths.length > 0) {
      insights.push(`💀 ${deaths.length} deaths`);
    }

    return insights.slice(0, 4); // Limit to 4 insights
  };

  // Function to process timeline data for gold chart
  const processGoldData = (timeline: TimelineData) => {
    if (!timeline?.info?.frames || !matchData) return [];
    
    const goldData: Array<{ time: number, gold: number, timeLabel: string }> = [];
    
    // Find the participant ID from match data
    let participantId = 1;
    if (matchData.timelineEvents && matchData.timelineEvents.length > 0) {
      participantId = matchData.timelineEvents[0].participantId || 1;
    }
    
    timeline.info.frames.forEach((frame) => {
      if (frame.participantFrames) {
        const playerFrame = frame.participantFrames[participantId.toString()];
        
        if (playerFrame) {
          const timeInMinutes = frame.timestamp / 60000;
          const minutes = Math.floor(timeInMinutes);
          const seconds = Math.floor((timeInMinutes % 1) * 60);
          
          goldData.push({
            time: timeInMinutes,
            gold: playerFrame.totalGold || 0,
            timeLabel: `${minutes}:${seconds.toString().padStart(2, '0')}`
          });
        }
      }
    });
    
    return goldData;
  };

  // Function to process item purchase events for chart
  const processItemPurchases = (events: TimelineEvent[]) => {
    const itemPurchases = events
      .filter(e => e.type === 'ITEM_PURCHASED' && e.itemId && e.itemId > 1000)
      .map(e => ({
        time: (e.timestamp || 0) / 60000,
        itemId: e.itemId || 0,
        itemName: getItemName(e.itemId || 0),
        timeLabel: `${Math.floor((e.timestamp || 0) / 60000)}:${Math.floor(((e.timestamp || 0) % 60000) / 1000).toString().padStart(2, '0')}`
      }));
    
    return itemPurchases;
  };

  useEffect(() => {
    if (!matchId) return;
    
    const fetchMatchData = async () => {
      setLoading(true);
      setError("");
      try {
        // Try to fetch actual match data from backend
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/match/${matchId}?platform=${region}`);
        
        if (res.ok) {
          const data = await res.json();
          console.log("Match data fetched:", data); // Debug log
          
          // Access match data from the new structure
          const matchInfo = data.match || data; // Fallback to old structure if needed
          const timelineInfo = data.timeline;
          
          // Find the current player's data in the match
          const participants = matchInfo.info?.participants || [];
          console.log("Participants:", participants); // Debug log
          console.log("Timeline:", timelineInfo); // Debug log
          console.log("Looking for player with puuid:", puuid, "or riotId:", riotId); // Debug log
          
          // Try to find the player by puuid first, then by riotId, otherwise take first participant
          let currentPlayer: Participant = participants[0]; // Default fallback
          
          if (puuid) {
            const playerByPuuid = participants.find((p: Participant) => p.puuid === puuid);
            if (playerByPuuid) {
              currentPlayer = playerByPuuid;
              console.log("Found player by PUUID:", currentPlayer); // Debug log
            } else {
              console.log("No player found by PUUID, trying other methods"); // Debug log
            }
          }
          
          if (riotId && (!currentPlayer || currentPlayer === participants[0])) {
            // Note: The API response might not include riotId directly, 
            // you might need to match by summonerName or other fields
            const playerByName = participants.find((p: Participant) => 
              p.summonerName?.toLowerCase().includes(riotId.toLowerCase()) ||
              p.riotIdGameName?.toLowerCase() === riotId.toLowerCase()
            );
            if (playerByName) {
              currentPlayer = playerByName;
              console.log("Found player by name:", currentPlayer); // Debug log
            }
          }
          
          if (currentPlayer) {
            // Process match duration (convert seconds to MM:SS format)
            const durationSeconds = matchInfo.info?.gameDuration || 0;
            const minutes = Math.floor(durationSeconds / 60);
            const seconds = durationSeconds % 60;
            const formattedDuration = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            // Determine if player won
            const playerWon = currentPlayer.win;
            
            // Get champion name
            const championName = currentPlayer.championName || "Unknown";
            
            // Process timeline events for this player if available
            const itemIds = [
              currentPlayer.item0,
              currentPlayer.item1,
              currentPlayer.item2,
              currentPlayer.item3,
              currentPlayer.item4,
              currentPlayer.item5,
              currentPlayer.item6,
            ].filter((id): id is number => typeof id === 'number' && id > 0);
            
            // Process timeline events for this player if available
            let playerTimelineEvents: TimelineEvent[] = [];
            let finalGold = 0;
            let finalLevel = 1;
            let finalCs = 0;
            
            if (timelineInfo && currentPlayer.participantId) {
              // Get frames from timeline data
              const frames = timelineInfo.info?.frames || timelineInfo.frames || [];
              
              // Extract all events for this player
              const allEvents: TimelineEvent[] = frames.flatMap((frame: TimelineFrame) => frame.events || []);
              playerTimelineEvents = allEvents.filter((event) => {
                return event.participantId === currentPlayer.participantId ||
                       event.killerId === currentPlayer.participantId ||
                       event.victimId === currentPlayer.participantId;
              });

              // Get final stats from last frame
              const lastFrame = frames[frames.length - 1] as TimelineFrame;
              if (lastFrame?.participantFrames) {
                const playerFrame = lastFrame.participantFrames[currentPlayer.participantId.toString()];
                if (playerFrame) {
                  finalGold = playerFrame.totalGold || 0;
                  finalLevel = playerFrame.level || 1;
                  finalCs = (playerFrame.minionsKilled || 0) + (playerFrame.jungleMinionsKilled || 0);
                }
              }
            }
            
            // Determine game mode or fallback to queueId/string
            const queueId = matchInfo.info?.queueId;
            const gameMode = queueId ? getQueueType(queueId) : (matchInfo.info?.gameMode || "Unknown");
            
            setMatchData({
              matchId,
              duration: formattedDuration,
              result: playerWon ? "Victory" : "Defeat",
              champion: championName,
              kills: currentPlayer.kills || 0,
              deaths: currentPlayer.deaths || 0,
              assists: currentPlayer.assists || 0,
              gameMode: gameMode,
              items: itemIds.slice(0, 6), // Store item IDs directly
              cs: finalCs > 0 ? finalCs : (currentPlayer.totalMinionsKilled || 0) + (currentPlayer.neutralMinionsKilled || 0),
              level: finalLevel > 1 ? finalLevel : currentPlayer.champLevel || 1,
              teamPosition: currentPlayer.teamPosition || "UTILITY",
              goldEarned: finalGold > 0 ? finalGold : currentPlayer.goldEarned || 0,
              damageDealt: currentPlayer.totalDamageDealtToChampions || 0,
              visionScore: currentPlayer.visionScore || 0,
              firstBloodKill: currentPlayer.firstBloodKill || false,
              timelineEvents: playerTimelineEvents,
              timeline: timelineInfo // Add the full timeline data
            });
          } else {
            console.error("No participant found for player:", { puuid, riotId });
            throw new Error("Player not found in match participants");
          }
        } else {
          console.log("Failed to fetch match data from API, using placeholder data");
          // Fallback to placeholder data
          setMatchData({
            matchId,
            duration: "25:32",
            result: Math.random() > 0.5 ? "Victory" : "Defeat",
            champion: ["Jinx", "Ashe", "Caitlyn", "Ezreal", "Vayne"][Math.floor(Math.random() * 5)],
            kills: Math.floor(Math.random() * 15),
            deaths: Math.floor(Math.random() * 8),
            assists: Math.floor(Math.random() * 20),
            gameMode: "Ranked Solo",
            items: [3031, 3094, 3006], // Use item IDs
            cs: Math.floor(Math.random() * 200) + 100,
            level: Math.floor(Math.random() * 5) + 15,
            goldEarned: Math.floor(Math.random() * 10000) + 8000,
            damageDealt: Math.floor(Math.random() * 25000) + 15000,
            visionScore: Math.floor(Math.random() * 50) + 20,
            firstBloodKill: Math.random() > 0.8
          });
        }
      } catch (error: unknown) {
        console.error("Error fetching match data:", error);
        setError(`Failed to fetch match data: ${error instanceof Error ? error.message : 'Unknown error'}`);
        
        // Fallback data on error
        setMatchData({
          matchId,
          duration: "Unknown",
          result: "Unknown",
          champion: "Unknown",
          kills: 0,
          deaths: 0,
          assists: 0
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMatchData();
  }, [matchId, region, riotId, puuid]);

  if (loading) return (
    <div className="bg-gradient-to-br from-gray-900/80 to-slate-900/80 border border-cyan-500/30 rounded-2xl shadow-lg p-6 my-4 backdrop-blur-sm">
      <div className="flex items-center justify-center gap-3">
        <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
        <div className="text-cyan-300 text-lg font-semibold">Loading match timeline...</div>
      </div>
    </div>
  );

  if (error) return (
    <div className="bg-gradient-to-br from-red-900/80 to-pink-900/80 border border-red-500/50 rounded-2xl shadow-lg p-6 my-4 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <span className="text-2xl">⚠️</span>
        <div className="text-red-200 text-lg">{error}</div>
      </div>
    </div>
  );

  if (!matchData) return null;

  return (
    <div className={`w-full rounded-lg border-l-4 ${
      matchData.result === 'Victory' 
        ? 'bg-gradient-to-r from-blue-900/40 to-blue-800/20 border-blue-400' 
        : 'bg-gradient-to-r from-red-900/40 to-red-800/20 border-red-400'
    } backdrop-blur-sm mb-2 hover:bg-opacity-60 transition-all duration-300`}>
      <div className="flex items-center justify-between p-4">
        
        {/* Left Section - Match Info */}
        <div className="flex items-center gap-4">
          {/* Game Mode & Result */}
          <div className="flex flex-col items-center min-w-[80px]">
            <span className="text-xs text-gray-300 font-medium">{matchData.gameMode || 'Ranked'}</span>
            <span className={`text-sm font-bold ${
              matchData.result === 'Victory' ? 'text-blue-400' : 'text-red-400'
            }`}>
              {matchData.result}
            </span>
            <span className="text-xs text-gray-400">{matchData.duration}</span>
          </div>

          {/* Champion Portrait */}
          <div className="relative">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-gray-600">
              <img 
                src={`https://ddragon.leagueoflegends.com/cdn/15.21.1/img/champion/${matchData.champion}.png`}
                alt={matchData.champion}
                className="w-full h-full object-cover"
                onError={(e) => { 
                  const target = e.target as HTMLImageElement;
                  target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/champion/Aatrox.png`;
                }}
              />
            </div>
            {/* Level badge could go here if available */}
          </div>

          {/* Spells & Runes */}
          <div className="flex flex-col gap-1">
            <div className="flex gap-1">
              {/* Summoner Spells - real icons */}
              {(() => {
                // Explicitly type matchData as MatchData
                const md = matchData as MatchData & {
                  summoner1Id?: number;
                  summoner2Id?: number;
                  summonerSpell1Id?: number;
                  summonerSpell2Id?: number;
                };
                const s1Id = md.summoner1Id !== undefined ? md.summoner1Id : md.summonerSpell1Id;
                const s2Id = md.summoner2Id !== undefined ? md.summoner2Id : md.summonerSpell2Id;
                const spell1 = summonerSpellIdToName[s1Id ?? 4] || "SummonerFlash";
                const spell2 = summonerSpellIdToName[s2Id ?? 7] || "SummonerHeal";
                return (
                  <>
                    <div className="w-6 h-6 bg-gray-700 rounded border border-gray-600 flex items-center justify-center overflow-hidden">
                      <img
                        src={`https://ddragon.leagueoflegends.com/cdn/15.21.1/img/spell/${spell1}.png`}
                        alt={spell1}
                        width={24}
                        height={24}
                        className="w-full h-full object-cover"
                        title={spell1.replace("Summoner", "")}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/spell/SummonerFlash.png`;
                        }}
                      />
                    </div>
                    <div className="w-6 h-6 bg-gray-700 rounded border border-gray-600 flex items-center justify-center overflow-hidden">
                      <img
                        src={`https://ddragon.leagueoflegends.com/cdn/15.21.1/img/spell/${spell2}.png`}
                        alt={spell2}
                        width={24}
                        height={24}
                        className="w-full h-full object-cover"
                        title={spell2.replace("Summoner", "")}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/spell/SummonerHeal.png`;
                        }}
                      />
                    </div>
                  </>
                );
              })()}
            </div>
            <div className="flex gap-1">
              {/* Runes - placeholder for now */}
              <div className="w-6 h-6 bg-gray-700 rounded-full border border-gray-600 flex items-center justify-center">
                <span className="text-xs text-gray-400">⚡</span>
              </div>
              <div className="w-6 h-6 bg-gray-700 rounded-full border border-gray-600 flex items-center justify-center">
                <span className="text-xs text-gray-400">🔥</span>
              </div>
            </div>
          </div>

          {/* KDA */}
          <div className="flex flex-col items-center min-w-[80px]">
            <div className="flex items-center gap-1 text-sm font-bold">
              <span className="text-green-400">{matchData.kills}</span>
              <span className="text-gray-400">/</span>
              <span className="text-red-400">{matchData.deaths}</span>
              <span className="text-gray-400">/</span>
              <span className="text-blue-400">{matchData.assists}</span>
            </div>
            <div className="text-xs text-gray-400">
              {matchData.deaths > 0 ? ((matchData.kills + matchData.assists) / matchData.deaths).toFixed(2) : '∞'} KDA
            </div>
          </div>
        </div>

        {/* Center Section - Items */}
        <div className="flex items-center gap-1">
          {matchData.items && matchData.items.length > 0 ? (
            matchData.items.slice(0, 6).map((itemId, index) => {
              return (
                <div key={index} className="w-8 h-8 rounded border border-gray-600 bg-gray-800 overflow-hidden">
                  <img 
                    src={`https://ddragon.leagueoflegends.com/cdn/15.21.1/img/item/${itemId}.png`}
                    alt={`Item ${itemId}`}
                    className="w-full h-full object-cover"
                    title={getItemName(itemId)}
                    onError={(e) => { 
                      const target = e.target as HTMLImageElement;
                      target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/item/1001.png`;
                    }}
                  />
                </div>
              );
            })
          ) : (
            // Empty item slots
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="w-8 h-8 rounded border border-gray-600 bg-gray-800"></div>
            ))
          )}
          
          {/* Trinket slot */}
          <div className="w-8 h-8 rounded-full border border-gray-600 bg-gray-800 ml-2">
            <img 
              src="https://ddragon.leagueoflegends.com/cdn/15.21.1/img/item/3340.png"
              alt="Trinket"
              className="w-full h-full object-cover rounded-full"
              onError={(e) => { 
                const target = e.target as HTMLImageElement;
                target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/item/3340.png`;
              }}
            />
          </div>
        </div>

        {/* Right Section - Score & Actions */}
        <div className="flex items-center gap-3">
          {/* CS */}
          <div className="text-right min-w-[50px]">
            <div className="text-sm font-bold text-gray-300">{matchData.cs || 0}</div>
            <div className="text-xs text-gray-400">CS</div>
          </div>
          
          {/* Level */}
          <div className="text-right min-w-[35px]">
            <div className="text-sm font-bold text-yellow-400">{matchData.level || 1}</div>
            <div className="text-xs text-gray-400">LVL</div>
          </div>
          
          {/* Gold */}
          {matchData.goldEarned && (
            <div className="text-right min-w-[45px]">
              <div className="text-sm font-bold text-yellow-300">{Math.round((matchData.goldEarned || 0) / 1000)}k</div>
              <div className="text-xs text-gray-400">GOLD</div>
            </div>
          )}
          
          {/* Damage */}
          {matchData.damageDealt && (
            <div className="text-right min-w-[45px]">
              <div className="text-sm font-bold text-red-300">{Math.round((matchData.damageDealt || 0) / 1000)}k</div>
              <div className="text-xs text-gray-400">DMG</div>
            </div>
          )}
          
          {/* Vision Score */}
          {matchData.visionScore && (
            <div className="text-right min-w-[35px]">
              <div className="text-sm font-bold text-blue-300">{matchData.visionScore}</div>
              <div className="text-xs text-gray-400">VS</div>
            </div>
          )}
          
          {/* First Blood indicator */}
          {matchData.firstBloodKill && (
            <div className="flex items-center justify-center w-6 h-6 bg-red-500 rounded-full border border-red-400">
              <span className="text-xs text-white font-bold">1st</span>
            </div>
          )}
          
          {/* Expand button */}
          <button className="text-gray-400 hover:text-white transition-colors ml-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>

      {/* Timeline Charts */}
      {matchData.timeline?.info?.frames && (
        <div className="space-y-4 mb-4">
          {/* Gold Development Chart */}
          <div className="bg-gray-700 rounded-lg p-4">
            <h3 className="text-white font-semibold mb-3 flex items-center">
              💰 Gold Development Over Time
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={processGoldData(matchData.timeline)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="timeLabel" 
                    stroke="#9CA3AF"
                    tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  />
                  <YAxis 
                    stroke="#9CA3AF"
                    tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    tickFormatter={(value) => `${Math.round(value / 1000)}k`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }}
                    labelStyle={{ color: '#F3F4F6' }}
                    formatter={(value: number) => [`${value.toLocaleString()} gold`, 'Gold']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="gold" 
                    stroke="#F59E0B" 
                    strokeWidth={3}
                    dot={{ fill: '#F59E0B', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#F59E0B', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Item Purchases Chart */}
          {matchData.timelineEvents && (
            <div className="bg-gray-700 rounded-lg p-4">
              <h3 className="text-white font-semibold mb-3 flex items-center">
                🛍️ Item Purchases Timeline
              </h3>
              
              {/* Visual Timeline with Item Images */}
              <div className="relative bg-gray-800 rounded-lg p-4 mb-4">
                <div className="relative h-20">
                  {/* Timeline Line */}
                  <div className="absolute top-10 left-0 right-0 h-1 bg-gray-600 rounded"></div>
                  
                  {/* Item Purchase Points */}
                  {processItemPurchases(matchData.timelineEvents || []).map((item, index) => {
                    const itemPurchases = processItemPurchases(matchData.timelineEvents || []);
                    const maxTime = Math.max(...itemPurchases.map(i => i.time));
                    const position = (item.time / maxTime) * 100;
                    
                    return (
                      <div
                        key={index}
                        className="absolute transform -translate-x-1/2 group"
                        style={{ left: `${Math.min(Math.max(position, 5), 95)}%`, top: '20px' }}
                      >
                        {/* Item Image */}
                        <div className="w-12 h-12 rounded-lg border-2 border-blue-400 bg-gray-900 overflow-hidden shadow-lg hover:scale-110 transition-transform cursor-pointer">
                          <img 
                            src={`https://ddragon.leagueoflegends.com/cdn/15.21.1/img/item/${item.itemId}.png`}
                            alt={item.itemName}
                            className="w-full h-full object-cover"
                            onError={(e) => { 
                              const target = e.target as HTMLImageElement;
                              target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/item/1001.png`;
                            }}
                          />
                        </div>
                        
                        {/* Time Label */}
                        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-blue-400 font-mono">
                          {item.timeLabel}
                        </div>
                        
                        {/* Tooltip */}
                        <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 shadow-lg">
                          {item.itemName}
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* Timeline Labels */}
                <div className="flex justify-between text-xs text-gray-400 mt-8">
                  <span>Game Start</span>
                  <span>Game End</span>
                </div>
              </div>
              
              {/* Item Purchase List */}
              <div className="max-h-32 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {processItemPurchases(matchData.timelineEvents || []).map((item, index) => (
                    <div key={index} className="flex items-center gap-3 bg-gray-800 rounded px-3 py-2">
                      <img 
                        src={`https://ddragon.leagueoflegends.com/cdn/15.21.1/img/item/${item.itemId}.png`}
                        alt={item.itemName}
                        className="w-6 h-6 rounded"
                        onError={(e) => { 
                          const target = e.target as HTMLImageElement;
                          target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/item/1001.png`;
                        }}
                      />
                      <span className="text-blue-400 text-xs font-mono w-12">
                        {item.timeLabel}
                      </span>
                      <span className="text-gray-300 text-sm">
                        {item.itemName}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Timeline Insights */}
      {matchData.timeline?.info?.frames && (
        <div className="bg-gray-700 rounded-lg p-4 mb-4">
          <h3 className="text-white font-semibold mb-3 flex items-center">
            📊 Match Insights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {getTimelineInsights(matchData.timeline.info.frames.flatMap((f: TimelineFrame) => f.events || [])).map((insight, index) => (
              <div key={index} className="text-gray-300 text-sm bg-gray-800 rounded px-3 py-2">
                {insight}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}