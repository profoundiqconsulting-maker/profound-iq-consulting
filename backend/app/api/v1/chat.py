from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiChatSession, AiChatMessage
from app.schemas.chat import (
    ChatSessionCreate,
    ChatSessionResponse,
    ChatMessageCreate,
    ChatMessageResponse,
    ChatHistoryResponse,
)
from app.services.rag import build_tutor_response
from app.dependencies import get_current_user_openid

router = APIRouter()


@router.post("/sessions", response_model=ChatSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_chat_session(
    payload: ChatSessionCreate,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a new AI tutor chat session with lesson context."""
    session = AiChatSession(
        user_open_id=user_open_id,
        lesson_context=payload.lesson_context.model_dump(),
        title=payload.lesson_context.lesson_title or "New conversation",
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return ChatSessionResponse.model_validate(session)


@router.get("/sessions", response_model=List[ChatSessionResponse])
async def list_chat_sessions(
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List all chat sessions for the current user."""
    try:
        sessions = (
            db.query(AiChatSession)
            .filter(AiChatSession.user_open_id == user_open_id)
            .order_by(AiChatSession.updated_at.desc())
            .all()
        )
        result = [ChatSessionResponse.model_validate(s) for s in sessions]
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise


@router.get("/sessions/{session_id}/messages", response_model=ChatHistoryResponse)
async def get_chat_history(
    session_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get message history for a chat session."""
    session = db.query(AiChatSession).filter(AiChatSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.user_open_id != user_open_id:
        raise HTTPException(status_code=403, detail="Forbidden")

    messages = (
        db.query(AiChatMessage)
        .filter(AiChatMessage.session_id == session_id)
        .order_by(AiChatMessage.created_at.asc())
        .all()
    )
    return ChatHistoryResponse(session_id=session_id, messages=[ChatMessageResponse.model_validate(m) for m in messages])


@router.post("/sessions/{session_id}/messages", response_model=ChatMessageResponse)
async def send_message(
    session_id: int,
    payload: ChatMessageCreate,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Send a message to the AI tutor and get a response."""
    session = db.query(AiChatSession).filter(AiChatSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.user_open_id != user_open_id:
        raise HTTPException(status_code=403, detail="Forbidden")

    lesson_context = session.lesson_context

    # Persist user message
    user_msg = AiChatMessage(
        session_id=session_id,
        role="user",
        content=payload.content,
    )
    db.add(user_msg)
    db.commit()

    # Load recent history (last 10 messages excluding the one just added)
    history_rows = (
        db.query(AiChatMessage)
        .filter(AiChatMessage.session_id == session_id)
        .order_by(AiChatMessage.created_at.asc())
        .limit(20)
        .all()
    )
    history = [
        {"role": m.role, "content": m.content}
        for m in history_rows
        if not (m.role == "user" and m.content == payload.content)
    ][-10:]

    # Get AI response via RAG
    result = await build_tutor_response(
        user_message=payload.content,
        lesson_context=lesson_context,
        history=history,
    )

    # Persist assistant message
    assistant_msg = AiChatMessage(
        session_id=session_id,
        role="assistant",
        content=result["content"],
        model=result["model"],
        prompt_tokens=result["tokens"]["prompt"],
        completion_tokens=result["tokens"]["completion"],
    )
    db.add(assistant_msg)

    # Update session title if it's the first exchange
    if session.title == "New conversation" and len(payload.content) > 0:
        session.title = payload.content[:50] + ("..." if len(payload.content) > 50 else "")

    db.commit()
    db.refresh(assistant_msg)

    return ChatMessageResponse.model_validate(assistant_msg)