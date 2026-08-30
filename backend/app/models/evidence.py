import uuid
from datetime import datetime
from typing import Optional, Any
from sqlalchemy import String, Text, Integer, Float, DateTime, ForeignKey, JSON, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, utc_now


class EvidenceReference(Base):
    """
    Cryptographically grounded evidence reference linking findings to source document coordinates.
    """
    __tablename__ = "evidence_references"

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
    finding_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        Uuid,
        ForeignKey("proposal_findings.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    page_number: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
    )
    quoted_text: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    bounding_box: Mapped[Optional[Any]] = mapped_column(
        JSON,
        nullable=True,
    )  # e.g. {"x1": 10.5, "y1": 20.0, "x2": 55.0, "y2": 32.5}
    extraction_method: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
    )  # 'ocr_table_parser', 'clause_extractor', 'semantic_matching', 'manual_annotator'
    confidence: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True,
    )
    checksum_sha256: Mapped[Optional[str]] = mapped_column(
        String(64),
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utc_now,
        nullable=False,
    )

    # Relationships
    proposal: Mapped["Proposal"] = relationship(
        "Proposal",
        back_populates="evidence_references",
    )
    finding: Mapped[Optional["ProposalFinding"]] = relationship(
        "ProposalFinding",
        back_populates="evidence_references",
    )

    def __repr__(self) -> str:
        return f"<EvidenceReference(id={self.id}, page={self.page_number}, method='{self.extraction_method}')>"
