"""AI Assessment Engine Service.

Provides:
- Question bank management (CRUD for questions and banks)
- Assessment generation aligned with curriculum frameworks
- Adaptive question selection based on learner mastery
- Rubric-based assessment with performance levels
- Assessment attempt tracking and scoring
- Feedback generation
"""

import json
import logging
import random
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import SessionLocal
from app.models import (
    AiAdaptiveLearningPath,
    AiAssessmentAttempt,
    AiAssessmentInstance,
    AiAssessmentQuestion,
    AiAssessmentQuestionBank,
    AiAssessmentRubric,
    AiAssessmentRubricCriterion,
    AiAssessmentRubricPerformanceLevel,
    AiAssessmentTemplate,
    AiRemediationRecommendation,
    AiCbeLearningOutcome,
    AiCbeCompetency,
    AiCbetCompetencyUnit,
    AiCbetCompetencyUnitOutcome,
    AiUniversityCourseOutcome,
)
from app.services.ai_service import AIService, AIRequest, ModelConfig
from app.services.ai_service import get_ai_service as get_ai_service_func
from app.services.ai_governance import AIGovernanceService, get_governance_service

settings = get_settings()
logger = logging.getLogger(__name__)


# ===== Question Bank Service =====

class QuestionBankService:
    """Service for managing question banks and questions."""

    def __init__(self, db: Session):
        self.db = db

    def create_question_bank(
        self,
        framework_type: str,
        framework_version_id: Optional[int],
        competency_id: str,
        competency_code: str,
        bank_name: str,
        created_by_open_id: str,
        description: Optional[str] = None,
    ) -> AiAssessmentQuestionBank:
        """Create a new question bank."""
        bank = AiAssessmentQuestionBank(
            framework_type=framework_type,
            framework_version_id=framework_version_id,
            competency_id=competency_id,
            competency_code=competency_code,
            bank_name=bank_name,
            description=description,
            created_by_open_id=created_by_open_id,
        )
        self.db.add(bank)
        self.db.commit()
        self.db.refresh(bank)
        return bank

    def get_question_bank(self, bank_id: int) -> Optional[AiAssessmentQuestionBank]:
        """Get a question bank by ID."""
        return self.db.query(AiAssessmentQuestionBank).filter(
            AiAssessmentQuestionBank.id == bank_id
        ).first()

    def list_question_banks(
        self,
        framework_type: Optional[str] = None,
        competency_id: Optional[str] = None,
    ) -> List[AiAssessmentQuestionBank]:
        """List question banks with optional filtering."""
        query = self.db.query(AiAssessmentQuestionBank).filter(
            AiAssessmentQuestionBank.is_active == True
        )
        if framework_type:
            query = query.filter(AiAssessmentQuestionBank.framework_type == framework_type)
        if competency_id:
            query = query.filter(AiAssessmentQuestionBank.competency_id == competency_id)
        return query.all()

    def create_question(
        self,
        bank_id: int,
        question_code: str,
        question_type: str,
        question_text: str,
        correct_answer: dict,
        options: Optional[list] = None,
        explanation: Optional[str] = None,
        difficulty: str = "medium",
        bloom_level: Optional[str] = None,
        points: int = 1,
        learning_outcome_id: Optional[str] = None,
        competency_id: Optional[str] = None,
        tags: Optional[list] = None,
        created_by_open_id: str = "",
    ) -> AiAssessmentQuestion:
        """Create a new question in a bank."""
        question = AiAssessmentQuestion(
            bank_id=bank_id,
            question_code=question_code,
            question_type=question_type,
            question_text=question_text,
            options=options or [],
            correct_answer=correct_answer,
            explanation=explanation,
            difficulty=difficulty,
            bloom_level=bloom_level,
            points=points,
            learning_outcome_id=learning_outcome_id,
            competency_id=competency_id,
            tags=tags or [],
            created_by_open_id=created_by_open_id,
        )
        self.db.add(question)
        self.db.commit()
        self.db.refresh(question)

        # Update bank question count
        bank = self.db.query(AiAssessmentQuestionBank).filter(
            AiAssessmentQuestionBank.id == bank_id
        ).first()
        if bank:
            bank.question_count = (bank.question_count or 0) + 1
            self.db.commit()

        return question

    def get_questions_for_bank(
        self,
        bank_id: int,
        difficulty: Optional[str] = None,
        question_type: Optional[str] = None,
        limit: Optional[int] = None,
    ) -> List[AiAssessmentQuestion]:
        """Get questions from a bank with optional filtering."""
        query = self.db.query(AiAssessmentQuestion).filter(
            AiAssessmentQuestion.bank_id == bank_id,
            AiAssessmentQuestion.is_active == True
        )
        if difficulty:
            query = query.filter(AiAssessmentQuestion.difficulty == difficulty)
        if question_type:
            query = query.filter(AiAssessmentQuestion.question_type == question_type)
        if limit:
            query = query.limit(limit)
        return query.all()


# ===== Adaptive Question Selection =====

class AdaptiveQuestionSelector:
    """Selects questions adaptively based on learner mastery."""

    def __init__(self, db: Session, user_open_id: str):
        self.db = db
        self.user_open_id = user_open_id

    def get_learner_mastery(self, competency_id: str) -> Optional[AiAdaptiveLearningPath]:
        """Get learner's mastery path for a competency."""
        return self.db.query(AiAdaptiveLearningPath).filter(
            AiAdaptiveLearningPath.user_open_id == self.user_open_id,
            AiAdaptiveLearningPath.competency_id == competency_id,
            AiAdaptiveLearningPath.is_active == True
        ).first()

    def select_questions(
        self,
        questions: List[AiAssessmentQuestion],
        count: int,
        competency_id: str,
    ) -> List[AiAssessmentQuestion]:
        """Select questions adaptively based on learner mastery."""
        mastery = self.get_learner_mastery(competency_id)

        # Determine target difficulty based on mastery level
        if mastery:
            mastery_level = mastery.current_mastery_level
            confidence = mastery.confidence_score / 100.0
        else:
            mastery_level = "not_yet_understood"
            confidence = 0.0

        # Map mastery to difficulty distribution
        difficulty_weights = {
            "not_yet_understood": {"easy": 0.7, "medium": 0.3, "hard": 0.0},
            "emerging": {"easy": 0.5, "medium": 0.4, "hard": 0.1},
            "developing": {"easy": 0.3, "medium": 0.5, "hard": 0.2},
            "proficient": {"easy": 0.2, "medium": 0.4, "hard": 0.4},
            "advanced": {"easy": 0.1, "medium": 0.3, "hard": 0.6},
        }

        weights = difficulty_weights.get(
            mastery_level, {"easy": 0.4, "medium": 0.4, "hard": 0.2}
        )

        # Group questions by difficulty
        easy_q = [q for q in questions if q.difficulty == "easy"]
        medium_q = [q for q in questions if q.difficulty == "medium"]
        hard_q = [q for q in questions if q.difficulty == "hard"]

        # Select questions based on weights
        selected = []
        easy_count = max(1, int(count * weights["easy"]))
        medium_count = max(1, int(count * weights["medium"]))
        hard_count = count - easy_count - medium_count

        selected.extend(random.sample(easy_q, min(easy_count, len(easy_q))))
        selected.extend(random.sample(medium_q, min(medium_count, len(medium_q))))
        selected.extend(random.sample(hard_q, min(hard_count, len(hard_q))))

        # If we didn't get enough questions, fill from remaining
        if len(selected) < count:
            remaining = [q for q in questions if q not in selected]
            selected.extend(random.sample(remaining, min(count - len(selected), len(remaining))))

        return selected[:count]


# ===== AI Assessment Engine Service =====

class AiAssessmentEngineService:
    """Core AI Assessment Engine service."""

    def __init__(
        self,
        db: Session,
        user_open_id: str,
        ai_service: Optional[AIService] = None,
        governance_service: Optional[AIGovernanceService] = None,
    ):
        self.db = db
        self.user_open_id = user_open_id
        self.ai_service = ai_service
        self.governance_service = governance_service
        self.question_bank_service = QuestionBankService(db)
        self.adaptive_selector = AdaptiveQuestionSelector(db, user_open_id)

    async def _ensure_services(self):
        if self.ai_service is None:
            self.ai_service = await get_ai_service_func(self.db, self.user_open_id)
        if self.governance_service is None:
            self.governance_service = get_governance_service(self.db)

    # ===== Question Bank Management =====

    async def create_question_bank(
        self,
        framework_type: str,
        competency_id: str,
        competency_code: str,
        bank_name: str,
        framework_version_id: Optional[int] = None,
        description: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Create a new question bank."""
        bank = self.question_bank_service.create_question_bank(
            framework_type=framework_type,
            framework_version_id=framework_version_id,
            competency_id=competency_id,
            competency_code=competency_code,
            bank_name=bank_name,
            created_by_open_id=self.user_open_id,
            description=description,
        )
        return {
            "bank_id": bank.id,
            "bank_name": bank.bank_name,
            "framework_type": bank.framework_type,
            "competency_id": bank.competency_id,
            "competency_code": bank.competency_code,
            "question_count": bank.question_count,
            "is_active": bank.is_active,
            "created_at": bank.created_at.isoformat(),
        }

    async def create_question(
        self,
        bank_id: int,
        question_code: str,
        question_type: str,
        question_text: str,
        correct_answer: dict,
        options: Optional[list] = None,
        explanation: Optional[str] = None,
        difficulty: str = "medium",
        bloom_level: Optional[str] = None,
        points: int = 1,
        learning_outcome_id: Optional[str] = None,
        competency_id: Optional[str] = None,
        tags: Optional[list] = None,
    ) -> Dict[str, Any]:
        """Create a new question."""
        question = self.question_bank_service.create_question(
            bank_id=bank_id,
            question_code=question_code,
            question_type=question_type,
            question_text=question_text,
            correct_answer=correct_answer,
            options=options,
            explanation=explanation,
            difficulty=difficulty,
            bloom_level=bloom_level,
            points=points,
            learning_outcome_id=learning_outcome_id,
            competency_id=competency_id,
            tags=tags,
            created_by_open_id=self.user_open_id,
        )
        return {
            "question_id": question.id,
            "question_code": question.question_code,
            "question_type": question.question_type,
            "question_text": question.question_text,
            "difficulty": question.difficulty,
            "points": question.points,
        }

    async def list_question_banks(
        self,
        framework_type: Optional[str] = None,
        competency_id: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """List question banks."""
        banks = self.question_bank_service.list_question_banks(
            framework_type=framework_type,
            competency_id=competency_id,
        )
        return [
            {
                "bank_id": b.id,
                "bank_name": b.bank_name,
                "framework_type": b.framework_type,
                "competency_id": b.competency_id,
                "competency_code": b.competency_code,
                "question_count": b.question_count,
                "difficulty_distribution": b.difficulty_distribution,
                "is_active": b.is_active,
                "created_at": b.created_at.isoformat(),
            }
            for b in banks
        ]

    # ===== Assessment Generation =====

    async def generate_assessment(
        self,
        template_id: int,
        competency_id: str,
        institution_id: Optional[int] = None,
        course_slug: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Generate an assessment instance from a template."""
        await self._ensure_services()

        template = self.db.query(AiAssessmentTemplate).filter(
            AiAssessmentTemplate.id == template_id
        ).first()
        if not template:
            raise ValueError(f"Template {template_id} not found")

        # Get questions for the template's competency
        bank = self.db.query(AiAssessmentQuestionBank).filter(
            AiAssessmentQuestionBank.competency_id == competency_id,
            AiAssessmentQuestionBank.is_active == True
        ).first()

        questions = []
        if bank:
            questions = self.question_bank_service.get_questions_for_bank(
                bank_id=bank.id,
                limit=template.question_count
            )

        # Adaptive question selection
        adaptive_selector = AdaptiveQuestionSelector(self.db, self.user_open_id)
        if template.is_adaptive and questions:
            questions = adaptive_selector.select_questions(
                questions=questions,
                count=template.question_count,
                competency_id=competency_id,
            )
        else:
            questions = questions[:template.question_count]

        # Create assessment instance
        instance = AiAssessmentInstance(
            template_id=template_id,
            user_open_id=self.user_open_id,
            course_slug=course_slug,
            competency_id=competency_id,
            instance_name=template.template_name,
            status="active",
            total_points=template.total_points,
            passing_score=template.passing_score,
            time_limit_minutes=template.time_limit_minutes,
            max_attempts=template.max_attempts,
            ai_generated=True,
        )
        self.db.add(instance)
        self.db.commit()
        self.db.refresh(instance)

        # Create attempt records for each question
        for i, question in enumerate(questions):
            attempt = AiAssessmentAttempt(
                instance_id=instance.id,
                question_id=question.id,
                question_code=question.question_code,
                question_type=question.question_type,
                learner_answer={},
                correct_answer=question.correct_answer,
                attempt_number=1,
            )
            self.db.add(attempt)

        self.db.commit()

        # Generate AI-powered instructions if not provided
        final_instructions = template.instructions
        if not final_instructions and self.ai_service:
            try:
                ai_request = AIRequest(
                    messages=[
                        {
                            "role": "system",
                            "content": "You are an expert assessment designer. Generate clear assessment instructions.",
                        },
                        {
                            "role": "user",
                            "content": f"Generate instructions for a {template.assessment_type} assessment on competency {competency_id} with {len(questions)} questions worth {template.total_points} points.",
                        },
                    ],
                    model_config=ModelConfig(
                        provider="openai",
                        model_name=settings.chat_model,
                        model_type="chat",
                        max_tokens=500,
                        temperature=0.7,
                    ),
                )
                ai_response = await self.ai_service.chat_completion(ai_request)
                final_instructions = ai_response.content
            except Exception as e:
                logger.warning(f"AI instruction generation failed: {e}")

        # Update instance with instructions
        if final_instructions:
            instance.instructions = final_instructions
            self.db.commit()

        # Log governance
        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="generate_assessment",
            target_type="assessment_instance",
            target_id=str(instance.id),
            model_used=template.template_name,
            prompt_tokens=0,
            completion_tokens=0,
            total_tokens=0,
            estimated_cost_usd=0.0,
        )

        return {
            "instance_id": instance.id,
            "template_id": template_id,
            "instance_name": instance.instance_name,
            "assessment_type": template.assessment_type,
            "total_points": instance.total_points,
            "passing_score": instance.passing_score,
            "time_limit_minutes": instance.time_limit_minutes,
            "max_attempts": instance.max_attempts,
            "status": instance.status,
            "questions": [
                {
                    "question_id": q.id,
                    "question_code": q.question_code,
                    "question_type": q.question_type,
                    "question_text": q.question_text,
                    "options": q.options,
                    "difficulty": q.difficulty,
                    "points": q.points,
                }
                for q in questions
            ],
            "instructions": final_instructions or template.instructions,
            "created_at": instance.created_at.isoformat(),
        }

    async def submit_assessment_attempt(
        self,
        instance_id: int,
        answers: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        """Submit answers for an assessment attempt."""
        await self._ensure_services()

        instance = self.db.query(AiAssessmentInstance).filter(
            AiAssessmentInstance.id == instance_id,
            AiAssessmentInstance.user_open_id == self.user_open_id
        ).first()
        if not instance:
            raise ValueError(f"Assessment instance {instance_id} not found")

        if instance.status != "active":
            raise ValueError(f"Assessment instance {instance_id} is not active (status: {instance.status})")

        # Get all questions for this instance
        attempts = self.db.query(AiAssessmentAttempt).filter(
            AiAssessmentAttempt.instance_id == instance_id
        ).all()

        question_map = {a.question_id: a for a in attempts}

        total_points_earned = 0
        total_points_possible = 0

        # Grade each answer
        for answer_data in answers:
            question_id = answer_data.get("question_id")
            learner_answer = answer_data.get("answer", {})

            attempt = question_map.get(question_id)
            if not attempt:
                continue

            attempt.learner_answer = learner_answer
            attempt.attempt_number = (attempt.attempt_number or 0) + 1

            # Grade the answer
            is_correct, points_earned = self._grade_answer(attempt, learner_answer)
            attempt.is_correct = is_correct
            attempt.points_earned = points_earned

            total_points_earned += points_earned
            total_points_possible += attempt.points_possible

            # Generate AI feedback for incorrect answers
            if not is_correct and self.ai_service:
                try:
                    ai_request = AIRequest(
                        messages=[
                            {
                                "role": "system",
                                "content": "You are an expert tutor providing constructive feedback on assessment answers.",
                            },
                            {
                                "role": "user",
                                "content": f"Question: {attempt.question_text}\nCorrect answer: {attempt.correct_answer}\nLearner answer: {learner_answer}\nProvide constructive feedback explaining why the answer is incorrect and how to improve.",
                            },
                        ],
                        model_config=ModelConfig(
                            provider="openai",
                            model_name=settings.chat_model,
                            model_type="chat",
                            max_tokens=300,
                            temperature=0.7,
                        ),
                    )
                    ai_response = await self.ai_service.chat_completion(ai_request)
                    attempt.ai_feedback = ai_response.content
                    attempt.ai_confidence = 80  # Default confidence
                except Exception as e:
                    logger.warning(f"AI feedback generation failed: {e}")

        # Calculate final score
        percentage = int((total_points_earned / total_points_possible) * 100) if total_points_possible > 0 else 0
        passed = percentage >= instance.passing_score

        # Update instance
        instance.earned_points = total_points_earned
        instance.percentage_score = percentage
        instance.passed = passed
        instance.status = "submitted"
        instance.submitted_at = datetime.now(timezone.utc)
        instance.attempts_used = (instance.attempts_used or 0) + 1

        # Generate overall AI feedback
        if self.ai_service:
            try:
                ai_request = AIRequest(
                    messages=[
                        {
                            "role": "system",
                            "content": "You are an expert tutor providing assessment feedback.",
                        },
                        {
                            "role": "user",
                            "content": f"Learner scored {percentage}% on assessment. Passing score: {instance.passing_score}%. Provide encouraging feedback and recommendations for improvement.",
                        },
                    ],
                    model_config=ModelConfig(
                        provider="openai",
                        model_name=settings.chat_model,
                        model_type="chat",
                        max_tokens=300,
                        temperature=0.7,
                    ),
                )
                ai_response = await self.ai_service.chat_completion(ai_request)
                instance.ai_feedback = ai_response.content
            except Exception as e:
                logger.warning(f"AI feedback generation failed: {e}")

        self.db.commit()

        # Update adaptive learning path
        await self._update_adaptive_learning_path(
            competency_id=instance.competency_id,
            score=percentage,
            passed=passed,
        )

        # Log governance
        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="submit_assessment",
            target_type="assessment_instance",
            target_id=str(instance_id),
            model_used=settings.chat_model,
            prompt_tokens=0,
            completion_tokens=0,
            total_tokens=0,
            estimated_cost_usd=0.0,
        )

        return {
            "instance_id": instance.id,
            "status": instance.status,
            "total_points": total_points_earned,
            "points_possible": total_points_possible,
            "percentage_score": percentage,
            "passed": passed,
            "passing_score": instance.passing_score,
            "feedback": instance.ai_feedback,
            "question_results": [
                {
                    "question_id": a.question_id,
                    "question_code": a.question_code,
                    "is_correct": a.is_correct,
                    "points_earned": a.points_earned,
                    "points_possible": a.points_possible,
                    "feedback": a.ai_feedback,
                }
                for a in attempts
            ],
        }

    def _grade_answer(
        self,
        attempt: AiAssessmentAttempt,
        learner_answer: dict,
    ) -> Tuple[bool, int]:
        """Grade a learner's answer against the correct answer."""
        correct_answer = attempt.correct_answer
        question_type = attempt.question_type

        if question_type == "multiple_choice":
            is_correct = learner_answer.get("selected_option") == correct_answer.get("selected_option")
        elif question_type == "multiple_select":
            learner_set = set(learner_answer.get("selected_options", []))
            correct_set = set(correct_answer.get("selected_options", []))
            is_correct = learner_set == correct_set
        elif question_type == "true_false":
            is_correct = learner_answer.get("answer") == correct_answer.get("answer")
        elif question_type == "fill_in_blanks":
            learner_text = str(learner_answer.get("answer", "")).strip().lower()
            correct_text = str(correct_answer.get("answer", "")).strip().lower()
            is_correct = learner_text == correct_text
        elif question_type == "short_answer":
            learner_text = str(learner_answer.get("answer", "")).strip().lower()
            correct_text = str(correct_answer.get("answer", "")).strip().lower()
            is_correct = learner_text == correct_text
        elif question_type == "numerical":
            learner_val = float(learner_answer.get("value", 0))
            correct_val = float(correct_answer.get("value", 0))
            tolerance = float(correct_answer.get("tolerance", 0.01))
            is_correct = abs(learner_val - correct_val) <= tolerance
        else:
            # For essay, structured, case_study, scenario, practical, authentic
            # These require human or AI grading - mark as pending
            is_correct = False  # Will be updated by AI/human grading

        points_earned = attempt.points_possible if is_correct else 0
        return is_correct, points_earned

    async def _update_adaptive_learning_path(
        self,
        competency_id: str,
        score: int,
        passed: bool,
    ) -> None:
        """Update adaptive learning path based on assessment result."""
        path = self.db.query(AiAdaptiveLearningPath).filter(
            AiAdaptiveLearningPath.user_open_id == self.user_open_id,
            AiAdaptiveLearningPath.competency_id == competency_id,
            AiAdaptiveLearningPath.is_active == True
        ).first()

        if not path:
            path = AiAdaptiveLearningPath(
                user_open_id=self.user_open_id,
                competency_id=competency_id,
                competency_code=competency_id,
                current_mastery_level="not_yet_understood",
                current_score=0,
                target_mastery_level="proficient",
                confidence_score=0,
                attempts_count=0,
            )
            self.db.add(path)

        path.attempts_count = (path.attempts_count or 0) + 1
        path.last_assessed_at = datetime.now(timezone.utc)

        # Update score (running average)
        if path.attempts_count == 1:
            path.current_score = score
        else:
            path.current_score = int((path.current_score * (path.attempts_count - 1) + score) / path.attempts_count)

        # Update mastery level based on score
        if score >= 90:
            path.current_mastery_level = "advanced"
        elif score >= 75:
            path.current_mastery_level = "proficient"
        elif score >= 60:
            path.current_mastery_level = "developing"
        elif score >= 40:
            path.current_mastery_level = "emerging"
        else:
            path.current_mastery_level = "not_yet_understood"

        # Update confidence (increases with more attempts)
        path.confidence_score = min(100, path.confidence_score + 10)

        self.db.commit()

    # ===== Rubric Management =====

    async def create_rubric(
        self,
        framework_type: str,
        competency_id: str,
        rubric_name: str,
        criteria: List[Dict[str, Any]],
        framework_version_id: Optional[int] = None,
        rubric_description: Optional[str] = None,
        total_points: int = 0,
        passing_score: int = 0,
    ) -> Dict[str, Any]:
        """Create a rubric with criteria and performance levels."""
        rubric = AiAssessmentRubric(
            framework_type=framework_type,
            framework_version_id=framework_version_id,
            competency_id=competency_id,
            rubric_name=rubric_name,
            rubric_description=rubric_description,
            total_points=total_points,
            passing_score=passing_score,
            created_by_open_id=self.user_open_id,
        )
        self.db.add(rubric)
        self.db.commit()
        self.db.refresh(rubric)

        for i, criterion_data in enumerate(criteria):
            criterion = AiAssessmentRubricCriterion(
                rubric_id=rubric.id,
                criterion_code=criterion_data.get("criterion_code", f"c{i+1}"),
                criterion_name=criterion_data.get("criterion_name", ""),
                criterion_description=criterion_data.get("criterion_description", ""),
                weight=criterion_data.get("weight", 1),
                max_points=criterion_data.get("max_points", 0),
                position=i,
            )
            self.db.add(criterion)
            self.db.commit()
            self.db.refresh(criterion)

            # Create performance levels
            levels = criterion_data.get("performance_levels", [])
            for j, level_data in enumerate(levels):
                level = AiAssessmentRubricPerformanceLevel(
                    criterion_id=criterion.id,
                    level_code=level_data.get("level_code", f"l{j+1}"),
                    level_name=level_data.get("level_name", ""),
                    level_description=level_data.get("level_description", ""),
                    min_points=level_data.get("min_points", 0),
                    max_points=level_data.get("max_points", 0),
                    feedback_template=level_data.get("feedback_template", ""),
                    position=j,
                )
                self.db.add(level)

        self.db.commit()

        return {
            "rubric_id": rubric.id,
            "rubric_name": rubric.rubric_name,
            "competency_id": rubric.competency_id,
            "criteria_count": len(criteria),
        }


# ===== Convenience Function =====

async def get_ai_assessment_engine_service(
    db: Session,
    user_open_id: str,
) -> AiAssessmentEngineService:
    """Get an AI Assessment Engine service instance."""
    ai_service = await get_ai_service_func(db, user_open_id)
    governance_service = get_governance_service(db)
    return AiAssessmentEngineService(
        db=db,
        user_open_id=user_open_id,
        ai_service=ai_service,
        governance_service=governance_service,
    )