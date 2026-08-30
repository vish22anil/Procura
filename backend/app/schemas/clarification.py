from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field


class ClarificationRequestBase(BaseModel):
    subject: str = Field(..., max_length=255, description="Inquiry subject line")
    message: str = Field(..., description="Clarification request body")
    status: str = Field(default="draft", max_length=50, description="draft, sent, resolved")
    created_by: str = Field(default="procurement_officer", max_length=255, description="Authoring user ID")


class ClarificationRequestCreate(ClarificationRequestBase):
    project_id: Optional[UUID] = None
    proposal_id: Optional[UUID] = None
    vendor_id: Optional[UUID] = None
    requirement_id: Optional[UUID] = None
    finding_id: Optional[UUID] = None


class ClarificationRequestResponse(ClarificationRequestBase):
    id: UUID
    project_id: UUID
    proposal_id: UUID
    vendor_id: UUID
    requirement_id: Optional[UUID] = None
    finding_id: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
