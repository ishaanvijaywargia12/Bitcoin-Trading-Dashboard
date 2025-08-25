"use client";
import { useState } from "react";

export interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export default function ChatInput({ onSend, disabled, placeholder }: ChatInputProps) {
  const [text, setText] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const t = text.trim();
        if (!t || disabled) return;
        onSend(t);
        setText("");
      }}
      className="flex border-t p-2 gap-2"
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={!!disabled}
        placeholder={placeholder ?? "Type a message…"}
        className="flex-1 border rounded px-3 py-2 text-sm outline-none"
      />
      <button
        type="submit"
        disabled={!!disabled || !text.trim()}
        className="px-4 py-2 bg-orange-500 text-white rounded disabled:opacity-50 text-sm"
      >
        Send
      </button>
    </form>
  );
}