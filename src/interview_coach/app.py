import json
import os
from datetime import date, datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import httpx
import streamlit as st
from dotenv import load_dotenv
from feedback import InterviewFeedback, feedback_to_markdown
from fortune import biorhythm, chinese_animal, zodiac_sign
from guard import GUARD_RULE, MAX_INPUT_LEN, MAX_JD_LEN, MAX_ROLE_LEN, check_input
from openai import APIError, OpenAI
from prompts import LENGTH_RULE, LEVEL_RULE, PROMPTS, ROLE_RULE, STYLE_RULE
from pydantic import ValidationError

load_dotenv()
st.set_page_config(page_title="Interview Coach", page_icon="🎯")

# OpenRouter is OpenAI-compatible, only the base_url changes
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY"),
)
# load prices once per hour, not on every rerun
@st.cache_data(ttl=3600)
def get_prices(model_id: str) -> tuple[float, float]:
    """Return USD price per token (input, output) from OpenRouter."""
    try:
        data = httpx.get("https://openrouter.ai/api/v1/models", timeout=10).json()["data"]
    except httpx.HTTPError:
        return 0.0, 0.0
    for m in data:
        if m["id"] == model_id:
            return float(m["pricing"]["prompt"]), float(m["pricing"]["completion"])
    return 0.0, 0.0

# Developer settings, kept separate from the user UI
with st.sidebar.expander("Developer settings", expanded=True):
    technique = st.selectbox("Prompting technique", list(PROMPTS.keys()))
    model = st.selectbox(
        "Model", ["openai/gpt-5-mini", "openai/gpt-5-nano", "openai/gpt-5"]
    )
    temperature = st.slider("Temperature", 0.0, 2.0, 1.0, 0.1)
    max_tokens = st.slider("Max tokens", 500, 8000, 4000, 500)
    effort = st.selectbox("Reasoning effort", ["low", "medium", "high"], index=1)

# Chat memory that survives Streamlit reruns
if "messages" not in st.session_state:
    st.session_state.messages = []
if "total_cost" not in st.session_state:
    st.session_state.total_cost = 0.0

# Start a fresh interview
if st.sidebar.button("New interview"):
    st.session_state.messages = []
    st.session_state.total_cost = 0.0
    st.rerun()
    # end of interview: judge all answers at once
finish = st.sidebar.button("Finish interview")

st.title("🎯 Interview Coach")
st.caption("Pick a role, paste a job ad (optional) and start chatting.")

# three settings side by side
col1, col2, col3 = st.columns(3)
interview_type = col1.selectbox("Interview type", ["Technical", "Behavioral"])
seniority = col2.selectbox("Seniority", ["Junior", "Mid", "Senior"])
style = col3.selectbox("Interviewer tone", ["friendly", "neutral", "strict"], index=1)
role = st.text_input("Role", placeholder="e.g. Python Backend Developer")
job_description = st.text_area(
    "Job description (optional)", height=150, placeholder="Paste the job ad here"
)
# just-for-fun feature: code calculates, LLM writes
today = datetime.now(tz=ZoneInfo("Europe/Berlin")).date()
with st.expander("🔮 Interview fortune (just for fun)"):
    fcol1, fcol2 = st.columns(2)
    birthday = fcol1.date_input(
        "Your birthday", value=date(1995, 1, 1),
        min_value=date(1940, 1, 1), max_value=today,
    )
    interview_day = fcol2.date_input("Interview date", value=today)

    if st.button("Read my fortune"):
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
                    extra_body={"reasoning": {"effort": "low"}},  # fast and cheap
                )
            st.markdown(fortune.choices[0].message.content)
        except APIError as e:
            st.error(f"Request failed: {e}")

# role is inserted into the system prompt, so it needs the fallback
system_prompt = PROMPTS[technique].format(
    role=role or "software developer",
    interview_type=interview_type.lower(),
)
system_prompt += LEVEL_RULE.format(seniority=seniority.lower())
system_prompt += STYLE_RULE.format(style=style)
system_prompt += ROLE_RULE + LENGTH_RULE + GUARD_RULE

with st.sidebar.expander("System prompt used"):
    st.code(system_prompt)

# Show the chat history as speech bubbles
for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

# final feedback: my interviewer guidelines (Easy 6) are used as the rubric
if finish:
    # first user message is the request, so we need at least 2 user messages
    user_messages = [m for m in st.session_state.messages if m["role"] == "user"]
    if len(user_messages) < 2:
        st.warning("Answer at least one question before finishing.")
    else:
        rubric = Path("docs/interviewer-guidelines.md").read_text()
        # keep the real roles: send the chat as JSON, not as plain text
        transcript = json.dumps(st.session_state.messages, ensure_ascii=False, indent=2)
        judge_prompt = (
            "You are an experienced interviewer. The transcript is a JSON list of "
            "messages. role 'assistant' is the interviewer, role 'user' is the "
            "candidate. Only evaluate the candidate's answers using the rubric. "
            "Scores go from 1 (poor) to 5 (excellent). Give 2 strengths and "
            "2 improvements.\n\n"
            f"Rubric:\n{rubric}"
        )
        try:
            with st.spinner("Evaluating your interview..."):
                response = client.chat.completions.create(
                    model=model,
                    messages=[
                        {"role": "system", "content": judge_prompt},
                        # transcript is user content → user message with delimiters
                        {"role": "user", "content": f"Transcript:\n<<<\n{transcript}\n>>>"},
                    ],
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

# Chat input replaces text_area + Send button
user_input = st.chat_input("Ask a question or answer the interviewer")

if user_input:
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
    api_messages = [{"role": "system", "content": system_prompt}]
    if job_description:
        # job ad is user content → user message, not system prompt
        api_messages.append(
            {"role": "user", "content": f"Job description:\n<<<\n{job_description}\n>>>\n"
             "Base your questions on the requirements in this job description."},
        )
    api_messages += st.session_state.messages

    with st.chat_message("assistant"):
        try:
            with st.spinner("Thinking..."):
                response = client.chat.completions.create(
                    model=model,
                    messages=api_messages,
                    temperature=temperature,
                    max_tokens=max_tokens,
                    # OpenRouter-specific parameter, not part of the openai client
                    extra_body={"reasoning": {"effort": effort}},
                )
            answer = response.choices[0].message.content
            if not answer:  # reasoning can use all tokens → empty answer
                st.session_state.messages.pop()
                st.warning("Empty answer. Try more max tokens or lower reasoning effort.")
                st.stop()

            st.markdown(answer)

            # cost of this request (output tokens include reasoning tokens)
            usage = response.usage
            price_in, price_out = get_prices(model)
            cost = usage.prompt_tokens * price_in + usage.completion_tokens * price_out
            st.session_state.total_cost += cost
            st.caption(
                f"Tokens: {usage.prompt_tokens} in / {usage.completion_tokens} out · "
                f"Cost: {cost:.5f} USD · Total: {st.session_state.total_cost:.5f} USD"
            )

            # store the answer so the next call knows it
            st.session_state.messages.append({"role": "assistant", "content": answer})
        except APIError as e:  # only API errors (network, auth, rate limit)
            st.session_state.messages.pop()  # remove the unanswered user message
            st.error(f"Request failed: {e}")
