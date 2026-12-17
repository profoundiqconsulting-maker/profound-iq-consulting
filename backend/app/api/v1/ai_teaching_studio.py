"""AI Teaching Intelligence Studio API Routes.

Endpoints for AI-powered teaching:
- Scheme of Work generation and management
- Lesson Plan generation and management
- Teaching Resource generation
- Authentic Assessment creation and management
- Assessment Analysis and Intelligence
- Teaching Report generation

All AI-generated content remains advisory - teachers retain control and approval.
"""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request, UploadFile, File, Form
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user_openid
from app.services.ai_teaching_studio import AiTeachingStudioService, get_ai_teaching_studio_service
from app.services.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)

router = APIRouter(prefix="/ai-tutor/teaching-studio", tags=["ai-teaching-studio"])


# ===== Scheme of Work Schemas =====

class SchemeOfWorkCreateRequest(BaseModel):
    framework_type: str = Field(..., min_length=1, max_length=32)
    framework_version_id: Optional[int] = None
    country_id: Optional[int] = None
    education_level_id: Optional[int] = None
    learning_area_id: Optional[int] = None
    senior_school_pathway_id: Optional[int] = None
    strand_id: Optional[int] = None
    sub_strand_id: Optional[int] = None
    competency_id: Optional[str] = Field(None, max_length=64)
    scheme_name: str = Field(..., min_length=1, max_length=200)
    academic_year: str = Field(..., min_length=1, max_length=16)
    term_or_semester: str = Field(..., min_length=1, max_length=32)
    teaching_weeks: int = Field(default=0, ge=0)
    lessons_per_week: int = Field(default=0, ge=0)
    start_date: Optional[str] = None
    end_date: Optional[str] = None


class SchemeOfWorkResponse(BaseModel):
    scheme_id: int
    scheme_name: str
    framework_type: str
    academic_year: str
    term_or_semester: str
    teaching_weeks: int
    lessons_per_week: int
    status: str
    is_approved: bool
    created_at: str


class LessonPlanCreateRequest(BaseModel):
    scheme_week_id: Optional[int] = None
    scheme_lesson_id: Optional[int] = None
    framework_type: str = Field(..., min_length=1, max_length=32)
    framework_version_id: Optional[int] = None
    competency_id: Optional[str] = Field(None, max_length=64)
    competency_code: Optional[str] = Field(None, max_length=64)
    lesson_title: str = Field(..., min_length=1, max_length=200)
    lesson_description: Optional[str] = None
    grade_or_level: Optional[str] = Field(None, max_length=32)
    subject_or_learning_area: Optional[str] = Field(None, max_length=120)
    duration_minutes: int = Field(default=40, ge=0)
    teaching_methodology: str = Field(default="direct_instruction", max_length=32)
    prerequisite_knowledge: Optional[str] = None
    lesson_objectives: List[str] = Field(default=[], nullable=False)
    learning_outcome_ids: List[str] = Field(default=[], nullable=False)
    introduction: Optional[str] = None
    lesson_development: List[dict] = Field(default=[], nullable=False)
    teacher_activities: List[dict] = Field(default=[], nullable=False)
    learner_activities: List[dict] = Field(default=[], nullable=False)
    learning_resources: List[dict] = Field(default=[], nullable=False)
    differentiated_instruction: List[dict] = Field(default=[], nullable=False)
    assessment: Optional[str] = None
    reflection: Optional[str] = None
    follow_up_activities: Optional[str] = None


class LessonPlanResponse(BaseModel):
    lesson_plan_id: int
    lesson_title: str
    framework_type: str
    competency_id: Optional[str]
    duration_minutes: int
    teaching_methodology: str
    is_published: bool
    created_at: str


class TeachingResourceCreateRequest(BaseModel):
    lesson_plan_id: Optional[int] = None
    framework_type: str = Field(..., min_length=1, max_length=32)
    competency_id: Optional[str] = Field(None, max_length=64)
    resource_type: str = Field(..., min_length=1, max_length=32)
    resource_title: str = Field(..., min_length=1, max_length=200)
    resource_description: Optional[str] = None
    target_audience: str = Field(default="teacher", max_length=32)
    difficulty_level: str = Field(default="medium", max_length=32)
    estimated_minutes: Optional[int] = None


class TeachingResourceResponse(BaseModel):
    resource_id: int
    resource_title: str
    resource_type: str
    content: Any
    model: str
    created_at: str


class AssessmentAnalysisRequest(BaseModel):
    assessment_id: Optional[int] = None
    user_open_id: Optional[str] = None
    course_slug: Optional[str] = Field(None, max_length=120)
    competency_id: Optional[str] = Field(None, max_length=64)
    analysis_type: str = Field(..., min_length=1, max_length=32)


class AssessmentAnalysisResponse(BaseModel):
    analysis_id: int
    assessment_id: Optional[int]
    analysis_type: str
    analysis: str
    common_misconceptions: list
    areas_requiring_reteaching: list
    learners_needing_support: list
    recommendations: list
    is_advisory: bool
    created_at: str


# ===== Scheme of Work Endpoints =====

@router.post("/schemes-of-work", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_scheme_of_work(
    payload: SchemeOfWorkCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate an AI-powered scheme of work."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teaching_studio_service(db, user_open_id)
    result = await service.generate_scheme_of_work(
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        country_id=payload.country_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        senior_school_pathway_id=payload.senior_school_pathway_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        competency_id=payload.competency_id,
        scheme_name=payload.scheme_name,
        academic_year=payload.academic_year,
        term_or_semester=payload.term_or_semester,
        teaching_weeks=payload.teaching_weeks,
        lessons_per_week=payload.lessons_per_week,
        start_date=payload.start_date,
        end_date=payload.end_date,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_scheme_of_work",
        target_type="scheme_of_work",
        target_id=str(result["scheme_id"]),
        metadata={"scheme_name": payload.scheme_name, "framework_type": payload.framework_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/schemes-of-work", response_model=List[SchemeOfWorkResponse])
async def list_schemes_of_work(
    request: Request,
    framework_type: Optional[str] = None,
    competency_id: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List schemes of work for the current user."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teaching_studio_service(db, user_open_id)
    schemes = await service.get_schemes_of_work(
        framework_type=framework_type,
        competency_id=competency_id,
    )

    return [SchemeOfWorkResponse(**s) for s in schemes]


# ===== Lesson Plan Endpoints =====

@router.post("/lesson-plans", response_model=LessonPlanResponse, status_code=status.HTTP_201_CREATED)
async def generate_lesson_plan(
    payload: LessonPlanCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate an AI-powered lesson plan."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teaching_studio_service(db, user_open_id)
    result = await service.generate_lesson_plan(
        scheme_week_id=payload.scheme_week_id,
        scheme_lesson_id=payload.scheme_lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        competency_id=payload.competency_id,
        competency_code=payload.competency_code,
        lesson_title=payload.lesson_title,
        lesson_description=payload.lesson_description,
        grade_or_level=payload.grade_or_level,
        subject_or_learning_area=payload.subject_or_learning_area,
        duration_minutes=payload.duration_minutes,
        teaching_methodology=payload.teaching_methodology,
        prerequisite_knowledge=payload.prerequisite_knowledge,
        lesson_objectives=payload.lesson_objectives,
        learning_outcome_ids=payload.learning_outcome_ids,
        introduction=payload.introduction,
        lesson_development=payload.lesson_development,
        teacher_activities=payload.teacher_activities,
        learner_activities=payload.learner_activities,
        learning_resources=payload.learning_resources,
        differentiated_instruction=payload.differentiated_instruction,
        assessment=payload.assessment,
        reflection=payload.reflection,
        follow_up_activities=payload.follow_up_activities,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_lesson_plan",
        target_type="lesson_plan",
        target_id=str(result["lesson_plan_id"]),
        metadata={"lesson_title": payload.lesson_title, "framework_type": payload.framework_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return LessonPlanResponse(**result)


@router.get("/lesson-plans", response_model=List[LessonPlanResponse])
async def list_lesson_plans(
    request: Request,
    scheme_week_id: Optional[int] = None,
    competency_id: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List lesson plans for the current user."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teaching_studio_service(db, user_open_id)
    plans = await service.get_lesson_plans(
        scheme_week_id=scheme_week_id,
        competency_id=competency_id,
    )

    return [LessonPlanResponse(**p) for p in plans]


# ===== Teaching Resources Endpoints =====

@router.post("/resources", response_model=TeachingResourceResponse, status_code=status.HTTP_201_CREATED)
async def generate_teaching_resource(
    payload: TeachingResourceCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate AI teaching resources (worksheets, slides, handouts, etc.)."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teaching_studio_service(db, user_open_id)
    result = await service.generate_teacher_resources(
        lesson_plan_id=payload.lesson_plan_id,
        framework_type=payload.framework_type,
        competency_id=payload.competency_id,
        resource_type=payload.resource_type,
        resource_title=payload.resource_title,
        resource_description=payload.resource_description,
        target_audience=payload.target_audience,
        difficulty_level=payload.difficulty_level,
        estimated_minutes=payload.estimated_minutes,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_teaching_resource",
        target_type="teaching_resource",
        target_id=str(result["resource_id"]),
        metadata={"resource_title": payload.resource_title, "framework_type": payload.framework_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return TeachingResourceResponse(**result)


@router.get("/resources", response_model=List[Dict[str, Any]])
async def list_teaching_resources(
    request: Request,
    lesson_plan_id: Optional[int] = None,
    competency_id: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List teaching resources for the current user."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teaching_studio_service(db, user_open_id)
    resources = await service.get_teaching_resources(
        lesson_plan_id=lesson_plan_id,
        competency_id=competency_id,
    )

    return resources


# ===== Authentic Assessment Endpoints =====

class AuthenticAssessmentCreateRequest(BaseModel):
    framework_type: str = Field(..., min_length=1, max_length=32)
    framework_version_id: Optional[int] = None
    competency_id: Optional[str] = Field(None, max_length=64)
    competency_code: Optional[str] = Field(None, max_length=64)
    assessment_title: str = Field(..., min_length=1, max_length=200)
    assessment_type: str = Field(..., min_length=1, max_length=32)
    assessment_description: str = Field(..., min_length=1)
    learning_outcome_ids: List[str] = Field(default=[], nullable=False)
    competency_ids: List[str] = Field(default=[], nullable=False)
    task_instructions: str = Field(..., min_length=1)
    resources_required: List[dict] = Field(default=[], nullable=False)
    duration_minutes: int = Field(default=60, ge=0)
    total_points: int = Field(default=0, ge=0)
    passing_score: int = Field(default=0, ge=0)
    is_group_work: bool = Field(default=False)
    max_group_size: Optional[int] = None


class AuthenticAssessmentResponse(BaseModel):
    assessment_id: int
    assessment_title: str
    assessment_type: str
    framework_type: str
    competency_id: Optional[str]
    total_points: int
    passing_score: int
    duration_minutes: int
    is_published: bool
    created_at: str


@router.post("/authentic-assessments", response_model=AuthenticAssessmentResponse, status_code=status.HTTP_201_CREATED)
async def create_authentic_assessment(
    payload: AuthenticAssessmentCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create an AI-generated authentic assessment."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teaching_studio_service(db, user_open_id)

    # For now, create a basic assessment - the full AI generation would be more complex
    from app.models.ai_assessment import AiAuthenticAssessment

    assessment = AiAuthenticAssessment(
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        competency_id=payload.competency_id,
        competency_code=payload.competency_code,
        assessment_title=payload.assessment_title,
        assessment_type=payload.assessment_type,
        assessment_description=payload.assessment_description,
        learning_outcome_ids=payload.learning_outcome_ids,
        competency_ids=payload.competency_ids,
        task_instructions=payload.task_instructions,
        resources_required=payload.resources_required,
        duration_minutes=payload.duration_minutes,
        total_points=payload.total_points,
        passing_score=payload.passing_score,
        is_group_work=payload.is_group_work,
        max_group_size=payload.max_group_size,
        is_published=False,
        created_by_open_id=user_open_id,
    )
    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_authentic_assessment",
        target_type="authentic_assessment",
        target_id=str(assessment.id),
        metadata={"assessment_title": payload.assessment_title, "framework_type": payload.framework_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return AuthenticAssessmentResponse(
        assessment_id=assessment.id,
        assessment_title=assessment.assessment_title,
        assessment_type=assessment.assessment_type,
        framework_type=assessment.framework_type,
        competency_id=assessment.competency_id,
        total_points=assessment.total_points,
        passing_score=assessment.passing_score,
        duration_minutes=assessment.duration_minutes,
        is_published=assessment.is_published,
        created_at=assessment.created_at.isoformat(),
    )


@router.get("/authentic-assessments", response_model=List[AuthenticAssessmentResponse])
async def list_authentic_assessments(
    request: Request,
    competency_id: Optional[str] = None,
    assessment_type: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List authentic assessments for the current user."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teaching_studio_service(db, user_open_id)
    assessments = await service.get_authentic_assessments(
        competency_id=competency_id,
        assessment_type=assessment_type,
    )

    return [
        AuthenticAssessmentResponse(
            assessment_id=a["assessment_id"],
            assessment_title=a["assessment_title"],
            assessment_type=a["assessment_type"],
            framework_type=payload.framework_type if hasattr(payload, 'framework_type') else 'unknown',
            competency_id=a["competency_id"],
            total_points=a["total_points"],
            passing_score=a["passing_score"],
            duration_minutes=a["duration_minutes"],
            is_published=a["is_published"],
            created_at=a["created_at"],
        )
        for a in assessments
    ]


# ===== Assessment Analysis Endpoints =====

@router.post("/analysis", response_model=AssessmentAnalysisResponse, status_code=status.HTTP_201_CREATED)
async def generate_assessment_analysis(
    payload: AssessmentAnalysisRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate AI-powered assessment analysis and insights."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teaching_studio_service(db, user_open_id)
    result = await service.generate_assessment_analysis(
        assessment_id=payload.assessment_id,
        user_open_id=payload.user_open_id or user_open_id,
        course_slug=payload.course_slug,
        competency_id=payload.competency_id,
        analysis_type=payload.analysis_type,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_assessment_analysis",
        target_type="assessment_analysis",
        target_id=str(result["analysis_id"]),
        metadata={"analysis_type": payload.analysis_type, "competency_id": payload.competency_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return AssessmentAnalysisResponse(**result)


# ===== Mastery Summary Endpoint =====

class MasterySummaryResponse(BaseModel):
    total_competencies: int
    mastered_count: int
    developing_count: int
    needs_attention_count: int
    average_score: float
    overall_mastery_level: str


@router.get("/mastery-summary", response_model=MasterySummaryResponse)
async def get_mastery_summary(
    request: Request,
    course_slug: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get mastery summary for the current user."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teaching_studio_service(db, user_open_id)
    paths = await service.get_learner_mastery_paths(course_slug=course_slug)

    total = len(paths)
    mastered = len([p for p in paths if p["current_mastery_level"] in ("proficient", "advanced")])
    developing = len([p for p in paths if p["current_mastery_level"] == "developing"])
    needs_attention = len([p for p in paths if p["needs_attention"]])
    avg_score = sum(p["current_score"] for p in paths) / total if total > 0 else 0

    overall_level = "proficient" if avg_score >= 75 else ("developing" if avg_score >= 60 else ("emerging" if avg_score >= 40 else "not_yet_understood"))

    return MasterySummaryResponse(
        total_competencies=total,
        mastered_count=mastered,
        developing_count=developing,
        needs_attention_count=needs_attention,
        average_score=round(avg_score, 1),
        overall_mastery_level=overall_level,
    )