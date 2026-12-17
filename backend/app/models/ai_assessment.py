from datetime import datetime
from typing import Optional
from sqlalchemy import (
    Integer,
    String,
    Text,
    DateTime,
    JSON,
    Index,
    func,
    Boolean,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class AiAssessmentEvidence(Base):
    __tablename__ = "ai_assessment_evidence"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    assessment_type: Mapped[str] = mapped_column(String(32), nullable=False)
    competency_id: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    lesson_id: Mapped[Optional[str]] = mapped_column(String(180), nullable=True)
    evidence_data: Mapped[dict] = mapped_column(JSON, nullable=False)
    score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    max_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    ai_feedback: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_assessment_evidence_user_idx", "user_open_id"),
        Index("ai_assessment_evidence_competency_idx", "competency_id"),
    )


# ===== AI Assessment Engine — Question Banks & Questions =====

class AiAssessmentQuestionBank(Base):
    __tablename__ = "ai_assessment_question_banks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'CBE', 'CBET', 'UNIVERSITY'
    framework_version_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    competency_id: Mapped[str] = mapped_column(String(64), nullable=False)
    competency_code: Mapped[str] = mapped_column(String(64), nullable=False)
    bank_name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    question_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    difficulty_distribution: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)  # {easy: n, medium: n, hard: n}
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_assessment_question_banks_competency_idx", "competency_id"),
        Index("ai_assessment_question_banks_framework_idx", "framework_type", "framework_version_id"),
    )


class AiAssessmentQuestion(Base):
    __tablename__ = "ai_assessment_questions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    bank_id: Mapped[int] = mapped_column(Integer, nullable=False)
    question_code: Mapped[str] = mapped_column(String(64), nullable=False)
    question_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'multiple_choice', 'multiple_select', 'true_false', 'matching', 'fill_in_blanks', 'short_answer', 'structured', 'essay', 'numerical', 'case_study', 'scenario', 'practical', 'authentic'
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    options: Mapped[list] = mapped_column(JSON, default=[], nullable=False)  # For MCQ, multiple_select, matching
    correct_answer: Mapped[dict] = mapped_column(JSON, nullable=False)  # The correct answer(s)
    explanation: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # Explanation for the correct answer
    difficulty: Mapped[str] = mapped_column(String(16), nullable=False)  # 'easy', 'medium', 'hard'
    bloom_level: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)  # 'remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'
    points: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    time_limit_seconds: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)  # Optional time limit per question
    learning_outcome_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)  # References CBE learning outcome or CBET unit outcome
    competency_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)  # References competency
    tags: Mapped[list] = mapped_column(JSON, default=[], nullable=False)  # Tags for categorization
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_assessment_questions_bank_idx", "bank_id"),
        Index("ai_assessment_questions_type_idx", "question_type"),
        Index("ai_assessment_questions_difficulty_idx", "difficulty"),
        Index("ai_assessment_questions_competency_idx", "competency_id"),
    )


# ===== AI Assessment Templates =====

class AiAssessmentTemplate(Base):
    __tablename__ = "ai_assessment_templates"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'CBE', 'CBET', 'UNIVERSITY'
    framework_version_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    template_name: Mapped[str] = mapped_column(String(200), nullable=False)
    template_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    assessment_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'formative', 'summative', 'diagnostic', 'practice'
    question_types: Mapped[list] = mapped_column(JSON, default=[], nullable=False)  # Allowed question types
    question_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    total_points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    time_limit_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)  # Optional time limit
    passing_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    difficulty_mix: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)  # {easy: n, medium: n, hard: n}
    is_randomized: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)  # Question order randomization
    is_adaptive: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)  # Adaptive difficulty
    allow_retakes: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    max_attempts: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    instructions: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # Assessment instructions for learners
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_assessment_templates_framework_idx", "framework_type", "framework_version_id"),
        Index("ai_assessment_templates_type_idx", "assessment_type"),
    )


# ===== AI Assessment Instances =====

class AiAssessmentInstance(Base):
    __tablename__ = "ai_assessment_instances"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    template_id: Mapped[int] = mapped_column(Integer, nullable=False)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    course_slug: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    competency_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    instance_name: Mapped[str] = mapped_column(String(200), nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="draft", nullable=False)  # 'draft', 'active', 'submitted', 'graded', 'archived'
    total_points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    earned_points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    percentage_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    passed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    time_limit_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    submitted_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    graded_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    attempts_used: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    max_attempts: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    ai_generated: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    ai_feedback: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # Overall AI feedback
    ai_recommendations: Mapped[list] = mapped_column(JSON, default=[], nullable=False)  # AI-generated recommendations
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_assessment_instances_template_idx", "template_id"),
        Index("ai_assessment_instances_user_idx", "user_open_id"),
        Index("ai_assessment_instances_status_idx", "status"),
        Index("ai_assessment_instances_competency_idx", "competency_id"),
    )


# ===== AI Assessment Attempts (per question) =====

class AiAssessmentAttempt(Base):
    __tablename__ = "ai_assessment_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    instance_id: Mapped[int] = mapped_column(Integer, nullable=False)
    question_id: Mapped[int] = mapped_column(Integer, nullable=False)
    question_code: Mapped[str] = mapped_column(String(64), nullable=False)
    question_type: Mapped[str] = mapped_column(String(32), nullable=False)
    learner_answer: Mapped[dict] = mapped_column(JSON, nullable=False)  # The learner's answer
    correct_answer: Mapped[dict] = mapped_column(JSON, nullable=False)  # The correct answer
    is_correct: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    points_earned: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    points_possible: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    time_spent_seconds: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    ai_feedback: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # AI-generated feedback for this answer
    ai_confidence: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)  # AI confidence in grading (0-100)
    attempt_number: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_assessment_attempts_instance_idx", "instance_id"),
        Index("ai_assessment_attempts_question_idx", "question_id"),
    )


# ===== AI Assessment Rubrics =====

class AiAssessmentRubric(Base):
    __tablename__ = "ai_assessment_rubrics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'CBE', 'CBET', 'UNIVERSITY'
    framework_version_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    competency_id: Mapped[str] = mapped_column(String(64), nullable=False)
    rubric_name: Mapped[str] = mapped_column(String(200), nullable=False)
    rubric_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    total_points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    passing_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_assessment_rubrics_competency_idx", "competency_id"),
        Index("ai_assessment_rubrics_framework_idx", "framework_type", "framework_version_id"),
    )


# ===== AI Assessment Rubric Criteria =====

class AiAssessmentRubricCriterion(Base):
    __tablename__ = "ai_assessment_rubric_criteria"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    rubric_id: Mapped[int] = mapped_column(Integer, nullable=False)
    criterion_code: Mapped[str] = mapped_column(String(64), nullable=False)
    criterion_name: Mapped[str] = mapped_column(String(200), nullable=False)
    criterion_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    weight: Mapped[int] = mapped_column(Integer, default=1, nullable=False)  # Weight in the overall rubric
    max_points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_assessment_rubric_criteria_rubric_idx", "rubric_id"),
    )


# ===== AI Assessment Rubric Performance Levels =====

class AiAssessmentRubricPerformanceLevel(Base):
    __tablename__ = "ai_assessment_rubric_performance_levels"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    criterion_id: Mapped[int] = mapped_column(Integer, nullable=False)
    level_code: Mapped[str] = mapped_column(String(32), nullable=False)  # 'novice', 'developing', 'proficient', 'advanced'
    level_name: Mapped[str] = mapped_column(String(100), nullable=False)
    level_description: Mapped[str] = mapped_column(Text, nullable=False)
    min_points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    max_points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    feedback_template: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # Template for feedback at this level
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_assessment_rubric_performance_levels_criterion_idx", "criterion_id"),
    )


# ===== AI Adaptive Learning Paths =====

class AiAdaptiveLearningPath(Base):
    __tablename__ = "ai_adaptive_learning_paths"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    course_slug: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    competency_id: Mapped[str] = mapped_column(String(64), nullable=False)
    competency_code: Mapped[str] = mapped_column(String(64), nullable=False)
    current_mastery_level: Mapped[str] = mapped_column(String(32), default="not_yet_understood", nullable=False)  # 'not_yet_understood', 'emerging', 'developing', 'proficient', 'advanced'
    current_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)  # 0-100
    target_mastery_level: Mapped[str] = mapped_column(String(32), default="proficient", nullable=False)
    confidence_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)  # 0-100, AI confidence in mastery assessment
    attempts_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    last_assessed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_adaptive_learning_paths_user_idx", "user_open_id"),
        Index("ai_adaptive_learning_paths_competency_idx", "competency_id"),
    )


# ===== AI Remediation Recommendations =====

class AiRemediationRecommendation(Base):
    __tablename__ = "ai_remediation_recommendations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    competency_id: Mapped[str] = mapped_column(String(64), nullable=False)
    recommendation_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'explanation', 'lesson', 'practice', 'revision', 'guided_exercise', 'teacher_support'
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    content_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)  # URL to lesson/practice content
    content_type: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)  # 'lesson', 'quiz', 'video', 'document', 'exercise'
    priority: Mapped[int] = mapped_column(Integer, default=1, nullable=False)  # 1=highest, 5=lowest
    estimated_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)  # Estimated time to complete
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_remediation_recommendations_user_competency_idx", "user_open_id", "competency_id"),
        Index("ai_remediation_recommendations_user_idx", "user_open_id"),
        Index("ai_remediation_recommendations_type_idx", "recommendation_type"),
    )


# ===== AI Teaching Intelligence Studio — Scheme of Work =====

class AiTeachingSchemeOfWork(Base):
    __tablename__ = "ai_teaching_schemes_of_work"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    framework_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'CBE', 'CBET', 'UNIVERSITY'
    framework_version_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    country_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    education_level_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    learning_area_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    senior_school_pathway_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    strand_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    sub_strand_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    competency_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    scheme_name: Mapped[str] = mapped_column(String(200), nullable=False)
    academic_year: Mapped[str] = mapped_column(String(16), nullable=False)
    term_or_semester: Mapped[str] = mapped_column(String(32), nullable=False)  # 'term_1', 'term_2', 'term_3', 'semester_1', 'semester_2', 'year'
    teaching_weeks: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    lessons_per_week: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    start_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    end_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="draft", nullable=False)  # 'draft', 'submitted', 'approved', 'published', 'archived'
    total_hours: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_approved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    approved_by_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_teaching_sow_framework_idx", "framework_type", "framework_version_id"),
        Index("ai_teaching_sow_competency_idx", "competency_id"),
        Index("ai_teaching_sow_status_idx", "status"),
        Index("ai_teaching_sow_user_idx", "created_by_open_id"),
    )


class AiTeachingSchemeWeek(Base):
    __tablename__ = "ai_teaching_scheme_weeks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    scheme_id: Mapped[int] = mapped_column(Integer, nullable=False)
    week_number: Mapped[int] = mapped_column(Integer, nullable=False)
    week_start_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    week_end_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    week_title: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    weekly_theme: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    total_hours: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_teaching_scheme_weeks_scheme_idx", "scheme_id"),
        Index("ai_teaching_scheme_weeks_week_idx", "scheme_id", "week_number"),
    )


class AiTeachingSchemeLesson(Base):
    __tablename__ = "ai_teaching_scheme_lessons"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    week_id: Mapped[int] = mapped_column(Integer, nullable=False)
    lesson_number: Mapped[int] = mapped_column(Integer, nullable=False)
    lesson_title: Mapped[str] = mapped_column(String(200), nullable=False)
    lesson_objectives: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    learning_outcome_ids: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    competency_ids: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    strand_ids: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    sub_strand_ids: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    key_inquiry_questions: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    core_competencies: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    values: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    pcis: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    learning_experiences: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    resources: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    assessment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    reflection_remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    duration_minutes: Mapped[int] = mapped_column(Integer, default=40, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_teaching_scheme_lessons_week_idx", "week_id"),
        Index("ai_teaching_scheme_lessons_lesson_idx", "scheme_id", "lesson_number"),
    )


# ===== AI Teaching Lesson Plans =====

class AiTeachingLessonPlan(Base):
    __tablename__ = "ai_teaching_lesson_plans"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    scheme_week_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    scheme_lesson_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    framework_type: Mapped[str] = mapped_column(String(32), nullable=False)
    framework_version_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    competency_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    lesson_title: Mapped[str] = mapped_column(String(200), nullable=False)
    lesson_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    grade_or_level: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    subject_or_learning_area: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    duration_minutes: Mapped[int] = mapped_column(Integer, default=40, nullable=False)
    teaching_methodology: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)  # 'inquiry_based', 'project_based', 'experiential', 'collaborative', 'direct_instruction'
    prerequisite_knowledge: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    lesson_objectives: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    learning_outcome_ids: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    introduction: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    lesson_development: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    teacher_activities: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    learner_activities: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    learning_resources: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    differentiated_instruction: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    assessment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    reflection: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    follow_up_activities: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_editable: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_teaching_lesson_plans_week_idx", "scheme_week_id"),
        Index("ai_teaching_lesson_plans_scheme_lesson_idx", "scheme_lesson_id"),
        Index("ai_teaching_lesson_plans_competency_idx", "competency_id"),
    )


# ===== AI Teaching Resources =====

class AiTeachingResource(Base):
    __tablename__ = "ai_teaching_resources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    lesson_plan_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    framework_type: Mapped[str] = mapped_column(String(32), nullable=False)
    competency_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    resource_title: Mapped[str] = mapped_column(String(200), nullable=False)
    resource_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'teacher_notes', 'learner_notes', 'worksheet', 'practical_activity', 'demonstration', 'case_study', 'group_activity', 'discussion_prompt', 'slides', 'handout', 'homework', 'revision_material'
    resource_content: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    file_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    file_type: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    file_size: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    target_audience: Mapped[str] = mapped_column(String(32), default="teacher", nullable=False)  # 'teacher', 'learner', 'both'
    difficulty_level: Mapped[str] = mapped_column(String(32), default="medium", nullable=False)
    estimated_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    is_editable: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_teaching_resources_lesson_plan_idx", "lesson_plan_id"),
        Index("ai_teaching_resources_competency_idx", "competency_id"),
        Index("ai_teaching_resources_type_idx", "resource_type"),
    )


# ===== AI Authentic Assessment Studio =====

class AiAuthenticAssessment(Base):
    __tablename__ = "ai_authentic_assessments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    framework_type: Mapped[str] = mapped_column(String(32), nullable=False)
    framework_version_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    competency_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    competency_code: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    assessment_title: Mapped[str] = mapped_column(String(200), nullable=False)
    assessment_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'project', 'portfolio', 'practical_demonstration', 'observation', 'oral_presentation', 'case_study', 'research_investigation', 'collaborative_assignment', 'product_based', 'fieldwork', 'workplace_simulation', 'capstone_project'
    assessment_description: Mapped[str] = mapped_column(Text, nullable=False)
    learning_outcome_ids: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    competency_ids: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    task_instructions: Mapped[str] = mapped_column(Text, nullable=False)
    resources_required: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    duration_minutes: Mapped[int] = mapped_column(Integer, default=60, nullable=False)
    total_points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    passing_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_group_work: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    max_group_size: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_authentic_assessments_competency_idx", "competency_id"),
        Index("ai_authentic_assessments_type_idx", "assessment_type"),
    )


class AiAuthenticAssessmentSubmission(Base):
    __tablename__ = "ai_authentic_assessment_submissions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    assessment_id: Mapped[int] = mapped_column(Integer, nullable=False)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    submission_content: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    file_urls: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    max_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    percentage_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    ai_feedback: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    ai_confidence: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="submitted", nullable=False)  # 'submitted', 'graded', 'archived'
    submitted_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    graded_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("ai_authentic_assessment_submissions_assessment_idx", "assessment_id"),
        Index("ai_authentic_assessment_submissions_user_idx", "user_open_id"),
    )


# ===== AI Teaching Assessment Analysis =====

class AiTeachingAssessmentAnalysis(Base):
    __tablename__ = "ai_teaching_assessment_analysis"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    assessment_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)  # learner
    course_slug: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    competency_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    analysis_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'individual', 'class', 'competency', 'assessment', 'termly'
    analysis_data: Mapped[dict] = mapped_column(JSON, nullable=False)
    common_misconceptions: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    areas_requiring_reteaching: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    learners_needing_support: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    recommendations: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    generated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    is_advisory: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    __table_args__ = (
        Index("ai_teaching_assessment_analysis_assessment_idx", "assessment_id"),
        Index("ai_teaching_assessment_analysis_user_idx", "user_open_id"),
        Index("ai_teaching_assessment_analysis_competency_idx", "competency_id"),
    )


# ===== AI Teaching Reports =====

class AiTeachingReport(Base):
    __tablename__ = "ai_teaching_reports"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    report_type: Mapped[str] = mapped_column(String(32), nullable=False)  # 'individual', 'class', 'learning_area', 'termly', 'institutional'
    course_slug: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    competency_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    report_title: Mapped[str] = mapped_column(String(200), nullable=False)
    report_content: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    generated_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    generated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    is_approved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    approved_by_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    file_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    file_type: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)  # 'pdf', 'docx', 'xlsx'

    __table_args__ = (
        Index("ai_teaching_reports_type_idx", "report_type"),
        Index("ai_teaching_reports_user_idx", "generated_by_open_id"),
    )
