import type { Metadata } from "next";
import { connection } from "next/server";
import { Download, Sparkles } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import PageShell from "@/components/site/PageShell";

export const metadata: Metadata = {
  title: "About",
  description: "About me: my background, interests and goals.",
};

async function AboutContent() {
  await connection();

  const supabase = createPublicClient();
  const { data } = await supabase.from("profile").select("*").eq("id", 1).single();
  const p = data ?? {};

  const name = (p.full_name ?? "").trim();
  const paragraphs = (p.about ?? "")
    .split(/\n\s*\n/)
    .map((t: string) => t.trim())
    .filter(Boolean);

  return (
    <section className="section shell">
      <div className="section-label">ABOUT ME</div>
      <h1 className="page-title">Curious mind.<br /><em>Builder&apos;s mindset.</em></h1>
      <p className="page-sub">{p.tagline ? `“${p.tagline}”` : ""}</p>

      {paragraphs.length > 0 || p.photo_url ? (
        <div className="about-wrap">
          <div>
            {p.photo_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="about-photo" src={p.photo_url} alt={name ? `Portrait of ${name}` : "Portrait"} />
            )}
          </div>
          <div className="about-text">
            {name && <h2 style={{ margin: "0 0 6px" }}>{name}</h2>}
            {p.title && <p className="about-role">{p.title}</p>}
            {p.location && <p className="about-loc">{p.location}</p>}
            {paragraphs.map((t: string, i: number) => <p key={i}>{t}</p>)}
            {p.resume_url && (
              <a className="primary-btn" href={p.resume_url} target="_blank" rel="noreferrer">
                Download resume <Download size={17} />
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="empty-gallery"><Sparkles /><div><b>About section coming soon.</b><span>Add your about text in the admin dashboard.</span></div></div>
      )}
    </section>
  );
}

export default function AboutPage() {
  return <PageShell><AboutContent /></PageShell>;
}
