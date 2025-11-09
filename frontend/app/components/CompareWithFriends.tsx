import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend as RechartsLegend,
  ResponsiveContainer,
  LabelList
} from "recharts";


// Match-by-match stat comparison table for last 5 matches
interface MatchStat {
  matchId: string;
  kda: string;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  dpm: number;
  win: boolean;
  [key: string]: string | number | boolean;
}

interface MatchStatsComparisonTableProps {
  player1: { name: string; matches: MatchStat[] };
  player2: { name: string; matches: MatchStat[] };
}


const statOrder = ["kills", "deaths", "assists", "cs", "dpm"];
const statHeaders: { [key: string]: string } = {
  kills: "Kills",
  deaths: "Deaths",
  assists: "Assists",
  cs: "CS",
  dpm: "DPM",
};

interface MatchStatsComparisonGraphProps {
  player1: { name: string; matches: MatchStat[] };
  player2: { name: string; matches: MatchStat[] };
}


const MatchStatsComparisonTable: React.FC<MatchStatsComparisonGraphProps> = ({ player1, player2 }) => {
  // Calculate average and total for each stat over up to 5 matches
  const getStats = (matches: MatchStat[], stat: string) => {
    const values = matches.slice(0, 5).map(m => Number(m[stat]) || 0);
    const total = values.reduce((a, b) => a + b, 0);
    const avg = values.length ? total / values.length : 0;
    return { avg, total };
  };
  return (
    <div className="w-full bg-gray-900/60 rounded-lg p-3 border border-gray-700/40 mb-4 overflow-x-auto">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-bold text-purple-200">Stat Comparison (Last 5 Matches)</span>
      </div>
      <table className="min-w-full text-xs text-center">
        <thead>
          <tr>
            <th className="px-2 py-1 text-gray-300 font-semibold">Stat</th>
            <th className="px-2 py-1 text-green-300 font-bold">{player1.name} (Avg)</th>
            <th className="px-2 py-1 text-green-300 font-bold">{player1.name} (Total)</th>
            <th className="px-2 py-1 text-blue-300 font-bold">Diff</th>
            <th className="px-2 py-1 text-pink-300 font-bold">{player2.name} (Total)</th>
            <th className="px-2 py-1 text-pink-300 font-bold">{player2.name} (Avg)</th>
          </tr>
        </thead>
        <tbody>
          {statOrder.map(stat => {
            const p1 = getStats(player1.matches, stat);
            const p2 = getStats(player2.matches, stat);
            const diff = p1.avg - p2.avg;
            let diffStr = '';
            if (diff > 0) diffStr = `+${diff.toFixed(2)}`;
            else if (diff < 0) diffStr = `${diff.toFixed(2)}`;
            else diffStr = '0.00';
            return (
              <tr key={stat} className="border-t border-gray-700">
                <td className="px-2 py-1 text-gray-200 font-semibold">{statHeaders[stat]}</td>
                <td className="px-2 py-1 text-green-100">{p1.avg.toFixed(2)}</td>
                <td className="px-2 py-1 text-pink-100">{p2.avg.toFixed(2)}</td>
                <td className={
                  `px-2 py-1 font-bold ${diff > 0 ? 'text-green-400' : diff < 0 ? 'text-pink-400' : 'text-blue-200'}`
                }>{diffStr}</td>
                <td className="px-2 py-1 text-green-100">{p1.total}</td>
                <td className="px-2 py-1 text-pink-100">{p2.total}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const REGIONS = ["br1", "la1", "la2", "na1", "oc1", "kr", "jp1", "eun1", "euw1", "tr1", "ru", "ph2", "sg2", "th2", "tw2", "vn2"];

interface ChampionMastery {
  championId: number;
  championName: string;
  championPoints: number;
  lastPlayTime: number;
  championLevel: number;
  chestGranted: boolean;
  tokensEarned: number;
  summonerId?: string;
}

interface PlayerData {
  puuid: string;
  top_champion_mastery: ChampionMastery[];
  recent_matches: string[];
  match_stats?: MatchStat[];
}

interface CompareWithFriendsProps {
  sendToChat: (msg: string) => void;
}


const CompareWithFriends: React.FC<CompareWithFriendsProps> = ({ sendToChat }) => {
  const [riotId, setRiotId] = useState("");
  const [tag, setTag] = useState("");
  const [region, setRegion] = useState("na1");
  const [friendId, setFriendId] = useState("");
  const [friendTag, setFriendTag] = useState("");
  const [friendRegion, setFriendRegion] = useState("na1");
  const [playerData, setPlayerData] = useState<PlayerData | null>(null);
  const [friendData, setFriendData] = useState<PlayerData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [aiInsight, setAiInsight] = useState<string>("");
  // Use API base URL from environment
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
  // Example: fetch(`${API_BASE_URL}/api/player?...`)

  const fetchPlayerData = async (id: string, tagLine: string, platform: string): Promise<PlayerData | null> => {
    try {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/player?riot_id=${id}&tag=${tagLine}&platform=${platform}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    } catch (error: unknown) {
      console.error("Failed to fetch player data:", error);
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Failed to fetch player data");
      }
      return null;
    }
  };

  const comparePlayers = async () => {
    setError("");
    setAiInsight("");
    setPlayerData(null);
    setFriendData(null);
    if (!riotId || !tag || !region || !friendId || !friendTag || !friendRegion) {
      setError("Please fill in all player information");
      return;
    }
    setLoading(true);
    try {
      // Fetch both players' data in parallel
      const [p1, p2] = await Promise.all([
        fetchPlayerData(riotId, tag, region),
        fetchPlayerData(friendId, friendTag, friendRegion)
      ]);
      if (!p1 || !p2) {
        setError("Could not fetch both players' data");
        setLoading(false);
        return;
      }
      setPlayerData(p1);
      setFriendData(p2);

      // Call /api/bedrock-insight with mode: 'compare'
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/bedrock-insight`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "compare",
          player1_data_json: p1,
          player2_data_json: p2,
          player1_name: `${riotId}#${tag}`,
          player2_name: `${friendId}#${friendTag}`
        })
      });
      const insightData = await res.json();
      if (insightData.error) {
        setError(insightData.error);
      } else {
        // Try to find the main insight string
        const insight = insightData.insight || insightData.result || insightData.message || JSON.stringify(insightData);
        setAiInsight(insight);
        // Optionally, also send to chat
        sendToChat(insight);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to compare players");
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black p-2">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="relative mb-4 p-3 bg-gradient-to-r from-purple-900/20 to-pink-900/20 rounded-lg border border-purple-500/30 backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10 rounded-lg"></div>
          <div className="relative z-10">
            <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-1">
              ⚔️ PLAYER COMPARISON
            </h1>
            <p className="text-slate-300 text-sm">Compare stats, mastery, and performance with friends</p>
          </div>
        </div>

        {/* Input Section: Your Info & Friend Info */}
        <div className="mb-4 bg-gradient-to-br from-gray-900/50 to-slate-900/50 rounded-lg border border-gray-700/50 backdrop-blur-sm overflow-hidden">
          <div className="p-3 border-b border-gray-700/50 bg-gradient-to-r from-yellow-900/20 to-orange-900/20">
            <h2 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center gap-2">
              � YOUR INFO &nbsp;|&nbsp; 👥 FRIEND TO COMPARE
            </h2>
          </div>
          <div className="p-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
              {/* Your Info */}
              <div className="bg-gradient-to-br from-purple-900/10 to-pink-900/10 rounded-lg p-2 border border-purple-500/10">
                <div className="mb-2 text-xs font-bold text-purple-300">Your Riot Account</div>
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    placeholder="Your Riot ID..."
                    className="w-full p-2 bg-gray-700/80 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-gray-700 transition-all duration-300 text-sm"
                    value={riotId}
                    onChange={e => setRiotId(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <div className="flex items-center">
                      <span className="text-gray-400 font-bold mr-1">#</span>
                      <input
                        type="text"
                        placeholder="TAG"
                        className="flex-1 p-2 bg-gray-700/80 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-gray-700 transition-all duration-300 text-sm"
                        value={tag}
                        onChange={e => setTag(e.target.value)}
                      />
                    </div>
                    <select
                      className="p-2 bg-gray-700/80 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-purple-500 focus:bg-gray-700 transition-all duration-300 cursor-pointer text-sm"
                      value={region}
                      onChange={e => setRegion(e.target.value)}
                    >
                      {REGIONS.map(r => (
                        <option key={r} value={r} className="bg-gray-800 text-white">{r.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              {/* Friend Info */}
              <div className="bg-gradient-to-br from-yellow-900/10 to-orange-900/10 rounded-lg p-2 border border-yellow-500/10">
                <div className="mb-2 text-xs font-bold text-yellow-300">Friend&apos;s Riot Account</div>
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    placeholder="Friend's Riot ID..."
                    className="w-full p-2 bg-gray-700/80 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500 focus:bg-gray-700 transition-all duration-300 text-sm"
                    value={friendId}
                    onChange={e => setFriendId(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <div className="flex items-center">
                      <span className="text-gray-400 font-bold mr-1">#</span>
                      <input
                        type="text"
                        placeholder="TAG"
                        className="flex-1 p-2 bg-gray-700/80 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500 focus:bg-gray-700 transition-all duration-300 text-sm"
                        value={friendTag}
                        onChange={e => setFriendTag(e.target.value)}
                      />
                    </div>
                    <select
                      className="p-2 bg-gray-700/80 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-yellow-500 focus:bg-gray-700 transition-all duration-300 cursor-pointer text-sm"
                      value={friendRegion}
                      onChange={e => setFriendRegion(e.target.value)}
                    >
                      {REGIONS.map(r => (
                        <option key={r} value={r} className="bg-gray-800 text-white">{r.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
            {error && (
              <div className="mb-3 p-2 bg-gradient-to-r from-red-900/50 to-pink-900/50 border border-red-500/50 rounded-lg text-red-200 backdrop-blur-sm text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-base">⚠️</span>
                  {error}
                </div>
              </div>
            )}
            <button 
              onClick={comparePlayers}
              disabled={loading || !riotId || !tag || !friendId || !friendTag}
              className="w-full px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-md hover:shadow-purple-500/25 text-sm mt-2"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Comparing Players...
                </div>
              ) : "⚔️ START COMPARISON"}
            </button>
          </div>
        </div>

        {/* Comparison Results */}
        {(playerData || friendData) && (
          <div className="mb-4 bg-gradient-to-br from-blue-900/50 to-indigo-900/50 rounded-lg border border-blue-700/50 backdrop-blur-sm overflow-hidden">
            <div className="p-3 border-b border-blue-700/50 bg-gradient-to-r from-blue-900/30 to-indigo-900/30">
              <h2 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 flex items-center gap-2">
                📊 PLAYER COMPARISON
              </h2>
            </div>
            <div className="p-3">
              {/* Stat comparison table for last 5 matches */}
              <MatchStatsComparisonTable
                player1={{
                  name: `${riotId}#${tag}`,
                  matches: playerData?.match_stats?.slice(0, 5) ?? [],
                }}
                player2={{
                  name: `${friendId}#${friendTag}`,
                  matches: friendData?.match_stats?.slice(0, 5) ?? [],
                }}
              />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Your Stats */}
                <div className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 rounded-lg border border-green-500/30 p-3">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                      <span className="text-base font-bold text-white">👤</span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-green-300">{riotId}#{tag}</h3>
                      <p className="text-xs text-emerald-200">{region.toUpperCase()}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {playerData?.top_champion_mastery?.slice(0, 5).map((champ: ChampionMastery, index: number) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-gray-800/50 rounded-lg border border-green-500/20">
                        <div className="relative">
                          <img 
                            src={`https://ddragon.leagueoflegends.com/cdn/15.21.1/img/champion/${champ.championName}.png`}
                            alt={champ.championName}
                            className="w-10 h-10 rounded-lg shadow"
                            onError={(e) => { 
                              const target = e.target as HTMLImageElement;
                              target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/champion/Aatrox.png`;
                            }}
                          />
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                            {index + 1}
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-semibold text-xs">{champ.championName}</p>
                          <p className="text-green-200 text-xs">{champ.championPoints.toLocaleString()} pts</p>
                          <div className="w-full bg-gray-700 rounded-full h-1 mt-1">
                            <div 
                              className="h-1 rounded-full bg-gradient-to-r from-green-500 to-emerald-500"
                              style={{ width: `${Math.min((champ.championPoints / 500000) * 100, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    )) || <p className="text-gray-400 text-center py-4 text-xs">No data available</p>}
                  </div>
                </div>
                {/* Friend's Stats */}
                <div className="bg-gradient-to-br from-red-900/30 to-pink-900/30 rounded-lg border border-red-500/30 p-3">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg flex items-center justify-center">
                      <span className="text-base font-bold text-white">👥</span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-red-300">{friendId}#{friendTag}</h3>
                      <p className="text-xs text-pink-200">{friendRegion.toUpperCase()}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {friendData?.top_champion_mastery?.slice(0, 5).map((champ: ChampionMastery, index: number) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-gray-800/50 rounded-lg border border-red-500/20">
                        <div className="relative">
                          <img 
                            src={`https://ddragon.leagueoflegends.com/cdn/15.21.1/img/champion/${champ.championName}.png`}
                            alt={champ.championName}
                            className="w-8 h-8 rounded-md shadow"
                            onError={(e) => { 
                              const target = e.target as HTMLImageElement;
                              target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/champion/Aatrox.png`;
                            }}
                          />
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                            {index + 1}
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-semibold text-xs">{champ.championName}</p>
                          <p className="text-red-200 text-xs">{champ.championPoints.toLocaleString()} pts</p>
                          <div className="w-full bg-gray-700 rounded-full h-1 mt-1">
                            <div className="h-1 rounded-full bg-gradient-to-r from-red-500 to-pink-500" style={{ width: `${Math.min((champ.championPoints / 500000) * 100, 100)}%` }}></div>
                          </div>
                        </div>
                      </div>
                    )) || <p className="text-gray-400 text-center py-4 text-xs">No data available</p>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI insight is now only sent to the chat panel via sendToChat. */}
      </div>
    </div>
  );
}

export default CompareWithFriends;