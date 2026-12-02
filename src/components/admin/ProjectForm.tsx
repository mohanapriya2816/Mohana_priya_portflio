"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./projects.css";

export type ProjectData = {
  id?: string;
  slug?: string;
  title?: string;
  description?: string | null;
  image_url?: string | null;
  technologies?: string[] | null;
  features?: string[] | null;
  contribution?: string | null;
  github_url?: string | null;
  live_url?: string | null;
  category?: string | null;
  status?: string | null;
  featured?: boolean | null;
  published?: boolean | null;
};

const CATEGORIES = [
  { value: "software", label: "Software / Web" },
  { value: "ai_ml", label: "AI and Machine Learning" },
  { value: "hardware", label: "Hardware and Electronics" },
  { value: "other", label: "Other" },
];

const STATUSES = [
  { value: "completed", label: "Completed" },
  { value: "in_progress", label: "In progress" },
  { value: "planned", label: "Planned" },
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function validUrl(value: string) {
  return value === "" || /^https?:\/\/\S+$/i.test(value);
}

export default function ProjectForm({ initial }: { initial?: ProjectData }) {
  const router = useRouter();
  const editing = Boolean(initial?.id);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [technologies, setTechnologies] = useState(
    (initial?.technologies ?? []).join(", ")
  );
  const [features, setFeatures] = useState((initial?.features ?? []).join("\n"));
  const [contribution, setContribution] = useState(initial?.contribution ?? "");
  const [githubUrl, setGithubUrl] = useState(initial?.github_url ?? "");
  const [liveUrl, setLiveUrl] = useState(initial?.live_url ?? "");
  const [category, setCategory] = useState(initial?.category ?? "software");
  const [status, setStatus] = useState(initial?.status ?? "in_progress");
  const [featured, setFeatured] = useState(Boolean(initial?.featured));
  const [published, setPublished] = useState(Boolean(initial?.published));
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? "");

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function uploadImage(file: File | undefined) {
    if (!file) return;
    setMessage("");
    setError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Image must be a JPG, PNG or WebP file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5 MB.");
      return;
    }

    setBusy(true);
    const supabase = createClient();
    const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase();
    const path = `project-${Date.now()}.${ext}`;

    const { error: upError } = await supabase.storage
      .from("project-images")
      .upload(path, file, { contentType: file.type, upsert: false });

    if (upError) {
      setBusy(false);
      setError("Upload failed: " + upError.message);
      return;
    }

    const { data } = supabase.storage.from("project-images").getPublicUrl(path);
    setImageUrl(data.publicUrl);
    setBusy(false);
    setMessage("Image uploaded. Click Save project to keep it.");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");

    const cleanTitle = title.trim();
    const finalSlug = slugify(slug || cleanTitle);

    if (!cleanTitle) {
      setError("Please enter a project title.");
      return;
    }
    if (!finalSlug) {
      setError("The slug needs at least one letter or number.");
      return;
    }
    if (!validUrl(githubUrl.trim()) || !validUrl(liveUrl.trim())) {
      setError("Links must start with http:// or https://");
      return;
    }

    const payload = {
      title: cleanTitle,
      slug: finalSlug,
      description: description.trim() || null,
      image_url: imageUrl || null,
      technologies: technologies
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 30),
      features: features
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean)
        .slice(0, 30),
      contribution: contribution.trim() || null,
      github_url: githubUrl.trim() || null,
      live_url: liveUrl.trim() || null,
      category,
      status,
      featured,
      published,
    };

    setBusy(true);
    const supabase = createClient();
    const { error: dbError } = editing
      ? await supabase.from("projects").update(payload).eq("id", initial!.id!)
      : await supabase.from("projects").insert(payload);
    setBusy(false);

    if (dbError) {
      if (dbError.code === "23505") {
        setError("Another project already uses that slug. Change the slug and try again.");
      } else {
        setError("Could not save: " + dbError.message);
      }
      return;
    }

    router.push("/admin/projects");
    router.refresh();
  }

  return (
    <form className="dash-form" onSubmit={save}>
      <section>
        <h2>Basics</h2>
        <label>
          Project title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            required
          />
        </label>
        <label>
          Slug (the web address part, created from the title if left empty)
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            maxLength={80}
            placeholder={slugify(title) || "my-project"}
          />
        </label>
        <label>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
          />
        </label>
        <div className="dash-row">
          <label>
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section>
        <h2>Details</h2>
        <label>
          Technologies used (separate with commas)
          <input
            value={technologies}
            onChange={(e) => setTechnologies(e.target.value)}
            placeholder="Only the technologies you really used"
          />
        </label>
        <label>
          Features (one per line)
          <textarea value={features} onChange={(e) => setFeatures(e.target.value)} />
        </label>
        <label>
          My contribution
          <textarea
            value={contribution}
            onChange={(e) => setContribution(e.target.value)}
            maxLength={1500}
          />
        </label>
      </section>

      <section>
        <h2>Links</h2>
        <div className="dash-row">
          <label>
            GitHub link
            <input
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/..."
            />
          </label>
          <label>
            Live demo link
            <input
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://..."
            />
          </label>
        </div>
      </section>

      <section>
        <h2>Image</h2>
        <div className="pj-image">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="Project preview" />
          ) : (
            <div className="empty">No image</div>
          )}
          <div>
            <label className="dash-file">
              <Upload size={15} /> Choose image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy}
                onChange={(e) => uploadImage(e.target.files?.[0])}
              />
            </label>
            <p className="dash-hint">JPG, PNG or WebP, up to 5 MB.</p>
          </div>
        </div>
      </section>

      <section>
        <h2>Visibility</h2>
        <label className="pj-check">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          Published (visitors can see this project)
        </label>
        <label className="pj-check">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
          />
          Featured (shown on the homepage)
        </label>
        <p className="dash-hint">
          Leave Published off while a project is unfinished. It stays visible
          only to you in this dashboard.
        </p>
      </section>

      <div className="pj-actions">
        <button className="dash-btn" disabled={busy}>
          <Save size={16} /> {busy ? "Working..." : "Save project"}
        </button>
        <Link href="/admin/projects" className="pj-cancel">Cancel</Link>
      </div>

      {message && <p className="dash-note">{message}</p>}
      {error && <p className="dash-error">{error}</p>}
    </form>
  );
}
