import ThemeToggle from "@/components/ThemeToggle";
import { formatCost, secondaryButtonClass } from "@/lib/ui";

type Props = {
  totalCost: number;
  onNewInterview: () => void;
};

export default function Header({ totalCost, onNewInterview }: Props) {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">🎯 Interview Coach</h1>
        <p className="mt-1 text-muted">Practice interviews with an AI coach</p>
      </div>
      {/* right side: there is room here for a "Sign in" button later */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted">Total: {formatCost(totalCost)}</span>
        <button className={secondaryButtonClass} onClick={onNewInterview}>
          New interview
        </button>
        <ThemeToggle />
      </div>
    </header>
  );
}
