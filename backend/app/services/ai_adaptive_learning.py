"""Adaptive Learning Service.

Tracks learner mastery, adapts difficulty, and provides personalized
remediation recommendations based on assessment results and learning progress.

Mastery Levels:
- 0-39: Not yet understood
- 40-59: Emerging
- 60-74: Developing
- 75-89: Proficient
- 90-100: Advanced
"""

import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import SessionLocal
from app.models import (
    AiAdaptiveLearningPath,
    AiAssessmentEvidence,
    AiAssessmentInstance,
    AiRemediationRecommendation,
    AiCbeLearningOutcome,
    AiCbeCompetency,
    AiCbetCompetencyUnit,
    AiUniversityCourseOutcome,
)
from app.services.ai_service import AIService, AIRequest, ModelConfig
from app.services.ai_service import get_ai_service as get_ai_service_func
from app.services.ai_governance import AIGovernanceService, get_governance_service

settings = get_settings()
logger = logging.getLogger(__name__)


# ===== Mastery Level Configuration =====

MASTERY_LEVELS = [
    {"level": "not_yet_understood", "min_score": 0, "max_score": 39, "label": "Not yet understood"},
    {"level": "emerging", "min_score": 40, "max_score": 59, "label": "Emerging"},
    {"level": "developing", "min_score": 60, "max_score": 74, "label": "Developing"},
    {"level": "proficient", "min_score": 75, "max_score": 89, "label": "Proficient"},
    {"level": "advanced", "min_score": 90, "max_score": 100, "label": "Advanced"},
]


def get_mastery_level(score: int) -> str:
    """Get mastery level based on score (0-100)."""
    for level in MASTERY_LEVELS:
        if level["min_score"] <= score <= level["max_score"]:
            return level["level"]
    return "not_yet_understood"


def get_mastery_label(level: str) -> str:
    """Get human-readable label for mastery level."""
    for level_config in MASTERY_LEVELS:
        if level_config["level"] == level:
            return level_config["label"]
    return level


# ===== Adaptive Learning Service =====

class AdaptiveLearningService:
    """Core Adaptive Learning service.

    Tracks learner mastery across competencies, adjusts difficulty
    recommendations, and generates personalized remediation recommendations.
    """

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

    async def _ensure_services(self):
        if self.ai_service is None:
            self.ai_service = await get_ai_service_func(self.db, self.user_open_id)
        if self.governance_service is None:
            self.governance_service = get_governance_service(self.db)

    # ===== Mastery Tracking =====

    def get_or_create_learning_path(
        self,
        competency_id: str,
        competency_code: str,
        course_slug: Optional[str] = None,
    ) -> AiAdaptiveLearningPath:
        """Get or create an adaptive learning path for a competency."""
        path = self.db.query(AiAdaptiveLearningPath).filter(
            AiAdaptiveLearningPath.user_open_id == self.user_open_id,
            AiAdaptiveLearningPath.competency_id == competency_id,
            AiAdaptiveLearningPath.is_active == True
        ).first()

        if not path:
            path = AiAdaptiveLearningPath(
                user_open_id=self.user_open_id,
                course_slug=course_slug,
                competency_id=competency_id,
                competency_code=competency_code,
                current_mastery_level="not_yet_understood",
                current_score=0,
                target_mastery_level="proficient",
                confidence_score=0,
                attempts_count=0,
            )
            self.db.add(path)
            self.db.commit()
            self.db.refresh(path)

        return path

    def update_mastery(
        self,
        competency_id: str,
        score: int,
        passed: bool,
        course_slug: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Update learner mastery based on assessment result."""
        path = self.get_or_create_learning_path(
            competency_id=competency_id,
            competency_code=competency_id,
            course_slug=course_slug,
        )

        # Update attempts
        path.attempts_count = (path.attempts_count or 0) + 1
        path.last_assessed_at = datetime.now(timezone.utc)

        # Update score (running average)
        if path.attempts_count == 1:
            path.current_score = score
        else:
            path.current_score = int(
                (path.current_score * (path.attempts_count - 1) + score)
                / path.attempts_count
            )

        # Update mastery level
        new_level = get_mastery_level(path.current_score)
        path.current_mastery_level = new_level

        # Update confidence (increases with more attempts and consistent performance)
        confidence_increase = 10 if passed else 5
        path.confidence_score = min(100, path.confidence_score + confidence_increase)

        self.db.commit()
        self.db.refresh(path)

        # Log governance
        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="update_mastery",
            target_type="adaptive_learning_path",
            target_id=str(path.id),
            model_used="adaptive_learning_engine",
            prompt_tokens=0,
            completion_tokens=0,
            total_tokens=0,
            estimated_cost_usd=0.0,
            source_attribution=[{"competency_id": competency_id, "score": score}],
            hallucination_risk="low",
            validation_status="passed",
        )

        return {
            "competency_id": competency_id,
            "competency_code": path.competency_code,
            "current_mastery_level": path.current_mastery_level,
            "mastery_label": get_mastery_label(path.current_mastery_level),
            "current_score": path.current_score,
            "target_mastery_level": path.target_mastery_level,
            "confidence_score": path.confidence_score,
            "attempts_count": path.attempts_count,
            "improved": passed and score > (path.current_score - score
                                          if path.attempts_count > 1 else 0),
        }

    def get_learner_mastery_paths(
        self,
        course_slug: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Get all learning paths for the current user."""
        query = self.db.query(AiAdaptiveLearningPath).filter(
            AiAdaptiveLearningPath.user_open_id == self.user_open_id,
            AiAdaptiveLearningPath.is_active == True
        )
        if course_slug:
            query = query.filter(AiAdaptiveLearningPath.course_slug == course_slug)

        paths = query.all()

        return [
            {
                "competency_id": p.competency_id,
                "competency_code": p.competency_code,
                "current_mastery_level": p.current_mastery_level,
                "mastery_label": get_mastery_label(p.current_mastery_level),
                "current_score": p.current_score,
                "target_mastery_level": p.target_mastery_level,
                "confidence_score": p.confidence_score,
                "attempts_count": p.attempts_count,
                "last_assessed_at": p.last_assessed_at.isoformat()
                if p.last_assessed_at else None,
                "is_active": p.is_active,
                "needs_attention": p.current_mastery_level
                in ("not_yet_understood", "emerging"),
            }
            for p in paths
        ]

    # ===== Remediation Recommendations =====

    async def generate_remediation_recommendations(
        self,
        competency_id: str,
        competency_code: str,
        current_score: int,
        course_slug: Optional[str] = None,
        framework_type: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Generate personalized remediation recommendations based on mastery level."""
        await self._ensure_services()

        mastery_level = get_mastery_level(current_score)

        # Determine recommendation types based on mastery level
        if mastery_level == "not_yet_understood":
            recommendation_types = ["lesson", "explanation", "guided_exercise"]
            priority_base = 1
        elif mastery_level == "emerging":
            recommendation_types = ["lesson", "practice", "guided_exercise"]
            priority_base = 2
        elif mastery_level == "developing":
            recommendation_types = ["practice", "revision", "guided_exercise"]
            priority_base = 3
        elif mastery_level == "proficient":
            recommendation_types = ["revision", "practice", "teacher_support"]
            priority_base = 4
        else:  # advanced
            recommendation_types = ["teacher_support", "revision"]
            priority_base = 5

        # Get framework-specific context for recommendations
        context_info = await self._get_competency_context(
            competency_id, framework_type
        )

        recommendations = []

        for i, rec_type in enumerate(recommendation_types):
            recommendation = await self._generate_single_recommendation(
                competency_id=competency_id,
                recommendation_type=rec_type,
                mastery_level=mastery_level,
                current_score=current_score,
                context_info=context_info,
                priority=priority_base + i,
            )
            if recommendation:
                # Save to database
                rec = AiRemediationRecommendation(
                    user_open_id=self.user_open_id,
                    competency_id=competency_id,
                    recommendation_type=rec_type,
                    title=recommendation["title"],
                    description=recommendation["description"],
                    content_url=recommendation.get("content_url"),
                    content_type=recommendation.get("content_type"),
                    priority=recommendation["priority"],
                    estimated_minutes=recommendation.get("estimated_minutes"),
                )
                self.db.add(rec)
                self.db.commit()
                self.db.refresh(rec)

                recommendations.append({
                    "recommendation_id": rec.id,
                    "recommendation_type": rec.recommendation_type,
                    "title": rec.title,
                    "description": rec.description,
                    "content_url": rec.content_url,
                    "content_type": rec.content_type,
                    "priority": rec.priority,
                    "estimated_minutes": rec.estimated_minutes,
                    "is_completed": rec.is_completed,
                    "created_at": rec.created_at.isoformat(),
                })

        # Log governance
        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="generate_remediation_recommendations",
            target_type="remediation_recommendations",
            target_id=competency_id,
            model_used="adaptive_learning_engine",
            prompt_tokens=0,
            completion_tokens=0,
            total_tokens=0,
            estimated_cost_usd=0.0,
            source_attribution=[{"competency_id": competency_id, "mastery_level": mastery_level}],
            hallucination_risk="low",
            validation_status="passed",
        )

        return recommendations

    async def get_learner_recommendations(
        self,
        competency_id: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Get remediation recommendations for the current user."""
        query = self.db.query(AiRemediationRecommendation).filter(
            AiRemediationRecommendation.user_open_id == self.user_open_id,
            AiRemediationRecommendation.is_completed == False
        )
        if competency_id:
            query = query.filter(AiRemediationRecommendation.competency_id == competency_id)

        recommendations = query.order_by(
            AiRemediationRecommendation.priority.asc(),
            AiRemediationRecommendation.created_at.desc()
        ).all()

        return [
            {
                "recommendation_id": r.id,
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

    async def mark_recommendation_completed(
        self,
        recommendation_id: int,
    ) -> Dict[str, Any]:
        """Mark a remediation recommendation as completed."""
        rec = self.db.query(AiRemediationRecommendation).filter(
            AiRemediationRecommendation.id == recommendation_id,
            AiRemediationRecommendation.user_open_id == self.user_open_id
        ).first()
        if not rec:
            raise ValueError(f"Recommendation {recommendation_id} not found")

        rec.is_completed = True
        rec.completed_at = datetime.now(timezone.utc)
        self.db.commit()

        return {
            "recommendation_id": rec.id,
            "is_completed": rec.is_completed,
            "completed_at": rec.completed_at.isoformat(),
        }

    # ===== Internal Helpers =====

    async def _get_competency_context(
        self,
        competency_id: str,
        framework_type: Optional[str],
    ) -> Dict[str, Any]:
        """Get competency context for recommendation generation."""
        context = {
            "competency_id": competency_id,
            "framework_type": framework_type or "unknown",
            "competency_name": "",
            "learning_outcome": "",
        }

        # Try to find competency in CBE
        comp = self.db.query(AiCbeCompetency).filter(
            AiCbeCompetency.competency_id == competency_id
        ).first()
        if comp:
            context["competency_name"] = comp.competency_name
            context["framework_type"] = "CBE"
            # Get learning outcome
            outcome = self.db.query(AiCbeLearningOutcome).filter(
                AiCbeLearningOutcome.id == comp.learning_outcome_id
            ).first()
            if outcome:
                context["learning_outcome"] = outcome.outcome_text
            return context

        # Try CBET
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

    async def _generate_single_recommendation(
        self,
        competency_id: str,
        recommendation_type: str,
        mastery_level: str,
        current_score: int,
        context_info: Dict[str, Any],
        priority: int,
    ) -> Optional[Dict[str, Any]]:
        """Generate a single remediation recommendation using AI."""
        await self._ensure_services()

        competency_name = context_info.get("competency_name", competency_id)
        framework_type = context_info.get("framework_type", "unknown")
        learning_outcome = context_info.get("learning_outcome", "")

        # Build AI prompt for recommendation generation
        system_prompt = f"""You are an expert learning designer specializing in adaptive learning and remediation.

Generate a single remediation recommendation for a learner with the following profile:
- Competency: {competency_name} ({competency_id})
- Framework: {framework_type}
- Current Mastery Level: {mastery_level}
- Current Score: {current_score}/100
- Learning Outcome Context: {learning_outcome}

Recommendation Type: {recommendation_type}

Generate a specific, actionable recommendation with:
1. A clear, actionable title
2. A detailed description of what the learner should do
3. A content type recommendation (lesson, quiz, video, document, exercise)
4. Estimated time to complete in minutes

Focus on actionable, specific guidance that addresses the learner's current mastery gap.
"""

        try:
            ai_request = AIRequest(
                messages=[
                    {"role": "system", "content": system_prompt},
                    {
                        "role": "user",
                        "content": f"Generate a {recommendation_type} recommendation for {competency_name} at {mastery_level} level.",
                    },
                ],
                model_config=ModelConfig(
                    provider="openai",
                    model_name=settings.chat_model,
                    model_type="chat",
                    max_tokens=400,
                    temperature=0.7,
                ),
            )
            ai_response = await self.ai_service.chat_completion(ai_request)

            # Parse the AI response into structured recommendation
            content = ai_response.content

            # Try to extract title and description from the response
            lines = content.strip().split("\n")
            title = lines[0] if lines else f"Work on {competency_name}"
            description = content

            # Estimate minutes based on recommendation type
            estimated_minutes = {
                "explanation": 15,
                "lesson": 30,
                "practice": 45,
                "revision": 20,
                "guided_exercise": 30,
                "teacher_support": 60,
            }.get(recommendation_type, 30)

            return {
                "recommendation_type": recommendation_type,
                "title": title[:200],
                "description": description[:2000],
                "content_type": recommendation_type,
                "priority": priority,
                "estimated_minutes": estimated_minutes,
            }

        except Exception as e:
            logger.warning(f"AI recommendation generation failed: {e}")

            # Fallback recommendation
            return {
                "recommendation_type": recommendation_type,
                "title": f"Review {competency_name}",
                "description": f"Review the material for {competency_name} to improve your mastery from {current_score}/100.",
                "content_type": recommendation_type,
                "priority": priority,
                "estimated_minutes": 30,
            }


# ===== Convenience Function =====

async def get_adaptive_learning_service(
    db: Session,
    user_open_id: str,
) -> AdaptiveLearningService:
    """Get an Adaptive Learning service instance."""
    ai_service = await get_ai_service_func(db, user_open_id)
    governance_service = get_governance_service(db)
    return AdaptiveLearningService(
        db=db,
        user_open_id=user_open_id,
        ai_service=ai_service,
        governance_service=governance_service,
    )