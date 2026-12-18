"use client";

import { useState } from "react";
import { User } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import SignInDialog from "@/components/SignInDialog";
import StampButton from "@/components/StampButton";

// bottom of the sidebar (used in the desktop sidebar and in the mobile menu)
export default function UserBlock() {
  const { user, loading, signOut } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="flex items-center gap-3 rounded-[14px] border-[1.5px] border-line bg-card p-4 shadow-card">
      {user ? (
        <>
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line font-heading text-base font-bold uppercase text-silver"
          >
            {user.email?.[0] ?? "?"}
          </span>
          <p className="min-w-0 flex-1 truncate text-base" title={user.email}>
            {user.email}
          </p>
          <button
            type="button"
            className="min-h-11 shrink-0 px-1 text-base text-muted underline underline-offset-4 hover:text-foreground"
            onClick={signOut}
          >
            Sign out
          </button>
        </>
      ) : (
        <>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-muted">
            <User className="size-5" />
          </span>
          <p className="flex-1 text-base text-muted">{loading ? "..." : "Guest"}</p>
          {!loading && (
            <StampButton variant="outline" className="!px-4" onClick={() => setDialogOpen(true)}>
              Sign in
            </StampButton>
          )}
          <SignInDialog open={dialogOpen} onOpenChange={setDialogOpen} />
        </>
      )}
    </div>
  );
}
