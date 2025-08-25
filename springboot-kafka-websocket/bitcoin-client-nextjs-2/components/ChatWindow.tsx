// components/ChatWindow.tsx
"use client";
import { useEffect, useRef } from "react";

export type ChatMessage = {
  sender: string;
  content: string;
  timestamp?: string;
};

interface ChatWindowProps {
  messages: ChatMessage[];
  currentUser: string;
}

export default function ChatWindow({ messages, currentUser }: ChatWindowProps) {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fmt = (ts?: string) =>
    ts ? new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

  return (
    <div className="flex-1 overflow-y-auto p-4 bg-gray-50 min-h-0">
      <div className="max-w-4xl mx-auto space-y-4">
        {messages.map((m, i) => {
          const mine = m.sender === currentUser;
          return (
            <div key={`${m.timestamp ?? ""}-${i}`} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] ${mine ? "order-2" : "order-1"}`}>
                <div className={`text-xs font-medium mb-1 px-1 ${mine ? "text-green-600 text-right" : "text-gray-600 text-left"}`}>
                  {mine ? "You" : m.sender}
                </div>
                <div className={`rounded-2xl px-4 py-3 shadow-sm relative ${
                  mine ? "bg-green-500 text-white rounded-br-md" : "bg-white text-gray-800 rounded-bl-md border border-gray-200"
                }`}>
                  <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">{m.content}</div>
                  {m.timestamp && (
                    <div className={`text-xs mt-1 ${mine ? "text-green-100 text-right" : "text-gray-500 text-right"}`}>
                      {fmt(m.timestamp)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-2">No messages yet</div>
            <div className="text-gray-300 text-sm">Start the conversation!</div>
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}