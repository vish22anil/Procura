import uuid
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.procurement import ProcurementProject
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.models.document_page import DocumentPage


def test_clause_and_fact_extraction_api_lifecycle(api_client: TestClient, db_session: Session):
    # 1. Seed database entities
    project = ProcurementProject(name="Global SIEM Sourcing", category="Security", status="Active")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="SecureCloud Systems")
    db_session.add(vendor)
    db_session.flush()

    proposal = Proposal(
        project_id=project.id,
        vendor_id=vendor.id,
        original_filename="securecloud_proposal.pdf",
        stored_filename="storage/proposals/test_secure.pdf",
        file_size=1024,
        checksum_sha256="c" * 64,
        processing_status="extracted",
    )
    db_session.add(proposal)
    db_session.flush()

    # Seed DocumentPage with rich procurement clauses
    page1 = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=proposal.id,
        page_number=1,
        width=612.0,
        height=792.0,
        extracted_text="""
        Commercial Proposal
        The total enterprise annual subscription is $95,000 per annum.
        Contract period is 3 years with 30 days notice for termination.
        """,
        text_blocks_json=[
            {"text": "commercial", "bounding_box": {"x1": 50, "y1": 50, "x2": 150, "y2": 70}},
            {"text": "$95,000", "bounding_box": {"x1": 100, "y1": 100, "x2": 160, "y2": 120}},
        ],
    )
    page2 = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=proposal.id,
        page_number=2,
        width=612.0,
        height=792.0,
        extracted_text="""
        Service Level Agreement
        SecureCloud commits to 99.99% availability monthly.
        Standard 24x7 support coverage is included.
        """,
    )
    db_session.add_all([page1, page2])
    db_session.commit()

    # 2. Trigger Extraction Endpoint
    extract_resp = api_client.post(f"/api/v1/proposals/{proposal.id}/extract")
    assert extract_resp.status_code == 200
    extract_data = extract_resp.json()
    assert extract_data["status"] == "extracted"
    assert extract_data["clauses_count"] >= 2
    assert extract_data["facts_count"] >= 3

    # 3. Test Idempotency (repeated extraction should yield consistent counts, no duplicates)
    re_extract_resp = api_client.post(f"/api/v1/proposals/{proposal.id}/extract")
    assert re_extract_resp.status_code == 200
    assert re_extract_resp.json()["clauses_count"] == extract_data["clauses_count"]
    assert re_extract_resp.json()["facts_count"] == extract_data["facts_count"]

    # 4. Get Clauses Endpoint
    clauses_resp = api_client.get(f"/api/v1/proposals/{proposal.id}/clauses")
    assert clauses_resp.status_code == 200
    clauses = clauses_resp.json()
    assert len(clauses) >= 2

    # Category Filter
    pricing_resp = api_client.get(f"/api/v1/proposals/{proposal.id}/clauses?category=pricing")
    assert pricing_resp.status_code == 200
    pricing_clauses = pricing_resp.json()
    assert len(pricing_clauses) >= 1
    assert pricing_clauses[0]["category"] == "pricing"

    # 5. Get Facts Endpoint
    facts_resp = api_client.get(f"/api/v1/proposals/{proposal.id}/facts")
    assert facts_resp.status_code == 200
    facts = facts_resp.json()
    assert len(facts) >= 3

    # Fact Type Filter
    price_facts_resp = api_client.get(f"/api/v1/proposals/{proposal.id}/facts?fact_type=price")
    assert price_facts_resp.status_code == 200
    price_facts = price_facts_resp.json()
    assert len(price_facts) >= 1
    first_fact_id = price_facts[0]["id"]

    # 6. Get Evidence Reference Endpoint
    evidence_resp = api_client.get(f"/api/v1/proposals/{proposal.id}/evidence/{first_fact_id}")
    assert evidence_resp.status_code == 200
    evidence_data = evidence_resp.json()
    assert evidence_data["fact_id"] == first_fact_id
    assert "evidence" in evidence_data
    assert evidence_data["evidence"]["page_number"] == 1
    assert evidence_data["rule_id"] in ("RULE-PRICE-001", "RULE-PRICE-002")

    # 7. Test Cross-Proposal Isolation (Non-matching proposal ID -> 404)
    fake_proposal_id = uuid.uuid4()
    isolated_resp = api_client.get(f"/api/v1/proposals/{fake_proposal_id}/evidence/{first_fact_id}")
    assert isolated_resp.status_code == 404
