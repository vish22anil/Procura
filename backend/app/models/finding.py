import uuid
from datetime import datetime
from typing import List, Optional, Any
from sqlalchemy import String, Text, Float, DateTime, ForeignKey, JSON, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class ProposalFinding(Base, TimestampMixin):
    """
    Extracted observation, specification clause, or SLA commitment extracted from a proposal.
    Requires human reviewer validation before inclusion in procurement scoring.
    """
    __tablename__ = "proposal_findings"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid.uuid4,
    )
    proposal_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("proposals.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    requirement_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        Uuid,
        ForeignKey("requirements.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    finding_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="compliance",
        index=True,
    )  # 'compliance', 'pricing', 'sla', 'risk', 'deviation'
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    extracted_value: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    normalized_value: Mapped[Optional[Any]] = mapped_column(
        JSON,
        nullable=True,
    )
    confidence: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True,
    )
    status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="pending",
        index=True,
    )  # 'pending', 'accepted', 'rejected', 'clarification_requested'
    reviewed_by: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    reviewed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    review_notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    proposal: Mapped["Proposal"] = relationship(
        "Proposal",
        back_populates="findings",
    )
    requirement: Mapped[Optional["Requirement"]] = relationship(
        "Requirement",
        back_populates="findings",
    )
    evidence_references: Mapped[List["EvidenceReference"]] = relationship(
        "EvidenceReference",
        back_populates="finding",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    review_actions: Mapped[List["ReviewAction"]] = relationship(
        "ReviewAction",
        back_populates="finding",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<ProposalFinding(id={self.id}, title='{self.title}', status='{self.status}')>"
