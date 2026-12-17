import { User } from "lucide-react";
// bottom of the sidebar
export default function UserBlock() {
  return (
    <div className="flex items-center gap-3 rounded-[14px] border-[1.5px] border-line bg-card p-4 shadow-card">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-muted">
        <User className="size-5" />
      </span>
      <p className="flex-1 text-base text-muted">Sign-in coming soon</p>
      {/* the "Sign in" button goes here later */}
    </div>
  );
}
