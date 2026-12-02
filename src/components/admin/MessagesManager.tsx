"use client";

import { useState } from "react";
import { MailOpen, Mail, Reply, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./skills.css";
import "./messages.css";

type Msg = {
  id: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean | null;
  created_at: string;
};

export default function MessagesManager({ initial }: { initial: Msg[] }) {
  const [items, setItems] = useState<Msg[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const unread = items.filter((m) => !m.is_read).length;

  async function toggleRead(m: Msg) {
    setError("");
    setNote("");
    setBusy(true);
    const supabase = createClient();
    const next = !m.is_read;
    const { error: dbError } = await supabase
      .from("messages")
      .update({ is_read: next })
      .eq("id", m.id);
    setBusy(false);
    if (dbError) {
      setError("Could not update: " + dbError.message);
      return;
    }
    setItems((prev) => prev.map((x) => (x.id === m.id ? { ...x, is_read: next } : x)));
  }

  async function remove(m: Msg) {
    setError("");
    setNote("");
    if (!window.confirm(`Delete the message from ${m.name}? This cannot be undone.`)) return;
    setBusy(true);
    const supabase = createClient();
    const { error: dbError } = await supabase.from("messages").delete().eq("id", m.id);
    setBusy(false);
    if (dbError) {
      setError("Could not delete: " + dbError.message);
      return;
    }
    setItems((prev) => prev.filter((x) => x.id !== m.id));
    setNote("Message deleted.");
  }

  return (
    <div>
      <p className="dash-sub" style={{ marginBottom: 18 }}>
        {items.length === 0
          ? "No messages yet."
          : `${items.length} message${items.length === 1 ? "" : "s"}, ${unread} unread.`}
      </p>

      {note && <p className="dash-note">{note}</p>}
      {error && <p className="dash-error">{error}</p>}

      {items.map((m) => (
        <div key={m.id} className={`msg-item ${m.is_read ? "" : "unread"}`}>
          <div className="msg-head">
            <span className="msg-name">{m.name}</span>
            <span className="msg-email">{m.email}</span>
            {!m.is_read && <span className="msg-new">NEW</span>}
            <span className="msg-date" suppressHydrationWarning>
              {new Date(m.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </span>
          </div>
          <p className="msg-text">{m.message}</p>
          <div className="msg-actions">
            <a
              className="sk-btn"
              href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message")}`}
            >
              <Reply size={13} /> Reply by email
            </a>
            <button type="button" className="sk-btn" disabled={busy} onClick={() => toggleRead(m)}>
              {m.is_read ? <><Mail size={13} /> Mark unread</> : <><MailOpen size={13} /> Mark read</>}
            </button>
            <button type="button" className="sk-btn danger" disabled={busy} onClick={() => remove(m)}>
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
