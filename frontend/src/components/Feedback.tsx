"use client";

import { useState } from "react";
import { getFeedback, toSettings } from "@/lib/api";
import type { DevConfig, InterviewConfig, InterviewFeedback } from "@/lib/api";
import type { UiMessage } from "@/components/Chat";
import RequestError from "@/components/RequestError";
import StampButton from "@/components/StampButton";
import { cardClass } from "@/lib/ui";

type Props = {
  interview: InterviewConfig;
  dev: DevConfig;
  messages: UiMessage[];
  feedback: InterviewFeedback | null;
  onFeedback: (feedback: InterviewFeedback) => void;
  onCost: (usd: number) => void;
};

export default function Feedback({
  interview,
  dev,
  messages,
  feedback,
  onFeedback,
  onCost,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function finish() {
    setError(null);
    setLoading(true);
    try {
      const res = await getFeedback({
        settings: toSettings(interview, dev),
        role: interview.role,
        job_description: interview.job_description,
        cv: interview.cv,
        history: messages.map(({ role, content }) => ({ role, content })),
      });
      onFeedback(res.feedback);
      onCost(res.cost_usd);
    } catch (e) {
      setError(e instanceof Error ? e : new Error("Something went wrong"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex justify-end">
        <StampButton
          variant="outline"
          onClick={finish}
          disabled={loading || messages.length === 0}
          title={messages.length === 0 ? "Answer at least one question first" : undefined}
        >
          {loading ? "Evaluating..." : "Finish and get feedback"}
        </StampButton>
      </div>

      {error && <RequestError error={error} />}

      {feedback && (
        <div className={`${cardClass} space-y-5 text-base`}>
          <h2 className="font-heading text-xl font-bold">📋 Final feedback</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-muted">
                <tr>
                  <th className="py-1 pr-3">Question</th>
                  <th className="py-1 pr-3">Score</th>
                  <th className="py-1">Why</th>
                </tr>
              </thead>
              <tbody>
                {feedback.answers.map((a, i) => (
                  <tr key={i} className="border-t border-line-divider align-top">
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
              <h3 className="mb-1 font-medium text-success">✅ Strengths</h3>
              <ul className="list-disc space-y-1 pl-5">
                {feedback.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-1 font-medium text-warning">🔧 Improvements</h3>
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
