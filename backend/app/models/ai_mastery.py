from datetime import datetime
from typing import Optional
from sqlalchemy import (
    Integer,
    String,
    DateTime,
    Boolean,
    Index,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class AiLearnerMastery(Base):
    __tablename__ = "ai_learner_mastery"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    competency_id: Mapped[str] = mapped_column(String(120), nullable=False)
    course_slug: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    mastery_level: Mapped[str] = mapped_column(
        String(32), default="novice", nullable=False
    )
    score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    attempts_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    last_assessed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime, nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint(
            "user_open_id", "competency_id", name="ai_learner_mastery_user_competency_unique"
        ),
        Index("ai_learner_mastery_user_idx", "user_open_id"),
    )
