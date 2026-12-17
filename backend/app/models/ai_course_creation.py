"""SQLAlchemy models for AI Course Creation & Commercialization Studio (Prompt 8).

All tables are additive — existing LMS tables are NOT modified.
"""

from datetime import datetime
from typing import Optional
from sqlalchemy import (
    Integer,
    String,
    Text,
    DateTime,
    Boolean,
    JSON,
    Index,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


# ===== Course Creation Projects =====

class AiCourseCreationProject(Base):
    __tablename__ = "ai_course_creation_projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    creator_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    institution_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    course_title: Mapped[str] = mapped_column(String(200), nullable=False)
    subtitle: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    subject: Mapped[str] = mapped_column(String(120), nullable=False)
    target_audience: Mapped[str] = mapped_column(String(200), nullable=False)
    education_level: Mapped[str] = mapped_column(String(64), nullable=False)
    country: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    curriculum_framework: Mapped[Optional[str]] = mapped_column(
        String(32), nullable=True
    )  # 'CBE', 'CBET', 'UNIVERSITY', 'PROFESSIONAL', null
    framework_version_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    learning_objectives: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    expected_outcomes: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    duration_weeks: Mapped[int] = mapped_column(Integer, default=8, nullable=False)
    num_modules: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    lessons_per_module: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    delivery_format: Mapped[str] = mapped_column(
        String(32), default="online", nullable=False
    )
    assessment_requirements: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    certificate_requirements: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    prerequisites: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    # Workflow stage: 'brief', 'structure', 'lessons', 'quality_review', 'human_editing', 'approval', 'commercial_packaging', 'published'
    workflow_stage: Mapped[str] = mapped_column(
        String(32), default="brief", nullable=False
    )
    status: Mapped[str] = mapped_column(
        String(32), default="draft", nullable=False
    )  # 'draft', 'submitted', 'approved', 'published', 'archived'
    is_commercial: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    course_slug: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_course_projects_creator_idx", "creator_open_id"),
        Index("ai_course_projects_stage_idx", "workflow_stage"),
        Index("ai_course_projects_status_idx", "status"),
        Index("ai_course_projects_slug_idx", "course_slug"),
    )


# ===== Course Creation Modules =====

class AiCourseCreationModule(Base):
    __tablename__ = "ai_course_creation_modules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_id: Mapped[int] = mapped_column(Integer, nullable=False)
    module_number: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    learning_outcomes: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    estimated_hours: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_ai_generated: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_course_modules_project_idx", "project_id"),
        Index("ai_course_modules_position_idx", "project_id", "position"),
    )


# ===== Course Creation Lessons =====

class AiCourseCreationLesson(Base):
    __tablename__ = "ai_course_creation_lessons"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    module_id: Mapped[int] = mapped_column(Integer, nullable=False)
    lesson_number: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    learning_outcomes: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    duration_minutes: Mapped[int] = mapped_column(Integer, default=30, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_ai_generated: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_editable: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_course_lessons_module_idx", "module_id"),
        Index("ai_course_lessons_position_idx", "module_id", "position"),
    )


# ===== Course Creation Content =====

class AiCourseCreationContent(Base):
    __tablename__ = "ai_course_creation_content"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    lesson_id: Mapped[int] = mapped_column(Integer, nullable=False)
    content_type: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'introduction', 'development', 'examples', 'case_studies', 'activities',
    # 'practical_exercises', 'quizzes', 'assignments', 'projects', 'capstone', 'summary'
    title: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    examples: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    case_studies: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    activities: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    practical_exercises: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    quizzes: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    assignments: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    projects: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    capstone_assessment: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    certification_criteria: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    is_editable: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_course_content_lesson_idx", "lesson_id"),
        Index("ai_course_content_type_idx", "content_type"),
    )


# ===== Course Learning Materials =====

class AiCourseLearningMaterial(Base):
    __tablename__ = "ai_course_learning_materials"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_id: Mapped[int] = mapped_column(Integer, nullable=False)
    module_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    lesson_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    material_type: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'learner_guide', 'instructor_guide', 'slides', 'workbook', 'notes', 'worksheet',
    # 'case_study', 'flashcards', 'video_script', 'audio_script', 'practical_project'
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    content: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    file_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    file_type: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    target_audience: Mapped[str] = mapped_column(
        String(32), default="learner", nullable=False
    )  # 'learner', 'instructor', 'both'
    is_editable: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_course_materials_project_idx", "project_id"),
        Index("ai_course_materials_module_idx", "module_id"),
        Index("ai_course_materials_lesson_idx", "lesson_id"),
        Index("ai_course_materials_type_idx", "material_type"),
    )


# ===== Course Quality Reviews =====

class AiCourseQualityReview(Base):
    __tablename__ = "ai_course_quality_reviews"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_id: Mapped[int] = mapped_column(Integer, nullable=False)
    reviewer_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    review_type: Mapped[str] = mapped_column(
        String(32), default="ai", nullable=False
    )  # 'ai', 'human'
    overall_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)  # 0-100
    outcome_alignment: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    completeness: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    accuracy: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    readability: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    content_consistency: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    lesson_progression: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    assessment_alignment: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    duplication_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    source_quality: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    citation_quality: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    practical_relevance: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    strengths: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    weaknesses: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    recommendations: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    required_changes: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    is_editable: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    status: Mapped[str] = mapped_column(
        String(32), default="draft", nullable=False
    )  # 'draft', 'submitted', 'approved', 'rejected'
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_course_quality_project_idx", "project_id"),
        Index("ai_course_quality_reviewer_idx", "reviewer_open_id"),
        Index("ai_course_quality_status_idx", "status"),
    )


# ===== Course Commercial Settings =====

class AiCourseCommercialSetting(Base):
    __tablename__ = "ai_course_commercial_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_id: Mapped[int] = mapped_column(Integer, nullable=False)
    price: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="KES", nullable=False)
    promotional_price: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    coupon_code: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    coupon_discount_percent: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    coupon_valid_until: Mapped[Optional[datetime]] = mapped_column(
        DateTime, nullable=True
    )
    free_preview: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    free_preview_lessons: Mapped[int] = mapped_column(
        Integer, default=0, nullable=False
    )
    access_duration_days: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    subscription_eligible: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    certificate_eligible: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    visibility: Mapped[str] = mapped_column(
        String(32), default="public", nullable=False
    )  # 'public', 'private', 'institution', 'hidden'
    sales_page_content: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    marketing_copy: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    seo_metadata: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    faq_content: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    email_campaign_drafts: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    preview_lesson_ids: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_course_commercial_project_idx", "project_id"),
        Index("ai_course_commercial_project_unique", "project_id", unique=True),
    )


# ===== Course Publishing =====

class AiCoursePublishing(Base):
    __tablename__ = "ai_course_publishing"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_id: Mapped[int] = mapped_column(Integer, nullable=False)
    catalog_item_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    course_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    version: Mapped[str] = mapped_column(String(32), nullable=False)
    # '1.0', '1.1', '2.0', etc.
    is_active: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    published_by_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    published_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    approved_by_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    publish_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    content_snapshot: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_course_publishing_project_idx", "project_id"),
        Index("ai_course_publishing_slug_idx", "course_slug"),
        Index("ai_course_publishing_project_version_unique", "project_id", "version", unique=True),
    )


# ===== Course Versions =====

class AiCourseVersion(Base):
    __tablename__ = "ai_course_versions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    publishing_id: Mapped[int] = mapped_column(Integer, nullable=False)
    version: Mapped[str] = mapped_column(String(32), nullable=False)
    change_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    changed_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    changed_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    content_snapshot: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    is_frozen: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    # true = published version, cannot be modified
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_course_versions_publishing_idx", "publishing_id"),
        Index(
            "ai_course_versions_publishing_version_unique",
            "publishing_id",
            "version",
            unique=True,
        ),
    )


# ===== Course Analytics =====

class AiCourseAnalytics(Base):
    __tablename__ = "ai_course_analytics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_id: Mapped[int] = mapped_column(Integer, nullable=False)
    course_slug: Mapped[str] = mapped_column(String(120), nullable=False)
    date: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    course_views: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    enrolments: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    paid_enrolments: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    gross_revenue: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    # in currency minor units
    discounts: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    refunds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    fees: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    net_revenue: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    completion_rate: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    # 0-100
    learner_feedback: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_course_analytics_project_idx", "project_id"),
        Index("ai_course_analytics_slug_date_idx", "course_slug", "date"),
    )
