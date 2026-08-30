"""
Clause Extraction and Grounded Fact Intelligence Service.
Orchestrates deterministic clause segmentation, quantitative fact extraction,
relational persistence, and canonical audit log emissions.
"""

import time
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple
from sqlalchemy.orm import Session

from app.models.proposal import Proposal
from app.models.document_page import DocumentPage
from app.models.clause import Clause
from app.models.fact import ProcurementFact
from app.intelligence.document.clauses.models import (
    ExtractedClauseModel,
    ExtractedFactModel,
)
from app.intelligence.document.clauses.segmenter import ClauseSegmenter
from app.intelligence.document.clauses.fact_extractor import FactExtractor
from app.intelligence.document.clauses.exceptions import (
    ClauseExtractionError,
    UnprocessedDocumentError,
)
from app.services.audit_service import AuditService


class ClauseExtractionService:
    """
    Production-grade service orchestrating deterministic clause segmentation and fact extraction.
    """

    @classmethod
    def extract_clauses_and_facts_for_proposal(
        cls,
        db: Session,
        proposal_id: uuid.UUID,
    ) -> Tuple[List[Clause], List[ProcurementFact]]:
        """
        Executes idempotent end-to-end clause segmentation and fact extraction for a proposal.
        """
        start_clock = time.perf_counter()

        proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
        if not proposal:
            raise ValueError(f"Proposal with ID '{proposal_id}' was not found.")

        document_pages = (
            db.query(DocumentPage)
            .filter(DocumentPage.proposal_id == proposal_id)
            .order_by(DocumentPage.page_number.asc())
            .all()
        )
        if not document_pages:
            raise UnprocessedDocumentError(
                f"Proposal '{proposal.original_filename}' has not undergone document ingestion. Please ingest PDF first."
            )

        # 1. Audit: clause segmentation started
        AuditService.log_event(
            db=db,
            project_id=proposal.project_id,
            event_type="clause_segmentation_started",
            actor_id="clause_extraction_service",
            entity_type="proposal",
            entity_id=proposal.id,
            description=f"Starting deterministic clause segmentation for '{proposal.original_filename}'.",
            metadata_json={"proposal_id": str(proposal.id), "page_count": len(document_pages)},
        )

        try:
            # 2. Segment text into structured clauses
            clause_models = ClauseSegmenter.segment_pages(document_pages, proposal.id)

            AuditService.log_event(
                db=db,
                project_id=proposal.project_id,
                event_type="clause_segmentation_completed",
                actor_id="clause_extraction_service",
                entity_type="proposal",
                entity_id=proposal.id,
                description=f"Identified {len(clause_models)} clauses across {len(document_pages)} pages.",
                metadata_json={
                    "proposal_id": str(proposal.id),
                    "number_of_clauses": len(clause_models),
                },
            )

            # 3. Audit: fact extraction started
            AuditService.log_event(
                db=db,
                project_id=proposal.project_id,
                event_type="fact_extraction_started",
                actor_id="clause_extraction_service",
                entity_type="proposal",
                entity_id=proposal.id,
                description=f"Starting deterministic rule-based fact extraction for '{proposal.original_filename}'.",
                metadata_json={"proposal_id": str(proposal.id)},
            )

            # 4. Extract structured facts using deterministic rule patterns
            fact_models = FactExtractor.extract_facts_from_clauses(clause_models, document_pages)

            # 5. Idempotent cleanup of prior extractions for this proposal
            db.query(ProcurementFact).filter(ProcurementFact.proposal_id == proposal.id).delete()
            db.query(Clause).filter(Clause.proposal_id == proposal.id).delete()
            db.flush()

            # 6. Persist Clause entities
            clause_entities: List[Clause] = []
            clause_id_map: Dict[uuid.UUID, Clause] = {}

            for cm in clause_models:
                clause_orm = Clause(
                    id=cm.id or uuid.uuid4(),
                    proposal_id=cm.proposal_id,
                    document_page_id=cm.document_page_id,
                    category=cm.category,
                    title=cm.title,
                    raw_text=cm.raw_text,
                    normalized_text=cm.normalized_text,
                    confidence=cm.confidence,
                    extraction_method=cm.extraction_method,
                    evidence_reference=cm.evidence_reference.model_dump(mode="json"),
                )
                db.add(clause_orm)
                clause_entities.append(clause_orm)
                clause_id_map[clause_orm.id] = clause_orm

            db.flush()

            # 7. Persist ProcurementFact entities
            fact_entities: List[ProcurementFact] = []
            rules_used = set()

            for fm in fact_models:
                # Ensure clause_id exists in persisted map, or fallback to first clause
                target_clause_id = fm.clause_id if fm.clause_id in clause_id_map else (clause_entities[0].id if clause_entities else None)
                if not target_clause_id:
                    continue

                fact_orm = ProcurementFact(
                    id=fm.id or uuid.uuid4(),
                    proposal_id=proposal.id,
                    clause_id=target_clause_id,
                    document_page_id=fm.document_page_id or clause_id_map[target_clause_id].document_page_id,
                    fact_type=fm.fact_type,
                    normalized_value=fm.normalized_value,
                    raw_value=fm.raw_value,
                    unit=fm.unit,
                    currency=fm.currency,
                    confidence=fm.confidence,
                    rule_id=fm.rule_id,
                    evidence_reference=fm.evidence_reference.model_dump(mode="json"),
                )
                db.add(fact_orm)
                fact_entities.append(fact_orm)
                rules_used.add(fm.rule_id)

            db.commit()

            duration_sec = round(time.perf_counter() - start_clock, 4)

            # 8. Audit: fact extraction completed
            AuditService.log_event(
                db=db,
                project_id=proposal.project_id,
                event_type="fact_extraction_completed",
                actor_id="clause_extraction_service",
                entity_type="proposal",
                entity_id=proposal.id,
                description=f"Extracted {len(fact_entities)} facts from {len(clause_entities)} clauses for '{proposal.original_filename}'.",
                metadata_json={
                    "proposal_id": str(proposal.id),
                    "number_of_clauses": len(clause_entities),
                    "number_of_facts": len(fact_entities),
                    "extraction_method": "deterministic_rule_engine",
                    "rule_ids_used": list(rules_used),
                    "processing_duration": duration_sec,
                },
            )

            return clause_entities, fact_entities

        except Exception as err:
            db.rollback()
            AuditService.log_event(
                db=db,
                project_id=proposal.project_id,
                event_type="fact_extraction_failed",
                actor_id="clause_extraction_service",
                entity_type="proposal",
                entity_id=proposal.id,
                description=f"Fact extraction failed for '{proposal.original_filename}': {str(err)}",
                metadata_json={"proposal_id": str(proposal.id), "error": str(err)},
            )
            raise err

    @classmethod
    def get_clauses_for_proposal(
        cls,
        db: Session,
        proposal_id: uuid.UUID,
        category: Optional[str] = None,
    ) -> List[Clause]:
        """
        Retrieve segmented clauses for a proposal with optional category filter.
        """
        query = db.query(Clause).filter(Clause.proposal_id == proposal_id)
        if category:
            query = query.filter(Clause.category == category)
        return query.order_by(Clause.created_at.asc()).all()

    @classmethod
    def get_facts_for_proposal(
        cls,
        db: Session,
        proposal_id: uuid.UUID,
        fact_type: Optional[str] = None,
    ) -> List[ProcurementFact]:
        """
        Retrieve extracted facts for a proposal with optional fact_type filter.
        """
        query = db.query(ProcurementFact).filter(ProcurementFact.proposal_id == proposal_id)
        if fact_type:
            query = query.filter(ProcurementFact.fact_type == fact_type)
        return query.order_by(ProcurementFact.created_at.asc()).all()

    @classmethod
    def get_fact_evidence(
        cls,
        db: Session,
        proposal_id: uuid.UUID,
        fact_id: uuid.UUID,
    ) -> Dict[str, Any]:
        """
        Retrieve full grounded evidence reference for an individual fact.
        Enforces tenant isolation by verifying fact belongs to requested proposal.
        """
        fact = (
            db.query(ProcurementFact)
            .filter(
                ProcurementFact.id == fact_id,
                ProcurementFact.proposal_id == proposal_id,
            )
            .first()
        )
        if not fact:
            raise ValueError(f"Fact '{fact_id}' not found for proposal '{proposal_id}'.")

        return {
            "fact_id": str(fact.id),
            "fact_type": fact.fact_type,
            "raw_value": fact.raw_value,
            "normalized_value": fact.normalized_value,
            "rule_id": fact.rule_id,
            "confidence": fact.confidence,
            "evidence": fact.evidence_reference,
        }
