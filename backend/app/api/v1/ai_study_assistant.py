"""AI Study Assistant API Routes.

Endpoints for generating curriculum-aware study materials:
- Study notes, summaries, key concepts, definitions
- Flashcards, revision questions, concept comparisons
- Revision schedules, topic explanations, practice activities
"""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user_openid
from app.services.ai_study_assistant import (
    AiStudyAssistantService,
    get_ai_study_assistant_service,
    STUDY_MATERIAL_TYPES,
)
from app.services.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)

router = APIRouter(prefix="/ai-tutor/study-assistant", tags=["ai-study-assistant"])


# ===== Request/Response Schemas =====

class StudyMaterialRequest(BaseModel):
    material_type: str = Field(..., min_length=1, max_length=64)
    topic: str = Field(..., min_length=1, max_length=500)
    course_slug: str = Field(..., min_length=1, max_length=120)
    lesson_id: Optional[str] = Field(None, max_length=180)
    framework_type: Optional[str] = Field(None, max_length=32)
    framework_version_id: Optional[int] = None
    education_level_id: Optional[int] = None
    learning_area_id: Optional[int] = None
    strand_id: Optional[int] = None
    sub_strand_id: Optional[int] = None
    institution_id: Optional[int] = None
    custom_instructions: Optional[str] = Field(None, max_length=1000)


class StudyMaterialResponse(BaseModel):
    material_type: str
    material_label: str
    topic: str
    content: str
    model: str
    sources: List[Dict[str, Any]]
    validation: Dict[str, Any]
    course_slug: str
    lesson_id: Optional[str]
    framework_type: Optional[str]
    created_at: str


class StudyMaterialTypeInfo(BaseModel):
    key: str
    label: str
    description: str


# ===== Study Material Generation Endpoints =====

@router.post("/generate", response_model=StudyMaterialResponse)
async def generate_study_material(
    payload: StudyMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate study material of the specified type."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_study_assistant_service(db, user_open_id)

    result = await service.generate_study_material(
        material_type=payload.material_type,
        topic=payload.topic,
        course_slug=payload.course_slug,
        lesson_id=payload.lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        institution_id=payload.institution_id,
        custom_instructions=payload.custom_instructions,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate_study_material",
        target_type="study_material",
        target_id=f"{payload.material_type}:{payload.topic}",
        metadata={"material_type": payload.material_type, "topic": payload.topic},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return StudyMaterialResponse(**result)


@router.post("/study-notes", response_model=StudyMaterialResponse)
async def generate_study_notes(
    payload: StudyMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate comprehensive study notes."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_study_assistant_service(db, user_open_id)

    result = await service.generate_study_notes(
        topic=payload.topic,
        course_slug=payload.course_slug,
        lesson_id=payload.lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        institution_id=payload.institution_id,
        custom_instructions=payload.custom_instructions,
    )

    return StudyMaterialResponse(**result)


@router.post("/summary", response_model=StudyMaterialResponse)
async def generate_summary(
    payload: StudyMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate a concise summary."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_study_assistant_service(db, user_open_id)

    result = await service.generate_summary(
        topic=payload.topic,
        course_slug=payload.course_slug,
        lesson_id=payload.lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        institution_id=payload.institution_id,
        custom_instructions=payload.custom_instructions,
    )

    return StudyMaterialResponse(**result)


@router.post("/key-concepts", response_model=StudyMaterialResponse)
async def generate_key_concepts(
    payload: StudyMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate key concepts with definitions."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_study_assistant_service(db, user_open_id)

    result = await service.generate_key_concepts(
        topic=payload.topic,
        course_slug=payload.course_slug,
        lesson_id=payload.lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        institution_id=payload.institution_id,
        custom_instructions=payload.custom_instructions,
    )

    return StudyMaterialResponse(**result)


@router.post("/definitions", response_model=StudyMaterialResponse)
async def generate_definitions(
    payload: StudyMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate key term definitions."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_study_assistant_service(db, user_open_id)

    result = await service.generate_definitions(
        topic=payload.topic,
        course_slug=payload.course_slug,
        lesson_id=payload.lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        institution_id=payload.institution_id,
        custom_instructions=payload.custom_instructions,
    )

    return StudyMaterialResponse(**result)


@router.post("/flashcards", response_model=StudyMaterialResponse)
async def generate_flashcards(
    payload: StudyMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate Q&A flashcards."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_study_assistant_service(db, user_open_id)

    result = await service.generate_flashcards(
        topic=payload.topic,
        course_slug=payload.course_slug,
        lesson_id=payload.lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        institution_id=payload.institution_id,
        custom_instructions=payload.custom_instructions,
    )

    return StudyMaterialResponse(**result)


@router.post("/revision-questions", response_model=StudyMaterialResponse)
async def generate_revision_questions(
    payload: StudyMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate revision questions."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_study_assistant_service(db, user_open_id)

    result = await service.generate_revision_questions(
        topic=payload.topic,
        course_slug=payload.course_slug,
        lesson_id=payload.lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        institution_id=payload.institution_id,
        custom_instructions=payload.custom_instructions,
    )

    return StudyMaterialResponse(**result)


@router.post("/concept-comparisons", response_model=StudyMaterialResponse)
async def generate_concept_comparisons(
    payload: StudyMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate concept comparisons."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_study_assistant_service(db, user_open_id)

    result = await service.generate_concept_comparisons(
        topic=payload.topic,
        course_slug=payload.course_slug,
        lesson_id=payload.lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        institution_id=payload.institution_id,
        custom_instructions=payload.custom_instructions,
    )

    return StudyMaterialResponse(**result)


@router.post("/revision-schedule", response_model=StudyMaterialResponse)
async def generate_revision_schedule(
    payload: StudyMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate a revision schedule."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_study_assistant_service(db, user_open_id)

    result = await service.generate_revision_schedule(
        topic=payload.topic,
        course_slug=payload.course_slug,
        lesson_id=payload.lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        institution_id=payload.institution_id,
        custom_instructions=payload.custom_instructions,
    )

    return StudyMaterialResponse(**result)


@router.post("/topic-explanation", response_model=StudyMaterialResponse)
async def generate_topic_explanation(
    payload: StudyMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate an in-depth topic explanation."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_study_assistant_service(db, user_open_id)

    result = await service.generate_topic_explanation(
        topic=payload.topic,
        course_slug=payload.course_slug,
        lesson_id=payload.lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        institution_id=payload.institution_id,
        custom_instructions=payload.custom_instructions,
    )

    return StudyMaterialResponse(**result)


@router.post("/practice-activities", response_model=StudyMaterialResponse)
async def generate_practice_activities(
    payload: StudyMaterialRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate practice activities."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_study_assistant_service(db, user_open_id)

    result = await service.generate_practice_activities(
        topic=payload.topic,
        course_slug=payload.course_slug,
        lesson_id=payload.lesson_id,
        framework_type=payload.framework_type,
        framework_version_id=payload.framework_version_id,
        education_level_id=payload.education_level_id,
        learning_area_id=payload.learning_area_id,
        strand_id=payload.strand_id,
        sub_strand_id=payload.sub_strand_id,
        institution_id=payload.institution_id,
        custom_instructions=payload.custom_instructions,
    )

    return StudyMaterialResponse(**result)


@router.get("/material-types", response_model=List[StudyMaterialTypeInfo])
async def list_material_types(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List all available study material types."""
    await check_rate_limit(request, db, user_open_id)

    return [
        StudyMaterialTypeInfo(
            key=key,
            label=config["label"],
            description=config["description"],
        )
        for key, config in STUDY_MATERIAL_TYPES.items()
    ]
