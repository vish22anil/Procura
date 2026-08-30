import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from sqlalchemy import String, Text, Float, JSON, DateTime, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin, utc_now


class Clause(Base, TimestampMixin):
    """
    Segmented and classified procurement clause linked to source DocumentPage.
    """
    __tablename__ = "clauses"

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
    document_page_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("document_pages.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    category: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    raw_text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    normalized_text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    confidence: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=1.0,
    )
    extraction_method: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        default="rule_segmenter",
    )
    evidence_reference: Mapped[Dict[str, Any]] = mapped_column(
        JSON,
        nullable=False,
    )

    # Relationships
    proposal: Mapped["Proposal"] = relationship(
        "Proposal",
        back_populates="clauses",
    )
    document_page: Mapped["DocumentPage"] = relationship(
        "DocumentPage",
    )
    facts: Mapped[List["ProcurementFact"]] = relationship(
        "ProcurementFact",
        back_populates="clause",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<Clause(id={self.id}, category='{self.category}', title='{self.title[:30]}')>"
