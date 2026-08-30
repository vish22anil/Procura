from datetime import datetime
from typing import Any, Dict, Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field


class ProposalBase(BaseModel):
    original_filename: str = Field(..., max_length=255, description="Original uploaded filename")
    mime_type: str = Field(default="application/pdf", max_length=100, description="MIME content type")
    file_size: int = Field(..., ge=0, description="File size in bytes")
    checksum_sha256: str = Field(..., min_length=64, max_length=64, description="SHA-256 binary checksum")
    processing_status: str = Field(default="uploaded", max_length=50, description="Lifecycle status")
    notes: Optional[str] = Field(None, description="Optional submission notes")


class ProposalCreate(ProposalBase):
    project_id: UUID
    vendor_id: UUID
    stored_filename: str = Field(..., max_length=255, description="Storage key / filepath")


class ProposalResponse(ProposalBase):
    id: UUID
    project_id: UUID
    vendor_id: UUID
    stored_filename: str
    page_count: Optional[int] = None
    extracted_text_length: Optional[int] = None
    extraction_method: Optional[str] = None
    document_metadata: Optional[Dict[str, Any]] = None
    processing_started_at: Optional[datetime] = None
    processing_completed_at: Optional[datetime] = None
    processing_error: Optional[str] = None
    uploaded_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
