"""University / Higher Education Framework API.

Supports Institution, Faculty/School, Programme, Qualification Level,
Course Unit, Credit and Workload, Course Outcomes, Topics, Teaching
Activities, Assessment Methods, Programme Outcomes, and Graduation
Progression Requirements.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    AiUniversityInstitution,
    AiUniversityFaculty,
    AiUniversityQualificationLevel,
    AiUniversityProgramme,
    AiUniversityCourseUnit,
    AiUniversityCourseOutcome,
    AiUniversityTopic,
    AiUniversityTeachingActivity,
    AiUniversityAssessmentMethod,
    AiUniversityProgrammeOutcome,
    AiUniversityGraduationRequirement,
)
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/api/v1/curriculum/university", tags=["curriculum-university"])


# ---------- Generic CRUD helper ----------

def _uni_crud_routes(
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

class UniversityInstitutionCreate(BaseModel):
    country_id: int
    institution_code: str = Field(..., min_length=1, max_length=32)
    institution_name: str = Field(..., min_length=1, max_length=200)
    institution_type: str = Field(..., min_length=1, max_length=32)
    accreditation_body: Optional[str] = Field(None, max_length=120)


class UniversityInstitutionResponse(BaseModel):
    id: int
    country_id: int
    institution_code: str
    institution_name: str
    institution_type: str
    accreditation_body: Optional[str]
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class UniversityFacultyCreate(BaseModel):
    institution_id: int
    faculty_code: str = Field(..., min_length=1, max_length=32)
    faculty_name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None


class UniversityFacultyResponse(BaseModel):
    id: int
    institution_id: int
    faculty_code: str
    faculty_name: str
    description: Optional[str]
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class UniversityQualificationLevelCreate(BaseModel):
    framework_version_id: int
    level_code: str = Field(..., min_length=1, max_length=32)
    level_name: str = Field(..., min_length=1, max_length=120)
    minimum_credits: int = 0
    description: Optional[str] = None
    position: int = 0


class UniversityQualificationLevelResponse(BaseModel):
    id: int
    framework_version_id: int
    level_code: str
    level_name: str
    minimum_credits: int
    description: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class UniversityProgrammeCreate(BaseModel):
    institution_id: int
    faculty_id: int
    qualification_level_id: int
    programme_code: str = Field(..., min_length=1, max_length=64)
    programme_name: str = Field(..., min_length=1, max_length=200)
    qualification_awarded: Optional[str] = Field(None, max_length=200)
    total_credits: int = 0
    duration_years: int = 0
    description: Optional[str] = None
    entry_requirements: Optional[str] = None


class UniversityProgrammeResponse(BaseModel):
    id: int
    institution_id: int
    faculty_id: int
    qualification_level_id: int
    programme_code: str
    programme_name: str
    qualification_awarded: Optional[str]
    total_credits: int
    duration_years: int
    description: Optional[str]
    entry_requirements: Optional[str]
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class UniversityCourseUnitCreate(BaseModel):
    programme_id: int
    course_code: str = Field(..., min_length=1, max_length=32)
    course_name: str = Field(..., min_length=1, max_length=200)
    course_title: Optional[str] = Field(None, max_length=200)
    credit_value: int = 0
    workload_hours: int = 0
    year_level: int = 1
    semester: int = 1
    is_core: bool = True
    description: Optional[str] = None
    position: int = 0


class UniversityCourseUnitResponse(BaseModel):
    id: int
    programme_id: int
    course_code: str
    course_name: str
    course_title: Optional[str]
    credit_value: int
    workload_hours: int
    year_level: int
    semester: int
    is_core: bool
    description: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class UniversityCourseOutcomeCreate(BaseModel):
    course_unit_id: int
    outcome_code: str = Field(..., min_length=1, max_length=64)
    outcome_text: str
    bloom_level: Optional[str] = Field(None, max_length=32)
    position: int = 0


class UniversityCourseOutcomeResponse(BaseModel):
    id: int
    course_unit_id: int
    outcome_code: str
    outcome_text: str
    bloom_level: Optional[str]
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class UniversityTopicCreate(BaseModel):
    course_unit_id: int
    topic_code: str = Field(..., min_length=1, max_length=64)
    topic_name: str = Field(..., min_length=1, max_length=200)
    topic_description: Optional[str] = None
    estimated_hours: int = 0
    position: int = 0


class UniversityTopicResponse(BaseModel):
    id: int
    course_unit_id: int
    topic_code: str
    topic_name: str
    topic_description: Optional[str]
    estimated_hours: int
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class UniversityTeachingActivityCreate(BaseModel):
    topic_id: int
    activity_code: str = Field(..., min_length=1, max_length=64)
    activity_name: str = Field(..., min_length=1, max_length=200)
    activity_type: Optional[str] = Field(None, max_length=32)
    description: Optional[str] = None
    duration_hours: int = 0
    position: int = 0


class UniversityTeachingActivityResponse(BaseModel):
    id: int
    topic_id: int
    activity_code: str
    activity_name: str
    activity_type: Optional[str]
    description: Optional[str]
    duration_hours: int
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class UniversityAssessmentMethodCreate(BaseModel):
    course_unit_id: int
    method_code: str = Field(..., min_length=1, max_length=64)
    method_name: str = Field(..., min_length=1, max_length=160)
    method_description: Optional[str] = None
    assessment_type: Optional[str] = Field(None, max_length=32)
    weight_percentage: int = 0
    position: int = 0


class UniversityAssessmentMethodResponse(BaseModel):
    id: int
    course_unit_id: int
    method_code: str
    method_name: str
    method_description: Optional[str]
    assessment_type: Optional[str]
    weight_percentage: int
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class UniversityProgrammeOutcomeCreate(BaseModel):
    programme_id: int
    outcome_code: str = Field(..., min_length=1, max_length=64)
    outcome_text: str
    position: int = 0


class UniversityProgrammeOutcomeResponse(BaseModel):
    id: int
    programme_id: int
    outcome_code: str
    outcome_text: str
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class UniversityGraduationRequirementCreate(BaseModel):
    programme_id: int
    requirement_code: str = Field(..., min_length=1, max_length=64)
    requirement_name: str = Field(..., min_length=1, max_length=200)
    requirement_description: Optional[str] = None
    is_mandatory: bool = True
    position: int = 0


class UniversityGraduationRequirementResponse(BaseModel):
    id: int
    programme_id: int
    requirement_code: str
    requirement_name: str
    requirement_description: Optional[str]
    is_mandatory: bool
    position: int
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


# ---------- Register CRUD routes ----------

_uni_crud_routes(
    router, AiUniversityInstitution, UniversityInstitutionCreate, UniversityInstitutionResponse,
    "/institutions", "university_institution",
)
_uni_crud_routes(
    router, AiUniversityFaculty, UniversityFacultyCreate, UniversityFacultyResponse,
    "/faculties", "university_faculty",
)
_uni_crud_routes(
    router, AiUniversityQualificationLevel, UniversityQualificationLevelCreate, UniversityQualificationLevelResponse,
    "/qualification-levels", "university_qualification_level",
)
_uni_crud_routes(
    router, AiUniversityProgramme, UniversityProgrammeCreate, UniversityProgrammeResponse,
    "/programmes", "university_programme",
)
_uni_crud_routes(
    router, AiUniversityCourseUnit, UniversityCourseUnitCreate, UniversityCourseUnitResponse,
    "/course-units", "university_course_unit",
)
_uni_crud_routes(
    router, AiUniversityCourseOutcome, UniversityCourseOutcomeCreate, UniversityCourseOutcomeResponse,
    "/course-outcomes", "university_course_outcome",
)
_uni_crud_routes(
    router, AiUniversityTopic, UniversityTopicCreate, UniversityTopicResponse,
    "/topics", "university_topic",
)
_uni_crud_routes(
    router, AiUniversityTeachingActivity, UniversityTeachingActivityCreate, UniversityTeachingActivityResponse,
    "/teaching-activities", "university_teaching_activity",
)
_uni_crud_routes(
    router, AiUniversityAssessmentMethod, UniversityAssessmentMethodCreate, UniversityAssessmentMethodResponse,
    "/assessment-methods", "university_assessment_method",
)
_uni_crud_routes(
    router, AiUniversityProgrammeOutcome, UniversityProgrammeOutcomeCreate, UniversityProgrammeOutcomeResponse,
    "/programme-outcomes", "university_programme_outcome",
)
_uni_crud_routes(
    router, AiUniversityGraduationRequirement, UniversityGraduationRequirementCreate, UniversityGraduationRequirementResponse,
    "/graduation-requirements", "university_graduation_requirement",
)
