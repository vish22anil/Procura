import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.vendor import Vendor
from app.schemas.vendor import (
    VendorCreate,
    VendorUpdate,
    VendorResponse,
)
from app.services.project_service import ProjectService
from app.services.vendor_service import VendorService

router = APIRouter()


@router.get(
    "/procurements/{project_id}/vendors",
    response_model=List[VendorResponse],
    summary="List Vendors for Project",
)
def list_vendors(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Retrieve all participating suppliers registered for a procurement project.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )
    return VendorService.list_vendors_for_project(db=db, project_id=project_id)


@router.post(
    "/procurements/{project_id}/vendors",
    response_model=VendorResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register Vendor",
)
def create_vendor(
    project_id: uuid.UUID,
    vendor_in: VendorCreate,
    db: Session = Depends(get_db),
):
    """
    Register a new participating vendor and log a vendor_created audit event.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )
    vendor_in.project_id = project_id
    return VendorService.create_vendor(db=db, vendor_in=vendor_in)


@router.get(
    "/procurements/{project_id}/vendors/{vendor_id}",
    response_model=VendorResponse,
    summary="Get Vendor",
)
def get_vendor(
    project_id: uuid.UUID,
    vendor_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Get vendor details by ID within a specific procurement project.
    """
    vendor = VendorService.get_vendor(db=db, vendor_id=vendor_id)
    if not vendor or vendor.project_id != project_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vendor with ID '{vendor_id}' was not found in project '{project_id}'.",
        )
    return vendor


@router.patch(
    "/procurements/{project_id}/vendors/{vendor_id}",
    response_model=VendorResponse,
    summary="Update Vendor",
)
def update_vendor(
    project_id: uuid.UUID,
    vendor_id: uuid.UUID,
    vendor_in: VendorUpdate,
    db: Session = Depends(get_db),
):
    """
    Update vendor details or contact parameters.
    """
    vendor = VendorService.get_vendor(db=db, vendor_id=vendor_id)
    if not vendor or vendor.project_id != project_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vendor with ID '{vendor_id}' was not found in project '{project_id}'.",
        )
    return VendorService.update_vendor(db=db, vendor=vendor, vendor_in=vendor_in)


@router.delete(
    "/procurements/{project_id}/vendors/{vendor_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete Vendor",
)
def delete_vendor(
    project_id: uuid.UUID,
    vendor_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Delete a vendor from a procurement project.
    """
    vendor = VendorService.get_vendor(db=db, vendor_id=vendor_id)
    if not vendor or vendor.project_id != project_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vendor with ID '{vendor_id}' was not found in project '{project_id}'.",
        )
    db.delete(vendor)
    db.commit()
    return None
