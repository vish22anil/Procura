import uuid
from sqlalchemy import ForeignKey, LargeBinary, Uuid
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class ProposalFile(Base):
    """
    Copy of an uploaded PDF. Free hosting clears the local disk on restart,
    so the database is the permanent copy and the disk is only a cache.
    """
    __tablename__ = "proposal_files"

    proposal_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("proposals.id", ondelete="CASCADE"), primary_key=True
    )
    content: Mapped[bytes] = mapped_column(LargeBinary, nullable=False)
