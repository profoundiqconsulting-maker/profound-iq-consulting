"""SQLAlchemy models for Teacher Workspace & Institutional Management (Prompt 10).

All tables are additive — existing LMS tables (including CareerPath, UniPath,
Psychometrics) are NOT modified. This module implements multi-tenancy with
strict institution isolation.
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
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


# ===== Institutions =====

class AiInstitution(Base):
    __tablename__ = "ai_institutions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_code: Mapped[str] = mapped_column(
        String(32), nullable=False, unique=True
    )
    institution_name: Mapped[str] = mapped_column(String(200), nullable=False)
    institution_type: Mapped[str] = mapped_column(
        String(32), nullable=False
    )  # 'SCHOOL', 'TVET_COLLEGE', 'UNIVERSITY', 'PROFESSIONAL_BODY'
    country: Mapped[str] = mapped_column(String(64), default="Kenya", nullable=False)
    county: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    domain: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    accreditation_body: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    accreditation_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    contact_email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    contact_phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    website_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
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
        Index("ai_institutions_type_idx", "institution_type"),
        Index("ai_institutions_active_idx", "is_active"),
    )


# ===== Campuses =====

class AiCampus(Base):
    __tablename__ = "ai_campuses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    campus_code: Mapped[str] = mapped_column(String(32), nullable=False)
    campus_name: Mapped[str] = mapped_column(String(200), nullable=False)
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    contact_email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    contact_phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_campuses_institution_idx", "institution_id"),
        Index(
            "ai_campuses_campus_code_unique",
            "institution_id",
            "campus_code",
            unique=True,
        ),
    )


# ===== Departments =====

class AiDepartment(Base):
    __tablename__ = "ai_departments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    campus_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    department_code: Mapped[str] = mapped_column(String(32), nullable=False)
    department_name: Mapped[str] = mapped_column(String(200), nullable=False)
    head_of_department_open_id: Mapped[Optional[str]] = mapped_column(
        String(64), nullable=True
    )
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
        Index("ai_departments_institution_idx", "institution_id"),
        Index("ai_departments_campus_idx", "campus_id"),
        Index(
            "ai_departments_dept_code_unique",
            "institution_id",
            "department_code",
            unique=True,
        ),
    )


# ===== Faculties =====

class AiFaculty(Base):
    __tablename__ = "ai_faculties"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    faculty_code: Mapped[str] = mapped_column(String(32), nullable=False)
    faculty_name: Mapped[str] = mapped_column(String(200), nullable=False)
    dean_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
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
        Index("ai_faculties_institution_idx", "institution_id"),
        Index(
            "ai_faculties_faculty_code_unique",
            "institution_id",
            "faculty_code",
            unique=True,
        ),
    )


# ===== Schools =====

class AiSchool(Base):
    __tablename__ = "ai_schools"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    campus_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    school_code: Mapped[str] = mapped_column(String(32), nullable=False)
    school_name: Mapped[str] = mapped_column(String(200), nullable=False)
    principal_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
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
        Index("ai_schools_institution_idx", "institution_id"),
        Index("ai_schools_campus_idx", "campus_id"),
        Index(
            "ai_schools_school_code_unique",
            "institution_id",
            "school_code",
            unique=True,
        ),
    )


# ===== Subjects =====

class AiSubject(Base):
    __tablename__ = "ai_subjects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    subject_code: Mapped[str] = mapped_column(String(32), nullable=False)
    subject_name: Mapped[str] = mapped_column(String(200), nullable=False)
    subject_category: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    # 'CORE', 'OPTIONAL', 'ELECTIVE'
    education_level: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    # 'GRADE_7'..'GRADE_12', 'FORM_1'..'FORM_4'
    is_compulsory: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_subjects_institution_idx", "institution_id"),
        Index(
            "ai_subjects_subject_code_unique",
            "institution_id",
            "subject_code",
            unique=True,
        ),
    )


# ===== Learning Areas =====

class AiLearningArea(Base):
    __tablename__ = "ai_learning_areas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    area_code: Mapped[str] = mapped_column(String(32), nullable=False)
    area_name: Mapped[str] = mapped_column(String(200), nullable=False)
    education_level: Mapped[str] = mapped_column(String(32), nullable=False)
    is_compulsory: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    lessons_per_week: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_learning_areas_institution_idx", "institution_id"),
        Index(
            "ai_learning_areas_area_code_unique",
            "institution_id",
            "area_code",
            unique=True,
        ),
    )


# ===== Programmes =====

class AiProgramme(Base):
    __tablename__ = "ai_programmes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    faculty_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    department_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    programme_code: Mapped[str] = mapped_column(String(32), nullable=False)
    programme_name: Mapped[str] = mapped_column(String(200), nullable=False)
    qualification_level: Mapped[Optional[str]] = mapped_column(
        String(32), nullable=True
    )
    # 'CERTIFICATE', 'DIPLOMA', 'DEGREE', 'CBET'
    duration_months: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    total_credits: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    entry_requirements: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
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
        Index("ai_programmes_institution_idx", "institution_id"),
        Index("ai_programmes_faculty_idx", "faculty_id"),
        Index("ai_programmes_department_idx", "department_id"),
        Index(
            "ai_programmes_programme_code_unique",
            "institution_id",
            "programme_code",
            unique=True,
        ),
    )


# ===== Classes =====

class AiClass(Base):
    __tablename__ = "ai_classes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    campus_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    department_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    programme_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    class_code: Mapped[str] = mapped_column(String(32), nullable=False)
    class_name: Mapped[str] = mapped_column(String(200), nullable=False)
    education_level: Mapped[str] = mapped_column(String(32), nullable=False)
    academic_year: Mapped[str] = mapped_column(String(16), nullable=False)
    term_or_semester: Mapped[str] = mapped_column(String(32), nullable=False)
    class_teacher_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    max_learners: Mapped[int] = mapped_column(Integer, default=50, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_classes_institution_idx", "institution_id"),
        Index("ai_classes_campus_idx", "campus_id"),
        Index(
            "ai_classes_class_code_unique",
            "institution_id",
            "class_code",
            unique=True,
        ),
    )


# ===== Cohorts =====

class AiCohort(Base):
    __tablename__ = "ai_cohorts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    class_id: Mapped[int] = mapped_column(Integer, nullable=False)
    cohort_code: Mapped[str] = mapped_column(String(32), nullable=False)
    cohort_name: Mapped[str] = mapped_column(String(200), nullable=False)
    start_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    end_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_cohorts_class_idx", "class_id"),
        Index(
            "ai_cohorts_cohort_code_unique",
            "class_id",
            "cohort_code",
            unique=True,
        ),
    )


# ===== Class Enrolments =====

class AiClassEnrolment(Base):
    __tablename__ = "ai_class_enrolments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    class_id: Mapped[int] = mapped_column(Integer, nullable=False)
    cohort_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    enrolment_date: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    status: Mapped[str] = mapped_column(
        String(32), default="active", nullable=False
    )
    # 'active', 'completed', 'withdrawn', 'suspended'
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_class_enrolments_class_idx", "class_id"),
        Index("ai_class_enrolments_cohort_idx", "cohort_id"),
        Index("ai_class_enrolments_user_idx", "user_open_id"),
        Index(
            "ai_class_enrolments_user_class_unique",
            "user_open_id",
            "class_id",
            unique=True,
        ),
    )


# ===== Teacher Assignments =====

class AiTeacherAssignment(Base):
    __tablename__ = "ai_teacher_assignments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    class_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    subject_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    teacher_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    assignment_type: Mapped[str] = mapped_column(
        String(32), default="class_teacher", nullable=False
    )
    # 'class_teacher', 'subject_teacher', 'form_teacher'
    academic_year: Mapped[str] = mapped_column(String(16), nullable=False)
    term_or_semester: Mapped[str] = mapped_column(String(32), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_teacher_assignments_institution_idx", "institution_id"),
        Index("ai_teacher_assignments_class_idx", "class_id"),
        Index("ai_teacher_assignments_subject_idx", "subject_id"),
        Index("ai_teacher_assignments_teacher_idx", "teacher_open_id"),
    )


# ===== Learning Schedules =====

class AiLearningSchedule(Base):
    __tablename__ = "ai_learning_schedules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    class_id: Mapped[int] = mapped_column(Integer, nullable=False)
    subject_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    teacher_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    day_of_week: Mapped[str] = mapped_column(String(16), nullable=False)
    # 'MONDAY'..'FRIDAY'
    start_time: Mapped[str] = mapped_column(String(8), nullable=False)  # '08:00'
    end_time: Mapped[str] = mapped_column(String(8), nullable=False)  # '09:00'
    room_number: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    academic_year: Mapped[str] = mapped_column(String(16), nullable=False)
    term_or_semester: Mapped[str] = mapped_column(String(32), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_learning_schedules_class_idx", "class_id"),
        Index("ai_learning_schedules_subject_idx", "subject_id"),
        Index("ai_learning_schedules_teacher_idx", "teacher_open_id"),
    )


# ===== Institution Users (Multi-tenancy) =====

class AiInstitutionUser(Base):
    __tablename__ = "ai_institution_users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    role: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'institution_admin', 'department_head', 'teacher', 'course_creator',
    # 'instructional_designer', 'reviewer', 'learner', 'parent_guardian'
    campus_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    department_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_institution_users_institution_idx", "institution_id"),
        Index("ai_institution_users_user_idx", "user_open_id"),
        Index("ai_institution_users_role_idx", "role"),
        Index(
            "ai_institution_users_user_institution_unique",
            "user_open_id",
            "institution_id",
            unique=True,
        ),
    )


# ===== Teacher Classes (Denormalized for quick access) =====

class AiTeacherClass(Base):
    __tablename__ = "ai_teacher_classes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    teacher_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    class_id: Mapped[int] = mapped_column(Integer, nullable=False)
    subject_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    is_class_teacher: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    academic_year: Mapped[str] = mapped_column(String(16), nullable=False)
    term_or_semester: Mapped[str] = mapped_column(String(32), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_teacher_classes_teacher_idx", "teacher_open_id"),
        Index("ai_teacher_classes_class_idx", "class_id"),
        Index(
            "ai_teacher_classes_teacher_class_unique",
            "teacher_open_id",
            "class_id",
            "subject_id",
            unique=True,
        ),
    )


# ===== Assignments =====

class AiAssignment(Base):
    __tablename__ = "ai_assignments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    class_id: Mapped[int] = mapped_column(Integer, nullable=False)
    subject_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    teacher_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    assignment_type: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'homework', 'classwork', 'project', 'test', 'exam'
    total_points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    passing_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    due_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    instructions: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    rubric_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    # references ai_assessment_rubrics
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_assignments_institution_idx", "institution_id"),
        Index("ai_assignments_class_idx", "class_id"),
        Index("ai_assignments_subject_idx", "subject_id"),
        Index("ai_assignments_teacher_idx", "teacher_open_id"),
    )


# ===== Assignment Submissions =====

class AiAssignmentSubmission(Base):
    __tablename__ = "ai_assignment_submissions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    assignment_id: Mapped[int] = mapped_column(Integer, nullable=False)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    submission_content: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    file_urls: Mapped[list] = mapped_column(JSON, default=[], nullable=False)
    score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    max_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    percentage_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    ai_feedback: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    ai_confidence: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(
        String(32), default="submitted", nullable=False
    )
    # 'submitted', 'graded', 'returned', 'resubmitted'
    submitted_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    graded_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    graded_by_open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_assignment_submissions_assignment_idx", "assignment_id"),
        Index("ai_assignment_submissions_user_idx", "user_open_id"),
        Index("ai_assignment_submissions_status_idx", "status"),
    )


# ===== Learner Performance =====

class AiLearnerPerformance(Base):
    __tablename__ = "ai_learner_performance"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    class_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    user_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    subject_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    assessment_type: Mapped[str] = mapped_column(String(32), nullable=False)
    score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    max_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    percentage_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    grade: Mapped[Optional[str]] = mapped_column(String(16), nullable=True)
    academic_year: Mapped[str] = mapped_column(String(16), nullable=False)
    term_or_semester: Mapped[str] = mapped_column(String(32), nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_learner_performance_institution_idx", "institution_id"),
        Index("ai_learner_performance_class_idx", "class_id"),
        Index("ai_learner_performance_user_idx", "user_open_id"),
        Index("ai_learner_performance_subject_idx", "subject_id"),
    )


# ===== Institutional Analytics =====

class AiInstitutionalAnalytics(Base):
    __tablename__ = "ai_institutional_analytics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    institution_id: Mapped[int] = mapped_column(Integer, nullable=False)
    metric_type: Mapped[str] = mapped_column(String(32), nullable=False)
    # 'learner_progress', 'course_engagement', 'assessment_outcomes',
    # 'competency_development', 'completion_rates', 'teacher_resource_usage',
    # 'curriculum_coverage', 'learning_interventions'
    metric_data: Mapped[dict] = mapped_column(JSON, default={}, nullable=False)
    academic_year: Mapped[str] = mapped_column(String(16), nullable=False)
    term_or_semester: Mapped[str] = mapped_column(String(32), nullable=False)
    generated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    generated_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), nullable=False
    )

    __table_args__ = (
        Index("ai_institutional_analytics_institution_idx", "institution_id"),
        Index("ai_institutional_analytics_type_idx", "metric_type"),
    )
