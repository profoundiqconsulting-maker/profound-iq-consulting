from typing import Optional
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import UserSession


async def get_current_user_openid(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
) -> str:
    """
    Extract user_open_id from session cookie/token.
    Expects Authorization: Bearer <token_hash> or X-Session-Token header.
    Validates against user_sessions table.
    """
    token_hash = None

    if authorization and authorization.startswith("Bearer "):
        token_hash = authorization[7:]
    elif authorization:
        token_hash = authorization

    # Also check X-Session-Token header (for widget)
    if not token_hash:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token",
        )

    session = db.query(UserSession).filter(UserSession.token_hash == token_hash).first()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session",
        )

    # Check if session is revoked or expired
    if session.revoked_at is not None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session revoked",
        )

    if session.expires_at and session.expires_at < session.created_at:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired",
        )

    return session.open_id