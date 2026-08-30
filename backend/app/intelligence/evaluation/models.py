"""
Domain Pydantic models and schemas for Requirement Matching, Scoring, and Risk Engine.
"""

import uuid
from datetime import datetime, timezone
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class MatchStatus(str, Enum):
    MEETS = "meets"
    PARTIALLY_MEETS = "partially_meets"
    DOES_NOT_MEET = "does_not_meet"
    UNKNOWN = "unknown"
    NOT_EVALUATED = "not_evaluated"


class EvaluationOperator(str, Enum):
    GTE = "gte"
    LTE = "lte"
    GT = "gt"
    LT = "lt"
    EQ = "eq"
    CONTAINS = "contains"
    BOOLEAN_REQUIRED = "boolean_required"


class RequirementImportance(str, Enum):
    MANDATORY = "Mandatory"
    HIGH = "High"
    IMPORTANT = "Important"
    MEDIUM = "Medium"
    LOW = "Low"
    OPTIONAL = "Optional"


class RiskSeverity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class RequirementMatchResult(BaseModel):
    requirement_id: uuid.UUID
    requirement_name: str
    requirement_category: str
    importance: str
    proposal_id: uuid.UUID
    vendor_id: uuid.UUID
    status: MatchStatus
    score: float = Field(ge=0.0, le=1.0, default=0.0)
    reason: str
    extracted_value: Optional[str] = None
    target_value: Optional[str] = None
    source_fact_id: Optional[uuid.UUID] = None
    evidence_reference: Optional[Dict[str, Any]] = None


class RiskFindingModel(BaseModel):
    id: Optional[uuid.UUID] = None
    project_id: uuid.UUID
    vendor_id: uuid.UUID
    proposal_id: uuid.UUID
    rule_id: str
    severity: RiskSeverity
    title: str
    description: str
    source_type: str = "requirement"
    source_id: Optional[str] = None
    evidence_reference: Optional[Dict[str, Any]] = None


class DimensionScoreModel(BaseModel):
    dimension: str  # 'commercial', 'technical', 'risk'
    score: float = Field(ge=0.0, le=100.0, default=0.0)
    coverage_percentage: float = Field(ge=0.0, le=100.0, default=0.0)
    evaluated_count: int = 0
    total_count: int = 0
    unknown_count: int = 0
    critical_failures: int = 0


class VendorEvaluationModel(BaseModel):
    id: Optional[uuid.UUID] = None
    project_id: uuid.UUID
    vendor_id: uuid.UUID
    vendor_name: str
    proposal_id: uuid.UUID
    overall_score: float = Field(ge=0.0, le=100.0, default=0.0)
    coverage_percentage: float = Field(ge=0.0, le=100.0, default=0.0)
    commercial_score: float = Field(ge=0.0, le=100.0, default=0.0)
    technical_score: float = Field(ge=0.0, le=100.0, default=0.0)
    risk_score: float = Field(ge=0.0, le=100.0, default=0.0)
    mandatory_failures: int = 0
    unknown_count: int = 0
    risk_count: int = 0
    ranking_eligible: bool = True
    rank: Optional[int] = None
    status: str = "completed"
    decision_recommendation: Optional[str] = "requires_human_review"
    dimension_scores: Dict[str, Any] = Field(default_factory=dict)
    requirement_matches: List[RequirementMatchResult] = Field(default_factory=list)
    risk_findings: List[RiskFindingModel] = Field(default_factory=list)
    generated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class MultiVendorComparisonMatrix(BaseModel):
    project_id: uuid.UUID
    project_name: str
    total_vendors: int
    evaluated_vendors: int
    ranking_eligible_vendors: int
    vendors: List[VendorEvaluationModel]
    comparison_timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
