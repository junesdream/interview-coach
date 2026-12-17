"use client";

import { useEffect, useRef, useState } from "react";
import { sendChat, toSettings } from "@/lib/api";
import type { DevConfig, InterviewConfig, Usage } from "@/lib/api";
import {
  buttonClass,
  cardClass,
  errorClass,
  formatCost,
  inputClass,
  secondaryButtonClass,
} from "@/lib/ui";

// a message in the UI: the backend only needs role + content, usage is for display
// example first messages for the empty chat
const STARTERS = [
  "Hi, I'm ready to start.",
  "Can you explain how this interview works?",
  "Please start with an easy question.",
];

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
};

export default function Chat({ interview, dev, messages, onMessages, onCost }: Props) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // keep the newest message visible
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // a starter only fills the input, the user decides when to send
  function fillInput(text: string) {
    setInput(text);
    inputRef.current?.focus();
  }

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setError("");
    setLoading(true);
    setInput("");
    const userMessage: UiMessage = { role: "user", content: text };
    // the backend is stateless: it gets the whole history without the new message
    const history = messages.map(({ role, content }) => ({
      role,
      content,
    }));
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
        usage: {
          tokens_in: res.tokens_in,
          tokens_out: res.tokens_out,
          cost_usd: res.cost_usd,
        },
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
    <section className={`${cardClass} flex flex-col gap-4`}>
      <div className="flex h-[55vh] flex-col gap-4 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="my-auto space-y-4 text-center">
            <h2 className="text-xl font-semibold">Ready when you are</h2>
            <p className="mx-auto max-w-md text-muted">
              Pick a role, paste a job ad (optional) and start the conversation. The interviewer
              asks the questions, you answer.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={secondaryButtonClass}
                  onClick={() => fillInput(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "self-end" : "self-start"}>
            <p className="mb-1 text-sm font-medium text-muted">
              {m.role === "user" ? "You" : "Interviewer"}
            </p>
            <div
              className={`max-w-prose whitespace-pre-wrap rounded-xl px-4 py-3 text-base ${
                m.role === "user"
                  ? "bg-accent text-accent-fg"
                  : "border border-border bg-surface-alt text-foreground"
              }`}
            >
              {m.content}
            </div>
            {m.usage && (
              <p className="mt-1 text-xs text-muted">
                {m.usage.tokens_in} in / {m.usage.tokens_out} out · {formatCost(m.usage.cost_usd)}
              </p>
            )}
          </div>
        ))}
        {loading && <p className="text-muted">Interviewer is thinking...</p>}
        <div ref={bottomRef} />
      </div>

      {error && <p className={errorClass}>{error}</p>}

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          ref={inputRef}
          className={inputClass}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question or answer the interviewer"
        />
        <button className={buttonClass} disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
