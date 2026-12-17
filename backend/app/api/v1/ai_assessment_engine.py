"""AI Assessment Engine API Routes.

Endpoints for AI-powered assessment:
- Question bank management
- Question creation
- Assessment generation
- Assessment submission and grading
- Rubric management
- Adaptive learning path retrieval
"""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user_openid
from app.services.ai_assessment_engine import (
    AiAssessmentEngineService,
    get_ai_assessment_engine_service,
)
from app.services.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)

router = APIRouter(prefix="/ai-tutor/assessment-engine", tags=["ai-assessment-engine"])


# ===== Request/Response Schemas =====

class QuestionBankCreateRequest(BaseModel):
    framework_type: str = Field(..., min_length=1, max_length=32)
    competency_id: str = Field(..., min_length=1, max_length=64)
    competency_code: str = Field(..., min_length=1, max_length=64)
    bank_name: str = Field(..., min_length=1, max_length=200)
    framework_version_id: Optional[int] = None
    description: Optional[str] = None


class QuestionBankResponse(BaseModel):
    bank_id: int
    bank_name: str
    framework_type: str
    competency_id: str
    competency_code: str
    question_count: int
    is_active: bool
    created_at: str


class QuestionCreateRequest(BaseModel):
    bank_id: int
    question_code: str = Field(..., min_length=1, max_length=64)
    question_type: str = Field(..., min_length=1, max_length=32)
    question_text: str = Field(..., min_length=1)
    correct_answer: dict
    options: Optional[list] = None
    explanation: Optional[str] = None
    difficulty: str = Field(default="medium", max_length=16)
    bloom_level: Optional[str] = Field(None, max_length=32)
    points: int = Field(default=1, ge=1)
    learning_outcome_id: Optional[str] = Field(None, max_length=64)
    competency_id: Optional[str] = Field(None, max_length=64)
    tags: Optional[list] = None


class QuestionResponse(BaseModel):
    question_id: int
    question_code: str
    question_type: str
    question_text: str
    difficulty: str
    points: int


class AssessmentGenerateRequest(BaseModel):
    template_id: int
    competency_id: str = Field(..., min_length=1, max_length=64)
    course_slug: Optional[str] = Field(None, max_length=120)
    institution_id: Optional[int] = None


class AssessmentInstanceResponse(BaseModel):
    instance_id: int
    template_id: int
    instance_name: str
    assessment_type: str
    total_points: int
    passing_score: int
    time_limit_minutes: Optional[int]
    max_attempts: int
    status: str
    questions: List[Dict[str, Any]]
    instructions: Optional[str]
    created_at: str


class AnswerSubmitRequest(BaseModel):
    question_id: int
    answer: dict


class AssessmentSubmitRequest(BaseModel):
    instance_id: int
    answers: List[AnswerSubmitRequest]


class AssessmentResultResponse(BaseModel):
    instance_id: int
    status: str
    total_points: int
    points_possible: int
    percentage_score: int
    passed: bool
    passing_score: int
    feedback: Optional[str]
    question_results: List[Dict[str, Any]]


class RubricCreateRequest(BaseModel):
    framework_type: str = Field(..., min_length=1, max_length=32)
    competency_id: str = Field(..., min_length=1, max_length=64)
    rubric_name: str = Field(..., min_length=1, max_length=200)
    framework_version_id: Optional[int] = None
    rubric_description: Optional[str] = None
    total_points: int = Field(default=0, ge=0)
    passing_score: int = Field(default=0, ge=0)
    criteria: List[Dict[str, Any]]


class RubricResponse(BaseModel):
    rubric_id: int
    rubric_name: str
    competency_id: str
    criteria_count: int


# ===== Question Bank Endpoints =====

@router.post("/question-banks", response_model=QuestionBankResponse, status_code=status.HTTP_201_CREATED)
async def create_question_bank(
    payload: QuestionBankCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a new question bank."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_assessment_engine_service(db, user_open_id)
    result = await service.create_question_bank(
        framework_type=payload.framework_type,
        competency_id=payload.competency_id,
        competency_code=payload.competency_code,
        bank_name=payload.bank_name,
        framework_version_id=payload.framework_version_id,
        description=payload.description,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_question_bank",
        target_type="question_bank",
        target_id=str(result["bank_id"]),
        metadata={"bank_name": payload.bank_name, "competency_id": payload.competency_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return QuestionBankResponse(**result)


@router.get("/question-banks", response_model=List[QuestionBankResponse])
async def list_question_banks(
    request: Request,
    framework_type: Optional[str] = None,
    competency_id: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List question banks."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_assessment_engine_service(db, user_open_id)
    banks = await service.list_question_banks(
        framework_type=framework_type,
        competency_id=competency_id,
    )

    return [QuestionBankResponse(**b) for b in banks]


@router.post("/questions", response_model=QuestionResponse, status_code=status.HTTP_201_CREATED)
async def create_question(
    payload: QuestionCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a new question in a bank."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_assessment_engine_service(db, user_open_id)
    result = await service.create_question(
        bank_id=payload.bank_id,
        question_code=payload.question_code,
        question_type=payload.question_type,
        question_text=payload.question_text,
        correct_answer=payload.correct_answer,
        options=payload.options,
        explanation=payload.explanation,
        difficulty=payload.difficulty,
        bloom_level=payload.bloom_level,
        points=payload.points,
        learning_outcome_id=payload.learning_outcome_id,
        competency_id=payload.competency_id,
        tags=payload.tags,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_question",
        target_type="question",
        target_id=str(result["question_id"]),
        metadata={"question_code": payload.question_code, "bank_id": payload.bank_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return QuestionResponse(**result)


# ===== Assessment Generation Endpoints =====

@router.post("/generate", response_model=AssessmentInstanceResponse, status_code=status.HTTP_201_CREATED)
async def generate_assessment(
    payload: AssessmentGenerateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate an AI-powered assessment from a template."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_assessment_engine_service(db, user_open_id)
    result = await service.generate_assessment(
        template_id=payload.template_id,
        competency_id=payload.competency_id,
        institution_id=payload.institution_id,
        course_slug=payload.course_slug,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_assessment",
        target_type="assessment_instance",
        target_id=str(result["instance_id"]),
        metadata={"competency_id": payload.competency_id, "template_id": payload.template_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return AssessmentInstanceResponse(**result)


@router.post("/submit", response_model=AssessmentResultResponse, status_code=status.HTTP_200_OK)
async def submit_assessment(
    payload: AssessmentSubmitRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Submit answers for an assessment attempt."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_assessment_engine_service(db, user_open_id)
    result = await service.submit_assessment_attempt(
        instance_id=payload.instance_id,
        answers=[a.dict() for a in payload.answers],
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="submit_assessment",
        target_type="assessment_instance",
        target_id=str(payload.instance_id),
        metadata={"percentage_score": result["percentage_score"], "passed": result["passed"]},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return AssessmentResultResponse(**result)


# ===== Rubric Management Endpoints =====

@router.post("/rubrics", response_model=RubricResponse, status_code=status.HTTP_201_CREATED)
async def create_rubric(
    payload: RubricCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a rubric with criteria and performance levels."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_assessment_engine_service(db, user_open_id)
    result = await service.create_rubric(
        framework_type=payload.framework_type,
        competency_id=payload.competency_id,
        rubric_name=payload.rubric_name,
        framework_version_id=payload.framework_version_id,
        rubric_description=payload.rubric_description,
        total_points=payload.total_points,
        passing_score=payload.passing_score,
        criteria=payload.criteria,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_rubric",
        target_type="rubric",
        target_id=str(result["rubric_id"]),
        metadata={"rubric_name": payload.rubric_name, "competency_id": payload.competency_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return RubricResponse(**result)


# ===== Adaptive Learning Paths =====

class AdaptiveLearningPathResponse(BaseModel):
    user_open_id: str
    course_slug: Optional[str]
    competency_id: str
    competency_code: str
    current_mastery_level: str
    current_score: int
    target_mastery_level: str
    confidence_score: int
    attempts_count: int
    last_assessed_at: Optional[str]
    is_active: bool
    created_at: str
    updated_at: str


@router.get("/adaptive-learning-paths", response_model=List[AdaptiveLearningPathResponse])
async def list_adaptive_learning_paths(
    request: Request,
    competency_id: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List adaptive learning paths for the current user."""
    await check_rate_limit(request, db, user_open_id)

    from app.models.ai_assessment import AiAdaptiveLearningPath

    query = db.query(AiAdaptiveLearningPath).filter(
        AiAdaptiveLearningPath.user_open_id == user_open_id,
        AiAdaptiveLearningPath.is_active == True
    )
    if competency_id:
        query = query.filter(AiAdaptiveLearningPath.competency_id == competency_id)

    paths = query.all()

    return [
        AdaptiveLearningPathResponse(
            user_open_id=p.user_open_id,
            course_slug=p.course_slug,
            competency_id=p.competency_id,
            competency_code=p.competency_code,
            current_mastery_level=p.current_mastery_level,
            current_score=p.current_score,
            target_mastery_level=p.target_mastery_level,
            confidence_score=p.confidence_score,
            attempts_count=p.attempts_count,
            last_assessed_at=p.last_assessed_at.isoformat() if p.last_assessed_at else None,
            is_active=p.is_active,
            created_at=p.created_at.isoformat(),
            updated_at=p.updated_at.isoformat(),
        )
        for p in paths
    ]


# ===== Assessment Templates (Simple CRUD) =====

class AssessmentTemplateCreateRequest(BaseModel):
    framework_type: str = Field(..., min_length=1, max_length=32)
    template_name: str = Field(..., min_length=1, max_length=200)
    template_description: Optional[str] = None
    assessment_type: str = Field(..., min_length=1, max_length=32)
    question_types: List[str] = Field(default=[])
    question_count: int = Field(default=10, ge=1)
    total_points: int = Field(default=100, ge=0)
    time_limit_minutes: Optional[int] = None
    passing_score: int = Field(default=60, ge=0)
    difficulty_mix: dict = Field(default={})
    is_randomized: bool = Field(default=False)
    is_adaptive: bool = Field(default=False)
    allow_retakes: bool = Field(default=True)
    max_attempts: int = Field(default=3, ge=1)
    instructions: Optional[str] = None


class AssessmentTemplateResponse(BaseModel):
    template_id: int
    framework_type: str
    template_name: str
    template_description: Optional[str]
    assessment_type: str
    question_count: int
    total_points: int
    passing_score: int
    is_active: bool
    created_at: str


@router.post("/templates", response_model=AssessmentTemplateResponse, status_code=status.HTTP_201_CREATED)
async def create_assessment_template(
    payload: AssessmentTemplateCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create an assessment template."""
    await check_rate_limit(request, db, user_open_id)

    from app.models.ai_assessment import AiAssessmentTemplate

    template = AiAssessmentTemplate(
        framework_type=payload.framework_type,
        framework_version_id=None,
        template_name=payload.template_name,
        template_description=payload.template_description,
        assessment_type=payload.assessment_type,
        question_types=payload.question_types,
        question_count=payload.question_count,
        total_points=payload.total_points,
        time_limit_minutes=payload.time_limit_minutes,
        passing_score=payload.passing_score,
        difficulty_mix=payload.difficulty_mix,
        is_randomized=payload.is_randomized,
        is_adaptive=payload.is_adaptive,
        allow_retakes=payload.allow_retakes,
        max_attempts=payload.max_attempts,
        instructions=payload.instructions,
        created_by_open_id=user_open_id,
    )
    db.add(template)
    db.commit()
    db.refresh(template)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_assessment_template",
        target_type="assessment_template",
        target_id=str(template.id),
        metadata={"template_name": payload.template_name, "assessment_type": payload.assessment_type},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return AssessmentTemplateResponse(
        template_id=template.id,
        framework_type=template.framework_type,
        template_name=template.template_name,
        template_description=template.template_description,
        assessment_type=template.assessment_type,
        question_count=template.question_count,
        total_points=template.total_points,
        passing_score=template.passing_score,
        is_active=template.is_active,
        created_at=template.created_at.isoformat(),
    )


@router.get("/templates", response_model=List[AssessmentTemplateResponse])
async def list_assessment_templates(
    request: Request,
    framework_type: Optional[str] = None,
    assessment_type: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List assessment templates."""
    await check_rate_limit(request, db, user_open_id)

    from app.models.ai_assessment import AiAssessmentTemplate

    query = db.query(AiAssessmentTemplate).filter(AiAssessmentTemplate.is_active == True)
    if framework_type:
        query = query.filter(AiAssessmentTemplate.framework_type == framework_type)
    if assessment_type:
        query = query.filter(AiAssessmentTemplate.assessment_type == assessment_type)

    templates = query.all()

    return [
        AssessmentTemplateResponse(
            template_id=t.id,
            framework_type=t.framework_type,
            template_name=t.template_name,
            template_description=t.template_description,
            assessment_type=t.assessment_type,
            question_count=t.question_count,
            total_points=t.total_points,
            passing_score=t.passing_score,
            is_active=t.is_active,
            created_at=t.created_at.isoformat(),
        )
        for t in templates
    ]


@router.get("/instances/{instance_id}", response_model=AssessmentInstanceResponse)
async def get_assessment_instance(
    instance_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get an assessment instance by ID."""
    await check_rate_limit(request, db, user_open_id)

    from app.models.ai_assessment import AiAssessmentInstance, AiAssessmentAttempt

    instance = db.query(AiAssessmentInstance).filter(
        AiAssessmentInstance.id == instance_id,
        AiAssessmentInstance.user_open_id == user_open_id
    ).first()
    if not instance:
        raise HTTPException(status_code=404, detail="Assessment instance not found")

    attempts = db.query(AiAssessmentAttempt).filter(
        AiAssessmentAttempt.instance_id == instance_id
    ).all()

    return AssessmentInstanceResponse(
        instance_id=instance.id,
        template_id=instance.template_id,
        instance_name=instance.instance_name,
        assessment_type="assessment",
        total_points=instance.total_points,
        passing_score=instance.passing_score,
        time_limit_minutes=instance.time_limit_minutes,
        max_attempts=instance.max_attempts,
        status=instance.status,
        questions=[
            {
                "question_id": a.question_id,
                "question_code": a.question_code,
                "question_type": a.question_type,
                "question_text": "",  # Would need to join with questions table
                "options": [],
                "difficulty": "medium",
                "points": a.points_possible,
            }
            for a in attempts
        ],
        instructions=instance.instructions,
        created_at=instance.created_at.isoformat(),
    )