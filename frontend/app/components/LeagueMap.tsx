import React, { useState } from "react";

export default function LeagueMap() {
  const [selectedArea, setSelectedArea] = useState<string | null>(null);

  const mapAreas = {
    "Blue Top Side": "Blue team's top jungle area. Contains gromp and blue buff for top side control.",
    "Top Lane Bush": "Brush areas in top lane. Key for ganks, escapes, and vision control.",
    "Top River": "Upper river area near baron. Important for roaming and baron vision.",
    "Red Top Side": "Red team's top jungle. Contains krugs and access to baron pit.",
    "Baron Pit": "Home of Baron Nashor. Most powerful neutral objective in the game.",
    
    "Blue Jungle": "Blue team's main jungle area. Contains wolves and other camps for farming.",
    "Top Lane": "Solo lane for tanks/fighters. Long lane perfect for split pushing and teleport plays.",
    "Mid River": "Central river area. Most contested zone for vision and roaming.",
    "Red Jungle": "Red team's main jungle. Mirror of blue jungle with neutral camps.",
    "Red Top Bush": "Red team's top side brush areas for ambushes and vision.",
    
    "Blue Side Mid": "Blue team's side of mid lane. Safest area for blue team's mid laner.",
    "Mid Lane": "Shortest lane in the center. Home to mages and assassins with high roam potential.",
    "River Center": "Heart of the map. Key area for vision control and objective fights.",
    "Mid Lane Red": "Red team's side of mid lane. Red team's mid laner's safe zone.",
    "Red Side Mid": "Red team's mid jungle entrance. Important for mid-jungle coordination.",
    
    "Blue Bot Jungle": "Blue team's bottom jungle. Contains red buff and raptors.",
    "Bot River": "Bottom river near dragon pit. Crucial for dragon control and bot lane roams.",
    "Dragon Pit": "Home to elemental dragons. Each provides permanent team-wide buffs.",
    "Red Bot Jungle": "Red team's bottom jungle area. Contains blue buff and gromp.",
    "Tri-Bush": "Three-way intersection brush. High-traffic area for ganks and escapes.",
    
    "Blue Bot Side": "Blue team's bottom side. Safe farming area for blue team's bot lane.",
    "Bot Lane": "Duo lane with ADC and Support. Critical for late game team fighting power.",
    "Bot River Bush": "Brush in bottom river. Key for dragon vision and bot lane engages.",
    "Red Bot Lane": "Red team's bot lane area. Mirror of blue bot with same strategic importance.",
    "Red Bot Side": "Red team's bottom side jungle entrance and safe zone."
  };

  return (
    <div className="bg-black/70 border-2 border-blue-700 rounded-xl shadow-lg p-2 max-w-screen-sm mx-auto w-full">
      <h3 className="text-base font-bold text-blue-300 mb-1 font-lol">Summoner&#39;s Rift</h3>
      <div className="relative">
        <img
          src="https://ddragon.leagueoflegends.com/cdn/6.8.1/img/map/map11.png"
          alt="Summoner's Rift"
          className="w-full max-w-xs h-48 rounded-lg border border-blue-400 shadow mx-auto"
        />
        {/* Interactive overlay areas */}
        <div className="absolute inset-0 grid grid-cols-5 grid-rows-5 gap-0.5 p-0.5">
          {Object.entries(mapAreas).map(([area]) => (
            <div
              key={area}
              className="relative cursor-pointer hover:bg-blue-500/20 rounded transition-colors border border-transparent hover:border-blue-400/30"
              onClick={() => setSelectedArea(selectedArea === area ? null : area)}
              title={area}
              style={{ minHeight: 0 }}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[8px] font-bold text-white bg-black/70 px-0.5 py-0.5 rounded opacity-0 hover:opacity-100 transition-opacity text-center leading-tight">
                  {area.split(' ').map((word, i) => (
                    <div key={i}>{word}</div>
                  ))}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Information Panel */}
      <div className="mt-2">
        {selectedArea ? (
          <div className="bg-gray-800 p-2 rounded-lg">
            <h4 className="text-blue-300 font-semibold mb-0.5 text-xs">{selectedArea}</h4>
            <p className="text-blue-200 text-xs">{mapAreas[selectedArea as keyof typeof mapAreas]}</p>
          </div>
        ) : (
          <div className="bg-gray-800/50 p-2 rounded-lg">
            <p className="text-blue-200 text-xs">
              🖱️ <strong>Click on different areas of the map</strong> to learn about jungle camps, objectives, and lane strategies.
            </p>
            <div className="mt-1 grid grid-cols-2 gap-0.5 text-[10px]">
              <div className="text-yellow-300">🟡 Major Objectives</div>
              <div className="text-green-300">🟢 Jungle Areas</div>
              <div className="text-blue-300">🔵 Lane Zones</div>
              <div className="text-purple-300">🟣 River & Brushes</div>
            </div>
          </div>
        )}
      </div>
      {/* Quick Tips */}
      <div className="mt-1 text-[10px] text-gray-400">
        <p>💡 <strong>Pro tip:</strong> Vision control in river and enemy jungle is crucial for map awareness and objective control.</p>
      </div>
    </div>
  );
}