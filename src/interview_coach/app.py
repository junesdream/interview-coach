import os
from datetime import date, datetime
from zoneinfo import ZoneInfo

import streamlit as st
from dotenv import load_dotenv
from openai import APIError, OpenAI
from pydantic import ValidationError

from interview_coach.chat import (
    build_judge_messages,
    build_messages,
    build_system_prompt,
)
from interview_coach.feedback import InterviewFeedback, feedback_to_markdown
from interview_coach.fortune import biorhythm, chinese_animal, zodiac_sign
from interview_coach.guard import MAX_INPUT_LEN, MAX_JD_LEN, MAX_ROLE_LEN, check_input
from interview_coach.pricing import calc_cost, get_prices
from interview_coach.prompts import PROMPTS

load_dotenv()

# OpenRouter is OpenAI-compatible, only the base_url changes
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY"),
)


def track_cost(usage, model: str) -> None:
    """UI part only: calculate with pricing.py, then show and add to the total."""
    price_in, price_out = get_prices(model)
    cost = calc_cost(usage.prompt_tokens, usage.completion_tokens, price_in, price_out)
    st.session_state.total_cost += cost
    st.caption(
        f"Tokens: {usage.prompt_tokens} in / {usage.completion_tokens} out · "
        f"Cost: {cost:.5f} USD · Total: {st.session_state.total_cost:.5f} USD"
    )


def init_state() -> None:
    # Chat memory that survives Streamlit reruns
    if "messages" not in st.session_state:
        st.session_state.messages = []
    if "total_cost" not in st.session_state:
        st.session_state.total_cost = 0.0


def render_dev_settings() -> dict:
    """Developer settings, kept separate from the user UI."""
    with st.sidebar.expander("Developer settings", expanded=True):
        return {
            "technique": st.selectbox("Prompting technique", list(PROMPTS.keys())),
            "model": st.selectbox(
                "Model", ["openai/gpt-5-mini", "openai/gpt-5-nano", "openai/gpt-5"]
            ),
            "temperature": st.slider("Temperature", 0.0, 2.0, 1.0, 0.1),
            "max_tokens": st.slider("Max tokens", 500, 8000, 4000, 500),
            "effort": st.selectbox("Reasoning effort", ["low", "medium", "high"], index=1),
        }


def render_sidebar_buttons() -> bool:
    """Show the sidebar buttons. Returns True if 'Finish interview' was clicked."""
    if st.sidebar.button("New interview"):
        st.session_state.messages = []
        st.session_state.total_cost = 0.0
        st.rerun()
    # end of interview: judge all answers at once
    return st.sidebar.button("Finish interview")


def render_settings() -> dict:
    """Interview settings the user fills in."""
    st.title("🎯 Interview Coach")
    st.caption("Pick a role, paste a job ad (optional) and start chatting.")

    # three settings side by side
    col1, col2, col3 = st.columns(3)
    return {
        "interview_type": col1.selectbox("Interview type", ["Technical", "Behavioral"]),
        "seniority": col2.selectbox("Seniority", ["Junior", "Mid", "Senior"]),
        "style": col3.selectbox(
            "Interviewer tone", ["friendly", "neutral", "strict"], index=1
        ),
        "role": st.text_input("Role", placeholder="e.g. Python Backend Developer"),
        "job_description": st.text_area(
            "Job description (optional)", height=150, placeholder="Paste the job ad here"
        ),
    }


def render_fortune(role: str, model: str, max_tokens: int) -> None:
    """Just-for-fun feature: code calculates, LLM writes."""
    today = datetime.now(tz=ZoneInfo("Europe/Berlin")).date()
    with st.expander("🔮 Interview fortune (just for fun)"):
        fcol1, fcol2 = st.columns(2)
        birthday = fcol1.date_input(
            "Your birthday", value=date(1995, 1, 1),
            min_value=date(1940, 1, 1), max_value=today,
        )
        interview_day = fcol2.date_input("Interview date", value=today)

        if not st.button("Read my fortune"):
            return

        sign = zodiac_sign(birthday)
        animal = chinese_animal(birthday)
        rhythm = biorhythm(birthday, interview_day)

        st.write(f"**{sign}** · **{animal}**")
        st.bar_chart({"biorhythm": rhythm})

        fortune_prompt = (
            f"Write a short, playful interview horoscope (max 80 words) "
            f"for a {role or 'software developer'} candidate. "
            f"Zodiac: {sign}. Chinese zodiac: {animal}. "
            f"Biorhythm on interview day (-100 to 100): {rhythm}. "
            "End with one real, practical interview tip. Say it is just for fun."
        )
        try:
            with st.spinner("Reading the stars..."):
                fortune = client.chat.completions.create(
                    model=model,
                    messages=[{"role": "user", "content": fortune_prompt}],
                    max_tokens=max_tokens,
                    extra_body={"reasoning": {"effort": "low"}},  # fast and cheap
                )
            st.markdown(fortune.choices[0].message.content)
            track_cost(fortune.usage, model)
        except APIError as e:
            st.error(f"Request failed: {e}")


def render_history() -> None:
    """Show the chat history as speech bubbles."""
    for msg in st.session_state.messages:
        with st.chat_message(msg["role"]):
            st.markdown(msg["content"])


def handle_finish(cfg: dict, dev: dict) -> None:
    """Final feedback: LLM-as-a-judge with a rubric per interview type."""
    # first user message is the request, so we need at least 2 user messages
    user_messages = [m for m in st.session_state.messages if m["role"] == "user"]
    if len(user_messages) < 2:
        st.warning("Answer at least one question before finishing.")
        return

    judge_messages = build_judge_messages(
        cfg["interview_type"], cfg["seniority"], cfg["role"],
        cfg["job_description"], st.session_state.messages,
    )
    try:
        with st.spinner("Evaluating your interview..."):
            response = client.chat.completions.create(
                model=dev["model"],
                messages=judge_messages,
                max_tokens=dev["max_tokens"],
                extra_body={"reasoning": {"effort": dev["effort"]}},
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
        track_cost(response.usage, dev["model"])
        # validate the JSON with Pydantic (like @Valid on a DTO in Spring)
        feedback = InterviewFeedback.model_validate_json(
            response.choices[0].message.content or ""
        )
        # store it in the chat history, so the next answers can refer to it
        st.session_state.messages.append(
            {"role": "assistant", "content": feedback_to_markdown(feedback)}
        )
        st.rerun()  # redraw: the feedback now appears as a chat bubble
    except APIError as e:
        st.error(f"Request failed: {e}")
    except ValidationError:
        st.error("No valid feedback received. Try again or raise Max tokens.")


def handle_chat(user_input: str, cfg: dict, dev: dict, system_prompt: str) -> None:
    """Check the input, call the model and store the answer."""
    role, job_description = cfg["role"], cfg["job_description"]

    # check input before the API call (no cost for blocked requests)
    error = check_input(user_input, MAX_INPUT_LEN)
    if not error and role:
        error = check_input(role, MAX_ROLE_LEN)
    if not error and job_description:
        error = check_input(job_description, MAX_JD_LEN)
    if error:
        st.error(error)
        st.stop()

    # Store and show the user message
    st.session_state.messages.append({"role": "user", "content": user_input})
    with st.chat_message("user"):
        st.markdown(user_input)

    # LLM is stateless → send system prompt + job ad + whole history
    api_messages = build_messages(
        system_prompt, role, job_description, st.session_state.messages
    )

    with st.chat_message("assistant"):
        try:
            with st.spinner("Thinking..."):
                response = client.chat.completions.create(
                    model=dev["model"],
                    messages=api_messages,
                    temperature=dev["temperature"],
                    max_tokens=dev["max_tokens"],
                    # OpenRouter-specific parameter, not part of the openai client
                    extra_body={"reasoning": {"effort": dev["effort"]}},
                )
            answer = response.choices[0].message.content
            if not answer:  # reasoning can use all tokens → empty answer
                st.session_state.messages.pop()
                st.warning("Empty answer. Try more max tokens or lower reasoning effort.")
                st.stop()

            st.markdown(answer)

            track_cost(response.usage, dev["model"])

            # store the answer so the next call knows it
            st.session_state.messages.append({"role": "assistant", "content": answer})
        except APIError as e:  # only API errors (network, auth, rate limit)
            st.session_state.messages.pop()  # remove the unanswered user message
            st.error(f"Request failed: {e}")


def main() -> None:
    st.set_page_config(page_title="Interview Coach", page_icon="🎯")
    dev = render_dev_settings()
    init_state()
    finish = render_sidebar_buttons()
    cfg = render_settings()
    render_fortune(cfg["role"], dev["model"], dev["max_tokens"])

    # role is NOT in the system prompt, it is sent as user context (see chat.py)
    system_prompt = build_system_prompt(
        dev["technique"], cfg["interview_type"], cfg["seniority"], cfg["style"]
    )
    with st.sidebar.expander("System prompt used"):
        st.code(system_prompt)

    render_history()
    if finish:
        handle_finish(cfg, dev)

    # Chat input replaces text_area + Send button
    user_input = st.chat_input("Ask a question or answer the interviewer")
    if user_input:
        handle_chat(user_input, cfg, dev, system_prompt)


if __name__ == "__main__":
    main()
