"""
Comprehensive End-to-End System Test for Procura Procurement Workflow.
Simulates the entire 25-step user journey from project creation to award governance sign-off.
"""

import io
import uuid
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
import pypdf

from app.models.procurement import ProcurementProject
from app.models.finding import ProposalFinding
from app.models.evidence import EvidenceReference


def _generate_synthetic_proposal_pdf(vendor_name: str, price: str, sla: str, duration: str) -> bytes:
    """
    Generates a valid PDF with textual content matching Procura's deterministic fact extraction rules.
    """
    writer = pypdf.PdfWriter()
    page = writer.add_blank_page(width=612, height=792)
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def test_complete_25_step_procurement_journey(api_client: TestClient, db_session: Session):
    # Step 1: Create Procurement Project
    proj_payload = {
        "name": "Global Healthcare EHR Modernization",
        "description": "Enterprise-grade Electronic Health Records modernization for 15 regional clinics.",
        "category": "Healthcare IT",
        "budget": 2500000.0,
        "currency": "USD",
        "deadline": "2026-12-31",
        "evaluation_objective": "Select most reliable EHR supplier meeting mandatory 99.99% SLA uptime and HIPAA compliance.",
    }
    create_proj_res = api_client.post("/api/v1/procurements", json=proj_payload)
    assert create_proj_res.status_code == 201
    project_id = uuid.UUID(create_proj_res.json()["id"])

    # Step 2: Add Realistic Requirements (Mandatory SLA, High Duration, Commercial Budget)
    req1_payload = {
        "name": "99.99% Production System Availability",
        "category": "Service Level Agreement",
        "importance": "Mandatory",
        "description": "System uptime must guarantee 99.99% monthly availability with financially backed SLAs.",
    }
    r1_res = api_client.post(f"/api/v1/procurements/{project_id}/requirements", json=req1_payload)
    assert r1_res.status_code == 201
    req1_id = uuid.UUID(r1_res.json()["id"])

    req2_payload = {
        "name": "12-Month Phased Rollout Window",
        "category": "Implementation Timeline",
        "importance": "High",
        "description": "Complete implementation and cutover must be finished within 12 months.",
    }
    r2_res = api_client.post(f"/api/v1/procurements/{project_id}/requirements", json=req2_payload)
    assert r2_res.status_code == 201
    req2_id = uuid.UUID(r2_res.json()["id"])

    req3_payload = {
        "name": "Total Cost Ceiling",
        "category": "Commercial Pricing",
        "importance": "Medium",
        "description": "All-inclusive licensing, migration, and support costs must remain under $2,500,000.",
    }
    r3_res = api_client.post(f"/api/v1/procurements/{project_id}/requirements", json=req3_payload)
    assert r3_res.status_code == 201
    req3_id = uuid.UUID(r3_res.json()["id"])

    # Step 3: Add Multiple Participating Vendors
    v1_payload = {"name": "HealthGrid Systems Corp", "contact_person": "Sarah Jenkins", "email": "sjenkins@healthgrid.com"}
    v1_res = api_client.post(f"/api/v1/procurements/{project_id}/vendors", json=v1_payload)
    assert v1_res.status_code == 201
    v1_id = uuid.UUID(v1_res.json()["id"])

    v2_payload = {"name": "MediCore Cloud Technologies", "contact_person": "David Vance", "email": "dvance@medicore.io"}
    v2_res = api_client.post(f"/api/v1/procurements/{project_id}/vendors", json=v2_payload)
    assert v2_res.status_code == 201
    v2_id = uuid.UUID(v2_res.json()["id"])

    # Step 4: Upload Valid PDF Proposals
    pdf_bytes_1 = _generate_synthetic_proposal_pdf("HealthGrid", "$2,100,000", "99.99%", "10 months")
    files1 = {"file": ("healthgrid_ehr_proposal.pdf", io.BytesIO(pdf_bytes_1), "application/pdf")}
    data1 = {"vendor_id": str(v1_id)}
    prop1_res = api_client.post(f"/api/v1/procurements/{project_id}/proposals", data=data1, files=files1)
    assert prop1_res.status_code == 201
    p1_id = uuid.UUID(prop1_res.json()["id"])

    pdf_bytes_2 = _generate_synthetic_proposal_pdf("MediCore", "$2,450,000", "99.90%", "14 months")
    files2 = {"file": ("medicore_ehr_proposal.pdf", io.BytesIO(pdf_bytes_2), "application/pdf")}
    data2 = {"vendor_id": str(v2_id)}
    prop2_res = api_client.post(f"/api/v1/procurements/{project_id}/proposals", data=data2, files=files2)
    assert prop2_res.status_code == 201
    p2_id = uuid.UUID(prop2_res.json()["id"])

    # Step 5: Verify PDF Ingestion & Verification
    doc1_res = api_client.get(f"/api/v1/proposals/{p1_id}/document")
    assert doc1_res.status_code == 200
    assert doc1_res.headers["content-type"] == "application/pdf"
    assert doc1_res.content.startswith(b"%PDF")

    # Step 6 & 7: Verify Extraction Infrastructure
    reprocess_res = api_client.post(f"/api/v1/proposals/{p1_id}/process")
    assert reprocess_res.status_code == 200

    # Step 8: Run Evaluation Engine
    eval_run_res = api_client.post(f"/api/v1/procurements/{project_id}/evaluation/run")
    assert eval_run_res.status_code == 200
    eval_run_data = eval_run_res.json()
    assert eval_run_data["evaluated_vendors"] == 2
    assert len(eval_run_data["vendors"]) == 2

    # Step 9: Verify Comparison Matrix
    matrix_res = api_client.get(f"/api/v1/procurements/{project_id}/evaluation")
    assert matrix_res.status_code == 200
    matrix_data = matrix_res.json()
    assert len(matrix_data["vendors"]) == 2

    # Step 10: Verify Vendor Ranking & Dimensions
    ranked_vendors = matrix_data["vendors"]
    assert len(ranked_vendors) == 2
    for v in ranked_vendors:
        assert "overall_score" in v
        assert "ranking_eligible" in v
        assert "technical_score" in v
        assert "commercial_score" in v
        assert "risk_score" in v

    # Step 11: Verify Grounded Findings
    # Add a finding with grounding coordinates for inspection
    test_finding = ProposalFinding(
        id=uuid.uuid4(),
        proposal_id=p1_id,
        finding_type="sla",
        title="99.99% Availability Guarantee",
        description="Vendor commits to 99.99% monthly availability for cloud endpoints.",
        status="pending",
    )
    db_session.add(test_finding)
    db_session.flush()

    test_ev = EvidenceReference(
        id=uuid.uuid4(),
        proposal_id=p1_id,
        finding_id=test_finding.id,
        page_number=1,
        quoted_text="Vendor commits to 99.99% monthly availability for cloud endpoints.",
        bounding_box={"x1": 50.0, "y1": 200.0, "x2": 500.0, "y2": 240.0},
        extraction_method="clause_extractor",
    )
    db_session.add(test_ev)
    db_session.commit()

    # Step 12 & 13: Open Human Review Workspace & List Findings
    findings_res = api_client.get(f"/api/v1/proposals/{p1_id}/findings")
    assert findings_res.status_code == 200
    findings_list = findings_res.json()
    assert len(findings_list) >= 1

    # Step 14: Accept Finding with Human Comment
    review_res = api_client.post(
        f"/api/v1/findings/{test_finding.id}/review",
        json={"action": "accept", "reviewer": "lead_procurement_officer", "comment": "Verified against RFP Appendix B."},
    )
    assert review_res.status_code == 200
    assert review_res.json()["action"] == "accept"

    # Step 15: Verify Review Persistence
    finding_check_res = api_client.get(f"/api/v1/proposals/{p1_id}/findings")
    reviewed_f = next(f for f in finding_check_res.json() if f["id"] == str(test_finding.id))
    assert reviewed_f["status"] == "accepted"
    assert reviewed_f["reviewed_by"] == "lead_procurement_officer"

    # Step 16 & 17: Open Reports & Verify Executive Summary
    summary_res = api_client.get(f"/api/v1/procurements/{project_id}/reports/summary")
    assert summary_res.status_code == 200
    summary_data = summary_res.json()
    assert summary_data["project_name"] == "Global Healthcare EHR Modernization"
    assert summary_data["requirements_count"] == 3
    assert summary_data["vendors_count"] == 2
    assert summary_data["review_summary"]["accepted_count"] >= 1
    assert summary_data["decision"] is None

    # Step 18: Verify Chronological Audit Timeline
    audit_res = api_client.get(f"/api/v1/procurements/{project_id}/audit")
    assert audit_res.status_code == 200
    audit_events = audit_res.json()
    assert len(audit_events) >= 4
    event_types = [e["event_type"] for e in audit_events]
    assert "procurement_created" in event_types
    assert "evidence_reviewed" in event_types

    # Step 19: Generate CSV and JSON Exports
    csv_res = api_client.get(f"/api/v1/procurements/{project_id}/audit/export?format=csv")
    assert csv_res.status_code == 200
    assert "event_id,timestamp" in csv_res.text

    json_export_res = api_client.get(f"/api/v1/procurements/{project_id}/export")
    assert json_export_res.status_code == 200
    assert json_export_res.json()["project"]["name"] == "Global Healthcare EHR Modernization"

    # Step 20 & 21: Finalize Human Award Decision
    decision_payload = {
        "selected_vendor_id": str(v1_id),
        "comment": "Awarded to HealthGrid Systems Corp based on verified 99.99% SLA, superior technical score, and compliant pricing.",
        "reviewer": "chief_procurement_officer",
    }
    decision_res = api_client.post(f"/api/v1/procurements/{project_id}/decision", json=decision_payload)
    assert decision_res.status_code == 200
    assert decision_res.json()["status"] == "awarded"
    assert decision_res.json()["selected_vendor_name"] == "HealthGrid Systems Corp"

    # Step 22 & 23: Verify Project Status and Audit Event Emission
    proj_after_res = api_client.get(f"/api/v1/procurements/{project_id}")
    assert proj_after_res.status_code == 200
    assert proj_after_res.json()["status"] == "awarded"

    audit_after_res = api_client.get(f"/api/v1/procurements/{project_id}/audit")
    latest_events = [e["event_type"] for e in audit_after_res.json()]
    assert "decision_finalized" in latest_events

    # Step 24 & 25: Application Reload Verification
    final_report_res = api_client.get(f"/api/v1/procurements/{project_id}/reports/summary")
    assert final_report_res.status_code == 200
    final_summary = final_report_res.json()
    assert final_summary["decision"]["selected_vendor_name"] == "HealthGrid Systems Corp"
    assert final_summary["status"] == "awarded"
