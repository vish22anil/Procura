from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class VendorBase(BaseModel):
    name: str = Field(..., max_length=255, description="Vendor / Supplier entity name")
    contact_person: Optional[str] = Field(None, max_length=255, description="Primary contact name")
    email: Optional[str] = Field(None, max_length=255, description="Contact email address")
    phone: Optional[str] = Field(None, max_length=50, description="Contact phone number")
    website: Optional[str] = Field(None, max_length=255, description="Vendor website URL")
    description: Optional[str] = Field(None, description="Company overview / capabilities")
    proposal_status: str = Field(default="No proposal", max_length=50, description="Proposal submission status")


class VendorCreate(VendorBase):
    project_id: Optional[UUID] = None


class VendorUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    contact_person: Optional[str] = Field(None, max_length=255)
    email: Optional[str] = Field(None, max_length=255)
    phone: Optional[str] = Field(None, max_length=50)
    website: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    proposal_status: Optional[str] = Field(None, max_length=50)


class VendorResponse(VendorBase):
    id: UUID
    project_id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
