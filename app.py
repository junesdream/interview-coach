import os
import streamlit as st
from dotenv import load_dotenv
from openai import OpenAI
from prompts import PROMPTS, LENGTH_RULE 
from guard import check_input, GUARD_RULE, MAX_INPUT_LEN, MAX_ROLE_LEN

load_dotenv()

# OpenRouter is OpenAI-compatible, only the base_url changes
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY")
)   
MODEL = "openai/gpt-5-mini"

# developer setting, kept in the sidebar
technique = st.sidebar.selectbox("Prompting Technique", list(PROMPTS.keys()))

st.title("🎯 Interview Coach")

interview_type = st.selectbox("Interview type", ["Technical", "Behavioral"])
role = st.text_input("Role", placeholder="e.g. Python Backend Developer")
user_input = st.text_area("Your question or topic")

if st.button("Send"):
    # check input before the API call (no cost for blocked requests)
    error = check_input(user_input, MAX_INPUT_LEN)
    if not error and role:
        error = check_input(role, MAX_ROLE_LEN)
    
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

    with st.spinner("Thinking..."):
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_input},
            ],
        )

    st.markdown(response.choices[0].message.content)