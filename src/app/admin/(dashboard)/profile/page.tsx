import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ProfileForm from "@/components/admin/ProfileForm";

export default async function AdminProfilePage() {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase
    .from("profile")
    .select("*")
    .eq("id", 1)
    .single();

  return (
    <>
      <p className="section-label">PROFILE</p>
      <h1>Your <em>profile.</em></h1>
      <p className="dash-sub">
        Fill in only what is true. Empty fields stay empty. Changes are saved to
        your Supabase database.
      </p>
      <ProfileForm initial={data ?? {}} />
    </>
  );
}
