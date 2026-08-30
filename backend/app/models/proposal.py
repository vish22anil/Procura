import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from sqlalchemy import String, Text, Integer, BigInteger, JSON, DateTime, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin, utc_now


class Proposal(Base, TimestampMixin):
    """
    Vendor Proposal document uploaded for structured evaluation and compliance auditing.
    Preserves document-level processing metadata and page-level provenance hierarchy.
    """
    __tablename__ = "proposals"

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
    original_filename: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    stored_filename: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    mime_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        default="application/pdf",
    )
    file_size: Mapped[int] = mapped_column(
        BigInteger,
        nullable=False,
    )
    checksum_sha256: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        index=True,
    )
    processing_status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="uploaded",
        index=True,
    )
    notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    uploaded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utc_now,
        nullable=False,
    )

    # Document Ingestion Processing Metadata
    page_count: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
    )
    extracted_text_length: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        nullable=True,
    )
    processing_started_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    processing_completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    extraction_method: Mapped[Optional[str]] = mapped_column(
        String(64),
        nullable=True,
    )
    processing_error: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    document_metadata: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
    )

    # Relationships
    project: Mapped["ProcurementProject"] = relationship(
        "ProcurementProject",
        back_populates="proposals",
    )
    vendor: Mapped["Vendor"] = relationship(
        "Vendor",
        back_populates="proposals",
    )
    document_pages: Mapped[List["DocumentPage"]] = relationship(
        "DocumentPage",
        back_populates="proposal",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    clauses: Mapped[List["Clause"]] = relationship(
        "Clause",
        back_populates="proposal",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    findings: Mapped[List["ProposalFinding"]] = relationship(
        "ProposalFinding",
        back_populates="proposal",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    evidence_references: Mapped[List["EvidenceReference"]] = relationship(
        "EvidenceReference",
        back_populates="proposal",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    review_actions: Mapped[List["ReviewAction"]] = relationship(
        "ReviewAction",
        back_populates="proposal",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    clarification_requests: Mapped[List["ClarificationRequest"]] = relationship(
        "ClarificationRequest",
        back_populates="proposal",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<Proposal(id={self.id}, filename='{self.original_filename}', status='{self.processing_status}', pages={self.page_count})>"
