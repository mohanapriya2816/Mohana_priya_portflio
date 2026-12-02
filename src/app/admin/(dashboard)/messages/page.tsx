import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import MessagesManager from "@/components/admin/MessagesManager";

export default async function AdminMessagesPage() {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase
    .from("messages")
    .select("id, name, email, message, is_read, created_at")
    .order("created_at", { ascending: false });

  return (
    <>
      <p className="section-label">MESSAGES</p>
      <h1>Your <em>inbox.</em></h1>
      <p className="dash-sub" style={{ marginBottom: 6 }}>
        Messages sent through the contact form on your site.
      </p>
      <MessagesManager initial={data ?? []} />
    </>
  );
}
