// app/chat/[user].tsx
"use client";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ChatWindow from "@/components/ChatWindow";
import ChatInput from "@/components/ChatInput";
import { useChat } from "@/hooks/useChat";

export default function ChatPage() {
  const { user } = useParams<{ user: string }>();
  const otherUser = user;
  const { username } = useAuth();

  if (!otherUser) return <div className="p-4 text-red-500">Invalid chat user</div>;

  const { messages, send, ready } = useChat(otherUser);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <ChatWindow
        messages={messages.map((m: any) => ({
          sender: m.sender ?? m.from ?? "unknown",
          content: m.content,
          timestamp: m.timestamp ?? new Date().toISOString(),
        }))}
        currentUser={username ?? ""}
      />
      <ChatInput
        onSend={(txt) => { const t = txt.trim(); if (t) send(t); }}
        disabled={!ready}
        placeholder={ready ? `Message ${otherUser}…` : "Connecting…"}
      />
    </div>
  );
}