"use client";

import { useEffect, useState } from "react";
import Chat from "@/components/Chat";
import type { UiMessage } from "@/components/Chat";
import DevSettings from "@/components/DevSettings";
import Feedback from "@/components/Feedback";
import Fortune from "@/components/Fortune";
import InterviewSettings from "@/components/InterviewSettings";
import { getOptions } from "@/lib/api";
import type { DevConfig, InterviewConfig, InterviewFeedback, Options } from "@/lib/api";
import { formatCost, secondaryButtonClass } from "@/lib/ui";

// start values, same as in the Streamlit app (technique is set when the options arrive)
const DEFAULT_INTERVIEW: InterviewConfig = {
  interview_type: "Technical",
  seniority: "Junior",
  style: "neutral",
  role: "",
  job_description: "",
};
const DEFAULT_DEV: DevConfig = {
  technique: "",
  model: "openai/gpt-5-mini",
  temperature: 1.0,
  max_tokens: 4000,
  effort: "medium",
};

export default function Home() {
  // All interview state lives here, the backend stores nothing
  const [options, setOptions] = useState<Options | null>(null);
  const [loadError, setLoadError] = useState("");
  const [interview, setInterview] = useState(DEFAULT_INTERVIEW);
  const [dev, setDev] = useState(DEFAULT_DEV);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [totalCost, setTotalCost] = useState(0);
  const [session, setSession] = useState(0); // new value = fresh Chat and Feedback
  const [resetKey, setResetKey] = useState(0); // new value = input fields show the saved values again

  useEffect(() => {
    getOptions()
      .then((o) => {
        setOptions(o);
        setDev((d) => ({ ...d, technique: o.techniques[0] }));
      })
      .catch((e) => setLoadError(e.message));
  }, []);

  function newInterview() {
    setMessages([]);
    setFeedback(null);
    setTotalCost(0);
    setSession((s) => s + 1);
  }

  // Ask before changing a setting in a running chat
  function requestChange(changed: boolean, apply: () => void) {
    if (!changed) {
      setResetKey((k) => k + 1);
      return;
    }
    if (messages.length === 0) {
      apply();
    } else if (window.confirm("Settings changed. Start a new interview?")) {
      newInterview();
      apply();
    } else {
      setResetKey((k) => k + 1); // No: show the old values again
    }
  }

  function changeInterview(patch: Partial<InterviewConfig>) {
    const changed = (Object.keys(patch) as (keyof InterviewConfig)[]).some(
      (k) => patch[k] !== interview[k],
    );
    requestChange(changed, () => setInterview({ ...interview, ...patch }));
  }

  function changeDev(patch: Partial<DevConfig>) {
    const changed = (Object.keys(patch) as (keyof DevConfig)[]).some(
      (k) => patch[k] !== dev[k],
    );
    requestChange(changed, () => setDev({ ...dev, ...patch }));
  }

  const addCost = (usd: number) => setTotalCost((c) => c + usd);

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">🎯 Interview Coach</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-zinc-400">Total: {formatCost(totalCost)}</span>
          <button className={secondaryButtonClass} onClick={newInterview}>
            New interview
          </button>
        </div>
      </header>

      {loadError && (
        <p className="rounded-md border border-red-800 bg-red-950 px-3 py-2 text-sm text-red-300">
          {loadError}
        </p>
      )}
      {!options && !loadError && <p className="text-zinc-500">Loading...</p>}

      {options && (
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <div className="space-y-4">
            <InterviewSettings
              options={options}
              config={interview}
              resetKey={resetKey}
              onChange={changeInterview}
            />
            <DevSettings
              options={options}
              config={dev}
              resetKey={resetKey}
              onChange={changeDev}
            />
            <Fortune
              role={interview.role}
              model={dev.model}
              maxTokens={dev.max_tokens}
              onCost={addCost}
            />
          </div>

          <div className="space-y-4">
            <Chat
              key={`chat-${session}`}
              interview={interview}
              dev={dev}
              messages={messages}
              onMessages={setMessages}
              onCost={addCost}
              totalCost={totalCost}
            />
            <Feedback
              key={`feedback-${session}`}
              interview={interview}
              dev={dev}
              messages={messages}
              feedback={feedback}
              onFeedback={setFeedback}
              onCost={addCost}
            />
          </div>
        </div>
      )}
    </main>
  );
}
