import json
from typing import List, Optional
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import AiKnowledgeIngestionLog
from app.services.chroma_client import chroma_ensure_collection, chroma_upsert
from app.services.embedding import generate_embeddings
from app.config import get_settings

settings = get_settings()


def chunk_text(text: str, max_chars: int = 1500, overlap: int = 200) -> List[str]:
    """Split text into overlapping chunks."""
    if len(text) <= max_chars:
        return [text]

    chunks = []
    start = 0
    while start < len(text):
        end = min(start + max_chars, len(text))
        # Try to break at sentence boundary
        if end < len(text):
            last_period = text.rfind(". ", start, end)
            if last_period > start:
                end = last_period + 1
        chunks.append(text[start:end].strip())
        start = end - overlap
        if start >= len(text):
            break
    return chunks


async def ingest_course_material(
    log_id: int,
    course_slug: str,
    lesson_ids: Optional[List[str]] = None,
) -> None:
    """
    Background task to ingest course material into ChromaDB.
    Updates the ingestion log with progress.
    """
    db = SessionLocal()
    try:
        log = db.query(AiKnowledgeIngestionLog).filter(AiKnowledgeIngestionLog.id == log_id).first()
        if not log:
            return

        log.status = "processing"
        db.commit()

        collection = f"{settings.chroma_collection_prefix}{course_slug}"
        await chroma_ensure_collection(collection)

        # TODO: Fetch actual course lessons from database
        # For now, use placeholder content
        # In production, this would query catalog_items, course lessons, etc.
        documents = []
        metadatas = []
        ids = []

        # Example: create sample chunks from course structure
        sample_content = f"""
        Course: {course_slug}
        This is a sample course material for ingestion into ChromaDB.
        The actual implementation would fetch real lesson content from the database.
        """

        chunks = chunk_text(sample_content)
        for i, chunk in enumerate(chunks):
            doc_id = f"{course_slug}_chunk_{i}"
            ids.append(doc_id)
            documents.append(chunk)
            metadatas.append({
                "course_slug": course_slug,
                "chunk_index": i,
                "source": "course_material",
            })

        if documents:
            embeddings = await generate_embeddings(documents)
            await chroma_upsert(collection, ids, documents, embeddings, metadatas)
            log.chunks_indexed = len(documents)

        log.status = "completed"
        from datetime import datetime
        log.completed_at = datetime.utcnow()
        db.commit()

    except Exception as e:
        log.status = "failed"
        log.error_message = str(e)
        db.commit()
    finally:
        db.close()