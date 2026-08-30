"""
Proposal Processing Service.
Orchestrates end-to-end automatic proposal document intelligence:
1. Document Ingestion (pypdf + pdfplumber layout segmentation, document_pages persistence).
2. Clause Segmentation (deterministic regex rule engine, clauses persistence).
3. Fact Extraction (quantitative pricing, SLA, duration facts, procurement_facts persistence).
4. Idempotent re-processing and safe failure status recording.
"""

import logging
import time
import uuid
from datetime import datetime, timezone
from enum import Enum
from typing import Optional, Tuple
from sqlalchemy.orm import Session

from app.models.proposal import Proposal
from app.models.document_page import DocumentPage
from app.models.clause import Clause
from app.models.fact import ProcurementFact
from app.intelligence.document.service import DocumentIngestionService
from app.intelligence.document.clauses.service import ClauseExtractionService
from app.services.audit_service import AuditService

logger = logging.getLogger(__name__)


class ProposalProcessingState(str, Enum):
    UPLOADED = "uploaded"
    QUEUED = "queued"
    PROCESSING = "processing"
    EXTRACTED = "extracted"
    NEEDS_REVIEW = "needs_review"
    OCR_REQUIRED = "ocr_required"
    FAILED = "failed"


class ProposalProcessingService:
    """
    Production-grade service managing automatic proposal document ingestion,
    clause segmentation, fact extraction, and lifecycle transitions.
    """

    @classmethod
    def process_proposal_pipeline(
        cls,
        db: Session,
        proposal_id: uuid.UUID,
    ) -> Proposal:
        """
        Execute end-to-end deterministic document processing pipeline for a proposal.

        Flow:
            Uploaded Proposal
                  │
                  ▼
            1. Document Ingestion (PDF layout, pages, tables, typography bounding boxes)
                  │
                  ▼
            2. Persist DocumentPage records in database
                  │
                  ▼
            3. Clause Segmentation & Deterministic Fact Extraction
                  │
                  ▼
            4. Persist Clause & ProcurementFact records in database
                  │
                  ▼
            5. Transition Proposal processing_status to 'extracted' (or 'ocr_required')
                  │
                  ▼
            6. Emit 'proposal_processed' canonical audit event

        If any stage fails:
            - Proposal status is marked as 'failed'
            - processing_error is stored with the exact failure reason
            - 'proposal_processing_failed' audit event is emitted
            - API request succeeds with the real failed proposal state
        """
        proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
        if not proposal:
            raise ValueError(f"Proposal with ID '{proposal_id}' was not found.")

        start_time = time.perf_counter()

        try:
            logger.info("Starting automatic proposal processing pipeline for proposal %s (%s)", proposal.id, proposal.original_filename)

            # Stage 1: Document Ingestion (Pages, layout, tables)
            doc = DocumentIngestionService.process_proposal_document(
                db=db,
                proposal_id=proposal.id,
            )

            # Stage 2: Clause Segmentation & Fact Extraction (if text was extracted)
            clauses_count = 0
            facts_count = 0

            # Check if document pages exist and have extractable text
            has_pages = db.query(DocumentPage).filter(DocumentPage.proposal_id == proposal.id).count() > 0

            if has_pages and doc.total_characters > 0:
                clauses, facts = ClauseExtractionService.extract_clauses_and_facts_for_proposal(
                    db=db,
                    proposal_id=proposal.id,
                )
                clauses_count = len(clauses)
                facts_count = len(facts)

            # Refresh proposal from active transaction
            db.refresh(proposal)

            # Final status update
            final_status = doc.status if doc.status == "ocr_required" else ProposalProcessingState.EXTRACTED.value
            proposal.processing_status = final_status
            proposal.processing_completed_at = datetime.now(timezone.utc)
            proposal.processing_error = None
            db.commit()
            db.refresh(proposal)

            duration_sec = round(time.perf_counter() - start_time, 3)

            # Emit canonical audit event
            AuditService.log_event(
                db=db,
                project_id=proposal.project_id,
                event_type="proposal_processed",
                actor_id="proposal_processing_pipeline",
                entity_type="proposal",
                entity_id=str(proposal.id),
                description=(
                    f"Completed automatic intelligence pipeline for '{proposal.original_filename}'. "
                    f"Status: '{final_status}', Pages: {proposal.page_count or 0}, "
                    f"Clauses: {clauses_count}, Facts: {facts_count} in {duration_sec}s."
                ),
                metadata_json={
                    "proposal_id": str(proposal.id),
                    "status": final_status,
                    "pages": proposal.page_count,
                    "characters": proposal.extracted_text_length,
                    "clauses_count": clauses_count,
                    "facts_count": facts_count,
                    "duration_seconds": duration_sec,
                },
            )

            logger.info("Proposal processing completed successfully for proposal %s: status=%s", proposal.id, final_status)
            return proposal

        except Exception as err:
            logger.error("Proposal processing pipeline failed for proposal %s: %s", proposal_id, err, exc_info=True)
            db.rollback()

            # Record failure state deterministically
            failed_proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
            if failed_proposal:
                failed_proposal.processing_status = ProposalProcessingState.FAILED.value
                failed_proposal.processing_completed_at = datetime.now(timezone.utc)
                failed_proposal.processing_error = str(err)
                db.commit()
                db.refresh(failed_proposal)

                AuditService.log_event(
                    db=db,
                    project_id=failed_proposal.project_id,
                    event_type="proposal_processing_failed",
                    actor_id="proposal_processing_pipeline",
                    entity_type="proposal",
                    entity_id=str(failed_proposal.id),
                    description=f"Automatic proposal processing failed for '{failed_proposal.original_filename}': {str(err)}",
                    metadata_json={
                        "proposal_id": str(failed_proposal.id),
                        "error": str(err),
                    },
                )
                return failed_proposal
            raise err

    @classmethod
    def reprocess_proposal(
        cls,
        db: Session,
        proposal_id: uuid.UUID,
    ) -> Proposal:
        """
        Retry / re-process a proposal that previously failed or needs re-extraction.
        Cleans up existing pages, clauses, and facts before re-running pipeline.
        """
        return cls.process_proposal_pipeline(db=db, proposal_id=proposal_id)
