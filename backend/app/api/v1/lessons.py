"""AI Lesson Generator API — AI Tutor Module 3.

Integrates curriculum framework identification: every generated lesson is
tagged with country, framework type, version, education level, learning area,
strand, sub-strand, and relevant learning outcomes before content generation.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiGeneratedContent, AiContentSourceClassification
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid
from app.services.openai_client import get_openai_client
from app.config import get_settings

router = APIRouter(prefix="/ai-tutor/lessons", tags=["ai-tutor-lessons"])
settings = get_settings()


class LessonGenerateRequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=500)
    objectives: List[str] = Field(default=[], max_items=10)
    course_slug: str = Field(..., min_length=1, max_length=120)
    level: str = Field(default="beginner", max_length=32)
    duration_minutes: int = Field(default=30, ge=5, le=480)
    # Curriculum framework identification (acceptance criteria)
    country_code: Optional[str] = Field(None, max_length=4)  # 'KE'
    framework_type: Optional[str] = Field(None, max_length=32)  # 'CBE', 'CBET', 'UNIVERSITY'
    framework_version_id: Optional[int] = None
    education_level_id: Optional[int] = None
    learning_area_id: Optional[int] = None
    strand_id: Optional[int] = None
    sub_strand_id: Optional[int] = None
    learning_outcome_ids: List[int] = Field(default=[], max_items=20)
    source_classification: str = Field(default="ai_generated", max_length=32)


class LessonGenerateResponse(BaseModel):
    id: int
    content_type: str
    source_context: dict
    generated_content: dict
    model_used: str
    status: str
    curriculum_framework: dict
    created_at: str


@router.post("/generate", response_model=LessonGenerateResponse, status_code=status.HTTP_201_CREATED)
async def generate_lesson(
    payload: LessonGenerateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    # Build curriculum framework context for the AI prompt
    curriculum_context = {
        "country_code": payload.country_code,
        "framework_type": payload.framework_type,
        "framework_version_id": payload.framework_version_id,
        "education_level_id": payload.education_level_id,
        "learning_area_id": payload.learning_area_id,
        "strand_id": payload.strand_id,
        "sub_strand_id": payload.sub_strand_id,
        "learning_outcome_ids": payload.learning_outcome_ids,
    }

    # Build framework-aware system prompt
    framework_lines = [
        f"Topic: {payload.topic}",
        f"Level: {payload.level}",
        f"Duration: {payload.duration_minutes} minutes",
    ]
    if payload.framework_type:
        framework_lines.append(f"Curriculum Framework: {payload.framework_type}")
    if payload.country_code:
        framework_lines.append(f"Country: {payload.country_code}")
    if payload.learning_outcome_ids:
        framework_lines.append(
            f"Target Learning Outcome IDs: {', '.join(str(i) for i in payload.learning_outcome_ids)}"
        )
    framework_lines.append(
        f"Objectives: {', '.join(payload.objectives) if payload.objectives else 'General understanding'}"
    )

    system_prompt = f"""You are an expert curriculum designer for Profound IQ.
Generate a complete lesson aligned to the specified curriculum framework.

{chr(10).join(framework_lines)}

Instructions:
- Align all content to the specified curriculum framework, education level, and learning outcomes.
- Use developmentally appropriate instructional methods for the specified level.
- If CBE (Kenya): include strands, sub-strands, core values, PCIs, and suggested learning experiences.
- If CBET (TVET): include competency units, performance criteria, knowledge requirements, practical skills.
- If University: include course outcomes, topics, teaching activities, assessment methods, credit alignment.
- Return a JSON object with:
  - title: lesson title
  - summary: brief summary
  - sections: array of {{heading, body, callout}}
  - objectives: array of learning objectives
  - quiz_questions: array of {{prompt, options, correct_option_index, explanation}}
  - estimated_duration_minutes: number
  - curriculum_alignment: {{framework, level, outcomes_covered, competencies_addressed}}"""

    try:
        client = get_openai_client()
        response = await client.chat.completions.create(
            model=settings.chat_model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Generate a lesson about {payload.topic}"},
            ],
            temperature=0.7,
            max_tokens=2000,
        )
        content_text = response.choices[0].message.content or "{}"
        import json
        try:
            generated = json.loads(content_text)
        except json.JSONDecodeError:
            generated = {
                "title": payload.topic,
                "summary": content_text,
                "sections": [],
                "curriculum_alignment": curriculum_context,
            }
    except Exception:
        generated = {
            "title": payload.topic,
            "summary": f"Lesson content for {payload.topic}",
            "sections": [],
            "curriculum_alignment": curriculum_context,
        }

    record = AiGeneratedContent(
        content_type="lesson",
        source_context={
            "topic": payload.topic,
            "course_slug": payload.course_slug,
            "level": payload.level,
            "duration_minutes": payload.duration_minutes,
            "curriculum_framework": curriculum_context,
        },
        generated_content=generated,
        model_used=settings.chat_model,
        created_by_open_id=user_open_id,
        status="draft",
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    # Classify content source
    classification = AiContentSourceClassification(
        content_type="lesson",
        content_id=record.id,
        source_classification=payload.source_classification,
        framework_id=None,  # Would be resolved from framework_version_id
        framework_version_id=payload.framework_version_id,
    )
    db.add(classification)
    db.commit()

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate",
        target_type="lesson",
        target_id=str(record.id),
        metadata={
            "topic": payload.topic,
            "course_slug": payload.course_slug,
            "curriculum_framework": curriculum_context,
        },
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return {
        **record.__dict__,
        "curriculum_framework": curriculum_context,
    }


@router.get("/", response_model=List[LessonGenerateResponse])
async def list_generated_lessons(
    request: Request,
    course_slug: Optional[str] = None,
    framework_type: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    query = db.query(AiGeneratedContent).filter(
        AiGeneratedContent.content_type == "lesson",
        AiGeneratedContent.created_by_open_id == user_open_id,
    )
    if course_slug:
        query = query.filter(
            AiGeneratedContent.source_context["course_slug"].as_string() == course_slug
        )
    if framework_type:
        query = query.filter(
            AiGeneratedContent.source_context["curriculum_framework"]["framework_type"].as_string() == framework_type
        )
    return query.order_by(AiGeneratedContent.created_at.desc()).all()
