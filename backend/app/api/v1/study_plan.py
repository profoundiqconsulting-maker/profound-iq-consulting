"""Study Planner API — AI Tutor Module 8."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiStudyPlan, AiStudySession
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/study-plan", tags=["ai-tutor-study-plan"])


class StudyPlanCreate(BaseModel):
    course_slug: Optional[str] = Field(None, max_length=120)
    plan_data: dict
    ai_generated: bool = False


class StudyPlanResponse(BaseModel):
    id: int
    user_open_id: str
    course_slug: Optional[str]
    plan_data: dict
    ai_generated: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class StudySessionCreate(BaseModel):
    plan_id: Optional[int] = None
    lesson_id: Optional[str] = Field(None, max_length=180)
    duration_minutes: Optional[int] = Field(None, ge=1, le=480)
    focus_score: Optional[int] = Field(None, ge=1, le=10)
    notes: Optional[str] = None


class StudySessionResponse(BaseModel):
    id: int
    user_open_id: str
    plan_id: Optional[int]
    lesson_id: Optional[str]
    started_at: str
    completed_at: Optional[str]
    duration_minutes: Optional[int]
    focus_score: Optional[int]
    notes: Optional[str]

    class Config:
        from_attributes = True


@router.post("/", response_model=StudyPlanResponse, status_code=status.HTTP_201_CREATED)
async def create_study_plan(
    payload: StudyPlanCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    plan = AiStudyPlan(
        user_open_id=user_open_id,
        course_slug=payload.course_slug,
        plan_data=payload.plan_data,
        ai_generated=payload.ai_generated,
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create",
        target_type="study_plan",
        target_id=str(plan.id),
        metadata={"course_slug": payload.course_slug},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return plan


@router.get("/", response_model=List[StudyPlanResponse])
async def list_study_plans(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    plans = (
        db.query(AiStudyPlan)
        .filter(AiStudyPlan.user_open_id == user_open_id)
        .order_by(AiStudyPlan.updated_at.desc())
        .all()
    )
    return plans


@router.get("/{plan_id}", response_model=StudyPlanResponse)
async def get_study_plan(
    plan_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    plan = (
        db.query(AiStudyPlan)
        .filter(
            AiStudyPlan.id == plan_id,
            AiStudyPlan.user_open_id == user_open_id,
        )
        .first()
    )
    if not plan:
        raise HTTPException(status_code=404, detail="Study plan not found")
    return plan


@router.post("/sessions", response_model=StudySessionResponse, status_code=status.HTTP_201_CREATED)
async def create_study_session(
    payload: StudySessionCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    session = AiStudySession(
        user_open_id=user_open_id,
        plan_id=payload.plan_id,
        lesson_id=payload.lesson_id,
        duration_minutes=payload.duration_minutes,
        focus_score=payload.focus_score,
        notes=payload.notes,
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create",
        target_type="study_session",
        target_id=str(session.id),
        metadata={"lesson_id": payload.lesson_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return session


@router.get("/sessions", response_model=List[StudySessionResponse])
async def list_study_sessions(
    request: Request,
    lesson_id: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    query = db.query(AiStudySession).filter(
        AiStudySession.user_open_id == user_open_id
    )
    if lesson_id:
        query = query.filter(AiStudySession.lesson_id == lesson_id)
    return query.order_by(AiStudySession.started_at.desc()).all()
