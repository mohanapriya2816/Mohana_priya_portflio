import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import SkillsManager from "@/components/admin/SkillsManager";

export default async function AdminSkillsPage() {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase
    .from("skills")
    .select("id, name, category, level, sort_order")
    .order("name", { ascending: true });

  return (
    <>
      <p className="section-label">SKILLS</p>
      <h1>Your <em>skills.</em></h1>
      <p className="dash-sub">
        Add only skills you genuinely have. Level is optional, so choose
        &quot;Not set&quot; if you are unsure. You can edit or delete any skill later.
      </p>
      <SkillsManager initial={data ?? []} />
    </>
  );
}
