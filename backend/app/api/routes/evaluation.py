"""
REST API Router for Requirement Matching, Scoring, Risk Findings, and Multi-Vendor Comparison.
"""

import uuid
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.procurement import ProcurementProject
from app.intelligence.evaluation.service import EvaluationService
from app.schemas.evaluation import (
    RequirementEvaluationResponse,
    RiskFindingResponse,
    VendorEvaluationResponse,
    ComparisonMatrixResponse,
)

router = APIRouter(tags=["Requirement Matching & Multi-Vendor Evaluation"])


@router.post(
    "/procurements/{project_id}/evaluation/run",
    response_model=ComparisonMatrixResponse,
    status_code=status.HTTP_200_OK,
    summary="Run deterministic requirement matching & multi-vendor evaluation",
)
def run_procurement_evaluation(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Triggers idempotent requirement matching, risk evaluation, and multi-criteria scoring
    across all vendor proposals staged for this project.
    """
    project = db.query(ProcurementProject).filter(ProcurementProject.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    try:
        matrix = EvaluationService.run_project_evaluation(db=db, project_id=project_id)
        return matrix.model_dump()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Evaluation run failed: {str(e)}",
        )


@router.get(
    "/procurements/{project_id}/evaluation",
    response_model=ComparisonMatrixResponse,
    summary="Get project evaluation summary & comparison matrix",
)
def get_project_evaluation(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Retrieves the latest multi-vendor comparison matrix and requirement match status.
    """
    project = db.query(ProcurementProject).filter(ProcurementProject.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    matrix = EvaluationService.get_comparison_matrix(db=db, project_id=project_id)
    return matrix.model_dump()


@router.get(
    "/procurements/{project_id}/evaluation/comparison",
    response_model=ComparisonMatrixResponse,
    summary="Get vendor comparison matrix",
)
def get_vendor_comparison(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Returns side-by-side vendor scoring matrix across commercial, technical, and risk dimensions.
    """
    project = db.query(ProcurementProject).filter(ProcurementProject.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    matrix = EvaluationService.get_comparison_matrix(db=db, project_id=project_id)
    return matrix.model_dump()


@router.get(
    "/procurements/{project_id}/evaluation/requirements",
    response_model=List[RequirementEvaluationResponse],
    summary="Get requirement-level matches",
)
def get_requirement_evaluations(
    project_id: uuid.UUID,
    vendor_id: Optional[uuid.UUID] = Query(None, description="Optional vendor filter"),
    requirement_id: Optional[uuid.UUID] = Query(None, description="Optional requirement filter"),
    db: Session = Depends(get_db),
):
    """
    Retrieves individual requirement evaluation records with evidence grounding.
    """
    project = db.query(ProcurementProject).filter(ProcurementProject.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    return EvaluationService.get_requirement_evaluations(
        db=db,
        project_id=project_id,
        vendor_id=vendor_id,
        requirement_id=requirement_id,
    )


@router.get(
    "/procurements/{project_id}/evaluation/vendors",
    response_model=List[VendorEvaluationResponse],
    summary="Get vendor evaluations",
)
def get_vendor_evaluations(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Retrieves consolidated scorecards and ranking eligibility for all vendors.
    """
    project = db.query(ProcurementProject).filter(ProcurementProject.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    return EvaluationService.get_vendor_evaluations(db=db, project_id=project_id)


@router.get(
    "/procurements/{project_id}/risks",
    response_model=List[RiskFindingResponse],
    summary="Get procurement risk findings",
)
def get_procurement_risks(
    project_id: uuid.UUID,
    vendor_id: Optional[uuid.UUID] = Query(None, description="Optional vendor filter"),
    severity: Optional[str] = Query(None, description="Optional severity filter (low, medium, high, critical)"),
    db: Session = Depends(get_db),
):
    """
    Retrieves deterministic contractual, commercial, and technical risks identified across proposals.
    """
    project = db.query(ProcurementProject).filter(ProcurementProject.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    return EvaluationService.get_project_risks(
        db=db,
        project_id=project_id,
        vendor_id=vendor_id,
        severity=severity,
    )
