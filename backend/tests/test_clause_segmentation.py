import uuid
import pytest
from app.models.document_page import DocumentPage
from app.intelligence.document.clauses.segmenter import ClauseSegmenter


def test_pricing_and_commercial_clause_detection():
    proposal_id = uuid.uuid4()
    page = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=proposal_id,
        page_number=1,
        width=612.0,
        height=792.0,
        extracted_text="""
        Commercial Proposal
        The total enterprise license fee for CloudScale SIEM is $120,000 per annum.
        All pricing is inclusive of standard software upgrades and maintenance.
        """,
        text_blocks_json=[
            {"text": "commercial", "bounding_box": {"x1": 50, "y1": 50, "x2": 150, "y2": 70}},
            {"text": "proposal", "bounding_box": {"x1": 155, "y1": 50, "x2": 230, "y2": 70}},
            {"text": "$120,000", "bounding_box": {"x1": 100, "y1": 100, "x2": 160, "y2": 120}},
        ],
    )

    clauses = ClauseSegmenter.segment_pages([page], proposal_id)
    assert len(clauses) >= 1
    pricing_clause = next((c for c in clauses if c.category == "pricing"), None)
    assert pricing_clause is not None
    assert pricing_clause.confidence >= 0.80
    assert "Commercial Proposal" in pricing_clause.title
    assert pricing_clause.evidence_reference.page_number == 1
    assert pricing_clause.evidence_reference.bounding_box is not None
    assert pricing_clause.evidence_reference.bounding_box.x1 == 50.0


def test_sla_and_support_clause_detection():
    proposal_id = uuid.uuid4()
    page = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=proposal_id,
        page_number=2,
        width=612.0,
        height=792.0,
        extracted_text="""
        Service Level Agreement
        CloudScale commits to a 99.95% monthly uptime guarantee across all deployed cloud regions.
        Critical incident response time is guaranteed within 1 hour.

        Support & Maintenance
        24x7 support coverage is provided via our global enterprise technical assistance center.
        """,
    )

    clauses = ClauseSegmenter.segment_pages([page], proposal_id)
    assert len(clauses) >= 2
    categories = [c.category for c in clauses]
    assert "sla" in categories
    assert "support" in categories


def test_payment_and_termination_clause_detection():
    proposal_id = uuid.uuid4()
    page = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=proposal_id,
        page_number=3,
        width=612.0,
        height=792.0,
        extracted_text="""
        Payment Terms
        Payment shall be made as 50% upfront upon contract signing and remaining 50% upon final acceptance.
        Invoices are subject to Net 30 days credit.

        Termination for Convenience
        Either party may terminate this agreement with 60 days written notice.
        """,
    )

    clauses = ClauseSegmenter.segment_pages([page], proposal_id)
    categories = [c.category for c in clauses]
    assert "payment_terms" in categories
    assert "termination" in categories


def test_missing_coordinates_graceful_handling():
    proposal_id = uuid.uuid4()
    # Page with text but no text blocks (e.g. coordinates unavailable from parser)
    page = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=proposal_id,
        page_number=1,
        width=612.0,
        height=792.0,
        extracted_text="""
        Warranty Coverage
        The hardware appliances carry a 3 years comprehensive warranty.
        """,
        text_blocks_json=None,
    )

    clauses = ClauseSegmenter.segment_pages([page], proposal_id)
    assert len(clauses) >= 1
    w_clause = clauses[0]
    assert w_clause.category == "warranty"
    assert w_clause.evidence_reference.bounding_box is None
    assert w_clause.evidence_reference.coordinate_status == "Evidence coordinates unavailable"
