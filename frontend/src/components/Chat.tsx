"use client";

import { useEffect, useRef, useState } from "react";
import RequestError from "@/components/RequestError";
import StampButton from "@/components/StampButton";
import { sendChat, toSettings } from "@/lib/api";
import type { DevConfig, InterviewConfig, Usage } from "@/lib/api";
import { formatCost, starterClass } from "@/lib/ui";

// example first messages for the empty chat
const STARTERS = [
  "Hi, I'm ready to start.",
  "Can you explain how this interview works?",
  "Please start with an easy question.",
];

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
  waking: boolean; // free server is still starting
};

export default function Chat({ interview, dev, messages, onMessages, onCost, waking }: Props) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // keep the newest message visible
  useEffect(() => {
    if (messages.length === 0) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading]);

  // a starter only fills the input, the user decides when to send
  function fillInput(text: string) {
    setInput(text);
    inputRef.current?.focus();
  }

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setError(null);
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
        cv: interview.cv,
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
      setError(e instanceof Error ? e : new Error("Something went wrong"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex h-[min(60vh,640px)] min-h-80 flex-col gap-5 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="my-auto space-y-5 text-center">
            <h2 className="heading-glow font-heading text-2xl font-bold">
              Ready when you are
            </h2>
            <p className="mx-auto max-w-md text-muted">
              Pick a role, paste a job ad (optional) and start the conversation. The interviewer
              asks the questions, you answer.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={starterClass}
                  onClick={() => fillInput(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "assistant" ? (
            <div key={i} className="flex max-w-[85%] items-start gap-3 self-start">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-silver font-heading text-sm font-bold text-silver">
                AI
              </span>
              <div className="min-w-0">
                <p className="mb-1 text-sm font-medium text-silver">Interviewer</p>
                <div className="whitespace-pre-wrap rounded-[4px_14px_14px_14px] border-[1.5px] border-line bg-card px-4 py-3 text-base shadow-card">
                  {m.content}
                </div>
                {m.usage && (
                  <p className="mt-1 text-xs text-placeholder">
                    {m.usage.tokens_in} in / {m.usage.tokens_out} out ·{" "}
                    {formatCost(m.usage.cost_usd)}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div key={i} className="max-w-[85%] self-end">
              <p className="mb-1 text-right text-sm font-medium text-muted">You</p>
              <div className="whitespace-pre-wrap rounded-[14px_4px_14px_14px] bg-bubble px-4 py-3 text-base text-bubble-fg">
                {m.content}
              </div>
            </div>
          ),
        )}

        {loading && (
          <p className="text-muted">
            {waking ? "Waiting for the server to wake up…" : "Interviewer is thinking..."}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <RequestError error={error} />}

      {/* one container for input and button: the input itself has no border */}
      <form
        className="flex items-center gap-2 rounded-[14px] border-[1.5px] border-line bg-card p-2 shadow-card focus-within:border-line-focus focus-within:ring-2 focus-within:ring-focus"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          ref={inputRef}
          className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-base text-foreground placeholder:text-placeholder focus:outline-none"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question or answer the interviewer"
        />
        <StampButton
          variant="filled"
          type="submit"
          disabled={loading || !input.trim()}
          title={input.trim() ? undefined : "Type a message first"}
        >
          Send
        </StampButton>
      </form>
    </section>
  );
}
