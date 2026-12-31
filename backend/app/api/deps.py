import uuid

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.context import current_actor
from app.core.security import read_token
from app.db.session import get_db
from app.models.user import User

bearer = HTTPBearer(auto_error=False)


# Kept async so the actor set here is visible to the endpoint's worker thread.
async def require_officer(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    user_id = read_token(credentials.credentials) if credentials else None
    user = db.get(User, uuid.UUID(user_id)) if user_id else None
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Please log in to continue.")
    current_actor.set(user.email)
    return user
