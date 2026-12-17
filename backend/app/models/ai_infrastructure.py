"""SQLAlchemy models for AI Infrastructure (Provider Abstraction, RAG, Document Processing, Governance).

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
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


# ===== AI Provider Abstraction =====

class AiProvider(Base):
    __tablename__ = "ai_providers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    provider_name: Mapped[str] = mapped_column(
        String(64), nullable=False, unique=True
    )  # 'openai', 'azure', 'anthropic', 'local'
    provider_type: Mapped[str] = mapped_column(
        String(32), nullable=False
    )  # 'llm', 'embedding', 'both'
    base_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    api_key_ref: Mapped[str] = mapped_column(
        String(128), nullable=False
    )  # env var name, not the key itself
    organization: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_default: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_providers_default_idx", "is_default"),
        Index("ai_providers_type_idx", "provider_type"),
    )


class AiModel(Base):
    __tablename__ = "ai_models"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    provider_id: Mapped[int] = mapped_column(Integer, nullable=False)
    model_name: Mapped[str] = mapped_column(String(128), nullable=False)
    model_type: Mapped[str] = mapped_column(
        String(32), nullable=False
    )  # 'chat', 'embedding', 'completion'
    max_tokens: Mapped[int] = mapped_column(Integer, default=4096, nullable=False)
    cost_per_prompt_token: Mapped[int] = mapped_column(
        Integer, default=0, nullable=False
    )  # micros (USD * 1e6)
    cost_per_completion_token: Mapped[int] = mapped_column(
        Integer, default=0, nullable=False
    )  # micros
    capabilities: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )  # ['structured_output', 'vision', 'functions']
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_models_provider_idx", "provider_id"),
        Index("ai_models_type_idx", "model_type"),
        UniqueConstraint(
            "provider_id", "model_name", name="ai_models_provider_model_unique"
        ),
    )


# ===== Prompt Templates & Versioning =====

class AiPromptTemplate(Base):
    __tablename__ = "ai_prompt_templates"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    template_key: Mapped[str] = mapped_column(
        String(128), nullable=False, unique=True
    )  # 'tutor_system', 'lesson_generator', etc.
    template_name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    category: Mapped[str] = mapped_column(
        String(64), nullable=False
    )  # 'system', 'user', 'evaluation'
    framework_type: Mapped[Optional[str]] = mapped_column(
        String(32), nullable=True
    )  # 'CBE', 'CBET', 'UNIVERSITY', null = global
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_prompt_templates_category_idx", "category"),
        Index("ai_prompt_templates_framework_idx", "framework_type"),
    )


class AiPromptTemplateVersion(Base):
    __tablename__ = "ai_prompt_template_versions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    template_id: Mapped[int] = mapped_column(Integer, nullable=False)
    version: Mapped[str] = mapped_column(
        String(32), nullable=False
    )  # '1.0.0', '1.1.0', etc.
    template_text: Mapped[str] = mapped_column(Text, nullable=False)
    variables: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )  # ['{topic}', '{course_slug}', etc.
    is_default: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_prompt_template_versions_template_idx", "template_id"),
        UniqueConstraint(
            "template_id", "version", name="ai_prompt_template_versions_template_version_unique"
        ),
    )


# ===== Document Processing =====

class AiDocumentUpload(Base):
    __tablename__ = "ai_document_uploads"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    institution_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    collection_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    filename: Mapped[str] = mapped_column(String(255), nullable=False)
    original_filename: Mapped[str] = mapped_column(String(255), nullable=False)
    file_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'pdf', 'docx', 'txt', 'pptx'
    file_size: Mapped[int] = mapped_column(Integer, nullable=False)  # bytes
    file_url: Mapped[str] = mapped_column(String(512), nullable=False)
    storage_key: Mapped[str] = mapped_column(String(255), nullable=False)
    mime_type: Mapped[str] = mapped_column(String(128), nullable=False)
    processing_status: Mapped[str] = mapped_column(
        String(32), default="uploaded", nullable=False
    )  # 'uploaded', 'validating', 'scanning', 'extracting', 'chunking', 'embedding', 'indexing', 'ready', 'failed', 'rejected'
    total_chunks: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    indexed_chunks: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    malware_scan_result: Mapped[Optional[str]] = mapped_column(
        String(32), nullable=True
    )  # 'clean', 'infected', 'skipped'
    scanned_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    extracted_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    indexed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_document_uploads_user_idx", "user_open_id"),
        Index("ai_document_uploads_collection_idx", "collection_id"),
        Index("ai_document_uploads_status_idx", "processing_status"),
        Index("ai_document_uploads_type_idx", "file_type"),
    )


# ===== Access Control & Permissions =====

class AiAccessControl(Base):
    __tablename__ = "ai_access_controls"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    resource_type: Mapped[str] = mapped_column(
        String(64), nullable=False
    )  # 'document', 'collection', 'chunk', 'course_lesson'
    resource_id: Mapped[str] = mapped_column(String(128), nullable=False)
    access_level: Mapped[str] = mapped_column(
        String(32), nullable=False
    )  # 'owner', 'institution', 'course', 'public', 'private'
    user_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    institution_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    course_slug: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    granted_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    granted_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    __table_args__ = (
        Index("ai_access_controls_resource_idx", "resource_type", "resource_id"),
        Index("ai_access_controls_user_idx", "user_open_id"),
        Index("ai_access_controls_institution_idx", "institution_id"),
        Index("ai_access_controls_course_idx", "course_slug"),
    )


# ===== AI Governance & Audit =====

class AiGovernanceLog(Base):
    __tablename__ = "ai_governance_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    session_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    action: Mapped[str] = mapped_column(
        String(64), nullable=False
    )  # 'generate', 'retrieve', 'embed', 'validate', 'review'
    target_type: Mapped[str] = mapped_column(
        String(64), nullable=False
    )  # 'lesson', 'document', 'assessment', 'response'
    target_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    prompt_template_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    prompt_template_version: Mapped[Optional[str]] = mapped_column(
        String(32), nullable=True
    )
    model_used: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    prompt_tokens: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    completion_tokens: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    total_tokens: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    estimated_cost_usd: Mapped[Optional[int]] = mapped_column(
        nullable=True
    )  # micros
    source_attribution: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )  # retrieved sources
    hallucination_risk: Mapped[Optional[str]] = mapped_column(
        String(16), nullable=True
    )  # 'low', 'medium', 'high'
    validation_status: Mapped[Optional[str]] = mapped_column(
        String(32), nullable=True
    )  # 'pending', 'passed', 'failed', 'review_required'
    reviewer_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    reviewed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    review_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_governance_logs_user_idx", "user_open_id"),
        Index("ai_governance_logs_session_idx", "session_id"),
        Index("ai_governance_logs_action_idx", "action"),
        Index("ai_governance_logs_target_idx", "target_type", "target_id"),
        Index("ai_governance_logs_validation_idx", "validation_status"),
    )


class AiResponseValidation(Base):
    __tablename__ = "ai_response_validations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    governance_log_id: Mapped[int] = mapped_column(Integer, nullable=False)
    validator_type: Mapped[str] = mapped_column(
        String(32), nullable=False
    )  # 'grounding', 'factuality', 'bias', 'safety', 'curriculum_alignment'
    validation_result: Mapped[str] = mapped_column(
        String(32), nullable=False
    )  # 'passed', 'failed', 'warning'
    confidence_score: Mapped[Optional[int]] = mapped_column(
        Integer, nullable=True
    )  # 0-100
    details: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_response_validations_log_idx", "governance_log_id"),
        Index("ai_response_validations_validator_idx", "validator_type"),
    )
