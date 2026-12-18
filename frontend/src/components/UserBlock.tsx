"use client";

import { useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { User } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import Avatar from "@/components/Avatar";
import ProfilePanel from "@/components/ProfilePanel";
import SignInDialog from "@/components/SignInDialog";
import StampButton from "@/components/StampButton";
import { cardClass } from "@/lib/ui";
import { getDisplayName } from "@/lib/user";

const blockClass =
  "flex items-center gap-3 rounded-[14px] border-[1.5px] border-line bg-card shadow-card";

// bottom of the sidebar (used in the desktop sidebar and in the mobile menu)
export default function UserBlock() {
  const { user, loading } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);

  if (user) {
    // the whole block is a button that opens the profile popover above it
    return (
      <Popover.Root>
        <Popover.Trigger className={`${blockClass} w-full p-3 text-left hover:bg-hover-soft`}>
          <Avatar user={user} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-base font-medium">{getDisplayName(user)}</span>
            <span className="block text-xs text-muted">Signed in</span>
          </span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="top" align="start" sideOffset={8} className="z-[70]">
            <Popover.Popup
              className={`${cardClass} w-[min(18rem,calc(100vw-2rem))] text-foreground outline-none`}
            >
              <ProfilePanel user={user} />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    );
  }

  return (
    <div className={`${blockClass} p-4`}>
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
    </div>
  );
}
