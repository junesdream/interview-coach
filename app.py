import os

import streamlit as st
from dotenv import load_dotenv
from openai import APIError, OpenAI

from guard import GUARD_RULE, MAX_INPUT_LEN, MAX_JD_LEN, MAX_ROLE_LEN, check_input
from prompts import LENGTH_RULE, LEVEL_RULE, PROMPTS, STYLE_RULE

load_dotenv()
st.set_page_config(page_title="Interview Coach", page_icon="🎯")

# OpenRouter is OpenAI-compatible, only the base_url changes
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY"),
)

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

# Start a fresh interview
if st.sidebar.button("New interview"):
    st.session_state.messages = []
    st.rerun()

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

# role is inserted into the system prompt, so it needs the fallback
system_prompt = PROMPTS[technique].format(
    role=role or "software developer",
    interview_type=interview_type.lower(),
)
system_prompt += LEVEL_RULE.format(seniority=seniority.lower())
system_prompt += STYLE_RULE.format(style=style)
system_prompt += LENGTH_RULE + GUARD_RULE

with st.sidebar.expander("System prompt used"):
    st.code(system_prompt)

# Show the chat history as speech bubbles
for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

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
        except APIError as e:
            st.session_state.messages.pop()  # remove the unanswered user message
            st.error(f"Request failed: {e}")
