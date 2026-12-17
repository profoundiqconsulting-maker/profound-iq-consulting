"""SQLAlchemy models for AI Pathway & Tertiary Course Guidance (Prompt 9).

All tables are additive — existing LMS tables (including CareerPath, UniPath,
Psychometrics) are NOT modified. This module consumes data from protected
modules through read-only interfaces only.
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


# ===== Learner Profile for Pathway Guidance =====

class AiPathwayProfile(Base):
    __tablename__ = "ai_pathway_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    institution_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    current_level: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'GRADE_7', 'GRADE_8', 'GRADE_9', 'FORM_4', 'SENIOR_SCHOOL_COMPLETE'
    transition_type: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'junior_to_senior', 'senior_to_tertiary'
    academic_performance: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    subject_results: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    assessment_trends: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    practical_project_performance: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    cbe_competency_evidence: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    psychometric_insights: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    # read-only from Psychometrics module
    learning_interests: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    career_aspirations: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    learner_preferences: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    senior_school_pathway: Mapped[Optional[str]] = mapped_column(
        String(32), nullable=True
    )
    # 'STEM', 'SOCIAL_SCIENCES', 'ARTS_SPORTS_SCIENCE'
    subjects_studied: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    academic_grades: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    competency_profile: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    institution_preferences: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    profile_complete: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_pathway_profiles_user_idx", "user_open_id"),
        Index("ai_pathway_profiles_transition_idx", "transition_type"),
        Index("ai_pathway_profiles_level_idx", "current_level"),
    )


# ===== Senior School Pathways =====

class AiSeniorSchoolPathway(Base):
    __tablename__ = "ai_senior_school_pathways"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    pathway_code: Mapped[str] = mapped_column(String(16), nullable=False, unique=True)
    # 'STEM', 'SOCIAL_SCIENCES', 'ARTS_SPORTS_SCIENCE'
    pathway_name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    focus_areas: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    core_subjects: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    optional_subjects: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    entry_requirements: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    career_directions: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_senior_school_pathways_code_unique", "pathway_code", unique=True),
    )


# ===== Pathway Recommendations =====

class AiPathwayRecommendation(Base):
    __tablename__ = "ai_pathway_recommendations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    profile_id: Mapped[int] = mapped_column(Integer, nullable=False)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    recommended_pathway: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    # 'STEM', 'SOCIAL_SCIENCES', 'ARTS_SPORTS_SCIENCE'
    alternative_pathways: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    suitability_explanations: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    subject_combinations: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    preparation_recommendations: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    career_directions: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    evaluation_criteria: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    # academic performance, competencies, psychometric, interests, aspirations
    confidence_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    # 0-100
    is_single_score_basis: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    # must be false per requirements
    report_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    # references ai_guidance_reports
    status: Mapped[str] = mapped_column(
        String(32), default="draft", nullable=False
    )
    # 'draft', 'submitted', 'accepted', 'archived'
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_pathway_recommendations_profile_idx", "profile_id"),
        Index("ai_pathway_recommendations_user_idx", "user_open_id"),
        Index("ai_pathway_recommendations_pathway_idx", "recommended_pathway"),
        Index("ai_pathway_recommendations_status_idx", "status"),
    )


# ===== Tertiary Institutions =====

class AiTertiaryInstitution(Base):
    __tablename__ = "ai_tertiary_institutions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_code: Mapped[str] = mapped_column(
        String(32), nullable=False, unique=True
    )
    institution_name: Mapped[str] = mapped_column(String(200), nullable=False)
    institution_type: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'UNIVERSITY', 'TVET_COLLEGE', 'TVET_VTC', 'PROFESSIONAL_BODY'
    country: Mapped[str] = mapped_column(String(64), default="Kenya", nullable=False)
    county: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    accreditation_body: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    # 'KUCCPS', 'TVETA', 'TVET CDACC', 'CUE', professional body
    is_accredited: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    accreditation_number: Mapped[Optional[str]] = mapped_column(
        String(100), nullable=True
    )
    programmes_offered: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    contact_info: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    website_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    is_verified: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    # verified against official sources
    source_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    # official document URL
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_tertiary_institutions_type_idx", "institution_type"),
        Index("ai_tertiary_institutions_accredited_idx", "is_accredited"),
        Index("ai_tertiary_institutions_verified_idx", "is_verified"),
    )


# ===== Tertiary Programmes =====

class AiTertiaryProgramme(Base):
    __tablename__ = "ai_tertiary_programmes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    programme_code: Mapped[str] = mapped_column(String(32), nullable=False)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    programme_name: Mapped[str] = mapped_column(String(200), nullable=False)
    qualification_level: Mapped[str] = mapped_column(
        String(32), nullable=False
    )
    # 'DEGREE', 'DIPLOMA', 'CERTIFICATE', 'CBET', 'PROFESSIONAL'
    programme_type: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'UNIVERSITY', 'TVET', 'PROFESSIONAL'
    duration: Mapped[str] = mapped_column(String(32), nullable=False)
    # '4 years', '3 years', '2 years', '1 year', '6 months'
    entry_requirements: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    # versioned by admission cycle
    cluster_requirements: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    # where applicable (KUCCPS clusters)
    subject_requirements: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    minimum_grades: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    prerequisites: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    career_directions: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    tuition_fees: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    # by academic year, not fabricated
    is_accredited: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    accreditation_body: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    is_verified: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    # verified against official sources
    source_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    # official document URL
    admission_cycle: Mapped[str] = mapped_column(
        String(32), nullable=False
    )
    # versioned by admission cycle
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index(
            "ai_tertiary_programmes_programme_unique",
            "programme_code",
            "institution_id",
            "admission_cycle",
            unique=True,
        ),
        Index("ai_tertiary_programmes_institution_idx", "institution_id"),
        Index("ai_tertiary_programmes_level_idx", "qualification_level"),
        Index("ai_tertiary_programmes_type_idx", "programme_type"),
        Index("ai_tertiary_programmes_cycle_idx", "admission_cycle"),
        Index("ai_tertiary_programmes_verified_idx", "is_verified"),
    )


# ===== Programme Eligibility Checking =====

class AiProgrammeEligibility(Base):
    __tablename__ = "ai_programme_eligibility"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    profile_id: Mapped[int] = mapped_column(Integer, nullable=False)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    programme_id: Mapped[int] = mapped_column(Integer, nullable=False)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    eligibility_state: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'eligible', 'potentially_eligible', 'not_currently_eligible', 'insufficient_information'
    academic_eligibility: Mapped[str] = mapped_column(String(32), nullable=False)
    subject_requirement_met: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    cluster_requirement_met: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    minimum_grade_met: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    prerequisite_met: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    psychometric_alignment: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    # read-only from Psychometrics
    interest_alignment: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    competency_alignment: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    career_alignment: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    missing_requirements: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    recommendations: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    confidence_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    # 0-100
    admission_cycle: Mapped[str] = mapped_column(String(32), nullable=False)
    is_psychometric_substitution: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    # must be false — never confuse psychometric with academic eligibility
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_programme_eligibility_profile_idx", "profile_id"),
        Index("ai_programme_eligibility_user_idx", "user_open_id"),
        Index("ai_programme_eligibility_programme_idx", "programme_id"),
        Index("ai_programme_eligibility_institution_idx", "institution_id"),
        Index("ai_programme_eligibility_state_idx", "eligibility_state"),
        Index("ai_programme_eligibility_cycle_idx", "admission_cycle"),
    )


# ===== Preparation Plans =====

class AiPreparationPlan(Base):
    __tablename__ = "ai_preparation_plans"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    profile_id: Mapped[int] = mapped_column(Integer, nullable=False)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    transition_type: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'junior_to_senior', 'senior_to_tertiary'
    target_pathway_or_programme: Mapped[Optional[str]] = mapped_column(
        String(200), nullable=True
    )
    subject_preparation: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    competency_development: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    career_exploration: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    entry_requirement_gaps: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    subject_improvement: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    bridging_opportunities: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    application_preparation: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    funding_scholarship_research: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    alternative_pathways: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    linked_lms_resources: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    # links to existing LMS courses/resources
    timeline: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    status: Mapped[str] = mapped_column(
        String(32), default="active", nullable=False
    )
    # 'active', 'completed', 'archived'
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_preparation_plans_profile_idx", "profile_id"),
        Index("ai_preparation_plans_user_idx", "user_open_id"),
        Index("ai_preparation_plans_transition_idx", "transition_type"),
        Index("ai_preparation_plans_status_idx", "status"),
    )


# ===== Guidance Reports =====

class AiGuidanceReport(Base):
    __tablename__ = "ai_guidance_reports"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    profile_id: Mapped[int] = mapped_column(Integer, nullable=False)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    report_type: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'junior_to_senior', 'senior_to_tertiary', 'comprehensive'
    academic_profile: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    psychometric_insights: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    competency_profile: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    interests_and_aspirations: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    recommended_pathways: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    recommendation_explanations: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    eligibility_analysis: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    alternative_options: Mapped[list] = mapped_column(
        JSON, default=[], nullable=False
    )
    identified_gaps: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    preparation_plan: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    parent_guardian_guidance: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    teacher_observations: Mapped[dict] = mapped_column(
        JSON, default={}, nullable=False
    )
    is_downloadable: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    file_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    file_type: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    # 'pdf', 'docx'
    status: Mapped[str] = mapped_column(
        String(32), default="draft", nullable=False
    )
    # 'draft', 'generated', 'shared', 'archived'
    generated_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    generated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_guidance_reports_profile_idx", "profile_id"),
        Index("ai_guidance_reports_user_idx", "user_open_id"),
        Index("ai_guidance_reports_type_idx", "report_type"),
        Index("ai_guidance_reports_status_idx", "status"),
    )


# ===== Saved Programmes =====

class AiSavedProgramme(Base):
    __tablename__ = "ai_saved_programmes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    programme_id: Mapped[int] = mapped_column(Integer, nullable=False)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    saved_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    __table_args__ = (
        Index(
            "ai_saved_programmes_user_programme_unique",
            "user_open_id",
            "programme_id",
            unique=True,
        ),
        Index("ai_saved_programmes_user_idx", "user_open_id"),
    )


# ===== Guardian/Teacher Access Control =====

class AiGuardianAccess(Base):
    __tablename__ = "ai_guardian_access"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    # the learner/minor
    guardian_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    # parent/guardian or teacher
    guardian_type: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'parent', 'guardian', 'teacher', 'career_counsellor'
    access_level: Mapped[str] = mapped_column(
        String(32), default="limited", nullable=False
    )
    # 'limited', 'full', 'reports_only'
    consent_given: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    consent_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    age_appropriate: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )
    # privacy protections for minors
    can_view_reports: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    can_view_private_conversations: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    # must be false — never expose private tutor conversations
    granted_by_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    granted_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_guardian_access_user_idx", "user_open_id"),
        Index("ai_guardian_access_guardian_idx", "guardian_open_id"),
        Index("ai_guardian_access_type_idx", "guardian_type"),
        Index("ai_guardian_access_active_idx", "is_active"),
    )
