from datetime import datetime
from typing import Optional, Any
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field


class EvidenceBase(BaseModel):
    page_number: Optional[int] = Field(None, ge=1, description="1-indexed document page number")
    quoted_text: Optional[str] = Field(None, description="Exact quoted snippet from document")
    bounding_box: Optional[Any] = Field(None, description="Coordinate bounding box {x1, y1, x2, y2}")
    extraction_method: Optional[str] = Field(None, max_length=50, description="ocr_table_parser, clause_extractor, etc.")
    confidence: Optional[float] = Field(None, ge=0.0, le=1.0, description="Citation grounding confidence")
    checksum_sha256: Optional[str] = Field(None, max_length=64, description="Page/chunk checksum")


class EvidenceCreate(EvidenceBase):
    proposal_id: UUID
    finding_id: Optional[UUID] = None


class EvidenceResponse(EvidenceBase):
    id: UUID
    proposal_id: UUID
    finding_id: Optional[UUID]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
