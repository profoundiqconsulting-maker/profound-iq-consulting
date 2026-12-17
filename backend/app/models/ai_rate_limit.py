from datetime import datetime
from typing import Optional
from sqlalchemy import (
    Integer,
    String,
    DateTime,
    Index,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class AiRateLimitState(Base):
    __tablename__ = "ai_rate_limit_state"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    identifier: Mapped[str] = mapped_column(
        String(120), nullable=False, unique=True
    )
    endpoint: Mapped[str] = mapped_column(String(120), nullable=False)
    request_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    window_started_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    blocked_until: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
