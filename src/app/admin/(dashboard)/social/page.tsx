import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import SocialManager from "@/components/admin/SocialManager";

export default async function AdminSocialPage() {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase
    .from("social_links")
    .select("id, platform, url, sort_order");

  return (
    <>
      <p className="section-label">SOCIAL LINKS</p>
      <h1>Your <em>links.</em></h1>
      <p className="dash-sub">
        GitHub, LinkedIn, email and other places where people can find you.
      </p>
      <SocialManager initial={data ?? []} />
    </>
  );
}
