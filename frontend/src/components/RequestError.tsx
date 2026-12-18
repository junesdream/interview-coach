"use client";

import { useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import SignInDialog from "@/components/SignInDialog";
import { ApiError } from "@/lib/api";

// Error of an API call. At the daily limit, guests get a button to sign in.
export default function RequestError({ error }: { error: Error }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const askToSignIn = error instanceof ApiError && error.status === 429 && !error.signedIn;

  if (!askToSignIn) return <ErrorMessage>{error.message}</ErrorMessage>;

  return (
    <>
      <ErrorMessage>
        {error.message} Sign in for more interviews.{" "}
        <button
          type="button"
          className="ml-1 min-h-11 rounded-[10px] border border-alert-border px-4 font-semibold hover:bg-alert-bg"
          onClick={() => setDialogOpen(true)}
        >
          Sign in
        </button>
      </ErrorMessage>
      <SignInDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
}
