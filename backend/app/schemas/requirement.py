from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field


class RequirementBase(BaseModel):
    name: str = Field(..., max_length=255, description="Requirement name/title")
    description: Optional[str] = Field(None, description="Detailed specification description")
    category: Optional[str] = Field("General Specification", max_length=100, description="Criteria category")
    importance: str = Field(default="Mandatory", max_length=50, description="Mandatory, High, Medium, Low")
    acceptance_criteria: Optional[str] = Field(None, description="Exact threshold or benchmark criteria")


class RequirementCreate(RequirementBase):
    project_id: Optional[UUID] = None


class RequirementUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = Field(None, max_length=100)
    importance: Optional[str] = Field(None, max_length=50)
    acceptance_criteria: Optional[str] = None


class RequirementResponse(RequirementBase):
    id: UUID
    project_id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
