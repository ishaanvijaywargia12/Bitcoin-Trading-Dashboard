// app/chat/global/page.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useGlobalChat } from "@/hooks/useGlobalChat";

type UiMessage = {
  id?: string | number;
  sender: string;
  content: string;
  timestamp?: string;
};

export default function GlobalChatPage() {
  const { username, token } = useAuth();
  const { messages, send, ready } = useGlobalChat({ username, token });
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  // normalize hook payload -> UI shape
  const viewMessages: UiMessage[] = useMemo(
    () =>
      (messages || []).map((m: any, i: number) => ({
        id: m.id ?? i,
        sender: m.sender ?? "anonymous",
        content: m.content,
        timestamp: m.timestamp ?? m.createdAt,
      })),
    [messages]
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [viewMessages]);

  if (!username) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-sm text-slate-600">Please sign in to use global chat.</div>
      </div>
    );
  }

  const handleSend = () => {
    const t = draft.trim();
    if (!t) return;
    send(t);
    setDraft("");
  };

  const ts = (s?: string) =>
    s ? new Date(s).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <h1 className="text-xl font-semibold text-gray-800">Global Chat</h1>
        <p className="text-sm text-gray-600">
          You are <span className="font-medium text-green-600">{username}</span>
        </p>
      </div>

      {/* Messages */}
     {/* Messages */}
<div className="flex-1 overflow-y-auto p-4 bg-gray-50">
  <div className="w-full space-y-4">
    {viewMessages.map((m, i) => {
      const mine = m.sender === username;
      return (
        <div
          key={(m.id ?? i) + String(m.timestamp ?? "")}
          className={`flex w-full ${mine ? "justify-end" : "justify-start"}`}
        >
          <div className={`max-w-[75%] ${mine ? "order-2" : "order-1"}`}>
            {/* 👇 sender name above the bubble */}
            <div
              className={`text-xs font-medium mb-1 px-1 ${
                mine ? "text-green-600 text-right" : "text-gray-600 text-left"
              }`}
            >
              {mine ? "You" : m.sender}
            </div>

            <div
              className={`rounded-2xl px-4 py-3 shadow-sm ${
                mine
                  ? "bg-green-500 text-white rounded-br-md"
                  : "bg-white text-gray-800 rounded-bl-md border border-gray-200"
              }`}
            >
              <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                {m.content}
              </div>
              <div
                className={`text-xs mt-1 ${
                  mine ? "text-green-100 text-right" : "text-gray-500 text-right"
                }`}
              >
                {ts(m.timestamp)}
              </div>
            </div>
          </div>
        </div>
      );
    })}

    {!viewMessages.length && (
      <div className="text-center py-12 text-gray-400">No messages yet</div>
    )}
    <div ref={endRef} />
  </div>
</div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="max-w-4xl">
          <div className="flex gap-3">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={!ready}
              placeholder={ready ? "Type a message…" : "Connecting…"}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={!ready || !draft.trim()}
              className="px-6 py-3 bg-green-500 text-white rounded-full hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}