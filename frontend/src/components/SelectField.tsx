import { inputClass } from "@/lib/ui";

type Props = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

export default function SelectField({ label, value, options, onChange }: Props) {
  return (
    <label className="block text-sm text-zinc-300">
      {label}
      <select
        className={`${inputClass} mt-1`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
