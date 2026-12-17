from datetime import datetime
from typing import Optional
from sqlalchemy import (
    Integer,
    String,
    Text,
    DateTime,
    JSON,
    Index,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class AiGeneratedContent(Base):
    __tablename__ = "ai_generated_content"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    content_type: Mapped[str] = mapped_column(String(32), nullable=False)
    source_context: Mapped[dict] = mapped_column(JSON, nullable=False)
    generated_content: Mapped[dict] = mapped_column(JSON, nullable=False)
    model_used: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    prompt_tokens: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    completion_tokens: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    created_by_open_id: Mapped[Optional[str]] = mapped_column(
        String(64), nullable=True
    )
    reviewed_by_open_id: Mapped[Optional[str]] = mapped_column(
        String(64), nullable=True
    )
    status: Mapped[str] = mapped_column(
        String(24), default="draft", nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_generated_content_status_idx", "status"),
        Index("ai_generated_content_type_idx", "content_type"),
    )
