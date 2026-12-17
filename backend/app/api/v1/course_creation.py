"""AI Course Creation and Commercialization Studio API — AI Tutor Module 10 (Prompt 8).

Endpoints:
- Course creation wizard (project CRUD, workflow stage advancement)
- AI course generation (structure, modules, lessons, content)
- Learning material generation (guides, slides, workbooks, etc.)
- Curriculum alignment (CBE, CBET, University, Professional)
- Course quality assurance (editable quality reports)
- Human review and approval workflow
- Commercialization (pricing, coupons, sales page, SEO, marketing)
- Publishing through existing LMS catalogue
- Course analytics
- Version control (never silently change published content)

All AI-generated content remains advisory - creators retain control and approval.
"""

from typing import Any, Dict, List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiGeneratedContent
from app.services.ai_course_creation import AiCourseCreationService, get_ai_course_creation_service
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/courses", tags=["ai-tutor-course-creation"])


# ===== Course Creation Project Schemas =====

class CourseProjectCreateRequest(BaseModel):
    course_title: str = Field(..., min_length=1, max_length=200)
    subtitle: Optional[str] = Field(None, max_length=300)
    description: Optional[str] = None
    subject: str = Field(..., min_length=1, max_length=120)
    target_audience: str = Field(..., min_length=1, max_length=200)
    education_level: str = Field(..., min_length=1, max_length=64)
    country: Optional[str] = Field(None, max_length=64)
    curriculum_framework: Optional[str] = Field(None, max_length=32)
    framework_version_id: Optional[int] = None
    learning_objectives: List[str] = Field(default=[], nullable=False)
    expected_outcomes: List[str] = Field(default=[], nullable=False)
    duration_weeks: int = Field(default=8, ge=1, le=52)
    num_modules: int = Field(default=1, ge=1, le=100)
    lessons_per_module: int = Field(default=1, ge=1, le=100)
    delivery_format: str = Field(default="online", max_length=32)
    assessment_requirements: List[str] = Field(default=[], nullable=False)
    certificate_requirements: List[str] = Field(default=[], nullable=False)
    prerequisites: List[str] = Field(default=[], nullable=False)
    institution_id: Optional[int] = None


class CourseProjectUpdateRequest(BaseModel):
    course_title: Optional[str] = Field(None, min_length=1, max_length=200)
    subtitle: Optional[str] = Field(None, max_length=300)
    description: Optional[str] = None
    subject: Optional[str] = Field(None, min_length=1, max_length=120)
    target_audience: Optional[str] = Field(None, min_length=1, max_length=200)
    education_level: Optional[str] = Field(None, min_length=1, max_length=64)
    country: Optional[str] = Field(None, max_length=64)
    curriculum_framework: Optional[str] = Field(None, max_length=32)
    framework_version_id: Optional[int] = None
    learning_objectives: Optional[List[str]] = None
    expected_outcomes: Optional[List[str]] = None
    duration_weeks: Optional[int] = Field(None, ge=1, le=52)
    num_modules: Optional[int] = Field(None, ge=1, le=100)
    lessons_per_module: Optional[int] = Field(None, ge=1, le=100)
    delivery_format: Optional[str] = Field(None, max_length=32)
    assessment_requirements: Optional[List[str]] = None
    certificate_requirements: Optional[List[str]] = None
    prerequisites: Optional[List[str]] = None


class CourseProjectResponse(BaseModel):
    project_id: int
    course_title: str
    subject: str
    target_audience: str
    education_level: str
    duration_weeks: int
    num_modules: int
    lessons_per_module: int
    delivery_format: str
    curriculum_framework: Optional[str]
    workflow_stage: str
    status: str
    is_commercial: bool
    course_slug: Optional[str]
    created_at: str
    updated_at: str


class WorkflowStageRequest(BaseModel):
    next_stage: str = Field(..., min_length=1, max_length=32)


# ===== Course Generation Schemas =====

class CourseStructureRequest(BaseModel):
    project_id: int


class LessonContentRequest(BaseModel):
    project_id: int
    lesson_id: int


# ===== Learning Material Schemas =====

class LearningMaterialRequest(BaseModel):
    project_id: int
    material_type: str = Field(..., min_length=1, max_length=32)
    title: str = Field(..., min_length=1, max_length=200)
    module_id: Optional[int] = None
    lesson_id: Optional[int] = None
    content: Optional[Dict[str, Any]] = None
    target_audience: str = Field(default="learner", max_length=32)


# ===== Quality Review Schemas =====

class QualityReviewRequest(BaseModel):
    project_id: int
    reviewer_open_id: Optional[str] = None
    review_type: str = Field(default="ai", max_length=32)


# ===== Commercial Settings Schemas =====

class CommercialSettingsRequest(BaseModel):
    project_id: int
    price: int = Field(default=0, ge=0)
    currency: str = Field(default="KES", min_length=3, max_length=3)
    promotional_price: Optional[int] = Field(None, ge=0)
    coupon_code: Optional[str] = Field(None, max_length=50)
    coupon_discount_percent: Optional[int] = Field(None, ge=0, le=100)
    coupon_valid_until: Optional[str] = None
    free_preview: bool = Field(default=False)
    free_preview_lessons: int = Field(default=0, ge=0)
    access_duration_days: Optional[int] = Field(None, ge=1)
    subscription_eligible: bool = Field(default=False)
    certificate_eligible: bool = Field(default=False)
    visibility: str = Field(default="public", max_length=32)
    sales_page_content: Optional[Dict[str, Any]] = None
    marketing_copy: Optional[Dict[str, Any]] = None
    seo_metadata: Optional[Dict[str, Any]] = None
    faq_content: Optional[List[Dict[str, Any]]] = None
    email_campaign_drafts: Optional[List[Dict[str, Any]]] = None
    preview_lesson_ids: Optional[List[int]] = None


# ===== Sales Page Schemas =====

class SalesPageRequest(BaseModel):
    project_id: int


# ===== Publishing Schemas =====

class PublishRequest(BaseModel):
    project_id: int
    approved_by_open_id: Optional[str] = None
    publish_notes: Optional[str] = None


# ===== Version Control Schemas =====

class NewVersionRequest(BaseModel):
    project_id: int
    version: str = Field(..., min_length=1, max_length=32)
    change_summary: str


# ===== Analytics Schemas =====

class AnalyticsRecordRequest(BaseModel):
    project_id: int
    course_slug: str = Field(..., min_length=1, max_length=120)
    course_views: int = Field(default=0, ge=0)
    enrolments: int = Field(default=0, ge=0)
    paid_enrolments: int = Field(default=0, ge=0)
    gross_revenue: int = Field(default=0, ge=0)
    discounts: int = Field(default=0, ge=0)
    refunds: int = Field(default=0, ge=0)
    fees: int = Field(default=0, ge=0)
    net_revenue: int = Field(default=0, ge=0)
    completion_rate: int = Field(default=0, ge=0, le=100)
    learner_feedback: List[Dict[str, Any]] = Field(default=[], nullable=False)


# ===== Course Creation Project Endpoints =====

@router.post("/projects", response_model=CourseProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_course_project(
    payload: CourseProjectCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a new course creation project (wizard step 1: brief)."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.create_project(
        course_title=payload.course_title,
        subtitle=payload.subtitle,
        description=payload.description,
        subject=payload.subject,
        target_audience=payload.target_audience,
        education_level=payload.education_level,
        country=payload.country,
        curriculum_framework=payload.curriculum_framework,
        framework_version_id=payload.framework_version_id,
        learning_objectives=payload.learning_objectives,
        expected_outcomes=payload.expected_outcomes,
        duration_weeks=payload.duration_weeks,
        num_modules=payload.num_modules,
        lessons_per_module=payload.lessons_per_module,
        delivery_format=payload.delivery_format,
        assessment_requirements=payload.assessment_requirements,
        certificate_requirements=payload.certificate_requirements,
        prerequisites=payload.prerequisites,
        institution_id=payload.institution_id,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_course_project",
        target_type="course_project",
        target_id=str(result["project_id"]),
        metadata={"course_title": payload.course_title, "subject": payload.subject},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/projects", response_model=List[CourseProjectResponse])
async def list_course_projects(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List all course creation projects for the current user."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    projects = await service.list_projects()
    return projects


@router.get("/projects/{project_id}", response_model=Dict[str, Any])
async def get_course_project(
    project_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get a course creation project by ID."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.get_project(project_id)
    if not result:
        raise HTTPException(status_code=404, detail="Project not found")
    return result


@router.put("/projects/{project_id}", response_model=Dict[str, Any])
async def update_course_project_brief(
    project_id: int,
    payload: CourseProjectUpdateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Update project brief fields."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    result = await service.update_project_brief(project_id=project_id, **update_data)
    return result


@router.post("/projects/{project_id}/workflow-stage", response_model=Dict[str, Any])
async def advance_workflow_stage(
    project_id: int,
    payload: WorkflowStageRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Advance the project to the next workflow stage."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.advance_workflow_stage(project_id=project_id, next_stage=payload.next_stage)
    return result


# ===== Course Generation Endpoints =====

@router.post("/generate-structure", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def generate_course_structure(
    payload: CourseStructureRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate AI course structure (modules, lessons, content outline)."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.generate_course_structure(project_id=payload.project_id)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_course_structure",
        target_type="course_project",
        target_id=str(payload.project_id),
        metadata={"course_title": result.get("course_title", "")},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.post("/generate-lesson-content", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def generate_lesson_content(
    payload: LessonContentRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate detailed lesson content (examples, case studies, activities, quizzes, etc.)."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.generate_lesson_content(
        project_id=payload.project_id, lesson_id=payload.lesson_id
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_lesson_content",
        target_type="lesson_content",
        target_id=str(payload.lesson_id),
        metadata={"lesson_id": payload.lesson_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/projects/{project_id}/modules", response_model=List[Dict[str, Any]])
async def get_course_modules(
    project_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get modules for a course creation project."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    return await service.get_modules(project_id=project_id)


@router.get("/modules/{module_id}/lessons", response_model=List[Dict[str, Any]])
async def get_module_lessons(
    module_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get lessons for a module."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    return await service.get_lessons(module_id=module_id)


@router.get("/lessons/{lesson_id}/content", response_model=Dict[str, Any])
async def get_lesson_content(
    lesson_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get detailed content for a lesson."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.get_lesson_content(lesson_id=lesson_id)
    if not result:
        raise HTTPException(status_code=404, detail="Lesson content not found")
    return result


# ===== Learning Material Endpoints =====

@router.post("/learning-materials", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def generate_learning_material(
    payload: LearningMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate learning material (learner guide, instructor guide, slides, workbook, etc.)."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.generate_learning_material(
        project_id=payload.project_id,
        material_type=payload.material_type,
        title=payload.title,
        module_id=payload.module_id,
        lesson_id=payload.lesson_id,
        content=payload.content,
        target_audience=payload.target_audience,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_learning_material",
        target_type="learning_material",
        target_id=str(result.get("material_id", "")),
        metadata={"material_type": payload.material_type, "title": payload.title},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/projects/{project_id}/learning-materials", response_model=List[Dict[str, Any]])
async def list_learning_materials(
    project_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List learning materials for a project."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    return await service.list_learning_materials(project_id=project_id)


# ===== Quality Review Endpoints =====

@router.post("/quality-reviews", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def generate_quality_review(
    payload: QualityReviewRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate AI-powered course quality review report."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.generate_quality_review(
        project_id=payload.project_id,
        reviewer_open_id=payload.reviewer_open_id,
        review_type=payload.review_type,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_quality_review",
        target_type="course_project",
        target_id=str(payload.project_id),
        metadata={"review_type": payload.review_type, "overall_score": result.get("overall_score", 0)},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/projects/{project_id}/quality-reviews", response_model=List[Dict[str, Any]])
async def list_quality_reviews(
    project_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List quality reviews for a project."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    return await service.get_quality_reviews(project_id=project_id)


# ===== Commercial Settings Endpoints =====

@router.post("/commercial-settings", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def set_commercial_settings(
    payload: CommercialSettingsRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Set commercial settings for a course project."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.set_commercial_settings(
        project_id=payload.project_id,
        price=payload.price,
        currency=payload.currency,
        promotional_price=payload.promotional_price,
        coupon_code=payload.coupon_code,
        coupon_discount_percent=payload.coupon_discount_percent,
        coupon_valid_until=payload.coupon_valid_until,
        free_preview=payload.free_preview,
        free_preview_lessons=payload.free_preview_lessons,
        access_duration_days=payload.access_duration_days,
        subscription_eligible=payload.subscription_eligible,
        certificate_eligible=payload.certificate_eligible,
        visibility=payload.visibility,
        sales_page_content=payload.sales_page_content,
        marketing_copy=payload.marketing_copy,
        seo_metadata=payload.seo_metadata,
        faq_content=payload.faq_content,
        email_campaign_drafts=payload.email_campaign_drafts,
        preview_lesson_ids=payload.preview_lesson_ids,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="set_commercial_settings",
        target_type="course_project",
        target_id=str(payload.project_id),
        metadata={"price": payload.price, "currency": payload.currency, "visibility": payload.visibility},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/projects/{project_id}/commercial-settings", response_model=Dict[str, Any])
async def get_commercial_settings(
    project_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get commercial settings for a project."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.get_commercial_settings(project_id=project_id)
    if not result:
        raise HTTPException(status_code=404, detail="Commercial settings not found")
    return result


# ===== Sales Page Endpoints =====

@router.post("/sales-page", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def generate_sales_page(
    payload: SalesPageRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate AI-powered sales page content."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.generate_sales_page(project_id=payload.project_id)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_sales_page",
        target_type="course_project",
        target_id=str(payload.project_id),
        metadata={"course_title": result.get("course_title", "")},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


# ===== Publishing Endpoints =====

@router.post("/publish", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def publish_course(
    payload: PublishRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Publish a course through the existing LMS catalogue."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    try:
        result = await service.publish_course(
            project_id=payload.project_id,
            approved_by_open_id=payload.approved_by_open_id,
            publish_notes=payload.publish_notes,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="publish_course",
        target_type="course_project",
        target_id=str(payload.project_id),
        metadata={"course_slug": result.get("course_slug", ""), "version": result.get("version", "")},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


# ===== Version Control Endpoints =====

@router.post("/versions", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_new_version(
    payload: NewVersionRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a new course version without affecting the published version."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    try:
        result = await service.create_new_version(
            project_id=payload.project_id,
            version=payload.version,
            change_summary=payload.change_summary,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_course_version",
        target_type="course_version",
        target_id=str(result.get("version_id", "")),
        metadata={"version": payload.version, "change_summary": payload.change_summary},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/projects/{project_id}/publishing-history", response_model=List[Dict[str, Any]])
async def get_publishing_history(
    project_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get publishing history and versions for a project."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    return await service.get_publishing_history(project_id=project_id)


# ===== Analytics Endpoints =====

@router.post("/analytics", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def record_analytics(
    payload: AnalyticsRecordRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Record course analytics data."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    result = await service.record_analytics(
        project_id=payload.project_id,
        course_slug=payload.course_slug,
        course_views=payload.course_views,
        enrolments=payload.enrolments,
        paid_enrolments=payload.paid_enrolments,
        gross_revenue=payload.gross_revenue,
        discounts=payload.discounts,
        refunds=payload.refunds,
        fees=payload.fees,
        net_revenue=payload.net_revenue,
        completion_rate=payload.completion_rate,
        learner_feedback=payload.learner_feedback,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="record_course_analytics",
        target_type="course_analytics",
        target_id=str(result.get("analytics_id", "")),
        metadata={"course_slug": payload.course_slug},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/projects/{project_id}/analytics", response_model=List[Dict[str, Any]])
async def get_analytics(
    project_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get analytics for a project."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_course_creation_service(db, user_open_id)
    return await service.get_analytics(project_id=project_id)


# ===== Legacy endpoints (kept for backward compatibility) =====

class CourseOutlineRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=2000)
    target_audience: str = Field(..., min_length=1, max_length=200)
    duration_weeks: int = Field(default=8, ge=1, le=52)
    price_kes: int = Field(default=4999, ge=0)


class CourseOutlineResponse(BaseModel):
    id: int
    title: str
    outline: dict
    model_used: str
    status: str
    created_at: str


@router.post("/generate-outline", response_model=CourseOutlineResponse, status_code=status.HTTP_201_CREATED)
async def generate_course_outline(
    payload: CourseOutlineRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate a course outline (legacy endpoint for backward compatibility)."""
    await check_rate_limit(request, db, user_open_id)

    from app.services.openai_client import get_openai_client
    from app.config import get_settings
    settings = get_settings()

    try:
        client = get_openai_client()
        response = await client.chat.completions.create(
            model=settings.chat_model,
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert course designer. Generate a detailed course outline as JSON.",
                },
                {
                    "role": "user",
                    "content": f"""Create a course outline for: {payload.title}
Description: {payload.description}
Target Audience: {payload.target_audience}
Duration: {payload.duration_weeks} weeks
Price: KES {payload.price_kes}

Return JSON with: title, description, modules (array of {{title, description, weeks, lessons}}), learning_outcomes, prerequisites, pricing_suggestion""",
                },
            ],
            temperature=0.7,
            max_tokens=2000,
        )
        import json
        try:
            outline = json.loads(response.choices[0].message.content or "{}")
        except json.JSONDecodeError:
            outline = {"title": payload.title, "modules": []}
    except Exception:
        outline = {
            "title": payload.title,
            "description": payload.description,
            "modules": [],
        }

    record = AiGeneratedContent(
        content_type="course_outline",
        source_context={
            "title": payload.title,
            "target_audience": payload.target_audience,
            "duration_weeks": payload.duration_weeks,
        },
        generated_content=outline,
        model_used=settings.chat_model,
        created_by_open_id=user_open_id,
        status="draft",
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate",
        target_type="course_outline",
        target_id=str(record.id),
        metadata={"title": payload.title},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return record


@router.post("/generate-content", status_code=status.HTTP_200_OK)
async def generate_course_content(
    request: Request,
    course_id: int,
    module_title: str,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate course content (legacy placeholder endpoint)."""
    await check_rate_limit(request, db, user_open_id)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate",
        target_type="course_content",
        target_id=str(course_id),
        metadata={"module_title": module_title},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return {
        "course_id": course_id,
        "module_title": module_title,
        "status": "generated",
        "message": "Content generation placeholder — integrate with OpenAI for full content",
    }


@router.post("/pricing", status_code=status.HTTP_200_OK)
async def suggest_pricing(
    request: Request,
    course_title: str,
    target_audience: str,
    duration_weeks: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Suggest pricing for a course (legacy placeholder endpoint)."""
    await check_rate_limit(request, db, user_open_id)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate",
        target_type="pricing",
        target_id=course_title,
        metadata={"target_audience": target_audience, "duration_weeks": duration_weeks},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return {
        "course_title": course_title,
        "suggested_price_kes": 4999,
        "currency": "KES",
        "reasoning": "Placeholder pricing — integrate market data for real suggestions",
    }
