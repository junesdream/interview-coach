"""Schema for the final feedback (structured output)."""

from itertools import zip_longest

from pydantic import BaseModel, ConfigDict


class AnswerScore(BaseModel):
    """Score for one answer of the candidate."""

    model_config = ConfigDict(extra="forbid")  # strict schema: no extra fields

    question: str  # short version of the interview question
    score: int  # 1-5
    reason: str  # one sentence why


class InterviewFeedback(BaseModel):
    """The whole final feedback, like a DTO in Spring."""

    model_config = ConfigDict(extra="forbid")

    answers: list[AnswerScore]
    strengths: list[str]
    improvements: list[str]
    overall_score: int  # 1-5
    summary: str


def feedback_to_markdown(fb: InterviewFeedback) -> str:
    """Turn the feedback object into Markdown tables for the chat."""
    # table 1: score per answer
    lines = ["📋 **Final feedback**", "", "| Question | Score | Why |", "|---|---|---|"]
    for a in fb.answers:
        lines.append(f"| {a.question} | {a.score}/5 | {a.reason} |")

    # table 2: strengths and improvements side by side
    lines += ["", "| ✅ Strengths | 🔧 Improvements |", "|---|---|"]
    # zip_longest: works even if the lists have different lengths
    for s, i in zip_longest(fb.strengths, fb.improvements, fillvalue=""):
        lines.append(f"| {s} | {i} |")

    lines += ["", f"**Overall score: {fb.overall_score}/5** – {fb.summary}"]
    return "\n".join(lines)