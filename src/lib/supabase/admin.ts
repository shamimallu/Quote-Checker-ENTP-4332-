import { createClient } from "@supabase/supabase-js";

// SERVER ONLY. Uses SUPABASE_SECRET_KEY, which skips row level security and can read every
// person's data. Only import this from route handlers that check who is calling (the daily
// reminder job checks CRON_SECRET; unsubscribe needs the person's own token). Never import it
// from a component, and never give the key a NEXT_PUBLIC_ prefix.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
