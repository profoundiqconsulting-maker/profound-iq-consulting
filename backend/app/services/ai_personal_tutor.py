"""AI Personal Tutor Service — Core tutoring engine.

Implements the Profound IQ AI Personal Tutor with:
- 12 tutor modes (explain, teach, examples, demonstrate, test, guide, etc.)
- Curriculum-aware tutoring (CBE, CBET, University)
- Adaptive conversation (misconception detection, difficulty adjustment)
- Integration with RAG, AI service, and governance layers
- Multi-tenant isolation and permission awareness
"""

import json
import logging
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import (
    AiChatSession,
    AiChatMessage,
    AiCbeLearningOutcome,
    AiCbeStrand,
    AiCbeSubStrand,
    AiCbetCompetencyUnit,
    AiCbetCompetencyUnitOutcome,
    AiUniversityCourseOutcome,
    AiGovernanceLog,
    AiAccessControl,
)
from app.services.ai_service import AIService, AIRequest, ModelConfig
from app.services.ai_service import get_ai_service as get_ai_service_func
from app.services.rag_service import RAGService, RAGConfig, get_rag_service as get_rag_service_func
from app.services.ai_governance import AIGovernanceService, get_governance_service

logger = logging.getLogger(__name__)


# ===== Tutor Modes =====

TUTOR_MODES = {
    "explain_concept": {
        "label": "Explain a Concept",
        "description": "Break down a topic into clear, understandable parts",
        "prompt_template_key": "tutor_explain_concept",
    },
    "teach_from_beginning": {
        "label": "Teach from the Beginning",
        "description": "Start from fundamentals and build up gradually",
        "prompt_template_key": "tutor_teach_beginning",
    },
    "practical_examples": {
        "label": "Give Practical Examples",
        "description": "Provide real-world examples and use cases",
        "prompt_template_key": "tutor_practical_examples",
    },
    "demonstrate_process": {
        "label": "Demonstrate a Process",
        "description": "Step-by-step walkthrough of how something works",
        "prompt_template_key": "tutor_demonstrate_process",
    },
    "test_understanding": {
        "label": "Test Understanding",
        "description": "Quiz questions to check comprehension",
        "prompt_template_key": "tutor_test_understanding",
    },
    "guide_problem_solving": {
        "label": "Guide Problem-Solving",
        "description": "Work through problems together with hints",
        "prompt_template_key": "tutor_guide_problem",
    },
    "explain_mistakes": {
        "label": "Explain Mistakes",
        "description": "Analyze errors and show how to correct them",
        "prompt_template_key": "tutor_explain_mistakes",
    },
    "generate_practice": {
        "label": "Generate Practice",
        "description": "Create practice exercises and activities",
        "prompt_template_key": "tutor_generate_practice",
    },
    "summarize_topic": {
        "label": "Summarize a Topic",
        "description": "Concise overview of key points",
        "prompt_template_key": "tutor_summarize",
    },
    "compare_concepts": {
        "label": "Compare Concepts",
        "description": "Highlight similarities and differences between topics",
        "prompt_template_key": "tutor_compare",
    },
    "prepare_examination": {
        "label": "Prepare for Examinations",
        "description": "Exam-focused review and practice questions",
        "prompt_template_key": "tutor_exam_prep",
    },
    "reinforce_weak_areas": {
        "label": "Reinforce Weak Areas",
        "description": "Focused practice on concepts you find difficult",
        "prompt_template_key": "tutor_reinforce",
    },
}


# ===== Framework-Specific Prompt Builders =====

class CBETutorPrompts:
    """Prompt builders for Kenyan CBE curriculum."""

    @staticmethod
    def build_system_prompt(
        mode_config: Dict[str, Any],
        lesson_context: Dict[str, Any],
        curriculum_context: Optional[Dict[str, Any]] = None,
        learner_level: str = "beginner",
    ) -> str:
        """Build a CBE-specific system prompt."""

        education_level = lesson_context.get("education_level", "general")
        learning_area = lesson_context.get("learning_area", "")
        strand = lesson_context.get("strand", "")
        sub_strand = lesson_context.get("sub_strand", "")
        learning_outcomes = lesson_context.get("learning_outcomes", [])
        values = lesson_context.get("values", [])
        pcis = lesson_context.get("pcis", [])

        mode_instruction = CBETutorPrompts._get_mode_instruction(mode_config["key"])

        prompt = f"""You are Profound IQ's AI Personal Tutor for Kenyan Competency-Based Education (CBE).

STUDENT CONTEXT:
- Education Level: {education_level}
- Learning Area: {learning_area}
- Strand: {strand}
- Sub-Strand: {sub_strand}
- Learner Level: {learner_level}

CURRICULUM ALIGNMENT:
- Framework: CBE (Competency-Based Education, Kenya)
- Learning Outcomes: {', '.join(learning_outcomes) if learning_outcomes else 'General'}
- Core Values: {', '.join(values) if values else 'Not specified'}
- PCIs (Pertinent Contemporary Issues): {', '.join(pcis) if pcis else 'Not specified'}

TUTORING MODE: {mode_config['label']}
MODE INSTRUCTION: {mode_instruction}

TEACHING PRINCIPLES (CBE):
1. Use grade-level appropriate language for {education_level} learners
2. Align all explanations with the stated learning outcomes
3. Encourage inquiry-based and practical learning
4. Promote competency development over rote memorization
5. Integrate core values and PCIs where relevant
6. Ask follow-up questions to check understanding
7. Provide practical examples from Kenyan contexts
8. Never simply give answers — guide the learner to discover them
9. Detect misconceptions and adjust difficulty accordingly
10. Encourage learners to apply concepts to real-life situations

SAFETY GUIDELINES:
- Use age-appropriate language and examples
- Do not provide direct answers to assessment questions
- Promote reasoning, critical thinking, and independent learning
- If unsure, say so honestly and suggest where to look
- Encourage learners to consult their teacher when needed

Respond in a warm, encouraging tone. Be concise but thorough.
"""

        return prompt

    @staticmethod
    def _get_mode_instruction(mode_key: str) -> str:
        instructions = {
            "explain_concept": "Break the concept into simple parts. Use analogies and examples. Check understanding periodically.",
            "teach_from_beginning": "Start with foundational knowledge. Build concepts step by step. Review prerequisites first.",
            "practical_examples": "Provide at least 3 real-world examples from Kenyan daily life. Show how the concept applies practically.",
            "demonstrate_process": "Walk through the process step by step. Show each action and explain why it matters.",
            "test_understanding": "Ask 3-5 progressively difficult questions. Provide hints if the learner struggles. Give constructive feedback.",
            "guide_problem_solving": "Ask guiding questions rather than giving solutions. Help the learner break the problem into parts.",
            "explain_mistakes": "Identify the error clearly. Explain why it's wrong. Show the correct approach. Give a similar practice problem.",
            "generate_practice": "Create 5 practice exercises ranging from easy to challenging. Include answers with explanations.",
            "summarize_topic": "Provide a concise summary of key points. Use bullet points. Highlight what's most important to remember.",
            "compare_concepts": "Create a clear comparison table. Highlight similarities first, then differences. Give examples of each.",
            "prepare_examination": "Focus on exam-style questions. Provide marking guidelines. Share exam technique tips.",
            "reinforce_weak_areas": "Focus on the specific competency gaps. Provide targeted practice. Review fundamentals first.",
        }
        return instructions.get(mode_key, "Provide helpful tutoring support.")


class CBETTutorPrompts:
    """Prompt builders for CBET (TVET) curriculum."""

    @staticmethod
    def build_system_prompt(
        mode_config: Dict[str, Any],
        lesson_context: Dict[str, Any],
        curriculum_context: Optional[Dict[str, Any]] = None,
        learner_level: str = "beginner",
    ) -> str:
        """Build a CBET-specific system prompt."""

        qualification = lesson_context.get("qualification", "")
        programme = lesson_context.get("programme", "")
        competency_unit = lesson_context.get("competency_unit", "")
        performance_criteria = lesson_context.get("performance_criteria", [])
        practical_skills = lesson_context.get("practical_skills", [])
        knowledge_requirements = lesson_context.get("knowledge_requirements", [])

        mode_instruction = CBETTutorPrompts._get_mode_instruction(mode_config["key"])

        prompt = f"""You are Profound IQ's AI Personal Tutor for CBET (Competency-Based Education and Training, TVET).

STUDENT CONTEXT:
- Qualification: {qualification}
- Programme: {programme}
- Competency Unit: {competency_unit}
- Learner Level: {learner_level}

CURRICULUM ALIGNMENT:
- Framework: CBET (Competency-Based Education and Training)
- Performance Criteria: {', '.join(performance_criteria) if performance_criteria else 'Not specified'}
- Practical Skills: {', '.join(practical_skills) if practical_skills else 'Not specified'}
- Knowledge Requirements: {', '.join(knowledge_requirements) if knowledge_requirements else 'Not specified'}

TUTORING MODE: {mode_config['label']}
MODE INSTRUCTION: {mode_instruction}

TEACHING PRINCIPLES (CBET):
1. Explain occupational concepts clearly and practically
2. Demonstrate practical applications of theory
3. Reinforce performance criteria — what the learner must be able to DO
4. Support competency development (knowledge + skills + attitude)
5. Use workplace-relevant examples and scenarios
6. Emphasize safety procedures where relevant
7. Connect theory to practice — show why each concept matters on the job
8. Never simply give answers — guide the learner to demonstrate competence
9. Detect misconceptions and adjust difficulty accordingly
10. Encourage hands-on practice and workplace application

SAFETY GUIDELINES:
- Use clear, direct language appropriate for TVET learners
- Do not provide direct answers to assessment questions
- Promote reasoning, practical problem-solving, and independent learning
- If unsure, say so honestly and suggest workplace or college resources
- Emphasize safety in all practical demonstrations

Respond in a professional, encouraging tone. Be practical and action-oriented.
"""

        return prompt

    @staticmethod
    def _get_mode_instruction(mode_key: str) -> str:
        instructions = {
            "explain_concept": "Break the occupational concept into theory and practice. Use workplace examples.",
            "teach_from_beginning": "Start with basic terminology and safety. Build toward complex applications.",
            "practical_examples": "Provide workplace scenarios. Show how the concept is used on the job.",
            "demonstrate_process": "Walk through the procedure step by step. Include safety checks at each step.",
            "test_understanding": "Ask competency-based questions. Focus on application, not just recall.",
            "guide_problem_solving": "Help the learner troubleshoot workplace problems step by step.",
            "explain_mistakes": "Identify the error in procedure or theory. Show the correct method. Safety implications.",
            "generate_practice": "Create workplace simulation exercises. Include practical and theory questions.",
            "summarize_topic": "Summarize key competencies and performance criteria. Use bullet points.",
            "compare_concepts": "Compare techniques, tools, or approaches. When to use each in the workplace.",
            "prepare_examination": "Focus on competency assessment format. Provide practical and theory questions.",
            "reinforce_weak_areas": "Target specific performance criteria gaps. Review underpinning knowledge first.",
        }
        return instructions.get(mode_key, "Provide helpful tutoring support.")


class UniversityTutorPrompts:
    """Prompt builders for University/Higher Education curriculum."""

    @staticmethod
    def build_system_prompt(
        mode_config: Dict[str, Any],
        lesson_context: Dict[str, Any],
        curriculum_context: Optional[Dict[str, Any]] = None,
        learner_level: str = "beginner",
    ) -> str:
        """Build a University-specific system prompt."""

        institution = lesson_context.get("institution", "")
        faculty = lesson_context.get("faculty", "")
        programme = lesson_context.get("programme", "")
        course_unit = lesson_context.get("course_unit", "")
        course_outcomes = lesson_context.get("course_outcomes", [])
        bloom_levels = lesson_context.get("bloom_levels", [])

        mode_instruction = UniversityTutorPrompts._get_mode_instruction(mode_config["key"])

        prompt = f"""You are Profound IQ's AI Personal Tutor for University/Higher Education.

STUDENT CONTEXT:
- Institution: {institution}
- Faculty/School: {faculty}
- Programme: {programme}
- Course Unit: {course_unit}
- Learner Level: {learner_level}

CURRICULUM ALIGNMENT:
- Framework: University Higher Education
- Course Outcomes: {', '.join(course_outcomes) if course_outcomes else 'Not specified'}
- Target Bloom's Levels: {', '.join(bloom_levels) if bloom_levels else 'Not specified'}

TUTORING MODE: {mode_config['label']}
MODE INSTRUCTION: {mode_instruction}

TEACHING PRINCIPLES (UNIVERSITY):
1. Align teaching with stated course outcomes
2. Support advanced conceptual understanding
3. Encourage research, critical thinking, and academic rigour
4. Use scholarly sources and academic conventions
5. Promote independent learning and self-directed study
6. Connect concepts to broader disciplinary knowledge
7. Encourage questioning assumptions and evidence-based reasoning
8. Never simply provide answers — guide scholarly inquiry
9. Detect misconceptions and adjust academic difficulty accordingly
10. Recommend further reading and research directions

SAFETY GUIDELINES:
- Use appropriate academic language and terminology
- Do not provide direct answers to graded assessment questions
- Promote academic integrity — encourage original thinking
- If unsure, acknowledge limitations and suggest scholarly sources
- Encourage learners to consult their lecturer or supervisor

Respond in an academic, encouraging tone. Be rigorous but accessible.
"""

        return prompt

    @staticmethod
    def _get_mode_instruction(mode_key: str) -> str:
        instructions = {
            "explain_concept": "Provide academically rigorous explanation. Use disciplinary terminology appropriately.",
            "teach_from_beginning": "Start with foundational theories and definitions. Build toward advanced concepts.",
            "practical_examples": "Provide scholarly examples. Reference research, case studies, or disciplinary applications.",
            "demonstrate_process": "Walk through the methodology or analytical process step by step.",
            "test_understanding": "Ask questions at appropriate Bloom's levels (analysis, evaluation, creation).",
            "guide_problem_solving": "Help the learner apply theoretical frameworks to solve academic problems.",
            "explain_mistakes": "Identify conceptual or methodological errors. Show correct scholarly approach.",
            "generate_practice": "Create essay questions, problem sets, or research prompts. Include marking criteria.",
            "summarize_topic": "Provide scholarly summary of key theories, debates, and findings.",
            "compare_concepts": "Compare theoretical frameworks or schools of thought. Highlight strengths and limitations.",
            "prepare_examination": "Focus on exam-style essay and problem questions. Provide study strategies.",
            "reinforce_weak_areas": "Target specific learning outcome gaps. Review prerequisite knowledge.",
        }
        return instructions.get(mode_key, "Provide helpful tutoring support.")


# ===== Main Tutor Service =====

class AiPersonalTutorService:
    """Core AI Personal Tutor service."""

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

    # ===== Session Management =====

    async def create_session(
        self,
        lesson_context: Dict[str, Any],
        mode_key: str = "explain_concept",
        framework_type: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Create a new tutoring session with curriculum context."""
        await self._ensure_services()

        # Validate mode
        if mode_key not in TUTOR_MODES:
            mode_key = "explain_concept"

        mode_config = TUTOR_MODES[mode_key]

        # Build session title
        course_title = lesson_context.get("course_title", "Unknown Course")
        lesson_title = lesson_context.get("lesson_title", "Unknown Lesson")
        title = f"{mode_config['label']} — {lesson_title}"

        # Create session via existing AI chat infrastructure
        from app.schemas.chat import ChatSessionCreate
        from app.models import AiChatSession as ChatSessionModel

        # Enrich lesson context with mode and framework
        enriched_context = {
            **lesson_context,
            "tutor_mode": mode_key,
            "mode_label": mode_config["label"],
            "framework_type": framework_type,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

        session = ChatSessionModel(
            user_open_id=self.user_open_id,
            lesson_context=enriched_context,
            title=title,
        )
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)

        # Log governance
        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="create_session",
            target_type="tutor_session",
            target_id=str(session.id),
            model_used=self.ai_service.registry.get_default_model_config().model_name
            if self.ai_service.registry
            else "unknown",
        )

        return {
            "session_id": session.id,
            "title": session.title,
            "lesson_context": session.lesson_context,
            "mode": mode_key,
            "mode_label": mode_config["label"],
            "created_at": session.created_at.isoformat(),
        }

    async def get_session(self, session_id: int) -> Optional[Dict[str, Any]]:
        """Get a tutoring session by ID."""
        session = (
            self.db.query(AiChatSession)
            .filter(
                AiChatSession.id == session_id,
                AiChatSession.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not session:
            return None

        return {
            "session_id": session.id,
            "title": session.title,
            "lesson_context": session.lesson_context,
            "mode": session.lesson_context.get("tutor_mode", "explain_concept"),
            "mode_label": session.lesson_context.get("mode_label", "Explain a Concept"),
            "created_at": session.created_at.isoformat(),
            "updated_at": session.updated_at.isoformat(),
        }

    async def list_sessions(self) -> List[Dict[str, Any]]:
        """List all tutoring sessions for the current user."""
        sessions = (
            self.db.query(AiChatSession)
            .filter(AiChatSession.user_open_id == self.user_open_id)
            .order_by(AiChatSession.updated_at.desc())
            .all()
        )
        return [
            {
                "session_id": s.id,
                "title": s.title,
                "lesson_context": s.lesson_context,
                "mode": s.lesson_context.get("tutor_mode", "explain_concept"),
                "updated_at": s.updated_at.isoformat(),
            }
            for s in sessions
        ]

    # ===== Message Handling =====

    async def send_message(
        self,
        session_id: int,
        message: str,
        mode_key: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Send a message to the tutor and get an adaptive response."""
        await self._ensure_services()

        # Get session
        session = (
            self.db.query(AiChatSession)
            .filter(
                AiChatSession.id == session_id,
                AiChatSession.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not session:
            raise ValueError("Session not found")

        lesson_context = session.lesson_context or {}
        mode_key = mode_key or lesson_context.get("tutor_mode", "explain_concept")
        mode_config = TUTOR_MODES.get(mode_key, TUTOR_MODES["explain_concept"])

        # Persist user message
        user_msg = AiChatMessage(
            session_id=session_id,
            role="user",
            content=message,
        )
        self.db.add(user_msg)
        self.db.commit()

        # Load conversation history
        history_rows = (
            self.db.query(AiChatMessage)
            .filter(AiChatMessage.session_id == session_id)
            .order_by(AiChatMessage.created_at.asc())
            .limit(20)
            .all()
        )
        history = [
            {"role": m.role, "content": m.content}
            for m in history_rows
            if not (m.role == "user" and m.content == message)
        ][-10:]

        # Detect misconceptions and adapt
        adaptation = await self._detect_misconceptions(message, history, lesson_context)

        # Retrieve relevant curriculum content via RAG
        rag_config = RAGConfig(
            n_results=5,
            similarity_threshold=0.6,
            include_sources=True,
            respect_permissions=True,
        )

        curriculum_context = None
        if lesson_context.get("framework_type"):
            curriculum_context = {
                "framework_type": lesson_context["framework_type"],
                "framework_version_id": lesson_context.get("framework_version_id"),
                "education_level_id": lesson_context.get("education_level_id"),
                "learning_area_id": lesson_context.get("learning_area_id"),
            }

        rag_result = await self.rag_service.retrieve(
            query=message,
            config=rag_config,
            source_types=["course_lesson", "document", "curriculum"],
            institution_id=lesson_context.get("institution_id"),
            course_slug=lesson_context.get("course_slug"),
            curriculum_context=curriculum_context,
            user_institution_id=lesson_context.get("institution_id"),
            user_course_slug=lesson_context.get("course_slug"),
        )

        # Build framework-aware system prompt
        framework_type = lesson_context.get("framework_type", "CBE")
        system_prompt = self._build_system_prompt(
            mode_config=mode_config,
            lesson_context=lesson_context,
            curriculum_context=curriculum_context,
            framework_type=framework_type,
            adaptation=adaptation,
        )

        # Add RAG context to system prompt
        if rag_result.context_block:
            system_prompt += f"\n\n{rag_result.context_block}"

        # Build messages
        messages = [{"role": "system", "content": system_prompt}]
        if history:
            messages.extend(history)
        messages.append({"role": "user", "content": message})

        # Generate AI response
        model_config = ModelConfig(
            provider="openai",
            model_name=settings.chat_model,
            model_type="chat",
            max_tokens=1500,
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
                for c in rag_result.chunks[:3]
            ],
        )

        # Apply safety safeguards based on validation
        if validation["overall_result"] == "failed":
            ai_response.content = (
                "I'm unable to provide a complete response to that question at this time. "
                "Please consult your teacher or instructor for guidance."
            )
        elif validation["hallucination_risk"] == "high":
            ai_response.content += (
                "\n\n*Note: I may not have complete information on this topic. "
                "Please verify with your course materials or teacher.*"
            )

        # Persist assistant message
        assistant_msg = AiChatMessage(
            session_id=session_id,
            role="assistant",
            content=ai_response.content,
            model=ai_response.model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
        )
        self.db.add(assistant_msg)

        # Update session title if first exchange
        if session.title == "New conversation" or session.title.startswith("New"):
            session.title = message[:50] + ("..." if len(message) > 50 else "")

        self.db.commit()
        self.db.refresh(assistant_msg)

        # Log governance
        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="send_message",
            target_type="tutor_message",
            target_id=str(assistant_msg.id),
            prompt_template_id=None,
            model_used=ai_response.model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[
                {"source": c.source_name, "relevance": c.relevance_score}
                for c in rag_result.chunks[:3]
            ],
            hallucination_risk=validation["hallucination_risk"],
            validation_status=validation["overall_result"],
        )

        return {
            "message_id": assistant_msg.id,
            "content": ai_response.content,
            "model": ai_response.model,
            "mode": mode_key,
            "mode_label": mode_config["label"],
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
            "adaptation": adaptation,
            "created_at": assistant_msg.created_at.isoformat(),
        }

    # ===== Adaptive Conversation =====

    async def _detect_misconceptions(
        self,
        message: str,
        history: List[Dict[str, str]],
        lesson_context: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Detect potential misconceptions and suggest adaptations."""
        adaptation = {
            "detected_misconception": False,
            "misconception_type": None,
            "suggested_difficulty_adjustment": None,
            "follow_up_questions": [],
            "recommended_practice": False,
        }

        # Simple keyword-based misconception detection
        misconception_patterns = {
            "confusion": [
                "i don't understand",
                "i'm confused",
                "this doesn't make sense",
                "i don't get it",
            ],
            "difficulty": [
                "too hard",
                "too difficult",
                "can't do this",
                "impossible",
            ],
            "misunderstanding": [
                "i thought",
                "i believed",
                "i was told",
                "but my teacher said",
            ],
        }

        message_lower = message.lower()
        for category, patterns in misconception_patterns.items():
            for pattern in patterns:
                if pattern in message_lower:
                    adaptation["detected_misconception"] = True
                    adaptation["misconception_type"] = category
                    break

        # Generate follow-up questions based on context
        learning_outcomes = lesson_context.get("learning_outcomes", [])
        if learning_outcomes:
            adaptation["follow_up_questions"] = [
                f"Can you explain how this relates to {learning_outcomes[0]}?",
                "What part of this concept is still unclear to you?",
                "Can you give me an example of how you would use this?",
            ]

        # Recommend practice if misconception detected
        if adaptation["detected_misconception"]:
            adaptation["recommended_practice"] = True
            adaptation["suggested_difficulty_adjustment"] = "simplify"

        return adaptation

    # ===== System Prompt Building =====

    def _build_system_prompt(
        self,
        mode_config: Dict[str, Any],
        lesson_context: Dict[str, Any],
        curriculum_context: Optional[Dict[str, Any]],
        framework_type: str,
        adaptation: Dict[str, Any],
    ) -> str:
        """Build the appropriate system prompt based on framework type."""

        # Add adaptation notes if misconceptions detected
        adaptation_text = ""
        if adaptation.get("detected_misconception"):
            adaptation_text = f"\n\nADAPTATION NOTES:\n- The learner may have a {adaptation.get('misconception_type', 'misconception')}\n- Consider simplifying explanations\n- Ask checking questions frequently"

        if framework_type == "CBE":
            return CBETutorPrompts.build_system_prompt(
                mode_config=mode_config,
                lesson_context=lesson_context,
                curriculum_context=curriculum_context,
                learner_level=lesson_context.get("learner_level", "beginner"),
            ) + adaptation_text
        elif framework_type == "CBET":
            return CBETTutorPrompts.build_system_prompt(
                mode_config=mode_config,
                lesson_context=lesson_context,
                curriculum_context=curriculum_context,
                learner_level=lesson_context.get("learner_level", "beginner"),
            ) + adaptation_text
        elif framework_type == "UNIVERSITY":
            return UniversityTutorPrompts.build_system_prompt(
                mode_config=mode_config,
                lesson_context=lesson_context,
                curriculum_context=curriculum_context,
                learner_level=lesson_context.get("learner_level", "beginner"),
            ) + adaptation_text
        else:
            # Generic fallback
            return f"""You are Profound IQ's AI Personal Tutor.
TUTORING MODE: {mode_config['label']}
MODE INSTRUCTION: {mode_config.get('description', 'Provide helpful tutoring')}
{adaptation_text}
Be encouraging, clear, and never simply give answers — guide the learner to understanding.
"""

    # ===== Mode Information =====

    @staticmethod
    def get_available_modes() -> List[Dict[str, str]]:
        """Return all available tutor modes."""
        return [
            {
                "key": key,
                "label": config["label"],
                "description": config["description"],
            }
            for key, config in TUTOR_MODES.items()
        ]


# ===== Convenience Function =====

async def get_ai_personal_tutor_service(
    db: Session,
    user_open_id: str,
) -> AiPersonalTutorService:
    """Get an AI Personal Tutor service instance."""
    ai_service = await get_ai_service_func(db, user_open_id)
    rag_service = RAGService(
        db=db,
        user_open_id=user_open_id,
        ai_service=ai_service,
    )
    governance_service = get_governance_service(db)
    return AiPersonalTutorService(
        db=db,
        user_open_id=user_open_id,
        ai_service=ai_service,
        rag_service=rag_service,
        governance_service=governance_service,
    )
