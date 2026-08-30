import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import List, Optional, Any
from sqlalchemy import String, Text, Numeric, Date, DateTime, Uuid, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class ProcurementProject(Base, TimestampMixin):
    """
    Core Procurement Project entity representing an enterprise sourcing initiative.
    """
    __tablename__ = "projects"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid.uuid4,
    )
    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True,
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    category: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )
    budget: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(15, 2),
        nullable=True,
    )
    currency: Mapped[str] = mapped_column(
        String(3),
        nullable=False,
        default="USD",
    )
    deadline: Mapped[Optional[date]] = mapped_column(
        Date,
        nullable=True,
    )
    evaluation_objective: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="Draft",
        index=True,
    )
    decision_metadata: Mapped[Optional[Any]] = mapped_column(
        JSON,
        nullable=True,
    )

    # Relationships
    requirements: Mapped[List["Requirement"]] = relationship(
        "Requirement",
        back_populates="project",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    vendors: Mapped[List["Vendor"]] = relationship(
        "Vendor",
        back_populates="project",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    proposals: Mapped[List["Proposal"]] = relationship(
        "Proposal",
        back_populates="project",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    audit_events: Mapped[List["AuditEvent"]] = relationship(
        "AuditEvent",
        back_populates="project",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    clarification_requests: Mapped[List["ClarificationRequest"]] = relationship(
        "ClarificationRequest",
        back_populates="project",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<ProcurementProject(id={self.id}, name='{self.name}', status='{self.status}')>"
