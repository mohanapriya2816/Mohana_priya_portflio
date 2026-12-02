import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ExperienceManager from "@/components/admin/ExperienceManager";

export default async function AdminExperiencePage() {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase
    .from("experience")
    .select("id, type, organization, role, start_date, end_date, is_current, description, sort_order");

  return (
    <>
      <p className="section-label">EXPERIENCE</p>
      <h1>Your <em>experience.</em></h1>
      <p className="dash-sub">
        Internships, jobs, technical roles, college responsibilities and
        leadership activities. Add only what you really did.
      </p>
      <ExperienceManager initial={data ?? []} />
    </>
  );
}
