import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.finding import ProposalFinding
from app.models.proposal import Proposal
from app.schemas.finding import FindingResponse
from app.schemas.review import ReviewActionCreate, ReviewActionResponse
from app.schemas.clarification import (
    ClarificationRequestCreate,
    ClarificationRequestResponse,
)
from app.services.proposal_service import ProposalService
from app.services.review_service import ReviewService

router = APIRouter()


class SubmitReviewRequest(BaseModel):
    action: str = Field(..., description="'accept', 'reject', or 'request_clarification'")
    reviewer: str = Field(default="procurement_officer", max_length=255, description="Reviewer identifier")
    comment: Optional[str] = Field(None, description="Optional review justification")


@router.get(
    "/proposals/{proposal_id}/findings",
    response_model=List[FindingResponse],
    summary="List Findings for Proposal",
)
def list_proposal_findings(
    proposal_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Retrieve all extracted findings and grounding citations for human review inspection.
    """
    proposal = ProposalService.get_proposal(db=db, proposal_id=proposal_id)
    if not proposal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found.",
        )
    return proposal.findings


@router.post(
    "/proposals/{proposal_id}/findings/{finding_id}/review",
    response_model=ReviewActionResponse,
    status_code=status.HTTP_200_OK,
    summary="Submit Human Review Action",
)
def submit_review_action(
    proposal_id: uuid.UUID,
    finding_id: uuid.UUID,
    review_in: SubmitReviewRequest,
    db: Session = Depends(get_db),
):
    """
    Submit a human review action ('accept', 'reject', 'request_clarification') on a finding.
    Appends an immutable review action record and updates finding verification status.
    """
    if review_in.action not in ("accept", "reject", "request_clarification"):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid review action '{review_in.action}'. Must be 'accept', 'reject', or 'request_clarification'.",
        )

    finding = db.query(ProposalFinding).filter(ProposalFinding.id == finding_id).first()
    if not finding or finding.proposal_id != proposal_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Finding with ID '{finding_id}' was not found under proposal '{proposal_id}'.",
        )

    action_create = ReviewActionCreate(
        finding_id=finding_id,
        proposal_id=proposal_id,
        reviewer=review_in.reviewer,
        action=review_in.action,
        comment=review_in.comment,
    )

    action_record = ReviewService.record_review_action(db=db, action_in=action_create)
    return action_record


@router.post(
    "/findings/{finding_id}/review",
    response_model=ReviewActionResponse,
    status_code=status.HTTP_200_OK,
    summary="Submit Human Review Action (Direct)",
)
def direct_submit_review_action(
    finding_id: uuid.UUID,
    review_in: SubmitReviewRequest,
    db: Session = Depends(get_db),
):
    """
    Submit a human review action directly by finding ID.
    """
    if review_in.action not in ("accept", "reject", "request_clarification"):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid review action '{review_in.action}'. Must be 'accept', 'reject', or 'request_clarification'.",
        )

    finding = db.query(ProposalFinding).filter(ProposalFinding.id == finding_id).first()
    if not finding:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Finding with ID '{finding_id}' was not found.",
        )

    action_create = ReviewActionCreate(
        finding_id=finding_id,
        proposal_id=finding.proposal_id,
        reviewer=review_in.reviewer,
        action=review_in.action,
        comment=review_in.comment,
    )

    return ReviewService.record_review_action(db=db, action_in=action_create)


@router.post(
    "/proposals/{proposal_id}/clarifications",
    response_model=ClarificationRequestResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Draft Clarification Request",
)
def submit_clarification_request(
    proposal_id: uuid.UUID,
    clarification_in: ClarificationRequestCreate,
    db: Session = Depends(get_db),
):
    """
    Draft a formal vendor clarification inquiry regarding proposal clauses.
    """
    proposal = ProposalService.get_proposal(db=db, proposal_id=proposal_id)
    if not proposal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found.",
        )

    clarification_in.proposal_id = proposal_id
    clarification_in.project_id = proposal.project_id
    clarification_in.vendor_id = proposal.vendor_id

    return ReviewService.create_clarification_request(db=db, clarification_in=clarification_in)


@router.post(
    "/clarifications",
    response_model=ClarificationRequestResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Draft Clarification Request (Direct)",
)
def direct_submit_clarification_request(
    clarification_in: ClarificationRequestCreate,
    db: Session = Depends(get_db),
):
    """
    Draft a formal vendor clarification inquiry directly with full entity references.
    """
    return ReviewService.create_clarification_request(db=db, clarification_in=clarification_in)
