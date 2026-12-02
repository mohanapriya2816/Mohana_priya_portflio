import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowUpRight, Github } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import PageShell from "@/components/site/PageShell";
import { CATEGORY_LABEL, STATUS_LABEL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Project details",
  description: "Details about a project: technologies, features and my contribution.",
};

async function ProjectDetail({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  await connection();

  const { slug } = await searchParams;
  if (!slug) notFound();

  const supabase = createPublicClient();
  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (!project) notFound();

  const descriptionParagraphs = (project.description ?? "")
    .split(/\n\s*\n/)
    .map((t: string) => t.trim())
    .filter(Boolean);
  const technologies: string[] = project.technologies ?? [];
  const features: string[] = project.features ?? [];

  return (
    <section className="section shell">
      <Link className="detail-back" href="/projects">← All projects</Link>

      <div className="detail-meta">
        {project.category && <span className="status">{(CATEGORY_LABEL[project.category] ?? project.category).toUpperCase()}</span>}
        {project.status && <span className="status">{STATUS_LABEL[project.status] ?? String(project.status).toUpperCase()}</span>}
      </div>

      <h1 className="page-title">{project.title}</h1>

      {project.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="detail-img" src={project.image_url} alt={project.title} />
      )}

      {descriptionParagraphs.length > 0 && (
        <div className="detail-block">
          <h3>About this project</h3>
          {descriptionParagraphs.map((t: string, i: number) => <p key={i}>{t}</p>)}
        </div>
      )}

      {technologies.length > 0 && (
        <div className="detail-block">
          <h3>Technologies used</h3>
          <div className="skill-tags">{technologies.map((t) => <span key={t}>{t}</span>)}</div>
        </div>
      )}

      {features.length > 0 && (
        <div className="detail-block">
          <h3>Features</h3>
          <ul className="detail-list">{features.map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
      )}

      {project.contribution && (
        <div className="detail-block">
          <h3>My contribution</h3>
          <p>{project.contribution}</p>
        </div>
      )}

      {(project.github_url || project.live_url) && (
        <div className="detail-actions">
          {project.github_url && (
            <a className="primary-btn" href={project.github_url} target="_blank" rel="noreferrer">
              View on GitHub <Github size={17} />
            </a>
          )}
          {project.live_url && (
            <a className="text-btn" href={project.live_url} target="_blank" rel="noreferrer">
              Live demo <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      )}
    </section>
  );
}

export default function ProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  return <PageShell><ProjectDetail searchParams={searchParams} /></PageShell>;
}
