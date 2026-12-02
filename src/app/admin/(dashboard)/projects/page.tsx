import Link from "next/link";
import { connection } from "next/server";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import ProjectsList from "@/components/admin/ProjectsList";
import "@/components/admin/projects.css";

export default async function AdminProjectsPage() {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("id, title, slug, image_url, category, status, featured, published")
    .order("created_at", { ascending: false });

  return (
    <>
      <div className="pj-top">
        <div>
          <p className="section-label">PROJECTS</p>
          <h1>Your <em>projects.</em></h1>
          <p className="dash-sub">
            Add only projects you really worked on. A project stays a draft
            until you switch on Published.
          </p>
        </div>
        <Link href="/admin/projects/new" className="pj-add">
          <Plus size={16} /> Add project
        </Link>
      </div>
      <ProjectsList initial={data ?? []} />
    </>
  );
}
