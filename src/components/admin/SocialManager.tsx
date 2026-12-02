"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./skills.css";
import "./projects.css";
import "./manage.css";

type Link = {
  id: string;
  platform: string;
  url: string;
  sort_order: number | null;
};

const PLATFORMS = ["GitHub", "LinkedIn", "Email", "X (Twitter)", "Instagram", "YouTube", "Portfolio", "Other"];

export default function SocialManager({ initial }: { initial: Link[] }) {
  const [items, setItems] = useState<Link[]>(initial);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [platform, setPlatform] = useState("GitHub");
  const [url, setUrl] = useState("");
  const [order, setOrder] = useState("0");

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function clearForm() {
    setEditingId(null);
    setPlatform("GitHub");
    setUrl("");
    setOrder("0");
  }

  function startEdit(l: Link) {
    setMessage("");
    setError("");
    setEditingId(l.id);
    setPlatform(l.platform);
    setUrl(l.url);
    setOrder(String(l.sort_order ?? 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");

    let finalUrl = url.trim();
    if (platform === "Email" && /^\S+@\S+\.\S+$/.test(finalUrl)) {
      finalUrl = "mailto:" + finalUrl;
    }
    if (!/^(https?:\/\/\S+|mailto:\S+@\S+)$/i.test(finalUrl)) {
      setError("Enter a link starting with https:// (or an email address for Email).");
      return;
    }
    const orderNumber = Number.parseInt(order, 10);

    const payload = {
      platform,
      url: finalUrl,
      sort_order: Number.isFinite(orderNumber) ? orderNumber : 0,
    };

    setBusy(true);
    const supabase = createClient();
    const result = editingId
      ? await supabase.from("social_links").update(payload).eq("id", editingId).select("id, platform, url, sort_order").single()
      : await supabase.from("social_links").insert(payload).select("id, platform, url, sort_order").single();
    setBusy(false);

    if (result.error || !result.data) {
      setError("Could not save: " + (result.error?.message ?? "unknown error"));
      return;
    }
    const saved = result.data as Link;
    setItems((prev) =>
      editingId ? prev.map((x) => (x.id === editingId ? saved : x)) : [...prev, saved]
    );
    setMessage(editingId ? "Link updated." : "Link added.");
    clearForm();
  }

  async function remove(l: Link) {
    setMessage("");
    setError("");
    if (!window.confirm(`Delete the ${l.platform} link? This cannot be undone.`)) return;
    setBusy(true);
    const supabase = createClient();
    const { error: dbError } = await supabase.from("social_links").delete().eq("id", l.id);
    setBusy(false);
    if (dbError) {
      setError("Could not delete: " + dbError.message);
      return;
    }
    setItems((prev) => prev.filter((x) => x.id !== l.id));
    if (editingId === l.id) clearForm();
    setMessage("Link deleted.");
  }

  const sorted = [...items].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.platform.localeCompare(b.platform)
  );

  return (
    <div>
      <form className="sk-box mg-box" onSubmit={submit}>
        <h2>{editingId ? "Edit link" : "Add a link"}</h2>
        <div className="mg-grid">
          <label>
            Platform
            <select className="sk-input" value={platform} onChange={(e) => setPlatform(e.target.value)}>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            Order (smaller shows first)
            <input className="sk-input" type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
          </label>
          <label className="mg-full">
            Link
            <input
              className="sk-input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={platform === "Email" ? "you@example.com" : "https://..."}
              required
            />
          </label>
        </div>
        <div className="mg-actions">
          <button className="sk-btn primary" disabled={busy}>
            <Plus size={15} /> {editingId ? "Save changes" : "Add link"}
          </button>
          {editingId && (
            <button type="button" className="sk-btn" onClick={clearForm}>Cancel edit</button>
          )}
        </div>
      </form>

      {message && <p className="dash-note">{message}</p>}
      {error && <p className="dash-error">{error}</p>}

      <div className="sk-box">
        <h2>Your links ({items.length})</h2>
        {sorted.length === 0 && <p className="sk-empty">No links yet.</p>}
        {sorted.map((l) => (
          <div className="sk-item" key={l.id}>
            <div className="mg-info">
              <span className="sk-name">{l.platform}</span>
              <span className="mg-sub">{l.url}</span>
            </div>
            <span className="sk-spacer" />
            <button type="button" className="sk-btn" disabled={busy} onClick={() => startEdit(l)}>
              <Pencil size={13} /> Edit
            </button>
            <button type="button" className="sk-btn danger" disabled={busy} onClick={() => remove(l)}>
              <Trash2 size={13} /> Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
