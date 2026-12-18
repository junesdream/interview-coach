"use client";

import { useRef, useState } from "react";
import CommitInput from "@/components/CommitInput";
import ErrorMessage from "@/components/ErrorMessage";
import { extractText } from "@/lib/api";
import { secondaryButtonClass } from "@/lib/ui";

type Props = {
  label: string;
  value: string;
  placeholder: string;
  onCommit: (value: string) => void;
};

// A text area plus a button that fills it with the text of a PDF, TXT or MD file.
// The user can still edit the text afterwards.
export default function TextUploadField({ label, value, placeholder, onCommit }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0); // new value = text area shows the saved value again

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // so the same file can be chosen again
    if (!file) return;

    setError("");
    setReading(true);
    try {
      const res = await extractText(file);
      onCommit(res.text);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setReading(false);
    }
  }

  return (
    <div className="space-y-2">
      <CommitInput
        label={label}
        value={value}
        key={version}
        multiline
        placeholder={placeholder}
        onCommit={onCommit}
      />
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.txt,.md"
        className="hidden"
        onChange={upload}
      />
      <button
        type="button"
        className={`${secondaryButtonClass} w-full`}
        disabled={reading}
        onClick={() => fileRef.current?.click()}
      >
        {reading ? "Reading file…" : "Upload PDF or TXT"}
      </button>
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </div>
  );
}
