import { createClient } from "@supabase/supabase-js";

// A Supabase client for PUBLIC pages. It uses no cookies and no login,
// so it can only read what the database rules allow visitors to read.
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
