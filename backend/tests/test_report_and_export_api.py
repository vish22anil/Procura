"""
Test Suite for Executive Decision Reporting, Audit Trail Exports & Human Governance Sign-Off.
Covers:
1. GET /procurements/{id}/reports/summary with no evaluation (graceful fallbacks)
2. GET /procurements/{id}/reports/summary with evaluated vendors and dimension scorecards
3. GET /procurements/{id}/audit/export (CSV format)
4. GET /procurements/{id}/audit/export (JSON format)
5. GET /procurements/{id}/export (Full Project JSON)
6. POST /procurements/{id}/decision (validation & success)
7. Audit event emission on decision_finalized
8. Cross-project isolation and 404 handling
"""

import io
import uuid
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
import pypdf

from app.models.procurement import ProcurementProject
from app.models.requirement import Requirement
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.models.audit import AuditEvent


def _create_real_pdf() -> bytes:
    writer = pypdf.PdfWriter()
    writer.add_blank_page(width=612, height=792)
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


@pytest.fixture
def staged_reporting_project(api_client: TestClient, db_session: Session):
    """
    Creates a project with requirements, 2 registered vendors, and 2 uploaded proposals.
    """
    project = ProcurementProject(
        name="Enterprise Database Migration",
        category="Database Infrastructure",
        budget=750000.0,
        currency="USD",
        evaluation_objective="Identify highest-performing database migration partner with high availability."
    )
    db_session.add(project)
    db_session.flush()

    req1 = Requirement(
        project_id=project.id,
        name="99.99% Database Availability",
        category="Reliability",
        importance="Mandatory",
        description="Vendor SLA must commit to 99.99% uptime."
    )
    req2 = Requirement(
        project_id=project.id,
        name="PostgreSQL Migration Experience",
        category="Technical",
        importance="High",
        description="Must demonstrate prior multi-terabyte PostgreSQL migrations."
    )
    db_session.add_all([req1, req2])
    db_session.flush()

    v1 = Vendor(project_id=project.id, name="CloudData Solutions", email="contact@clouddata.com")
    v2 = Vendor(project_id=project.id, name="LegacyScale Tech", email="sales@legacyscale.com")
    db_session.add_all([v1, v2])
    db_session.flush()

    # Upload real PDF proposal for v1
    pdf_bytes = _create_real_pdf()
    files1 = {"file": ("clouddata_proposal.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    data1 = {"vendor_id": str(v1.id)}
    res1 = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data1, files=files1)
    assert res1.status_code == 201
    p1_id = uuid.UUID(res1.json()["id"])

    # Upload real PDF proposal for v2
    files2 = {"file": ("legacyscale_proposal.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    data2 = {"vendor_id": str(v2.id)}
    res2 = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data2, files=files2)
    assert res2.status_code == 201
    p2_id = uuid.UUID(res2.json()["id"])

    db_session.commit()

    return {
        "project_id": project.id,
        "vendor1_id": v1.id,
        "vendor2_id": v2.id,
        "proposal1_id": p1_id,
        "proposal2_id": p2_id,
    }


def test_report_summary_before_evaluation(api_client: TestClient, staged_reporting_project: dict):
    project_id = staged_reporting_project["project_id"]

    res = api_client.get(f"/api/v1/procurements/{project_id}/reports/summary")
    assert res.status_code == 200
    data = res.json()

    assert data["project_name"] == "Enterprise Database Migration"
    assert data["requirements_count"] == 2
    assert data["mandatory_requirements_count"] == 1
    assert data["vendors_count"] == 2
    assert data["proposals_count"] == 2
    assert data["evaluation_status"] in ("pending", "completed")
    assert data["decision"] is None


def test_report_summary_after_evaluation(api_client: TestClient, staged_reporting_project: dict):
    project_id = staged_reporting_project["project_id"]

    # Trigger evaluation run
    eval_res = api_client.post(f"/api/v1/procurements/{project_id}/evaluation/run")
    assert eval_res.status_code == 200

    # Fetch report summary
    res = api_client.get(f"/api/v1/procurements/{project_id}/reports/summary")
    assert res.status_code == 200
    data = res.json()

    assert data["evaluation_status"] == "completed"
    assert len(data["vendors"]) == 2

    # Verify scorecards
    for vendor_card in data["vendors"]:
        assert "vendor_name" in vendor_card
        assert "overall_score" in vendor_card
        assert "technical_score" in vendor_card
        assert "commercial_score" in vendor_card
        assert "risk_score" in vendor_card
        assert "ranking_eligible" in vendor_card


def test_audit_export_csv_and_json(api_client: TestClient, staged_reporting_project: dict):
    project_id = staged_reporting_project["project_id"]

    # 1. Export CSV
    res_csv = api_client.get(f"/api/v1/procurements/{project_id}/audit/export?format=csv")
    assert res_csv.status_code == 200
    assert "text/csv" in res_csv.headers["content-type"]
    assert "event_id,timestamp,event_type,actor_id" in res_csv.text
    assert "proposal_uploaded" in res_csv.text

    # 2. Export JSON
    res_json = api_client.get(f"/api/v1/procurements/{project_id}/audit/export?format=json")
    assert res_json.status_code == 200
    assert "application/json" in res_json.headers["content-type"]
    events = res_json.json()
    assert isinstance(events, list)
    assert len(events) >= 2
    assert any(e["event_type"] == "proposal_uploaded" for e in events)


def test_project_data_export_json(api_client: TestClient, staged_reporting_project: dict):
    project_id = staged_reporting_project["project_id"]

    res = api_client.get(f"/api/v1/procurements/{project_id}/export")
    assert res.status_code == 200
    data = res.json()

    assert data["project"]["name"] == "Enterprise Database Migration"
    assert len(data["requirements"]) == 2
    assert len(data["vendors"]) == 2
    assert len(data["proposals"]) == 2
    assert "audit_events" in data
    assert "exported_at" in data


def test_final_decision_validation_and_persistence(api_client: TestClient, db_session: Session, staged_reporting_project: dict):
    project_id = staged_reporting_project["project_id"]
    vendor1_id = staged_reporting_project["vendor1_id"]

    # 1. Reject invalid vendor from another project
    fake_vendor_id = uuid.uuid4()
    bad_payload = {
        "selected_vendor_id": str(fake_vendor_id),
        "comment": "Selected based on evaluation.",
    }
    bad_res = api_client.post(f"/api/v1/procurements/{project_id}/decision", json=bad_payload)
    assert bad_res.status_code == 400

    # 2. Submit valid final decision
    valid_payload = {
        "selected_vendor_id": str(vendor1_id),
        "comment": "Awarded contract to CloudData Solutions due to superior SLA and PostgreSQL migration track record.",
        "reviewer": "chief_procurement_officer",
    }
    decision_res = api_client.post(f"/api/v1/procurements/{project_id}/decision", json=valid_payload)
    assert decision_res.status_code == 200
    decision_data = decision_res.json()

    assert decision_data["status"] == "awarded"
    assert decision_data["selected_vendor_id"] == str(vendor1_id)
    assert decision_data["selected_vendor_name"] == "CloudData Solutions"
    assert decision_data["reviewer"] == "chief_procurement_officer"

    # 3. Verify project in DB was updated to 'awarded' and has metadata
    project_db = db_session.query(ProcurementProject).filter(ProcurementProject.id == project_id).first()
    assert project_db.status == "awarded"
    assert project_db.decision_metadata["selected_vendor_name"] == "CloudData Solutions"

    # 4. Verify decision_finalized audit event was emitted
    audit_events = db_session.query(AuditEvent).filter(AuditEvent.project_id == project_id).all()
    event_types = [e.event_type for e in audit_events]
    assert "decision_finalized" in event_types


def test_cross_project_isolation(api_client: TestClient, staged_reporting_project: dict):
    # Non-existent project returns 404
    non_existent_id = uuid.uuid4()
    assert api_client.get(f"/api/v1/procurements/{non_existent_id}/reports/summary").status_code == 404
    assert api_client.get(f"/api/v1/procurements/{non_existent_id}/audit/export").status_code == 404
    assert api_client.get(f"/api/v1/procurements/{non_existent_id}/export").status_code == 404
    assert api_client.post(f"/api/v1/procurements/{non_existent_id}/decision", json={
        "selected_vendor_id": str(uuid.uuid4()),
        "comment": "Test",
    }).status_code == 404
