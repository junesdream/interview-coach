"use client";

import { useState } from "react";
import { inputClass } from "@/lib/ui";

type Props = {
  label: string;
  value: string | number;
  onCommit: (value: string) => void; // called when the user leaves the field
  multiline?: boolean;
  type?: "text" | "number";
  placeholder?: string;
  list?: string;
  min?: number;
  max?: number;
  step?: number;
};

// A text field that only reports its value on blur (not on every keystroke).
// This way the "Settings changed" question is asked once, not per letter.
// To show `value` again (after "No"), the parent gives the field a new `key`.
export default function CommitInput({
  label, value, onCommit, multiline, type = "text", placeholder, list, min, max, step,
}: Props) {
  const [draft, setDraft] = useState(String(value));

  const common = {
    className: `${inputClass} mt-1`,
    value: draft,
    placeholder,
    onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) =>
      setDraft(e.target.value),
    onBlur: () => onCommit(draft),
  };

  return (
    <label className="block text-sm text-zinc-300">
      {label}
      {multiline ? (
        <textarea {...common} rows={5} />
      ) : (
        <input {...common} type={type} list={list} min={min} max={max} step={step} />
      )}
    </label>
  );
}
