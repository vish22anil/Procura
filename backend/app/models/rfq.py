import uuid
from datetime import date, datetime
from typing import Any, List, Optional
from sqlalchemy import String, Text, Date, DateTime, ForeignKey, JSON, Uuid, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class Rfq(Base, TimestampMixin):
    """Request for quotation sent to suppliers."""
    __tablename__ = "rfqs"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    number: Mapped[str] = mapped_column(String(30), nullable=False, unique=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    buyer_company: Mapped[str] = mapped_column(String(255), nullable=False)
    buyer_contact: Mapped[str] = mapped_column(String(255), nullable=False)
    currency: Mapped[str] = mapped_column(String(3), nullable=False, default="INR")
    delivery_location: Mapped[str] = mapped_column(String(255), nullable=False)
    required_by: Mapped[date] = mapped_column(Date, nullable=False)
    quote_deadline: Mapped[date] = mapped_column(Date, nullable=False)
    payment_days: Mapped[int] = mapped_column(Integer, nullable=False, default=30)
    warranty_months: Mapped[int] = mapped_column(Integer, nullable=False, default=12)
    certifications: Mapped[Any] = mapped_column(JSON, nullable=False, default=list)
    items: Mapped[Any] = mapped_column(JSON, nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    suppliers: Mapped[List["RfqSupplier"]] = relationship(
        "RfqSupplier", back_populates="rfq", cascade="all, delete-orphan", lazy="selectin",
        order_by="RfqSupplier.created_at",
    )
    purchase_order: Mapped[Optional["PurchaseOrder"]] = relationship(
        "PurchaseOrder", back_populates="rfq", cascade="all, delete-orphan", uselist=False, lazy="selectin"
    )


class RfqSupplier(Base, TimestampMixin):
    """A supplier invited to an RFQ. Only the hash of their private link is stored."""
    __tablename__ = "rfq_suppliers"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    rfq_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("rfqs.id", ondelete="CASCADE"), nullable=False, index=True
    )
    vendor_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("vendors.id", ondelete="CASCADE"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    token_hash: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    opened_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    rfq: Mapped["Rfq"] = relationship("Rfq", back_populates="suppliers")
    quotation: Mapped[Optional["Quotation"]] = relationship(
        "Quotation", back_populates="supplier", cascade="all, delete-orphan", uselist=False, lazy="selectin"
    )


class Quotation(Base, TimestampMixin):
    """Signed quotation. It is never edited after submission."""
    __tablename__ = "quotations"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    supplier_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("rfq_suppliers.id", ondelete="CASCADE"), nullable=False, unique=True
    )
    # Exactly what was signed, kept as one document so it can be hashed.
    content: Mapped[Any] = mapped_column(JSON, nullable=False)
    content_hash: Mapped[str] = mapped_column(String(64), nullable=False)

    supplier: Mapped["RfqSupplier"] = relationship("RfqSupplier", back_populates="quotation")


class PurchaseOrder(Base, TimestampMixin):
    __tablename__ = "purchase_orders"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    rfq_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("rfqs.id", ondelete="CASCADE"), nullable=False, unique=True
    )
    supplier_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("rfq_suppliers.id", ondelete="CASCADE"), nullable=False
    )
    number: Mapped[str] = mapped_column(String(30), nullable=False, unique=True)
    approved_by: Mapped[str] = mapped_column(String(255), nullable=False)
    justification: Mapped[str] = mapped_column(Text, nullable=False)

    rfq: Mapped["Rfq"] = relationship("Rfq", back_populates="purchase_order")
