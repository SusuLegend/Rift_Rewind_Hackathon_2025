import React from "react";

export default function Navbar() {
  // Hydration-safe: Only render animated dot on client
  const isClient = typeof window !== "undefined";

  return (
    <nav className="w-full bg-gradient-to-r from-slate-900 via-gray-900 to-slate-900 border-b border-cyan-500/30 shadow-2xl backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-2">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-2">
          {/* Logo Section */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-sm font-black text-white">⚡</span>
              </div>
              {isClient && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900 animate-pulse"></div>
              )}
            </div>
            <div>
              <h1 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 tracking-wider">
                RIFT REWIND
              </h1>
              <p className="text-xs text-slate-400 font-semibold">AI-POWERED LEAGUE ASSISTANT</p>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => document.getElementById('starting-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-2 py-1 bg-gradient-to-r from-purple-600/80 to-pink-600/80 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-semibold rounded-md border border-purple-500/50 transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              🌟 Start
            </button>
            <button
              onClick={() => document.getElementById('coaching-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-2 py-1 bg-gradient-to-r from-blue-600/80 to-cyan-600/80 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-semibold rounded-md border border-blue-500/50 transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              🎯 Coach
            </button>
            <button
              onClick={() => document.getElementById('compare-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-2 py-1 bg-gradient-to-r from-green-600/80 to-emerald-600/80 hover:from-green-500 hover:to-emerald-500 text-white text-xs font-semibold rounded-md border border-green-500/50 transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              👥 Compare
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}