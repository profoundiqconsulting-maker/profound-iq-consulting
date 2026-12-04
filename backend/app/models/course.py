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


class CatalogItem(Base):
    __tablename__ = "catalog_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    item_type: Mapped[str] = mapped_column(String(32), default="course", nullable=False)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    strapline: Mapped[str] = mapped_column(String(240), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    audience: Mapped[str] = mapped_column(String(300), nullable=False)
    duration: Mapped[str] = mapped_column(String(120), nullable=False)
    outcomes: Mapped[dict] = mapped_column(JSON, nullable=False)
    cover_image_url: Mapped[Optional[str]] = mapped_column(String(600), nullable=True)
    price_kes: Mapped[int] = mapped_column(Integer, default=4999, nullable=False)
    published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )


class CourseEnrollment(Base):
    __tablename__ = "course_enrollments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    course_title: Mapped[str] = mapped_column(String(180), nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    email: Mapped[str] = mapped_column(String(320), nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="new", nullable=False)
    consented_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)


class CourseLearnerEnrollment(Base):
    __tablename__ = "course_learner_enrollments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    course_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    email: Mapped[str] = mapped_column(String(320), nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="active", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint("user_open_id", "course_slug", name="course_learner_course_unique"),
        Index("course_learner_enrollments_user_open_id_idx", "user_open_id"),
    )

    # Relationships removed - no FK in DB schema


class CourseEnrollmentApplication(Base):
    __tablename__ = "course_enrollment_applications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    enrollment_id: Mapped[int] = mapped_column(Integer, nullable=False)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    course_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    application: Mapped[dict] = mapped_column(JSON, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint("enrollment_id", name="course_enrollment_applications_enrollment_unique"),
        Index("course_enrollment_applications_owner_course_idx", "user_open_id", "course_slug"),
    )

    # Relationships removed - no FK in DB schema


class CourseAccessGrant(Base):
    __tablename__ = "course_access_grants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    course_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    granted_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    granted_by_name: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    granted_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    revoked_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint("user_open_id", "course_slug", name="course_access_grant_user_course_unique"),
        Index("course_access_grant_user_idx", "user_open_id"),
        Index("course_access_grant_course_idx", "course_slug"),
    )


class CourseAccessGrantAudit(Base):
    __tablename__ = "course_access_grant_audits"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    course_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    action: Mapped[str] = mapped_column(String(16), nullable=False)
    actor_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    actor_name: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    actor_email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)

    __table_args__ = (
        Index("course_access_grant_audit_user_idx", "user_open_id"),
        Index("course_access_grant_audit_created_idx", "created_at"),
    )


class AssessmentRoadmapItem(Base):
    __tablename__ = "assessment_roadmap_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    course_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    source: Mapped[str] = mapped_column(String(32), default="assessment", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint("user_open_id", "course_slug", name="assessment_roadmap_user_course_unique"),
        Index("assessment_roadmap_user_idx", "user_open_id"),
    )


class CourseLessonProgress(Base):
    __tablename__ = "course_lesson_progress"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    enrollment_id: Mapped[int] = mapped_column(Integer, nullable=False)
    lesson_id: Mapped[str] = mapped_column(String(180), nullable=False)
    completed_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)

    __table_args__ = (
        UniqueConstraint("enrollment_id", "lesson_id", name="course_enrollment_lesson_unique"),
    )

    # Relationships removed - no FK in DB schema


class CourseLessonResponse(Base):
    __tablename__ = "course_lesson_responses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    enrollment_id: Mapped[int] = mapped_column(Integer, nullable=False)
    lesson_id: Mapped[str] = mapped_column(String(180), nullable=False)
    task_id: Mapped[str] = mapped_column(String(120), nullable=False)
    response_html: Mapped[str] = mapped_column(Text, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint("enrollment_id", "lesson_id", "task_id", name="course_enrollment_lesson_task_unique"),
    )

    # Relationships removed - no FK in DB schema


class CourseLessonResponseReview(Base):
    __tablename__ = "course_lesson_response_reviews"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    response_id: Mapped[int] = mapped_column(Integer, nullable=False)
    enrollment_id: Mapped[int] = mapped_column(Integer, nullable=False)
    lesson_id: Mapped[str] = mapped_column(String(180), nullable=False)
    task_id: Mapped[str] = mapped_column(String(120), nullable=False)
    reviewer_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    reviewer_name: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    feedback: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="reviewed", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint("response_id", "reviewer_open_id", name="course_response_reviewer_unique"),
    )

    # Relationships removed - no FK in DB schema


class CourseLessonResponseNotification(Base):
    __tablename__ = "course_lesson_response_notifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    enrollment_id: Mapped[int] = mapped_column(Integer, nullable=False)
    response_id: Mapped[int] = mapped_column(Integer, nullable=False)
    review_id: Mapped[int] = mapped_column(Integer, nullable=False)
    course_slug: Mapped[str] = mapped_column(String(160), nullable=False)
    lesson_id: Mapped[str] = mapped_column(String(180), nullable=False)
    task_id: Mapped[str] = mapped_column(String(120), nullable=False)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    read_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)

    __table_args__ = (
        Index("course_feedback_notifications_user_unread_idx", "user_open_id", "read_at"),
        Index("course_feedback_notifications_review_idx", "review_id"),
    )

    # Relationships removed - no FK in DB schema


class CourseSavedCourse(Base):
    __tablename__ = "course_saved_courses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    course_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)

    __table_args__ = (
        UniqueConstraint("user_open_id", "course_slug", name="course_saved_course_unique"),
        Index("course_saved_course_learner_idx", "user_open_id"),
    )


class CourseRecommendationHistory(Base):
    __tablename__ = "course_recommendation_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    career_goal: Mapped[str] = mapped_column(String(80), nullable=False)
    skill_level: Mapped[str] = mapped_column(String(24), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)

    __table_args__ = (
        Index("course_recommendation_history_learner_idx", "user_open_id"),
        Index("course_recommendation_history_created_idx", "user_open_id", "created_at"),
    )


class CourseLessonIllustrationBookmark(Base):
    __tablename__ = "course_lesson_illustration_bookmarks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    course_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    lesson_id: Mapped[str] = mapped_column(String(180), nullable=False)
    illustration_mode: Mapped[str] = mapped_column(String(24), nullable=False)
    label: Mapped[str] = mapped_column(String(180), nullable=False)
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    folder: Mapped[str] = mapped_column(String(80), default="Unsorted", nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint(
            "user_open_id",
            "course_slug",
            "lesson_id",
            "illustration_mode",
            name="course_illustration_bookmark_unique",
        ),
        Index("course_illustration_bookmark_learner_course_idx", "user_open_id", "course_slug"),
    )


class CourseQuizAttempt(Base):
    __tablename__ = "course_quiz_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    enrollment_id: Mapped[int] = mapped_column(Integer, nullable=False)
    module_id: Mapped[str] = mapped_column(String(120), nullable=False)
    score: Mapped[int] = mapped_column(Integer, nullable=False)
    passed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    answers: Mapped[dict] = mapped_column(JSON, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)

    # Relationships removed - no FK in DB schema


class CoursePaymentStage(Base):
    __tablename__ = "course_payment_stages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    enrollment_id: Mapped[int] = mapped_column(Integer, nullable=False)
    stage: Mapped[int] = mapped_column(Integer, nullable=False)
    amount_kes: Mapped[int] = mapped_column(Integer, nullable=False)
    payment_status: Mapped[str] = mapped_column(String(32), default="pending", nullable=False)
    paystack_reference: Mapped[Optional[str]] = mapped_column(String(120), unique=True, nullable=True)
    initialized_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    paid_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    last_checked_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    last_error: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint("enrollment_id", "stage", name="course_enrollment_stage_unique"),
    )

    # Relationships removed - no FK in DB schema


class CoursePaymentEvent(Base):
    __tablename__ = "course_payment_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    event_id: Mapped[str] = mapped_column(String(160), unique=True, nullable=False)
    enrollment_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    payment_stage_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    reference: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    event_type: Mapped[str] = mapped_column(String(64), nullable=False)
    transaction_status: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    amount_kes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    currency: Mapped[Optional[str]] = mapped_column(String(8), nullable=True)
    payload: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    received_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    processed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)


class PaymentReconciliationLog(Base):
    __tablename__ = "payment_reconciliation_log"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    stage_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    user_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    action: Mapped[str] = mapped_column(String(32), nullable=False)
    outcome: Mapped[str] = mapped_column(String(32), nullable=False)
    note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    ip: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)

    __table_args__ = (
        Index("payment_reconciliation_log_stage_idx", "stage_id"),
        Index("payment_reconciliation_log_user_idx", "user_open_id"),
    )


class CourseActivePosition(Base):
    __tablename__ = "course_active_positions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    enrollment_id: Mapped[int] = mapped_column(Integer, unique=True, nullable=False)
    module_index: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    lesson_id: Mapped[Optional[str]] = mapped_column(String(180), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    # Relationships removed - no FK in DB schema


class CourseCertificate(Base):
    __tablename__ = "course_certificates"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    enrollment_id: Mapped[int] = mapped_column(Integer, nullable=False)
    certificate_number: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    recipient_name: Mapped[str] = mapped_column(String(160), nullable=False)
    course_title: Mapped[str] = mapped_column(String(180), nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="issued", nullable=False)
    file_key: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    file_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    artifact_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    email_status: Mapped[str] = mapped_column(String(32), default="pending", nullable=False)
    emailed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)

    # Relationships removed - no FK in DB schema


class CourseDeliveryEvent(Base):
    __tablename__ = "course_delivery_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    enrollment_id: Mapped[int] = mapped_column(Integer, nullable=False)
    certificate_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    step: Mapped[str] = mapped_column(String(32), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False)
    recipient_email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    organization_name: Mapped[Optional[str]] = mapped_column(String(180), nullable=True)
    metadata: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )