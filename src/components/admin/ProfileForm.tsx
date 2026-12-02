"use client";

import { useState } from "react";
import { Save, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type ProfileData = {
  full_name?: string | null;
  title?: string | null;
  tagline?: string | null;
  intro?: string | null;
  about?: string | null;
  location?: string | null;
  email?: string | null;
  photo_url?: string | null;
  resume_url?: string | null;
};

export default function ProfileForm({ initial }: { initial: ProfileData }) {
  const [fullName, setFullName] = useState(initial.full_name ?? "");
  const [title, setTitle] = useState(initial.title ?? "");
  const [tagline, setTagline] = useState(initial.tagline ?? "");
  const [intro, setIntro] = useState(initial.intro ?? "");
  const [about, setAbout] = useState(initial.about ?? "");
  const [location, setLocation] = useState(initial.location ?? "");
  const [email, setEmail] = useState(initial.email ?? "");
  const [photoUrl, setPhotoUrl] = useState(initial.photo_url ?? "");
  const [resumeUrl, setResumeUrl] = useState(initial.resume_url ?? "");

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function saveText(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    setBusy(true);

    const supabase = createClient();
    const { error: dbError } = await supabase
      .from("profile")
      .update({
        full_name: fullName.trim(),
        title: title.trim(),
        tagline: tagline.trim(),
        intro: intro.trim(),
        about: about.trim(),
        location: location.trim(),
        email: email.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    setBusy(false);
    if (dbError) {
      setError("Could not save: " + dbError.message);
      return;
    }
    setMessage("Saved. Your profile details are stored.");
  }

  async function uploadFile(kind: "photo" | "resume", file: File | undefined) {
    if (!file) return;
    setMessage("");
    setError("");

    const isPhoto = kind === "photo";
    const allowed = isPhoto
      ? ["image/jpeg", "image/png", "image/webp"]
      : ["application/pdf"];
    const maxBytes = isPhoto ? 5 * 1024 * 1024 : 10 * 1024 * 1024;

    if (!allowed.includes(file.type)) {
      setError(
        isPhoto
          ? "Photo must be a JPG, PNG or WebP image."
          : "Resume must be a PDF file."
      );
      return;
    }
    if (file.size > maxBytes) {
      setError(isPhoto ? "Photo must be under 5 MB." : "Resume must be under 10 MB.");
      return;
    }

    setBusy(true);
    const supabase = createClient();
    const bucket = isPhoto ? "avatars" : "resumes";
    const ext = (file.name.split(".").pop() ?? "bin").toLowerCase();
    const path = `${kind}-${Date.now()}.${ext}`;

    const { error: upError } = await supabase.storage
      .from(bucket)
      .upload(path, file, { contentType: file.type, upsert: false });

    if (upError) {
      setBusy(false);
      setError("Upload failed: " + upError.message);
      return;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    const column = isPhoto ? "photo_url" : "resume_url";

    const { error: dbError } = await supabase
      .from("profile")
      .update({ [column]: data.publicUrl, updated_at: new Date().toISOString() })
      .eq("id", 1);

    setBusy(false);
    if (dbError) {
      setError("File uploaded but could not be saved: " + dbError.message);
      return;
    }

    if (isPhoto) setPhotoUrl(data.publicUrl);
    else setResumeUrl(data.publicUrl);
    setMessage(isPhoto ? "Photo uploaded and saved." : "Resume uploaded and saved.");
  }

  return (
    <div className="dash-form">
      <section>
        <h2>Photo</h2>
        <div className="dash-photo">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt="Your profile photo" />
          ) : (
            <div className="empty">No photo</div>
          )}
          <div>
            <label className="dash-file">
              <Upload size={15} /> Choose photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy}
                onChange={(e) => uploadFile("photo", e.target.files?.[0])}
              />
            </label>
            <p className="dash-hint">
              JPG, PNG or WebP, up to 5 MB. A plain-background photo crops best.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2>Resume</h2>
        <div className="dash-resume">
          {resumeUrl ? (
            <p>
              <a href={resumeUrl} target="_blank" rel="noreferrer">
                View current resume (PDF)
              </a>
            </p>
          ) : (
            <p className="dash-hint">No resume uploaded yet.</p>
          )}
          <label className="dash-file">
            <Upload size={15} /> Choose resume PDF
            <input
              type="file"
              accept="application/pdf"
              disabled={busy}
              onChange={(e) => uploadFile("resume", e.target.files?.[0])}
            />
          </label>
          <p className="dash-hint">
            PDF only, up to 10 MB. Anyone with the link can open it, so remove
            private details such as your home address first.
          </p>
        </div>
      </section>

      <form onSubmit={saveText} className="dash-form">
        <section>
          <h2>Details</h2>
          <div className="dash-row">
            <label>
              Full name
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100} />
            </label>
            <label>
              Title
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
            </label>
          </div>
          <label>
            Tagline
            <input value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={160} />
          </label>
          <label>
            Short introduction (shown on the homepage)
            <textarea value={intro} onChange={(e) => setIntro(e.target.value)} maxLength={600} />
          </label>
          <label>
            About me (shown on the About page)
            <textarea value={about} onChange={(e) => setAbout(e.target.value)} maxLength={3000} />
          </label>
          <div className="dash-row">
            <label>
              Location
              <input value={location} onChange={(e) => setLocation(e.target.value)} maxLength={100} />
            </label>
            <label>
              Public email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} />
            </label>
          </div>
        </section>

        <button className="dash-btn" disabled={busy}>
          <Save size={16} /> {busy ? "Working..." : "Save changes"}
        </button>
      </form>

      {message && <p className="dash-note">{message}</p>}
      {error && <p className="dash-error">{error}</p>}
    </div>
  );
}
