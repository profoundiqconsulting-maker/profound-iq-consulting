"""Teacher Workspace API — AI Tutor Module 12."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiTeacherResource
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/teacher", tags=["ai-tutor-teacher-workspace"])


class TeacherResourceCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    resource_type: str = Field(..., min_length=1, max_length=32)
    content: dict
    file_url: Optional[str] = Field(None, max_length=512)
    is_shared: bool = False


class TeacherResourceResponse(BaseModel):
    id: int
    teacher_open_id: str
    title: str
    resource_type: str
    content: dict
    file_url: Optional[str]
    is_shared: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


@router.get("/dashboard", status_code=status.HTTP_200_OK)
async def get_teacher_dashboard(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    resource_count = (
        db.query(AiTeacherResource)
        .filter(AiTeacherResource.teacher_open_id == user_open_id)
        .count()
    )

    return {
        "teacher_open_id": user_open_id,
        "resource_count": resource_count,
        "recent_resources": [],
        "message": "Teacher dashboard data",
    }


@router.get("/resources", response_model=List[TeacherResourceResponse])
async def list_teacher_resources(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    resources = (
        db.query(AiTeacherResource)
        .filter(AiTeacherResource.teacher_open_id == user_open_id)
        .order_by(AiTeacherResource.created_at.desc())
        .all()
    )
    return resources


@router.post("/resources", response_model=TeacherResourceResponse, status_code=status.HTTP_201_CREATED)
async def create_teacher_resource(
    payload: TeacherResourceCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    resource = AiTeacherResource(
        teacher_open_id=user_open_id,
        title=payload.title,
        resource_type=payload.resource_type,
        content=payload.content,
        file_url=payload.file_url,
        is_shared=payload.is_shared,
    )
    db.add(resource)
    db.commit()
    db.refresh(resource)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create",
        target_type="teacher_resource",
        target_id=str(resource.id),
        metadata={"resource_type": payload.resource_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return resource


@router.put("/resources/{resource_id}", response_model=TeacherResourceResponse)
async def update_teacher_resource(
    resource_id: int,
    payload: TeacherResourceCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    resource = (
        db.query(AiTeacherResource)
        .filter(
            AiTeacherResource.id == resource_id,
            AiTeacherResource.teacher_open_id == user_open_id,
        )
        .first()
    )
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    resource.title = payload.title
    resource.resource_type = payload.resource_type
    resource.content = payload.content
    resource.file_url = payload.file_url
    resource.is_shared = payload.is_shared
    db.commit()
    db.refresh(resource)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="update",
        target_type="teacher_resource",
        target_id=str(resource_id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return resource


@router.delete("/resources/{resource_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_teacher_resource(
    resource_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    resource = (
        db.query(AiTeacherResource)
        .filter(
            AiTeacherResource.id == resource_id,
            AiTeacherResource.teacher_open_id == user_open_id,
        )
        .first()
    )
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    db.delete(resource)
    db.commit()

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="delete",
        target_type="teacher_resource",
        target_id=str(resource_id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )


# ===== Prompt 10: Teacher Workspace Extension =====

from app.models import (
    AiAssignment,
    AiAssignmentSubmission,
    AiClass,
    AiClassEnrolment,
    AiInstitution,
    AiInstitutionUser,
    AiLearningSchedule,
    AiLearnerPerformance,
    AiProgramme,
    AiSchool,
    AiSubject,
    AiTeacherAssignment,
    AiTeacherClass,
)
from app.models.ai_assessment import AiAssessmentRubric, AiRemediationRecommendation, AiTeachingSchemeOfWork
from app.services.ai_teacher_workspace import (
    AiTeacherWorkspaceService,
    get_ai_teacher_workspace_service,
)


class ClassCreateRequest(BaseModel):
    institution_id: int
    class_code: str = Field(..., min_length=1, max_length=32)
    class_name: str = Field(..., min_length=1, max_length=200)
    education_level: str = Field(..., min_length=1, max_length=32)
    academic_year: str = Field(..., min_length=1, max_length=16)
    term_or_semester: str = Field(..., min_length=1, max_length=32)
    campus_id: Optional[int] = None
    department_id: Optional[int] = None
    programme_id: Optional[int] = None
    class_teacher_open_id: Optional[str] = None
    max_learners: int = Field(default=50, ge=1)


class ClassEnrolmentRequest(BaseModel):
    class_id: int
    user_open_id: str = Field(..., min_length=1, max_length=64)
    cohort_id: Optional[int] = None


class TeacherAssignmentRequest(BaseModel):
    institution_id: int
    teacher_open_id: str = Field(..., min_length=1, max_length=64)
    class_id: Optional[int] = None
    subject_id: Optional[int] = None
    assignment_type: str = Field(default="subject_teacher", max_length=32)
    academic_year: str = Field(..., min_length=1, max_length=16)
    term_or_semester: str = Field(..., min_length=1, max_length=32)


class SubjectCreateRequest(BaseModel):
    institution_id: int
    subject_code: str = Field(..., min_length=1, max_length=32)
    subject_name: str = Field(..., min_length=1, max_length=200)
    subject_category: Optional[str] = Field(None, max_length=32)
    education_level: Optional[str] = Field(None, max_length=32)
    is_compulsory: bool = Field(default=False)


class AssignmentCreateRequest(BaseModel):
    institution_id: int
    class_id: int
    title: str = Field(..., min_length=1, max_length=200)
    assignment_type: str = Field(..., min_length=1, max_length=32)
    teacher_open_id: Optional[str] = Field(None, max_length=64)
    subject_id: Optional[int] = None
    description: Optional[str] = None
    total_points: int = Field(default=0, ge=0)
    passing_score: int = Field(default=0, ge=0)
    due_date: Optional[str] = None
    instructions: Optional[str] = None
    rubric_id: Optional[int] = None


class GradeSubmissionRequest(BaseModel):
    submission_id: int
    score: int = Field(..., ge=0)
    feedback: Optional[str] = None
    graded_by_open_id: Optional[str] = Field(None, max_length=64)


class InstitutionUserRequest(BaseModel):
    institution_id: int
    user_open_id: str = Field(..., min_length=1, max_length=64)
    role: str = Field(..., min_length=1, max_length=32)
    campus_id: Optional[int] = None
    department_id: Optional[int] = None
    is_primary: bool = Field(default=False)


@router.get("/dashboard", response_model=Dict[str, Any])
async def get_teacher_dashboard_extended(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get teacher dashboard data."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.get_teacher_dashboard()

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="view_teacher_dashboard",
        target_type="teacher_dashboard",
        target_id=user_open_id,
        metadata={"class_count": result.get("class_count", 0)},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.post("/classes", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_class(
    payload: ClassCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a class."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.create_class(
        institution_id=payload.institution_id,
        class_code=payload.class_code,
        class_name=payload.class_name,
        education_level=payload.education_level,
        academic_year=payload.academic_year,
        term_or_semester=payload.term_or_semester,
        campus_id=payload.campus_id,
        department_id=payload.department_id,
        programme_id=payload.programme_id,
        class_teacher_open_id=payload.class_teacher_open_id,
        max_learners=payload.max_learners,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_class",
        target_type="class",
        target_id=str(result.get("class_id", "")),
        metadata={"class_name": payload.class_name, "institution_id": payload.institution_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/classes", response_model=List[Dict[str, Any]])
async def list_classes(
    request: Request,
    institution_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List classes for an institution."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.list_classes(institution_id=institution_id)


@router.post("/classes/{class_id}/enrol", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def enrol_learner(
    class_id: int,
    payload: ClassEnrolmentRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Enrol a learner in a class."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.enrol_learner(
        class_id=class_id,
        user_open_id=payload.user_open_id,
        cohort_id=payload.cohort_id,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="enrol_learner",
        target_type="class_enrolment",
        target_id=str(result.get("enrolment_id", "")),
        metadata={"class_id": class_id, "user_open_id": payload.user_open_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/classes/{class_id}/learners", response_model=List[Dict[str, Any]])
async def list_class_learners(
    class_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List learners in a class."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.list_class_learners(class_id=class_id)


@router.post("/teacher-assignments", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def assign_teacher(
    payload: TeacherAssignmentRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Assign a teacher to a class/subject."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.assign_teacher(
        institution_id=payload.institution_id,
        teacher_open_id=payload.teacher_open_id,
        class_id=payload.class_id,
        subject_id=payload.subject_id,
        assignment_type=payload.assignment_type,
        academic_year=payload.academic_year,
        term_or_semester=payload.term_or_semester,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="assign_teacher",
        target_type="teacher_assignment",
        target_id=str(result.get("assignment_id", "")),
        metadata={"teacher_open_id": payload.teacher_open_id, "assignment_type": payload.assignment_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/teacher-assignments", response_model=List[Dict[str, Any]])
async def list_teacher_assignments(
    request: Request,
    institution_id: int,
    teacher_open_id: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List teacher assignments."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.list_teacher_assignments(
        institution_id=institution_id,
        teacher_open_id=teacher_open_id,
    )


@router.post("/subjects", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_subject(
    payload: SubjectCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a subject."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.create_subject(
        institution_id=payload.institution_id,
        subject_code=payload.subject_code,
        subject_name=payload.subject_name,
        subject_category=payload.subject_category,
        education_level=payload.education_level,
        is_compulsory=payload.is_compulsory,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_subject",
        target_type="subject",
        target_id=str(result.get("subject_id", "")),
        metadata={"subject_name": payload.subject_name, "institution_id": payload.institution_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/subjects", response_model=List[Dict[str, Any]])
async def list_subjects(
    request: Request,
    institution_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List subjects for an institution."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.list_subjects(institution_id=institution_id)


@router.post("/assignments", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_assignment(
    payload: AssignmentCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create an assignment."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.create_assignment(
        institution_id=payload.institution_id,
        class_id=payload.class_id,
        title=payload.title,
        assignment_type=payload.assignment_type,
        teacher_open_id=payload.teacher_open_id,
        subject_id=payload.subject_id,
        description=payload.description,
        total_points=payload.total_points,
        passing_score=payload.passing_score,
        due_date=payload.due_date,
        instructions=payload.instructions,
        rubric_id=payload.rubric_id,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_assignment",
        target_type="assignment",
        target_id=str(result.get("assignment_id", "")),
        metadata={"title": payload.title, "class_id": payload.class_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/assignments", response_model=List[Dict[str, Any]])
async def list_assignments(
    request: Request,
    class_id: Optional[int] = None,
    teacher_open_id: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List assignments."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.list_assignments(
        class_id=class_id,
        teacher_open_id=teacher_open_id,
    )


@router.get("/assignments/{assignment_id}/submissions", response_model=List[Dict[str, Any]])
async def get_assignment_submissions(
    assignment_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get submissions for an assignment."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.get_assignment_submissions(assignment_id=assignment_id)


@router.post("/submissions/{submission_id}/grade", response_model=Dict[str, Any])
async def grade_submission(
    submission_id: int,
    payload: GradeSubmissionRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Grade an assignment submission."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.grade_submission(
        submission_id=submission_id,
        score=payload.score,
        feedback=payload.feedback,
        graded_by_open_id=payload.graded_by_open_id,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="grade_submission",
        target_type="assignment_submission",
        target_id=str(submission_id),
        metadata={"score": payload.score},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/learner-progress", response_model=List[Dict[str, Any]])
async def get_learner_progress(
    request: Request,
    class_id: Optional[int] = None,
    user_open_id: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get learner progress data."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.get_learner_progress(
        class_id=class_id,
        user_open_id=user_open_id,
    )


@router.get("/rubrics", response_model=List[Dict[str, Any]])
async def list_rubrics(
    request: Request,
    institution_id: Optional[int] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List assessment rubrics."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.list_rubrics(institution_id=institution_id)


@router.get("/remediation-recommendations", response_model=List[Dict[str, Any]])
async def get_remediation_recommendations(
    request: Request,
    competency_id: str,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get remediation recommendations for a competency."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.get_remediation_recommendations(competency_id=competency_id)


@router.post("/institution-users", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def add_institution_user(
    payload: InstitutionUserRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Add a user to an institution."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.add_institution_user(
        institution_id=payload.institution_id,
        user_open_id=payload.user_open_id,
        role=payload.role,
        campus_id=payload.campus_id,
        department_id=payload.department_id,
        is_primary=payload.is_primary,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="add_institution_user",
        target_type="institution_user",
        target_id=str(result.get("institution_user_id", "")),
        metadata={"user_open_id": payload.user_open_id, "role": payload.role},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/institution-users", response_model=List[Dict[str, Any]])
async def list_institution_users(
    request: Request,
    institution_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List users in an institution."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.list_institution_users(institution_id=institution_id)


@router.get("/scheme-of-work", response_model=List[Dict[str, Any]])
async def get_teacher_scheme_of_work(
    request: Request,
    class_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get scheme of work for a class."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.get_teacher_scheme_of_work(class_id=class_id)

