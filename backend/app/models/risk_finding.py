import uuid
from typing import Any, Dict, Optional
from sqlalchemy import String, Text, JSON, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class RiskFinding(Base, TimestampMixin):
    """
    Deterministic procurement risk identified across vendor proposal facts and requirement mismatches.
    """
    __tablename__ = "risk_findings"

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
    vendor_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("vendors.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    proposal_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("proposals.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    rule_id: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        index=True,
    )
    severity: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        default="medium",
        index=True,
    )  # 'low', 'medium', 'high', 'critical'
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    source_type: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        default="requirement",
    )  # 'requirement', 'fact', 'clause'
    source_id: Mapped[Optional[str]] = mapped_column(
        String(64),
        nullable=True,
    )
    evidence_reference: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
    )

    # Relationships
    project: Mapped["ProcurementProject"] = relationship("ProcurementProject")
    vendor: Mapped["Vendor"] = relationship("Vendor")
    proposal: Mapped["Proposal"] = relationship("Proposal")

    def __repr__(self) -> str:
        return f"<RiskFinding(id={self.id}, rule='{self.rule_id}', severity='{self.severity}')>"
