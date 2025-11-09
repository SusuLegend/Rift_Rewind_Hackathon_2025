import React, { useState, useRef, useEffect } from "react";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AIChatPanelProps {
  messages: Message[];
  onSend: (message: string) => void;
  loading?: boolean;
}

interface AIChatPanelExtraProps extends AIChatPanelProps {
  customClassName?: string;
}

const AIChatPanel: React.FC<AIChatPanelExtraProps> = ({ messages, onSend, loading, customClassName }) => {
  const [input, setInput] = useState("");
  const [localMessages, setLocalMessages] = useState<Message[]>(messages || []);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [localMessages]);

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = input.trim();
    if (!prompt) return;
    setLocalMessages(prev => [...prev, { role: "user", content: prompt }]);
    setInput("");
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/bedrock-insight`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "chat", messages: [...localMessages, { role: "user", content: prompt }] })
      });
      const data = await res.json();
      const aiMsg = data.insight || data.result || data.message || JSON.stringify(data);
      setLocalMessages(prev => [...prev, { role: "assistant", content: aiMsg }]);
    } catch (err) {
      setLocalMessages(prev => [...prev, { role: "assistant", content: "[Error: Failed to get AI response]" }]);
    }
    setIsLoading(false);
  };
  return (
    <div
      className={`flex flex-col border-l border-gray-800 p-0 ${customClassName || "bg-gradient-to-br from-gray-900/80 to-black/90"}`}
      style={{ height: '80vh', minHeight: 320, maxHeight: 640, opacity: 0.92 }}
    >
      <div className="flex-shrink-0 px-6 pt-6 pb-2 border-b border-gray-800">
        <h2 className="text-2xl font-bold text-yellow-300">AI Chat</h2>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {localMessages.length === 0 && (
          <div className="text-gray-300 text-center opacity-70 mt-12">No messages yet. Start a conversation!</div>
        )}
        {localMessages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow-lg whitespace-pre-wrap ${
              msg.role === "user"
                ? "bg-blue-700 text-white rounded-br-none"
                : "bg-green-800/80 text-green-100 rounded-bl-none"
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSend} className="flex-shrink-0 flex items-center gap-2 px-6 py-4 border-t border-gray-800 bg-black/60">
        <input
          type="text"
          className="flex-1 rounded-lg bg-gray-800/80 text-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          placeholder="Type your message..."
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={isLoading}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-yellow-500 hover:bg-yellow-400 text-black font-bold disabled:bg-gray-600"
          disabled={isLoading || !input.trim()}
        >
          {isLoading ? "..." : "Send"}
        </button>
      </form>
    </div>
  );
};

export default AIChatPanel;
