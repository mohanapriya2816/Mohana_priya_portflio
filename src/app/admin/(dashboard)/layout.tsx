import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/admin/Sidebar";
import { signOut } from "../actions";
import "../admin.css";

async function Shell({ children }: { children: React.ReactNode }) {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");

  if (!isAdmin) {
    return (
      <main className="admin-page">
        <div className="admin-card">
          <p className="section-label">ADMIN DASHBOARD</p>
          <h1>Not <em>allowed.</em></h1>
          <p className="admin-copy">
            You are signed in, but this account is not registered as an admin.
          </p>
          <form action={signOut}>
            <button>Sign out</button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="dash">
      <Sidebar />
      <main className="dash-main">{children}</main>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <main className="admin-page">
          <div className="admin-card">
            <p className="admin-copy">Loading...</p>
          </div>
        </main>
      }
    >
      <Shell>{children}</Shell>
    </Suspense>
  );
}
