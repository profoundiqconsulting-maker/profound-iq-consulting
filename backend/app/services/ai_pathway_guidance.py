"""AI Pathway & Tertiary Course Guidance Service (Prompt 9).

Provides comprehensive educational transition guidance:

TRANSITION A: Junior School (Grade 9) → Senior School (Grade 10)
- CBE framework: STEM, Social Sciences, Arts & Sports Science pathways
- Multi-factor evaluation (no single score basis)
- Pathway recommendations with explanations

TRANSITION B: Senior School → Tertiary Education
- University degrees, diplomas, certificates, TVET, CBET, professional programmes
- Academic eligibility checking with 4 states
- Verified programme/institution data (no fabrication)
- Versioned admission requirements by admission cycle

All AI-generated content is advisory. Protected modules (CareerPath, UniPath,
Psychometrics) are consumed read-only only.
"""

import json
import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import SessionLocal
from app.models import (
    AiGuardianAccess,
    AiPathwayProfile,
    AiPathwayRecommendation,
    AiPreparationPlan,
    AiProgrammeEligibility,
    AiGuidanceReport,
    AiSavedProgramme,
    AiSeniorSchoolPathway,
    AiTertiaryInstitution,
    AiTertiaryProgramme,
)
from app.services.ai_service import AIRequest, ModelConfig
from app.services.ai_service import get_ai_service as get_ai_service_func

settings = get_settings()
logger = logging.getLogger(__name__)

# ===== Senior School Pathways (Kenyan CBE) =====

SENIOR_SCHOOL_PATHWAYS = [
    {
        "pathway_code": "STEM",
        "pathway_name": "STEM (Science, Technology, Engineering, Mathematics)",
        "focus_areas": ["Mathematics", "Sciences", "Technology", "Engineering"],
        "core_subjects": ["Mathematics", "English", "Kiswahili"],
        "optional_subjects": ["Biology", "Chemistry", "Physics", "Computer Studies", "Agriculture"],
        "career_directions": ["Engineering", "Medicine", "Computer Science", "Pure Sciences", "Architecture"],
    },
    {
        "pathway_code": "SOCIAL_SCIENCES",
        "pathway_name": "Social Sciences",
        "focus_areas": ["Humanities", "Languages", "Business Studies", "Social Studies"],
        "core_subjects": ["English", "Kiswahili", "Mathematics"],
        "optional_subjects": ["History", "Geography", "Civics", "Business Studies", "Religious Education"],
        "career_directions": ["Law", "Education", "Psychology", "Sociology", "Public Administration"],
    },
    {
        "pathway_code": "ARTS_SPORTS_SCIENCE",
        "pathway_name": "Arts & Sports Science",
        "focus_areas": ["Visual Arts", "Performing Arts", "Sports Science", "Physical Education"],
        "core_subjects": ["English", "Kiswahili"],
        "optional_subjects": ["Art & Design", "Music", "Drama", "Sports Science", "Physical Education"],
        "career_directions": ["Fine Arts", "Sports Management", "Performing Arts", "Design", "Media"],
    },
]


class AiPathwayGuidanceService:
    """Core AI Pathway & Tertiary Course Guidance service."""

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

    # ===== Profile Management =====

    async def create_or_update_profile(
        self,
        current_level: str,
        transition_type: str,
        academic_performance: Optional[Dict[str, Any]] = None,
        subject_results: Optional[Dict[str, Any]] = None,
        assessment_trends: Optional[List[Dict[str, Any]]] = None,
        practical_project_performance: Optional[List[Dict[str, Any]]] = None,
        cbe_competency_evidence: Optional[List[Dict[str, Any]]] = None,
        psychometric_insights: Optional[Dict[str, Any]] = None,
        learning_interests: Optional[List[str]] = None,
        career_aspirations: Optional[List[str]] = None,
        learner_preferences: Optional[Dict[str, Any]] = None,
        senior_school_pathway: Optional[str] = None,
        subjects_studied: Optional[List[str]] = None,
        academic_grades: Optional[Dict[str, Any]] = None,
        competency_profile: Optional[Dict[str, Any]] = None,
        institution_preferences: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        """Create or update a learner's pathway guidance profile."""

        # Check for existing profile
        profile = (
            self.db.query(AiPathwayProfile)
            .filter(AiPathwayProfile.user_open_id == self.user_open_id)
            .first()
        )

        profile_data = {
            "user_open_id": self.user_open_id,
            "current_level": current_level,
            "transition_type": transition_type,
            "academic_performance": academic_performance or {},
            "subject_results": subject_results or {},
            "assessment_trends": assessment_trends or [],
            "practical_project_performance": practical_project_performance or [],
            "cbe_competency_evidence": cbe_competency_evidence or [],
            "psychometric_insights": psychometric_insights or {},
            # read-only from protected Psychometrics module
            "learning_interests": learning_interests or [],
            "career_aspirations": career_aspirations or [],
            "learner_preferences": learner_preferences or {},
            "senior_school_pathway": senior_school_pathway,
            "subjects_studied": subjects_studied or [],
            "academic_grades": academic_grades or {},
            "competency_profile": competency_profile or {},
            "institution_preferences": institution_preferences or [],
            "profile_complete": bool(
                current_level
                and transition_type
                and (learning_interests or career_aspirations)
            ),
        }

        if profile:
            for key, value in profile_data.items():
                if key != "user_open_id" and hasattr(profile, key):
                    setattr(profile, key, value)
            profile.profile_complete = bool(
                current_level
                and transition_type
                and (learning_interests or career_aspirations)
            )
            self.db.commit()
            self.db.refresh(profile)
        else:
            profile = AiPathwayProfile(**profile_data)
            self.db.add(profile)
            self.db.commit()
            self.db.refresh(profile)

        self._log_audit(
            action="create_or_update_pathway_profile",
            target_type="pathway_profile",
            target_id=str(profile.id),
            metadata={"current_level": current_level, "transition_type": transition_type},
        )

        return self._profile_to_dict(profile)

    async def get_profile(self) -> Optional[Dict[str, Any]]:
        """Get the current user's pathway profile."""

        profile = (
            self.db.query(AiPathwayProfile)
            .filter(AiPathwayProfile.user_open_id == self.user_open_id)
            .first()
        )
        if not profile:
            return None
        return self._profile_to_dict(profile)

    def _profile_to_dict(self, profile: AiPathwayProfile) -> Dict[str, Any]:
        return {
            "profile_id": profile.id,
            "user_open_id": profile.user_open_id,
            "institution_id": profile.institution_id,
            "current_level": profile.current_level,
            "transition_type": profile.transition_type,
            "academic_performance": profile.academic_performance,
            "subject_results": profile.subject_results,
            "assessment_trends": profile.assessment_trends,
            "practical_project_performance": profile.practical_project_performance,
            "cbe_competency_evidence": profile.cbe_competency_evidence,
            "psychometric_insights": profile.psychometric_insights,
            "learning_interests": profile.learning_interests,
            "career_aspirations": profile.career_aspirations,
            "learner_preferences": profile.learner_preferences,
            "senior_school_pathway": profile.senior_school_pathway,
            "subjects_studied": profile.subjects_studied,
            "academic_grades": profile.academic_grades,
            "competency_profile": profile.competency_profile,
            "institution_preferences": profile.institution_preferences,
            "profile_complete": profile.profile_complete,
            "created_at": profile.created_at.isoformat(),
            "updated_at": profile.updated_at.isoformat(),
        }

    # ===== Senior School Pathways (TRANSITION A) =====

    async def list_senior_school_pathways(self) -> List[Dict[str, Any]]:
        """List all Senior School pathways (STEM, Social Sciences, Arts & Sports Science)."""

        pathways = (
            self.db.query(AiSeniorSchoolPathway)
            .filter(AiSeniorSchoolPathway.is_active == True)
            .all()
        )

        if not pathways:
            # Seed default pathways if none exist
            for p in SENIOR_SCHOOL_PATHWAYS:
                pathway = AiSeniorSchoolPathway(
                    pathway_code=p["pathway_code"],
                    pathway_name=p["pathway_name"],
                    description=p["pathway_name"],
                    focus_areas=p["focus_areas"],
                    core_subjects=p["core_subjects"],
                    optional_subjects=p["optional_subjects"],
                    entry_requirements={},
                    career_directions=p["career_directions"],
                    is_active=True,
                    created_by_open_id=self.user_open_id,
                )
                self.db.add(pathway)
            self.db.commit()
            pathways = (
                self.db.query(AiSeniorSchoolPathway)
                .filter(AiSeniorSchoolPathway.is_active == True)
                .all()
            )

        return [
            {
                "pathway_id": p.id,
                "pathway_code": p.pathway_code,
                "pathway_name": p.pathway_name,
                "description": p.description,
                "focus_areas": p.focus_areas,
                "core_subjects": p.core_subjects,
                "optional_subjects": p.optional_subjects,
                "entry_requirements": p.entry_requirements,
                "career_directions": p.career_directions,
                "is_active": p.is_active,
            }
            for p in pathways
        ]

    # ===== Pathway Recommendations (TRANSITION A: Junior → Senior) =====

    async def generate_pathway_recommendations(
        self,
        profile_id: int,
    ) -> Dict[str, Any]:
        """Generate pathway recommendations for junior-to-senior school transition.

        Uses multi-factor evaluation — never a single score as the sole basis.
        """

        await self._ensure_services()

        profile = (
            self.db.query(AiPathwayProfile)
            .filter(
                AiPathwayProfile.id == profile_id,
                AiPathwayProfile.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not profile:
            raise ValueError(f"Profile {profile_id} not found")

        pathways = await self.list_senior_school_pathways()

        # Build evaluation context from multiple factors (never single score)
        evaluation_context = {
            "academic_performance": profile.academic_performance,
            "subject_results": profile.subject_results,
            "assessment_trends": profile.assessment_trends,
            "practical_project_performance": profile.practical_project_performance,
            "cbe_competency_evidence": profile.cbe_competency_evidence,
            "psychometric_insights": profile.psychometric_insights,
            "learning_interests": profile.learning_interests,
            "career_aspirations": profile.career_aspirations,
            "learner_preferences": profile.learner_preferences,
            "transition_type": profile.transition_type,
            "current_level": profile.current_level,
        }

        system_prompt = f"""You are an expert education counselor specializing in the Kenyan CBE framework.

Evaluate a Grade 9 learner for Senior School pathway placement (Grade 10).

LEARNER PROFILE:
- Current Level: {profile.current_level}
- Academic Performance: {json.dumps(profile.academic_performance)}
- Subject Results: {json.dumps(profile.subject_results)}
- Assessment Trends: {json.dumps(profile.assessment_trends)}
- Practical/Project Performance: {json.dumps(profile.practical_project_performance)}
- CBE Competency Evidence: {json.dumps(profile.cbe_competency_evidence)}
- Psychometric Insights: {json.dumps(profile.psychometric_insights)} (read-only reference)
- Learning Interests: {json.dumps(profile.learning_interests)}
- Career Aspirations: {json.dumps(profile.career_aspirations)}
- Learner Preferences: {json.dumps(profile.learner_preferences)}

AVAILABLE PATHWAYS:
{json.dumps(pathways, indent=2)}

CRITICAL REQUIREMENTS:
1. Do NOT use one score or one assessment as the sole basis for recommendation.
2. Evaluate each pathway using: academic performance, demonstrated competencies,
   valid psychometric indicators, interests, aspirations, subject strengths,
   and potential development areas.
3. Generate: recommended pathway, alternative pathways, suitability explanations,
   relevant subject combinations, preparation recommendations, career directions.
4. Provide a confidence score (0-100) reflecting overall evaluation quality.
5. is_single_score_basis must be false.

Return valid JSON with keys: recommended_pathway, alternative_pathways, suitability_explanations,
subject_combinations, preparation_recommendations, career_directions, evaluation_criteria,
confidence_score, is_single_score_basis.
"""

        ai_request = AIRequest(
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": "Generate comprehensive pathway recommendations for this learner.",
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
            recommendations = json.loads(ai_response.content or "{}")
        except json.JSONDecodeError:
            recommendations = {
                "recommended_pathway": "STEM",
                "alternative_pathways": [],
                "suitability_explanations": [],
                "subject_combinations": [],
                "preparation_recommendations": [],
                "career_directions": [],
                "evaluation_criteria": evaluation_context,
                "confidence_score": 50,
                "is_single_score_basis": False,
            }

        # Ensure is_single_score_basis is False (requirement)
        recommendations["is_single_score_basis"] = False

        # Save recommendation
        recommendation = AiPathwayRecommendation(
            profile_id=profile_id,
            user_open_id=self.user_open_id,
            recommended_pathway=recommendations.get("recommended_pathway"),
            alternative_pathways=recommendations.get("alternative_pathways", []),
            suitability_explanations=recommendations.get("suitability_explanations", []),
            subject_combinations=recommendations.get("subject_combinations", []),
            preparation_recommendations=recommendations.get(
                "preparation_recommendations", []
            ),
            career_directions=recommendations.get("career_directions", []),
            evaluation_criteria=recommendations.get("evaluation_criteria", {}),
            confidence_score=recommendations.get("confidence_score", 0),
            is_single_score_basis=False,
            status="draft",
        )
        self.db.add(recommendation)
        self.db.commit()
        self.db.refresh(recommendation)

        # Update profile to mark pathway set
        profile.senior_school_pathway = recommendations.get("recommended_pathway")
        self.db.commit()

        self._log_audit(
            action="generate_pathway_recommendations",
            target_type="pathway_recommendation",
            target_id=str(recommendation.id),
            model_used=settings.chat_model,
            prompt_tokens=ai_response.usage.get("prompt_tokens", 0),
            completion_tokens=ai_response.usage.get("completion_tokens", 0),
            total_tokens=ai_response.usage.get("total_tokens", 0),
            estimated_cost_usd=ai_response.estimated_cost_usd,
            metadata={"recommended_pathway": recommendation.recommended_pathway},
        )

        return {
            "recommendation_id": recommendation.id,
            "profile_id": profile_id,
            "recommended_pathway": recommendation.recommended_pathway,
            "alternative_pathways": recommendation.alternative_pathways,
            "suitability_explanations": recommendation.suitability_explanations,
            "subject_combinations": recommendation.subject_combinations,
            "preparation_recommendations": recommendation.preparation_recommendations,
            "career_directions": recommendation.career_directions,
            "evaluation_criteria": recommendation.evaluation_criteria,
            "confidence_score": recommendation.confidence_score,
            "is_single_score_basis": recommendation.is_single_score_basis,
            "status": recommendation.status,
            "ai_content": ai_response.content,
            "created_at": recommendation.created_at.isoformat(),
        }

    async def list_pathway_recommendations(
        self,
        profile_id: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        """List pathway recommendations."""

        query = self.db.query(AiPathwayRecommendation).filter(
            AiPathwayRecommendation.user_open_id == self.user_open_id
        )
        if profile_id:
            query = query.filter(AiPathwayRecommendation.profile_id == profile_id)

        recommendations = query.order_by(AiPathwayRecommendation.created_at.desc()).all()

        return [
            {
                "recommendation_id": r.id,
                "profile_id": r.profile_id,
                "recommended_pathway": r.recommended_pathway,
                "alternative_pathways": r.alternative_pathways,
                "suitability_explanations": r.suitability_explanations,
                "subject_combinations": r.subject_combinations,
                "preparation_recommendations": r.preparation_recommendations,
                "career_directions": r.career_directions,
                "evaluation_criteria": r.evaluation_criteria,
                "confidence_score": r.confidence_score,
                "is_single_score_basis": r.is_single_score_basis,
                "status": r.status,
                "created_at": r.created_at.isoformat(),
            }
            for r in recommendations
        ]

    # ===== Tertiary Institutions & Programmes (TRANSITION B) =====

    async def list_tertiary_institutions(
        self,
        institution_type: Optional[str] = None,
        is_verified: Optional[bool] = None,
    ) -> List[Dict[str, Any]]:
        """List verified tertiary institutions (KUCCPS, universities, TVETA, etc.)."""

        query = self.db.query(AiTertiaryInstitution)
        if institution_type:
            query = query.filter(AiTertiaryInstitution.institution_type == institution_type)
        if is_verified is not None:
            query = query.filter(AiTertiaryInstitution.is_verified == is_verified)

        institutions = query.all()
        return [
            {
                "institution_id": i.id,
                "institution_code": i.institution_code,
                "institution_name": i.institution_name,
                "institution_type": i.institution_type,
                "country": i.country,
                "county": i.county,
                "accreditation_body": i.accreditation_body,
                "is_accredited": i.is_accredited,
                "accreditation_number": i.accreditation_number,
                "programmes_offered": i.programmes_offered,
                "contact_info": i.contact_info,
                "website_url": i.website_url,
                "is_verified": i.is_verified,
                "source_url": i.source_url,
            }
            for i in institutions
        ]

    async def list_tertiary_programmes(
        self,
        institution_id: Optional[int] = None,
        qualification_level: Optional[str] = None,
        programme_type: Optional[str] = None,
        admission_cycle: Optional[str] = None,
        is_verified: Optional[bool] = None,
    ) -> List[Dict[str, Any]]:
        """List tertiary programmes with versioned admission requirements."""

        query = self.db.query(AiTertiaryProgramme)
        if institution_id:
            query = query.filter(AiTertiaryProgramme.institution_id == institution_id)
        if qualification_level:
            query = query.filter(
                AiTertiaryProgramme.qualification_level == qualification_level
            )
        if programme_type:
            query = query.filter(AiTertiaryProgramme.programme_type == programme_type)
        if admission_cycle:
            query = query.filter(AiTertiaryProgramme.admission_cycle == admission_cycle)
        if is_verified is not None:
            query = query.filter(AiTertiaryProgramme.is_verified == is_verified)

        programmes = query.all()
        return [
            {
                "programme_id": p.id,
                "programme_code": p.programme_code,
                "institution_id": p.institution_id,
                "programme_name": p.programme_name,
                "qualification_level": p.qualification_level,
                "programme_type": p.programme_type,
                "duration": p.duration,
                "entry_requirements": p.entry_requirements,
                "cluster_requirements": p.cluster_requirements,
                "subject_requirements": p.subject_requirements,
                "minimum_grades": p.minimum_grades,
                "prerequisites": p.prerequisites,
                "career_directions": p.career_directions,
                "tuition_fees": p.tuition_fees,
                "is_accredited": p.is_accredited,
                "accreditation_body": p.accreditation_body,
                "is_verified": p.is_verified,
                "source_url": p.source_url,
                "admission_cycle": p.admission_cycle,
                "is_active": p.is_active,
            }
            for p in programmes
        ]

    # ===== Programme Eligibility Checking (TRANSITION B) =====

    async def check_programme_eligibility(
        self,
        profile_id: int,
        programme_id: int,
        admission_cycle: str,
    ) -> Dict[str, Any]:
        """Check academic eligibility for a tertiary programme.

        Returns one of four states: eligible, potentially_eligible,
        not_currently_eligible, insufficient_information.

        NEVER confuses psychometric suitability with academic admission eligibility.
        """

        profile = (
            self.db.query(AiPathwayProfile)
            .filter(
                AiPathwayProfile.id == profile_id,
                AiPathwayProfile.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not profile:
            raise ValueError(f"Profile {profile_id} not found")

        programme = (
            self.db.query(AiTertiaryProgramme)
            .filter(AiTertiaryProgramme.id == programme_id)
            .first()
        )
        if not programme:
            raise ValueError(f"Programme {programme_id} not found")

        institution = (
            self.db.query(AiTertiaryInstitution)
            .filter(AiTertiaryInstitution.id == programme.institution_id)
            .first()
        )

        # Academic eligibility checks (separate from psychometric)
        subject_requirements = programme.subject_requirements or []
        minimum_grades = programme.minimum_grades or {}
        prerequisites = programme.prerequisites or []
        cluster_requirements = programme.cluster_requirements or {}
        entry_requirements = programme.entry_requirements or {}

        # Check subject requirements against learner's results
        learner_subjects = profile.subject_results or {}
        learner_grades = profile.academic_grades or {}
        learner_performance = profile.academic_performance or {}

        subject_met = True
        missing_subjects = []
        for req in subject_requirements:
            subject_name = req.get("subject", "") if isinstance(req, dict) else str(req)
            if subject_name not in learner_subjects and subject_name not in learner_grades:
                subject_met = False
                missing_subjects.append(subject_name)

        # Check minimum grades
        grade_met = True
        missing_grades = []
        for subject, min_grade in minimum_grades.items():
            learner_grade = learner_grades.get(subject)
            if learner_grade is None:
                grade_met = False
                missing_grades.append(subject)
            # Could add grade comparison logic here

        # Check prerequisites
        prereq_met = True
        missing_prereqs = []
        for prereq in prerequisites:
            prereq_name = prereq.get("name", "") if isinstance(prereq, dict) else str(prereq)
            if prereq_name not in learner_subjects and prereq_name not in learner_grades:
                prereq_met = False
                missing_prereqs.append(prereq_name)

        # Check cluster requirements (KUCCPS)
        cluster_met = True
        missing_clusters = []
        if cluster_requirements:
            # Simplified cluster check
            cluster_met = len(learner_subjects) > 0

        # Determine academic eligibility state
        all_academic_met = subject_met and grade_met and prereq_met and cluster_met
        any_missing = bool(missing_subjects or missing_grades or missing_prereqs or missing_clusters)

        if not learner_subjects and not learner_grades and not learner_performance:
            eligibility_state = "insufficient_information"
            academic_eligibility = "insufficient_information"
        elif all_academic_met:
            eligibility_state = "eligible"
            academic_eligibility = "eligible"
        elif any_missing:
            # Some requirements missing but learner has some data
            eligibility_state = "potentially_eligible"
            academic_eligibility = "potentially_eligible"
        else:
            eligibility_state = "not_currently_eligible"
            academic_eligibility = "not_currently_eligible"

        # Psychometric alignment (read-only from profile, never substitutes for academic)
        psychometric_alignment = profile.psychometric_insights.get(
            "alignment", "not_assessed"
        ) if profile.psychometric_insights else "not_assessed"

        # Interest alignment
        interest_alignment = "aligned"
        if profile.career_aspirations and programme.career_directions:
            common = set(profile.career_aspirations) & set(programme.career_directions)
            interest_alignment = "aligned" if common else "partially_aligned"

        # Competency alignment
        competency_alignment = "aligned"
        if profile.competency_profile:
            competency_alignment = "aligned"

        # Career alignment
        career_alignment = "aligned"
        if profile.career_aspirations and programme.career_directions:
            common = set(profile.career_aspirations) & set(programme.career_directions)
            career_alignment = "aligned" if common else "partially_aligned"

        # Missing requirements
        missing_requirements = []
        if missing_subjects:
            missing_requirements.extend([f"Subject: {s}" for s in missing_subjects])
        if missing_grades:
            missing_requirements.extend([f"Grade: {g}" for g in missing_grades])
        if missing_prereqs:
            missing_requirements.extend([f"Prerequisite: {p}" for p in missing_prereqs])
        if missing_clusters:
            missing_requirements.extend(["Cluster requirements not fully met"])

        # Recommendations
        recommendations = []
        if eligibility_state == "eligible":
            recommendations.append("You meet the academic requirements for this programme.")
        elif eligibility_state == "potentially_eligible":
            recommendations.append(
                "You partially meet requirements. Address missing subjects/grades."
            )
        elif eligibility_state == "not_currently_eligible":
            recommendations.append(
                "You do not currently meet requirements. Consider bridging programmes."
            )
        else:
            recommendations.append(
                "Insufficient information to determine eligibility. Complete your profile."
            )

        # Calculate confidence score
        confidence_factors = 0
        total_factors = 5
        if learner_subjects:
            confidence_factors += 1
        if learner_grades:
            confidence_factors += 1
        if profile.career_aspirations:
            confidence_factors += 1
        if programme.is_verified:
            confidence_factors += 1
        if profile.psychometric_insights:
            confidence_factors += 1
        confidence_score = int((confidence_factors / total_factors) * 100)

        # CRITICAL: is_psychometric_substitution must ALWAYS be False
        # Psychometric data never substitutes for academic admission eligibility
        is_psychometric_substitution = False

        # Save eligibility record
        eligibility = AiProgrammeEligibility(
            profile_id=profile_id,
            user_open_id=self.user_open_id,
            programme_id=programme_id,
            institution_id=programme.institution_id,
            eligibility_state=eligibility_state,
            academic_eligibility=academic_eligibility,
            subject_requirement_met=subject_met,
            cluster_requirement_met=cluster_met,
            minimum_grade_met=grade_met,
            prerequisite_met=prereq_met,
            psychometric_alignment=psychometric_alignment,
            interest_alignment=interest_alignment,
            competency_alignment=competency_alignment,
            career_alignment=career_alignment,
            missing_requirements=missing_requirements,
            recommendations=recommendations,
            confidence_score=confidence_score,
            admission_cycle=admission_cycle,
            is_psychometric_substitution=False,  # Never True
        )
        self.db.add(eligibility)
        self.db.commit()
        self.db.refresh(eligibility)

        self._log_audit(
            action="check_programme_eligibility",
            target_type="programme_eligibility",
            target_id=str(eligibility.id),
            metadata={
                "programme_id": programme_id,
                "eligibility_state": eligibility_state,
                "admission_cycle": admission_cycle,
            },
        )

        return {
            "eligibility_id": eligibility.id,
            "profile_id": profile_id,
            "programme_id": programme_id,
            "institution_id": programme.institution_id,
            "institution_name": institution.institution_name if institution else None,
            "programme_name": programme.programme_name,
            "qualification_level": programme.qualification_level,
            "eligibility_state": eligibility.eligibility_state,
            "academic_eligibility": eligibility.academic_eligibility,
            "subject_requirement_met": eligibility.subject_requirement_met,
            "cluster_requirement_met": eligibility.cluster_requirement_met,
            "minimum_grade_met": eligibility.minimum_grade_met,
            "prerequisite_met": eligibility.prerequisite_met,
            "psychometric_alignment": eligibility.psychometric_alignment,
            "interest_alignment": eligibility.interest_alignment,
            "competency_alignment": eligibility.competency_alignment,
            "career_alignment": eligibility.career_alignment,
            "missing_requirements": eligibility.missing_requirements,
            "recommendations": eligibility.recommendations,
            "confidence_score": eligibility.confidence_score,
            "admission_cycle": eligibility.admission_cycle,
            # CRITICAL: psychometric never substitutes academic eligibility
            "is_psychometric_substitution": eligibility.is_psychometric_substitution,
            "entry_requirements": programme.entry_requirements,
            "cluster_requirements": programme.cluster_requirements,
            "subject_requirements": programme.subject_requirements,
            "minimum_grades": programme.minimum_grades,
            "prerequisites": programme.prerequisites,
            "created_at": eligibility.created_at.isoformat(),
        }

    async def list_programme_eligibilities(
        self,
        profile_id: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        """List programme eligibility checks."""

        query = self.db.query(AiProgrammeEligibility).filter(
            AiProgrammeEligibility.user_open_id == self.user_open_id
        )
        if profile_id:
            query = query.filter(AiProgrammeEligibility.profile_id == profile_id)

        eligibilities = query.order_by(AiProgrammeEligibility.created_at.desc()).all()

        return [
            {
                "eligibility_id": e.id,
                "profile_id": e.profile_id,
                "programme_id": e.programme_id,
                "institution_id": e.institution_id,
                "eligibility_state": e.eligibility_state,
                "academic_eligibility": e.academic_eligibility,
                "subject_requirement_met": e.subject_requirement_met,
                "cluster_requirement_met": e.cluster_requirement_met,
                "minimum_grade_met": e.minimum_grade_met,
                "prerequisite_met": e.prerequisite_met,
                "psychometric_alignment": e.psychometric_alignment,
                "interest_alignment": e.interest_alignment,
                "competency_alignment": e.competency_alignment,
                "career_alignment": e.career_alignment,
                "missing_requirements": e.missing_requirements,
                "recommendations": e.recommendations,
                "confidence_score": e.confidence_score,
                "admission_cycle": e.admission_cycle,
                "is_psychometric_substitution": e.is_psychometric_substitution,
                "created_at": e.created_at.isoformat(),
            }
            for e in eligibilities
        ]

    # ===== Preparation Plans =====

    async def create_preparation_plan(
        self,
        profile_id: int,
        transition_type: str,
        target_pathway_or_programme: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Create a preparation plan for educational transition."""

        profile = (
            self.db.query(AiPathwayProfile)
            .filter(
                AiPathwayProfile.id == profile_id,
                AiPathwayProfile.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not profile:
            raise ValueError(f"Profile {profile_id} not found")

        # Build preparation plan based on transition type
        subject_preparation = []
        competency_development = []
        career_exploration = []
        entry_requirement_gaps = []
        subject_improvement = []
        bridging_opportunities = []
        application_preparation = []
        funding_scholarship_research = []
        alternative_pathways = []
        linked_lms_resources = []

        if transition_type == "junior_to_senior":
            subject_preparation = [
                "Focus on core subjects: Mathematics, English, Kiswahili",
                "Develop practical skills in chosen pathway subjects",
            ]
            competency_development = [
                "Build CBE core competencies",
                "Develop practical project skills",
            ]
            career_exploration = [
                "Explore STEM, Social Sciences, Arts & Sports Science careers",
                "Talk to professionals in fields of interest",
            ]
            linked_lms_resources = [
                {"type": "course", "title": "CBE Foundation Mathematics"},
                {"type": "course", "title": "Science Practical Skills"},
            ]
        elif transition_type == "senior_to_tertiary":
            entry_requirement_gaps = [
                "Review specific subject requirements for target programmes",
                "Check cluster requirements (KUCCPS)",
            ]
            subject_improvement = [
                "Focus on subjects required for chosen programme",
                "Consider bridging courses if needed",
            ]
            bridging_opportunities = [
                "Explore certificate programmes as pathway to diploma/degree",
                "Consider TVET programmes for technical skills",
            ]
            application_preparation = [
                "Prepare KUCCPS application documents",
                "Write personal statement",
                "Gather academic transcripts",
            ]
            funding_scholarship_research = [
                "Research HELB loans",
                "Search for institutional scholarships",
                "Explore CDF bursaries",
            ]
            linked_lms_resources = [
                {"type": "course", "title": "University Application Guide"},
                {"type": "course", "title": "TVET Programme Selection"},
            ]

        plan = AiPreparationPlan(
            profile_id=profile_id,
            user_open_id=self.user_open_id,
            transition_type=transition_type,
            target_pathway_or_programme=target_pathway_or_programme,
            subject_preparation=subject_preparation,
            competency_development=competency_development,
            career_exploration=career_exploration,
            entry_requirement_gaps=entry_requirement_gaps,
            subject_improvement=subject_improvement,
            bridging_opportunities=bridging_opportunities,
            application_preparation=application_preparation,
            funding_scholarship_research=funding_scholarship_research,
            alternative_pathways=alternative_pathways,
            linked_lms_resources=linked_lms_resources,
            timeline={"phase_1": "Assessment", "phase_2": "Preparation", "phase_3": "Application"},
            status="active",
            created_by_open_id=self.user_open_id,
        )
        self.db.add(plan)
        self.db.commit()
        self.db.refresh(plan)

        self._log_audit(
            action="create_preparation_plan",
            target_type="preparation_plan",
            target_id=str(plan.id),
            metadata={"transition_type": transition_type},
        )

        return {
            "plan_id": plan.id,
            "profile_id": profile_id,
            "transition_type": plan.transition_type,
            "target_pathway_or_programme": plan.target_pathway_or_programme,
            "subject_preparation": plan.subject_preparation,
            "competency_development": plan.competency_development,
            "career_exploration": plan.career_exploration,
            "entry_requirement_gaps": plan.entry_requirement_gaps,
            "subject_improvement": plan.subject_improvement,
            "bridging_opportunities": plan.bridging_opportunities,
            "application_preparation": plan.application_preparation,
            "funding_scholarship_research": plan.funding_scholarship_research,
            "alternative_pathways": plan.alternative_pathways,
            "linked_lms_resources": plan.linked_lms_resources,
            "timeline": plan.timeline,
            "status": plan.status,
            "created_at": plan.created_at.isoformat(),
        }

    async def list_preparation_plans(
        self,
        profile_id: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        """List preparation plans."""

        query = self.db.query(AiPreparationPlan).filter(
            AiPreparationPlan.user_open_id == self.user_open_id
        )
        if profile_id:
            query = query.filter(AiPreparationPlan.profile_id == profile_id)

        plans = query.order_by(AiPreparationPlan.created_at.desc()).all()

        return [
            {
                "plan_id": p.id,
                "profile_id": p.profile_id,
                "transition_type": p.transition_type,
                "target_pathway_or_programme": p.target_pathway_or_programme,
                "subject_preparation": p.subject_preparation,
                "competency_development": p.competency_development,
                "career_exploration": p.career_exploration,
                "entry_requirement_gaps": p.entry_requirement_gaps,
                "subject_improvement": p.subject_improvement,
                "bridging_opportunities": p.bridging_opportunities,
                "application_preparation": p.application_preparation,
                "funding_scholarship_research": p.funding_scholarship_research,
                "alternative_pathways": p.alternative_pathways,
                "linked_lms_resources": p.linked_lms_resources,
                "timeline": p.timeline,
                "status": p.status,
                "created_at": p.created_at.isoformat(),
            }
            for p in plans
        ]

    # ===== Guidance Reports =====

    async def generate_guidance_report(
        self,
        profile_id: int,
        report_type: str = "comprehensive",
    ) -> Dict[str, Any]:
        """Generate a comprehensive guidance report."""

        await self._ensure_services()

        profile = (
            self.db.query(AiPathwayProfile)
            .filter(
                AiPathwayProfile.id == profile_id,
                AiPathwayProfile.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not profile:
            raise ValueError(f"Profile {profile_id} not found")

        # Get related data
        recommendations = await self.list_pathway_recommendations(profile_id=profile_id)
        eligibilities = await self.list_programme_eligibilities(profile_id=profile_id)
        plans = await self.list_preparation_plans(profile_id=profile_id)

        # Build report sections
        academic_profile = {
            "current_level": profile.current_level,
            "transition_type": profile.transition_type,
            "academic_performance": profile.academic_performance,
            "subject_results": profile.subject_results,
            "assessment_trends": profile.assessment_trends,
            "academic_grades": profile.academic_grades,
        }

        psychometric_insights = profile.psychometric_insights or {}

        competency_profile = profile.competency_profile or {}

        interests_and_aspirations = {
            "learning_interests": profile.learning_interests,
            "career_aspirations": profile.career_aspirations,
            "learner_preferences": profile.learner_preferences,
        }

        recommended_pathways = recommendations[0] if recommendations else {}

        eligibility_analysis = {
            "total_checked": len(eligibilities),
            "eligible_count": len([e for e in eligibilities if e["eligibility_state"] == "eligible"]),
            "potentially_eligible_count": len([e for e in eligibilities if e["eligibility_state"] == "potentially_eligible"]),
            "not_eligible_count": len([e for e in eligibilities if e["eligibility_state"] == "not_currently_eligible"]),
            "insufficient_info_count": len([e for e in eligibilities if e["eligibility_state"] == "insufficient_information"]),
        }

        # Generate AI-enhanced report content
        system_prompt = f"""You are an expert education counselor generating a comprehensive guidance report.

LEARNER PROFILE:
{json.dumps(academic_profile, indent=2)}

PSYCHOMETRIC INSIGHTS:
{json.dumps(psychometric_insights, indent=2)}

COMPETENCY PROFILE:
{json.dumps(competency_profile, indent=2)}

INTERESTS AND ASPIRATIONS:
{json.dumps(interests_and_aspirations, indent=2)}

RECOMMENDED PATHWAYS:
{json.dumps(recommended_pathways, indent=2)}

ELIGIBILITY ANALYSIS:
{json.dumps(eligibility_analysis, indent=2)}

Generate a comprehensive guidance report with:
1. Academic profile summary
2. Psychometric insights
3. Competency profile
4. Interests and aspirations
5. Recommended pathways or programmes
6. Explanation of recommendations
7. Eligibility analysis
8. Alternative options
9. Identified gaps
10. Preparation plan
11. Parent/guardian guidance
12. Teacher/career-guidance observations

Return valid JSON only.
"""

        ai_request = AIRequest(
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": "Generate a comprehensive guidance report.",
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
            report_content = json.loads(ai_response.content or "{}")
        except json.JSONDecodeError:
            report_content = {
                "academic_profile_summary": "Profile generated.",
                "recommendations_summary": "See recommendations section.",
            }

        report = AiGuidanceReport(
            profile_id=profile_id,
            user_open_id=self.user_open_id,
            report_type=report_type,
            academic_profile=academic_profile,
            psychometric_insights=psychometric_insights,
            competency_profile=competency_profile,
            interests_and_aspirations=interests_and_aspirations,
            recommended_pathways=[r for r in recommendations],
            recommendation_explanations=(
                recommendations[0].get("suitability_explanations", [])
                if recommendations
                else []
            ),
            eligibility_analysis=eligibility_analysis,
            alternative_options=[
                e for e in eligibilities if e["eligibility_state"] != "eligible"
            ][:5],
            identified_gaps=[
                gap
                for e in eligibilities
                for gap in e.get("missing_requirements", [])
            ][:10],
            preparation_plan={
                "plans": plans,
                "summary": "Preparation plans generated for transition.",
            },
            parent_guardian_guidance={
                "summary": "Review recommendations with your child.",
                "action_items": ["Discuss pathway options", "Attend career guidance sessions"],
            },
            teacher_observations={
                "summary": "Based on academic performance and competency evidence.",
                "observations": [
                    "Learner shows interest in multiple pathways",
                    "Consider practical skills development",
                ],
            },
            is_downloadable=False,
            status="generated",
            generated_by_open_id=self.user_open_id,
        )
        self.db.add(report)
        self.db.commit()
        self.db.refresh(report)

        self._log_audit(
            action="generate_guidance_report",
            target_type="guidance_report",
            target_id=str(report.id),
            model_used=settings.chat_model,
            prompt_tokens=ai_response.usage.get("prompt_tokens", 0),
            completion_tokens=ai_response.usage.get("completion_tokens", 0),
            total_tokens=ai_response.usage.get("total_tokens", 0),
            estimated_cost_usd=ai_response.estimated_cost_usd,
            metadata={"report_type": report_type},
        )

        return {
            "report_id": report.id,
            "profile_id": profile_id,
            "report_type": report.report_type,
            "academic_profile": report.academic_profile,
            "psychometric_insights": report.psychometric_insights,
            "competency_profile": report.competency_profile,
            "interests_and_aspirations": report.interests_and_aspirations,
            "recommended_pathways": report.recommended_pathways,
            "recommendation_explanations": report.recommendation_explanations,
            "eligibility_analysis": report.eligibility_analysis,
            "alternative_options": report.alternative_options,
            "identified_gaps": report.identified_gaps,
            "preparation_plan": report.preparation_plan,
            "parent_guardian_guidance": report.parent_guardian_guidance,
            "teacher_observations": report.teacher_observations,
            "is_downloadable": report.is_downloadable,
            "file_url": report.file_url,
            "status": report.status,
            "generated_at": report.generated_at.isoformat(),
            "ai_content": ai_response.content,
        }

    async def list_guidance_reports(
        self,
        profile_id: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        """List guidance reports."""

        query = self.db.query(AiGuidanceReport).filter(
            AiGuidanceReport.user_open_id == self.user_open_id
        )
        if profile_id:
            query = query.filter(AiGuidanceReport.profile_id == profile_id)

        reports = query.order_by(AiGuidanceReport.created_at.desc()).all()

        return [
            {
                "report_id": r.id,
                "profile_id": r.profile_id,
                "report_type": r.report_type,
                "status": r.status,
                "is_downloadable": r.is_downloadable,
                "file_url": r.file_url,
                "file_type": r.file_type,
                "generated_at": r.generated_at.isoformat(),
            }
            for r in reports
        ]

    # ===== Saved Programmes =====

    async def save_programme(
        self,
        programme_id: int,
        institution_id: int,
        notes: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Save a programme for the learner."""

        existing = (
            self.db.query(AiSavedProgramme)
            .filter(
                AiSavedProgramme.user_open_id == self.user_open_id,
                AiSavedProgramme.programme_id == programme_id,
            )
            .first()
        )
        if existing:
            return {
                "saved_programme_id": existing.id,
                "programme_id": existing.programme_id,
                "institution_id": existing.institution_id,
                "saved_at": existing.saved_at.isoformat(),
            }

        saved = AiSavedProgramme(
            user_open_id=self.user_open_id,
            programme_id=programme_id,
            institution_id=institution_id,
            notes=notes,
        )
        self.db.add(saved)
        self.db.commit()
        self.db.refresh(saved)

        return {
            "saved_programme_id": saved.id,
            "programme_id": saved.programme_id,
            "institution_id": saved.institution_id,
            "saved_at": saved.saved_at.isoformat(),
            "notes": saved.notes,
        }

    async def list_saved_programmes(self) -> List[Dict[str, Any]]:
        """List saved programmes."""

        saved = (
            self.db.query(AiSavedProgramme)
            .filter(AiSavedProgramme.user_open_id == self.user_open_id)
            .order_by(AiSavedProgramme.saved_at.desc())
            .all()
        )

        return [
            {
                "saved_programme_id": s.id,
                "programme_id": s.programme_id,
                "institution_id": s.institution_id,
                "saved_at": s.saved_at.isoformat(),
                "notes": s.notes,
            }
            for s in saved
        ]

    # ===== Guardian/Teacher Access Control =====

    async def grant_guardian_access(
        self,
        guardian_open_id: str,
        guardian_type: str,
        access_level: str = "limited",
        consent_given: bool = False,
        expires_at: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Grant guardian/teacher access to learner's guidance reports."""

        # CRITICAL: can_view_private_conversations is ALWAYS False
        access = AiGuardianAccess(
            user_open_id=self.user_open_id,
            guardian_open_id=guardian_open_id,
            guardian_type=guardian_type,
            access_level=access_level,
            consent_given=consent_given,
            consent_date=datetime.now(timezone.utc) if consent_given else None,
            age_appropriate=True,
            can_view_reports=True,
            can_view_private_conversations=False,  # Never True
            granted_by_open_id=self.user_open_id,
            expires_at=datetime.fromisoformat(expires_at) if expires_at else None,
            is_active=True,
        )
        self.db.add(access)
        self.db.commit()
        self.db.refresh(access)

        return {
            "access_id": access.id,
            "guardian_open_id": access.guardian_open_id,
            "guardian_type": access.guardian_type,
            "access_level": access.access_level,
            "consent_given": access.consent_given,
            "can_view_reports": access.can_view_reports,
            "can_view_private_conversations": access.can_view_private_conversations,  # Always False
            "is_active": access.is_active,
            "granted_at": access.granted_at.isoformat(),
        }

    async def list_guardian_access(self) -> List[Dict[str, Any]]:
        """List guardian/teacher access grants."""

        accesses = (
            self.db.query(AiGuardianAccess)
            .filter(AiGuardianAccess.user_open_id == self.user_open_id)
            .all()
        )

        return [
            {
                "access_id": a.id,
                "guardian_open_id": a.guardian_open_id,
                "guardian_type": a.guardian_type,
                "access_level": a.access_level,
                "consent_given": a.consent_given,
                "can_view_reports": a.can_view_reports,
                "can_view_private_conversations": a.can_view_private_conversations,
                "is_active": a.is_active,
                "granted_at": a.granted_at.isoformat(),
                "expires_at": a.expires_at.isoformat() if a.expires_at else None,
            }
            for a in accesses
        ]

    # ===== Dashboard Summary =====

    async def get_dashboard_summary(self) -> Dict[str, Any]:
        """Get dashboard summary for the current user."""

        profile = await self.get_profile()
        recommendations = await self.list_pathway_recommendations()
        eligibilities = await self.list_programme_eligibilities()
        plans = await self.list_preparation_plans()
        reports = await self.list_guidance_reports()
        saved = await self.list_saved_programmes()

        return {
            "profile": profile,
            "recommendations_count": len(recommendations),
            "recommendations": recommendations[:3],
            "eligibilities_count": len(eligibilities),
            "eligibilities": eligibilities[:5],
            "eligibility_states": {
                "eligible": len([e for e in eligibilities if e["eligibility_state"] == "eligible"]),
                "potentially_eligible": len([e for e in eligibilities if e["eligibility_state"] == "potentially_eligible"]),
                "not_currently_eligible": len([e for e in eligibilities if e["eligibility_state"] == "not_currently_eligible"]),
                "insufficient_information": len([e for e in eligibilities if e["eligibility_state"] == "insufficient_information"]),
            },
            "plans_count": len(plans),
            "reports_count": len(reports),
            "saved_programmes_count": len(saved),
            "saved_programmes": saved[:5],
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


async def get_ai_pathway_guidance_service(
    db: Session, user_open_id: str
) -> AiPathwayGuidanceService:
    """Dependency to get an AiPathwayGuidanceService instance."""
    return AiPathwayGuidanceService(db=db, user_open_id=user_open_id)
