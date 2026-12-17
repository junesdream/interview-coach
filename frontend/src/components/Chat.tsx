"use client";

import { useEffect, useRef, useState } from "react";
import { sendChat, toSettings } from "@/lib/api";
import type { DevConfig, InterviewConfig, Usage } from "@/lib/api";
import { buttonClass, cardClass, formatCost, inputClass } from "@/lib/ui";

// a message in the UI: the backend only needs role + content, usage is for display
export type UiMessage = {
  role: "user" | "assistant";
  content: string;
  usage?: Usage;
};

type Props = {
  interview: InterviewConfig;
  dev: DevConfig;
  messages: UiMessage[];
  onMessages: (messages: UiMessage[]) => void;
  onCost: (usd: number) => void;
  totalCost: number;
};

export default function Chat({ interview, dev, messages, onMessages, onCost, totalCost }: Props) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // keep the newest message visible
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setError("");
    setLoading(true);
    setInput("");
    const userMessage: UiMessage = { role: "user", content: text };
    // the backend is stateless: it gets the whole history without the new message
    const history = messages.map(({ role, content }) => ({ role, content }));
    onMessages([...messages, userMessage]);

    try {
      const res = await sendChat({
        settings: toSettings(interview, dev),
        role: interview.role,
        job_description: interview.job_description,
        history,
        message: text,
      });
      const answer: UiMessage = {
        role: "assistant",
        content: res.answer,
        usage: { tokens_in: res.tokens_in, tokens_out: res.tokens_out, cost_usd: res.cost_usd },
      };
      onMessages([...messages, userMessage, answer]);
      onCost(res.cost_usd);
    } catch (e) {
      // remove the unanswered message and give the text back to the user
      onMessages(messages);
      setInput(text);
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={`${cardClass} flex flex-col gap-3`}>
      <div className="flex h-[55vh] flex-col gap-3 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <p className="text-sm text-zinc-500">
            Pick a role, paste a job ad (optional) and say hello to start the interview.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "self-end" : "self-start"}>
            <div
              className={`max-w-prose whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${
                m.role === "user" ? "bg-indigo-600 text-white" : "bg-zinc-800 text-zinc-100"
              }`}
            >
              {m.content}
            </div>
            {m.usage && (
              <p className="mt-1 text-xs text-zinc-500">
                {m.usage.tokens_in} in / {m.usage.tokens_out} out ·{" "}
                {formatCost(m.usage.cost_usd)}
              </p>
            )}
          </div>
        ))}
        {loading && <p className="text-sm text-zinc-500">Thinking...</p>}
        <div ref={bottomRef} />
      </div>

      {error && (
        <p className="rounded-md border border-red-800 bg-red-950 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          className={inputClass}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question or answer the interviewer"
        />
        <button className={buttonClass} disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
      <p className="text-xs text-zinc-500">Total cost: {formatCost(totalCost)}</p>
    </section>
  );
}
