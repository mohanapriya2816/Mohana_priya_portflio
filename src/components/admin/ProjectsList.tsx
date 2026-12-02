"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./projects.css";

type Row = {
  id: string;
  title: string;
  slug: string;
  image_url: string | null;
  category: string | null;
  status: string | null;
  featured: boolean | null;
  published: boolean | null;
};

const STATUS_LABEL: Record<string, string> = {
  completed: "COMPLETED",
  in_progress: "IN PROGRESS",
  planned: "PLANNED",
};

export default function ProjectsList({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState<Row[]>(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function remove(row: Row) {
    setMessage("");
    setError("");
    if (!window.confirm(`Delete "${row.title}"? This cannot be undone.`)) return;

    setBusy(true);
    const supabase = createClient();
    const { error: dbError } = await supabase
      .from("projects")
      .delete()
      .eq("id", row.id);
    setBusy(false);

    if (dbError) {
      setError("Could not delete: " + dbError.message);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    setMessage(`Deleted "${row.title}".`);
  }

  return (
    <div>
      {message && <p className="dash-note">{message}</p>}
      {error && <p className="dash-error">{error}</p>}

      {rows.length === 0 && (
        <p className="pj-empty">
          No projects yet. Click &quot;Add project&quot; and enter only projects you
          really worked on.
        </p>
      )}

      {rows.map((row) => (
        <div className="pj-item" key={row.id}>
          {row.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="pj-thumb" src={row.image_url} alt="" />
          ) : (
            <div className="pj-thumb-empty">No image</div>
          )}
          <div className="pj-info">
            <span className="pj-title">{row.title}</span>
            <div className="pj-meta">
              <span className={`pj-badge ${row.published ? "live" : "draft"}`}>
                {row.published ? "PUBLISHED" : "DRAFT"}
              </span>
              {row.status && (
                <span className="pj-badge">
                  {STATUS_LABEL[row.status] ?? row.status.toUpperCase()}
                </span>
              )}
              {row.featured && <span className="pj-badge star">FEATURED</span>}
            </div>
          </div>
          <span className="pj-spacer" />
          <Link className="pj-btn" href={`/admin/projects/edit?id=${row.id}`}>
            <Pencil size={13} /> Edit
          </Link>
          <button
            type="button"
            className="pj-btn danger"
            disabled={busy}
            onClick={() => remove(row)}
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      ))}
    </div>
  );
}
