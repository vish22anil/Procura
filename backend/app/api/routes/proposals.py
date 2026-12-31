import os
import uuid
from typing import List, Optional
from pathlib import Path
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.proposal import Proposal
from app.schemas.proposal import ProposalCreate, ProposalResponse
from app.services import proposal_files
from app.services.project_service import ProjectService
from app.services.vendor_service import VendorService
from app.services.proposal_service import ProposalService
from app.services.proposal_processing_service import ProposalProcessingService
from app.services.storage_service import storage_service
from app.services.pdf_validator import PDFValidator

router = APIRouter()


@router.get(
    "/procurements/{project_id}/proposals",
    response_model=List[ProposalResponse],
    summary="List Proposals for Project",
)
def list_proposals(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Retrieve all uploaded proposal documents for a procurement project.
    """
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )
    return ProposalService.list_proposals_for_project(db=db, project_id=project_id)


@router.post(
    "/procurements/{project_id}/proposals",
    response_model=ProposalResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload Proposal Document",
)
async def upload_proposal(
    project_id: uuid.UUID,
    vendor_id: uuid.UUID = Form(...),
    file: UploadFile = File(...),
    notes: Optional[str] = Form(None),
    db: Session = Depends(get_db),
):
    """
    Upload and stage a PDF vendor proposal. Validates binary headers, generates SHA-256 checksum,
    persists the document safely in local/object storage, and logs a proposal_uploaded audit event.
    """
    # 1. Validate project existence
    project = ProjectService.get_project(db=db, project_id=project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Procurement project with ID '{project_id}' was not found.",
        )

    # 2. Validate vendor ownership
    vendor = VendorService.get_vendor(db=db, vendor_id=vendor_id)
    if not vendor or vendor.project_id != project_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Vendor '{vendor_id}' is not registered under project '{project_id}'.",
        )

    # 3. Read binary content
    filename = file.filename or "proposal.pdf"
    content = await file.read()

    # 4. Perform rigorous PDF server-side validation
    is_valid, error_msg, sha256_hash = PDFValidator.validate_pdf_binary(
        filename=filename,
        content=content,
    )
    if not is_valid:
        # Map size violations to 413, format violations to 422
        if "exceeds maximum allowed size" in (error_msg or ""):
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=error_msg,
            )
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=error_msg,
        )

    # 5. Store binary safely using Storage Service (generates safe UUID key)
    stored_path = storage_service.save_file(
        content=content,
        extension=".pdf",
    )

    # 6. Register proposal entity
    proposal_in = ProposalCreate(
        project_id=project_id,
        vendor_id=vendor_id,
        original_filename=Path(filename).name,  # Sanitize filename
        stored_filename=stored_path,
        mime_type="application/pdf",
        file_size=len(content),
        checksum_sha256=sha256_hash,
        processing_status="uploaded",
        notes=notes,
    )

    proposal = ProposalService.register_proposal(db=db, proposal_in=proposal_in)
    proposal_files.keep_copy(db, proposal, content)

    # 7. Automatically execute document ingestion, clause segmentation & fact extraction
    processed_proposal = ProposalProcessingService.process_proposal_pipeline(
        db=db,
        proposal_id=proposal.id,
    )
    return processed_proposal


@router.post(
    "/procurements/{project_id}/proposals/{proposal_id}/process",
    response_model=ProposalResponse,
    summary="Process / Reprocess Proposal Document",
)
def reprocess_project_proposal(
    project_id: uuid.UUID,
    proposal_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Explicitly trigger or retry automatic document intelligence processing for a proposal.
    """
    proposal = ProposalService.get_proposal(db=db, proposal_id=proposal_id)
    if not proposal or proposal.project_id != project_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found in project '{project_id}'.",
        )
    return ProposalProcessingService.reprocess_proposal(db=db, proposal_id=proposal_id)


@router.post(
    "/proposals/{proposal_id}/process",
    response_model=ProposalResponse,
    summary="Direct Process / Reprocess Proposal Document",
)
def direct_reprocess_proposal(
    proposal_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Direct endpoint to trigger or retry automatic document intelligence processing for a proposal.
    """
    proposal = ProposalService.get_proposal(db=db, proposal_id=proposal_id)
    if not proposal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found.",
        )
    return ProposalProcessingService.reprocess_proposal(db=db, proposal_id=proposal_id)


@router.get(
    "/procurements/{project_id}/proposals/{proposal_id}",
    response_model=ProposalResponse,
    summary="Get Proposal for Project",
)
def get_project_proposal(
    project_id: uuid.UUID,
    proposal_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Get proposal metadata for a specific project.
    """
    proposal = ProposalService.get_proposal(db=db, proposal_id=proposal_id)
    if not proposal or proposal.project_id != project_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found in project '{project_id}'.",
        )
    return proposal


@router.get(
    "/procurements/{project_id}/proposals/{proposal_id}/document",
    summary="Download / Stream Proposal Document",
)
def get_proposal_document(
    project_id: uuid.UUID,
    proposal_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Safely download or view the original uploaded PDF document.
    Enforces project ownership and prevents direct filesystem exposure.
    """
    proposal = ProposalService.get_proposal(db=db, proposal_id=proposal_id)
    if not proposal or proposal.project_id != project_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found in project '{project_id}'.",
        )

    # Verify physical file existence
    proposal_files.restore_if_missing(db, proposal)
    file_path = Path(proposal.stored_filename)
    if not file_path.exists():
        try:
            file_path = storage_service.get_file_path(proposal.stored_filename)
        except Exception:
            pass

    if not file_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Stored document file for proposal '{proposal.original_filename}' was not found on storage.",
        )

    return FileResponse(
        path=str(file_path),
        media_type="application/pdf",
        filename=proposal.original_filename,
    )


@router.get(
    "/proposals/{proposal_id}/document",
    summary="Download / Stream Proposal Document (Direct)",
)
def get_direct_proposal_document(
    proposal_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Safely stream or download the original uploaded PDF document directly by proposal ID.
    """
    proposal = ProposalService.get_proposal(db=db, proposal_id=proposal_id)
    if not proposal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found.",
        )

    proposal_files.restore_if_missing(db, proposal)
    file_path = Path(proposal.stored_filename)
    if not file_path.exists():
        try:
            file_path = storage_service.get_file_path(proposal.stored_filename)
        except Exception:
            pass

    if not file_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Stored document file for proposal '{proposal.original_filename}' was not found on storage.",
        )

    return FileResponse(
        path=str(file_path),
        media_type="application/pdf",
        filename=proposal.original_filename,
    )


@router.delete(
    "/procurements/{project_id}/proposals/{proposal_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete Proposal",
)
def delete_proposal(
    project_id: uuid.UUID,
    proposal_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Delete a proposal record and remove its staged file.
    """
    proposal = ProposalService.get_proposal(db=db, proposal_id=proposal_id)
    if not proposal or proposal.project_id != project_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found in project '{project_id}'.",
        )

    # Clean up file on storage if exists
    if proposal.stored_filename:
        storage_service.delete_file(proposal.stored_filename)

    db.delete(proposal)
    db.commit()
    return None


@router.get(
    "/proposals/{proposal_id}",
    response_model=ProposalResponse,
    summary="Get Proposal Detail",
)
def get_proposal_detail(
    proposal_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """
    Direct proposal metadata retrieval by ID.
    """
    proposal = ProposalService.get_proposal(db=db, proposal_id=proposal_id)
    if not proposal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Proposal with ID '{proposal_id}' was not found.",
        )
    return proposal
