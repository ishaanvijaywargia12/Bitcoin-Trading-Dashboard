import GlobalChat from "@/components/GlobalChat";

export default function GlobalChatPage() {
  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold mb-4">Global Chat</h1>
      <div className="h-[600px]">
        <GlobalChat />
      </div>
    </div>
  );
}