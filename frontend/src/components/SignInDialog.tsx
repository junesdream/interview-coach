"use client";

import { useId, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import ErrorMessage from "@/components/ErrorMessage";
import StampButton from "@/components/StampButton";
import { cardClass, inputClass, labelClass } from "@/lib/ui";

// GitHub mark (simple-icons, CC0), takes the text color
function GitHubMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// Small modal: email in, magic link out. Escape and the X button close it.
export default function SignInDialog({ open, onOpenChange }: Props) {
  const { signInWithEmail, signInWithGitHub } = useAuth();
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  function changeOpen(next: boolean) {
    if (!next) {
      setSent(false);
      setError("");
    }
    onOpenChange(next);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSent(false);
    setSending(true);
    try {
      await signInWithEmail(email.trim());
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  async function continueWithGitHub() {
    setError("");
    try {
      await signInWithGitHub(); // the browser goes to GitHub and comes back signed in
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-black/60 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          className={`${cardClass} fixed top-1/2 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 space-y-4 text-foreground transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0`}
        >
          <Dialog.Close
            aria-label="Close"
            className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-[10px] text-muted hover:bg-hover-soft hover:text-foreground"
          >
            <XIcon className="size-5" />
          </Dialog.Close>

          <Dialog.Title className="pr-10 font-heading text-xl font-bold">Sign in</Dialog.Title>
          <Dialog.Description className="text-muted">
            We send you a link by email. No password needed.
          </Dialog.Description>

          <button
            type="button"
            className="flex min-h-11 w-full items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] border-silver px-4 text-[15px] font-semibold text-foreground hover:bg-hover-soft"
            onClick={continueWithGitHub}
          >
            <GitHubMark />
            Continue with GitHub
          </button>

          <div className="flex items-center gap-3 text-sm text-muted">
            <span className="h-px flex-1 bg-line-divider" />
            or
            <span className="h-px flex-1 bg-line-divider" />
          </div>

          <form className="space-y-4" onSubmit={submit}>
            <div>
              <label htmlFor={emailId} className={`${labelClass} mb-1`}>
                Email
              </label>
              <input
                id={emailId}
                type="email"
                required
                autoComplete="email"
                className={inputClass}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <StampButton variant="filled" type="submit" className="w-full" disabled={sending}>
              {sending ? "Sending..." : "Send magic link"}
            </StampButton>
          </form>

          {sent && (
            <p role="status" className="text-base text-foreground">
              Check your inbox for the sign-in link.
            </p>
          )}
          {error && <ErrorMessage>{error}</ErrorMessage>}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
