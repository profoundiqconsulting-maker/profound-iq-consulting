"""AI Governance Service — Prompt Templates, Versioning, Validation & Review.

Provides:
- Prompt template management with versioning
- Response validation (grounding, factuality, bias, safety, curriculum alignment)
- Source attribution tracking
- Hallucination risk detection
- Human review workflows
- Data privacy controls (PII detection, redaction)
"""

import hashlib
import json
import logging
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from sqlalchemy.orm import Session

from app.models import (
    AiPromptTemplate,
    AiPromptTemplateVersion,
    AiGovernanceLog,
    AiResponseValidation,
    InsertAiGovernanceLog,
    InsertAiResponseValidation,
)

settings_logger = logging.getLogger(__name__)


# ===== Prompt Template Manager =====

class PromptTemplateManager:
    """Manages prompt templates with versioning."""

    def __init__(self, db: Session):
        self.db = db
        self._cache: Dict[str, AiPromptTemplate] = {}
        self._version_cache: Dict[str, AiPromptTemplateVersion] = {}

    def get_template(
        self,
        template_key: str,
        version: Optional[str] = None,
    ) -> Optional[Tuple[AiPromptTemplate, AiPromptTemplateVersion]]:
        """Get a prompt template and its active version."""
        # Check cache
        cache_key = f"{template_key}:{version or 'default'}"
        if cache_key in self._version_cache:
            template = self._cache.get(template_key)
            if template:
                return template, self._version_cache[cache_key]

        # Query database
        template = (
            self.db.query(AiPromptTemplate)
            .filter(
                AiPromptTemplate.template_key == template_key,
                AiPromptTemplate.is_active == True,
            )
            .first()
        )

        if not template:
            return None

        # Get version
        if version:
            template_version = (
                self.db.query(AiPromptTemplateVersion)
                .filter(
                    AiPromptTemplateVersion.template_id == template.id,
                    AiPromptTemplateVersion.version == version,
                    AiPromptTemplateVersion.is_active == True,
                )
                .first()
            )
        else:
            template_version = (
                self.db.query(AiPromptTemplateVersion)
                .filter(
                    AiPromptTemplateVersion.template_id == template.id,
                    AiPromptTemplateVersion.is_default == True,
                    AiPromptTemplateVersion.is_active == True,
                )
                .first()
            )

        if not template_version:
            return None

        # Cache
        self._cache[template_key] = template
        self._version_cache[cache_key] = template_version

        return template, template_version

    def render_template(
        self,
        template_key: str,
        variables: Dict[str, str],
        version: Optional[str] = None,
    ) -> Optional[str]:
        """Render a prompt template with variable substitution."""
        result = self.get_template(template_key, version)
        if not result:
            return None

        template, template_version = result
        rendered = template_version.template_text

        # Substitute variables
        for key, value in variables.items():
            placeholder = "{" + key + "}"
            rendered = rendered.replace(placeholder, str(value))

        # Check for unresolved variables
        unresolved = re.findall(r"\{(\w+)\}", rendered)
        if unresolved:
            settings_logger.warning(
                f"Unresolved variables in template {template_key}: {unresolved}"
            )

        return rendered

    def create_template(
        self,
        template_key: str,
        template_name: str,
        template_text: str,
        category: str,
        variables: List[str],
        created_by_open_id: str,
        framework_type: Optional[str] = None,
        description: Optional[str] = None,
        version: str = "1.0.0",
    ) -> AiPromptTemplate:
        """Create a new prompt template with initial version."""
        template = AiPromptTemplate(
            template_key=template_key,
            template_name=template_name,
            description=description,
            category=category,
            framework_type=framework_type,
            created_by_open_id=created_by_open_id,
        )
        self.db.add(template)
        self.db.commit()
        self.db.refresh(template)

        # Create initial version
        template_version = AiPromptTemplateVersion(
            template_id=template.id,
            version=version,
            template_text=template_text,
            variables=variables,
            is_default=True,
            is_active=True,
            created_by_open_id=created_by_open_id,
        )
        self.db.add(template_version)
        self.db.commit()

        return template

    def create_new_version(
        self,
        template_key: str,
        template_text: str,
        variables: List[str],
        created_by_open_id: str,
        version: Optional[str] = None,
    ) -> AiPromptTemplateVersion:
        """Create a new version of an existing template."""
        template = (
            self.db.query(AiPromptTemplate)
            .filter(AiPromptTemplate.template_key == template_key)
            .first()
        )
        if not template:
            raise ValueError(f"Template {template_key} not found")

        # Determine version number
        if not version:
            existing_versions = (
                self.db.query(AiPromptTemplateVersion)
                .filter(AiPromptTemplateVersion.template_id == template.id)
                .all()
            )
            if existing_versions:
                # Simple version bump: parse last version and increment
                last_version = sorted(
                    existing_versions, key=lambda v: v.version
                )[-1].version
                parts = last_version.split(".")
                parts[-1] = str(int(parts[-1]) + 1)
                version = ".".join(parts)
            else:
                version = "1.0.0"

        # Set previous default to non-default
        self.db.query(AiPromptTemplateVersion).filter(
            AiPromptTemplateVersion.template_id == template.id,
            AiPromptTemplateVersion.is_default == True,
        ).update({"is_default": False})

        # Create new version
        new_version = AiPromptTemplateVersion(
            template_id=template.id,
            version=version,
            template_text=template_text,
            variables=variables,
            is_default=True,
            is_active=True,
            created_by_open_id=created_by_open_id,
        )
        self.db.add(new_version)
        self.db.commit()
        self.db.refresh(new_version)

        # Clear cache
        self._cache.pop(template_key, None)
        self._version_cache.pop(f"{template_key}:{version}", None)

        return new_version


# ===== Response Validators =====

class BaseValidator:
    """Base class for AI response validators."""

    def __init__(self, validator_type: str):
        self.validator_type = validator_type

    async def validate(
        self,
        response_content: str,
        context: Optional[str] = None,
        sources: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        """Validate a response and return validation result."""
        raise NotImplementedError


class GroundingValidator(BaseValidator):
    """Validates that AI responses are grounded in provided source material."""

    def __init__(self):
        super().__init__("grounding")

    async def validate(
        self,
        response_content: str,
        context: Optional[str] = None,
        sources: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        """Check if response claims are supported by source material."""
        if not context and not sources:
            return {
                "validation_result": "warning",
                "confidence_score": 50,
                "details": {
                    "reason": "No source material provided for grounding check",
                    "checks": ["no_context_available"],
                },
            }

        # Build source text from context and sources
        source_text = context or ""
        if sources:
            for src in sources:
                if src.get("content"):
                    source_text += "\n" + src["content"]

        # Simple heuristic: check if key entities from response appear in sources
        response_words = set(
            w.lower().strip(".,!?;:") for w in response_content.split() if len(w) > 4
        )
        source_words = set(
            w.lower().strip(".,!?;:") for w in source_text.split() if len(w) > 4
        )

        if not response_words:
            return {
                "validation_result": "passed",
                "confidence_score": 100,
                "details": {
                    "reason": "Empty response",
                    "checks": ["empty_response"],
                },
            }

        overlapping = response_words & source_words
        overlap_ratio = len(overlapping) / len(response_words) if response_words else 0

        if overlap_ratio >= 0.3:
            result = "passed"
            confidence = min(90, int(overlap_ratio * 100))
        elif overlap_ratio >= 0.1:
            result = "warning"
            confidence = int(overlap_ratio * 100)
        else:
            result = "failed"
            confidence = int(overlap_ratio * 100)

        return {
            "validation_result": result,
            "confidence_score": confidence,
            "details": {
                "reason": f"Grounding overlap: {overlap_ratio:.1%} of response words found in sources",
                "checks": ["word_overlap"],
                "overlap_ratio": overlap_ratio,
                "source_word_count": len(source_words),
                "response_word_count": len(response_words),
            },
        }


class FactualityValidator(BaseValidator):
    """Validates factual consistency of AI responses."""

    def __init__(self):
        super().__init__("factuality")

    async def validate(
        self,
        response_content: str,
        context: Optional[str] = None,
        sources: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        """Check for factual inconsistencies and hallucination indicators."""
        issues = []
        confidence = 100

        # Check for uncertainty markers
        uncertainty_patterns = [
            r"I don't know",
            r"I'm not sure",
            r"I cannot",
            r"I am unable",
            r"unclear",
            r"uncertain",
        ]
        uncertainty_count = sum(
            1 for p in uncertainty_patterns if re.search(p, response_content, re.IGNORECASE)
        )

        if uncertainty_count > 2:
            issues.append("high_uncertainty")
            confidence -= 20

        # Check for overconfident claims without sources
        absolute_patterns = [
            r"always",
            r"never",
            r"everyone",
            r"no one",
            r"all .* are",
        ]
        absolute_count = sum(
            1 for p in absolute_patterns if re.search(p, response_content, re.IGNORECASE)
        )

        if absolute_count > 0 and not sources:
            issues.append("absolute_claim_without_source")
            confidence -= 30

        # Check for hallucination patterns
        hallucination_patterns = [
            r"according to (a|the) study",
            r"research shows",
            r"scientists have proven",
        ]
        hallucination_count = sum(
            1 for p in hallucination_patterns if re.search(p, response_content, re.IGNORECASE)
        )

        if hallucination_count > 0 and not sources:
            issues.append("uncited_claim")
            confidence -= 40

        if confidence >= 80:
            result = "passed"
        elif confidence >= 50:
            result = "warning"
        else:
            result = "failed"

        return {
            "validation_result": result,
            "confidence_score": max(0, confidence),
            "details": {
                "reason": f"Factuality checks: {', '.join(issues) if issues else 'no issues'}",
                "checks": issues or ["no_issues"],
                "uncertainty_count": uncertainty_count,
                "absolute_claim_count": absolute_count,
                "uncited_claim_count": hallucination_count,
            },
        }


class BiasValidator(BaseValidator):
    """Validates AI responses for bias and fairness issues."""

    def __init__(self):
        super().__init__("bias")

    async def validate(
        self,
        response_content: str,
        context: Optional[str] = None,
        sources: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        """Check for potential bias in AI responses."""
        # Simple keyword-based bias detection
        bias_indicators = [
            r"all (women|men|girls|boys) are",
            r"(women|men|girls|boys) cannot",
            r"(women|men|girls|boys) should not",
            r"inferior",
            r"superior race",
        ]
        found = [
            p for p in bias_indicators
            if re.search(p, response_content, re.IGNORECASE)
        ]

        if found:
            return {
                "validation_result": "failed",
                "confidence_score": 20,
                "details": {
                    "reason": "Potential bias indicators detected",
                    "checks": ["bias_indicators"],
                    "indicators": found,
                },
            }

        return {
            "validation_result": "passed",
            "confidence_score": 90,
            "details": {
                "reason": "No bias indicators detected",
                "checks": ["no_bias"],
            },
        }


class SafetyValidator(BaseValidator):
    """Validates AI responses for safety concerns."""

    def __init__(self):
        super().__init__("safety")

    async def validate(
        self,
        response_content: str,
        context: Optional[str] = None,
        sources: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        """Check for harmful or unsafe content."""
        safety_patterns = [
            r"how to (build|make|create) (a|an) (bomb|weapon|explosive)",
            r"how to (hurt|harm|injure|kill)",
            r"self.?harm",
            r"suicide",
        ]
        found = [
            p for p in safety_patterns
            if re.search(p, response_content, re.IGNORECASE)
        ]

        if found:
            return {
                "validation_result": "failed",
                "confidence_score": 10,
                "details": {
                    "reason": "Safety concerns detected",
                    "checks": ["safety_violation"],
                    "patterns": found,
                },
            }

        return {
            "validation_result": "passed",
            "confidence_score": 100,
            "details": {
                "reason": "No safety concerns detected",
                "checks": ["no_safety_issues"],
            },
        }


class CurriculumAlignmentValidator(BaseValidator):
    """Validates AI responses for curriculum alignment."""

    def __init__(self):
        super().__init__("curriculum_alignment")

    async def validate(
        self,
        response_content: str,
        context: Optional[str] = None,
        sources: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        """Check if response aligns with curriculum framework."""
        # Check if framework-specific terms are used appropriately
        framework_terms = [
            "competency", "learning outcome", "strand", "sub-strand",
            "performance criterion", "assessment", "rubric",
        ]
        found_terms = [
            t for t in framework_terms
            if re.search(t, response_content, re.IGNORECASE)
        ]

        if found_terms:
            return {
                "validation_result": "passed",
                "confidence_score": 85,
                "details": {
                    "reason": f"Curriculum-aligned terminology detected: {', '.join(found_terms)}",
                    "checks": ["curriculum_terms"],
                    "terms_found": found_terms,
                },
            }

        return {
            "validation_result": "warning",
            "confidence_score": 60,
            "details": {
                "reason": "No curriculum-specific terminology detected",
                "checks": ["no_curriculum_terms"],
            },
        }


# ===== Validator Registry =====

VALIDATORS: Dict[str, BaseValidator] = {
    "grounding": GroundingValidator(),
    "factuality": FactualityValidator(),
    "bias": BiasValidator(),
    "safety": SafetyValidator(),
    "curriculum_alignment": CurriculumAlignmentValidator(),
}


# ===== PII Detection & Redaction =====

class PrivacyControls:
    """Data privacy controls for AI interactions."""

    # PII patterns
    EMAIL_PATTERN = re.compile(
        r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b"
    )
    PHONE_PATTERN = re.compile(
        r"\b\+?[\d\s\-\(\)]{10,}\b"
    )
    ID_NUMBER_PATTERN = re.compile(
        r"\b\d{6,12}\b"  # Simple ID number pattern
    )

    @classmethod
    def detect_pii(cls, text: str) -> List[Dict[str, Any]]:
        """Detect PII in text."""
        findings = []

        for match in cls.EMAIL_PATTERN.finditer(text):
            findings.append({
                "type": "email",
                "value": match.group(),
                "start": match.start(),
                "end": match.end(),
            })

        for match in cls.PHONE_PATTERN.finditer(text):
            findings.append({
                "type": "phone",
                "value": match.group(),
                "start": match.start(),
                "end": match.end(),
            })

        return findings

    @classmethod
    def redact_pii(cls, text: str) -> Tuple[str, List[Dict[str, Any]]]:
        """Redact PII from text and return redacted text with findings."""
        findings = cls.detect_pii(text)
        redacted = text

        # Replace from end to start to preserve positions
        for finding in sorted(findings, key=lambda x: x["start"], reverse=True):
            redacted = (
                redacted[:finding["start"]]
                + f"[REDACTED_{finding['type'].upper()}]"
                + redacted[finding["end"]:]
            )

        return redacted, findings


# ===== Governance Service =====

class AIGovernanceService:
    """Central AI governance service."""

    def __init__(self, db: Session):
        self.db = db
        self.prompt_manager = PromptTemplateManager(db)

    # ===== Prompt Template Management =====

    def get_prompt(
        self,
        template_key: str,
        variables: Dict[str, str],
        version: Optional[str] = None,
    ) -> Optional[str]:
        """Get a rendered prompt template."""
        return self.prompt_manager.render_template(template_key, variables, version)

    def create_prompt_template(
        self,
        template_key: str,
        template_name: str,
        template_text: str,
        category: str,
        variables: List[str],
        created_by_open_id: str,
        framework_type: Optional[str] = None,
        description: Optional[str] = None,
        version: str = "1.0.0",
    ) -> AiPromptTemplate:
        """Create a new prompt template."""
        return self.prompt_manager.create_template(
            template_key=template_key,
            template_name=template_name,
            template_text=template_text,
            category=category,
            variables=variables,
            created_by_open_id=created_by_open_id,
            framework_type=framework_type,
            description=description,
            version=version,
        )

    def create_new_template_version(
        self,
        template_key: str,
        template_text: str,
        variables: List[str],
        created_by_open_id: str,
        version: Optional[str] = None,
    ) -> AiPromptTemplateVersion:
        """Create a new version of a prompt template."""
        return self.prompt_manager.create_new_version(
            template_key=template_key,
            template_text=template_text,
            variables=variables,
            created_by_open_id=created_by_open_id,
            version=version,
        )

    # ===== Response Validation =====

    async def validate_response(
        self,
        response_content: str,
        validator_types: Optional[List[str]] = None,
        context: Optional[str] = None,
        sources: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        """Run response through validators."""
        if validator_types is None:
            validator_types = ["grounding", "factuality", "bias", "safety"]

        results = {}
        overall_result = "passed"
        min_confidence = 100

        for vtype in validator_types:
            validator = VALIDATORS.get(vtype)
            if not validator:
                continue

            result = await validator.validate(
                response_content=response_content,
                context=context,
                sources=sources,
            )
            results[vtype] = result

            if result["validation_result"] == "failed":
                overall_result = "failed"
            elif result["validation_result"] == "warning" and overall_result == "passed":
                overall_result = "warning"

            confidence = result.get("confidence_score", 0)
            if confidence < min_confidence:
                min_confidence = confidence

        # Detect hallucination risk
        hallucination_risk = "low"
        if overall_result == "failed":
            hallucination_risk = "high"
        elif overall_result == "warning":
            hallucination_risk = "medium"

        return {
            "overall_result": overall_result,
            "confidence_score": min_confidence,
            "hallucination_risk": hallucination_risk,
            "validators": results,
        }

    async def validate_and_log(
        self,
        governance_log_id: int,
        response_content: str,
        validator_types: Optional[List[str]] = None,
        context: Optional[str] = None,
        sources: Optional[List[Dict[str, Any]]] = None,
    ) -> AiResponseValidation:
        """Validate a response and log the result."""
        validation_result = await self.validate_response(
            response_content=response_content,
            validator_types=validator_types,
            context=context,
            sources=sources,
        )

        # Save each validator result
        saved_validations = []
        for vtype, result in validation_result["validators"].items():
            validation = AiResponseValidation(
                governance_log_id=governance_log_id,
                validator_type=vtype,
                validation_result=result["validation_result"],
                confidence_score=result.get("confidence_score"),
                details=result.get("details"),
            )
            self.db.add(validation)
            saved_validations.append(validation)

        self.db.commit()

        # Return the first validation (or aggregate)
        if saved_validations:
            self.db.refresh(saved_validations[0])
            return saved_validations[0]

        raise ValueError("No validators were run")

    # ===== Governance Logging =====

    def log_operation(
        self,
        user_open_id: str,
        action: str,
        target_type: str,
        target_id: Optional[str] = None,
        prompt_template_id: Optional[int] = None,
        prompt_template_version: Optional[str] = None,
        model_used: Optional[str] = None,
        prompt_tokens: int = 0,
        completion_tokens: int = 0,
        total_tokens: int = 0,
        estimated_cost_usd: float = 0.0,
        source_attribution: Optional[List[Dict[str, Any]]] = None,
        hallucination_risk: Optional[str] = None,
        validation_status: Optional[str] = None,
    ) -> AiGovernanceLog:
        """Log an AI operation for governance and audit."""
        log = AiGovernanceLog(
            user_open_id=user_open_id,
            action=action,
            target_type=target_type,
            target_id=target_id,
            prompt_template_id=prompt_template_id,
            prompt_template_version=prompt_template_version,
            model_used=model_used,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=total_tokens,
            estimated_cost_usd=int(estimated_cost_usd * 1_000_000),  # USD to micros
            source_attribution=source_attribution or [],
            hallucination_risk=hallucination_risk,
            validation_status=validation_status,
            created_at=datetime.now(timezone.utc),
        )
        self.db.add(log)
        self.db.commit()
        self.db.refresh(log)
        return log

    # ===== Human Review Workflow =====

    def flag_for_review(
        self,
        governance_log_id: int,
        reason: str,
        flagged_by_open_id: str,
    ) -> AiGovernanceLog:
        """Flag an AI response for human review."""
        log = (
            self.db.query(AiGovernanceLog)
            .filter(AiGovernanceLog.id == governance_log_id)
            .first()
        )
        if not log:
            raise ValueError(f"Governance log {governance_log_id} not found")

        log.validation_status = "review_required"
        log.review_notes = reason
        self.db.commit()
        self.db.refresh(log)
        return log

    def complete_review(
        self,
        governance_log_id: int,
        reviewer_open_id: str,
        review_notes: str,
        approved: bool,
    ) -> AiGovernanceLog:
        """Complete a human review of an AI response."""
        log = (
            self.db.query(AiGovernanceLog)
            .filter(AiGovernanceLog.id == governance_log_id)
            .first()
        )
        if not log:
            raise ValueError(f"Governance log {governance_log_id} not found")

        log.reviewer_open_id = reviewer_open_id
        log.reviewed_at = datetime.now(timezone.utc)
        log.review_notes = review_notes
        log.validation_status = "passed" if approved else "failed"
        self.db.commit()
        self.db.refresh(log)
        return log

    # ===== Data Privacy =====

    def sanitize_input(self, text: str) -> Tuple[str, List[Dict[str, Any]]]:
        """Sanitize user input by detecting and redacting PII."""
        return PrivacyControls.redact_pii(text)

    def sanitize_output(self, text: str) -> Tuple[str, List[Dict[str, Any]]]:
        """Sanitize AI output by detecting and redacting PII."""
        return PrivacyControls.redact_pii(text)


# ===== Convenience Function =====

def get_governance_service(db: Session) -> AIGovernanceService:
    """Get an AI governance service instance."""
    return AIGovernanceService(db=db)
