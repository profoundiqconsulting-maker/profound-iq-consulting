"""Institutional Management API — AI Tutor Module 13."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiInstitutionalSetting
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/institution", tags=["ai-tutor-institution"])


class InstitutionSettingsCreate(BaseModel):
    institution_name: str = Field(..., min_length=1, max_length=200)
    domain: Optional[str] = Field(None, max_length=200)
    branding_config: Optional[dict] = None
    ai_features_enabled: dict = Field(default={})
    subscription_tier: str = Field(default="basic", max_length=32)


class InstitutionSettingsResponse(BaseModel):
    id: int
    institution_name: str
    domain: Optional[str]
    branding_config: Optional[dict]
    ai_features_enabled: dict
    subscription_tier: str
    created_by_open_id: str
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


@router.get("/settings", response_model=InstitutionSettingsResponse)
async def get_institution_settings(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    settings = (
        db.query(AiInstitutionalSetting)
        .filter(AiInstitutionalSetting.created_by_open_id == user_open_id)
        .first()
    )
    if not settings:
        raise HTTPException(status_code=404, detail="Institution settings not found")
    return settings


@router.put("/settings", response_model=InstitutionSettingsResponse)
async def update_institution_settings(
    payload: InstitutionSettingsCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    settings = (
        db.query(AiInstitutionalSetting)
        .filter(AiInstitutionalSetting.created_by_open_id == user_open_id)
        .first()
    )
    if not settings:
        settings = AiInstitutionalSetting(
            institution_name=payload.institution_name,
            domain=payload.domain,
            branding_config=payload.branding_config,
            ai_features_enabled=payload.ai_features_enabled,
            subscription_tier=payload.subscription_tier,
            created_by_open_id=user_open_id,
        )
        db.add(settings)
    else:
        settings.institution_name = payload.institution_name
        settings.domain = payload.domain
        settings.branding_config = payload.branding_config
        settings.ai_features_enabled = payload.ai_features_enabled
        settings.subscription_tier = payload.subscription_tier
    db.commit()
    db.refresh(settings)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="update",
        target_type="institution_settings",
        target_id=str(settings.id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return settings


@router.get("/features", status_code=status.HTTP_200_OK)
async def get_ai_features(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    settings = (
        db.query(AiInstitutionalSetting)
        .filter(AiInstitutionalSetting.created_by_open_id == user_open_id)
        .first()
    )
    features = settings.ai_features_enabled if settings else {}
    return {"features": features, "subscription_tier": settings.subscription_tier if settings else "basic"}


# ===== Prompt 10: Institutional Management Extension =====

from typing import Any

from app.models import (
    AiCampus,
    AiDepartment,
    AiFaculty,
    AiInstitution,
    AiInstitutionUser,
    AiProgramme,
    AiSchool,
    AiSubject,
)
from app.services.ai_teacher_workspace import (
    AiTeacherWorkspaceService,
    get_ai_teacher_workspace_service,
)


class InstitutionCreateRequest(BaseModel):
    institution_code: str = Field(..., min_length=1, max_length=32)
    institution_name: str = Field(..., min_length=1, max_length=200)
    institution_type: str = Field(..., min_length=1, max_length=32)
    country: Optional[str] = Field(None, max_length=64)
    county: Optional[str] = Field(None, max_length=64)
    domain: Optional[str] = Field(None, max_length=200)
    accreditation_body: Optional[str] = Field(None, max_length=120)
    accreditation_number: Optional[str] = Field(None, max_length=100)
    contact_email: Optional[str] = Field(None, max_length=320)
    contact_phone: Optional[str] = Field(None, max_length=32)
    address: Optional[str] = None
    website_url: Optional[str] = Field(None, max_length=512)
    subscription_tier: str = Field(default="basic", max_length=32)


class CampusCreateRequest(BaseModel):
    institution_id: int
    campus_code: str = Field(..., min_length=1, max_length=32)
    campus_name: str = Field(..., min_length=1, max_length=200)
    address: Optional[str] = None
    contact_email: Optional[str] = Field(None, max_length=320)
    contact_phone: Optional[str] = Field(None, max_length=32)


class DepartmentCreateRequest(BaseModel):
    institution_id: int
    department_code: str = Field(..., min_length=1, max_length=32)
    department_name: str = Field(..., min_length=1, max_length=200)
    campus_id: Optional[int] = None
    head_of_department_open_id: Optional[str] = Field(None, max_length=64)
    description: Optional[str] = None


class FacultyCreateRequest(BaseModel):
    institution_id: int
    faculty_code: str = Field(..., min_length=1, max_length=32)
    faculty_name: str = Field(..., min_length=1, max_length=200)
    dean_open_id: Optional[str] = Field(None, max_length=64)
    description: Optional[str] = None


class SchoolCreateRequest(BaseModel):
    institution_id: int
    school_code: str = Field(..., min_length=1, max_length=32)
    school_name: str = Field(..., min_length=1, max_length=200)
    campus_id: Optional[int] = None
    principal_open_id: Optional[str] = Field(None, max_length=64)
    description: Optional[str] = None


class ProgrammeCreateRequest(BaseModel):
    institution_id: int
    programme_code: str = Field(..., min_length=1, max_length=32)
    programme_name: str = Field(..., min_length=1, max_length=200)
    faculty_id: Optional[int] = None
    department_id: Optional[int] = None
    qualification_level: Optional[str] = Field(None, max_length=32)
    duration_months: Optional[int] = Field(None, ge=1)
    total_credits: int = Field(default=0, ge=0)
    entry_requirements: Optional[dict] = None
    description: Optional[str] = None


@router.post("/institutions", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_institution(
    payload: InstitutionCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a new institution (platform admin only)."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.create_institution(
        institution_code=payload.institution_code,
        institution_name=payload.institution_name,
        institution_type=payload.institution_type,
        country=payload.country or "Kenya",
        county=payload.county,
        domain=payload.domain,
        accreditation_body=payload.accreditation_body,
        accreditation_number=payload.accreditation_number,
        contact_email=payload.contact_email,
        contact_phone=payload.contact_phone,
        address=payload.address,
        website_url=payload.website_url,
        subscription_tier=payload.subscription_tier,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_institution",
        target_type="institution",
        target_id=str(result.get("institution_id", "")),
        metadata={"institution_name": payload.institution_name},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/institutions", response_model=List[Dict[str, Any]])
async def list_institutions(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List institutions accessible to the current user."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.list_institutions()


@router.get("/institutions/{institution_id}", response_model=Dict[str, Any])
async def get_institution(
    institution_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get institution details."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.get_institution(institution_id=institution_id)
    if not result:
        raise HTTPException(status_code=404, detail="Institution not found")
    return result


@router.post("/campuses", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_campus(
    payload: CampusCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a campus."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.create_campus(
        institution_id=payload.institution_id,
        campus_code=payload.campus_code,
        campus_name=payload.campus_name,
        address=payload.address,
        contact_email=payload.contact_email,
        contact_phone=payload.contact_phone,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_campus",
        target_type="campus",
        target_id=str(result.get("campus_id", "")),
        metadata={"institution_id": payload.institution_id, "campus_name": payload.campus_name},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/campuses", response_model=List[Dict[str, Any]])
async def list_campuses(
    request: Request,
    institution_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List campuses for an institution."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.list_campuses(institution_id=institution_id)


@router.post("/departments", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_department(
    payload: DepartmentCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a department."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    result = await service.create_department(
        institution_id=payload.institution_id,
        department_code=payload.department_code,
        department_name=payload.department_name,
        campus_id=payload.campus_id,
        head_of_department_open_id=payload.head_of_department_open_id,
        description=payload.description,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_department",
        target_type="department",
        target_id=str(result.get("department_id", "")),
        metadata={"institution_id": payload.institution_id, "department_name": payload.department_name},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return result


@router.get("/departments", response_model=List[Dict[str, Any]])
async def list_departments(
    request: Request,
    institution_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List departments for an institution."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    return await service.list_departments(institution_id=institution_id)


@router.post("/faculties", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_faculty(
    payload: FacultyCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a faculty."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    faculty = AiFaculty(
        institution_id=payload.institution_id,
        faculty_code=payload.faculty_code,
        faculty_name=payload.faculty_name,
        dean_open_id=payload.dean_open_id,
        description=payload.description,
        created_by_open_id=user_open_id,
    )
    db.add(faculty)
    db.commit()
    db.refresh(faculty)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_faculty",
        target_type="faculty",
        target_id=str(faculty.id),
        metadata={"institution_id": payload.institution_id, "faculty_name": payload.faculty_name},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return {
        "faculty_id": faculty.id,
        "institution_id": faculty.institution_id,
        "faculty_code": faculty.faculty_code,
        "faculty_name": faculty.faculty_name,
        "dean_open_id": faculty.dean_open_id,
        "description": faculty.description,
        "is_active": faculty.is_active,
    }


@router.get("/faculties", response_model=List[Dict[str, Any]])
async def list_faculties(
    request: Request,
    institution_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List faculties for an institution."""
    await check_rate_limit(request, db, user_open_id)

    faculties = (
        db.query(AiFaculty)
        .filter(AiFaculty.institution_id == institution_id)
        .all()
    )
    return [
        {
            "faculty_id": f.id,
            "institution_id": f.institution_id,
            "faculty_code": f.faculty_code,
            "faculty_name": f.faculty_name,
            "dean_open_id": f.dean_open_id,
            "description": f.description,
            "is_active": f.is_active,
        }
        for f in faculties
    ]


@router.post("/schools", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_school(
    payload: SchoolCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a school."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    school = AiSchool(
        institution_id=payload.institution_id,
        campus_id=payload.campus_id,
        school_code=payload.school_code,
        school_name=payload.school_name,
        principal_open_id=payload.principal_open_id,
        description=payload.description,
        created_by_open_id=user_open_id,
    )
    db.add(school)
    db.commit()
    db.refresh(school)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_school",
        target_type="school",
        target_id=str(school.id),
        metadata={"institution_id": payload.institution_id, "school_name": payload.school_name},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return {
        "school_id": school.id,
        "institution_id": school.institution_id,
        "campus_id": school.campus_id,
        "school_code": school.school_code,
        "school_name": school.school_name,
        "principal_open_id": school.principal_open_id,
        "description": school.description,
        "is_active": school.is_active,
    }


@router.get("/schools", response_model=List[Dict[str, Any]])
async def list_schools(
    request: Request,
    institution_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List schools for an institution."""
    await check_rate_limit(request, db, user_open_id)

    schools = (
        db.query(AiSchool)
        .filter(AiSchool.institution_id == institution_id)
        .all()
    )
    return [
        {
            "school_id": s.id,
            "institution_id": s.institution_id,
            "campus_id": s.campus_id,
            "school_code": s.school_code,
            "school_name": s.school_name,
            "principal_open_id": s.principal_open_id,
            "description": s.description,
            "is_active": s.is_active,
        }
        for s in schools
    ]


@router.post("/programmes", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_programme(
    payload: ProgrammeCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a programme."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_teacher_workspace_service(db, user_open_id)
    programme = AiProgramme(
        institution_id=payload.institution_id,
        faculty_id=payload.faculty_id,
        department_id=payload.department_id,
        programme_code=payload.programme_code,
        programme_name=payload.programme_name,
        qualification_level=payload.qualification_level,
        duration_months=payload.duration_months,
        total_credits=payload.total_credits,
        entry_requirements=payload.entry_requirements or {},
        description=payload.description,
        created_by_open_id=user_open_id,
    )
    db.add(programme)
    db.commit()
    db.refresh(programme)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create_programme",
        target_type="programme",
        target_id=str(programme.id),
        metadata={"institution_id": payload.institution_id, "programme_name": payload.programme_name},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return {
        "programme_id": programme.id,
        "institution_id": programme.institution_id,
        "faculty_id": programme.faculty_id,
        "department_id": programme.department_id,
        "programme_code": programme.programme_code,
        "programme_name": programme.programme_name,
        "qualification_level": programme.qualification_level,
        "duration_months": programme.duration_months,
        "total_credits": programme.total_credits,
        "entry_requirements": programme.entry_requirements,
        "description": programme.description,
        "is_active": programme.is_active,
    }


@router.get("/programmes", response_model=List[Dict[str, Any]])
async def list_programmes(
    request: Request,
    institution_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List programmes for an institution."""
    await check_rate_limit(request, db, user_open_id)

    programmes = (
        db.query(AiProgramme)
        .filter(AiProgramme.institution_id == institution_id)
        .all()
    )
    return [
        {
            "programme_id": p.id,
            "institution_id": p.institution_id,
            "faculty_id": p.faculty_id,
            "department_id": p.department_id,
            "programme_code": p.programme_code,
            "programme_name": p.programme_name,
            "qualification_level": p.qualification_level,
            "duration_months": p.duration_months,
            "total_credits": p.total_credits,
            "entry_requirements": p.entry_requirements,
            "description": p.description,
            "is_active": p.is_active,
        }
        for p in programmes
    ]

