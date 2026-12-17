"""AI Assessment Engine API — AI Tutor Module 6."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiAssessmentEvidence
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/assessment", tags=["ai-tutor-assessment"])


class AssessmentEvidenceCreate(BaseModel):
    assessment_type: str = Field(..., min_length=1, max_length=32)
    competency_id: Optional[str] = Field(None, max_length=120)
    lesson_id: Optional[str] = Field(None, max_length=180)
    evidence_data: dict
    score: Optional[int] = Field(None, ge=0, le=100)
    max_score: Optional[int] = Field(None, ge=0, le=100)
    ai_feedback: Optional[str] = None


class AssessmentEvidenceResponse(BaseModel):
    id: int
    user_open_id: str
    assessment_type: str
    competency_id: Optional[str]
    lesson_id: Optional[str]
    evidence_data: dict
    score: Optional[int]
    max_score: Optional[int]
    ai_feedback: Optional[str]
    created_at: str

    class Config:
        from_attributes = True


@router.post("/evidence", response_model=AssessmentEvidenceResponse, status_code=status.HTTP_201_CREATED)
async def submit_evidence(
    payload: AssessmentEvidenceCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    evidence = AiAssessmentEvidence(
        user_open_id=user_open_id,
        assessment_type=payload.assessment_type,
        competency_id=payload.competency_id,
        lesson_id=payload.lesson_id,
        evidence_data=payload.evidence_data,
        score=payload.score,
        max_score=payload.max_score,
        ai_feedback=payload.ai_feedback,
    )
    db.add(evidence)
    db.commit()
    db.refresh(evidence)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="assess",
        target_type="assessment_evidence",
        target_id=str(evidence.id),
        metadata={"assessment_type": payload.assessment_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return evidence


@router.get("/evidence", response_model=List[AssessmentEvidenceResponse])
async def list_evidence(
    request: Request,
    competency_id: Optional[str] = None,
    lesson_id: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    query = db.query(AiAssessmentEvidence).filter(
        AiAssessmentEvidence.user_open_id == user_open_id
    )
    if competency_id:
        query = query.filter(AiAssessmentEvidence.competency_id == competency_id)
    if lesson_id:
        query = query.filter(AiAssessmentEvidence.lesson_id == lesson_id)
    return query.order_by(AiAssessmentEvidence.created_at.desc()).all()


@router.post("/generate-quiz", status_code=status.HTTP_200_OK)
async def generate_quiz(
    request: Request,
    lesson_id: str,
    num_questions: int = Field(default=5, ge=1, le=20),
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate",
        target_type="quiz",
        target_id=lesson_id,
        metadata={"num_questions": num_questions},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return {
        "lesson_id": lesson_id,
        "questions": [],
        "message": "Quiz generation placeholder — integrate with OpenAI for actual question generation",
    }
