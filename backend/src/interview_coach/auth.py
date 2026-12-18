"""Login check: reads the Supabase JWT from the Authorization header."""

import logging
import os
from functools import lru_cache

import jwt
from fastapi import HTTPException, Request
from jwt import PyJWKClient

logger = logging.getLogger(__name__)

AUDIENCE = "authenticated"
INVALID_LOGIN = "Invalid or expired login. Please sign in again."
ALGORITHMS = ["ES256", "RS256"]  # only these, never "none" or a shared secret


def issuer() -> str:
    return f"{os.getenv('SUPABASE_URL', '').rstrip('/')}/auth/v1"


@lru_cache(maxsize=1)
def get_jwks_client() -> PyJWKClient | None:
    """One client for the whole process. It caches Supabase's public keys."""
    if not os.getenv("SUPABASE_URL"):
        logger.warning("SUPABASE_URL is not set: everyone is treated as a guest")
        return None
    return PyJWKClient(f"{issuer()}/.well-known/jwks.json", cache_keys=True)


def get_optional_user(request: Request) -> str | None:
    """User id (the "sub" claim) of a valid login, None for guests, 401 for a bad token."""
    header = request.headers.get("Authorization")
    if not header:
        return None

    jwks = get_jwks_client()
    if jwks is None:  # local dev without Supabase
        return None

    scheme, _, token = header.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status_code=401, detail=INVALID_LOGIN)

    try:
        key = jwks.get_signing_key_from_jwt(token)
        claims = jwt.decode(
            token,
            key.key,
            algorithms=ALGORITHMS,
            issuer=issuer(),
            audience=AUDIENCE,
            options={"require": ["exp", "sub"]},
        )
    except jwt.PyJWKClientConnectionError:
        # our problem, not the user's: do not tell them to sign in again
        raise HTTPException(status_code=503, detail="Login service not reachable. Try again.")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail=INVALID_LOGIN)
    return claims["sub"]

