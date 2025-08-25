// components/ChatInterface.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Send, Users, Plus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useChat } from "@/hooks/useChat";

type UiMessage = { sender: string; content: string; timestamp?: string };
type Contact   = { id: number; username: string; email: string };
type UserRow   = { id: number; username: string; email: string };

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9081";

export default function ChatInterface() {
  const { username, token } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [active, setActive]   = useState<Contact | null>(null);
  const [draft, setDraft]     = useState("");

  // Add-people panel
  const [showAdd, setShowAdd] = useState(false);
  const [query, setQuery]     = useState("");
  const [results, setResults] = useState<UserRow[]>([]);
  const [adding, setAdding]   = useState(false);
  const [flash, setFlash]     = useState<{ kind: "ok" | "warn" | "err"; msg: string } | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);

  const authFetch = async (url: string, init: RequestInit = {}) =>
    fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers || {}),
      },
    });

  // Load existing contacts
  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const list: Contact[] = await authFetch(`${API}/api/contacts`).then(r => (r.ok ? r.json() : []));
        setContacts(list);
        if (!active && list.length) setActive(list[0]);
      } catch {}
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // --- Robust user search ---
  async function findUsers(q: string): Promise<UserRow[]> {
    const lowerMe = (username ?? "").toLowerCase();

    // helpers normalize any shape to {id, username, email}[]
    const norm = (arr: any[]): UserRow[] =>
      (arr || [])
        .map((u: any, i: number) => ({
          id: u.id ?? i,
          username: u.username ?? u.name ?? "",
          email: u.email ?? u.login ?? u.username ?? "",
        }))
        .filter(u => !!u.email && u.email.toLowerCase() !== lowerMe);

    // try a few likely endpoints
    const candidates = [
      `${API}/api/users/search?q=${encodeURIComponent(q)}`,
      `${API}/api/users?email=${encodeURIComponent(q)}`,
      `${API}/api/users/by-email?email=${encodeURIComponent(q)}`,
      `${API}/api/users/find?email=${encodeURIComponent(q)}`,
    ];

    for (const url of candidates) {
      try {
        const res = await authFetch(url);
        if (!res.ok) continue;
        const data = await res.json();
        if (Array.isArray(data)) {
          const rows = norm(data);
          if (rows.length) return rows;
        } else if (data && typeof data === "object") {
          // maybe single object returned
          const row = norm([data]);
          if (row.length) return row;
        }
      } catch {
        // keep trying
      }
    }
    return [];
  }

  // Debounced search
  useEffect(() => {
    const t = setTimeout(async () => {
      const q = query.trim();
      setFlash(null);
      if (!q) {
        setResults([]);
        return;
      }
      try {
        const rows = await findUsers(q);
        setResults(rows);
        if (!rows.length) setFlash(null); // show “No users found” box below
      } catch {
        setResults([]);
        setFlash({ kind: "err", msg: "Search failed" });
      }
    }, 250);
    return () => clearTimeout(t);
  }, [query, username, token]);

  const alreadyInContacts = (email: string) =>
    contacts.some(c => c.email.toLowerCase() === email.toLowerCase());

  const exactHit = useMemo(
    () => results.find(r => r.email.toLowerCase() === query.trim().toLowerCase()),
    [results, query]
  );

  // Add contact by email (works even if search list is empty;
  // backend decides if the user exists)
  const addByEmail = async (email: string) => {
    if (alreadyInContacts(email)) {
      setFlash({ kind: "warn", msg: "Already in your contacts" });
      return;
    }
    setAdding(true);
    try {
      const res = await authFetch(`${API}/api/contacts`, {
        method: "POST",
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        // 404/400 -> no such user; anything else -> generic error
        const txt = (await res.text().catch(() => "")) || "";
        const noSuch = res.status === 404 || /not\s*found/i.test(txt);
        throw new Error(noSuch ? "NO_SUCH_USER" : "ADD_FAILED");
      }

      const list: Contact[] = await authFetch(`${API}/api/contacts`).then(r => (r.ok ? r.json() : []));
      setContacts(list);
      const added = list.find(c => c.email.toLowerCase() === email.toLowerCase());
      if (added) setActive(added);

      setFlash({ kind: "ok", msg: `Added ${email}` });
      setQuery("");
      setResults([]);
      setShowAdd(false);
    } catch (e: any) {
      setFlash(
        e?.message === "NO_SUCH_USER"
          ? { kind: "err", msg: "No such user" }
          : { kind: "err", msg: "Could not add user" }
      );
    } finally {
      setAdding(false);
    }
  };

  // Private chat hook (keyed by the contact's email)
  const otherKey = active?.email ?? "";
  const { messages, send, ready } = useChat(otherKey);

  // Normalize messages -> UI
  const uiMessages: UiMessage[] = useMemo(
    () =>
      (messages || []).map((m: any) => ({
        sender: m.sender ?? m.from ?? "anonymous",
        content: m.content,
        timestamp: m.timestamp ?? m.createdAt,
      })),
    [messages]
  );

  // Auto-scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [uiMessages]);

  if (!username) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-sm text-slate-600">Please sign in to chat.</div>
      </div>
    );
  }

  const formatTs = (s?: string) =>
    s ? new Date(s).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

  const handleSend = () => {
    const t = draft.trim();
    if (!t) return;
    send(t);
    setDraft("");
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-100">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">Direct Messages</h2>
              <p className="text-xs text-gray-600">
                Logged in as <span className="font-medium text-green-600">{username}</span>
              </p>
            </div>
            <button
              onClick={() => {
                setShowAdd(v => !v);
                setFlash(null);
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-slate-100 hover:bg-slate-200 border"
              title="Add people"
            >
              <Plus size={14} /> Add
            </button>
          </div>

          {/* Add people panel */}
          {showAdd && (
            <div className="mt-3 space-y-2">
              <div className="flex gap-2">
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search email…"
                  className="w-full text-sm px-3 py-2 border rounded"
                />
                <button
                  disabled={!query.trim() || adding}
                  onClick={() => addByEmail(query.trim())}
                  className="px-3 py-2 text-sm rounded bg-green-500 text-white disabled:opacity-50"
                >
                  {adding ? "Adding…" : "Add"}
                </button>
              </div>

              {flash && (
                <div
                  className={`text-xs px-2 py-1 rounded ${
                    flash.kind === "ok"
                      ? "bg-green-50 text-green-700"
                      : flash.kind === "warn"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {flash.msg}
                </div>
              )}

              <div className="max-h-48 overflow-y-auto border rounded">
                {results.length === 0 && query.trim() ? (
                  <div className="p-3 text-xs text-slate-500">No users found</div>
                ) : (
                  results.map(u => {
                    const inList = alreadyInContacts(u.email);
                    return (
                      <div
                        key={u.id}
                        className="flex items-center justify-between px-3 py-2 text-sm hover:bg-slate-50"
                      >
                        <div className="min-w-0">
                          <div className="font-medium truncate">{u.email}</div>
                          <div className="text-xs text-slate-500 truncate">{u.username}</div>
                        </div>
                        <button
                          disabled={adding || inList}
                          onClick={() => addByEmail(u.email)}
                          className={`ml-3 px-2 py-1 rounded border text-xs ${
                            inList ? "opacity-50 cursor-not-allowed" : "bg-white hover:bg-slate-100"
                          }`}
                          title={inList ? "Already added" : "Add to contacts"}
                        >
                          {inList ? "Added" : "Add"}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Contact list */}
        <div className="flex-1 p-3 space-y-2 overflow-y-auto">
          {contacts.map(c => (
            <button
              key={c.id}
              onClick={() => setActive(c)}
              className={`w-full text-left p-3 rounded-lg transition ${
                active?.id === c.id
                  ? "bg-green-100 text-green-800 border border-green-200"
                  : "bg-gray-50 text-gray-700 hover:bg-gray-100"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${active?.id === c.id ? "bg-green-500" : "bg-gray-400"}`} />
                <div className="truncate">
                  <div className="font-medium truncate">{c.username || c.email}</div>
                  <div className="text-xs text-slate-500 truncate">{c.email}</div>
                </div>
              </div>
            </button>
          ))}
          {!contacts.length && (
            <div className="text-xs text-slate-500 px-1">
              No contacts yet. Click <b>Add</b> to start.
            </div>
          )}
        </div>

        <div className="p-3 border-t border-gray-200 flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Users size={16} />
            <span>{contacts.length + 1} in list</span>
          </div>
          <Link href="/chat/global" className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 border text-slate-800">
            Global chat
          </Link>
        </div>
      </aside>

      {/* Chat area */}
      <section className="flex-1 flex flex-col">
        <div className="bg-white border-b border-gray-200 p-4">
          <h1 className="text-xl font-semibold text-gray-800">
            {active ? `Chat with ${active.username || active.email}` : "Select a user"}
          </h1>
          <p className="text-sm text-gray-600">
            You are <span className="font-medium text-green-600">{username}</span>
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          <div className="space-y-4 w-full">
            {uiMessages.map((m, i) => {
              const mine = m.sender === username;
              return (
                <div key={(m.timestamp ?? "") + i} className={`flex w-full ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] ${mine ? "order-2" : "order-1"}`}>
                    <div className={`text-xs font-medium mb-1 px-1 ${mine ? "text-green-600 text-right" : "text-gray-600 text-left"}`}>
                      {mine ? "You" : m.sender}
                    </div>
                    <div className={`rounded-2xl px-4 py-3 shadow-sm ${
                      mine ? "bg-green-500 text-white rounded-br-md" : "bg-white text-gray-800 rounded-bl-md border border-gray-200"
                    }`}>
                      <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">{m.content}</div>
                      <div className={`text-xs mt-1 ${mine ? "text-green-100 text-right" : "text-gray-500 text-right"}`}>
                        {formatTs(m.timestamp)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            {!uiMessages.length && (
              <div className="text-center py-12 text-gray-400">No messages yet</div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <div className="bg-white border-t border-gray-200 p-4">
          <div className="max-w-4xl">
            <div className="flex gap-4">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                disabled={!ready || !active}
                placeholder={ready ? (active ? `Message ${active.username || active.email}…` : "Pick someone to chat") : "Connecting…"}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={!ready || !draft.trim() || !active}
                className="px-6 py-3 bg-green-500 text-white rounded-full hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 flex items-center gap-2"
              >
                <Send size={18} />
                <span>Send</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}