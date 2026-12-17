"""CBE Framework API — Kenyan Competency-Based Education.

Supports Pre-Primary (PP1, PP2), Lower Primary (G1-3), Upper Primary (G4-6),
Junior School (G7-9), Senior School (G10-12) with STEM / Social Sciences /
Arts & Sports Science pathways.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    AiCbeEducationLevel,
    AiCbeSeniorSchoolPathway,
    AiCbeLearningArea,
    AiCbeStrand,
    AiCbeSubStrand,
    AiCbeLearningOutcome,
    AiCbeCompetency,
    AiCbeValue,
    AiCbePci,
    AiCbeLearningExperience,
    AiCbeAssessmentApproach,
    AiCbeRubric,
)
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/api/v1/curriculum/cbe", tags=["curriculum-cbe"])


# ---------- Generic CRUD helper ----------

def _cbe_crud_routes(
    router: APIRouter,
    model,
    create_schema,
    response_schema,
    path_prefix: str,
    target_type: str,
    unique_fields: tuple = (),
):
    """Register standard CRUD routes for a CBE model."""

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

class CbeEducationLevelCreate(BaseModel):
    framework_version_id: int
    level_code: str = Field(..., min_length=1, max_length=32)
    level_name: str = Field(..., min_length=1, max_length=120)
    level_category: str = Field(..., min_length=1, max_length=32)
    age_range: Optional[str] = Field(None, max_length=32)
    instructional_approach: Optional[str] = None
    position: int = 0


class CbeEducationLevelResponse(BaseModel):
    id: int
    framework_version_id: int
    level_code: str
    level_name: str
    level_category: str
    age_range: Optional[str]
    instructional_approach: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbeSeniorSchoolPathwayCreate(BaseModel):
    framework_version_id: int
    pathway_code: str = Field(..., min_length=1, max_length=32)
    pathway_name: str = Field(..., min_length=1, max_length=120)
    description: Optional[str] = None
    position: int = 0


class CbeSeniorSchoolPathwayResponse(BaseModel):
    id: int
    framework_version_id: int
    pathway_code: str
    pathway_name: str
    description: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbeLearningAreaCreate(BaseModel):
    framework_version_id: int
    education_level_id: int
    senior_school_pathway_id: Optional[int] = None
    area_code: str = Field(..., min_length=1, max_length=32)
    area_name: str = Field(..., min_length=1, max_length=160)
    description: Optional[str] = None
    is_compulsory: bool = True
    lessons_per_week: int = 0
    position: int = 0


class CbeLearningAreaResponse(BaseModel):
    id: int
    framework_version_id: int
    education_level_id: int
    senior_school_pathway_id: Optional[int]
    area_code: str
    area_name: str
    description: Optional[str]
    is_compulsory: bool
    lessons_per_week: int
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbeStrandCreate(BaseModel):
    learning_area_id: int
    strand_code: str = Field(..., min_length=1, max_length=32)
    strand_name: str = Field(..., min_length=1, max_length=160)
    description: Optional[str] = None
    position: int = 0


class CbeStrandResponse(BaseModel):
    id: int
    learning_area_id: int
    strand_code: str
    strand_name: str
    description: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbeSubStrandCreate(BaseModel):
    strand_id: int
    sub_strand_code: str = Field(..., min_length=1, max_length=32)
    sub_strand_name: str = Field(..., min_length=1, max_length=160)
    description: Optional[str] = None
    position: int = 0


class CbeSubStrandResponse(BaseModel):
    id: int
    strand_id: int
    sub_strand_code: str
    sub_strand_name: str
    description: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbeLearningOutcomeCreate(BaseModel):
    sub_strand_id: int
    outcome_code: str = Field(..., min_length=1, max_length=64)
    outcome_text: str
    outcome_type: str = Field(..., min_length=1, max_length=32)
    position: int = 0


class CbeLearningOutcomeResponse(BaseModel):
    id: int
    sub_strand_id: int
    outcome_code: str
    outcome_text: str
    outcome_type: str
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbeCompetencyCreate(BaseModel):
    learning_outcome_id: int
    competency_code: str = Field(..., min_length=1, max_length=64)
    competency_name: str = Field(..., min_length=1, max_length=200)
    competency_level: str = Field(..., min_length=1, max_length=32)
    description: Optional[str] = None
    position: int = 0


class CbeCompetencyResponse(BaseModel):
    id: int
    learning_outcome_id: int
    competency_code: str
    competency_name: str
    competency_level: str
    description: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbeValueCreate(BaseModel):
    framework_version_id: int
    value_code: str = Field(..., min_length=1, max_length=32)
    value_name: str = Field(..., min_length=1, max_length=120)
    description: Optional[str] = None
    position: int = 0


class CbeValueResponse(BaseModel):
    id: int
    framework_version_id: int
    value_code: str
    value_name: str
    description: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbePciCreate(BaseModel):
    framework_version_id: int
    pci_code: str = Field(..., min_length=1, max_length=32)
    pci_name: str = Field(..., min_length=1, max_length=160)
    description: Optional[str] = None
    position: int = 0


class CbePciResponse(BaseModel):
    id: int
    framework_version_id: int
    pci_code: str
    pci_name: str
    description: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbeLearningExperienceCreate(BaseModel):
    learning_outcome_id: int
    experience_code: str = Field(..., min_length=1, max_length=64)
    experience_description: str
    instructional_method: Optional[str] = Field(None, max_length=64)
    suggested_resources: Optional[str] = None
    position: int = 0


class CbeLearningExperienceResponse(BaseModel):
    id: int
    learning_outcome_id: int
    experience_code: str
    experience_description: str
    instructional_method: Optional[str]
    suggested_resources: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbeAssessmentApproachCreate(BaseModel):
    learning_outcome_id: int
    approach_code: str = Field(..., min_length=1, max_length=64)
    approach_name: str = Field(..., min_length=1, max_length=160)
    approach_description: Optional[str] = None
    assessment_type: str = Field(..., min_length=1, max_length=32)
    position: int = 0


class CbeAssessmentApproachResponse(BaseModel):
    id: int
    learning_outcome_id: int
    approach_code: str
    approach_name: str
    approach_description: Optional[str]
    assessment_type: str
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class CbeRubricCreate(BaseModel):
    assessment_approach_id: int
    rubric_code: str = Field(..., min_length=1, max_length=64)
    rubric_name: str = Field(..., min_length=1, max_length=200)
    criteria: dict
    performance_levels: dict


class CbeRubricResponse(BaseModel):
    id: int
    assessment_approach_id: int
    rubric_code: str
    rubric_name: str
    criteria: dict
    performance_levels: dict
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


# ---------- Register CRUD routes ----------

_cbe_crud_routes(
    router, AiCbeEducationLevel, CbeEducationLevelCreate, CbeEducationLevelResponse,
    "/education-levels", "cbe_education_level",
)
_cbe_crud_routes(
    router, AiCbeSeniorSchoolPathway, CbeSeniorSchoolPathwayCreate, CbeSeniorSchoolPathwayResponse,
    "/senior-school-pathways", "cbe_senior_school_pathway",
)
_cbe_crud_routes(
    router, AiCbeLearningArea, CbeLearningAreaCreate, CbeLearningAreaResponse,
    "/learning-areas", "cbe_learning_area",
)
_cbe_crud_routes(
    router, AiCbeStrand, CbeStrandCreate, CbeStrandResponse,
    "/strands", "cbe_strand",
)
_cbe_crud_routes(
    router, AiCbeSubStrand, CbeSubStrandCreate, CbeSubStrandResponse,
    "/sub-strands", "cbe_sub_strand",
)
_cbe_crud_routes(
    router, AiCbeLearningOutcome, CbeLearningOutcomeCreate, CbeLearningOutcomeResponse,
    "/learning-outcomes", "cbe_learning_outcome",
)
_cbe_crud_routes(
    router, AiCbeCompetency, CbeCompetencyCreate, CbeCompetencyResponse,
    "/competencies", "cbe_competency",
)
_cbe_crud_routes(
    router, AiCbeValue, CbeValueCreate, CbeValueResponse,
    "/values", "cbe_value",
)
_cbe_crud_routes(
    router, AiCbePci, CbePciCreate, CbePciResponse,
    "/pcis", "cbe_pci",
)
_cbe_crud_routes(
    router, AiCbeLearningExperience, CbeLearningExperienceCreate, CbeLearningExperienceResponse,
    "/learning-experiences", "cbe_learning_experience",
)
_cbe_crud_routes(
    router, AiCbeAssessmentApproach, CbeAssessmentApproachCreate, CbeAssessmentApproachResponse,
    "/assessment-approaches", "cbe_assessment_approach",
)
_cbe_crud_routes(
    router, AiCbeRubric, CbeRubricCreate, CbeRubricResponse,
    "/rubrics", "cbe_rubric",
)
