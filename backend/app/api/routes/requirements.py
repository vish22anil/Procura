import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.requirement import Requirement
from app.schemas.requirement import (
    RequirementCreate,
    RequirementUpdate,
    RequirementResponse,
)
from app.services.project_service import ProjectService
from app.services.requirement_service import RequirementService

router = APIRouter()


@router.get(
    "/procurements/{project_id}/requirements",
    response_model=List[RequirementResponse],
    summary="List Requirements for Project",
)
def list_requirements(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Retrieve all evaluation requirements configured for a procurement project.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )
    return RequirementService.list_requirements_for_project(db=db, project_id=project_id)


@router.post(
    "/procurements/{project_id}/requirements",
    response_model=RequirementResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create Requirement",
)
def create_requirement(
    project_id: uuid.UUID,
    requirement_in: RequirementCreate,
    db: Session = Depends(get_db),
):
    """
    Create a new requirement under a procurement project and record an audit event.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )
    # Ensure project_id matches path parameter
    requirement_in.project_id = project_id
    return RequirementService.create_requirement(db=db, requirement_in=requirement_in)


@router.get(
    "/procurements/{project_id}/requirements/{requirement_id}",
    response_model=RequirementResponse,
    summary="Get Requirement",
)
def get_requirement(
    project_id: uuid.UUID,
    requirement_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Get requirement by UUID within a specific procurement project.
    """
    req = RequirementService.get_requirement(db=db, requirement_id=requirement_id)
    if not req or req.project_id != project_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Requirement with ID '{requirement_id}' was not found in project '{project_id}'.",
        )
    return req


@router.patch(
    "/procurements/{project_id}/requirements/{requirement_id}",
    response_model=RequirementResponse,
    summary="Update Requirement",
)
def update_requirement(
    project_id: uuid.UUID,
    requirement_id: uuid.UUID,
    requirement_in: RequirementUpdate,
    db: Session = Depends(get_db),
):
    """
    Update requirement criteria and record a requirement_updated audit event.
    """
    req = RequirementService.get_requirement(db=db, requirement_id=requirement_id)
    if not req or req.project_id != project_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Requirement with ID '{requirement_id}' was not found in project '{project_id}'.",
        )
    return RequirementService.update_requirement(db=db, requirement=req, requirement_in=requirement_in)


@router.delete(
    "/procurements/{project_id}/requirements/{requirement_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete Requirement",
)
def delete_requirement(
    project_id: uuid.UUID,
    requirement_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Delete a requirement from a procurement project.
    """
    req = RequirementService.get_requirement(db=db, requirement_id=requirement_id)
    if not req or req.project_id != project_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Requirement with ID '{requirement_id}' was not found in project '{project_id}'.",
        )
    db.delete(req)
    db.commit()
    return None
