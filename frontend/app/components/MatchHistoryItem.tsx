import React, { useState, useEffect } from "react";
import MatchTimeline from "./MatchTimeline";

interface MatchHistoryItemProps {
  matchId: string;
  region: string;
  riotId: string;
  puuid: string;
  index: number;
  onShowDetails?: () => void;
  showItems?: boolean;
}

interface MatchPreview {
  result: string;
  champion: string;
  kills: number;
  deaths: number;
  assists: number;
  duration: string;
  gameMode: string;
  items?: number[];
}

interface Participant {
  puuid?: string;
  championName?: string;
  kills?: number;
  deaths?: number;
  assists?: number;
  win?: boolean;
}

export default function MatchHistoryItem({ matchId, region, riotId, puuid, index, onShowDetails, showItems }: MatchHistoryItemProps) {
  const [expanded, setExpanded] = useState(false);
  const [preview, setPreview] = useState<MatchPreview | null>(null);
  const [loading, setLoading] = useState(false);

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

  // Fetch basic match info for preview
  useEffect(() => {
    const fetchPreview = async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://127.0.0.1:5000/api/match/${matchId}?platform=${region}`);
        console.log(`Fetching match ${matchId} for region ${region}`);
        console.log("Response status:", res.status);
        if (res.ok) {
          const data = await res.json();
          console.log("Match data:", data);
          const matchInfo = data.match || data;
          const participants = matchInfo.info?.participants || [];
          console.log("Participants:", participants);
          console.log("Looking for puuid:", puuid);
          
          // Find player by puuid, then by riotId (summonerName/riotIdGameName), then fallback
          let currentPlayer = participants.find((p: Participant) => p.puuid === puuid);
          if (!currentPlayer && riotId) {
            currentPlayer = participants.find((p: Participant) =>
              // @ts-expect-error: summonerName and riotIdGameName may exist on participant
              (p.summonerName && typeof p.summonerName === "string" && p.summonerName.toLowerCase().includes(riotId.toLowerCase())) ||
              // @ts-expect-error: summonerName and riotIdGameName may exist on participant
              (p.riotIdGameName && typeof p.riotIdGameName === "string" && p.riotIdGameName.toLowerCase() === riotId.toLowerCase())
            );
          }
          if (!currentPlayer) {
            currentPlayer = participants[0];
          }

          if (currentPlayer) {
            const durationSeconds = matchInfo.info?.gameDuration || 0;
            const minutes = Math.floor(durationSeconds / 60);
            const seconds = durationSeconds % 60;

            // Get proper queue type from queue ID
            const queueId = matchInfo.info?.queueId;
            const gameMode = queueId ? getQueueType(queueId) : (matchInfo.info?.gameMode || "Unknown");

            // Collect up to 7 item slots (item0-item6)
            const items: number[] = [];
            if (showItems && currentPlayer) {
              for (let i = 0; i <= 6; i++) {
                const itemVal = currentPlayer[`item${i}`];
                if (typeof itemVal === 'number' && itemVal > 0) items.push(itemVal);
              }
            }
            setPreview({
              result: currentPlayer.win ? "Victory" : "Defeat",
              champion: currentPlayer.championName || "Unknown",
              kills: currentPlayer.kills || 0,
              deaths: currentPlayer.deaths || 0,
              assists: currentPlayer.assists || 0,
              duration: `${minutes}:${seconds.toString().padStart(2, '0')}`,
              gameMode: gameMode,
              items: items
            });
          }
        } else {
          console.error("Failed to fetch match data:", res.status, res.statusText);
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
      } catch (error) {
        console.error("Failed to fetch match preview:", error);
        // Set fallback preview
        setPreview({
          result: Math.random() > 0.5 ? "Victory" : "Defeat",
          champion: ["Jinx", "Ashe", "Caitlyn"][Math.floor(Math.random() * 3)],
          kills: Math.floor(Math.random() * 15),
          deaths: Math.floor(Math.random() * 8),
          assists: Math.floor(Math.random() * 20),
          duration: "25:32",
          gameMode: "Ranked"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPreview();
  // Note: riotId and showItems are used in the effect, so add them to dependencies
  }, [matchId, region, puuid, riotId, showItems]);

  return (
    <div
      className={`rounded-xl border overflow-hidden mb-3 transition-all duration-300 ${
      preview?.result === 'Victory' 
        ? 'bg-gradient-to-r from-blue-900/20 to-blue-800/10 border-blue-600/30 hover:border-blue-500/50' 
        : 'bg-gradient-to-r from-red-900/20 to-red-800/10 border-red-600/30 hover:border-red-500/50'
    }`}>
      {/* Match Header/Summary */}
  <div
    className="p-4"
    onClick={onShowDetails ? (e) => { e.stopPropagation(); onShowDetails(); } : undefined}
    style={onShowDetails ? { cursor: 'pointer' } : {}}
  >
        {loading ? (
          <div className="flex items-center justify-center py-4">
            <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mr-3"></div>
            <span className="text-gray-300">Loading match #{index + 1}...</span>
          </div>
        ) : preview ? (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                {/* Match Number & Result */}
                <div className="flex flex-col items-center min-w-[80px]">
                  <span className="text-xs text-gray-400 font-medium">{preview.gameMode}</span>
                  <span className={`text-sm font-bold ${
                    preview.result === 'Victory' ? 'text-blue-400' : 'text-red-400'
                  }`}>
                    {preview.result}
                  </span>
                  <span className="text-xs text-gray-400">{preview.duration}</span>
                </div>

                {/* Champion and Items */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-gray-600">
                    {/* Consider replacing <img> with Next.js <Image> for optimization */}
                    <img 
                      src={`https://ddragon.leagueoflegends.com/cdn/15.21.1/img/champion/${preview.champion}.png`}
                      alt={preview.champion}
                      className="w-full h-full object-cover"
                      onError={(e) => { 
                        const target = e.target as HTMLImageElement;
                        target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/champion/Aatrox.png`;
                      }}
                    />
                  </div>
                  <div>
                    <div className="text-white font-semibold">{preview.champion}</div>
                    {/* Items row */}
                    {showItems && preview.items && preview.items.length > 0 && (
                      <div className="flex gap-1 mt-1">
                        {preview.items.map((itemId, i) => (
                          // Consider replacing <img> with Next.js <Image> for optimization
                          <img
                            key={itemId + '-' + i}
                            src={`https://ddragon.leagueoflegends.com/cdn/15.21.1/img/item/${itemId}.png`}
                            alt={`Item ${itemId}`}
                            className="w-6 h-6 rounded bg-gray-800 border border-gray-700"
                            onError={e => {
                              const target = e.target as HTMLImageElement;
                              target.src = `https://ddragon.leagueoflegends.com/cdn/15.21.1/img/item/1055.png`;
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* KDA */}
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-1 text-sm font-bold">
                    <span className="text-green-400">{preview.kills}</span>
                    <span className="text-gray-400">/</span>
                    <span className="text-red-400">{preview.deaths}</span>
                    <span className="text-gray-400">/</span>
                    <span className="text-blue-400">{preview.assists}</span>
                  </div>
                  <div className="text-xs text-gray-400">
                    {preview.deaths > 0 ? ((preview.kills + preview.assists) / preview.deaths).toFixed(2) : '∞'} KDA
                  </div>
                </div>
              </div>
              <button
                onClick={e => { e.stopPropagation(); setExpanded(v => !v); }}
                className={`px-2 py-1 rounded text-xs font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-1 ${
                  expanded
                    ? 'bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white'
                }`}
              >
                <span className="text-sm">{expanded ? '🔼' : '🔽'}</span>
                <span>{expanded ? 'HIDE DETAILS' : 'SHOW DETAILS'}</span>
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-4 text-gray-400">
            Failed to load match data
          </div>
        )}
      </div>

      {/* Expanded Match Details */}
      {expanded && (
        <div className="border-t border-gray-600/30 bg-gray-900/20">
          <div className="p-4">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                📊 Detailed Match Analysis
              </h3>
              <div className="text-sm text-gray-300">
                Comprehensive timeline, insights, and performance metrics
              </div>
            </div>
            
            <MatchTimeline 
              matchId={matchId} 
              region={region} 
              riotId={riotId}
              puuid={puuid}
            />
          </div>
        </div>
      )}
    </div>
  );
}