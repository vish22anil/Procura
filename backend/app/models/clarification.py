import uuid
from typing import Optional
from sqlalchemy import String, Text, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class ClarificationRequest(Base, TimestampMixin):
    """
    Formal RFQ clarification inquiry drafted to a supplier regarding proposal terms.
    """
    __tablename__ = "clarification_requests"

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
    requirement_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        Uuid,
        ForeignKey("requirements.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    finding_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        Uuid,
        ForeignKey("proposal_findings.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    subject: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    message: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="draft",
        index=True,
    )  # 'draft', 'sent', 'resolved'
    created_by: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    # Relationships
    project: Mapped["ProcurementProject"] = relationship(
        "ProcurementProject",
        back_populates="clarification_requests",
    )
    proposal: Mapped["Proposal"] = relationship(
        "Proposal",
        back_populates="clarification_requests",
    )
    vendor: Mapped["Vendor"] = relationship(
        "Vendor",
        back_populates="clarification_requests",
    )

    def __repr__(self) -> str:
        return f"<ClarificationRequest(id={self.id}, subject='{self.subject}', status='{self.status}')>"
