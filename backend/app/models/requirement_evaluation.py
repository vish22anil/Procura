import uuid
from typing import Any, Dict, Optional
from sqlalchemy import String, Text, Float, JSON, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class RequirementEvaluation(Base, TimestampMixin):
    """
    Deterministic requirement match result comparing a project requirement against
    extracted vendor proposal facts.
    """
    __tablename__ = "requirement_evaluations"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid.uuid4,
    )
    project_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    proposal_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("proposals.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    vendor_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("vendors.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    requirement_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("requirements.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    fact_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        Uuid,
        ForeignKey("procurement_facts.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    status: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        default="unknown",
        index=True,
    )  # 'meets', 'partially_meets', 'does_not_meet', 'unknown', 'not_evaluated'
    score: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=0.0,
    )
    reason: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    extracted_value: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    target_value: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    evidence_reference: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
    )

    # Relationships
    project: Mapped["ProcurementProject"] = relationship("ProcurementProject")
    proposal: Mapped["Proposal"] = relationship("Proposal")
    vendor: Mapped["Vendor"] = relationship("Vendor")
    requirement: Mapped["Requirement"] = relationship("Requirement")
    fact: Mapped[Optional["ProcurementFact"]] = relationship("ProcurementFact")

    def __repr__(self) -> str:
        return f"<RequirementEvaluation(req={self.requirement_id}, vendor={self.vendor_id}, status='{self.status}')>"
