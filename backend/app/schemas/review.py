from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field


class ReviewActionBase(BaseModel):
    action: str = Field(..., max_length=50, description="accept, reject, request_clarification")
    reviewer: str = Field(..., max_length=255, description="Procurement reviewer identifier")
    comment: Optional[str] = Field(None, description="Review justification / notes")


class ReviewActionCreate(ReviewActionBase):
    finding_id: UUID
    proposal_id: UUID


class ReviewActionResponse(ReviewActionBase):
    id: UUID
    finding_id: UUID
    proposal_id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
