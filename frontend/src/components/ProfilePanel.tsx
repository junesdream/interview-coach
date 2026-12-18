"use client";

import { useId, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useAuth } from "@/components/AuthProvider";
import ErrorMessage from "@/components/ErrorMessage";
import StampButton from "@/components/StampButton";
import { getDisplayName } from "@/lib/user";
import { inputClass, labelClass } from "@/lib/ui";

// Content of the profile popover: email, display name, sign out
export default function ProfilePanel({ user }: { user: User }) {
  const { updateDisplayName, signOut } = useAuth();
  const nameId = useId();
  const [name, setName] = useState(getDisplayName(user));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    setError("");
    setSaving(true);
    try {
      await updateDisplayName(name.trim());
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="truncate text-sm text-muted" title={user.email}>
        {user.email}
      </p>

      <form className="space-y-3" onSubmit={save}>
        <div>
          <label htmlFor={nameId} className={`${labelClass} mb-1`}>
            Display name
          </label>
          <input
            id={nameId}
            className={inputClass}
            value={name}
            maxLength={50}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <StampButton variant="outline" type="submit" disabled={saving || !name.trim()}>
          {saving ? "Saving..." : "Save"}
        </StampButton>
        {saved && (
          <p role="status" className="text-sm text-foreground">
            Saved
          </p>
        )}
        {error && <ErrorMessage>{error}</ErrorMessage>}
      </form>

      <button
        type="button"
        className="min-h-11 text-base text-muted underline underline-offset-4 hover:text-foreground"
        onClick={signOut}
      >
        Sign out
      </button>
    </div>
  );
}
