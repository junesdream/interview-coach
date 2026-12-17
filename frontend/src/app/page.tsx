"use client";

import { useEffect, useState } from "react";
import Chat from "@/components/Chat";
import type { UiMessage } from "@/components/Chat";
import ErrorMessage from "@/components/ErrorMessage";
import Feedback from "@/components/Feedback";
import Footer from "@/components/Footer";
import MobileMenu from "@/components/MobileMenu";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { getOptions } from "@/lib/api";
import type { DevConfig, InterviewConfig, InterviewFeedback, Options } from "@/lib/api";

// start values, default values (technique is set when the options arrive)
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

  const sidebar = (
    <Sidebar
      options={options}
      interview={interview}
      dev={dev}
      resetKey={resetKey}
      onChangeInterview={changeInterview}
      onChangeDev={changeDev}
      onNewInterview={newInterview}
      onCost={addCost}
    />
  );

  return (
    <div className="min-h-screen">
      {/* large screens: fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-80 textured overflow-y-auto border-r-[1.5px] border-line bg-sidebar lg:block">
        {sidebar}
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-80">
        <TopBar
          interview={interview}
          totalCost={totalCost}
          mobileMenu={<MobileMenu>{sidebar}</MobileMenu>}
        />

        <main className="mx-auto w-full max-w-[860px] flex-1 space-y-4 px-4 py-6 sm:px-8">
          {loadError && <ErrorMessage>{loadError}</ErrorMessage>}
          <Chat
            key={`chat-${session}`}
            interview={interview}
            dev={dev}
            messages={messages}
            onMessages={setMessages}
            onCost={addCost}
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
        </main>

        <Footer />
      </div>
    </div>
  );
}
