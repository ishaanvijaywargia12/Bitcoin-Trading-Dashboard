// hooks/useChat.ts
"use client";
import { Client } from "@stomp/stompjs";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

export interface ChatMsg {
  id?: number;
  from: string;
  to: string;
  content: string;
  timestamp: string; // ISO
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9081";

export function useChat(otherUser: string | null) {
  const { username, token } = useAuth();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [ready, setReady] = useState(false);
  const clientRef = useRef<Client | null>(null);

  // Fetch history & connect
  useEffect(() => {
    if (!username || !otherUser) return;

    // History
    fetch(
      `${API_URL}/api/chat/history/private?user1=${encodeURIComponent(
        username
      )}&user2=${encodeURIComponent(otherUser)}`,
      { headers: authHeaders(token) }
    )
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((list: any[]) =>
        setMessages(
          list.map(m => normalize(m, username, otherUser))
        )
      )
      .catch(e => console.warn("History error", e));

    // STOMP
    const c = new Client({
      brokerURL: "ws://localhost:9081/ws-endpoint",
      connectHeaders: authHeaders(token),
      debug: () => {}
    });

    c.onConnect = () => {
      setReady(true);
      // Typical user queue (Spring adds session-specific queue)
      c.subscribe("/user/queue/messages", frame => {
        const raw = JSON.parse(frame.body);
        const norm = normalize(raw, username, otherUser);
        // Only append if message belongs to this conversation
        if (
          (norm.from === username && norm.to === otherUser) ||
          (norm.from === otherUser && norm.to === username)
        ) {
          setMessages(prev => [...prev, norm]);
        }
      });
    };

    c.onStompError = () => setReady(false);
    c.onWebSocketClose = () => setReady(false);

    c.activate();
    clientRef.current = c;

    return () => {
      setReady(false);
      c.deactivate();
      clientRef.current = null;
    };
  }, [username, otherUser, token]);

  // Send with optimistic UI
  function send(content: string) {
    if (!username || !otherUser) return;
    const msg: ChatMsg = {
      from: username,
      to: otherUser,
      content,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, msg]); // optimistic

    if (clientRef.current && ready) {
      clientRef.current.publish({
        destination: "/app/chat.private",
        body: JSON.stringify({ from: username, to: otherUser, content })
      });
    } else {
      console.warn("Not connected yet; message queued only in UI");
    }
  }

  return { messages, send, ready };
}

function authHeaders(token: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function normalize(raw: any, me: string, other: string): ChatMsg {
  return {
    id: raw.id,
    from: raw.from || raw.sender || raw.author || me,
    to: raw.to || raw.recipient || other,
    content: raw.content || raw.message || "",
    timestamp: raw.timestamp || new Date().toISOString()
  };
}