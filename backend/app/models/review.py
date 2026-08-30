import uuid
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Text, DateTime, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, utc_now


class ReviewAction(Base):
    """
    Immutable human review action record for audit trail provenance.
    Never overwritten; new decisions append new review action records.
    """
    __tablename__ = "review_actions"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid.uuid4,
    )
    finding_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("proposal_findings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    proposal_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("proposals.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    reviewer: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    action: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )  # 'accept', 'reject', 'request_clarification'
    comment: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utc_now,
        nullable=False,
    )

    # Relationships
    finding: Mapped["ProposalFinding"] = relationship(
        "ProposalFinding",
        back_populates="review_actions",
    )
    proposal: Mapped["Proposal"] = relationship(
        "Proposal",
        back_populates="review_actions",
    )

    def __repr__(self) -> str:
        return f"<ReviewAction(id={self.id}, reviewer='{self.reviewer}', action='{self.action}')>"
