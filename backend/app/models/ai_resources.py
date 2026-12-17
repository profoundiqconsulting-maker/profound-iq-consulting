from datetime import datetime
from typing import Optional
from sqlalchemy import (
    Integer,
    String,
    Text,
    DateTime,
    JSON,
    Boolean,
    Index,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class AiTeacherResource(Base):
    __tablename__ = "ai_teacher_resources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    teacher_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    institution_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    resource_type: Mapped[str] = mapped_column(String(32), nullable=False)
    content: Mapped[dict] = mapped_column(JSON, nullable=False)
    file_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    is_shared: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_teacher_resources_teacher_idx", "teacher_open_id"),
        Index("ai_teacher_resources_institution_idx", "institution_id"),
    )
