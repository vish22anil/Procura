"""
Pydantic Schemas for Evaluation and Multi-Vendor Comparison APIs.
"""

import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class RequirementEvaluationResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    proposal_id: uuid.UUID
    vendor_id: uuid.UUID
    requirement_id: uuid.UUID
    fact_id: Optional[uuid.UUID] = None
    status: str
    score: float
    reason: str
    extracted_value: Optional[str] = None
    target_value: Optional[str] = None
    evidence_reference: Optional[Dict[str, Any]] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RiskFindingResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    vendor_id: uuid.UUID
    proposal_id: uuid.UUID
    rule_id: str
    severity: str
    title: str
    description: str
    source_type: str
    source_id: Optional[str] = None
    evidence_reference: Optional[Dict[str, Any]] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class VendorEvaluationResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    vendor_id: uuid.UUID
    proposal_id: uuid.UUID
    overall_score: float
    coverage_percentage: float
    commercial_score: float
    technical_score: float
    risk_score: float
    mandatory_failures: int
    unknown_count: int
    risk_count: int
    ranking_eligible: bool
    rank: Optional[int] = None
    dimension_scores: Dict[str, Any]
    status: str
    decision_recommendation: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ComparisonMatrixResponse(BaseModel):
    project_id: uuid.UUID
    project_name: str
    total_vendors: int
    evaluated_vendors: int
    ranking_eligible_vendors: int
    vendors: List[Dict[str, Any]]
    comparison_timestamp: datetime
