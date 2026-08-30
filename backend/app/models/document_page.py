import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from sqlalchemy import String, Text, Integer, Float, Boolean, JSON, DateTime, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin, utc_now


class DocumentPage(Base, TimestampMixin):
    """
    Page-level document representation preserving dimensions, raw text stream,
    detected tabular matrices, bounding box text coordinates, and grounding provenance.
    """
    __tablename__ = "document_pages"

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
    page_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        index=True,
    )
    width: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=612.0,
    )
    height: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=792.0,
    )
    extracted_text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default="",
    )
    char_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )
    word_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )
    has_text: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
    )
    tables_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )
    tables_json: Mapped[Optional[List[Dict[str, Any]]]] = mapped_column(
        JSON,
        nullable=True,
    )
    text_blocks_json: Mapped[Optional[List[Dict[str, Any]]]] = mapped_column(
        JSON,
        nullable=True,
    )
    extraction_method: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        default="pdfplumber",
    )
    extraction_status: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        default="extracted",
    )
    error_message: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    proposal: Mapped["Proposal"] = relationship(
        "Proposal",
        back_populates="document_pages",
    )

    def __repr__(self) -> str:
        return f"<DocumentPage(proposal_id={self.proposal_id}, page={self.page_number}, chars={self.char_count}, status='{self.extraction_status}')>"
