"""The LLM calls used by both the Streamlit app and the FastAPI backend."""

from openai import OpenAI

from interview_coach.feedback import InterviewFeedback


def chat_completion(
    client: OpenAI, model: str, messages: list[dict],
    temperature: float, max_tokens: int, effort: str,
):
    return client.chat.completions.create(
        model=model,
        messages=messages,
        temperature=temperature,
        max_tokens=max_tokens,
        # OpenRouter-specific parameter, not part of the openai client
        extra_body={"reasoning": {"effort": effort}},
    )


def judge_completion(
    client: OpenAI, model: str, messages: list[dict], max_tokens: int, effort: str
):
    return client.chat.completions.create(
        model=model,
        messages=messages,
        max_tokens=max_tokens,
        extra_body={"reasoning": {"effort": effort}},
        # structured output: the model must answer in this JSON schema
        response_format={
            "type": "json_schema",
            "json_schema": {
                "name": "interview_feedback",
                "strict": True,
                "schema": InterviewFeedback.model_json_schema(),
            },
        },
    )


def build_fortune_prompt(role: str, sign: str, animal: str, rhythm: dict) -> str:
    return (
        f"Write a short, playful interview horoscope (max 80 words) "
        f"for a {role or 'software developer'} candidate. "
        f"Zodiac: {sign}. Chinese zodiac: {animal}. "
        f"Biorhythm on interview day (-100 to 100): {rhythm}. "
        "End with one real, practical interview tip. Say it is just for fun."
    )


def fortune_completion(client: OpenAI, model: str, prompt: str, max_tokens: int):
    return client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=max_tokens,
        extra_body={"reasoning": {"effort": "low"}},  # fast and cheap
    )
