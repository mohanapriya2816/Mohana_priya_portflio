import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight, Code2, Sparkles } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import PageShell from "@/components/site/PageShell";
import { CATEGORY_LABEL, STATUS_LABEL, short } from "@/lib/site";

type Project = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  image_url: string | null;
  technologies: string[] | null;
  github_url: string | null;
  live_url: string | null;
  category: string | null;
  status: string | null;
};

function href(category?: string, status?: string) {
  const q = new URLSearchParams();
  if (category) q.set("category", category);
  if (status) q.set("status", status);
  const qs = q.toString();
  return qs ? `/projects?${qs}` : "/projects";
}

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects I have built and am building, with filters by category and status.",
};

async function ProjectsContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string }>;
}) {
  await connection();

  const params = await searchParams;
  const category = params.category && params.category in CATEGORY_LABEL ? params.category : undefined;
  const status = params.status && params.status in STATUS_LABEL ? params.status : undefined;

  const supabase = createPublicClient();
  let query = supabase
    .from("projects")
    .select("id, slug, title, description, image_url, technologies, github_url, live_url, category, status")
    .eq("published", true);
  if (category) query = query.eq("category", category);
  if (status) query = query.eq("status", status);
  const { data } = await query
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });
  const projects = (data ?? []) as Project[];

  return (
    <section className="section shell">
      <div className="section-label">SELECTED WORK</div>
      <h1 className="page-title">Selected <em>work.</em></h1>
      <p className="page-sub">Projects I have built and am building. Use the filters to narrow them down.</p>

      <div className="filter-row">
        <span className="filter-label">CATEGORY</span>
        <Link className={`filter-chip ${!category ? "on" : ""}`} href={href(undefined, status)}>All</Link>
        {Object.entries(CATEGORY_LABEL).map(([value, label]) => (
          <Link key={value} className={`filter-chip ${category === value ? "on" : ""}`} href={href(value, status)}>
            {label}
          </Link>
        ))}
      </div>
      <div className="filter-row" style={{ marginBottom: 30 }}>
        <span className="filter-label">STATUS</span>
        <Link className={`filter-chip ${!status ? "on" : ""}`} href={href(category, undefined)}>Any</Link>
        {Object.entries(STATUS_LABEL).map(([value, label]) => (
          <Link key={value} className={`filter-chip ${status === value ? "on" : ""}`} href={href(category, value)}>
            {label.charAt(0) + label.slice(1).toLowerCase()}
          </Link>
        ))}
      </div>

      {projects.length > 0 ? (
        <div className="project-grid">
          {projects.map((project, i) => (
            <article className="project-card" key={project.id}>
              <div className="project-top">
                <span>{String(i + 1).padStart(2, "0")}</span>
                {project.status && <span className="status">{STATUS_LABEL[project.status] ?? project.status.toUpperCase()}</span>}
              </div>
              <div className="project-art" style={project.image_url ? { position: "relative", overflow: "hidden" } : undefined}>
                {project.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={project.image_url}
                    alt={project.title}
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <><div className="project-orb" /><Code2 size={36} /></>
                )}
              </div>
              <h3>{project.title}</h3>
              {project.description && <p>{short(project.description, 170)}</p>}
              {project.technologies && project.technologies.length > 0 && (
                <div className="skill-tags">
                  {project.technologies.slice(0, 6).map((t) => <span key={t}>{t}</span>)}
                </div>
              )}
              <span className="project-foot">
                <Link href={`/project?slug=${encodeURIComponent(project.slug)}`}>View details <ArrowUpRight size={16} /></Link>
                {project.github_url && (
                  <a href={project.github_url} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} /></a>
                )}
                {project.live_url && (
                  <a href={project.live_url} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={16} /></a>
                )}
              </span>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-gallery">
          <Sparkles />
          <div>
            <b>{category || status ? "No projects match these filters." : "Projects coming soon."}</b>
            <span>{category || status ? "Try choosing All or Any." : "Published projects from the admin dashboard will appear here."}</span>
          </div>
        </div>
      )}
    </section>
  );
}

export default function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string }>;
}) {
  return <PageShell><ProjectsContent searchParams={searchParams} /></PageShell>;
}
