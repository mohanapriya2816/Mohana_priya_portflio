import type { Metadata } from "next";
import { connection } from "next/server";
import { Sparkles } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import PageShell from "@/components/site/PageShell";
import { TYPE_LABEL, fmt } from "@/lib/site";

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

export const metadata: Metadata = {
  title: "Experience",
  description: "Experience, technical roles and responsibilities.",
};

async function ExperienceContent() {
  await connection();

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("experience")
    .select("id, type, organization, role, start_date, end_date, is_current, description")
    .order("start_date", { ascending: false, nullsFirst: false });
  const items = (data ?? []) as Exp[];

  return (
    <section className="section shell">
      <div className="section-label">EXPERIENCE</div>
      <h1 className="page-title">Learning beyond<br /><em>the classroom.</em></h1>
      <p className="page-sub">Professional experience, technical roles and responsibilities.</p>

      {items.length > 0 ? (
        <div className="timeline">
          {items.map((x) => (
            <article key={x.id}>
              <div className="timeline-dot" />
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
        <div className="empty-gallery"><Sparkles /><div><b>Experience coming soon.</b><span>Add entries in the admin dashboard.</span></div></div>
      )}
    </section>
  );
}

export default function ExperiencePage() {
  return <PageShell><ExperienceContent /></PageShell>;
}
