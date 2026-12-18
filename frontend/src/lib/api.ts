// All calls to the FastAPI backend live here. The types match backend/.../schemas.py.

import { getSupabase } from "@/lib/supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// The free Render server needs about a minute to wake up, so LLM calls wait up to 90 s
const SLOW_TIMEOUT_MS = 90_000;
const QUICK_TIMEOUT_MS = 10_000;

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
  cv: string;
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

// An error answer from the API. status and signedIn are used for the daily limit (429).
export class ApiError extends Error {
  status: number;
  signedIn: boolean;

  constructor(message: string, status: number, signedIn = false) {
    super(message);
    this.status = status;
    this.signedIn = signedIn;
  }
}

// FastAPI sends "detail" as a string (400, 502), as a list (422) or as an object (429)
function detailToText(detail: unknown): string | undefined {
  if (typeof detail === "string") return detail;
  if (detail && typeof detail === "object" && "message" in detail) {
    return String(detail.message);
  }
  if (Array.isArray(detail)) {
    return detail.map((d) => d?.msg ?? String(d)).join("; ");
  }
  return undefined;
}

// "Bearer <token>" header if someone is signed in, nothing otherwise
async function authHeader(): Promise<Record<string, string>> {
  const { data } = await getSupabase().auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, body?: unknown, timeoutMs = SLOW_TIMEOUT_MS): Promise<T> {
  const auth = await authHeader();
  // a file upload (FormData) sets its own Content-Type, JSON is stringified
  const headers = body instanceof FormData ? auth : { "Content-Type": "application/json", ...auth };
  const payload =
    body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body);
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method: body === undefined ? "GET" : "POST",
      headers,
      body: payload,
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "TimeoutError") {
      throw new Error("The server took too long to answer. Please try again.");
    }
    throw new Error(`Cannot reach the backend at ${API_URL}. Is it running?`);
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let signedIn = false;
    try {
      const data = await res.json();
      message = detailToText(data.detail) ?? message;
      signedIn = data.detail?.signed_in === true;
    } catch {
      // body is not JSON, keep the default message
    }
    if (res.status === 401) {
      // the token is not valid anymore: sign out, the next requests go as guest
      await getSupabase().auth.signOut();
      message = "Your login expired. Please sign in again.";
    }
    throw new ApiError(message, res.status, signedIn);
  }
  return res.json();
}

// short timeout: the page calls this again and again while the server wakes up
export const getHealth = () => request<{ status: string }>("/health", undefined, 5_000);

export const getOptions = () => request<Options>("/api/options", undefined, QUICK_TIMEOUT_MS);

export const sendChat = (body: {
  settings: Settings;
  role: string;
  job_description: string;
  cv: string;
  history: ChatMessage[];
  message: string;
}) => request<ChatResponse>("/api/chat", body);

export const getFeedback = (body: {
  settings: Settings;
  role: string;
  job_description: string;
  cv: string;
  history: ChatMessage[];
}) => request<FeedbackResponse>("/api/feedback", body);

// text of a PDF, TXT or MD file (job ad or CV)
export function extractText(file: File) {
  const form = new FormData();
  form.append("file", file);
  return request<{ text: string; chars: number }>("/api/extract", form);
}

export const getFortune = (body: {
  birthday: string;
  interview_day: string;
  role: string;
  model: string;
  max_tokens: number;
}) => request<FortuneResponse>("/api/fortune", body);
