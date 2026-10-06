import os
import streamlit as st
from dotenv import load_dotenv
from openai import OpenAI
from prompts import PROMPTS 
from guard import check_input, GUARD_RULE, MAX_INPUT_LEN, MAX_ROLE_LEN


# Load environment variables
load_dotenv()

# Initialize OpenAI client, redirected to OpenRouter
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY")
)   
MODEL = "openai/gpt-5-mini"

# Develover settings: choose prompting technique
technique = st.sidebar.selectbox("Prompting Technique", list(PROMPTS.keys()))

# Page title
st.title("🎯 Interview Coach")

# Interview type
interview_type = st.selectbox("Interview type", ["Technical", "Behavioral"])
# Role input
role = st.text_input("Role", placeholder="e.g. Python Backend Developer")
# User input
user_input = st.text_area("Your question or topic")

# st.button returns True only on the rerun triggered by the click
if st.button("Send"):
    error = check_input(user_input, MAX_INPUT_LEN)
    if not error and role:  # role is optional, check only if filled
        error = check_input(role, MAX_ROLE_LEN)
    if error:
        st.error(error)
        st.stop()  # stop here, no API call
    # Fill placeholders {role} and {interview_type} in the chosen prompt
    system_prompt = PROMPTS[technique].format(
        role=role or "software developer",         
        interview_type=interview_type.lower(),
    )
    system_prompt += GUARD_RULE
    # Show the used prompt (helps to compare techniques)
    with st.expander("System prompt used"):
        st.code(system_prompt)

    # Call OpenRouter
    with st.spinner("Thinking..."):
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_input},
            ],
        )

    # Model response = "assistant" role
    st.markdown(response.choices[0].message.content)
    