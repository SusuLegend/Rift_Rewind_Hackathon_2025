import React, { useState } from "react";
import LeagueMap from "./LeagueMap";
// If AIChatPanel is not imported here, we will use a custom event to communicate with it

export default function StartingWithLeague() {
  // Pro tips data
  const proTips = [
    { icon: "🎯", title: "Focus on CS" },
    { icon: "📍", title: "Map Awareness" },
    { icon: "🛡️", title: "Positioning" },
    { icon: "⚔️", title: "Trade Efficiently" },
    { icon: "�", title: "Ward Smart" },
    { icon: "🤝", title: "Team Play" }
  ];

  // Essential Knowledge data
  const essentialKnowledge = [
    { icon: "🌟", title: "Last Hitting" },
    { icon: "👁️", title: "Vision Control" },
    { icon: "⚔️", title: "Trading Stance" }
  ];

  // Key Objectives data
  const keyObjectives = [
    { icon: "�", title: "Dragons" },
    { icon: "👑", title: "Baron" },
    { icon: "🏰", title: "Towers" },
    { icon: "🔮", title: "Inhibitors" }
  ];

  // For hover state to show 'Get AI insight' for all button groups
  const [hoveredTip, setHoveredTip] = useState<number|null>(null);
  const [hoveredKnowledge, setHoveredKnowledge] = useState<number|null>(null);
  const [hoveredObjective, setHoveredObjective] = useState<number|null>(null);
  const [hoveredRole, setHoveredRole] = useState<number|null>(null);

  // Send message to AI chat panel via custom event
  function handleAIButton(title: string) {
    window.dispatchEvent(new CustomEvent("ai-chat-send", {
      detail: {
        mode: "normal",
        message: `Give more details about : ${title}`
      }
    }));
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="relative mb-8 p-6 bg-gradient-to-r from-blue-900/20 to-cyan-900/20 rounded-2xl border border-blue-500/30 backdrop-blur-sm">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-cyan-600/10 rounded-2xl"></div>
        <div className="relative z-10">
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 mb-2">
            🎮 LEAGUE OF LEGENDS GUIDE
          </h1>
          <p className="text-slate-300 text-lg">Master the Rift with interactive guides and strategic insights</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Interactive Map Section */}
        <div className="bg-gradient-to-br from-gray-900/50 to-slate-900/50 rounded-2xl border border-gray-700/50 backdrop-blur-sm overflow-hidden">
          <div className="p-6 border-b border-gray-700/50 bg-gradient-to-r from-blue-900/30 to-cyan-900/30">
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 flex items-center gap-2">
              🗺️ INTERACTIVE MAP
            </h2>
            <p className="text-slate-300 text-sm mt-1">Click on areas to learn about objectives and strategies</p>
          </div>
          <div className="p-6">
            <LeagueMap />
          </div>
        </div>

        {/* Learning Resources Section */}
        <div className="space-y-6">
          {/* Essential Knowledge as AI buttons */}
          <div className="bg-gradient-to-br from-yellow-900/30 to-orange-900/30 rounded-xl border border-yellow-500/30 p-2">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-xs font-bold text-white">📚</span>
              </div>
              <h3 className="text-base font-bold text-yellow-300">Essential Knowledge</h3>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {essentialKnowledge.map((item, idx) => (
                <button
                  key={item.title}
                  className="relative flex items-center gap-2 p-1.5 bg-gray-800/50 rounded-lg border border-yellow-500/20 w-full text-left focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-150"
                  onClick={() => handleAIButton(item.title)}
                  onMouseEnter={() => setHoveredKnowledge(idx)}
                  onMouseLeave={() => setHoveredKnowledge(null)}
                  tabIndex={0}
                  aria-label={`Get AI insight for ${item.title}`}
                >
                  <h4 className="font-semibold text-yellow-200 text-base flex items-center gap-2">
                    <span className="text-xs">{item.icon}</span> {item.title}
                  </h4>
                  {hoveredKnowledge === idx && (
                    <span className="absolute inset-0 flex items-center justify-center bg-yellow-900/90 bg-opacity-90 rounded-lg text-yellow-200 text-xs font-bold transition-all duration-150 z-10">
                      Get AI insight
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Map Objectives as AI buttons */}
          <div className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 rounded-xl border border-purple-500/30 p-2">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <span className="text-xs font-bold text-white">🎯</span>
              </div>
              <h3 className="text-base font-bold text-purple-300">Key Objectives</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {keyObjectives.map((item, idx) => (
                <button
                  key={item.title}
                  className="relative flex items-center gap-2 p-1.5 bg-gray-800/50 rounded-lg border border-purple-500/20 w-full text-left focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all duration-150"
                  onClick={() => handleAIButton(item.title)}
                  onMouseEnter={() => setHoveredObjective(idx)}
                  onMouseLeave={() => setHoveredObjective(null)}
                  tabIndex={0}
                  aria-label={`Get AI insight for ${item.title}`}
                >
                  <h4 className="font-semibold text-purple-200 text-base flex items-center gap-2">
                    <span className="text-xs">{item.icon}</span> {item.title}
                  </h4>
                  {hoveredObjective === idx && (
                    <span className="absolute inset-0 flex items-center justify-center bg-purple-900/90 bg-opacity-90 rounded-lg text-purple-200 text-xs font-bold transition-all duration-150 z-10">
                      Get AI insight
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Champion Roles as AI buttons */}
          <div className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 rounded-xl border border-green-500/30 p-2">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                <span className="text-xs font-bold text-white">⚡</span>
              </div>
              <h3 className="text-base font-bold text-green-300">Champion Roles</h3>
            </div>
            <div className="space-y-1">
              {[
                { icon: <span className="text-xs font-bold text-blue-400 w-8">TOP</span>, title: "Tanks & Fighters - Split push & teamfight frontline" },
                { icon: <span className="text-xs font-bold text-green-400 w-8">JGL</span>, title: "Junglers - Farm camps, gank lanes, secure objectives" },
                { icon: <span className="text-xs font-bold text-yellow-400 w-8">MID</span>, title: "Mages & Assassins - High damage, roam potential" },
                { icon: <span className="text-xs font-bold text-red-400 w-8">ADC</span>, title: "Marksmen - Late game damage dealers" },
                { icon: <span className="text-xs font-bold text-purple-400 w-8">SUP</span>, title: "Supports - Vision, utility, protect ADC" }
              ].map((role, idx) => (
                <button
                  key={role.title}
                  className="relative flex items-center gap-2 p-1 bg-gray-800/30 rounded-lg w-full text-left focus:outline-none focus:ring-2 focus:ring-green-400 transition-all duration-150"
                  onClick={() => handleAIButton(role.title)}
                  onMouseEnter={() => setHoveredRole(idx)}
                  onMouseLeave={() => setHoveredRole(null)}
                  tabIndex={0}
                  aria-label={`Get AI insight for ${role.title}`}
                >
                  <h4 className="font-semibold text-green-200 text-base flex items-center gap-2">
                    {role.icon} {role.title}
                  </h4>
                  {hoveredRole === idx && (
                    <span className="absolute inset-0 flex items-center justify-center bg-green-900/90 bg-opacity-90 rounded-lg text-green-200 text-xs font-bold transition-all duration-150 z-10">
                      Get AI insight
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pro Tips Section as AI buttons */}
      <div className="mt-8 bg-gradient-to-br from-cyan-900/30 to-blue-900/30 rounded-xl border border-cyan-500/30 p-2">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-6 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center">
            <span className="text-xs font-bold text-white">💡</span>
          </div>
          <div>
            <h2 className="text-base font-bold text-cyan-300">Pro Tips for Beginners</h2>
            <p className="text-slate-300 text-xs">Essential advice to improve your gameplay</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1.5">
          {proTips.map((tip, idx) => (
            <button
              key={tip.title}
              className={`relative p-1.5 bg-gray-800/50 rounded-lg border border-cyan-500/20 w-full text-left group focus:outline-none focus:ring-2 focus:ring-cyan-400 transition-all duration-150`}
              onClick={() => handleAIButton(tip.title)}
              onMouseEnter={() => setHoveredTip(idx)}
              onMouseLeave={() => setHoveredTip(null)}
              tabIndex={0}
              aria-label={`Get AI insight for ${tip.title}`}
            >
              <div className="flex items-center gap-1">
                <h4 className="font-semibold text-cyan-200 mb-1 text-base flex items-center gap-1">
                  <span>{tip.icon}</span> {tip.title}
                </h4>
              </div>
              {/* Hover overlay */}
              {hoveredTip === idx && (
                <span className="absolute inset-0 flex items-center justify-center bg-cyan-900/90 bg-opacity-90 rounded-lg text-cyan-200 text-xs font-bold transition-all duration-150 z-10">
                  Get AI insight
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}