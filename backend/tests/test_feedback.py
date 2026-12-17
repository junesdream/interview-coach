from interview_coach.feedback import (
    AnswerScore,
    InterviewFeedback,
    feedback_to_markdown,
)


def test_feedback_to_markdown_returns_table():
    fb = InterviewFeedback(
        answers=[AnswerScore(question="What is a list?", score=4, reason="Clear")],
        strengths=["Clear"],
        improvements=["More examples"],
        overall_score=4,
        summary="Good job",
    )
    md = feedback_to_markdown(fb)
    assert "| Question | Score | Why |" in md
    assert "| What is a list? | 4/5 | Clear |" in md
    assert "| Clear | More examples |" in md
    assert "Overall score: 4/5" in md
