import { chipClass } from "@/lib/ui";

// Small pill while the free server wakes up. Shows nothing when the server is ready.
export default function ServerStatus({ waking }: { waking: boolean }) {
  if (!waking) return null;
  return (
    <span role="status" className={`${chipClass} gap-2`}>
      <span className="size-2 shrink-0 rounded-full bg-silver motion-safe:animate-pulse" />
      Server is starting… (free hosting, up to 1 min)
    </span>
  );
}
