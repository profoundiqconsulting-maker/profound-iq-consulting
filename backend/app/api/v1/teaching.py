"""AI Teaching Intelligence Studio API — AI Tutor Module 9."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiLearnerMastery, AiAssessmentEvidence
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/teaching", tags=["ai-tutor-teaching"])


class ClassAnalyticsResponse(BaseModel):
    course_slug: str
    total_students: int
    average_mastery: float
    at_risk_count: int
    competency_breakdown: dict


class InsightResponse(BaseModel):
    competency_id: str
    insight: str
    recommendation: str
    affected_students: int


@router.get("/analytics", response_model=ClassAnalyticsResponse)
async def get_class_analytics(
    request: Request,
    course_slug: str,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    records = (
        db.query(AiLearnerMastery)
        .filter(AiLearnerMastery.course_slug == course_slug)
        .all()
    )

    total_students = len(set(r.user_open_id for r in records))
    avg_mastery = (
        sum(r.score for r in records) / len(records) if records else 0
    )
    at_risk = len([r for r in records if r.score < 40])

    competency_breakdown: dict = {}
    for r in records:
        if r.competency_id not in competency_breakdown:
            competency_breakdown[r.competency_id] = []
        competency_breakdown[r.competency_id].append(r.score)

    return ClassAnalyticsResponse(
        course_slug=course_slug,
        total_students=total_students,
        average_mastery=round(avg_mastery, 1),
        at_risk_count=at_risk,
        competency_breakdown={
            k: {
                "average": round(sum(v) / len(v), 1),
                "count": len(v),
                "min": min(v),
                "max": max(v),
            }
            for k, v in competency_breakdown.items()
        },
    )


@router.get("/insights", response_model=List[InsightResponse])
async def get_teaching_insights(
    request: Request,
    course_slug: str,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    records = (
        db.query(AiLearnerMastery)
        .filter(
            AiLearnerMastery.course_slug == course_slug,
            AiLearnerMastery.score < 60,
        )
        .all()
    )

    competencies: dict = {}
    for r in records:
        if r.competency_id not in competencies:
            competencies[r.competency_id] = []
        competencies[r.competency_id].append(r.user_open_id)

    return [
        InsightResponse(
            competency_id=cid,
            insight=f"{len(students)} students scoring below 60% in {cid}",
            recommendation=f"Provide additional review materials for {cid}",
            affected_students=len(set(students)),
        )
        for cid, students in competencies.items()
    ]


@router.post("/intervention", status_code=status.HTTP_200_OK)
async def flag_intervention(
    request: Request,
    student_open_id: str,
    competency_id: str,
    note: str,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="intervention",
        target_type="student",
        target_id=student_open_id,
        metadata={
            "competency_id": competency_id,
            "note": note,
            "flagged_by": user_open_id,
        },
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return {
        "status": "flagged",
        "student_open_id": student_open_id,
        "competency_id": competency_id,
    }
