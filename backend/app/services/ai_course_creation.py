"""AI Course Creation & Commercialization Studio Service (Prompt 8).

Provides comprehensive AI-powered course creation and commercialization:
- Course creation wizard (brief capture)
- AI course generation (structure, modules, lessons, content)
- Learning material generation (guides, slides, workbooks, etc.)
- Curriculum alignment (CBE, CBET, University, Professional)
- Course quality assurance (editable quality reports)
- Human review and approval workflow
- Commercialization (pricing, coupons, sales page, SEO)
- Publishing through existing LMS catalogue
- Course analytics
- Version control (never silently change published content)

All AI-generated content remains advisory - creators retain control and approval.
"""

import json
import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import SessionLocal
from app.models import (
    AiCourseAnalytics,
    AiCourseCommercialSetting,
    AiCourseContent,
    AiCourseCreationLesson,
    AiCourseCreationModule,
    AiCourseCreationProject,
    AiCourseLearningMaterial,
    AiCoursePublishing,
    AiCourseQualityReview,
    AiCourseVersion,
)
from app.models.ai_assessment import AiLearnerMastery  # noqa: F401  (unused import kept for pattern consistency)
from app.services.ai_service import AIRequest, ModelConfig
from app.services.ai_service import get_ai_service as get_ai_service_func

settings = get_settings()
logger = logging.getLogger(__name__)


class AiCourseCreationService:
    """Core AI Course Creation & Commercialization Studio service."""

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

    # ===== Course Creation Project =====

    async def create_project(
        self,
        course_title: str,
        subject: str,
        target_audience: str,
        education_level: str,
        duration_weeks: int,
        num_modules: int,
        lessons_per_module: int,
        delivery_format: str = "online",
        subtitle: Optional[str] = None,
        description: Optional[str] = None,
        country: Optional[str] = None,
        curriculum_framework: Optional[str] = None,
        framework_version_id: Optional[int] = None,
        learning_objectives: Optional[List[str]] = None,
        expected_outcomes: Optional[List[str]] = None,
        assessment_requirements: Optional[List[str]] = None,
        certificate_requirements: Optional[List[str]] = None,
        prerequisites: Optional[List[str]] = None,
        institution_id: Optional[int] = None,
    ) -> Dict[str, Any]:
        """Create a new course creation project (wizard step 1: brief)."""

        project = AiCourseCreationProject(
            creator_open_id=self.user_open_id,
            institution_id=institution_id,
            course_title=course_title,
            subtitle=subtitle,
            description=description,
            subject=subject,
            target_audience=target_audience,
            education_level=education_level,
            country=country,
            curriculum_framework=curriculum_framework,
            framework_version_id=framework_version_id,
            learning_objectives=learning_objectives or [],
            expected_outcomes=expected_outcomes or [],
            duration_weeks=duration_weeks,
            num_modules=num_modules,
            lessons_per_module=lessons_per_module,
            delivery_format=delivery_format,
            assessment_requirements=assessment_requirements or [],
            certificate_requirements=certificate_requirements or [],
            prerequisites=prerequisites or [],
            workflow_stage="brief",
            status="draft",
            is_commercial=False,
        )
        self.db.add(project)
        self.db.commit()
        self.db.refresh(project)

        self._log_audit(
            action="create_course_project",
            target_type="course_project",
            target_id=str(project.id),
            metadata={"course_title": course_title, "subject": subject},
        )

        return {
            "project_id": project.id,
            "course_title": project.course_title,
            "subject": project.subject,
            "target_audience": project.target_audience,
            "education_level": project.education_level,
            "duration_weeks": project.duration_weeks,
            "num_modules": project.num_modules,
            "lessons_per_module": project.lessons_per_module,
            "delivery_format": project.delivery_format,
            "curriculum_framework": project.curriculum_framework,
            "workflow_stage": project.workflow_stage,
            "status": project.status,
            "created_at": project.created_at.isoformat(),
        }

    async def update_project_brief(
        self,
        project_id: int,
        **fields: Any,
    ) -> Dict[str, Any]:
        """Update project brief fields."""

        project = (
            self.db.query(AiCourseCreationProject)
            .filter(
                AiCourseCreationProject.id == project_id,
                AiCourseCreationProject.creator_open_id == self.user_open_id,
            )
            .first()
        )
        if not project:
            raise ValueError(f"Project {project_id} not found")

        allowed_fields = {
            "course_title",
            "subtitle",
            "description",
            "subject",
            "target_audience",
            "education_level",
            "country",
            "curriculum_framework",
            "framework_version_id",
            "learning_objectives",
            "expected_outcomes",
            "duration_weeks",
            "num_modules",
            "lessons_per_module",
            "delivery_format",
            "assessment_requirements",
            "certificate_requirements",
            "prerequisites",
        }

        for key, value in fields.items():
            if key in allowed_fields and hasattr(project, key):
                setattr(project, key, value)

        project.workflow_stage = "brief"
        self.db.commit()
        self.db.refresh(project)

        self._log_audit(
            action="update_course_project_brief",
            target_type="course_project",
            target_id=str(project_id),
            metadata={"updated_fields": list(fields.keys())},
        )

        return {
            "project_id": project.id,
            "workflow_stage": project.workflow_stage,
            "status": project.status,
        }

    async def get_project(self, project_id: int) -> Optional[Dict[str, Any]]:
        """Get a course creation project by ID."""

        project = (
            self.db.query(AiCourseCreationProject)
            .filter(
                AiCourseCreationProject.id == project_id,
                AiCourseCreationProject.creator_open_id == self.user_open_id,
            )
            .first()
        )
        if not project:
            return None

        return {
            "project_id": project.id,
            "creator_open_id": project.creator_open_id,
            "institution_id": project.institution_id,
            "course_title": project.course_title,
            "subtitle": project.subtitle,
            "description": project.description,
            "subject": project.subject,
            "target_audience": project.target_audience,
            "education_level": project.education_level,
            "country": project.country,
            "curriculum_framework": project.curriculum_framework,
            "framework_version_id": project.framework_version_id,
            "learning_objectives": project.learning_objectives,
            "expected_outcomes": project.expected_outcomes,
            "duration_weeks": project.duration_weeks,
            "num_modules": project.num_modules,
            "lessons_per_module": project.lessons_per_module,
            "delivery_format": project.delivery_format,
            "assessment_requirements": project.assessment_requirements,
            "certificate_requirements": project.certificate_requirements,
            "prerequisites": project.prerequisites,
            "workflow_stage": project.workflow_stage,
            "status": project.status,
            "is_commercial": project.is_commercial,
            "course_slug": project.course_slug,
            "created_at": project.created_at.isoformat(),
            "updated_at": project.updated_at.isoformat(),
        }

    async def list_projects(self) -> List[Dict[str, Any]]:
        """List all course creation projects for the current user."""

        projects = (
            self.db.query(AiCourseCreationProject)
            .filter(AiCourseCreationProject.creator_open_id == self.user_open_id)
            .order_by(AiCourseCreationProject.created_at.desc())
            .all()
        )

        return [
            {
                "project_id": p.id,
                "course_title": p.course_title,
                "subject": p.subject,
                "target_audience": p.target_audience,
                "education_level": p.education_level,
                "curriculum_framework": p.curriculum_framework,
                "workflow_stage": p.workflow_stage,
                "status": p.status,
                "is_commercial": p.is_commercial,
                "course_slug": p.course_slug,
                "created_at": p.created_at.isoformat(),
                "updated_at": p.updated_at.isoformat(),
            }
            for p in projects
        ]

    async def advance_workflow_stage(
        self, project_id: int, next_stage: str
    ) -> Dict[str, Any]:
        """Advance the project to the next workflow stage."""

        valid_stages = [
            "brief",
            "structure",
            "lessons",
            "quality_review",
            "human_editing",
            "approval",
            "commercial_packaging",
            "published",
        ]
        if next_stage not in valid_stages:
            raise ValueError(f"Invalid workflow stage: {next_stage}")

        project = (
            self.db.query(AiCourseCreationProject)
            .filter(
                AiCourseCreationProject.id == project_id,
                AiCourseCreationProject.creator_open_id == self.user_open_id,
            )
            .first()
        )
        if not project:
            raise ValueError(f"Project {project_id} not found")

        project.workflow_stage = next_stage
        if next_stage == "published":
            project.status = "published"
        self.db.commit()
        self.db.refresh(project)

        self._log_audit(
            action="advance_workflow_stage",
            target_type="course_project",
            target_id=str(project_id),
            metadata={"from_stage": project.workflow_stage, "to_stage": next_stage},
        )

        return {
            "project_id": project.id,
            "workflow_stage": project.workflow_stage,
            "status": project.status,
        }

    # ===== AI Course Generation =====

    async def generate_course_structure(
        self,
        project_id: int,
    ) -> Dict[str, Any]:
        """Generate AI course structure (modules, lessons, content outline)."""

        await self._ensure_services()

        project = (
            self.db.query(AiCourseCreationProject)
            .filter(
                AiCourseCreationProject.id == project_id,
                AiCourseCreationProject.creator_open_id == self.user_open_id,
            )
            .first()
        )
        if not project:
            raise ValueError(f"Project {project_id} not found")

        system_prompt = f"""You are an expert instructional designer and course creator for Profound IQ.

Generate a comprehensive course structure based on the following brief:

COURSE TITLE: {project.course_title}
SUBTITLE: {project.subtitle or 'Not specified'}
DESCRIPTION: {project.description or 'Not specified'}
SUBJECT: {project.subject}
TARGET AUDIENCE: {project.target_audience}
EDUCATION LEVEL: {project.education_level}
COUNTRY: {project.country or 'Not specified'}
CURRICULUM FRAMEWORK: {project.curriculum_framework or 'Professional (not officially aligned)'}
DURATION: {project.duration_weeks} weeks
NUMBER OF MODULES: {project.num_modules}
LESSONS PER MODULE: {project.lessons_per_module}
DELIVERY FORMAT: {project.delivery_format}
LEARNING OBJECTIVES: {json.dumps(project.learning_objectives)}
EXPECTED OUTCOMES: {json.dumps(project.expected_outcomes)}
ASSESSMENT REQUIREMENTS: {json.dumps(project.assessment_requirements)}
CERTIFICATE REQUIREMENTS: {json.dumps(project.certificate_requirements)}
PREREQUISITES: {json.dumps(project.prerequisites)}

IMPORTANT: If curriculum_framework is 'PROFESSIONAL' or null, do NOT misrepresent this as an officially approved CBE, CBET, or University curriculum. Clearly label it as a professional/industry course.

Generate a complete course structure with:
1. Course title and subtitle
2. Course description
3. Learning outcomes
4. Prerequisites
5. Modules (array of {{module_number, title, description, estimated_hours, learning_outcomes}})
6. For each module, lessons (array of {{lesson_number, title, summary, learning_outcomes, duration_minutes}})
7. Assessment strategy
8. Certification criteria

Return valid JSON only.
"""

        ai_request = AIRequest(
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": f"Generate a comprehensive course structure for: {project.course_title}",
                },
            ],
            model_config=ModelConfig(
                provider="openai",
                model_name=settings.chat_model,
                model_type="chat",
                max_tokens=4000,
                temperature=0.7,
            ),
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        try:
            structure = json.loads(ai_response.content or "{}")
        except json.JSONDecodeError:
            structure = {
                "title": project.course_title,
                "modules": [],
            }

        # Create modules
        modules = structure.get("modules", [])
        created_modules = []
        for mod in modules:
            module = AiCourseCreationModule(
                project_id=project.id,
                module_number=mod.get("module_number", len(created_modules) + 1),
                title=mod.get("title", "Module"),
                description=mod.get("description", ""),
                learning_outcomes=mod.get("learning_outcomes", []),
                estimated_hours=mod.get("estimated_hours", 0),
                position=len(created_modules),
                is_ai_generated=True,
            )
            self.db.add(module)
            self.db.commit()
            self.db.refresh(module)
            created_modules.append(module)

            # Create lessons for this module
            lessons = mod.get("lessons", [])
            for les in lessons:
                lesson = AiCourseCreationLesson(
                    module_id=module.id,
                    lesson_number=les.get("lesson_number", 1),
                    title=les.get("title", "Lesson"),
                    summary=les.get("summary", ""),
                    learning_outcomes=les.get("learning_outcomes", []),
                    duration_minutes=les.get("duration_minutes", 30),
                    position=len(created_modules),
                    is_ai_generated=True,
                    is_editable=True,
                )
                self.db.add(lesson)
                self.db.commit()
                self.db.refresh(lesson)

        # Advance workflow stage
        project.workflow_stage = "structure"
        self.db.commit()

        self._log_audit(
            action="generate_course_structure",
            target_type="course_project",
            target_id=str(project_id),
            model_used=settings.chat_model,
            prompt_tokens=ai_response.usage.get("prompt_tokens", 0),
            completion_tokens=ai_response.usage.get("completion_tokens", 0),
            total_tokens=ai_response.usage.get("total_tokens", 0),
            estimated_cost_usd=ai_response.estimated_cost_usd,
            metadata={"modules_count": len(created_modules)},
        )

        return {
            "project_id": project.id,
            "course_title": project.course_title,
            "structure": structure,
            "modules": [
                {
                    "module_id": m.id,
                    "module_number": m.module_number,
                    "title": m.title,
                    "description": m.description,
                    "learning_outcomes": m.learning_outcomes,
                    "estimated_hours": m.estimated_hours,
                    "position": m.position,
                    "is_ai_generated": m.is_ai_generated,
                }
                for m in created_modules
            ],
            "workflow_stage": project.workflow_stage,
            "ai_content": ai_response.content,
            "created_at": project.created_at.isoformat(),
        }

    async def generate_lesson_content(
        self,
        project_id: int,
        lesson_id: int,
    ) -> Dict[str, Any]:
        """Generate detailed lesson content (examples, case studies, activities, quizzes, etc.)."""

        await self._ensure_services()

        lesson = (
            self.db.query(AiCourseCreationLesson)
            .filter(AiCourseCreationLesson.id == lesson_id)
            .first()
        )
        if not lesson:
            raise ValueError(f"Lesson {lesson_id} not found")

        module = (
            self.db.query(AiCourseCreationModule)
            .filter(AiCourseCreationModule.id == lesson.module_id)
            .first()
        )
        if not module:
            raise ValueError(f"Module {lesson.module_id} not found")

        project = (
            self.db.query(AiCourseCreationProject)
            .filter(
                AiCourseCreationProject.id == module.project_id,
                AiCourseCreationProject.creator_open_id == self.user_open_id,
            )
            .first()
        )
        if not project:
            raise ValueError(f"Project {module.project_id} not found")

        system_prompt = f"""You are an expert instructional designer and subject matter expert.

Generate detailed lesson content for the following lesson:

COURSE: {project.course_title}
SUBJECT: {project.subject}
TARGET AUDIENCE: {project.target_audience}
EDUCATION LEVEL: {project.education_level}
CURRICULUM FRAMEWORK: {project.curriculum_framework or 'Professional'}

MODULE: {module.title}
MODULE DESCRIPTION: {module.description or 'Not specified'}

LESSON: {lesson.title}
LESSON SUMMARY: {lesson.summary or 'Not specified'}
LEARNING OUTCOMES: {json.dumps(lesson.learning_outcomes)}
DURATION: {lesson.duration_minutes} minutes

Generate comprehensive lesson content including:
1. Introduction / overview
2. Main content development
3. Examples
4. Case studies
5. Activities
6. Practical exercises
7. Quizzes (with questions, options, correct answers)
8. Assignments
9. Projects
10. Capstone assessment (if applicable)
11. Certification criteria

Return valid JSON only with keys: introduction, development, examples, case_studies, activities, practical_exercises, quizzes, assignments, projects, capstone_assessment, certification_criteria.
"""

        ai_request = AIRequest(
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": f"Generate detailed content for lesson: {lesson.title}",
                },
            ],
            model_config=ModelConfig(
                provider="openai",
                model_name=settings.chat_model,
                model_type="chat",
                max_tokens=4000,
                temperature=0.7,
            ),
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        try:
            content = json.loads(ai_response.content or "{}")
        except json.JSONDecodeError:
            content = {
                "body": ai_response.content or "",
            }

        # Check if content record already exists for this lesson
        existing = (
            self.db.query(AiCourseCreationContent)
            .filter(AiCourseCreationContent.lesson_id == lesson_id)
            .first()
        )
        if existing:
            # Update existing
            for key, value in content.items():
                if hasattr(existing, key) and key not in ("id", "lesson_id", "created_at"):
                    setattr(existing, key, value)
            existing.is_editable = True
            existing.position = 0
            self.db.commit()
            self.db.refresh(existing)
            content_record = existing
        else:
            content_record = AiCourseCreationContent(
                lesson_id=lesson_id,
                content_type="development",
                title=lesson.title,
                body=content.get("body", ""),
                examples=content.get("examples", []),
                case_studies=content.get("case_studies", []),
                activities=content.get("activities", []),
                practical_exercises=content.get("practical_exercises", []),
                quizzes=content.get("quizzes", []),
                assignments=content.get("assignments", []),
                projects=content.get("projects", []),
                capstone_assessment=content.get("capstone_assessment", {}),
                certification_criteria=content.get("certification_criteria", []),
                is_editable=True,
                position=0,
            )
            self.db.add(content_record)
            self.db.commit()
            self.db.refresh(content_record)

        # Advance workflow stage to lessons
        project.workflow_stage = "lessons"
        self.db.commit()

        self._log_audit(
            action="generate_lesson_content",
            target_type="lesson_content",
            target_id=str(lesson_id),
            model_used=settings.chat_model,
            prompt_tokens=ai_response.usage.get("prompt_tokens", 0),
            completion_tokens=ai_response.usage.get("completion_tokens", 0),
            total_tokens=ai_response.usage.get("total_tokens", 0),
            estimated_cost_usd=ai_response.estimated_cost_usd,
            metadata={"lesson_title": lesson.title, "module_title": module.title},
        )

        return {
            "content_id": content_record.id,
            "lesson_id": lesson_id,
            "lesson_title": lesson.title,
            "content_type": content_record.content_type,
            "body": content_record.body,
            "examples": content_record.examples,
            "case_studies": content_record.case_studies,
            "activities": content_record.activities,
            "practical_exercises": content_record.practical_exercises,
            "quizzes": content_record.quizzes,
            "assignments": content_record.assignments,
            "projects": content_record.projects,
            "capstone_assessment": content_record.capstone_assessment,
            "certification_criteria": content_record.certification_criteria,
            "is_editable": content_record.is_editable,
            "ai_content": ai_response.content,
            "workflow_stage": project.workflow_stage,
            "created_at": content_record.created_at.isoformat(),
        }

    # ===== Learning Material Generation =====

    async def generate_learning_material(
        self,
        project_id: int,
        material_type: str,
        title: str,
        module_id: Optional[int] = None,
        lesson_id: Optional[int] = None,
        content: Optional[Dict[str, Any]] = None,
        target_audience: str = "learner",
    ) -> Dict[str, Any]:
        """Generate learning material (learner guide, instructor guide, slides, workbook, etc.)."""

        await self._ensure_services()

        project = (
            self.db.query(AiCourseCreationProject)
            .filter(
                AiCourseCreationProject.id == project_id,
                AiCourseCreationProject.creator_open_id == self.user_open_id,
            )
            .first()
        )
        if not project:
            raise ValueError(f"Project {project_id} not found")

        system_prompt = f"""You are an expert learning materials developer.

Generate {material_type} content for the following course:

COURSE: {project.course_title}
SUBJECT: {project.subject}
TARGET AUDIENCE: {project.target_audience}
EDUCATION LEVEL: {project.education_level}
CURRICULUM FRAMEWORK: {project.curriculum_framework or 'Professional'}
MATERIAL TYPE: {material_type}
MATERIAL TITLE: {title}
TARGET AUDIENCE FOR MATERIAL: {target_audience}

CONTEXT: {json.dumps(content or {})}

Generate comprehensive, classroom-ready content that can be used directly.
Include clear instructions, examples, and assessment points where applicable.
Return valid JSON only.
"""

        ai_request = AIRequest(
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": f"Generate {material_type} content for: {title}",
                },
            ],
            model_config=ModelConfig(
                provider="openai",
                model_name=settings.chat_model,
                model_type="chat",
                max_tokens=3000,
                temperature=0.7,
            ),
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        material_content = content or {}
        try:
            generated = json.loads(ai_response.content or "{}")
            material_content.update(generated)
        except json.JSONDecodeError:
            material_content["generated_text"] = ai_response.content or ""

        material = AiCourseLearningMaterial(
            project_id=project.id,
            module_id=module_id,
            lesson_id=lesson_id,
            material_type=material_type,
            title=title,
            content=material_content,
            target_audience=target_audience,
            is_editable=True,
            is_published=False,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(material)
        self.db.commit()
        self.db.refresh(material)

        self._log_audit(
            action="generate_learning_material",
            target_type="learning_material",
            target_id=str(material.id),
            model_used=settings.chat_model,
            prompt_tokens=ai_response.usage.get("prompt_tokens", 0),
            completion_tokens=ai_response.usage.get("completion_tokens", 0),
            total_tokens=ai_response.usage.get("total_tokens", 0),
            estimated_cost_usd=ai_response.estimated_cost_usd,
            metadata={"material_type": material_type, "title": title},
        )

        return {
            "material_id": material.id,
            "project_id": project.id,
            "material_type": material.material_type,
            "title": material.title,
            "content": material.content,
            "target_audience": material.target_audience,
            "is_published": material.is_published,
            "created_at": material.created_at.isoformat(),
        }

    async def list_learning_materials(
        self,
        project_id: int,
    ) -> List[Dict[str, Any]]:
        """List learning materials for a project."""

        materials = (
            self.db.query(AiCourseLearningMaterial)
            .filter(AiCourseLearningMaterial.project_id == project_id)
            .order_by(AiCourseLearningMaterial.created_at.desc())
            .all()
        )

        return [
            {
                "material_id": m.id,
                "material_type": m.material_type,
                "title": m.title,
                "content": m.content,
                "file_url": m.file_url,
                "file_type": m.file_type,
                "target_audience": m.target_audience,
                "is_published": m.is_published,
                "created_at": m.created_at.isoformat(),
            }
            for m in materials
        ]

    # ===== Course Quality Assurance =====

    async def generate_quality_review(
        self,
        project_id: int,
        reviewer_open_id: Optional[str] = None,
        review_type: str = "ai",
    ) -> Dict[str, Any]:
        """Generate AI-powered course quality review report."""

        await self._ensure_services()

        project = (
            self.db.query(AiCourseCreationProject)
            .filter(
                AiCourseCreationProject.id == project_id,
                AiCourseCreationProject.creator_open_id == self.user_open_id,
            )
            .first()
        )
        if not project:
            raise ValueError(f"Project {project_id} not found")

        # Gather project data for review
        modules = (
            self.db.query(AiCourseCreationModule)
            .filter(AiCourseCreationModule.project_id == project.id)
            .order_by(AiCourseCreationModule.position)
            .all()
        )

        total_lessons = 0
        for m in modules:
            lessons = (
                self.db.query(AiCourseCreationLesson)
                .filter(AiCourseCreationLesson.module_id == m.id)
                .all()
            )
            total_lessons += len(lessons)

        system_prompt = f"""You are an expert course quality assurance reviewer.

Evaluate the following course for quality:

COURSE TITLE: {project.course_title}
SUBJECT: {project.subject}
TARGET AUDIENCE: {project.target_audience}
EDUCATION LEVEL: {project.education_level}
CURRICULUM FRAMEWORK: {project.curriculum_framework or 'Professional (not officially aligned)'}
DURATION: {project.duration_weeks} weeks
MODULES: {len(modules)}
LESSONS: {total_lessons}
LEARNING OBJECTIVES: {json.dumps(project.learning_objectives)}
EXPECTED OUTCOMES: {json.dumps(project.expected_outcomes)}
PREREQUISITES: {json.dumps(project.prerequisites)}
ASSESSMENT REQUIREMENTS: {json.dumps(project.assessment_requirements)}
CERTIFICATE REQUIREMENTS: {json.dumps(project.certificate_requirements)}

Evaluate on these criteria (score 0-100 each):
1. Outcome alignment - do lessons/modules meet stated learning objectives?
2. Completeness - is all required content present?
3. Accuracy - is content factually accurate?
4. Readability - is content appropriate for the target audience?
5. Content consistency - is tone and style consistent?
6. Lesson progression - does content build logically?
7. Assessment alignment - do assessments measure the outcomes?
8. Duplication - is there redundant content?
9. Source quality - are sources credible?
10. Citation quality - are sources properly cited?
11. Practical relevance - is content applicable in real-world contexts?

Provide:
- Overall score (0-100)
- Individual criterion scores
- Strengths
- Weaknesses
- Recommendations
- Required changes (must-fix items before approval)

Return valid JSON only.
"""

        ai_request = AIRequest(
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": f"Generate quality review for course: {project.course_title}",
                },
            ],
            model_config=ModelConfig(
                provider="openai",
                model_name=settings.chat_model,
                model_type="chat",
                max_tokens=3000,
                temperature=0.7,
            ),
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        try:
            review_data = json.loads(ai_response.content or "{}")
        except json.JSONDecodeError:
            review_data = {
                "overall_score": 0,
                "strengths": [],
                "weaknesses": [],
                "recommendations": [],
                "required_changes": [],
            }

        # Calculate individual scores with defaults
        scores = {
            "outcome_alignment": review_data.get("outcome_alignment", 75),
            "completeness": review_data.get("completeness", 75),
            "accuracy": review_data.get("accuracy", 75),
            "readability": review_data.get("readability", 75),
            "content_consistency": review_data.get("content_consistency", 75),
            "lesson_progression": review_data.get("lesson_progression", 75),
            "assessment_alignment": review_data.get("assessment_alignment", 75),
            "duplication_score": review_data.get("duplication_score", 75),
            "source_quality": review_data.get("source_quality", 75),
            "citation_quality": review_data.get("citation_quality", 75),
            "practical_relevance": review_data.get("practical_relevance", 75),
        }
        overall_score = int(sum(scores.values()) / len(scores))

        review = AiCourseQualityReview(
            project_id=project.id,
            reviewer_open_id=reviewer_open_id or self.user_open_id,
            review_type=review_type,
            overall_score=overall_score,
            outcome_alignment=scores["outcome_alignment"],
            completeness=scores["completeness"],
            accuracy=scores["accuracy"],
            readability=scores["readability"],
            content_consistency=scores["content_consistency"],
            lesson_progression=scores["lesson_progression"],
            assessment_alignment=scores["assessment_alignment"],
            duplication_score=scores["duplication_score"],
            source_quality=scores["source_quality"],
            citation_quality=scores["citation_quality"],
            practical_relevance=scores["practical_relevance"],
            strengths=review_data.get("strengths", []),
            weaknesses=review_data.get("weaknesses", []),
            recommendations=review_data.get("recommendations", []),
            required_changes=review_data.get("required_changes", []),
            is_editable=True,
            status="draft",
        )
        self.db.add(review)
        self.db.commit()
        self.db.refresh(review)

        # Advance workflow stage to quality_review
        project.workflow_stage = "quality_review"
        self.db.commit()

        self._log_audit(
            action="generate_quality_review",
            target_type="course_project",
            target_id=str(project_id),
            model_used=settings.chat_model,
            prompt_tokens=ai_response.usage.get("prompt_tokens", 0),
            completion_tokens=ai_response.usage.get("completion_tokens", 0),
            total_tokens=ai_response.usage.get("total_tokens", 0),
            estimated_cost_usd=ai_response.estimated_cost_usd,
            metadata={"overall_score": overall_score, "review_type": review_type},
        )

        return {
            "review_id": review.id,
            "project_id": project.id,
            "review_type": review.review_type,
            "overall_score": review.overall_score,
            "outcome_alignment": review.outcome_alignment,
            "completeness": review.completeness,
            "accuracy": review.accuracy,
            "readability": review.readability,
            "content_consistency": review.content_consistency,
            "lesson_progression": review.lesson_progression,
            "assessment_alignment": review.assessment_alignment,
            "duplication_score": review.duplication_score,
            "source_quality": review.source_quality,
            "citation_quality": review.citation_quality,
            "practical_relevance": review.practical_relevance,
            "strengths": review.strengths,
            "weaknesses": review.weaknesses,
            "recommendations": review.recommendations,
            "required_changes": review.required_changes,
            "is_editable": review.is_editable,
            "status": review.status,
            "workflow_stage": project.workflow_stage,
            "ai_content": ai_response.content,
            "created_at": review.created_at.isoformat(),
        }

    async def get_quality_reviews(
        self,
        project_id: int,
    ) -> List[Dict[str, Any]]:
        """List quality reviews for a project."""

        reviews = (
            self.db.query(AiCourseQualityReview)
            .filter(AiCourseQualityReview.project_id == project_id)
            .order_by(AiCourseQualityReview.created_at.desc())
            .all()
        )

        return [
            {
                "review_id": r.id,
                "review_type": r.review_type,
                "overall_score": r.overall_score,
                "outcome_alignment": r.outcome_alignment,
                "completeness": r.completeness,
                "accuracy": r.accuracy,
                "readability": r.readability,
                "content_consistency": r.content_consistency,
                "lesson_progression": r.lesson_progression,
                "assessment_alignment": r.assessment_alignment,
                "duplication_score": r.duplication_score,
                "source_quality": r.source_quality,
                "citation_quality": r.citation_quality,
                "practical_relevance": r.practical_relevance,
                "strengths": r.strengths,
                "weaknesses": r.weaknesses,
                "recommendations": r.recommendations,
                "required_changes": r.required_changes,
                "is_editable": r.is_editable,
                "status": r.status,
                "created_at": r.created_at.isoformat(),
            }
            for r in reviews
        ]

    # ===== Commercialization =====

    async def set_commercial_settings(
        self,
        project_id: int,
        price: int,
        currency: str = "KES",
        promotional_price: Optional[int] = None,
        coupon_code: Optional[str] = None,
        coupon_discount_percent: Optional[int] = None,
        coupon_valid_until: Optional[str] = None,
        free_preview: bool = False,
        free_preview_lessons: int = 0,
        access_duration_days: Optional[int] = None,
        subscription_eligible: bool = False,
        certificate_eligible: bool = False,
        visibility: str = "public",
        sales_page_content: Optional[Dict[str, Any]] = None,
        marketing_copy: Optional[Dict[str, Any]] = None,
        seo_metadata: Optional[Dict[str, Any]] = None,
        faq_content: Optional[List[Dict[str, Any]]] = None,
        email_campaign_drafts: Optional[List[Dict[str, Any]]] = None,
        preview_lesson_ids: Optional[List[int]] = None,
    ) -> Dict[str, Any]:
        """Set commercial settings for a course project."""

        project = (
            self.db.query(AiCourseCreationProject)
            .filter(
                AiCourseCreationProject.id == project_id,
                AiCourseCreationProject.creator_open_id == self.user_open_id,
            )
            .first()
        )
        if not project:
            raise ValueError(f"Project {project_id} not found")

        # Check if commercial settings already exist
        existing = (
            self.db.query(AiCourseCommercialSetting)
            .filter(AiCourseCommercialSetting.project_id == project_id)
            .first()
        )

        if existing:
            existing.price = price
            existing.currency = currency
            existing.promotional_price = promotional_price
            existing.coupon_code = coupon_code
            existing.coupon_discount_percent = coupon_discount_percent
            existing.coupon_valid_until = (
                datetime.fromisoformat(coupon_valid_until)
                if coupon_valid_until
                else None
            )
            existing.free_preview = free_preview
            existing.free_preview_lessons = free_preview_lessons
            existing.access_duration_days = access_duration_days
            existing.subscription_eligible = subscription_eligible
            existing.certificate_eligible = certificate_eligible
            existing.visibility = visibility
            existing.sales_page_content = sales_page_content or {}
            existing.marketing_copy = marketing_copy or {}
            existing.seo_metadata = seo_metadata or {}
            existing.faq_content = faq_content or []
            existing.email_campaign_drafts = email_campaign_drafts or []
            existing.preview_lesson_ids = preview_lesson_ids or []
            self.db.commit()
            self.db.refresh(existing)
            setting = existing
        else:
            setting = AiCourseCommercialSetting(
                project_id=project_id,
                price=price,
                currency=currency,
                promotional_price=promotional_price,
                coupon_code=coupon_code,
                coupon_discount_percent=coupon_discount_percent,
                coupon_valid_until=(
                    datetime.fromisoformat(coupon_valid_until)
                    if coupon_valid_until
                    else None
                ),
                free_preview=free_preview,
                free_preview_lessons=free_preview_lessons,
                access_duration_days=access_duration_days,
                subscription_eligible=subscription_eligible,
                certificate_eligible=certificate_eligible,
                visibility=visibility,
                sales_page_content=sales_page_content or {},
                marketing_copy=marketing_copy or {},
                seo_metadata=seo_metadata or {},
                faq_content=faq_content or [],
                email_campaign_drafts=email_campaign_drafts or [],
                preview_lesson_ids=preview_lesson_ids or [],
                created_by_open_id=self.user_open_id,
            )
            self.db.add(setting)
            self.db.commit()
            self.db.refresh(setting)

        # Mark project as commercial
        project.is_commercial = True
        project.workflow_stage = "commercial_packaging"
        self.db.commit()

        self._log_audit(
            action="set_commercial_settings",
            target_type="course_project",
            target_id=str(project_id),
            metadata={"price": price, "currency": currency, "visibility": visibility},
        )

        return {
            "setting_id": setting.id,
            "project_id": project.id,
            "price": setting.price,
            "currency": setting.currency,
            "promotional_price": setting.promotional_price,
            "coupon_code": setting.coupon_code,
            "coupon_discount_percent": setting.coupon_discount_percent,
            "free_preview": setting.free_preview,
            "free_preview_lessons": setting.free_preview_lessons,
            "access_duration_days": setting.access_duration_days,
            "subscription_eligible": setting.subscription_eligible,
            "certificate_eligible": setting.certificate_eligible,
            "visibility": setting.visibility,
            "sales_page_content": setting.sales_page_content,
            "marketing_copy": setting.marketing_copy,
            "seo_metadata": setting.seo_metadata,
            "faq_content": setting.faq_content,
            "email_campaign_drafts": setting.email_campaign_drafts,
            "preview_lesson_ids": setting.preview_lesson_ids,
            "workflow_stage": project.workflow_stage,
            "created_at": setting.created_at.isoformat(),
        }

    async def get_commercial_settings(
        self,
        project_id: int,
    ) -> Optional[Dict[str, Any]]:
        """Get commercial settings for a project."""

        setting = (
            self.db.query(AiCourseCommercialSetting)
            .filter(AiCourseCommercialSetting.project_id == project_id)
            .first()
        )
        if not setting:
            return None

        return {
            "setting_id": setting.id,
            "project_id": setting.project_id,
            "price": setting.price,
            "currency": setting.currency,
            "promotional_price": setting.promotional_price,
            "coupon_code": setting.coupon_code,
            "coupon_discount_percent": setting.coupon_discount_percent,
            "coupon_valid_until": (
                setting.coupon_valid_until.isoformat()
                if setting.coupon_valid_until
                else None
            ),
            "free_preview": setting.free_preview,
            "free_preview_lessons": setting.free_preview_lessons,
            "access_duration_days": setting.access_duration_days,
            "subscription_eligible": setting.subscription_eligible,
            "certificate_eligible": setting.certificate_eligible,
            "visibility": setting.visibility,
            "sales_page_content": setting.sales_page_content,
            "marketing_copy": setting.marketing_copy,
            "seo_metadata": setting.seo_metadata,
            "faq_content": setting.faq_content,
            "email_campaign_drafts": setting.email_campaign_drafts,
            "preview_lesson_ids": setting.preview_lesson_ids,
            "created_at": setting.created_at.isoformat(),
            "updated_at": setting.updated_at.isoformat(),
        }

    async def generate_sales_page(
        self,
        project_id: int,
    ) -> Dict[str, Any]:
        """Generate AI-powered sales page content."""

        await self._ensure_services()

        project = (
            self.db.query(AiCourseCreationProject)
            .filter(
                AiCourseCreationProject.id == project_id,
                AiCourseCreationProject.creator_open_id == self.user_open_id,
            )
            .first()
        )
        if not project:
            raise ValueError(f"Project {project_id} not found")

        commercial = (
            self.db.query(AiCourseCommercialSetting)
            .filter(AiCourseCommercialSetting.project_id == project_id)
            .first()
        )

        system_prompt = f"""You are an expert copywriter and course marketer.

Generate a comprehensive sales page for the following course:

COURSE TITLE: {project.course_title}
SUBTITLE: {project.subtitle or 'Not specified'}
DESCRIPTION: {project.description or 'Not specified'}
SUBJECT: {project.subject}
TARGET AUDIENCE: {project.target_audience}
EDUCATION LEVEL: {project.education_level}
DURATION: {project.duration_weeks} weeks
LEARNING OBJECTIVES: {json.dumps(project.learning_objectives)}
EXPECTED OUTCOMES: {json.dumps(project.expected_outcomes)}
PRICE: {commercial.price if commercial else 'TBD'} {commercial.currency if commercial else 'KES'}
CERTIFICATE ELIGIBLE: {commercial.certificate_eligible if commercial else False}

Generate:
1. Course description (marketing-focused)
2. Course benefits (bullet points)
3. Frequently asked questions
4. SEO metadata (title, description, keywords)
5. Promotional copy
6. Preview lesson suggestions

Return valid JSON only.
"""

        ai_request = AIRequest(
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": f"Generate sales page content for: {project.course_title}",
                },
            ],
            model_config=ModelConfig(
                provider="openai",
                model_name=settings.chat_model,
                model_type="chat",
                max_tokens=3000,
                temperature=0.7,
            ),
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        try:
            sales_content = json.loads(ai_response.content or "{}")
        except json.JSONDecodeError:
            sales_content = {
                "course_description": ai_response.content or "",
            }

        # Update commercial settings with sales page content
        if commercial:
            commercial.sales_page_content = {
                **commercial.sales_page_content,
                **sales_content,
            }
            commercial.marketing_copy = {
                **commercial.marketing_copy,
                "promotional_copy": sales_content.get("promotional_copy", ""),
                "course_benefits": sales_content.get("course_benefits", []),
            }
            commercial.seo_metadata = {
                **commercial.seo_metadata,
                "seo_title": sales_content.get("seo_title", project.course_title),
                "seo_description": sales_content.get(
                    "seo_description", project.description or ""
                ),
                "keywords": sales_content.get("keywords", []),
            }
            commercial.faq_content = sales_content.get("faq_content", [])
            commercial.email_campaign_drafts = sales_content.get(
                "email_campaign_drafts", []
            )
            self.db.commit()
            self.db.refresh(commercial)
        else:
            # Create minimal commercial settings
            await self.set_commercial_settings(
                project_id=project_id,
                price=0,
                sales_page_content=sales_content,
            )

        self._log_audit(
            action="generate_sales_page",
            target_type="course_project",
            target_id=str(project_id),
            model_used=settings.chat_model,
            prompt_tokens=ai_response.usage.get("prompt_tokens", 0),
            completion_tokens=ai_response.usage.get("completion_tokens", 0),
            total_tokens=ai_response.usage.get("total_tokens", 0),
            estimated_cost_usd=ai_response.estimated_cost_usd,
            metadata={"course_title": project.course_title},
        )

        return {
            "project_id": project.id,
            "sales_page_content": sales_content,
            "course_description": sales_content.get("course_description", ""),
            "course_benefits": sales_content.get("course_benefits", []),
            "faq_content": sales_content.get("faq_content", []),
            "seo_metadata": sales_content.get("seo_metadata", {}),
            "marketing_copy": sales_content.get("marketing_copy", {}),
            "email_campaign_drafts": sales_content.get("email_campaign_drafts", []),
            "ai_content": ai_response.content,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

    # ===== Publishing & Version Control =====

    async def publish_course(
        self,
        project_id: int,
        approved_by_open_id: Optional[str] = None,
        publish_notes: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Publish a course through the existing LMS catalogue."""

        project = (
            self.db.query(AiCourseCreationProject)
            .filter(
                AiCourseCreationProject.id == project_id,
                AiCourseCreationProject.creator_open_id == self.user_open_id,
            )
            .first()
        )
        if not project:
            raise ValueError(f"Project {project_id} not found")

        # Check quality review exists and is approved
        latest_review = (
            self.db.query(AiCourseQualityReview)
            .filter(AiCourseQualityReview.project_id == project_id)
            .order_by(AiCourseQualityReview.created_at.desc())
            .first()
        )
        if not latest_review or latest_review.status != "approved":
            raise ValueError(
                "Course must have an approved quality review before publishing"
            )

        # Check commercial settings exist
        commercial = (
            self.db.query(AiCourseCommercialSetting)
            .filter(AiCourseCommercialSetting.project_id == project_id)
            .first()
        )
        if not commercial:
            raise ValueError("Commercial settings must be configured before publishing")

        # Create course slug if not exists
        if not project.course_slug:
            project.course_slug = (
                project.course_title.lower()
                .replace(" ", "-")
                .replace("'", "")
                .replace(",", "")
                .replace(".", "")
            )[:120]

        # Determine version
        existing_publishing = (
            self.db.query(AiCoursePublishing)
            .filter(AiCoursePublishing.project_id == project_id)
            .order_by(AiCoursePublishing.created_at.desc())
            .first()
        )

        if existing_publishing:
            # Bump version (simple patch increment)
            current_version = existing_publishing.version
            try:
                major, minor = current_version.split(".")
                new_version = f"{major}.{int(minor) + 1}"
            except (ValueError, AttributeError):
                new_version = "1.1"

            # Deactivate previous version
            existing_publishing.is_active = False
            self.db.commit()
        else:
            new_version = "1.0"

        # Build content snapshot
        modules = (
            self.db.query(AiCourseCreationModule)
            .filter(AiCourseCreationModule.project_id == project.id)
            .order_by(AiCourseCreationModule.position)
            .all()
        )
        content_snapshot = {
            "project": {
                "course_title": project.course_title,
                "subtitle": project.subtitle,
                "description": project.description,
                "subject": project.subject,
                "target_audience": project.target_audience,
                "education_level": project.education_level,
                "curriculum_framework": project.curriculum_framework,
                "duration_weeks": project.duration_weeks,
                "num_modules": project.num_modules,
                "lessons_per_module": project.lessons_per_module,
                "learning_objectives": project.learning_objectives,
                "expected_outcomes": project.expected_outcomes,
                "prerequisites": project.prerequisites,
            },
            "modules": [
                {
                    "module_id": m.id,
                    "module_number": m.module_number,
                    "title": m.title,
                    "description": m.description,
                    "learning_outcomes": m.learning_outcomes,
                    "estimated_hours": m.estimated_hours,
                }
                for m in modules
            ],
            "commercial": {
                "price": commercial.price,
                "currency": commercial.currency,
                "certificate_eligible": commercial.certificate_eligible,
                "visibility": commercial.visibility,
            },
        }

        publishing = AiCoursePublishing(
            project_id=project.id,
            course_slug=project.course_slug,
            version=new_version,
            is_active=True,
            is_published=True,
            published_by_open_id=self.user_open_id,
            published_at=datetime.now(timezone.utc),
            approved_by_open_id=approved_by_open_id,
            approved_at=datetime.now(timezone.utc) if approved_by_open_id else None,
            publish_notes=publish_notes,
            content_snapshot=content_snapshot,
        )
        self.db.add(publishing)
        self.db.commit()
        self.db.refresh(publishing)

        # Create version record (frozen)
        version_record = AiCourseVersion(
            publishing_id=publishing.id,
            version=new_version,
            change_summary="Initial publication",
            changed_by_open_id=self.user_open_id,
            content_snapshot=content_snapshot,
            is_frozen=True,
        )
        self.db.add(version_record)
        self.db.commit()

        # Update project status
        project.status = "published"
        project.workflow_stage = "published"
        self.db.commit()

        self._log_audit(
            action="publish_course",
            target_type="course_project",
            target_id=str(project_id),
            metadata={"course_slug": project.course_slug, "version": new_version},
        )

        return {
            "publishing_id": publishing.id,
            "project_id": project.id,
            "course_slug": project.course_slug,
            "version": new_version,
            "is_published": publishing.is_published,
            "is_active": publishing.is_active,
            "published_at": publishing.published_at.isoformat()
            if publishing.published_at
            else None,
            "approved_by_open_id": publishing.approved_by_open_id,
            "content_snapshot": content_snapshot,
        }

    async def create_new_version(
        self,
        project_id: int,
        version: str,
        change_summary: str,
    ) -> Dict[str, Any]:
        """Create a new course version without affecting the published version."""

        publishing = (
            self.db.query(AiCoursePublishing)
            .filter(AiCoursePublishing.project_id == project_id)
            .filter(AiCoursePublishing.is_active == True)
            .first()
        )
        if not publishing:
            raise ValueError(f"No active publishing record for project {project_id}")

        # Check if version already exists
        existing = (
            self.db.query(AiCourseVersion)
            .filter(
                AiCourseVersion.publishing_id == publishing.id,
                AiCourseVersion.version == version,
            )
            .first()
        )
        if existing:
            raise ValueError(f"Version {version} already exists")

        # Get current content snapshot from latest version or publishing
        latest_version = (
            self.db.query(AiCourseVersion)
            .filter(AiCourseVersion.publishing_id == publishing.id)
            .order_by(AiCourseVersion.created_at.desc())
            .first()
        )

        content_snapshot = (
            latest_version.content_snapshot if latest_version else publishing.content_snapshot
        )

        version_record = AiCourseVersion(
            publishing_id=publishing.id,
            version=version,
            change_summary=change_summary,
            changed_by_open_id=self.user_open_id,
            content_snapshot=content_snapshot,
            is_frozen=False,
        )
        self.db.add(version_record)
        self.db.commit()
        self.db.refresh(version_record)

        self._log_audit(
            action="create_course_version",
            target_type="course_version",
            target_id=str(version_record.id),
            metadata={"version": version, "change_summary": change_summary},
        )

        return {
            "version_id": version_record.id,
            "publishing_id": publishing.id,
            "version": version_record.version,
            "change_summary": version_record.change_summary,
            "changed_by_open_id": version_record.changed_by_open_id,
            "changed_at": version_record.changed_at.isoformat(),
            "is_frozen": version_record.is_frozen,
        }

    async def get_publishing_history(
        self,
        project_id: int,
    ) -> List[Dict[str, Any]]:
        """Get publishing history and versions for a project."""

        publishing = (
            self.db.query(AiCoursePublishing)
            .filter(AiCoursePublishing.project_id == project_id)
            .order_by(AiCoursePublishing.created_at.desc())
            .all()
        )

        result = []
        for p in publishing:
            versions = (
                self.db.query(AiCourseVersion)
                .filter(AiCourseVersion.publishing_id == p.id)
                .order_by(AiCourseVersion.created_at.desc())
                .all()
            )
            result.append(
                {
                    "publishing_id": p.id,
                    "course_slug": p.course_slug,
                    "version": p.version,
                    "is_active": p.is_active,
                    "is_published": p.is_published,
                    "published_by_open_id": p.published_by_open_id,
                    "published_at": p.published_at.isoformat()
                    if p.published_at
                    else None,
                    "approved_by_open_id": p.approved_by_open_id,
                    "approved_at": p.approved_at.isoformat()
                    if p.approved_at
                    else None,
                    "content_snapshot": p.content_snapshot,
                    "versions": [
                        {
                            "version": v.version,
                            "change_summary": v.change_summary,
                            "changed_by_open_id": v.changed_by_open_id,
                            "changed_at": v.changed_at.isoformat(),
                            "is_frozen": v.is_frozen,
                        }
                        for v in versions
                    ],
                }
            )

        return result

    # ===== Course Analytics =====

    async def record_analytics(
        self,
        project_id: int,
        course_slug: str,
        course_views: int = 0,
        enrolments: int = 0,
        paid_enrolments: int = 0,
        gross_revenue: int = 0,
        discounts: int = 0,
        refunds: int = 0,
        fees: int = 0,
        net_revenue: int = 0,
        completion_rate: int = 0,
        learner_feedback: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        """Record course analytics data."""

        analytics = AiCourseAnalytics(
            project_id=project_id,
            course_slug=course_slug,
            course_views=course_views,
            enrolments=enrolments,
            paid_enrolments=paid_enrolments,
            gross_revenue=gross_revenue,
            discounts=discounts,
            refunds=refunds,
            fees=fees,
            net_revenue=net_revenue,
            completion_rate=completion_rate,
            learner_feedback=learner_feedback or [],
        )
        self.db.add(analytics)
        self.db.commit()
        self.db.refresh(analytics)

        self._log_audit(
            action="record_course_analytics",
            target_type="course_analytics",
            target_id=str(analytics.id),
            metadata={"course_slug": course_slug, "date": analytics.created_at.isoformat()},
        )

        return {
            "analytics_id": analytics.id,
            "project_id": project_id,
            "course_slug": course_slug,
            "course_views": analytics.course_views,
            "enrolments": analytics.enrolments,
            "paid_enrolments": analytics.paid_enrolments,
            "gross_revenue": analytics.gross_revenue,
            "discounts": analytics.discounts,
            "refunds": analytics.refunds,
            "fees": analytics.fees,
            "net_revenue": analytics.net_revenue,
            "completion_rate": analytics.completion_rate,
            "learner_feedback": analytics.learner_feedback,
            "date": analytics.created_at.isoformat(),
        }

    async def get_analytics(
        self,
        project_id: int,
    ) -> List[Dict[str, Any]]:
        """Get analytics for a project."""

        analytics = (
            self.db.query(AiCourseAnalytics)
            .filter(AiCourseAnalytics.project_id == project_id)
            .order_by(AiCourseAnalytics.created_at.desc())
            .all()
        )

        return [
            {
                "analytics_id": a.id,
                "course_slug": a.course_slug,
                "course_views": a.course_views,
                "enrolments": a.enrolments,
                "paid_enrolments": a.paid_enrolments,
                "gross_revenue": a.gross_revenue,
                "discounts": a.discounts,
                "refunds": a.refunds,
                "fees": a.fees,
                "net_revenue": a.net_revenue,
                "completion_rate": a.completion_rate,
                "learner_feedback": a.learner_feedback,
                "created_at": a.created_at.isoformat(),
            }
            for a in analytics
        ]

    # ===== Convenience Methods =====

    async def get_modules(
        self,
        project_id: int,
    ) -> List[Dict[str, Any]]:
        """Get modules for a project."""

        modules = (
            self.db.query(AiCourseCreationModule)
            .filter(AiCourseCreationModule.project_id == project_id)
            .order_by(AiCourseCreationModule.position)
            .all()
        )

        return [
            {
                "module_id": m.id,
                "module_number": m.module_number,
                "title": m.title,
                "description": m.description,
                "learning_outcomes": m.learning_outcomes,
                "estimated_hours": m.estimated_hours,
                "position": m.position,
                "is_ai_generated": m.is_ai_generated,
            }
            for m in modules
        ]

    async def get_lessons(
        self,
        module_id: int,
    ) -> List[Dict[str, Any]]:
        """Get lessons for a module."""

        lessons = (
            self.db.query(AiCourseCreationLesson)
            .filter(AiCourseCreationLesson.module_id == module_id)
            .order_by(AiCourseCreationLesson.position)
            .all()
        )

        return [
            {
                "lesson_id": l.id,
                "module_id": l.module_id,
                "lesson_number": l.lesson_number,
                "title": l.title,
                "summary": l.summary,
                "learning_outcomes": l.learning_outcomes,
                "duration_minutes": l.duration_minutes,
                "position": l.position,
                "is_ai_generated": l.is_ai_generated,
                "is_editable": l.is_editable,
            }
            for l in lessons
        ]

    async def get_lesson_content(
        self,
        lesson_id: int,
    ) -> Optional[Dict[str, Any]]:
        """Get detailed content for a lesson."""

        content = (
            self.db.query(AiCourseCreationContent)
            .filter(AiCourseCreationContent.lesson_id == lesson_id)
            .first()
        )
        if not content:
            return None

        return {
            "content_id": content.id,
            "lesson_id": content.lesson_id,
            "content_type": content.content_type,
            "title": content.title,
            "body": content.body,
            "examples": content.examples,
            "case_studies": content.case_studies,
            "activities": content.activities,
            "practical_exercises": content.practical_exercises,
            "quizzes": content.quizzes,
            "assignments": content.assignments,
            "projects": content.projects,
            "capstone_assessment": content.capstone_assessment,
            "certification_criteria": content.certification_criteria,
            "is_editable": content.is_editable,
            "position": content.position,
            "created_at": content.created_at.isoformat(),
            "updated_at": content.updated_at.isoformat(),
        }

    # ===== Private Helpers =====

    def _log_audit(
        self,
        action: str,
        target_type: str,
        target_id: str,
        model_used: Optional[str] = None,
        prompt_tokens: int = 0,
        completion_tokens: int = 0,
        total_tokens: int = 0,
        estimated_cost_usd: float = 0.0,
        metadata: Optional[Dict[str, Any]] = None,
        source_attribution: Optional[List[Dict[str, Any]]] = None,
        hallucination_risk: str = "low",
        validation_status: str = "advisory",
    ):
        """Write an audit log entry for the course creation operation."""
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


async def get_ai_course_creation_service(
    db: Session, user_open_id: str
) -> AiCourseCreationService:
    """Dependency to get an AiCourseCreationService instance."""
    return AiCourseCreationService(db=db, user_open_id=user_open_id)
