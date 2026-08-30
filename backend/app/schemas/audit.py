from datetime import datetime
from typing import Optional, Any
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field


class AuditEventBase(BaseModel):
    event_type: str = Field(..., max_length=100, description="Canonical event identifier")
    actor_id: str = Field(..., max_length=255, description="Acting user/system ID")
    entity_type: str = Field(..., max_length=100, description="project, proposal, finding, etc.")
    entity_id: Optional[str] = Field(None, max_length=36, description="Referenced entity UUID")
    description: str = Field(..., description="Human-readable event log description")
    metadata_json: Optional[Any] = Field(None, description="Structured contextual event payload")


class AuditEventCreate(AuditEventBase):
    project_id: UUID


class AuditEventResponse(AuditEventBase):
    id: UUID
    project_id: UUID
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)
