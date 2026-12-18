from interview_coach.chat import (
    build_judge_messages,
    build_messages,
    build_system_prompt,
)
from interview_coach.rubrics import RUBRICS

ROLE = "Rust Wizard 9000"
JD = "We build rocket software"


def test_role_not_in_system_prompt():
    system_prompt = build_system_prompt("Zero-shot", "Technical", "Junior", "neutral")
    assert ROLE not in system_prompt


def test_role_and_job_description_in_user_context():
    messages = build_messages("system text", ROLE, JD, [])
    assert messages[0]["role"] == "system"
    assert ROLE not in messages[0]["content"]
    context = messages[1]
    assert context["role"] == "user"
    assert f"<<<\n{ROLE}\n>>>" in context["content"]
    assert f"<<<\n{JD}\n>>>" in context["content"]


def test_judge_uses_rubric_of_interview_type():
    history = [{"role": "user", "content": "hi"}]
    technical = build_judge_messages("Technical", "Mid", ROLE, JD, history)
    behavioral = build_judge_messages("Behavioral", "Mid", ROLE, JD, history)
    assert RUBRICS["Technical"] in technical[0]["content"]
    assert RUBRICS["Behavioral"] not in technical[0]["content"]
    assert RUBRICS["Behavioral"] in behavioral[0]["content"]


def test_history_is_limited():
    from interview_coach.chat import MAX_HISTORY, build_messages

    history = [{"role": "user", "content": str(i)} for i in range(MAX_HISTORY + 5)]
    messages = build_messages("system", "Developer", "", history)
    assert len(messages) == 2 + MAX_HISTORY
    assert messages[-1]["content"] == str(MAX_HISTORY + 4)


CV = "Built a payment app with Rust at ACME"


def test_cv_is_in_user_context_not_in_system_prompt():
    messages = build_messages("system text", ROLE, JD, [], CV)
    assert CV not in messages[0]["content"]
    assert f"Candidate CV:\n<<<\n{CV}\n>>>" in messages[1]["content"]


def test_no_cv_no_cv_block():
    messages = build_messages("system text", ROLE, JD, [])
    assert "CV" not in messages[1]["content"]


def test_judge_gets_cv_in_user_message_only():
    history = [{"role": "user", "content": "hi"}]
    messages = build_judge_messages("Technical", "Mid", ROLE, JD, history, CV)
    assert CV not in messages[0]["content"]
    assert f"Candidate CV:\n<<<\n{CV}\n>>>" in messages[1]["content"]
