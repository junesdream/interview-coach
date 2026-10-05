import os
import streamlit as st
from dotenv import load_dotenv
from openai import OpenAI

# Load environment variables
load_dotenv()

# Initialize OpenAI client, redirected to OpenRouter
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY")
)   
MODEL = "openai/gpt-5-mini"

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
    # Preliminary System Prompt (5 variants to follow in Step 5)
    system_prompt = ( 
        f"You are an interview coach for a {role}. "
        f"Help the user prepare for a {interview_type.lower()} interview. "
    )

    with st.spinner("Thinking..."):
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_input}
            ],
        )
        # Model response = "assistant" role
        st.markdown(response.choices[0].message.content)

