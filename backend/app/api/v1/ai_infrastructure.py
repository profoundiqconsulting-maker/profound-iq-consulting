"""AI Infrastructure API Routes.

Exposes the centralized AI infrastructure for all AI Tutor modules:
- AI service (chat completion, embeddings, model management)
- RAG (retrieval-augmented generation with permission awareness)
- Document processing (upload, validate, extract, chunk, embed, index)
- AI governance (prompt templates, validation, review, privacy)

All endpoints require authentication and enforce multi-tenant isolation.
"""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request, UploadFile, File, Form
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    AiProvider,
    AiModel,
    AiPromptTemplate,
    AiPromptTemplateVersion,
    AiDocumentUpload,
    AiAccessControl,
    AiGovernanceLog,
    AiResponseValidation,
)
from app.dependencies import get_current_user_openid
from app.services.ai_service import (
    AIService,
    AIRequest,
    ModelConfig,
    TokenUsageRecord,
    track_token_usage,
    get_ai_service as get_ai_service_func,
    simple_chat_completion,
)
from app.services.rag_service import (
    RAGService,
    RAGConfig,
    get_rag_service as get_rag_service_func,
)
from app.services.document_processor import (
    DocumentProcessor,
    get_document_processor as get_doc_processor_func,
    MAX_FILE_SIZE_BYTES,
    ALLOWED_FILE_TYPES,
)
from app.services.ai_governance import (
    AIGovernanceService,
    get_governance_service,
)
from app.services.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)

router = APIRouter(prefix="/ai-infrastructure", tags=["ai-infrastructure"])


# ===== Request/Response Schemas =====

class ChatCompletionRequest(BaseModel):
    messages: List[Dict[str, str]]
    model_name: Optional[str] = None
    temperature: float = Field(default=0.7, ge=0.0, le=2.0)
    max_tokens: int = Field(default=1500, ge=1, le=8000)
    response_format: Optional[Dict[str, Any]] = None
    stream: bool = False


class ChatCompletionResponse(BaseModel):
    content: str
    model: str
    provider: str
    usage: Dict[str, int]
    estimated_cost_usd: float
    finish_reason: Optional[str]
    request_id: str
    structured_data: Optional[Dict[str, Any]]


class EmbeddingRequest(BaseModel):
    texts: List[str] = Field(..., min_items=1, max_items=100)
    model_name: Optional[str] = None


class EmbeddingResponse(BaseModel):
    embeddings: List[List[float]]
    model: str
    provider: str


class RAGQueryRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=2000)
    n_results: int = Field(default=5, ge=1, le=20)
    similarity_threshold: float = Field(default=0.7, ge=0.0, le=1.0)
    source_types: Optional[List[str]] = None
    institution_id: Optional[int] = None
    course_slug: Optional[str] = None
    framework_type: Optional[str] = None
    framework_version_id: Optional[int] = None
    education_level_id: Optional[int] = None
    learning_area_id: Optional[int] = None


class RAGGenerateRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=2000)
    system_prompt: str = Field(..., min_length=1, max_length=5000)
    n_results: int = Field(default=5, ge=1, le=20)
    similarity_threshold: float = Field(default=0.7, ge=0.0, le=1.0)
    source_types: Optional[List[str]] = None
    include_sources: bool = True
    model_name: Optional[str] = None
    temperature: float = Field(default=0.7, ge=0.0, le=2.0)


class DocumentUploadResponse(BaseModel):
    success: bool
    stage: str
    document_upload_id: Optional[int] = None
    filename: Optional[str] = None
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    total_chunks: Optional[int] = None
    indexed_chunks: Optional[int] = None
    malware_scan_result: Optional[str] = None
    processing_status: Optional[str] = None
    errors: Optional[List[str]] = None


class PromptTemplateRequest(BaseModel):
    template_key: str = Field(..., min_length=1, max_length=128)
    template_name: str = Field(..., min_length=1, max_length=200)
    template_text: str = Field(..., min_length=1)
    category: str = Field(..., min_length=1, max_length=64)
    variables: List[str] = Field(default_factory=list)
    framework_type: Optional[str] = Field(None, max_length=32)
    description: Optional[str] = None
    version: str = Field(default="1.0.0", max_length=32)


class PromptTemplateResponse(BaseModel):
    id: int
    template_key: str
    template_name: str
    description: Optional[str]
    category: str
    framework_type: Optional[str]
    is_active: bool
    created_by_open_id: str
    created_at: str
    updated_at: str


class PromptRenderRequest(BaseModel):
    template_key: str
    variables: Dict[str, str]
    version: Optional[str] = None


class PromptRenderResponse(BaseModel):
    rendered_text: str


class ResponseValidationRequest(BaseModel):
    response_content: str = Field(..., min_length=1, max_length=10000)
    validator_types: Optional[List[str]] = None
    context: Optional[str] = None
    sources: Optional[List[Dict[str, Any]]] = None


class ResponseValidationResponse(BaseModel):
    overall_result: str
    confidence_score: int
    hallucination_risk: str
    validators: Dict[str, Any]


class PrivacySanitizeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=10000)


class PrivacySanitizeResponse(BaseModel):
    sanitized_text: str
    pii_findings: List[Dict[str, Any]]


# ===== AI Service Endpoints =====

@router.post("/chat/complete", response_model=ChatCompletionResponse)
async def chat_completion(
    request: ChatCompletionRequest,
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate a chat completion using the centralized AI service."""
    await check_rate_limit(http_request, db, user_open_id)

    service = AIService(db=db, user_open_id=user_open_id)
    await service._ensure_registry()

    # Resolve model config
    if request.model_name:
        adapter = service.registry.get_adapter(request.model_name)
        if not adapter:
            raise HTTPException(
                status_code=404,
                detail=f"No adapter for model {request.model_name}",
            )
        model_config = ModelConfig(
            provider=adapter.provider.provider_name,
            model_name=request.model_name,
            model_type=adapter.model.model_type,
            max_tokens=adapter.model.max_tokens,
            temperature=request.temperature,
            cost_per_prompt_token=adapter.model.cost_per_prompt_token,
            cost_per_completion_token=adapter.model.cost_per_completion_token,
            capabilities=adapter.model.capabilities or [],
        )
    else:
        default = service.registry.get_default_model_config()
        if not default:
            raise HTTPException(
                status_code=503,
                detail="No default AI model configured",
            )
        model_config = default
        model_config.temperature = request.temperature
        model_config.max_tokens = request.max_tokens

    ai_request = AIRequest(
        messages=request.messages,
        model_config=model_config,
        response_format=request.response_format,
        stream=request.stream,
    )

    response = await service.chat_completion(ai_request)

    # Write audit log
    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="chat_complete",
        target_type="completion",
        target_id=response.request_id,
        metadata={"model": response.model, "provider": response.provider},
        ip_address=get_client_ip(http_request),
        user_agent=http_request.headers.get("user-agent"),
    )

    return ChatCompletionResponse(
        content=response.content,
        model=response.model,
        provider=response.provider,
        usage=response.usage,
        estimated_cost_usd=response.estimated_cost_usd,
        finish_reason=response.finish_reason,
        request_id=response.request_id,
        structured_data=response.structured_data,
    )


@router.post("/embeddings", response_model=EmbeddingResponse)
async def generate_embeddings(
    request: EmbeddingRequest,
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate embeddings for a list of texts."""
    await check_rate_limit(http_request, db, user_open_id)

    service = AIService(db=db, user_open_id=user_open_id)
    await service._ensure_registry()

    embeddings = await service.embeddings(
        texts=request.texts,
        model_name=request.model_name,
    )

    # Get model info for response
    model_name = request.model_name or settings.chat_model
    provider = "openai"  # Default

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="embed",
        target_type="embedding",
        target_id=None,
        metadata={"model": model_name, "text_count": len(request.texts)},
        ip_address=get_client_ip(http_request),
        user_agent=http_request.headers.get("user-agent"),
    )

    return EmbeddingResponse(
        embeddings=embeddings,
        model=model_name,
        provider=provider,
    )


@router.get("/models", response_model=List[Dict[str, Any]])
async def list_models(
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List available AI models."""
    await check_rate_limit(http_request, db, user_open_id)

    service = AIService(db=db, user_open_id=user_open_id)
    await service._ensure_registry()

    models = []
    for key, model in service.registry._models.items():
        provider = service.registry._providers.get(
            next(
                p.provider_name
                for p in service.registry._providers.values()
                if p.id == model.provider_id
            ),
        )
        models.append({
            "id": key,
            "model_name": model.model_name,
            "model_type": model.model_type,
            "max_tokens": model.max_tokens,
            "provider": provider.provider_name if provider else "unknown",
            "capabilities": model.capabilities or [],
            "is_active": model.is_active,
        })

    return models


# ===== RAG Endpoints =====

@router.post("/rag/retrieve", response_model=Dict[str, Any])
async def rag_retrieve(
    request: RAGQueryRequest,
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Retrieve relevant chunks for a query with permission awareness."""
    await check_rate_limit(http_request, db, user_open_id)

    rag_service = await get_rag_service_func(db, user_open_id)

    config = RAGConfig(
        n_results=request.n_results,
        similarity_threshold=request.similarity_threshold,
    )

    curriculum_context = None
    if request.framework_type:
        curriculum_context = {
            "framework_type": request.framework_type,
            "framework_version_id": request.framework_version_id,
        }

    result = await rag_service.retrieve(
        query=request.query,
        config=config,
        source_types=request.source_types,
        institution_id=request.institution_id,
        course_slug=request.course_slug,
        curriculum_context=curriculum_context,
        user_institution_id=request.institution_id,
        user_course_slug=request.course_slug,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="retrieve",
        target_type="rag_query",
        target_id=None,
        metadata={"query": request.query[:100], "chunks_found": result.total_chunks},
        ip_address=get_client_ip(http_request),
        user_agent=http_request.headers.get("user-agent"),
    )

    return {
        "query": result.query,
        "chunks": [
            {
                "chunk_id": c.chunk_id,
                "content": c.content,
                "source_type": c.source_type,
                "source_id": c.source_id,
                "source_name": c.source_name,
                "framework_type": c.framework_type,
                "education_level": c.education_level,
                "learning_area": c.learning_area,
                "relevance_score": c.relevance_score,
                "metadata": c.metadata,
            }
            for c in result.chunks
        ],
        "total_chunks": result.total_chunks,
        "collections_searched": result.collections_searched,
        "permission_filtered": result.permission_filtered,
        "context_block": result.context_block,
    }


@router.post("/rag/generate", response_model=Dict[str, Any])
async def rag_generate(
    request: RAGGenerateRequest,
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate a response using RAG (retrieve + generate)."""
    await check_rate_limit(http_request, db, user_open_id)

    rag_service = await get_rag_service_func(db, user_open_id)

    config = RAGConfig(
        n_results=request.n_results,
        similarity_threshold=request.similarity_threshold,
        include_sources=request.include_sources,
    )

    model_config = None
    if request.model_name:
        model_config = ModelConfig(
            provider="openai",
            model_name=request.model_name,
            model_type="chat",
            max_tokens=1500,
            temperature=request.temperature,
        )

    ai_response, rag_result = await rag_service.generate_with_rag(
        query=request.query,
        system_prompt=request.system_prompt,
        config=config,
        source_types=request.source_types,
        institution_id=None,  # Will be resolved from user context
        course_slug=None,
        user_institution_id=None,
        user_course_slug=None,
        model_config=model_config,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="generate",
        target_type="rag_response",
        target_id=ai_response.request_id,
        metadata={"query": request.query[:100], "model": ai_response.model},
        ip_address=get_client_ip(http_request),
        user_agent=http_request.headers.get("user-agent"),
    )

    return {
        "content": ai_response.content,
        "model": ai_response.model,
        "provider": ai_response.provider,
        "usage": ai_response.usage,
        "estimated_cost_usd": ai_response.estimated_cost_usd,
        "request_id": ai_response.request_id,
        "chunks": [
            {
                "chunk_id": c.chunk_id,
                "content": c.content,
                "source_name": c.source_name,
                "relevance_score": c.relevance_score,
            }
            for c in rag_result.chunks
        ],
        "permission_filtered": rag_result.permission_filtered,
    }


# ===== Document Processing Endpoints =====

@router.post("/documents/upload", response_model=DocumentUploadResponse)
async def upload_document(
    file: UploadFile = File(...),
    institution_id: Optional[int] = Form(None),
    collection_id: Optional[int] = Form(None),
    course_slug: Optional[str] = Form(None),
    http_request: Request = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Upload and process a document through the full pipeline."""
    await check_rate_limit(http_request, db, user_open_id)

    processor = await get_doc_processor_func(db, user_open_id)

    result = await processor.process_upload(
        file=file,
        institution_id=institution_id,
        collection_id=collection_id,
        course_slug=course_slug,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="upload",
        target_type="document",
        target_id=str(result.get("document_upload_id", "")),
        metadata={"filename": result.get("filename", ""), "stage": result["stage"]},
        ip_address=get_client_ip(http_request),
        user_agent=http_request.headers.get("user-agent"),
    )

    return DocumentUploadResponse(**result)


@router.get("/documents/{document_id}/status")
async def get_document_status(
    document_id: int,
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get the processing status of a document."""
    await check_rate_limit(http_request, db, user_open_id)

    processor = await get_doc_processor_func(db, user_open_id)
    verification = await processor.verify_indexing(document_id)

    return verification


@router.delete("/documents/{document_id}")
async def delete_document(
    document_id: int,
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Delete a document and its indexed chunks."""
    await check_rate_limit(http_request, db, user_open_id)

    processor = await get_doc_processor_func(db, user_open_id)
    success = await processor.delete_document(document_id)

    if not success:
        raise HTTPException(
            status_code=404,
            detail="Document not found",
        )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="delete",
        target_type="document",
        target_id=str(document_id),
        ip_address=get_client_ip(http_request),
        user_agent=http_request.headers.get("user-agent"),
    )

    return {"success": True, "message": "Document deleted"}


@router.post("/documents/{document_id}/reindex")
async def reindex_document(
    document_id: int,
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Re-index a document."""
    await check_rate_limit(http_request, db, user_open_id)

    processor = await get_doc_processor_func(db, user_open_id)
    result = await processor.reindex_document(document_id)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="reindex",
        target_type="document",
        target_id=str(document_id),
        ip_address=get_client_ip(http_request),
        user_agent=http_request.headers.get("user-agent"),
    )

    return result


# ===== Governance Endpoints =====

@router.post("/governance/templates", response_model=PromptTemplateResponse)
async def create_prompt_template(
    request: PromptTemplateRequest,
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Create a new prompt template."""
    await check_rate_limit(http_request, db, user_open_id)

    governance = get_governance_service(db)

    template = governance.create_prompt_template(
        template_key=request.template_key,
        template_name=request.template_name,
        template_text=request.template_text,
        category=request.category,
        variables=request.variables,
        created_by_open_id=user_open_id,
        framework_type=request.framework_type,
        description=request.description,
        version=request.version,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create",
        target_type="prompt_template",
        target_id=str(template.id),
        metadata={"template_key": request.template_key},
        ip_address=get_client_ip(http_request),
        user_agent=http_request.headers.get("user-agent"),
    )

    return PromptTemplateResponse(
        id=template.id,
        template_key=template.template_key,
        template_name=template.template_name,
        description=template.description,
        category=template.category,
        framework_type=template.framework_type,
        is_active=template.is_active,
        created_by_open_id=template.created_by_open_id,
        created_at=template.created_at.isoformat(),
        updated_at=template.updated_at.isoformat(),
    )


@router.post("/governance/templates/render", response_model=PromptRenderResponse)
async def render_prompt_template(
    request: PromptRenderRequest,
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Render a prompt template with variables."""
    await check_rate_limit(http_request, db, user_open_id)

    governance = get_governance_service(db)

    rendered = governance.get_prompt(
        template_key=request.template_key,
        variables=request.variables,
        version=request.version,
    )

    if rendered is None:
        raise HTTPException(
            status_code=404,
            detail=f"Template {request.template_key} not found",
        )

    return PromptRenderResponse(rendered_text=rendered)


@router.post("/governance/validate", response_model=ResponseValidationResponse)
async def validate_response(
    request: ResponseValidationRequest,
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Validate an AI response through governance validators."""
    await check_rate_limit(http_request, db, user_open_id)

    governance = get_governance_service(db)

    result = await governance.validate_response(
        response_content=request.response_content,
        validator_types=request.validator_types,
        context=request.context,
        sources=request.sources,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="validate",
        target_type="response",
        target_id=None,
        metadata={"overall_result": result["overall_result"]},
        ip_address=get_client_ip(http_request),
        user_agent=http_request.headers.get("user-agent"),
    )

    return ResponseValidationResponse(**result)


@router.post("/governance/sanitize", response_model=PrivacySanitizeResponse)
async def sanitize_text(
    request: PrivacySanitizeRequest,
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Sanitize text by detecting and redacting PII."""
    await check_rate_limit(http_request, db, user_open_id)

    governance = get_governance_service(db)

    sanitized, findings = governance.sanitize_input(request.text)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="sanitize",
        target_type="text",
        target_id=None,
        metadata={"pii_count": len(findings)},
        ip_address=get_client_ip(http_request),
        user_agent=http_request.headers.get("user-agent"),
    )

    return PrivacySanitizeResponse(
        sanitized_text=sanitized,
        pii_findings=findings,
    )


@router.post("/governance/logs/{log_id}/flag-for-review")
async def flag_for_review(
    log_id: int,
    reason: str = Form(...),
    http_request: Request = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Flag an AI response for human review."""
    await check_rate_limit(http_request, db, user_open_id)

    governance = get_governance_service(db)

    log = governance.flag_for_review(
        governance_log_id=log_id,
        reason=reason,
        flagged_by_open_id=user_open_id,
    )

    return {
        "log_id": log.id,
        "validation_status": log.validation_status,
        "review_notes": log.review_notes,
    }


@router.post("/governance/logs/{log_id}/complete-review")
async def complete_review(
    log_id: int,
    review_notes: str = Form(...),
    approved: bool = Form(True),
    http_request: Request = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Complete a human review of an AI response."""
    await check_rate_limit(http_request, db, user_open_id)

    governance = get_governance_service(db)

    log = governance.complete_review(
        governance_log_id=log_id,
        reviewer_open_id=user_open_id,
        review_notes=review_notes,
        approved=approved,
    )

    return {
        "log_id": log.id,
        "validation_status": log.validation_status,
        "reviewed_at": log.reviewed_at.isoformat() if log.reviewed_at else None,
    }


@router.get("/governance/logs", response_model=List[Dict[str, Any]])
async def list_governance_logs(
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
    limit: int = 50,
    offset: int = 0,
):
    """List AI governance logs for the current user."""
    await check_rate_limit(http_request, db, user_open_id)

    logs = (
        db.query(AiGovernanceLog)
        .filter(AiGovernanceLog.user_open_id == user_open_id)
        .order_by(AiGovernanceLog.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return [
        {
            "id": log.id,
            "action": log.action,
            "target_type": log.target_type,
            "target_id": log.target_id,
            "model_used": log.model_used,
            "prompt_tokens": log.prompt_tokens,
            "completion_tokens": log.completion_tokens,
            "total_tokens": log.total_tokens,
            "estimated_cost_usd": log.estimated_cost_usd / 1_000_000,
            "validation_status": log.validation_status,
            "hallucination_risk": log.hallucination_risk,
            "created_at": log.created_at.isoformat(),
        }
        for log in logs
    ]


# ===== Access Control Endpoints =====

@router.post("/access/grant")
async def grant_access(
    resource_type: str = Form(...),
    resource_id: str = Form(...),
    access_level: str = Form(...),
    user_open_id: Optional[str] = Form(None),
    institution_id: Optional[int] = Form(None),
    course_slug: Optional[str] = Form(None),
    http_request: Request = None,
    db: Session = Depends(get_db),
    current_user_open_id: str = Depends(get_current_user_openid),
):
    """Grant access to an AI resource."""
    await check_rate_limit(http_request, db, current_user_open_id)

    access = AiAccessControl(
        resource_type=resource_type,
        resource_id=resource_id,
        access_level=access_level,
        user_open_id=user_open_id,
        institution_id=institution_id,
        course_slug=course_slug,
        granted_by_open_id=current_user_open_id,
    )
    db.add(access)
    db.commit()
    db.refresh(access)

    write_audit_log(
        db,
        actor_open_id=current_user_open_id,
        action="grant_access",
        target_type=resource_type,
        target_id=resource_id,
        metadata={"access_level": access_level, "granted_to": user_open_id},
        ip_address=get_client_ip(http_request),
        user_agent=http_request.headers.get("user-agent"),
    )

    return {
        "id": access.id,
        "resource_type": access.resource_type,
        "resource_id": access.resource_id,
        "access_level": access.access_level,
        "granted_at": access.granted_at.isoformat(),
    }


@router.get("/providers", response_model=List[Dict[str, Any]])
async def list_providers(
    http_request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List available AI providers."""
    await check_rate_limit(http_request, db, user_open_id)

    providers = db.query(AiProvider).filter(AiProvider.is_active == True).all()

    return [
        {
            "id": p.id,
            "provider_name": p.provider_name,
            "provider_type": p.provider_type,
            "base_url": p.base_url,
            "is_active": p.is_active,
            "is_default": p.is_default,
        }
        for p in providers
    ]
