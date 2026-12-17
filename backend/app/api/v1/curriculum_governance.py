"""Curriculum Framework Governance API.

Manages countries, frameworks, versions, sources, and approval workflow.
All endpoints are additive — existing LMS data is NOT modified.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    AiCurriculumCountry,
    AiCurriculumFramework,
    AiCurriculumFrameworkVersion,
    AiCurriculumSource,
    AiCurriculumApprovalLog,
    AiContentSourceClassification,
    AiCbeEducationLevel,
    AiCbeLearningArea,
)
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/api/v1/curriculum", tags=["curriculum-governance"])


# ---------- Pydantic Schemas ----------

class CountryCreate(BaseModel):
    code: str = Field(..., min_length=2, max_length=4)
    name: str = Field(..., min_length=1, max_length=120)
    is_active: bool = True


class CountryResponse(BaseModel):
    id: int
    code: str
    name: str
    is_active: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class FrameworkCreate(BaseModel):
    country_id: int
    framework_type: str = Field(..., min_length=1, max_length=32)
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    is_active: bool = True


class FrameworkResponse(BaseModel):
    id: int
    country_id: int
    framework_type: str
    name: str
    description: Optional[str]
    is_active: bool
    created_by_open_id: str
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class FrameworkVersionCreate(BaseModel):
    framework_id: int
    version: str = Field(..., min_length=1, max_length=32)
    effective_date: str
    expiry_date: Optional[str] = None
    approval_status: str = Field(default="draft", max_length=32)
    source_id: Optional[int] = None
    changelog: Optional[str] = None


class FrameworkVersionResponse(BaseModel):
    id: int
    framework_id: int
    version: str
    effective_date: str
    expiry_date: Optional[str]
    approval_status: str
    approved_by_open_id: Optional[str]
    approved_at: Optional[str]
    source_id: Optional[int]
    changelog: Optional[str]
    created_by_open_id: str
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class SourceCreate(BaseModel):
    country_id: int
    source_type: str = Field(..., min_length=1, max_length=32)
    name: str = Field(..., min_length=1, max_length=200)
    official_document_url: Optional[str] = Field(None, max_length=512)
    is_official: bool = False


class SourceResponse(BaseModel):
    id: int
    country_id: int
    source_type: str
    name: str
    official_document_url: Optional[str]
    is_official: bool
    created_by_open_id: str
    created_at: str

    class Config:
        from_attributes = True


class ContentClassificationCreate(BaseModel):
    content_type: str = Field(..., min_length=1, max_length=32)
    content_id: int
    source_classification: str = Field(..., min_length=1, max_length=32)
    framework_id: Optional[int] = None
    framework_version_id: Optional[int] = None


class ContentClassificationResponse(BaseModel):
    id: int
    content_type: str
    content_id: int
    source_classification: str
    framework_id: Optional[int]
    framework_version_id: Optional[int]
    created_at: str

    class Config:
        from_attributes = True


# ---------- Countries ----------

@router.post("/countries", response_model=CountryResponse, status_code=status.HTTP_201_CREATED)
async def create_country(
    payload: CountryCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    country = AiCurriculumCountry(
        code=payload.code.upper(),
        name=payload.name,
        is_active=payload.is_active,
    )
    db.add(country)
    db.commit()
    db.refresh(country)
    write_audit_log(
        db, actor_open_id=user_open_id, action="add",
        target_type="country", target_id=str(country.id),
        metadata={"code": payload.code, "name": payload.name},
        ip_address=get_client_ip(request), user_agent=request.headers.get("user-agent"),
    )
    return country


@router.get("/countries", response_model=List[CountryResponse])
async def list_countries(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    return db.query(AiCurriculumCountry).order_by(AiCurriculumCountry.name.asc()).all()


# ---------- Frameworks ----------

@router.post("/frameworks", response_model=FrameworkResponse, status_code=status.HTTP_201_CREATED)
async def create_framework(
    payload: FrameworkCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    framework = AiCurriculumFramework(
        country_id=payload.country_id,
        framework_type=payload.framework_type,
        name=payload.name,
        description=payload.description,
        is_active=payload.is_active,
        created_by_open_id=user_open_id,
    )
    db.add(framework)
    db.commit()
    db.refresh(framework)
    write_audit_log(
        db, actor_open_id=user_open_id, action="add",
        target_type="framework", target_id=str(framework.id),
        metadata={"type": payload.framework_type, "name": payload.name},
        ip_address=get_client_ip(request), user_agent=request.headers.get("user-agent"),
    )
    return framework


@router.get("/frameworks", response_model=List[FrameworkResponse])
async def list_frameworks(
    request: Request,
    framework_type: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    query = db.query(AiCurriculumFramework)
    if framework_type:
        query = query.filter(AiCurriculumFramework.framework_type == framework_type)
    return query.order_by(AiCurriculumFramework.name.asc()).all()


# ---------- Framework Versions ----------

@router.post("/frameworks/{framework_id}/versions", response_model=FrameworkVersionResponse, status_code=status.HTTP_201_CREATED)
async def create_framework_version(
    framework_id: int,
    payload: FrameworkVersionCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    framework = db.query(AiCurriculumFramework).filter(AiCurriculumFramework.id == framework_id).first()
    if not framework:
        raise HTTPException(status_code=404, detail="Framework not found")
    version = AiCurriculumFrameworkVersion(
        framework_id=framework_id,
        version=payload.version,
        effective_date=payload.effective_date,
        expiry_date=payload.expiry_date,
        approval_status=payload.approval_status,
        source_id=payload.source_id,
        changelog=payload.changelog,
        created_by_open_id=user_open_id,
    )
    db.add(version)
    db.commit()
    db.refresh(version)
    write_audit_log(
        db, actor_open_id=user_open_id, action="add",
        target_type="version", target_id=str(version.id),
        metadata={"framework_id": framework_id, "version": payload.version},
        ip_address=get_client_ip(request), user_agent=request.headers.get("user-agent"),
    )
    return version


@router.get("/frameworks/{framework_id}/versions", response_model=List[FrameworkVersionResponse])
async def list_framework_versions(
    framework_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    return (
        db.query(AiCurriculumFrameworkVersion)
        .filter(AiCurriculumFrameworkVersion.framework_id == framework_id)
        .order_by(AiCurriculumFrameworkVersion.effective_date.desc())
        .all()
    )


@router.put("/versions/{version_id}/approve", response_model=FrameworkVersionResponse)
async def approve_framework_version(
    version_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    version = db.query(AiCurriculumFrameworkVersion).filter(AiCurriculumFrameworkVersion.id == version_id).first()
    if not version:
        raise HTTPException(status_code=404, detail="Version not found")
    version.approval_status = "approved"
    version.approved_by_open_id = user_open_id
    from datetime import datetime
    version.approved_at = datetime.utcnow()
    db.commit()
    db.refresh(version)
    write_audit_log(
        db, actor_open_id=user_open_id, action="approve",
        target_type="version", target_id=str(version_id),
        metadata={"status": "approved"},
        ip_address=get_client_ip(request), user_agent=request.headers.get("user-agent"),
    )
    return version


# ---------- Sources ----------

@router.post("/sources", response_model=SourceResponse, status_code=status.HTTP_201_CREATED)
async def create_source(
    payload: SourceCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    source = AiCurriculumSource(
        country_id=payload.country_id,
        source_type=payload.source_type,
        name=payload.name,
        official_document_url=payload.official_document_url,
        is_official=payload.is_official,
        created_by_open_id=user_open_id,
    )
    db.add(source)
    db.commit()
    db.refresh(source)
    write_audit_log(
        db, actor_open_id=user_open_id, action="add",
        target_type="source", target_id=str(source.id),
        metadata={"type": payload.source_type, "name": payload.name},
        ip_address=get_client_ip(request), user_agent=request.headers.get("user-agent"),
    )
    return source


@router.get("/sources", response_model=List[SourceResponse])
async def list_sources(
    request: Request,
    source_type: Optional[str] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    query = db.query(AiCurriculumSource)
    if source_type:
        query = query.filter(AiCurriculumSource.source_type == source_type)
    return query.order_by(AiCurriculumSource.name.asc()).all()


# ---------- Content Classification ----------

@router.post("/content/classifications", response_model=ContentClassificationResponse, status_code=status.HTTP_201_CREATED)
async def classify_content(
    payload: ContentClassificationCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    existing = (
        db.query(AiContentSourceClassification)
        .filter(
            AiContentSourceClassification.content_type == payload.content_type,
            AiContentSourceClassification.content_id == payload.content_id,
        )
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Content already classified")
    classification = AiContentSourceClassification(
        content_type=payload.content_type,
        content_id=payload.content_id,
        source_classification=payload.source_classification,
        framework_id=payload.framework_id,
        framework_version_id=payload.framework_version_id,
    )
    db.add(classification)
    db.commit()
    db.refresh(classification)
    write_audit_log(
        db, actor_open_id=user_open_id, action="add",
        target_type="content_classification", target_id=str(classification.id),
        metadata={"type": payload.content_type, "classification": payload.source_classification},
        ip_address=get_client_ip(request), user_agent=request.headers.get("user-agent"),
    )
    return classification


# ---------- Framework Context Resolution ----------

class FrameworkContextResolveRequest(BaseModel):
    country_code: str = Field(..., min_length=2, max_length=4)
    framework_type: str = Field(..., min_length=1, max_length=32)
    education_level_code: Optional[str] = Field(None, max_length=32)
    learning_area_code: Optional[str] = Field(None, max_length=32)


class FrameworkContextResolveResponse(BaseModel):
    country_id: int
    country_code: str
    country_name: str
    framework_id: int
    framework_type: str
    framework_name: str
    framework_version_id: Optional[int]
    framework_version: Optional[str]
    approval_status: Optional[str]
    education_level_id: Optional[int]
    education_level_code: Optional[str]
    education_level_name: Optional[str]
    learning_area_id: Optional[int]
    learning_area_code: Optional[str]
    learning_area_name: Optional[str]


@router.post("/resolve-framework-context", response_model=FrameworkContextResolveResponse)
async def resolve_framework_context(
    payload: FrameworkContextResolveRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Resolve the applicable curriculum framework context for AI content generation.

    Every educational AI module must call this before generating curriculum-specific
    content to identify: country, framework, version, education level, learning area.
    """
    await check_rate_limit(request, db, user_open_id)

    # Resolve country
    country = (
        db.query(AiCurriculumCountry)
        .filter(AiCurriculumCountry.code == payload.country_code.upper())
        .first()
    )
    if not country:
        raise HTTPException(status_code=404, detail="Country not found")

    # Resolve framework
    framework = (
        db.query(AiCurriculumFramework)
        .filter(
            AiCurriculumFramework.country_id == country.id,
            AiCurriculumFramework.framework_type == payload.framework_type,
            AiCurriculumFramework.is_active == True,
        )
        .first()
    )
    if not framework:
        raise HTTPException(status_code=404, detail="Framework not found")

    # Resolve latest approved version
    version = (
        db.query(AiCurriculumFrameworkVersion)
        .filter(
            AiCurriculumFrameworkVersion.framework_id == framework.id,
            AiCurriculumFrameworkVersion.approval_status == "approved",
        )
        .order_by(AiCurriculumFrameworkVersion.effective_date.desc())
        .first()
    )

    # Resolve education level (CBE only)
    education_level = None
    if payload.education_level_code:
        education_level = (
            db.query(AiCbeEducationLevel)
            .filter(
                AiCbeEducationLevel.framework_version_id == version.id if version else -1,
                AiCbeEducationLevel.level_code == payload.education_level_code,
                AiCbeEducationLevel.is_active == True,
            )
            .first()
        )

    # Resolve learning area (CBE only)
    learning_area = None
    if payload.learning_area_code and education_level:
        learning_area = (
            db.query(AiCbeLearningArea)
            .filter(
                AiCbeLearningArea.framework_version_id == version.id if version else -1,
                AiCbeLearningArea.education_level_id == education_level.id,
                AiCbeLearningArea.area_code == payload.learning_area_code,
                AiCbeLearningArea.is_active == True,
            )
            .first()
        )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="resolve",
        target_type="framework_context",
        target_id=str(framework.id),
        metadata={
            "country_code": payload.country_code,
            "framework_type": payload.framework_type,
            "education_level_code": payload.education_level_code,
            "learning_area_code": payload.learning_area_code,
        },
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return FrameworkContextResolveResponse(
        country_id=country.id,
        country_code=country.code,
        country_name=country.name,
        framework_id=framework.id,
        framework_type=framework.framework_type,
        framework_name=framework.name,
        framework_version_id=version.id if version else None,
        framework_version=version.version if version else None,
        approval_status=version.approval_status if version else None,
        education_level_id=education_level.id if education_level else None,
        education_level_code=education_level.level_code if education_level else None,
        education_level_name=education_level.level_name if education_level else None,
        learning_area_id=learning_area.id if learning_area else None,
        learning_area_code=learning_area.area_code if learning_area else None,
        learning_area_name=learning_area.area_name if learning_area else None,
    )
