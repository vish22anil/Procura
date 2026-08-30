import uuid
from typing import List, Optional
from sqlalchemy import String, Text, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class Requirement(Base, TimestampMixin):
    """
    Requirement evaluation criteria configured by the procurement team.
    Supports deterministic rule matching and operator thresholds.
    """
    __tablename__ = "requirements"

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
    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    category: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
        default="General Specification",
    )
    importance: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="Mandatory",
        index=True,
    )
    acceptance_criteria: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Optional explicit operator fields
    evaluation_field: Mapped[Optional[str]] = mapped_column(
        String(64),
        nullable=True,
    )  # 'sla', 'price', 'implementation_duration', 'contract_duration', 'payment_term', etc.
    operator: Mapped[Optional[str]] = mapped_column(
        String(32),
        nullable=True,
    )  # 'gte', 'lte', 'gt', 'lt', 'eq', 'contains', 'boolean_required'
    target_value: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    target_unit: Mapped[Optional[str]] = mapped_column(
        String(32),
        nullable=True,
    )
    target_currency: Mapped[Optional[str]] = mapped_column(
        String(16),
        nullable=True,
    )

    # Relationships
    project: Mapped["ProcurementProject"] = relationship(
        "ProcurementProject",
        back_populates="requirements",
    )
    findings: Mapped[List["ProposalFinding"]] = relationship(
        "ProposalFinding",
        back_populates="requirement",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        return f"<Requirement(id={self.id}, name='{self.name}', importance='{self.importance}')>"
