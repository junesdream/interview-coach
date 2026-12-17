from guard import GUARD_RULE
from prompts import (
    CONTEXT_RULE,
    LENGTH_RULE,
    LEVEL_RULE,
    PROMPTS,
    ROLE_RULE,
    STYLE_RULE,
)


def build_system_prompt(technique: str, interview_type: str, seniority: str, style: str) -> str:
    prompt = PROMPTS[technique].format(interview_type=interview_type.lower())
    prompt += LEVEL_RULE.format(seniority=seniority.lower())
    prompt += STYLE_RULE.format(style=style)
    prompt += ROLE_RULE + CONTEXT_RULE + LENGTH_RULE + GUARD_RULE
    return prompt


def build_context(role: str, job_description: str) -> str:
    # user text only as data, never in the system prompt
    context = f"Target role:\n<<<\n{role or 'software developer'}\n>>>"
    if job_description:
        context += f"\n\nJob description:\n<<<\n{job_description}\n>>>"
    return context


def build_messages(
    system_prompt: str, role: str, job_description: str, history: list[dict]
) -> list[dict]:
    return [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": build_context(role, job_description)},
        *history,
    ]