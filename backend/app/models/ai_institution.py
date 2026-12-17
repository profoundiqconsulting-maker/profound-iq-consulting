from datetime import datetime
from typing import Optional
from sqlalchemy import (
    Integer,
    String,
    DateTime,
    JSON,
    UniqueConstraint,
    Index,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class AiInstitutionalSetting(Base):
    __tablename__ = "ai_institutional_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_name: Mapped[str] = mapped_column(String(200), nullable=False)
    domain: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    branding_config: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    ai_features_enabled: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    subscription_tier: Mapped[str] = mapped_column(
        String(32), default="basic", nullable=False
    )
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint("domain", name="ai_institutional_settings_domain_unique"),
        Index("ai_institutional_settings_domain_idx", "domain"),
    )
