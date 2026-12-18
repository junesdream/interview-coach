import type { Options } from "@/lib/api";

// Copy of backend/src/interview_coach/options.py (GET /api/options).
// The UI shows these at once, so it works while the free backend is still asleep.
// If you change options.py, change this file too. The real list replaces it when it arrives.
export const DEFAULT_OPTIONS: Options = {
  techniques: [
    "Zero-shot",
    "Few-shot",
    "Chain-of-Thought",
    "Persona (senior interviewer)",
    "Structured output",
  ],
  models: ["openai/gpt-5-mini", "openai/gpt-5-nano", "openai/gpt-5"],
  interview_types: ["Technical", "Behavioral"],
  seniorities: ["Junior", "Mid", "Senior"],
  tones: ["friendly", "neutral", "strict"],
  efforts: ["low", "medium", "high"],
};
