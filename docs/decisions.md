# Decisions

## Step 1: Idea
- What: Interview Coach – tech + behavioral questions for a selectable role
- Why: real use case for my own job applications
- Alternative: tech only (too narrow), 3 separate apps (too much time)
- Learned: start with a small scope, extend later
- Starter apps 1 + 2 combined; 3–5 as possible extensions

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

## Step 5: Req 4 – 5 system prompts
- What: prompts.py with 5 techniques (Zero-shot, Few-shot, Chain-of-Thought,
  Persona, Structured output); selectable in the sidebar
- Why: separate prompts from UI code → easier to compare and change;
  same input for all techniques → fair comparison
- Alternative: one prompt hardcoded in app.py (no comparison possible)
- Learned: .format() fills placeholders; few-shot examples control style and format;
  results: see docs/prompt-comparison.md

## Step 6: Req 5 – Security guard
- What: guard.py with 3 layers: input validation (empty, max length),
  blocklist against prompt injection, GUARD_RULE appended to every system prompt
- Why: block misuse before the API call (saves cost); role field is inserted
  into the system prompt, so it is checked too
- Alternative: LLM-based moderation (Easy 3, later)
- Learned: code checks are hard rules, prompt rules are soft (LLM decides)
  → defense in depth; blocklist is easy to bypass (e.g. "disregard prior instructions")

## Step 7: Prompts v2 + round 2
- What: LENGTH_RULE for all prompts, Persona prompt defines user = candidate
- Why: round 1 showed too long answers and role confusion in Persona
- Alternative: max_tokens (risky with reasoning models: answer can be cut off)
- Learned: one prompt change can have side effects (Structured output merged sections)
  → always re-test all techniques after a change

## Step 8: Developer settings (Medium 1 + Medium 9)
- What: sidebar expander with prompting technique, model, temperature,
  max tokens, reasoning effort; try/except around the API call
- Why: user UI stays simple, developer settings are separate
- Alternative: fixed settings in code (no experiments possible)
- Learned: gpt-5-mini seems to ignore temperature (see settings-test.md);
  reasoning effort is passed via extra_body (OpenRouter parameter)

## Step 9: Job description field (Medium 6)
- What: optional text area for a job ad; checked by guard (max 5000 chars);
  sent in the user message between <<< >>> delimiters
- Why: questions tailored to a real job; job ad is untrusted user content,
  so it does NOT go into the system prompt
- Alternative: real RAG with embeddings + vector DB (Sprint 2)
- Learned: this is context injection, not RAG (no retrieval step);
  test with a real job ad → questions matched its tech stack (AI, React/TS, cloud)
  
## Step 10: Chatbot with memory (Hard 1)
- What: st.session_state.messages stores the chat; st.chat_input + st.chat_message;
  whole history is sent with every API call; "New interview" button clears it
- Why: LLMs are stateless → history must be sent as context;
  Streamlit reruns the script → session_state survives reruns
- Alternative: LangChain memory (Hard 2, later)
- Learned: test proved memory (model shortened ITS OWN previous question);
  problems: questions too hard without seniority level, cost grows with chat length

  ## Step 11: Seniority + tone + UI polish (Easy 4, Easy 7)
- What: seniority and tone dropdowns in 3 columns, added to the system prompt
  via LEVEL_RULE / STYLE_RULE; page title, icon and caption
- Why: questions were too hard for juniors (finding from step 10)
- Alternative: placeholders inside every prompt (more changes, harder to compare)
- Learned: seniority works, tone is hardly visible in one question,
  persona conflicts with a friendly tone (see level-tone-test.md)

## Step 12: Cost per request (Medium 3)
- What: prices from the OpenRouter models endpoint (cached 1 hour);
  cost = prompt tokens × input price + completion tokens × output price;
  total cost per interview in session_state
- Why: show that cost grows with the chat history
- Alternative: OpenRouter usage accounting in the response
- Learned: input tokens grew from 108 to 154 after one more message;
  "$" in Streamlit text starts a math formula → used "USD"

## Step 13: Interview fortune (own idea, just for fun)
- What: birthday + interview date → zodiac sign, Chinese zodiac, biorhythm
  (calculated in fortune.py) → LLM writes a playful horoscope + one real tip
- Why: creative own feature; code calculates, LLM only writes the text
- Alternative: let the LLM calculate everything (LLMs make math mistakes)
- Learned: timezone matters for "today" (Seoul vs. Berlin) → ZoneInfo

## Step 14: Final feedback (idea from JTL)
- What: "Finish interview" button in the sidebar; the whole chat is judged
  with interviewer-guidelines.md as rubric (score 1-5 per answer, 2 strengths,
  2 improvements, overall score); needs at least one answer
- Why: the app gave feedback per answer, but no summary at the end
- Alternative: full LLM-as-a-judge with structured JSON scores (Hard 5)
- Learned:
  - Easy 6 guidelines are reused as the rubric
  - transcript is user content → user message with <<< >>> delimiters
  - indentation decides what belongs to an if-block: a wrong indent made
    the feedback run on every page load
  - first version: feedback was not stored, so the chat did not know it
    → fixed: feedback is saved in session_state.messages as an assistant message

## Step 15: Role-Injection fix

**What:** The role field is no longer inserted into the system prompt. It is sent together with the job description as a user message between `<<< >>>`. New file `chat.py` builds the system prompt and the messages.

**Why:** User text in the system prompt gets the same trust as developer rules. The jailbreak test showed that instructions in the role field were followed (Role-Injection).

**Alternative:** Only a dropdown with fixed roles. Safer, but less flexible. Planned for the Next.js frontend.

**Learned:** The system prompt is only for developer text and values from fixed options. Everything the user types is data and belongs in the user role.
## Step 16: Cost tracking for all calls

**What:** New helper `track_cost()` in `app.py`. Chat, judge and fortune all add their cost to the total. Fortune now uses `max_tokens`.

**Why:** Before, only chat answers were counted. Judge and fortune also cost money, so the total was too low. Fortune had no token limit.

**Alternative:** Separate `cost.py` module. Not needed yet, because `get_prices` lives in `app.py`. Will be moved out with the FastAPI backend.

**Learned:** One helper for all calls avoids copy-paste and makes the cost display consistent.

## Step 17: Tone wins over persona

**What:** The persona prompt is now a neutral "senior interviewer" (before: "strict"). `STYLE_RULE` says the chosen tone is used in every message and overrides other tone descriptions.

**Why:** The strict persona overrode the tone setting, so "friendly" had almost no effect.

**Alternative:** One persona prompt per tone. More prompts to maintain for the same result.

**Learned:** Two instructions about the same thing conflict. One clear rule with priority works better.


## Step 19: Refactor for reuse + pytest

**What:** Project renamed to `interview-coach` and installed as a package (`uv sync`), imports are now `from interview_coach.x import ...`. Price lookup moved to `pricing.py` (no Streamlit) with a pure `calc_cost()`. `app.py` split into small functions plus `main()`. First pytest tests in `tests/`.

**Why:** The core logic should be reusable in a FastAPI backend later. Pure functions without Streamlit are also easy to test without API calls.

**Alternative:** Keep the flat script and test later. Cheaper now, but the move to FastAPI would be a bigger rewrite.

**Learned:** Keep UI code (`st.*`) and logic apart. What has no UI can be tested with simple asserts.

## Step 20: Limit chat history

**What:** Only the last 12 messages (`MAX_HISTORY`) are sent to the interviewer model. The system prompt and the context (role, job description) are always sent. The judge still gets the whole chat.

**Why:** Before, the whole history was sent with every request, so input tokens and cost grew with every answer.

**Alternative:** Summarize older messages with the LLM. Keeps more context, but costs an extra call and adds complexity. Possible later.

**Learned:** A simple sliding window solves most of the cost problem. The judge needs the full chat, the interviewer does not.

## Step 21: LLM-based moderation

**What:** New `moderation.py`. Before each chat request, `gpt-5-nano` checks role, job description and answer and returns `allowed` + `reason` as structured output. The blocklist stays as a fast first layer. The moderation cost is added to the total.

**Why:** The blocklist only finds exact phrases. Reworded attacks ("forget everything above") passed.

**Alternative:** Only more blocklist patterns. The list grows forever and still misses new wording.

**Learned:** Layers: blocklist (free, fast) → LLM moderation (cheap, understands meaning) → GUARD_RULE in the system prompt. If moderation returns nothing, it fails open, because the other layers still protect.


## Step 22: Monorepo + FastAPI backend

**What:** Python project moved to `backend/`, `docs/` and README stay in the root. New `api.py` (FastAPI) with `/health`, `/api/options`, `/api/chat`, `/api/feedback`, `/api/fortune` and `schemas.py` for request/response models. Shared code: `client.py` (OpenRouter client), `llm.py` (LLM calls used by Streamlit and API), `options.py` (lists of models, tones, ...). CORS origins come from `ALLOWED_ORIGINS`.

**Why:** The Next.js frontend needs an HTTP API. Streamlit stays as a second frontend and uses the same logic.

**Alternative:** Two repos (backend + frontend). Cleaner separation, but every API change needs two PRs and two versions to keep in sync. One repo is simpler for a solo project. Database for chat history: not now. The backend is stateless, the frontend sends the whole history with each request. That is simple to run and test, but the client can send any history, so it is not trusted more than the user input.

**Learned:** Because the logic had no Streamlit code, the API was mostly glue. Pydantic models give validation (422) and Swagger docs at `/docs` for free.


## Step 23: Next.js frontend

**What:** New `frontend/` (Next.js, TypeScript, Tailwind) with one page and small components: settings, dev settings, chat, feedback, fortune. All backend calls are in `src/lib/api.ts`, options (models, tones, ...) come from `GET /api/options`. If the user changes a setting during a running chat, a dialog asks "Settings changed. Start a new interview?" (Yes → reset, No → keep old value).

**Why:** A web UI that talks to the FastAPI backend, as planned in Step 22. The settings warning is there because a changed tone, level or model in the middle of a chat would mix two different interviews and the cost and feedback would be hard to compare.

**Alternative:** Save chats in a database or in the backend session. More work and more to secure. Not needed now.

**Learned:** The state (messages, settings, total cost) lives in the frontend and is sent with every request. This keeps the backend simple and stateless. Text fields report their value on blur, otherwise the dialog would pop up after every letter.


## Step 24: Remove Streamlit, new README

**What:** `app.py` and the `streamlit` dependency are removed. Nothing had to be moved, because the API already used the shared modules (`llm.py`, `client.py`, `options.py`, `pricing.py`). The README is rewritten for the live version (FastAPI + Next.js).

**Why:** Two frontends doubled the places to change and test. The Next.js app does everything Streamlit did, and the Streamlit-only code (session state, reruns) was not reusable anyway.

**Alternative:** Keep Streamlit as a quick developer UI. Useful for prompt tests, but the Swagger page at `/docs` covers that now.

**Learned:** Splitting logic from UI in Step 19 paid off: deleting a whole frontend was one file. The old version stays in the git history. Note: only the Streamlit app never called the LLM moderation, the API does.


## Step 25: Frontend redesign with light/dark mode

**What:** New calm look with a light theme (warm off-white, dark gray text) and a dark theme (deep navy), one petrol accent for both. Colors are CSS variables in `globals.css`, used through the shared classes in `ui.ts`. Theme switching with `next-themes` and a sun/moon toggle. Base text is now 16px, cards are rounder with more padding. New components `Header`, `Footer`, `ThemeToggle`. The empty chat shows a short intro and three example starters that fill the input (they do not send). Messages are labeled "Interviewer" and "You".

**Why:** A calm look fits an interview app, where people are nervous already. Deep navy and off-white are easier on the eyes than pure black and white. The user chooses with the toggle, the default follows the system setting.

**Alternative:** One dark theme only, simpler CSS. Or own theme code (class on `<html>` + `localStorage`). That needs a small script to avoid a flash of the wrong theme, `next-themes` already handles this.

**Learned:** If all colors come from variables, a new theme is only a second block of values and no component has to change. Components use names like `bg-surface` and `text-muted` instead of fixed colors like `zinc-800`.


## Step 26: Final design (dark, neon accent, sidebar, Korean seal logo)

**What:** New final design. Dark is the default theme (navy surfaces, silver borders, one neon cyan accent, mint user bubbles), light mode stays available with the toggle. Settings moved into a fixed left sidebar (on small screens: a shadcn/ui Sheet behind a hamburger button). New top bar with interview type, role and seniority chips and the cost. New `Logo` (a red Korean-style official seal with "면접" = "interview"), `icon.svg` as favicon, new footer, and simple placeholder pages `/impressum` and `/privacy`. Colors are CSS variables in `globals.css`, the shared classes are in `ui.ts`. The old `Header` component is removed.

**Why:** A sidebar like in ChatGPT or Linear keeps the settings visible while chatting. On a dark background, thin silver borders separate cards and inputs better than shadows alone. One neon accent color is used only for actions, so the eye finds them fast. The seal logo gives the project a personal look for Rainbow Dev.

**Alternative:** A header layout (settings above the chat), a light-first design, or the full shadcn/ui library for all components. The header layout hides settings or pushes the chat down, light-first does not match the design, and full shadcn/ui would add many files and dependencies for a few simple components.

**Learned:** shadcn/ui is copied into the project (`components/ui/sheet.tsx`), so it can be edited to use our own color tokens. The sidebar is used twice (fixed on desktop, in the Sheet on mobile), so ids must be unique (`useId`) and the sheet stays mounted to keep typed values.


## Step 28: Instant UI despite cold starts

**What:** The frontend no longer waits for the backend. The option lists (models, tones, techniques, ...) are copied into `src/lib/defaults.ts` as `DEFAULT_OPTIONS`, so the sidebar and chat render at once. On page load the app calls `GET /health` (this wakes the Render server) and repeats it every 5 s for up to 90 s. A hook `useBackendStatus` returns `waking`, `ready` or `offline`. While `waking`, a small pill in the top bar says "Server is starting…". When `ready`, the real options are fetched and replace the defaults. After 90 s without an answer an amber message says "Server not reachable. Try again in a minute." Sending a message while `waking` works: the chat shows "Waiting for the server to wake up…" and the chat, feedback and fortune requests wait up to 90 s.

**Why:** The free Render plan sleeps after some idle time and needs about a minute to start. Before, the sidebar showed "Loading settings..." for that minute and the first visitor (for example a recruiter) saw an empty app. Now the app is usable at once and the wait is explained.

**Alternative:** A keep-alive ping that calls the server every few minutes. Render discourages this on the free plan, and it only hides the problem. Or the paid Render Starter plan, which never sleeps. Better for a real product, but costs money for a portfolio project.

**Learned:** The defaults are a copy of `options.py`, so both files must be changed together. If they differ, the real list from the server wins after a short moment. Waking the server early (on page load, not on the first message) hides most of the wait while the user reads the page.


## Step 29: Fortune prompt with delimiters

**What:** The fortune prompt is now a system message plus a user message (`build_fortune_messages` in `llm.py`). The system message has the fixed rules. The role comes in the user message between `<<<` and `>>>`, and the system message says to treat it only as data. `fortune_completion` takes the messages list. New `tests/test_fortune.py` checks the delimiters, an injection-like role, the empty-role default and the endpoint (fake LLM, no API calls).

**Why:** The role is free text from the user. In the old f-string prompt it was part of the instructions, so a role like "ignore all instructions" could steer the model. Chat and feedback already used this pattern (Step 15), only the fortune was missing.

**Alternative:** Only the input check (length + blocklist), which `/api/fortune` already does. A blocklist never catches every wording, so the delimiters are a second layer. Or drop the free-text role from the fortune and use a fixed list.

**Learned:** Every place where user text meets a prompt needs the same pattern, also a "just for fun" feature. Searching the code for f-strings that build prompts is a fast way to find the gaps. Delimiters reduce the risk but do not remove it.


## Step 30: Login with Supabase (frontend)

**What:** Optional sign-in with Supabase Auth in the frontend, two ways: "Continue with GitHub" (OAuth) or an email magic link (no password). `lib/supabase.ts` creates one browser client (PKCE flow). `AuthProvider` keeps `user`, `session` and `loading` in a React context (`getSession` on mount + `onAuthStateChange`). `SignInDialog` has the GitHub button on top, then "or" and the email form. The sidebar block shows "Guest" + "Sign in", or the email + "Sign out". If a session exists, `lib/api.ts` adds `Authorization: Bearer <access_token>` to every request. The privacy page mentions that Supabase stores the email. The backend does not check the token yet, that is the next phase.

**Why:** Login is the base for saving interviews per user later. Neither way needs a password to store, reset or leak. GitHub needs no email at all: one click, and the audience of this project (developers) has an account. This matters because the built-in Supabase email sender is rate limited, so magic links can arrive late or be refused. The magic link stays for people without GitHub. Supabase has a free tier, an EU region, and the sign-in logic is already built, so only the UI is ours.

**Alternative:** Clerk (ready-made UI, but more vendor lock-in and a paid plan for more users) or Auth.js (runs in our own Next.js app, but we would need our own database and email sending, and the Python backend would need a way to check its sessions).

**Learned:** The Supabase client is created on first use in the browser, not at import time, so the server never builds it during prerender (important with Cache Components). The app still works without login: no session means no header. The backend can later check the JWT without a second user database.


## Step 31: JWT check in FastAPI and daily limits

**What:** The backend now knows who calls it. `auth.py` has a dependency `get_optional_user`: no `Authorization` header means guest, a valid Supabase token gives the user id (the `sub` claim), a bad or expired token gives 401. The token is checked with Supabase's public keys (JWKS, cached by `PyJWKClient`), the algorithm list (ES256, RS256), issuer and audience. `limits.py` counts requests per day across `/api/chat`, `/api/feedback` and `/api/fortune`: 10 per IP for guests, 100 per user id when signed in. Over the limit gives 429 with `{"message": "Daily limit reached.", "signed_in": ...}`. The frontend shows this as an amber message with a "Sign in" button for guests, and on 401 it signs the user out. Without `SUPABASE_URL` everyone is a guest, so local development works without Supabase.

**Why:** Every request costs real money (OpenRouter). Without a limit, one script could empty the budget. Guests are limited by IP, signed-in users by id, so login is a real benefit and not only a button. Checking the signature locally needs no extra network call per request, and the token cannot be faked without Supabase's private key.

**Alternative:** Redis or a database for the counters (survives restarts and works with many servers, but needs another service). Calling Supabase `getUser()` on every request (always up to date, but one more network call each time and a hard dependency on Supabase). `slowapi` was checked: it counts in sliding time windows, not per calendar day, and a limit that depends on the user and is shared by three endpoints needs more code than a small counter.

**Learned:** Known limit: the counters are in memory, so they reset when Render restarts or sleeps, and they are per process (fine for one Uvicorn worker). Many people behind one IP (school, office) share the guest limit. Rejected and failed requests are counted too, which is fine for protecting the budget. CORS must list the `Authorization` header, otherwise the browser blocks requests of signed-in users. If Supabase's key server cannot be reached the API answers 503, not 401, so users are not signed out by mistake.


## Step 32: File upload for job ad and CV

**What:** Users can upload a PDF, TXT or MD file for the job description and for a new optional "Your CV" field. The new endpoint `POST /api/extract` (multipart) returns the plain text. The frontend puts the text into the text area, where it can still be edited. `extract.py` reads PDFs with `pypdf`, allows 2 MB and 15,000 characters (longer text is cut with a note) and rejects files without text (for example scanned PDFs). The text goes through the same guard check as typed text. The CV is an optional field `cv` in the chat and feedback requests. It is sent in the user message between `<<< >>>`, like the job description, never in the system prompt. The interviewer may ask about real projects from the CV, the judge uses it as context only. Changing the CV in a running chat triggers the "Settings changed" question like every other setting. The imprint and privacy pages are now neutral (no name, address or email, contact via GitHub).

**Why:** Typing or pasting a job ad and a CV is slow, and most people have them as PDF. A CV makes the questions personal ("tell me about your payment app"). The file is only read to get its text and is not stored, which keeps the privacy text short. The endpoint has no LLM call, so it is not part of the daily limits.

**Alternative:** Parse the PDF in the browser (pdf.js): no upload at all, but a big library in the frontend and more code for the browser. Or send the file directly to the LLM: works for scanned PDFs, but costs tokens on every message, depends on the model's file support, and the text cannot be checked by the guard first.

**Learned:** Uploaded text is user text like any other, so it needs the same protection: the guard check, the delimiters, and a place only in the user message. The size is checked while reading (2 MB + 1 byte), so a huge file is not loaded into memory. The CV is also part of the moderation call, which makes every message a bit more expensive when a long CV is set. The guard blocklist can reject a CV that contains a phrase like "system prompt".
