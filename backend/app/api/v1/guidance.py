"""AI Pathway and Tertiary Course Guidance API — AI Tutor Module 11 (Prompt 9).

Endpoints:
- Profile management (create, get)
- Senior School pathways (STEM, Social Sciences, Arts & Sports Science)
- Pathway recommendations (junior to senior transition)
- Tertiary institutions & programmes (verified, versioned)
- Programme eligibility checking (4 states)
- Preparation plans
- Guidance reports
- Saved programmes
- Guardian/teacher access control
- Dashboard summary

Existing endpoints preserved for backward compatibility.
CareerPath, UniPath, Psychometrics are protected — read-only access only.
"""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiGuidanceRecommendation
from app.services.ai_pathway_guidance import (
    AiPathwayGuidanceService,
    get_ai_pathway_guidance_service,
)
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/guidance", tags=["ai-tutor-guidance"])


# ===== Existing endpoints (preserved) =====

class GuidanceRequest(BaseModel):
    guidance_type: str = Field(..., min_length=1, max_length=32)
    source_data: dict


class GuidanceResponse(BaseModel):
    id: int
    user_open_id: str
    guidance_type: str
    source_data: dict
    recommendations: dict
    model_used: Optional[str]
    created_at: str

    class Config:
        from_attributes = True


@router.post("/recommend", response_model=GuidanceResponse, status_code=status.HTTP_201_CREATED)
async def get_recommendations(
    payload: GuidanceRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    from app.services.openai_client import get_openai_client
    from app.config import get_settings
    settings = get_settings()

    recommendations = {
        "courses": [],
        "pathways": [],
        "next_steps": [],
    }

    try:
        client = get_openai_client()
        response = await client.chat.completions.create(
            model=settings.chat_model,
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert education counselor. Provide course and career guidance as JSON.",
                },
                {
                    "role": "user",
                    "content": f"""Provide guidance based on: {payload.source_data}
Guidance type: {payload.guidance_type}

Return JSON with: courses (array of {{title, reason}}), pathways (array of {{name, description}}), next_steps (array of strings)""",
                },
            ],
            temperature=0.7,
            max_tokens=1500,
        )
        import json
        try:
            recommendations = json.loads(response.choices[0].message.content or "{}")
        except json.JSONDecodeError:
            pass
    except Exception:
        pass

    record = AiGuidanceRecommendation(
        user_open_id=user_open_id,
        guidance_type=payload.guidance_type,
        source_data=payload.source_data,
        recommendations=recommendations,
        model_used=settings.chat_model,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="recommend",
        target_type="guidance",
        target_id=str(record.id),
        metadata={"guidance_type": payload.guidance_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return record


@router.get("/history", response_model=List[GuidanceResponse])
async def get_guidance_history(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    history = (
        db.query(AiGuidanceRecommendation)
        .filter(AiGuidanceRecommendation.user_open_id == user_open_id)
        .order_by(AiGuidanceRecommendation.created_at.desc())
        .all()
    )
    return history


@router.post("/tertiary", status_code=status.HTTP_200_OK)
async def tertiary_guidance(
    request: Request,
    user_profile: dict,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="recommend",
        target_type="tertiary_guidance",
        target_id=user_open_id,
        metadata=user_profile,
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return {
        "programmes": [],
        "institutions": [],
        "message": "Tertiary guidance placeholder — integrate with career data for real recommendations",
    }


# ===== Prompt 9: Profile Management =====

class ProfileCreateRequest(BaseModel):
    current_level: str = Field(..., min_length=1, max_length=32)
    transition_type: str = Field(..., min_length=1, max_length=32)
    academic_performance: Optional[Dict[str, Any]] = None
    subject_results: Optional[Dict[str, Any]] = None
    assessment_trends: Optional[List[Dict[str, Any]]] = None
    practical_project_performance: Optional[List[Dict[str, Any]]] = None
    cbe_competency_evidence: Optional[List[Dict[str, Any]]] = None
    psychometric_insights: Optional[Dict[str, Any]] = None
    learning_interests: Optional[List[str]] = None
    career_aspirations: Optional[List[str]] = None
    learner_preferences: Optional[Dict[str, Any]] = None
    senior_school_pathway: Optional[str] = None
    subjects_studied: Optional[List[str]] = None
    academic_grades: Optional[Dict[str, Any]] = None
    competency_profile: Optional[Dict[str, Any]] = None
    institution_preferences: Optional[List[str]] = None


@router.post("/profile", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_or_update_profile(
    payload: ProfileCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create or update learner pathway guidance profile."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    result = await service.create_or_update_profile(
        current_level=payload.current_level,
        transition_type=payload.transition_type,
        academic_performance=payload.academic_performance,
        subject_results=payload.subject_results,
        assessment_trends=payload.assessment_trends,
        practical_project_performance=payload.practical_project_performance,
        cbe_competency_evidence=payload.cbe_competency_evidence,
        psychometric_insights=payload.psychometric_insights,
        learning_interests=payload.learning_interests,
        career_aspirations=payload.career_aspirations,
        learner_preferences=payload.learner_preferences,
        senior_school_pathway=payload.senior_school_pathway,
        subjects_studied=payload.subjects_studied,
        academic_grades=payload.academic_grades,
        competency_profile=payload.competency_profile,
        institution_preferences=payload.institution_preferences,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_or_update_pathway_profile",
        target_type="pathway_profile",
        target_id=str(result.get("profile_id", "")),
        metadata={"current_level": payload.current_level, "transition_type": payload.transition_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/profile", response_model=Dict[str, Any])
async def get_profile(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get learner pathway guidance profile."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    result = await service.get_profile()
    if not result:
        raise HTTPException(status_code=404, detail="Profile not found")
    return result


# ===== Senior School Pathways =====

@router.get("/senior-school-pathways", response_model=List[Dict[str, Any]])
async def list_senior_school_pathways(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List all Senior School pathways (STEM, Social Sciences, Arts & Sports Science)."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    return await service.list_senior_school_pathways()


# ===== Pathway Recommendations =====

class PathwayRecommendationRequest(BaseModel):
    profile_id: int


@router.post("/pathway-recommendations", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def generate_pathway_recommendations(
    payload: PathwayRecommendationRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate pathway recommendations (junior to senior school transition)."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    result = await service.generate_pathway_recommendations(profile_id=payload.profile_id)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_pathway_recommendations",
        target_type="pathway_recommendation",
        target_id=str(result.get("recommendation_id", "")),
        metadata={"recommended_pathway": result.get("recommended_pathway", "")},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/pathway-recommendations", response_model=List[Dict[str, Any]])
async def list_pathway_recommendations(
    request: Request,
    profile_id: Optional[int] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List pathway recommendations."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    return await service.list_pathway_recommendations(profile_id=profile_id)


# ===== Tertiary Institutions =====

@router.get("/tertiary-institutions", response_model=List[Dict[str, Any]])
async def list_tertiary_institutions(
    request: Request,
    institution_type: Optional[str] = None,
    is_verified: Optional[bool] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List verified tertiary institutions."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    return await service.list_tertiary_institutions(
        institution_type=institution_type,
        is_verified=is_verified,
    )


# ===== Tertiary Programmes =====

@router.get("/tertiary-programmes", response_model=List[Dict[str, Any]])
async def list_tertiary_programmes(
    request: Request,
    institution_id: Optional[int] = None,
    qualification_level: Optional[str] = None,
    programme_type: Optional[str] = None,
    admission_cycle: Optional[str] = None,
    is_verified: Optional[bool] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List tertiary programmes with versioned admission requirements."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    return await service.list_tertiary_programmes(
        institution_id=institution_id,
        qualification_level=qualification_level,
        programme_type=programme_type,
        admission_cycle=admission_cycle,
        is_verified=is_verified,
    )


# ===== Programme Eligibility =====

class ProgrammeEligibilityRequest(BaseModel):
    profile_id: int
    programme_id: int
    admission_cycle: str = Field(..., min_length=1, max_length=32)


@router.post("/programme-eligibility", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def check_programme_eligibility(
    payload: ProgrammeEligibilityRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Check academic eligibility for a tertiary programme.

    Returns one of four states: eligible, potentially_eligible,
    not_currently_eligible, insufficient_information.
    """
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    result = await service.check_programme_eligibility(
        profile_id=payload.profile_id,
        programme_id=payload.programme_id,
        admission_cycle=payload.admission_cycle,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="check_programme_eligibility",
        target_type="programme_eligibility",
        target_id=str(result.get("eligibility_id", "")),
        metadata={
            "programme_id": payload.programme_id,
            "eligibility_state": result.get("eligibility_state", ""),
        },
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/programme-eligibility", response_model=List[Dict[str, Any]])
async def list_programme_eligibilities(
    request: Request,
    profile_id: Optional[int] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List programme eligibility checks."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    return await service.list_programme_eligibilities(profile_id=profile_id)


# ===== Preparation Plans =====

class PreparationPlanRequest(BaseModel):
    profile_id: int
    transition_type: str = Field(..., min_length=1, max_length=32)
    target_pathway_or_programme: Optional[str] = None


@router.post("/preparation-plans", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_preparation_plan(
    payload: PreparationPlanRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a preparation plan for educational transition."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    result = await service.create_preparation_plan(
        profile_id=payload.profile_id,
        transition_type=payload.transition_type,
        target_pathway_or_programme=payload.target_pathway_or_programme,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_preparation_plan",
        target_type="preparation_plan",
        target_id=str(result.get("plan_id", "")),
        metadata={"transition_type": payload.transition_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/preparation-plans", response_model=List[Dict[str, Any]])
async def list_preparation_plans(
    request: Request,
    profile_id: Optional[int] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List preparation plans."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    return await service.list_preparation_plans(profile_id=profile_id)


# ===== Guidance Reports =====

class GuidanceReportRequest(BaseModel):
    profile_id: int
    report_type: str = Field(default="comprehensive", max_length=32)


@router.post("/guidance-reports", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def generate_guidance_report(
    payload: GuidanceReportRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate a comprehensive guidance report."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    result = await service.generate_guidance_report(
        profile_id=payload.profile_id,
        report_type=payload.report_type,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_guidance_report",
        target_type="guidance_report",
        target_id=str(result.get("report_id", "")),
        metadata={"report_type": payload.report_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/guidance-reports", response_model=List[Dict[str, Any]])
async def list_guidance_reports(
    request: Request,
    profile_id: Optional[int] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List guidance reports."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    return await service.list_guidance_reports(profile_id=profile_id)


# ===== Saved Programmes =====

class SavedProgrammeRequest(BaseModel):
    programme_id: int
    institution_id: int
    notes: Optional[str] = None


@router.post("/saved-programmes", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def save_programme(
    payload: SavedProgrammeRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Save a programme for the learner."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    result = await service.save_programme(
        programme_id=payload.programme_id,
        institution_id=payload.institution_id,
        notes=payload.notes,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="save_programme",
        target_type="saved_programme",
        target_id=str(result.get("saved_programme_id", "")),
        metadata={"programme_id": payload.programme_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/saved-programmes", response_model=List[Dict[str, Any]])
async def list_saved_programmes(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List saved programmes."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    return await service.list_saved_programmes()


# ===== Guardian/Teacher Access Control =====

class GuardianAccessRequest(BaseModel):
    guardian_open_id: str = Field(..., min_length=1, max_length=64)
    guardian_type: str = Field(..., min_length=1, max_length=32)
    access_level: str = Field(default="limited", max_length=32)
    consent_given: bool = Field(default=False)
    expires_at: Optional[str] = None


@router.post("/guardian-access", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def grant_guardian_access(
    payload: GuardianAccessRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Grant guardian/teacher access to guidance reports.

    CRITICAL: can_view_private_conversations is ALWAYS False.
    """
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    result = await service.grant_guardian_access(
        guardian_open_id=payload.guardian_open_id,
        guardian_type=payload.guardian_type,
        access_level=payload.access_level,
        consent_given=payload.consent_given,
        expires_at=payload.expires_at,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="grant_guardian_access",
        target_type="guardian_access",
        target_id=str(result.get("access_id", "")),
        metadata={"guardian_type": payload.guardian_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/guardian-access", response_model=List[Dict[str, Any]])
async def list_guardian_access(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List guardian/teacher access grants."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    return await service.list_guardian_access()


# ===== Dashboard Summary =====

@router.get("/dashboard-summary", response_model=Dict[str, Any])
async def get_dashboard_summary(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get dashboard summary for pathway guidance."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_pathway_guidance_service(db, user_open_id)
    return await service.get_dashboard_summary()
