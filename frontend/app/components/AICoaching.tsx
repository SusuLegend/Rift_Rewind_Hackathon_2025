import React, { useState, useEffect } from "react";
import MatchHistoryItem from "./MatchHistoryItem";


const REGIONS = [
  "BR1", "LA1", "LA2", "NA1", "OC1", "KR", "JP1", 
  "EUN1", "EUW1", "TR1", "RU", "PH2", "SG2", "TH2", "TW2", "VN2"
];

interface ChampionMastery {
  championId: number;
  championName: string;
  championPoints: number;
  rank: number;
}

interface PlayerData {
  puuid: string;
  top_champion_mastery: ChampionMastery[];
  recent_matches: string[];
}

interface AICoachingProps {
  sendToChat: (msg: string) => void;
}

const AICoaching: React.FC<AICoachingProps> = ({ sendToChat }) => {
  const [riotId, setRiotId] = useState("");
  const [tag, setTag] = useState("");
  const [region, setRegion] = useState("na1");
  const [playerData, setPlayerData] = useState<PlayerData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  // Pagination and match detail state
  const [matchPage, setMatchPage] = useState(0);
  const [showDetailIndex, setShowDetailIndex] = useState<number | null>(null);

  const fetchPlayerData = async () => {
    if (!riotId || !tag || !region) {
      setError("Please enter Riot ID, tag, and select a region");
      return;
    }
    
    setLoading(true);
    setError("");
    try {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/player?riot_id=${riotId}&tag=${tag}&platform=${region}`);
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        console.error("Player data error:", data);
        setPlayerData(null);
        return;
      }
      console.log("Fetched player data:", data);
      console.log("Recent matches:", data.recent_matches);
      setPlayerData(data);
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error.message || "Failed to fetch player data");
        console.error("Failed to fetch player data:", error);
      } else {
        setError("Failed to fetch player data");
        console.error("Failed to fetch player data:", error);
      }
    } finally {
      setLoading(false);
    }
  };

  const getAIInsight = (championName: string) => {
    if (!riotId || !tag || !region) return;
    sendToChat(
      `Give me AI coaching for ${riotId}#${tag} (${region.toUpperCase()}) on champion ${championName}.`
    );
  };

  const getMasteryColor = (rank: number) => {
    if (rank >= 7) return "from-purple-500 to-pink-500";
    if (rank >= 5) return "from-blue-500 to-cyan-500";
    if (rank >= 3) return "from-green-500 to-emerald-500";
    return "from-gray-500 to-slate-500";
  };

  const getMasteryBadge = (rank: number) => {
    if (rank >= 7) return "👑";
    if (rank >= 5) return "💎";
    if (rank >= 3) return "🔷";
    return "🥉";
  };


  return (
    <div className="h-full min-h-0 bg-gradient-to-br from-slate-900 via-gray-900 to-black p-2">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto">
        <div className="relative mb-4 p-3 bg-gradient-to-r from-indigo-900/20 to-purple-900/20 rounded-xl border border-indigo-500/30 backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 rounded-xl"></div>
          <div className="relative z-10">
            <div className="flex flex-row items-center justify-between w-full">
              <div>
                <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-1">
                  🤖 AI COACHING HUB
                </h1>
                <p className="text-slate-300 text-sm mb-2">Get personalized insights powered by advanced AI analysis</p>
              </div>
              {/* Player ID/Tag on far right after Analyze */}
              {playerData && (
                <div className="ml-4 flex flex-col items-end justify-center">
                  <span className="text-cyan-300 text-base font-semibold whitespace-nowrap">
                    {riotId}#{tag} <span className="text-gray-400 text-xs">({region.toUpperCase()})</span>
                  </span>
                </div>
              )}
            </div>
            {/* Search Section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-2 w-full">
              <div className="flex items-center gap-2 bg-gradient-to-r from-gray-800/50 to-slate-800/50 p-2 rounded-lg border border-gray-700/50 backdrop-blur-sm shadow-lg w-full">
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-cyan-400 text-sm font-semibold">🎮</span>
                  <div className="flex gap-2">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Riot ID"
                        className="w-24 p-1 bg-gray-700/80 border border-gray-600/50 rounded text-white text-xs placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:bg-gray-700 transition-all duration-300"
                        value={riotId}
                        onChange={e => setRiotId(e.target.value)}
                      />
                      {riotId && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
                      )}
                    </div>
                    <div className="flex items-center">
                      <span className="text-gray-400 font-bold text-sm mr-1">#</span>
                      <input
                        type="text"
                        placeholder="TAG"
                        className="w-14 p-1 bg-gray-700/80 border border-gray-600/50 rounded text-white text-xs placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:bg-gray-700 transition-all duration-300"
                        value={tag}
                        onChange={e => setTag(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                <div className="w-px h-8 bg-gray-600"></div>
                <div className="relative">
                  <select
                    className="appearance-none w-20 p-1 bg-gray-700/80 border border-gray-600/50 rounded text-white text-xs focus:outline-none focus:border-cyan-500 focus:bg-gray-700 transition-all duration-300 cursor-pointer"
                    value={region}
                    onChange={e => setRegion(e.target.value)}
                  >
                    {REGIONS.map(r => (
                      <option key={r} value={r.toLowerCase()} className="bg-gray-800 text-white">
                        {r}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                          // Use API base URL from environment
                          const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
                          // Example: fetch(`${API_BASE_URL}/api/player?...`)
                  </div>
                </div>
                {/* Status Indicator */}
                <div className="flex items-center gap-1">
                  {riotId && tag && region ? (
                    <div className="flex items-center gap-1 px-2 py-1 bg-green-500/20 rounded-md border border-green-500/50">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-green-400 text-xs font-semibold">READY</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 px-2 py-1 bg-orange-500/20 rounded-md border border-orange-500/50">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span className="text-orange-400 text-xs font-semibold">SETUP</span>
                    </div>
                  )}
                </div>
                {/* Analyze button moved to right */}
                <button 
                  onClick={fetchPlayerData} 
                  disabled={loading || !riotId || !tag}
                  className="ml-4 px-3 py-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-gray-600 disabled:to-gray-700 text-white text-xs font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-lg hover:shadow-cyan-500/25"
                  style={{ minWidth: '120px' }}
                >
                  {loading ? (
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Analyzing...
                    </div>
                  ) : "🔍 ANALYZE PLAYER"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-gradient-to-r from-red-900/50 to-pink-900/50 border border-red-500/50 rounded-xl text-red-200 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <span className="text-xl">⚠️</span>
              {error}
            </div>
          </div>
        )}

        {/* Champion Mastery Title (no player ID/tag) */}
        <div className="w-full flex flex-col items-center justify-center mb-2">
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center gap-2 mb-1">
            🏆 CHAMPION MASTERY
          </h2>
        </div>

        {/* Champion Mastery Grid (no player ID/tag) */}
        <div className="w-full bg-gradient-to-br from-gray-900/50 to-slate-900/50 rounded-xl border border-gray-700/50 backdrop-blur-sm flex flex-col items-center justify-center py-4 overflow-x-auto">
          {playerData && playerData.top_champion_mastery?.length > 0 ? (
            <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 px-2">
              {playerData.top_champion_mastery.map((champ) => (
                <div
                  key={champ.championName}
                  className="group relative p-2 rounded-lg border border-gray-600/50 bg-gradient-to-br from-gray-800/30 to-slate-800/30 flex flex-col items-center transition-all duration-300 cursor-pointer hover:border-cyan-500"
                >
                  <div className="relative mb-1">
                    <img
                      src={`https://ddragon.leagueoflegends.com/cdn/15.21.1/img/champion/${champ.championName}.png`}
                      alt={champ.championName}
                      className="w-12 h-12 rounded-xl shadow-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/champion/Aatrox.png`;
                      }}
                    />
                    <div className={`absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gradient-to-r ${getMasteryColor(champ.rank)} flex items-center justify-center text-xs font-bold shadow-lg`}>
                      {champ.rank}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mb-0.5">
                    <h3 className="text-xs font-bold text-white truncate max-w-[60px]">{champ.championName}</h3>
                    <span className="text-base">{getMasteryBadge(champ.rank)}</span>
                  </div>
                  <p className="text-xs text-slate-300 mb-1">
                    <span className="text-cyan-400 font-semibold">{champ.championPoints.toLocaleString()}</span> pts
                  </p>
                  <div className="w-full bg-gray-700 rounded-full h-1 mb-1">
                    <div
                      className={`h-1 rounded-full bg-gradient-to-r ${getMasteryColor(champ.rank)}`}
                      style={{ width: `${Math.min((champ.championPoints / 500000) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      getAIInsight(champ.championName);
                    }}
                    disabled={loading}
                    className="mt-1 w-full py-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-gray-600 disabled:to-gray-700 text-white text-xs font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100"
                  >
                    {loading ? '🤖 Analyzing...' : '🤖 AI COACHING'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="text-3xl mb-2">🎮</div>
              <p className="text-slate-400 text-xs">Enter your Riot ID above and click &quot;ANALYZE PLAYER&quot; to view champion mastery</p>
            </div>
          )}
        </div>

        {/* Match History Title and Info (now below mastery grid) */}
        <div className="w-full flex flex-col items-center justify-center mt-4 mb-2">
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 flex items-center gap-2 mb-1">
            📊 MATCH HISTORY
          </h2>
          {playerData?.recent_matches && playerData.recent_matches.length > 0 && (
            <>
              <p className="text-gray-400 text-xs mt-1">
                Click &quot;SHOW DETAILS&quot; on any match to view comprehensive timeline analysis
              </p>
              <p className="text-cyan-400 text-xs mt-1">
                Found {playerData.recent_matches.length} matches
              </p>
            </>
          )}
        </div>

        {/* Match History Section (no player ID/tag, no scroll, 5 per page, details overlay) */}
        <div className="mt-2 bg-gradient-to-br from-blue-900/50 to-indigo-900/50 rounded-xl border border-blue-700/50 backdrop-blur-sm min-h-0">
          <div className="p-2 relative">
            {playerData?.recent_matches && playerData.recent_matches.length > 0 ? (
              <>
                {/* Match List or Detail Overlay */}
                {showDetailIndex === null ? (
                  <>
                    <div className="space-y-3">
                      {playerData.recent_matches.slice(matchPage * 5, matchPage * 5 + 5).map((matchId, idx) => (
                        <MatchHistoryItem
                          key={matchId}
                          matchId={matchId}
                          region={region}
                          riotId={riotId}
                          puuid={playerData.puuid}
                          index={matchPage * 5 + idx}
                          onShowDetails={() => setShowDetailIndex(matchPage * 5 + idx)}
                          showItems={true}
                        />
                      ))}
                    </div>
                    {/* Pagination Controls */}
                    <div className="flex justify-center items-center gap-2 mt-3">
                      <button
                        className="px-2 py-1 rounded bg-blue-800 text-white text-xs disabled:opacity-40"
                        onClick={() => setMatchPage(p => Math.max(0, p - 1))}
                        disabled={matchPage === 0}
                      >
                        Prev
                      </button>
                      <span className="text-xs text-blue-200">
                        Page {matchPage + 1} / {Math.ceil(playerData.recent_matches.length / 5)}
                      </span>
                      <button
                        className="px-2 py-1 rounded bg-blue-800 text-white text-xs disabled:opacity-40"
                        onClick={() => setMatchPage(p => p + 1)}
                        disabled={(matchPage + 1) * 5 >= playerData.recent_matches.length}
                      >
                        Next
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 z-20 bg-blue-950/95 rounded-xl flex flex-col items-center justify-start p-4 animate-fade-in">
                    <button
                      className="mb-4 px-3 py-1 rounded bg-blue-700 text-white text-xs self-end"
                      onClick={() => setShowDetailIndex(null)}
                    >
                      Close Details
                    </button>
                    <MatchHistoryItem
                      key={playerData.recent_matches[showDetailIndex]}
                      matchId={playerData.recent_matches[showDetailIndex]}
                      region={region}
                      riotId={riotId}
                      puuid={playerData.puuid}
                      index={showDetailIndex}
                    />
                  </div>
                )}
              </>
            ) : playerData ? (
              <div className="text-center py-4">
                <div className="text-3xl mb-2">📋</div>
                <p className="text-blue-200 text-xs">No recent match history found</p>
                <p className="text-gray-400 text-xs mt-1">
                  This player may not have played any recent games or matches might not be available.
                </p>
              </div>
            ) : (
              <div className="text-center py-4">
                <div className="text-3xl mb-2">🎯</div>
                <p className="text-blue-200 text-xs">Load player data to view recent match history and detailed timeline analysis</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AICoaching;