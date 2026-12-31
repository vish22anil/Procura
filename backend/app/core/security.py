"""
Password hashing and signed tokens using only the standard library.
"""

import base64
import hashlib
import hmac
import json
import logging
import secrets
import time
from typing import Optional

from app.core.config import settings

ITERATIONS = 240_000

_secret = settings.SECRET_KEY
if not _secret or _secret.startswith("replace_with"):
    logging.getLogger("procura").warning(
        "SECRET_KEY is not set. Using a temporary key; users must log in again after a restart."
    )
    _secret = secrets.token_hex(32)


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), ITERATIONS)
    return f"{salt}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    salt, expected = stored.split("$", 1)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), ITERATIONS)
    return hmac.compare_digest(digest.hex(), expected)


def _sign(body: str) -> str:
    return hmac.new(_secret.encode(), body.encode(), hashlib.sha256).hexdigest()


def create_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": int(time.time()) + settings.TOKEN_HOURS * 3600}
    body = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode()
    return f"{body}.{_sign(body)}"


def read_token(token: str) -> Optional[str]:
    try:
        body, signature = token.split(".", 1)
        if not hmac.compare_digest(signature.encode(), _sign(body).encode()):
            return None
        payload = json.loads(base64.urlsafe_b64decode(body))
        if payload["exp"] < time.time():
            return None
        return payload["sub"]
    except (ValueError, KeyError):
        return None


def new_link_token() -> str:
    return secrets.token_urlsafe(32)


def hash_link_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()
