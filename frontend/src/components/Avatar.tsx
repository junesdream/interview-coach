"use client";

import { useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getDisplayName } from "@/lib/user";

// 36px circle: the GitHub picture, or the first letter of the name if there is none
export default function Avatar({ user }: { user: User }) {
  const [failed, setFailed] = useState(false);
  const url: string | undefined = user.user_metadata?.avatar_url;

  if (url && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- the picture comes from any host
      <img
        src={url}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="size-9 shrink-0 rounded-full border border-silver object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-silver font-heading text-base font-bold uppercase text-silver"
    >
      {getDisplayName(user)[0]}
    </span>
  );
}
