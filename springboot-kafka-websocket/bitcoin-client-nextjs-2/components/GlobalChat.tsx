// components/ui/GlobalChat.tsx  (or your app/chat/global/page.tsx)
// use whichever file you’re actually rendering
"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useGlobalChat } from "@/hooks/useGlobalChat";
import ChatWindow from "@/components/ChatWindow";
import ChatInput from "@/components/ChatInput";

export default function GlobalChat() {
  const { username, token } = useAuth();
  const { messages, send, ready } = useGlobalChat({ username, token });
  const [pending, setPending] = useState("");

  if (!username) {
    return <div className="p-6 text-center text-sm">Please sign in to use global chat.</div>;
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] border rounded">
      <ChatWindow messages={messages} currentUser={username} />
      <div className="border-t">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const t = pending.trim();
            if (t) {
              send(t);
              setPending("");
            }
          }}
          className="flex p-2 gap-2"
        >
          <input
            value={pending}
            disabled={!ready}
            onChange={(e) => setPending(e.target.value)}
            placeholder={ready ? "Type a message…" : "Connecting…"}
            className="flex-1 border rounded px-3 py-2 text-sm outline-none"
          />
          <button
            disabled={!ready || !pending.trim()}
            className="px-4 py-2 bg-orange-500 text-white rounded disabled:opacity-50 text-sm"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}