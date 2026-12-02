"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./skills.css";
import "./manage.css";

type Cert = {
  id: string;
  title: string;
  issuer: string | null;
  issued_on: string | null;
  file_url: string | null;
  verification_url: string | null;
  featured: boolean | null;
  sort_order: number | null;
};

const COLUMNS =
  "id, title, issuer, issued_on, file_url, verification_url, featured, sort_order";
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function formatDate(d: string | null) {
  if (!d) return "";
  const [y, m] = d.split("-");
  return `${MONTHS[Number(m) - 1] ?? ""} ${y}`;
}
function validUrl(v: string) {
  return v === "" || /^https?:\/\/\S+$/i.test(v);
}

export default function CertificatesManager({ initial }: { initial: Cert[] }) {
  const [items, setItems] = useState<Cert[]>(initial);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issuedOn, setIssuedOn] = useState("");
  const [verifyUrl, setVerifyUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [featured, setFeatured] = useState(false);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function clearForm() {
    setEditingId(null);
    setTitle("");
    setIssuer("");
    setIssuedOn("");
    setVerifyUrl("");
    setFileUrl("");
    setFeatured(false);
  }

  function startEdit(c: Cert) {
    setMessage("");
    setError("");
    setEditingId(c.id);
    setTitle(c.title);
    setIssuer(c.issuer ?? "");
    setIssuedOn(c.issued_on ?? "");
    setVerifyUrl(c.verification_url ?? "");
    setFileUrl(c.file_url ?? "");
    setFeatured(Boolean(c.featured));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadFile(file: File | undefined) {
    if (!file) return;
    setMessage("");
    setError("");
    const ok = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!ok.includes(file.type)) {
      setError("File must be a JPG, PNG, WebP image or a PDF.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File must be under 10 MB.");
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const ext = (file.name.split(".").pop() ?? "bin").toLowerCase();
    const path = `cert-${Date.now()}.${ext}`;
    const { error: upError } = await supabase.storage
      .from("certificates")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (upError) {
      setBusy(false);
      setError("Upload failed: " + upError.message);
      return;
    }
    const { data } = supabase.storage.from("certificates").getPublicUrl(path);
    setFileUrl(data.publicUrl);
    setBusy(false);
    setMessage("File uploaded. Click Save to keep it.");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!title.trim()) {
      setError("Please enter the certificate title.");
      return;
    }
    if (!validUrl(verifyUrl.trim())) {
      setError("The verification link must start with http:// or https://");
      return;
    }

    const payload = {
      title: title.trim(),
      issuer: issuer.trim() || null,
      issued_on: issuedOn || null,
      verification_url: verifyUrl.trim() || null,
      file_url: fileUrl || null,
      featured,
    };

    setBusy(true);
    const supabase = createClient();
    const result = editingId
      ? await supabase.from("certificates").update(payload).eq("id", editingId).select(COLUMNS).single()
      : await supabase.from("certificates").insert(payload).select(COLUMNS).single();
    setBusy(false);

    if (result.error || !result.data) {
      setError("Could not save: " + (result.error?.message ?? "unknown error"));
      return;
    }
    const saved = result.data as Cert;
    setItems((prev) =>
      editingId ? prev.map((c) => (c.id === editingId ? saved : c)) : [...prev, saved]
    );
    setMessage(editingId ? "Certificate updated." : "Certificate added.");
    clearForm();
  }

  async function remove(c: Cert) {
    setMessage("");
    setError("");
    if (!window.confirm(`Delete "${c.title}"? This cannot be undone.`)) return;
    setBusy(true);
    const supabase = createClient();
    const { error: dbError } = await supabase.from("certificates").delete().eq("id", c.id);
    setBusy(false);
    if (dbError) {
      setError("Could not delete: " + dbError.message);
      return;
    }
    setItems((prev) => prev.filter((x) => x.id !== c.id));
    if (editingId === c.id) clearForm();
    setMessage(`Deleted "${c.title}".`);
  }

  const sorted = [...items].sort((a, b) => {
    const da = a.issued_on ?? "";
    const db = b.issued_on ?? "";
    if (da !== db) return da < db ? 1 : -1;
    return a.title.localeCompare(b.title);
  });

  return (
    <div>
      <form className="sk-box mg-box" onSubmit={submit}>
        <h2>{editingId ? "Edit certificate" : "Add a certificate"}</h2>
        <div className="mg-grid">
          <label className="mg-full">
            Certificate title
            <input className="sk-input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} required />
          </label>
          <label>
            Issuer (who gave it)
            <input className="sk-input" value={issuer} onChange={(e) => setIssuer(e.target.value)} maxLength={120} />
          </label>
          <label>
            Date received
            <input className="sk-input" type="date" value={issuedOn} onChange={(e) => setIssuedOn(e.target.value)} />
          </label>
          <label className="mg-full">
            Verification link (optional)
            <input className="sk-input" value={verifyUrl} onChange={(e) => setVerifyUrl(e.target.value)} placeholder="https://..." />
          </label>
          <div className="mg-full">
            <label className="mg-file">
              <Upload size={15} /> {fileUrl ? "Replace image or PDF" : "Choose image or PDF"}
              <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" disabled={busy} onChange={(e) => uploadFile(e.target.files?.[0])} />
            </label>
            {fileUrl && (
              <p className="mg-sub">
                File attached.{" "}
                <a className="mg-link" href={fileUrl} target="_blank" rel="noreferrer">Open it</a>
              </p>
            )}
            <p className="mg-sub">JPG, PNG, WebP or PDF, up to 10 MB. Anyone with the link can open it, so hide private details such as ID numbers first.</p>
          </div>
          <label className="mg-check mg-full">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            Featured (shown on the homepage)
          </label>
        </div>
        <div className="mg-actions">
          <button className="sk-btn primary" disabled={busy}>
            <Plus size={15} /> {editingId ? "Save changes" : "Add certificate"}
          </button>
          {editingId && (
            <button type="button" className="sk-btn" onClick={clearForm}>Cancel edit</button>
          )}
        </div>
      </form>

      {message && <p className="dash-note">{message}</p>}
      {error && <p className="dash-error">{error}</p>}

      <div className="sk-box">
        <h2>Your certificates ({items.length})</h2>
        {sorted.length === 0 && <p className="sk-empty">No certificates yet.</p>}
        {sorted.map((c) => (
          <div className="sk-item" key={c.id}>
            <div className="mg-info">
              <span className="sk-name">{c.title}</span>
              <span className="mg-sub">
                {[c.issuer, formatDate(c.issued_on)].filter(Boolean).join(" · ")}
              </span>
              <span>
                {c.file_url && (
                  <a className="mg-link" href={c.file_url} target="_blank" rel="noreferrer">View file</a>
                )}
                {c.file_url && c.verification_url && " · "}
                {c.verification_url && (
                  <a className="mg-link" href={c.verification_url} target="_blank" rel="noreferrer">Verify</a>
                )}
              </span>
            </div>
            {c.featured && <span className="sk-level">FEATURED</span>}
            <span className="sk-spacer" />
            <button type="button" className="sk-btn" disabled={busy} onClick={() => startEdit(c)}>
              <Pencil size={13} /> Edit
            </button>
            <button type="button" className="sk-btn danger" disabled={busy} onClick={() => remove(c)}>
              <Trash2 size={13} /> Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
