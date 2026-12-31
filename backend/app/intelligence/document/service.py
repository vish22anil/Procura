"""
Document Ingestion Service.
Orchestrates proposal document extraction, relational persistence of document pages,
processing status transitions, and canonical audit log emissions.
"""

import uuid
from datetime import datetime, timezone
from pathlib import Path
from sqlalchemy.orm import Session

from pathlib import Path

from app.intelligence.document import ocr
from app.services import proposal_files
from app.models.proposal import Proposal
from app.models.document_page import DocumentPage
from app.intelligence.document.models import Document
from app.intelligence.document.ingestion import DocumentIngestor
from app.intelligence.document.exceptions import DocumentProcessingError
from app.services.audit_service import AuditService


class DocumentIngestionService:
    """
    Production-grade document processing service connecting raw files to relational persistence.
    """

    @classmethod
    def process_proposal_document(
        cls,
        db: Session,
        proposal_id: uuid.UUID,
    ) -> Document:
        """
        Execute end-to-end PDF ingestion for a staged proposal:
        1. Updates proposal state to 'processing' and records 'proposal_processing_started'.
        2. Parses PDF stream layout, text streams, and tables.
        3. Persists page-level representations in 'document_pages' table.
        4. Updates proposal metrics and records 'proposal_document_extracted' or 'proposal_processing_failed'.
        """
        proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
        if not proposal:
            raise ValueError(f"Proposal with ID '{proposal_id}' was not found.")

        proposal_files.restore_if_missing(db, proposal)

        # 1. Update status to 'processing' and emit audit event
        proposal.processing_status = "processing"
        proposal.processing_started_at = datetime.now(timezone.utc)
        proposal.processing_error = None
        db.commit()

        AuditService.log_event(
            db=db,
            project_id=proposal.project_id,
            event_type="proposal_processing_started",
            actor_id="document_ingestion_service",
            entity_type="proposal",
            entity_id=proposal.id,
            description=f"Started document extraction for proposal '{proposal.original_filename}'.",
            metadata={
                "filename": proposal.original_filename,
                "file_size": proposal.file_size,
                "sha256": proposal.checksum_sha256,
            },
        )

        # 2. Execute deterministic PDF parsing
        try:
            doc = DocumentIngestor.ingest_file(
                file_path=proposal.stored_filename,
                filename=proposal.original_filename,
                document_id=proposal.id,
            )

            # Scanned quotations have no text layer, so run OCR and read the result
            used_ocr = False
            if doc.status == "ocr_required":
                searchable = ocr.make_searchable(Path(proposal.stored_filename))
                if searchable:
                    doc = DocumentIngestor.ingest_bytes(
                        searchable, filename=proposal.original_filename, document_id=proposal.id
                    )
                    used_ocr = True

            # 3. Clean up any existing pages for idempotent re-runs
            db.query(DocumentPage).filter(DocumentPage.proposal_id == proposal.id).delete()

            # 4. Persist page-level representations
            for page_model in doc.pages:
                page_entity = DocumentPage(
                    proposal_id=proposal.id,
                    page_number=page_model.page_number,
                    width=page_model.width,
                    height=page_model.height,
                    extracted_text=page_model.extracted_text,
                    char_count=page_model.char_count,
                    word_count=page_model.word_count,
                    has_text=page_model.has_text,
                    tables_count=len(page_model.tables),
                    tables_json=[t.model_dump() for t in page_model.tables] if page_model.tables else None,
                    text_blocks_json=[b.model_dump() for b in page_model.text_blocks] if page_model.text_blocks else None,
                    extraction_method=page_model.extraction_method,
                    extraction_status=page_model.extraction_status,
                    error_message=page_model.error_message,
                )
                db.add(page_entity)

            # 5. Update proposal metadata
            proposal.page_count = doc.page_count
            proposal.extracted_text_length = doc.total_characters
            proposal.processing_completed_at = doc.processing_completed_at
            proposal.extraction_method = "ocr+pdfplumber" if used_ocr else "pypdf+pdfplumber"
            proposal.document_metadata = doc.metadata.model_dump()
            proposal.processing_status = doc.status  # 'extracted' or 'ocr_required'
            proposal.processing_error = None
            db.commit()

            # 6. Emit success audit event
            AuditService.log_event(
                db=db,
                project_id=proposal.project_id,
                event_type="proposal_document_extracted",
                actor_id="document_ingestion_service",
                entity_type="proposal",
                entity_id=proposal.id,
                description=f"Extracted {doc.total_characters} characters across {doc.page_count} pages for '{proposal.original_filename}'. Status: {doc.status}.",
                metadata={
                    "pages": doc.page_count,
                    "characters": doc.total_characters,
                    "status": doc.status,
                    "tables_detected": doc.tables_detected_count,
                    "has_scanned_pages": doc.has_scanned_pages,
                    "duration_seconds": doc.processing_duration_seconds,
                },
            )

            return doc

        except Exception as err:
            db.rollback()
            # Reload proposal in active transaction to record failure
            proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
            if proposal:
                proposal.processing_status = "failed"
                proposal.processing_completed_at = datetime.now(timezone.utc)
                proposal.processing_error = str(err)
                db.commit()

                AuditService.log_event(
                    db=db,
                    project_id=proposal.project_id,
                    event_type="proposal_processing_failed",
                    actor_id="document_ingestion_service",
                    entity_type="proposal",
                    entity_id=proposal.id,
                    description=f"Document extraction failed for '{proposal.original_filename}': {str(err)}",
                    metadata={"error": str(err)},
                )
            raise err
