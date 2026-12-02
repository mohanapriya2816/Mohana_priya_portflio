"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./skills.css";
import "./projects.css";
import "./manage.css";

type Exp = {
  id: string;
  type: string;
  organization: string;
  role: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean | null;
  description: string | null;
  sort_order: number | null;
};

const COLUMNS =
  "id, type, organization, role, start_date, end_date, is_current, description, sort_order";

const TYPES = [
  { value: "internship", label: "Internship" },
  { value: "job", label: "Job" },
  { value: "technical_role", label: "Technical role" },
  { value: "college_responsibility", label: "College responsibility" },
  { value: "leadership", label: "Leadership activity" },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function formatDate(d: string | null) {
  if (!d) return "";
  const [y, m] = d.split("-");
  return `${MONTHS[Number(m) - 1] ?? ""} ${y}`;
}
function typeLabel(v: string) {
  return TYPES.find((t) => t.value === v)?.label ?? v;
}

export default function ExperienceManager({ initial }: { initial: Exp[] }) {
  const [items, setItems] = useState<Exp[]>(initial);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [type, setType] = useState("internship");
  const [organization, setOrganization] = useState("");
  const [role, setRole] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [description, setDescription] = useState("");

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function clearForm() {
    setEditingId(null);
    setType("internship");
    setOrganization("");
    setRole("");
    setStartDate("");
    setEndDate("");
    setIsCurrent(false);
    setDescription("");
  }

  function startEdit(x: Exp) {
    setMessage("");
    setError("");
    setEditingId(x.id);
    setType(x.type);
    setOrganization(x.organization);
    setRole(x.role);
    setStartDate(x.start_date ?? "");
    setEndDate(x.end_date ?? "");
    setIsCurrent(Boolean(x.is_current));
    setDescription(x.description ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!organization.trim() || !role.trim()) {
      setError("Please enter the organization and your role.");
      return;
    }
    if (!isCurrent && startDate && endDate && endDate < startDate) {
      setError("The end date cannot be before the start date.");
      return;
    }

    const payload = {
      type,
      organization: organization.trim(),
      role: role.trim(),
      start_date: startDate || null,
      end_date: isCurrent ? null : endDate || null,
      is_current: isCurrent,
      description: description.trim() || null,
    };

    setBusy(true);
    const supabase = createClient();
    const result = editingId
      ? await supabase.from("experience").update(payload).eq("id", editingId).select(COLUMNS).single()
      : await supabase.from("experience").insert(payload).select(COLUMNS).single();
    setBusy(false);

    if (result.error || !result.data) {
      setError("Could not save: " + (result.error?.message ?? "unknown error"));
      return;
    }
    const saved = result.data as Exp;
    setItems((prev) =>
      editingId ? prev.map((x) => (x.id === editingId ? saved : x)) : [...prev, saved]
    );
    setMessage(editingId ? "Entry updated." : "Entry added.");
    clearForm();
  }

  async function remove(x: Exp) {
    setMessage("");
    setError("");
    if (!window.confirm(`Delete "${x.role} at ${x.organization}"? This cannot be undone.`)) return;
    setBusy(true);
    const supabase = createClient();
    const { error: dbError } = await supabase.from("experience").delete().eq("id", x.id);
    setBusy(false);
    if (dbError) {
      setError("Could not delete: " + dbError.message);
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== x.id));
    if (editingId === x.id) clearForm();
    setMessage("Entry deleted.");
  }

  const sorted = [...items].sort((a, b) => {
    const sa = a.start_date ?? "";
    const sb = b.start_date ?? "";
    if (sa !== sb) return sa < sb ? 1 : -1;
    return a.organization.localeCompare(b.organization);
  });

  return (
    <div>
      <form className="sk-box mg-box" onSubmit={submit}>
        <h2>{editingId ? "Edit entry" : "Add an entry"}</h2>
        <div className="mg-grid">
          <label>
            Type
            <select className="sk-input" value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </label>
          <label>
            Organization
            <input className="sk-input" value={organization} onChange={(e) => setOrganization(e.target.value)} maxLength={150} required />
          </label>
          <label className="mg-full">
            Your role or title
            <input className="sk-input" value={role} onChange={(e) => setRole(e.target.value)} maxLength={150} required />
          </label>
          <label>
            Start date
            <input className="sk-input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </label>
          <label>
            End date
            <input className="sk-input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} disabled={isCurrent} />
          </label>
          <label className="mg-check mg-full">
            <input type="checkbox" checked={isCurrent} onChange={(e) => setIsCurrent(e.target.checked)} />
            I currently do this
          </label>
          <label className="mg-full">
            What you did (only things that are true)
            <textarea className="sk-input" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} />
          </label>
        </div>
        <div className="mg-actions">
          <button className="sk-btn primary" disabled={busy}>
            <Plus size={15} /> {editingId ? "Save changes" : "Add entry"}
          </button>
          {editingId && (
            <button type="button" className="sk-btn" onClick={clearForm}>Cancel edit</button>
          )}
        </div>
      </form>

      {message && <p className="dash-note">{message}</p>}
      {error && <p className="dash-error">{error}</p>}

      <div className="sk-box">
        <h2>Your experience ({items.length})</h2>
        {sorted.length === 0 && <p className="sk-empty">No entries yet.</p>}
        {sorted.map((x) => (
          <div className="sk-item" key={x.id}>
            <div className="mg-info">
              <span className="sk-name">{x.role} · {x.organization}</span>
              <span className="mg-sub">
                {typeLabel(x.type)}
                {(x.start_date || x.is_current) &&
                  ` · ${formatDate(x.start_date)} – ${x.is_current ? "Present" : formatDate(x.end_date) || "—"}`}
              </span>
            </div>
            <span className="sk-spacer" />
            <button type="button" className="sk-btn" disabled={busy} onClick={() => startEdit(x)}>
              <Pencil size={13} /> Edit
            </button>
            <button type="button" className="sk-btn danger" disabled={busy} onClick={() => remove(x)}>
              <Trash2 size={13} /> Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
