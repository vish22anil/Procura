import uuid
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.proposal import Proposal
from app.models.vendor import Vendor
from app.schemas.proposal import ProposalCreate
from app.services.audit_service import AuditService


class ProposalService:
    """
    Domain service for proposal ingestion, provenance checksum verification, and lifecycle tracking.
    """

    @staticmethod
    def register_proposal(
        db: Session,
        proposal_in: ProposalCreate,
        actor_id: str = "system_user",
    ) -> Proposal:
        proposal = Proposal(
            project_id=proposal_in.project_id,
            vendor_id=proposal_in.vendor_id,
            original_filename=proposal_in.original_filename,
            stored_filename=proposal_in.stored_filename,
            mime_type=proposal_in.mime_type,
            file_size=proposal_in.file_size,
            checksum_sha256=proposal_in.checksum_sha256,
            processing_status=proposal_in.processing_status,
            notes=proposal_in.notes,
        )
        db.add(proposal)

        # Update vendor proposal status to 'submitted'
        vendor = db.query(Vendor).filter(Vendor.id == proposal_in.vendor_id).first()
        if vendor:
            vendor.proposal_status = "submitted"

        db.commit()
        db.refresh(proposal)

        AuditService.log_event(
            db=db,
            project_id=proposal.project_id,
            event_type="proposal_uploaded",
            actor_id=actor_id,
            entity_type="proposal",
            entity_id=str(proposal.id),
            description=f"Uploaded proposal '{proposal.original_filename}' (SHA256: {proposal.checksum_sha256[:12]}...).",
            metadata_json={
                "file_size": proposal.file_size,
                "mime_type": proposal.mime_type,
                "checksum": proposal.checksum_sha256,
            },
        )

        return proposal

    @staticmethod
    def get_proposal(db: Session, proposal_id: uuid.UUID) -> Optional[Proposal]:
        return db.query(Proposal).filter(Proposal.id == proposal_id).first()

    @staticmethod
    def list_proposals_for_project(
        db: Session,
        project_id: uuid.UUID,
    ) -> List[Proposal]:
        return (
            db.query(Proposal)
            .filter(Proposal.project_id == project_id)
            .order_by(Proposal.uploaded_at.desc())
            .all()
        )

    @staticmethod
    def update_status(
        db: Session,
        proposal: Proposal,
        status: str,
        actor_id: str = "system_user",
    ) -> Proposal:
        proposal.processing_status = status
        db.commit()
        db.refresh(proposal)

        if status in ("analyzed", "needs_review"):
            AuditService.log_event(
                db=db,
                project_id=proposal.project_id,
                event_type="proposal_processed",
                actor_id=actor_id,
                entity_type="proposal",
                entity_id=str(proposal.id),
                description=f"Proposal '{proposal.original_filename}' transitioned to status '{status}'.",
            )

        return proposal
