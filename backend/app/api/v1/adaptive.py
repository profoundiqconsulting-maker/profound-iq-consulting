"""Adaptive Learning API — AI Tutor Module 7."""

from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiLearnerMastery
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/adaptive", tags=["ai-tutor-adaptive"])


class MasteryResponse(BaseModel):
    user_open_id: str
    competency_id: str
    course_slug: Optional[str]
    mastery_level: str
    score: int
    attempts_count: int
    last_assessed_at: Optional[str]
    updated_at: str

    class Config:
        from_attributes = True


class MasteryUpdate(BaseModel):
    competency_id: str = Field(..., min_length=1, max_length=120)
    course_slug: Optional[str] = Field(None, max_length=120)
    score: int = Field(..., ge=0, le=100)
    max_score: int = Field(default=100, ge=0, le=100)


class NextStepResponse(BaseModel):
    competency_id: str
    recommended_lesson_id: Optional[str]
    recommended_content: Optional[str]
    reasoning: str


@router.get("/mastery", response_model=List[MasteryResponse])
async def get_mastery(
    request: Request,
    course_slug: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    query = db.query(AiLearnerMastery).filter(
        AiLearnerMastery.user_open_id == user_open_id
    )
    if course_slug:
        query = query.filter(AiLearnerMastery.course_slug == course_slug)
    records = query.order_by(AiLearnerMastery.updated_at.desc()).all()
    return records


@router.post("/mastery", response_model=MasteryResponse)
async def update_mastery(
    payload: MasteryUpdate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    record = (
        db.query(AiLearnerMastery)
        .filter(
            AiLearnerMastery.user_open_id == user_open_id,
            AiLearnerMastery.competency_id == payload.competency_id,
        )
        .first()
    )

    pct = (payload.score / payload.max_score * 100) if payload.max_score > 0 else 0
    if pct >= 85:
        level = "mastery"
    elif pct >= 65:
        level = "proficient"
    elif pct >= 40:
        level = "developing"
    else:
        level = "novice"

    if record:
        record.score = payload.score
        record.mastery_level = level
        record.attempts_count += 1
        record.last_assessed_at = datetime.now()
    else:
        record = AiLearnerMastery(
            user_open_id=user_open_id,
            competency_id=payload.competency_id,
            course_slug=payload.course_slug,
            mastery_level=level,
            score=payload.score,
            attempts_count=1,
        )
        db.add(record)

    db.commit()
    db.refresh(record)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="update",
        target_type="mastery",
        target_id=payload.competency_id,
        metadata={"score": payload.score, "level": level},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return record


@router.get("/next-step", response_model=NextStepResponse)
async def get_next_step(
    request: Request,
    course_slug: str,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    # Find lowest mastery competency
    records = (
        db.query(AiLearnerMastery)
        .filter(
            AiLearnerMastery.user_open_id == user_open_id,
            AiLearnerMastery.course_slug == course_slug,
        )
        .order_by(AiLearnerMastery.score.asc())
        .limit(5)
        .all()
    )

    if not records:
        return NextStepResponse(
            competency_id="",
            recommended_lesson_id=None,
            recommended_content=None,
            reasoning="No mastery records found. Start with the first lesson.",
        )

    lowest = records[0]
    return NextStepResponse(
        competency_id=lowest.competency_id,
        recommended_lesson_id=None,
        recommended_content=f"Review {lowest.competency_id} — current level: {lowest.mastery_level}",
        reasoning=f"Lowest mastery score ({lowest.score}/100) in competency {lowest.competency_id}",
    )
