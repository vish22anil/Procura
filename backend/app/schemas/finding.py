from datetime import datetime
from typing import Optional, Any, List
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.evidence import EvidenceResponse


class FindingBase(BaseModel):
    finding_type: str = Field(default="compliance", max_length=50, description="compliance, pricing, sla, risk, deviation")
    title: str = Field(..., max_length=255, description="Finding summary title")
    description: str = Field(..., description="Detailed observation description")
    extracted_value: Optional[str] = Field(None, description="Raw extracted clause text")
    normalized_value: Optional[Any] = Field(None, description="Structured/parsed JSON value")
    confidence: Optional[float] = Field(None, ge=0.0, le=1.0, description="Model extraction confidence score")
    status: str = Field(default="pending", max_length=50, description="pending, accepted, rejected, clarification_requested")
    review_notes: Optional[str] = None


class FindingCreate(FindingBase):
    proposal_id: UUID
    requirement_id: Optional[UUID] = None


class FindingResponse(FindingBase):
    id: UUID
    proposal_id: UUID
    requirement_id: Optional[UUID]
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    evidence_references: List[EvidenceResponse] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
