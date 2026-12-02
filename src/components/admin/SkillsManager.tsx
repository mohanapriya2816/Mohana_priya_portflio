"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./skills.css";

type Category = "software" | "ai_ml" | "hardware";

type Skill = {
  id: string;
  name: string;
  category: Category;
  level: string | null;
  sort_order: number | null;
};

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "software", label: "Software Development" },
  { value: "ai_ml", label: "AI and Machine Learning" },
  { value: "hardware", label: "Hardware and Electronics" },
];

const LEVELS = [
  { value: "", label: "Not set" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

function levelLabel(level: string | null) {
  return LEVELS.find((l) => l.value === (level ?? ""))?.label ?? "";
}

export default function SkillsManager({ initial }: { initial: Skill[] }) {
  const [skills, setSkills] = useState<Skill[]>(initial);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("software");
  const [level, setLevel] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("software");
  const [editLevel, setEditLevel] = useState("");

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function reset() {
    setMessage("");
    setError("");
  }

  function validName(value: string, ignoreId?: string, cat?: Category) {
    const trimmed = value.trim();
    if (trimmed.length < 1 || trimmed.length > 60) {
      setError("Skill name must be between 1 and 60 characters.");
      return null;
    }
    const duplicate = skills.some(
      (s) =>
        s.id !== ignoreId &&
        s.category === cat &&
        s.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      setError("That skill is already in this category.");
      return null;
    }
    return trimmed;
  }

  async function addSkill(e: React.FormEvent) {
    e.preventDefault();
    reset();
    const clean = validName(name, undefined, category);
    if (!clean) return;

    setBusy(true);
    const supabase = createClient();
    const { data, error: dbError } = await supabase
      .from("skills")
      .insert({ name: clean, category, level: level || null })
      .select("id, name, category, level, sort_order")
      .single();
    setBusy(false);

    if (dbError || !data) {
      setError("Could not add skill: " + (dbError?.message ?? "unknown error"));
      return;
    }
    setSkills((prev) => [...prev, data as Skill]);
    setName("");
    setLevel("");
    setMessage(`Added "${clean}".`);
  }

  function startEdit(skill: Skill) {
    reset();
    setEditingId(skill.id);
    setEditName(skill.name);
    setEditCategory(skill.category);
    setEditLevel(skill.level ?? "");
  }

  async function saveEdit(id: string) {
    reset();
    const clean = validName(editName, id, editCategory);
    if (!clean) return;

    setBusy(true);
    const supabase = createClient();
    const { data, error: dbError } = await supabase
      .from("skills")
      .update({ name: clean, category: editCategory, level: editLevel || null })
      .eq("id", id)
      .select("id, name, category, level, sort_order")
      .single();
    setBusy(false);

    if (dbError || !data) {
      setError("Could not save: " + (dbError?.message ?? "unknown error"));
      return;
    }
    setSkills((prev) => prev.map((s) => (s.id === id ? (data as Skill) : s)));
    setEditingId(null);
    setMessage(`Updated "${clean}".`);
  }

  async function deleteSkill(skill: Skill) {
    reset();
    if (!window.confirm(`Delete "${skill.name}"? This cannot be undone.`)) return;

    setBusy(true);
    const supabase = createClient();
    const { error: dbError } = await supabase
      .from("skills")
      .delete()
      .eq("id", skill.id);
    setBusy(false);

    if (dbError) {
      setError("Could not delete: " + dbError.message);
      return;
    }
    setSkills((prev) => prev.filter((s) => s.id !== skill.id));
    setMessage(`Deleted "${skill.name}".`);
  }

  return (
    <div>
      <form className="sk-box" onSubmit={addSkill}>
        <h2>Add a skill</h2>
        <div className="sk-add">
          <label>
            Skill name
            <input
              className="sk-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              placeholder="Type a skill you really have"
              required
            />
          </label>
          <label>
            Category
            <select
              className="sk-input"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </label>
          <label>
            Level (optional)
            <select
              className="sk-input"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              {LEVELS.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </label>
          <button className="sk-btn primary" disabled={busy}>
            <Plus size={15} /> Add
          </button>
        </div>
      </form>

      {message && <p className="dash-note">{message}</p>}
      {error && <p className="dash-error">{error}</p>}

      {CATEGORIES.map((cat) => {
        const list = skills
          .filter((s) => s.category === cat.value)
          .sort((a, b) => a.name.localeCompare(b.name));

        return (
          <div className="sk-box sk-group" key={cat.value}>
            <h3>
              {cat.label}
              <span>{list.length} {list.length === 1 ? "skill" : "skills"}</span>
            </h3>

            {list.length === 0 && (
              <p className="sk-empty">No skills here yet.</p>
            )}

            {list.map((skill) =>
              editingId === skill.id ? (
                <div className="sk-item" key={skill.id}>
                  <div className="sk-edit">
                    <label>
                      Name
                      <input
                        className="sk-input"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        maxLength={60}
                      />
                    </label>
                    <label>
                      Category
                      <select
                        className="sk-input"
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value as Category)}
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Level
                      <select
                        className="sk-input"
                        value={editLevel}
                        onChange={(e) => setEditLevel(e.target.value)}
                      >
                        {LEVELS.map((l) => (
                          <option key={l.value} value={l.value}>{l.label}</option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="sk-btn primary"
                      disabled={busy}
                      onClick={() => saveEdit(skill.id)}
                    >
                      <Check size={14} /> Save
                    </button>
                    <button
                      type="button"
                      className="sk-btn"
                      disabled={busy}
                      onClick={() => setEditingId(null)}
                    >
                      <X size={14} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="sk-item" key={skill.id}>
                  <span className="sk-name">{skill.name}</span>
                  {skill.level && (
                    <span className="sk-level">{levelLabel(skill.level).toUpperCase()}</span>
                  )}
                  <span className="sk-spacer" />
                  <button
                    type="button"
                    className="sk-btn"
                    disabled={busy}
                    onClick={() => startEdit(skill)}
                  >
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="sk-btn danger"
                    disabled={busy}
                    onClick={() => deleteSkill(skill)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}
