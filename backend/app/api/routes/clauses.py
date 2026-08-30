"""
REST API Router for Clause Segmentation, Grounded Facts, and Evidence Citations.
"""

import uuid
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.proposal import Proposal
from app.schemas.clause import (
    ClauseResponse,
    FactResponse,
    ExtractionTriggerResponse,
)
from app.intelligence.document.clauses.service import ClauseExtractionService
from app.intelligence.document.clauses.exceptions import (
    ClauseExtractionError,
    UnprocessedDocumentError,
)

router = APIRouter(tags=["Clause Intelligence & Facts"])


@router.post(
    "/proposals/{proposal_id}/extract",
    response_model=ExtractionTriggerResponse,
    status_code=status.HTTP_200_OK,
    summary="Trigger deterministic clause segmentation & fact extraction",
)
def extract_proposal_clauses_and_facts(
    proposal_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Idempotently extracts clauses and structured facts from the proposal's ingested document pages.
    """
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found.",
        )

    try:
        clauses, facts = ClauseExtractionService.extract_clauses_and_facts_for_proposal(
            db=db,
            proposal_id=proposal_id,
        )
        return ExtractionTriggerResponse(
            status="extracted",
            proposal_id=proposal_id,
            clauses_count=len(clauses),
            facts_count=len(facts),
            message=f"Successfully extracted {len(clauses)} clauses and {len(facts)} grounded facts.",
        )
    except UnprocessedDocumentError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Clause extraction failed: {str(e)}",
        )


@router.get(
    "/proposals/{proposal_id}/clauses",
    response_model=List[ClauseResponse],
    summary="Get segmented clauses for a proposal",
)
def get_proposal_clauses(
    proposal_id: uuid.UUID,
    category: Optional[str] = Query(None, description="Optional category filter (e.g. pricing, sla, warranty)"),
    db: Session = Depends(get_db),
):
    """
    Retrieve all segmented clauses for a proposal.
    """
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found.",
        )

    return ClauseExtractionService.get_clauses_for_proposal(
        db=db,
        proposal_id=proposal_id,
        category=category,
    )


@router.get(
    "/proposals/{proposal_id}/facts",
    response_model=List[FactResponse],
    summary="Get extracted facts for a proposal",
)
def get_proposal_facts(
    proposal_id: uuid.UUID,
    fact_type: Optional[str] = Query(None, description="Optional fact_type filter (e.g. price, sla, contract_duration)"),
    db: Session = Depends(get_db),
):
    """
    Retrieve all structured facts extracted from proposal clauses and tables.
    """
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found.",
        )

    return ClauseExtractionService.get_facts_for_proposal(
        db=db,
        proposal_id=proposal_id,
        fact_type=fact_type,
    )


@router.get(
    "/proposals/{proposal_id}/evidence/{fact_id}",
    response_model=Dict[str, Any],
    summary="Get grounded evidence citation for an extracted fact",
)
def get_proposal_fact_evidence(
    proposal_id: uuid.UUID,
    fact_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Retrieve exact page, quote, and typography bounding box evidence for an individual fact.
    """
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found.",
        )

    try:
        return ClauseExtractionService.get_fact_evidence(
            db=db,
            proposal_id=proposal_id,
            fact_id=fact_id,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
