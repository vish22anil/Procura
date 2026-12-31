import hmac
import time
from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.deps import require_officer
from app.core.config import settings
from app.core.security import create_token, hash_password, verify_password
from app.db.session import get_db
from app.models.user import User

router = APIRouter()

MAX_ATTEMPTS = 5
LOCK_SECONDS = 300
_failures: dict[str, list[float]] = defaultdict(list)


class SetupRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=255)
    company: str = Field(..., min_length=2, max_length=255)
    email: str = Field(..., pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=255)
    password: str = Field(..., min_length=8, max_length=128)
    setup_code: str = Field("", max_length=255)


class LoginRequest(BaseModel):
    email: str
    password: str = Field(..., max_length=128)


def _session(user: User) -> dict:
    return {
        "token": create_token(str(user.id)),
        "user": {"name": user.name, "email": user.email, "company": user.company},
    }


def _code_required() -> bool:
    return bool(settings.SETUP_CODE) or settings.ENVIRONMENT == "production"


@router.get("/status")
def auth_status(db: Session = Depends(get_db)):
    return {"needs_setup": db.query(User).count() == 0, "needs_code": _code_required()}


@router.post("/setup", status_code=201)
def create_first_officer(data: SetupRequest, db: Session = Depends(get_db)):
    """Only works while there are no users, so sign-up is not open to the public."""
    if db.query(User).count():
        raise HTTPException(403, "An account already exists. Please log in.")
    if _code_required() and not settings.SETUP_CODE:
        raise HTTPException(403, "Set SETUP_CODE on the server before creating the first account.")
    if settings.SETUP_CODE and not hmac.compare_digest(data.setup_code.strip().encode(), settings.SETUP_CODE.encode()):
        raise HTTPException(403, "Wrong setup code.")
    user = User(
        name=data.name, company=data.company, email=data.email.lower(),
        password_hash=hash_password(data.password),
    )
    db.add(user)
    db.commit()
    return _session(user)


@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    email = data.email.strip().lower()
    recent = [t for t in _failures[email] if time.time() - t < LOCK_SECONDS]
    _failures[email] = recent
    if len(recent) >= MAX_ATTEMPTS:
        raise HTTPException(429, "Too many attempts. Please try again in 5 minutes.")

    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(data.password, user.password_hash):
        _failures[email].append(time.time())
        raise HTTPException(401, "Wrong email or password.")
    _failures.pop(email, None)
    return _session(user)


@router.get("/me")
def me(user: User = Depends(require_officer)):
    return {"name": user.name, "email": user.email, "company": user.company}
