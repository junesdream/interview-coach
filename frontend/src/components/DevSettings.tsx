import CommitInput from "@/components/CommitInput";
import SelectField from "@/components/SelectField";
import type { DevConfig, Options } from "@/lib/api";
import { cardClass } from "@/lib/ui";

type Props = {
  options: Options;
  config: DevConfig;
  resetKey: number;
  onChange: (patch: Partial<DevConfig>) => void;
};

// turn the typed text into a number inside the allowed range
function toNumber(text: string, min: number, max: number, fallback: number): number {
  const n = parseFloat(text);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export default function DevSettings({ options, config, resetKey, onChange }: Props) {
  return (
    <details className={cardClass}>
      <summary className="cursor-pointer text-lg font-semibold">Developer settings</summary>
      <div className="mt-4 space-y-4">
        <SelectField
          label="Prompting technique"
          value={config.technique}
          options={options.techniques}
          onChange={(v) => onChange({ technique: v })}
        />
        <SelectField
          label="Model"
          value={config.model}
          options={options.models}
          onChange={(v) => onChange({ model: v })}
        />
        <CommitInput
          label="Temperature (0 - 2)"
          type="number"
          min={0}
          max={2}
          step={0.1}
          value={config.temperature}
          key={`temp-${resetKey}`}
          onCommit={(v) =>
            onChange({ temperature: toNumber(v, 0, 2, config.temperature) })
          }
        />
        <CommitInput
          label="Max tokens (500 - 8000)"
          type="number"
          min={500}
          max={8000}
          step={500}
          value={config.max_tokens}
          key={`tokens-${resetKey}`}
          onCommit={(v) =>
            onChange({ max_tokens: Math.round(toNumber(v, 500, 8000, config.max_tokens)) })
          }
        />
        <SelectField
          label="Reasoning effort"
          value={config.effort}
          options={options.efforts}
          onChange={(v) => onChange({ effort: v })}
        />
      </div>
    </details>
  );
}
