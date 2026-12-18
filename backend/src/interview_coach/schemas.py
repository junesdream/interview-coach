"""Request and response models of the API (like DTOs in Spring)."""

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, field_validator

from interview_coach.feedback import InterviewFeedback
from interview_coach.options import (
    INTERVIEW_TYPES,
    MODELS,
    SENIORITIES,
    TECHNIQUES,
    TONES,
)


def _one_of(value: str, allowed: list[str], name: str) -> str:
    if value not in allowed:
        raise ValueError(f"{name} must be one of {allowed}")
    return value


class Settings(BaseModel):
    """Interview and model settings, sent with every request."""

    technique: str = TECHNIQUES[0]
    interview_type: str = "Technical"
    seniority: str = "Junior"
    style: str = "neutral"
    model: str = "openai/gpt-5-mini"
    temperature: float = Field(1.0, ge=0, le=2)
    max_tokens: int = Field(4000, ge=500, le=8000)
    effort: Literal["low", "medium", "high"] = "medium"

    # reject unknown values here → 422, instead of a KeyError later
    @field_validator("technique")
    @classmethod
    def check_technique(cls, v: str) -> str:
        return _one_of(v, TECHNIQUES, "technique")

    @field_validator("interview_type")
    @classmethod
    def check_interview_type(cls, v: str) -> str:
        return _one_of(v, INTERVIEW_TYPES, "interview_type")

    @field_validator("seniority")
    @classmethod
    def check_seniority(cls, v: str) -> str:
        return _one_of(v, SENIORITIES, "seniority")

    @field_validator("style")
    @classmethod
    def check_style(cls, v: str) -> str:
        return _one_of(v, TONES, "style")

    @field_validator("model")
    @classmethod
    def check_model(cls, v: str) -> str:
        return _one_of(v, MODELS, "model")


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class Cost(BaseModel):
    tokens_in: int
    tokens_out: int
    cost_usd: float


class ChatRequest(BaseModel):
    settings: Settings = Settings()
    role: str = ""
    job_description: str = ""
    cv: str = Field("", max_length=15_000)
    history: list[ChatMessage] = []  # the whole chat so far, without the new message
    message: str


class ChatResponse(Cost):
    answer: str


class FeedbackRequest(BaseModel):
    settings: Settings = Settings()
    role: str = ""
    job_description: str = ""
    cv: str = Field("", max_length=15_000)
    history: list[ChatMessage]


class FeedbackResponse(Cost):
    feedback: InterviewFeedback


class ExtractResponse(BaseModel):
    text: str
    chars: int


class FortuneRequest(BaseModel):
    birthday: date
    interview_day: date
    role: str = ""
    model: str = "openai/gpt-5-mini"
    max_tokens: int = Field(4000, ge=500, le=8000)

    @field_validator("model")
    @classmethod
    def check_model(cls, v: str) -> str:
        return _one_of(v, MODELS, "model")


class FortuneResponse(Cost):
    text: str
    zodiac: str
    animal: str
    biorhythm: dict[str, int]


class OptionsResponse(BaseModel):
    techniques: list[str]
    models: list[str]
    interview_types: list[str]
    seniorities: list[str]
    tones: list[str]
    efforts: list[str]
