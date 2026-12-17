"""Adaptive Learning API Routes.

Endpoints for adaptive learning:
- Mastery tracking and updates
- Learning path retrieval
- Remediation recommendations
"""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user_openid
from app.services.ai_adaptive_learning import (
    AdaptiveLearningService,
    get_adaptive_learning_service,
    MASTERY_LEVELS,
    get_mastery_level,
    get_mastery_label,
)
from app.services.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)

router = APIRouter(prefix="/ai-tutor/adaptive-learning", tags=["ai-adaptive-learning"])


# ===== Request/Response Schemas =====

class MasteryUpdateRequest(BaseModel):
    competency_id: str = Field(..., min_length=1, max_length=64)
    competency_code: str = Field(..., min_length=1, max_length=64)
    score: int = Field(..., ge=0, le=100)
    passed: bool = Field(default=False)
    course_slug: Optional[str] = Field(None, max_length=120)


class MasteryUpdateResponse(BaseModel):
    competency_id: str
    competency_code: str
    current_mastery_level: str
    mastery_label: str
    current_score: int
    target_mastery_level: str
    confidence_score: int
    attempts_count: int
    improved: bool


class LearningPathResponse(BaseModel):
    competency_id: str
    competency_code: str
    current_mastery_level: str
    mastery_label: str
    current_score: int
    target_mastery_level: str
    confidence_score: int
    attempts_count: int
    last_assessed_at: Optional[str]
    is_active: bool
    needs_attention: bool


class RemediationRecommendationRequest(BaseModel):
    competency_id: str = Field(..., min_length=1, max_length=64)
    competency_code: str = Field(..., min_length=1, max_length=64)
    current_score: int = Field(..., ge=0, le=100)
    course_slug: Optional[str] = Field(None, max_length=120)
    framework_type: Optional[str] = Field(None, max_length=32)


class RemediationRecommendationResponse(BaseModel):
    recommendation_id: int
    recommendation_type: str
    title: str
    description: str
    content_url: Optional[str]
    content_type: Optional[str]
    priority: int
    estimated_minutes: Optional[int]
    is_completed: bool
    created_at: str


class RecommendationCompleteRequest(BaseModel):
    recommendation_id: int


# ===== Mastery Tracking Endpoints =====

@router.post("/mastery/update", response_model=MasteryUpdateResponse)
async def update_mastery(
    payload: MasteryUpdateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Update learner mastery based on assessment result."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_adaptive_learning_service(db, user_open_id)
    result = await service.update_mastery(
        competency_id=payload.competency_id,
        score=payload.score,
        passed=payload.passed,
        course_slug=payload.course_slug,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="update_mastery",
        target_type="adaptive_learning_path",
        target_id=payload.competency_id,
        metadata={
            "competency_id": payload.competency_id,
            "score": payload.score,
            "passed": payload.passed,
        },
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return MasteryUpdateResponse(**result)


@router.get("/mastery/paths", response_model=List[LearningPathResponse])
async def get_learning_paths(
    request: Request,
    competency_id: Optional[str] = None,
    course_slug: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get learner's adaptive learning paths."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_adaptive_learning_service(db, user_open_id)
    paths = service.get_learner_mastery_paths(course_slug=course_slug)

    # Filter by competency if specified
    if competency_id:
        paths = [p for p in paths if p["competency_id"] == competency_id]

    return [LearningPathResponse(**p) for p in paths]


@router.get("/mastery/levels", response_model=List[Dict[str, Any]])
async def get_mastery_levels():
    """Get all mastery levels with their score ranges."""
    return MASTERY_LEVELS


# ===== Remediation Recommendations Endpoints =====

@router.post("/recommendations/generate", response_model=List[RemediationRecommendationResponse])
async def generate_recommendations(
    payload: RemediationRecommendationRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate remediation recommendations for a competency."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_adaptive_learning_service(db, user_open_id)
    recommendations = await service.generate_remediation_recommendations(
        competency_id=payload.competency_id,
        competency_code=payload.competency_code,
        current_score=payload.current_score,
        course_slug=payload.course_slug,
        framework_type=payload.framework_type,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_remediation_recommendations",
        target_type="remediation_recommendations",
        target_id=payload.competency_id,
        metadata={
            "competency_id": payload.competency_id,
            "current_score": payload.current_score,
        },
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return [RemediationRecommendationResponse(**r) for r in recommendations]


@router.get("/recommendations", response_model=List[RemediationRecommendationResponse])
async def get_recommendations(
    request: Request,
    competency_id: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get learner's pending remediation recommendations."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_adaptive_learning_service(db, user_open_id)
    recommendations = await service.get_learner_recommendations(
        competency_id=competency_id,
    )

    return [RemediationRecommendationResponse(**r) for r in recommendations]


@router.post("/recommendations/{recommendation_id}/complete", response_model=Dict[str, Any])
async def complete_recommendation(
    recommendation_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Mark a remediation recommendation as completed."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_adaptive_learning_service(db, user_open_id)
    result = await service.mark_recommendation_completed(recommendation_id)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="complete_recommendation",
        target_type="remediation_recommendation",
        target_id=str(recommendation_id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


# ===== Mastery Summary =====

class MasterySummaryResponse(BaseModel):
    total_competencies: int
    mastered_count: int
    developing_count: int
    needs_attention_count: int
    average_score: float
    overall_mastery_level: str


@router.get("/mastery/summary", response_model=MasterySummaryResponse)
async def get_mastery_summary(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get mastery summary for the current user."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_adaptive_learning_service(db, user_open_id)
    paths = service.get_learner_mastery_paths()

    total = len(paths)
    mastered = len([p for p in paths if p["current_mastery_level"] in ("proficient", "advanced")])
    developing = len([p for p in paths if p["current_mastery_level"] == "developing"])
    needs_attention = len([p for p in paths if p["needs_attention"]])
    avg_score = sum(p["current_score"] for p in paths) / total if total > 0 else 0

    overall_level = get_mastery_level(int(avg_score))

    return MasterySummaryResponse(
        total_competencies=total,
        mastered_count=mastered,
        developing_count=developing,
        needs_attention_count=needs_attention,
        average_score=round(avg_score, 1),
        overall_mastery_level=overall_level,
    )