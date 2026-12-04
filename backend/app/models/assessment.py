from datetime import datetime
from typing import Optional, List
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
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class AssessmentAttempt(Base):
    __tablename__ = "assessment_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    email: Mapped[str] = mapped_column(String(320), nullable=False)
    answers: Mapped[dict] = mapped_column(JSON, nullable=False)
    paystack_reference: Mapped[Optional[str]] = mapped_column(String(120), unique=True, nullable=True)
    payment_status: Mapped[str] = mapped_column(String(32), default="pending", nullable=False)
    report: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    report_email_status: Mapped[str] = mapped_column(String(16), default="pending", nullable=False)
    report_email_claimed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    paid_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    report_email_sent_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    consented_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)


class AssessmentReflectionResponse(Base):
    __tablename__ = "assessment_reflection_responses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    attempt_id: Mapped[int] = mapped_column(Integer, nullable=False)
    owner_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    dimension_key: Mapped[str] = mapped_column(String(48), nullable=False)
    prompt_index: Mapped[int] = mapped_column(Integer, nullable=False)
    prompt_text: Mapped[str] = mapped_column(Text, nullable=False)
    note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(16), default="planned", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint("attempt_id", "dimension_key", "prompt_index", name="assessment_reflection_attempt_prompt_unique"),
        Index("assessment_reflection_owner_attempt_idx", "owner_open_id", "attempt_id"),
    )


class AssessmentDraft(Base):
    __tablename__ = "assessment_drafts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    token_hash: Mapped[str] = mapped_column(String(128), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    email: Mapped[str] = mapped_column(String(320), nullable=False)
    answers: Mapped[dict] = mapped_column(JSON, nullable=False)
    current_module: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    resumed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)


class CareerPathActiveModule(Base):
    __tablename__ = "career_path_active_modules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    module_index: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )


class CareerPathAttempt(Base):
    __tablename__ = "career_path_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    email: Mapped[str] = mapped_column(String(320), nullable=False)
    answers: Mapped[dict] = mapped_column(JSON, nullable=False)
    paystack_reference: Mapped[Optional[str]] = mapped_column(String(120), unique=True, nullable=True)
    payment_status: Mapped[str] = mapped_column(String(32), default="pending", nullable=False)
    report: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    report_email_status: Mapped[str] = mapped_column(String(32), default="pending", nullable=False)
    report_email_sent_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    report_email_claimed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    personal_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    receipt_title: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    paid_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    consented_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)


class PsychometricAttempt(Base):
    __tablename__ = "psychometric_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    test_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    email: Mapped[str] = mapped_column(String(320), nullable=False)
    answers: Mapped[dict] = mapped_column(JSON, nullable=False)
    paystack_reference: Mapped[Optional[str]] = mapped_column(String(120), unique=True, nullable=True)
    payment_status: Mapped[str] = mapped_column(String(32), default="pending", nullable=False)
    report: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    report_email_status: Mapped[str] = mapped_column(String(16), default="pending", nullable=False)
    report_email_sent_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    delivery_acknowledged_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    delivery_acknowledged_by_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    delivery_acknowledged_by_name: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    delivery_acknowledgement_note: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    paid_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    consented_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)


class PsychometricDeliveryAcknowledgementLog(Base):
    __tablename__ = "psychometric_delivery_acknowledgement_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    attempt_id: Mapped[int] = mapped_column(Integer, nullable=False)
    actor_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    actor_name: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    note: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)


class PsychometricRecommendationFeedback(Base):
    __tablename__ = "psychometric_recommendation_feedback"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    test_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    course_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)
    goal: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)

    __table_args__ = (
        UniqueConstraint("user_open_id", "test_slug", "course_slug", name="psychometric_recommendation_feedback_unique"),
    )


class OrganizationInvitation(Base):
    __tablename__ = "organization_invitations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    token_hash: Mapped[str] = mapped_column(String(128), unique=True, nullable=False)
    organization_name: Mapped[str] = mapped_column(String(180), nullable=False)
    organization_email: Mapped[str] = mapped_column(String(320), nullable=False)
    requester_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    report_type: Mapped[str] = mapped_column(String(40), nullable=False)
    report_id: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="pending", nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    reminder_sent_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    reviewed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    reviewed_by_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    review_note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)


class OrganizationApprovalEvent(Base):
    __tablename__ = "organization_approval_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    invitation_id: Mapped[int] = mapped_column(Integer, nullable=False)
    organization_name: Mapped[str] = mapped_column(String(180), nullable=False)
    organization_email: Mapped[str] = mapped_column(String(320), nullable=False)
    requester_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    actor_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    event_type: Mapped[str] = mapped_column(String(24), nullable=False)
    note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)