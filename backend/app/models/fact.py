import uuid
from typing import Any, Dict, Optional
from sqlalchemy import String, Text, Float, JSON, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class ProcurementFact(Base, TimestampMixin):
    """
    Structured procurement fact extracted using deterministic rules with exact evidence citations.
    """
    __tablename__ = "procurement_facts"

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
    clause_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("clauses.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    document_page_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("document_pages.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    fact_type: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        index=True,
    )
    normalized_value: Mapped[Dict[str, Any]] = mapped_column(
        JSON,
        nullable=False,
    )
    raw_value: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    unit: Mapped[Optional[str]] = mapped_column(
        String(32),
        nullable=True,
    )
    currency: Mapped[Optional[str]] = mapped_column(
        String(16),
        nullable=True,
    )
    confidence: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=1.0,
    )
    rule_id: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        index=True,
    )
    evidence_reference: Mapped[Dict[str, Any]] = mapped_column(
        JSON,
        nullable=False,
    )

    # Relationships
    clause: Mapped["Clause"] = relationship(
        "Clause",
        back_populates="facts",
    )
    proposal: Mapped["Proposal"] = relationship(
        "Proposal",
    )
    document_page: Mapped["DocumentPage"] = relationship(
        "DocumentPage",
    )

    def __repr__(self) -> str:
        return f"<ProcurementFact(id={self.id}, type='{self.fact_type}', rule='{self.rule_id}')>"
