import { Plus } from "lucide-react";
import DevSettings from "@/components/DevSettings";
import Fortune from "@/components/Fortune";
import InterviewSettings from "@/components/InterviewSettings";
import Logo from "@/components/Logo";
import UserBlock from "@/components/UserBlock";
import type { DevConfig, InterviewConfig, Options } from "@/lib/api";
import { accentOutlineClass } from "@/lib/ui";

type Props = {
  options: Options | null; // null while the options are loading
  interview: InterviewConfig;
  dev: DevConfig;
  resetKey: number;
  onChangeInterview: (patch: Partial<InterviewConfig>) => void;
  onChangeDev: (patch: Partial<DevConfig>) => void;
  onNewInterview: () => void;
  onCost: (usd: number) => void;
};

// Everything in the sidebar. Used twice: fixed on desktop, inside a Sheet on mobile.
export default function Sidebar({
  options,
  interview,
  dev,
  resetKey,
  onChangeInterview,
  onChangeDev,
  onNewInterview,
  onCost,
}: Props) {
  return (
    <div className="flex min-h-full flex-col gap-5 p-5">
      <Logo size={44} />

      <button
        className={`${accentOutlineClass} flex items-center justify-center gap-2`}
        onClick={onNewInterview}
      >
        <Plus className="size-5" />
        New interview
      </button>

      {options ? (
        <>
          <InterviewSettings
            options={options}
            config={interview}
            resetKey={resetKey}
            onChange={onChangeInterview}
          />
          <div className="space-y-3">
            <DevSettings
              options={options}
              config={dev}
              resetKey={resetKey}
              onChange={onChangeDev}
            />
            <Fortune
              role={interview.role}
              model={dev.model}
              maxTokens={dev.max_tokens}
              onCost={onCost}
            />
          </div>
        </>
      ) : (
        <p className="text-muted">Loading settings...</p>
      )}

      <div className="mt-auto">
        <UserBlock />
      </div>
    </div>
  );
}
