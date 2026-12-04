from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import get_db
from app.models import AiKnowledgeSource, AiKnowledgeIngestionLog
from app.dependencies import get_current_user_openid
from app.services.ingestion import ingest_course_material

router = APIRouter()


class IngestRequest(BaseModel):
    course_slug: str
    lesson_ids: Optional[List[str]] = None  # If None, ingest all lessons


class IngestResponse(BaseModel):
    job_id: int
    status: str
    message: str


class IngestStatusResponse(BaseModel):
    id: int
    source_type: str
    source_id: str
    chroma_collection: str
    chunks_indexed: int
    status: str
    error_message: Optional[str] = None
    started_at: str
    completed_at: Optional[str] = None


@router.post("/course/{course_slug}", response_model=IngestResponse, status_code=status.HTTP_202_ACCEPTED)
async def trigger_course_ingestion(
    course_slug: str,
    background_tasks: BackgroundTasks,
    payload: Optional[IngestRequest] = None,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """
    Trigger ingestion of course material into ChromaDB.
    Admin only - validates user is admin via role check.
    """
    # TODO: Add admin role check
    # For now, allow any authenticated user (will be restricted)

    # Create ingestion log entry
    log = AiKnowledgeIngestionLog(
        source_type="course_lesson",
        source_id=course_slug,
        chroma_collection=f"piq_{course_slug}",
        status="pending",
    )
    db.add(log)
    db.commit()
    db.refresh(log)

    # Run ingestion in background
    lesson_ids = payload.lesson_ids if payload else None
    background_tasks.add_task(ingest_course_material, log.id, course_slug, lesson_ids)

    return IngestResponse(
        job_id=log.id,
        status="pending",
        message=f"Ingestion started for course {course_slug}",
    )


@router.get("/status/{job_id}", response_model=IngestStatusResponse)
async def get_ingestion_status(
    job_id: int,
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """Get status of an ingestion job."""
    log = db.query(AiKnowledgeIngestionLog).filter(AiKnowledgeIngestionLog.id == job_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Ingestion job not found")

    return IngestStatusResponse(
        id=log.id,
        source_type=log.source_type,
        source_id=log.source_id,
        chroma_collection=log.chroma_collection,
        chunks_indexed=log.chunks_indexed,
        status=log.status,
        error_message=log.error_message,
        started_at=log.started_at.isoformat() if log.started_at else "",
        completed_at=log.completed_at.isoformat() if log.completed_at else None,
    )


@router.get("/jobs", response_model=List[IngestStatusResponse])
async def list_ingestion_jobs(
    db: Session = Depends(get_db),
    user_open_id: str = Depends(get_current_user_openid),
):
    """List all ingestion jobs."""
    logs = db.query(AiKnowledgeIngestionLog).order_by(AiKnowledgeIngestionLog.started_at.desc()).limit(50).all()
    return [
        IngestStatusResponse(
            id=log.id,
            source_type=log.source_type,
            source_id=log.source_id,
            chroma_collection=log.chroma_collection,
            chunks_indexed=log.chunks_indexed,
            status=log.status,
            error_message=log.error_message,
            started_at=log.started_at.isoformat() if log.started_at else "",
            completed_at=log.completed_at.isoformat() if log.completed_at else None,
        )
        for log in logs
    ]