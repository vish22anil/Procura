from datetime import date
from typing import List, Optional
from uuid import UUID
from pydantic import BaseModel, Field, field_validator, model_validator


class LineItem(BaseModel):
    part_number: str = Field(default="", max_length=60)
    description: str = Field(..., min_length=1, max_length=255)
    quantity: float = Field(..., gt=0, le=1e9)
    unit: str = Field(default="pcs", min_length=1, max_length=20)


class SupplierInvite(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    email: str = Field(..., pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=255)


class RfqCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    category: str = Field(..., min_length=1, max_length=100)
    currency: str = Field(default="INR", min_length=3, max_length=3)
    delivery_location: str = Field(..., min_length=1, max_length=255)
    required_by: date
    quote_deadline: date
    payment_days: int = Field(default=30, ge=0, le=365)
    warranty_months: int = Field(default=12, ge=0, le=240)
    certifications: List[str] = Field(default_factory=list, max_length=20)
    notes: Optional[str] = Field(default=None, max_length=4000)
    items: List[LineItem] = Field(..., min_length=1, max_length=100)
    suppliers: List[SupplierInvite] = Field(..., min_length=1, max_length=30)

    @model_validator(mode="after")
    def check_dates(self):
        if self.quote_deadline < date.today():
            raise ValueError("Quote deadline cannot be in the past.")
        if self.required_by < self.quote_deadline:
            raise ValueError("Required-by date cannot be before the quote deadline.")
        return self


class QuotationSubmit(BaseModel):
    unit_prices: List[float] = Field(..., min_length=1, max_length=100)
    gst_percent: float = Field(..., ge=0, le=50)
    delivery_days: int = Field(..., ge=0, le=730)
    payment_days: int = Field(..., ge=0, le=365)
    advance_percent: float = Field(default=0, ge=0, le=100)
    warranty_months: int = Field(..., ge=0, le=240)
    certifications: List[str] = Field(default_factory=list, max_length=20)
    remarks: str = Field(default="", max_length=2000)
    signer_name: str = Field(..., min_length=2, max_length=255)
    signer_title: str = Field(..., min_length=2, max_length=255)
    signature: str = Field(..., max_length=300_000)
    accept_nda: bool
    accept_declaration: bool

    @field_validator("unit_prices")
    @classmethod
    def positive_prices(cls, prices):
        if any(not 0 < p <= 1e9 for p in prices):
            raise ValueError("Every unit price must be more than zero.")
        return prices

    @field_validator("signature")
    @classmethod
    def png_signature(cls, value):
        if not value.startswith("data:image/png;base64,"):
            raise ValueError("Please draw your signature.")
        return value

    @model_validator(mode="after")
    def must_accept(self):
        if not (self.accept_nda and self.accept_declaration):
            raise ValueError("Please accept the NDA and the declaration.")
        return self


class ApproveRequest(BaseModel):
    supplier_id: UUID
    justification: str = Field(..., min_length=5, max_length=2000)


class ScoringSettings(BaseModel):
    technical_weight: int = Field(..., ge=0, le=100)
    commercial_weight: int = Field(..., ge=0, le=100)
    risk_weight: int = Field(..., ge=0, le=100)
    min_coverage: int = Field(..., ge=0, le=100)

    @model_validator(mode="after")
    def weights_total(self):
        if self.technical_weight + self.commercial_weight + self.risk_weight != 100:
            raise ValueError("The three weights must add up to 100.")
        return self
