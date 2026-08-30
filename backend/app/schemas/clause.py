import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class ClauseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    proposal_id: uuid.UUID
    document_page_id: uuid.UUID
    category: str
    title: str
    raw_text: str
    normalized_text: str
    confidence: float
    extraction_method: str
    evidence_reference: Dict[str, Any]
    created_at: datetime


class FactResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    proposal_id: uuid.UUID
    clause_id: uuid.UUID
    document_page_id: uuid.UUID
    fact_type: str
    normalized_value: Dict[str, Any]
    raw_value: str
    unit: Optional[str] = None
    currency: Optional[str] = None
    confidence: float
    rule_id: str
    evidence_reference: Dict[str, Any]
    created_at: datetime


class ExtractionTriggerResponse(BaseModel):
    status: str
    proposal_id: uuid.UUID
    clauses_count: int
    facts_count: int
    message: str
