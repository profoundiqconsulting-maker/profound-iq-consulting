"""Document Processing Pipeline — AI Tutor Module.

Implements the document processing workflow:

    Upload → Validate → Scan → Extract → Chunk → Embed → Index → Verify → Ready

Supports: PDF, DOCX, TXT (with architecture ready for PPTX, OCR, image processing).

All processing status is tracked in MySQL via ai_document_uploads table.
Access controls are enforced via ai_access_controls table for multi-tenant isolation.
"""

import hashlib
import logging
import mimetypes
import os
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from fastapi import UploadFile, HTTPException
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import AiDocumentUpload, InsertAiDocumentUpload
from app.services.rag_service import RAGService
from app.services.ai_service import AIService, ModelConfig

settings = get_settings()
logger = logging.getLogger(__name__)


# ===== Configuration =====

MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024  # 50 MB
ALLOWED_FILE_TYPES = {
    "application/pdf": "pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "text/plain": "txt",
    "application/vnd.ms-powerpoint": "pptx",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
}

CHUNK_SIZE_CHARS = 1500
CHUNK_OVERLAP_CHARS = 200

# Malware scanning: ClamAV socket path if available
CLAMAV_SOCKET = os.environ.get("CLAMAV_SOCKET", "")


# ===== Document Processor =====

class DocumentProcessor:
    """Handles the complete document processing pipeline."""

    def __init__(
        self,
        db: Session,
        user_open_id: str,
        ai_service: Optional[AIService] = None,
        rag_service: Optional[RAGService] = None,
    ):
        self.db = db
        self.user_open_id = user_open_id
        self.ai_service = ai_service
        self.rag_service = rag_service

    # ===== Stage 1: Upload & Validate =====

    async def validate_upload(
        self,
        file: UploadFile,
        institution_id: Optional[int] = None,
        collection_id: Optional[int] = None,
    ) -> Dict[str, Any]:
        """Validate an uploaded file before processing."""
        errors = []

        # Check filename
        if not file.filename:
            errors.append("No filename provided")

        # Check MIME type
        content_type = file.content_type or mimetypes.guess_type(file.filename or "")[0]
        if content_type not in ALLOWED_FILE_TYPES:
            errors.append(
                f"Unsupported file type: {content_type}. "
                f"Allowed: {', '.join(ALLOWED_FILE_TYPES.keys())}"
            )

        file_type = ALLOWED_FILE_TYPES.get(content_type, "unknown")

        # Check file size
        file_size = 0
        content = await file.read()
        file_size = len(content)
        await file.seek(0)  # Reset for later reading

        if file_size > MAX_FILE_SIZE_BYTES:
            errors.append(
                f"File too large: {file_size} bytes. "
                f"Maximum: {MAX_FILE_SIZE_BYTES} bytes (50 MB)"
            )

        if file_size == 0:
            errors.append("Empty file")

        # Check for malicious filenames
        if file.filename and (".." in file.filename or "/" in file.filename or "\\" in file.filename):
            errors.append("Invalid filename: path traversal characters not allowed")

        return {
            "valid": len(errors) == 0,
            "errors": errors,
            "content_type": content_type,
            "file_type": file_type,
            "file_size": file_size,
            "filename": file.filename or "",
            "institution_id": institution_id,
            "collection_id": collection_id,
        }

    # ===== Stage 2: Malware Scan =====

    async def scan_for_malware(
        self,
        content: bytes,
    ) -> Tuple[str, Optional[datetime]]:
        """Scan file content for malware using ClamAV if available."""
        if not CLAMAV_SOCKET:
            # No ClamAV configured - skip scan
            logger.warning("ClamAV not configured, skipping malware scan")
            return "skipped", None

        try:
            import socket
            sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
            sock.settimeout(30.0)
            sock.connect(CLAMAV_SOCKET)
            sock.sendall(b"zINSTREAM\0")
            sock.sendall(content)
            sock.shutdown(socket.SHUT_WR)

            response = b""
            while True:
                data = sock.recv(4096)
                if not data:
                    break
                response += data
            sock.close()

            response_str = response.decode("utf-8", errors="replace")
            if "FOUND" in response_str:
                return "infected", datetime.now(timezone.utc)
            elif "OK" in response_str or "Empty file" in response_str:
                return "clean", datetime.now(timezone.utc)
            else:
                return "skipped", datetime.now(timezone.utc)

        except Exception as e:
            logger.warning(f"Malware scan failed: {e}")
            return "skipped", None

    # ===== Stage 3: Text Extraction =====

    def extract_text(
        self,
        content: bytes,
        file_type: str,
        filename: str,
    ) -> str:
        """Extract text from a document based on its file type."""
        if file_type == "txt":
            return self._extract_txt(content)
        elif file_type == "pdf":
            return self._extract_pdf(content, filename)
        elif file_type == "docx":
            return self._extract_docx(content)
        elif file_type == "pptx":
            return self._extract_pptx(content)
        else:
            raise ValueError(f"Unsupported file type: {file_type}")

    def _extract_txt(self, content: bytes) -> str:
        """Extract text from a plain text file."""
        try:
            return content.decode("utf-8")
        except UnicodeDecodeError:
            return content.decode("latin-1")

    def _extract_pdf(self, content: bytes, filename: str) -> str:
        """Extract text from a PDF file."""
        try:
            import PyPDF2
            import io

            reader = PyPDF2.PdfReader(io.BytesIO(content))
            pages = []
            for page in reader.pages:
                try:
                    pages.append(page.extract_text() or "")
                except Exception:
                    pages.append("")
            return "\n\n".join(pages)
        except ImportError:
            logger.error("PyPDF2 not installed. Install with: pip install PyPDF2")
            raise HTTPException(
                status_code=501,
                detail="PDF text extraction not available. PyPDF2 library not installed.",
            )

    def _extract_docx(self, content: bytes) -> str:
        """Extract text from a DOCX file."""
        try:
            import docx
            import io

            doc = docx.Document(io.BytesIO(content))
            paragraphs = []
            for para in doc.paragraphs:
                if para.text.strip():
                    paragraphs.append(para.text)

            # Also extract tables
            for table in doc.tables:
                for row in table.rows:
                    cells = [cell.text for cell in row.cells]
                    paragraphs.append(" | ".join(cells))

            return "\n\n".join(paragraphs)
        except ImportError:
            logger.error("python-docx not installed. Install with: pip install python-docx")
            raise HTTPException(
                status_code=501,
                detail="DOCX text extraction not available. python-docx library not installed.",
            )

    def _extract_pptx(self, content: bytes) -> str:
        """Extract text from a PPTX file (architecture ready)."""
        try:
            from pptx import Presentation
            import io

            prs = Presentation(io.BytesIO(content))
            texts = []
            for slide in prs.slides:
                for shape in slide.shapes:
                    if hasattr(shape, "text") and shape.text.strip():
                        texts.append(shape.text)
            return "\n\n".join(texts)
        except ImportError:
            logger.error("python-pptx not installed. Install with: pip install python-pptx")
            raise HTTPException(
                status_code=501,
                detail="PPTX text extraction not available. python-pptx library not installed.",
            )

    # ===== Stage 4: Chunking =====

    def chunk_text(
        self,
        text: str,
        max_chars: int = CHUNK_SIZE_CHARS,
        overlap: int = CHUNK_OVERLAP_CHARS,
    ) -> List[str]:
        """Split text into overlapping chunks with sentence boundary awareness."""
        if not text or len(text) <= max_chars:
            return [text] if text else []

        chunks = []
        start = 0
        text_len = len(text)

        while start < text_len:
            end = min(start + max_chars, text_len)

            # Try to break at sentence boundary
            if end < text_len:
                # Look for sentence endings (. ! ?) followed by whitespace
                for marker in [". ", "! ", "? ", ".\n", "!\n", "?\n"]:
                    last_marker = text.rfind(marker, start, end)
                    if last_marker > start:
                        end = last_marker + len(marker)
                        break

            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)

            start = end - overlap
            if start >= text_len or start < 0:
                break

        return chunks

    # ===== Stage 5-7: Embed, Index =====

    async def embed_and_index(
        self,
        document_upload_id: int,
        chunks: List[str],
        metadatas: List[Dict[str, Any]],
    ) -> int:
        """Generate embeddings and index chunks into ChromaDB and MySQL."""
        await self._ensure_services()

        # Generate embeddings
        embeddings = await self.ai_service.embeddings(chunks)

        # Index via RAG service
        indexed_count = await self.rag_service.ingest_document(
            document_upload_id=document_upload_id,
            chunks=[{"content": c} for c in chunks],
            embeddings=embeddings,
            metadatas=metadatas,
        )

        return indexed_count

    # ===== Stage 8: Verify =====

    async def verify_indexing(
        self,
        document_upload_id: int,
    ) -> Dict[str, Any]:
        """Verify that document chunks are properly indexed."""
        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(AiDocumentUpload.id == document_upload_id)
            .first()
        )
        if not doc_upload:
            raise ValueError(f"Document upload {document_upload_id} not found")

        return {
            "document_id": document_upload_id,
            "total_chunks": doc_upload.total_chunks,
            "indexed_chunks": doc_upload.indexed_chunks,
            "processing_status": doc_upload.processing_status,
            "is_complete": doc_upload.processing_status == "ready"
            and doc_upload.indexed_chunks == doc_upload.total_chunks,
        }

    # ===== Stage 9: Full Pipeline =====

    async def process_upload(
        self,
        file: UploadFile,
        institution_id: Optional[int] = None,
        collection_id: Optional[int] = None,
        course_slug: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Run the complete document processing pipeline.

        Returns a dict with the document upload record and processing status.
        """
        # Stage 1: Validate
        validation = await self.validate_upload(file, institution_id, collection_id)
        if not validation["valid"]:
            return {
                "success": False,
                "stage": "validate",
                "errors": validation["errors"],
            }

        content = await file.read()
        file_type = validation["file_type"]
        file_size = validation["file_size"]
        filename = validation["filename"]
        original_filename = file.filename or ""

        # Stage 2: Scan for malware
        malware_result, scanned_at = await self.scan_for_malware(content)
        if malware_result == "infected":
            return {
                "success": False,
                "stage": "scan",
                "errors": ["Malware detected in uploaded file"],
                "malware_scan_result": malware_result,
            }

        # Stage 3: Extract text
        try:
            text = self.extract_text(content, file_type, filename)
        except HTTPException as e:
            return {
                "success": False,
                "stage": "extract",
                "errors": [e.detail],
            }
        except Exception as e:
            logger.error(f"Text extraction failed: {e}")
            return {
                "success": False,
                "stage": "extract",
                "errors": [str(e)],
            }

        if not text.strip():
            return {
                "success": False,
                "stage": "extract",
                "errors": ["No text content extracted from document"],
            }

        # Stage 4: Chunk
        chunks = self.chunk_text(text)

        # Stage 5-7: Embed and Index
        # Create document upload record first
        storage_key = f"documents/{self.user_open_id}/{hashlib.md5(content).hexdigest()[:12]}/{original_filename}"
        file_url = f"{settings.do_spaces_base_url or ''}/{storage_key}" if settings.do_spaces_base_url else storage_key

        doc_upload = AiDocumentUpload(
            user_open_id=self.user_open_id,
            institution_id=institution_id,
            collection_id=collection_id,
            filename=storage_key,
            original_filename=original_filename,
            file_type=file_type,
            file_size=file_size,
            file_url=file_url,
            storage_key=storage_key,
            mime_type=validation["content_type"],
            processing_status="indexing",
            total_chunks=len(chunks),
            indexed_chunks=0,
            malware_scan_result=malware_result,
            scanned_at=scanned_at,
            extracted_at=datetime.now(timezone.utc),
        )
        self.db.add(doc_upload)
        self.db.commit()
        self.db.refresh(doc_upload)

        # Build metadatas for chunks
        metadatas = []
        for i, chunk in enumerate(chunks):
            metadatas.append({
                "resource_type": "document",
                "resource_id": str(doc_upload.id),
                "chunk_index": i,
                "source_name": original_filename,
                "source_type": "document",
                "user_open_id": self.user_open_id,
                "institution_id": institution_id,
                "course_slug": course_slug,
                "framework_type": None,
                "education_level": None,
                "learning_area": None,
                "chunk_text": chunk[:200],  # Preview
            })

        try:
            indexed_count = await self.embed_and_index(
                document_upload_id=doc_upload.id,
                chunks=chunks,
                metadatas=metadatas,
            )
        except Exception as e:
            logger.error(f"Indexing failed: {e}")
            doc_upload.processing_status = "failed"
            doc_upload.error_message = str(e)
            self.db.commit()
            return {
                "success": False,
                "stage": "index",
                "errors": [str(e)],
                "document_upload_id": doc_upload.id,
            }

        # Stage 8: Verify
        verification = await self.verify_indexing(doc_upload.id)

        # Set up access control - owner has access
        from app.models import AiAccessControl
        access_control = AiAccessControl(
            resource_type="document",
            resource_id=str(doc_upload.id),
            access_level="owner",
            user_open_id=self.user_open_id,
            institution_id=institution_id,
            course_slug=course_slug,
            granted_by_open_id=self.user_open_id,
        )
        self.db.add(access_control)
        self.db.commit()

        return {
            "success": True,
            "stage": "ready",
            "document_upload_id": doc_upload.id,
            "filename": original_filename,
            "file_type": file_type,
            "file_size": file_size,
            "total_chunks": len(chunks),
            "indexed_chunks": indexed_count,
            "malware_scan_result": malware_result,
            "processing_status": doc_upload.processing_status,
            "verification": verification,
            "access_control_id": access_control.id,
        }

    # ===== Deletion & Re-indexing =====

    async def delete_document(
        self,
        document_upload_id: int,
    ) -> bool:
        """Delete a document and its chunks from ChromaDB and MySQL."""
        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(AiDocumentUpload.id == document_upload_id)
            .first()
        )
        if not doc_upload:
            return False

        # Verify ownership
        if doc_upload.user_open_id != self.user_open_id:
            raise PermissionError("Not authorized to delete this document")

        # Delete from ChromaDB
        collection_name = (
            f"{settings.chroma_collection_prefix}doc_{document_upload_id}"
        )
        try:
            from app.services.chroma_client import chroma_delete_collection
            await chroma_delete_collection(collection_name)
        except Exception as e:
            logger.warning(f"ChromaDB deletion failed: {e}")

        # Delete chunks from MySQL
        from app.models import AiDocumentChunk
        self.db.query(AiDocumentChunk).filter(
            AiDocumentChunk.document_id == str(document_upload_id)
        ).delete()

        # Delete access controls
        from app.models import AiAccessControl
        self.db.query(AiAccessControl).filter(
            AiAccessControl.resource_type == "document",
            AiAccessControl.resource_id == str(document_upload_id),
        ).delete()

        # Delete upload record
        self.db.delete(doc_upload)
        self.db.commit()

        return True

    async def reindex_document(
        self,
        document_upload_id: int,
    ) -> Dict[str, Any]:
        """Re-index a document (re-extract, re-chunk, re-embed)."""
        doc_upload = (
            self.db.query(AiDocumentUpload)
            .filter(AiDocumentUpload.id == document_upload_id)
            .first()
        )
        if not doc_upload:
            raise ValueError(f"Document upload {document_upload_id} not found")

        # Reset status
        doc_upload.processing_status = "reindexing"
        doc_upload.indexed_chunks = 0
        self.db.commit()

        # Delete old chunks from ChromaDB
        collection_name = (
            f"{settings.chroma_collection_prefix}doc_{document_upload_id}"
        )
        try:
            from app.services.chroma_client import chroma_delete_collection
            await chroma_delete_collection(collection_name)
        except Exception as e:
            logger.warning(f"ChromaDB deletion failed during reindex: {e}")

        # Delete old chunks from MySQL
        from app.models import AiDocumentChunk
        self.db.query(AiDocumentChunk).filter(
            AiDocumentChunk.document_id == str(document_upload_id)
        ).delete()
        self.db.commit()

        # We'd need the original file content to re-process.
        # In production, this would re-download from storage.
        # For now, return status indicating re-download needed.
        return {
            "document_id": document_upload_id,
            "status": "reindexing",
            "message": "Document queued for re-indexing. Original file required for re-extraction.",
        }

    async def _ensure_services(self):
        if self.ai_service is None:
            from app.services.ai_service import get_ai_service as get_ai_service_func
            self.ai_service = await get_ai_service_func(self.db, self.user_open_id)
        if self.rag_service is None:
            self.rag_service = RAGService(
                db=self.db,
                user_open_id=self.user_open_id,
                ai_service=self.ai_service,
            )


# ===== Convenience Function =====

async def get_document_processor(
    db: Session,
    user_open_id: str,
) -> DocumentProcessor:
    """Get a document processor instance."""
    from app.services.ai_service import get_ai_service as get_ai_service_func
    ai_service = await get_ai_service_func(db, user_open_id)
    rag_service = RAGService(
        db=db,
        user_open_id=user_open_id,
        ai_service=ai_service,
    )
    return DocumentProcessor(
        db=db,
        user_open_id=user_open_id,
        ai_service=ai_service,
        rag_service=rag_service,
    )
