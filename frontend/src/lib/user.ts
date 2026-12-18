import type { User } from "@supabase/supabase-js";

// Name shown in the UI: own display name, then the name from GitHub, then the email start
export function getDisplayName(user: User): string {
  const meta = user.user_metadata ?? {};
  return (
    meta.display_name || meta.full_name || meta.user_name || user.email?.split("@")[0] || "User"
  );
}
