"use client";
import React, { useState } from "react";
import Navbar from "./components/Navbar";
import StartingWithLeague from "./components/StartingWithLeague";
import AICoaching from "./components/AICoaching";
import CompareWithFriends from "./components/CompareWithFriends";
import AIChatPanel from "./components/AIChatPanel";

import type { Message } from "./components/AIChatPanel";

export default function HomePage() {
  // Centralized chat state for AI chat panel
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! I'm your League of Legends AI Assistant. Ask me anything about your stats, coaching, or comparisons!" }
  ]);
  const [loading, setLoading] = useState(false);
  const handleSend = React.useCallback(
    async (userMessage: string) => {
      setLoading(true);
      const newMessages: Message[] = [...messages, { role: "user", content: userMessage }];
      setMessages(newMessages);
      try {
        const res = await fetch("http://127.0.0.1:5000/api/bedrock-insight", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "normal",
            player_data_json: null,
            champion_name: null,
            match_data_json: null,
            player_puuid: null,
            player1_data_json: null,
            player2_data_json: null,
            player1_name: null,
            player2_name: null,
            messages: newMessages
          })
        });
        const data = await res.json();
        if (data && data.messages) {
          setMessages(data.messages as Message[]);
        } else {
          setMessages([...newMessages, { role: "assistant", content: "Sorry, I couldn't get a response from the AI." }]);
        }
      } catch {
        setMessages([...newMessages, { role: "assistant", content: "Error contacting AI backend." }]);
      }
      setLoading(false);
    },
    [messages]
  );

  // Listen for Pro Tip AI button events
  React.useEffect(() => {
    function onProTipAI(e: Event) {
      const custom = e as CustomEvent;
      if (custom.detail && custom.detail.message) {
        handleSend(custom.detail.message);
      }
    }
    window.addEventListener("ai-chat-send", onProTipAI);
    return () => window.removeEventListener("ai-chat-send", onProTipAI);
  }, [messages, handleSend]);

  return (
    <div className="min-h-screen w-full">
      <Navbar />
      <main className="flex flex-row gap-0 items-stretch w-full max-w-screen-2xl mx-auto">
        {/* Left: Info (60%) - scrollable only */}
        <div
          className="w-full md:w-3/5 flex flex-col overflow-y-auto max-h-screen custom-scrollbar"
          style={{ scrollbarGutter: 'stable' }}
        >
          <div className="w-full flex flex-col items-center">
            <h1 className="text-4xl md:text-5xl font-bold text-yellow-400 tracking-widest font-lol text-center">
              Welcome to Rift Rewind
            </h1>
            <p className="text-lg text-blue-200 tracking-wide font-semibold uppercase text-center">
              Your League of Legends AI Assistant
            </p>
          </div>
          <div id="starting-section">
            <StartingWithLeague />
          </div>
          <div id="coaching-section">
            <AICoaching sendToChat={handleSend} />
          </div>
          <div id="compare-section">
            <CompareWithFriends sendToChat={handleSend} />
          </div>
        </div>
        {/* Right: AI Chat (40%) - shorter and more transparent */}
        <div className="hidden md:block w-2/5 flex items-end mt-8 mx-2">
          <div className="w-full " style={{ maxHeight: '80vh' }}>
            <AIChatPanel messages={messages} onSend={handleSend} loading={loading} customClassName="bg-black/40 backdrop-blur-md rounded-2xl shadow-lg" />
          </div>
        </div>
      </main>
    </div>
  );
}
