"use client";
import { useEffect, useRef, useState } from "react";
import { Client, IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9081";
const WS_ENDPOINT = `${API}/ws`;
const SUB_TOPIC  = "/topic/global";
const PUB_DEST   = "/app/chat.global";

export type ChatMsg = { sender: string; content: string; timestamp?: string };

export type UseGlobalChatOpts = {
  username: string | null;
  token?: string | null;
};

export function useGlobalChat({ username, token }: UseGlobalChatOpts) {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [ready, setReady] = useState(false);
  const clientRef = useRef<Client | null>(null);

  // hooks/useGlobalChat.ts
useEffect(() => {
  if (!username) return;

  const client = new Client({
    webSocketFactory: () => new SockJS(WS_ENDPOINT),
    reconnectDelay: 3000,
    connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    onConnect: async () => {
      setReady(true);
      try {
        const res = await fetch(`${API}/api/chat/history/global`);
        const data = await res.json();
        setMessages(
          (data || []).map((d: any) => ({
            sender: d.sender,
            content: d.content,
            timestamp: d.timestamp ?? d.createdAt,
          }))
        );
      } catch {}
      client.subscribe(SUB_TOPIC, (msg: IMessage) => {
        try {
          const b = JSON.parse(msg.body);
          setMessages((prev) => [
            ...prev,
            {
              sender: b.sender ?? "anonymous",
              content: b.content,
              timestamp: b.timestamp ?? b.createdAt,
            },
          ]);
        } catch {}
      });
    },
    onWebSocketClose: () => setReady(false),
    onStompError: () => setReady(false),
  });

  client.activate();
  clientRef.current = client;

  // ✅ DO NOT return a Promise; "fire and forget"
  return () => {
    if (clientRef.current) {
      void clientRef.current.deactivate(); // or: clientRef.current.deactivate().catch(()=>{});
      clientRef.current = null;
    }
  };
}, [username, token]);

  const send = (content: string) => {
    const c = clientRef.current;
    if (!c || !c.connected || !username) return;
    c.publish({
      destination: PUB_DEST,
      body: JSON.stringify({ content, sender: username }),
    });
  };

  return { messages, send, ready };
}