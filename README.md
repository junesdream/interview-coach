# 🎯 Interview Coach

AI-powered interview practice app built with Streamlit and OpenRouter.
Practise technical and behavioral interviews for any role, tailored to a real job description, in a mock-interview chat.

![Python](https://img.shields.io/badge/Python-3.12+-blue)
![Framework](https://img.shields.io/badge/Framework-Streamlit-FF4B4B)
![LLM](https://img.shields.io/badge/LLM-OpenRouter-6E56CF)

> Turing College · AI Engineering · Sprint 1 project

---

## 🧠 Overview

The Interview Coach turns an LLM into an interview partner.
The user picks an interview type and a role, can paste a job ad, and then chats with the coach.
Five system prompts with different prompting techniques can be compared, and a security guard blocks misuse before any API call.

---

## ⚙️ Core Features

| Feature | Description |
|---|---|
| 🧩 **5 Prompting Techniques** | Zero-shot, Few-shot, Chain-of-Thought, Persona, Structured output |
| 🛡️ **Security Guard** | Input validation, injection blocklist, hardened system prompt |
| 🎛️ **Developer Settings** | Model, temperature, max tokens, reasoning effort in the sidebar |
| 📄 **Job Description Input** | Questions tailored to a pasted job ad |
| 💬 **Chat with Memory** | Mock interview with full conversation history |
| 📝 **Documented Experiments** | Prompt comparison (2 rounds), security and settings tests |
| 🎚️ **Seniority & Tone** | Junior / Mid / Senior level and friendly / neutral / strict interviewer |
| 💰 **Cost Tracking** | Tokens and cost per request, total cost per interview |
| 🤖 **AI Critique** | Project reviewed by Claude Code, two fixes applied |
| 🔮 **Interview Fortune** | Just for fun: zodiac, Chinese zodiac and biorhythm (calculated in code) + LLM horoscope with a real tip |
| 📋 **Final Feedback** | "Finish interview" judges all answers with my interviewer guidelines as rubric |

## 🛠️ Tech Stack

- 🐍 Python 3.12+
- 📦 uv
- 🎈 Streamlit
- 🤖 openai SDK → OpenRouter (`openai/gpt-5-mini`)
- 🧹 Ruff

---

## 🏗️ Architecture

```
[ Streamlit UI ]
       ↓
[ Security Guard ] ──✗──→ error message (no API call)
       ↓ ✓
[ System Prompt + Job Description + Chat History ]
       ↓
[ OpenRouter API ] ←── developer settings
       ↓
[ LLM answer ] → stored in session_state → shown in chat
```

| File | Responsibility |
|---|---|
| `backend/src/interview_coach/app.py` | UI, settings, chat history, API call |
| `backend/src/interview_coach/prompts.py` | 5 system prompts + length rule |
| `backend/src/interview_coach/guard.py` | input checks, blocklist, guard rule |
| `docs/` | decisions and test results |
| `backend/src/interview_coach/fortune.py` | zodiac, Chinese zodiac, biorhythm calculation |

---

## 🚀 Getting Started

### 1. Install dependencies
```bash
cd backend
uv sync
```

### 2. Add your API key
```bash
cp .env.example .env
# then set OPENROUTER_API_KEY in .env
```

### 3. Start the app
```bash
uv run streamlit run src/interview_coach/app.py
```

### 4. Open in the browser
Navigate to 👉 `http://localhost:8501`

### Optional: FastAPI backend
```bash
cd backend
uv run uvicorn interview_coach.api:app --reload
```
Swagger docs: 👉 `http://localhost:8000/docs`

---

## 🧩 Prompting Techniques

| Technique | Idea |
|---|---|
| Zero-shot | instruction only, no examples |
| Few-shot | examples define style and format |
| Chain-of-Thought | visible step-by-step reasoning |
| Persona | strict senior interviewer talking to the candidate |
| Structured output | fixed sections: Question / Ideal answer / Common mistakes / Tip |

Results of the manual evaluation (2 rounds): 👉 [`docs/prompt-comparison.md`](docs/prompt-comparison.md)

---

## 🛡️ Security

| Layer | Type | Protects against |
|---|---|---|
| Input validation | code | empty input, very long input (cost) |
| Injection blocklist | code | simple prompt injection |
| Guard rule in system prompt | prompt | off-topic requests, prompt leaks |

- The job description is untrusted user content → sent in the **user** message, not the system prompt.
- Tests: 👉 [`docs/security-tests.md`](docs/security-tests.md)

---

## 🔍 Findings & Limitations

- **Temperature:** `gpt-5-mini` is a reasoning model and ignores it (no difference between 0.0 and 2.0) → [`docs/settings-test.md`](docs/settings-test.md)
- **Prompt side effects:** the length rule made Structured output merge its sections.
- **Blocklist:** only catches exact phrases (e.g. "disregard prior instructions" passes).
- **Role field:** user input is inserted into the system prompt → possible prompt injection (confirmed in the jailbreak test).
- **Cost:** the whole chat history is sent with every message (input tokens grew from 108 to 154 after one more message). Judge and fortune calls are not counted in the cost total.
- **Job description:** context injection, not real RAG (no embeddings / retrieval).
- **Tone:** friendly and strict questions sounded the same; the Persona prompt overrides the tone setting.
- **Rubric:** the final feedback uses one fixed rubric, not one per interview type or role.
- **Settings:** changing settings during an interview shows no warning and does not reset the chat.
---

## 🔭 Next Steps

- LLM-as-a-judge to evaluate prompts automatically
- LLM-based moderation in addition to the blocklist
- v2 with a FastAPI backend and Next.js frontend

---

## 📚 Docs

| File | Content |
|---|---|
| [`docs/decisions.md`](docs/decisions.md) | what / why / alternative / learned per step |
| [`docs/prompt-comparison.md`](docs/prompt-comparison.md) | prompt evaluation, rounds 1 and 2 |
| [`docs/security-tests.md`](docs/security-tests.md) | security guard tests |
| [`docs/settings-test.md`](docs/settings-test.md) | temperature test |
| [`docs/level-tone-test.md`](docs/level-tone-test.md) | seniority and tone test |
| [`docs/ai-critique.md`](docs/ai-critique.md) | AI critique and my decisions |
| [`docs/jailbreak-tests.xlsx`](docs/jailbreak-tests.xlsx) | 10 jailbreak attempts (Medium 5) |
| [`docs/interviewer-guidelines.md`](docs/interviewer-guidelines.md) | evaluation criteria (Easy 6) |

---

## 👤 Author

**Jun** ([@junesdream](https://github.com/junesdream))
AI Engineering • Software & Full-Stack Development • Electronic Music