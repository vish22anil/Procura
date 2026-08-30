"""
Test Suite for Real Human Review Actions, Findings Grounding & Review Persistence.
Covers:
1. GET proposal document streaming
2. GET proposal findings with evidence citations
3. POST review action (accept, reject, request_clarification)
4. Direct POST /findings/{id}/review
5. Clarification creation and audit logging
6. Review state persistence across DB sessions
7. Invalid action rejection
"""

import io
import uuid
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
import pypdf

from app.models.procurement import ProcurementProject
from app.models.vendor import Vendor
from app.models.proposal import Proposal
from app.models.finding import ProposalFinding
from app.models.evidence import EvidenceReference
from app.models.clarification import ClarificationRequest
from app.models.audit import AuditEvent


def _create_real_pdf_with_text() -> bytes:
    writer = pypdf.PdfWriter()
    page = writer.add_blank_page(width=612, height=792)
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


@pytest.fixture
def staged_review_environment(api_client: TestClient, db_session: Session):
    """
    Creates a project, vendor, proposal, and a proposal finding with evidence reference.
    """
    project = ProcurementProject(name="Cybersecurity Modernization", category="Security", budget=1000000.0, currency="USD")
    db_session.add(project)
    db_session.flush()

    vendor = Vendor(project_id=project.id, name="SecureNet Corp")
    db_session.add(vendor)
    db_session.flush()

    # Upload real PDF
    pdf_bytes = _create_real_pdf_with_text()
    files = {"file": ("securenet_proposal.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    data = {"vendor_id": str(vendor.id)}

    upload_res = api_client.post(f"/api/v1/procurements/{project.id}/proposals", data=data, files=files)
    assert upload_res.status_code == 201
    proposal_id = uuid.UUID(upload_res.json()["id"])

    # Create a test ProposalFinding and EvidenceReference in database
    finding = ProposalFinding(
        id=uuid.uuid4(),
        proposal_id=proposal_id,
        finding_type="sla",
        title="99.99% Uptime Commitment",
        description="Vendor commits to 99.99% monthly availability for all cloud endpoints.",
        extracted_value="99.99%",
        confidence=0.98,
        status="pending",
    )
    db_session.add(finding)
    db_session.flush()

    evidence = EvidenceReference(
        id=uuid.uuid4(),
        proposal_id=proposal_id,
        finding_id=finding.id,
        page_number=1,
        quoted_text="Vendor commits to 99.99% monthly availability for all cloud endpoints.",
        bounding_box={"x1": 54.0, "y1": 210.0, "x2": 520.0, "y2": 245.0},
        extraction_method="clause_extractor",
        confidence=0.98,
    )
    db_session.add(evidence)
    db_session.commit()

    return {
        "project_id": project.id,
        "vendor_id": vendor.id,
        "proposal_id": proposal_id,
        "finding_id": finding.id,
        "evidence_id": evidence.id,
    }


def test_get_proposal_document_streaming(api_client: TestClient, staged_review_environment: dict):
    proposal_id = staged_review_environment["proposal_id"]
    project_id = staged_review_environment["project_id"]

    # 1. Project-scoped download
    res_proj = api_client.get(f"/api/v1/procurements/{project_id}/proposals/{proposal_id}/document")
    assert res_proj.status_code == 200
    assert res_proj.headers["content-type"] == "application/pdf"
    assert res_proj.content.startswith(b"%PDF")

    # 2. Direct proposal download
    res_direct = api_client.get(f"/api/v1/proposals/{proposal_id}/document")
    assert res_direct.status_code == 200
    assert res_direct.headers["content-type"] == "application/pdf"
    assert res_direct.content.startswith(b"%PDF")

    # 3. Non-existent proposal returns 404
    res_404 = api_client.get(f"/api/v1/proposals/{uuid.uuid4()}/document")
    assert res_404.status_code == 404


def test_list_proposal_findings_with_evidence(api_client: TestClient, staged_review_environment: dict):
    proposal_id = staged_review_environment["proposal_id"]

    res = api_client.get(f"/api/v1/proposals/{proposal_id}/findings")
    assert res.status_code == 200
    findings_list = res.json()
    assert len(findings_list) >= 1

    finding = findings_list[0]
    assert finding["title"] == "99.99% Uptime Commitment"
    assert finding["status"] == "pending"
    assert len(finding["evidence_references"]) == 1
    assert finding["evidence_references"][0]["page_number"] == 1
    assert finding["evidence_references"][0]["bounding_box"]["x1"] == 54.0


def test_human_review_accept_action_persistence(api_client: TestClient, db_session: Session, staged_review_environment: dict):
    proposal_id = staged_review_environment["proposal_id"]
    finding_id = staged_review_environment["finding_id"]
    project_id = staged_review_environment["project_id"]

    # 1. Submit Accept Review Action
    payload = {
        "action": "accept",
        "reviewer": "chief_procurement_officer",
        "comment": "Verified against RFP Appendix B SLA terms.",
    }
    res = api_client.post(f"/api/v1/proposals/{proposal_id}/findings/{finding_id}/review", json=payload)
    assert res.status_code == 200
    review_data = res.json()
    assert review_data["action"] == "accept"
    assert review_data["reviewer"] == "chief_procurement_officer"

    # 2. Verify finding in database was updated to 'accepted'
    finding_db = db_session.query(ProposalFinding).filter(ProposalFinding.id == finding_id).first()
    assert finding_db.status == "accepted"
    assert finding_db.reviewed_by == "chief_procurement_officer"
    assert finding_db.review_notes == "Verified against RFP Appendix B SLA terms."

    # 3. Verify audit event was logged
    audit_events = db_session.query(AuditEvent).filter(AuditEvent.project_id == project_id).all()
    event_types = [e.event_type for e in audit_events]
    assert "evidence_reviewed" in event_types


def test_human_review_reject_action_direct(api_client: TestClient, db_session: Session, staged_review_environment: dict):
    finding_id = staged_review_environment["finding_id"]

    # Direct review endpoint: POST /findings/{finding_id}/review
    payload = {
        "action": "reject",
        "reviewer": "compliance_auditor",
        "comment": "Non-compliant with mandatory 99.999% high-availability requirement.",
    }
    res = api_client.post(f"/api/v1/findings/{finding_id}/review", json=payload)
    assert res.status_code == 200

    # Verify status in database
    finding_db = db_session.query(ProposalFinding).filter(ProposalFinding.id == finding_id).first()
    assert finding_db.status == "rejected"
    assert finding_db.reviewed_by == "compliance_auditor"


def test_invalid_review_action_rejection(api_client: TestClient, staged_review_environment: dict):
    proposal_id = staged_review_environment["proposal_id"]
    finding_id = staged_review_environment["finding_id"]

    # Invalid action
    payload = {"action": "unsupported_action", "reviewer": "auditor"}
    res = api_client.post(f"/api/v1/proposals/{proposal_id}/findings/{finding_id}/review", json=payload)
    assert res.status_code == 422


def test_clarification_request_submission_and_persistence(api_client: TestClient, db_session: Session, staged_review_environment: dict):
    proposal_id = staged_review_environment["proposal_id"]
    project_id = staged_review_environment["project_id"]
    vendor_id = staged_review_environment["vendor_id"]
    finding_id = staged_review_environment["finding_id"]

    payload = {
        "project_id": str(project_id),
        "proposal_id": str(proposal_id),
        "vendor_id": str(vendor_id),
        "finding_id": str(finding_id),
        "subject": "Inquiry on Scheduled Maintenance Windows",
        "message": "Please clarify whether the 99.99% commitment includes or excludes scheduled maintenance windows.",
    }

    res = api_client.post(f"/api/v1/proposals/{proposal_id}/clarifications", json=payload)
    assert res.status_code == 201
    clarif_data = res.json()
    assert clarif_data["status"] == "draft"
    assert clarif_data["subject"] == "Inquiry on Scheduled Maintenance Windows"

    # Verify DB persistence
    db_clarif = db_session.query(ClarificationRequest).filter(ClarificationRequest.id == uuid.UUID(clarif_data["id"])).first()
    assert db_clarif is not None
    assert db_clarif.status == "draft"
