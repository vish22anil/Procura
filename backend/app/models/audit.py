import uuid
from datetime import datetime
from typing import Optional, Any
from sqlalchemy import String, Text, DateTime, ForeignKey, JSON, Uuid, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, utc_now


class AuditEvent(Base):
    """
    Immutable audit event record tracking procurement operations and governance lifecycle.
    """
    __tablename__ = "audit_events"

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
    event_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )  # 'procurement_created', 'requirement_created', 'requirement_updated', 'vendor_created', 'proposal_uploaded', 'proposal_processed', 'evaluation_generated', 'evidence_reviewed', 'decision_finalized'
    actor_id: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    entity_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )  # 'project', 'requirement', 'vendor', 'proposal', 'finding', 'review', 'clarification'
    entity_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        nullable=True,
    )
    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    metadata_json: Mapped[Optional[Any]] = mapped_column(
        JSON,
        nullable=True,
    )
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utc_now,
        nullable=False,
        index=True,
    )

    # Hash chain: each entry includes the hash of the one before it.
    sequence: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    previous_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    entry_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    # Relationships
    project: Mapped["ProcurementProject"] = relationship(
        "ProcurementProject",
        back_populates="audit_events",
    )

    def __repr__(self) -> str:
        return f"<AuditEvent(id={self.id}, type='{self.event_type}', actor='{self.actor_id}')>"
