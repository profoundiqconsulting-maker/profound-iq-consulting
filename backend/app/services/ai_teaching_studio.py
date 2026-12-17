"""AI Teaching Intelligence Studio Service.

Provides comprehensive AI-powered teaching support:
- Scheme of Work generation (CBE, CBET, University)
- Lesson Plan generation
- Teaching Resource generation
- Authentic Assessment Studio
- Rubric Generator
- Assessment Analysis and Intelligence

All AI-generated content remains advisory - teachers retain control and approval.
"""

import json
import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import SessionLocal
from app.models.ai_assessment import (
    AiAuthenticAssessment,
    AiAuthenticAssessmentSubmission,
    AiAssessmentRubric,
    AiAssessmentRubricCriterion,
    AiAssessmentRubricPerformanceLevel,
    AiTeachingAssessmentAnalysis,
    AiTeachingResource,
    AiTeachingSchemeOfWork,
    AiTeachingSchemeLesson,
    AiTeachingSchemeWeek,
    AiTeachingLessonPlan,
    AiTeachingReport,
)
from app.services.ai_service import AIService, AIRequest, ModelConfig
from app.services.ai_service import get_ai_service as get_ai_service_func

settings = get_settings()
logger = logging.getLogger(__name__)


class AiTeachingStudioService:
    """Core AI Teaching Intelligence Studio service."""

    def __init__(
        self,
        db: Session,
        user_open_id: str,
        ai_service: Optional[AIService] = None,
        governance_service: Optional[Any] = None,
    ):
        self.db = db
        self.user_open_id = user_open_id
        self.ai_service = ai_service
        self.governance_service = governance_service

    async def _ensure_services(self):
        if self.ai_service is None:
            self.ai_service = await get_ai_service_func(self.db, self.user_open_id)

    # ===== Scheme of Work Generation =====

    async def generate_scheme_of_work(
        self,
        framework_type: str,
        framework_version_id: Optional[int],
        country_id: Optional[int],
        education_level_id: Optional[int],
        learning_area_id: Optional[int],
        senior_school_pathway_id: Optional[int],
        strand_id: Optional[int],
        sub_strand_id: Optional[int],
        competency_id: Optional[str],
        scheme_name: str,
        academic_year: str,
        term_or_semester: str,
        teaching_weeks: int,
        lessons_per_week: int,
        start_date: Optional[str],
        end_date: Optional[str],
    ) -> Dict[str, Any]:
        """Generate a scheme of work using AI."""

        await self._ensure_services()

        # Build context for AI generation
        context_info = await self._get_curriculum_context(
            framework_type=framework_type,
            framework_version_id=framework_version_id,
            country_id=country_id,
            education_level_id=education_level_id,
            learning_area_id=learning_area_id,
            senior_school_pathway_id=senior_school_pathway_id,
            strand_id=strand_id,
            sub_strand_id=sub_strand_id,
            competency_id=competency_id,
        )

        # Build system prompt
        system_prompt = self._build_scheme_system_prompt(
            framework_type=framework_type,
            framework_version_id=framework_version_id,
            education_level_id=education_level_id,
            learning_area_id=learning_area_id,
            senior_school_pathway_id=senior_school_pathway_id,
            strand_id=strand_id,
            sub_strand_id=sub_strand_id,
            competency_id=competency_id,
            academic_year=academic_year,
            term_or_semester=term_or_semester,
            teaching_weeks=teaching_weeks,
            lessons_per_week=lessons_per_week,
            context_info=context_info,
        )

        ai_request = AIRequest(
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": f"Generate a comprehensive scheme of work for '{scheme_name}' covering {teaching_weeks} weeks with {lessons_per_week} lessons per week.",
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

        # Create scheme of work record
        scheme = AiTeachingSchemeOfWork(
            framework_type=framework_type,
            framework_version_id=framework_version_id,
            country_id=country_id,
            education_level_id=education_level_id,
            learning_area_id=learning_area_id,
            senior_school_pathway_id=senior_school_pathway_id,
            strand_id=strand_id,
            sub_strand_id=sub_strand_id,
            competency_id=competency_id,
            scheme_name=scheme_name,
            academic_year=academic_year,
            term_or_semester=term_or_semester,
            teaching_weeks=teaching_weeks,
            lessons_per_week=lessons_per_week,
            start_date=datetime.fromisoformat(start_date) if start_date else None,
            end_date=datetime.fromisoformat(end_date) if end_date else None,
            status="draft",
            total_hours=teaching_weeks * lessons_per_week * 40,  # Default 40 min per lesson
            created_by_open_id=self.user_open_id,
        )
        self.db.add(scheme)
        self.db.commit()
        self.db.refresh(scheme)

        # Generate week-by-week breakdown
        weeks = await self._generate_scheme_weeks(
            scheme_id=scheme.id,
            weeks=teaching_weeks,
            lessons_per_week=lessons_per_week,
            framework_type=framework_type,
            competency_id=competency_id,
            ai_response_content=ai_response.content,
        )

        # Log governance
        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="generate_scheme_of_work",
            target_type="scheme_of_work",
            target_id=str(scheme.id),
            model_used=settings.chat_model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[{"framework_type": framework_type, "competency_id": competency_id}],
            hallucination_risk="low",
            validation_status="advisory",
        )

        return {
            "scheme_id": scheme.id,
            "scheme_name": scheme.scheme_name,
            "framework_type": scheme.framework_type,
            "academic_year": scheme.academic_year,
            "term_or_semester": scheme.term_or_semester,
            "teaching_weeks": scheme.teaching_weeks,
            "lessons_per_week": scheme.lessons_per_week,
            "total_hours": scheme.total_hours,
            "status": scheme.status,
            "weeks": weeks,
            "ai_content": ai_response.content,
            "created_at": scheme.created_at.isoformat(),
        }

    async def _generate_scheme_weeks(
        self,
        scheme_id: int,
        weeks: int,
        lessons_per_week: int,
        framework_type: str,
        competency_id: Optional[str],
        ai_response_content: str,
    ) -> List[Dict[str, Any]]:
        """Generate week-by-week breakdown for scheme of work."""
        weeks_data = []
        for week_num in range(1, weeks + 1):
            week = AiTeachingSchemeWeek(
                scheme_id=scheme_id,
                week_number=week_num,
                week_title=f"Week {week_num}",
                weekly_theme=f"Week {week_num} learning focus",
                total_hours=lessons_per_week * 40,
                is_published=False,
            )
            self.db.add(week)
            self.db.commit()
            self.db.refresh(week)

            # Generate lessons for this week
            lessons = []
            for lesson_num in range(1, lessons_per_week + 1):
                lesson = AiTeachingSchemeLesson(
                    week_id=week.id,
                    lesson_number=lesson_number,
                    lesson_title=f"Lesson {lesson_number}",
                    lesson_objectives=[],
                    learning_outcome_ids=[],
                    competency_ids=[competency_id] if competency_id else [],
                    strand_ids=[],
                    sub_strand_ids=[],
                    key_inquiry_questions=[],
                    core_competencies=[],
                    values=[],
                    pcis=[],
                    learning_experiences=[],
                    resources=[],
                    assessment="",
                    reflection_remarks="",
                    duration_minutes=40,
                    is_published=False,
                )
                self.db.add(lesson)
                self.db.commit()
                self.db.refresh(lesson)

                lessons.append({
                    "lesson_id": lesson.id,
                    "lesson_number": lesson.lesson_number,
                    "lesson_title": lesson.lesson_title,
                    "duration_minutes": lesson.duration_minutes,
                })

            weeks_data.append({
                "week_id": week.id,
                "week_number": week.week_number,
                "week_title": week.week_title,
                "weekly_theme": week.weekly_theme,
                "total_hours": week.total_hours,
                "is_published": week.is_published,
                "lessons": lessons,
            })

        return weeks_data

    async def _get_curriculum_context(
        self,
        framework_type: str,
        framework_version_id: Optional[int],
        country_id: Optional[int],
        education_level_id: Optional[int],
        learning_area_id: Optional[int],
        senior_school_pathway_id: Optional[int],
        strand_id: Optional[int],
        sub_strand_id: Optional[int],
        competency_id: Optional[str],
    ) -> Dict[str, Any]:
        """Get curriculum context for scheme generation."""
        context = {
            "framework_type": framework_type,
            "framework_version_id": framework_version_id,
            "country_id": country_id,
            "education_level_id": education_level_id,
            "learning_area_id": learning_area_id,
            "senior_school_pathway_id": senior_school_pathway_id,
            "strand_id": strand_id,
            "sub_strand_id": sub_strand_id,
            "competency_id": competency_id,
        }

        # Try to get competency details
        if competency_id:
            # Try CBE competency
            comp = self.db.query(AiCbeCompetency).filter(
                AiCbeCompetency.competency_id == competency_id
            ).first()
            if comp:
                context["competency_name"] = comp.competency_name
                context["framework_type"] = "CBE"
                return context

            # Try CBET competency unit
            comp = self.db.query(AiCbetCompetencyUnit).filter(
                AiCbetCompetencyUnit.unit_code == competency_id
            ).first()
            if comp:
                context["competency_name"] = comp.unit_name
                context["framework_type"] = "CBET"
                return context

            # Try University course outcome
            outcome = self.db.query(AiUniversityCourseOutcome).filter(
                AiUniversityCourseOutcome.outcome_code == competency_id
            ).first()
            if outcome:
                context["competency_name"] = outcome.outcome_text
                context["framework_type"] = "UNIVERSITY"
                return context

        return context

    async def _build_scheme_system_prompt(
        self,
        framework_type: str,
        framework_version_id: Optional[int],
        education_level_id: Optional[int],
        learning_area_id: Optional[int],
        senior_school_pathway_id: Optional[int],
        strand_id: Optional[int],
        sub_strand_id: Optional[int],
        competency_id: Optional[str],
        academic_year: str,
        term_or_semester: str,
        teaching_weeks: int,
        lessons_per_week: int,
        context_info: Dict[str, Any],
    ) -> str:
        """Build system prompt for scheme of work generation."""

        framework_info = ""
        if framework_type == "CBE":
            framework_info = (
                "Framework: CBE (Competency-Based Education, Kenya)\n"
                "Include: Education Level, Learning Area, Strand, Sub-strand, "
                "Learning Outcomes, Core Competencies, Values, PCIs, "
                "Key Inquiry Questions, Learning Experiences, Resources, "
                "Assessment methods, Reflection and Remarks."
            )
        elif framework_type == "CBET":
            framework_info = (
                "Framework: CBET (Competency-Based Education and Training, TVET)\n"
                "Include: Qualification, Programme, Competency Unit, "
                "Learning Outcomes, Performance Criteria, Knowledge Requirements, "
                "Practical Skills, Training Activities, Resources, Assessment Evidence, "
                "Workplace Learning activities."
            )
        elif framework_type == "UNIVERSITY":
            framework_info = (
                "Framework: University Higher Education\n"
                "Include: Institution, Faculty/School, Programme, Qualification Level, "
                "Course Unit, Credit Value, Workload Hours, Course Outcomes, Topics, "
                "Teaching Activities, Assessment Methods, References."
            )

        prompt = f"""You are an expert curriculum developer and teacher trainer for Profound IQ.

Generate a comprehensive scheme of work based on the following parameters:

FRAMEWORK: {framework_type}
{framework_info}

ACADEMIC YEAR: {academic_year}
TERM/SEMESTER: {term_or_semester}
TEACHING WEEKS: {teaching_weeks}
LESSONS PER WEEK: {lessons_per_week}

CONTEXT: {context_info}

OUTPUT FORMAT:
Provide a structured scheme of work with:
1. Overview section (course overview, total hours, weekly breakdown)
2. Week-by-week breakdown with:
   - Week number and dates
   - Week theme/focus
   - Lessons per week with lesson titles and objectives
   - Learning outcomes/competencies covered
   - Key inquiry questions
   - Core competencies developed
   - Values and PCIs addressed
   - Learning experiences planned
   - Resources required
   - Assessment methods
3. Resources required summary
4. Assessment strategy overview

Ensure all content aligns with the specified curriculum framework and is developmentally appropriate for the specified education level.

Return the response as well-structured text that can be easily converted into a structured document.
"""

        return prompt

    # ===== Lesson Plan Generation =====

    async def generate_lesson_plan(
        self,
        scheme_week_id: Optional[int],
        scheme_lesson_id: Optional[int],
        framework_type: str,
        framework_version_id: Optional[int],
        competency_id: Optional[str],
        competency_code: Optional[str],
        lesson_title: str,
        lesson_description: Optional[str],
        grade_or_level: Optional[str],
        subject_or_learning_area: Optional[str],
        duration_minutes: int,
        teaching_methodology: str,
        prerequisite_knowledge: Optional[str],
        lesson_objectives: list,
        learning_outcome_ids: list,
        introduction: Optional[str],
        lesson_development: list,
        teacher_activities: list,
        learner_activities: list,
        learning_resources: list,
        differentiated_instruction: list,
        assessment: Optional[str],
        reflection: Optional[str],
        follow_up_activities: Optional[str],
    ) -> Dict[str, Any]:
        """Generate an AI-enhanced lesson plan."""

        await self._ensure_services()

        # Build AI-enhanced lesson plan
        system_prompt = f"""You are an expert curriculum developer and master teacher.

Generate a comprehensive lesson plan based on the following details:

FRAMEWORK: {framework_type}
TEACHING METHODOLOGY: {teaching_methodology}
DURATION: {duration_minutes} minutes
SUBJECT/LEARNING AREA: {subject_or_learning_area or 'Not specified'}
GRADE/LEVEL: {grade_or_level or 'Not specified'}
COMPETENCY: {competency_id or 'Not specified'}

LESSON TITLE: {lesson_title}
LESSON DESCRIPTION: {lesson_description or 'Not specified'}

PREREQUISITE KNOWLEDGE: {prerequisite_knowledge or 'Not specified'}

LEARNING OBJECTIVES:
{json.dumps(lesson_objectives, indent=2)}

INTRODUCTION: {introduction or 'Not specified'}

LESSON DEVELOPMENT:
{json.dumps(lesson_development, indent=2)}

TEACHER ACTIVITIES:
{json.dumps(teacher_activities, indent=2)}

LEARNER ACTIVITIES:
{json.dumps(learner_activities, indent=2)}

LEARNING RESOURCES:
{json.dumps(learning_resources, indent=2)}

DIFFERENTIATED INSTRUCTION:
{json.dumps(differentiated_instruction, indent=2)}

ASSESSMENT: {assessment or 'Not specified'}

REFLECTION: {reflection or 'Not specified'}

FOLLOW-UP ACTIVITIES: {follow_up_activities or 'Not specified'}

Generate a complete, well-structured lesson plan document with:
1. Lesson header information
2. Detailed lesson flow with timing
3. Teacher and learner activities
4. Resources needed
5. Assessment methods
6. Differentiation strategies
7. Reflection prompts
8. Follow-up activities

Format as structured text suitable for a professional lesson plan document.
"""

        ai_request = AIRequest(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Generate a comprehensive lesson plan for: {lesson_title}"},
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

        # Create lesson plan record
        lesson_plan = AiTeachingLessonPlan(
            scheme_week_id=scheme_week_id,
            scheme_lesson_id=scheme_lesson_id,
            framework_type=framework_type,
            framework_version_id=None,
            competency_id=competency_id,
            lesson_title=lesson_title,
            lesson_description=lesson_description,
            grade_or_level=grade_or_level,
            subject_or_learning_area=subject_or_learning_area,
            duration_minutes=duration_minutes,
            teaching_methodology=teaching_methodology,
            prerequisite_knowledge=prerequisite_knowledge,
            lesson_objectives=lesson_objectives,
            learning_outcome_ids=learning_outcome_ids,
            introduction=introduction,
            lesson_development=lesson_development,
            teacher_activities=teacher_activities,
            learner_activities=learner_activities,
            learning_resources=learning_resources,
            differentiated_instruction=differentiated_instruction,
            assessment=assessment,
            reflection=reflection,
            follow_up_activities=follow_up_activities,
            is_editable=True,
            is_published=False,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(lesson_plan)
        self.db.commit()
        self.db.refresh(lesson_plan)

        # Log governance
        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="generate_lesson_plan",
            target_type="lesson_plan",
            target_id=str(lesson_plan.id),
            model_used=settings.chat_model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[{"competency_id": competency_id, "framework_type": framework_type}],
            hallucination_risk="low",
            validation_status="advisory",
        )

        return {
            "lesson_plan_id": lesson_plan.id,
            "lesson_title": lesson_plan.lesson_title,
            "framework_type": framework_type,
            "competency_id": competency_id,
            "duration_minutes": duration_minutes,
            "teaching_methodology": teaching_methodology,
            "is_published": lesson_plan.is_published,
            "ai_content": ai_response.content,
            "created_at": lesson_plan.created_at.isoformat(),
        }

    # ===== Document/Resource Generation =====

    async def generate_teacher_resources(
        self,
        lesson_plan_id: Optional[int],
        framework_type: str,
        competency_id: Optional[str],
        resource_type: str,
        resource_title: str,
        resource_description: Optional[str],
        target_audience: str = "teacher",
        difficulty_level: str = "medium",
        estimated_minutes: Optional[int] = None,
    ) -> Dict[str, Any]:
        """Generate AI teaching resources (worksheets, slides, handouts, etc.)."""

        await self._ensure_services()

        system_prompt = f"""You are an expert curriculum resource developer.

Generate {resource_type} content based on:
- Framework: {framework_type}
- Competency: {competency_id or 'Not specified'}
- Resource Title: {resource_title}
- Resource Description: {resource_description or 'Not specified'}
- Target Audience: {target_audience}
- Difficulty Level: {difficulty_level}
- Estimated Time: {estimated_minutes or 'Not specified'} minutes

Generate comprehensive, classroom-ready content that teachers can use directly.
Include clear instructions, examples, and assessment points where applicable.
"""

        ai_request = AIRequest(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Generate {resource_type} content for: {resource_title}"},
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

        resource = AiTeachingResource(
            lesson_plan_id=lesson_plan_id,
            framework_type=framework_type,
            competency_id=competency_id,
            resource_title=resource_title,
            resource_type=resource_type,
            resource_content={"content": ai_response.content, "generated_at": datetime.now(timezone.utc).isoformat()},
            is_editable=True,
            is_published=False,
            target_audience=target_audience,
            difficulty_level=difficulty_level,
            estimated_minutes=estimated_minutes,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(resource)
        self.db.commit()
        self.db.refresh(resource)

        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="generate_teaching_resource",
            target_type="teaching_resource",
            target_id=str(resource.id),
            model_used=settings.chat_model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[{"competency_id": competency_id, "framework_type": framework_type}],
            hallucination_risk="low",
            validation_status="advisory",
        )

        return {
            "resource_id": resource.id,
            "resource_title": resource.resource_title,
            "resource_type": resource.resource_type,
            "content": ai_response.content,
            "model": ai_response.model,
            "created_at": resource.created_at.isoformat(),
        }

    # ===== Assessment Analysis and Intelligence =====

    async def generate_assessment_analysis(
        self,
        assessment_id: Optional[int],
        user_open_id: Optional[str],
        course_slug: Optional[str],
        competency_id: Optional[str],
        analysis_type: str,
    ) -> Dict[str, Any]:
        """Generate AI-powered assessment analysis and insights."""

        await self._ensure_services()

        # Gather assessment data
        assessment_data = await self._gather_assessment_data(
            assessment_id=assessment_id,
            user_open_id=user_open_id,
            course_slug=course_slug,
            competency_id=competency_id,
        )

        system_prompt = f"""You are an expert education analyst and learning designer.

Analyze the following assessment data:

Assessment Type: {analysis_type}
Course: {course_slug or 'Not specified'}
Competency: {competency_id or 'Not specified'}

Data:
{json.dumps(assessment_data, indent=2)}

Provide comprehensive analysis including:
1. Overall performance summary
2. Individual learner performance breakdown
3. Common misconceptions identified
4. Areas requiring reteaching
5. Learners requiring additional support
6. Recommendations for instructional improvement
7. Question-level performance analysis (if applicable)

Present findings clearly with actionable recommendations for teachers.
"""

        ai_request = AIRequest(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": "Generate comprehensive assessment analysis and recommendations."},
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

        analysis = AiTeachingAssessmentAnalysis(
            assessment_id=assessment_id,
            user_open_id=user_open_id or "system",
            course_slug=course_slug,
            competency_id=competency_id,
            analysis_type=analysis_type,
            analysis_data={
                "ai_analysis": ai_response.content,
                "raw_data": assessment_data,
            },
            common_misconceptions=ai_response.content,  # Will be parsed from AI response
            areas_requiring_reteaching=[],
            learners_needing_support=[],
            recommendations=[],
            is_advisory=True,
        )
        self.db.add(analysis)
        self.db.commit()
        self.db.refresh(analysis)

        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="generate_assessment_analysis",
            target_type="assessment_analysis",
            target_id=str(analysis.id),
            model_used=settings.chat_model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[{"assessment_id": assessment_id, "competency_id": competency_id}],
            hallucination_risk="low",
            validation_status="advisory",
        )

        return {
            "analysis_id": analysis.id,
            "assessment_id": assessment_id,
            "analysis_type": analysis_type,
            "analysis": ai_response.content,
            "common_misconceptions": analysis.common_misconceptions,
            "areas_requiring_reteaching": analysis.areas_requiring_reteaching,
            "learners_needing_support": analysis.learners_needing_support,
            "recommendations": analysis.recommendations,
            "is_advisory": analysis.is_advisory,
            "created_at": analysis.created_at.isoformat(),
        }

    async def _gather_assessment_data(
        self,
        assessment_id: Optional[int],
        user_open_id: Optional[str],
        course_slug: Optional[str],
        competency_id: Optional[str],
    ) -> Dict[str, Any]:
        """Gather assessment data for analysis."""
        data = {
            "assessment_id": assessment_id,
            "user_open_id": user_open_id,
            "course_slug": course_slug,
            "competency_id": competency_id,
            "assessments": [],
            "submissions": [],
        }

        if assessment_id:
            assessment = self.db.query(AiAuthenticAssessment).filter(
                AiAuthenticAssessment.id == assessment_id
            ).first()
            if assessment:
                data["assessment_title"] = assessment.assessment_title
                data["assessment_type"] = assessment.assessment_type
                data["total_points"] = assessment.total_points
                data["passing_score"] = assessment.passing_score

                submissions = self.db.query(AiAuthenticAssessmentSubmission).filter(
                    AiAuthenticAssessmentSubmission.assessment_id == assessment_id
                ).all()
                data["submissions"] = [
                    {
                        "submission_id": s.id,
                        "user_open_id": s.user_open_id,
                        "score": s.score,
                        "max_score": s.max_score,
                        "percentage_score": s.percentage_score,
                        "ai_feedback": s.ai_feedback,
                        "created_at": s.created_at.isoformat() if s.created_at else None,
                    }
                    for s in submissions
                ]

        return data

    # ===== Convenience Methods =====

    async def get_schemes_of_work(
        self,
        framework_type: Optional[str] = None,
        competency_id: Optional[str] = None,
        course_slug: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Get schemes of work for the current user."""
        query = self.db.query(AiTeachingSchemeOfWork).filter(
            AiTeachingSchemeOfWork.created_by_open_id == self.user_open_id,
            AiTeachingSchemeOfWork.is_active == True,
        )
        if framework_type:
            query = query.filter(AiTeachingSchemeOfWork.framework_type == framework_type)
        if competency_id:
            query = query.filter(AiTeachingSchemeOfWork.competency_id == competency_id)
        if course_slug:
            query = query.filter(AiTeachingSchemeOfWork.course_slug == course_slug)

        schemes = query.all()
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

    async def get_lesson_plans(
        self,
        scheme_week_id: Optional[int] = None,
        competency_id: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Get lesson plans."""
        query = self.db.query(AiTeachingLessonPlan).filter(
            AiTeachingLessonPlan.created_by_open_id == self.user_open_id,
            AiTeachingLessonPlan.is_published == True
        )
        if scheme_week_id:
            query = query.filter(AiTeachingLessonPlan.scheme_week_id == scheme_week_id)
        if competency_id:
            query = query.filter(AiTeachingLessonPlan.competency_id == competency_id)

        plans = query.all()
        return [
            {
                "lesson_plan_id": p.id,
                "lesson_title": p.lesson_title,
                "framework_type": p.framework_type,
                "competency_id": p.competency_id,
                "duration_minutes": p.duration_minutes,
                "teaching_methodology": p.teaching_methodology,
                "is_published": p.is_published,
                "created_at": p.created_at.isoformat(),
            }
            for p in plans
        ]

    async def get_teaching_resources(
        self,
        lesson_plan_id: Optional[int] = None,
        competency_id: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Get teaching resources."""
        query = self.db.query(AiTeachingResource).filter(
            AiTeachingResource.created_by_open_id == self.user_open_id,
            AiTeachingResource.is_published == True
        )
        if lesson_plan_id:
            query = query.filter(AiTeachingResource.lesson_plan_id == lesson_plan_id)
        if competency_id:
            query = query.filter(AiTeachingResource.competency_id == competency_id)

        resources = query.all()
        return [
            {
                "resource_id": r.id,
                "resource_title": r.resource_title,
                "resource_type": r.resource_type,
                "content": r.resource_content,
                "file_url": r.file_url,
                "file_type": r.file_type,
                "file_size": r.file_size,
                "target_audience": r.target_audience,
                "difficulty_level": r.difficulty_level,
                "estimated_minutes": r.estimated_minutes,
                "is_published": r.is_published,
                "created_at": r.created_at.isoformat(),
            }
            for r in resources
        ]

    async def get_authentic_assessments(
        self,
        competency_id: Optional[str] = None,
        assessment_type: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Get authentic assessments."""
        query = self.db.query(AiAuthenticAssessment).filter(
            AiAuthenticAssessment.created_by_open_id == self.user_open_id,
            AiAuthenticAssessment.is_published == True
        )
        if competency_id:
            query = query.filter(AiAuthenticAssessment.competency_id == competency_id)
        if assessment_type:
            query = query.filter(AiAuthenticAssessment.assessment_type == assessment_type)

        assessments = query.all()
        return [
            {
                "assessment_id": a.id,
                "assessment_title": a.assessment_title,
                "assessment_type": a.assessment_type,
                "assessment_description": a.assessment_description,
                "competency_id": a.competency_id,
                "total_points": a.total_points,
                "passing_score": a.passing_score,
                "duration_minutes": a.duration_minutes,
                "is_published": a.is_published,
                "created_at": a.created_at.isoformat(),
            }
            for a in assessments
        ]
