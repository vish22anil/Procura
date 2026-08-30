import uuid
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.procurement import ProcurementProject
from app.models.requirement import Requirement
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.models.document_page import DocumentPage
from app.models.clause import Clause
from app.models.fact import ProcurementFact
from app.models.finding import ProposalFinding


def test_full_evaluation_api_lifecycle(api_client: TestClient, db_session: Session):
    # 1. Seed Project & Requirements
    project = ProcurementProject(name="Global SIEM RFP", category="Security", budget=5000000.0, currency="INR")
    db_session.add(project)
    db_session.flush()

    req_sla = Requirement(
        project_id=project.id,
        name="Production Availability",
        description="SLA must be at least 99.9% uptime monthly.",
        category="SLA",
        importance="Mandatory",
    )
    req_price = Requirement(
        project_id=project.id,
        name="Commercial Budget",
        description="Annual cost below INR 50 lakh",
        category="Commercial",
        importance="Important",
    )
    req_support = Requirement(
        project_id=project.id,
        name="24x7 Support",
        description="24x7 support required",
        category="Technical",
        importance="High",
    )
    db_session.add_all([req_sla, req_price, req_support])
    db_session.flush()

    # 2. Seed Vendor A & Proposal
    vendor_a = Vendor(project_id=project.id, name="SecureCloud Systems")
    db_session.add(vendor_a)
    db_session.flush()

    prop_a = Proposal(
        project_id=project.id,
        vendor_id=vendor_a.id,
        original_filename="securecloud_proposal.pdf",
        stored_filename="storage/proposals/test_a.pdf",
        file_size=1024,
        checksum_sha256="a" * 64,
        processing_status="extracted",
    )
    db_session.add(prop_a)
    db_session.flush()

    page_a = DocumentPage(
        id=uuid.uuid4(),
        proposal_id=prop_a.id,
        page_number=1,
        width=612.0,
        height=792.0,
        extracted_text="Commercial and SLA commitments",
    )
    db_session.add(page_a)
    db_session.flush()

    clause_a = Clause(
        id=uuid.uuid4(),
        proposal_id=prop_a.id,
        document_page_id=page_a.id,
        category="pricing",
        title="Commercial Terms",
        raw_text="The annual subscription price is INR 24,00,000 per annum with 60% upfront payment.",
        normalized_text="annual subscription price is INR 24,00,000 per annum with 60% upfront payment.",
        confidence=0.95,
        extraction_method="rule_segmenter",
        evidence_reference={"page_number": 1, "quoted_text": "INR 24,00,000"},
    )
    db_session.add(clause_a)
    db_session.flush()

    # Facts for Vendor A
    fact_sla_a = ProcurementFact(
        id=uuid.uuid4(),
        proposal_id=prop_a.id,
        clause_id=clause_a.id,
        document_page_id=page_a.id,
        fact_type="sla",
        normalized_value={"metric": "availability", "value": 99.95, "unit": "%"},
        raw_value="99.95% availability",
        unit="%",
        confidence=0.95,
        rule_id="RULE-SLA-001",
        evidence_reference={"page_number": 1, "quoted_text": "99.95% availability"},
    )
    fact_price_a = ProcurementFact(
        id=uuid.uuid4(),
        proposal_id=prop_a.id,
        clause_id=clause_a.id,
        document_page_id=page_a.id,
        fact_type="price",
        normalized_value={"amount": 2400000.0, "currency": "INR", "frequency": "annual"},
        raw_value="INR 24,00,000 per annum",
        currency="INR",
        confidence=0.95,
        rule_id="RULE-PRICE-001",
        evidence_reference={"page_number": 1, "quoted_text": "INR 24,00,000"},
    )
    fact_pay_a = ProcurementFact(
        id=uuid.uuid4(),
        proposal_id=prop_a.id,
        clause_id=clause_a.id,
        document_page_id=page_a.id,
        fact_type="payment_percentage",
        normalized_value={"percentage": 60, "trigger": "upfront"},
        raw_value="60% upfront payment",
        confidence=0.90,
        rule_id="RULE-PAYMENT-001",
        evidence_reference={"page_number": 1, "quoted_text": "60% upfront payment"},
    )
    fact_supp_a = ProcurementFact(
        id=uuid.uuid4(),
        proposal_id=prop_a.id,
        clause_id=clause_a.id,
        document_page_id=page_a.id,
        fact_type="support_hours",
        normalized_value={"coverage": "24x7"},
        raw_value="24x7 support",
        confidence=0.95,
        rule_id="RULE-SUPPORT-001",
        evidence_reference={"page_number": 1, "quoted_text": "24x7 support"},
    )
    db_session.add_all([fact_sla_a, fact_price_a, fact_pay_a, fact_supp_a])
    db_session.commit()

    # 3. Trigger Evaluation Run Endpoint
    run_resp = api_client.post(f"/api/v1/procurements/{project.id}/evaluation/run")
    assert run_resp.status_code == 200
    matrix = run_resp.json()

    assert matrix["project_name"] == "Global SIEM RFP"
    assert matrix["evaluated_vendors"] == 1
    vendor_eval = matrix["vendors"][0]
    assert vendor_eval["vendor_name"] == "SecureCloud Systems"
    assert vendor_eval["overall_score"] > 80.0
    assert vendor_eval["coverage_percentage"] == 100.0
    assert vendor_eval["mandatory_failures"] == 0
    assert vendor_eval["ranking_eligible"] is True

    # 4. Query Comparison Matrix Endpoint
    comp_resp = api_client.get(f"/api/v1/procurements/{project.id}/evaluation/comparison")
    assert comp_resp.status_code == 200
    assert comp_resp.json()["evaluated_vendors"] == 1

    # 5. Query Requirement-Level Matches Endpoint
    req_resp = api_client.get(f"/api/v1/procurements/{project.id}/evaluation/requirements")
    assert req_resp.status_code == 200
    req_matches = req_resp.json()
    assert len(req_matches) == 3
    assert all(m["status"] == "meets" for m in req_matches)

    # 6. Query Risks Endpoint
    risk_resp = api_client.get(f"/api/v1/procurements/{project.id}/risks")
    assert risk_resp.status_code == 200
    risks = risk_resp.json()
    # High upfront payment (60%) should be detected as RISK-PAYMENT-001
    assert any(r["rule_id"] == "RISK-PAYMENT-001" for r in risks)

    # 7. Verify ProposalFinding entities were generated for Human Review
    findings = db_session.query(ProposalFinding).filter(ProposalFinding.proposal_id == prop_a.id).all()
    assert len(findings) >= 3
    assert any(f.finding_type in ("compliance", "deviation") for f in findings)
    assert any(f.finding_type == "risk" for f in findings)

    # 8. Idempotency test (repeat run should execute cleanly without duplicate key errors)
    re_run_resp = api_client.post(f"/api/v1/procurements/{project.id}/evaluation/run")
    assert re_run_resp.status_code == 200
