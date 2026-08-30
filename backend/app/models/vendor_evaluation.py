import uuid
from typing import Any, Dict, Optional
from sqlalchemy import String, Integer, Float, Boolean, JSON, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class VendorEvaluation(Base, TimestampMixin):
    """
    Consolidated vendor scorecard aggregating commercial, technical, and risk dimensions
    with coverage validation and ranking eligibility.
    """
    __tablename__ = "vendor_evaluations"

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
    overall_score: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=0.0,
    )
    coverage_percentage: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=0.0,
    )
    commercial_score: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=0.0,
    )
    technical_score: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=0.0,
    )
    risk_score: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=0.0,
    )
    mandatory_failures: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )
    unknown_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )
    risk_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )
    ranking_eligible: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
    )
    rank: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
    )
    dimension_scores: Mapped[Dict[str, Any]] = mapped_column(
        JSON,
        nullable=False,
        default=dict,
    )
    status: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        default="completed",
    )  # 'completed', 'requires_human_review', 'ineligible'
    decision_recommendation: Mapped[Optional[str]] = mapped_column(
        String(64),
        nullable=True,
        default="requires_human_review",
    )  # 'recommended', 'qualified', 'disqualified', 'requires_human_review'

    # Relationships
    project: Mapped["ProcurementProject"] = relationship("ProcurementProject")
    vendor: Mapped["Vendor"] = relationship("Vendor")
    proposal: Mapped["Proposal"] = relationship("Proposal")

    def __repr__(self) -> str:
        return f"<VendorEvaluation(vendor={self.vendor_id}, score={self.overall_score}, coverage={self.coverage_percentage}%)>"
