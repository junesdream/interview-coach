import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

// One browser client for the whole app. It is created on first use, which only happens in the
// browser (effects and click handlers), so the server never builds it during prerender.
export function getSupabase(): SupabaseClient {
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true } },
    );
  }
  return client;
}
