"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import CollapsibleRow from "@/components/CollapsibleRow";
import ErrorMessage from "@/components/ErrorMessage";
import { getFortune } from "@/lib/api";
import type { FortuneResponse } from "@/lib/api";
import { formatCost, inputClass, labelClass, secondaryButtonClass } from "@/lib/ui";

type Props = {
  role: string;
  model: string;
  maxTokens: number;
  onCost: (usd: number) => void;
};

export default function Fortune({ role, model, maxTokens, onCost }: Props) {
  const [birthday, setBirthday] = useState("1995-01-01");
  // "en-CA" gives the date as YYYY-MM-DD, which is what <input type="date"> needs
  const [interviewDay, setInterviewDay] = useState(new Date().toLocaleDateString("en-CA"));
  const [result, setResult] = useState<FortuneResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function read() {
    setError("");
    setLoading(true);
    try {
      const res = await getFortune({
        birthday,
        interview_day: interviewDay,
        role,
        model,
        max_tokens: maxTokens,
      });
      setResult(res);
      onCost(res.cost_usd);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <CollapsibleRow
      icon={<Sparkles className="size-5" />}
      title="Interview fortune (just for fun)"
    >
      <label className={labelClass}>
        Your birthday
        <input
          type="date"
          className={`${inputClass} mt-1`}
          value={birthday}
          onChange={(e) => setBirthday(e.target.value)}
        />
      </label>
      <label className={labelClass}>
        Interview date
        <input
          type="date"
          className={`${inputClass} mt-1`}
          value={interviewDay}
          onChange={(e) => setInterviewDay(e.target.value)}
        />
      </label>
      <button
        className={secondaryButtonClass}
        onClick={read}
        disabled={loading || !birthday || !interviewDay}
      >
        {loading ? "Reading the stars..." : "Read my fortune"}
      </button>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {result && (
        <div className="space-y-2">
          <p>
            <strong>{result.zodiac}</strong> · <strong>{result.animal}</strong>
          </p>
          <p className="text-muted">
            Biorhythm:{" "}
            {Object.entries(result.biorhythm)
              .map(([name, value]) => `${name} ${value}`)
              .join(" · ")}
          </p>
          <p className="whitespace-pre-wrap">{result.text}</p>
          <p className="text-xs text-muted">
            {result.tokens_in} in / {result.tokens_out} out · {formatCost(result.cost_usd)}
          </p>
        </div>
      )}
    </CollapsibleRow>
  );
}
