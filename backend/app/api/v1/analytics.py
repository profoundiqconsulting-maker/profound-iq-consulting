"""AI Analytics API — AI Tutor Module 14."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiModelUsage, AiChatSession
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/analytics", tags=["ai-tutor-analytics"])


class UsageMetricsResponse(BaseModel):
    total_sessions: int
    total_messages: int
    total_tokens: int
    estimated_cost_usd: float
    by_model: dict


class EngagementMetricsResponse(BaseModel):
    active_users: int
    sessions_per_user: float
    average_session_length: int
    retention_rate: float


class CostBreakdownResponse(BaseModel):
    model: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    estimated_cost_usd: float


@router.get("/usage", response_model=UsageMetricsResponse)
async def get_usage_metrics(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    sessions = (
        db.query(AiChatSession)
        .filter(AiChatSession.user_open_id == user_open_id)
        .count()
    )

    usage = (
        db.query(AiModelUsage)
        .filter(AiModelUsage.user_open_id == user_open_id)
        .all()
    )

    total_tokens = sum(u.total_tokens for u in usage)
    total_cost = sum((u.estimated_cost_usd or 0) for u in usage)
    by_model: dict = {}
    for u in usage:
        if u.model not in by_model:
            by_model[u.model] = {"tokens": 0, "cost": 0}
        by_model[u.model]["tokens"] += u.total_tokens
        by_model[u.model]["cost"] += u.estimated_cost_usd or 0

    return UsageMetricsResponse(
        total_sessions=sessions,
        total_messages=sum(u.prompt_tokens + u.completion_tokens for u in usage) // 4,
        total_tokens=total_tokens,
        estimated_cost_usd=round(total_cost / 1_000_000, 4),
        by_model=by_model,
    )


@router.get("/engagement", response_model=EngagementMetricsResponse)
async def get_engagement_metrics(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    sessions = (
        db.query(AiChatSession)
        .filter(AiChatSession.user_open_id == user_open_id)
        .all()
    )

    return EngagementMetricsResponse(
        active_users=1,
        sessions_per_user=len(sessions),
        average_session_length=0,
        retention_rate=0.0,
    )


@router.get("/cost", response_model=List[CostBreakdownResponse])
async def get_cost_breakdown(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    usage = (
        db.query(AiModelUsage)
        .filter(AiModelUsage.user_open_id == user_open_id)
        .all()
    )

    by_model: dict = {}
    for u in usage:
        if u.model not in by_model:
            by_model[u.model] = {"prompt": 0, "completion": 0, "total": 0}
        by_model[u.model]["prompt"] += u.prompt_tokens
        by_model[u.model]["completion"] += u.completion_tokens
        by_model[u.model]["total"] += u.total_tokens

    return [
        CostBreakdownResponse(
            model=model,
            prompt_tokens=data["prompt"],
            completion_tokens=data["completion"],
            total_tokens=data["total"],
            estimated_cost_usd=round(data["total"] / 1_000_000, 4),
        )
        for model, data in by_model.items()
    ]


# ===== Prompt 10: Institutional Analytics =====

from app.models import AiInstitutionalAnalytics
from app.services.ai_teacher_workspace import (
    AiTeacherWorkspaceService,
    get_ai_teacher_workspace_service,
)


@router.get("/institutions/{institution_id}/analytics", response_model=Dict[str, Any])
async def get_institutional_analytics(
    institution_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get institutional analytics (institution admin or platform admin only)."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.get_institutional_analytics(institution_id=institution_id)

