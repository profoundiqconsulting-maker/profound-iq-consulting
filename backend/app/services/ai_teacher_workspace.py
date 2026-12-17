"""Teacher Workspace & Institutional Management Service (Prompt 10).

Provides comprehensive teacher and institutional management:
- Teacher dashboard, classes, learners, progress monitoring
- Scheme of work, lesson planning, teaching resources
- Assessment creation, question banks, assignment management, marking
- Rubric management, learner performance reports, remediation recommendations
- Class management: classes, cohorts, subjects, learning areas, programmes
- Institutional management: institutions, campuses, departments, faculties, schools
- Multi-tenancy: strict institution isolation
- Institutional analytics
- Role-based permissions

All tables are additive — existing LMS tables are NOT modified.
CareerPath, UniPath, Psychometrics are protected — read-only access only.
"""

import json
import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import SessionLocal
from app.models import (
    AiAssignment,
    AiAssignmentSubmission,
    AiCampus,
    AiClass,
    AiClassEnrolment,
    AiCohort,
    AiDepartment,
    AiFaculty,
    AiInstitution,
    AiInstitutionUser,
    AiInstitutionalAnalytics,
    AiLearnerPerformance,
    AiLearningArea,
    AiLearningSchedule,
    AiProgramme,
    AiSchool,
    AiSubject,
    AiTeacherAssignment,
    AiTeacherClass,
    AiTeacherResource,
)
from app.models.ai_assessment import AiAssessmentRubric
from app.services.ai_service import AIRequest, ModelConfig
from app.services.ai_service import get_ai_service as get_ai_service_func

settings = get_settings()
logger = logging.getLogger(__name__)

# ===== Role Hierarchy =====

ROLE_HIERARCHY = {
    "platform_admin": 100,
    "institution_admin": 80,
    "department_head": 60,
    "teacher": 40,
    "course_creator": 35,
    "instructional_designer": 30,
    "reviewer": 25,
    "learner": 10,
    "parent_guardian": 5,
}

ROLE_PERMISSIONS = {
    "platform_admin": [
        "manage_institutions",
        "manage_users",
        "view_all_analytics",
        "manage_roles",
        "view_all_reports",
    ],
    "institution_admin": [
        "manage_institution",
        "manage_campuses",
        "manage_departments",
        "manage_teachers",
        "manage_learners",
        "view_institution_analytics",
        "manage_classes",
        "manage_programmes",
    ],
    "department_head": [
        "manage_department",
        "manage_department_teachers",
        "view_department_analytics",
        "manage_department_classes",
    ],
    "teacher": [
        "manage_assigned_classes",
        "manage_assigned_learners",
        "create_assignments",
        "grade_assignments",
        "view_learner_progress",
        "create_teaching_resources",
        "manage_scheme_of_work",
        "manage_lesson_plans",
    ],
    "course_creator": [
        "create_courses",
        "manage_course_content",
        "view_course_analytics",
    ],
    "instructional_designer": [
        "design_curriculum",
        "create_learning_materials",
        "review_course_design",
    ],
    "reviewer": [
        "review_content",
        "approve_content",
        "view_review_reports",
    ],
    "learner": [
        "view_own_progress",
        "submit_assignments",
        "access_courses",
    ],
    "parent_guardian": [
        "view_child_progress",
        "view_child_reports",
    ],
}

ALLOWED_ROLES = list(ROLE_HIERARCHY.keys())


class AiTeacherWorkspaceService:
    """Core Teacher Workspace & Institutional Management service."""

    def __init__(
        self,
        db: Session,
        user_open_id: str,
        ai_service: Optional[Any] = None,
        governance_service: Optional[Any] = None,
    ):
        self.db = db
        self.user_open_id = user_open_id
        self.ai_service = ai_service
        self.governance_service = governance_service

    async def _ensure_services(self):
        if self.ai_service is None:
            self.ai_service = await get_ai_service_func(self.db, self.user_open_id)

    # ===== Permission Helpers =====

    def _get_user_roles(self) -> List[Dict[str, Any]]:
        """Get all roles for the current user across institutions."""
        users = (
            self.db.query(AiInstitutionUser)
            .filter(
                AiInstitutionUser.user_open_id == self.user_open_id,
                AiInstitutionUser.is_active == True,
            )
            .all()
        )
        return [
            {
                "institution_id": u.institution_id,
                "role": u.role,
                "campus_id": u.campus_id,
                "department_id": u.department_id,
                "is_primary": u.is_primary,
            }
            for u in users
        ]

    def _get_user_institutions(self) -> List[int]:
        """Get institution IDs the user belongs to."""
        users = self._get_user_roles()
        return list(set(u["institution_id"] for u in users))

    def _has_role(self, role: str, institution_id: Optional[int] = None) -> bool:
        """Check if user has a specific role (optionally at an institution)."""
        users = self._get_user_roles()
        for u in users:
            if u["role"] == role:
                if institution_id is None or u["institution_id"] == institution_id:
                    return True
        return False

    def _get_role_level(self, role: str) -> int:
        """Get the numeric level of a role."""
        return ROLE_HIERARCHY.get(role, 0)

    def _can_access_institution(self, institution_id: int) -> bool:
        """Check if user can access data at the given institution."""
        user_institutions = self._get_user_institutions()
        return institution_id in user_institutions

    def _log_audit(
        self,
        action: str,
        target_type: str,
        target_id: str,
        metadata: Optional[Dict[str, Any]] = None,
    ):
        """Write an audit log entry."""
        from app.models.ai_audit import AiAuditLog

        audit = AiAuditLog(
            actor_open_id=self.user_open_id,
            action=action,
            target_type=target_type,
            target_id=target_id,
            metadata=metadata or {},
            ip_address=None,
            user_agent=None,
        )
        self.db.add(audit)
        self.db.commit()

    # ===== Institution Management =====

    async def create_institution(
        self,
        institution_code: str,
        institution_name: str,
        institution_type: str,
        country: str = "Kenya",
        county: Optional[str] = None,
        domain: Optional[str] = None,
        accreditation_body: Optional[str] = None,
        accreditation_number: Optional[str] = None,
        contact_email: Optional[str] = None,
        contact_phone: Optional[str] = None,
        address: Optional[str] = None,
        website_url: Optional[str] = None,
        subscription_tier: str = "basic",
    ) -> Dict[str, Any]:
        """Create a new institution (platform admin only)."""

        if not self._has_role("platform_admin"):
            raise PermissionError(
                "Only platform administrators can create institutions"
            )

        institution = AiInstitution(
            institution_code=institution_code,
            institution_name=institution_name,
            institution_type=institution_type,
            country=country,
            county=county,
            domain=domain,
            accreditation_body=accreditation_body,
            accreditation_number=accreditation_number,
            contact_email=contact_email,
            contact_phone=contact_phone,
            address=address,
            website_url=website_url,
            subscription_tier=subscription_tier,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(institution)
        self.db.commit()
        self.db.refresh(institution)

        # Auto-assign creator as institution admin
        ai_institution_user = AiInstitutionUser(
            institution_id=institution.id,
            user_open_id=self.user_open_id,
            role="institution_admin",
            is_primary=True,
            is_active=True,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(ai_institution_user)
        self.db.commit()

        self._log_audit(
            action="create_institution",
            target_type="institution",
            target_id=str(institution.id),
            metadata={"institution_name": institution_name, "institution_type": institution_type},
        )

        return {
            "institution_id": institution.id,
            "institution_code": institution.institution_code,
            "institution_name": institution.institution_name,
            "institution_type": institution.institution_type,
            "country": institution.country,
            "subscription_tier": institution.subscription_tier,
            "is_active": institution.is_active,
            "created_at": institution.created_at.isoformat(),
        }

    async def list_institutions(self) -> List[Dict[str, Any]]:
        """List institutions accessible to the current user."""

        user_institutions = self._get_user_institutions()
        if not user_institutions:
            # If user has no institution mapping, check if platform admin
            if self._has_role("platform_admin"):
                institutions = self.db.query(AiInstitution).all()
            else:
                return []
        else:
            institutions = (
                self.db.query(AiInstitution)
                .filter(AiInstitution.id.in_(user_institutions))
                .all()
            )

        return [
            {
                "institution_id": i.id,
                "institution_code": i.institution_code,
                "institution_name": i.institution_name,
                "institution_type": i.institution_type,
                "country": i.country,
                "county": i.county,
                "domain": i.domain,
                "accreditation_body": i.accreditation_body,
                "subscription_tier": i.subscription_tier,
                "is_active": i.is_active,
                "created_at": i.created_at.isoformat(),
            }
            for i in institutions
        ]

    async def get_institution(self, institution_id: int) -> Optional[Dict[str, Any]]:
        """Get institution details (access controlled)."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")

        institution = (
            self.db.query(AiInstitution)
            .filter(AiInstitution.id == institution_id)
            .first()
        )
        if not institution:
            return None

        return {
            "institution_id": institution.id,
            "institution_code": institution.institution_code,
            "institution_name": institution.institution_name,
            "institution_type": institution.institution_type,
            "country": institution.country,
            "county": institution.county,
            "domain": institution.domain,
            "accreditation_body": institution.accreditation_body,
            "accreditation_number": institution.accreditation_number,
            "contact_email": institution.contact_email,
            "contact_phone": institution.contact_phone,
            "address": institution.address,
            "website_url": institution.website_url,
            "is_active": institution.is_active,
            "subscription_tier": institution.subscription_tier,
            "created_by_open_id": institution.created_by_open_id,
            "created_at": institution.created_at.isoformat(),
            "updated_at": institution.updated_at.isoformat(),
        }

    # ===== Campus Management =====

    async def create_campus(
        self,
        institution_id: int,
        campus_code: str,
        campus_name: str,
        address: Optional[str] = None,
        contact_email: Optional[str] = None,
        contact_phone: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Create a campus (institution admin only)."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")
        if not self._has_role("institution_admin", institution_id):
            raise PermissionError("Only institution admins can create campuses")

        campus = AiCampus(
            institution_id=institution_id,
            campus_code=campus_code,
            campus_name=campus_name,
            address=address,
            contact_email=contact_email,
            contact_phone=contact_phone,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(campus)
        self.db.commit()
        self.db.refresh(campus)

        self._log_audit(
            action="create_campus",
            target_type="campus",
            target_id=str(campus.id),
            metadata={"institution_id": institution_id, "campus_name": campus_name},
        )

        return {
            "campus_id": campus.id,
            "institution_id": campus.institution_id,
            "campus_code": campus.campus_code,
            "campus_name": campus.campus_name,
            "address": campus.address,
            "contact_email": campus.contact_email,
            "contact_phone": campus.contact_phone,
            "is_active": campus.is_active,
            "created_at": campus.created_at.isoformat(),
        }

    async def list_campuses(self, institution_id: int) -> List[Dict[str, Any]]:
        """List campuses for an institution."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")

        campuses = (
            self.db.query(AiCampus)
            .filter(AiCampus.institution_id == institution_id)
            .all()
        )

        return [
            {
                "campus_id": c.id,
                "institution_id": c.institution_id,
                "campus_code": c.campus_code,
                "campus_name": c.campus_name,
                "address": c.address,
                "contact_email": c.contact_email,
                "contact_phone": c.contact_phone,
                "is_active": c.is_active,
                "created_at": c.created_at.isoformat(),
            }
            for c in campuses
        ]

    # ===== Department Management =====

    async def create_department(
        self,
        institution_id: int,
        department_code: str,
        department_name: str,
        campus_id: Optional[int] = None,
        head_of_department_open_id: Optional[str] = None,
        description: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Create a department (institution admin only)."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")
        if not self._has_role("institution_admin", institution_id):
            raise PermissionError("Only institution admins can create departments")

        department = AiDepartment(
            institution_id=institution_id,
            campus_id=campus_id,
            department_code=department_code,
            department_name=department_name,
            head_of_department_open_id=head_of_department_open_id,
            description=description,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(department)
        self.db.commit()
        self.db.refresh(department)

        self._log_audit(
            action="create_department",
            target_type="department",
            target_id=str(department.id),
            metadata={"institution_id": institution_id, "department_name": department_name},
        )

        return {
            "department_id": department.id,
            "institution_id": department.institution_id,
            "campus_id": department.campus_id,
            "department_code": department.department_code,
            "department_name": department.department_name,
            "head_of_department_open_id": department.head_of_department_open_id,
            "description": department.description,
            "is_active": department.is_active,
        }

    async def list_departments(self, institution_id: int) -> List[Dict[str, Any]]:
        """List departments for an institution."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")

        departments = (
            self.db.query(AiDepartment)
            .filter(AiDepartment.institution_id == institution_id)
            .all()
        )

        return [
            {
                "department_id": d.id,
                "institution_id": d.institution_id,
                "campus_id": d.campus_id,
                "department_code": d.department_code,
                "department_name": d.department_name,
                "head_of_department_open_id": d.head_of_department_open_id,
                "description": d.description,
                "is_active": d.is_active,
            }
            for d in departments
        ]

    # ===== Subject Management =====

    async def create_subject(
        self,
        institution_id: int,
        subject_code: str,
        subject_name: str,
        subject_category: Optional[str] = None,
        education_level: Optional[str] = None,
        is_compulsory: bool = False,
    ) -> Dict[str, Any]:
        """Create a subject (institution admin or department head)."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")
        if not self._has_role("institution_admin", institution_id) and not self._has_role(
            "department_head", institution_id
        ):
            raise PermissionError(
                "Only institution admins or department heads can create subjects"
            )

        subject = AiSubject(
            institution_id=institution_id,
            subject_code=subject_code,
            subject_name=subject_name,
            subject_category=subject_category,
            education_level=education_level,
            is_compulsory=is_compulsory,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(subject)
        self.db.commit()
        self.db.refresh(subject)

        self._log_audit(
            action="create_subject",
            target_type="subject",
            target_id=str(subject.id),
            metadata={"institution_id": institution_id, "subject_name": subject_name},
        )

        return {
            "subject_id": subject.id,
            "institution_id": subject.institution_id,
            "subject_code": subject.subject_code,
            "subject_name": subject.subject_name,
            "subject_category": subject.subject_category,
            "education_level": subject.education_level,
            "is_compulsory": subject.is_compulsory,
            "is_active": subject.is_active,
        }

    async def list_subjects(self, institution_id: int) -> List[Dict[str, Any]]:
        """List subjects for an institution."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")

        subjects = (
            self.db.query(AiSubject)
            .filter(AiSubject.institution_id == institution_id)
            .all()
        )

        return [
            {
                "subject_id": s.id,
                "institution_id": s.institution_id,
                "subject_code": s.subject_code,
                "subject_name": s.subject_name,
                "subject_category": s.subject_category,
                "education_level": s.education_level,
                "is_compulsory": s.is_compulsory,
                "is_active": s.is_active,
            }
            for s in subjects
        ]

    # ===== Class Management =====

    async def create_class(
        self,
        institution_id: int,
        class_code: str,
        class_name: str,
        education_level: str,
        academic_year: str,
        term_or_semester: str,
        campus_id: Optional[int] = None,
        department_id: Optional[int] = None,
        programme_id: Optional[int] = None,
        class_teacher_open_id: Optional[str] = None,
        max_learners: int = 50,
    ) -> Dict[str, Any]:
        """Create a class (institution admin or department head)."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")
        if not self._has_role("institution_admin", institution_id) and not self._has_role(
            "department_head", institution_id
        ):
            raise PermissionError(
                "Only institution admins or department heads can create classes"
            )

        class_obj = AiClass(
            institution_id=institution_id,
            campus_id=campus_id,
            department_id=department_id,
            programme_id=programme_id,
            class_code=class_code,
            class_name=class_name,
            education_level=education_level,
            academic_year=academic_year,
            term_or_semester=term_or_semester,
            class_teacher_open_id=class_teacher_open_id,
            max_learners=max_learners,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(class_obj)
        self.db.commit()
        self.db.refresh(class_obj)

        self._log_audit(
            action="create_class",
            target_type="class",
            target_id=str(class_obj.id),
            metadata={"institution_id": institution_id, "class_name": class_name},
        )

        return {
            "class_id": class_obj.id,
            "institution_id": class_obj.institution_id,
            "campus_id": class_obj.campus_id,
            "department_id": class_obj.department_id,
            "programme_id": class_obj.programme_id,
            "class_code": class_obj.class_code,
            "class_name": class_obj.class_name,
            "education_level": class_obj.education_level,
            "academic_year": class_obj.academic_year,
            "term_or_semester": class_obj.term_or_semester,
            "class_teacher_open_id": class_obj.class_teacher_open_id,
            "max_learners": class_obj.max_learners,
            "is_active": class_obj.is_active,
        }

    async def list_classes(self, institution_id: int) -> List[Dict[str, Any]]:
        """List classes for an institution."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")

        classes = (
            self.db.query(AiClass)
            .filter(AiClass.institution_id == institution_id)
            .all()
        )

        return [
            {
                "class_id": c.id,
                "institution_id": c.institution_id,
                "campus_id": c.campus_id,
                "department_id": c.department_id,
                "programme_id": c.programme_id,
                "class_code": c.class_code,
                "class_name": c.class_name,
                "education_level": c.education_level,
                "academic_year": c.academic_year,
                "term_or_semester": c.term_or_semester,
                "class_teacher_open_id": c.class_teacher_open_id,
                "max_learners": c.max_learners,
                "is_active": c.is_active,
            }
            for c in classes
        ]

    async def enrol_learner(
        self,
        class_id: int,
        user_open_id: str,
        cohort_id: Optional[int] = None,
    ) -> Dict[str, Any]:
        """Enrol a learner in a class."""

        class_obj = (
            self.db.query(AiClass).filter(AiClass.id == class_id).first()
        )
        if not class_obj:
            raise ValueError(f"Class {class_id} not found")

        if not self._can_access_institution(class_obj.institution_id):
            raise PermissionError(
                f"No access to institution {class_obj.institution_id}"
            )

        # Check if already enrolled
        existing = (
            self.db.query(AiClassEnrolment)
            .filter(
                AiClassEnrolment.class_id == class_id,
                AiClassEnrolment.user_open_id == user_open_id,
            )
            .first()
        )
        if existing:
            return {
                "enrolment_id": existing.id,
                "class_id": existing.class_id,
                "user_open_id": existing.user_open_id,
                "status": existing.status,
                "message": "Already enrolled",
            }

        enrolment = AiClassEnrolment(
            class_id=class_id,
            cohort_id=cohort_id,
            user_open_id=user_open_id,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(enrolment)
        self.db.commit()
        self.db.refresh(enrolment)

        self._log_audit(
            action="enrol_learner",
            target_type="class_enrolment",
            target_id=str(enrolment.id),
            metadata={"class_id": class_id, "user_open_id": user_open_id},
        )

        return {
            "enrolment_id": enrolment.id,
            "class_id": enrolment.class_id,
            "cohort_id": enrolment.cohort_id,
            "user_open_id": enrolment.user_open_id,
            "status": enrolment.status,
            "enrolment_date": enrolment.enrolment_date.isoformat(),
        }

    async def list_class_learners(self, class_id: int) -> List[Dict[str, Any]]:
        """List learners enrolled in a class."""

        class_obj = (
            self.db.query(AiClass).filter(AiClass.id == class_id).first()
        )
        if not class_obj:
            raise ValueError(f"Class {class_id} not found")

        if not self._can_access_institution(class_obj.institution_id):
            raise PermissionError(
                f"No access to institution {class_obj.institution_id}"
            )

        enrolments = (
            self.db.query(AiClassEnrolment)
            .filter(
                AiClassEnrolment.class_id == class_id,
                AiClassEnrolment.is_active == True,
            )
            .all()
        )

        return [
            {
                "enrolment_id": e.id,
                "class_id": e.class_id,
                "cohort_id": e.cohort_id,
                "user_open_id": e.user_open_id,
                "status": e.status,
                "enrolment_date": e.enrolment_date.isoformat(),
            }
            for e in enrolments
        ]

    # ===== Teacher Assignments =====

    async def assign_teacher(
        self,
        institution_id: int,
        teacher_open_id: str,
        class_id: Optional[int] = None,
        subject_id: Optional[int] = None,
        assignment_type: str = "subject_teacher",
        academic_year: str = "",
        term_or_semester: str = "",
    ) -> Dict[str, Any]:
        """Assign a teacher to a class/subject (institution admin only)."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")
        if not self._has_role("institution_admin", institution_id):
            raise PermissionError("Only institution admins can assign teachers")

        assignment = AiTeacherAssignment(
            institution_id=institution_id,
            class_id=class_id,
            subject_id=subject_id,
            teacher_open_id=teacher_open_id,
            assignment_type=assignment_type,
            academic_year=academic_year,
            term_or_semester=term_or_semester,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(assignment)
        self.db.commit()
        self.db.refresh(assignment)

        # Also create denormalized teacher class record
        teacher_class = AiTeacherClass(
            teacher_open_id=teacher_open_id,
            class_id=class_id or 0,
            subject_id=subject_id,
            is_class_teacher=assignment_type == "class_teacher",
            academic_year=academic_year,
            term_or_semester=term_or_semester,
        )
        self.db.add(teacher_class)
        self.db.commit()

        self._log_audit(
            action="assign_teacher",
            target_type="teacher_assignment",
            target_id=str(assignment.id),
            metadata={
                "institution_id": institution_id,
                "teacher_open_id": teacher_open_id,
                "assignment_type": assignment_type,
            },
        )

        return {
            "assignment_id": assignment.id,
            "institution_id": assignment.institution_id,
            "class_id": assignment.class_id,
            "subject_id": assignment.subject_id,
            "teacher_open_id": assignment.teacher_open_id,
            "assignment_type": assignment.assignment_type,
            "academic_year": assignment.academic_year,
            "term_or_semester": assignment.term_or_semester,
            "is_active": assignment.is_active,
        }

    async def list_teacher_assignments(
        self,
        institution_id: int,
        teacher_open_id: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """List teacher assignments."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")

        query = self.db.query(AiTeacherAssignment).filter(
            AiTeacherAssignment.institution_id == institution_id
        )
        if teacher_open_id:
            query = query.filter(AiTeacherAssignment.teacher_open_id == teacher_open_id)

        assignments = query.all()
        return [
            {
                "assignment_id": a.id,
                "institution_id": a.institution_id,
                "class_id": a.class_id,
                "subject_id": a.subject_id,
                "teacher_open_id": a.teacher_open_id,
                "assignment_type": a.assignment_type,
                "academic_year": a.academic_year,
                "term_or_semester": a.term_or_semester,
                "is_active": a.is_active,
            }
            for a in assignments
        ]

    # ===== Teacher Dashboard =====

    async def get_teacher_dashboard(self) -> Dict[str, Any]:
        """Get teacher dashboard data (teacher's assigned classes, learners, resources)."""

        user_roles = self._get_user_roles()
        if not any(r["role"] in ("teacher", "institution_admin", "department_head") for r in user_roles):
            # Check if user has any institution mapping at all
            if not user_roles:
                return {
                    "teacher_open_id": self.user_open_id,
                    "assigned_classes": [],
                    "learner_count": 0,
                    "resource_count": 0,
                    "assignment_count": 0,
                    "message": "No teacher assignments found",
                }

        # Get teacher's classes
        teacher_classes = (
            self.db.query(AiTeacherClass)
            .filter(AiTeacherClass.teacher_open_id == self.user_open_id)
            .all()
        )

        class_ids = [tc.class_id for tc in teacher_classes if tc.class_id > 0]

        # Get learner counts per class
        class_details = []
        total_learners = 0
        for tc in teacher_classes:
            if tc.class_id <= 0:
                continue
            class_obj = (
                self.db.query(AiClass).filter(AiClass.id == tc.class_id).first()
            )
            if not class_obj:
                continue

            learner_count = (
                self.db.query(AiClassEnrolment)
                .filter(
                    AiClassEnrolment.class_id == tc.class_id,
                    AiClassEnrolment.is_active == True,
                )
                .count()
            )
            total_learners += learner_count

            class_details.append(
                {
                    "class_id": tc.class_id,
                    "class_name": class_obj.class_name if class_obj else "Unknown",
                    "class_code": class_obj.class_code if class_obj else "",
                    "subject_id": tc.subject_id,
                    "is_class_teacher": tc.is_class_teacher,
                    "academic_year": tc.academic_year,
                    "term_or_semester": tc.term_or_semester,
                    "learner_count": learner_count,
                }
            )

        # Get resource count
        resource_count = (
            self.db.query(AiTeacherResource)
            .filter(AiTeacherResource.teacher_open_id == self.user_open_id)
            .count()
        )

        # Get assignment count
        assignment_count = (
            self.db.query(AiAssignment)
            .filter(AiAssignment.teacher_open_id == self.user_open_id)
            .count()
        )

        self._log_audit(
            action="view_teacher_dashboard",
            target_type="teacher_dashboard",
            target_id=self.user_open_id,
            metadata={"class_count": len(class_details), "learner_count": total_learners},
        )

        return {
            "teacher_open_id": self.user_open_id,
            "assigned_classes": class_details,
            "class_count": len(class_details),
            "learner_count": total_learners,
            "resource_count": resource_count,
            "assignment_count": assignment_count,
            "user_roles": user_roles,
        }

    # ===== Learner Progress =====

    async def get_learner_progress(
        self,
        class_id: Optional[int] = None,
        user_open_id: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Get learner progress data (teacher's assigned classes only)."""

        # Determine which classes the teacher can access
        teacher_classes = (
            self.db.query(AiTeacherClass)
            .filter(AiTeacherClass.teacher_open_id == self.user_open_id)
            .all()
        )
        accessible_class_ids = [tc.class_id for tc in teacher_classes if tc.class_id > 0]

        query = self.db.query(AiLearnerPerformance)
        if class_id:
            if class_id not in accessible_class_ids:
                raise PermissionError(f"No access to class {class_id}")
            query = query.filter(AiLearnerPerformance.class_id == class_id)
        else:
            query = query.filter(AiLearnerPerformance.class_id.in_(accessible_class_ids))

        if user_open_id:
            query = query.filter(AiLearnerPerformance.user_open_id == user_open_id)

        performances = query.all()
        return [
            {
                "performance_id": p.id,
                "institution_id": p.institution_id,
                "class_id": p.class_id,
                "user_open_id": p.user_open_id,
                "subject_id": p.subject_id,
                "assessment_type": p.assessment_type,
                "score": p.score,
                "max_score": p.max_score,
                "percentage_score": p.percentage_score,
                "grade": p.grade,
                "academic_year": p.academic_year,
                "term_or_semester": p.term_or_semester,
                "recorded_at": p.recorded_at.isoformat(),
            }
            for p in performances
        ]

    # ===== Assignments =====

    async def create_assignment(
        self,
        institution_id: int,
        class_id: int,
        title: str,
        assignment_type: str,
        teacher_open_id: Optional[str] = None,
        subject_id: Optional[int] = None,
        description: Optional[str] = None,
        total_points: int = 0,
        passing_score: int = 0,
        due_date: Optional[str] = None,
        instructions: Optional[str] = None,
        rubric_id: Optional[int] = None,
    ) -> Dict[str, Any]:
        """Create an assignment (teacher or institution admin)."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")
        if not self._has_role("teacher", institution_id) and not self._has_role(
            "institution_admin", institution_id
        ):
            raise PermissionError(
                "Only teachers or institution admins can create assignments"
            )

        teacher = teacher_open_id or self.user_open_id

        # Verify teacher is assigned to this class
        teacher_class = (
            self.db.query(AiTeacherClass)
            .filter(
                AiTeacherClass.teacher_open_id == teacher,
                AiTeacherClass.class_id == class_id,
            )
            .first()
        )
        if not teacher_class and not self._has_role(
            "institution_admin", institution_id
        ):
            raise PermissionError(
                f"Teacher {teacher} is not assigned to class {class_id}"
            )

        assignment = AiAssignment(
            institution_id=institution_id,
            class_id=class_id,
            subject_id=subject_id,
            teacher_open_id=teacher,
            title=title,
            description=description,
            assignment_type=assignment_type,
            total_points=total_points,
            passing_score=passing_score,
            due_date=datetime.fromisoformat(due_date) if due_date else None,
            instructions=instructions,
            rubric_id=rubric_id,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(assignment)
        self.db.commit()
        self.db.refresh(assignment)

        self._log_audit(
            action="create_assignment",
            target_type="assignment",
            target_id=str(assignment.id),
            metadata={
                "institution_id": institution_id,
                "class_id": class_id,
                "title": title,
            },
        )

        return {
            "assignment_id": assignment.id,
            "institution_id": assignment.institution_id,
            "class_id": assignment.class_id,
            "subject_id": assignment.subject_id,
            "teacher_open_id": assignment.teacher_open_id,
            "title": assignment.title,
            "assignment_type": assignment.assignment_type,
            "total_points": assignment.total_points,
            "passing_score": assignment.passing_score,
            "due_date": assignment.due_date.isoformat() if assignment.due_date else None,
            "is_published": assignment.is_published,
            "created_at": assignment.created_at.isoformat(),
        }

    async def list_assignments(
        self,
        class_id: Optional[int] = None,
        teacher_open_id: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """List assignments."""

        query = self.db.query(AiAssignment)
        if class_id:
            class_obj = (
                self.db.query(AiClass).filter(AiClass.id == class_id).first()
            )
            if not class_obj:
                raise ValueError(f"Class {class_id} not found")
            if not self._can_access_institution(class_obj.institution_id):
                raise PermissionError(
                    f"No access to institution {class_obj.institution_id}"
                )
            query = query.filter(AiAssignment.class_id == class_id)
        if teacher_open_id:
            query = query.filter(AiAssignment.teacher_open_id == teacher_open_id)

        assignments = query.all()
        return [
            {
                "assignment_id": a.id,
                "institution_id": a.institution_id,
                "class_id": a.class_id,
                "subject_id": a.subject_id,
                "teacher_open_id": a.teacher_open_id,
                "title": a.title,
                "description": a.description,
                "assignment_type": a.assignment_type,
                "total_points": a.total_points,
                "passing_score": a.passing_score,
                "due_date": a.due_date.isoformat() if a.due_date else None,
                "instructions": a.instructions,
                "rubric_id": a.rubric_id,
                "is_published": a.is_published,
                "created_at": a.created_at.isoformat(),
            }
            for a in assignments
        ]

    async def get_assignment_submissions(
        self, assignment_id: int
    ) -> List[Dict[str, Any]]:
        """Get submissions for an assignment."""

        assignment = (
            self.db.query(AiAssignment).filter(AiAssignment.id == assignment_id).first()
        )
        if not assignment:
            raise ValueError(f"Assignment {assignment_id} not found")

        if not self._can_access_institution(assignment.institution_id):
            raise PermissionError(
                f"No access to institution {assignment.institution_id}"
            )

        submissions = (
            self.db.query(AiAssignmentSubmission)
            .filter(AiAssignmentSubmission.assignment_id == assignment_id)
            .all()
        )

        return [
            {
                "submission_id": s.id,
                "assignment_id": s.assignment_id,
                "user_open_id": s.user_open_id,
                "submission_content": s.submission_content,
                "file_urls": s.file_urls,
                "score": s.score,
                "max_score": s.max_score,
                "percentage_score": s.percentage_score,
                "ai_feedback": s.ai_feedback,
                "ai_confidence": s.ai_confidence,
                "status": s.status,
                "submitted_at": s.submitted_at.isoformat() if s.submitted_at else None,
                "graded_at": s.graded_at.isoformat() if s.graded_at else None,
                "graded_by_open_id": s.graded_by_open_id,
                "created_at": s.created_at.isoformat(),
            }
            for s in submissions
        ]

    async def grade_submission(
        self,
        submission_id: int,
        score: int,
        feedback: Optional[str] = None,
        graded_by_open_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Grade an assignment submission."""

        submission = (
            self.db.query(AiAssignmentSubmission)
            .filter(AiAssignmentSubmission.id == submission_id)
            .first()
        )
        if not submission:
            raise ValueError(f"Submission {submission_id} not found")

        assignment = (
            self.db.query(AiAssignment)
            .filter(AiAssignment.id == submission.assignment_id)
            .first()
        )
        if not assignment:
            raise ValueError(f"Assignment {submission.assignment_id} not found")

        if not self._can_access_institution(assignment.institution_id):
            raise PermissionError(
                f"No access to institution {assignment.institution_id}"
            )

        # Verify grader is the teacher or institution admin
        grader = graded_by_open_id or self.user_open_id
        if grader != assignment.teacher_open_id and not self._has_role(
            "institution_admin", assignment.institution_id
        ):
            raise PermissionError("Only the assignment teacher can grade submissions")

        submission.score = score
        submission.max_score = assignment.total_points
        submission.percentage_score = (
            int((score / assignment.total_points) * 100)
            if assignment.total_points > 0
            else 0
        )
        submission.ai_feedback = feedback
        submission.status = "graded"
        submission.graded_at = datetime.now(timezone.utc)
        submission.graded_by_open_id = grader

        self.db.commit()
        self.db.refresh(submission)

        self._log_audit(
            action="grade_submission",
            target_type="assignment_submission",
            target_id=str(submission_id),
            metadata={
                "assignment_id": submission.assignment_id,
                "score": score,
                "graded_by": grader,
            },
        )

        return {
            "submission_id": submission.id,
            "assignment_id": submission.assignment_id,
            "user_open_id": submission.user_open_id,
            "score": submission.score,
            "max_score": submission.max_score,
            "percentage_score": submission.percentage_score,
            "ai_feedback": submission.ai_feedback,
            "status": submission.status,
            "graded_at": submission.graded_at.isoformat(),
            "graded_by_open_id": submission.graded_by_open_id,
        }

    # ===== Institution Users (Multi-tenancy) =====

    async def add_institution_user(
        self,
        institution_id: int,
        user_open_id: str,
        role: str,
        campus_id: Optional[int] = None,
        department_id: Optional[int] = None,
        is_primary: bool = False,
    ) -> Dict[str, Any]:
        """Add a user to an institution (institution admin or platform admin)."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")
        if not self._has_role("institution_admin", institution_id) and not self._has_role(
            "platform_admin"
        ):
            raise PermissionError(
                "Only institution admins or platform admins can add users"
            )

        if role not in ALLOWED_ROLES:
            raise ValueError(f"Invalid role: {role}")

        # Check if already exists
        existing = (
            self.db.query(AiInstitutionUser)
            .filter(
                AiInstitutionUser.institution_id == institution_id,
                AiInstitutionUser.user_open_id == user_open_id,
            )
            .first()
        )
        if existing:
            return {
                "institution_user_id": existing.id,
                "user_open_id": existing.user_open_id,
                "role": existing.role,
                "message": "User already in institution",
            }

        institution_user = AiInstitutionUser(
            institution_id=institution_id,
            user_open_id=user_open_id,
            role=role,
            campus_id=campus_id,
            department_id=department_id,
            is_primary=is_primary,
            is_active=True,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(institution_user)
        self.db.commit()
        self.db.refresh(institution_user)

        self._log_audit(
            action="add_institution_user",
            target_type="institution_user",
            target_id=str(institution_user.id),
            metadata={
                "institution_id": institution_id,
                "user_open_id": user_open_id,
                "role": role,
            },
        )

        return {
            "institution_user_id": institution_user.id,
            "institution_id": institution_user.institution_id,
            "user_open_id": institution_user.user_open_id,
            "role": institution_user.role,
            "campus_id": institution_user.campus_id,
            "department_id": institution_user.department_id,
            "is_primary": institution_user.is_primary,
            "is_active": institution_user.is_active,
        }

    async def list_institution_users(
        self, institution_id: int
    ) -> List[Dict[str, Any]]:
        """List users in an institution."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")

        users = (
            self.db.query(AiInstitutionUser)
            .filter(
                AiInstitutionUser.institution_id == institution_id,
                AiInstitutionUser.is_active == True,
            )
            .all()
        )

        return [
            {
                "institution_user_id": u.id,
                "institution_id": u.institution_id,
                "user_open_id": u.user_open_id,
                "role": u.role,
                "campus_id": u.campus_id,
                "department_id": u.department_id,
                "is_primary": u.is_primary,
                "is_active": u.is_active,
                "created_at": u.created_at.isoformat(),
            }
            for u in users
        ]

    # ===== Institutional Analytics =====

    async def get_institutional_analytics(
        self, institution_id: int
    ) -> Dict[str, Any]:
        """Get institutional analytics (institution admin only)."""

        if not self._can_access_institution(institution_id):
            raise PermissionError(f"No access to institution {institution_id}")
        if not self._has_role("institution_admin", institution_id) and not self._has_role(
            "platform_admin"
        ):
            raise PermissionError(
                "Only institution admins can view institutional analytics"
            )

        # Get learner count
        learner_count = (
            self.db.query(AiInstitutionUser)
            .filter(
                AiInstitutionUser.institution_id == institution_id,
                AiInstitutionUser.role == "learner",
                AiInstitutionUser.is_active == True,
            )
            .count()
        )

        # Get teacher count
        teacher_count = (
            self.db.query(AiInstitutionUser)
            .filter(
                AiInstitutionUser.institution_id == institution_id,
                AiInstitutionUser.role == "teacher",
                AiInstitutionUser.is_active == True,
            )
            .count()
        )

        # Get class count
        class_count = (
            self.db.query(AiClass)
            .filter(AiClass.institution_id == institution_id, AiClass.is_active == True)
            .count()
        )

        # Get assignment count
        assignment_count = (
            self.db.query(AiAssignment)
            .filter(
                AiAssignment.institution_id == institution_id,
                AiAssignment.is_published == True,
            )
            .count()
        )

        # Get analytics snapshots
        analytics = (
            self.db.query(AiInstitutionalAnalytics)
            .filter(AiInstitutionalAnalytics.institution_id == institution_id)
            .order_by(AiInstitutionalAnalytics.generated_at.desc())
            .limit(10)
            .all()
        )

        return {
            "institution_id": institution_id,
            "learner_count": learner_count,
            "teacher_count": teacher_count,
            "class_count": class_count,
            "assignment_count": assignment_count,
            "analytics": [
                {
                    "analytics_id": a.id,
                    "metric_type": a.metric_type,
                    "metric_data": a.metric_data,
                    "academic_year": a.academic_year,
                    "term_or_semester": a.term_or_semester,
                    "generated_at": a.generated_at.isoformat(),
                }
                for a in analytics
            ],
        }

    # ===== Scheme of Work & Lesson Planning (Reuse from Prompt 9) =====

    async def get_teacher_scheme_of_work(
        self, class_id: int
    ) -> List[Dict[str, Any]]:
        """Get scheme of work for a class (teacher's assigned classes only)."""

        class_obj = (
            self.db.query(AiClass).filter(AiClass.id == class_id).first()
        )
        if not class_obj:
            raise ValueError(f"Class {class_id} not found")

        if not self._can_access_institution(class_obj.institution_id):
            raise PermissionError(
                f"No access to institution {class_obj.institution_id}"
            )

        # Verify teacher is assigned to this class
        teacher_class = (
            self.db.query(AiTeacherClass)
            .filter(
                AiTeacherClass.teacher_open_id == self.user_open_id,
                AiTeacherClass.class_id == class_id,
            )
            .first()
        )
        if not teacher_class and not self._has_role(
            "institution_admin", class_obj.institution_id
        ):
            raise PermissionError(
                f"Teacher not assigned to class {class_id}"
            )

        # Return scheme of work data from teaching studio tables
        from app.models.ai_assessment import AiTeachingSchemeOfWork

        schemes = (
            self.db.query(AiTeachingSchemeOfWork)
            .filter(
                AiTeachingSchemeOfWork.created_by_open_id == self.user_open_id,
            )
            .all()
        )

        return [
            {
                "scheme_id": s.id,
                "scheme_name": s.scheme_name,
                "framework_type": s.framework_type,
                "academic_year": s.academic_year,
                "term_or_semester": s.term_or_semester,
                "teaching_weeks": s.teaching_weeks,
                "lessons_per_week": s.lessons_per_week,
                "status": s.status,
                "is_approved": s.is_approved,
                "created_at": s.created_at.isoformat(),
            }
            for s in schemes
        ]

    # ===== Rubric Management (Reuse from Prompt 7) =====

    async def list_rubrics(
        self, institution_id: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """List assessment rubrics."""

        query = self.db.query(AiAssessmentRubric)
        if institution_id:
            if not self._can_access_institution(institution_id):
                raise PermissionError(
                    f"No access to institution {institution_id}"
                )
            query = query.filter(
                AiAssessmentRubric.framework_version_id.is_(None)
            )  # Filter by institution indirectly if needed

        rubrics = query.all()
        return [
            {
                "rubric_id": r.id,
                "framework_type": r.framework_type,
                "rubric_name": r.rubric_name,
                "rubric_description": r.rubric_description,
                "total_points": r.total_points,
                "passing_score": r.passing_score,
                "is_active": r.is_active,
                "created_by_open_id": r.created_by_open_id,
                "created_at": r.created_at.isoformat(),
            }
            for r in rubrics
        ]

    # ===== Remediation Recommendations (Reuse from Prompt 6) =====

    async def get_remediation_recommendations(
        self, competency_id: str
    ) -> List[Dict[str, Any]]:
        """Get remediation recommendations for a competency."""

        from app.models.ai_assessment import AiRemediationRecommendation

        recommendations = (
            self.db.query(AiRemediationRecommendation)
            .filter(AiRemediationRecommendation.competency_id == competency_id)
            .all()
        )

        return [
            {
                "recommendation_id": r.id,
                "user_open_id": r.user_open_id,
                "competency_id": r.competency_id,
                "recommendation_type": r.recommendation_type,
                "title": r.title,
                "description": r.description,
                "content_url": r.content_url,
                "content_type": r.content_type,
                "priority": r.priority,
                "estimated_minutes": r.estimated_minutes,
                "is_completed": r.is_completed,
                "created_at": r.created_at.isoformat(),
            }
            for r in recommendations
        ]


async def get_ai_teacher_workspace_service(
    db: Session, user_open_id: str
) -> AiTeacherWorkspaceService:
    """Dependency to get an AiTeacherWorkspaceService instance."""
    return AiTeacherWorkspaceService(db=db, user_open_id=user_open_id)
