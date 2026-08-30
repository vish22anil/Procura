import uuid
from datetime import datetime, date, timezone
from decimal import Decimal
import pytest
from pydantic import ValidationError

from app.schemas.procurement import ProcurementCreate, ProcurementResponse
from app.schemas.requirement import RequirementCreate, RequirementResponse
from app.schemas.vendor import VendorCreate, VendorResponse
from app.schemas.proposal import ProposalCreate, ProposalResponse
from app.schemas.finding import FindingCreate, FindingResponse
from app.schemas.evidence import EvidenceCreate, EvidenceResponse
from app.schemas.review import ReviewActionCreate, ReviewActionResponse
from app.schemas.clarification import ClarificationRequestCreate, ClarificationRequestResponse
from app.schemas.audit import AuditEventCreate, AuditEventResponse


def test_procurement_create_validation():
    valid = ProcurementCreate(
        name="Data Center Refresh",
        category="Hardware",
        budget=Decimal("750000.00"),
        currency="USD",
        deadline=date(2026, 11, 30),
    )
    assert valid.name == "Data Center Refresh"
    assert valid.currency == "USD"

    # Negative budget should fail
    with pytest.raises(ValidationError):
        ProcurementCreate(
            name="Invalid Project",
            category="Hardware",
            budget=Decimal("-500.00"),
        )


def test_proposal_checksum_validation():
    proj_id = uuid.uuid4()
    vendor_id = uuid.uuid4()

    # Valid 64-char SHA256
    valid = ProposalCreate(
        project_id=proj_id,
        vendor_id=vendor_id,
        original_filename="proposal.pdf",
        stored_filename="proposal.pdf",
        file_size=1024,
        checksum_sha256="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    )
    assert len(valid.checksum_sha256) == 64

    # Invalid checksum length
    with pytest.raises(ValidationError):
        ProposalCreate(
            project_id=proj_id,
            vendor_id=vendor_id,
            original_filename="proposal.pdf",
            stored_filename="proposal.pdf",
            file_size=1024,
            checksum_sha256="tooshort",
        )


def test_evidence_confidence_bounds():
    prop_id = uuid.uuid4()

    valid = EvidenceCreate(
        proposal_id=prop_id,
        page_number=3,
        confidence=0.88,
    )
    assert valid.confidence == 0.88

    # Confidence > 1.0 should fail
    with pytest.raises(ValidationError):
        EvidenceCreate(
            proposal_id=prop_id,
            confidence=1.5,
        )


def test_schema_from_attributes_mapping():
    now = datetime.now(timezone.utc)
    project_id = uuid.uuid4()

    class MockProject:
        def __init__(self):
            self.id = project_id
            self.name = "SaaS ERP"
            self.description = "Core ERP selection"
            self.category = "Software"
            self.budget = Decimal("200000.00")
            self.currency = "EUR"
            self.deadline = None
            self.evaluation_objective = None
            self.status = "Active"
            self.created_at = now
            self.updated_at = now
            self.requirements_count = 12
            self.vendors_count = 4
            self.proposals_count = 3

    resp = ProcurementResponse.model_validate(MockProject())
    assert resp.id == project_id
    assert resp.currency == "EUR"
    assert resp.requirements_count == 12
    assert resp.vendors_count == 4
    assert resp.proposals_count == 3
