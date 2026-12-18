# 🎯 Interview Coach

![Python](https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![OpenRouter](https://img.shields.io/badge/LLM-OpenRouter-6E56CF)

A mock-interview chat for technical and behavioral interviews. You enter a role, optionally paste a job ad, and answer the interviewer's questions. At the end an LLM judge scores your answers against a rubric.

👉 **Try it: https://interview-coach-murex.vercel.app**
The backend runs on the Render free tier, so the first request can take up to 60 s while it wakes up.

## 📸 Screenshots

<p align="center">
  <img src="docs/screenshots/dark.png" width="49%" alt="Dark theme" />
  <img src="docs/screenshots/light.png" width="49%" alt="Light theme" />
</p>

## 🎨 Design

Dark theme with silver borders, light theme on Korean hanji paper. The logo is a red 면접 (interview) seal, and the main buttons look like stamps. Made by Rainbow Dev.

---

## ✨ Features

| Feature | Description |
|---|---|
| 💬 Interview chat | Questions fit the role, seniority (Junior/Mid/Senior), tone and an optional job ad |
| 🧩 5 prompting techniques | Zero-shot, Few-shot, Chain-of-Thought, Persona, Structured output |
| 📋 Final feedback | LLM-as-a-judge with one rubric per interview type, answer as structured JSON (Pydantic) |
| 🛡️ Guard layers | Input check, LLM moderation, hardened system prompt |
| 💰 Cost tracking | Tokens and cost per answer and per interview, including moderation |
| 🎛️ Developer settings | Model, temperature, max tokens, reasoning effort |
| 🔮 Interview fortune | Just for fun: zodiac and biorhythm are calculated in code, the LLM writes the text |
| 🌗 Sidebar UI | Settings in a sidebar (menu on mobile), light and dark mode |
| 🔐 Login | Sign in with GitHub or email link (Supabase Auth) |
| 🪪 JWT check | FastAPI verifies the Supabase token with its public keys |
| ⏱️ Daily limits | 10 requests for guests (per IP), 100 when signed in |
| ⚡ Instant UI | Default options show at once, a status pill explains the Render cold start |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U[Browser] --> F[Next.js<br/>Vercel]
    F -->|1. sign in| S[Supabase Auth<br/>Frankfurt]
    S -->|2. JWT| F
    F -->|3. REST + Bearer JWT| B[FastAPI<br/>Render]
    B -.->|4. public keys| S
    B -->|OpenAI SDK| O[OpenRouter<br/>LLM]
```

The backend stores no chats. The frontend keeps the chat and sends the whole history with every request. FastAPI checks the JWT on every call and counts the daily limit in memory.

**Guard layers** for every chat message:

```mermaid
flowchart LR
    A[User text] --> B[1. Input check<br/>length + blocklist]
    B -->|ok| C[2. LLM moderation<br/>gpt-5-nano]
    C -->|ok| D[3. GUARD_RULE<br/>in system prompt]
    D --> E[Interviewer model]
    B -->|blocked| X[HTTP 400]
    C -->|blocked| X
```

Role and job description (also in the fortune) are sent as user data between `<<< >>>`, never inside the system prompt.

| Endpoint | Purpose |
|---|---|
| `GET /health` | health check |
| `GET /api/options` | models, techniques, tones, ... for the frontend |
| `POST /api/chat` | next interviewer message |
| `POST /api/feedback` | final scores |
| `POST /api/fortune` | fun horoscope |

---

## 🛠️ Tech Stack

| Part | Tools |
|---|---|
| Backend | Python 3.12, FastAPI, Pydantic, uv, pytest |
| Frontend | Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, next-themes |
| LLM | OpenRouter (OpenAI SDK), default model `openai/gpt-5-mini` |
| Hosting | Vercel (frontend), Render (backend) |

---

## 🚀 Local Setup

You need [uv](https://docs.astral.sh/uv/), Node.js and an [OpenRouter](https://openrouter.ai) API key.

```bash
# backend → http://localhost:8000/docs
cd backend
cp .env.example .env        # set OPENROUTER_API_KEY
uv sync
uv run uvicorn interview_coach.api:app --reload

# frontend → http://localhost:3000 (new terminal)
cd frontend
cp .env.example .env.local  # NEXT_PUBLIC_API_URL, default http://localhost:8000
npm install
npm run dev
```

Backend tests (no API calls): `cd backend && uv run pytest`

---

## 📚 Project History

Started as the Sprint 1 project of the Turing College AI Engineering course: a single Streamlit app. Later I split the logic from the UI and rebuilt it as a FastAPI backend with a Next.js frontend. The Streamlit version is removed, it is still in the git history.

## 📖 Docs

| File | Content |
|---|---|
| [`docs/decisions.md`](docs/decisions.md) | every design decision, step by step |
| [`docs/prompt-comparison.md`](docs/prompt-comparison.md) | the 5 prompting techniques compared |
| [`docs/security-tests.md`](docs/security-tests.md) | jailbreak and injection tests |
| [`docs/settings-test.md`](docs/settings-test.md) | effect of temperature and other settings |
| [`docs/level-tone-test.md`](docs/level-tone-test.md) | seniority and tone tests |
| [`docs/interviewer-guidelines.md`](docs/interviewer-guidelines.md) | rubric source |
| [`docs/ai-critique.md`](docs/ai-critique.md) | AI review of the project |
