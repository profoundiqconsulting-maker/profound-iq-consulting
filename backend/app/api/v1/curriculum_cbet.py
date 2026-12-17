"""CBET Framework API — TVET Competency-Based Education and Training.

Supports Qualification, Programme, Competency Unit, Learning Outcomes,
Performance Criteria, Knowledge Requirements, Practical Skills, Training
Activities, Assessment Evidence, and Workplace Learning.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    AiCbetQualification,
    AiCbetProgramme,
    AiCbetCompetencyUnit,
    AiCbetCompetencyUnitOutcome,
    AiCbetPerformanceCriterion,
    AiCbetKnowledgeRequirement,
    AiCbetPracticalSkill,
    AiCbetTrainingActivity,
    AiCbetAssessmentEvidence,
    AiCbetWorkplaceLearning,
)
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/api/v1/curriculum/cbet", tags=["curriculum-cbet"])


# ---------- Generic CRUD helper ----------

def _cbet_crud_routes(
    router: APIRouter,
    model,
    create_schema,
    response_schema,
    path_prefix: str,
    target_type: str,
):
    @router.post(path_prefix, response_model=response_schema, status_code=status.HTTP_201_CREATED)
    async def _create(
        payload: create_schema,
        request: Request,
        db: Session = Depends(get_db),
        user_open_id: str = Depends(get_current_user_openid),
    ):
        await check_rate_limit(request, db, user_open_id)
        obj = model(**payload.model_dump())
        db.add(obj)
        db.commit()
        db.refresh(obj)
        write_audit_log(
            db, actor_open_id=user_open_id, action="add",
            target_type=target_type, target_id=str(obj.id),
            metadata=payload.model_dump(),
            ip_address=get_client_ip(request), user_agent=request.headers.get("user-agent"),
        )
        return obj

    @router.get(path_prefix, response_model=List[response_schema])
    async def _list(
        request: Request,
        db: Session = Depends(get_db),
        user_open_id: str = Depends(get_current_user_openid),
    ):
        await check_rate_limit(request, db, user_open_id)
        return db.query(model).order_by(model.position.asc()).all()

    @router.get(f"{path_prefix}/{{item_id}}", response_model=response_schema)
    async def _get(
        item_id: int,
        request: Request,
        db: Session = Depends(get_db),
        user_open_id: str = Depends(get_current_user_openid),
    ):
        await check_rate_limit(request, db, user_open_id)
        obj = db.query(model).filter(model.id == item_id).first()
        if not obj:
            raise HTTPException(status_code=404, detail=f"{target_type} not found")
        return obj

    @router.put(f"{path_prefix}/{{item_id}}", response_model=response_schema)
    async def _update(
        item_id: int,
        payload: create_schema,
        request: Request,
        db: Session = Depends(get_db),
        user_open_id: str = Depends(get_current_user_openid),
    ):
        await check_rate_limit(request, db, user_open_id)
        obj = db.query(model).filter(model.id == item_id).first()
        if not obj:
            raise HTTPException(status_code=404, detail=f"{target_type} not found")
        for key, value in payload.model_dump().items():
            setattr(obj, key, value)
        db.commit()
        db.refresh(obj)
        write_audit_log(
            db, actor_open_id=user_open_id, action="edit",
            target_type=target_type, target_id=str(item_id),
            metadata=payload.model_dump(),
            ip_address=get_client_ip(request), user_agent=request.headers.get("user-agent"),
        )
        return obj

    @router.delete(f"{path_prefix}/{{item_id}}", status_code=status.HTTP_204_NO_CONTENT)
    async def _delete(
        item_id: int,
        request: Request,
        db: Session = Depends(get_db),
        user_open_id: str = Depends(get_current_user_openid),
    ):
        await check_rate_limit(request, db, user_open_id)
        obj = db.query(model).filter(model.id == item_id).first()
        if not obj:
            raise HTTPException(status_code=404, detail=f"{target_type} not found")
        db.delete(obj)
        db.commit()
        write_audit_log(
            db, actor_open_id=user_open_id, action="archive",
            target_type=target_type, target_id=str(item_id),
            ip_address=get_client_ip(request), user_agent=request.headers.get("user-agent"),
        )


# ---------- Pydantic Schemas ----------

class CbetQualificationCreate(BaseModel):
    framework_version_id: int
    qualification_code: str = Field(..., min_length=1, max_length=64)
    qualification_name: str = Field(..., min_length=1, max_length=200)
    qualification_level: str = Field(..., min_length=1, max_length=32)
    description: Optional[str] = None
    total_competency_units: int = 0
    entry_requirements: Optional[str] = None


class CbetQualificationResponse(BaseModel):
    id: int
    framework_version_id: int
    qualification_code: str
    qualification_name: str
    qualification_level: str
    description: Optional[str]
    total_competency_units: int
    entry_requirements: Optional[str]
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbetProgrammeCreate(BaseModel):
    qualification_id: int
    programme_code: str = Field(..., min_length=1, max_length=64)
    programme_name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    duration_months: Optional[int] = None


class CbetProgrammeResponse(BaseModel):
    id: int
    qualification_id: int
    programme_code: str
    programme_name: str
    description: Optional[str]
    duration_months: Optional[int]
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbetCompetencyUnitCreate(BaseModel):
    programme_id: int
    unit_code: str = Field(..., min_length=1, max_length=64)
    unit_name: str = Field(..., min_length=1, max_length=200)
    unit_description: Optional[str] = None
    nominal_duration_hours: Optional[int] = None
    position: int = 0


class CbetCompetencyUnitResponse(BaseModel):
    id: int
    programme_id: int
    unit_code: str
    unit_name: str
    unit_description: Optional[str]
    nominal_duration_hours: Optional[int]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbetCompetencyUnitOutcomeCreate(BaseModel):
    competency_unit_id: int
    outcome_code: str = Field(..., min_length=1, max_length=64)
    outcome_text: str
    position: int = 0


class CbetCompetencyUnitOutcomeResponse(BaseModel):
    id: int
    competency_unit_id: int
    outcome_code: str
    outcome_text: str
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbetPerformanceCriterionCreate(BaseModel):
    unit_outcome_id: int
    criterion_code: str = Field(..., min_length=1, max_length=64)
    criterion_text: str
    condition: Optional[str] = None
    standard: Optional[str] = None
    position: int = 0


class CbetPerformanceCriterionResponse(BaseModel):
    id: int
    unit_outcome_id: int
    criterion_code: str
    criterion_text: str
    condition: Optional[str]
    standard: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbetKnowledgeRequirementCreate(BaseModel):
    unit_outcome_id: int
    knowledge_code: str = Field(..., min_length=1, max_length=64)
    knowledge_text: str
    position: int = 0


class CbetKnowledgeRequirementResponse(BaseModel):
    id: int
    unit_outcome_id: int
    knowledge_code: str
    knowledge_text: str
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbetPracticalSkillCreate(BaseModel):
    unit_outcome_id: int
    skill_code: str = Field(..., min_length=1, max_length=64)
    skill_name: str = Field(..., min_length=1, max_length=200)
    skill_description: Optional[str] = None
    position: int = 0


class CbetPracticalSkillResponse(BaseModel):
    id: int
    unit_outcome_id: int
    skill_code: str
    skill_name: str
    skill_description: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbetTrainingActivityCreate(BaseModel):
    competency_unit_id: int
    activity_code: str = Field(..., min_length=1, max_length=64)
    activity_name: str = Field(..., min_length=1, max_length=200)
    activity_description: Optional[str] = None
    duration_hours: Optional[int] = None
    is_workplace_learning: bool = False
    position: int = 0


class CbetTrainingActivityResponse(BaseModel):
    id: int
    competency_unit_id: int
    activity_code: str
    activity_name: str
    activity_description: Optional[str]
    duration_hours: Optional[int]
    is_workplace_learning: bool
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbetAssessmentEvidenceCreate(BaseModel):
    competency_unit_id: int
    evidence_code: str = Field(..., min_length=1, max_length=64)
    evidence_name: str = Field(..., min_length=1, max_length=200)
    evidence_description: Optional[str] = None
    evidence_type: str = Field(..., min_length=1, max_length=32)
    position: int = 0


class CbetAssessmentEvidenceResponse(BaseModel):
    id: int
    competency_unit_id: int
    evidence_code: str
    evidence_name: str
    evidence_description: Optional[str]
    evidence_type: str
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbetWorkplaceLearningCreate(BaseModel):
    competency_unit_id: int
    workplace_component: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    duration_hours: Optional[int] = None
    supervisor_requirements: Optional[str] = None
    position: int = 0


class CbetWorkplaceLearningResponse(BaseModel):
    id: int
    competency_unit_id: int
    workplace_component: str
    description: Optional[str]
    duration_hours: Optional[int]
    supervisor_requirements: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


# ---------- Register CRUD routes ----------

_cbet_crud_routes(
    router, AiCbetQualification, CbetQualificationCreate, CbetQualificationResponse,
    "/qualifications", "cbet_qualification",
)
_cbet_crud_routes(
    router, AiCbetProgramme, CbetProgrammeCreate, CbetProgrammeResponse,
    "/programmes", "cbet_programme",
)
_cbet_crud_routes(
    router, AiCbetCompetencyUnit, CbetCompetencyUnitCreate, CbetCompetencyUnitResponse,
    "/competency-units", "cbet_competency_unit",
)
_cbet_crud_routes(
    router, AiCbetCompetencyUnitOutcome, CbetCompetencyUnitOutcomeCreate, CbetCompetencyUnitOutcomeResponse,
    "/competency-unit-outcomes", "cbet_competency_unit_outcome",
)
_cbet_crud_routes(
    router, AiCbetPerformanceCriterion, CbetPerformanceCriterionCreate, CbetPerformanceCriterionResponse,
    "/performance-criteria", "cbet_performance_criterion",
)
_cbet_crud_routes(
    router, AiCbetKnowledgeRequirement, CbetKnowledgeRequirementCreate, CbetKnowledgeRequirementResponse,
    "/knowledge-requirements", "cbet_knowledge_requirement",
)
_cbet_crud_routes(
    router, AiCbetPracticalSkill, CbetPracticalSkillCreate, CbetPracticalSkillResponse,
    "/practical-skills", "cbet_practical_skill",
)
_cbet_crud_routes(
    router, AiCbetTrainingActivity, CbetTrainingActivityCreate, CbetTrainingActivityResponse,
    "/training-activities", "cbet_training_activity",
)
_cbet_crud_routes(
    router, AiCbetAssessmentEvidence, CbetAssessmentEvidenceCreate, CbetAssessmentEvidenceResponse,
    "/assessment-evidence", "cbet_assessment_evidence",
)
_cbet_crud_routes(
    router, AiCbetWorkplaceLearning, CbetWorkplaceLearningCreate, CbetWorkplaceLearningResponse,
    "/workplace-learning", "cbet_workplace_learning",
)
