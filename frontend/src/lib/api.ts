// All calls to the FastAPI backend live here. The types match backend/.../schemas.py.

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type Role = "user" | "assistant";

export type ChatMessage = { role: Role; content: string };

// Settings sent with every request (backend: Settings)
export type Settings = {
  technique: string;
  interview_type: string;
  seniority: string;
  style: string;
  model: string;
  temperature: number;
  max_tokens: number;
  effort: string;
};

// The same settings split into two groups, like in the UI
export type InterviewConfig = {
  interview_type: string;
  seniority: string;
  style: string;
  role: string;
  job_description: string;
};

export type DevConfig = Pick<
  Settings,
  "technique" | "model" | "temperature" | "max_tokens" | "effort"
>;

export type Usage = { tokens_in: number; tokens_out: number; cost_usd: number };

export type Options = {
  techniques: string[];
  models: string[];
  interview_types: string[];
  seniorities: string[];
  tones: string[];
  efforts: string[];
};

export type ChatResponse = Usage & { answer: string };

export type AnswerScore = { question: string; score: number; reason: string };

export type InterviewFeedback = {
  answers: AnswerScore[];
  strengths: string[];
  improvements: string[];
  overall_score: number;
  summary: string;
};

export type FeedbackResponse = Usage & { feedback: InterviewFeedback };

export type FortuneResponse = Usage & {
  text: string;
  zodiac: string;
  animal: string;
  biorhythm: Record<string, number>;
};

export function toSettings(interview: InterviewConfig, dev: DevConfig): Settings {
  return {
    technique: dev.technique,
    interview_type: interview.interview_type,
    seniority: interview.seniority,
    style: interview.style,
    model: dev.model,
    temperature: dev.temperature,
    max_tokens: dev.max_tokens,
    effort: dev.effort,
  };
}

// FastAPI sends "detail" as a string (400, 502) or as a list (422)
function detailToText(detail: unknown): string | undefined {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => d?.msg ?? String(d)).join("; ");
  }
  return undefined;
}

async function request<T>(path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(`Cannot reach the backend at ${API_URL}. Is it running?`);
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      message = detailToText(data.detail) ?? message;
    } catch {
      // body is not JSON, keep the default message
    }
    throw new Error(message);
  }
  return res.json();
}

export const getOptions = () => request<Options>("/api/options");

export const sendChat = (body: {
  settings: Settings;
  role: string;
  job_description: string;
  history: ChatMessage[];
  message: string;
}) => request<ChatResponse>("/api/chat", body);

export const getFeedback = (body: {
  settings: Settings;
  role: string;
  job_description: string;
  history: ChatMessage[];
}) => request<FeedbackResponse>("/api/feedback", body);

export const getFortune = (body: {
  birthday: string;
  interview_day: string;
  role: string;
  model: string;
  max_tokens: number;
}) => request<FortuneResponse>("/api/fortune", body);
