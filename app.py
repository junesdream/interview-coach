import os
import streamlit as st
from dotenv import load_dotenv
from openai import OpenAI
from prompts import PROMPTS, LENGTH_RULE 
from guard import check_input, GUARD_RULE, MAX_INPUT_LEN, MAX_ROLE_LEN, MAX_JD_LEN

load_dotenv()

# OpenRouter is OpenAI-compatible, only the base_url changes
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY")
)   

# developer settings, kept separate from the user UI (Medium 9)
with st.sidebar.expander("Developer settings", expanded=True):
    technique = st.selectbox("Prompting technique", list(PROMPTS.keys()))
    model = st.selectbox(
        "Model", ["openai/gpt-5-mini", "openai/gpt-5-nano", "openai/gpt-5"]
    )
    temperature = st.slider("Temperature", 0.0, 2.0, 1.0, 0.1)
    max_tokens = st.slider("Max tokens", 500, 8000, 4000, 500)
    effort = st.selectbox("Reasoning effort", ["low", "medium", "high"], index=1)

st.title("🎯 Interview Coach")

interview_type = st.selectbox("Interview type", ["Technical", "Behavioral"])
role = st.text_input("Role", placeholder="e.g. Python Backend Developer")
user_input = st.text_area("Your question or topic")
job_description = st.text_area(
    "Job description (optional)",
    height=150,
    placeholder="Paste the job ad here",
)

if st.button("Send"):
    # check input before the API call (no cost for blocked requests)
    error = check_input(user_input, MAX_INPUT_LEN)
    if not error and role:
        error = check_input(role, MAX_ROLE_LEN)

    if not error and job_description:
        error = check_input(job_description, MAX_JD_LEN)
    
    if error:
        st.error(error)
        st.stop()

    # role is inserted into the system prompt, so it needs the fallback and the check
    system_prompt = PROMPTS[technique].format(
        role=role or "software developer",         
        interview_type=interview_type.lower(),
    )
    system_prompt += LENGTH_RULE
    system_prompt += GUARD_RULE

    with st.expander("System prompt used"):
        st.code(system_prompt)

    # job ad is user content → goes into the user message, not the system prompt
    user_content = user_input
    if job_description:
        user_content = (
            f"Job description:\n<<<\n{job_description}\n>>>\n\n"
            f"My request: {user_input}"
        )

    try:
        with st.spinner("Thinking..."):
            response = client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_content},
                ],
                temperature=temperature,
                max_tokens=max_tokens,
                # OpenRouter-specific parameter, not part of the openai client
                extra_body={"reasoning": {"effort": effort}},
            )
        st.markdown(response.choices[0].message.content)
    except Exception as e:
        st.error(f"Request failed: {e}")