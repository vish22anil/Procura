import uuid
from datetime import datetime, timezone
from typing import List, Optional, Any, Dict
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.context import current_actor
from app.db.session import get_db
from app.models.procurement import ProcurementProject
from app.models.proposal import Proposal
from app.models.finding import ProposalFinding
from app.models.vendor import Vendor
from app.models.vendor_evaluation import VendorEvaluation
from app.schemas.procurement import (
    ProcurementCreate,
    ProcurementUpdate,
    ProcurementResponse,
    DecisionRequest,
    DecisionResponse,
    ExecutiveReportSummaryResponse,
)
from app.services.project_service import ProjectService
from app.services.audit_service import AuditService
from app.intelligence.evaluation.service import EvaluationService

router = APIRouter()


class WorkspaceSummaryResponse(BaseModel):
    project_id: uuid.UUID
    project_name: str
    requirements_count: int
    vendors_count: int
    proposals_count: int
    evaluated_proposals_count: int
    pending_reviews_count: int


@router.get("", response_model=List[ProcurementResponse], summary="List Procurement Projects")
def list_procurements(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    status_filter: Optional[str] = Query(None, alias="status"),
    db: Session = Depends(get_db),
):
    """
    Retrieve all procurement projects with optional status filtering and pagination.
    """
    projects = ProjectService.list_projects(db=db, skip=skip, limit=limit, status=status_filter)
    
    result = []
    for p in projects:
        resp = ProcurementResponse.model_validate(p)
        resp.requirements_count = len(p.requirements)
        resp.vendors_count = len(p.vendors)
        resp.proposals_count = len(p.proposals)
        result.append(resp)
    return result


@router.post("", response_model=ProcurementResponse, status_code=status.HTTP_201_CREATED, summary="Create Procurement Project")
def create_procurement(
    project_in: ProcurementCreate,
    db: Session = Depends(get_db),
):
    """
    Create a new procurement project and record a canonical procurement_created audit event.
    """
    project = ProjectService.create_project(db=db, project_in=project_in)
    resp = ProcurementResponse.model_validate(project)
    resp.requirements_count = 0
    resp.vendors_count = 0
    resp.proposals_count = 0
    return resp


@router.get("/{project_id}", response_model=ProcurementResponse, summary="Get Procurement Project")
def get_procurement(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Get detailed information for a specific procurement project by UUID.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )
    resp = ProcurementResponse.model_validate(project)
    resp.requirements_count = len(project.requirements)
    resp.vendors_count = len(project.vendors)
    resp.proposals_count = len(project.proposals)
    return resp


@router.patch("/{project_id}", response_model=ProcurementResponse, summary="Update Procurement Project")
def update_procurement(
    project_id: uuid.UUID,
    project_in: ProcurementUpdate,
    db: Session = Depends(get_db),
):
    """
    Update attributes of an existing procurement project.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )
    updated = ProjectService.update_project(db=db, project=project, project_in=project_in)
    resp = ProcurementResponse.model_validate(updated)
    resp.requirements_count = len(updated.requirements)
    resp.vendors_count = len(updated.vendors)
    resp.proposals_count = len(updated.proposals)
    return resp


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete Procurement Project")
def delete_procurement(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Delete a procurement project and all cascaded children.
    """
    deleted = ProjectService.delete_project(db=db, project_id=project_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )
    return None


@router.get("/{project_id}/summary", response_model=WorkspaceSummaryResponse, summary="Get Workspace Summary")
def get_workspace_summary(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Return exact counts of requirements, participating vendors, proposals, and review statuses.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    evaluated_proposals = sum(1 for p in project.proposals if p.processing_status in ("extracted", "analyzed", "evaluated"))
    
    # Count pending review findings
    pending_reviews = (
        db.query(ProposalFinding)
        .join(Proposal, ProposalFinding.proposal_id == Proposal.id)
        .filter(Proposal.project_id == project_id, ProposalFinding.status == "pending")
        .count()
    )

    return WorkspaceSummaryResponse(
        project_id=project.id,
        project_name=project.name,
        requirements_count=len(project.requirements),
        vendors_count=len(project.vendors),
        proposals_count=len(project.proposals),
        evaluated_proposals_count=evaluated_proposals,
        pending_reviews_count=pending_reviews,
    )


@router.get(
    "/{project_id}/reports/summary",
    response_model=ExecutiveReportSummaryResponse,
    summary="Get Executive Decision Report Summary",
)
def get_executive_report_summary(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Returns verified project metrics, vendor rankings, dimension scorecards,
    human review progress, and decision governance state for executive reporting.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    reqs = project.requirements
    mandatory_count = sum(1 for r in reqs if r.importance.lower() == "mandatory")
    vendors = project.vendors
    proposals = project.proposals
    processed_count = sum(1 for p in proposals if p.processing_status in ("extracted", "evaluated", "analyzed"))

    # Load multi-vendor comparison matrix
    try:
        matrix = EvaluationService.get_comparison_matrix(db=db, project_id=project_id)
        matrix_dict = matrix.model_dump()
        vendors_eval = matrix_dict.get("vendors", [])
        eval_status = "completed" if matrix.evaluated_vendors > 0 else "pending"
    except Exception:
        vendors_eval = []
        eval_status = "pending"

    # Human Review Findings summary
    findings = (
        db.query(ProposalFinding)
        .join(Proposal, ProposalFinding.proposal_id == Proposal.id)
        .filter(Proposal.project_id == project_id)
        .all()
    )
    review_summary = {
        "total_findings": len(findings),
        "accepted_count": sum(1 for f in findings if f.status == "accepted"),
        "rejected_count": sum(1 for f in findings if f.status == "rejected"),
        "clarification_count": sum(1 for f in findings if f.status == "clarification_requested"),
        "pending_count": sum(1 for f in findings if f.status == "pending"),
    }

    return ExecutiveReportSummaryResponse(
        project_id=project.id,
        project_name=project.name,
        category=project.category,
        budget=float(project.budget) if project.budget is not None else None,
        currency=project.currency,
        deadline=str(project.deadline) if project.deadline else None,
        status=project.status,
        created_at=project.created_at,
        requirements_count=len(reqs),
        mandatory_requirements_count=mandatory_count,
        vendors_count=len(vendors),
        proposals_count=len(proposals),
        processed_proposals_count=processed_count,
        evaluation_status=eval_status,
        vendors=vendors_eval,
        review_summary=review_summary,
        audit_events_count=len(project.audit_events),
        decision=project.decision_metadata,
    )


@router.post(
    "/{project_id}/decision",
    response_model=DecisionResponse,
    status_code=status.HTTP_200_OK,
    summary="Finalize Procurement Award Decision",
)
def finalize_procurement_decision(
    project_id: uuid.UUID,
    decision_in: DecisionRequest,
    db: Session = Depends(get_db),
):
    """
    Submits a final human procurement award decision with governance justification notes.
    Validates supplier participation and logs a tamper-evident decision_finalized audit event.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    # Validate vendor exists and belongs to project
    vendor = db.query(Vendor).filter(Vendor.id == decision_in.selected_vendor_id, Vendor.project_id == project_id).first()
    if not vendor:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Selected vendor '{decision_in.selected_vendor_id}' is not registered under project '{project_id}'.",
        )

    # Validate vendor has proposal
    proposal = db.query(Proposal).filter(Proposal.project_id == project_id, Proposal.vendor_id == vendor.id).first()
    if not proposal:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Selected vendor '{vendor.name}' does not have an uploaded proposal in this project.",
        )

    finalized_timestamp = datetime.now(timezone.utc)
    decision_payload = {
        "selected_vendor_id": str(vendor.id),
        "selected_vendor_name": vendor.name,
        "comment": decision_in.comment,
        "reviewer": (current_actor.get() or decision_in.reviewer),
        "finalized_at": finalized_timestamp.isoformat(),
    }

    project.status = "awarded"
    project.decision_metadata = decision_payload
    db.commit()
    db.refresh(project)

    # Emit canonical audit event
    AuditService.log_event(
        db=db,
        project_id=project.id,
        event_type="decision_finalized",
        actor_id=(current_actor.get() or decision_in.reviewer),
        entity_type="project",
        entity_id=project.id,
        description=f"Awarded contract to vendor '{vendor.name}'. Justification: {decision_in.comment}",
        metadata_json=decision_payload,
    )

    return DecisionResponse(
        project_id=project.id,
        status="awarded",
        selected_vendor_id=vendor.id,
        selected_vendor_name=vendor.name,
        comment=decision_in.comment,
        reviewer=(current_actor.get() or decision_in.reviewer),
        finalized_at=finalized_timestamp,
    )


@router.get(
    "/{project_id}/export",
    summary="Export Complete Project Data (JSON)",
)
def export_project_data(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Exports a comprehensive JSON dump of the procurement project including specifications,
    vendor proposals, evaluations, review decisions, and audit events.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    try:
        matrix = EvaluationService.get_comparison_matrix(db=db, project_id=project_id)
        evaluation_data = matrix.model_dump()
    except Exception:
        evaluation_data = None

    return {
        "project": {
            "id": str(project.id),
            "name": project.name,
            "category": project.category,
            "budget": float(project.budget) if project.budget else None,
            "currency": project.currency,
            "deadline": str(project.deadline) if project.deadline else None,
            "status": project.status,
            "decision": project.decision_metadata,
            "created_at": project.created_at.isoformat(),
        },
        "requirements": [
            {"id": str(r.id), "name": r.name, "category": r.category, "importance": r.importance, "description": r.description}
            for r in project.requirements
        ],
        "vendors": [
            {"id": str(v.id), "name": v.name, "email": v.email}
            for v in project.vendors
        ],
        "proposals": [
            {"id": str(p.id), "vendor_id": str(p.vendor_id), "file_name": p.original_filename, "checksum_sha256": p.checksum_sha256, "status": p.processing_status}
            for p in project.proposals
        ],
        "evaluation": evaluation_data,
        "audit_events": [
            {"id": str(a.id), "event_type": a.event_type, "actor_id": a.actor_id, "timestamp": a.timestamp.isoformat(), "description": a.description}
            for a in project.audit_events
        ],
        "exported_at": datetime.now(timezone.utc).isoformat(),
    }
