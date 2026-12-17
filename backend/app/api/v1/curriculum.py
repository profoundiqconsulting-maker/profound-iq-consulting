"""Curriculum Management API — AI Tutor Module 2."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiCurriculumModule, AiCurriculumLesson, UserSession
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/curriculum", tags=["ai-tutor-curriculum"])


class CurriculumModuleCreate(BaseModel):
    course_slug: str = Field(..., min_length=1, max_length=120)
    title: str = Field(..., min_length=1, max_length=180)
    description: Optional[str] = None
    position: int = Field(default=0, ge=0)
    is_ai_generated: bool = False


class CurriculumModuleResponse(BaseModel):
    id: int
    course_slug: str
    title: str
    description: Optional[str]
    position: int
    is_ai_generated: bool
    generated_by_open_id: Optional[str]
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CurriculumLessonCreate(BaseModel):
    module_id: int
    title: str = Field(..., min_length=1, max_length=180)
    content_type: str = Field(..., min_length=1, max_length=32)
    body: Optional[str] = None
    ai_generated: bool = False
    source_document_id: Optional[int] = None
    position: int = Field(default=0, ge=0)


class CurriculumLessonResponse(BaseModel):
    id: int
    module_id: int
    title: str
    content_type: str
    body: Optional[str]
    ai_generated: bool
    source_document_id: Optional[int]
    position: int
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


@router.post("/modules", response_model=CurriculumModuleResponse, status_code=status.HTTP_201_CREATED)
async def create_curriculum_module(
    payload: CurriculumModuleCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    module = AiCurriculumModule(
        course_slug=payload.course_slug,
        title=payload.title,
        description=payload.description,
        position=payload.position,
        is_ai_generated=payload.is_ai_generated,
        generated_by_open_id=user_open_id,
    )
    db.add(module)
    db.commit()
    db.refresh(module)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create",
        target_type="curriculum_module",
        target_id=str(module.id),
        metadata={"course_slug": payload.course_slug},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return module


@router.get("/modules", response_model=List[CurriculumModuleResponse])
async def list_curriculum_modules(
    request: Request,
    course_slug: str,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    modules = (
        db.query(AiCurriculumModule)
        .filter(AiCurriculumModule.course_slug == course_slug)
        .order_by(AiCurriculumModule.position.asc())
        .all()
    )
    return modules


@router.get("/modules/{module_id}", response_model=CurriculumModuleResponse)
async def get_curriculum_module(
    module_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    module = db.query(AiCurriculumModule).filter(AiCurriculumModule.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
    return module


@router.put("/modules/{module_id}", response_model=CurriculumModuleResponse)
async def update_curriculum_module(
    module_id: int,
    payload: CurriculumModuleCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    module = db.query(AiCurriculumModule).filter(AiCurriculumModule.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
    module.title = payload.title
    module.description = payload.description
    module.position = payload.position
    module.is_ai_generated = payload.is_ai_generated
    db.commit()
    db.refresh(module)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="update",
        target_type="curriculum_module",
        target_id=str(module.id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return module


@router.delete("/modules/{module_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_curriculum_module(
    module_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    module = db.query(AiCurriculumModule).filter(AiCurriculumModule.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
    db.delete(module)
    db.commit()

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="delete",
        target_type="curriculum_module",
        target_id=str(module_id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )


@router.post("/lessons", response_model=CurriculumLessonResponse, status_code=status.HTTP_201_CREATED)
async def create_curriculum_lesson(
    payload: CurriculumLessonCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    # Verify module exists
    module = db.query(AiCurriculumModule).filter(AiCurriculumModule.id == payload.module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")

    lesson = AiCurriculumLesson(
        module_id=payload.module_id,
        title=payload.title,
        content_type=payload.content_type,
        body=payload.body,
        ai_generated=payload.ai_generated,
        source_document_id=payload.source_document_id,
        position=payload.position,
    )
    db.add(lesson)
    db.commit()
    db.refresh(lesson)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create",
        target_type="curriculum_lesson",
        target_id=str(lesson.id),
        metadata={"module_id": payload.module_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return lesson


@router.get("/lessons", response_model=List[CurriculumLessonResponse])
async def list_curriculum_lessons(
    request: Request,
    module_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    lessons = (
        db.query(AiCurriculumLesson)
        .filter(AiCurriculumLesson.module_id == module_id)
        .order_by(AiCurriculumLesson.position.asc())
        .all()
    )
    return lessons
