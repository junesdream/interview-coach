from datetime import timedelta
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from interview_coach import api, limits
from interview_coach.auth import get_optional_user

client = TestClient(api.app)

BODY = {"birthday": "1995-01-01", "interview_day": "2026-12-20"}


@pytest.fixture(autouse=True)
def no_real_calls(monkeypatch):
    usage = SimpleNamespace(prompt_tokens=10, completion_tokens=5)
    message = SimpleNamespace(content="Lucky day. Just for fun.")
    fake = SimpleNamespace(choices=[SimpleNamespace(message=message)], usage=usage)
    monkeypatch.setattr(api, "get_client", lambda: object())
    monkeypatch.setattr(api, "get_prices", lambda model: (0.001, 0.002))
    monkeypatch.setattr(api, "fortune_completion", lambda *a, **k: fake)
    yield
    api.app.dependency_overrides.clear()


def call(ip: str | None = None):
    headers = {"X-Forwarded-For": ip} if ip else {}
    return client.post("/api/fortune", json=BODY, headers=headers)


def test_guest_is_blocked_on_request_11():
    for _ in range(10):
        assert call().status_code == 200
    response = call()
    assert response.status_code == 429
    assert response.json()["detail"] == {"message": "Daily limit reached.", "signed_in": False}


def test_signed_in_user_is_still_ok_on_request_11():
    api.app.dependency_overrides[get_optional_user] = lambda: "user-1"
    for _ in range(11):
        assert call().status_code == 200


def test_signed_in_user_is_blocked_after_100():
    api.app.dependency_overrides[get_optional_user] = lambda: "user-1"
    for _ in range(100):
        assert call().status_code == 200
    response = call()
    assert response.status_code == 429
    assert response.json()["detail"]["signed_in"] is True


def test_counters_reset_on_a_new_day(monkeypatch):
    for _ in range(10):
        call()
    assert call().status_code == 429

    tomorrow = limits.today() + timedelta(days=1)
    monkeypatch.setattr(limits, "today", lambda: tomorrow)
    assert call().status_code == 200


def test_different_ips_have_separate_counters():
    for _ in range(10):
        call("1.1.1.1")
    assert call("1.1.1.1").status_code == 429
    assert call("2.2.2.2").status_code == 200


def test_first_forwarded_address_counts():
    # behind a proxy the header looks like "client, proxy1, proxy2"
    for _ in range(10):
        call("3.3.3.3, 10.0.0.1")
    assert call("3.3.3.3, 10.0.0.2").status_code == 429


def test_health_and_options_have_no_limit():
    for _ in range(15):
        assert client.get("/health").status_code == 200
        assert client.get("/api/options").status_code == 200
