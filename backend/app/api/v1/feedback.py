from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from app.database import get_db
from app.models import AiChatMessage, AiChatFeedback
from app.dependencies import get_current_user_openid
from app.schemas.chat import FeedbackCreate, FeedbackResponse

router = APIRouter()


@router.post("", response_model=FeedbackResponse, status_code=status.HTTP_201_CREATED)
async def create_feedback(
    payload: FeedbackCreate,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Submit thumbs up/down feedback on an AI tutor response."""
    # Verify message exists and belongs to user's session
    message = db.query(AiChatMessage).filter(AiChatMessage.id == payload.message_id).first()
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")

    # Check session ownership
    from app.models import AiChatSession
    session = db.query(AiChatSession).filter(AiChatSession.id == message.session_id).first()
    if not session or session.user_open_id != user_open_id:
        raise HTTPException(status_code=403, detail="Forbidden")

    # Upsert feedback (one per user per message)
    existing = db.query(AiChatFeedback).filter(
        AiChatFeedback.message_id == payload.message_id,
        AiChatFeedback.user_open_id == user_open_id,
    ).first()

    if existing:
        existing.rating = payload.rating
        existing.comment = payload.comment
        db.commit()
        db.refresh(existing)
        return FeedbackResponse(
            id=existing.id,
            message_id=existing.message_id,
            user_open_id=existing.user_open_id,
            rating=existing.rating,
            comment=existing.comment,
            created_at=existing.created_at.isoformat(),
        )

    feedback = AiChatFeedback(
        message_id=payload.message_id,
        user_open_id=user_open_id,
        rating=payload.rating,
        comment=payload.comment,
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)

    return FeedbackResponse(
        id=feedback.id,
        message_id=feedback.message_id,
        user_open_id=feedback.user_open_id,
        rating=feedback.rating,
        comment=feedback.comment,
        created_at=feedback.created_at.isoformat(),
    )


@router.get("/message/{message_id}", response_model=List[FeedbackResponse])
async def get_message_feedback(
    message_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get all feedback for a message (admin/owner)."""
    message = db.query(AiChatMessage).filter(AiChatMessage.id == message_id).first()
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")

    session = db.query(AiChatSession).filter(AiChatSession.id == message.session_id).first()
    if not session or session.user_open_id != user_open_id:
        raise HTTPException(status_code=403, detail="Forbidden")

    feedback_list = db.query(AiChatFeedback).filter(AiChatFeedback.message_id == message_id).all()
    return [
        FeedbackResponse(
            id=f.id,
            message_id=f.message_id,
            user_open_id=f.user_open_id,
            rating=f.rating,
            comment=f.comment,
            created_at=f.created_at.isoformat(),
        )
        for f in feedback_list
    ]