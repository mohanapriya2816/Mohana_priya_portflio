import type { Metadata } from "next";
import { connection } from "next/server";
import { Sparkles } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import PageShell from "@/components/site/PageShell";
import { SKILL_GROUPS } from "@/lib/site";

type Skill = { id: string; name: string; category: string; level: string | null };

function levelText(level: string | null) {
  if (!level) return "";
  return " · " + level.charAt(0).toUpperCase() + level.slice(1);
}

export const metadata: Metadata = {
  title: "Skills",
  description: "Skills in software development, AI and machine learning, and hardware and electronics.",
};

async function SkillsContent() {
  await connection();

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("skills")
    .select("id, name, category, level")
    .order("name");
  const skills = (data ?? []) as Skill[];

  return (
    <section className="section shell">
      <div className="section-label">TOOLKIT</div>
      <h1 className="page-title">Skills I&apos;m <em>building.</em></h1>
      <p className="page-sub">My current skill set, updated as I keep learning.</p>

      {skills.length > 0 ? (
        <div className="skill-grid">
          {SKILL_GROUPS.map((group) => {
            const items = skills.filter((s) => s.category === group.key);
            if (items.length === 0) return null;
            const Icon = group.icon;
            return (
              <article className="skill-card" key={group.key}>
                <div className="skill-icon"><Icon /></div>
                <h3>{group.title}</h3>
                <div className="skill-tags">
                  {items.map((s) => (
                    <span key={s.id}>{s.name}{levelText(s.level)}</span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-gallery"><Sparkles /><div><b>Skills coming soon.</b><span>Add skills in the admin dashboard.</span></div></div>
      )}
    </section>
  );
}

export default function SkillsPage() {
  return <PageShell><SkillsContent /></PageShell>;
}
