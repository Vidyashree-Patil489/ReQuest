import { useState, useRef, useEffect } from "react";
import { X, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

interface Message { role: "user" | "assistant"; content: string }

function generateSessionId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function OwlChatbot({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const sessionIdRef = useRef(generateSessionId());

  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hoot hoot! 🦉 I'm Wise Owl! Ask me anything about children's rights — education, health, identity, safety or the courtroom! ✨" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  async function saveChatMessage(role: "user" | "assistant", message: string) {
    if (!user) return;
    await supabase.from("chat_history").insert({
      user_id: user.id,
      session_id: sessionIdRef.current,
      role,
      message,
    });
  }

  async function sendMessage() {
    const text = input.trim(); if (!text || loading) return;
    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next); setInput(""); setLoading(true);
    await saveChatMessage("user", text);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json() as { reply?: string };
      const reply = data.reply ?? "Hmm, let me think again! 🦉";
      setMessages([...next, { role: "assistant", content: reply }]);
      await saveChatMessage("assistant", reply);
    } catch {
      setMessages([...next, { role: "assistant", content: "Oops! Something went wrong. Try again! 🦉" }]);
    } finally { setLoading(false); }
  }

  return (
    <div className="fixed right-0 top-0 h-full w-full max-w-sm z-50 flex flex-col chat-panel-enter"
      style={{ background: "rgba(10,7,20,0.97)", borderLeft: "2px solid rgba(168,85,247,0.3)", boxShadow: "-8px 0 40px rgba(0,0,0,0.6)" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4"
        style={{ background: "linear-gradient(135deg,#4c1d95,#7c3aed)", borderBottom: "1px solid rgba(168,85,247,0.3)" }}>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl"
            style={{ background: "rgba(255,255,255,0.15)" }}>🦉</div>
          <div>
            <p className="font-black text-white" style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 10 }}>WISE OWL</p>
            <p className="text-xs text-purple-200">Your Rights Guide</p>
          </div>
        </div>
        <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-white/10 transition-colors text-white"><X size={18} /></button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            {m.role === "assistant" && (
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg flex-shrink-0 self-end mb-1"
                style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)" }}>🦉</div>
            )}
            <div className="rounded-2xl px-4 py-2.5 text-sm max-w-[78%] leading-relaxed font-semibold"
              style={m.role === "user"
                ? { background: "linear-gradient(135deg,#7c3aed,#ec4899)", color: "white", borderBottomRightRadius: 4 }
                : { background: "rgba(168,85,247,0.12)", color: "#e2d9f3", borderBottomLeftRadius: 4, border: "1px solid rgba(168,85,247,0.2)" }}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2 justify-start">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)" }}>🦉</div>
            <div className="rounded-2xl px-4 py-3" style={{ background: "rgba(168,85,247,0.12)", border: "1px solid rgba(168,85,247,0.2)" }}>
              <div className="flex gap-1">
                {[0, 1, 2].map((j) => (
                  <div key={j} className="w-2 h-2 rounded-full bg-purple-400" style={{ animation: `bounce 0.8s ease ${j * 0.15}s infinite` }} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="px-4 py-3 flex gap-2" style={{ borderTop: "1px solid rgba(168,85,247,0.2)" }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Ask Wise Owl anything..."
          className="flex-1 rounded-xl px-4 py-2.5 text-sm outline-none font-semibold"
          style={{ background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.25)", color: "#e2d9f3" }} />
        <button onClick={sendMessage} disabled={!input.trim() || loading}
          className="rounded-xl px-3 py-2.5 flex items-center justify-center btn-game"
          style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", opacity: !input.trim() || loading ? 0.4 : 1 }}>
          <Send size={16} />
        </button>
      </div>
      <style>{`@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}`}</style>
    </div>
  );
}
