"""SQLAlchemy models for the Curriculum Framework Engine (CBE / CBET / University).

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


# ===== Curriculum Framework Governance =====

class AiCurriculumCountry(Base):
    __tablename__ = "ai_curriculum_countries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(4), nullable=False, unique=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )


class AiCurriculumFramework(Base):
    __tablename__ = "ai_curriculum_frameworks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    country_id: Mapped[int] = mapped_column(Integer, nullable=False)
    framework_type: Mapped[str] = mapped_column(
        String(32), nullable=False
    )  # 'CBE', 'CBET', 'UNIVERSITY'
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_curriculum_frameworks_country_idx", "country_id"),
        Index("ai_curriculum_frameworks_type_idx", "framework_type"),
    )


class AiCurriculumFrameworkVersion(Base):
    __tablename__ = "ai_curriculum_framework_versions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_id: Mapped[int] = mapped_column(Integer, nullable=False)
    version: Mapped[str] = mapped_column(String(32), nullable=False)
    effective_date: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    expiry_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    approval_status: Mapped[str] = mapped_column(
        String(32), nullable=False
    )  # 'draft', 'pending', 'approved', 'archived'
    approved_by_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    source_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    changelog: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_curriculum_framework_versions_framework_idx", "framework_id"),
        UniqueConstraint(
            "framework_id", "version", name="ai_curriculum_framework_versions_framework_version_unique"
        ),
    )


class AiCurriculumSource(Base):
    __tablename__ = "ai_curriculum_sources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    country_id: Mapped[int] = mapped_column(Integer, nullable=False)
    source_type: Mapped[str] = mapped_column(
        String(32), nullable=False
    )  # 'KICD', 'TVETA', 'CDACC', 'INSTITUTIONAL', 'OTHER'
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    official_document_url: Mapped[Optional[str]] = mapped_column(
        String(512), nullable=True
    )
    is_official: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_curriculum_sources_country_idx", "country_id"),
        Index("ai_curriculum_sources_type_idx", "source_type"),
    )


class AiCurriculumApprovalLog(Base):
    __tablename__ = "ai_curriculum_approval_log"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    target_type: Mapped[str] = mapped_column(String(32), nullable=False)
    target_id: Mapped[int] = mapped_column(Integer, nullable=False)
    action: Mapped[str] = mapped_column(String(32), nullable=False)
    actor_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    actor_name: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    previous_value: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    next_value: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_curriculum_approval_log_target_idx", "target_type", "target_id"),
        Index("ai_curriculum_approval_log_actor_idx", "actor_open_id"),
    )


class AiContentSourceClassification(Base):
    __tablename__ = "ai_content_source_classification"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    content_type: Mapped[str] = mapped_column(String(32), nullable=False)
    content_id: Mapped[int] = mapped_column(Integer, nullable=False)
    source_classification: Mapped[str] = mapped_column(
        String(32), nullable=False
    )  # 'official', 'institutional', 'teacher', 'ai_generated', 'learner'
    framework_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    framework_version_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    verified_by_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    verified_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )

    __table_args__ = (
        UniqueConstraint(
            "content_type", "content_id", name="ai_content_source_classification_content_unique"
        ),
        Index("ai_content_source_classification_framework_idx", "framework_id"),
    )


# ===== CBE Framework — Kenyan School Education =====

class AiCbeEducationLevel(Base):
    __tablename__ = "ai_cbe_education_levels"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_version_id: Mapped[int] = mapped_column(Integer, nullable=False)
    level_code: Mapped[str] = mapped_column(String(32), nullable=False)
    level_name: Mapped[str] = mapped_column(String(120), nullable=False)
    level_category: Mapped[str] = mapped_column(String(32), nullable=False)
    age_range: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    instructional_approach: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_education_levels_version_idx", "framework_version_id"),
        UniqueConstraint(
            "framework_version_id", "level_code", name="ai_cbe_education_levels_level_unique"
        ),
    )


class AiCbeSeniorSchoolPathway(Base):
    __tablename__ = "ai_cbe_senior_school_pathways"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_version_id: Mapped[int] = mapped_column(Integer, nullable=False)
    pathway_code: Mapped[str] = mapped_column(String(32), nullable=False)
    pathway_name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_senior_school_pathways_version_idx", "framework_version_id"),
        UniqueConstraint(
            "framework_version_id", "pathway_code", name="ai_cbe_senior_school_pathways_pathway_unique"
        ),
    )


class AiCbeLearningArea(Base):
    __tablename__ = "ai_cbe_learning_areas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_version_id: Mapped[int] = mapped_column(Integer, nullable=False)
    education_level_id: Mapped[int] = mapped_column(Integer, nullable=False)
    senior_school_pathway_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    area_code: Mapped[str] = mapped_column(String(32), nullable=False)
    area_name: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_compulsory: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    lessons_per_week: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_learning_areas_version_idx", "framework_version_id"),
        Index("ai_cbe_learning_areas_level_idx", "education_level_id"),
        Index("ai_cbe_learning_areas_pathway_idx", "senior_school_pathway_id"),
        UniqueConstraint(
            "framework_version_id", "education_level_id", "area_code",
            name="ai_cbe_learning_areas_area_unique"
        ),
    )


class AiCbeStrand(Base):
    __tablename__ = "ai_cbe_strands"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    learning_area_id: Mapped[int] = mapped_column(Integer, nullable=False)
    strand_code: Mapped[str] = mapped_column(String(32), nullable=False)
    strand_name: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_strands_area_idx", "learning_area_id"),
        UniqueConstraint(
            "learning_area_id", "strand_code", name="ai_cbe_strands_strand_unique"
        ),
    )


class AiCbeSubStrand(Base):
    __tablename__ = "ai_cbe_sub_strands"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    strand_id: Mapped[int] = mapped_column(Integer, nullable=False)
    sub_strand_code: Mapped[str] = mapped_column(String(32), nullable=False)
    sub_strand_name: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_sub_strands_strand_idx", "strand_id"),
        UniqueConstraint(
            "strand_id", "sub_strand_code", name="ai_cbe_sub_strands_sub_strand_unique"
        ),
    )


class AiCbeLearningOutcome(Base):
    __tablename__ = "ai_cbe_learning_outcomes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    sub_strand_id: Mapped[int] = mapped_column(Integer, nullable=False)
    outcome_code: Mapped[str] = mapped_column(String(64), nullable=False)
    outcome_text: Mapped[str] = mapped_column(Text, nullable=False)
    outcome_type: Mapped[str] = mapped_column(String(32), nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_learning_outcomes_sub_strand_idx", "sub_strand_id"),
        UniqueConstraint(
            "sub_strand_id", "outcome_code", name="ai_cbe_learning_outcomes_outcome_unique"
        ),
    )


class AiCbeCompetency(Base):
    __tablename__ = "ai_cbe_competencies"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    learning_outcome_id: Mapped[int] = mapped_column(Integer, nullable=False)
    competency_code: Mapped[str] = mapped_column(String(64), nullable=False)
    competency_name: Mapped[str] = mapped_column(String(200), nullable=False)
    competency_level: Mapped[str] = mapped_column(String(32), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_competencies_outcome_idx", "learning_outcome_id"),
        UniqueConstraint(
            "learning_outcome_id", "competency_code", name="ai_cbe_competencies_competency_unique"
        ),
    )


class AiCbeValue(Base):
    __tablename__ = "ai_cbe_values"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_version_id: Mapped[int] = mapped_column(Integer, nullable=False)
    value_code: Mapped[str] = mapped_column(String(32), nullable=False)
    value_name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_values_version_idx", "framework_version_id"),
        UniqueConstraint(
            "framework_version_id", "value_code", name="ai_cbe_values_value_unique"
        ),
    )


class AiCbePci(Base):
    __tablename__ = "ai_cbe_pcis"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_version_id: Mapped[int] = mapped_column(Integer, nullable=False)
    pci_code: Mapped[str] = mapped_column(String(32), nullable=False)
    pci_name: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_pcis_version_idx", "framework_version_id"),
        UniqueConstraint(
            "framework_version_id", "pci_code", name="ai_cbe_pcis_pci_unique"
        ),
    )


class AiCbeLearningExperience(Base):
    __tablename__ = "ai_cbe_learning_experiences"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    learning_outcome_id: Mapped[int] = mapped_column(Integer, nullable=False)
    experience_code: Mapped[str] = mapped_column(String(64), nullable=False)
    experience_description: Mapped[str] = mapped_column(Text, nullable=False)
    instructional_method: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    suggested_resources: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_learning_experiences_outcome_idx", "learning_outcome_id"),
        UniqueConstraint(
            "learning_outcome_id", "experience_code", name="ai_cbe_learning_experiences_experience_unique"
        ),
    )


class AiCbeAssessmentApproach(Base):
    __tablename__ = "ai_cbe_assessment_approaches"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    learning_outcome_id: Mapped[int] = mapped_column(Integer, nullable=False)
    approach_code: Mapped[str] = mapped_column(String(64), nullable=False)
    approach_name: Mapped[str] = mapped_column(String(160), nullable=False)
    approach_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    assessment_type: Mapped[str] = mapped_column(String(32), nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_assessment_approaches_outcome_idx", "learning_outcome_id"),
        UniqueConstraint(
            "learning_outcome_id", "approach_code", name="ai_cbe_assessment_approaches_approach_unique"
        ),
    )


class AiCbeRubric(Base):
    __tablename__ = "ai_cbe_rubrics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    assessment_approach_id: Mapped[int] = mapped_column(Integer, nullable=False)
    rubric_code: Mapped[str] = mapped_column(String(64), nullable=False)
    rubric_name: Mapped[str] = mapped_column(String(200), nullable=False)
    criteria: Mapped[dict] = mapped_column(JSON, nullable=False)
    performance_levels: Mapped[dict] = mapped_column(JSON, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbe_rubrics_approach_idx", "assessment_approach_id"),
        UniqueConstraint(
            "assessment_approach_id", "rubric_code", name="ai_cbe_rubrics_rubric_unique"
        ),
    )


# ===== CBET Framework — TVET Competency-Based Education =====

class AiCbetQualification(Base):
    __tablename__ = "ai_cbet_qualifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_version_id: Mapped[int] = mapped_column(Integer, nullable=False)
    qualification_code: Mapped[str] = mapped_column(String(64), nullable=False)
    qualification_name: Mapped[str] = mapped_column(String(200), nullable=False)
    qualification_level: Mapped[str] = mapped_column(String(32), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    total_competency_units: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    entry_requirements: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbet_qualifications_version_idx", "framework_version_id"),
        UniqueConstraint(
            "framework_version_id", "qualification_code", name="ai_cbet_qualifications_qualification_unique"
        ),
    )


class AiCbetProgramme(Base):
    __tablename__ = "ai_cbet_programmes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    qualification_id: Mapped[int] = mapped_column(Integer, nullable=False)
    programme_code: Mapped[str] = mapped_column(String(64), nullable=False)
    programme_name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    duration_months: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbet_programmes_qualification_idx", "qualification_id"),
        UniqueConstraint(
            "qualification_id", "programme_code", name="ai_cbet_programmes_programme_unique"
        ),
    )


class AiCbetCompetencyUnit(Base):
    __tablename__ = "ai_cbet_competency_units"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    programme_id: Mapped[int] = mapped_column(Integer, nullable=False)
    unit_code: Mapped[str] = mapped_column(String(64), nullable=False)
    unit_name: Mapped[str] = mapped_column(String(200), nullable=False)
    unit_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    nominal_duration_hours: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbet_competency_units_programme_idx", "programme_id"),
        UniqueConstraint(
            "programme_id", "unit_code", name="ai_cbet_competency_units_unit_unique"
        ),
    )


class AiCbetCompetencyUnitOutcome(Base):
    __tablename__ = "ai_cbet_competency_unit_outcomes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    competency_unit_id: Mapped[int] = mapped_column(Integer, nullable=False)
    outcome_code: Mapped[str] = mapped_column(String(64), nullable=False)
    outcome_text: Mapped[str] = mapped_column(Text, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbet_competency_unit_outcomes_unit_idx", "competency_unit_id"),
        UniqueConstraint(
            "competency_unit_id", "outcome_code", name="ai_cbet_competency_unit_outcomes_outcome_unique"
        ),
    )


class AiCbetPerformanceCriterion(Base):
    __tablename__ = "ai_cbet_performance_criteria"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    unit_outcome_id: Mapped[int] = mapped_column(Integer, nullable=False)
    criterion_code: Mapped[str] = mapped_column(String(64), nullable=False)
    criterion_text: Mapped[str] = mapped_column(Text, nullable=False)
    condition: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    standard: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbet_performance_criteria_outcome_idx", "unit_outcome_id"),
        UniqueConstraint(
            "unit_outcome_id", "criterion_code", name="ai_cbet_performance_criteria_criterion_unique"
        ),
    )


class AiCbetKnowledgeRequirement(Base):
    __tablename__ = "ai_cbet_knowledge_requirements"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    unit_outcome_id: Mapped[int] = mapped_column(Integer, nullable=False)
    knowledge_code: Mapped[str] = mapped_column(String(64), nullable=False)
    knowledge_text: Mapped[str] = mapped_column(Text, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbet_knowledge_requirements_outcome_idx", "unit_outcome_id"),
        UniqueConstraint(
            "unit_outcome_id", "knowledge_code", name="ai_cbet_knowledge_requirements_knowledge_unique"
        ),
    )


class AiCbetPracticalSkill(Base):
    __tablename__ = "ai_cbet_practical_skills"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    unit_outcome_id: Mapped[int] = mapped_column(Integer, nullable=False)
    skill_code: Mapped[str] = mapped_column(String(64), nullable=False)
    skill_name: Mapped[str] = mapped_column(String(200), nullable=False)
    skill_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbet_practical_skills_outcome_idx", "unit_outcome_id"),
        UniqueConstraint(
            "unit_outcome_id", "skill_code", name="ai_cbet_practical_skills_skill_unique"
        ),
    )


class AiCbetTrainingActivity(Base):
    __tablename__ = "ai_cbet_training_activities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    competency_unit_id: Mapped[int] = mapped_column(Integer, nullable=False)
    activity_code: Mapped[str] = mapped_column(String(64), nullable=False)
    activity_name: Mapped[str] = mapped_column(String(200), nullable=False)
    activity_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    duration_hours: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    is_workplace_learning: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbet_training_activities_unit_idx", "competency_unit_id"),
        UniqueConstraint(
            "competency_unit_id", "activity_code", name="ai_cbet_training_activities_activity_unique"
        ),
    )


class AiCbetAssessmentEvidence(Base):
    __tablename__ = "ai_cbet_assessment_evidence"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    competency_unit_id: Mapped[int] = mapped_column(Integer, nullable=False)
    evidence_code: Mapped[str] = mapped_column(String(64), nullable=False)
    evidence_name: Mapped[str] = mapped_column(String(200), nullable=False)
    evidence_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    evidence_type: Mapped[str] = mapped_column(String(32), nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbet_assessment_evidence_unit_idx", "competency_unit_id"),
        UniqueConstraint(
            "competency_unit_id", "evidence_code", name="ai_cbet_assessment_evidence_evidence_unique"
        ),
    )


class AiCbetWorkplaceLearning(Base):
    __tablename__ = "ai_cbet_workplace_learning"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    competency_unit_id: Mapped[int] = mapped_column(Integer, nullable=False)
    workplace_component: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    duration_hours: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    supervisor_requirements: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cbet_workplace_learning_unit_idx", "competency_unit_id"),
    )


# ===== University / Higher Education Framework =====

class AiUniversityInstitution(Base):
    __tablename__ = "ai_university_institutions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    country_id: Mapped[int] = mapped_column(Integer, nullable=False)
    institution_code: Mapped[str] = mapped_column(String(32), nullable=False)
    institution_name: Mapped[str] = mapped_column(String(200), nullable=False)
    institution_type: Mapped[str] = mapped_column(String(32), nullable=False)
    accreditation_body: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_university_institutions_country_idx", "country_id"),
        UniqueConstraint(
            "country_id", "institution_code", name="ai_university_institutions_institution_unique"
        ),
    )


class AiUniversityFaculty(Base):
    __tablename__ = "ai_university_faculties"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    faculty_code: Mapped[str] = mapped_column(String(32), nullable=False)
    faculty_name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_university_faculties_institution_idx", "institution_id"),
        UniqueConstraint(
            "institution_id", "faculty_code", name="ai_university_faculties_faculty_unique"
        ),
    )


class AiUniversityQualificationLevel(Base):
    __tablename__ = "ai_university_qualification_levels"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_version_id: Mapped[int] = mapped_column(Integer, nullable=False)
    level_code: Mapped[str] = mapped_column(String(32), nullable=False)
    level_name: Mapped[str] = mapped_column(String(120), nullable=False)
    minimum_credits: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_university_qualification_levels_version_idx", "framework_version_id"),
        UniqueConstraint(
            "framework_version_id", "level_code", name="ai_university_qualification_levels_level_unique"
        ),
    )


class AiUniversityProgramme(Base):
    __tablename__ = "ai_university_programmes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    faculty_id: Mapped[int] = mapped_column(Integer, nullable=False)
    qualification_level_id: Mapped[int] = mapped_column(Integer, nullable=False)
    programme_code: Mapped[str] = mapped_column(String(64), nullable=False)
    programme_name: Mapped[str] = mapped_column(String(200), nullable=False)
    qualification_awarded: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    total_credits: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    duration_years: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    entry_requirements: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_university_programmes_institution_idx", "institution_id"),
        Index("ai_university_programmes_faculty_idx", "faculty_id"),
        Index("ai_university_programmes_level_idx", "qualification_level_id"),
        UniqueConstraint(
            "institution_id", "programme_code", name="ai_university_programmes_programme_unique"
        ),
    )


class AiUniversityCourseUnit(Base):
    __tablename__ = "ai_university_course_units"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    programme_id: Mapped[int] = mapped_column(Integer, nullable=False)
    course_code: Mapped[str] = mapped_column(String(32), nullable=False)
    course_name: Mapped[str] = mapped_column(String(200), nullable=False)
    course_title: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    credit_value: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    workload_hours: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    year_level: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    semester: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    is_core: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_university_course_units_programme_idx", "programme_id"),
        UniqueConstraint(
            "programme_id", "course_code", name="ai_university_course_units_course_unique"
        ),
    )


class AiUniversityCourseOutcome(Base):
    __tablename__ = "ai_university_course_outcomes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    course_unit_id: Mapped[int] = mapped_column(Integer, nullable=False)
    outcome_code: Mapped[str] = mapped_column(String(64), nullable=False)
    outcome_text: Mapped[str] = mapped_column(Text, nullable=False)
    bloom_level: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_university_course_outcomes_course_idx", "course_unit_id"),
        UniqueConstraint(
            "course_unit_id", "outcome_code", name="ai_university_course_outcomes_outcome_unique"
        ),
    )


class AiUniversityTopic(Base):
    __tablename__ = "ai_university_topics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    course_unit_id: Mapped[int] = mapped_column(Integer, nullable=False)
    topic_code: Mapped[str] = mapped_column(String(64), nullable=False)
    topic_name: Mapped[str] = mapped_column(String(200), nullable=False)
    topic_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    estimated_hours: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_university_topics_course_idx", "course_unit_id"),
        UniqueConstraint(
            "course_unit_id", "topic_code", name="ai_university_topics_topic_unique"
        ),
    )


class AiUniversityTeachingActivity(Base):
    __tablename__ = "ai_university_teaching_activities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    topic_id: Mapped[int] = mapped_column(Integer, nullable=False)
    activity_code: Mapped[str] = mapped_column(String(64), nullable=False)
    activity_name: Mapped[str] = mapped_column(String(200), nullable=False)
    activity_type: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    duration_hours: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_university_teaching_activities_topic_idx", "topic_id"),
        UniqueConstraint(
            "topic_id", "activity_code", name="ai_university_teaching_activities_activity_unique"
        ),
    )


class AiUniversityAssessmentMethod(Base):
    __tablename__ = "ai_university_assessment_methods"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    course_unit_id: Mapped[int] = mapped_column(Integer, nullable=False)
    method_code: Mapped[str] = mapped_column(String(64), nullable=False)
    method_name: Mapped[str] = mapped_column(String(160), nullable=False)
    method_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    assessment_type: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    weight_percentage: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_university_assessment_methods_course_idx", "course_unit_id"),
        UniqueConstraint(
            "course_unit_id", "method_code", name="ai_university_assessment_methods_method_unique"
        ),
    )


class AiUniversityProgrammeOutcome(Base):
    __tablename__ = "ai_university_programme_outcomes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    programme_id: Mapped[int] = mapped_column(Integer, nullable=False)
    outcome_code: Mapped[str] = mapped_column(String(64), nullable=False)
    outcome_text: Mapped[str] = mapped_column(Text, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_university_programme_outcomes_programme_idx", "programme_id"),
        UniqueConstraint(
            "programme_id", "outcome_code", name="ai_university_programme_outcomes_outcome_unique"
        ),
    )


class AiUniversityGraduationRequirement(Base):
    __tablename__ = "ai_university_graduation_requirements"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    programme_id: Mapped[int] = mapped_column(Integer, nullable=False)
    requirement_code: Mapped[str] = mapped_column(String(64), nullable=False)
    requirement_name: Mapped[str] = mapped_column(String(200), nullable=False)
    requirement_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_mandatory: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_university_graduation_requirements_programme_idx", "programme_id"),
        UniqueConstraint(
            "programme_id", "requirement_code", name="ai_university_graduation_requirements_requirement_unique"
        ),
    )
