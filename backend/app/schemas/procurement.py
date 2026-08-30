from datetime import date, datetime
from decimal import Decimal
from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field


class ProcurementBase(BaseModel):
    name: str = Field(..., max_length=255, description="Procurement project name")
    description: Optional[str] = Field(None, description="Detailed project scope & background")
    category: str = Field(..., max_length=100, description="Procurement category")
    budget: Optional[Decimal] = Field(None, ge=0, description="Approved budget ceiling")
    currency: str = Field(default="USD", min_length=3, max_length=3, description="ISO currency code")
    deadline: Optional[date] = Field(None, description="Submission deadline cutoff")
    evaluation_objective: Optional[str] = Field(None, description="Target evaluation criteria & benchmark")
    status: str = Field(default="Draft", max_length=50, description="Lifecycle status")


class ProcurementCreate(ProcurementBase):
    pass


class ProcurementUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = Field(None, max_length=100)
    budget: Optional[Decimal] = Field(None, ge=0)
    currency: Optional[str] = Field(None, min_length=3, max_length=3)
    deadline: Optional[date] = None
    evaluation_objective: Optional[str] = None
    status: Optional[str] = Field(None, max_length=50)


class ProcurementResponse(ProcurementBase):
    id: UUID
    decision_metadata: Optional[Dict[str, Any]] = None
    created_at: datetime
    updated_at: datetime
    requirements_count: Optional[int] = Field(default=0, description="Total criteria count")
    vendors_count: Optional[int] = Field(default=0, description="Total participating suppliers")
    proposals_count: Optional[int] = Field(default=0, description="Total uploaded proposals")

    model_config = ConfigDict(from_attributes=True)


class DecisionRequest(BaseModel):
    selected_vendor_id: UUID = Field(..., description="Awarded vendor identifier")
    comment: str = Field(..., min_length=1, description="Official procurement award justification")
    reviewer: Optional[str] = Field(default="chief_procurement_officer", max_length=255)


class DecisionResponse(BaseModel):
    project_id: UUID
    status: str
    selected_vendor_id: UUID
    selected_vendor_name: str
    comment: str
    reviewer: str
    finalized_at: datetime


class ExecutiveReportSummaryResponse(BaseModel):
    project_id: UUID
    project_name: str
    category: str
    budget: Optional[float] = None
    currency: str
    deadline: Optional[str] = None
    status: str
    created_at: datetime
    requirements_count: int
    mandatory_requirements_count: int
    vendors_count: int
    proposals_count: int
    processed_proposals_count: int
    evaluation_status: str
    vendors: List[Dict[str, Any]]
    review_summary: Dict[str, int]
    audit_events_count: int
    decision: Optional[Dict[str, Any]] = None
