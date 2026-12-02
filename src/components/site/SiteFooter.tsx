import Link from "next/link";
import { connection } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

export default async function SiteFooter() {
  await connection();

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("profile")
    .select("full_name")
    .eq("id", 1)
    .single();
  const name = (data?.full_name ?? "").trim();

  return (
    <footer className="shell footer">
      <span>© {new Date().getFullYear()} {name}</span>
      <span>Built to grow with my journey.</span>
      <Link href="/admin">Admin access</Link>
    </footer>
  );
}
