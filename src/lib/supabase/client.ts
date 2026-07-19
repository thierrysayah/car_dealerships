import { createBrowserClient } from "@supabase/ssr";

/** Browser Supabase client (anon key). Returns null if Supabase is not configured. */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}
