import time
from types import SimpleNamespace

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

from interview_coach import auth

SUPABASE_URL = "https://test.supabase.co"
ISSUER = f"{SUPABASE_URL}/auth/v1"

private_key = ec.generate_private_key(ec.SECP256R1())


class FakeJwksClient:
    """Like PyJWKClient, but returns our test key instead of calling Supabase."""

    def get_signing_key_from_jwt(self, token: str):
        jwt.get_unverified_header(token)  # garbage raises DecodeError, like the real client
        return SimpleNamespace(key=private_key.public_key())


# a tiny app, only to test the dependency
app = FastAPI()


@app.get("/me")
def me(user_id: str | None = Depends(auth.get_optional_user)):
    return {"user_id": user_id}


client = TestClient(app)


@pytest.fixture(autouse=True)
def fake_supabase(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", SUPABASE_URL)
    monkeypatch.setattr(auth, "get_jwks_client", lambda: FakeJwksClient())


def make_token(**changes) -> str:
    claims = {
        "sub": "user-123",
        "aud": "authenticated",
        "iss": ISSUER,
        "exp": int(time.time()) + 3600,
    }
    claims.update(changes)
    return jwt.encode(claims, private_key, algorithm="ES256")


def get_me(token: str | None):
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    return client.get("/me", headers=headers)


def test_no_header_is_guest():
    response = get_me(None)
    assert response.status_code == 200
    assert response.json() == {"user_id": None}


def test_valid_token_returns_user_id():
    response = get_me(make_token())
    assert response.status_code == 200
    assert response.json() == {"user_id": "user-123"}


def test_expired_token_is_401():
    response = get_me(make_token(exp=int(time.time()) - 10))
    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid or expired login. Please sign in again."


def test_wrong_audience_is_401():
    assert get_me(make_token(aud="someone-else")).status_code == 401


def test_wrong_issuer_is_401():
    assert get_me(make_token(iss="https://evil.example.com/auth/v1")).status_code == 401


def test_garbage_token_is_401():
    assert get_me("not-a-jwt").status_code == 401


def test_without_supabase_url_everyone_is_guest(monkeypatch):
    monkeypatch.setattr(auth, "get_jwks_client", lambda: None)
    response = get_me("not-a-jwt")
    assert response.status_code == 200
    assert response.json() == {"user_id": None}
