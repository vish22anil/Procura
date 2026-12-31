from pathlib import Path

from sqlalchemy.orm import Session

from app.models.proposal import Proposal
from app.models.proposal_file import ProposalFile
from app.services.storage_service import storage_service


def keep_copy(db: Session, proposal: Proposal, content: bytes) -> None:
    db.add(ProposalFile(proposal_id=proposal.id, content=content))
    db.commit()


def restore_if_missing(db: Session, proposal: Proposal) -> None:
    """Writes the PDF back to disk if the server was restarted since the upload."""
    if Path(proposal.stored_filename).exists():
        return
    saved = db.get(ProposalFile, proposal.id)
    if saved:
        proposal.stored_filename = storage_service.save_file(
            saved.content, storage_key=Path(proposal.stored_filename).name
        )
        db.commit()
