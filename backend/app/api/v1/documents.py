"""AI Document Tutor API — AI Tutor Module 5."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AiDocumentCollection, AiDocumentChunk
from app.api.v1.ai_utils import (
    check_rate_limit,
    write_audit_log,
    get_client_ip,
)
from app.dependencies import get_current_user_openid

router = APIRouter(prefix="/ai-tutor/documents", tags=["ai-tutor-documents"])


class DocumentCollectionCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None


class DocumentCollectionResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    chroma_collection: str
    document_count: int
    created_by_open_id: str
    created_at: str

    class Config:
        from_attributes = True


class DocumentUploadRequest(BaseModel):
    collection_id: int
    document_id: str = Field(..., min_length=1, max_length=120)
    content: str = Field(..., min_length=1)
    metadata: Optional[dict] = None


class DocumentQueryRequest(BaseModel):
    collection_id: int
    query: str = Field(..., min_length=1, max_length=2000)
    n_results: int = Field(default=4, ge=1, le=20)


class DocumentQueryResponse(BaseModel):
    documents: List[str]
    collection: str


@router.post("/collections", response_model=DocumentCollectionResponse, status_code=status.HTTP_201_CREATED)
async def create_collection(
    payload: DocumentCollectionCreate,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    import uuid
    chroma_name = f"piq_doc_{user_open_id}_{uuid.uuid4().hex[:12]}"

    collection = AiDocumentCollection(
        name=payload.name,
        description=payload.description,
        chroma_collection=chroma_name,
        created_by_open_id=user_open_id,
    )
    db.add(collection)
    db.commit()
    db.refresh(collection)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="create",
        target_type="document_collection",
        target_id=str(collection.id),
        metadata={"name": payload.name},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return collection


@router.get("/collections", response_model=List[DocumentCollectionResponse])
async def list_collections(
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    collections = (
        db.query(AiDocumentCollection)
        .filter(AiDocumentCollection.created_by_open_id == user_open_id)
        .order_by(AiDocumentCollection.created_at.desc())
        .all()
    )
    return collections


@router.post("/collections/{collection_id}/chunks", status_code=status.HTTP_201_CREATED)
async def upload_document(
    collection_id: int,
    payload: DocumentUploadRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    collection = (
        db.query(AiDocumentCollection)
        .filter(AiDocumentCollection.id == collection_id)
        .first()
    )
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")

    import uuid
    chroma_id = f"{collection.chroma_collection}_{uuid.uuid4().hex[:12]}"

    chunk = AiDocumentChunk(
        collection_id=collection_id,
        document_id=payload.document_id,
        chunk_index=0,
        content=payload.content,
        chroma_id=chroma_id,
        metadata=payload.metadata,
    )
    db.add(chunk)
    collection.document_count += 1
    db.commit()
    db.refresh(chunk)

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="ingest",
        target_type="document_chunk",
        target_id=str(chunk.id),
        metadata={"collection_id": collection_id, "document_id": payload.document_id},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
    return {"chunk_id": chunk.id, "chroma_id": chroma_id}


@router.get("/collections/{collection_id}/chunks")
async def list_chunks(
    collection_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    chunks = (
        db.query(AiDocumentChunk)
        .filter(AiDocumentChunk.collection_id == collection_id)
        .order_by(AiDocumentChunk.chunk_index.asc())
        .all()
    )
    return [
        {
            "id": c.id,
            "document_id": c.document_id,
            "chunk_index": c.chunk_index,
            "content": c.content[:200] + "..." if len(c.content) > 200 else c.content,
            "chroma_id": c.chroma_id,
        }
        for c in chunks
    ]


@router.post("/query", response_model=DocumentQueryResponse)
async def query_documents(
    payload: DocumentQueryRequest,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)

    collection = (
        db.query(AiDocumentCollection)
        .filter(AiDocumentCollection.id == payload.collection_id)
        .first()
    )
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")

    chunks = (
        db.query(AiDocumentChunk)
        .filter(AiDocumentChunk.collection_id == payload.collection_id)
        .limit(payload.n_results)
        .all()
    )
    return DocumentQueryResponse(
        documents=[c.content for c in chunks],
        collection=collection.chroma_collection,
    )


@router.delete("/collections/{collection_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_collection(
    collection_id: int,
    request: Request,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    await check_rate_limit(request, db, user_open_id)
    collection = (
        db.query(AiDocumentCollection)
        .filter(AiDocumentCollection.id == collection_id)
        .first()
    )
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    db.query(AiDocumentChunk).filter(
        AiDocumentChunk.collection_id == collection_id
    ).delete()
    db.delete(collection)
    db.commit()

    write_audit_log(
        db,
        actor_open_id=user_open_id,
        action="delete",
        target_type="document_collection",
        target_id=str(collection_id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )
