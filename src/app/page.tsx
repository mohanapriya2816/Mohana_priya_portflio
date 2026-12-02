import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowDown,
  ArrowUpRight,
  BrainCircuit,
  Code2,
  Cpu,
  Download,
  Github,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  Mail,
  Sparkles,
  Twitter,
  Youtube,
} from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import ThemeToggle from "@/components/site/ThemeToggle";
import MobileMenu from "@/components/site/MobileMenu";

type Profile = {
  full_name: string | null;
  title: string | null;
  tagline: string | null;
  intro: string | null;
  about: string | null;
  location: string | null;
  email: string | null;
  photo_url: string | null;
  resume_url: string | null;
};
type Social = { id: string; platform: string; url: string; sort_order: number | null };
type Skill = { id: string; name: string; category: string; level: string | null };
type Project = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  technologies: string[] | null;
  github_url: string | null;
  live_url: string | null;
  status: string | null;
  featured: boolean | null;
};
type Cert = {
  id: string;
  title: string;
  issuer: string | null;
  issued_on: string | null;
  file_url: string | null;
  verification_url: string | null;
};
type Exp = {
  id: string;
  type: string;
  organization: string;
  role: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean | null;
  description: string | null;
};

const SOCIAL_ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  GitHub: Github,
  LinkedIn: Linkedin,
  Email: Mail,
  "X (Twitter)": Twitter,
  Instagram: Instagram,
  YouTube: Youtube,
  Portfolio: Globe,
  Other: Link2,
};

const SKILL_GROUPS = [
  { key: "software", title: "Software Development", icon: Code2 },
  { key: "ai_ml", title: "AI and Machine Learning", icon: BrainCircuit },
  { key: "hardware", title: "Hardware and Electronics", icon: Cpu },
];

const TYPE_LABEL: Record<string, string> = {
  internship: "INTERNSHIP",
  job: "JOB",
  technical_role: "TECHNICAL ROLE",
  college_responsibility: "COLLEGE RESPONSIBILITY",
  leadership: "LEADERSHIP",
};

const STATUS_LABEL: Record<string, string> = {
  completed: "COMPLETED",
  in_progress: "IN PROGRESS",
  planned: "PLANNED",
};

const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
function fmt(d: string | null) {
  if (!d) return "";
  const [y, m] = d.split("-");
  return `${MONTHS[Number(m) - 1] ?? ""} ${y}`;
}
function short(text: string | null, max: number) {
  if (!text) return "";
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text;
}
function isPdf(url: string) {
  return url.toLowerCase().split("?")[0].endsWith(".pdf");
}

async function Portfolio() {
  await connection();

  const supabase = createPublicClient();
  const [profileRes, socialRes, skillRes, projectRes, certRes, expRes] =
    await Promise.all([
      supabase.from("profile").select("*").eq("id", 1).single(),
      supabase.from("social_links").select("id, platform, url, sort_order"),
      supabase.from("skills").select("id, name, category, level").order("name"),
      supabase
        .from("projects")
        .select("id, title, description, image_url, technologies, github_url, live_url, status, featured")
        .eq("published", true)
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase
        .from("certificates")
        .select("id, title, issuer, issued_on, file_url, verification_url")
        .order("issued_on", { ascending: false, nullsFirst: false }),
      supabase
        .from("experience")
        .select("id, type, organization, role, start_date, end_date, is_current, description")
        .order("start_date", { ascending: false, nullsFirst: false }),
    ]);

  const profile = (profileRes.data ?? {}) as Partial<Profile>;
  const socials = ((socialRes.data ?? []) as Social[]).sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );
  const skills = (skillRes.data ?? []) as Skill[];
  const projects = (projectRes.data ?? []) as Project[];
  const certs = (certRes.data ?? []) as Cert[];
  const experience = (expRes.data ?? []) as Exp[];

  const name = (profile.full_name ?? "").trim();
  const words = name.split(/\s+/).filter(Boolean);
  const lastWord = words.length > 1 ? words[words.length - 1] : "";
  const firstWords = words.length > 1 ? words.slice(0, -1).join(" ") : name;

  const emailLink = socials.find((s) => s.platform === "Email");
  const publicEmail =
    (profile.email ?? "").trim() || (emailLink ? emailLink.url.replace(/^mailto:/i, "") : "");

  const aboutParagraphs = (profile.about ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const hasGlance = Boolean((profile.title ?? "").trim() || (profile.location ?? "").trim());

  return (
    <main>
      <nav className="nav shell">
        <Link className="brand" href="/"><span>MP</span><b>Portfolio</b></Link>
        <div className="navlinks">
          <Link href="/about">About</Link><Link href="/skills">Skills</Link>
          <Link href="/projects">Projects</Link><Link href="/experience">Experience</Link>
          <Link href="/certificates">Certificates</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="nav-tools">
          <ThemeToggle />
          <Link className="nav-cta" href="/contact">Let&apos;s connect <ArrowUpRight size={15}/></Link>
          <MobileMenu />
        </div>
      </nav>

      <section className="hero shell" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse"/> OPEN TO LEARNING &amp; OPPORTUNITIES</div>
          {name && <p className="kicker">HELLO, I&apos;M</p>}
          {name && (
            <h1>
              {firstWords}
              {lastWord && <><br/><em>{lastWord}.</em></>}
            </h1>
          )}
          {profile.title && <h2>{profile.title}</h2>}
          {profile.tagline && <p className="tagline">“{profile.tagline}”</p>}
          {profile.intro && <p className="intro">{profile.intro}</p>}
          <div className="hero-actions">
            <Link className="primary-btn" href="/projects">Explore my work <ArrowUpRight size={17}/></Link>
            <Link className="text-btn" href="/contact">Get in touch <ArrowDown size={16}/></Link>
            {profile.resume_url && (
              <a className="text-btn" href={profile.resume_url} target="_blank" rel="noreferrer">
                Download resume <Download size={16}/>
              </a>
            )}
          </div>
          {socials.length > 0 && (
            <div className="socials">
              {socials.map((s) => {
                const Icon = SOCIAL_ICONS[s.platform] ?? Link2;
                const isMail = s.url.toLowerCase().startsWith("mailto:");
                return (
                  <a
                    key={s.id}
                    href={s.url}
                    aria-label={s.platform}
                    {...(isMail ? {} : { target: "_blank", rel: "noreferrer" })}
                  >
                    <Icon />
                  </a>
                );
              })}
            </div>
          )}
        </div>
        <div className="hero-visual">
          <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
          <div className="photo-frame">
            {profile.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photo_url}
                alt={name ? `Portrait of ${name}` : "Portrait"}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 25%" }}
              />
            ) : (
              <Image src="/mohana-priya-profile.jpeg" alt={name ? `Portrait of ${name}` : "Portrait"} fill priority sizes="(max-width: 800px) 80vw, 430px" style={{objectFit:"cover", objectPosition:"center 25%"}}/>
            )}
          </div>
          <div className="float-chip chip-ai"><BrainCircuit size={17}/> AI &amp; ML</div>
          <div className="float-chip chip-code"><Code2 size={17}/> BUILD · CREATE</div>
          <div className="glow-dot"/>
        </div>
        <div className="scroll-note">SCROLL TO EXPLORE <span/></div>
      </section>

      <section className="section shell" id="about">
        <div className="section-label">01 / ABOUT ME</div>
        <div className="section-heading"><h2>Curious mind.<br/><em>Builder&apos;s mindset.</em></h2><p>Engineering foundations, a growing interest in AI, and a drive to turn ideas into useful digital experiences.</p></div>
        {aboutParagraphs.length > 0 || hasGlance ? (
          <div className="about-grid">
            {aboutParagraphs.length > 0 && (
              <div className="info-card" style={hasGlance ? undefined : { gridColumn: "1 / -1" }}>
                <span className="card-index">ABOUT</span>
                {aboutParagraphs.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            )}
            {hasGlance && (
              <div className="info-card accent-card" style={aboutParagraphs.length > 0 ? undefined : { gridColumn: "1 / -1" }}>
                <span className="card-index">AT A GLANCE</span>
                {profile.title && <h3>{profile.title}</h3>}
                {profile.location && <p>{profile.location}</p>}
              </div>
            )}
          </div>
        ) : (
          <div className="empty-gallery"><Sparkles/><div><b>About section coming soon.</b><span>Add your about text in the admin dashboard.</span></div></div>
        )}
      </section>

      <section className="section shell" id="skills">
        <div className="section-label">02 / TOOLKIT</div>
        <div className="section-heading"><h2>Skills I&apos;m <em>building.</em></h2><p>My current skill set, updated as I keep learning.</p></div>
        {skills.length > 0 ? (
          <div className="skill-grid">
            {SKILL_GROUPS.map((group) => {
              const items = skills.filter((s) => s.category === group.key);
              if (items.length === 0) return null;
              const Icon = group.icon;
              return (
                <article className="skill-card" key={group.key}>
                  <div className="skill-icon"><Icon/></div>
                  <h3>{group.title}</h3>
                  <div className="skill-tags">
                    {items.map((s) => (
                      <span key={s.id} title={s.level ?? undefined}>{s.name}</span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-gallery"><Sparkles/><div><b>Skills coming soon.</b><span>Add skills in the admin dashboard.</span></div></div>
        )}
      </section>

      <section className="section shell" id="projects">
        <div className="section-label">03 / SELECTED WORK</div>
        <div className="section-heading"><h2>Selected <em>work.</em></h2><p>Projects I have built and am building.</p></div>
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
                    <><div className="project-orb"/><Code2 size={36}/></>
                  )}
                </div>
                <h3>{project.title}</h3>
                {project.description && <p>{short(project.description, 170)}</p>}
                {project.technologies && project.technologies.length > 0 && (
                  <div className="skill-tags">
                    {project.technologies.slice(0, 6).map((t) => <span key={t}>{t}</span>)}
                  </div>
                )}
                {(project.github_url || project.live_url) && (
                  <span className="project-foot">
                    {project.github_url && (
                      <a href={project.github_url} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16}/></a>
                    )}
                    {project.live_url && (
                      <a href={project.live_url} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={16}/></a>
                    )}
                  </span>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-gallery"><Sparkles/><div><b>Projects coming soon.</b><span>Published projects from the admin dashboard will appear here.</span></div></div>
        )}
      </section>

      <section className="section shell" id="experience">
        <div className="section-label">04 / EXPERIENCE</div>
        <div className="section-heading"><h2>Learning beyond<br/><em>the classroom.</em></h2><p>Professional experience and responsibilities.</p></div>
        {experience.length > 0 ? (
          <div className="timeline">
            {experience.map((x) => (
              <article key={x.id}>
                <div className="timeline-dot"/>
                <div className="timeline-date">
                  {[
                    x.start_date || x.is_current
                      ? `${fmt(x.start_date)} — ${x.is_current ? "PRESENT" : fmt(x.end_date) || "—"}`
                      : "",
                    TYPE_LABEL[x.type] ?? x.type.toUpperCase(),
                  ].filter(Boolean).join(" · ")}
                </div>
                <h3>{x.role} <span>@ {x.organization}</span></h3>
                {x.description && <p>{x.description}</p>}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-gallery"><Sparkles/><div><b>Experience coming soon.</b><span>Add entries in the admin dashboard.</span></div></div>
        )}
      </section>

      <section className="section shell" id="certificates">
        <div className="section-label">05 / CERTIFICATES</div>
        <div className="section-heading"><h2>Every milestone<br/><em>counts.</em></h2><p>Courses and milestones from my learning journey.</p></div>
        {certs.length > 0 ? (
          <div className="about-grid">
            {certs.map((c) => (
              <div className="info-card" key={c.id}>
                <span className="card-index">
                  {[c.issuer, fmt(c.issued_on)].filter(Boolean).join(" · ").toUpperCase() || "CERTIFICATE"}
                </span>
                <h3>{c.title}</h3>
                {c.file_url && !isPdf(c.file_url) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.file_url} alt={c.title} style={{ width: "100%", borderRadius: 10, margin: "10px 0" }} />
                )}
                <p>
                  {c.file_url && (
                    <a href={c.file_url} target="_blank" rel="noreferrer">View certificate <ArrowUpRight size={14}/></a>
                  )}
                  {c.file_url && c.verification_url && " · "}
                  {c.verification_url && (
                    <a href={c.verification_url} target="_blank" rel="noreferrer">Verify <ArrowUpRight size={14}/></a>
                  )}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-gallery"><Sparkles/><div><b>Your learning journey will show here.</b><span>Certificates will appear after you add them in the admin area.</span></div></div>
        )}
      </section>

      <section className="contact-section" id="contact">
        <div className="shell contact-inner">
          <div>
            <div className="section-label">06 / CONTACT</div>
            <h2>Have an idea?<br/><em>Let&apos;s connect.</em></h2>
            <p>I&apos;m always interested in learning, collaborating and exploring new opportunities.</p>
          </div>
          <div className="contact-links">
            {publicEmail && (
              <a href={`mailto:${publicEmail}`}><Mail/> {publicEmail} <ArrowUpRight/></a>
            )}
            {socials
              .filter((s) => s.platform !== "Email")
              .map((s) => {
                const Icon = SOCIAL_ICONS[s.platform] ?? Link2;
                return (
                  <a key={s.id} href={s.url} target="_blank" rel="noreferrer">
                    <Icon/> {s.platform} <ArrowUpRight/>
                  </a>
                );
              })}
          </div>
        </div>
      </section>

      <footer className="shell footer">
        <span>© {new Date().getFullYear()} {name}</span>
        <span>Built to grow with my journey.</span>
        <Link href="/admin">Admin access</Link>
      </footer>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<main className="shell" style={{ padding: "120px 0" }}><p>Loading...</p></main>}>
      <Portfolio />
    </Suspense>
  );
}
