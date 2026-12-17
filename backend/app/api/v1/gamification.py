"""Gamification API — AI Tutor Module 15."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiGamificationRecord
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/gamification", tags=["ai-tutor-gamification"])


class GamificationProfileResponse(BaseModel):
    user_open_id: str
    points: int
    badges: list
    streak_days: int
    last_activity_at: Optional[str]
    updated_at: str

    class Config:
        from_attributes = True


class LeaderboardEntry(BaseModel):
    user_open_id: str
    points: int
    badges: list
    rank: int


@router.get("/profile", response_model=GamificationProfileResponse)
async def get_gamification_profile(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    profile = (
        db.query(AiGamificationRecord)
        .filter(AiGamificationRecord.user_open_id == user_open_id)
        .first()
    )
    if not profile:
        profile = AiGamificationRecord(
            user_open_id=user_open_id,
            points=0,
            badges=[],
            streak_days=0,
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


@router.get("/leaderboard", response_model=List[LeaderboardEntry])
async def get_leaderboard(
    request: Request,
    limit: int = Field(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    records = (
        db.query(AiGamificationRecord)
        .order_by(AiGamificationRecord.points.desc())
        .limit(limit)
        .all()
    )
    return [
        LeaderboardEntry(
            user_open_id=r.user_open_id,
            points=r.points,
            badges=r.badges,
            rank=idx + 1,
        )
        for idx, r in enumerate(records)
    ]


@router.post("/award", status_code=status.HTTP_200_OK)
async def award_points(
    request: Request,
    target_user_open_id: str,
    points: int = Field(..., ge=1, le=1000),
    badge: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    profile = (
        db.query(AiGamificationRecord)
        .filter(AiGamificationRecord.user_open_id == target_user_open_id)
        .first()
    )
    if not profile:
        profile = AiGamificationRecord(
            user_open_id=target_user_open_id,
            points=0,
            badges=[],
            streak_days=0,
        )
        db.add(profile)

    profile.points += points
    if badge and badge not in (profile.badges or []):
        profile.badges = (profile.badges or []) + [badge]

    db.commit()
    db.refresh(profile)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="award",
        target_type="gamification",
        target_id=target_user_open_id,
        metadata={"points": points, "badge": badge},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return {
        "user_open_id": target_user_open_id,
        "points_added": points,
        "total_points": profile.points,
        "badge_awarded": badge,
    }
