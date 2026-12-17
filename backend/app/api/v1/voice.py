"""Future Voice Tutor API — AI Tutor Module 16 (Placeholder)."""

from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/voice", tags=["ai-tutor-voice"])


class VoiceSessionCreate(BaseModel):
    language: str = "en"
    voice: str = "alloy"


class VoiceSessionResponse(BaseModel):
    session_id: str
    status: str
    message: str


@router.post("/session", response_model=VoiceSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_voice_session(
    payload: VoiceSessionCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create",
        target_type="voice_session",
        target_id=user_open_id,
        metadata={"language": payload.language, "voice": payload.voice},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return VoiceSessionResponse(
        session_id=f"voice_{user_open_id}_placeholder",
        status="placeholder",
        message="Voice Tutor is a future module. Audio streaming interface not yet implemented.",
    )


@router.post("/stream", status_code=status.HTTP_200_OK)
async def voice_stream(
    request: Request,
    session_id: str,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    return {
        "session_id": session_id,
        "status": "placeholder",
        "message": "Voice streaming not yet implemented",
    }
