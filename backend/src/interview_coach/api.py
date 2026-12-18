import os

from fastapi import Depends, FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from openai import APIError
from pydantic import ValidationError

from interview_coach.chat import (
    build_judge_messages,
    build_messages,
    build_system_prompt,
)
from interview_coach.client import get_client
from interview_coach.extract import MAX_BYTES, extract_text
from interview_coach.feedback import InterviewFeedback
from interview_coach.fortune import biorhythm, chinese_animal, zodiac_sign
from interview_coach.guard import (
    MAX_CV_LEN,
    MAX_INPUT_LEN,
    MAX_JD_LEN,
    MAX_ROLE_LEN,
    check_input,
)
from interview_coach.limits import check_daily_limit
from interview_coach.llm import (
    build_fortune_messages,
    chat_completion,
    fortune_completion,
    judge_completion,
)
from interview_coach.moderation import MODERATION_MODEL, moderate
from interview_coach.options import (
    EFFORTS,
    INTERVIEW_TYPES,
    MODELS,
    SENIORITIES,
    TECHNIQUES,
    TONES,
)
from interview_coach.pricing import calc_cost, get_prices
from interview_coach.schemas import (
    ChatRequest,
    ChatResponse,
    ExtractResponse,
    FeedbackRequest,
    FeedbackResponse,
    FortuneRequest,
    FortuneResponse,
    OptionsResponse,
)

app = FastAPI(title="Interview Coach API")

# which frontends may call the API, e.g. ALLOWED_ORIGINS=http://localhost:3000,https://my.app
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins],
    allow_methods=["*"],
    allow_headers=["Authorization", "Content-Type"],
)


def usage_cost(usage, model: str) -> tuple[int, int, float]:
    """Return (tokens in, tokens out, cost in USD) of one LLM call."""
    if usage is None:
        return 0, 0, 0.0
    price_in, price_out = get_prices(model)
    cost = calc_cost(usage.prompt_tokens, usage.completion_tokens, price_in, price_out)
    return usage.prompt_tokens, usage.completion_tokens, cost


def check_or_400(text: str, max_len: int) -> None:
    error = check_input(text, max_len)
    if error:
        raise HTTPException(status_code=400, detail=error)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/options", response_model=OptionsResponse)
def options() -> OptionsResponse:
    return OptionsResponse(
        techniques=TECHNIQUES,
        models=MODELS,
        interview_types=INTERVIEW_TYPES,
        seniorities=SENIORITIES,
        tones=TONES,
        efforts=EFFORTS,
    )


# No daily limit here: this endpoint makes no LLM call
@app.post("/api/extract", response_model=ExtractResponse)
def extract(file: UploadFile) -> ExtractResponse:
    # read one byte more than allowed, so a big file is rejected without reading all of it
    data = file.file.read(MAX_BYTES + 1)
    try:
        text = extract_text(file.filename or "", data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    check_or_400(text, MAX_CV_LEN)  # same guard as for typed text
    return ExtractResponse(text=text, chars=len(text))


# plain "def" (not async): FastAPI runs it in a thread, so the blocking LLM call is fine
@app.post(
    "/api/chat", response_model=ChatResponse, dependencies=[Depends(check_daily_limit)]
)
def chat(req: ChatRequest) -> ChatResponse:
    # layer 1: free checks
    check_or_400(req.message, MAX_INPUT_LEN)
    if req.role:
        check_or_400(req.role, MAX_ROLE_LEN)
    if req.job_description:
        check_or_400(req.job_description, MAX_JD_LEN)
    if req.cv:
        check_or_400(req.cv, MAX_CV_LEN)

    s = req.settings
    client = get_client()
    try:
        # layer 2: LLM moderation, one call for all user texts
        text = (
            f"Answer: {req.message}\nRole: {req.role}\n"
            f"Job description: {req.job_description}\nCV: {req.cv}"
        )
        verdict, mod_usage = moderate(client, text)
        if not verdict.allowed:
            raise HTTPException(status_code=400, detail=verdict.reason)

        system_prompt = build_system_prompt(s.technique, s.interview_type, s.seniority, s.style)
        history = [m.model_dump() for m in req.history]
        history.append({"role": "user", "content": req.message})
        messages = build_messages(system_prompt, req.role, req.job_description, history, req.cv)

        response = chat_completion(
            client, s.model, messages, s.temperature, s.max_tokens, s.effort
        )
    except APIError as e:
        raise HTTPException(status_code=502, detail=f"Request failed: {e}")

    answer = response.choices[0].message.content
    if not answer:  # reasoning can use all tokens → empty answer
        raise HTTPException(
            status_code=502,
            detail="Empty answer. Try more max tokens or lower reasoning effort.",
        )

    tokens_in, tokens_out, cost = usage_cost(response.usage, s.model)
    # the moderation call costs money too, so it is part of the total
    cost += usage_cost(mod_usage, MODERATION_MODEL)[2]
    return ChatResponse(answer=answer, tokens_in=tokens_in, tokens_out=tokens_out, cost_usd=cost)


@app.post(
    "/api/feedback", response_model=FeedbackResponse, dependencies=[Depends(check_daily_limit)]
)
def feedback(req: FeedbackRequest) -> FeedbackResponse:
    if req.cv:
        check_or_400(req.cv, MAX_CV_LEN)
    s = req.settings
    history = [m.model_dump() for m in req.history]
    # first user message is the request, so we need at least 2 user messages
    if sum(m["role"] == "user" for m in history) < 2:
        raise HTTPException(
            status_code=400, detail="Answer at least one question before finishing."
        )

    messages = build_judge_messages(
        s.interview_type, s.seniority, req.role, req.job_description, history, req.cv
    )
    try:
        response = judge_completion(get_client(), s.model, messages, s.max_tokens, s.effort)
        result = InterviewFeedback.model_validate_json(
            response.choices[0].message.content or ""
        )
    except APIError as e:
        raise HTTPException(status_code=502, detail=f"Request failed: {e}")
    except ValidationError:
        raise HTTPException(
            status_code=502,
            detail="No valid feedback received. Try again or raise max_tokens.",
        )

    tokens_in, tokens_out, cost = usage_cost(response.usage, s.model)
    return FeedbackResponse(
        feedback=result, tokens_in=tokens_in, tokens_out=tokens_out, cost_usd=cost
    )


@app.post(
    "/api/fortune", response_model=FortuneResponse, dependencies=[Depends(check_daily_limit)]
)
def fortune(req: FortuneRequest) -> FortuneResponse:
    if req.role:
        check_or_400(req.role, MAX_ROLE_LEN)

    # code calculates, LLM writes
    sign = zodiac_sign(req.birthday)
    animal = chinese_animal(req.birthday)
    rhythm = biorhythm(req.birthday, req.interview_day)
    messages = build_fortune_messages(req.role, sign, animal, rhythm)
    try:
        response = fortune_completion(get_client(), req.model, messages, req.max_tokens)
    except APIError as e:
        raise HTTPException(status_code=502, detail=f"Request failed: {e}")

    tokens_in, tokens_out, cost = usage_cost(response.usage, req.model)
    return FortuneResponse(
        text=response.choices[0].message.content or "",
        zodiac=sign,
        animal=animal,
        biorhythm=rhythm,
        tokens_in=tokens_in,
        tokens_out=tokens_out,
        cost_usd=cost,
    )
