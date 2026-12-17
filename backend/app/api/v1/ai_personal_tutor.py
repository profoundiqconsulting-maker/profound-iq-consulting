"""AI Personal Tutor API Routes.

Endpoints for the AI Personal Tutor module:
- Session management (create, list, get)
- Message handling (send, history)
- Tutor modes (list available modes)
- Context resolution (curriculum framework identification)
"""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiChatSession, AiChatMessage
from app.dependencies import get_current_user_openid
from app.services.ai_personal_tutor import (
    AiPersonalTutorService,
    get_ai_personal_tutor_service,
    TUTOR_MODES,
)
from app.services.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.services.ai_service import ModelConfig

router = APIRouter(prefix="/ai-tutor/personal", tags=["ai-tutor-personal"])


# ===== Request/Response Schemas =====

class TutorModeInfo(BaseModel):
    key: str
    label: str
    description: str


class SessionCreateRequest(BaseModel):
    course_slug: str = Field(..., min_length=1, max_length=120)
    lesson_id: str = Field(..., min_length=1, max_length=180)
    lesson_title: Optional[str] = None
    course_title: Optional[str] = None
    mode: str = Field(default="explain_concept", max_length=64)
    framework_type: Optional[str] = Field(None, max_length=32)
    education_level_id: Optional[int] = None
    learning_area_id: Optional[int] = None
    strand_id: Optional[int] = None
    sub_strand_id: Optional[int] = None
    institution_id: Optional[int] = None


class SessionResponse(BaseModel):
    session_id: int
    title: str
    lesson_context: Dict[str, Any]
    mode: str
    mode_label: str
    created_at: str


class MessageSendRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=4000)
    mode: Optional[str] = Field(None, max_length=64)


class MessageResponse(BaseModel):
    message_id: int
    content: str
    model: str
    mode: str
    mode_label: str
    sources: List[Dict[str, Any]]
    validation: Dict[str, Any]
    adaptation: Dict[str, Any]
    created_at: str


class MessageHistoryResponse(BaseModel):
    session_id: int
    messages: List[Dict[str, Any]]


# ===== Session Endpoints =====

@router.post("/sessions", response_model=SessionResponse, status_code=status.HTTP_201_CREATED)
async def create_tutor_session(
    payload: SessionCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a new AI Personal Tutor session with curriculum context."""
    await check_rate_limit(request, db, user_open_id)

    # Validate mode
    if payload.mode not in TUTOR_MODES:
        payload.mode = "explain_concept"

    service = await get_ai_personal_tutor_service(db, user_open_id)

    lesson_context = {
        "course_slug": payload.course_slug,
        "lesson_id": payload.lesson_id,
        "lesson_title": payload.lesson_title,
        "course_title": payload.course_title,
        "framework_type": payload.framework_type,
        "education_level_id": payload.education_level_id,
        "learning_area_id": payload.learning_area_id,
        "strand_id": payload.strand_id,
        "sub_strand_id": payload.sub_strand_id,
        "institution_id": payload.institution_id,
        "user_id": user_open_id,
    }

    result = await service.create_session(
        lesson_context=lesson_context,
        mode_key=payload.mode,
        framework_type=payload.framework_type,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_session",
        target_type="tutor_session",
        target_id=str(result["session_id"]),
        metadata={"course_slug": payload.course_slug, "mode": payload.mode},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return SessionResponse(**result)


@router.get("/sessions", response_model=List[SessionResponse])
async def list_tutor_sessions(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List all tutoring sessions for the current user."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_personal_tutor_service(db, user_open_id)
    sessions = await service.list_sessions()

    return [SessionResponse(**s) for s in sessions]


@router.get("/sessions/{session_id}", response_model=SessionResponse)
async def get_tutor_session(
    session_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get a specific tutoring session."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_personal_tutor_service(db, user_open_id)
    session = await service.get_session(session_id)

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    return SessionResponse(**session)


# ===== Message Endpoints =====

@router.post("/sessions/{session_id}/messages", response_model=MessageResponse)
async def send_tutor_message(
    session_id: int,
    payload: MessageSendRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Send a message to the AI Personal Tutor and get a response."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_personal_tutor_service(db, user_open_id)

    result = await service.send_message(
        session_id=session_id,
        message=payload.content,
        mode_key=payload.mode,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="send_message",
        target_type="tutor_message",
        target_id=str(result["message_id"]),
        metadata={"session_id": session_id, "mode": result["mode"]},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return MessageResponse(**result)


@router.get("/sessions/{session_id}/messages", response_model=MessageHistoryResponse)
async def get_tutor_message_history(
    session_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get message history for a tutoring session."""
    await check_rate_limit(request, db, user_open_id)

    # Verify session ownership
    session = (
        db.query(AiChatSession)
        .filter(
            AiChatSession.id == session_id,
            AiChatSession.user_open_id == user_open_id,
        )
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    messages = (
        db.query(AiChatMessage)
        .filter(AiChatMessage.session_id == session_id)
        .order_by(AiChatMessage.created_at.asc())
        .all()
    )

    return MessageHistoryResponse(
        session_id=session_id,
        messages=[
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "model": m.model,
                "prompt_tokens": m.prompt_tokens,
                "completion_tokens": m.completion_tokens,
                "created_at": m.created_at.isoformat() if m.created_at else None,
            }
            for m in messages
        ],
    )


# ===== Mode Endpoints =====

@router.get("/modes", response_model=List[TutorModeInfo])
async def list_tutor_modes(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List all available tutor modes."""
    await check_rate_limit(request, db, user_open_id)

    return [
        TutorModeInfo(key=k, label=v["label"], description=v["description"])
        for k, v in TUTOR_MODES.items()
    ]


# ===== Context Resolution =====

class FrameworkContextRequest(BaseModel):
    country_code: str = Field(..., min_length=2, max_length=4)
    framework_type: str = Field(..., min_length=1, max_length=32)
    education_level_code: Optional[str] = Field(None, max_length=32)
    learning_area_code: Optional[str] = Field(None, max_length=32)


class FrameworkContextResponse(BaseModel):
    country_id: int
    country_code: str
    country_name: str
    framework_id: int
    framework_type: str
    framework_name: str
    framework_version_id: Optional[int]
    framework_version: Optional[str]
    approval_status: Optional[str]
    education_level_id: Optional[int]
    education_level_code: Optional[str]
    education_level_name: Optional[str]
    learning_area_id: Optional[int]
    learning_area_code: Optional[str]
    learning_area_name: Optional[str]


@router.post("/resolve-context", response_model=FrameworkContextResponse)
async def resolve_framework_context(
    payload: FrameworkContextRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Resolve the applicable curriculum framework context for tutoring."""
    await check_rate_limit(request, db, user_open_id)

    from app.services.ai_utils import get_ai_service as get_ai_service_func
    from app.services.ai_service import AIService

    # Use the curriculum governance endpoint logic inline
    from app.models import (
        AiCurriculumCountry,
        AiCurriculumFramework,
        AiCurriculumFrameworkVersion,
        AiCbeEducationLevel,
        AiCbeLearningArea,
    )

    # Resolve country
    country = (
        db.query(AiCurriculumCountry)
        .filter(AiCurriculumCountry.code == payload.country_code.upper())
        .first()
    )
    if not country:
        raise HTTPException(status_code=404, detail="Country not found")

    # Resolve framework
    framework = (
        db.query(AiCurriculumFramework)
        .filter(
            AiCurriculumFramework.country_id == country.id,
            AiCurriculumFramework.framework_type == payload.framework_type,
            AiCurriculumFramework.is_active == True,
        )
        .first()
    )
    if not framework:
        raise HTTPException(status_code=404, detail="Framework not found")

    # Resolve latest approved version
    version = (
        db.query(AiCurriculumFrameworkVersion)
        .filter(
            AiCurriculumFrameworkVersion.framework_id == framework.id,
            AiCurriculumFrameworkVersion.approval_status == "approved",
        )
        .order_by(AiCurriculumFrameworkVersion.effective_date.desc())
        .first()
    )

    # Resolve education level (CBE only)
    education_level = None
    if payload.education_level_code and version:
        education_level = (
            db.query(AiCbeEducationLevel)
            .filter(
                AiCbeEducationLevel.framework_version_id == version.id,
                AiCbeEducationLevel.level_code == payload.education_level_code,
                AiCbeEducationLevel.is_active == True,
            )
            .first()
        )

    # Resolve learning area (CBE only)
    learning_area = None
    if payload.learning_area_code and education_level:
        learning_area = (
            db.query(AiCbeLearningArea)
            .filter(
                AiCbeLearningArea.framework_version_id == version.id,
                AiCbeLearningArea.education_level_id == education_level.id,
                AiCbeLearningArea.area_code == payload.learning_area_code,
                AiCbeLearningArea.is_active == True,
            )
            .first()
        )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="resolve_context",
        target_type="framework_context",
        target_id=str(framework.id),
        metadata={
            "country_code": payload.country_code,
            "framework_type": payload.framework_type,
        },
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return FrameworkContextResponse(
        country_id=country.id,
        country_code=country.code,
        country_name=country.name,
        framework_id=framework.id,
        framework_type=framework.framework_type,
        framework_name=framework.name,
        framework_version_id=version.id if version else None,
        framework_version=version.version if version else None,
        approval_status=version.approval_status if version else None,
        education_level_id=education_level.id if education_level else None,
        education_level_code=education_level.level_code if education_level else None,
        education_level_name=education_level.level_name if education_level else None,
        learning_area_id=learning_area.id if learning_area else None,
        learning_area_code=learning_area.area_code if learning_area else None,
        learning_area_name=learning_area.area_name if learning_area else None,
    )


# ===== Feedback Endpoints =====

class FeedbackRequest(BaseModel):
    message_id: int = Field(..., gt=0)
    rating: int = Field(..., ge=-1, le=1)  # -1 = unhelpful, 1 = helpful
    comment: Optional[str] = None


@router.post("/feedback")
async def submit_feedback(
    payload: FeedbackRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Submit thumbs up/down feedback on a tutor response."""
    await check_rate_limit(request, db, user_open_id)

    # Verify message ownership
    message = (
        db.query(AiChatMessage)
        .filter(AiChatMessage.id == payload.message_id)
        .first()
    )
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")

    session = (
        db.query(AiChatSession)
        .filter(AiChatSession.id == message.session_id)
        .first()
    )
    if not session or session.user_open_id != user_open_id:
        raise HTTPException(status_code=403, detail="Forbidden")

    # Store feedback (using existing ai_chat_feedback pattern)
    from app.models import AiChatFeedback

    existing = (
        db.query(AiChatFeedback)
        .filter(
            AiChatFeedback.message_id == payload.message_id,
            AiChatFeedback.user_open_id == user_open_id,
        )
        .first()
    )

    if existing:
        existing.rating = payload.rating
        existing.comment = payload.comment
        db.commit()
        db.refresh(existing)
    else:
        feedback = AiChatFeedback(
            message_id=payload.message_id,
            user_open_id=user_open_id,
            rating=payload.rating,
            comment=payload.comment,
        )
        db.add(feedback)
        db.commit()
        db.refresh(feedback)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="submit_feedback",
        target_type="tutor_message",
        target_id=str(payload.message_id),
        metadata={"rating": payload.rating},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return {
        "success": True,
        "message_id": payload.message_id,
        "rating": payload.rating,
    }
