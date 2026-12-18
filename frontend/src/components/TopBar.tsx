import LevelStamp from "@/components/LevelStamp";
import ServerStatus from "@/components/ServerStatus";
import ThemeToggle from "@/components/ThemeToggle";
import type { InterviewConfig } from "@/lib/api";
import { chipClass, formatCost } from "@/lib/ui";

type Props = {
  interview: InterviewConfig;
  totalCost: number;
  waking: boolean; // free server is still starting
  mobileMenu: React.ReactNode; // the hamburger button, shown on small screens only
};

export default function TopBar({ interview, totalCost, waking, mobileMenu }: Props) {
  return (
    <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center gap-x-3 gap-y-2 border-b border-line-divider bg-page/90 px-4 py-2 backdrop-blur sm:px-8">
      {/* small screens: hamburger + app name */}
      <div className="flex items-center gap-3 lg:hidden">
        {mobileMenu}
        <span className="font-heading text-lg font-bold">Interview Coach</span>
      </div>

      {/* large screens: what is being practiced */}
      <div className="hidden min-w-0 items-center gap-3 lg:flex">
        <h1 className="heading-glow font-heading text-xl font-bold">
          {interview.interview_type} interview
        </h1>
        {interview.role && <span className={`${chipClass} max-w-48 truncate`}>{interview.role}</span>}
        <LevelStamp level={interview.seniority} />
      </div>

      {/* small screens: own row below the bar */}
      <div className="order-last w-full lg:order-none lg:w-auto">
        <ServerStatus waking={waking} />
      </div>

      <div className="ml-auto flex items-center gap-3">
        <span className={`${chipClass} gap-2 py-2`}>
          <span className="hidden sm:inline">Cost</span>
          <span className="font-semibold text-heading">{formatCost(totalCost)}</span>
        </span>
        <ThemeToggle />
      </div>
    </header>
  );
}
