# Choices shared by the Streamlit app and the API
from interview_coach.prompts import PROMPTS

TECHNIQUES = list(PROMPTS.keys())
MODELS = ["openai/gpt-5-mini", "openai/gpt-5-nano", "openai/gpt-5"]
INTERVIEW_TYPES = ["Technical", "Behavioral"]
SENIORITIES = ["Junior", "Mid", "Senior"]
TONES = ["friendly", "neutral", "strict"]
EFFORTS = ["low", "medium", "high"]
