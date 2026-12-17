"""AI Document Tutor Service.

Provides document-based AI tutoring with:
- PDF, DOCX, TXT document Q&A with source citations
- Document summaries, key-point extraction
- Flashcards, practice questions, revision notes from documents
- Concept explanations grounded in document content
- Permission-aware access (only documents the user owns/has access to)
- Source citation tracking (page numbers, sections, headings)
- Clear distinction between document content and AI explanations
"""

import hashlib
import json
import logging
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import (
    AiAccessControl,
    AiDocumentChunk,
    AiDocumentUpload,
    AiGovernanceLog,
)
from app.services.ai_service import AIService, AIRequest, ModelConfig
from app.services.ai_service import get_ai_service as get_ai_service_func
from app.services.rag_service import RAGService, RAGConfig, get_rag_service as get_rag_service_func
from app.services.ai_governance import AIGovernanceService, get_governance_service

settings = get_settings()
logger = logging.getLogger(__name__)


# ===== Document Tutor Modes =====

DOCUMENT_TUTOR_MODES = {
    "document_qa": {
        "label": "Document Q&A",
        "description": "Ask questions about your uploaded document",
        "prompt_template_key": "doc_qa",
    },
    "document_summary": {
        "label": "Document Summary",
        "description": "Generate a summary of the entire document",
        "prompt_template_key": "doc_summary",
    },
    "key_points": {
        "label": "Key Points",
        "description": "Extract key points from the document",
        "prompt_template_key": "doc_key_points",
    },
    "document_flashcards": {
        "label": "Document Flashcards",
        "description": "Create flashcards from document content",
        "prompt_template_key": "doc_flashcards",
    },
    "document_practice": {
        "label": "Document Practice Questions",
        "description": "Create practice questions from document content",
        "prompt_template_key": "doc_practice_questions",
    },
    "document_revision": {
        "label": "Document Revision Notes",
        "description": "Create revision notes from document content",
        "prompt_template_key": "doc_revision_notes",
    },
    "document_concept": {
        "label": "Document Concept Explanation",
        "description": "Explain a concept from the document",
        "prompt_template_key": "doc_concept_explanation",
    },
}


# ===== Document Tutor Service =====

class AiDocumentTutorService:
    """Core AI Document Tutor service."""

    def __init__(
        self,
        db: Session,
        user_open_id: str,
        ai_service: Optional[AIService] = None,
        rag_service: Optional[RAGService] = None,
        governance_service: Optional[AIGovernanceService] = None,
    ):
        self.db = db
        self.user_open_id = user_open_id
        self.ai_service = ai_service
        self.rag_service = rag_service
        self.governance_service = governance_service

    async def _ensure_services(self):
        if self.ai_service is None:
            self.ai_service = await get_ai_service_func(self.db, self.user_open_id)
        if self.rag_service is None:
            self.rag_service = RAGService(
                db=self.db,
                user_open_id=self.user_open_id,
                ai_service=self.ai_service,
            )
        if self.governance_service is None:
            self.governance_service = get_governance_service(self.db)

    # ===== Document Management =====

    async def list_user_documents(
        self,
        institution_id: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        """List documents accessible to the current user."""
        query = self.db.query(AiDocumentUpload).filter(
            AiDocumentUpload.user_open_id == self.user_open_id
        )

        if institution_id:
            query = query.filter(
                AiDocumentUpload.institution_id == institution_id
            )

        documents = query.order_by(AiDocumentUpload.created_at.desc()).all()

        return [
            {
                "document_id": d.id,
                "filename": d.original_filename,
                "file_type": d.file_type,
                "file_size": d.file_size,
                "processing_status": d.processing_status,
                "total_chunks": d.total_chunks,
                "indexed_chunks": d.indexed_chunks,
                "malware_scan_result": d.malware_scan_result,
                "created_at": d.created_at.isoformat() if d.created_at else None,
                "indexed_at": d.indexed_at.isoformat() if d.indexed_at else None,
                "institution_id": d.institution_id,
                "collection_id": d.collection_id,
                "is_ready": d.processing_status == "ready",
            }
            for d in documents
        ]

    async def get_document_chunks(
        self,
        document_id: int,
        limit: int = 50,
        offset: int = 0,
    ) -> List[Dict[str, Any]]:
        """Get chunks for a specific document."""
        # Verify ownership
        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(
                AiDocumentUpload.id == document_id,
                AiDocumentUpload.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not doc_upload:
            raise ValueError("Document not found or not accessible")

        chunks = (
            self.db.query(AiDocumentChunk)
            .filter(AiDocumentChunk.document_id == str(document_id))
            .order_by(AiDocumentChunk.chunk_index.asc())
            .offset(offset)
            .limit(limit)
            .all()
        )

        return [
            {
                "chunk_id": c.id,
                "chunk_index": c.chunk_index,
                "content": c.content,
                "chroma_id": c.chroma_id,
                "metadata": c.metadata or {},
            }
            for c in chunks
        ]

    async def delete_document(
        self,
        document_id: int,
    ) -> bool:
        """Delete a document and all its chunks."""
        from app.services.document_processor import DocumentProcessor

        processor = DocumentProcessor(
            db=self.db,
            user_open_id=self.user_open_id,
            ai_service=self.ai_service,
            rag_service=self.rag_service,
        )
        return await processor.delete_document(document_id)

    # ===== Document Q&A =====

    async def ask_document_question(
        self,
        document_id: int,
        question: str,
        n_results: int = 5,
        similarity_threshold: float = 0.6,
    ) -> Dict[str, Any]:
        """Ask a question about a specific document with source citations."""
        await self._ensure_services()

        # Verify document ownership and access
        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(
                AiDocumentUpload.id == document_id,
                AiDocumentUpload.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not doc_upload:
            raise ValueError("Document not found or not accessible")

        if doc_upload.processing_status != "ready":
            raise ValueError(
                f"Document is not ready for querying. Status: {doc_upload.processing_status}"
            )

        # Retrieve relevant chunks from this specific document
        rag_config = RAGConfig(
            n_results=n_results,
            similarity_threshold=similarity_threshold,
            include_sources=True,
            respect_permissions=True,
        )

        # Query only this document's collection
        collection_name = f"{settings.chroma_collection_prefix}doc_{document_id}"

        # Generate query embedding
        query_embedding = await self.rag_service._ensure_services() or None
        from app.services.embedding import generate_single_embedding
        query_embedding = await generate_single_embedding(question)

        from app.services.chroma_client import chroma_query
        result = await chroma_query(
            collection=collection_name,
            query_embedding=query_embedding,
            n_results=n_results,
            include=["documents", "metadatas", "distances"],
        )

        documents_list = result.get("documents", [[]])[0]
        metadatas = result.get("metadatas", [[]])[0]
        distances = result.get("distances", [[]])[0]

        # Build retrieved chunks with source citations
        retrieved_chunks = []
        for i, (doc, meta, dist) in enumerate(zip(documents_list, metadatas, distances)):
            relevance_score = max(0.0, 1.0 - (dist or 0.0))
            if relevance_score < similarity_threshold:
                continue

            # Extract source citation info from metadata
            source_citation = self._build_source_citation(meta or {})

            retrieved_chunks.append({
                "chunk_index": (meta or {}).get("chunk_index", i),
                "content": doc,
                "relevance_score": relevance_score,
                "source_citation": source_citation,
                "metadata": meta or {},
            })

        # Sort by relevance
        retrieved_chunks.sort(key=lambda x: x["relevance_score"], reverse=True)

        # Build context block with document-specific citations
        context_blocks = []
        for i, chunk in enumerate(retrieved_chunks, 1):
            citation = chunk["source_citation"]
            context_blocks.append(
                f"[{i}] {citation}\n{chunk['content']}"
            )

        context_block = "\n\n".join(context_blocks)

        # Build system prompt for document Q&A
        system_prompt = self._build_document_qa_system_prompt(
            document_name=doc_upload.original_filename,
            document_type=doc_upload.file_type,
        )

        # Add context
        if context_block:
            system_prompt += f"\n\n{context_block}"

        # Build messages
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": question},
        ]

        # Generate AI response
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

        # Run governance validation
        validation = await self.governance_service.validate_response(
            response_content=ai_response.content,
            validator_types=["grounding", "factuality", "bias", "safety"],
            context=context_block,
            sources=[
                {
                    "content": c["content"],
                    "source_name": doc_upload.original_filename,
                    "relevance_score": c["relevance_score"],
                }
                for c in retrieved_chunks[:3]
            ],
        )

        # Apply safety safeguards
        if validation["overall_result"] == "failed":
            ai_response.content = (
                "I'm unable to answer that question about this document at this time. "
                "Please review the document directly or consult your instructor."
            )
        elif validation["hallucination_risk"] == "high":
            ai_response.content += (
                "\n\n*Note: Some content may need verification against the original document.*"
            )

        # Log governance
        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="document_qa",
            target_type="document",
            target_id=str(document_id),
            model_used=ai_response.model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[
                {
                    "source": doc_upload.original_filename,
                    "relevance": c["relevance_score"],
                    "citation": c["source_citation"],
                }
                for c in retrieved_chunks
            ],
            hallucination_risk=validation["hallucination_risk"],
            validation_status=validation["overall_result"],
        )

        return {
            "document_id": document_id,
            "document_name": doc_upload.original_filename,
            "question": question,
            "answer": ai_response.content,
            "model": ai_response.model,
            "sources": retrieved_chunks,
            "validation": {
                "overall_result": validation["overall_result"],
                "confidence_score": validation["confidence_score"],
                "hallucination_risk": validation["hallucination_risk"],
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

    # ===== Document Summary =====

    async def summarize_document(
        self,
        document_id: int,
        max_length: int = 500,
    ) -> Dict[str, Any]:
        """Generate a summary of the entire document."""
        await self._ensure_services()

        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(
                AiDocumentUpload.id == document_id,
                AiDocumentUpload.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not doc_upload:
            raise ValueError("Document not found or not accessible")

        # Get all chunks for the document
        chunks = await self.get_document_chunks(document_id, limit=100)

        if not chunks:
            raise ValueError("No content found in document")

        # Combine chunk content
        full_content = "\n\n".join(
            f"[Chunk {c['chunk_index']}] {c['content']}" for c in chunks
        )

        # Truncate if too long
        if len(full_content) > 8000:
            full_content = full_content[:8000] + "..."

        # Build system prompt
        system_prompt = f"""You are an expert document summarizer.

Document: {doc_upload.original_filename}
Type: {doc_upload.file_type}
Size: {doc_upload.file_size} bytes

TASK: Generate a comprehensive summary of this document in {max_length} words or less.

PRINCIPLES:
1. Capture the main thesis and key arguments
2. Include important facts, figures, and dates
3. Maintain the document's structure and flow
4. Use clear, concise language
5. Organize with headings where appropriate
6. Do not add information not present in the document
7. Mark AI-generated insights with [AI] prefix

OUTPUT:
- Title
- Executive summary (2-3 sentences)
- Key sections with bullet points
- Conclusion
"""

        messages = [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": f"Please summarize this document:\n\n{full_content}",
            },
        ]

        model_config = ModelConfig(
            provider="openai",
            model_name=settings.chat_model,
            model_type="chat",
            max_tokens=1500,
            temperature=0.5,
        )

        ai_request = AIRequest(
            messages=messages,
            model_config=model_config,
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        # Run governance validation
        validation = await self.governance_service.validate_response(
            response_content=ai_response.content,
            validator_types=["grounding", "factuality"],
            context=full_content,
            sources=[
                {
                    "content": c["content"],
                    "source_name": doc_upload.original_filename,
                }
                for c in chunks[:5]
            ],
        )

        # Log governance
        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="document_summary",
            target_type="document",
            target_id=str(document_id),
            model_used=ai_response.model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[{"source": doc_upload.original_filename, "relevance": 1.0}],
            hallucination_risk=validation["hallucination_risk"],
            validation_status=validation["overall_result"],
        )

        return {
            "document_id": document_id,
            "document_name": doc_upload.original_filename,
            "summary": ai_response.content,
            "model": ai_response.model,
            "validation": {
                "overall_result": validation["overall_result"],
                "confidence_score": validation["confidence_score"],
                "hallucination_risk": validation["hallucination_risk"],
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

    # ===== Key Point Extraction =====

    async def extract_key_points(
        self,
        document_id: int,
        max_points: int = 10,
    ) -> Dict[str, Any]:
        """Extract key points from a document."""
        await self._ensure_services()

        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(
                AiDocumentUpload.id == document_id,
                AiDocumentUpload.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not doc_upload:
            raise ValueError("Document not found or not accessible")

        chunks = await self.get_document_chunks(document_id, limit=50)

        if not chunks:
            raise ValueError("No content found in document")

        full_content = "\n\n".join(
            f"[Chunk {c['chunk_index']}] {c['content']}" for c in chunks
        )

        if len(full_content) > 8000:
            full_content = full_content[:8000] + "..."

        system_prompt = f"""You are an expert at extracting key points from documents.

Document: {doc_upload.original_filename}
Type: {doc_upload.file_type}

TASK: Extract the {max_points} most important key points from this document.

PRINCIPLES:
1. Each key point should be a distinct, important idea from the document
2. Include supporting context where relevant
3. Use clear, concise language
4. Number the points in order of importance
5. Only include information present in the document
6. Mark any AI interpretation with [AI] prefix

OUTPUT:
- Numbered list of key points
- Brief explanation for each point
- Source reference (chunk number) for each point
"""

        messages = [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": f"Extract key points from this document:\n\n{full_content}",
            },
        ]

        model_config = ModelConfig(
            provider="openai",
            model_name=settings.chat_model,
            model_type="chat",
            max_tokens=1500,
            temperature=0.5,
        )

        ai_request = AIRequest(
            messages=messages,
            model_config=model_config,
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        validation = await self.governance_service.validate_response(
            response_content=ai_response.content,
            validator_types=["grounding", "factuality"],
            context=full_content,
            sources=[
                {
                    "content": c["content"],
                    "source_name": doc_upload.original_filename,
                }
                for c in chunks[:5]
            ],
        )

        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="document_key_points",
            target_type="document",
            target_id=str(document_id),
            model_used=ai_response.model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[{"source": doc_upload.original_filename, "relevance": 1.0}],
            hallucination_risk=validation["hallucination_risk"],
            validation_status=validation["overall_result"],
        )

        return {
            "document_id": document_id,
            "document_name": doc_upload.original_filename,
            "key_points": ai_response.content,
            "model": ai_response.model,
            "validation": {
                "overall_result": validation["overall_result"],
                "confidence_score": validation["confidence_score"],
                "hallucination_risk": validation["hallucination_risk"],
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

    # ===== Document Flashcards =====

    async def generate_document_flashcards(
        self,
        document_id: int,
        num_cards: int = 10,
    ) -> Dict[str, Any]:
        """Generate flashcards from document content."""
        await self._ensure_services()

        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(
                AiDocumentUpload.id == document_id,
                AiDocumentUpload.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not doc_upload:
            raise ValueError("Document not found or not accessible")

        chunks = await self.get_document_chunks(document_id, limit=50)

        if not chunks:
            raise ValueError("No content found in document")

        full_content = "\n\n".join(
            f"[Chunk {c['chunk_index']}] {c['content']}" for c in chunks
        )

        if len(full_content) > 8000:
            full_content = full_content[:8000] + "..."

        system_prompt = f"""You are an expert at creating educational flashcards from documents.

Document: {doc_upload.original_filename}
Type: {doc_upload.file_type}

TASK: Create {num_cards} flashcards from this document content.

PRINCIPLES:
1. Each flashcard has a clear question and a concise answer
2. Questions should test understanding, not just memorization
3. Cover the most important topics from the document
4. Use clear, unambiguous language
5. Only include information present in the document
6. Format as Q&A pairs

OUTPUT FORMAT:
Flashcard 1:
Q: [question]
A: [answer]
Source: [chunk number]

Flashcard 2:
Q: [question]
A: [answer]
Source: [chunk number]
...

"""

        messages = [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": f"Create flashcards from this document:\n\n{full_content}",
            },
        ]

        model_config = ModelConfig(
            provider="openai",
            model_name=settings.chat_model,
            model_type="chat",
            max_tokens=2000,
            temperature=0.6,
        )

        ai_request = AIRequest(
            messages=messages,
            model_config=model_config,
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        validation = await self.governance_service.validate_response(
            response_content=ai_response.content,
            validator_types=["grounding", "factuality"],
            context=full_content,
            sources=[
                {
                    "content": c["content"],
                    "source_name": doc_upload.original_filename,
                }
                for c in chunks[:5]
            ],
        )

        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="document_flashcards",
            target_type="document",
            target_id=str(document_id),
            model_used=ai_response.model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[{"source": doc_upload.original_filename, "relevance": 1.0}],
            hallucination_risk=validation["hallucination_risk"],
            validation_status=validation["overall_result"],
        )

        return {
            "document_id": document_id,
            "document_name": doc_upload.original_filename,
            "flashcards": ai_response.content,
            "model": ai_response.model,
            "validation": {
                "overall_result": validation["overall_result"],
                "confidence_score": validation["confidence_score"],
                "hallucination_risk": validation["hallucination_risk"],
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

    # ===== Document Practice Questions =====

    async def generate_document_practice_questions(
        self,
        document_id: int,
        num_questions: int = 10,
    ) -> Dict[str, Any]:
        """Generate practice questions from document content."""
        await self._ensure_services()

        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(
                AiDocumentUpload.id == document_id,
                AiDocumentUpload.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not doc_upload:
            raise ValueError("Document not found or not accessible")

        chunks = await self.get_document_chunks(document_id, limit=50)

        if not chunks:
            raise ValueError("No content found in document")

        full_content = "\n\n".join(
            f"[Chunk {c['chunk_index']}] {c['content']}" for c in chunks
        )

        if len(full_content) > 8000:
            full_content = full_content[:8000] + "..."

        system_prompt = f"""You are an expert at creating practice questions from documents.

Document: {doc_upload.original_filename}
Type: {doc_upload.file_type}

TASK: Create {num_questions} practice questions from this document content.

PRINCIPLES:
1. Mix question types: multiple choice, short answer, true/false, essay
2. Questions should test understanding, not just recall
3. Cover the most important topics from the document
4. Include answers with brief explanations
5. Only include information present in the document
6. Mark AI-generated questions with [AI] prefix

OUTPUT FORMAT:
Question 1 (Multiple Choice):
Q: [question]
Options: A) [option] B) [option] C) [option] D) [option]
Answer: [correct option]
Explanation: [brief explanation]
Source: [chunk number]

Question 2 (Short Answer):
Q: [question]
Answer: [answer]
Source: [chunk number]
...

"""

        messages = [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": f"Create practice questions from this document:\n\n{full_content}",
            },
        ]

        model_config = ModelConfig(
            provider="openai",
            model_name=settings.chat_model,
            model_type="chat",
            max_tokens=2000,
            temperature=0.6,
        )

        ai_request = AIRequest(
            messages=messages,
            model_config=model_config,
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        validation = await self.governance_service.validate_response(
            response_content=ai_response.content,
            validator_types=["grounding", "factuality"],
            context=full_content,
            sources=[
                {
                    "content": c["content"],
                    "source_name": doc_upload.original_filename,
                }
                for c in chunks[:5]
            ],
        )

        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="document_practice_questions",
            target_type="document",
            target_id=str(document_id),
            model_used=ai_response.model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[{"source": doc_upload.original_filename, "relevance": 1.0}],
            hallucination_risk=validation["hallucination_risk"],
            validation_status=validation["overall_result"],
        )

        return {
            "document_id": document_id,
            "document_name": doc_upload.original_filename,
            "practice_questions": ai_response.content,
            "model": ai_response.model,
            "validation": {
                "overall_result": validation["overall_result"],
                "confidence_score": validation["confidence_score"],
                "hallucination_risk": validation["hallucination_risk"],
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

    # ===== Document Revision Notes =====

    async def generate_document_revision_notes(
        self,
        document_id: int,
    ) -> Dict[str, Any]:
        """Generate revision notes from document content."""
        await self._ensure_services()

        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(
                AiDocumentUpload.id == document_id,
                AiDocumentUpload.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not doc_upload:
            raise ValueError("Document not found or not accessible")

        chunks = await self.get_document_chunks(document_id, limit=50)

        if not chunks:
            raise ValueError("No content found in document")

        full_content = "\n\n".join(
            f"[Chunk {c['chunk_index']}] {c['content']}" for c in chunks
        )

        if len(full_content) > 8000:
            full_content = full_content[:8000] + "..."

        system_prompt = f"""You are an expert at creating revision notes from documents.

Document: {doc_upload.original_filename}
Type: {doc_upload.file_type}

TASK: Create comprehensive revision notes from this document.

PRINCIPLES:
1. Organize by major themes or sections
2. Use clear headings and subheadings
3. Include key definitions, facts, and formulas
4. Use bullet points for readability
5. Include a "Quick Review" section at the end
6. Only include information present in the document
7. Mark AI-generated insights with [AI] prefix

OUTPUT FORMAT:
# Revision Notes: [Document Title]

## Overview
[Brief overview]

## Section 1: [Topic]
- Key point 1
- Key point 2
- Definition: [term] = [definition]

## Section 2: [Topic]
- Key point 1
- Key point 2

## Quick Review
- [ ] Item 1
- [ ] Item 2
- [ ] Item 3

Source references: [chunk numbers]
"""

        messages = [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": f"Create revision notes from this document:\n\n{full_content}",
            },
        ]

        model_config = ModelConfig(
            provider="openai",
            model_name=settings.chat_model,
            model_type="chat",
            max_tokens=2000,
            temperature=0.5,
        )

        ai_request = AIRequest(
            messages=messages,
            model_config=model_config,
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        validation = await self.governance_service.validate_response(
            response_content=ai_response.content,
            validator_types=["grounding", "factuality"],
            context=full_content,
            sources=[
                {
                    "content": c["content"],
                    "source_name": doc_upload.original_filename,
                }
                for c in chunks[:5]
            ],
        )

        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="document_revision_notes",
            target_type="document",
            target_id=str(document_id),
            model_used=ai_response.model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[{"source": doc_upload.original_filename, "relevance": 1.0}],
            hallucination_risk=validation["hallucination_risk"],
            validation_status=validation["overall_result"],
        )

        return {
            "document_id": document_id,
            "document_name": doc_upload.original_filename,
            "revision_notes": ai_response.content,
            "model": ai_response.model,
            "validation": {
                "overall_result": validation["overall_result"],
                "confidence_score": validation["confidence_score"],
                "hallucination_risk": validation["hallucination_risk"],
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

    # ===== Document Concept Explanation =====

    async def explain_document_concept(
        self,
        document_id: int,
        concept: str,
    ) -> Dict[str, Any]:
        """Explain a concept from the document."""
        await self._ensure_services()

        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(
                AiDocumentUpload.id == document_id,
                AiDocumentUpload.user_open_id == self.user_open_id,
            )
            .first()
        )
        if not doc_upload:
            raise ValueError("Document not found or not accessible")

        # First, try to find relevant chunks about this concept
        rag_config = RAGConfig(
            n_results=5,
            similarity_threshold=0.5,
            include_sources=True,
            respect_permissions=True,
        )

        collection_name = f"{settings.chroma_collection_prefix}doc_{document_id}"

        from app.services.embedding import generate_single_embedding
        query_embedding = await generate_single_embedding(concept)

        from app.services.chroma_client import chroma_query
        result = await chroma_query(
            collection=collection_name,
            query_embedding=query_embedding,
            n_results=5,
            include=["documents", "metadatas", "distances"],
        )

        documents_list = result.get("documents", [[]])[0]
        metadatas = result.get("metadatas", [[]])[0]
        distances = result.get("distances", [[]])[0]

        # Build context
        context_parts = []
        for i, (doc, meta, dist) in enumerate(zip(documents_list, metadatas, distances)):
            relevance_score = max(0.0, 1.0 - (dist or 0.0))
            if relevance_score < 0.4:
                continue
            citation = self._build_source_citation(meta or {})
            context_parts.append(f"[{i+1}] {citation}\n{doc}")

        context_block = "\n\n".join(context_parts) if context_parts else full_content[:2000]

        system_prompt = f"""You are an expert at explaining concepts from documents.

Document: {doc_upload.original_filename}
Type: {doc_upload.file_type}
Concept to explain: {concept}

TASK: Explain the concept "{concept}" based on the document content.

PRINCIPLES:
1. Base the explanation on document content where available
2. Use clear, accessible language
3. Include examples from the document if available
4. Distinguish between document content and AI-generated explanation
5. Mark AI-generated content with [AI] prefix
6. If the concept is not covered in the document, say so honestly
7. Include source citations

OUTPUT FORMAT:
- Definition (from document or AI)
- Explanation
- Examples (if available)
- Related concepts from document
- Source citations
"""

        # Add context from retrieval
        if context_block:
            system_prompt += f"\n\nRelevant document content:\n{context_block}"

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Explain the concept '{concept}' from this document."},
        ]

        model_config = ModelConfig(
            provider="openai",
            model_name=settings.chat_model,
            model_type="chat",
            max_tokens=1500,
            temperature=0.6,
        )

        ai_request = AIRequest(
            messages=messages,
            model_config=model_config,
        )

        ai_response = await self.ai_service.chat_completion(ai_request)

        validation = await self.governance_service.validate_response(
            response_content=ai_response.content,
            validator_types=["grounding", "factuality"],
            context=context_block,
            sources=[
                {
                    "content": doc,
                    "source_name": doc_upload.original_filename,
                }
                for doc in documents_list[:3]
            ],
        )

        self.governance_service.log_operation(
            user_open_id=self.user_open_id,
            action="document_concept_explanation",
            target_type="document",
            target_id=str(document_id),
            model_used=ai_response.model,
            prompt_tokens=ai_response.usage["prompt_tokens"],
            completion_tokens=ai_response.usage["completion_tokens"],
            total_tokens=ai_response.usage["total_tokens"],
            estimated_cost_usd=ai_response.estimated_cost_usd,
            source_attribution=[{"source": doc_upload.original_filename, "relevance": 1.0}],
            hallucination_risk=validation["hallucination_risk"],
            validation_status=validation["overall_result"],
        )

        return {
            "document_id": document_id,
            "document_name": doc_upload.original_filename,
            "concept": concept,
            "explanation": ai_response.content,
            "model": ai_response.model,
            "sources": [
                {
                    "content": doc,
                    "source_name": doc_upload.original_filename,
                    "relevance_score": max(0.0, 1.0 - (d or 0.0)),
                }
                for doc, d in zip(documents_list, distances)
            ],
            "validation": {
                "overall_result": validation["overall_result"],
                "confidence_score": validation["confidence_score"],
                "hallucination_risk": validation["hallucination_risk"],
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

    # ===== Helper Methods =====

    def _build_source_citation(self, metadata: Dict[str, Any]) -> str:
        """Build a source citation string from chunk metadata."""
        parts = []

        source_name = metadata.get("source_name", "Unknown Document")
        chunk_index = metadata.get("chunk_index", "")

        if source_name and source_name != "Unknown Document":
            parts.append(source_name)

        if chunk_index is not None:
            parts.append(f"Chunk {chunk_index}")

        # Try to extract page/section info from content metadata
        page = metadata.get("page")
        section = metadata.get("section")
        heading = metadata.get("heading")

        if page:
            parts.append(f"p. {page}")
        if section:
            parts.append(f"Section: {section}")
        if heading:
            parts.append(f"Heading: {heading}")

        return " | ".join(parts) if parts else "Unknown Source"
