"""Daily request limits. Counters live in memory, so they reset when the server restarts."""

import threading
from datetime import UTC, date, datetime

from fastapi import Depends, HTTPException, Request

from interview_coach.auth import get_optional_user

GUEST_LIMIT = 10  # per IP address
USER_LIMIT = 100  # per user id

_counts: dict[str, int] = {}
_counts_day: date | None = None
_lock = threading.Lock()  # FastAPI runs "def" endpoints in threads


def today() -> date:
    return datetime.now(UTC).date()


def reset_counters() -> None:
    global _counts_day
    with _lock:
        _counts.clear()
        _counts_day = None


def client_ip(request: Request) -> str:
    # Render sits behind a proxy: the first X-Forwarded-For entry is the real client
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def check_daily_limit(
    request: Request, user_id: str | None = Depends(get_optional_user)
) -> None:
    """Dependency for /api/chat, /api/feedback and /api/fortune (all share one counter)."""
    global _counts_day
    if user_id:
        key, limit = f"user:{user_id}", USER_LIMIT
    else:
        key, limit = f"ip:{client_ip(request)}", GUEST_LIMIT

    with _lock:
        day = today()
        if day != _counts_day:  # new day: forget all old counters
            _counts.clear()
            _counts_day = day
        if _counts.get(key, 0) >= limit:
            raise HTTPException(
                status_code=429,
                detail={"message": "Daily limit reached.", "signed_in": user_id is not None},
            )
        _counts[key] = _counts.get(key, 0) + 1
