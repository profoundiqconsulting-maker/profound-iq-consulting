"""Curriculum-Aware, Permission-Aware RAG Service.

Provides retrieval-augmented generation with:
- Curriculum framework awareness (CBE, CBET, University)
- Multi-source document retrieval (official curriculum, course content, lessons, teacher resources, uploaded docs)
- Permission-aware access control (multi-tenant isolation)
- Source metadata tracking in MySQL
- Integration with existing ChromaDB vector store
"""

import hashlib
import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import SessionLocal
from app.models import (
    AiAccessControl,
    AiContentSourceClassification,
    AiCbeLearningArea,
    AiCbeLearningOutcome,
    AiCbeStrand,
    AiCbeSubStrand,
    AiDocumentCollection,
    AiDocumentChunk,
    AiDocumentUpload,
    InsertAiAccessControl,
)
from app.services.ai_service import AIService, AIResponse, AIRequest, ModelConfig
from app.services.ai_service import get_ai_service as get_ai_service_func
from app.services.chroma_client import (
    chroma_delete_collection,
    chroma_ensure_collection,
    chroma_query,
    chroma_upsert,
)
from app.services.embedding import generate_embeddings, generate_single_embedding

settings = get_settings()
logger = logging.getLogger(__name__)


# ===== RAG Configuration =====

class RAGConfig(BaseModel):
    """Configuration for RAG retrieval."""
    n_results: int = 5
    similarity_threshold: float = 0.7
    max_context_tokens: int = 3000
    include_sources: bool = True
    respect_permissions: bool = True


class RetrievedChunk(BaseModel):
    """A retrieved document chunk with metadata."""
    chunk_id: str
    content: str
    source_type: str  # 'curriculum', 'course_lesson', 'document', 'teacher_resource', 'institutional'
    source_id: str
    source_name: str
    framework_type: Optional[str] = None
    education_level: Optional[str] = None
    learning_area: Optional[str] = None
    relevance_score: float
    metadata: Dict[str, Any] = {}


class RAGResult(BaseModel):
    """Result of a RAG retrieval operation."""
    query: str
    chunks: List[RetrievedChunk]
    total_chunks: int
    collections_searched: List[str]
    permission_filtered: bool
    context_block: str  # Formatted context for LLM prompt


# ===== Permission Service =====

class RAGPermissionService:
    """Checks access permissions for RAG retrieval."""

    def __init__(self, db: Session, user_open_id: str):
        self.db = db
        self.user_open_id = user_open_id

    def can_access_resource(
        self,
        resource_type: str,
        resource_id: str,
        institution_id: Optional[int] = None,
        course_slug: Optional[str] = None,
    ) -> bool:
        """Check if the current user can access a specific resource."""
        # Owner always has access
        access = (
            self.db.query(AiAccessControl)
            .filter(
                AiAccessControl.resource_type == resource_type,
                AiAccessControl.resource_id == resource_id,
            )
            .first()
        )

        if not access:
            # No explicit access control = public/default
            return True

        # Check access level
        if access.access_level == "public":
            return True

        if access.access_level == "private":
            return access.user_open_id == self.user_open_id

        if access.access_level == "owner":
            return access.user_open_id == self.user_open_id

        if access.access_level == "institution":
            if institution_id and access.institution_id == institution_id:
                return True
            return False

        if access.access_level == "course":
            if course_slug and access.course_slug == course_slug:
                return True
            return False

        return False

    def filter_chunks_by_permission(
        self,
        chunks: List[Dict[str, Any]],
        user_institution_id: Optional[int] = None,
        user_course_slug: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Filter chunks based on user permissions."""
        filtered = []
        for chunk in chunks:
            metadata = chunk.get("metadata", {})
            resource_type = metadata.get("resource_type", "document")
            resource_id = metadata.get("resource_id", "")

            if self.can_access_resource(
                resource_type=resource_type,
                resource_id=resource_id,
                institution_id=user_institution_id,
                course_slug=user_course_slug,
            ):
                filtered.append(chunk)

        return filtered


# ===== RAG Service =====

class RAGService:
    """Curriculum-aware, permission-aware RAG service."""

    def __init__(
        self,
        db: Session,
        user_open_id: str,
        ai_service: Optional[AIService] = None,
    ):
        self.db = db
        self.user_open_id = user_open_id
        self.ai_service = ai_service
        self.permission_service = RAGPermissionService(db, user_open_id)
        self._chroma_client_initialized = False

    async def _ensure_ai_service(self):
        if self.ai_service is None:
            self.ai_service = await get_ai_service_func(self.db, self.user_open_id)

    # ===== Collection Management =====

    def _get_collection_name(
        self,
        source_type: str,
        source_id: str,
        institution_id: Optional[int] = None,
    ) -> str:
        """Generate a ChromaDB collection name for a source."""
        # Use a hash of the source identifier to avoid name collisions
        source_hash = hashlib.md5(
            f"{source_type}:{source_id}:{institution_id or ''}".encode()
        ).hexdigest()[:12]
        return f"{settings.chroma_collection_prefix}{source_type}_{source_hash}"

    async def ensure_collection(
        self,
        source_type: str,
        source_id: str,
        institution_id: Optional[int] = None,
    ) -> str:
        """Ensure a ChromaDB collection exists for a source."""
        collection_name = self._get_collection_name(
            source_type, source_id, institution_id
        )
        await chroma_ensure_collection(collection_name)
        return collection_name

    # ===== Document Ingestion =====

    async def ingest_document(
        self,
        document_upload_id: int,
        chunks: List[Dict[str, Any]],
        embeddings: List[List[float]],
        metadatas: List[Dict[str, Any]],
    ) -> int:
        """Ingest document chunks into ChromaDB and MySQL."""
        from app.models import AiDocumentChunk, InsertAiDocumentChunk

        # Get document upload record
        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(AiDocumentUpload.id == document_upload_id)
            .first()
        )
        if not doc_upload:
            raise ValueError(f"Document upload {document_upload_id} not found")

        collection_name = await self.ensure_collection(
            source_type="document",
            source_id=str(document_upload_id),
            institution_id=doc_upload.institution_id,
        )

        # Upsert to ChromaDB
        ids = [f"doc_{document_upload_id}_chunk_{i}" for i in range(len(chunks))]
        await chroma_upsert(
            collection=collection_name,
            ids=ids,
            documents=[c["content"] for c in chunks],
            embeddings=embeddings,
            metadatas=metadatas,
        )

        # Store in MySQL
        chunk_records = []
        for i, (chunk, embedding, metadata) in enumerate(
            zip(chunks, embeddings, metadatas)
        ):
            chunk_record = AiDocumentChunk(
                collection_id=doc_upload.collection_id or 0,
                document_id=str(document_upload_id),
                chunk_index=i,
                content=chunk["content"],
                chroma_id=ids[i],
                metadata=metadata,
            )
            chunk_records.append(chunk_record)

        self.db.add_all(chunk_records)

        # Update upload status
        doc_upload.indexed_chunks = len(chunks)
        doc_upload.processing_status = "ready"
        doc_upload.indexed_at = datetime.now(timezone.utc)
        self.db.commit()

        return len(chunks)

    # ===== Retrieval =====

    async def retrieve(
        self,
        query: str,
        config: RAGConfig,
        source_types: Optional[List[str]] = None,
        institution_id: Optional[int] = None,
        course_slug: Optional[str] = None,
        curriculum_context: Optional[Dict[str, Any]] = None,
        user_institution_id: Optional[int] = None,
        user_course_slug: Optional[str] = None,
    ) -> RAGResult:
        """Retrieve relevant chunks for a query with curriculum and permission awareness."""
        await self._ensure_ai_service()

        # Generate query embedding
        query_embedding = await generate_single_embedding(query)

        # Determine collections to search
        collections_to_search = await self._discover_collections(
            source_types=source_types,
            institution_id=institution_id,
            course_slug=course_slug,
            curriculum_context=curriculum_context,
        )

        # Search each collection
        all_chunks: List[Dict[str, Any]] = []
        collections_searched = []

        for collection_name, source_info in collections_to_search:
            try:
                result = await chroma_query(
                    collection=collection_name,
                    query_embedding=query_embedding,
                    n_results=config.n_results,
                    include=["documents", "metadatas", "distances"],
                )

                documents = result.get("documents", [[]])[0]
                metadatas = result.get("metadatas", [[]])[0]
                distances = result.get("distances", [[]])[0]

                for i, (doc, meta, dist) in enumerate(zip(documents, metadatas, distances)):
                    # Convert distance to relevance score (1 - normalized distance)
                    relevance_score = max(0.0, 1.0 - (dist or 0.0))
                    if relevance_score < config.similarity_threshold:
                        continue

                    all_chunks.append({
                        "content": doc,
                        "metadata": meta or {},
                        "relevance_score": relevance_score,
                        "collection": collection_name,
                        "source_info": source_info,
                    })

                collections_searched.append(collection_name)

            except Exception as e:
                logger.warning(
                    f"RAG retrieval failed for collection {collection_name}: {e}"
                )
                continue

        # Apply permission filtering
        permission_filtered = False
        if config.respect_permissions:
            original_count = len(all_chunks)
            all_chunks = self.permission_service.filter_chunks_by_permission(
                all_chunks,
                user_institution_id=user_institution_id,
                user_course_slug=user_course_slug,
            )
            if len(all_chunks) < original_count:
                permission_filtered = True

        # Sort by relevance and limit
        all_chunks.sort(key=lambda x: x["relevance_score"], reverse=True)
        all_chunks = all_chunks[: config.n_results]

        # Build result chunks
        result_chunks = []
        for chunk in all_chunks:
            meta = chunk["metadata"]
            result_chunks.append(
                RetrievedChunk(
                    chunk_id=meta.get("chroma_id", ""),
                    content=chunk["content"],
                    source_type=meta.get("resource_type", "unknown"),
                    source_id=meta.get("resource_id", ""),
                    source_name=meta.get("source_name", "Unknown"),
                    framework_type=meta.get("framework_type"),
                    education_level=meta.get("education_level"),
                    learning_area=meta.get("learning_area"),
                    relevance_score=chunk["relevance_score"],
                    metadata=meta,
                )
            )

        # Build context block
        context_block = self._build_context_block(result_chunks)

        return RAGResult(
            query=query,
            chunks=result_chunks,
            total_chunks=len(result_chunks),
            collections_searched=collections_searched,
            permission_filtered=permission_filtered,
            context_block=context_block,
        )

    async def _discover_collections(
        self,
        source_types: Optional[List[str]] = None,
        institution_id: Optional[int] = None,
        course_slug: Optional[str] = None,
        curriculum_context: Optional[Dict[str, Any]] = None,
    ) -> List[Tuple[str, Dict[str, Any]]]:
        """Discover ChromaDB collections to search based on context."""
        collections = []

        # If no source types specified, search all accessible collections
        if not source_types:
            source_types = ["document", "course_lesson", "curriculum", "teacher_resource"]

        for source_type in source_types:
            if source_type == "document":
                # Search document collections for this user/institution
                query = self.db.query(AiDocumentCollection)
                if institution_id:
                    query = query.filter(
                        AiDocumentCollection.institution_id == institution_id
                    )
                collections_list = query.all()
                for coll in collections_list:
                    collection_name = f"{settings.chroma_collection_prefix}doc_{coll.id}"
                    collections.append(
                        (collection_name, {
                            "type": "document",
                            "id": coll.id,
                            "name": coll.name,
                            "institution_id": coll.institution_id,
                        })
                    )

            elif source_type == "course_lesson":
                # Search course lesson collections
                if course_slug:
                    collection_name = (
                        f"{settings.chroma_collection_prefix}{course_slug}"
                    )
                    collections.append(
                        (collection_name, {
                            "type": "course_lesson",
                            "id": course_slug,
                            "name": course_slug,
                            "course_slug": course_slug,
                        })
                    )

            elif source_type == "curriculum" and curriculum_context:
                # Search curriculum-specific collections
                framework_type = curriculum_context.get("framework_type", "")
                version_id = curriculum_context.get("framework_version_id")
                if framework_type and version_id:
                    collection_name = (
                        f"{settings.chroma_collection_prefix}"
                        f"curr_{framework_type}_{version_id}"
                    )
                    collections.append(
                        (collection_name, {
                            "type": "curriculum",
                            "id": version_id,
                            "name": f"{framework_type} v{version_id}",
                            "framework_type": framework_type,
                        })
                    )

        return collections

    def _build_context_block(
        self,
        chunks: List[RetrievedChunk],
    ) -> str:
        """Build a formatted context block from retrieved chunks."""
        if not chunks:
            return ""

        parts = ["\nRelevant source material:"]
        for i, chunk in enumerate(chunks, 1):
            source_line = f"[{i}] {chunk.source_name}"
            if chunk.framework_type:
                source_line += f" ({chunk.framework_type}"
                if chunk.education_level:
                    source_line += f", {chunk.education_level}"
                if chunk.learning_area:
                    source_line += f", {chunk.learning_area}"
                source_line += ")"
            parts.append(source_line)
            parts.append(f"    {chunk.content}")
            parts.append("")

        return "\n".join(parts)

    # ===== Augmented Generation =====

    async def generate_with_rag(
        self,
        query: str,
        system_prompt: str,
        config: RAGConfig,
        source_types: Optional[List[str]] = None,
        institution_id: Optional[int] = None,
        course_slug: Optional[str] = None,
        curriculum_context: Optional[Dict[str, Any]] = None,
        user_institution_id: Optional[int] = None,
        user_course_slug: Optional[str] = None,
        model_config: Optional[ModelConfig] = None,
        history: Optional[List[Dict[str, str]]] = None,
    ) -> Tuple[AIResponse, RAGResult]:
        """Perform RAG: retrieve context, then generate response."""
        await self._ensure_ai_service()

        # Step 1: Retrieve relevant context
        rag_result = await self.retrieve(
            query=query,
            config=config,
            source_types=source_types,
            institution_id=institution_id,
            course_slug=course_slug,
            curriculum_context=curriculum_context,
            user_institution_id=user_institution_id,
            user_course_slug=user_course_slug,
        )

        # Step 2: Build augmented prompt
        context_block = rag_result.context_block
        augmented_system_prompt = system_prompt
        if context_block:
            augmented_system_prompt += context_block

        # Step 3: Build messages
        messages = []
        if augmented_system_prompt != system_prompt:
            messages.append({"role": "system", "content": augmented_system_prompt})
        else:
            messages.append({"role": "system", "content": system_prompt})

        if history:
            messages.extend(history)

        messages.append({"role": "user", "content": query})

        # Step 4: Generate response
        if model_config is None:
            model_config = ModelConfig(
                provider="openai",
                model_name=settings.chat_model,
                model_type="chat",
                max_tokens=1500,
                temperature=0.7,
            )

        ai_request = AIRequest(
            messages=messages,
            model_config=model_config,
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        # Step 5: Add source attribution to response
        if config.include_sources and rag_result.chunks:
            sources_section = "\n\nSources:\n"
            for i, chunk in enumerate(rag_result.chunks, 1):
                sources_section += (
                    f"{i}. {chunk.source_name}"
                )
                if chunk.framework_type:
                    sources_section += f" ({chunk.framework_type}"
                    if chunk.education_level:
                        sources_section += f", {chunk.education_level}"
                    if chunk.learning_area:
                        sources_section += f", {chunk.learning_area}"
                    sources_section += ")"
                sources_section += "\n"
            ai_response.content += sources_section

        return ai_response, rag_result


# ===== Convenience Function =====

async def get_rag_service(
    db: Session,
    user_open_id: str,
) -> RAGService:
    """Get a RAG service instance."""
    ai_service = await get_ai_service_func(db, user_open_id)
    return RAGService(db=db, user_open_id=user_open_id, ai_service=ai_service)

