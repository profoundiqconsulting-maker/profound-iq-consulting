"""Shared utilities for AI Tutor API: rate limiting, audit logging, auth helpers."""

import time
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Depends, HTTPException, status, Request
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    AiRateLimitState,
    AiAuditLog,
    UserSession,
)
from app.dependencies import get_current_user_openid

# Rate limits: (max_requests, window_seconds)
RATE_LIMITS = {
    "/api/v1/ai-tutor/tutor/sessions": (60, 60),
    "/api/v1/ai-tutor/tutor/sessions/{session_id}/messages": (60, 60),
    "/api/v1/ai-tutor/curriculum/modules": (30, 60),
    "/api/v1/ai-tutor/lessons/generate": (20, 60),
    "/api/v1/ai-tutor/documents/upload": (5, 3600),
    "/api/v1/ai-tutor/documents/query": (30, 60),
    "/api/v1/ai-tutor/assessment/evidence": (30, 60),
    "/api/v1/ai-tutor/adaptive/mastery": (30, 60),
    "/api/v1/ai-tutor/study-plan": (10, 3600),
    "/api/v1/ai-tutor/teaching/analytics": (30, 60),
    "/api/v1/ai-tutor/courses/generate-outline": (10, 3600),
    "/api/v1/ai-tutor/guidance/recommend": (10, 3600),
    "/api/v1/ai-tutor/teacher/resources": (30, 60),
    "/api/v1/ai-tutor/institution/settings": (10, 3600),
    "/api/v1/ai-tutor/analytics/usage": (30, 60),
    "/api/v1/ai-tutor/gamification/profile": (30, 60),
    "/api/v1/ai-tutor/voice/session": (10, 3600),
}


def get_rate_limit(endpoint: str) -> tuple[int, int]:
    """Return (max_requests, window_seconds) for an endpoint."""
    return RATE_LIMITS.get(endpoint, (100, 60))


async def check_rate_limit(
    request: Request,
    db: Session,
    user_open_id: str,
) -> None:
    """Check and enforce rate limit for the current endpoint."""
    endpoint = request.url.path
    max_requests, window_seconds = get_rate_limit(endpoint)

    now = datetime.now(timezone.utc)
    window_start = now - timedelta(seconds=window_seconds)

    state = (
        db.query(AiRateLimitState)
        .filter(
            AiRateLimitState.identifier == user_open_id,
            AiRateLimitState.endpoint == endpoint,
        )
        .first()
    )

    if state:
        # Check if blocked
        if state.blocked_until and state.blocked_until > now:
            retry_after = int((state.blocked_until - now).total_seconds())
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "error": {
                        "code": "RATE_LIMITED",
                        "message": f"Too many requests. Retry after {retry_after} seconds.",
                        "retry_after": retry_after,
                    }
                },
            )

        # Reset window if expired
        if state.window_started_at < window_start:
            state.request_count = 1
            state.window_started_at = now
        else:
            state.request_count += 1
            if state.request_count > max_requests:
                state.blocked_until = now + timedelta(seconds=window_seconds)
                db.commit()
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail={
                        "error": {
                            "code": "RATE_LIMITED",
                            "message": f"Rate limit exceeded. Retry after {window_seconds} seconds.",
                            "retry_after": window_seconds,
                        }
                    },
                )
    else:
        state = AiRateLimitState(
            identifier=user_open_id,
            endpoint=endpoint,
            request_count=1,
            window_started_at=now,
        )
        db.add(state)

    db.commit()


def write_audit_log(
    db: Session,
    actor_open_id: Optional[str],
    action: str,
    target_type: str,
    target_id: Optional[str] = None,
    metadata: Optional[dict] = None,
    ip_address: Optional[str] = None,
    user_agent: Optional[str] = None,
) -> None:
    """Write an audit log entry."""
    log = AiAuditLog(
        actor_open_id=actor_open_id,
        action=action,
        target_type=target_type,
        target_id=target_id,
        metadata=metadata or {},
        ip_address=ip_address,
        user_agent=user_agent,
    )
    db.add(log)
    db.commit()


def get_client_ip(request: Request) -> Optional[str]:
    """Extract client IP from request."""
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    real_ip = request.headers.get("x-real-ip")
    if real_ip:
        return real_ip
    if request.client:
        return request.client.host
    return None
