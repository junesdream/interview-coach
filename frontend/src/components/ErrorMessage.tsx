import { TriangleAlert } from "lucide-react";

// error messages are amber with a warning icon, never red (red is the brand color)
export default function ErrorMessage({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2.5 rounded-[10px] border border-alert-border bg-alert-bg px-3.5 py-2.5 text-base text-alert-text"
    >
      <TriangleAlert className="mt-0.5 size-5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
