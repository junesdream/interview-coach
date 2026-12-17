# Project: Interview Coach (Turing College Sprint 1)
- Stack: Python, uv, Streamlit, openai SDK → OpenRouter
- Model: openai/gpt-5-mini
- API key from .env (OPENROUTER_API_KEY), never hardcode
- Keep code simple, commented, explainable for a junior dev
- Run app: uv run streamlit run src/interview_coach/app.py
- Package layout: src/interview_coach/, always use package imports (`from interview_coach.chat import ...`)
- Core logic (chat, guard, feedback, pricing, fortune) has no Streamlit, so it can be reused in FastAPI. Only app.py uses st.*
- Tests: tests/ (pytest, no API calls). Run: uv run pytest