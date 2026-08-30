import uuid
from typing import List, Optional
from sqlalchemy import String, Text, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class Vendor(Base, TimestampMixin):
    """
    Participating vendor/supplier registered for a procurement project.
    """
    __tablename__ = "vendors"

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
        index=True,
    )
    contact_person: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    email: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    phone: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
    )
    website: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    proposal_status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="No proposal",
    )

    # Relationships
    project: Mapped["ProcurementProject"] = relationship(
        "ProcurementProject",
        back_populates="vendors",
    )
    proposals: Mapped[List["Proposal"]] = relationship(
        "Proposal",
        back_populates="vendor",
        cascade="all, delete-orphan",
    )
    clarification_requests: Mapped[List["ClarificationRequest"]] = relationship(
        "ClarificationRequest",
        back_populates="vendor",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        return f"<Vendor(id={self.id}, name='{self.name}', status='{self.proposal_status}')>"
