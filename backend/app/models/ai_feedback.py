from datetime import datetime
from typing import Optional
from sqlalchemy import (
    Integer,
    String,
    Text,
    DateTime,
    Boolean,
    JSON,
    ForeignKey,
    UniqueConstraint,
    Index,
    func,
    SmallInteger,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class AiChatFeedback(Base):
    """Thumbs up/down feedback on AI tutor responses."""
    __tablename__ = "ai_chat_feedback"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    message_id: Mapped[int] = mapped_column(Integer, nullable=False)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    rating: Mapped[int] = mapped_column(SmallInteger, nullable=False)  # 1 = helpful, -1 = unhelpful
    comment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)

    __table_args__ = (
        Index("ix_ai_chat_feedback_message_id", "message_id"),
        Index("ix_ai_chat_feedback_user_open_id", "user_open_id"),
    )

    # Relationships removed - no FK in DB schema


class AiKnowledgeIngestionLog(Base):
    """Audit log for course material → ChromaDB ingestion jobs."""
    __tablename__ = "ai_knowledge_ingestion_log"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    source_type: Mapped[str] = mapped_column(String(24), nullable=False)  # 'course_lesson', 'pdf', 'rubric'
    source_id: Mapped[str] = mapped_column(String(120), nullable=False)
    chroma_collection: Mapped[str] = mapped_column(String(120), nullable=False)
    chunks_indexed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="pending", nullable=False)  # pending, completed, failed
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    started_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    __table_args__ = (
        UniqueConstraint("source_type", "source_id", name="ai_knowledge_ingestion_log_unique_source"),
        Index("ai_knowledge_ingestion_log_status_idx", "status"),
    )


class AiModelUsage(Base):
    """Token/cost tracking per user for AI tutor usage."""
    __tablename__ = "ai_model_usage"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    session_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    model: Mapped[str] = mapped_column(String(80), nullable=False)
    prompt_tokens: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    completion_tokens: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    total_tokens: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    estimated_cost_usd: Mapped[Optional[float]] = mapped_column(nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_model_usage_user_idx", "user_open_id"),
        Index("ai_model_usage_created_idx", "created_at"),
    )