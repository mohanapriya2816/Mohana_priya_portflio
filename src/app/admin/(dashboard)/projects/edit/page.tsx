import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ProjectForm from "@/components/admin/ProjectForm";

export default async function EditProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  await connection();

  const { id } = await searchParams;
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .single();

  if (!data) notFound();

  return (
    <>
      <p className="section-label">PROJECTS</p>
      <h1>Edit <em>project.</em></h1>
      <p className="dash-sub">Changes are saved to your database when you click Save project.</p>
      <ProjectForm initial={data} />
    </>
  );
}
