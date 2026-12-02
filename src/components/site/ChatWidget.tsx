"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Send, X } from "lucide-react";
import "./chat.css";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What are your main skills?",
  "Tell me about your projects",
  "What experience do you have?",
  "How can I contact you?",
];

export default function ChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  if (pathname.startsWith("/admin")) return null;

  async function send(text: string) {
    const question = text.trim();
    if (!question || loading) return;

    setError("");
    const next: Msg[] = [...messages, { role: "user", content: question.slice(0, 500) }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) {
        setError(data.error ?? "Something went wrong. Please try again.");
      } else {
        setMessages([...next, { role: "assistant", content: data.reply }]);
      }
    } catch {
      setError("Could not reach the assistant. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {open && (
        <div className="chat-panel" role="dialog" aria-label="Portfolio assistant">
          <div className="chat-head">
            <MessageCircle size={18} color="#8fd0ff" />
            <div>
              <b>Portfolio assistant</b>
              <small>AI that answers from this portfolio</small>
            </div>
            <button className="chat-close" onClick={() => setOpen(false)} aria-label="Close chat">
              <X size={18} />
            </button>
          </div>

          <div className="chat-body" ref={bodyRef}>
            {messages.length === 0 && (
              <>
                <div className="chat-msg bot">
                  Hi! Ask me about the skills, projects, experience or certificates shown on this portfolio.
                </div>
                <div className="chat-chips">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} className="chat-chip" onClick={() => send(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role === "user" ? "me" : "bot"}`}>
                {m.content}
              </div>
            ))}
            {loading && <div className="chat-msg bot">Thinking...</div>}
            {error && <p className="chat-err">{error}</p>}
          </div>

          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              maxLength={500}
              aria-label="Your question"
            />
            <button className="chat-send" disabled={loading || !input.trim()} aria-label="Send">
              <Send size={16} />
            </button>
          </form>
          <p className="chat-note">AI answers can contain mistakes. Please check important details.</p>
        </div>
      )}

      <button className="chat-fab" onClick={() => setOpen((o) => !o)} aria-label="Open chat assistant">
        <MessageCircle size={18} /> {open ? "Close" : "Ask AI"}
      </button>
    </>
  );
}
