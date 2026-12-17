"use client";

import { useState } from "react";
import { getFeedback, toSettings } from "@/lib/api";
import type { DevConfig, InterviewConfig, InterviewFeedback } from "@/lib/api";
import type { UiMessage } from "@/components/Chat";
import { buttonClass, cardClass } from "@/lib/ui";

type Props = {
  interview: InterviewConfig;
  dev: DevConfig;
  messages: UiMessage[];
  feedback: InterviewFeedback | null;
  onFeedback: (feedback: InterviewFeedback) => void;
  onCost: (usd: number) => void;
};

export default function Feedback({ interview, dev, messages, feedback, onFeedback, onCost }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function finish() {
    setError("");
    setLoading(true);
    try {
      const res = await getFeedback({
        settings: toSettings(interview, dev),
        role: interview.role,
        job_description: interview.job_description,
        history: messages.map(({ role, content }) => ({ role, content })),
      });
      onFeedback(res.feedback);
      onCost(res.cost_usd);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={`${cardClass} space-y-4`}>
      <button className={buttonClass} onClick={finish} disabled={loading || messages.length === 0}>
        {loading ? "Evaluating..." : "Finish interview"}
      </button>

      {error && (
        <p className="rounded-md border border-red-800 bg-red-950 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      {feedback && (
        <div className="space-y-4 text-sm">
          <h2 className="text-base font-semibold">📋 Final feedback</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-zinc-400">
                <tr>
                  <th className="py-1 pr-3">Question</th>
                  <th className="py-1 pr-3">Score</th>
                  <th className="py-1">Why</th>
                </tr>
              </thead>
              <tbody>
                {feedback.answers.map((a, i) => (
                  <tr key={i} className="border-t border-zinc-800 align-top">
                    <td className="py-2 pr-3">{a.question}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">{a.score}/5</td>
                    <td className="py-2">{a.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-1 font-medium text-green-400">✅ Strengths</h3>
              <ul className="list-disc space-y-1 pl-5">
                {feedback.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-1 font-medium text-amber-400">🔧 Improvements</h3>
              <ul className="list-disc space-y-1 pl-5">
                {feedback.improvements.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          <p>
            <strong>Overall score: {feedback.overall_score}/5</strong> – {feedback.summary}
          </p>
        </div>
      )}
    </section>
  );
}
