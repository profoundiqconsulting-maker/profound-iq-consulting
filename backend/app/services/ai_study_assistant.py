"""AI Study Assistant Service.

Generates curriculum-aware study materials for learners:
- Study notes, summaries, key concepts, definitions
- Flashcards, revision questions, concept comparisons
- Revision schedules, topic explanations, practice activities

All materials respect the learner's education level, curriculum framework,
and access permissions. Uses RAG to retrieve relevant lesson content.
"""

import json
import logging
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import (
    AiCbeLearningArea,
    AiCbeLearningOutcome,
    AiCbetCompetencyUnit,
    AiCbetCompetencyUnitOutcome,
    AiUniversityCourseOutcome,
    AiAccessControl,
    AiDocumentUpload,
    AiDocumentChunk,
    AiGovernanceLog,
)
from app.services.ai_service import AIService, AIRequest, ModelConfig
from app.services.ai_service import get_ai_service as get_ai_service_func
from app.services.rag_service import RAGService, RAGConfig, get_rag_service as get_rag_service_func
from app.services.ai_governance import AIGovernanceService, get_governance_service

settings = get_settings()
logger = logging.getLogger(__name__)


# ===== Study Material Types =====

STUDY_MATERIAL_TYPES = {
    "study_notes": {
        "label": "Study Notes",
        "description": "Comprehensive notes organized by topic and learning outcome",
        "prompt_template_key": "study_study_notes",
    },
    "summary": {
        "label": "Summary",
        "description": "Concise summary of key points",
        "prompt_template_key": "study_summary",
    },
    "key_concepts": {
        "label": "Key Concepts",
        "description": "Most important concepts with definitions",
        "prompt_template_key": "study_key_concepts",
    },
    "definitions": {
        "label": "Definitions",
        "description": "Key terms and their definitions",
        "prompt_template_key": "study_definitions",
    },
    "flashcards": {
        "label": "Flashcards",
        "description": "Q&A flashcards for active recall",
        "prompt_template_key": "study_flashcards",
    },
    "revision_questions": {
        "label": "Revision Questions",
        "description": "Practice questions for exam preparation",
        "prompt_template_key": "study_revision_questions",
    },
    "concept_comparisons": {
        "label": "Concept Comparisons",
        "description": "Compare and contrast related concepts",
        "prompt_template_key": "study_concept_comparisons",
    },
    "revision_schedule": {
        "label": "Revision Schedule",
        "description": "Structured revision plan with timeline",
        "prompt_template_key": "study_revision_schedule",
    },
    "topic_explanation": {
        "label": "Topic Explanation",
        "description": "In-depth explanation of a specific topic",
        "prompt_template_key": "study_topic_explanation",
    },
    "practice_activities": {
        "label": "Practice Activities",
        "description": "Hands-on exercises and activities",
        "prompt_template_key": "study_practice_activities",
    },
}


# ===== Study Assistant Service =====

class AiStudyAssistantService:
    """Core AI Study Assistant service."""

    def __init__(
        self,
        db: Session,
        user_open_id: str,
        ai_service: Optional[AIService] = None,
        rag_service: Optional[RAGService] = None,
        governance_service: Optional[AIGovernanceService] = None,
    ):
        self.db = db
        self.user_open_id = user_open_id
        self.ai_service = ai_service
        self.rag_service = rag_service
        self.governance_service = governance_service

    async def _ensure_services(self):
        if self.ai_service is None:
            self.ai_service = await get_ai_service_func(self.db, self.user_open_id)
        if self.rag_service is None:
            self.rag_service = RAGService(
                db=self.db,
                user_open_id=self.user_open_id,
                ai_service=self.ai_service,
            )
        if self.governance_service is None:
            self.governance_service = get_governance_service(self.db)

    # ===== Generate Study Material =====

    async def generate_study_material(
        self,
        material_type: str,
        topic: str,
        course_slug: str,
        lesson_id: Optional[str] = None,
        framework_type: Optional[str] = None,
        framework_version_id: Optional[int] = None,
        education_level_id: Optional[int] = None,
        learning_area_id: Optional[int] = None,
        strand_id: Optional[int] = None,
        sub_strand_id: Optional[int] = None,
        institution_id: Optional[int] = None,
        custom_instructions: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Generate study material of the specified type."""
        await self._ensure_services()

        if material_type not in STUDY_MATERIAL_TYPES:
            material_type = "study_notes"

        material_config = STUDY_MATERIAL_TYPES[material_type]

        # Build lesson context for RAG retrieval
        lesson_context = {
            "course_slug": course_slug,
            "lesson_id": lesson_id or "",
            "framework_type": framework_type,
            "framework_version_id": framework_version_id,
            "education_level_id": education_level_id,
            "learning_area_id": learning_area_id,
            "strand_id": strand_id,
            "sub_strand_id": sub_strand_id,
            "institution_id": institution_id,
            "user_id": self.user_open_id,
        }

        # Retrieve relevant content via RAG
        rag_config = RAGConfig(
            n_results=8,
            similarity_threshold=0.5,
            include_sources=True,
            respect_permissions=True,
        )

        curriculum_context = None
        if framework_type:
            curriculum_context = {
                "framework_type": framework_type,
                "framework_version_id": framework_version_id,
                "education_level_id": education_level_id,
                "learning_area_id": learning_area_id,
            }

        rag_result = await self.rag_service.retrieve(
            query=f"{topic} {material_config['label']}",
            config=rag_config,
            source_types=["course_lesson", "document", "curriculum"],
            institution_id=institution_id,
            course_slug=course_slug,
            curriculum_context=curriculum_context,
            user_institution_id=institution_id,
            user_course_slug=course_slug,
        )

        # Build system prompt based on framework type
        system_prompt = self._build_study_system_prompt(
            material_config=material_config,
            topic=topic,
            lesson_context=lesson_context,
            curriculum_context=curriculum_context,
            custom_instructions=custom_instructions,
        )

        # Add RAG context
        if rag_result.context_block:
            system_prompt += f"\n\n{rag_result.context_block}"

        # Build messages
        messages = [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": f"Generate {material_config['label']} for: {topic}",
            },
        ]

        # Generate AI response
        model_config = ModelConfig(
            provider="openai",
            model_name=settings.chat_model,
            model_type="chat",
            max_tokens=2000,
            temperature=0.7,
        )

        ai_request = AIRequest(
            messages=messages,
            model_config=model_config,
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        # Run governance validation
        validation = await self.governance_service.validate_response(
            response_content=ai_response.content,
            validator_types=["grounding", "factuality", "bias", "safety"],
            context=rag_result.context_block,
            sources=[
                {
                    "content": c.content,
                    "source_name": c.source_name,
                    "relevance_score": c.relevance_score,
                }
                for c in rag_result.chunks[:5]
            ],
        )

        # Apply safety safeguards
        if validation["overall_result"] == "failed":
            ai_response.content = (
                "I'm unable to generate study material for this topic at this time. "
                "Please consult your teacher or instructor."
            )
        elif validation["hallucination_risk"] == "high":
            ai_response.content += (
                "\n\n*Note: Some content may need verification. "
                "Please cross-reference with your course materials.*"
            )

        # Log governance
        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="generate_study_material",
            target_type="study_material",
            target_id=f"{material_type}:{topic}",
            model_used=ai_response.model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[
                {"source": c.source_name, "relevance": c.relevance_score}
                for c in rag_result.chunks[:5]
            ],
            hallucination_risk=validation["hallucination_risk"],
            validation_status=validation["overall_result"],
        )

        return {
            "material_type": material_type,
            "material_label": material_config["label"],
            "topic": topic,
            "content": ai_response.content,
            "model": ai_response.model,
            "sources": [
                {
                    "source_name": c.source_name,
                    "source_type": c.source_type,
                    "relevance_score": c.relevance_score,
                    "framework_type": c.framework_type,
                    "education_level": c.education_level,
                    "learning_area": c.learning_area,
                }
                for c in rag_result.chunks
            ],
            "validation": {
                "overall_result": validation["overall_result"],
                "confidence_score": validation["confidence_score"],
                "hallucination_risk": validation["hallucination_risk"],
            },
            "course_slug": course_slug,
            "lesson_id": lesson_id,
            "framework_type": framework_type,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

    # ===== Specific Study Material Generators =====

    async def generate_study_notes(
        self,
        topic: str,
        course_slug: str,
        lesson_id: Optional[str] = None,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        """Generate comprehensive study notes."""
        return await self.generate_study_material(
            material_type="study_notes",
            topic=topic,
            course_slug=course_slug,
            lesson_id=lesson_id,
            **kwargs,
        )

    async def generate_summary(
        self,
        topic: str,
        course_slug: str,
        lesson_id: Optional[str] = None,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        """Generate a concise summary."""
        return await self.generate_study_material(
            material_type="summary",
            topic=topic,
            course_slug=course_slug,
            lesson_id=lesson_id,
            **kwargs,
        )

    async def generate_key_concepts(
        self,
        topic: str,
        course_slug: str,
        lesson_id: Optional[str] = None,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        """Generate key concepts with definitions."""
        return await self.generate_study_material(
            material_type="key_concepts",
            topic=topic,
            course_slug=course_slug,
            lesson_id=lesson_id,
            **kwargs,
        )

    async def generate_definitions(
        self,
        topic: str,
        course_slug: str,
        lesson_id: Optional[str] = None,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        """Generate key term definitions."""
        return await self.generate_study_material(
            material_type="definitions",
            topic=topic,
            course_slug=course_slug,
            lesson_id=lesson_id,
            **kwargs,
        )

    async def generate_flashcards(
        self,
        topic: str,
        course_slug: str,
        lesson_id: Optional[str] = None,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        """Generate Q&A flashcards."""
        return await self.generate_study_material(
            material_type="flashcards",
            topic=topic,
            course_slug=course_slug,
            lesson_id=lesson_id,
            **kwargs,
        )

    async def generate_revision_questions(
        self,
        topic: str,
        course_slug: str,
        lesson_id: Optional[str] = None,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        """Generate revision questions."""
        return await self.generate_study_material(
            material_type="revision_questions",
            topic=topic,
            course_slug=course_slug,
            lesson_id=lesson_id,
            **kwargs,
        )

    async def generate_concept_comparisons(
        self,
        topic: str,
        course_slug: str,
        lesson_id: Optional[str] = None,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        """Generate concept comparisons."""
        return await self.generate_study_material(
            material_type="concept_comparisons",
            topic=topic,
            course_slug=course_slug,
            lesson_id=lesson_id,
            **kwargs,
        )

    async def generate_revision_schedule(
        self,
        topic: str,
        course_slug: str,
        lesson_id: Optional[str] = None,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        """Generate a revision schedule."""
        return await self.generate_study_material(
            material_type="revision_schedule",
            topic=topic,
            course_slug=course_slug,
            lesson_id=lesson_id,
            **kwargs,
        )

    async def generate_topic_explanation(
        self,
        topic: str,
        course_slug: str,
        lesson_id: Optional[str] = None,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        """Generate an in-depth topic explanation."""
        return await self.generate_study_material(
            material_type="topic_explanation",
            topic=topic,
            course_slug=course_slug,
            lesson_id=lesson_id,
            **kwargs,
        )

    async def generate_practice_activities(
        self,
        topic: str,
        course_slug: str,
        lesson_id: Optional[str] = None,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        """Generate practice activities."""
        return await self.generate_study_material(
            material_type="practice_activities",
            topic=topic,
            course_slug=course_slug,
            lesson_id=lesson_id,
            **kwargs,
        )

    # ===== System Prompt Building =====

    def _build_study_system_prompt(
        self,
        material_config: Dict[str, Any],
        topic: str,
        lesson_context: Dict[str, Any],
        curriculum_context: Optional[Dict[str, Any]],
        custom_instructions: Optional[str],
    ) -> str:
        """Build a study-material-specific system prompt."""

        education_level = lesson_context.get("education_level", "general")
        learning_area = lesson_context.get("learning_area", "")
        framework_type = lesson_context.get("framework_type", "general")

        mode_instruction = self._get_material_instruction(material_type=material_config["prompt_template_key"])

        framework_line = ""
        if framework_type == "CBE":
            framework_line = (
                "- Framework: CBE (Competency-Based Education, Kenya)\n"
                "- Align with learning outcomes, strands, and sub-strands\n"
                "- Use developmentally appropriate language\n"
                "- Promote competency development and inquiry-based learning\n"
            )
        elif framework_type == "CBET":
            framework_line = (
                "- Framework: CBET (Competency-Based Education and Training)\n"
                "- Align with competency units and performance criteria\n"
                "- Focus on occupational concepts and practical application\n"
                "- Emphasize workplace readiness\n"
            )
        elif framework_type == "UNIVERSITY":
            framework_line = (
                "- Framework: University Higher Education\n"
                "- Align with course outcomes and Bloom's taxonomy levels\n"
                "- Support advanced conceptual understanding\n"
                "- Encourage research and critical thinking\n"
            )

        prompt = f"""You are Profound IQ's AI Study Assistant.

STUDENT CONTEXT:
- Education Level: {education_level}
- Learning Area: {learning_area or "General"}
- Framework: {framework_type}

TASK: Generate {material_config['label']} for the topic: "{topic}"

MATERIAL INSTRUCTION: {mode_instruction}

CURRICULUM FRAMEWORK:
{framework_line}

CUSTOM INSTRUCTIONS: {custom_instructions or "None"}

STUDY MATERIAL PRINCIPLES:
1. Respect the learner's education level — use appropriate language and complexity
2. Align all content with the specified curriculum framework and learning outcomes
3. Organize material logically with clear headings and structure
4. Include practical examples relevant to the learner's context
5. Distinguish between curriculum-sourced content and AI-generated supplementary content
6. Encourage active learning and self-assessment
7. Do not provide direct answers to assessment questions — guide understanding instead
8. Include source citations where material is based on retrieved course content
9. Make materials suitable for independent study and revision
10. Be accurate, clear, and encouraging

OUTPUT FORMAT:
- Use markdown formatting with clear headings (##, ###)
- Use bullet points and numbered lists where appropriate
- Include a "Key Takeaways" section at the end
- Include source citations in the format [Source: Document Name] where applicable
"""

        return prompt

    def _get_material_instruction(self, material_type: str) -> str:
        instructions = {
            "study_study_notes": "Create comprehensive, well-organized study notes with clear headings, subheadings, and bullet points. Include examples and practice points.",
            "study_summary": "Create a concise summary covering the most important points. Use bullet points for readability. Keep it under 300 words if possible.",
            "study_key_concepts": "Identify and explain the 5-8 most important concepts. For each concept, provide a clear definition and brief explanation of why it matters.",
            "study_definitions": "List key terms with their definitions. Organize alphabetically or by importance. Include context for how each term is used.",
            "study_flashcards": "Create 10-15 Q&A flashcards. Each flashcard should have a question on one side and answer on the other. Focus on active recall.",
            "study_revision_questions": "Create 10-15 revision questions ranging from easy to challenging. Include answers with brief explanations. Mix question types (multiple choice, short answer, essay).",
            "study_concept_comparisons": "Compare and contrast 2-4 related concepts. Use a comparison table format. Highlight similarities and differences clearly.",
            "study_revision_schedule": "Create a structured revision plan with suggested timeline, topics to cover each day, and recommended study methods.",
            "study_topic_explanation": "Provide an in-depth explanation of the topic. Include background, key principles, examples, and common misconceptions.",
            "study_practice_activities": "Create hands-on exercises and activities. Include instructions, materials needed, and expected outcomes.",
        }
        return instructions.get(material_type, "Generate helpful study material.")


# ===== Convenience Function =====

async def get_ai_study_assistant_service(
    db: Session,
    user_open_id: str,
) -> AiStudyAssistantService:
    """Get an AI Study Assistant service instance."""
    ai_service = await get_ai_service_func(db, user_open_id)
    rag_service = RAGService(
        db=db,
        user_open_id=user_open_id,
        ai_service=ai_service,
    )
    governance_service = get_governance_service(db)
    return AiStudyAssistantService(
        db=db,
        user_open_id=user_open_id,
        ai_service=ai_service,
        rag_service=rag_service,
        governance_service=governance_service,
    )
