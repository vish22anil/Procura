"""
Pydantic Domain Models for Extracted Clauses, Deterministic Facts, and Grounded Evidence.
"""

from datetime import datetime, timezone
from typing import Any, Dict, List, Literal, Optional
import uuid
from pydantic import BaseModel, ConfigDict, Field
from app.intelligence.document.models import BoundingBox


ClauseCategoryType = Literal[
    "pricing",
    "payment_terms",
    "contract_terms",
    "implementation",
    "sla",
    "support",
    "warranty",
    "technical_specification",
    "security",
    "compliance",
    "liability",
    "termination",
    "renewal",
    "other",
]


class EvidenceReferenceModel(BaseModel):
    """
    Evidence Citation grounding an extracted clause or fact to an exact document page
    and typography bounding box coordinates.
    """
    model_config = ConfigDict(from_attributes=True)

    document_id: uuid.UUID = Field(..., description="Parent proposal UUID")
    document_page_id: uuid.UUID = Field(..., description="Source DocumentPage UUID")
    page_number: int = Field(..., ge=1, description="1-indexed page number")
    quoted_text: str = Field(..., description="Verbatim source sentence or clause snippet")
    bounding_box: Optional[BoundingBox] = Field(None, description="Physical coordinates [x1, y1, x2, y2] in points")
    extraction_method: str = Field("deterministic_regex", description="Rule or parser method applied")
    rule_id: Optional[str] = Field(None, description="Deterministic rule identifier responsible for match")
    coordinate_status: str = Field(
        default="available",
        description="'available' if bounding_box is present, else 'Evidence coordinates unavailable'",
    )


class ExtractedFactModel(BaseModel):
    """
    Structured procurement fact extracted using transparent, deterministic rules.
    """
    model_config = ConfigDict(from_attributes=True)

    id: Optional[uuid.UUID] = Field(default_factory=uuid.uuid4)
    clause_id: Optional[uuid.UUID] = None
    proposal_id: Optional[uuid.UUID] = None
    document_page_id: Optional[uuid.UUID] = None
    fact_type: str = Field(..., description="price, contract_duration, sla, payment_term, warranty, etc.")
    normalized_value: Dict[str, Any] = Field(default_factory=dict, description="Standardized structured key-values")
    raw_value: str = Field(..., description="Literal string matched in source text")
    unit: Optional[str] = Field(None, description="Normalized measurement unit (e.g. 'months', 'days', '%', 'hours')")
    currency: Optional[str] = Field(None, description="ISO currency code (USD, INR, EUR, GBP)")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Rule match strength score (1.0 = exact rule pattern)")
    rule_id: str = Field(..., description="Canonical rule code (e.g. RULE-PRICE-001)")
    evidence_reference: EvidenceReferenceModel = Field(..., description="Grounded page and bounding citation")


class ExtractedClauseModel(BaseModel):
    """
    Procurement-relevant segmented clause block with classified category and extracted facts.
    """
    model_config = ConfigDict(from_attributes=True)

    id: Optional[uuid.UUID] = Field(default_factory=uuid.uuid4)
    proposal_id: uuid.UUID = Field(..., description="Parent proposal UUID")
    document_page_id: uuid.UUID = Field(..., description="Source DocumentPage UUID")
    category: str = Field(..., description="pricing, sla, warranty, support, termination, etc.")
    title: str = Field(..., description="Clause title or recognized section header")
    raw_text: str = Field(..., description="Full raw paragraph or section text")
    normalized_text: str = Field(..., description="Whitespace and casing normalized text")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Deterministic classification strength")
    extraction_method: str = Field("rule_segmenter", description="Segmenter method applied")
    evidence_reference: EvidenceReferenceModel = Field(..., description="Evidence grounding citation")
    facts: List[ExtractedFactModel] = Field(default_factory=list, description="Extracted procurement facts")
    created_at: Optional[datetime] = Field(default_factory=lambda: datetime.now(timezone.utc))
