import { labelClass } from "@/lib/ui";

type Props = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

// buttons side by side, exactly one is selected (like radio buttons)
export default function SegmentedField({ label, value, options, onChange }: Props) {
  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div role="radiogroup" aria-label={label} className="mt-1 grid grid-cols-3 gap-2">
        {options.map((o) => {
          const selected = o === value;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(o)}
              className={`min-h-11 rounded-[10px] border text-base ${
                selected
                  ? "border-accent bg-accent-soft font-medium text-accent"
                  : "border-line-field bg-field text-muted hover:border-line hover:text-foreground"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}
