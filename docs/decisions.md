# Decisions

## Step 1: Idea
- What: Interview Coach – tech + behavioral questions for a selectable role
- Why: real use case for my own job applications
- Alternative: tech only (too narrow), 3 separate apps (too much time)
- Learned: start with a small scope, extend later

## Step 2: Setup
- What: uv, streamlit, openai, python-dotenv; API key in .env
- Why: the openai client works with OpenRouter (OpenAI-compatible API)
- Alternative: LangChain (later, as a hard optional task)
- Learned: .env in .gitignore → API key stays private
- Removed package structure because the Streamlit app does not require an installable package.

## Step 3: Req 2 -Streamlit-UI
- What: selectbox (type), text_input (role), text_area (question), button
- Why: Streamlit = UI with pure Python, no HTML/CSS needed
- Alternative: Next.js (more work, separate frontend)
- Learned: Streamlit reruns the whole script on every interaction

## Step 4: Req 3 – OpenRouter API call
- What: openai client with base_url to OpenRouter, model openai/gpt-5-mini,
  messages with system + user role
- Why: OpenRouter is OpenAI-compatible → same client, only base_url changes
- Alternative: requests library (raw HTTP, more code), LangChain (later)
- Learned: send → extract (choices[0].message.content) → display (st.markdown);
  the answer has the role "assistant"