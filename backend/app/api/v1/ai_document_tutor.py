"""AI Document Tutor API Routes.

Endpoints for document-based AI tutoring:
- Document upload, list, status, delete
- Document Q&A with source citations
- Document summaries, key-point extraction
- Document flashcards, practice questions, revision notes
- Document concept explanations
"""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request, UploadFile, File, Form
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user_openid
from app.services.ai_document_tutor import (
    AiDocumentTutorService,
    get_ai_document_tutor_service,
    DOCUMENT_TUTOR_MODES,
)
from app.services.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.services.document_processor import get_document_processor

router = APIRouter(prefix="/ai-tutor/document", tags=["ai-document-tutor"])


# ===== Request/Response Schemas =====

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


class DocumentInfo(BaseModel):
    document_id: int
    filename: str
    file_type: str
    file_size: int
    processing_status: str
    total_chunks: int
    indexed_chunks: int
    malware_scan_result: Optional[str]
    created_at: str
    indexed_at: Optional[str]
    institution_id: Optional[int]
    is_ready: bool


class DocumentChunk(BaseModel):
    chunk_id: int
    chunk_index: int
    content: str
    chroma_id: str
    metadata: Dict[str, Any]


class DocumentQuestionRequest(BaseModel):
    document_id: int
    question: str = Field(..., min_length=1, max_length=2000)
    n_results: int = Field(default=5, ge=1, le=20)
    similarity_threshold: float = Field(default=0.6, ge=0.0, le=1.0)


class DocumentQuestionResponse(BaseModel):
    document_id: int
    document_name: str
    question: str
    answer: str
    model: str
    sources: List[Dict[str, Any]]
    validation: Dict[str, Any]
    created_at: str


class DocumentSummaryRequest(BaseModel):
    document_id: int
    max_length: int = Field(default=500, ge=100, le=2000)


class DocumentSummaryResponse(BaseModel):
    document_id: int
    document_name: str
    summary: str
    model: str
    validation: Dict[str, Any]
    created_at: str


class DocumentKeyPointsRequest(BaseModel):
    document_id: int
    max_points: int = Field(default=10, ge=1, le=50)


class DocumentKeyPointsResponse(BaseModel):
    document_id: int
    document_name: str
    key_points: str
    model: str
    validation: Dict[str, Any]
    created_at: str


class DocumentFlashcardsRequest(BaseModel):
    document_id: int
    num_cards: int = Field(default=10, ge=1, le=50)


class DocumentFlashcardsResponse(BaseModel):
    document_id: int
    document_name: str
    flashcards: str
    model: str
    validation: Dict[str, Any]
    created_at: str


class DocumentPracticeQuestionsRequest(BaseModel):
    document_id: int
    num_questions: int = Field(default=10, ge=1, le=50)


class DocumentPracticeQuestionsResponse(BaseModel):
    document_id: int
    document_name: str
    practice_questions: str
    model: str
    validation: Dict[str, Any]
    created_at: str


class DocumentRevisionNotesRequest(BaseModel):
    document_id: int


class DocumentRevisionNotesResponse(BaseModel):
    document_id: int
    document_name: str
    revision_notes: str
    model: str
    validation: Dict[str, Any]
    created_at: str


class DocumentConceptExplanationRequest(BaseModel):
    document_id: int
    concept: str = Field(..., min_length=1, max_length=200)


class DocumentConceptExplanationResponse(BaseModel):
    document_id: int
    document_name: str
    concept: str
    explanation: str
    model: str
    sources: List[Dict[str, Any]]
    validation: Dict[str, Any]
    created_at: str


class DocumentTutorModeInfo(BaseModel):
    key: str
    label: str
    description: str


# ===== Document Upload & Management Endpoints =====

@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    file: UploadFile = File(...),
    institution_id: Optional[int] = Form(None),
    collection_id: Optional[int] = Form(None),
    course_slug: Optional[str] = Form(None),
    request: Request = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Upload and process a document through the full pipeline."""
    await check_rate_limit(request, db, user_open_id)

    processor = await get_document_processor(db, user_open_id)

    result = await processor.process_upload(
        file=file,
        institution_id=institution_id,
        collection_id=collection_id,
        course_slug=course_slug,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="document_upload",
        target_type="document",
        target_id=str(result.get("document_upload_id", "")),
        metadata={"filename": result.get("filename", ""), "stage": result["stage"]},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return DocumentUploadResponse(**result)


@router.get("/documents", response_model=List[DocumentInfo])
async def list_documents(
    request: Request,
    institution_id: Optional[int] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List all documents accessible to the current user."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_document_tutor_service(db, user_open_id)
    documents = await service.list_user_documents(
        institution_id=institution_id,
    )

    return [DocumentInfo(**doc) for doc in documents]


@router.get("/documents/{document_id}/chunks", response_model=List[DocumentChunk])
async def get_document_chunks(
    document_id: int,
    limit: int = 50,
    offset: int = 0,
    request: Request = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get chunks for a specific document."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_document_tutor_service(db, user_open_id)
    chunks = await service.get_document_chunks(
        document_id=document_id,
        limit=limit,
        offset=offset,
    )

    return [DocumentChunk(**chunk) for chunk in chunks]


@router.delete("/documents/{document_id}")
async def delete_document(
    document_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Delete a document and all its chunks."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_document_tutor_service(db, user_open_id)
    success = await service.delete_document(document_id)

    if not success:
        raise HTTPException(status_code=404, detail="Document not found")

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="document_delete",
        target_type="document",
        target_id=str(document_id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return {"success": True, "message": "Document deleted successfully"}


# ===== Document Q&A Endpoint =====

@router.post("/qa", response_model=DocumentQuestionResponse)
async def ask_document_question(
    payload: DocumentQuestionRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Ask a question about a specific document with source citations."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_document_tutor_service(db, user_open_id)

    result = await service.ask_document_question(
        document_id=payload.document_id,
        question=payload.question,
        n_results=payload.n_results,
        similarity_threshold=payload.similarity_threshold,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="document_qa",
        target_type="document",
        target_id=str(payload.document_id),
        metadata={"question": payload.question[:100]},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return DocumentQuestionResponse(**result)


# ===== Document Summary Endpoint =====

@router.post("/summary", response_model=DocumentSummaryResponse)
async def summarize_document(
    payload: DocumentSummaryRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate a summary of the entire document."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_document_tutor_service(db, user_open_id)

    result = await service.summarize_document(
        document_id=payload.document_id,
        max_length=payload.max_length,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="document_summary",
        target_type="document",
        target_id=str(payload.document_id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return DocumentSummaryResponse(**result)


# ===== Document Key Points Endpoint =====

@router.post("/key-points", response_model=DocumentKeyPointsResponse)
async def extract_key_points(
    payload: DocumentKeyPointsRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Extract key points from a document."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_document_tutor_service(db, user_open_id)

    result = await service.extract_key_points(
        document_id=payload.document_id,
        max_points=payload.max_points,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="document_key_points",
        target_type="document",
        target_id=str(payload.document_id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return DocumentKeyPointsResponse(**result)


# ===== Document Flashcards Endpoint =====

@router.post("/flashcards", response_model=DocumentFlashcardsResponse)
async def generate_document_flashcards(
    payload: DocumentFlashcardsRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate flashcards from document content."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_document_tutor_service(db, user_open_id)

    result = await service.generate_document_flashcards(
        document_id=payload.document_id,
        num_cards=payload.num_cards,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="document_flashcards",
        target_type="document",
        target_id=str(payload.document_id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return DocumentFlashcardsResponse(**result)


# ===== Document Practice Questions Endpoint =====

@router.post("/practice-questions", response_model=DocumentPracticeQuestionsResponse)
async def generate_document_practice_questions(
    payload: DocumentPracticeQuestionsRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate practice questions from document content."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_document_tutor_service(db, user_open_id)

    result = await service.generate_document_practice_questions(
        document_id=payload.document_id,
        num_questions=payload.num_questions,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="document_practice_questions",
        target_type="document",
        target_id=str(payload.document_id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return DocumentPracticeQuestionsResponse(**result)


# ===== Document Revision Notes Endpoint =====

@router.post("/revision-notes", response_model=DocumentRevisionNotesResponse)
async def generate_document_revision_notes(
    payload: DocumentRevisionNotesRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Generate revision notes from document content."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_document_tutor_service(db, user_open_id)

    result = await service.generate_document_revision_notes(
        document_id=payload.document_id,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="document_revision_notes",
        target_type="document",
        target_id=str(payload.document_id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return DocumentRevisionNotesResponse(**result)


# ===== Document Concept Explanation Endpoint =====

@router.post("/concept-explanation", response_model=DocumentConceptExplanationResponse)
async def explain_document_concept(
    payload: DocumentConceptExplanationRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Explain a concept from the document."""
    await check_rate_limit(request, db, user_open_id)

    service = await get_ai_document_tutor_service(db, user_open_id)

    result = await service.explain_document_concept(
        document_id=payload.document_id,
        concept=payload.concept,
    )

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="document_concept_explanation",
        target_type="document",
        target_id=str(payload.document_id),
        metadata={"concept": payload.concept},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    return DocumentConceptExplanationResponse(**result)


# ===== Document Tutor Modes Endpoint =====

@router.get("/modes", response_model=List[DocumentTutorModeInfo])
async def list_document_tutor_modes(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List all available document tutor modes."""
    await check_rate_limit(request, db, user_open_id)

    return [
        DocumentTutorModeInfo(
            key=key,
            label=config["label"],
            description=config["description"],
        )
        for key, config in DOCUMENT_TUTOR_MODES.items()
    ]
