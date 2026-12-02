"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setBusy(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setBusy(false);
    if (error) {
      setMessage("Sign in failed. Check your email and password.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="admin-page">
      <div className="admin-card">
        <div className="admin-mark"><LockKeyhole /></div>
        <p className="section-label">PRIVATE AREA</p>
        <h1>Admin <em>sign in.</em></h1>
        <p className="admin-copy">Sign in with the admin account you created in Supabase.</p>
        <form onSubmit={signIn}>
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Your password"
            />
          </label>
          <button disabled={busy}>{busy ? "Signing in..." : "Sign in securely"}</button>
        </form>
        {message && <p className="admin-message">{message}</p>}
        <div className="security-note">
          <ShieldCheck size={18} /> Only the registered admin account can manage this site.
        </div>
        <a className="back-link" href="/">← Back to portfolio</a>
      </div>
    </main>
  );
}
